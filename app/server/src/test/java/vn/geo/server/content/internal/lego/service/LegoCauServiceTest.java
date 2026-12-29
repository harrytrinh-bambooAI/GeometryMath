package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Duration;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Consumer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.aigateway.api.AiCallException;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.aigateway.api.AiResponse;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;

/**
 * Điều phối luồng "Tạo mới với AI" bản mới (DESIGN-CHANG-2 mục 2), chữ nguyên văn PO-128, PO-129.
 * Câu và lời chấm lấy từ lượt đo thật (B001, B003, B008, B009), sửa đúng chỗ ca cần hỏng.
 */
class LegoCauServiceTest {

  // ---- chữ đã chốt (PO-128, PO-129)
  private static final String OK_MAY =
      "Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy.";
  private static final String OK_KHONG_MAY =
      "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ.";
  private static final String OK_DS =
      "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề.";
  private static final String MAY_LECH = "Máy tính lại không khớp đáp số.";
  private static final String GIAI_KHAC = "AI giải lại ra đáp án khác.";
  private static final String GIAI_KHAC_B = "AI giải lại ra đáp án khác ở ý b.";
  private static final String KHONG_GIAI = "Chưa cho AI giải lại được để đối chiếu.";
  private static final String TU_LUAN = "Câu tự luận: máy chưa kiểm được phần lập luận.";
  private static final String GO_CHU =
      "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa"
          + " được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa.";
  private static final String KHONG_TAO =
      "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại.";
  private static final String TU_CHOI =
      "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại.";

  private static final String OK_CHUA_SO =
      "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa so được với đáp án,"
          + " thầy cô nên xem kỹ.";
  private static final String CHUA_CHAC =
      "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải.";
  private static final String CT_CU =
      "Dạng bài này thuộc chương trình cũ và chưa được thử kỹ với AI soạn, thầy cô nên xem kỹ.";

  private static final Map<String, List<String>> KHOI = Map.of("M", List.of("M.KHOI"));
  private static final Map<String, List<String>> CHOP = Map.of("H", List.of("H.CHOP"));

  private final Deque<Object> soan = new ArrayDeque<>();
  private final Deque<Object> cham = new ArrayDeque<>();
  private final List<String> calls = new ArrayList<>();
  private final List<Duration> waits = new ArrayList<>();
  private final List<String> prompts = new ArrayList<>();
  private final AtomicLong clock = new AtomicLong();
  private long soanTakesMs;
  private final LegoCatalogRepository catalog = mock(LegoCatalogRepository.class);

  private final AiGateway ai =
      new AiGateway() {
        @Override
        public AiResponse complete(AiRequest request) {
          throw new AssertionError("luồng mới phải truyền trần giờ còn lại");
        }

        @Override
        public AiResponse complete(AiRequest request, Duration maxWait) {
          calls.add(request.task());
          waits.add(maxWait);
          prompts.add(request.prompt());
          boolean isSoan = "soan_cau".equals(request.task());
          if (isSoan) {
            clock.addAndGet(soanTakesMs);
          }
          Object next = (isSoan ? soan : cham).pop();
          if (next instanceof AiCallException e) {
            throw e;
          }
          return new AiResponse(next.toString(), "mock", 1);
        }

        @Override
        public String promptVersion(String task) {
          return "soan_cau".equals(task) ? "soan_cau.v1.03" : "cham_cau.v1.01";
        }
      };

  private static LegoIndex.Snapshot kho() {
    JsonNode tax = LegoKho.taxonomy();
    Map<String, String> names = new LinkedHashMap<>();
    tax.path("facets")
        .forEach(
            f -> f.path("nodes").forEach(n -> names.put(n.get(0).asString(), n.get(1).asString())));
    return new LegoIndex.Snapshot(
        "bam",
        new LegoParser(tax, LegoText.vocab(new ArrayList<>(names.values()))),
        new LegoNavigator(List.of(), names.keySet()),
        names,
        Set.of(),
        Map.of(),
        0,
        Map.of(),
        CauVang.NAMES);
  }

  private LegoCauService service(String flow) {
    return new LegoCauService(
        ai, catalog, LegoKho.JSON, flow, 150_000, 50_000, new Random(1), clock::get);
  }

