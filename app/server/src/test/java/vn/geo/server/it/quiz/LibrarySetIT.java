package vn.geo.server.it.quiz;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;
import vn.geo.server.content.internal.lego.service.LegoImportService;

/** Lát B2–B4, B4b (US-DT-A01, A02, A03): thư viện câu và đề nháp thư viện, trên kho thật. */
class LibrarySetIT extends AbstractQuizIT {

  private static final String LIST = "/api/exam/library/questions";
  private static final String SETS = "/api/exam/library/sets";

  @Autowired LegoImportService importer;

  private final HttpClient client = HttpClient.newHttpClient();

  @BeforeEach
  void loadLibrary() {
    if (count("SELECT count(*) FROM lego_item WHERE dt_checked_at IS NOT NULL") == 0) {
      importer.run();
    }
  }

  private HttpResponse<String> send(String method, String path, String token, String body)
      throws Exception {
    var b =
        HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
            .header("Content-Type", "application/json")
            .method(
                method,
                body == null
                    ? HttpRequest.BodyPublishers.noBody()
                    : HttpRequest.BodyPublishers.ofString(body));
    if (token != null) {
      b.header("Authorization", "Bearer " + token);
    }
    return client.send(b.build(), HttpResponse.BodyHandlers.ofString());
  }

  private JsonNode ok(HttpResponse<String> r, int status) {
    assertThat(r.statusCode()).as(r.body()).isEqualTo(status);
    return json(r);
  }

  private String sql(String query) {
    return jdbc.sql(query).query(String.class).single();
  }

  /** Mã câu dùng được thoả điều kiện, theo mã. */
  private List<String> codes(String where, int n) {
    return jdbc.sql(
            "SELECT code FROM lego_item WHERE dt_reject IS NULL AND dt_checked_at IS NOT NULL AND "
                + where
                + " ORDER BY code LIMIT "
                + n)
        .query(String.class)
        .list();
  }

  /** TN AI, TN tài liệu, ĐS có ý AI, TLN làm tròn, TLN tài liệu. */
  private record Picked(String tnAi, String tn, String ds, String tlnRound, String tln) {

    List<String> mixed() {
      return List.of(tlnRound, tnAi, ds, tn, tln);
    }
  }

  private Picked pick() {
    return new Picked(
        codes("format = 'TN' AND dt_ai_answer", 1).getFirst(),
        codes("format = 'TN' AND NOT dt_ai_answer", 1).getFirst(),
        codes("format = 'DS' AND dt_ai_answer", 1).getFirst(),
        codes("format = 'TLN' AND NOT dt_ai_answer AND lower(stem) LIKE '%làm tròn%'", 1)
            .getFirst(),
        codes("format = 'TLN' AND NOT dt_ai_answer AND lower(stem) NOT LIKE '%làm tròn%'", 1)
            .getFirst());
  }

  private Map<String, Object> draft(List<String> questions) {
    Map<String, Object> m = new LinkedHashMap<>();
    m.put("name", "Đ-TV");
    m.put("minutes", 15);
    m.put("points", Map.of("tn4", 1, "dung-sai", 4, "tra-loi-ngan", 2));
    m.put("questions", questions);
    return m;
  }

  private String body(Object value) {
    return mapper.writeValueAsString(value);
  }

  private JsonNode create(List<String> questions) throws Exception {
    return ok(send("POST", SETS, as("GV-1"), body(draft(questions))), 201);
  }

  private static JsonNode cau(JsonNode set, String code) {
    for (JsonNode q : set.path("variants").path(0).path("cau")) {
      if (q.path("id_cau").asString().equals(code)) {
        return q;
      }
    }
    throw new AssertionError("đề không có câu " + code);
  }

  private static List<String> ids(JsonNode set) {
    List<String> out = new ArrayList<>();
    set.path("variants").path(0).path("cau").forEach(q -> out.add(q.path("id_cau").asString()));
    return out;
  }

  private long librarySets() {
    return count(
        "SELECT count(*) FROM exam_set WHERE matrix_code = 'THU-VIEN' AND org_id = '"
            + world.orgId()
            + "'");
  }

  private static String path(UUID set, String code) {
    return SETS + "/" + set + "/questions/" + code + "/check";
  }

  private static UUID idOf(JsonNode set) {
    return UUID.fromString(set.path("id").asString());
  }

