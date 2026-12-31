package vn.geo.server.quiz.internal.repo;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Repository;
import vn.geo.server.common.db.TenantJdbc;

/** SQL bài giao trắc nghiệm. Mọi câu lệnh lọc theo trường của người gọi ({@code :orgId}). */
@Repository
public class QuizRepository {

  /** Một bài giao (không kèm đề). */
  public record Quiz(
      UUID id,
      UUID teacherId,
      UUID classId,
      String className,
      UUID examSetId,
      String examCode,
      String title,
      int questionCount,
      BigDecimal totalPoints,
      Instant openAt,
      Instant dueAt,
      int durationMin,
      Instant releaseAt) {}

  /** Thân ghi mới. */
  public record NewQuiz(
      UUID id,
      UUID teacherId,
      UUID classId,
      UUID examSetId,
      String examCode,
      String title,
      String paper,
      int questionCount,
      BigDecimal totalPoints,
      Instant openAt,
      Instant dueAt,
      int durationMin,
      Instant releaseAt,
      Instant releaseChosenAt) {}

  /** Bài cùng bộ đề đang giao ở lớp khác. */
  public record OtherClass(String className, Instant dueAt) {}

  private static final String SELECT =
      """
      -- sqllint:allow=ownership tên lớp (iam) kèm bài giao
      SELECT q.id, q.teacher_id, q.class_id, c.name, q.exam_set_id, q.exam_code, q.title, q.question_count,
             q.total_points, q.open_at, q.due_at, q.duration_min, q.release_at
      FROM quiz_assignment q
      JOIN class c ON c.org_id = :orgId AND c.id = q.class_id
      """;

  private final TenantJdbc jdbc;

  public QuizRepository(TenantJdbc jdbc) {
    this.jdbc = jdbc;
  }

  /** Lớp chưa lưu trữ do chính giáo viên dạy. */
  public boolean ownsOpenClass(UUID teacherId, UUID classId) {
    return jdbc.sql(
            """
            SELECT EXISTS (SELECT 1 FROM class c WHERE c.org_id = :orgId AND c.id = :c
                             AND c.teacher_id = :t AND c.archived_at IS NULL LIMIT 1)
            -- sqllint:allow=ownership đọc lớp (iam) để kiểm chủ lớp trước khi giao bài (US-DT-B01)
            """)
        .param("c", classId)
        .param("t", teacherId)
        .query(Boolean.class)
        .single();
  }

  public Optional<OtherClass> openElsewhere(UUID examSetId, UUID classId, Instant now) {
    return jdbc.sql(
            """
            SELECT c.name, q.due_at FROM quiz_assignment q
            JOIN class c ON c.org_id = :orgId AND c.id = q.class_id
            WHERE q.org_id = :orgId AND q.exam_set_id = :s AND q.class_id <> :c AND q.release_at > :now
            ORDER BY q.due_at DESC LIMIT 1
            -- sqllint:allow=ownership tên lớp (iam) trong cảnh báo cùng đề giao hai lớp (B01-SC5)
            """)
        .param("s", examSetId)
        .param("c", classId)
        .param("now", Timestamp.from(now))
        .query((rs, i) -> new OtherClass(rs.getString(1), instant(rs, 2)))
        .optional();
  }

  public void insert(NewQuiz n) {
    jdbc.sql(
            """
            INSERT INTO quiz_assignment (id, org_id, teacher_id, class_id, exam_set_id, exam_code, title, paper,
                                         question_count, total_points, open_at, due_at, duration_min, release_at,
                                         release_chosen_at)
            VALUES (:id, :orgId, :t, :c, :s, :code, :title, CAST(:paper AS jsonb), :n, :points, :open, :due, :min,
                    :release, :chosen)
            """)
        .param("id", n.id())
        .param("t", n.teacherId())
        .param("c", n.classId())
        .param("s", n.examSetId())
        .param("code", n.examCode())
        .param("title", n.title())
        .param("paper", n.paper())
        .param("n", n.questionCount())
        .param("points", n.totalPoints())
        .param("open", Timestamp.from(n.openAt()))
        .param("due", Timestamp.from(n.dueAt()))
        .param("min", n.durationMin())
        .param("release", Timestamp.from(n.releaseAt()))
        .param("chosen", n.releaseChosenAt() == null ? null : Timestamp.from(n.releaseChosenAt()))
        .update();
  }

  public Optional<Quiz> ofTeacher(UUID teacherId, UUID id) {
    return jdbc.sql(SELECT + " WHERE q.org_id = :orgId AND q.teacher_id = :t AND q.id = :id")
        .param("t", teacherId)
        .param("id", id)
        .query(QuizRepository::map)
        .optional();
  }

  public List<Quiz> listOfTeacher(UUID teacherId, UUID classId) {
    return jdbc.sql(
            SELECT
                + """
                 WHERE q.org_id = :orgId AND q.teacher_id = :t AND (CAST(:c AS uuid) IS NULL OR q.class_id = :c)
                ORDER BY q.due_at DESC, q.id DESC LIMIT 200
                -- sqllint:allow=ownership tên lớp (iam) trong danh sách bài giao
                """)
        .param("t", teacherId)
        .param("c", classId)
        .query(QuizRepository::map)
        .list();
  }

  static Quiz map(ResultSet rs, int i) throws SQLException {
    return new Quiz(
        rs.getObject(1, UUID.class),
        rs.getObject(2, UUID.class),
        rs.getObject(3, UUID.class),
        rs.getString(4),
        rs.getObject(5, UUID.class),
        rs.getString(6),
        rs.getString(7),
        rs.getInt(8),
        plain(rs.getBigDecimal(9)),
        instant(rs, 10),
        instant(rs, 11),
        rs.getInt(12),
        instant(rs, 13));
  }

  /** Bỏ số 0 thừa mà không ra dạng mũ (10.000 → 10, không phải 1E+1). */
  private static BigDecimal plain(BigDecimal v) {
    return new BigDecimal(v.stripTrailingZeros().toPlainString());
  }

  static Instant instant(ResultSet rs, int col) throws SQLException {
    OffsetDateTime t = rs.getObject(col, OffsetDateTime.class);
    return t == null ? null : t.toInstant();
  }
}
