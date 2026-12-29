package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ObjectNode;

class CauPhieuTest {

  private final CauPhieu phieu = new CauPhieu(LegoKho.JSON, CauVang.NAMES, new Random(1229));

  private static final String KHUON =
      """
      {"M":"M.KHOI","H":"H.CHOP.TG","D":"D.TG.DEU","Q":"Q.CHAN.DINH","K":["K.GOC-KG"],
       "E":[["E.TI-SO","S.CANH-BEN"]],"X":["X.THUC-TE","X.HINH-VE"],"stem":"CHỮ ĐỀ BÀI KHUÔN",
       "parts":[{"A":"A.CM","C":"C.DAI","O":null,"P":[]}]}
      """;

  private static CauPhieu.Khuon khuon(String labels) {
    return new CauPhieu.Khuon(LegoKho.JSON.readTree(labels), List.of(12));
  }

  private static JsonNode cat(String user) {
    return LegoKho.JSON.readTree(
        user.substring(user.indexOf("<phieu>\n") + 8, user.indexOf("\n</phieu>")));
  }

  @Test
  void bonMuoiTinSoanTrungTungKyTu() {
    Map<String, JsonNode> phieus = byMa("PHIEU-100.jsonl", "phieu");
    Map<String, JsonNode> bench = byMa("BENCH-100.jsonl", "ma");
    List<String> mas = CauVang.mas("r3-do2-sonnet-dev", "in");
    assertThat(mas).hasSize(40);
    for (String ma : mas) {
      String want = CauVang.run("r3-do2-sonnet-dev", "in", ma).path("user").asString();
      ObjectNode p = (ObjectNode) phieus.get(ma).deepCopy();
      if (cat(want).has("vi_tri_dung")) {
        p.put("vi_tri_dung", cat(want).path("vi_tri_dung").asString());
      }
      assertThat(phieu.tinSoan(p, bench.get(ma).path("so_buoc").asInt())).as(ma).isEqualTo(want);
    }
  }

  private static Map<String, JsonNode> byMa(String file, String key) {
    Map<String, JsonNode> out = new HashMap<>();
    LegoKho.jsonl(LegoKho.repo(CauVang.AIGEN + file))
        .forEach(r -> out.put(r.path(key).asString(), r));
    return out;
  }

  @Test
  void sauMuoiTinChamTrungTungKyTuVaKhongChuaDapAn() {
    List<String> mas = CauVang.mas("t-cham-sonnet-sonnet", "in");
    assertThat(mas).hasSize(60);
    for (String ma : mas) {
      JsonNode cau = CauVang.run("t-do2-sonnet", "out", ma);
      String tin = CauPhieu.tinCham(cau);
      assertThat(tin)
          .as(ma)
          .isEqualTo(CauVang.run("t-cham-sonnet-sonnet", "in", ma).path("user").asString());
      cau.path("y")
          .forEach(y ->
              y.path("buoc").forEach(b -> assertThat(tin).as(ma).doesNotContain(b.asString())));
    }
    for (JsonNode row : CauVang.bang("tin-cham")) {
      assertThat(CauPhieu.tinCham(row.path("cau")))
          .as(row.path("ca").asString())
          .isEqualTo(row.path("tin").asString());
    }
  }

