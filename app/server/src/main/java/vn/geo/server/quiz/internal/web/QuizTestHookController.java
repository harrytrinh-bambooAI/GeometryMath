package vn.geo.server.quiz.internal.web;

import java.util.Map;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.quiz.internal.service.QuizTestClock;

/** MÓC KIỂM THỬ, chỉ profile test / e2e (ProdProfileIT chứng minh prod không có). */
@RestController
@Profile({"test", "e2e"})
public class QuizTestHookController {

  public record Shift(UUID quizId, long seconds) {}

  private final QuizTestClock clock;

  public QuizTestHookController(QuizTestClock clock) {
    this.clock = clock;
  }

  @PostMapping("/test-hooks/dethi/shift")
  public Map<String, Object> shift(@RequestBody Shift body) {
    clock.shift(body.quizId(), body.seconds());
    return Map.of("ok", true);
  }
}
