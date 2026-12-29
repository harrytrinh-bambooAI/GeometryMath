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

  private static CauMay.May doDai(String dapAn, double khai) {
    return CauMay.kiem(
        LegoKho.JSON.readTree(
            "{\"loai_cau\":\"TLN\",\"y\":[{\"id\":\"_\",\"ket_qua\":{\"gia_tri\":\""
                + dapAn
                + "\"}}],\"kiem_may\":{\"don_vi\":\"so\",\"diem\":[{\"ten\":\"A\",\"toa_do\":[0,0,0]},"
                + "{\"ten\":\"B\",\"toa_do\":[1,0,0]}],\"hoi\":[{\"y\":\"_\",\"kieu\":\"do_dai\","
                + "\"diem\":[\"A\",\"B\"],\"gia_tri\":"
                + khai
                + "}]}}"));
  }

  @Test
  void luyThuaPhanSoCuaSoAmLaLechNhuBanPython() {
    for (String s : List.of("(-8)^{1/3}", "(-8)^{0,5}", "1+(-8)^{1/3}")) {
      assertThat(doDai(s, 1).ketQua()).as(s).isEqualTo(CauMay.KetQua.TRUOT);
    }
    // không đọc được vì lý do khác thì vẫn chỉ là "không so được"
    assertThat(doDai("vô nghiệm", 1).ketQua()).isEqualTo(CauMay.KetQua.DAT);
  }

  @Test
  void ghiChuKhongMangSoDapAn() {
    assertThat(doDai("7", 3).ghiChu())
        .hasSize(2)
        .allSatisfy(n -> assertThat(n).doesNotContainPattern("\\d"));
  }
}
