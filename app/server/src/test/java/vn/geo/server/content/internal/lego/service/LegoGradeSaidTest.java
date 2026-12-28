package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * Kết quả mong đợi viết TAY (PO-118): tệp đối chiếu sinh từ Python nên lỗi có ở cả hai bên thì ca
 * khớp vẫn xanh.
 */
class LegoGradeSaidTest {

  private final LegoParser parser = LegoParserTest.parser();

  /** "câu => lớp lọc | đầu mã hình" ("-" là không có). */
  private void expect(String... rows) {
    List<String> got = new ArrayList<>();
    for (String row : rows) {
      String q = row.substring(0, row.indexOf(" => "));
      LegoLabels p = parser.parse(q);
      String h = p.h() == null ? "-" : p.h().substring(0, Math.min(4, p.h().length()));
      got.add(q + " => " + (p.g() == null ? "-" : p.g()) + " | " + h);
    }
    assertThat(got).containsExactly(rows);
  }

  @Test
  @DisplayName("NX-05 · thiếu bảng lớp: dừng lúc khởi động, báo rõ tên tệp")
  void missingGradeMapStops() {
    assertThatThrownBy(() -> LegoGrades.map("/lego/khong-co.json"))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("thiếu lego/khong-co.json trên classpath");
    LegoGrades.requireMap();
  }

  @Test
  @DisplayName("CR-S4-15 · 'tru' sau lang / khoi / hinh / mat không phải 'trừ'")
  void unaccentedPrism() {
    expect(
        "lăng trụ lớp 11 => G.11 | H.LT",
        "lang tru lop 11 => G.11 | H.LT",
        "the tich khoi lang tru lop 12 => G.12 | H.LT",
        "thể tích khối lăng trụ lớp 12 => G.12 | H.LT",
        "hinh tru lop 12 => G.12 | H.TR",
        "tru lop 12 => G.11 | -",
        "tim bai tru lop 12 => G.11 | -",
        "lang tru, tru lop 12 => G.11 | H.LT");
  }

  @Test
  @DisplayName("CR-S4-20 · các kiểu viết loại lớp")
  void excluding() {
    expect(
        "không lấy các bài lớp 12 => G.11 | -",
        "không lấy đề lớp 12 => G.11 | -",
        "không phải là lớp 12 => G.11 | -",
        "loại lớp 12 => G.11 | -",
        "loại bỏ lớp 12 => G.11 | -",
        "không cần lấy các bài toán 12 => G.11 | -",
        "tránh chọn đề thi khối 11 => G.12 | -",
        "bỏ lớp 12 => - | -",
        "bỏ các bài lớp 12 => G.11 | -",
        "khong muon bai tap lop 11 => G.12 | -",
        "bo cac bai lop 12 => G.11 | -",
        "không lấy lớp 12, lớp 11 thôi => G.11 | -",
        "khong lay lop 12, lop 11 thoi => G.11 | -",
        // "bộ đề", "các loại" không phải lời loại lớp
        "bộ đề lớp 12 => G.12 | -",
        "bo de lop 12 => G.12 | -",
        "bo cau hoi lop 11 => G.11 | -",
        "cho tôi các loại bài tập lớp 12 => G.12 | -",
        "cac loai bai lop 12 => G.12 | -",
        "mấy loại bài lớp 11 => G.11 | -",
        "lớp 12, bỏ lớp 11 => G.12 | -");
  }

  @Test
  @DisplayName("CR-S4-19 · 'bỏ lọc lớp' ở bất kỳ vị trí nào")
  void dropAnywhere() {
    expect("bỏ lọc lớp và tìm hình trụ => - | H.TR");
    for (String q :
        List.of(
            "bỏ lọc lớp và tìm hình trụ",
            "không lọc lớp nữa",
            "bỏ lọc lớp giúp tôi",
            "bo loc lop di",
            "bo loc lop nhe",
            "không cần lọc lớp",
            "bo loc lop va tim hinh tru",
            "thầy muốn đừng lọc lớp nhé")) {
      assertThat(LegoGrades.said(q).clears()).as(q).isTrue();
    }
    assertThat(LegoGrades.said("không lọc lớp nữa").only()).isTrue();
    assertThat(LegoGrades.said("bỏ lớp sơn trên hình trụ").about()).isFalse();
  }

