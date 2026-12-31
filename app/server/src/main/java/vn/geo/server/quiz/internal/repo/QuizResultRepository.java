package vn.geo.server.quiz.internal.repo;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Repository;
import vn.geo.server.common.db.TenantJdbc;

/**
 * SQL đọc kết quả (US-DT-E01, E02). Có đáp án và điểm: người gọi đã kiểm quyền (chủ bài giao, hoặc
 * em của lớp sau giờ công bố) trước khi gọi.
 */
@Repository
public class QuizResultRepository {

  /** Một em của bảng kết quả; chưa bắt đầu thì {@code attemptId} rỗng. */
  public record Row(
      UUID studentId,
      String name,
      UUID attemptId,
      Instant deadlineAt,
      Instant submittedAt,
      String submitMode,
      boolean late,
      BigDecimal score,
      Integer pending) {}

  /** Điểm đã chấm của một lượt. */
  public record Score(BigDecimal score, int pending) {}

  /** Đáp án đã lưu kèm kết quả máy chấm; {@code value} là JSON. */
  public record Graded(
      UUID attemptId, UUID questionId, String value, String result, BigDecimal points) {}

  private final TenantJdbc jdbc;

  public QuizResultRepository(TenantJdbc jdbc) {
    this.jdbc = jdbc;
  }

  /**
   * Em đang học của lớp và em đã rời nhưng có lượt làm, theo thứ tự danh sách lớp (name_key), không
   * theo điểm (PO-04).
   */
  public List<Row> classRows(UUID quizId) {
    return jdbc.sql(
            """
            SELECT u.id, u.display_name, a.id, a.deadline_at, a.submitted_at, a.submit_mode, a.late,
                   a.score, a.pending_count
            FROM quiz_assignment q
            JOIN class_member m ON m.org_id = :orgId AND m.class_id = q.class_id
            JOIN app_user u ON u.org_id = :orgId AND u.id = m.user_id AND u.deactivated_at IS NULL
            LEFT JOIN quiz_attempt a ON a.org_id = :orgId AND a.assignment_id = q.id AND a.student_id = m.user_id
            WHERE q.org_id = :orgId AND q.id = :q AND (m.status = 'active' OR a.id IS NOT NULL)
            ORDER BY m.name_key, m.user_id LIMIT 200
            -- sqllint:allow=ownership thành viên lớp và tên (iam) của lớp mình dạy (US-DT-E01)
            """)
        .param("q", quizId)
        .query((rs, i) ->
            new Row(
                rs.getObject(1, UUID.class),
                rs.getString(2),
                rs.getObject(3, UUID.class),
                QuizRepository.instant(rs, 4),
                QuizRepository.instant(rs, 5),
                rs.getString(6),
                rs.getBoolean(7),
                rs.getBigDecimal(8),
                rs.getObject(9, Integer.class)))
        .list();
  }

  public Score score(UUID attemptId) {
    return jdbc.sql(
            """
            SELECT a.score, a.pending_count FROM quiz_attempt a
            WHERE a.org_id = :orgId AND a.id = :a
            """)
        .param("a", attemptId)
        .query((rs, i) -> new Score(rs.getBigDecimal(1), rs.getInt(2)))
        .single();
  }

  /** Đáp án và điểm từng câu của mọi lượt làm một bài (hoặc chỉ một lượt). */
  public List<Graded> graded(UUID quizId, UUID onlyAttempt) {
    return jdbc.sql(
            """
            SELECT g.attempt_id, g.question_id, w.value, g.result, g.points
            FROM quiz_attempt a
            JOIN quiz_answer_grade g ON g.org_id = :orgId AND g.attempt_id = a.id
            LEFT JOIN quiz_answer w ON w.org_id = :orgId AND w.attempt_id = g.attempt_id
                 AND w.question_id = g.question_id
            WHERE a.org_id = :orgId AND a.assignment_id = :q
                  AND (CAST(:a AS uuid) IS NULL OR a.id = :a)
            LIMIT 40000
            """)
        .param("q", quizId)
        .param("a", onlyAttempt)
        .query((rs, i) ->
            new Graded(
                rs.getObject(1, UUID.class),
                rs.getObject(2, UUID.class),
                rs.getString(3),
                rs.getString(4),
                rs.getBigDecimal(5)))
        .list();
  }
}