  @Test
  void chonDuThiPhieuTheoDungLuaChon() {
    Map<String, List<String>> layers =
        Map.ofEntries(
            Map.entry("G", List.of("G.11")),
            Map.entry("H", List.of("H.HOP.LP")),
            Map.entry("D", List.of("D.TUG.VUONG")),
            Map.entry("Q", List.of("Q.DUNG")),
            Map.entry("A", List.of("A.TINH")),
            Map.entry("C", List.of("C.TT.CAT")),
            Map.entry("P", List.of("P.DAY")),
            Map.entry("K", List.of("K.DAI")),
            Map.entry("E", List.of("E.GIAO", "E.TI-SO")));
    CauPhieu.Phieu p = phieu.lap(layers, "cho bài khó, không dùng thực tế", "", khuon(KHUON));
    JsonNode j = p.json();
    assertThat(j.path("lop").asInt()).isEqualTo(11);
    assertThat(j.path("loai_cau").asString()).isEqualTo("TN");
    assertThat(j.path("dang").toString())
        .isEqualTo("{\"M\":\"M.KHOI\",\"H\":\"H.HOP.LP\",\"D\":\"D.TUG.VUONG\",\"Q\":\"Q.DUNG\"}");
    assertThat(j.path("y").path(0).toString())
        .isEqualTo(
            "{\"id\":\"_\",\"A\":\"A.TINH\",\"C\":\"C.TT.CAT\",\"O\":null,\"P\":[\"P.DAY\"]}");
    assertThat(j.path("diem_phu").toString())
        .isEqualTo("[[\"E.GIAO\",null],[\"E.TI-SO\",\"S.CANH-BEN\"]]");
    assertThat(j.path("dac_diem").size()).isZero();
    assertThat(j.path("do_dai_loi_giai").asString()).isEqualTo("dai");
    assertThat(p.soBuoc()).isEqualTo(10);
    assertThat(j.path("phieu").asString()).isEqualTo("APP");
    assertThat("ABCD").contains(j.path("vi_tri_dung").asString());
  }

  @Test
  void thieuThiLayNhanBaiKhuonKhongLayChuDe() {
    CauPhieu.Phieu p = phieu.lap(Map.of(), "", "", khuon(KHUON));
    JsonNode j = p.json();
    assertThat(j.path("lop").asInt()).isEqualTo(12);
    assertThat(j.path("dang").path("H").asString()).isEqualTo("H.CHOP.TG");
    assertThat(j.path("dang").path("Q").asString()).isEqualTo("Q.CHAN.DINH");
    // bài khuôn là câu chứng minh, phiếu trắc nghiệm không có cặp TN + A.CM
    assertThat(j.path("y").path(0).path("A").asString()).isEqualTo("A.MENH-DE");
    assertThat(j.path("y").path(0).path("C").asString()).isEqualTo("C.DAI");
    assertThat(j.path("du_kien").path(0).asString()).isEqualTo("K.GOC-KG");
    assertThat(j.path("dac_diem").toString()).isEqualTo("[\"X.THUC-TE\"]");
    assertThat(j.path("diem_phu").size()).isZero();
    assertThat(phieu.tinSoan(p))
        .doesNotContain("CHỮ ĐỀ BÀI KHUÔN")
        .contains("<so_buoc>5</so_buoc>");
  }

  @Test
  void khongCoBaiKhuonThiDungMacDinh() {
    JsonNode j = phieu.lap(Map.of(), "", "", null).json();
    assertThat(j.path("lop").asInt()).isEqualTo(11);
    assertThat(j.path("dang").toString())
        .isEqualTo("{\"M\":\"M.KHOI\",\"H\":null,\"D\":null,\"Q\":null}");
    assertThat(j.path("y").path(0).toString())
        .isEqualTo("{\"id\":\"_\",\"A\":\"A.TINH\",\"C\":\"C.TT.KHOI\",\"O\":null,\"P\":[]}");
    assertThat(j.path("du_kien").toString()).isEqualTo("[\"K.DAI\"]");
    assertThat(j.path("do_dai_loi_giai").asString()).isEqualTo("vua");
  }

