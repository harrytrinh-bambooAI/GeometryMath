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

/** Làm đề bật, chấm ảnh tắt: hai công tắc độc lập. */
@TestPropertySource(
    properties = {
      "geo.s5.grading.enabled=false",
      "geo.s5.ai-grading.enabled=false",
      "spring.flyway.enabled=false"
    })
class QuizOnlyIT extends AbstractIT {

  @Test
  @DisplayName("F04-SC2 bật làm đề, tắt chấm ảnh: làm đề chạy, rubric và bài nộp ảnh vẫn 404")
  void quizRunsWithoutPhotoGrading() throws Exception {
    String teacher = token(Role.TEACHER);
    String student = token(Role.STUDENT);
    var f = json(get("/api/v1/account/features", teacher));
    assertThat(f.path("quizEnabled").booleanValue()).isTrue();
    assertThat(f.path("gradingEnabled").booleanValue()).isFalse();
    assertThat(get("/api/v1/teacher/quizzes", teacher).statusCode()).isEqualTo(200);
    assertThat(get("/api/v1/student/quizzes", student).statusCode()).isEqualTo(200);
    assertThat(get("/api/v1/teacher/rubrics", teacher).statusCode()).isEqualTo(404);
    assertThat(get("/api/v1/teacher/graded-assignments", teacher).statusCode()).isEqualTo(404);
    assertThat(get("/api/v1/student/graded-assignments", student).statusCode()).isEqualTo(404);
  }

  private String token(Role role) {
    return tokens.issue(new AuthPrincipal(Uuid7.next(), UUID.randomUUID(), role));
  }
}
