package vn.geo.server.content.internal.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.api.quota.AiQuota;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.common.id.Uuid7;
import vn.geo.server.common.security.AuthPrincipal;
import vn.geo.server.common.security.Role;
import vn.geo.server.common.security.Roles;
import vn.geo.server.content.internal.repo.SceneRepository;
import vn.geo.server.geometry.api.Figure;
import vn.geo.server.geometry.api.GeometryEngine;
import vn.geo.server.geometry.api.GeometryEngine.ProblemSpec;
import vn.geo.server.geometry.api.GeometryEngine.Verification;
import vn.geo.server.geometry.api.SceneDto;
import vn.geo.server.geometry.api.SelfStudyDto;

/**
 * Tự học: học sinh gõ đề, bấm "Dựng hình" (US-GEO-201-FC2, FC3; US-GEO-204). Cổng AI (tác vụ
 * "scene") nhận ra loại hình; engine dựng khi đề khớp bộ dựng (tọa độ engine, BR-GEO-06), đề lạ
 * dùng tọa độ AI kèm cảnh báo và luôn "Cần xem lại" (BR-GEO-08, 137). Đề dựng được thì tạo đề tự
 * nhập + bài tự học; hình phẳng (MSG-GEO-17) hoặc không dựng được (MSG-GEO-18) thì không tạo gì và
 * không lặng lẽ thay bằng tọa độ AI. Trạng thái AI tự khai trong kết quả không bao giờ được đọc
 * (BR-GEO-135).
 */
@Service
public class SelfStudyService {

  public static final String MSG_17 =
      "Hiện chưa hỗ trợ hình học phẳng. Em hãy nhập đề hình học không gian.";
  public static final String MSG_18 =
      "Chưa dựng được hình từ đề này. Em kiểm tra lại đề hoặc chọn một hình mẫu.";

  public static final String MSG_OFF =
      "Dựng hình từ đề em tự nhập đang tạm tắt. Em chọn một hình mẫu hoặc làm bài được giao.";

  /** M-GEO-18 trong một kỳ. */
  public record ForeignRate(long foreign, long total, String percent) {}

  private final SceneRepository repo;
  private final SceneService scenes;
  private final GeometryEngine engine;
  private final AiGateway ai;
  private final JsonMapper mapper;
  private final TransactionTemplate tx;
  private final AiQuota quota;
  private final boolean aiEnabled;
  private final int dailyLimit;
  private final int ocrDailyLimit;

  public SelfStudyService(
      SceneRepository repo,
      SceneService scenes,
      GeometryEngine engine,
      AiGateway ai,
      JsonMapper mapper,
      TransactionTemplate tx,
      AiQuota quota,
      @Value("${geo.selfstudy.ai-enabled:false}") boolean aiEnabled,
      @Value("${geo.selfstudy.daily-limit:20}") int dailyLimit,
      @Value("${geo.selfstudy.ocr-daily-limit:30}") int ocrDailyLimit) {
    this.quota = quota;
    this.aiEnabled = aiEnabled;
    this.dailyLimit = dailyLimit;
    this.ocrDailyLimit = ocrDailyLimit;
    this.repo = repo;
    this.scenes = scenes;
    this.engine = engine;
    this.ai = ai;
    this.mapper = mapper;
    this.tx = tx;
  }

  /** Kết quả dựng (chưa lưu). */
  private record Built(
      Figure figure,
      String coordSource,
      ProblemSpec spec,
      Verification verification,
      String level,
      String solid,
      String unit,
      List<SceneDto.SceneChip> chips) {}

  public SelfStudyDto create(String statement) {
    return create(statement, null);
  }

