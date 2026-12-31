package vn.geo.server.quiz.internal.repo;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.sql.Types;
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
      Instant submittedAt,
      String submitMode,
      long lastSeq) {}

  public record Answer(UUID questionId, String value) {}

  /** Đáp án đã lưu kèm số thứ tự bản lưu; {@code value} là JSON, "null" = đã bỏ chọn. */
  public record Stored(UUID questionId, String value, long seq) {}

  /** Dòng lượt làm đã khoá. */
  public record Attempt(
      UUID id, Instant deadlineAt, Instant submittedAt, String submitMode, long lastSeq) {}

  private static final String MINE =
      """
      -- sqllint:allow=ownership lớp và thành viên lớp (iam) để lọc bài theo quan hệ học sinh (US-DT-B02)
      SELECT q.id, q.title, c.name, q.question_count, q.open_at, q.due_at, q.duration_min, q.release_at,
             a.id, a.started_at, a.deadline_at, a.submitted_at,
             a.submit_mode, a.last_seq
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

  /**
   * Em còn lượt chưa nộp (kể cả đã tự chốt, còn nhận bản muộn) có hạn riêng sau {@code cutoff}. Cố
   * ý không lọc theo thành viên lớp hay lớp lưu trữ (PO-95): em đã đọc đề.
   */
  public boolean hasOpenAttempt(UUID studentId, Instant cutoff) {
    return jdbc.sql(
            """
            SELECT 1 FROM quiz_attempt a WHERE a.org_id = :orgId AND a.student_id = :u
              AND a.deadline_at > :cutoff
              AND (a.submitted_at IS NULL OR a.submit_mode = 'timeout') LIMIT 1
            """)
        .param("u", studentId)
        .param("cutoff", Timestamp.from(cutoff))
        .query(Integer.class)
        .optional()
        .isPresent();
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

  /** Khoá dòng lượt làm tới hết giao dịch: lưu, nộp, chốt cùng lúc phải xếp hàng. */
  public Attempt lock(UUID attemptId) {
    return jdbc.sql(
            """
            SELECT a.id, a.deadline_at, a.submitted_at, a.submit_mode, a.last_seq FROM quiz_attempt a
            WHERE a.org_id = :orgId AND a.id = :a FOR UPDATE
            """)
        .param("a", attemptId)
        .query((rs, i) ->
            new Attempt(
                rs.getObject(1, UUID.class),
                QuizRepository.instant(rs, 2),
                QuizRepository.instant(rs, 3),
                rs.getString(4),
                rs.getLong(5)))
        .single();
  }

  public List<Stored> stored(UUID attemptId) {
    return jdbc.sql(
            """
            SELECT w.question_id, w.value, w.save_seq FROM quiz_answer w
            WHERE w.org_id = :orgId AND w.attempt_id = :a LIMIT 500
            """)
        .param("a", attemptId)
        .query((rs, i) -> new Stored(rs.getObject(1, UUID.class), rs.getString(2), rs.getLong(3)))
        .list();
  }

  public void write(UUID attemptId, UUID questionId, String value, long seq, Instant now) {
    jdbc.sql(
            """
            INSERT INTO quiz_answer (org_id, attempt_id, question_id, value, save_seq, saved_at)
            VALUES (:orgId, :a, :q, CAST(:v AS jsonb), :seq, :now)
            ON CONFLICT (org_id, attempt_id, question_id)
            DO UPDATE SET value = excluded.value, save_seq = excluded.save_seq, saved_at = excluded.saved_at
            """)
        .param("a", attemptId)
        .param("q", questionId)
        .param("v", value)
        .param("seq", seq)
        .param("now", Timestamp.from(now))
        .update();
  }

  /** Ghi số bản lưu lớn nhất; {@code late} chỉ bật, không tắt. */
  public void seen(UUID attemptId, long lastSeq, boolean late) {
    jdbc.sql(
            """
            UPDATE quiz_attempt SET last_seq = :seq, late = late OR :late
            WHERE org_id = :orgId AND id = :a
            """)
        .param("seq", lastSeq)
        .param("late", late)
        .param("a", attemptId)
        .update();
  }

  public void markSubmitted(UUID attemptId, Instant at, String mode, boolean replace) {
    jdbc.sql(
            """
            UPDATE quiz_attempt SET submitted_at = :at, submit_mode = :mode
            WHERE org_id = :orgId AND id = :a AND (:replace OR submitted_at IS NULL)
            """)
        .param("at", Timestamp.from(at))
        .param("mode", mode)
        .param("replace", replace)
        .param("a", attemptId)
        .update();
  }

  public void clearGrades(UUID attemptId) {
    jdbc.sql("DELETE FROM quiz_answer_grade WHERE org_id = :orgId AND attempt_id = :a")
        .param("a", attemptId)
        .update();
  }

  public void addGrade(
      UUID attemptId, UUID questionId, String result, BigDecimal points, String statements) {
    jdbc.sql(
            """
            INSERT INTO quiz_answer_grade (org_id, attempt_id, question_id, result, points, statements)
            VALUES (:orgId, :a, :q, :result, :points, CAST(:statements AS jsonb))
            """)
        .param("a", attemptId)
        .param("q", questionId)
        .param("result", result)
        .param("points", points)
        .param("statements", statements, Types.VARCHAR)
        .update();
  }

  public void setScore(
      UUID attemptId, BigDecimal score, int pending, int rulesVersion, Instant now) {
    jdbc.sql(
            """
            UPDATE quiz_attempt SET score = :score, pending_count = :pending,
                   grading_rules_version = :version, graded_at = :now
            WHERE org_id = :orgId AND id = :a
            """)
        .param("score", score)
        .param("pending", pending)
        .param("version", rulesVersion)
        .param("now", Timestamp.from(now))
        .param("a", attemptId)
        .update();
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
        QuizRepository.instant(rs, 12),
        rs.getString(13),
        rs.getLong(14));
  }
}
