package vn.geo.server.content.internal.library.service;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.internal.library.repo.LibraryRepository;
import vn.geo.server.content.internal.library.repo.LibraryRepository.DocCard;
import vn.geo.server.content.internal.library.service.LibraryViews.DocDetail;
import vn.geo.server.content.internal.library.service.LibraryViews.PresentAnswer;
import vn.geo.server.content.internal.solution.service.SolutionReviewService;

/**
 * T-261128-79 · UAT-15/16 (owner UAT 28/11). Đề "Chưa có lời giải" trong Kho của tôi có hai cách
 * thêm lời giải: (a) AI soạn từng bước (task "solution", cùng hợp đồng {answer, steps[{title, body,
 * why}]} của đề tự nhập) rồi engine kiểm ngay (StepCheck của S2-E5), vào hàng "Soát lời giải" với
 * nhãn "AI soạn"; (b) giáo viên tự viết từng bước (nhãn "Đang sửa"). Cả hai chỉ ghi phiên bản 1 khi
 * đề chưa có lời giải; duyệt vẫn qua màn Soát lời giải (quy tắc duyệt của PO không đổi). Hỏi đáp AI
 * ở Trình chiếu: task "qa" (gợi mở, không nêu đáp số), đang Che lời giải thì lọc thêm đáp số.
 */
@Service
public class LibrarySolutionService {

  static final String HAS_SOLUTION = "Đề đã có lời giải. Mở \"Soát lời giải\" để sửa.";
  static final String STEPS_RANGE = "Lời giải cần từ 1 đến 30 bước, mỗi bước 1–2000 ký tự.";
  static final String AI_EMPTY = "AI chưa soạn được lời giải. Thử lại hoặc tự viết lời giải.";
  static final String QUESTION_RANGE = "Câu hỏi từ 1 đến 1000 ký tự.";
  static final String HIDDEN_REFUSAL =
      "Lời giải đang được che nên trợ lý không nêu đáp số. Hãy gợi ý cả lớp tự tìm bước tiếp theo.";

  private final LibraryRepository repo;
  private final LibraryService library;
  private final SolutionReviewService review;
  private final AiGateway ai;
  private final JsonMapper mapper;
  private final Clock clock = Clock.systemUTC();

  public LibrarySolutionService(
      LibraryRepository repo,
      LibraryService library,
      SolutionReviewService review,
      AiGateway ai,
      JsonMapper mapper) {
    this.repo = repo;
    this.library = library;
    this.review = review;
    this.ai = ai;
    this.mapper = mapper;
  }

  private DocCard ownedWithoutSolution(UUID docId, AuthPrincipal me) {
    DocCard d = repo.doc(docId).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    if (!d.ownerId().equals(me.userId())) {
      throw new AppException(ErrorCode.NOT_FOUND);
    }
    if (d.latestVersion() > 0) {
      throw new AppException(ErrorCode.CONFLICT, HAS_SOLUTION);
    }
    return d;
  }

