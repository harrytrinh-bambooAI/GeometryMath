package vn.geo.server.content.internal.draft.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.api.AiResponse;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.RequestContext;
import vn.geo.server.content.internal.draft.repo.DraftRepository;
import vn.geo.server.content.internal.draft.repo.DraftRepository.DraftRow;
import vn.geo.server.content.internal.solution.repo.SolutionRepository;
import vn.geo.server.content.internal.solution.service.AnswerCompare;
import vn.geo.server.content.internal.solution.service.SolutionReviewService;
import vn.geo.server.content.internal.solution.service.SolutionViews.DocView;
import vn.geo.server.geometry.api.Figure;
import vn.geo.server.geometry.api.GeometryEngine;
import vn.geo.server.subject.api.ProblemKind;
import vn.geo.server.subject.api.SubjectEngine;
import vn.geo.server.subject.api.SubjectRegistry;

/**
 * S2-E3: nội dung bốn bước của tác vụ soạn nháp (US-S2E3-03, 04). Mỗi bước nhận nháp + kết quả các
 * bước trước ({@code outcome}), ghi thêm vào {@code outcome}, trả ghi chú ngắn của bước.
 *
 * <ol>
 *   <li>Đọc đề: AI nhận loại đề; đáp số đề ghi lấy từ chữ đề ("Đáp số: …", BR-S2E3-17).
 *   <li>Dựng hình: AI đề xuất mô tả dựng, ENGINE dựng; engine không dựng được (dạng chưa hỗ trợ,
 *       tọa độ AI tự đặt) = {@link Unbuildable} → "Cần xem lại · hình do AI dựng" (BR-S2E3-15).
 *   <li>Giải: AI soạn các bước; lưu thành sổ lời giải + phiên bản v1 "AI soạn" (S2-E5).
 *   <li>Kiểm chứng: StepCheck + đối chiếu ba đáp số (S2-E5 "Kiểm tra lại"); nhãn máy chỉ do engine.
 * </ol>
 */
@Component
public class DraftStages {

  /** Engine không dựng được hình từ đề. */
  public static final class Unbuildable extends RuntimeException {
    public Unbuildable(String message) {
      super(message);
    }
  }

  private final DraftRepository drafts;
  private final SolutionRepository solutionsRepo;
  private final SolutionReviewService solutions;
  private final GeometryEngine geometry;
  private final SubjectRegistry subjects;
  private final JsonMapper mapper;

  public DraftStages(
      DraftRepository drafts,
      SolutionRepository solutionsRepo,
      SolutionReviewService solutions,
      GeometryEngine geometry,
      SubjectRegistry subjects,
      JsonMapper mapper) {
    this.drafts = drafts;
    this.solutionsRepo = solutionsRepo;
    this.solutions = solutions;
    this.geometry = geometry;
    this.subjects = subjects;
    this.mapper = mapper;
  }

  String run(int stage, DraftRow d, ObjectNode outcome, Function<AiRequest, AiResponse> ai) {
    return switch (stage) {
      case 0 -> read(d, outcome, ai);
      case 1 -> build(d, outcome, ai);
      case 2 -> solve(d, outcome, ai);
      default -> verify(outcome);
    };
  }

  private String read(DraftRow d, ObjectNode outcome, Function<AiRequest, AiResponse> ai) {
    String statement = d.statement().strip();
    String kind;
    try {
      JsonNode r =
          DraftAi.ask(
              ai,
              mapper,
              "draft_read",
              "Đề bài: " + statement,
              DraftAi.require(n -> n.has("kind"), "thiếu \"kind\""));
      kind = "space".equals(r.path("kind").asString()) ? "space" : "plane";
    } catch (DraftAi.Failed f) {
      kind = null;
    }
    // UAT-03: AI không phân loại được thì máy đoán theo chữ đề; đề có dấu hiệu không gian không bao
    // giờ vào engine hình phẳng (RETEST: plane.unsupported với đề giao tuyến).
    if (kind == null || ("plane".equals(kind) && looksSpatial(statement))) {
      kind = looksSpatial(statement) ? "space" : "plane";
    }
    outcome.put("kind", kind);
    String stated = AnswerCompare.statedIn(statement);
    if (stated != null) {
      outcome.put("statedAnswer", stated);
    } else {
      outcome.remove("statedAnswer");
    }
    return "Xong · " + statement.codePointCount(0, statement.length()) + " ký tự";
  }

  /** Dấu hiệu chữ của đề hình không gian (dự phòng khi AI phân loại sai/không trả lời). */
  static final java.util.regex.Pattern SPATIAL =
      java.util.regex.Pattern.compile(
          "hình chóp|tứ diện|lăng trụ|hình hộp|lập phương|hình nón|hình trụ|mặt cầu|khối cầu|"
              + "giao tuyến|không thuộc mặt phẳng|mặt phẳng \\(|thiết diện|\\b[A-Z]\\.[A-Z]{3,}",
          java.util.regex.Pattern.CASE_INSENSITIVE | java.util.regex.Pattern.UNICODE_CASE);

