package vn.geo.server.it;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import vn.geo.server.aigrade.internal.proposal.repo.ProposalRepository;
import vn.geo.server.aigrade.internal.shadow.repo.ShadowRepository;
import vn.geo.server.common.id.Uuid7;

/**
 * K-GEOEX86 (V903), K-GEOEX93 (V904): câu của hai job nền (AI đề xuất, chạy song song) chỉ đọc hàng
 * chờ {@code ocr_artifact.ai_open}, không duyệt lịch sử. Cờ phải luôn là tập chứa việc chờ. Mọi dữ
 * liệu nằm trong một giao dịch bị quay lui.
 */
class ProposalPendingIT extends AbstractIT {

  @Autowired ProposalRepository repo;
  @Autowired ShadowRepository shadow;
  @Autowired JdbcClient jdbc;
  @Autowired PlatformTransactionManager tx;

  private final UUID org = Uuid7.next();

  @Test
  @DisplayName("cờ hàng chờ theo bản đọc chữ mới, đề xuất thêm/xoá, đổi chế độ chấm")
  void queueFlagFollowsTheRows() {
    new TransactionTemplate(tx)
        .executeWithoutResult(status -> {
          status.setRollbackOnly();
          UUID ai = assignment("ai_proposal", "BC-01");
          UUID manual = assignment("manual", "BC-02");
          Sub s = submission(ai, "BN-01");
          Sub m = submission(manual, "BN-01");

          UUID v1 = ocr(s, 1, "done");
          ocr(m, 1, "done");
          assertThat(open()).containsExactly(v1); // bài chấm tay không vào hàng chờ
          assertThat(pending()).containsExactly(v1);

          UUID v2 = ocr(s, 2, "done");
          assertThat(open()).containsExactly(v2);
          assertThat(pending()).containsExactly(v2);

          propose(s, v2, 2);
          assertThat(open()).isEmpty();
          assertThat(pending()).isEmpty();

          update("DELETE FROM ai_grade_proposal WHERE org_id = :org");
          assertThat(pending()).containsExactly(v2); // "Thử chấm lại" xoá đề xuất

          ocr(s, 3, "failed");
          assertThat(open()).isEmpty();
          assertThat(pending()).isEmpty();

          // sửa hàng vừa thêm trong cùng giao dịch thì PostgreSQL kiểm lại khoá ngoại (bảng cha
          // giả): chạy
          // ở vai replica, trigger cần kiểm bật ALWAYS (quay lui cùng giao dịch)
          jdbc.sql("ALTER TABLE graded_assignment ENABLE ALWAYS TRIGGER graded_assignment_ai_open")
              .update();
          parents(() ->
              update(
                  "UPDATE graded_assignment SET grading_mode = 'ai_proposal'"
                      + " WHERE org_id = :org AND code = 'BC-02'"));
          assertThat(pending()).hasSize(1);
          assertThat(open()).isEqualTo(pending());
        });
  }

  @Test
  @DisplayName("hàng chờ chạy song song: cùng cờ, hai job không lấy việc của nhau")
  void parallelQueueUsesTheSameFlag() {
    new TransactionTemplate(tx)
        .executeWithoutResult(status -> {
          status.setRollbackOnly();
          UUID parallel = assignment("parallel", "BC-03");
          UUID manual = assignment("manual", "BC-04");
          Sub s = submission(parallel, "BN-01");
          Sub m = submission(manual, "BN-01");

          UUID v1 = ocr(s, 1, "done");
          ocr(m, 1, "done");
          assertThat(open()).containsExactly(v1);
          assertThat(parallelPending()).containsExactly(v1);
          assertThat(pending()).isEmpty();

          propose(s, v1, 1);
          assertThat(parallelPending()).isEmpty();
          update("DELETE FROM ai_grade_proposal WHERE org_id = :org");
          assertThat(parallelPending()).containsExactly(v1);

          jdbc.sql("ALTER TABLE graded_assignment ENABLE ALWAYS TRIGGER graded_assignment_ai_open")
              .update();
          parents(() ->
              update(
                  "UPDATE graded_assignment SET grading_mode = 'parallel'"
                      + " WHERE org_id = :org AND code = 'BC-04'"));
          assertThat(parallelPending()).hasSize(2);
          assertThat(open()).containsExactlyInAnyOrderElementsOf(parallelPending());
        });
  }

