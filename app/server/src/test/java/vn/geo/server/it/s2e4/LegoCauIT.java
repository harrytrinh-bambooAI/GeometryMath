package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.LongSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.util.ReflectionTestUtils;
import tools.jackson.databind.JsonNode;
import vn.geo.server.aigateway.internal.MockAiControl;
import vn.geo.server.common.security.Role;
import vn.geo.server.content.internal.lego.service.LegoCauService;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * "Tạo mới với AI" bản mới qua HTTP (DESIGN-CHANG-2 mục 7.3), công tắc {@code cau-v1} (bật tại
 * chỗ), AI giả lập với các kịch bản {@code cau:*} của TEST-CAU-V1. Chữ nguyên văn PO-128, PO-129.
 */
class LegoCauIT extends AbstractE1IT {

  private static final UUID ORG = UUID.fromString("00000000-0000-7000-8002-000000840001");
  private static final String BASE = "/api/v1/teacher/lego";
  private static final Map<String, String> DKC = Map.of("H", "H.CHOP", "D", "D.TG.CAN");

  private static final String OK_MAY =
      "Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy.";
  private static final String OK_KHONG_MAY =
      "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ.";
  private static final String OK_DS =
      "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề.";
  private static final String MAY_LECH = "Máy tính lại không khớp đáp số.";
  private static final String GO_CHU =
      "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa"
          + " được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa.";
  private static final String KHONG_TAO =
      "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại.";
  private static final String TU_CHOI =
      "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại.";

  private static final String CHAN_OXYZ =
      "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề";
  private static final String CHUA_CHAC =
      "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải.";
  private static final String CT_CU =
      "Dạng bài này thuộc chương trình cũ và chưa được thử kỹ với AI soạn, thầy cô nên xem kỹ.";
  private static final String VE_MUON =
      "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc"
          + " chờ. Thầy cô cần đề khác thì bấm tạo lại.";
  private static final String QUA_NHANH = "Bạn thêm đề hơi nhanh, thử lại sau";

  @Autowired vn.geo.server.content.internal.lego.service.LegoSessionService sessions;
  @Autowired LegoImportService importer;
  @Autowired MockAiControl control;
  @Autowired LegoCauService cau;
  @Autowired vn.geo.server.aigateway.internal.AiSettings settings;
  private Object realClock;
  private final HttpClient http = HttpClient.newHttpClient();

  private static boolean imported;

  @BeforeEach
  void catalog() throws Exception {
    realClock = ReflectionTestUtils.getField(cau, "clockMs");
    if (!imported) { // nạp kho một lần cho cả lớp: mỗi lần nạp mất nhiều giây khi máy bận
      importer.run();
      imported = true;
    }
    post("/test-hooks/ai/reset", null, "{}");
    ReflectionTestUtils.setField(cau, "enabled", true);
  }

  @AfterEach
  void restore() throws Exception {
    ReflectionTestUtils.setField(cau, "enabled", false); // hồ sơ test chạy "cu"
    if (realClock != null) {
      ReflectionTestUtils.setField(cau, "clockMs", realClock);
    }
    post("/test-hooks/ai/reset", null, "{}");
    // đề đã chốt sinh dạng mới trong kho: dọn như LegoSaveIT, LegoImportIT đếm số dạng
    for (String sql :
        List.of(
            "UPDATE lego_session SET saved = NULL",
            "DELETE FROM lego_contribution",
            "DELETE FROM lego_form WHERE status = 'moi-cho-soat'",
            "DELETE FROM lego_node WHERE status = 'moi-cho-soat'")) {
      jdbc.sql(sql).update();
    }
  }

  private static UUID teacher(int tc) {
    return UUID.fromString(String.format("00000000-0000-7000-8002-%012d", 841000000L + tc * 100L));
  }

  private String tk(int tc) {
    return token(ORG, teacher(tc), Role.TEACHER);
  }

  private JsonNode ok(HttpResponse<String> r) {
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    return json(r);
  }

  private HttpResponse<String> send(int tc, String path, Object body) throws Exception {
    return postJson(BASE + path, tk(tc), mapper.writeValueAsString(body));
  }

  private JsonNode call(int tc, String path, Object body) throws Exception {
    return ok(send(tc, path, body));
  }

  private JsonNode act(int tc, String id, String verb) throws Exception {
    return call(tc, "/sessions/" + id + "/" + verb, Map.of());
  }

  private JsonNode say(int tc, String id, String text) throws Exception {
    return call(tc, "/sessions/" + id + "/messages", Map.of("text", text));
  }

  private JsonNode view(int tc, String id) throws Exception {
    return ok(get(BASE + "/sessions/" + id, tk(tc)));
  }

  /** Phiên đã chọn điều kiện chuẩn trên thẻ, chưa gõ gì. */
  private String open(int tc, Map<String, String> layers) throws Exception {
    String id = call(tc, "/sessions", Map.of()).path("id").asString();
    var r =
        http.send(
            HttpRequest.newBuilder(
                    URI.create("http://127.0.0.1:" + port + BASE + "/sessions/" + id + "/layers"))
                .header("Authorization", "Bearer " + tk(tc))
                .header("Content-Type", "application/json")
                .PUT(
                    HttpRequest.BodyPublishers.ofString(
                        mapper.writeValueAsString(Map.of("layers", layers))))
                .build(),
            HttpResponse.BodyHandlers.ofString());
    ok(r);
    return id;
  }

