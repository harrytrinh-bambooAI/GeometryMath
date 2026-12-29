package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Consumer;
import java.util.function.LongSupplier;
import java.util.function.Predicate;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.aigateway.api.AiCallException;
import vn.geo.server.aigateway.api.AiGateway;
import vn.geo.server.aigateway.api.AiRequest;
import vn.geo.server.common.error.AppException;
import vn.geo.server.common.error.ErrorCode;
import vn.geo.server.content.internal.lego.repo.LegoCatalogRepository;
import vn.geo.server.content.internal.solution.service.SolutionReviewService;

/**
 * Điều phối "Tạo mới với AI" bản mới (DESIGN-CHANG-2 mục 2): phiếu, lượt soạn, bốn cổng, nhiều nhất
 * một lần soạn lại, rồi trạng thái và các dòng cho thầy cô (chữ nguyên văn PO-128, PO-129). Không
 * ghi CSDL: mọi lượt AI chạy ngoài giao dịch, {@link LegoSessionService} lo ghi bản nháp. Nhật ký
 * không ghi chữ đề, đáp án.
 */
@Service
public class LegoCauService {

  private static final Logger log = LoggerFactory.getLogger(LegoCauService.class);

  private static final String FLOW_NEW = "cau-v1";
  private static final String FLOW_OLD = "cu";
  private static final String SOAN = "soan_cau";
  private static final String CHAM = "cham_cau";
  private static final int MAX_CHAM = 2;
  private static final int MAX_ANSWER = 100;

  private static final String OK_MAY =
      "Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy.";
  private static final String OK_KHONG_MAY =
      "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ.";
  private static final String OK_DS =
      "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề.";
  private static final String OK_CHUA_SO =
      "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa so được với đáp án,"
          + " thầy cô nên xem kỹ.";
  private static final String MAY_LECH = "Máy tính lại không khớp đáp số.";
  private static final String GIAI_KHAC = "AI giải lại ra đáp án khác.";
  private static final String GIAI_KHAC_Y = "AI giải lại ra đáp án khác ở ý %s.";
  private static final Map<String, String> CO =
      Map.of(
          "de-thieu-du-kien", "AI giải lại thấy đề có thể thiếu dữ kiện.",
          "de-mau-thuan", "AI giải lại thấy các dữ kiện của đề mâu thuẫn nhau.",
          "nhieu-dap-an", "AI giải lại thấy có thể có nhiều đáp án đúng.",
          "phu-thuoc-lam-tron", "AI giải lại thấy đáp án có thể đổi theo cách làm tròn.");
  private static final String KHONG_GIAI = "Chưa cho AI giải lại được để đối chiếu.";
  private static final String TRUNG = "Đề gần giống bài %s đã có trong kho.";
  private static final String TU_LUAN = "Câu tự luận: máy chưa kiểm được phần lập luận.";
  private static final String CHUA_CHAC =
      "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải.";
  private static final String CT_CU =
      "Dạng bài này thuộc chương trình cũ và chưa được thử kỹ với AI soạn, thầy cô nên xem kỹ.";

  /** Câu báo chữ gõ: dòng cuối dưới nhãn và tin trợ lý (PO-128 điểm 2, PO-129 điểm 1). */
  static final String GO_CHU =
      "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa"
          + " được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa.";

  private static final String KHONG_TAO =
      "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại.";
  private static final String TU_CHOI =
      "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại.";
  private static final String SAI_DIEU_KIEN =
      "AI đã ra đề hai lần vẫn sai điều kiện (%s) nên không nhận đề. Thầy cô bấm tạo lại, hoặc đổi"
          + " điều kiện.";

  /** Phần của phiếu cho móc kiểm thử xem: chỉ mã, không chữ đề, lời giải, đáp án. */
  public record PhieuGui(
      String loaiCau,
      String mien,
      String maHinh,
      List<String> maCauHoi,
      List<String> hanhDong,
      String mucDo,
      String maBaiKhuon,
      boolean baiKhuonChuongTrinhCu) {}