  @Test
  void loaiCauVaSoY() {
    assertThat(CauPhieu.loaiCau("")).isEqualTo("TN");
    // PO-132: thẻ câu hỏi không đổi loại câu
    assertThat(CauPhieu.loaiCau("")).isEqualTo("TN");
    assertThat(CauPhieu.loaiCau("trắc nghiệm")).isEqualTo("TN");
    assertThat(CauPhieu.loaiCau("cho câu tự luận")).isEqualTo("TL");
    assertThat(CauPhieu.loaiCau("tự luận\ntrắc nghiệm\ntự luận")).isEqualTo("TL");
    assertThat(CauPhieu.loaiCau("tự luận\nđúng sai")).isEqualTo("DS");
    assertThat(CauPhieu.loaiCau("trả lời ngắn")).isEqualTo("TLN");
    assertThat(CauPhieu.loaiCau("tự luận\nkhông cần tự luận nữa")).isEqualTo("TN");
    assertThat(CauPhieu.loaiCau("không trắc nghiệm")).isEqualTo("TL");

    JsonNode ds = phieu.lap(Map.of(), "đúng sai", "đúng sai", khuon(KHUON)).json();
    assertThat(ds.path("so_y").asInt()).isEqualTo(4);
    assertThat(ds.has("vi_tri_dung")).isFalse();
    // bài khuôn chỉ một ý: phần y điền mặc định
    ds.path("y")
        .forEach(y -> {
          assertThat(y.path("A").asString()).isEqualTo("A.MENH-DE");
          assertThat(y.path("C").asString()).isEqualTo("C.TT.KHOI");
        });
    assertThat(ds.path("y").path(3).path("id").asString()).isEqualTo("d");
    assertThat(phieu.lap(Map.of(), "tự luận", "tự luận", null).json().path("so_y").asInt())
        .isEqualTo(2);
    JsonNode tl = phieu.lap(Map.of(), "tự luận", "tự luận", khuon(KHUON)).json();
    assertThat(tl.path("so_y").asInt()).isEqualTo(1);
    assertThat(tl.path("y").path(0).path("A").asString()).isEqualTo("A.CM");
  }

  @Test
  void mienThayCoChonThangHinhCuaBaiKhuon() {
    assertThat(mien(Map.of("M", List.of("M.LY-THUYET")))).isEqualTo("M.LY-THUYET");
    assertThat(mien(Map.of("H", List.of("H.TRU")))).isEqualTo("M.TRON-XOAY");
    assertThat(mien(Map.of())).isEqualTo("M.KHOI");
  }

  private String mien(Map<String, List<String>> layers) {
    return phieu.lap(layers, "", "", khuon(KHUON)).json().path("dang").path("M").asString();
  }

  @Test
  void maLaBiBo() {
    CauPhieu.Phieu p =
        phieu.lap(
            Map.of("H", List.of("H.LA"), "C", List.of("H.CHOP"), "E", List.of("E.LA")),
            "",
            "",
            khuon("{\"H\":\"H.KHONG-CO\",\"K\":[\"K.LA\"],\"parts\":[]}"));
    assertThat(p.json().path("dang").path("H").isNull()).isTrue();
    assertThat(p.json().path("y").path(0).path("C").asString()).isEqualTo("C.TT.KHOI");
    assertThat(p.json().path("diem_phu").size()).isZero();
    assertThat(phieu.tinSoan(p)).doesNotContain("LA").doesNotContain("KHONG-CO");
  }

  @Test
  void viTriDungRaiDeuVaSoanLaiChiBocLaiNo() {
    Map<String, Integer> count = new HashMap<>();
    CauPhieu.Phieu first = phieu.lap(Map.of(), "", "", null);
    for (int i = 0; i < 4000; i++) {
      CauPhieu.Phieu again = phieu.bocLai(first);
      count.merge(again.json().path("vi_tri_dung").asString(), 1, Integer::sum);
    }
    assertThat(count).containsOnlyKeys("A", "B", "C", "D");
    count.values().forEach(n -> assertThat(n).isBetween(900, 1100));
    ObjectNode a = first.json().deepCopy();
    ObjectNode b = phieu.bocLai(first).json().deepCopy();
    a.remove("vi_tri_dung");
    b.remove("vi_tri_dung");
    assertThat(b).isEqualTo(a);
  }

  @Test
  void chonBaiKhuonBacMotDungLoai() {
    var goiY =
        List.of(
            new LegoNavigator.Suggestion("tl", 1),
            new LegoNavigator.Suggestion("tn", 1),
            new LegoNavigator.Suggestion("tn-bac-2", 2));
    Map<String, Set<String>> traits =
        Map.of("tl", Set.of("TL"), "tn", Set.of("TN"), "tn-bac-2", Set.of("TN"));
    for (int i = 0; i < 20; i++) {
      assertThat(phieu.chonBai(goiY, traits, "TN")).contains("tn");
    }
    assertThat(phieu.chonBai(goiY, traits, "DS")).isEmpty();
  }

