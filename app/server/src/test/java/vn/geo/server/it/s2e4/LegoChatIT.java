package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;
import vn.geo.server.common.security.Role;
import vn.geo.server.content.draft.DraftS2E3TestImages;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * BE-4 (TECH-LEGO-UX §3(b)-(e)): phiên chat ra đề qua HTTP, AI giả lập. Giáo viên mượn của
 * 840_s2e3_core.sql (TC 30…39, làn 0), mỗi ca một người.
 */
class LegoChatIT extends AbstractE1IT {

  private static final UUID ORG = UUID.fromString("00000000-0000-7000-8002-000000840001");
  private static final String BASE = "/api/v1/teacher/lego";
  private static final String DRAFTS = "/api/v1/teacher/problem-drafts";
  private static final String EXAMPLE =
      "Hình chóp S.ABC, đáy tam giác cân, SA ⊥ (ABC). H là trung điểm SB, K là trung điểm SC. "
          + "Tính góc giữa (AHK) và (ABC).";

  @Autowired LegoImportService importer;
  private final HttpClient http = HttpClient.newHttpClient();

  @BeforeEach
  void catalog() {
    importer.run();
  }

  @AfterEach
  void restore() throws Exception {
    post("/test-hooks/ai/reset", null, "{}");
  }

  private static final String OCTET = "application/octet-stream";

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

  private JsonNode call(int tc, String path, Object body) throws Exception {
    return ok(postJson(BASE + path, tk(tc), mapper.writeValueAsString(body)));
  }

  private String open(int tc) throws Exception {
    return call(tc, "/sessions", java.util.Map.of()).path("id").asString();
  }

  private JsonNode say(int tc, String id, String text) throws Exception {
    return call(tc, "/sessions/" + id + "/messages", java.util.Map.of("text", text));
  }

  private JsonNode act(int tc, String id, String verb) throws Exception {
    return call(tc, "/sessions/" + id + "/" + verb, java.util.Map.of());
  }

  private HttpResponse<String> put(String path, String bearer, String type, byte[] body)
      throws Exception {
    return http.send(
        HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
            .header("Authorization", "Bearer " + bearer)
            .header("Content-Type", type)
            .PUT(HttpRequest.BodyPublishers.ofByteArray(body))
            .build(),
        HttpResponse.BodyHandlers.ofString());
  }

