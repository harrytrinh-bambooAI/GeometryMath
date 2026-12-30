package vn.geo.server.geometry.api;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Engine dựng hình và kiểm chứng (US-GEO-201, 203). Hàm thuần: cùng đầu vào cho cùng kết quả
 * (BR-GEO-129), không gọi AI, không đọc CSDL.
 */
public interface GeometryEngine {

  /** Nhãn máy (BR-GEO-136). */
  String LABEL_VERIFIED = "Đã kiểm chứng";

  String LABEL_NEEDS_REVIEW = "Cần xem lại";

  /** MSG-GEO-16: cảnh báo cố định trên khung hình đề lạ. */
  String MSG_16 =
      "Hình này do AI dựng và chưa qua kiểm tra bằng tính toán. Em hãy đối chiếu với đề.";

  /**
   * Dựng hình theo bộ dựng và tham số.
   *
   * @throws SceneBuildException mâu thuẫn, suy biến hoặc bộ dựng không biết
   */
  Figure build(String template, Map<String, Double> params);

  /**
   * Dựng hình của một đề tại a và đặt tên điểm theo đề (DECISIONS ca6594d, câu mở sau T-05): bộ
   * dựng mặt cầu đặt tâm O, điểm trên mặt cầu M; đề gọi tâm I, điểm A thì hình (và cảnh) mang nhãn
   * I, A.
   */
  default Figure build(ProblemSpec spec, double a) {
    return build(spec.template(), spec.paramsAt(a));
  }

  /** Bộ dựng engine biết (SCENE-CONTRACT.md §3). */
  boolean knows(String template);

  /** Khóa tham số bộ dựng cần, theo thứ tự; bộ dựng không biết: danh sách rỗng. */
  List<String> paramKeys(String template);

  /** Mô tả dựng của đề kho theo mã bài (HKG-01…06), từ {@code geometry/problem-specs.json}. */
  java.util.Optional<ProblemSpec> catalogSpec(String problemCode);

  /**
   * Đọc mô tả dựng từ JSON {template, params, unit?, chips?, asked?, hidden?} (dạng của
   * problem-specs.json và của kết quả AI "scene"); params nhận số hoặc biểu thức theo a.
   *
   * @throws IllegalArgumentException JSON thiếu trường bắt buộc
   */
  ProblemSpec specFrom(tools.jackson.databind.JsonNode node);

  /** Kiểm ràng buộc theo BR-GEO-127 (quy cạnh lớn nhất về 1; sai số ≤ 1e-6 + 1e-12). */
  ConstraintCheck check(Map<String, double[]> points, List<Constraint> constraints);

  /**
   * Hình từ tọa độ AI (đề lạ): kiểm tọa độ dùng được (ít nhất 4 đỉnh, không trùng nhau, không cùng
   * mặt phẳng; cạnh/mặt trỏ đỉnh có thật).
   *
   * @throws SceneBuildException BAD_COORDINATES (F-GEO-111)
   */
  Figure fromAi(Map<String, double[]> points, List<List<String>> edges, List<List<String>> faces);

  /** Giá trị một đại lượng đề hỏi tính trên tọa độ. */
  double measure(Figure figure, AskedQuantity quantity);

  /**
   * Kiểm chứng đáp số AI của một đề dựng bằng engine (BR-GEO-07, 133, 134). Chỉ xét đáp số; mọi
   * trường "trạng thái" AI tự khai không có chỗ để truyền vào (BR-GEO-135).
   */
  Verification verify(ProblemSpec spec, String aiAnswer);

  /** Cảnh theo hợp đồng v1 (không chứa giá trị tính hay đáp số). */
  SceneDto toScene(Figure figure, SceneMeta meta);

  /**
   * Đại lượng đề hỏi. kind: angle_line_plane [P, Q, A, B, C] (độ) · dist_lines [A, B, C, D] ·
   * dist_point_plane [P, A, B, C] · length [P, Q] · angle [P, O, Q] (độ) · volume_prism [đáy…, đỉnh
   * mặt trên] · cone_lateral [S, O, M] · cone_volume [S, O, M] · cyl_total_area [O, O′, M] ·
   * sphere_radius [I, A] · sphere_volume [I, A] · sphere_area [I, A] (ba loại mặt cầu cũng nhận bốn
   * điểm không đồng phẳng trên cầu: cầu ngoại tiếp) · cyl_lateral [O, O′, M] · cyl_volume [O, O′,
   * M] · cone_total_area [S, O, M] · pyramid_volume [đáy…, đỉnh] · pyramid_lateral [đỉnh, đáy…] ·
   * prism_lateral [đáy…, đỉnh mặt trên] (lăng trụ đứng).
   */
  record AskedQuantity(String name, String kind, List<String> points) {}

  /**
   * Mô tả dựng của một đề: bộ dựng, tham số dạng biểu thức theo a ("a", "2a", "4"), đơn vị, thẻ
   * ràng buộc, đại lượng đề hỏi, đại lượng ẩn khi đo.
   */
  record ProblemSpec(
      String template,
      Map<String, String> params,
      String unit,
      List<SceneDto.SceneChip> chips,
      List<AskedQuantity> asked,
      List<String> hidden) {

    /** Danh sách ẩn gửi trong cảnh: ghi tay hợp với suy từ {@link #asked}. */
    public List<String> hiddenMeasures() {
      return conceal(hidden, asked);
    }

    /** Đề có tham số a (BR-GEO-134). */
    public boolean parametric() {
      return params.values().stream()
          .anyMatch(v -> new AnswerMatch.Quantity("", v, 0).dependsOnA());
    }

    /** Tham số số tại a. */
    public Map<String, Double> paramsAt(double a) {
      Map<String, Double> out = new java.util.LinkedHashMap<>();
      params.forEach((k, v) -> out.put(k, new AnswerMatch.Quantity("", v, 0).valueAt(a)));
      return out;
    }
  }