  static boolean looksSpatial(String statement) {
    return SPATIAL.matcher(statement).find();
  }

  /** Kết quả kiểm một câu trả lời draft_build (giữ lại để dùng sau khi đạt). */
  private static final class BuildTry {
    JsonNode figure; // dạng lưu vào outcome khi đạt
    String note;
    JsonNode aiFigure; // hình AI có tọa độ vẽ được (giữ khi engine từ chối)
  }

  private String build(DraftRow d, ObjectNode outcome, Function<AiRequest, AiResponse> ai) {
    outcome.remove("figure");
    outcome.remove("figureSource");
    boolean space = "space".equals(outcome.path("kind").asString());
    String prompt =
        "Đề bài: "
            + d.statement().strip()
            + (space ? "\nLoại đề: hình KHÔNG GIAN (dạng B hoặc C)." : "");
    BuildTry t = new BuildTry();
    JsonNode figure;
    try {
      DraftAi.ask(ai, mapper, "draft_build", prompt, n -> tryFigure(d, n, space, t));
      figure = t.figure;
    } catch (DraftAi.Failed f) {
      if (f.providerError != null) {
        // nhà cung cấp AI lỗi, chưa nhận câu trả lời nào: lỗi tạm, cho Thử lại (TC-S2E3-023)
        throw f.providerError;
      }
      if (t.aiFigure != null) {
        // tọa độ AI tự đặt (đề lạ) mà engine không dựng/không kiểm đạt: giữ để xem, "hình do AI
        // dựng"
        outcome.set("figure", t.aiFigure.deepCopy());
        outcome.put("figureSource", "ai");
      } else {
        outcome.put("figureSource", "none"); // UAT-06: chưa có hình
      }
      throw new Unbuildable("Máy không dựng được hình · " + f.getMessage());
    }
    outcome.set("figure", figure);
    boolean aiCoords = figure.path("space").path("points").isObject();
    outcome.put("figureSource", aiCoords ? "ai" : "engine");
    return t.note;
  }

  /** null = dùng được (đã ghi vào {@code t}); khác null = lý do từ chối gửi lại AI. */
  private String tryFigure(DraftRow d, JsonNode r, boolean space, BuildTry t) {
    JsonNode figure = r.has("figure") ? r.path("figure") : r;
    if (figure.hasNonNull("catalogCode")) {
      if (geometry.catalogSpec(figure.path("catalogCode").asString()).isEmpty()) {
        return "mã bài catalogCode không có trong kho";
      }
      t.figure = figure.deepCopy();
      t.note = "Xong · hình không gian";
      return null;
    }
    JsonNode sp = figure.path("space");
    if (sp.isObject()) {
      return trySpace(sp, t);
    }
    JsonNode spec = figure.path("plane");
    if (!spec.isObject()) {
      return "thiếu \"figure\" dạng plane hoặc space";
    }
    if (space) {
      return "đề hình KHÔNG GIAN: không dùng dạng plane, hãy trả dạng B hoặc C";
    }
    if (spec.path("coords").isObject() && !spec.path("coords").isEmpty()) {
      ObjectNode keep = mapper.createObjectNode();
      keep.set("plane", spec.deepCopy());
      t.aiFigure = keep;
    }
    SubjectEngine.Rendering rendering;
    try {
      SubjectEngine engine = subjects.forKind(ProblemKind.PLANE);
      rendering = engine.render(engine.parse(new SubjectEngine.ProblemInput(d.statement(), spec)));
    } catch (RuntimeException e) {
      rendering = new SubjectEngine.Rendering(false, null, null, "không dựng được");
    }
    if (!rendering.built() || rendering.reason() != null) {
      return "engine hình phẳng không dựng được ("
          + (rendering.reason() == null ? "dạng chưa hỗ trợ" : rendering.reason())
          + ")";
    }
    ObjectNode out = mapper.createObjectNode();
    out.set("plane", spec.deepCopy());
    t.figure = out;
    t.note = "Xong · hình phẳng";
    return null;
  }