  private void hook(int tc, String field, String value) throws Exception {
    String body =
        mapper
            .createObjectNode()
            .put("userId", teacher(tc).toString())
            .put(field, value)
            .toString();
    assertThat(post("/test-hooks/ai", null, body).statusCode()).isEqualTo(200);
  }

  private long soan() {
    return control.receivedPrompts().stream().filter(p -> p.startsWith("<phieu>")).count();
  }

  private long cham() {
    return control.receivedPrompts().stream().filter(p -> p.startsWith("<de_bai>")).count();
  }

  /** Tạo với một kịch bản; trả bản nháp. */
  private JsonNode create(int tc, String scenario) throws Exception {
    hook(tc, "scenario", scenario);
    String id = open(tc, DKC);
    return act(tc, id, "create").path("draft");
  }

  private static List<String> lines(JsonNode draft) {
    return List.of(draft.path("machineNote").asString("").split("\n"));
  }

  private void draft(JsonNode d, String machine, String... lines) {
    assertThat(d.path("gen").asBoolean()).isTrue();
    assertThat(d.path("machine").asString()).as(d.toString()).isEqualTo(machine);
    assertThat(lines(d)).containsExactly(lines);
  }

  @Test
  void tracNghiemTronTru() throws Exception {
    JsonNode d = create(30, "");
    draft(d, "ok", OK_MAY);
    assertThat(d.path("stem").asString()).contains("tam giác cân").contains("\nA. ", "\nD. ");
    assertThat(d.path("answer").asString()).matches("[A-D]");
    assertThat(d.path("aiComposed").asBoolean()).isTrue();
    assertThat(d.path("solutionOrigin").asString()).isEqualTo("ai");
    assertThat(d.path("solution").asString()).isNotBlank();
    assertThat(soan()).isEqualTo(1);
    assertThat(cham()).isEqualTo(1);
    var calls = get("/test-hooks/ai/calls?userId=" + teacher(30) + "&limit=2", null);
    assertThat(calls.body())
        .contains("soan_cau.v1.03", "cham_cau.v1.01", "lego_create")
        .doesNotContain("draft_solve");
  }

  @Test
  void dungSaiVaTraLoiNgan() throws Exception {
    String id = open(31, DKC);
    say(31, id, "cho câu đúng sai");
    JsonNode s = act(31, id, "create");
    draft(s.path("draft"), "ok", OK_DS, GO_CHU);
    assertThat(s.path("draft").path("parts").size()).isEqualTo(4);
    assertThat(s.path("draft").path("answer").asString())
        .matches("a\\) [ĐS]; b\\) [ĐS]; c\\) [ĐS]; d\\) [ĐS]");
    assertThat(s.path("messages").toString()).contains("Số liệu hoặc yêu cầu riêng thầy cô gõ");

    String tln = open(32, DKC);
    say(32, tln, "câu trả lời ngắn");
    JsonNode d = act(32, tln, "create").path("draft");
    draft(d, "ok", OK_MAY, GO_CHU);
    assertThat(d.path("answer").asString()).isEqualTo("45");
  }

  @Test
  void khongCoPhepTinh() throws Exception {
    draft(create(33, "cau:khong-may"), "ok", OK_KHONG_MAY);
  }

  @Test
  void hongKhuonMotLanRoiDat_haiLanThiBao() throws Exception {
    draft(create(34, "cau:hong-khuon-1"), "ok", OK_MAY);
    assertThat(soan()).isEqualTo(2);

    hook(35, "scenario", "cau:hong-khuon");
    String id = open(35, DKC);
    var r = send(35, "/sessions/" + id + "/create", Map.of());
    assertThat(r.statusCode()).isEqualTo(503);
    assertThat(r.body()).contains(KHONG_TAO);
    assertThat(view(35, id).path("draft").isMissingNode() || view(35, id).path("draft").isNull())
        .isTrue();
    hook(35, "scenario", "");
    assertThat(act(35, id, "create").path("draft").path("machine").asString()).isEqualTo("ok");
  }

  @Test
  void mayTinhLech() throws Exception {
    draft(create(36, "cau:sai-may"), "review", MAY_LECH);
    assertThat(soan()).isEqualTo(2);
    draft(create(37, "cau:sai-may-roi-hong"), "review", MAY_LECH);
    draft(create(38, "cau:chua-chac"), "review", MAY_LECH, CHUA_CHAC);
  }

  @Test
  void chamLech() throws Exception {
    draft(create(30, "cau:lech-1"), "ok", OK_MAY);
    assertThat(soan()).isEqualTo(2);
    assertThat(cham()).isEqualTo(2);
    draft(create(31, "cau:lech"), "review", "AI giải lại ra đáp án khác.");
    hook(32, "scenario", "cau:lech-b");
    String id = open(32, DKC);
    say(32, id, "cho câu đúng sai");
    draft(
        act(32, id, "create").path("draft"), "review", "AI giải lại ra đáp án khác ở ý b.", GO_CHU);
  }

