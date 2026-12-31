package vn.geo.server.quiz.internal.web;

import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.common.web.NoStore;
import vn.geo.server.quiz.internal.service.QuizAssignService;
import vn.geo.server.quiz.internal.service.QuizAssignService.AssignInput;
import vn.geo.server.quiz.internal.service.QuizAssignService.TeacherQuiz;
import vn.geo.server.quiz.internal.service.QuizAssignService.TeacherQuizList;
import vn.geo.server.quiz.internal.service.QuizResultService;
import vn.geo.server.quiz.internal.service.ResultViews;

/** Giáo viên giao đề trắc nghiệm (US-DT-B01). Sau cờ làm đề: tắt thì 404. */
@RestController
@ConditionalOnProperty(name = "geo.dethi.quiz.enabled", havingValue = "true")
public class QuizTeacherController {

  private final QuizAssignService service;
  private final QuizResultService results;

  public QuizTeacherController(QuizAssignService service, QuizResultService results) {
    this.service = service;
    this.results = results;
  }

  @NoStore
  @PostMapping("/api/v1/teacher/quizzes")
  @ResponseStatus(HttpStatus.CREATED)
  public TeacherQuiz create(@RequestBody(required = false) AssignInput body) {
    return service.create(body);
  }

  @NoStore
  @GetMapping("/api/v1/teacher/quizzes")
  public TeacherQuizList list(@RequestParam(required = false) UUID classId) {
    return service.list(classId);
  }

  @NoStore
  @GetMapping("/api/v1/teacher/quizzes/{id}")
  public TeacherQuiz one(@PathVariable UUID id) {
    return service.get(id);
  }

  /** Bảng em × câu (US-DT-E01). */
  @NoStore
  @GetMapping("/api/v1/teacher/quizzes/{id}/results")
  public ResultViews.TeacherResult results(@PathVariable UUID id) {
    return results.ofClass(id);
  }

  /** Chốt Đúng / Sai một câu trả lời ngắn (US-DT-D02), trả cả bảng đã tính lại. */
  @NoStore
  // thân nhận dạng chữ để JSON hỏng cũng qua kiểm vai và chủ bài trước khi trả 400 (SOAT-EX38)
  @PutMapping(
      value = "/api/v1/teacher/quizzes/{id}/students/{studentId}/questions/{questionId}/grade",
      consumes = MediaType.APPLICATION_JSON_VALUE)
  public ResultViews.TeacherResult grade(
      @PathVariable UUID id,
      @PathVariable UUID studentId,
      @PathVariable UUID questionId,
      @RequestBody(required = false) String body) {
    return results.grade(id, studentId, questionId, body);
  }
}
