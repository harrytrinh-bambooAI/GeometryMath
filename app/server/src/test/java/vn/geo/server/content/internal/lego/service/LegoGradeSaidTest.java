package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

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
}