  private LegoCauService.Cau run(Map<String, List<String>> layers, String said) {
    return service("cau-v1").soan(kho(), layers, said, !said.isEmpty(), de -> false);
  }

  private static ObjectNode cau(String ma) {
    return (ObjectNode) CauVang.run("t-do2-sonnet", "out", ma);
  }

  private static ObjectNode giai(String ma) {
    return (ObjectNode) CauVang.run("t-cham-sonnet-sonnet", "out", ma);
  }

  private static ObjectNode sua(ObjectNode n, Consumer<ObjectNode> how) {
    how.accept(n);
    return n;
  }

  private static ObjectNode maySai(String ma) {
    return sua(
        cau(ma), c -> ((ObjectNode) c.path("kiem_may").path("hoi").path(0)).put("gia_tri", 999));
  }

  private static ObjectNode chamLech(String ma) {
    return sua(
        giai(ma),
        h -> {
          ((ObjectNode) h.path("y").path(0).path("ket_qua")).put("gia_tri", "A");
          h.putArray("phuong_an_dung").add("A");
        });
  }

  private static ObjectNode co(String ma, String flag) {
    return sua(giai(ma), h -> ((ObjectNode) h.path("co")).put("ma", flag));
  }

  private static AiCallException hong(boolean retryable, boolean refusal) {
    return new AiCallException(ErrorCode.DEPENDENCY_UNAVAILABLE, "giả", null, retryable, refusal);
  }

  private static AiCallException quaGio() {
    return new AiCallException(ErrorCode.TIMEOUT, "giả", null, false, false);
  }

  private long count(String task) {
    return calls.stream().filter(task::equals).count();
  }

  // ---------------------------------------------------------------- đạt

  @Test
  void dat_mayTinhLaiDung() {
    soan.add(cau("B008"));
    cham.add(giai("B008"));
    var out = run(KHOI, "");
    assertThat(out.ok()).isTrue();
    assertThat(out.dong()).containsExactly(OK_MAY);
    assertThat(out.answer()).isEqualTo("B");
    assertThat(out.loaiCau()).isEqualTo("TN");
    assertThat(out.statement()).contains("\nA. ", "\nD. ");
    assertThat(out.steps()).isNotEmpty();
    assertThat(calls).containsExactly("soan_cau", "cham_cau");
    assertThat(waits).allMatch(w -> w.toMillis() == 150_000);
    assertThat(prompts.get(0)).startsWith("<phieu>");
    assertThat(prompts.get(1)).startsWith("<de_bai>");
  }

  @Test
  void dat_khongCoPhepTinh() {
    soan.add(cau("B009"));
    cham.add(giai("B009"));
    assertThat(run(KHOI, "").dong()).containsExactly(OK_KHONG_MAY);
  }

  @Test
  void dat_mayKhopSoNhungKhongSoDuocDapAn() {
    soan.add(
        sua(cau("B008"), c -> c.putArray("lua_chon").add("một").add("hai").add("ba").add("bốn")));
    cham.add(giai("B008"));
    var out = run(KHOI, "");
    assertThat(out.ok()).isTrue();
    assertThat(out.dong()).containsExactly(OK_CHUA_SO);
  }

  @Test
  @DisplayName(
      "PO-128: câu đúng / sai dùng dòng riêng; PO-129 điểm 1: có tin gõ thì báo ở dòng cuối")
  void dat_dungSaiVaCoChuGo() {
    soan.add(cau("B001"));
    cham.add(giai("B001"));
    var out = run(KHOI, "cho câu đúng sai");
    assertThat(out.ok()).isTrue();
    assertThat(out.dong()).containsExactly(OK_DS, GO_CHU);
    assertThat(out.answer()).isEqualTo("a) S; b) Đ; c) S; d) Đ");
    assertThat(out.steps()).anyMatch(s -> s.startsWith("a) ")).anyMatch(s -> s.startsWith("d) "));
  }

  // ---------------------------------------------------------------- trượt cổng