  @Test
  @DisplayName("A01-SC5, A03-SC1: tổng 2.188, số loại theo lý do, 20 câu, không đáp án")
  void listsUsableQuestions() throws Exception {
    var r = send("GET", LIST, as("GV-1"), null);
    JsonNode list = ok(r, 200);
    assertThat(r.headers().firstValue("Cache-Control").orElse("")).contains("no-store");
    assertThat(list.path("loaded").booleanValue()).isTrue();
    assertThat(list.path("total").asInt()).isEqualTo(2188);
    JsonNode usable = list.path("usable");
    assertThat(usable.path("total").asInt()).isEqualTo(2188);
    assertThat(usable.path("tn4").asInt()).isEqualTo(1520);
    assertThat(usable.path("dung-sai").asInt()).isEqualTo(319);
    assertThat(usable.path("tra-loi-ngan").asInt()).isEqualTo(349);
    JsonNode rejected = list.path("rejected");
    // PO-142 (luật "minh hoạ" trong ngoặc) bớt đúng hai câu: ck5-o57 (ĐS), l11d5-83 (TLN);
    // PO-151 (chữ trỏ số hình) bớt thêm ba câu TN: oxd5-48, oxd5-58, oxd5-70
    assertThat(rejected.path("figure").asInt()).isEqualTo(504);
    assertThat(rejected.path("mismatch").asInt()).isEqualTo(66);
    assertThat(rejected.path("structure").asInt()).isZero();
    // TC-DT-022, PO-90: đáp án câu văn thì loại (script mục 6 chưa trừ câu này nên còn ghi 2.194)
    assertThat(rejected.path("noAnswer").asInt()).isEqualTo(1);
    assertThat(sql("SELECT dt_reject FROM lego_item WHERE code = 'ck5-o33'"))
        .isEqualTo("no_answer");
    assertThat(list.path("items").size()).isEqualTo(20);
    assertThat(list.path("topics").size()).isPositive();
    assertThat(list.path("nextCursor").asString())
        .isEqualTo(list.path("items").path(19).path("code").asString());
    // không trường đáp án hay lời giải ở bất kỳ tầng nào ("key" chỉ là chữ A–D, a–d)
    for (JsonNode item : list.path("items")) {
      for (String field : List.of("answer", "dap_an", "solution", "loi_giai", "correct", "dung")) {
        assertThat(item.findValues(field)).as(field).isEmpty();
      }
      assertThat(item.path("sourceLabel").asString()).isNotBlank();
      assertThat(item.has("aiAnswer")).isTrue();
      assertThat(item.has("aiSolution")).isTrue();
    }
    // "đáp án chỉ do AI" khớp script mục 6 (M1-STORY)
    assertThat(
            count(
                "SELECT count(*) FROM lego_item WHERE dt_reject IS NULL AND format <> 'TL'"
                    + " AND dt_ai_answer"))
        .isEqualTo(194);
    var tn = ok(send("GET", LIST + "?type=tn4&limit=1", as("GV-1"), null), 200);
    assertThat(tn.path("total").asInt()).isEqualTo(1520);
    JsonNode options = tn.path("items").path(0).path("options");
    assertThat(options.size()).isEqualTo(4);
    assertThat(options.path(0).path("key").asString()).isEqualTo("A");
    assertThat(options.path(0).path("text").asString()).doesNotStartWith("A.");
    var ds = ok(send("GET", LIST + "?type=dung-sai&limit=1", as("GV-1"), null), 200);
    assertThat(ds.path("items").path(0).path("statements").size()).isEqualTo(4);
  }

  @Test
  @DisplayName("A01-SC6, FC3, A03-FC1, FC2: lọc ba điều kiện, trang không trùng, câu loại ẩn")
  void filtersAndPages() throws Exception {
    String topic = "M.OXYZ";
    String query =
        LIST
            + "?type=tra-loi-ngan&limit=50&topic="
            + topic
            + "&q="
            + URLEncoder.encode("MẶT PHẲNG", StandardCharsets.UTF_8);
    Set<String> seen = new HashSet<>();
    String cursor = null;
    int total = -1;
    do {
      var page =
          ok(
              send("GET", query + (cursor == null ? "" : "&cursor=" + cursor), as("GV-1"), null),
              200);
      if (total < 0) {
        total = page.path("total").asInt();
      }
      assertThat(page.path("total").asInt()).isEqualTo(total);
      for (JsonNode i : page.path("items")) {
        assertThat(i.path("type").asString()).isEqualTo("tra-loi-ngan");
        assertThat(i.path("topic").path("code").asString()).isEqualTo(topic);
        assertThat(i.path("stem").asString().toLowerCase()).contains("mặt phẳng");
        assertThat(seen.add(i.path("code").asString())).isTrue();
      }
      cursor = page.path("nextCursor").isString() ? page.path("nextCursor").asString() : null;
    } while (cursor != null);
    assertThat(seen).hasSize(total).hasSizeGreaterThan(40);

    var none = ok(send("GET", LIST + "?q=zzqqxx", as("GV-1"), null), 200);
    assertThat(none.path("total").asInt()).isZero();
    assertThat(none.path("items").size()).isZero();

    for (String code : List.of("oxd5-61", "ck5-w30")) {
      assertThat(sql("SELECT dt_reject FROM lego_item WHERE code = '" + code + "'"))
          .isEqualTo("figure");
    }
    assertThat(
            count(
                "SELECT count(*) FROM lego_item WHERE has_figure AND format <> 'TL'"
                    + " AND dt_reject IS DISTINCT FROM 'figure'"))
        .isZero();
  }

