package vn.geo.server.quiz.internal.repo;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Repository;
import vn.geo.server.common.db.TenantJdbc;

/** Sổ quyết định chấm tay (US-DT-D02): chỉ thêm dòng. Người gọi đã kiểm quyền. */
@Repository
public class QuizDecisionRepository {

  /**
   * Quyết định mới nhất của một câu trong một lượt. {@code value} là JSON chữ em gõ lúc chấm;
   * {@code autoResult} là kết quả máy chấm chữ đó.
   */
  public record Decision(
      UUID attemptId,
      UUID questionId,
      String value,
      String autoResult,
      boolean correct,
      String by,
      Instant at) {}

  private final TenantJdbc jdbc;

  public QuizDecisionRepository(TenantJdbc jdbc) {
    this.jdbc = jdbc;
  }

  /** Của mọi lượt làm một bài (hoặc chỉ một lượt). */
  public List<Decision> latest(UUID quizId, UUID onlyAttempt) {
    return jdbc.sql(
            """
            SELECT DISTINCT ON (d.attempt_id, d.question_id)
                   d.attempt_id, d.question_id, d.value, d.auto_result, d.correct, u.display_name, d.decided_at
            FROM quiz_attempt a
            JOIN quiz_grade_decision d ON d.org_id = :orgId AND d.attempt_id = a.id
            JOIN app_user u ON u.org_id = :orgId AND u.id = d.decided_by
            WHERE a.org_id = :orgId AND a.assignment_id = :q
                  AND (CAST(:a AS uuid) IS NULL OR a.id = :a)
            ORDER BY d.attempt_id, d.question_id, d.seq DESC
            LIMIT 40000
            -- sqllint:allow=ownership tên (iam) của thầy cô đã chấm (US-DT-D02)
            """)
        .param("q", quizId)
        .param("a", onlyAttempt)
        .query((rs, i) ->
            new Decision(
                rs.getObject(1, UUID.class),
                rs.getObject(2, UUID.class),
                rs.getString(3),
                rs.getString(4),
                rs.getBoolean(5),
                rs.getString(6),
                QuizRepository.instant(rs, 7)))
        .list();
  }

  public void add(
      UUID attemptId,
      UUID questionId,
      String value,
      String autoResult,
      String resultBefore,
      boolean correct,
      UUID decidedBy,
      Instant at) {
    jdbc.sql(
            """
            INSERT INTO quiz_grade_decision (org_id, attempt_id, question_id, value, auto_result,
                   result_before, correct, decided_by, decided_at)
            VALUES (:orgId, :a, :q, CAST(:v AS jsonb), :auto, :before, :correct, :by, :at)
            """)
        .param("a", attemptId)
        .param("q", questionId)
        .param("v", value)
        .param("auto", autoResult)
        .param("before", resultBefore)
        .param("correct", correct)
        .param("by", decidedBy)
        .param("at", Timestamp.from(at))
        .update();
  }
}