  @Test
  void baiKhuonKhongBaoGioLaBaiToaDo_uuTienBaiChuongTrinhMoi() {
    var goiY =
        List.of(
            new LegoNavigator.Suggestion("oxyz", 1),
            new LegoNavigator.Suggestion("cu", 1),
            new LegoNavigator.Suggestion("moi", 1));
    Map<String, Set<String>> traits =
        Map.of(
            "oxyz", Set.of("TN", "M.OXYZ"),
            "cu", Set.of("TN", "CT-CU"),
            "moi", Set.of("TN"));
    for (int i = 0; i < 50; i++) {
      assertThat(phieu.chonBai(goiY, traits, "TN")).contains("moi");
      assertThat(phieu.chonBai(goiY.subList(0, 2), traits, "TN")).contains("cu");
    }
    assertThat(phieu.chonBai(goiY.subList(0, 1), traits, "TN")).isEmpty();
  }

  @Test
  void phieuKhongBaoGioMangMienOxyzHayMaNhomO() {
    String toaDo =
        """
        {"M":"M.OXYZ","H":null,"D":null,"Q":null,"K":[],"E":[],"X":[],
         "parts":[{"A":"A.TINH","C":null,"O":"O.VTTD","P":[]}]}
        """;
    List<Map<String, List<String>>> chon =
        List.of(
            Map.of("G", List.of("G.12")),
            Map.of("O", List.of("O.VTTD")),
            Map.of("M", List.of("M.OXYZ"), "O", List.of("O.VTTD")),
            Map.of("H", List.of("H.CHOP"), "O", List.of("O.VTTD")));
    for (var layers : chon) {
      for (var mau : java.util.Arrays.asList(khuon(toaDo), khuon(KHUON), null)) {
        var out = phieu.lap(layers, "", "", mau);
        assertThat(out.json().path("dang").path("M").asString()).isNotEqualTo("M.OXYZ");
        out.json().path("y").forEach(y -> assertThat(y.path("O").isNull()).as("%s", y).isTrue());
        assertThat(phieu.tinSoan(out)).doesNotContain("M.OXYZ", "O.VTTD");
      }
    }
  }

  @Test
  void loaiCauTheoChuGoChungMinhVaTuChoi() {
    Map<String, String> want = new java.util.LinkedHashMap<>();
    want.put("chứng minh đường thẳng vuông góc mặt phẳng", "TL");
    want.put("không trắc nghiệm", "TL");
    want.put("không tự luận", "TN");
    want.put("chứng minh đường thẳng vuông góc mặt phẳng, không tự luận", "TN");
    want.put("không tự luận\nchứng minh hai mặt phẳng vuông góc", "TN");
    want.put("không tự luận, không trắc nghiệm", "TN");
    want.put("không trắc nghiệm, không tự luận\nchứng minh", "TN");
    want.put("chứng minh, cho câu đúng sai", "DS");
    want.put("không tự luận, câu trả lời ngắn", "TLN");
    want.put("chứng minh, trắc nghiệm", "TN");
    want.put("không tự luận\ntự luận", "TL");
    want.put("không cần chứng minh", "TN");
    want.forEach((read, loai) -> assertThat(CauPhieu.loaiCau(read)).as(read).isEqualTo(loai));
    // PO-132: thẻ câu hỏi chứng minh không làm đề thành tự luận
    JsonNode j = phieu.lap(Map.of("A", List.of("A.CM")), "", "", null).json();
    assertThat(j.path("loai_cau").asString()).isEqualTo("TN");
    assertThat(j.path("y").path(0).path("A").asString()).isEqualTo("A.MENH-DE");
  }

