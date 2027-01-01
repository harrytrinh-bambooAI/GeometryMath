package vn.geo.server.it;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import vn.geo.server.aigrade.internal.shadow.repo.ShadowRepository;
import vn.geo.server.aigrade.internal.shadow.service.ShadowService;
import vn.geo.server.common.id.Uuid7;

/**
 * K-GEOEX94 (V905): job ghi bù chỉ đọc hàng chờ {@code approved_grade.shadow_due}, và bài không bao
 * giờ ghi được cặp không được chiếm đầu hàng. Mọi dữ liệu nằm trong một giao dịch bị quay lui.
 */
class ShadowBackfillQueueIT extends AbstractIT {

  @Autowired ShadowRepository repo;
  @Autowired ShadowService service;
  @Autowired JdbcClient jdbc;
  @Autowired PlatformTransactionManager tx;

  private final UUID org = Uuid7.next();

  @Test
  @DisplayName("50 bài AI đề xuất không lấy mẫu không chặn bài song song thiếu cặp phía sau")
  void unfillableRowsDoNotStarveTheQueue() {
    rolledBack(x -> {
      UUID ai = assignment("ai_proposal", "BC-01");
      for (int i = 0; i < 50; i++) {
        approve(ai, "BN-" + (100 + i), "2000-01-01");
      }
      UUID late = approve(assignment("parallel", "BC-02"), "BN-01", "2000-01-02");

      service.backfillPending(50);
      service.backfillPending(50);

      assertThat(repo.pairs(org, late)).hasSize(2);
      assertThat(queued()).isEmpty();
    });
  }

  @Test
  @DisplayName("hàng chờ: đủ cặp thì đóng, chưa ghi được thì lùi xuống cuối, đổi chế độ thì mở")
  void queueFollowsTheRows() {
    rolledBack(x -> {
      UUID manual = assignment("manual", "BC-03");
      UUID m = approve(manual, "BN-01", "2000-01-01");
      UUID parallel = assignment("parallel", "BC-04");
      UUID first = approve(parallel, "BN-01", "2000-01-02");
      UUID second = approve(parallel, "BN-02", "2000-01-03");
      assertThat(orphans()).containsExactly(first, second); // bài chấm tay không vào hàng chờ

      // bài đang nộp lại (chưa duyệt): giữ trong hàng nhưng không đứng đầu
      update("UPDATE submission SET grading_state = 'waiting' WHERE id = :id", first);
      service.backfillPending(1);
      assertThat(orphans()).containsExactly(second, first);

      service.backfillPending(1);
      assertThat(repo.pairs(org, second)).hasSize(2);
      assertThat(queued()).containsExactly(first);

      jdbc.sql("ALTER TABLE graded_assignment ENABLE ALWAYS TRIGGER graded_assignment_shadow_due")
          .update();
      parents(() ->
          update("UPDATE graded_assignment SET grading_mode = 'parallel' WHERE id = :id", manual));
      assertThat(orphans()).containsExactly(m, first);
    });
  }

  private void rolledBack(Consumer<Object> body) {
    new TransactionTemplate(tx)
        .executeWithoutResult(status -> {
          status.setRollbackOnly();
          body.accept(status);
        });
  }

  private List<UUID> orphans() {
    return repo.orphans(1000).stream()
        .filter(o -> o.orgId().equals(org))
        .map(ShadowRepository.Orphan::submissionId)
        .toList();
  }

  private List<UUID> queued() {
    return jdbc.sql(
            "SELECT submission_id FROM approved_grade WHERE org_id = :org AND shadow_due IS NOT NULL")
        .param("org", org)
        .query(UUID.class)
        .list();
  }

  private void update(String sql, UUID id) {
    jdbc.sql(sql).param("id", id).update();
  }

  /** Bảng cha không cần cho câu ghi bù: bỏ khoá ngoại (và trigger) khi thêm. */
  private void parents(Runnable insert) {
    jdbc.sql("SET LOCAL session_replication_role = replica").update();
    insert.run();
    jdbc.sql("SET LOCAL session_replication_role = origin").update();
  }

  private UUID assignment(String mode, String code) {
    UUID id = Uuid7.next();
    parents(() -> {
      jdbc.sql(
              "INSERT INTO graded_assignment (id, org_id, teacher_id, class_id, code, title,"
                  + " problem_version_id, rubric_version_id, scale, due_at, grading_mode)"
                  + " VALUES (:id, :org, :id, :id, :code, 't', :id, :id, 10, now(), :mode)")
          .param("id", id)
          .param("org", org)
          .param("code", code)
          .param("mode", mode)
          .update();
      for (int ord = 1; ord <= 2; ord++) {
        jdbc.sql(
                "INSERT INTO rubric_criterion (id, org_id, rubric_version_id, ord, name,"
                    + " max_points) VALUES (:c, :org, :id, :ord, 'tc', 5)")
            .param("c", Uuid7.next())
            .param("org", org)
            .param("id", id)
            .param("ord", ord)
            .update();
      }
    });
    return id;
  }

  /**
   * Bài nộp đã duyệt lần đầu, chưa có cặp; {@code approved_grade} thêm như ứng dụng (có trigger).
   */
  private UUID approve(UUID assignment, String code, String day) {
    UUID id = Uuid7.next();
    parents(() ->
        jdbc.sql(
                "INSERT INTO submission (id, org_id, assignment_id, student_id, class_id, code,"
                    + " grading_state, academic_year)"
                    + " VALUES (:id, :org, :a, :id, :a, :code, 'approved', '2026-2027')")
            .param("id", id)
            .param("org", org)
            .param("a", assignment)
            .param("code", code)
            .update());
    jdbc.sql(
            "INSERT INTO approved_grade (id, org_id, submission_id, assignment_id, class_id,"
                + " student_id, seq, submission_version, rubric_version_id, criteria, total,"
                + " approved_by, approved_at, academic_year) VALUES (:g, :org, :id, :a, :a, :id, 1,"
                + " 1, :a, CAST(:cr AS jsonb), 8, :a, CAST(:at AS timestamptz), '2026-2027')")
        .param("g", Uuid7.next())
        .param("org", org)
        .param("id", id)
        .param("a", assignment)
        .param("cr", "[{\"ord\":1,\"points\":4},{\"ord\":2,\"points\":4}]")
        .param("at", day)
        .update();
    return id;
  }
}