  private String trySpace(JsonNode sp, BuildTry t) {
    String template = sp.path("template").asString("");
    if (!template.isBlank()) {
      if (!geometry.knows(template)) {
        return "bộ dựng \"" + template + "\" không có";
      }
      try {
        GeometryEngine.ProblemSpec spec = geometry.specFrom(sp);
        Figure f = geometry.build(spec, 1);
        if (!geometry.check(f.points(), f.constraints()).satisfied()) {
          return "tham số bộ dựng không thỏa ràng buộc của hình";
        }
        if (spec.asked() != null) {
          for (GeometryEngine.AskedQuantity q : spec.asked()) {
            geometry.measure(f, q); // điểm/loại đại lượng sai thì ném lỗi
          }
        }
      } catch (RuntimeException e) {
        return "dữ liệu bộ dựng sai (" + e.getMessage() + ")";
      }
      ObjectNode out = mapper.createObjectNode();
      out.set("space", sp.deepCopy());
      t.figure = out;
      t.note = "Xong · hình không gian · bộ dựng " + template;
      return null;
    }
    SpaceFigure.Resolved res;
    try {
      LinkedHashMap<String, double[]> base = SpaceFigure.basePoints(sp);
      if (base.size() >= 4) {
        ObjectNode keep = mapper.createObjectNode();
        ObjectNode ks = keep.putObject("space");
        ks.put("solid", sp.path("solid").asString("other"));
        ks.set("points", sp.path("points").deepCopy());
        ks.set("edges", validEdges(sp.path("edges"), base));
        t.aiFigure = keep;
      }
      res = SpaceFigure.resolve(sp);
      geometry.fromAi(res.points(), res.edges(), res.faces());
    } catch (SpaceFigure.Bad e) {
      return e.getMessage();
    } catch (RuntimeException e) {
      return "tọa độ không dựng được hình (" + e.getMessage() + ")";
    }
    ObjectNode out = mapper.createObjectNode();
    ObjectNode s = out.putObject("space");
    s.put("solid", res.solid());
    ObjectNode pts = s.putObject("points");
    res.points()
        .forEach((k, v) -> pts.putArray(k).add(round(v[0])).add(round(v[1])).add(round(v[2])));
    s.set("edges", mapper.valueToTree(res.edges()));
    s.set("faces", mapper.valueToTree(res.faces()));
    s.set("derived", sp.path("derived").deepCopy());
    s.set("checks", sp.path("checks").deepCopy());
    t.figure = out;
    t.note = "Xong · hình không gian · máy kiểm " + res.checked() + " điều kiện";
    return null;
  }

  private static double round(double v) {
    return Math.round(v * 1e9) / 1e9;
  }

  /** Cạnh chỉ nối điểm gốc (để vẽ hình AI khi điểm phụ không tính được). */
  private JsonNode validEdges(JsonNode edges, Map<String, double[]> base) {
    tools.jackson.databind.node.ArrayNode out = mapper.createArrayNode();
    for (JsonNode e : edges) {
      if (e.isArray()
          && e.size() == 2
          && base.containsKey(e.get(0).asString(""))
          && base.containsKey(e.get(1).asString(""))) {
        out.add(e.deepCopy());
      }
    }
    return out;
  }

  private String solve(DraftRow d, ObjectNode outcome, Function<AiRequest, AiResponse> ai) {
    String figure = mapper.writeValueAsString(outcome.path("figure"));
    JsonNode r;
    try {
      r =
          DraftAi.ask(
              ai,
              mapper,
              "draft_solve",
              "Đề bài: " + d.statement().strip() + "\nMô tả hình: " + figure,
              DraftAi.require(
                  n ->
                      n.path("steps").isArray()
                          && !n.path("steps").isEmpty()
                          && DraftAi.usableSolution(n.path("steps").get(0).asString("x")),
                  "thiếu \"steps\" (mảng các bước lời giải)"));
    } catch (DraftAi.Failed f) {
      throw new IllegalStateException("AI không trả bước giải: " + f.getMessage());
    }
    List<String> steps = new ArrayList<>();
    r.path("steps")
        .forEach(n -> {
          String t =
              (n.isObject()
                      ? (n.path("title").asString("") + " " + n.path("body").asString(""))
                      : n.asString(""))
                  .strip();
          if (!t.isEmpty() && steps.size() < SolutionReviewService.MAX_STEPS) {
            steps.add(
                t.length() > SolutionReviewService.MAX_STEP_CHARS
                    ? t.substring(0, SolutionReviewService.MAX_STEP_CHARS)
                    : t);
          }
        });
    if (steps.isEmpty()) {
      throw new IllegalStateException("AI không trả bước giải");
    }
    UUID docId = Uuid7.next();
    String statement = d.statement().strip();
    String title = statement.length() > 80 ? statement.substring(0, 80) + "…" : statement;
    solutionsRepo.insertDraftDoc(
        docId,
        RequestContext.principal().userId(),
        title,
        statement,
        figure,
        outcome.path("figureSource").asString("engine"),
        outcome.hasNonNull("statedAnswer") ? outcome.get("statedAnswer").asString() : null,
        d.id());
    if (!solutionsRepo.bumpLatest(docId, 0)) {
      throw new IllegalStateException("không tạo được phiên bản v1");
    }
    solutionsRepo.insertAiVersion(Uuid7.next(), docId, 1, mapper.writeValueAsString(steps));
    drafts.setDoc(d.id(), docId);
    outcome.put("docId", docId.toString());
    // đáp số AI tự tóm (mọi ý); đề chứng minh trả rỗng. Vắng = dùng giá trị cuối của lời giải.
    if (r.path("answer").isString()) {
      outcome.put("aiAnswer", r.path("answer").asString().strip());
    } else {
      outcome.remove("aiAnswer");
    }
    return "Xong · " + steps.size() + " bước";
  }

  private String verify(ObjectNode outcome) {
    UUID docId = UUID.fromString(outcome.path("docId").asString());
    DocView v = solutions.check(docId, 1);
    boolean mismatch = v.answers() != null && "mismatch".equals(v.answers().state());
    return mismatch ? "Lệch đáp số" : "Xong · " + v.version().machineLabel();
  }
}