  /** Móc dev/test nghe phiếu vừa gửi lượt soạn; mặc định không làm gì. */
  private Consumer<PhieuGui> ngheGui = p -> {};

  public void ngheGui(Consumer<PhieuGui> nghe) {
    this.ngheGui = nghe;
  }

  /** Câu đem đưa cho thầy cô. {@code answer} null khi quá dài cho ô đáp số. */
  record Cau(
      String statement,
      String answer,
      List<String> steps,
      String loaiCau,
      boolean ok,
      List<String> dong) {}

  private enum Lydo {
    TU_CHOI,
    SAI_DIEU_KIEN,
    KHAC
  }

  private record Hong(Lydo lydo, String chiTiet, boolean quaGio) {}

  /** Một câu đúng khuôn, đúng hình / đáy, cùng kết quả cổng 2 và 4. */
  private record Ung(JsonNode cau, CauPhieu.Phieu phieu, CauMay.May may, CauTrung.KetQua trung) {
    boolean truotMay() {
      return may.ketQua() == CauMay.KetQua.TRUOT || !trung.dat();
    }
  }

  private final AiGateway ai;
  private final LegoCatalogRepository catalog;
  private final JsonMapper mapper;
  private final long limitMs;
  private final long redoMs;
  private final RandomGenerator random;
  private final CauTrung.BoNho bang = new CauTrung.BoNho();

  // hai trường không final để ca tích hợp bật luồng và thay đồng hồ mà không dựng thêm ngữ cảnh
  // Spring (ngữ cảnh mới xoá sạch geo_test dùng chung)
  private boolean enabled;

  /** Đồng hồ (mili giây); ca kiểm thay bằng đồng hồ giả. */
  LongSupplier clockMs;

  @Autowired
  public LegoCauService(
      AiGateway ai,
      LegoCatalogRepository catalog,
      JsonMapper mapper,
      @Value("${geo.lego.create-flow:cu}") String flow,
      @Value("${geo.lego.create-limit-ms:150000}") long limitMs,
      @Value("${geo.lego.create-redo-ms:50000}") long redoMs) {
    this(
        ai,
        catalog,
        mapper,
        flow,
        limitMs,
        redoMs,
        new java.security.SecureRandom(),
        () -> System.nanoTime() / 1_000_000);
  }

  LegoCauService(
      AiGateway ai,
      LegoCatalogRepository catalog,
      JsonMapper mapper,
      String flow,
      long limitMs,
      long redoMs,
      RandomGenerator random,
      LongSupplier clockMs) {
    if (!FLOW_NEW.equals(flow) && !FLOW_OLD.equals(flow)) {
      throw new IllegalStateException(
          "geo.lego.create-flow phải là " + FLOW_NEW + " hoặc " + FLOW_OLD + ", thấy: " + flow);
    }
    this.ai = ai;
    this.catalog = catalog;
    this.mapper = mapper;
    this.enabled = FLOW_NEW.equals(flow);
    this.limitMs = limitMs;
    this.redoMs = redoMs;
    this.random = random;
    this.clockMs = clockMs;
  }

  boolean enabled() {
    return enabled;
  }

  /** Tên hai bản lệnh, ghi cùng trạng thái kiểm. */
  String lenh() {
    return ai.promptVersion(SOAN) + "+" + ai.promptVersion(CHAM);
  }