  @Test
  void bonCo() throws Exception {
    draft(create(33, "cau:co-thieu"), "review", "AI giải lại thấy đề có thể thiếu dữ kiện.");
    draft(
        create(34, "cau:co-mau-thuan"),
        "review",
        "AI giải lại thấy các dữ kiện của đề mâu thuẫn nhau.");
    draft(create(35, "cau:co-nhieu"), "review", "AI giải lại thấy có thể có nhiều đáp án đúng.");
    draft(
        create(36, "cau:co-lam-tron"),
        "review",
        "AI giải lại thấy đáp án có thể đổi theo cách làm tròn.");
  }

  @Test
  void chamLoiVaTrungKho() throws Exception {
    draft(create(37, "cau:cham-loi"), "review", "Chưa cho AI giải lại được để đối chiếu.");
    assertThat(soan()).isEqualTo(1);
    assertThat(cham()).isEqualTo(2);
    draft(create(38, "cau:trung"), "review", "Đề gần giống bài ck5-v34 đã có trong kho.");
  }

  @Test
  void saiDayVaTuChoi() throws Exception {
    draft(create(39, "cau:sai-day-1"), "ok", OK_MAY);
    draft(create(30, "cau:tu-choi-1"), "ok", OK_MAY);

    hook(31, "scenario", "cau:sai-day");
    String id = open(31, DKC);
    var wrong = send(31, "/sessions/" + id + "/create", Map.of());
    assertThat(wrong.statusCode()).isEqualTo(503);
    assertThat(wrong.body()).contains("AI đã ra đề hai lần vẫn sai điều kiện (cần đáy ");
    assertThat(view(31, id).path("phase").asString()).isEqualTo("tim-de");

    hook(32, "scenario", "cau:tu-choi");
    var refused = send(32, "/sessions/" + open(32, DKC) + "/create", Map.of());
    assertThat(refused.statusCode()).isEqualTo(503);
    assertThat(refused.body()).contains(TU_CHOI);

    hook(33, "mode", "error");
    var down = send(33, "/sessions/" + open(33, DKC) + "/create", Map.of());
    assertThat(down.statusCode()).isEqualTo(503);
    assertThat(down.body()).contains(KHONG_TAO);
  }

  @Test
  void tuLuan() throws Exception {
    Map<String, String> cm = new java.util.LinkedHashMap<>(DKC);
    String id = open(34, cm);
    say(34, id, "tự luận");
    JsonNode d = act(34, id, "create").path("draft");
    draft(d, "review", "Câu tự luận: máy chưa kiểm được phần lập luận.", GO_CHU);
    assertThat(d.path("stem").asString()).doesNotContain("\nA. ");
    assertThat(d.path("parts").size()).isPositive();
  }

  @Test
  @DisplayName("sửa đề thì mất nhãn đạt, hoàn tác thì trở lại; chốt đề lưu được và vẫn là gen")
  void suaRoiHoanTacVaChotDe() throws Exception {
    String id = open(35, DKC);
    JsonNode d = act(35, id, "create").path("draft");
    draft(d, "ok", OK_MAY);
    say(35, id, "thêm câu tính thể tích");
    JsonNode edited = act(35, id, "accept").path("draft");
    assertThat(edited.path("gen").asBoolean()).isFalse();
    assertThat(edited.path("machine").asString()).isNotEqualTo("ok");
    JsonNode back = act(35, id, "undo").path("draft");
    draft(back, "ok", OK_MAY);

    JsonNode saved = call(35, "/sessions/" + id + "/save", Map.of("force", true));
    assertThat(saved.path("saved").isMissingNode()).isFalse();
    draft(view(35, id).path("draft"), "ok", OK_MAY);
    assertThat(
            jdbc.sql(
                    "SELECT ai_composed FROM lego_contribution WHERE owner_user_id = :u"
                        + " ORDER BY created_at DESC LIMIT 1")
                .param("u", teacher(35))
                .query(Boolean.class)
                .single())
        .isTrue();
  }

  // ---- nhánh hết giờ (PO-129 điểm 3, 4) với đồng hồ giả

  /** Mỗi lượt soạn đã gửi tính là {@code soanMs}. */
  private void clock(long soanMs) {
    ReflectionTestUtils.setField(cau, "clockMs", (LongSupplier) () -> soan() * soanMs);
  }

  @Test
  void conDuoiNguongThiKhongSoanLaiNhungVanGiaiLai() throws Exception {
    clock(101_000);
    draft(create(37, "cau:sai-may"), "review", MAY_LECH);
    assertThat(soan()).isEqualTo(1);
    assertThat(cham()).isEqualTo(1);
  }

  @Test
  void hetGioThiKhongGiaiLaiDuoc() throws Exception {
    clock(150_000);
    draft(create(38, "cau:sai-may"), "review", MAY_LECH, "Chưa cho AI giải lại được để đối chiếu.");
    assertThat(cham()).isZero();
  }

  @Test
  void luotSoanLaiQuaGioThiGiuCauMotVaKhongNoiGiVeLuotHong() throws Exception {
    draft(create(39, "cau:sai-may-roi-het-gio"), "review", MAY_LECH);
    assertThat(soan()).isEqualTo(2);
  }

  @Test
  void oxyzVanChan() throws Exception {
    String id = open(36, Map.of("M", "M.OXYZ"));
    assertThat(send(36, "/sessions/" + id + "/create", Map.of()).statusCode()).isEqualTo(409);
    assertThat(soan()).isZero();
  }

