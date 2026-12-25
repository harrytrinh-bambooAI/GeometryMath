package vn.geo.server.content.internal.draft.service;

import java.util.regex.Pattern;

/** Dọn chữ đọc từ ảnh bằng luật (không sửa nội dung đề). */
final class OcrText {

  /** BUG-LEGO-21: ô cho học sinh điền của tờ đề, chỉ khi phía sau còn trống. */
  private static final Pattern ANSWER_BLANK =
      Pattern.compile(
          "\\s*(Điền đáp số|Điền đáp án|Đáp số|Đáp án|Trả lời)\\s*:[\\s._…□▢☐]*$",
          Pattern.UNICODE_CASE | Pattern.CASE_INSENSITIVE);

  private OcrText() {}

  static String withoutAnswerBlank(String line) {
    return ANSWER_BLANK.matcher(line).replaceFirst("").strip();
  }
}
