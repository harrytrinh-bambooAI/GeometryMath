package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

class CauKhuonTest {

  private final CauKhuon khuon = new CauKhuon(LegoKho.JSON, CauVang.NAMES.keySet());

  private List<String> luat(JsonNode cau) {
    return khuon.kiem(cau).stream().map(CauKhuon.Loi::luat).toList();
  }

  @Test
  void trungBangVang() {
    int dat = 0;
    int truot = 0;
    for (JsonNode row : CauVang.bang("cong")) {
      List<String> want = row.path("luat").valueStream().map(JsonNode::asString).toList();
      assertThat(luat(CauVang.cau(row))).as(CauVang.ten(row)).containsExactlyElementsOf(want);
      if ("t-do2-sonnet".equals(row.path("run").asString(""))) {
        dat += want.isEmpty() ? 1 : 0;
      }
      if ("t-do2-p0-haiku".equals(row.path("run").asString(""))) {
        truot += want.isEmpty() ? 0 : 1;
      }
    }
    assertThat(dat).isEqualTo(60);
    assertThat(truot).isEqualTo(10);
  }

  private static JsonNode phieuCua(JsonNode cau) {
    return LegoKho.JSON
        .createObjectNode()
        .put("loai_cau", cau.path("loai_cau").asString())
        .put("lop", cau.path("lop").asInt())
        .put("so_y", cau.path("y").size());
  }

  @Test
  void sauMuoiCauDaDoDatCaLuatCuaApp() {
    for (String ma : CauVang.mas("t-do2-sonnet", "out")) {
      JsonNode cau = CauVang.run("t-do2-sonnet", "out", ma);
      assertThat(khuon.kiemApp(cau, phieuCua(cau))).as(ma).isEmpty();
      JsonNode cham = CauVang.run("t-cham-sonnet-sonnet", "out", ma);
      assertThat(khuon.kiemCham(cham)).as(ma).isEmpty();
      assertThat(khuon.kiemCham(cau)).isNotEmpty();
    }
  }

  private static ObjectNode cauTuLuan() {
    return (ObjectNode)
        CauVang.bang("cong").stream()
            .filter(r -> "tl-dat".equals(r.path("ca").asString("")))
            .findFirst()
            .orElseThrow()
            .path("cau")
            .deepCopy();
  }

  private List<String> app(JsonNode cau, JsonNode phieu) {
    return khuon.kiemApp(cau, phieu).stream().map(CauKhuon.Loi::luat).toList();
  }

  @Test
  void luatRiengCuaApp() {
    ObjectNode dai = cauTuLuan();
    dai.put("de", "a".repeat(2000));
    dai.path("y").forEach(y -> ((ObjectNode) y).put("noi_dung", "b".repeat(1000)));
    assertThat(app(dai, phieuCua(dai))).containsExactly("R09");

    ObjectNode cat = cauTuLuan();
    cat.put("de", "Cho hình chóp có cạnh bằng a) và đáy là hình vuông.");
    assertThat(app(cat, phieuCua(cat))).containsExactly("R10");

    ObjectNode tot = cauTuLuan();
    ObjectNode khac = (ObjectNode) phieuCua(tot);
    khac.put("loai_cau", "TN").put("lop", tot.path("lop").asInt() == 11 ? 12 : 11).put("so_y", 1);
    assertThat(app(tot, khac)).containsExactly("P-LOAI", "P-LOP", "P-SO-Y");

    ((ArrayNode) tot.path("y")).removeAll();
    assertThat(app(tot, phieuCua(tot))).contains("R03");
  }

  @Test
  void chuDeGhepTheoY() {
    JsonNode cau =
        LegoKho.JSON.readTree(
            """
            {"de":" Cho hình hộp. ","y":[{"id":"a","noi_dung":"Tính V."},{"id":"b","noi_dung":"Tính d."}],
             "lua_chon":["$1$","$2$"]}
            """);
    assertThat(CauKhuon.deBai(cau))
        .isEqualTo("Cho hình hộp.\na) Tính V.\nb) Tính d.\nA. $1$\nB. $2$");
  }
}
