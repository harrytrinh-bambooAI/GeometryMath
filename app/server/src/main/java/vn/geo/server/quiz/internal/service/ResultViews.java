package vn.geo.server.quiz.internal.service;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import tools.jackson.databind.JsonNode;

/**
 * Kết quả đề (US-DT-E01, E02): CÓ đáp án và điểm. Chỉ trả cho thầy cô chủ bài giao, hoặc cho em từ
 * giờ công bố. Đường trước công bố dùng {@link StudentViews}, không dùng lớp này.
 */
public final class ResultViews {

  /** Câu kèm đáp án đúng: chữ phương án, đáp số, hoặc khoá ý → đúng / sai. */
  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Keyed(
      int number,
      UUID questionId,
      String type,
      BigDecimal points,
      String stem,
      List<StudentViews.Choice> options,
      List<StudentViews.Choice> statements,
      Object key) {}

  /** Câu của em sau công bố: thêm em chọn gì, nhãn, điểm câu (câu chờ không có điểm). */
  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Mine(
      int number,
      UUID questionId,
      String type,
      BigDecimal points,
      String stem,
      List<StudentViews.Choice> options,
      List<StudentViews.Choice> statements,
      Object key,
      JsonNode chosen,
      String mark,
      BigDecimal earned) {}

  /** Một ô của bảng em × câu. */
  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Cell(UUID questionId, String mark, BigDecimal earned, JsonNode value) {}

  /** Một em; chưa nộp thì không có điểm và {@code answers} rỗng. */
  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record Student(
      UUID studentId,
      String name,
      String state,
      Boolean late,
      BigDecimal total,
      Boolean provisional,
      List<Cell> answers) {}

  public record TeacherResult(
      Instant serverTime,
      QuizAssignService.TeacherQuiz quiz,
      List<Keyed> questions,
      List<Student> students) {}

  @JsonInclude(JsonInclude.Include.NON_NULL)
  public record StudentResult(
      Instant serverTime,
      StudentViews.Card quiz,
      boolean attempted,
      BigDecimal total,
      BigDecimal maxTotal,
      Boolean provisional,
      List<Mine> questions) {}

  private ResultViews() {}
}