  @Test
  void mayLechHaiLan_vanChoAiGiaiCauDemDua() {
    soan.add(maySai("B008"));
    soan.add(maySai("B008"));
    cham.add(giai("B008"));
    var out = run(KHOI, "");
    assertThat(out.ok()).isFalse();
    assertThat(out.dong()).containsExactly(MAY_LECH);
    assertThat(count("soan_cau")).isEqualTo(2);
    assertThat(count("cham_cau")).isEqualTo(1);
  }

  @Test
  void soanLaiHong_giuCauMotVaGiaiLai() {
    soan.add(maySai("B008"));
    soan.add("{}");
    cham.add(chamLech("B008"));
    assertThat(run(KHOI, "").dong()).containsExactly(MAY_LECH, GIAI_KHAC);
  }

  @Test
  void soanLaiHetGio_khongGiaiDuoc() {
    soan.add(maySai("B008"));
    soan.add(quaGio());
    cham.add(quaGio());
    assertThat(run(KHOI, "").dong()).containsExactly(MAY_LECH, KHONG_GIAI);
  }

  @Test
  void chamLechMotLanRoiKhop() {
    soan.add(cau("B008"));
    soan.add(cau("B008"));
    cham.add(chamLech("B008"));
    cham.add(giai("B008"));
    var out = run(KHOI, "");
    assertThat(out.ok()).isTrue();
    assertThat(out.dong()).containsExactly(OK_MAY);
    assertThat(calls).containsExactly("soan_cau", "cham_cau", "soan_cau", "cham_cau");
  }

  @Test
  void chamLechHaiLan() {
    soan.add(cau("B008"));
    soan.add(cau("B008"));
    cham.add(chamLech("B008"));
    cham.add(chamLech("B008"));
    assertThat(run(KHOI, "").dong()).containsExactly(GIAI_KHAC);
  }

  @Test
  void chamLechMotY() {
    ObjectNode lech =
        sua(
            giai("B001"),
            h -> ((ObjectNode) h.path("y").path(1).path("ket_qua")).put("gia_tri", "S"));
    soan.add(cau("B001"));
    soan.add(cau("B001"));
    cham.add(lech);
    cham.add(lech);
    assertThat(run(KHOI, "đúng sai").dong()).containsExactly(GIAI_KHAC_B, CHUA_CHAC, GO_CHU);
  }

  @Test
  void bonCo() {
    Map.of(
            "de-thieu-du-kien", "AI giải lại thấy đề có thể thiếu dữ kiện.",
            "de-mau-thuan", "AI giải lại thấy các dữ kiện của đề mâu thuẫn nhau.",
            "nhieu-dap-an", "AI giải lại thấy có thể có nhiều đáp án đúng.",
            "phu-thuoc-lam-tron", "AI giải lại thấy đáp án có thể đổi theo cách làm tròn.")
        .forEach((flag, line) -> {
          soan.add(cau("B008"));
          soan.add(cau("B008"));
          cham.add(co("B008", flag));
          cham.add(co("B008", flag));
          assertThat(run(KHOI, "").dong()).as(flag).containsExactly(line);
        });
  }

  @Test
  void chamLoiHaiLan_khongSoanLai() {
    soan.add(cau("B008"));
    cham.add(hong(true, false));
    cham.add("không phải JSON");
    var out = run(KHOI, "");
    assertThat(out.ok()).isFalse();
    assertThat(out.dong()).containsExactly(KHONG_GIAI);
    assertThat(calls).containsExactly("soan_cau", "cham_cau", "cham_cau");
  }

  @Test
  void ganTrungKho() {
    when(catalog.itemTexts())
        .thenReturn(
            List.of(
                new LegoCatalogRepository.ItemText(
                    "x-1", cau("B008").path("de").asString(), "[]")));
    soan.add(cau("B008"));
    soan.add(cau("B008"));
    cham.add(giai("B008"));
    var out = run(KHOI, "");
    assertThat(out.dong()).containsExactly("Đề gần giống bài x-1 đã có trong kho.");
    assertThat(count("soan_cau")).isEqualTo(2);
  }