  /**
   * @param layers lựa chọn đang giữ của phiên
   * @param said mọi tin thầy cô gõ
   * @param typed phiên có ít nhất một tin thầy cô gõ
   * @param chuongTrinhCu đề soạn ra có được tính là chương trình cũ không (PO-130 điểm 5)
   * @throws AppException không ra được đề: không có gì được ghi
   */
  Cau soan(
      LegoIndex.Snapshot kho,
      Map<String, List<String>> layers,
      String said,
      boolean typed,
      Predicate<String> chuongTrinhCu) {
    long end = clockMs.getAsLong() + limitMs;
    String read = said.lines().map(kho.parser()::restored).collect(Collectors.joining("\n"));
    var lapPhieu = new CauPhieu(mapper, kho.codeNames(), random);
    var khuon = new CauKhuon(mapper, kho.codeNames().keySet());
    var trung = bang.lay(kho.hash(), () -> new CauTrung(catalog.itemTexts(), mapper));
    Optional<String> bai =
        lapPhieu.chonBai(
            kho.navigator().suggest(LegoSessionService.labels(layers)),
            kho.traits(),
            CauPhieu.loaiCau(read));
    boolean baiCu =
        bai.map(x -> kho.traits().getOrDefault(x, Set.of()).contains(LegoIndex.CT_CU))
            .orElse(false);
    CauPhieu.Phieu phieu = lapPhieu.lap(layers, said, read, bai.map(this::khuonCua).orElse(null));

    ngheGui.accept(gui(phieu, bai.orElse(null), baiCu));

    Ung best = null;
    CauSoDapAn.Cham cham = null;
    boolean daCham = false;
    int[] luotCham = {0};
    List<Hong> hong = new ArrayList<>();
    for (int lan = 1; lan <= 2; lan++) {
      if (lan == 2) {
        if (end - clockMs.getAsLong() < redoMs) {
          break;
        }
        phieu = lapPhieu.bocLai(phieu);
      }
      JsonNode c;
      try {
        c = hoi(SOAN, lapPhieu.tinSoan(phieu), end);
      } catch (AiCallException e) {
        hong.add(
            new Hong(e.refusal() ? Lydo.TU_CHOI : Lydo.KHAC, null, e.code() == ErrorCode.TIMEOUT));
        log.warn("soan_cau lần {}: lượt gọi hỏng ({})", lan, e.code());
        if (!e.retryable()) {
          break; // quá giờ hoặc sai cấu hình: không gọi lại
        }
        continue;
      }
      var loi = c == null ? null : khuon.kiemApp(c, phieu.json());
      if (loi == null || !loi.isEmpty()) {
        hong.add(new Hong(Lydo.KHAC, null, false));
        log.warn(
            "soan_cau lần {}: sai khuôn {}",
            lan,
            loi == null ? "JSON" : loi.stream().map(CauKhuon.Loi::luat).toList());
        continue;
      }
      String sai = LegoBrief.mismatch(layers, kho.parser().parse(CauKhuon.deBai(c)), kho.names());
      if (sai != null) {
        hong.add(new Hong(Lydo.SAI_DIEU_KIEN, sai.substring(LegoBrief.MISMATCH.length()), false));
        log.warn("soan_cau lần {}: trái hình / đáy đã chọn", lan);
        continue;
      }
      best = new Ung(c, phieu, CauMay.kiem(c), trung.kiem(CauTrung.chu(c)));
      daCham = false;
      cham = null;
      ghiNhatKy(lan, best);
      // sắp soạn lại thì câu này chưa cần giải (PO-129 điểm 4)
      if (lan == 1 && best.truotMay() && end - clockMs.getAsLong() >= redoMs) {
        continue;
      }
      cham = giai(khuon, best, end, luotCham);
      daCham = true;
      // đạt cả, hoặc chỉ không chấm được: không soạn lại; hết lượt chấm thì câu mới không được giải
      // lại, giữ câu này (R-13)
      if (!best.truotMay() && (cham == null || cham.dat()) || luotCham[0] >= MAX_CHAM) {
        break;
      }
    }
    if (best == null) {
      throw khongRaDe(hong);
    }
    if (!daCham) { // giữ câu lần 1 vì lần soạn lại hỏng: vẫn cho giải lại
      cham = giai(khuon, best, end, luotCham);
    }
    boolean cu = baiCu || chuongTrinhCu.test(CauKhuon.deBai(best.cau()));
    return ketQua(best, cham, typed, cu);
  }

  private static PhieuGui gui(CauPhieu.Phieu phieu, String bai, boolean baiCu) {
    JsonNode j = phieu.json();
    JsonNode dang = j.path("dang");
    return new PhieuGui(
        phieu.loaiCau(),
        dang.path("M").asString(null),
        dang.path("H").asString(null),
        j.path("y").valueStream().map(y -> y.path("C").asString()).toList(),
        j.path("y").valueStream().map(y -> y.path("A").asString()).toList(),
        j.path("do_dai_loi_giai").asString(),
        bai,
        baiCu);
  }