  /** (a) "Tạo lời giải bằng AI": AI soạn, engine kiểm, vào hàng Soát (nhãn "AI soạn"). */
  public DocDetail generate(UUID docId) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    DocCard d = ownedWithoutSolution(docId, me);
    List<String> steps = aiSteps(d.statement());
    if (steps.isEmpty()) {
      throw new AppException(ErrorCode.DEPENDENCY_UNAVAILABLE, AI_EMPTY);
    }
    insert(d.id(), steps, true, me.userId(), "AI soạn lời giải (Kho của tôi)");
    try {
      review.check(d.id(), 1);
    } catch (AppException e) {
      // engine quá giờ/lỗi: lời giải vẫn lưu với nhãn "Cần xem lại", giáo viên kiểm lại ở màn Soát
    }
    return library.doc(d.id());
  }

  /** (b) "Tự viết lời giải": các bước giáo viên soạn (KaTeX trong $…$), nhãn "Đang sửa". */
  public DocDetail write(UUID docId, List<String> rawSteps) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    List<String> steps = new ArrayList<>();
    if (rawSteps != null) {
      for (String s : rawSteps) {
        String t = s == null ? "" : s.strip();
        if (!t.isEmpty()) {
          steps.add(t);
        }
      }
    }
    if (steps.isEmpty()
        || steps.size() > 30
        || steps.stream().anyMatch(s -> s.codePointCount(0, s.length()) > 2000)) {
      throw AppException.invalidField("steps", STEPS_RANGE);
    }
    DocCard d = ownedWithoutSolution(docId, me);
    insert(d.id(), steps, false, me.userId(), "Giáo viên tự viết lời giải");
    return library.doc(d.id());
  }

  private void insert(UUID doc, List<String> steps, boolean aiAuthored, UUID author, String note) {
    boolean ok =
        repo.insertAuthoredFirstVersion(
            Uuid7.next(),
            doc,
            mapper.writeValueAsString(steps),
            aiAuthored,
            author,
            note,
            Instant.now(clock));
    if (!ok) {
      throw new AppException(ErrorCode.CONFLICT, HAS_SOLUTION);
    }
  }

  /**
   * Bước AI → chuỗi "tiêu đề: nội dung" + dòng "Vì sao: …" (sổ lời giải S2-E5 lưu bước là chuỗi).
   */
  List<String> aiSteps(String statement) {
    JsonNode sol;
    try {
      sol =
          mapper.readTree(ai.complete(new AiRequest("solution", "Đề bài: " + statement)).content());
    } catch (JacksonException e) {
      return List.of();
    }
    List<String> out = new ArrayList<>();
    for (JsonNode s : sol.path("steps")) {
      String text;
      if (s.isString()) {
        text = s.asString("");
      } else {
        String title = s.path("title").asString("").strip();
        String body = s.path("body").asString("").strip();
        String why = s.path("why").asString("").strip();
        text = title.isEmpty() ? body : body.isEmpty() ? title : title + ": " + body;
        if (!why.isEmpty()) {
          text = text + "\nVì sao: " + why;
        }
      }
      text = text.strip();
      if (!text.isEmpty() && out.size() < 29) {
        out.add(text.length() > 2000 ? text.substring(0, 2000) : text);
      }
    }
    String answer = sol.path("answer").asString("").strip();
    if (!out.isEmpty() && !answer.isEmpty()) {
      out.add("Kết luận: " + (answer.length() > 500 ? answer.substring(0, 500) : answer));
    }
    return out;
  }

  /**
   * Hỏi đáp AI ở Trình chiếu (UAT-16): chỉ giáo viên chủ đề; đang che lời giải thì không nêu đáp
   * số.
   */
  public PresentAnswer ask(UUID docId, String question, boolean hidden, List<String> steps) {
    AuthPrincipal me = Roles.require(Role.TEACHER);
    DocCard d = repo.doc(docId).orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    if (!d.ownerId().equals(me.userId())) {
      throw new AppException(ErrorCode.NOT_FOUND);
    }
    String q = question == null ? "" : question.strip();
    if (q.isEmpty() || q.codePointCount(0, q.length()) > 1000) {
      throw AppException.invalidField("question", QUESTION_RANGE);
    }
    String prompt =
        "Vai trò: trợ lý của giáo viên khi trình chiếu đề hình học trên lớp; trả lời ngắn, chia ý"
            + " thành danh sách gạch đầu dòng"
            + (hidden ? "; lời giải đang được che nên KHÔNG nêu đáp số." : ".")
            + "\nĐề bài: "
            + d.statement()
            + "\nCâu hỏi: "
            + q;
    String content = ai.complete(new AiRequest("qa", prompt)).content();
    String kind = "hint";
    String text = content == null ? "" : content.strip();
    if (text.startsWith("{")) {
      try {
        JsonNode n = mapper.readTree(text);
        kind = n.path("kind").asString("hint");
        text = n.path("reply").asString("").strip();
      } catch (JacksonException e) {
        // văn bản thuần
      }
    }
    if (hidden && leaksAnswer(text, steps)) {
      return new PresentAnswer(q, "refused_answer", HIDDEN_REFUSAL);
    }
    return new PresentAnswer(q, kind, text.isEmpty() ? HIDDEN_REFUSAL : text);
  }

  /** Câu trả lời chứa đáp số của bước cuối (sau "Kết luận:"/"Đáp số:"/"="): coi là lộ đáp số. */
  static boolean leaksAnswer(String reply, List<String> steps) {
    if (reply == null || steps == null || steps.isEmpty()) {
      return false;
    }
    String last = steps.get(steps.size() - 1);
    String ans = last;
    for (String key : List.of("Kết luận:", "Đáp số:", "=")) {
      int i = last.lastIndexOf(key);
      if (i >= 0) {
        ans = last.substring(i + key.length());
        break;
      }
    }
    String a = norm(ans);
    return a.length() >= 2 && a.length() <= 60 && norm(reply).contains(a);
  }

  private static String norm(String s) {
    return s.toLowerCase(Locale.ROOT).replaceAll("[\\s$.]", "");
  }
}