  private List<UUID> parallelPending() {
    return shadow.pending(50).stream()
        .filter(c -> c.orgId().equals(org))
        .map(ProposalRepository.Candidate::ocrId)
        .toList();
  }

  private record Sub(UUID id, UUID version, UUID student) {}

  private void update(String sql) {
    jdbc.sql(sql).param("org", org).update();
  }

  /** Bảng cha không cần cho câu pending: bỏ khoá ngoại (và trigger) khi thêm. */
  private void parents(Runnable insert) {
    jdbc.sql("SET LOCAL session_replication_role = replica").update();
    insert.run();
    jdbc.sql("SET LOCAL session_replication_role = origin").update();
  }

  private UUID assignment(String mode, String code) {
    UUID id = Uuid7.next();
    parents(() ->
        jdbc.sql(
                "INSERT INTO graded_assignment (id, org_id, teacher_id, class_id, code, title,"
                    + " problem_version_id, rubric_version_id, scale, due_at, grading_mode)"
                    + " VALUES (:id, :org, :id, :id, :code, 't', :id, :id, 10, now(), :mode)")
            .param("id", id)
            .param("org", org)
            .param("code", code)
            .param("mode", mode)
            .update());
    return id;
  }

  private Sub submission(UUID assignment, String code) {
    Sub s = new Sub(Uuid7.next(), Uuid7.next(), Uuid7.next());
    parents(() -> {
      jdbc.sql(
              "INSERT INTO submission (id, org_id, assignment_id, student_id, class_id, code,"
                  + " academic_year) VALUES (:id, :org, :a, :st, :a, :code, '2026-2027')")
          .param("id", s.id())
          .param("org", org)
          .param("a", assignment)
          .param("st", s.student())
          .param("code", code)
          .update();
      jdbc.sql(
              "INSERT INTO submission_version (id, org_id, submission_id, student_id, version,"
                  + " idempotency_key, pages, submitted_at, academic_year)"
                  + " VALUES (:v, :org, :id, :st, 1, 'k', 1, now(), '2026-2027')")
          .param("v", s.version())
          .param("org", org)
          .param("id", s.id())
          .param("st", s.student())
          .update();
    });
    return s;
  }

  private UUID ocr(Sub s, int version, String state) {
    UUID id = Uuid7.next();
    // created_at xa trong quá khứ: đứng đầu hàng "cũ trước" dù CSDL còn dữ liệu của lớp khác
    jdbc.sql(
            "INSERT INTO ocr_artifact (id, org_id, submission_id, version_id, student_id, version,"
                + " status, academic_year, created_at) VALUES (:id, :org, :s, :v, :st, :n, :state,"
                + " '2026-2027', timestamptz '2000-01-01')")
        .param("id", id)
        .param("org", org)
        .param("s", s.id())
        .param("v", s.version())
        .param("st", s.student())
        .param("n", version)
        .param("state", state)
        .update();
    return id;
  }

  private void propose(Sub s, UUID ocr, int ocrVersion) {
    jdbc.sql(
            "INSERT INTO ai_grade_proposal (id, org_id, submission_id, version_id,"
                + " submission_version, ocr_artifact_id, ocr_version, assignment_id, class_id,"
                + " student_id, rubric_version_id, rubric_version, status, total, scale, model,"
                + " prompt_version, attempts, academic_year) VALUES (:id, :org, :s, :v, 1, :o, :n,"
                + " :s, :s, :st, :s, 1, 'proposed', 5, 10, 'm', 'p', 1, '2026-2027')")
        .param("id", Uuid7.next())
        .param("org", org)
        .param("s", s.id())
        .param("v", s.version())
        .param("o", ocr)
        .param("n", ocrVersion)
        .param("st", s.student())
        .update();
  }

  private List<UUID> open() {
    return jdbc.sql("SELECT id FROM ocr_artifact WHERE org_id = :org AND ai_open")
        .param("org", org)
        .query(UUID.class)
        .list();
  }

  private List<UUID> pending() {
    return repo.pending(50).stream()
        .filter(c -> c.orgId().equals(org))
        .map(ProposalRepository.Candidate::ocrId)
        .toList();
  }
}
