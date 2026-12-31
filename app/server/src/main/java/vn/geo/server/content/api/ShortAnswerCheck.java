package vn.geo.server.content.api;

/**
 * Chấm câu trả lời ngắn: so chữ em gõ với đáp án (US-DT-D02, luật BR-C1 đến BR-C4 của M1-STORY).
 * Hàm thuần: không đọc cơ sở dữ liệu, không dùng AI, không ném lỗi với bất kỳ chuỗi nào.
 */
public interface ShortAnswerCheck {

  /** Chữ em gõ dài hơn mức này thì không đọc, để thầy cô chấm. */
  int MAX_TYPED = 40;

  /** Kết quả chấm. {@code PENDING}: máy không chắc, chờ thầy cô; điểm chưa cộng. */
  enum Verdict {
    CORRECT,
    WRONG,
    PENDING
  }

  /**
   * @param typed chữ em gõ, để nguyên; null hoặc trống là {@code WRONG} (bỏ trống, 0 điểm)
   * @param key đáp án như lưu trong đề, có thể là LaTeX. Đáp án có đơn vị ("3 km") thì em ghi đơn
   *     vị khác là {@code PENDING}; đáp án không có đơn vị thì đơn vị em ghi được bỏ qua
   * @param roundDigits đề yêu cầu làm tròn tới mấy chữ số thập phân; null khi đề không yêu cầu (xem
   *     {@link #roundDigits})
   */
  Verdict check(String typed, String key, Integer roundDigits);

  /**
   * Số chữ số thập phân mà đề yêu cầu làm tròn, đọc từ lời đề; null khi đề không nói "làm tròn". Đề
   * nói làm tròn mà không rõ tới đâu thì lấy số chữ số của đáp án.
   */
  Integer roundDigits(String stem, String key);

  /**
   * Đáp án này máy chấm được không: em gõ đúng y đáp án thì ra {@code CORRECT}. False thì không nên
   * chọn câu vào đề (DT-9).
   */
  boolean usable(String key, Integer roundDigits);
}
