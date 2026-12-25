package vn.geo.server.content.internal.lego.web;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import vn.geo.server.common.web.NoStore;
import vn.geo.server.content.internal.lego.service.LegoSaveService;
import vn.geo.server.content.internal.lego.service.LegoSaveService.NewNode;
import vn.geo.server.content.internal.lego.service.LegoSessionService;
import vn.geo.server.content.internal.lego.service.LegoSolutionService;
import vn.geo.server.content.internal.lego.service.LegoViews.CheckResult;
import vn.geo.server.content.internal.lego.service.LegoViews.Item;
import vn.geo.server.content.internal.lego.service.LegoViews.Session;

/**
 * BE-4 "Soạn đề" (TECH-LEGO-UX §3(b)-(e)). Chỉ giáo viên (học sinh FORBIDDEN); phiên của người khác
 * NOT_FOUND. No-store: có đáp số và lời giải.
 */
@RestController
@NoStore
public class LegoController {

  private static final String BASE = "/api/v1/teacher/lego";
  private static final String ONE = BASE + "/sessions/{id}";

  private final LegoSessionService lego;
  private final LegoSaveService saves;
  private final LegoSolutionService solutions;

  public LegoController(
      LegoSessionService lego, LegoSaveService saves, LegoSolutionService solutions) {
    this.lego = lego;
    this.saves = saves;
    this.solutions = solutions;
  }

  public record SaveRequest(Map<String, String> layers, List<NewNode> newNodes, Boolean force) {}

  /**
   * Một trong ba: {@code itemCode} (bài kho / đề đã lưu), {@code docId} (nháp hoặc tài liệu), ref.
   */
  public record CheckRequest(String itemCode, String docId, String ref, String verdict) {
    String target() {
      return itemCode != null ? itemCode : docId != null ? docId : ref;
    }
  }

  public record OpenRequest(UUID draftId) {}

  public record MessageRequest(String text) {}

  public record LayersRequest(Map<String, String> layers) {}

  public record UseRequest(String itemCode) {}

  public record CreateRequest(String note) {}

  public record AcceptRequest(String after) {}

  @PostMapping(BASE + "/sessions")
  public Session open(@RequestBody(required = false) OpenRequest body) {
    return lego.open(body == null ? null : body.draftId());
  }

  @GetMapping(ONE)
  public Session view(@PathVariable UUID id) {
    return lego.view(id);
  }

  @PostMapping(ONE + "/messages")
  public Session send(@PathVariable UUID id, @RequestBody(required = false) MessageRequest body) {
    return lego.send(id, body == null ? null : body.text());
  }

  @PutMapping(ONE + "/layers")
  public Session layers(@PathVariable UUID id, @RequestBody(required = false) LayersRequest body) {
    return lego.setLayers(id, body == null ? null : body.layers());
  }

  @PostMapping(ONE + "/use")
  public Session use(@PathVariable UUID id, @RequestBody(required = false) UseRequest body) {
    return lego.use(id, body == null ? null : body.itemCode());
  }

  @PostMapping(ONE + "/create")
  public Session create(@PathVariable UUID id, @RequestBody(required = false) CreateRequest body) {
    return lego.create(id, body == null ? null : body.note());
  }

  @PostMapping(ONE + "/accept")
  public Session accept(@PathVariable UUID id, @RequestBody(required = false) AcceptRequest body) {
    return lego.accept(id, body == null ? null : body.after());
  }

  @PostMapping(ONE + "/reject")
  public Session reject(@PathVariable UUID id) {
    return lego.reject(id);
  }

  @PostMapping(ONE + "/undo")
  public Session undo(@PathVariable UUID id) {
    return lego.undo(id);
  }

  @PostMapping(ONE + "/discard")
  public Session discard(@PathVariable UUID id) {
    return lego.discard(id);
  }

  @PostMapping(ONE + "/solve")
  public Session solve(@PathVariable UUID id) {
    return lego.solve(id);
  }

  @GetMapping(BASE + "/items/{code}")
  public Item item(@PathVariable String code) {
    return solutions.item(code);
  }

  @PostMapping(BASE + "/items/{code}/solve")
  public Item solveItem(@PathVariable String code) {
    return solutions.solveItem(code);
  }

  @PostMapping(ONE + "/save")
  public Session save(@PathVariable UUID id, @RequestBody(required = false) SaveRequest body) {
    return body == null
        ? saves.save(id, null, null, false)
        : saves.save(id, body.layers(), body.newNodes(), Boolean.TRUE.equals(body.force()));
  }

  @PostMapping(BASE + "/solutions/check")
  public CheckResult check(@RequestBody(required = false) CheckRequest body) {
    return solutions.check(
        body == null ? null : body.target(), body == null ? null : body.verdict());
  }
}