  @Test
  void tuLuanLuonCanXemLai() {
    ObjectNode tl = cau("B003");
    tl.put("loai_cau", "TL");
    ArrayNode ys = (ArrayNode) tl.path("y");
    ((ObjectNode) ys.path(0)).put("id", "a").put("noi_dung", "Tính góc thứ nhất.");
    ys.add(((ObjectNode) ys.path(0).deepCopy()).put("id", "b").put("noi_dung", "Tính góc hai."));
    ((ObjectNode) tl.path("kiem_may")).putArray("hoi");
    ObjectNode giai = giai("B003");
    ArrayNode gs = (ArrayNode) giai.path("y");
    ((ObjectNode) gs.path(0)).put("id", "a");
    gs.add(((ObjectNode) gs.path(0).deepCopy()).put("id", "b"));
    soan.add(tl);
    cham.add(giai);
    var out = run(Map.of("A", List.of("A.CM")), "tự luận");
    assertThat(out.ok()).isFalse();
    assertThat(out.dong()).hasSize(2).startsWith(TU_LUAN);
    assertThat(out.answer()).isEqualTo("a) 8,05; b) 8,05");
    assertThat(count("soan_cau")).isEqualTo(1);
  }

  @Test
  void dieuChuaChacChiMotCauChung_khongLoNguyenVan() {
    ObjectNode unsure = maySai("B008");
    unsure
        .putArray("chua_chac")
        .add("Phiếu ghi một.")
        .add("Người soát hai.")
        .add("Ba.")
        .add("Bốn.");
    soan.add(unsure);
    soan.add(unsure);
    cham.add(giai("B008"));
    assertThat(run(KHOI, "").dong()).containsExactly(MAY_LECH, CHUA_CHAC);
  }

  @Test
  void chuaChacToanRongThiKhongThemDong() {
    ObjectNode unsure = maySai("B008");
    unsure.putArray("chua_chac").add("").add("  ");
    soan.add(unsure);
    soan.add(unsure);
    cham.add(giai("B008"));
    assertThat(run(KHOI, "").dong()).containsExactly(MAY_LECH);
  }

  // ---------------------------------------------------------------- hết lượt chấm (R-13)

  @Test
  void hetLuotChamOLanMot_khongSoanLai() {
    soan.add(cau("B008"));
    soan.add(cau("B008"));
    cham.add("không phải JSON");
    cham.add(chamLech("B008"));
    var out = run(KHOI, "");
    assertThat(out.ok()).isFalse();
    assertThat(out.dong()).containsExactly(GIAI_KHAC);
    assertThat(calls).containsExactly("soan_cau", "cham_cau", "cham_cau");
  }

  // ---------------------------------------------------------------- chương trình cũ (PO-130 điểm
  // 5)

  private static LegoIndex.Snapshot khoCoBai(Map<String, Set<String>> traits) {
    LegoIndex.Snapshot goc = kho();
    JsonNode labels = LegoKho.JSON.readTree("{\"M\":\"M.KHOI\",\"parts\":[]}");
    var items =
        traits.keySet().stream()
            .map(code -> LegoIndex.item(code, labels, List.of(12), null))
            .toList();
    return new LegoIndex.Snapshot(
        "bam",
        goc.parser(),
        new LegoNavigator(items, goc.names().keySet()),
        goc.names(),
        Set.of(),
        traits,
        items.size(),
        Map.of(),
        CauVang.NAMES);
  }

  @Test
  void chiKhopBaiCu_vanTaoVaLuonCanXemLai() {
    when(catalog.labels("cu-1")).thenReturn(java.util.Optional.of("{\"M\":\"M.KHOI\"}"));
    soan.add(cau("B008"));
    cham.add(giai("B008"));
    var out =
        service("cau-v1")
            .soan(khoCoBai(Map.of("cu-1", Set.of("TN", "CT-CU"))), KHOI, "gõ", true, de -> false);
    assertThat(out.ok()).isFalse();
    assertThat(out.dong()).containsExactly(CT_CU, GO_CHU);
  }