  @Test
  @DisplayName("PO-130 điểm 4: giữ thẻ nhóm O thì chặn ở cả hai luồng, không gọi AI, không nháp")
  void theNhomOBiChanCaHaiLuong() throws Exception {
    for (boolean moi : new boolean[] {true, false}) {
      ReflectionTestUtils.setField(cau, "enabled", moi);
      String id = open(30, Map.of("O", "O.VTTD"));
      var r = send(30, "/sessions/" + id + "/create", Map.of());
      assertThat(r.statusCode()).isEqualTo(409);
      assertThat(r.body()).contains(CHAN_OXYZ);
      assertThat(view(30, id).path("phase").asString()).isEqualTo("tim-de");
    }
    assertThat(control.receivedPrompts()).isEmpty();
    // màn 0 bài: không có nút tạo mới
    JsonNode empty = view(30, open(30, Map.of("O", "O.VTTD", "G", "G.11")));
    assertThat(empty.path("gradeEmpty").path("actions").toString())
        .contains("bo-loc-lop")
        .doesNotContain("tao-moi");
  }

  @Test
  void dangChuongTrinhCuThiCanXemLai() throws Exception {
    Map<String, String> layers = new java.util.LinkedHashMap<>(DKC);
    layers.put("C", "C.MC.NGOAI");
    String id = open(31, layers);
    draft(act(31, id, "create").path("draft"), "review", CT_CU);
  }

  // ---- trần 20 nháp mỗi giờ (PO-131 điểm 7)

  @Test
  void chamTranNhapThiKhongGoiAi() throws Exception {
    int status = 201;
    for (int i = 0; i < 25 && status != 429; i++) {
      status =
          postJson(
                  "/api/v1/teacher/problem-drafts",
                  tk(32),
                  mapper.writeValueAsString(
                      Map.of("source", "text", "statement", "Đề số " + i + " để đủ trần giờ.")))
              .statusCode();
    }
    assertThat(status).isEqualTo(429);
    try {
      for (boolean moi : new boolean[] {true, false}) {
        ReflectionTestUtils.setField(cau, "enabled", moi);
        String id = open(32, DKC);
        var r = send(32, "/sessions/" + id + "/create", Map.of());
        assertThat(r.statusCode()).as(r.body()).isEqualTo(429);
        assertThat(r.body()).contains(QUA_NHANH);
      }
      assertThat(control.receivedPrompts()).isEmpty();
    } finally {
      jdbc.sql(
              "UPDATE problem_draft SET created_at = now() - interval '2 hours'"
                  + " WHERE owner_user_id = :u")
          .param("u", teacher(32))
          .update();
    }
  }

  // ---- lượt tạo về muộn (PO-131 điểm 6)

  /** Chạy {@code viec} đúng một lần giữa lúc lượt tạo kế tiếp đang chờ AI. */
  private void trongLucCho(java.util.concurrent.Callable<?> viec) {
    var done = new java.util.concurrent.atomic.AtomicBoolean();
    ReflectionTestUtils.setField(
        cau,
        "clockMs",
        (LongSupplier)
            () -> {
              if (done.compareAndSet(false, true)) {
                try {
                  viec.call();
                } catch (Exception e) {
                  throw new AssertionError(e);
                }
              }
              return 0;
            });
  }

  private long nhap(int tc) {
    return jdbc.sql("SELECT count(*) FROM problem_draft WHERE owner_user_id = :u")
        .param("u", teacher(tc))
        .query(Long.class)
        .single();
  }

  private static long veMuon(JsonNode session) {
    long n = 0;
    for (JsonNode m : session.path("messages")) {
      if (VE_MUON.equals(m.path("text").asString())) {
        assertThat(m.path("role").asString()).isEqualTo("assistant");
        n++;
      }
    }
    return n;
  }

  private HttpResponse<String> layers(int tc, String id, Map<String, String> layers)
      throws Exception {
    return http.send(
        HttpRequest.newBuilder(
                URI.create("http://127.0.0.1:" + port + BASE + "/sessions/" + id + "/layers"))
            .header("Authorization", "Bearer " + tk(tc))
            .header("Content-Type", "application/json")
            .PUT(
                HttpRequest.BodyPublishers.ofString(
                    mapper.writeValueAsString(Map.of("layers", layers))))
            .build(),
        HttpResponse.BodyHandlers.ofString());
  }

  @Test
  void doiDieuKienRoiDoiLaiTrongLucCho_boKetQua() throws Exception {
    long truoc = nhap(33);
    String id = open(33, DKC);
    trongLucCho(() -> {
      ok(layers(33, id, Map.of("H", "H.CHOP")));
      return ok(layers(33, id, DKC));
    });
    JsonNode s = act(33, id, "create");
    assertThat(s.path("phase").asString()).isEqualTo("tim-de");
    assertThat(nhap(33)).isEqualTo(truoc);
    assertThat(veMuon(s)).isEqualTo(1);
  }

  @Test
  void thayCoGoTinTrongLucCho_boKetQua() throws Exception {
    long truoc = nhap(34);
    String id = open(34, DKC);
    trongLucCho(() -> say(34, id, "cho câu đúng sai"));
    JsonNode s = act(34, id, "create");
    assertThat(s.path("phase").asString()).isEqualTo("tim-de");
    assertThat(nhap(34)).isEqualTo(truoc);
    assertThat(veMuon(s)).isEqualTo(1);
  }

