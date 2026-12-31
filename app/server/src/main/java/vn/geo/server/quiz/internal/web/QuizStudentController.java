package vn.geo.server.quiz.internal.web;

import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.common.web.NoStore;
import vn.geo.server.quiz.internal.service.QuizStudentService;
import vn.geo.server.quiz.internal.service.StudentViews;

/** Học sinh: danh sách bài, bắt đầu, nhận đề (US-DT-B02, B04). Sau cờ làm đề: tắt thì 404. */
@RestController
@ConditionalOnProperty(name = "geo.dethi.quiz.enabled", havingValue = "true")
public class QuizStudentController {

  private final QuizStudentService service;

  public QuizStudentController(QuizStudentService service) {
    this.service = service;
  }

  @NoStore
  @GetMapping("/api/v1/student/quizzes")
  public StudentViews.Listing list() {
    return service.list();
  }

  @NoStore
  @GetMapping("/api/v1/student/quizzes/{id}")
  public StudentViews.Detail one(@PathVariable UUID id) {
    return service.get(id);
  }

  @NoStore
  @PostMapping("/api/v1/student/quizzes/{id}/start")
  public StudentViews.Detail start(@PathVariable UUID id) {
    return service.start(id);
  }
}