  /**
   * @param chosenLevel cấp học sinh chọn ở màn Tự học ("thcs" | "thpt", BR-GEO-166; E4); null =
   *     theo nhận dạng của cổng AI
   */
  public SelfStudyDto create(String statement, String chosenLevel) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    requireAiEnabled();
    String st = statement == null ? "" : statement.strip();
    if (st.isEmpty()) {
      throw AppException.invalidField("statement", "Em hãy nhập đề bài.");
    }
    if (st.length() > 8000) {
      throw AppException.invalidField("statement", "Đề bài tối đa 8000 ký tự.");
    }
    // tính lượt trước khi gọi AI: lượt AI không dựng được cũng tốn tiền nên cũng tính
    quota.takeSelfStudyBuild(me.orgId(), me.userId(), dailyLimit);
    JsonNode out;
    try {
      out = mapper.readTree(ai.complete(new AiRequest("scene", "Đề bài: " + st)).content());
    } catch (JacksonException e) {
      throw AppException.invalidField("statement", MSG_18);
    }
    if ("plane".equals(out.path("kind").asString(""))) {
      throw AppException.invalidField("statement", MSG_17);
    }
    Built b0 = build(out, st);
    Built b =
        "thcs".equals(chosenLevel) || "thpt".equals(chosenLevel)
            ? new Built(
                b0.figure(),
                b0.coordSource(),
                b0.spec(),
                b0.verification(),
                chosenLevel,
                b0.solid(),
                b0.unit(),
                b0.chips())
            : b0;
    // E4: chữ ký chuẩn (kế thừa khóa, D-GEO-150) + lời giải tự học (chỉ đề dựng bằng hình mẫu,
    // D-GEO-177)
    GeometryEngine.Signature sig =
        b.spec() == null ? null : engine.signature(b.spec()).orElse(null);
    SelfSolution sol = sig == null ? null : selfSolution(st, out.path("answer").asString(""));
    UUID problemId = Uuid7.next();
    UUID versionId = Uuid7.next();
    UUID sceneId = Uuid7.next();
    UUID assignmentId = Uuid7.next();
    String status =
        tx.execute(s -> {
          repo.insertStudentProblem(
              problemId,
              me.userId(),
              b.level(),
              b.solid(),
              st.substring(0, Math.min(200, st.length())));
          repo.insertStudentVersion(versionId, problemId, st, me.userId());
          repo.insertScene(
              sceneId,
              versionId,
              b.coordSource(),
              mapper.writeValueAsString(specJson(b)),
              mapper.writeValueAsString(coordsJson(b.figure())));
          String label = "needs_review";
          if (b.verification() != null) {
            Verification v = b.verification();
            label =
                repo.recordSelfVerification(
                    versionId,
                    Uuid7.next(),
                    v.sceneOk(),
                    v.answerOk(),
                    mapper.writeValueAsString(v.report()),
                    me.userId());
          }
          if (sig != null) {
            repo.insertSignature(
                versionId,
                GeometryEngine.SIG_VERSION,
                sig.solidKind(),
                mapper.writeValueAsString(sig.paramsNorm()),
                sig.asked(),
                sig.sha256());
            repo.putSelfSolution(
                me.userId(),
                versionId,
                sol.finalAnswer(),
                sol.stepsJson(),
                ai.model(),
                ai.promptVersion());
          }
          String r = repo.createSelfAssignment(me.userId(), assignmentId, versionId);
          if (!"OK".equals(r)) {
            throw new AppException(ErrorCode.INTERNAL, "không tạo được bài tự học: " + r);
          }
          return label;
        });
    SceneDto scene = scenes.sceneOf(me.orgId(), versionId, null, status).orElseThrow();
    return new SelfStudyDto(assignmentId.toString(), versionId.toString(), st, scene);
  }

  /** Lời giải của đề tự nhập do AI soạn (nhãn người "AI soạn", BR-GEO-09). */
  private record SelfSolution(String finalAnswer, String stepsJson) {}

  static final String NO_ANSWER = "Chưa có đáp số";
  public static final String MSG_22 = "Chưa đọc được chữ trong ảnh. Em chụp lại rõ hơn hoặc gõ đề.";

  private SelfSolution selfSolution(String statement, String sceneAnswer) {
    JsonNode sol;
    try {
      sol =
          mapper.readTree(ai.complete(new AiRequest("solution", "Đề bài: " + statement)).content());
    } catch (JacksonException e) {
      sol = mapper.createObjectNode();
    }
    String answer = sol.path("answer").asString("");
    if (answer.isBlank()) {
      answer = sceneAnswer.isBlank() ? NO_ANSWER : sceneAnswer;
    }
    JsonNode steps = sol.path("steps");
    String stepsJson;
    if (steps.isArray() && !steps.isEmpty()) {
      stepsJson = mapper.writeValueAsString(steps);
    } else {
      stepsJson =
          mapper.writeValueAsString(
              List.of(Map.of("title", "Lời giải", "body", "Đáp số: " + answer, "why", "")));
    }
    return new SelfSolution(answer.length() > 500 ? answer.substring(0, 500) : answer, stepsJson);
  }

  /** Kết quả đọc ảnh đề (US-GEO-402): chữ để học sinh xem và sửa; chưa dựng hình (BR-GEO-170). */
  public record OcrResult(String statement) {}

  private static final java.util.regex.Pattern BASE64 =
      java.util.regex.Pattern.compile("[A-Za-z0-9+/=\\s]+");

  /** Trần kích thước ẢNH sau giải mã base64 (BR-GEO-171, D-GEO-110: 1 MB của ảnh). */
  public static final int MAX_IMAGE_BYTES = 1_048_576;

  /**
   * Đọc chữ từ ảnh đề qua cổng AI (tác vụ "ocr", ghi mục đích 'scene'). Ảnh không lưu (lược đồ
   * không có bảng ảnh). Kiểm trước khi gọi AI (FIX3): ảnh sau giải mã vượt 1 MB → PAYLOAD_TOO_LARGE
   * (MSG-GEO-06); không phải ảnh JPEG/PNG/HEIC/WebP theo byte đầu tệp (magic bytes) hoặc không đọc
   * được: MSG-GEO-22. Bộ lọc thân yêu cầu cho đường này nới theo cỡ base64 của 1 MB ảnh.
   */
  public OcrResult ocr(String imageBase64) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    requireAiEnabled();
    String b64 = imageBase64 == null ? "" : imageBase64.strip();
    int comma = b64.indexOf(',');
    if (b64.startsWith("data:") && comma > 0) {
      b64 = b64.substring(comma + 1);
    }
    if (b64.isEmpty() || !BASE64.matcher(b64).matches()) {
      throw AppException.invalidField("image", MSG_22);
    }
    byte[] img;
    try {
      img = java.util.Base64.getMimeDecoder().decode(b64);
    } catch (IllegalArgumentException e) {
      throw AppException.invalidField("image", MSG_22);
    }
    if (img.length > MAX_IMAGE_BYTES) {
      throw new AppException(ErrorCode.PAYLOAD_TOO_LARGE);
    }
    if (!isImage(img)) {
      throw AppException.invalidField("image", MSG_22);
    }
    // sau kiểm ảnh, trước cổng AI: AI không đọc được cũng tốn tiền nên cũng tính (PO-157)
    quota.takeSelfStudyOcr(me.orgId(), me.userId(), ocrDailyLimit);
    String text;
    try {
      text =
          mapper
              .readTree(ai.complete(new AiRequest("ocr", "Ảnh đề (base64): " + b64)).content())
              .path("text")
              .asString("")
              .strip();
    } catch (JacksonException e) {
      text = "";
    }
    if (text.isEmpty()) {
      throw AppException.invalidField("image", MSG_22);
    }
    return new OcrResult(text);
  }

  /** Công tắc PO-155: chặn trước khi gọi cổng AI; đường đọc bài đã lưu không qua đây. */
  private void requireAiEnabled() {
    if (!aiEnabled) {
      throw new AppException(ErrorCode.FORBIDDEN, MSG_OFF);
    }
  }

  /** Byte đầu tệp của ảnh nhận đọc: JPEG, PNG, HEIC/HEIF (hộp ftyp), WebP. */
  static boolean isImage(byte[] b) {
    if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
      return true; // JPEG
    }
    byte[] png = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'};
    if (b.length >= 8 && java.util.Arrays.equals(java.util.Arrays.copyOf(b, 8), png)) {
      return true;
    }
    if (b.length >= 12 && ascii(b, 4, 4).equals("ftyp")) {
      return java.util.Set.of("heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1")
          .contains(ascii(b, 8, 4));
    }
    return b.length >= 12 && ascii(b, 0, 4).equals("RIFF") && ascii(b, 8, 4).equals("WEBP");
  }

  private static String ascii(byte[] b, int from, int n) {
    return new String(b, from, n, java.nio.charset.StandardCharsets.ISO_8859_1);
  }

  private Built build(JsonNode out, String statement) {
    String level = "thcs".equals(out.path("level").asString("")) ? "thcs" : "thpt";
    String template = out.path("template").asString(null);
    try {
      if (template != null && engine.knows(template)) {
        ProblemSpec spec = engine.specFrom(out);
        Figure f = engine.build(spec, 1); // nhãn điểm theo đề (tâm cầu I…)
        if (!engine.check(f.points(), f.constraints()).satisfied()) {
          throw AppException.invalidField("statement", MSG_18);
        }
        String answer = out.path("answer").asString("");
        Verification v =
            answer.isBlank() || spec.asked().isEmpty() ? null : engine.verify(spec, answer);
        return new Built(
            f,
            "engine",
            spec,
            v,
            level,
            f.solidKind(),
            spec.unit(),
            // PO-156: thẻ số đề cho do máy chủ lọc, không tin lời AI
            GivenChips.filter(statement, spec.chips(), f.points(), spec.asked()));
      }
      if (out.path("points").isObject()) {
        Map<String, double[]> pts = new LinkedHashMap<>();
        for (var e : out.get("points").properties()) {
          JsonNode c = e.getValue();
          pts.put(e.getKey(), coords(c));
        }
        // loại hình ghi vào enum solid_kind: ngoài danh mục thì không 500 (soát E2 #1) — tên đồng
        // nghĩa quy về danh
        // mục (tứ diện là hình chóp; đề vẫn là đề lạ, nhãn Cần xem lại + MSG-GEO-16), còn lại
        // MSG-GEO-18.
        String solid = solidKind(out.path("solid").asString("pyramid"));
        if (solid == null) {
          throw AppException.invalidField("statement", MSG_18);
        }
        Figure f = engine.fromAi(pts, lists(out.path("edges")), lists(out.path("faces")));
        return new Built(
            f,
            "ai",
            null,
            null,
            level,
            solid,
            out.path("unit").asString(""),
            GivenChips.filter(
                statement, chips(out.path("chips")), f.points(), asked(out.path("asked"))));
      }
    } catch (AppException e) {
      throw e;
    } catch (RuntimeException e) {
      // mọi lỗi dữ liệu AI (thiếu điểm, sai kiểu, đại lượng lạ…) là MSG-GEO-18, không bao giờ 500
      // (soát E2 #2)
      throw AppException.invalidField("statement", MSG_18);
    }
    throw AppException.invalidField("statement", MSG_18);
  }

  /** Thẻ AI kèm theo tọa độ: đọc mềm, thẻ sai dạng để bộ lọc bỏ, không làm hỏng việc dựng hình. */
  private static List<SceneDto.SceneChip> chips(JsonNode arr) {
    List<SceneDto.SceneChip> out = new ArrayList<>();
    for (JsonNode c : arr) {
      out.add(new SceneDto.SceneChip(c.path("text").asString(""), strings(c.path("points"))));
    }
    return out;
  }

  private static List<GeometryEngine.AskedQuantity> asked(JsonNode arr) {
    List<GeometryEngine.AskedQuantity> out = new ArrayList<>();
    for (JsonNode q : arr) {
      out.add(
          new GeometryEngine.AskedQuantity(
              q.path("name").asString(""), q.path("kind").asString(""), strings(q.path("points"))));
    }
    return out;
  }

  private static List<String> strings(JsonNode arr) {
    List<String> out = new ArrayList<>();
    arr.forEach(x -> out.add(x.asString("")));
    return out;
  }

  /** Danh mục solid_kind (V10) và tên đồng nghĩa AI hay trả. */
  static final java.util.Set<String> SOLIDS =
      java.util.Set.of("pyramid", "prism", "box", "cube", "cone", "cylinder", "sphere");

  static final Map<String, String> SOLID_ALIASES =
      Map.of(
          "tetrahedron", "pyramid",
          "triangular_pyramid", "pyramid",
          "cuboid", "box",
          "rectangular_box", "box",
          "triangular_prism", "prism");

  /** Loại hình trong danh mục, hoặc null nếu không quy được. */
  static String solidKind(String raw) {
    String k = raw == null ? "" : raw.trim().toLowerCase(Locale.ROOT).replace(' ', '_');
    if (SOLIDS.contains(k)) {
      return k;
    }
    return SOLID_ALIASES.get(k);
  }

  /**
   * Tọa độ một điểm: mảng đúng 3 số hữu hạn; số dạng chuỗi ("1.5", "1,5") đọc chặt. Sai kiểu
   * ("abc", null, thiếu phần tử) thì null để engine báo tọa độ hỏng → MSG-GEO-18 — trước đây "abc"
   * lặng lẽ thành 0 (soát E2 #6).
   */
  static double[] coords(JsonNode c) {
    if (c == null || !c.isArray() || c.size() != 3) {
      return null;
    }
    double[] out = new double[3];
    for (int i = 0; i < 3; i++) {
      Double v = number(c.get(i));
      if (v == null) {
        return null;
      }
      out[i] = v;
    }
    return out;
  }

  private static Double number(JsonNode x) {
    Double v = null;
    if (x != null && x.isNumber()) {
      v = x.asDouble();
    } else if (x != null && x.isString()) {
      try {
        v = Double.parseDouble(x.asString().trim().replace(',', '.'));
      } catch (NumberFormatException e) {
        return null;
      }
    }
    return v != null && Double.isFinite(v) ? v : null;
  }

  private static List<List<String>> lists(JsonNode arr) {
    List<List<String>> out = new ArrayList<>();
    for (JsonNode a : arr) {
      List<String> l = new ArrayList<>();
      a.forEach(x -> l.add(x.asString()));
      out.add(List.copyOf(l));
    }
    return out;
  }

  /** scene_build.spec v1 (SCENE-CONTRACT.md §6): đủ để vẽ lại hình mà không cần AI hay engine. */
  private static Map<String, Object> specJson(Built b) {
    Figure f = b.figure();
    Map<String, Object> m = new LinkedHashMap<>();
    m.put("schema_version", SceneDto.SCHEMA_VERSION);
    m.put("solid", b.solid());
    if (f.template() != null) {
      m.put("template", f.template());
    }
    m.put("params", f.params());
    m.put("unit", b.unit());
    m.put("chips", b.chips());
    if (b.spec() != null) {
      m.put("hidden", b.spec().hidden());
      m.put("asked", b.spec().asked());
    }
    m.put("topology", Map.of("edges", f.edges(), "faces", f.faces(), "surfaces", f.surfaces()));
    return m;
  }

  private static Map<String, Object> coordsJson(Figure f) {
    Map<String, Object> m = new LinkedHashMap<>();
    f.points().forEach((k, p) -> m.put(k, List.of(p[0], p[1], p[2])));
    return m;
  }

  /** Bài tự học của chính em (tải lại trang: cảnh và cảnh báo vẫn như cũ, US-GEO-204-SC2). */
  public SelfStudyDto get(UUID assignmentId) {
    AuthPrincipal me = Roles.require(Role.STUDENT);
    SceneRepository.AssignmentProblem a =
        repo.studentAssignment(me.userId(), assignmentId)
            .filter(x -> "self".equals(x.kind()))
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    SceneDto scene =
        scenes
            .sceneOf(a.contentOrgId(), a.versionId(), a.code(), a.verifyStatus())
            .orElseThrow(() -> new AppException(ErrorCode.NOT_FOUND));
    return new SelfStudyDto(
        a.assignmentId().toString(), a.versionId().toString(), a.statement(), scene);
  }

  /**
   * M-GEO-18: tỉ lệ đề lạ = đề tự nhập dựng bằng tọa độ AI / đề tự nhập đã dựng, trong [from, to).
   */
  public ForeignRate foreignRate(Instant from, Instant to) {
    long[] c = repo.foreignCounts(from, to);
    String pct =
        c[1] == 0
            ? "—"
            : String.format(Locale.ROOT, "%.1f%%", 100.0 * c[0] / c[1]).replace('.', ',');
    return new ForeignRate(c[0], c[1], pct);
  }

  /** Móc kiểm thử (dev/test). */
  public long selfAssignmentCount(UUID userId) {
    return repo.selfAssignmentCount(userId);
  }
}