  private CauPhieu.Khuon khuonCua(String code) {
    return catalog
        .labels(code)
        .map(json ->
            new CauPhieu.Khuon(
                mapper.readTree(json),
                catalog.items(List.of(code)).stream().flatMap(i -> i.grades().stream()).toList()))
        .orElse(null);
  }

  /** Một lượt gọi với phần giờ còn lại; trả null khi nội dung không phải đối tượng JSON. */
  private JsonNode hoi(String task, String prompt, long end) {
    var left = java.time.Duration.ofMillis(Math.max(0, end - clockMs.getAsLong()));
    String content = ai.complete(new AiRequest(task, prompt), left).content();
    try {
      JsonNode n = mapper.readTree(content);
      return n != null && n.isObject() ? n : null;
    } catch (JacksonException e) {
      return null;
    }
  }

  /** Cổng 3: null = không chấm được (lỗi, hết giờ hoặc hết lượt chấm). */
  private CauSoDapAn.Cham giai(CauKhuon khuon, Ung u, long end, int[] luot) {
    String tin = CauPhieu.tinCham(u.cau());
    while (luot[0] < MAX_CHAM && end > clockMs.getAsLong()) {
      luot[0]++;
      try {
        JsonNode reply = hoi(CHAM, tin, end);
        if (reply != null && khuon.kiemCham(reply).isEmpty()) {
          CauSoDapAn.Cham cham = CauSoDapAn.so(u.cau(), reply);
          nhan(u, reply);
          log.info("cham_cau: đạt={} cờ={}", cham.dat(), cham.co());
          return cham;
        }
        log.warn("cham_cau: đầu ra sai khuôn");
      } catch (AiCallException e) {
        log.warn("cham_cau: lượt gọi hỏng ({})", e.code());
        if (!e.retryable()) {
          return null;
        }
      }
    }
    return null;
  }

  /** Người chấm gắn nhãn câu hỏi khác phiếu: chỉ ghi nhật ký, PO không có chữ cho việc này. */
  private static void nhan(Ung u, JsonNode cham) {
    for (int i = 0; i < u.phieu().json().path("y").size(); i++) {
      JsonNode want = u.phieu().json().path("y").path(i);
      JsonNode got = cham.path("y").path(i).path("nhan");
      for (String f : List.of("C", "O")) {
        if (!want.path(f).asString("").equals(got.path(f).asString(""))) {
          log.info("cham_cau: nhãn {} của ý {} khác phiếu", f, i + 1);
        }
      }
    }
  }

  private static void ghiNhatKy(int lan, Ung u) {
    log.info(
        "soan_cau lần {}: máy={} trùng kho={}",
        lan,
        u.may().ketQua(),
        u.trung().dat() ? "không" : u.trung().bai());
    String dung = u.phieu().json().path("vi_tri_dung").asString("");
    if (!dung.isEmpty()
        && !dung.equals(u.cau().path("y").path(0).path("ket_qua").path("gia_tri").asString())) {
      log.info("soan_cau lần {}: phương án đúng không ở vị trí yêu cầu", lan);
    }
  }

  private static AppException khongRaDe(List<Hong> hong) {
    Hong last = hong.getLast();
    String message = KHONG_TAO;
    // câu riêng chỉ khi cả hai lần hỏng cùng một lý do (PO-129 điểm 2)
    if (hong.size() == 2 && hong.get(0).lydo() == last.lydo()) {
      message =
          switch (last.lydo()) {
            case TU_CHOI -> TU_CHOI;
            case SAI_DIEU_KIEN -> SAI_DIEU_KIEN.formatted(last.chiTiet());
            case KHAC -> KHONG_TAO;
          };
    }
    return new AppException(
        last.quaGio() ? ErrorCode.TIMEOUT : ErrorCode.DEPENDENCY_UNAVAILABLE, message);
  }