  @Test
  @DisplayName("A01-FC4, A02-FC12: học sinh 403, không token 401, tham số sai 400")
  void guardsAccess() throws Exception {
    var student = send("GET", LIST, as("HS-1"), null);
    assertThat(student.statusCode()).isEqualTo(403);
    assertThat(student.body()).doesNotContain("\"stem\"");
    assertThat(send("GET", LIST, null, null).statusCode()).isEqualTo(401);
    for (String bad :
        List.of("type=tu-luan", "limit=0", "limit=51", "limit=x", "q=" + "a".repeat(101))) {
      var error = ok(send("GET", LIST + "?" + bad, as("GV-1"), null), 400);
      assertThat(error.path("details").path(0).path("field").asString())
          .isEqualTo(bad.substring(0, bad.indexOf('=')));
    }

    var picked = pick();
    var set = create(picked.mixed());
    UUID id = idOf(set);
    String save = body(draft(picked.mixed()));
    for (var call :
        List.of(
            new String[] {"GET", "/api/exams/" + id, null},
            new String[] {"PUT", SETS + "/" + id, save},
            new String[] {"PUT", path(id, picked.tnAi()), null},
            new String[] {"DELETE", path(id, picked.tnAi()), null},
            new String[] {"POST", "/api/exams/" + id + "/approve", null})) {
      var other = send(call[0], call[1], as("GV-2"), call[2]);
      assertThat(other.statusCode()).as(call[0] + call[1]).isEqualTo(404);
      assertThat(other.body()).doesNotContain("de_bai");
      assertThat(send(call[0], call[1], as("HS-1"), call[2]).statusCode()).isEqualTo(403);
    }
    assertThat(send("POST", SETS, as("HS-1"), save).statusCode()).isEqualTo(403);
  }

  @Test
  @DisplayName("A02-SC6, SC10, A01-SC4: tạo nháp xếp theo loại, chép đáp án, lời giải, cờ AI")
  void createsDraftWithAnswers() throws Exception {
    var p = pick();
    var set = create(p.mixed());

    assertThat(set.path("source").asString()).isEqualTo("library");
    assertThat(set.path("matrixCode").asString()).isEqualTo("THU-VIEN");
    assertThat(set.path("status").asString()).isEqualTo("draft");
    assertThat(set.path("variants").path(0).path("code").asString()).isEqualTo("101");
    assertThat(set.path("variants").path(0).path("thoi_gian_phut").asInt()).isEqualTo(15);
    assertThat(set.path("variants").path(0).path("tong_diem").asDouble()).isEqualTo(10);
    assertThat(ids(set)).containsExactly(p.tnAi(), p.tn(), p.ds(), p.tlnRound(), p.tln());
    assertThat(set.path("uncheckedAi").asInt()).isEqualTo(2);
    assertThat(set.path("params").path("minutes").asInt()).isEqualTo(15);

    JsonNode tn = cau(set, p.tn());
    assertThat(tn.path("diem").asInt()).isEqualTo(1);
    assertThat(tn.path("dap_an").asString())
        .isEqualTo(
            sql("SELECT answer FROM lego_item WHERE code = '" + p.tn() + "'")
                .replaceAll("[^A-D]", ""));
    assertThat(tn.path("dap_an_ai").booleanValue()).isFalse();
    assertThat(tn.path("loi_giai").asString()).isNotBlank();
    assertThat(tn.path("ten_nguon").asString()).isNotBlank();
    assertThat(tn.has("da_kiem")).isFalse();
    // thứ tự A–D đúng như kho, đã bỏ tiền tố
    String second = sql("SELECT choices->>1 FROM lego_item WHERE code = '" + p.tn() + "'");
    assertThat(second).endsWith(tn.path("phuong_an").path("B").asString());
    JsonNode ds = cau(set, p.ds());
    assertThat(ds.path("diem").asInt()).isEqualTo(4);
    assertThat(ds.path("y").size()).isEqualTo(4);
    assertThat(ds.path("y").findValues("dung")).hasSize(4);
    assertThat(ds.path("y").findValues("ai")).anyMatch(JsonNode::booleanValue);
    JsonNode round = cau(set, p.tlnRound());
    assertThat(round.path("lam_tron").booleanValue()).isTrue();
    assertThat(round.path("so_chu_so").isIntegralNumber()).isTrue();
    assertThat(cau(set, p.tln()).path("lam_tron").booleanValue()).isFalse();

    var again = ok(send("GET", "/api/exams/" + idOf(set), as("GV-1"), null), 200);
    assertThat(ids(again)).isEqualTo(ids(set));
    var listed = ok(send("GET", "/api/exams", as("GV-1"), null), 200);
    assertThat(listed.path("items").path(0).path("source").asString()).isEqualTo("library");
    var bank = ok(send("GET", "/api/exams/" + examSet("GV-1", "draft"), as("GV-1"), null), 200);
    assertThat(bank.path("source").asString()).isEqualTo("bank");
    assertThat(bank.has("uncheckedAi")).isFalse();
    assertThat(
            send(
                    "GET",
                    "/api/exams/" + idOf(set) + "/codes/101/export?format=docx",
                    as("GV-1"),
                    null)
                .statusCode())
        .isEqualTo(200);
  }

  /** Một ca thân sai: thay một trường, chờ ô và câu. */
  private record Bad(String field, Object value, String at, String message) {}

