package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import vn.geo.server.content.api.FigureMention;
import vn.geo.server.content.api.ShortAnswerCheck;

/**
 * Luật "câu thư viện vào đề được không" (US-DT-A03, L1–L4) và đáp án của bản chép. Lúc nạp kho và
 * lúc chép câu dùng CÙNG hàm {@link #key}. Đáp án của đề đứng trước; ý nào đề không ghi thì lấy kết
 * quả lời giải, và là "đáp án AI" khi kết quả đó do AI giải (A03-SC2).
 */
final class LegoExamRules {

  /** Cờ của một dòng lời giải bất kỳ (nguồn hoặc AI) làm câu bị loại (L2). */
  private static final Set<String> BAD_FLAGS =
      Set.of(
          "nghi-dap-an-nguon-sai",
          "de-mau-thuan",
          "nhieu-dap-an",
          "de-thieu-du-kien",
          "khong-giai-duoc",
          "can-hinh");

  private static final Pattern TN = Pattern.compile("\\$?\\s*([A-D])\\s*\\.?\\s*\\$?");

  /**
   * @param values một đáp án (TN, TLN) hoặc bốn chữ Đ / S (đúng / sai)
   * @param ai cùng độ dài: đáp án đó do AI giải
   */
  record Key(List<String> values, List<Boolean> ai) {

    boolean anyAi() {
      return ai.contains(true);
    }
  }

  private LegoExamRules() {}

  /**
   * Lý do đầu tiên câu bị loại, hoặc null khi dùng được.
   *
   * @param item dòng items/
   * @param lines mọi dòng lời giải của câu (nguồn và AI), kể cả dòng không qua kiểm
   * @param mismatch đáp án một lời giải lệch đáp án của đề
   */
  static String reject(JsonNode item, List<JsonNode> lines, boolean mismatch, Key key) {
    List<String> texts = new ArrayList<>();
    texts.add(item.path("stem").asString());
    item.path("parts").forEach(p -> texts.add(p.path("text").asString("")));
    item.path("choices").forEach(c -> texts.add(c.asString("")));
    if (item.path("has_figure").asBoolean(false)
        || texts.stream().anyMatch(FigureMention::needsFigure)) {
      return "figure";
    }
    if (mismatch || lines.stream().anyMatch(l -> BAD_FLAGS.contains(l.path("flag").asString("")))) {
      return "mismatch";
    }
    String format = item.path("format").asString();
    if (("TN".equals(format) && item.path("choices").size() != 4)
        || ("DS".equals(format) && item.path("parts").size() != 4)) {
      return "structure";
    }
    return key == null ? "no_answer" : null;
  }

  /**
   * Đáp án của bản chép; null khi không có đáp án máy đọc được (L4).
   *
   * @param sourceAnswer {@code lego_item.answer}
   * @param parts lời giải chia bước đã gộp (đã so với đáp án đề), rỗng khi không có
   */
  static Key key(
      String format,
      String stem,
      String sourceAnswer,
      List<LegoStepSolutions.Part> parts,
      ShortAnswerCheck check) {
    return switch (format) {
      case "TN" -> {
        String own = letter(sourceAnswer);
        yield own != null ? one(own, false) : solved(parts, letter(value(parts, 0)));
      }
      case "DS" -> trueFalse(parts);
      case "TLN" -> {
        if (usable(sourceAnswer, stem, check)) {
          yield one(sourceAnswer.strip(), false);
        }
        String value = value(parts, 0);
        yield solved(parts, usable(value, stem, check) ? value.strip() : null);
      }
      default -> null;
    };
  }

  /** Bốn ý; đáp án đề của từng ý đã được {@link LegoAnswerMatch} chuẩn hoá thành Đ / S. */
  private static Key trueFalse(List<LegoStepSolutions.Part> parts) {
    if (parts.size() != 4) {
      return null;
    }
    List<String> values = new ArrayList<>();
    List<Boolean> ai = new ArrayList<>();
    for (var p : parts) {
      String own = mark(p.answer());
      String value = own != null ? own : mark(p.result() == null ? null : p.result().value());
      if (value == null) {
        return null;
      }
      values.add(value);
      ai.add(own == null && "ai".equals(p.result().origin()));
    }
    return new Key(values, ai);
  }

  private static Key one(String value, boolean ai) {
    return new Key(List.of(value), List.of(ai));
  }

  private static Key solved(List<LegoStepSolutions.Part> parts, String value) {
    return value == null ? null : one(value, "ai".equals(parts.getFirst().result().origin()));
  }

  private static String value(List<LegoStepSolutions.Part> parts, int i) {
    return parts.size() > i && parts.get(i).result() != null ? parts.get(i).result().value() : null;
  }

  private static String letter(String answer) {
    Matcher m = answer == null ? null : TN.matcher(answer.strip());
    return m != null && m.matches() ? m.group(1) : null;
  }

  private static String mark(String value) {
    return "Đ".equals(value) || "S".equals(value) ? value : null;
  }

  private static boolean usable(String answer, String stem, ShortAnswerCheck check) {
    return answer != null
        && !answer.isBlank()
        && check.usable(answer.strip(), check.roundDigits(stem, answer.strip()));
  }
}