  @Test
  void suaDeTrongLucCho_giuNhapDaSua() throws Exception {
    String id = open(35, DKC);
    act(35, id, "create");
    say(35, id, "thêm câu tính thể tích");
    var sua = new java.util.concurrent.atomic.AtomicReference<String>();
    trongLucCho(() -> {
      sua.set(act(35, id, "accept").path("draft").path("stem").asString());
      return null;
    });
    long truoc = nhap(35);
    JsonNode s = act(35, id, "create");
    assertThat(s.path("draft").path("stem").asString()).isEqualTo(sua.get());
    assertThat(nhap(35)).isEqualTo(truoc);
    assertThat(veMuon(s)).isEqualTo(1);
  }

  @Test
  void bamHaiLan_luotXongTruocDuocGanLuotSauBiBo() throws Exception {
    long truoc = nhap(36);
    String id = open(36, DKC);
    var first = new java.util.concurrent.atomic.AtomicReference<JsonNode>();
    trongLucCho(() -> {
      first.set(act(36, id, "create"));
      return null;
    });
    JsonNode s = act(36, id, "create");
    assertThat(veMuon(first.get())).isZero();
    assertThat(s.path("draft").path("stem")).isEqualTo(first.get().path("draft").path("stem"));
    // cùng đề thì dùng lại nháp cũ, nên nhiều nhất thêm một
    assertThat(nhap(36)).isBetween(truoc, truoc + 1);
    assertThat(veMuon(s)).isEqualTo(1);
  }

  @Test
  @DisplayName("R-14: ghi phiên hỏng thì đề không nằm lại ở Của tôi")
  void luuNhapLaNguyenTu() throws Exception {
    long truoc = nhap(38);
    String id = open(38, DKC);
    say(38, id, "câu trả lời ngắn");
    Object saves = ReflectionTestUtils.getField(sessions, "saves");
    // bước cuối của việc lưu (xoá dấu "đã lưu") hỏng: nháp và phiên phải cùng lùi lại
    var hong =
        org.mockito.Mockito.mock(
            vn.geo.server.content.internal.lego.repo.LegoContributionRepository.class,
            i -> {
              throw new IllegalStateException("giả lập lỗi ghi");
            });
    ReflectionTestUtils.setField(sessions, "saves", hong);
    try {
      assertThat(send(38, "/sessions/" + id + "/create", Map.of()).statusCode()).isEqualTo(500);
    } finally {
      ReflectionTestUtils.setField(sessions, "saves", saves);
    }
    assertThat(nhap(38)).isEqualTo(truoc);
    assertThat(view(38, id).path("phase").asString()).isEqualTo("tim-de");
  }

  // ---- thẻ sửa B: nút tạo mới ở phiên toạ độ (PO-132 điểm 2, PO-133 điểm 1)

  private static String actions(JsonNode session) {
    return session.path("actions").toString();
  }

  @Test
  @DisplayName("B8: phiên Oxyz hoặc giữ thẻ nhóm O không có tao-moi ở mọi trạng thái")
  void phienToaDoKhongCoNutTaoMoi() throws Exception {
    assertThat(actions(view(30, open(30, DKC)))).contains("tao-moi");
    assertThat(actions(view(31, open(31, Map.of("O", "O.VTTD"))))).doesNotContain("tao-moi");
    String id = open(32, Map.of("O", "O.VTTD"));
    JsonNode s = view(32, id);
    assertThat(s.path("matched").path("items").asInt()).isPositive(); // còn bài khớp đủ
    assertThat(actions(s)).isEqualTo("[]");
    String code = s.path("suggestions").get(0).path("code").asString();
    JsonNode used = call(32, "/sessions/" + id + "/use", Map.of("itemCode", code));
    assertThat(used.path("phase").asString()).isEqualTo("chinh-de");
    assertThat(actions(used)).isEqualTo("[]");
    JsonNode saved = call(32, "/sessions/" + id + "/save", Map.of("force", true));
    assertThat(actions(saved)).isEqualTo("[]");
  }

  // ---- dấu thay đổi của phiên (B14, B15)

  @Test
  @DisplayName("B14, R-18: tải lại phiên trong lúc chờ (kể cả lượt gắn lời giải muộn) không bỏ đề")
  void taiLaiTrongLucCho_deVanDuocGan() throws Exception {
    String id = open(33, DKC);
    ReflectionTestUtils.setField(cau, "enabled", false); // nháp luồng cũ: có lượt dựng bốn bước
    act(33, id, "create");
    ReflectionTestUtils.setField(cau, "enabled", true);
    // như lượt dựng xong sau hạn chờ mà chưa ai mở lại phiên: lần đọc kế tiếp gắn lời giải
    jdbc.sql(
            "UPDATE lego_session s SET solutions = jsonb_set(s.solutions, '{pending}',"
                + " to_jsonb(encode(sha256(convert_to(btrim(d.statement, E' \\n\\r\\t'), 'UTF8')), 'hex')))"
                + " FROM problem_draft d WHERE d.id = s.draft_id AND s.id = CAST(:id AS uuid)")
        .param("id", id)
        .update();
    String old = view(33, id).path("draft").path("stem").asString();
    jdbc.sql(
            "UPDATE lego_session s SET solutions = jsonb_set(s.solutions, '{pending}',"
                + " to_jsonb(encode(sha256(convert_to(btrim(d.statement, E' \\n\\r\\t'), 'UTF8')), 'hex')))"
                + " FROM problem_draft d WHERE d.id = s.draft_id AND s.id = CAST(:id AS uuid)")
        .param("id", id)
        .update();
    trongLucCho(() -> view(33, id));
    JsonNode s = act(33, id, "create");
    assertThat(veMuon(s)).isZero();
    assertThat(s.path("draft").path("stem").asString()).isNotEqualTo(old);
    assertThat(
            jdbc.sql(
                    "SELECT solutions -> 'pending' IS NULL FROM lego_session WHERE id = CAST(:id AS uuid)")
                .param("id", id)
                .query(Boolean.class)
                .single())
        .isTrue();
  }

