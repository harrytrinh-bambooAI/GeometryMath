package vn.geo.server.content.api;

import java.util.List;
import java.util.Map;

/**
 * Cổng thư viện câu cho module exam (US-DT-A01, A03). Chỉ giáo viên đã đăng nhập (cài đặt tự kiểm).
 * {@link #list} KHÔNG mang đáp án hay lời giải; {@link #copy} có, chỉ dùng phía máy chủ.
 */
public interface LibraryQuestions {

  /** Loại câu của thư viện, đúng chữ trong mã đề, theo thứ tự xếp trong đề (PO-101). */
  List<String> TYPES = List.of("tn4", "dung-sai", "tra-loi-ngan");

  record Filter(String type, String topic, String text, String cursor, int limit) {}

  record Topic(String code, String name) {}

  /** Một phương án (A–D) hoặc một ý (a–d). */
  record Choice(String key, String text) {}

  record Card(
      String code,
      String type,
      Topic topic,
      String sourceLabel,
      String stem,
      List<Choice> options,
      List<Choice> statements,
      boolean aiAnswer,
      boolean aiSolution) {}

  /**
   * @param loaded false: kho chưa nạp (hoặc chưa nạp lại sau khi có cột lọc), thư viện đóng
   * @param rejected số câu bị loại theo lý do đầu tiên: figure, mismatch, structure, noAnswer
   */
  record Listing(
      boolean loaded,
      int total,
      Map<String, Integer> usable,
      Map<String, Integer> rejected,
      List<Topic> topics,
      List<Card> items,
      String nextCursor) {}

  /** Một ý đúng / sai kèm đáp án; {@code ai}: đáp án ý này do AI giải. */
  record Statement(String key, String text, boolean correct, boolean ai) {}

  /**
   * Bản chép một câu kèm đáp án.
   *
   * @param answer chữ phương án hoặc đáp số; null với đúng / sai
   * @param roundDigits số chữ số làm tròn đọc từ lời đề; null khi đề không yêu cầu
   * @param solution null khi kho không có lời giải
   */
  record Copy(
      String code,
      String type,
      Topic topic,
      String sourceLabel,
      String stem,
      List<Choice> options,
      List<Statement> statements,
      String answer,
      boolean aiAnswer,
      String solution,
      boolean aiSolution,
      Integer roundDigits) {}

  Listing list(Filter filter);

  /** Mã câu → bản chép. Mã lạ hoặc câu không dùng được thì vắng trong kết quả. */
  Map<String, Copy> copy(List<String> codes);
}
