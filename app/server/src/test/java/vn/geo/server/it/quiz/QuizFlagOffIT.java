package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.it.AbstractIT;

/** Công tắc làm đề tắt (mặc định môi trường thật), công tắc chấm ảnh vẫn bật. */
// flyway tắt: ngữ cảnh thứ hai này không được xóa dữ liệu của ngữ cảnh IT dùng chung.
@TestPropertySource(properties = {"geo.dethi.quiz.enabled=false", "spring.flyway.enabled=false"})
class QuizFlagOffIT extends AbstractIT {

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
  }

  private String token(Role role) {
    return tokens.issue(new AuthPrincipal(Uuid7.next(), UUID.randomUUID(), role));
  }
}