  private JsonNode layers(int tc, String id, java.util.Map<String, String> layers)
      throws Exception {
    return ok(
        put(
            BASE + "/sessions/" + id + "/layers",
            tk(tc),
            "application/json",
            mapper.writeValueAsBytes(java.util.Map.of("layers", layers))));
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

  private static String code(JsonNode session, String facet) {
    for (JsonNode l : session.path("layers")) {
      if (facet.equals(l.path("facet").asString())) {
        return l.path("code").asString();
      }
    }
    return null;
  }

  private static List<Integer> tiers(JsonNode session) {
    List<Integer> out = new ArrayList<>();
    session.path("suggestions").forEach(s -> out.add(s.path("tier").asInt()));
    return out;
  }

  @Test
  @DisplayName(
      "BE-4 · ví dụ chuẩn: 0 bài khớp đủ, có bài khác đáy; đổi nhãn thì kết quả đổi, xoá lớp con")
  void exampleThenEditLayers() throws Exception {
    String id = open(30);
    JsonNode s = say(30, id, EXAMPLE);
    assertThat(code(s, "H")).isEqualTo("H.CHOP.TG");
    assertThat(code(s, "D")).isEqualTo("D.TG.CAN");
    assertThat(s.path("phase").asString()).isEqualTo("tim-de");
    assertThat(s.path("aiMock").asBoolean()).isTrue();
    assertThat(s.path("matched").path("items").asInt()).isZero();
    assertThat(tiers(s)).isNotEmpty().containsOnly(2);
    assertThat(s.path("suggestions").get(0).path("tierLabel").asString()).isEqualTo("Khác đáy");
    assertThat(s.path("messages").get(1).path("text").asString()).contains("Chưa có bài khớp đủ");
    assertThat(s.path("layers").get(0).path("choices").size()).isGreaterThan(1);
    assertThat(s.path("actions").get(0).asString()).isEqualTo("tao-moi");

    java.util.Map<String, String> keep = new java.util.LinkedHashMap<>();
    s.path("layers").forEach(l -> keep.put(l.path("facet").asString(), l.path("code").asString()));
    keep.put("H", "H.CHOP.TUG");
    JsonNode t = layers(30, id, keep);
    assertThat(code(t, "H")).isEqualTo("H.CHOP.TUG");
    assertThat(code(t, "D")).isNull();
    assertThat(code(t, "Q")).isNull();
    assertThat(code(t, "C")).isEqualTo(code(s, "C"));
    assertThat(t.path("suggestions").toString()).isNotEqualTo(s.path("suggestions").toString());

    JsonNode reloaded = ok(get(BASE + "/sessions/" + id, tk(30)));
    assertThat(code(reloaded, "H")).isEqualTo("H.CHOP.TUG");
    assertThat(
            put(
                    BASE + "/sessions/" + id + "/layers",
                    tk(30),
                    "application/json",
                    "{\"layers\":{\"H\":\"H.KHONG-CO\"}}".getBytes())
                .statusCode())
        .isEqualTo(400);
  }

  @Test
  @DisplayName("BE-4 · AI lỗi vẫn ra gợi ý từ luật; mã lạ AI trả bị bỏ")
  void aiDownOrJunk() throws Exception {
    hook(31, "mode", "error");
    JsonNode s = say(31, open(31), EXAMPLE);
    assertThat(code(s, "D")).isEqualTo("D.TG.CAN");
    assertThat(s.path("suggestions").size()).isPositive();

    hook(31, "mode", "ok");
    hook(31, "scenario", "lego:ai-junk");
    JsonNode t = say(31, open(31), "Cho hình chóp");
    assertThat(t.toString()).doesNotContain("H.KHONG-CO").doesNotContain("\"Z\"");
    assertThat(code(t, "H")).startsWith("H.CHOP");
    assertThat(code(t, "C")).isNull(); // mã khác lớp cũng bị bỏ
    assertThat(code(t, "D")).isEqualTo("D.TG.CAN"); // mã đúng, AI điền chỗ trống
    for (JsonNode l : t.path("layers")) {
      if ("D".equals(l.path("facet").asString())) {
        assertThat(l.path("by").asString()).isEqualTo("ai");
      }
    }
  }

  @Test
  @DisplayName("BE-4 · phiên người khác 404; học sinh 403; tin quá 2.000 ký tự 400")
  void ownershipAndLimits() throws Exception {
    String id = open(32);
    assertThat(get(BASE + "/sessions/" + id, tk(33)).statusCode()).isEqualTo(404);
    assertThat(
            postJson(BASE + "/sessions/" + id + "/messages", tk(33), "{\"text\":\"hình chóp\"}")
                .statusCode())
        .isEqualTo(404);
    assertThat(postJson(BASE + "/sessions/" + id + "/create", tk(33), "{}").statusCode())
        .isEqualTo(404);
    assertThat(postJson(BASE + "/sessions", an(), "{}").statusCode()).isEqualTo(403);
    assertThat(get(BASE + "/items/khong-co", tk(32)).statusCode()).isEqualTo(404);
    String longText = mapper.writeValueAsString(java.util.Map.of("text", "a".repeat(2001)));
    assertThat(postJson(BASE + "/sessions/" + id + "/messages", tk(32), longText).statusCode())
        .isEqualTo(400);
    assertThat(postJson(BASE + "/sessions/" + id + "/create", tk(32), "{}").statusCode())
        .isEqualTo(409);
  }

  @Test
  @DisplayName("BE-4 · tạo mới ra nháp nhãn AI; đổi SA = a/2, thêm ý thể tích, bỏ ý, hoàn tác")
  void createThenEditByChat() throws Exception {
    String id = open(34);
    say(34, id, EXAMPLE);
    JsonNode s = act(34, id, "create");
    assertThat(s.path("phase").asString()).isEqualTo("chinh-de");
    JsonNode d = s.path("draft");
    assertThat(d.path("stem").asString()).contains("tam giác cân");
    assertThat(d.path("parts").size()).isEqualTo(2);
    assertThat(d.path("solutionSource").asString()).isEqualTo("ai");
    assertThat(d.path("answer").asString()).isEqualTo("60°");
    assertThat(d.path("solution").asString()).contains("BC ⊥ (SAM)");
    assertThat(d.path("machine").asString()).isEqualTo("review");

    JsonNode p = say(34, id, "đổi SA = a/2").path("draft").path("proposal");
    assertThat(p.path("before").asString()).isEqualTo("SA = a√3/2");
    assertThat(p.path("after").asString()).isEqualTo("SA = a/2");
    assertThat(p.path("solution").asString()).contains("45°");
    d = act(34, id, "accept").path("draft");
    assertThat(d.path("stem").asString()).contains("SA = a/2");
    assertThat(d.path("answer").asString()).isEqualTo("45°");
    assertThat(d.path("undoSteps").asInt()).isEqualTo(1);
    d = act(34, id, "undo").path("draft");
    assertThat(d.path("stem").asString()).contains("SA = a√3/2");
    assertThat(d.path("answer").asString()).isEqualTo("60°");

    // tạo lại cùng đề sau khi đổi + hoàn tác: không được đưa lời giải của đề đã đổi
    String again = open(34);
    say(34, again, EXAMPLE);
    assertThat(act(34, again, "create").path("draft").path("answer").asString()).isEqualTo("60°");

    p = say(34, id, "thêm câu tính thể tích").path("draft").path("proposal");
    assertThat(p.path("target").asString()).isEqualTo("append");
    assertThat(p.path("after").asString()).startsWith("c) Tính thể tích");
    d = act(34, id, "accept").path("draft");
    assertThat(d.path("parts").size()).isEqualTo(3);
    assertThat(d.path("solution").asString()).contains("a³/8");

    p = say(34, id, "bỏ ý a").path("draft").path("proposal");
    assertThat(p.path("target").asString()).isEqualTo("remove");
    assertThat(p.path("warning").asString()).contains("ý a");
    assertThat(act(34, id, "reject").path("draft").path("parts").size()).isEqualTo(3);
    say(34, id, "bỏ ý a");
    d = act(34, id, "accept").path("draft");
    assertThat(d.path("parts").size()).isEqualTo(2);
    assertThat(d.has("solution")).isTrue(); // FE cần thấy null chứ không vắng
    // K-GEOUX30: đề xuất không kèm lời giải thì máy soạn lại cho đề mới, màn không mất lời giải
    assertThat(d.path("solution").asString()).isNotBlank();

    JsonNode unclear = say(34, id, "làm đề khó hơn");
    assertThat(unclear.path("refusal").asString()).isNotBlank();
    JsonNode dropped = act(34, id, "discard");
    assertThat(dropped.path("phase").asString()).isEqualTo("tim-de");
    assertThat(code(dropped, "D")).isEqualTo("D.TG.CAN");
  }

  @Test
  @DisplayName("BE-4 · dùng bài kho: nháp có lời giải theo đề gốc; AI không tạo được thì báo rõ")
  void useCatalogItem() throws Exception {
    String id = open(35);
    JsonNode s = say(35, id, EXAMPLE);
    String itemCode = null;
    for (JsonNode x : s.path("suggestions")) {
      if ("nguon".equals(x.path("solutionSource").asString(""))) {
        itemCode = x.path("code").asString();
        break;
      }
    }
    assertThat(itemCode).isNotNull();
    JsonNode item = ok(get(BASE + "/items/" + itemCode, tk(35)));
    assertThat(item.path("solution").asString()).isNotBlank();
    assertThat(item.path("source").asString()).isNotBlank();
    s = call(35, "/sessions/" + id + "/use", java.util.Map.of("itemCode", itemCode));
    assertThat(s.path("phase").asString()).isEqualTo("chinh-de");
    assertThat(s.path("draft").path("solutionSource").asString()).isEqualTo("nguon");
    assertThat(s.path("draft").path("solution").asString()).isNotBlank();
    assertThat(s.path("draft").path("machine").asString()).isEqualTo("unchecked");

    String other = open(35);
    say(35, other, "Cho hình lăng trụ, tính thể tích");
    assertThat(postJson(BASE + "/sessions/" + other + "/create", tk(35), "{}").statusCode())
        .isEqualTo(503);
  }

  @Test
  @DisplayName(
      "K-GEOUX30 · sửa tay rồi Nhận: lời giải soạn lại, hoàn tác về bản cũ; có lý do nhãn máy")
  void acceptKeepsASolution() throws Exception {
    String id = open(38);
    say(38, id, EXAMPLE);
    JsonNode d = act(38, id, "create").path("draft");
    assertThat(d.path("machine").asString()).isEqualTo("review");
    assertThat(d.path("machineNote").asString()).contains("AI tự đặt toạ độ");

    say(38, id, "đổi SA = a/2");
    d =
        call(38, "/sessions/" + id + "/accept", java.util.Map.of("after", "SA = a/2 (đã soát)"))
            .path("draft");
    assertThat(d.path("stem").asString()).contains("SA = a/2 (đã soát)");
    assertThat(d.path("solution").asString()).isNotBlank();
    d = act(38, id, "undo").path("draft");
    assertThat(d.path("stem").asString()).contains("SA = a√3/2");
    assertThat(d.path("answer").asString()).isEqualTo("60°");
  }

  @Test
  @DisplayName("K-GEOUX30 · ảnh cả trang ~2.600 ký tự giữ đủ; vượt 4.000 thì báo, không cắt lặng")
  void longPageFromImage() throws Exception {
    byte[] img = DraftS2E3TestImages.jpegWithGps("LEGO-CHOP");
    hook(39, "scenario", "s2e3:ocr-page");
    String page = ok(postJson(DRAFTS, tk(39), "{\"source\":\"image\"}")).path("id").asString();
    JsonNode read =
        ok(put(DRAFTS + "/" + page + "/image?offset=0&total=" + img.length, tk(39), OCTET, img));
    assertThat(read.path("statement").asString()).hasSizeGreaterThan(2000).contains("Dòng 55 ");
    assertThat(read.hasNonNull("notice")).isFalse();
    ok(postJson(DRAFTS + "/" + page + "/confirm-text", tk(39), "{}"));

    hook(39, "scenario", "s2e3:ocr-huge");
    String huge = ok(postJson(DRAFTS, tk(39), "{\"source\":\"image\"}")).path("id").asString();
    read = ok(put(DRAFTS + "/" + huge + "/image?offset=0&total=" + img.length, tk(39), OCTET, img));
    assertThat(read.path("notice").asString()).contains("chỉ giữ 4000 ký tự");
    var refused = postJson(DRAFTS + "/" + huge + "/confirm-text", tk(39), "{}");
    assertThat(refused.statusCode()).isEqualTo(409);
    assertThat(refused.body()).contains("chỉ giữ 4000 ký tự");
    hook(39, "scenario", "");
  }

  @Test
  @DisplayName("BUG-LEGO-17 · đề AI lệch đáy: hỏi lại một lần; vẫn lệch thì báo, không nhận")
  void createRejectsWrongBase() throws Exception {
    String id = open(31);
    say(31, id, EXAMPLE);
    hook(31, "scenario", "lego:wrong-base");
    var refused = postJson(BASE + "/sessions/" + id + "/create", tk(31), "{}");
    assertThat(refused.statusCode()).isEqualTo(503);
    assertThat(refused.body()).contains("sai điều kiện").contains("Chóp tứ giác");
    assertThat(ok(get(BASE + "/sessions/" + id, tk(31))).path("phase").asString())
        .isEqualTo("tim-de");
    hook(31, "scenario", "lego:wrong-once");
    assertThat(act(31, id, "create").path("draft").path("stem").asString())
        .contains("tam giác cân");
  }

  @Test
  @DisplayName("BUG-LEGO-18, 21 · đọc ảnh giữ chữ gốc, tô chỗ nghi in lỗi, bỏ ô 'Điền đáp số'")
  void ocrKeepsTyposAndDropsAnswerBlank() throws Exception {
    byte[] img = DraftS2E3TestImages.jpegWithGps("LEGO-CHOP");
    hook(32, "scenario", "s2e3:ocr-typo");
    String draft = ok(postJson(DRAFTS, tk(32), "{\"source\":\"image\"}")).path("id").asString();
    JsonNode read =
        ok(put(DRAFTS + "/" + draft + "/image?offset=0&total=" + img.length, tk(32), OCTET, img));
    assertThat(read.path("statement").asString())
        .contains("đáy bàng")
        .doesNotContain("Điền đáp số");
    assertThat(read.path("cells").size()).isEqualTo(2);
    assertThat(read.path("cells").get(0).path("state").asString()).isEqualTo("unsure");
    assertThat(read.path("cells").get(0).path("suspect").asString()).contains("bằng");
    assertThat(read.path("notice").asString()).contains("nghi đề in lỗi").contains("bàng");
    assertThat(read.path("maxChars").asInt()).isEqualTo(4000);
    assertThat(ok(get(DRAFTS + "/" + draft, tk(32))).path("notice").asString()).contains("bàng");
    assertThat(postJson(DRAFTS + "/" + draft + "/confirm-text", tk(32), "{}").statusCode())
        .isEqualTo(409);
    hook(32, "scenario", "");
  }

  @Test
  @DisplayName("BE-4 · ảnh: sai loại, quá cỡ bị từ chối; ảnh mẫu ra chữ + ô chưa chắc rồi tìm bài")
  void imageFlow() throws Exception {
    String draft = ok(postJson(DRAFTS, tk(36), "{\"source\":\"image\"}")).path("id").asString();
    String path = DRAFTS + "/" + draft + "/image?offset=0&total=";
    byte[] gif = "GIF89a-không phải ảnh được nhận".getBytes();
    assertThat(put(path + gif.length, tk(36), "application/octet-stream", gif).statusCode())
        .isEqualTo(400);
    assertThat(
            put(path + (5 * 1024 * 1024 + 1), tk(36), "application/octet-stream", gif).statusCode())
        .isEqualTo(413);
    byte[] img = DraftS2E3TestImages.jpegWithGps("LEGO-CHOP");
    JsonNode read = ok(put(path + img.length, tk(36), "application/octet-stream", img));
    assertThat(read.path("cells").size()).isEqualTo(4);
    assertThat(read.path("cells").get(1).path("state").asString()).isEqualTo("unsure");
    String body = mapper.writeValueAsString(java.util.Map.of("draftId", draft));
    assertThat(postJson(BASE + "/sessions", tk(36), body).statusCode()).isEqualTo(409);
    var cells = new ArrayList<java.util.Map<String, String>>();
    read.path("cells")
        .forEach(c ->
            cells.add(java.util.Map.of("text", c.path("text").asString(), "state", "confirmed")));
    ok(
        put(
            DRAFTS + "/" + draft,
            tk(36),
            "application/json",
            mapper.writeValueAsBytes(java.util.Map.of("cells", cells))));
    ok(postJson(DRAFTS + "/" + draft + "/confirm-text", tk(36), "{}"));
    assertThat(postJson(BASE + "/sessions", tk(37), body).statusCode()).isEqualTo(404);
    JsonNode s = ok(postJson(BASE + "/sessions", tk(36), body));
    assertThat(code(s, "D")).isEqualTo("D.TG.CAN");
    assertThat(s.path("suggestions").size()).isPositive();
    assertThat(s.path("draft").path("stem").asString()).contains("tam giác cân");
    JsonNode solved = act(36, s.path("id").asString(), "solve");
    assertThat(solved.path("draft").path("answer").asString()).isEqualTo("60°");
  }

  @Test
  @DisplayName("BUG-LEGO-24 · bài kho đã chốt lô thì gợi ý được: dạng tính chất thừa nhận ra 3 bài")
  void acceptedFactsAreSuggested() throws Exception {
    for (String text :
        List.of(
            "bài về tính chất thừa nhận và cách xác định mặt phẳng",
            "qua ba điểm không thẳng hàng xác định được bao nhiêu mặt phẳng",
            "vì sao cái kiềng ba chân đứng vững")) {
      JsonNode s = say(36, open(36), text);
      assertThat(s.path("suggestions").findValuesAsString("code"))
          .as(text)
          .contains("ck5-s0", "ck5-s2", "ck5-s5b");
    }
  }

  @Test
  @DisplayName("BUG-LEGO-25 · 'toạ độ trong không gian' là Oxyz")
  void coordinatesInSpaceMeanOxyz() throws Exception {
    JsonNode s = say(36, open(36), "bài toạ độ trong không gian về lực cân bằng");
    assertThat(code(s, "M")).isEqualTo("M.OXYZ");
    assertThat(code(s, "O")).isEqualTo("O.VEC.LUC");
    assertThat(s.path("suggestions").isEmpty()).isFalse();
  }

  @Test
  @DisplayName("BUG-LEGO-27 · ý 'thực tế' được xếp lên đầu, ý 'dễ' chưa lọc được thì nói rõ")
  void wishesAreAppliedOrDeclared() throws Exception {
    JsonNode real =
        say(36, open(36), "soạn giúp tôi 1 bài thực tế về cái lều hình chóp để tính thể tích");
    String first = real.path("suggestions").get(0).path("code").asString();
    assertThat(
            jdbc.sql("SELECT jsonb_exists(labels->'X', 'X.THUC-TE') FROM lego_item WHERE code = :c")
                .param("c", first)
                .query(Boolean.class)
                .single())
        .as(first)
        .isTrue();

    JsonNode easy = say(36, open(36), "bài dễ tính thể tích khối chóp");
    assertThat(easy.path("suggestions").isEmpty()).isFalse();
    assertThat(easy.path("suggestionNote").asString())
        .isEqualTo("Kho chưa lọc được theo mức độ (dễ), các bài dưới đây chưa xét điều kiện đó.");

    JsonNode none = say(36, open(36), "bài thực tế về tính chất thừa nhận");
    assertThat(none.path("suggestions").isEmpty()).isFalse();
    assertThat(none.path("suggestionNote").isNull()).isFalse();

    JsonNode plain = say(36, open(36), "tính thể tích khối chóp");
    assertThat(plain.path("suggestionNote").isNull()).isTrue();
  }

  @Test
  @DisplayName(
      "BUG-LEGO-27 · 'đừng ra bài thực tế' thì bài thực tế không lên đầu, không ghi chú 'xếp lên đầu'")
  void negatedRealLifeIsNotPreferred() throws Exception {
    JsonNode s = say(36, open(36), "hình chóp tính thể tích, đừng ra bài thực tế");
    assertThat(s.path("suggestions").isEmpty()).isFalse();
    assertThat(s.path("suggestionNote").isNull()).isTrue();
    for (JsonNode x : s.path("suggestions")) {
      assertThat(
              jdbc.sql(
                      "SELECT jsonb_exists(labels->'X', 'X.THUC-TE') FROM lego_item WHERE code = :c")
                  .param("c", x.path("code").asString())
                  .query(Boolean.class)
                  .single())
          .isFalse();
    }
  }

  @Test
  @DisplayName("BUG-LEGO-30 · phủ định dạng câu hỏi / hình vẽ: bài loại đó không lên đầu")
  void negatedKindsSinkToTheEnd() throws Exception {
    String[][] cases = {
      {"chóp tứ giác đều, tính thể tích, đừng ra bài trắc nghiệm", "format = 'TN'"},
      {"chóp tứ giác đều, tính thể tích, không cần tự luận", "format = 'TL'"},
      {
        "chóp tứ giác đều, tính thể tích, không cần hình vẽ",
        "jsonb_exists(labels->'X', 'X.HINH-VE')"
      }
    };
    for (String[] c : cases) {
      JsonNode s = say(36, open(36), c[0]);
      assertThat(s.path("suggestions").isEmpty()).as(c[0]).isFalse();
      assertThat(s.path("suggestionNote").isNull()).as(c[0]).isTrue();
      for (JsonNode x : s.path("suggestions")) {
        assertThat(is(x, c[1])).as(c[0] + " " + x.path("code").asString()).isFalse();
      }
    }
    // nói ở tin trước vẫn còn hiệu lực; xin lại thì bài loại đó lên đầu
    String id = open(36);
    say(36, id, "dung ra bai trac nghiem");
    for (JsonNode x : say(36, id, "chóp tứ giác đều, tính thể tích").path("suggestions")) {
      assertThat(is(x, "format = 'TN'")).isFalse();
    }
    assertThat(
            is(say(36, id, "à, cho bài trắc nghiệm").path("suggestions").get(0), "format = 'TN'"))
        .isTrue();
  }

  @Test
  @DisplayName("BUG-LEGO-30 · điều phủ định chưa lọc được thì nói rõ, không im lặng")
  void unsupportedNegationsAreDeclared() throws Exception {
    assertThat(
            say(36, open(36), "tính thể tích khối chóp, đừng ra câu khó")
                .path("suggestionNote")
                .asString())
        .isEqualTo(
            "Kho chưa lọc được theo mức độ (không khó), các bài dưới đây chưa xét điều kiện đó.");
    for (String said :
        List.of(
            "hình chóp tính thể tích, không hỏi góc", "hinh chop tinh the tich, khong hoi goc")) {
      assertThat(say(36, open(36), said).path("suggestionNote").asString())
          .as(said)
          .isEqualTo(
              "Kho chưa lọc bỏ được theo «không hỏi góc», các bài dưới đây chưa xét điều kiện đó.");
    }
  }

  private boolean is(JsonNode suggestion, String condition) {
    return jdbc.sql("SELECT " + condition + " FROM lego_item WHERE code = :c")
        .param("c", suggestion.path("code").asString())
        .query(Boolean.class)
        .single();
  }

  @Test
  @DisplayName(
      "K-GEODEMO6 · 'bài khác' đi tiếp danh sách: bài nào khớp cũng tới lượt, hết thì quay lại")
  void anotherPageReachesEveryMatch() throws Exception {
    String id = open(36);
    JsonNode first = say(36, id, "lăng trụ tam giác, tính thể tích");
    assertThat(first.path("suggestions")).hasSize(12);
    assertThat(first.path("messages").get(1).path("text").asString()).contains("bài khác");
    var start = first.path("suggestions").findValuesAsString("code");
    var seen = new java.util.HashSet<>(start);
    List<String> page = List.of();
    for (int i = 0; i < 200; i++) {
      JsonNode next = say(36, id, i % 2 == 0 ? "bài khác" : "cho tôi xem thêm bài khác nhé");
      page = next.path("suggestions").findValuesAsString("code");
      assertThat(next.path("matched").path("items").asInt())
          .isEqualTo(first.path("matched").path("items").asInt());
      if (page.equals(start)) {
        break;
      }
      assertThat(java.util.Collections.disjoint(seen, page)).isTrue();
      seen.addAll(page);
    }
    assertThat(page).isEqualTo(start);
    assertThat(seen).hasSizeGreaterThanOrEqualTo(first.path("matched").path("items").asInt());
  }

  @Test
  @DisplayName("K-GEODEMO6 · l11d3-27: nói đúng chữ của bài (A'C'MI') là thấy")
  void addedVertexWithPrimesIsRead() throws Exception {
    JsonNode s =
        say(36, open(36), "lăng trụ tam giác, vẽ hình bình hành A'C'MI', hỏi hình chiếu song song");
    assertThat(s.path("layers").findValuesAsString("code")).contains("E.DINH-VE-THEM");
  }

  @Test
  @DisplayName("K-GEOUX39 · phiên trả tổng số bài của kho, cả khi chưa gõ gì")
  void sessionTellsCatalogSize() throws Exception {
    JsonNode s = ok(get(BASE + "/sessions/" + open(36), tk(36)));
    long items =
        jdbc.sql("SELECT count(*) FROM lego_item WHERE status = 'chot'").query(Long.class).single();
    assertThat(items).isPositive();
    assertThat(s.path("catalogItems").asLong()).isEqualTo(items);
  }

  @Test
  @DisplayName(
      "TC-LEGO-012 · bài chưa có lời giải l11d3-139 vẫn tới được: ví dụ chuẩn, đổi Đáy sang tam giác thường")
  void unsolvedSampleStillReachable() throws Exception {
    String id = open(36);
    JsonNode s = say(36, id, EXAMPLE);
    java.util.Map<String, String> keep = new java.util.LinkedHashMap<>();
    s.path("layers").forEach(l -> keep.put(l.path("facet").asString(), l.path("code").asString()));
    keep.put("D", "D.TG.THUONG");
    assertThat(layers(36, id, keep).path("suggestions").findValuesAsString("code"))
        .contains("l11d3-139");
  }
}