  @Test
  @DisplayName("R-15: lượt 1 về muộn trong lúc lượt 2 đang chờ thì lượt 2 vẫn được gắn")
  void luotVeMuonKhongLamHongLuotBamSau() throws Exception {
    String id = open(34, DKC);
    var steps = new java.util.concurrent.atomic.AtomicInteger();
    var luot1 = new java.util.concurrent.atomic.AtomicReference<Thread>();
    var first = new java.util.concurrent.atomic.AtomicReference<JsonNode>();
    var go = new java.util.concurrent.CountDownLatch(1);
    var waiting = new java.util.concurrent.CountDownLatch(1);
    ReflectionTestUtils.setField(
        cau,
        "clockMs",
        (LongSupplier)
            () -> {
              int n = steps.incrementAndGet();
              try {
                if (n == 1) { // lượt 1 dừng lại trước khi gọi AI
                  waiting.countDown();
                  go.await();
                } else if (luot1.get() != null && Thread.currentThread() != luot1.get()) {
                  // lượt 2 đang chờ: cho lượt 1 về xong rồi mới đi tiếp
                  Thread t = luot1.getAndSet(null);
                  go.countDown();
                  t.join();
                }
              } catch (Exception e) {
                throw new AssertionError(e);
              }
              return 0;
            });
    luot1.set(
        new Thread(() -> {
          try {
            first.set(act(34, id, "create"));
          } catch (Exception e) {
            throw new AssertionError(e);
          }
        }));
    luot1.get().start();
    assertThat(waiting.await(20, java.util.concurrent.TimeUnit.SECONDS)).isTrue();
    ok(layers(34, id, Map.of("H", "H.CHOP")));
    ok(layers(34, id, DKC));
    JsonNode s = act(34, id, "create");
    assertThat(veMuon(first.get())).isEqualTo(1);
    assertThat(s.path("phase").asString()).isEqualTo("chinh-de");
    assertThat(veMuon(s)).isEqualTo(1);
  }

  @Test
  @DisplayName("R-16: tin gõ khi chưa có nháp, AI còn đang đọc, cũng làm lượt tạo đang chờ bị bỏ")
  void tinDangDocCungTinhLaThayDoi() throws Exception {
    long truoc = nhap(35);
    String id = open(35, DKC);
    var reader = new java.util.concurrent.atomic.AtomicReference<Thread>();
    trongLucCho(() -> {
      var body =
          mapper.createObjectNode().put("userId", teacher(35).toString()).put("delayMs", 4000);
      post("/test-hooks/ai", null, body.toString());
      int sent = control.receivedPrompts().size();
      Thread t =
          new Thread(() -> {
            try {
              say(35, id, "đáy là hình vuông cạnh a, tính thể tích giúp tôi");
            } catch (Exception e) {
              throw new AssertionError(e);
            }
          });
      t.start();
      reader.set(t);
      long end = System.currentTimeMillis() + 10_000;
      while (control.receivedPrompts().size() == sent && System.currentTimeMillis() < end) {
        Thread.sleep(20);
      }
      // AI đang đọc tin; bỏ trễ để lượt soạn về trước
      post(
          "/test-hooks/ai",
          null,
          mapper
              .createObjectNode()
              .put("userId", teacher(35).toString())
              .put("delayMs", 0)
              .toString());
      return null;
    });
    JsonNode s = act(35, id, "create");
    reader.get().join();
    assertThat(veMuon(s)).isEqualTo(1);
    assertThat(s.path("phase").asString()).isEqualTo("tim-de");
    assertThat(nhap(35)).isEqualTo(truoc);
  }

  @Test
  @DisplayName("R-17: chuyển từ Oxyz sang hình khối thì bỏ thẻ nhóm O còn sót")
  void doiSangHinhKhoiThiBoTheNhomO() throws Exception {
    String id = call(36, "/sessions", Map.of()).path("id").asString();
    JsonNode s = say(36, id, "viết phương trình mặt phẳng trong Oxyz");
    assertThat(actions(s)).isEqualTo("[]");
    s = say(36, id, "hình chóp S.ABCD đáy hình vuông, tính thể tích");
    assertThat(s.path("layers").toString()).doesNotContain("\"O\"", "M.OXYZ");
    assertThat(actions(s)).contains("tao-moi");
  }

  // ---- thẻ sửa B: kịch bản giả lập mới và móc xem phiếu (TEST-CAU-V1 mục 4)

  private static final String OK_CHUA_SO =
      "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa so được với đáp án,"
          + " thầy cô nên xem kỹ.";

