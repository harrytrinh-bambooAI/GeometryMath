package vn.geo.server.quiz.internal.web;

import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.common.web.NoStore;
import vn.geo.server.quiz.internal.service.QuizResultService;
import vn.geo.server.quiz.internal.service.QuizStudentService;
import vn.geo.server.quiz.internal.service.QuizSubmitService;
import vn.geo.server.quiz.internal.service.ResultViews;
import vn.geo.server.quiz.internal.service.StudentViews;

/** Học sinh: danh sách bài, bắt đầu, nhận đề (US-DT-B02, B04). Sau cờ làm đề: tắt thì 404. */
@RestController
@ConditionalOnProperty(name = "geo.dethi.quiz.enabled", havingValue = "true")
public class QuizStudentController {

  private final QuizStudentService service;
  private final QuizSubmitService writes;
  private final QuizResultService results;

  public QuizStudentController(
      QuizStudentService service, QuizSubmitService writes, QuizResultService results) {
    this.service = service;
    this.writes = writes;
    this.results = results;
  }

  /** Điểm và đáp án, chỉ từ giờ công bố (US-DT-E02). */
  @NoStore
  @GetMapping("/api/v1/student/quizzes/{id}/result")
  public ResultViews.StudentResult result(@PathVariable UUID id) {
    return results.mine(id);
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

  @NoStore
  @PutMapping("/api/v1/student/quizzes/{id}/answers")
  public StudentViews.SaveAck save(
      @PathVariable UUID id, @RequestBody QuizSubmitService.Sheet body) {
    return writes.save(id, body);
  }

  @NoStore
  @PostMapping("/api/v1/student/quizzes/{id}/submit")
  public StudentViews.SubmitAck submit(
      @PathVariable UUID id, @RequestBody QuizSubmitService.Sheet body) {
    return writes.submit(id, body);
  }
}
