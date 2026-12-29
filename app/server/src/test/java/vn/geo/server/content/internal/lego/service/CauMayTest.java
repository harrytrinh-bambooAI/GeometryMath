package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class CauMayTest {

  @Test
  void haiMuoiHaiCaSoVaTamCaSuyBienCuaCalc() {
    int so = 0;
    int loi = 0;
    for (JsonNode row : CauVang.bang("may-tinh")) {
      String kieu = row.path("kieu").asString();
      List<double[]> diem =
          row.path("diem")
              .valueStream()
              .map(p -> p.valueStream().mapToDouble(JsonNode::asDouble).toArray())
              .toList();
      if (row.path("loi").asBoolean(false)) {
        loi++;
        assertThatThrownBy(() -> CauMay.tinh(kieu, diem))
            .as(row.toString())
            .isInstanceOf(IllegalArgumentException.class);
      } else {
        so++;
        assertThat(CauMay.tinh(kieu, diem))
            .as(row.toString())
            .isCloseTo(row.path("gia_tri").asDouble(), within(1e-9));
      }
    }
    assertThat(so).isEqualTo(22);
    assertThat(loi).isEqualTo(8);
  }

  @Test
  void trungBangVangCaSatNguong() {
    int dat = 0;
    int khongApDung = 0;
    int truot = 0;
    for (JsonNode row : CauVang.bang("cong")) {
      if (!row.has("may")) {
        continue;
      }
      CauMay.May may = CauMay.kiem(CauVang.cau(row));
      CauMay.KetQua want =
          row.path("may").isNull()
              ? CauMay.KetQua.KHONG_AP_DUNG
              : row.path("may").asBoolean() ? CauMay.KetQua.DAT : CauMay.KetQua.TRUOT;
      assertThat(may.ketQua()).as(CauVang.ten(row) + " " + may.ghiChu()).isEqualTo(want);
      assertThat(may.ghiChu()).as(CauVang.ten(row)).hasSize(row.path("may_ghi_chu").asInt());
      assertThat(may.khopDapAn())
          .as(CauVang.ten(row))
          .isEqualTo(row.path("may_khop_dap_an").asBoolean());
      if ("t-do2-sonnet".equals(row.path("run").asString(""))) {
        dat += want == CauMay.KetQua.DAT ? 1 : 0;
        khongApDung += want == CauMay.KetQua.KHONG_AP_DUNG ? 1 : 0;
      }
      if ("t-do2-p0-haiku".equals(row.path("run").asString(""))) {
        truot += want == CauMay.KetQua.TRUOT ? 1 : 0;
      }
    }
    assertThat(dat).isEqualTo(33);
    assertThat(khongApDung).isEqualTo(27);
    assertThat(truot).isEqualTo(4);
  }
}
