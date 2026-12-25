package vn.geo.server.content.internal.draft.service;

import java.util.function.Function;
import java.util.function.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.api.AiResponse;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;

/**
 * T-261128-78 (RETEST N-1, UAT-08 b): hỏi AI một đối tượng JSON theo đúng schema của task. Câu trả
 * lời không phải JSON (AI trả lời bằng lời), lỗi nhà cung cấp hoặc dữ liệu bị máy chủ/engine từ
 * chối thì hỏi lại MỘT lần kèm ràng buộc định dạng và lý do bị từ chối; vẫn hỏng thì ném {@link
 * Failed} (không bao giờ để lọt lỗi phân tích thành 500).
 */
public final class DraftAi {

  private static final Logger log = LoggerFactory.getLogger(DraftAi.class);

  /** Số lần hỏi tối đa (lần đầu + hỏi lại). */
  static final int MAX_ATTEMPTS = 2;

  /** AI không trả được dữ liệu dùng được sau {@link #MAX_ATTEMPTS} lần. */
  public static final class Failed extends RuntimeException {
    /** Khác null = không lần hỏi nào nhận được câu trả lời (chỉ toàn lỗi nhà cung cấp). */
    final transient AppException providerError;

    Failed(String reason, AppException providerError) {
      super(reason);
      this.providerError = providerError;
    }
  }

  /** Kiểm dữ liệu: trả null = dùng được, khác null = lý do từ chối (gửi lại cho AI). */
  public interface Check extends Function<JsonNode, String> {}

  private DraftAi() {}

  public static JsonNode ask(
      Function<AiRequest, AiResponse> ai,
      JsonMapper mapper,
      String task,
      String prompt,
      Check check) {
    String reason = null;
    AppException providerError = null;
    boolean answered = false;
    for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      String p = reason == null ? prompt : retryPrompt(prompt, reason);
      String content;
      try {
        content = ai.apply(new AiRequest(task, p)).content();
      } catch (AppException e) {
        if (e.code() == ErrorCode.TIMEOUT || e.code() == ErrorCode.RATE_LIMITED) {
          throw e; // quá giờ / quá trần: không hỏi lại
        }
        reason = "nhà cung cấp AI báo lỗi";
        providerError = e;
        log.info("AI {} lần {} lỗi: {}", task, attempt, e.code());
        continue;
      }
      answered = true;
      JsonNode node = parse(mapper, content);
      if (node == null) {
        reason = "câu trả lời không phải một đối tượng JSON";
        log.info("AI {} lần {}: không phải JSON", task, attempt);
        continue;
      }
      String bad = check == null ? null : check.apply(node);
      if (bad == null) {
        return node;
      }
      reason = bad;
      log.info("AI {} lần {} bị từ chối: {}", task, attempt, bad);
    }
    throw new Failed(reason, answered ? null : providerError);
  }

  /** Lời hỏi lại: nhắc định dạng + lý do; dữ liệu gốc (ảnh, đề) đặt cuối để giữ nguyên. */
  static String retryPrompt(String prompt, String reason) {
    return "Lần trước dữ liệu bị máy chủ từ chối: "
        + reason
        + ". Sửa lại và CHỈ trả MỘT đối tượng JSON đúng mẫu đã mô tả, không có chữ nào khác.\n"
        + prompt;
  }

  /** Đối tượng JSON trong câu trả lời (bỏ ``` hay chữ thừa quanh nó); null nếu không có. */
  static JsonNode parse(JsonMapper mapper, String content) {
    if (content == null) {
      return null;
    }
    String t = content.strip();
    int from = t.indexOf('{');
    int to = t.lastIndexOf('}');
    if (from < 0 || to <= from) {
      return null;
    }
    try {
      JsonNode n = mapper.readTree(t.substring(from, to + 1));
      return n.isObject() ? n : null;
    } catch (RuntimeException e) {
      return null;
    }
  }

  /** Lời giải dùng được: không rỗng và không phải câu báo thất bại (cùng luật với V884). */
  public static boolean usableSolution(String text) {
    String t = text == null ? "" : text.strip();
    return !t.isEmpty() && !t.startsWith("Chưa soạn được") && !t.startsWith("Máy chưa có");
  }

  /** Tiện ích cho Check: luôn đạt. */
  static Check any() {
    return n -> null;
  }

  /** Tiện ích cho Check từ điều kiện + lý do. */
  public static Check require(Predicate<JsonNode> ok, String reason) {
    return n -> ok.test(n) ? null : reason;
  }
}