  @Test
  void khongChonMienVaHinhThiLayMienBaiKhuon() {
    var lyThuyet = khuon("{\"M\":\"M.LY-THUYET\",\"C\":\"C.VT\",\"parts\":[]}");
    assertThat(phieu.lap(Map.of(), "", "", lyThuyet).json().path("dang").path("M").asString())
        .isEqualTo("M.LY-THUYET");
    // thầy cô chọn hình thì vẫn suy từ hình
    assertThat(
            phieu
                .lap(Map.of("H", List.of("H.TRU")), "", "", lyThuyet)
                .json()
                .path("dang")
                .path("M")
                .asString())
        .isEqualTo("M.TRON-XOAY");
  }

  @Test
  void mucDoTheoLanNhacCuoi() {
    Map<String, String> want = new java.util.LinkedHashMap<>();
    want.put("cho bài dễ\nmức trung bình", "vua");
    want.put("bài khó\nmức thông hiểu thôi", "vua");
    want.put("dễ\nkhó\ndễ", "ngan");
    want.put("khó\ndễ\nvận dụng cao", "dai");
    want.put("bài khó, không cần dễ", "dai");
    want.put("vẽ đường trung bình", "vua");
    want.forEach((said, doDai) ->
        assertThat(phieu.lap(Map.of(), said, "", null).json().path("do_dai_loi_giai").asString())
            .as(said)
            .isEqualTo(doDai));
  }

  private static final String HAI_Y =
      """
      {"M":"M.KHOI","H":"H.CHOP","parts":[
       {"A":"A.CM","C":"C.VG.DT-MP","P":[]},{"A":"A.TINH","C":"C.KC.DIEM-MP","P":[]}]}
      """;

  private String cacY(Map<String, List<String>> layers) {
    StringBuilder out = new StringBuilder();
    phieu
        .lap(layers, "tự luận", "tự luận", khuon(HAI_Y))
        .json()
        .path("y")
        .forEach(y ->
            out.append(y.path("A").asString())
                .append(' ')
                .append(y.path("C").asString())
                .append(';'));
    return out.toString();
  }

  @Test
  void doiCauHoiThiKhongConChungMinhKhoangCach() {
    Map<String, List<String>> giu = Map.of("A", List.of("A.CM"), "C", List.of("C.KC.DIEM-MP"));
    assertThat(cacY(giu)).isEqualTo("A.CM C.VG.DT-MP;A.TINH C.KC.DIEM-MP;");
    JsonNode y = phieu.lap(giu, "tự luận", "tự luận", null).json().path("y").path(0);
    assertThat(y.path("A").asString()).isEqualTo("A.TINH");
    assertThat(y.path("C").asString()).isEqualTo("C.KC.DIEM-MP");
    // câu hỏi vẫn chứng minh được thì giữ
    Map<String, List<String>> vuong = Map.of("A", List.of("A.CM"), "C", List.of("C.VG.DT-DT"));
    assertThat(
            phieu
                .lap(vuong, "tự luận", "tự luận", null)
                .json()
                .path("y")
                .path(0)
                .path("A")
                .asString())
        .isEqualTo("A.CM");
  }

  @Test
  void tuLuanNhieuYGhepCauHoiVaoYDangKhop() {
    assertThat(cacY(Map.of("C", List.of("C.KC.DIEM-MP"))))
        .isEqualTo("A.CM C.VG.DT-MP;A.TINH C.KC.DIEM-MP;");
    // cùng nhóm câu hỏi: thay đúng ý đang hỏi khoảng cách
    assertThat(cacY(Map.of("C", List.of("C.KC.CHEO"))))
        .isEqualTo("A.CM C.VG.DT-MP;A.TINH C.KC.CHEO;");
    // hành động đã có ở một ý thì không đè lên ý a
    assertThat(cacY(Map.of("A", List.of("A.TINH"))))
        .isEqualTo("A.CM C.VG.DT-MP;A.TINH C.KC.DIEM-MP;");
    // không ý nào khớp: ý a, và không ra "chứng minh thể tích"
    assertThat(cacY(Map.of("C", List.of("C.TT.KHOI"))))
        .isEqualTo("A.TINH C.TT.KHOI;A.TINH C.KC.DIEM-MP;");
  }
}
