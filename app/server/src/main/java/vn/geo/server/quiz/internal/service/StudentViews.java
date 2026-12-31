package vn.geo.server.quiz.internal.service;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.JsonNode;

/**
 * Dữ liệu được gửi về máy em trước công bố (M1-STORY mục 5). Đây là DANH SÁCH CHO PHÉP: chỉ trường
 * khai ở đây mới ra ngoài. Không có đáp án, lời giải, cờ, nguồn, mã kho, đúng / sai, điểm đạt. Thêm
 * trường nào cũng phải có trong mục 5.
 */
public final class StudentViews {

  /** Thông tin bài; trường rỗng vắng mặt (trước giờ mở chỉ có tên, lớp, giờ mở, hạn). */
  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Card(
      UUID id,
      String title,
      String className,
      String status,
      Instant openAt,
      Instant dueAt,
      Integer durationMinutes,
      Integer questionCount,
      Instant releaseAt,
      Instant startedAt,
      Instant deadlineAt,
      Instant submittedAt,
      String message) {

    Card withoutMessage() {
      return new Card(
          id,
          title,
          className,
          status,
          openAt,
          dueAt,
          durationMinutes,
          questionCount,
          releaseAt,
          startedAt,
          deadlineAt,
          submittedAt,
          null);
    }
  }

  /** Một phương án hoặc một ý: chữ và khoá, không đúng / sai. */
  public record Choice(String key, String text) {}

  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Question(
      int number,
      UUID questionId,
      String type,
      BigDecimal points,
      String stem,
      List<Choice> options,
      List<Choice> statements) {}

  /** Đáp án em đã lưu. */
  public record Saved(UUID questionId, JsonNode value) {}

  public record Listing(Instant serverTime, List<Card> items) {}

  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Detail(
      Instant serverTime, Card quiz, List<Question> questions, List<Saved> answers, Long saveSeq) {}

  /** Trả cho tự lưu: chỉ trạng thái, giờ, số bản lưu. */
  public record SaveAck(
      Instant serverTime, String status, Instant deadlineAt, Instant releaseAt, long saveSeq) {}

  /** Trả cho nộp: chỉ trạng thái, giờ nộp, giờ công bố. */
  public record SubmitAck(
      Instant serverTime, String status, Instant submittedAt, Instant releaseAt, String message) {}

  private StudentViews() {}
}
