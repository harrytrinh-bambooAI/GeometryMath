package vn.geo.server.quiz.internal.repo;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Repository;
import vn.geo.server.common.db.TenantJdbc;
import vn.geo.server.common.id.Uuid7;

/**
 * SQL phía học sinh. Mọi truy vấn bài giao đi qua quan hệ "đang học ở lớp chưa lưu trữ": không có
 * đường đọc bài theo mã mà bỏ qua quan hệ đó.
 */
@Repository
public class QuizAttemptRepository {

  /** Bài giao nhìn từ một em, kèm lượt làm của em nếu có. */
  public record Mine(
      UUID id,
      String title,
      String className,
      int questionCount,
      Instant openAt,
      Instant dueAt,
      int durationMin,
      Instant releaseAt,
      UUID attemptId,
      Instant startedAt,
      Instant deadlineAt,
      Instant submittedAt) {}

  public record Answer(UUID questionId, String value) {}

  private static final String MINE =
      """
      -- sqllint:allow=ownership lớp và thành viên lớp (iam) để lọc bài theo quan hệ học sinh (US-DT-B02)
      SELECT q.id, q.title, c.name, q.question_count, q.open_at, q.due_at, q.duration_min, q.release_at,
             a.id, a.started_at, a.deadline_at, a.submitted_at
      FROM quiz_assignment q
      JOIN class c ON c.org_id = :orgId AND c.id = q.class_id AND c.archived_at IS NULL
      JOIN class_member m ON m.org_id = :orgId AND m.class_id = q.class_id AND m.user_id = :u AND m.status = 'active'
      LEFT JOIN quiz_attempt a ON a.org_id = :orgId AND a.assignment_id = q.id AND a.student_id = :u
      """;

  private final TenantJdbc jdbc;

  public QuizAttemptRepository(TenantJdbc jdbc) {
    this.jdbc = jdbc;
  }

  public List<Mine> list(UUID studentId) {
    return jdbc.sql(MINE + " WHERE q.org_id = :orgId ORDER BY q.due_at DESC, q.id DESC LIMIT 200")
        .param("u", studentId)
        .query(QuizAttemptRepository::map)
        .list();
  }

  public Optional<Mine> one(UUID studentId, UUID quizId) {
    return jdbc.sql(MINE + " WHERE q.org_id = :orgId AND q.id = :id LIMIT 1")
        .param("u", studentId)
        .param("id", quizId)
        .query(QuizAttemptRepository::map)
        .optional();
  }

  /** Bản chụp đề (CÓ ĐÁP ÁN): chỉ tầng dịch vụ dùng, sau khi đã kiểm quan hệ và lượt làm. */
  public String paper(UUID quizId) {
    return jdbc.sql("SELECT q.paper FROM quiz_assignment q WHERE q.org_id = :orgId AND q.id = :id")
        .param("id", quizId)
        .query(String.class)
        .single();
  }

  /** Tạo lượt làm; đã có (kể cả do yêu cầu chạy cùng lúc) thì giữ nguyên lượt cũ. */
  public void insertIfAbsent(UUID quizId, UUID studentId, Instant startedAt, Instant deadlineAt) {
    jdbc.sql(
            """
            INSERT INTO quiz_attempt (id, org_id, assignment_id, student_id, started_at, deadline_at)
            VALUES (:id, :orgId, :q, :u, :started, :deadline)
            ON CONFLICT (org_id, assignment_id, student_id) DO NOTHING
            """)
        .param("id", Uuid7.next())
        .param("q", quizId)
        .param("u", studentId)
        .param("started", Timestamp.from(startedAt))
        .param("deadline", Timestamp.from(deadlineAt))
        .update();
  }

  public List<Answer> answers(UUID attemptId) {
    return jdbc.sql(
            """
            SELECT w.question_id, w.value FROM quiz_answer w
            WHERE w.org_id = :orgId AND w.attempt_id = :a ORDER BY w.question_id LIMIT 500
            """)
        .param("a", attemptId)
        .query((rs, i) -> new Answer(rs.getObject(1, UUID.class), rs.getString(2)))
        .list();
  }

  private static Mine map(ResultSet rs, int i) throws SQLException {
    return new Mine(
        rs.getObject(1, UUID.class),
        rs.getString(2),
        rs.getString(3),
        rs.getInt(4),
        QuizRepository.instant(rs, 5),
        QuizRepository.instant(rs, 6),
        rs.getInt(7),
        QuizRepository.instant(rs, 8),
        rs.getObject(9, UUID.class),
        QuizRepository.instant(rs, 10),
        QuizRepository.instant(rs, 11),
        QuizRepository.instant(rs, 12));
  }
}