  /** Phiên chuẩn đã gõ một tin rồi tạo với một kịch bản. */
  private JsonNode typed(int tc, String scenario, String text) throws Exception {
    hook(tc, "scenario", scenario);
    String id = open(tc, DKC);
    say(tc, id, text);
    return act(tc, id, "create").path("draft");
  }

  @Test
  void dapAnKhongSoDuocVaDatKemChuaChac() throws Exception {
    draft(create(30, "cau:khong-so-duoc"), "ok", OK_CHUA_SO);
    draft(typed(31, "cau:khong-so-duoc", "câu trả lời ngắn"), "ok", OK_CHUA_SO, GO_CHU);
    draft(create(32, "cau:dat-chua-chac"), "ok", OK_MAY);
    assertThat(soan()).isEqualTo(3);
    assertThat(cham()).isEqualTo(3);
  }

  @Test
  void lechHaiYVaLuotChamHongRoiLech() throws Exception {
    draft(
        typed(33, "cau:lech-ab", "cho câu đúng sai"),
        "review",
        "AI giải lại ra đáp án khác ở ý a, b.",
        GO_CHU);
    control.reset();
    draft(create(34, "cau:cham-hong-roi-lech"), "review", "AI giải lại ra đáp án khác.");
    assertThat(soan()).isEqualTo(1);
    assertThat(cham()).isEqualTo(2);
  }

  @Test
  void dapAnDaiThiODapSoDeTrong() throws Exception {
    JsonNode d = typed(35, "cau:dap-an-dai", "tự luận");
    draft(d, "review", "Câu tự luận: máy chưa kiểm được phần lập luận.", GO_CHU);
    assertThat(d.path("answer").asString("")).isEmpty();
    assertThat(d.path("solution").asString()).contains("a + a - a");
  }

  private JsonNode phieu(int tc) throws Exception {
    return ok(get("/test-hooks/ai/phieu?userId=" + teacher(tc), null));
  }

  @Test
  @DisplayName("B10: móc trả phiếu gần nhất, không chứa đề, lời giải, đáp án")
  void mocXemPhieu() throws Exception {
    create(36, "");
    JsonNode p = phieu(36);
    assertThat(p.path("loaiCau").asString()).isEqualTo("TN");
    assertThat(p.path("mien").asString()).isEqualTo("M.KHOI");
    assertThat(p.path("maHinh").asString()).startsWith("H.CHOP");
    assertThat(p.path("maCauHoi").get(0).asString()).startsWith("C.");
    assertThat(p.path("mucDo").asString()).isEqualTo("vua");
    assertThat(p.path("hanhDong").size()).isEqualTo(p.path("maCauHoi").size());
    assertThat(p.path("hanhDong").get(0).asString()).startsWith("A.");
    assertThat(p.path("maBaiKhuon").asString()).isNotBlank();
    assertThat(p.path("baiKhuonChuongTrinhCu").asBoolean()).isFalse();
    assertThat(p.propertyNames())
        .containsExactlyInAnyOrder(
            "loaiCau",
            "mien",
            "maHinh",
            "maCauHoi",
            "hanhDong",
            "mucDo",
            "maBaiKhuon",
            "baiKhuonChuongTrinhCu");
    assertThat(get("/test-hooks/ai/phieu?userId=" + UUID.randomUUID(), null).statusCode())
        .isEqualTo(404);
  }

  @Test
  @DisplayName(
      "Điều kiện của BAN-GIAO-CAU-V1 mục (e): trụ, nón ra nháp; chóp vuông không lấy bài cũ")
  void dieuKienBanGiaoChayDuocVoiAiGiaLap() throws Exception {
    List<Map<String, String>> tron =
        List.of(Map.of("H", "H.TRU"), Map.of("H", "H.TRU", "D", "D.TG.CAN"));
    for (int i = 0; i < tron.size(); i++) {
      String id = open(37, tron.get(i));
      draft(act(37, id, "create").path("draft"), "review", CT_CU);
    }
    // phiên không toạ độ 0 bài (TC-CAU-57): vẫn ra nháp
    String khong = open(37, Map.of("H", "H.NON", "C", "C.VG.DT-MP"));
    assertThat(view(37, khong).path("suggestions").size()).isZero();
    assertThat(act(37, khong, "create").path("draft").path("stem").asString()).contains("hình nón");
    Map<String, String> vuong = Map.of("H", "H.CHOP.TUG", "D", "D.TUG.VUONG");
    for (int i = 0; i < 3; i++) {
      draft(act(38, open(38, vuong), "create").path("draft"), "ok", OK_MAY);
      assertThat(phieu(38).path("baiKhuonChuongTrinhCu").asBoolean()).isFalse();
    }
  }

  // ---- thẻ sửa C: PO-134

  private static Map<String, String> giuThe(JsonNode session) {
    Map<String, String> out = new java.util.LinkedHashMap<>();
    session
        .path("layers")
        .forEach(l -> out.put(l.path("facet").asString(), l.path("code").asString()));
    return out;
  }

  private JsonNode boThe(int tc, String id, String layer) throws Exception {
    Map<String, String> the = giuThe(view(tc, id));
    assertThat(the).containsKey(layer);
    the.remove(layer);
    return ok(layers(tc, id, the));
  }