  @Test
  @DisplayName("A02-FC5, FC7, A01-FC1: thân sai thì 400 đúng ô, không tạo, không đổi đề")
  void rejectsBadDrafts() throws Exception {
    long setsBefore = librarySets();
    var p = pick();
    var set = create(p.mixed());
    String before = send("GET", "/api/exams/" + idOf(set), as("GV-1"), null).body();
    List<String> many = codes("format = 'TN'", 51);
    String points = "Nhập điểm mỗi câu lớn hơn 0, tối đa 10, nhiều nhất 2 chữ số thập phân.";
    String minutes = "Thời gian làm từ 1 đến 300 phút.";
    String unusable = "Câu này không còn dùng được, bỏ ra rồi chọn câu khác.";
    String essay = sql("SELECT code FROM lego_item WHERE format = 'TL' ORDER BY code LIMIT 1");
    var cases =
        new ArrayList<>(
            List.of(
                new Bad("name", "   ", "name", "Nhập tên đề."),
                new Bad("name", "x".repeat(121), "name", "Tên đề tối đa 120 ký tự."),
                new Bad("minutes", 0, "minutes", minutes),
                new Bad("minutes", 301, "minutes", minutes),
                new Bad("minutes", new BigDecimal("1.5"), "minutes", minutes),
                new Bad("minutes", "15", "minutes", minutes),
                new Bad("questions", List.of(), "questions", "Đề không có câu nào."),
                new Bad("questions", many, "questions", "Đề tối đa 50 câu. Thầy cô bỏ bớt 1 câu."),
                new Bad(
                    "questions",
                    List.of(p.tn(), p.tn()),
                    p.tn(),
                    "Đề có một câu bị chọn hai lần: " + p.tn() + "."),
                new Bad("questions", List.of("oxd5-61"), "oxd5-61", unusable),
                new Bad("questions", List.of("khong-co-9999"), "khong-co-9999", unusable),
                new Bad("questions", List.of(essay), essay, unusable),
                new Bad("soCauCan", 3, "soCauCan", null)));
    for (String bad : List.of("0", "-1", "10.01", "0.125", "\"1\"")) {
      cases.add(
          new Bad(
              "points",
              mapper.readTree("{\"tn4\":" + bad + ",\"dung-sai\":4,\"tra-loi-ngan\":2}"),
              "points.tn4",
              points));
    }
    for (Bad bad : cases) {
      var draft = draft(p.mixed());
      draft.put("name", "Tên khác");
      draft.put(bad.field(), bad.value());
      for (var call :
          List.of(new String[] {"POST", SETS}, new String[] {"PUT", SETS + "/" + idOf(set)})) {
        var sent = new LinkedHashMap<>(draft);
        if ("PUT".equals(call[0])) {
          sent.put("version", 1); // T3 gửi số đã đọc (PO-141); thân sai không làm số tăng
        }
        var error = ok(send(call[0], call[1], as("GV-1"), body(sent)), 400);
        assertThat(error.path("details").path(0).path("field").asString())
            .as(bad.toString())
            .isEqualTo(bad.at());
        if (bad.message() != null) {
          assertThat(error.path("message").asString()).isEqualTo(bad.message());
        }
      }
    }
    var all = draft(List.of("oxd5-61", p.tn(), "khong-co-9999"));
    var error = ok(send("POST", SETS, as("GV-1"), body(all)), 400);
    assertThat(error.path("details").findValuesAsString("field"))
        .containsExactly("oxd5-61", "khong-co-9999");
    assertThat(librarySets()).isEqualTo(setsBefore + 1);
    assertThat(send("GET", "/api/exams/" + idOf(set), as("GV-1"), null).body()).isEqualTo(before);

    // biên hợp lệ; loại không có câu mang điểm sai thì bỏ qua; tổng khác 10 vẫn lưu
    var edge = draft(List.of(p.tn()));
    edge.put("minutes", 300);
    edge.put("points", mapper.readTree("{\"tn4\":0.250,\"tra-loi-ngan\":0}"));
    var saved = ok(send("POST", SETS, as("GV-1"), body(edge)), 201);
    assertThat(cau(saved, p.tn()).path("diem").asString()).isEqualTo("0.25");
  }

  @Test
  @DisplayName(
      "A02-SC8, SC9: lưu nháp giữ bản chép và dấu của câu còn lại; bỏ rồi thêm lại thì mất")
  void savesDraftKeepingCopies() throws Exception {
    long setsBefore = librarySets();
    var p = pick();
    var set = create(p.mixed());
    UUID id = idOf(set);
    var marked = ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    String stamp = cau(marked, p.tnAi()).path("da_kiem").toString();
    ok(send("PUT", path(id, p.ds()), as("GV-1"), null), 200);
    String stem = cau(set, p.tnAi()).path("de_bai").asString();
    jdbc.sql("UPDATE lego_item SET stem = 'ĐỀ ĐÃ SỬA', dt_reject = 'figure' WHERE code = :c")
        .param("c", p.tnAi())
        .update();
    try {
      var draft = draft(List.of(p.tlnRound(), p.tnAi(), p.tn(), p.tln())); // bỏ câu ĐS
      draft.put("name", "Đ-TV sửa");
      draft.put("minutes", 20);
      draft.put("points", Map.of("tn4", 1, "tra-loi-ngan", new BigDecimal("1.5")));
      draft.put("version", 1);
      var saved = ok(send("PUT", SETS + "/" + id, as("GV-1"), body(draft)), 200);
      assertThat(idOf(saved)).isEqualTo(id);
      assertThat(saved.path("name").asString()).isEqualTo("Đ-TV sửa");
      assertThat(saved.path("variants").path(0).path("thoi_gian_phut").asInt()).isEqualTo(20);
      assertThat(saved.path("variants").path(0).path("tong_diem").asDouble()).isEqualTo(5);
      assertThat(cau(saved, p.tnAi()).path("de_bai").asString()).isEqualTo(stem);
      assertThat(cau(saved, p.tnAi()).path("da_kiem").toString()).isEqualTo(stamp);
      assertThat(librarySets()).isEqualTo(setsBefore + 1);

      var back = draft(List.of(p.tlnRound(), p.tnAi(), p.tn(), p.tln(), p.ds()));
      back.put("version", 2);
      var readded = ok(send("PUT", SETS + "/" + id, as("GV-1"), body(back)), 200);
      assertThat(cau(readded, p.ds()).has("da_kiem")).isFalse();
      assertThat(readded.path("uncheckedAi").asInt()).isEqualTo(1);
    } finally {
      jdbc.sql("UPDATE lego_item SET stem = :s, dt_reject = NULL WHERE code = :c")
          .param("s", stem)
          .param("c", p.tnAi())
          .update();
    }
  }