  private static Cau ketQua(Ung u, CauSoDapAn.Cham cham, boolean typed, boolean cu) {
    JsonNode c = u.cau();
    String loai = c.path("loai_cau").asString();
    boolean tuLuan = "TL".equals(loai);
    boolean ok = !u.truotMay() && cham != null && cham.dat() && !tuLuan && !cu;
    List<String> dong = new ArrayList<>();
    if (ok) {
      boolean may = u.may().ketQua() == CauMay.KetQua.DAT;
      dong.add(
          !may
              ? OK_KHONG_MAY
              : "DS".equals(loai) ? OK_DS : u.may().khopDapAn() ? OK_MAY : OK_CHUA_SO);
    } else {
      if (u.may().ketQua() == CauMay.KetQua.TRUOT) {
        dong.add(MAY_LECH);
      }
      if (cham == null) {
        dong.add(KHONG_GIAI);
      } else if (!cham.dat()) {
        if (cham.khacSoY() || !cham.yLech().isEmpty() || cham.saiPhuongAn()) {
          boolean nhieuY = !"_".equals(c.path("y").path(0).path("id").asString());
          dong.add(
              nhieuY && !cham.yLech().isEmpty()
                  ? GIAI_KHAC_Y.formatted(String.join(", ", cham.yLech()))
                  : GIAI_KHAC);
        }
        if (CO.containsKey(cham.co())) {
          dong.add(CO.get(cham.co()));
        }
      }
      if (!u.trung().dat()) {
        dong.add(TRUNG.formatted(u.trung().bai()));
      }
      if (tuLuan) {
        dong.add(TU_LUAN);
      }
      if (cu) {
        dong.add(CT_CU);
      }
      // không hiện nguyên văn ghi chú của AI, một câu chung cho mọi mục (PO-131 điểm 1)
      if (c.path("chua_chac").valueStream().anyMatch(x -> !x.asString("").isBlank())) {
        dong.add(CHUA_CHAC);
      }
    }
    if (typed) {
      dong.add(GO_CHU);
    }
    return new Cau(CauKhuon.deBai(c), dapAn(c), cacBuoc(c), loai, ok, List.copyOf(dong));
  }

  /** TN: chữ; TLN: số; DS, TL nhiều ý: {@code a) …; b) …}, bỏ ý chỉ chứng minh. */
  private static String dapAn(JsonNode c) {
    List<String> out = new ArrayList<>();
    for (JsonNode y : c.path("y")) {
      String value = y.path("ket_qua").path("gia_tri").asString("").strip();
      if (!value.isEmpty() && !"chung-minh".equals(y.path("ket_qua").path("kieu").asString())) {
        String id = y.path("id").asString();
        out.add("_".equals(id) ? value : id + ") " + value);
      }
    }
    String answer = String.join("; ", out);
    return answer.isEmpty() || answer.length() > MAX_ANSWER ? null : answer;
  }

  /** Các bước của mọi ý rồi câu chốt; bước đầu của mỗi ý mang tiền tố {@code a) }. */
  private static List<String> cacBuoc(JsonNode c) {
    List<String> out = new ArrayList<>();
    for (JsonNode y : c.path("y")) {
      List<String> own = new ArrayList<>();
      y.path("buoc").forEach(b -> own.add(b.asString("").strip()));
      String chot = y.path("ket_qua").path("cau_chot").asString("").strip();
      if (!chot.isEmpty() && (own.isEmpty() || !own.getLast().equals(chot))) {
        own.add(chot);
      }
      String id = y.path("id").asString();
      if (!"_".equals(id) && !own.isEmpty()) {
        own.set(0, id + ") " + own.get(0));
      }
      out.addAll(own);
    }
    boolean vua =
        out.size() <= SolutionReviewService.MAX_STEPS
            && out.stream().allMatch(s -> s.length() <= SolutionReviewService.MAX_STEP_CHARS);
    return vua ? out : LegoSessionService.steps(String.join("\n", out));
  }
}