  @Test
  @DisplayName("R-24: phiên toạ độ kèm hình thì thẻ Miền hiện; xoá thẻ đó thì miền suy từ hình")
  void theMienOxyzHienVaXoaDuoc() throws Exception {
    // đường 1: gõ Oxyz kèm hình rồi xoá thẻ câu hỏi: miền không tự đổi
    String id = call(30, "/sessions", Map.of()).path("id").asString();
    say(
        30,
        id,
        "trong không gian Oxyz cho hình chóp S.ABCD đáy hình vuông, viết phương trình mặt phẳng"
            + " (SBC)");
    JsonNode s = boThe(30, id, "O");
    assertThat(giuThe(s)).containsEntry("M", "M.OXYZ").containsKey("H");
    assertThat(actions(s)).doesNotContain("tao-moi");
    s = boThe(30, id, "M");
    assertThat(giuThe(s)).doesNotContainKey("M").containsKey("H");
    assertThat(actions(s)).contains("tao-moi");
    assertThat(actions(view(30, id))).contains("tao-moi");
    // đường 2: bấm chọn Oxyz rồi gõ hình
    id = open(30, Map.of("M", "M.OXYZ"));
    s = say(30, id, "hình chóp S.ABCD đáy hình vuông, tính thể tích");
    assertThat(giuThe(s)).containsEntry("M", "M.OXYZ").containsKey("H");
    assertThat(actions(s)).doesNotContain("tao-moi");
    s = boThe(30, id, "M");
    assertThat(actions(s)).contains("tao-moi");
    // còn thẻ nhóm O thì xoá thẻ Miền chưa đủ
    id = call(30, "/sessions", Map.of()).path("id").asString();
    say(
        30,
        id,
        "trong không gian Oxyz cho hình chóp S.ABCD đáy hình vuông, viết phương trình mặt phẳng"
            + " (SBC)");
    s = boThe(30, id, "M");
    assertThat(giuThe(s)).containsKey("O").doesNotContainKey("M");
    assertThat(actions(s)).doesNotContain("tao-moi");
    assertThat(actions(boThe(30, id, "O"))).contains("tao-moi");
  }

  @Test
  @DisplayName("R-30: chọn lại đúng miền của hình đang có thì giữ hình và các thẻ con")
  void chonLaiMienCuaHinhGiuTheCon() throws Exception {
    String id = call(30, "/sessions", Map.of()).path("id").asString();
    say(30, id, "trong không gian Oxyz cho hình chóp S.ABCD đáy hình vuông, tính thể tích");
    Map<String, String> the = giuThe(view(30, id));
    assertThat(the).containsEntry("M", "M.OXYZ").containsKeys("H", "D");
    var chon = new java.util.LinkedHashMap<>(the);
    chon.put("M", "M.KHOI");
    JsonNode s = ok(layers(30, id, chon));
    chon.remove("M"); // đã có hình thì thẻ Miền (không phải Oxyz) không hiện
    assertThat(giuThe(s)).containsExactlyInAnyOrderEntriesOf(chon);
    assertThat(actions(s)).contains("tao-moi");
  }

  @Test
  @DisplayName("R-26 · câu trả lời chat cũ về sau lúc bấm tạo không làm bỏ đề mới")
  void traLoiChatCuVeMuonKhongBoDeMoi() throws Exception {
    String id = open(31, DKC);
    assertThat(act(31, id, "create").path("phase").asString()).isEqualTo("chinh-de");
    var chat = new java.util.concurrent.atomic.AtomicReference<Thread>();
    var go = new java.util.concurrent.atomic.AtomicReference<JsonNode>();
    trongLucCho(() -> {
      chat.get().join(); // câu trả lời cũ về trong lúc lượt tạo đang chờ
      return null;
    });
    var body = mapper.createObjectNode().put("userId", teacher(31).toString()).put("delayMs", 3000);
    post("/test-hooks/ai", null, body.toString());
    int sent = control.receivedPrompts().size();
    chat.set(
        new Thread(() -> {
          try {
            go.set(say(31, id, "sửa đáp số thành 80°"));
          } catch (Exception e) {
            throw new AssertionError(e);
          }
        }));
    chat.get().start();
    long end = System.currentTimeMillis() + 10_000;
    while (control.receivedPrompts().size() == sent && System.currentTimeMillis() < end) {
      Thread.sleep(20);
    }
    // tin thầy cô đã vào phiên trước khi AI trả lời
    assertThat(view(31, id).path("messages").toString()).contains("sửa đáp số thành 80°");
    post("/test-hooks/ai", null, body.put("delayMs", 0).toString());
    JsonNode s = act(31, id, "create");
    assertThat(go.get()).isNotNull();
    assertThat(veMuon(s)).isZero();
  }

  @Test
  @DisplayName("TC-CAU-68: chat giả lập chậm hơn trần chờ vẫn về được đề xuất")
  void chatGiaLapChamVanVeDeXuat() throws Exception {
    String id = open(32, DKC);
    act(32, id, "create");
    var body = mapper.createObjectNode().put("userId", teacher(32).toString()).put("delayMs", 1500);
    long tran = settings.timeout().toMillis();
    try {
      post("/test-hooks/ai", null, body.put("timeoutMs", 500).toString());
      JsonNode s = say(32, id, "sửa đáp số thành 80°");
      assertThat(s.path("messages").toString())
          .contains("Tôi đề xuất một thay đổi, thầy cô xem trước và sau.");
    } finally {
      post("/test-hooks/ai", null, body.put("delayMs", 0).put("timeoutMs", tran).toString());
    }
  }
}