  @Test
  @DisplayName("A02-SC3, SC5, SC11, FC1, FC2, FC8, FC10, FC11: đánh dấu, duyệt, khoá đề")
  void checksAndApproves() throws Exception {
    var p = pick();
    var short95 = draft(p.mixed());
    short95.put("points", Map.of("tn4", new BigDecimal("0.75"), "dung-sai", 4, "tra-loi-ngan", 2));
    var set = ok(send("POST", SETS, as("GV-1"), body(short95)), 201);
    UUID id = idOf(set);
    String approve = "/api/exams/" + id + "/approve";

    var both = ok(send("POST", approve, as("GV-1"), null), 409);
    assertThat(both.path("message").asString()).isEqualTo("Tổng điểm phải bằng 10.");
    assertThat(both.path("details").findValuesAsString("message"))
        .containsExactly("TOTAL_NOT_10", "AI_UNCHECKED");
    ok(send("PUT", SETS + "/" + id, as("GV-1"), body(versioned(p.mixed(), 1))), 200);

    var doc = ok(send("PUT", path(id, p.tn()), as("GV-1"), null), 400);
    assertThat(doc.path("message").asString())
        .isEqualTo("Câu này có đáp án của tài liệu, không cần đánh dấu.");
    assertThat(doc.path("details").path(0).path("field").asString()).isEqualTo("code");
    assertThat(
            ok(send("PUT", path(id, "khong-co"), as("GV-1"), null), 404).path("message").asString())
        .isEqualTo("Không tìm thấy bộ đề.");

    var marked = ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    JsonNode stamp = cau(marked, p.tnAi()).path("da_kiem");
    assertThat(stamp.path("ten").asString()).isNotBlank();
    assertThat(stamp.path("luc").asString()).isNotBlank();
    assertThat(marked.path("uncheckedAi").asInt()).isEqualTo(1);
    var twice = ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    assertThat(cau(twice, p.tnAi()).path("da_kiem")).isEqualTo(stamp);
    var cleared = ok(send("DELETE", path(id, p.tnAi()), as("GV-1"), null), 200);
    assertThat(cau(cleared, p.tnAi()).has("da_kiem")).isFalse();
    assertThat(cleared.path("uncheckedAi").asInt()).isEqualTo(2);
    ok(send("DELETE", path(id, p.tnAi()), as("GV-1"), null), 200);

    ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    var one = ok(send("POST", approve, as("GV-1"), null), 409);
    assertThat(one.path("message").asString())
        .isEqualTo("Còn 1 câu đáp án do AI chưa kiểm. Đánh dấu \"Tôi đã kiểm đáp án\" rồi duyệt.");
    assertThat(issue(one)).isEqualTo("checked/AI_UNCHECKED");

    var replaced =
        ok(
            send(
                "POST", "/api/exams/" + id + "/replace", as("GV-1"), "{\"code\":\"101\",\"so\":1}"),
            409);
    assertThat(issue(replaced)).isEqualTo("source/LIBRARY");

    ok(send("PUT", path(id, p.ds()), as("GV-1"), null), 200);
    var approved = ok(send("POST", approve, as("GV-1"), null), 200);
    assertThat(approved.path("status").asString()).isEqualTo("approved");
    assertThat(approved.path("humanLabel").asString()).isEqualTo("Giáo viên đã duyệt");
    ok(send("POST", approve, as("GV-1"), null), 200);

    String frozen = send("GET", "/api/exams/" + id, as("GV-1"), null).body();
    for (var call :
        List.of(
            new String[] {"PUT", SETS + "/" + id, "{}"},
            new String[] {"PUT", path(id, p.tnAi()), null},
            new String[] {"DELETE", path(id, p.tnAi()), null})) {
      var error = ok(send(call[0], call[1], as("GV-1"), call[2]), 409);
      assertThat(error.path("message").asString()).isEqualTo("Bộ đề đã duyệt, không sửa được.");
      assertThat(issue(error)).isEqualTo("status/APPROVED");
    }
    assertThat(
            ok(
                    send(
                        "POST",
                        "/api/exams/" + id + "/replace",
                        as("GV-1"),
                        "{\"code\":\"101\",\"so\":1}"),
                    409)
                .path("message")
                .asString())
        .isEqualTo("Bộ đề đã duyệt, không thay câu được.");
    assertThat(send("GET", "/api/exams/" + id, as("GV-1"), null).body()).isEqualTo(frozen);

    UUID bank = examSet("GV-1", "draft");
    var no = ok(send("PUT", SETS + "/" + bank, as("GV-1"), "{}"), 409);
    assertThat(issue(no)).isEqualTo("source/BANK");
    assertThat(issue(ok(send("PUT", path(bank, "x"), as("GV-1"), null), 409)))
        .isEqualTo("source/BANK");
    assertThat(
            issue(ok(send("PUT", SETS + "/" + examSet("GV-1", "approved"), as("GV-1"), "{}"), 409)))
        .isEqualTo("status/APPROVED");
  }

