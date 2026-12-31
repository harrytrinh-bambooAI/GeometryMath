package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;

/** Công tắc làm đề tắt (mặc định môi trường thật), công tắc chấm ảnh vẫn bật. */
// flyway tắt: ngữ cảnh thứ hai này không được xóa dữ liệu của ngữ cảnh IT dùng chung.
@TestPropertySource(properties = {"geo.dethi.quiz.enabled=false", "spring.flyway.enabled=false"})
class QuizFlagOffIT extends AbstractQuizIT {

  @Test
  @DisplayName("F04-SC1 tắt: web được báo tắt, mọi API làm đề trả 404")
  void everyQuizApiIsGone() throws Exception {
    String teacher = token(Role.TEACHER);
    String student = token(Role.STUDENT);
    assertThat(json(get("/api/v1/account/features", teacher)).path("quizEnabled").booleanValue())
        .isFalse();
    UUID id = UUID.randomUUID();
    assertThat(post("/api/v1/teacher/quizzes", teacher, "{}").statusCode()).isEqualTo(404);
    assertThat(get("/api/v1/teacher/quizzes", teacher).statusCode()).isEqualTo(404);
    assertThat(get("/api/v1/teacher/quizzes/" + id, teacher).statusCode()).isEqualTo(404);
    assertThat(get("/api/v1/student/quizzes", student).statusCode()).isEqualTo(404);
    assertThat(get("/api/v1/student/quizzes/" + id, student).statusCode()).isEqualTo(404);
    assertThat(post("/api/v1/student/quizzes/" + id + "/start", student, "").statusCode())
        .isEqualTo(404);
    assertThat(post("/api/v1/student/quizzes/" + id + "/submit", student, "{}").statusCode())
        .isEqualTo(404);
    assertThat(get("/api/v1/student/quizzes/" + id + "/result", student).statusCode())
        .isEqualTo(404);
    assertThat(get("/api/v1/teacher/quizzes/" + id + "/results", teacher).statusCode())
        .isEqualTo(404);
  }

  @Test
  @DisplayName("F04-SC3 tắt công tắc: bài đã nộp còn nguyên trong CSDL, API không đụng tới")
  void dataSurvivesTurningOff() throws Exception {
    UUID quiz = Uuid7.next();
    jdbc.sql(
            """
            INSERT INTO quiz_assignment (id, org_id, teacher_id, class_id, exam_set_id, exam_code, title, paper,
                   question_count, total_points, open_at, due_at, duration_min, release_at)
            VALUES (:id, :org, :t, :c, :id, '101', 'Đ-1', '[]'::jsonb, 1, 10, now() - interval '1 hour',
                    now() + interval '1 hour', 15, now() + interval '2 hours')
            """)
        .param("id", quiz)
        .param("org", world.orgId())
        .param("t", personId("GV-1"))
        .param("c", classId("11A-thử"))
        .update();
    jdbc.sql(
            """
            INSERT INTO quiz_attempt (id, org_id, assignment_id, student_id, started_at, deadline_at, submitted_at)
            VALUES (:id, :org, :a, :s, now(), now() + interval '15 minutes', now())
            """)
        .param("id", Uuid7.next())
        .param("org", world.orgId())
        .param("a", quiz)
        .param("s", personId("HS-1"))
        .update();
    assertThat(get("/api/v1/student/quizzes/" + quiz, as("HS-1")).statusCode()).isEqualTo(404);
    assertThat(
            count(
                "SELECT count(*) FROM quiz_attempt WHERE assignment_id = '"
                    + quiz
                    + "' AND submitted_at IS NOT NULL"))
        .isEqualTo(1);
  }

  private String token(Role role) {
    return tokens.issue(new AuthPrincipal(Uuid7.next(), UUID.randomUUID(), role));
  }
}