  @Test
  @DisplayName("CR-S4-18 · câu chỉ nói lớp kèm chữ đệm")
  void gradeOnly() {
    for (String q :
        List.of(
            "tìm bài lớp 10",
            "bài tập lớp 10",
            "hình học lớp 10",
            "đề thi lớp 10",
            "tim bai lop 10",
            "cho tôi câu hỏi toán 10",
            "không lấy bài lớp 10")) {
      assertThat(LegoGrades.said(q).only()).as(q).isTrue();
    }
  }

  @Test
  @DisplayName("PO-122 (a) · mọi mã C.*, O.* của taxonomy.json có một dòng trong bảng tính lớp")
  void everyQuestionCodeHasAGradeRow() {
    JsonNode map =
        LegoKho.JSON.readTree(LegoKho.repo("artifacts/GEO/work/lego/GRADE-MAP.json").toFile());
    Set<String> codes = new TreeSet<>();
    collectCodes(LegoKho.taxonomy().path("facets"), codes);
    assertThat(codes).contains("C.GT", "C.MC.NOI", "O.MP", "O.VEC.TCH");
    assertThat(codes.stream().filter(c -> !map.path(c.substring(0, 1)).has(c))).isEmpty();
  }

  private static void collectCodes(JsonNode node, Set<String> out) {
    if (node.isString() && node.asString().matches("[CO](\\.[A-Z0-9-]+)+")) {
      out.add(node.asString());
    }
    node.forEach(child -> collectCodes(child, out));
  }

  @Test
  @DisplayName("PO-122 · mã câu hỏi cha trần lấy lớp chung của các mã con")
  void bareParentCodes() {
    String pyramid = "Cho hình chóp S.ABCD. Trả lời câu hỏi.";
    String space = "Trong không gian Oxyz cho điểm A(1;2;3). Viết phương trình.";
    assertThat(graded("C.GT", "M.KG", "H.CHOP", pyramid)).isEqualTo("[11] false");
    assertThat(graded("C.TT", "M.KG", "H.CHOP", pyramid)).isEqualTo("[11] false");
    assertThat(graded("C.TT", "M.TRON-XOAY", "H.TRU", "Cho hình trụ. Tính thể tích."))
        .isEqualTo("[12] true");
    assertThat(graded("C.MC", "M.KG", "H.CHOP", "Cho hình chóp S.ABCD. Tính bán kính mặt cầu."))
        .isEqualTo("[12] true");
    assertThat(graded("O.MP", "M.OXYZ", "", space)).isEqualTo("[12] false");
    assertThat(graded("O.DT", "M.OXYZ", "", space)).isEqualTo("[12] false");
  }

  @Test
  @DisplayName("AC-S4-121 · ý mã cha C.MC cùng một ý lớp 11: 'Lớp 11, 12', không còn rỗng")
  void bareParentBesideElevenPart() {
    var labels = LegoKho.JSON.createObjectNode().put("M", "M.KG").put("H", "H.CHOP");
    var parts = labels.putArray("parts");
    parts.addObject().put("id", "a").put("C", "C.MC");
    parts.addObject().put("id", "b").put("C", "C.GOC.DT-MP");
    var tag =
        LegoGrades.of(
            labels,
            "Cho hình chóp S.ABCD.\na) Tính bán kính mặt cầu.\nb) Tính góc giữa SC và đáy.");
    assertThat(tag.grades()).containsExactly(11, 12);
    assertThat(tag.legacy()).isFalse();
  }

  private static String graded(String code, String m, String h, String statement) {
    var labels = LegoKho.JSON.createObjectNode().put("M", m).put("H", h);
    labels.putArray("parts").addObject().put("id", "").put(code.substring(0, 1), code);
    var tag = LegoGrades.of(labels, statement);
    return tag.grades() + " " + tag.legacy();
  }
}
