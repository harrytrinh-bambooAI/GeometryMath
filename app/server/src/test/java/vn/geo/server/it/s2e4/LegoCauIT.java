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

  @Autowired LegoImportService importer;
  @Autowired MockAiControl control;
  @Autowired LegoCauService cau;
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
    draft(
        create(38, "cau:chua-chac"),
        "review",
        MAY_LECH,
        "AI còn chưa chắc: Số đo góc lấy theo độ.",
        "AI còn chưa chắc: Đơn vị độ dài là a.",
        "AI còn chưa chắc: Hình chiếu của S là điểm A.");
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
}
