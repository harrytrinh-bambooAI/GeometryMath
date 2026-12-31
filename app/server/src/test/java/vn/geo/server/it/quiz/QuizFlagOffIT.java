package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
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
  @DisplayName("F04-FC3, SC7: tắt thì năm đường thư viện 404; đọc và duyệt đề thư viện vẫn chạy")
  void libraryApisAreGoneButDraftStaysUsable() throws Exception {
    UUID set = Uuid7.next();
    UUID variant = Uuid7.next();
    jdbc.sql(
            """
            INSERT INTO exam_set (id, org_id, teacher_id, matrix_code, name, seed, params)
            VALUES (:id, :org, :t, 'THU-VIEN', 'Đ-TV', 0, '{}'::jsonb)
            """)
        .param("id", set)
        .param("org", world.orgId())
        .param("t", personId("GV-1"))
        .update();
    jdbc.sql(
            """
            INSERT INTO exam_variant (id, org_id, set_id, code, position, difficulty, body)
            VALUES (:id, :org, :set, '101', 1, 0, CAST(:body AS jsonb))
            """)
        .param("id", variant)
        .param("org", world.orgId())
        .param("set", set)
        .param(
            "body",
            "{\"ma_de\":\"101\",\"thoi_gian_phut\":15,\"tong_diem\":10,\"cau\":[{\"so\":1,\"id_cau\":\"a\","
                + "\"loai_cau\":\"tn4\",\"diem\":10,\"dap_an_ai\":true}]}")
        .update();
    String teacher = as("GV-1");
    String sets = "/api/exam/library/sets";
    assertThat(get("/api/exam/library/questions", teacher).statusCode()).isEqualTo(404);
    assertThat(post(sets, teacher, "{}").statusCode()).isEqualTo(404);
    for (String[] call :
        new String[][] {
          {"PUT", sets + "/" + set},
          {"PUT", sets + "/" + set + "/questions/a/check"},
          {"DELETE", sets + "/" + set + "/questions/a/check"}
        }) {
      var request =
          HttpRequest.newBuilder(URI.create("http://localhost:" + port + call[1]))
              .header("Authorization", "Bearer " + teacher)
              .header("Content-Type", "application/json")
              .method(call[0], HttpRequest.BodyPublishers.ofString("{}"))
              .build();
      assertThat(
              HttpClient.newHttpClient()
                  .send(request, HttpResponse.BodyHandlers.ofString())
                  .statusCode())
          .as(call[0] + " " + call[1])
          .isEqualTo(404);
    }
    assertThat(get("/api/exams/" + set, teacher).statusCode()).isEqualTo(200);
    var blocked = post("/api/exams/" + set + "/approve", teacher, "");
    assertThat(blocked.statusCode()).isEqualTo(409);
    assertThat(issue(json(blocked))).isEqualTo("checked/AI_UNCHECKED");
    jdbc.sql(
            "UPDATE exam_variant SET body = jsonb_set(body, '{cau,0,da_kiem}', '{}') WHERE id = :id")
        .param("id", variant)
        .update();
    assertThat(post("/api/exams/" + set + "/approve", teacher, "").statusCode()).isEqualTo(200);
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