  /**
   * Danh sách ẩn khi đo (SCENE-CONTRACT.md §2.3): mục ghi tay trước, rồi mục suy từ đại lượng đề
   * hỏi, không trùng. Đại lượng không đọc được (bài tự học do AI mô tả) cho {@code ask:unknown}:
   * không bao giờ để đề có đại lượng hỏi mà danh sách rỗng.
   */
  static List<String> conceal(List<String> hand, List<AskedQuantity> asked) {
    java.util.Set<String> out = new java.util.LinkedHashSet<>();
    if (hand != null) {
      out.addAll(hand);
    }
    if (asked != null) {
      asked.forEach(q -> out.addAll(concealed(q)));
    }
    return List.copyOf(out);
  }

  private static List<String> concealed(AskedQuantity q) {
    List<String> p = q.points() == null ? List.of() : q.points();
    int n = p.size();
    List<String> out =
        switch (q.kind() == null ? "" : q.kind()) {
          case "length" -> n == 2 ? List.of("len:" + join(p)) : List.of();
          case "angle" -> n == 3 ? List.of("ang:" + join(p)) : List.of();
          case "dist_lines" ->
              n == 4
                  ? List.of("dll:" + join(p.subList(0, 2)) + "|" + join(p.subList(2, 4)))
                  : List.of();
          case "dist_point_plane" ->
              n >= 4 ? List.of("dpp:" + p.get(0) + "|" + join(p.subList(1, n))) : List.of();
          case "angle_line_plane" ->
              n >= 5
                  ? List.of("alp:" + join(p.subList(0, 2)) + "|" + join(p.subList(2, n)))
                  : List.of();
          case "volume_prism", "pyramid_volume", "cone_volume", "cyl_volume" -> List.of("vol:*");
          case "prism_lateral",
              "pyramid_lateral",
              "cone_lateral",
              "cyl_lateral",
              "cone_total_area",
              "cyl_total_area" ->
              List.of("area:lat", "area:tot");
          // cầu: bán kính, diện tích, thể tích suy được lẫn nhau
          case "sphere_radius", "sphere_volume", "sphere_area" ->
              List.of("rad:*", "vol:*", "area:tot");
          default -> List.of();
        };
    return out.isEmpty() ? List.of("ask:unknown") : out;
  }

  private static String join(List<String> points) {
    return String.join("-", points);
  }

  /** Kết quả kiểm ràng buộc. */
  record ConstraintCheck(boolean satisfied, List<ConstraintResult> results) {}

  /** Sai số một ràng buộc (đã quy cạnh lớn nhất về 1). */
  record ConstraintResult(Constraint constraint, double error, boolean ok) {}

  /**
   * Kết quả kiểm chứng: nhãn theo bảng trạng thái của US-GEO-203; {@code report} là nội dung cột
   * {@code verification_report.checks} (chứa giá trị tính: chỉ lưu qua hàm cổng, không gửi xuống
   * thiết bị học sinh).
   */
  record Verification(
      boolean sceneOk, boolean answerOk, String status, String label, Map<String, Object> report) {}

  /** Phần cảnh không do engine quyết: id đã lưu, đơn vị, thẻ, đại lượng ẩn, nhãn, nguồn. */
  record SceneMeta(
      String sceneId,
      String coordSource,
      String unit,
      List<SceneDto.SceneChip> chips,
      List<String> hidden,
      String verifyStatus) {}

  /**
   * Chữ ký chuẩn của đề (D-GEO-150, ADR-GEO-15; E4 US-GEO-406): (bộ dựng; bộ tham số đã quy về a =
   * 1 — chia cho tham số đầu tiên của bộ dựng, làm tròn 6 chữ số; đại lượng đề hỏi = loại và GIÁ
   * TRỊ đo trên bản dựng với bộ tham số đã quy, làm tròn 6 chữ số). Không phụ thuộc tên điểm, cách
   * chọn điểm, cách viết, chữ thêm. {@code canonical} có dạng {@code
   * 2|pyramid_square_sa|a=1;sa=1|angle_line_plane=45}; {@code sha256} là băm UTF-8 của chuỗi đó
   * (cột problem_signature.signature). Rỗng khi bộ dựng không có, đề không có đại lượng hỏi, hoặc
   * không dựng/đo được.
   */
  Optional<Signature> signature(ProblemSpec spec);

  /**
   * Phiên bản thuật toán chữ ký (problem_signature.sig_version). 2 (T-05, 27/11/2026): đại lượng
   * hỏi theo giá trị đo thay cho danh sách điểm.
   */
  int SIG_VERSION = 2;

  /** Chữ ký chuẩn của một đề; {@code solidKind} để tra solid_template. */
  record Signature(
      String template,
      String solidKind,
      Map<String, Double> paramsNorm,
      String asked,
      String canonical,
      byte[] sha256) {}
}
