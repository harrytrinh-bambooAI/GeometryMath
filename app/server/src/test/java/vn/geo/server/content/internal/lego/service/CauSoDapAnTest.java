package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.assertj.core.api.SoftAssertions;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class CauSoDapAnTest {

  private static boolean near(double x, double y) {
    return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y));
  }

  /** So dạng chuẩn Java với dạng chuẩn Python. */
  private static boolean same(CauSoDapAn.Norm n, JsonNode want) {
    if (want.isNull() || n == null) {
      return want.isNull() && n == null;
    }
    if (!n.kind().equals(want.path("kind").asString())) {
      return false;
    }
    JsonNode val = want.path("val");
    return switch (n.kind()) {
      case "num" ->
          near(n.val(), val.asDouble())
              && n.var() == want.path("var").asBoolean()
              && (want.path("dec").isNull()
                  ? n.dec() == null
                  : n.dec() != null && n.dec() == want.path("dec").asInt());
      case "point" -> {
        boolean all = n.coords().size() == val.size();
        for (int i = 0; all && i < val.size(); i++) {
          all = same(n.coords().get(i), val.path(i));
        }
        yield all;
      }
      default -> {
        boolean all = n.vals().length == val.size();
        for (int i = 0; all && i < val.size(); i++) {
          all = near(n.vals()[i], val.path(i).asDouble());
        }
        yield all;
      }
    };
  }

  @Test
  void bangVangKhopToanBo() {
    List<JsonNode> rows = CauVang.bang("so-dap-an");
    assertThat(rows).hasSizeGreaterThan(140);
    var soft = new SoftAssertions();
    for (JsonNode r : rows) {
      String a = r.path("a").asString();
      String b = r.path("b").asString();
      soft.assertThat(CauSoDapAn.compare(r.path("loai").asString(), a, b))
          .as("compare " + r)
          .isEqualTo(r.path("ket_qua").asString());
      soft.assertThat(same(CauSoDapAn.normTln(a), r.path("chuan_a"))).as("norm a " + r).isTrue();
      soft.assertThat(same(CauSoDapAn.normTln(b), r.path("chuan_b"))).as("norm b " + r).isTrue();
    }
    soft.assertAll();
  }

  @Test
  void congBaTrungBangVang() {
    int dat = 0;
    int truot = 0;
    for (JsonNode row : CauVang.bang("cong")) {
      if (!row.has("giai")) {
        continue;
      }
      JsonNode cham =
          row.has("cham")
              ? row.path("cham")
              : CauVang.run(row.path("run_cham").asString(), "out", row.path("ma").asString());
      CauSoDapAn.Cham got = CauSoDapAn.so(CauVang.cau(row), cham);
      assertThat(got.dat()).as(CauVang.ten(row)).isEqualTo(row.path("giai").asBoolean());
      assertThat(got.yLech())
          .as(CauVang.ten(row))
          .containsExactlyElementsOf(
              row.path("giai_lech").valueStream().map(JsonNode::asString).toList());
      if ("t-do2-sonnet".equals(row.path("run").asString(""))) {
        dat += got.dat() ? 1 : 0;
      }
      if ("t-do2-p0-haiku".equals(row.path("run").asString(""))) {
        truot += got.dat() ? 0 : 1;
      }
    }
    assertThat(dat).isEqualTo(60);
    assertThat(truot).isEqualTo(2);
  }

  private static CauSoDapAn.Cham ca(String ten) {
    JsonNode row =
        CauVang.bang("cong").stream()
            .filter(r -> ten.equals(r.path("ca").asString("")))
            .findFirst()
            .orElseThrow();
    return CauSoDapAn.so(row.path("cau"), row.path("cham"));
  }

  @Test
  void noiRoViSaoTruot() {
    assertThat(ca("giai-dat").dat()).isTrue();
    assertThat(ca("giai-hai-phuong-an").saiPhuongAn()).isTrue();
    assertThat(ca("giai-co").co()).isEqualTo("de-thieu-du-kien");
    assertThat(ca("giai-thieu-y").khacSoY()).isTrue();
    assertThat(ca("tl-chung-minh-khac").dat()).isTrue();
    assertThat(ca("tl-lech-b").yLech()).containsExactly("b");
  }
}
