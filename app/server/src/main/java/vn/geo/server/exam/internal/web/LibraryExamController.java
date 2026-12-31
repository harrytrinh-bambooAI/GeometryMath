package vn.geo.server.exam.internal.web;

import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.common.web.NoStore;
import vn.geo.server.content.api.LibraryQuestions;
import vn.geo.server.exam.internal.service.LibrarySetService;

/** Đề lấy câu từ thư viện (US-DT-A01, A02). Sau cờ làm đề (PO-93): tắt thì 404. */
@RestController
@ConditionalOnProperty(name = "geo.dethi.quiz.enabled", havingValue = "true")
public class LibraryExamController {

  private final LibrarySetService service;

  public LibraryExamController(LibrarySetService service) {
    this.service = service;
  }

  @NoStore
  @GetMapping("/api/exam/library/questions")
  public LibraryQuestions.Listing questions(
      @RequestParam(required = false) String type,
      @RequestParam(required = false) String topic,
      @RequestParam(required = false) String q,
      @RequestParam(required = false) String cursor,
      @RequestParam(required = false) String limit) {
    return service.list(type, topic, q, cursor, limit);
  }

  @NoStore
  @PostMapping("/api/exam/library/sets")
  @ResponseStatus(HttpStatus.CREATED)
  public ObjectNode create(@RequestBody(required = false) JsonNode body) {
    return service.create(body);
  }

  @NoStore
  @PutMapping("/api/exam/library/sets/{id}")
  public ObjectNode update(@PathVariable UUID id, @RequestBody(required = false) JsonNode body) {
    return service.update(id, body);
  }

  @NoStore
  @PutMapping("/api/exam/library/sets/{id}/questions/{code}/check")
  public ObjectNode check(@PathVariable UUID id, @PathVariable String code) {
    return service.check(id, code, true);
  }

  @NoStore
  @DeleteMapping("/api/exam/library/sets/{id}/questions/{code}/check")
  public ObjectNode uncheck(@PathVariable UUID id, @PathVariable String code) {
    return service.check(id, code, false);
  }
}
