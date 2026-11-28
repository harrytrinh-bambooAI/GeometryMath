package vn.geo.server.content.internal.library.web;

import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.common.web.NoStore;
import vn.geo.server.content.internal.library.service.LibraryViews.Preflight;
import vn.geo.server.content.internal.library.service.LibraryViews.Presentation;
import vn.geo.server.content.internal.library.service.PresentService;

/** S2-E7 — Trình chiếu (C2-04). no-store: dữ liệu chiếu có mọi bước lời giải (BR-S2E7-10). */
@RestController
@NoStore
public class PresentController {

  private final PresentService service;
  private final vn.geo.server.content.internal.library.service.LibrarySolutionService solutions;

  public PresentController(
      PresentService service,
      vn.geo.server.content.internal.library.service.LibrarySolutionService solutions) {
    this.service = service;
    this.solutions = solutions;
  }

  /** T-261128-79 (UAT-16): câu hỏi Hỏi đáp AI; {@code hidden} = đang Che lời giải. */
  public record AskBody(String question, Boolean hidden) {}

  @org.springframework.web.bind.annotation.PostMapping("/api/v1/teacher/present/{docId}/ask")
  public vn.geo.server.content.internal.library.service.LibraryViews.PresentAnswer ask(
      @PathVariable UUID docId,
      @org.springframework.web.bind.annotation.RequestBody(required = false) AskBody body) {
    java.util.List<String> steps = service.load(docId).steps();
    return solutions.ask(
        docId,
        body == null ? null : body.question(),
        body == null || body.hidden() == null || body.hidden(),
        steps);
  }

  @GetMapping("/api/v1/teacher/present/{docId}/preflight")
  public Preflight preflight(@PathVariable UUID docId) {
    return service.preflight(docId);
  }

  @GetMapping("/api/v1/teacher/present/{docId}")
  public Presentation load(@PathVariable UUID docId) {
    return service.load(docId);
  }
}