  @Test
  void conBaiMoiThiKhongBocBaiCu() {
    when(catalog.labels("moi-1")).thenReturn(java.util.Optional.of("{\"M\":\"M.KHOI\"}"));
    when(catalog.labels("cu-1")).thenThrow(new AssertionError("không được bốc bài cũ"));
    var kho = khoCoBai(Map.of("cu-1", Set.of("TN", "CT-CU"), "moi-1", Set.of("TN")));
    var svc = service("cau-v1");
    for (int i = 0; i < 10; i++) {
      soan.add(cau("B008"));
      cham.add(giai("B008"));
      assertThat(svc.soan(kho, KHOI, "", false, de -> false).dong()).containsExactly(OK_MAY);
    }
  }

  @Test
  void nhapTinhLaChuongTrinhCuThiCanXemLai() {
    soan.add(cau("B008"));
    cham.add(giai("B008"));
    var out = service("cau-v1").soan(kho(), KHOI, "", false, de -> de.contains("A. "));
    assertThat(out.ok()).isFalse();
    assertThat(out.dong()).containsExactly(CT_CU);
  }

  // ---------------------------------------------------------------- không ra được đề

  private void fails(Map<String, List<String>> layers, ErrorCode code, String message) {
    assertThatThrownBy(() -> run(layers, ""))
        .isInstanceOfSatisfying(AppException.class, e -> assertThat(e.code()).isEqualTo(code))
        .hasMessage(message);
  }

  @Test
  void hongKhuonHaiLan() {
    soan.add("{}");
    soan.add("chữ thường");
    fails(KHOI, ErrorCode.DEPENDENCY_UNAVAILABLE, KHONG_TAO);
    assertThat(count("cham_cau")).isZero();
  }

  @Test
  void tuChoiHaiLan() {
    soan.add(hong(true, true));
    soan.add(hong(true, true));
    fails(KHOI, ErrorCode.DEPENDENCY_UNAVAILABLE, TU_CHOI);
  }

  @Test
  void saiHinhHaiLan() {
    soan.add(cau("B008"));
    soan.add(cau("B008"));
    assertThatThrownBy(() -> run(CHOP, ""))
        .hasMessageStartingWith("AI đã ra đề hai lần vẫn sai điều kiện (cần ")
        .hasMessageEndingWith(") nên không nhận đề. Thầy cô bấm tạo lại, hoặc đổi điều kiện.");
  }

  @Test
  void haiKieuHongTronNhau() {
    soan.add(hong(true, true));
    soan.add(cau("B008"));
    fails(CHOP, ErrorCode.DEPENDENCY_UNAVAILABLE, KHONG_TAO);
    soan.add(cau("B008"));
    soan.add("{}");
    fails(CHOP, ErrorCode.DEPENDENCY_UNAVAILABLE, KHONG_TAO);
  }

  @Test
  void quaGioHoacSaiCauHinh_khongGoiLai() {
    soan.add(quaGio());
    fails(KHOI, ErrorCode.TIMEOUT, KHONG_TAO);
    soan.add(hong(false, false));
    fails(KHOI, ErrorCode.DEPENDENCY_UNAVAILABLE, KHONG_TAO);
    assertThat(calls).containsExactly("soan_cau", "soan_cau");
  }

  // ---------------------------------------------------------------- trần giờ và công tắc

  @Test
  void conItGioThiKhongSoanLai() {
    soanTakesMs = 101_000;
    soan.add(maySai("B008"));
    cham.add(giai("B008"));
    assertThat(run(KHOI, "").dong()).containsExactly(MAY_LECH);
    assertThat(calls).containsExactly("soan_cau", "cham_cau");
    assertThat(waits.get(1).toMillis()).isEqualTo(49_000);
  }

  @Test
  void hetGioThiKhongGoiCham() {
    soanTakesMs = 150_000;
    soan.add(cau("B008"));
    assertThat(run(KHOI, "").dong()).containsExactly(KHONG_GIAI);
    assertThat(calls).containsExactly("soan_cau");
  }

  @Test
  void congTac() {
    assertThat(service("cau-v1").enabled()).isTrue();
    assertThat(service("cu").enabled()).isFalse();
    for (String bad : List.of("", "cau-v2", "CU")) {
      assertThatThrownBy(() -> service(bad))
          .isInstanceOf(IllegalStateException.class)
          .hasMessageContaining("geo.lego.create-flow");
    }
  }
}