  @Test
  @DisplayName("A02-SC9 (đua): đánh dấu và lưu nháp cùng lúc, không mất dấu")
  void concurrentMarkAndSave() throws Exception {
    var p = pick();
    var set = create(p.mixed());
    UUID id = idOf(set);
    var draft = draft(p.mixed());
    draft.put("name", "Tên mới");
    for (int i = 0; i < 10; i++) {
      draft.put("version", i + 1);
      String save = body(draft);
      ok(send("DELETE", path(id, p.tnAi()), as("GV-1"), null), 200);
      var mark = CompletableFuture.supplyAsync(() -> call("PUT", path(id, p.tnAi()), null));
      var store = CompletableFuture.supplyAsync(() -> call("PUT", SETS + "/" + id, save));
      assertThat(mark.join()).isEqualTo(200);
      assertThat(store.join()).isEqualTo(200);
      var now = ok(send("GET", "/api/exams/" + id, as("GV-1"), null), 200);
      assertThat(cau(now, p.tnAi()).has("da_kiem")).isTrue();
    }
  }

  private int call(String method, String path, String body) {
    try {
      return send(method, path, as("GV-1"), body).statusCode();
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  @Test
  @DisplayName("A01-SC2, A03-SC2: giao được, bản chép giữ nguyên, sau công bố có nhãn AI soạn")
  void assignsAndShowsSolutions() throws Exception {
    var p = pick();
    var set = create(p.mixed());
    UUID id = idOf(set);
    ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    ok(send("PUT", path(id, p.ds()), as("GV-1"), null), 200);
    ok(send("POST", "/api/exams/" + id + "/approve", as("GV-1"), null), 200);
    var quiz = ok(assign("GV-1", assignBody(id, "11A-thử", minutes(-10), minutes(50))), 201);
    String quizUrl = STUDENT_URL + "/" + quiz.path("id").asString();
    String stem = cau(set, p.tnAi()).path("de_bai").asString();
    jdbc.sql("UPDATE lego_item SET stem = 'ĐỀ ĐÃ SỬA' WHERE code = :c")
        .param("c", p.tnAi())
        .update();
    try {
      var started = postJson(quizUrl + "/start", as("HS-1"), "");
      assertThat(started.statusCode()).as(started.body()).isEqualTo(200);
      assertThat(started.body()).doesNotContain("ĐỀ ĐÃ SỬA").doesNotContain("\"solution");
      assertThat(json(started).path("questions").path(0).path("stem").asString()).isEqualTo(stem);
      ok(postJson(quizUrl + "/submit", as("HS-1"), "{\"seq\":1,\"answers\":[]}"), 200);
      jdbc.sql(
              """
              UPDATE quiz_assignment SET open_at = open_at - interval '3 hours',
                due_at = due_at - interval '3 hours', release_at = now() - interval '1 minute'
              WHERE id = :id
              """)
          .param("id", UUID.fromString(quiz.path("id").asString()))
          .update();
      var result = ok(get(quizUrl + "/result", as("HS-1")), 200);
      JsonNode questions = result.path("questions");
      assertThat(questions.path(0).path("solution").asString()).isNotBlank();
      assertThat(questions.path(0).path("solutionSource").asString()).isIn("ai", "document");
      assertThat(questions.path(0).path("aiAnswer").booleanValue()).isTrue();
      assertThat(questions.path(1).has("aiAnswer")).isFalse();
    } finally {
      jdbc.sql("UPDATE lego_item SET stem = :s WHERE code = :c")
          .param("s", stem)
          .param("c", p.tnAi())
          .update();
    }
  }

  private Map<String, Object> versioned(List<String> questions, Object version) {
    var m = draft(questions);
    m.put("version", version);
    return m;
  }

  private JsonNode read(UUID id) throws Exception {
    return ok(send("GET", "/api/exams/" + id, as("GV-1"), null), 200);
  }

  private void assertStale(HttpResponse<String> r) {
    var error = ok(r, 409);
    assertThat(issue(error)).isEqualTo("version/STALE");
    assertThat(error.path("message").asString()).isEqualTo(MSG_48);
  }

  private static final String MSG_48 =
      "Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng.";

  @Test
  @DisplayName("A02-SC13, SC14, SC15: số phiên bản tăng khi lưu, không tăng khi đánh dấu, duyệt")
  void versionsDraft() throws Exception {
    var p = pick();
    var set = create(p.mixed());
    UUID id = idOf(set);
    assertThat(set.path("version").asInt()).isEqualTo(1);
    var saved = ok(send("PUT", SETS + "/" + id, as("GV-1"), body(versioned(p.mixed(), 1))), 200);
    assertThat(saved.path("version").asInt()).isEqualTo(2);
    assertThat(read(id).path("version").asInt()).isEqualTo(2);
    for (String method : List.of("PUT", "PUT", "DELETE")) {
      var marked = ok(send(method, path(id, p.tnAi()), as("GV-1"), null), 200);
      assertThat(marked.path("version").asInt()).isEqualTo(2);
    }
    assertThat(read(id).path("version").asInt()).isEqualTo(2);
    ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    ok(send("PUT", path(id, p.ds()), as("GV-1"), null), 200);
    var other = versioned(p.mixed(), 2);
    other.put("name", "Đ-TV bản B");
    ok(send("PUT", SETS + "/" + id, as("GV-1"), body(other)), 200);
    var approved = ok(send("POST", "/api/exams/" + id + "/approve", as("GV-1"), null), 200);
    assertThat(approved.path("name").asString()).isEqualTo("Đ-TV bản B");
    var bank = read(examSet("GV-1", "draft"));
    assertThat(bank.has("version")).isFalse();
  }

  @Test
  @DisplayName("A02-FC13, FC14: số thiếu, cũ, sai kiểu thì 409 STALE, không ghi gì")
  void rejectsStaleVersion() throws Exception {
    var p = pick();
    UUID id = idOf(create(p.mixed()));
    var second = versioned(p.mixed(), 1);
    second.put("name", "Bản máy B");
    ok(send("PUT", SETS + "/" + id, as("GV-1"), body(second)), 200);
    ok(send("PUT", path(id, p.tnAi()), as("GV-1"), null), 200);
    String before = read(id).toString();
    var mine = draft(p.mixed());
    mine.put("name", "Bản máy A");
    assertStale(send("PUT", SETS + "/" + id, as("GV-1"), body(mine)));
    assertStale(send("PUT", SETS + "/" + id, as("GV-1"), null));
    for (String bad :
        List.of(
            "null",
            "\"2\"",
            "2.5",
            "1",
            "3",
            "-1",
            "0",
            "true",
            "[2]",
            "{}",
            "2147483648",
            "\"abc\"")) {
      mine.put("version", mapper.readTree(bad));
      assertStale(send("PUT", SETS + "/" + id, as("GV-1"), body(mine)));
      assertThat(read(id).toString()).as(bad).isEqualTo(before);
    }
    mine.put("version", 2);
    assertThat(
            ok(send("PUT", SETS + "/" + id, as("GV-1"), body(mine)), 200).path("version").asInt())
        .isEqualTo(3);
  }

  @Test
  @DisplayName("A02-FC15: 401, 403, 404, 409 MSG-DT-42, 43 trước 48; 48 trước 400")
  void checksVersionInOrder() throws Exception {
    var p = pick();
    UUID id = idOf(create(p.mixed()));
    var bad = versioned(p.mixed(), 9);
    bad.put("name", " ");
    String stale = body(bad);
    assertThat(send("PUT", SETS + "/" + id, null, stale).statusCode()).isEqualTo(401);
    assertThat(send("PUT", SETS + "/" + id, as("HS-1"), stale).statusCode()).isEqualTo(403);
    assertThat(send("PUT", SETS + "/" + id, as("GV-2"), stale).statusCode()).isEqualTo(404);
    assertStale(send("PUT", SETS + "/" + id, as("GV-1"), stale));
    assertThat(
            issue(ok(send("PUT", SETS + "/" + examSet("GV-1", "draft"), as("GV-1"), stale), 409)))
        .isEqualTo("source/BANK");
    assertThat(
            issue(
                ok(send("PUT", SETS + "/" + examSet("GV-1", "approved"), as("GV-1"), stale), 409)))
        .isEqualTo("status/APPROVED");
    bad.put("version", 1);
    ok(send("PUT", SETS + "/" + id, as("GV-1"), body(bad)), 400);
    assertThat(read(id).path("version").asInt()).isEqualTo(1);
  }

  @Test
  @DisplayName("A02-FC16: hai lệnh cùng số tới đồng thời, đúng một lệnh được")
  void onlyOneConcurrentSaveWins() throws Exception {
    var p = pick();
    for (int i = 0; i < 10; i++) {
      UUID id = idOf(create(p.mixed()));
      var a = versioned(p.mixed(), 1);
      a.put("name", "Gói A");
      a.put("minutes", 20);
      var b = versioned(p.mixed(), 1);
      b.put("name", "Gói B");
      b.put("minutes", 30);
      String bodyA = body(a);
      String bodyB = body(b);
      var first = CompletableFuture.supplyAsync(() -> call("PUT", SETS + "/" + id, bodyA));
      var other = CompletableFuture.supplyAsync(() -> call("PUT", SETS + "/" + id, bodyB));
      assertThat(List.of(first.join(), other.join())).containsExactlyInAnyOrder(200, 409);
      var now = read(id);
      assertThat(now.path("version").asInt()).isEqualTo(2);
      boolean aWon = first.join() == 200;
      assertThat(now.path("name").asString()).isEqualTo(aWon ? "Gói A" : "Gói B");
      assertThat(now.path("params").path("minutes").asInt()).isEqualTo(aWon ? 20 : 30);
    }
  }

  @Test
  @DisplayName("A03-SC4, FC3, FC4: cờ can_hinh tính lúc đọc cho đề ngân hàng và đề thư viện")
  void flagsQuestionsNeedingFigure() throws Exception {
    String body =
        d1().replace("Giá trị của $x$ là", "Theo hình minh họa sơ đồ, giá trị của $x$ là")
            .replace("Mệnh đề c", "Mệnh đề c (hình ảnh minh họa)")
            .replace("Tính $\\\\dfrac", "Hình minh hoạ cho bài toán thực tế. Tính $\\\\dfrac");
    UUID bank = examSet("GV-1", "approved", body);
    var bankCau = read(bank).path("variants").path(0).path("cau");
    assertThat(bankCau.findValues("can_hinh"))
        .extracting(JsonNode::booleanValue)
        .containsExactly(true, false, true, false, false);
    assertThat(bankCau.path(3).path("de_bai").asString()).startsWith("Hình minh hoạ cho");
    assertThat(
            count(
                "SELECT count(*) FROM exam_variant WHERE set_id = '"
                    + bank
                    + "' AND body::text LIKE '%can_hinh%'"))
        .isZero();
    var refused = ok(assign("GV-1", assignBody(bank, "11A-thử", now(), minutes(60))), 409);
    assertThat(refused.path("message").asString()).endsWith("câu 1, câu 3.");

    var p = pick();
    var library = create(p.mixed());
    assertThat(library.path("variants").path(0).path("cau").findValues("can_hinh"))
        .hasSize(5)
        .allMatch(n -> n.isBoolean() && !n.booleanValue());
  }

  @Test
  @DisplayName("A03-FC3, FC4, FC5: câu chỉ vào hình minh hoạ rời danh sách sau khi nạp lại kho")
  void excludesIllustrationMentions() throws Exception {
    for (String code :
        List.of("ck5-o57", "l11d5-83", "t4-ct2-c16", "oxd5-48", "oxd5-58", "oxd5-70")) {
      assertThat(sql("SELECT dt_reject FROM lego_item WHERE code = '" + code + "'"))
          .as(code)
          .isEqualTo("figure");
      var error = ok(send("POST", SETS, as("GV-1"), body(draft(List.of(code)))), 400);
      assertThat(error.path("message").asString())
          .isEqualTo("Câu này không còn dùng được, bỏ ra rồi chọn câu khác.");
    }
  }

  @Test
  @DisplayName("PO-146: tên đề NFC, cắt khoảng trắng như JS trim(), đếm code point, lưu bản chuẩn")
  void normalisesSetName() throws Exception {
    var p = pick();
    String decomposed = "Đề e\u0302\u0301"; // ế dạng tổ hợp
    for (var good :
        Map.of(
                "\u00a0\u3000\ufeff " + decomposed + " \u00a0\u2028",
                "Đề \u1ebf",
                "\uD835\uDC65".repeat(120),
                "\uD835\uDC65".repeat(120),
                "e\u0302\u0301".repeat(120),
                "\u1ebf".repeat(120))
            .entrySet()) {
      var d = draft(p.mixed());
      d.put("name", good.getKey());
      var made = ok(send("POST", SETS, as("GV-1"), body(d)), 201);
      assertThat(made.path("name").asString()).isEqualTo(good.getValue());
      d.put("version", 1);
      var saved = ok(send("PUT", SETS + "/" + idOf(made), as("GV-1"), body(d)), 200);
      assertThat(saved.path("name").asString()).isEqualTo(good.getValue());
    }
    for (var bad :
        Map.of(
                "\u00a0\u00a0\u00a0",
                "Nhập tên đề.",
                "\u3000\ufeff",
                "Nhập tên đề.",
                "\uD835\uDC65".repeat(121),
                "Tên đề tối đa 120 ký tự.")
            .entrySet()) {
      var d = draft(p.mixed());
      d.put("name", bad.getKey());
      assertThat(ok(send("POST", SETS, as("GV-1"), body(d)), 400).path("message").asString())
          .isEqualTo(bad.getValue());
    }
  }

  @Test
  @DisplayName("A03 luồng lỗi: kho chưa nạp lại, hoặc thiếu tệp lời giải, thì thư viện đóng")
  void closedUntilChecked(@TempDir Path dir) throws Exception {
    long setsBefore = librarySets();
    var p = pick();
    Path data = importer.dataPath();
    for (String sub : List.of("items", "final")) {
      copy(data.resolve(sub), dir.resolve(sub));
    }
    Files.createDirectories(dir.resolve("solutions"));
    Files.copy(
        data.resolve("solutions/check_solutions.py"), dir.resolve("solutions/check_solutions.py"));
    importer.run(dir);
    var list = ok(send("GET", LIST, as("GV-1"), null), 200);
    assertThat(list.path("loaded").booleanValue()).isFalse();
    assertThat(list.path("total").asInt()).isZero();
    assertThat(list.path("usable").path("total").asInt()).isZero();
    assertThat(list.path("items").size()).isZero();
    ok(send("POST", SETS, as("GV-1"), body(draft(p.mixed()))), 400);
    assertThat(librarySets()).isEqualTo(setsBefore);
  }

  private static void copy(Path from, Path to) throws IOException {
    Files.createDirectories(to);
    try (var files = Files.list(from)) {
      for (Path f : files.toList()) {
        Files.copy(f, to.resolve(f.getFileName()));
      }
    }
  }
}
