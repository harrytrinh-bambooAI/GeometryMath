package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.net.http.HttpClient;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Savepoint;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import tools.jackson.databind.JsonNode;
import vn.geo.server.aigateway.api.AiResponse;
import vn.geo.server.common.security.Role;
import vn.geo.server.content.internal.draft.service.DraftPipeline;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * BE-5 (TECH-LEGO-UX §3(d), §3(f), §3(g)): thêm / bỏ ý, chốt đề vào dạng, nhãn lời giải. Giáo viên
 * mượn của 840_s2e3_core.sql (TC 30…39), AI giả lập. Dọn sạch dạng / đề đã lưu sau mỗi ca vì
 * LegoImportIT đếm đúng số dạng của kho.
 */
class LegoSaveIT extends AbstractE1IT {

  private static final UUID ORG = UUID.fromString("00000000-0000-7000-8002-000000840001");
  private static final String BASE = "/api/v1/teacher/lego";
  private static final String DRAFTS = "/api/v1/teacher/problem-drafts";
  private static final String EXAMPLE =
      "Hình chóp S.ABC, đáy tam giác cân, SA ⊥ (ABC). H là trung điểm SB, K là trung điểm SC. "
          + "Tính góc giữa (AHK) và (ABC).";

  /** Khoá không có trong kho: chóp tam giác mà đáy hình vuông. */
  private static final Map<String, String> NEW_FORM =
      Map.of("H", "H.CHOP.TG", "D", "D.TUG.VUONG", "C", "C.TT");

  @Autowired LegoImportService importer;
  @Autowired DraftPipeline pipeline;
  private final HttpClient http = HttpClient.newHttpClient();

  /** Mục kho đã bị đổi chữ trong ca (xem {@link #makeSolvable}), trả lại sau ca. */
  private final Map<String, String> touched = new LinkedHashMap<>();

  @BeforeEach
  void catalog() {
    clean();
    importer.run();
    // BR-S1-06: các ca này kiểm đường chuỗi cũ; lời giải chia bước của kho thật che nó
    // (đường chia bước: LegoStepSolutionIT)
    withoutStepSolutions();
  }

  private void withoutStepSolutions() {
    jdbc.sql("DELETE FROM lego_item_solution").update();
    jdbc.sql("UPDATE lego_item SET step_source = NULL").update();
  }

  @AfterEach
  void clean() {
    pipeline.overrideForTest(null, null);
    touched.forEach((code, stem) ->
        jdbc.sql("UPDATE lego_item SET stem = :s WHERE code = :c")
            .param("s", stem)
            .param("c", code)
            .update());
    touched.clear();
    for (String sql :
        List.of(
            "UPDATE lego_session SET saved = NULL",
            "DELETE FROM lego_contribution",
            "DELETE FROM lego_solution_check",
            "DELETE FROM lego_ai_solution",
            "DELETE FROM lego_form WHERE status = 'moi-cho-soat'",
            "DELETE FROM lego_node WHERE status = 'moi-cho-soat'")) {
      jdbc.sql(sql).update();
    }
  }

  // ---------------------------------------------------------------- tiện ích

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

  private String open(int tc) throws Exception {
    return call(tc, "/sessions", Map.of()).path("id").asString();
  }

  private JsonNode act(int tc, String id, String verb) throws Exception {
    return call(tc, "/sessions/" + id + "/" + verb, Map.of());
  }

  private JsonNode say(int tc, String id, String text) throws Exception {
    return call(tc, "/sessions/" + id + "/messages", Map.of("text", text));
  }

  /** Phiên đã có nháp chữ cho đề này (đường "đi từ đề đã có", không cần dựng hình). */
  private String withDraft(int tc, String statement) throws Exception {
    var created =
        postJson(
            DRAFTS,
            tk(tc),
            mapper.writeValueAsString(Map.of("source", "text", "statement", statement)));
    assertThat(created.statusCode()).as(created.body()).isLessThan(300);
    return call(tc, "/sessions", Map.of("draftId", json(created).path("id").asString()))
        .path("id")
        .asString();
  }

  private JsonNode save(int tc, String id, Map<String, String> layers, boolean force)
      throws Exception {
    return call(tc, "/sessions/" + id + "/save", Map.of("layers", layers, "force", force));
  }

  private JsonNode check(int tc, String field, String ref, String verdict) throws Exception {
    return call(tc, "/solutions/check", Map.of(field, ref, "verdict", verdict));
  }

  private JsonNode item(int tc, String code) throws Exception {
    return ok(get(BASE + "/items/" + code, tk(tc)));
  }

  private long rows(String from) {
    return jdbc.sql("SELECT count(*) FROM " + from).query(Long.class).single();
  }

  /** Bài kho chốt đầu tiên có lời giải theo đề gốc. */
  private String solvedItem() {
    return jdbc.sql(
            "SELECT code FROM lego_item WHERE status = 'chot' AND solution_source = 'nguon'"
                + " AND solution IS NOT NULL ORDER BY code LIMIT 1")
        .query(String.class)
        .single();
  }

  /** Bài kho đầu tiên chưa có lời giải theo đề gốc; AI giả lập không soạn được cho nó. */
  private String unsolvedItem() {
    return jdbc.sql(
            "SELECT code FROM lego_item WHERE status = 'chot' AND solution_source = 'ai'"
                + " ORDER BY code LIMIT 1")
        .query(String.class)
        .single();
  }

  /** Đổi đề sang dạng AI giả lập soạn được. */
  private void makeSolvable(String code) {
    touched.put(
        code,
        jdbc.sql("SELECT stem FROM lego_item WHERE code = :c")
            .param("c", code)
            .query(String.class)
            .single());
    jdbc.sql("UPDATE lego_item SET stem = stem || ' Xác định giao tuyến.' WHERE code = :c")
        .param("c", code)
        .update();
  }

  private static Map<String, String> layersOf(JsonNode session) {
    Map<String, String> out = new LinkedHashMap<>();
    session
        .path("layers")
        .forEach(l -> out.put(l.path("facet").asString(), l.path("code").asString()));
    return out;
  }

  private static List<String> codes(JsonNode session) {
    List<String> out = new ArrayList<>();
    session.path("suggestions").forEach(s -> out.add(s.path("code").asString()));
    return out;
  }

  // ---------------------------------------------------------------- lưu vào dạng

  @Test
  @DisplayName("BE-5 · dạng chưa có thì tạo 'mới, chờ soát'; lưu hai lần chỉ một bản ghi")
  void savingTwiceKeepsOneRecord() throws Exception {
    String id = withDraft(30, "Cho hình chóp lưu hai lần. Tính thể tích khối chóp.");
    long forms = rows("lego_form");
    JsonNode s = save(30, id, NEW_FORM, false);
    JsonNode saved = s.path("saved");
    assertThat(s.path("duplicate").isNull()).isTrue();
    assertThat(s.path("draft").path("stem").asString()).contains("lưu hai lần");
    assertThat(saved.path("added").asBoolean()).isTrue();
    assertThat(saved.path("form").path("isNew").asBoolean()).isTrue();
    assertThat(saved.path("form").path("status").asString()).isEqualTo("moi-cho-soat");
    assertThat(saved.path("form").path("name").asString()).contains(" · ").contains("đáy ");
    assertThat(saved.path("docId").asString()).isNotBlank();
    assertThat(saved.path("solutionLabel").asString()).isEqualTo("ai");

    JsonNode again = save(30, id, NEW_FORM, false);
    assertThat(again.path("saved").toString()).isEqualTo(saved.toString());
    assertThat(rows("lego_contribution")).isEqualTo(1);
    assertThat(rows("lego_form")).isEqualTo(forms + 1);
    // tải lại trang vẫn thấy; đề chưa dựng nên docId là id nháp, nháp vẫn mở được
    assertThat(ok(get(BASE + "/sessions/" + id, tk(30))).path("saved").isNull()).isFalse();
    assertThat(saved.path("docId").asString()).isEqualTo(s.path("draft").path("id").asString());
    assertThat(ok(get(DRAFTS + "/" + saved.path("docId").asString(), tk(30))).path("statement"))
        .isNotNull();
    // chốt đề không phải một lượt kiểm
    assertThat(rows("lego_solution_check")).isZero();
  }

  @Test
  @DisplayName("BE-5 · hai người lưu cùng lúc vào một dạng mới: một dạng, hai đề")
  void concurrentSavesMakeOneForm() throws Exception {
    String a = withDraft(31, "Cho hình chóp của thầy A. Tính thể tích khối chóp.");
    String b = withDraft(32, "Cho hình chóp của cô B. Tính thể tích khối chóp.");
    long forms = rows("lego_form");
    var one = CompletableFuture.supplyAsync(() -> unchecked(31, a));
    var two = CompletableFuture.supplyAsync(() -> unchecked(32, b));
    JsonNode x = one.join().path("saved").path("form");
    JsonNode y = two.join().path("saved").path("form");
    assertThat(x.path("id").asString()).isEqualTo(y.path("id").asString());
    assertThat(List.of(x.path("isNew").asBoolean(), y.path("isNew").asBoolean()))
        .containsExactlyInAnyOrder(true, false);
    assertThat(rows("lego_form")).isEqualTo(forms + 1);
    assertThat(rows("lego_contribution")).isEqualTo(2);
  }

  private JsonNode unchecked(int tc, String id) {
    try {
      return save(tc, id, NEW_FORM, false);
    } catch (Exception e) {
      throw new IllegalStateException(e);
    }
  }

  @Test
  @DisplayName("BE-5 · dạng đã có trong kho thì không tạo dạng mới; bài lấy nguyên: added = false")
  void existingFormIsReused() throws Exception {
    Map<String, String> key =
        jdbc.sql(
                "SELECT h, d, c FROM lego_form WHERE status = 'chot' AND m = 'M.KHOI' AND h IS NOT NULL"
                    + " AND d IS NOT NULL AND c IS NOT NULL AND q IS NULL ORDER BY id LIMIT 1")
            .query(
                (rs, i) -> Map.of("H", rs.getString(1), "D", rs.getString(2), "C", rs.getString(3)))
            .single();
    long forms = rows("lego_form");
    String id = withDraft(33, "Cho một khối hình đã có dạng. Hãy tính theo yêu cầu.");
    JsonNode saved = save(33, id, key, false).path("saved");
    assertThat(saved.path("form").path("isNew").asBoolean()).isFalse();
    assertThat(saved.path("form").path("status").asString()).isEqualTo("da-soat");
    assertThat(rows("lego_form")).isEqualTo(forms);

    String kho = open(34);
    String code = solvedItem();
    call(34, "/sessions/" + kho + "/use", Map.of("itemCode", code));
    JsonNode verbatim = save(34, kho, Map.of(), false);
    assertThat(verbatim.path("duplicate").isNull()).isTrue();
    assertThat(verbatim.path("saved").path("added").asBoolean()).isFalse();
    assertThat(verbatim.path("saved").path("solutionLabel").asString()).isEqualTo("nguon");
    assertThat(rows("lego_form")).isEqualTo(forms);
    assertThat(rows("lego_contribution WHERE origin = 'co-san'")).isEqualTo(1);
  }

  @Test
  @DisplayName("BE-5 · trùng gần y hệt: hỏi trước, chưa lưu gì; 'Dùng bài đã có' và force đều chạy")
  void nearDuplicateAsksFirst() throws Exception {
    String text = "Cho hình chóp có cạnh đáy bằng a. Tính thể tích khối chóp đã cho.";
    String first = withDraft(35, text);
    save(35, first, NEW_FORM, false);

    String second = withDraft(35, text.replace("đã cho", "đó"));
    JsonNode asked = save(35, second, NEW_FORM, false);
    assertThat(asked.path("saved").isNull()).isTrue();
    assertThat(asked.path("duplicate").path("stem").asString()).contains("đã cho");
    assertThat(rows("lego_contribution")).isEqualTo(1);

    String code = asked.path("duplicate").path("code").asString();
    JsonNode used = call(35, "/sessions/" + second + "/use", Map.of("itemCode", code));
    assertThat(used.path("draft").path("stem").asString()).contains("đã cho");
    assertThat(used.path("saved").isNull()).isTrue();
    assertThat(used.path("duplicate").isNull()).isTrue();

    String third = withDraft(35, text.replace("đã cho", "này"));
    assertThat(save(35, third, NEW_FORM, true).path("saved").isNull()).isFalse();
    assertThat(rows("lego_contribution")).isEqualTo(2);

    // đổi số là bài khác, không hỏi
    String other = withDraft(35, text.replace("bằng a.", "bằng 2a."));
    assertThat(save(35, other, NEW_FORM, false).path("saved").isNull()).isFalse();
  }

  @Test
  @DisplayName("BE-5 · bài chờ soát: người tạo gõ lại câu cũ thì thấy, người khác không thấy (404)")
  void pendingProblemIsPrivate() throws Exception {
    String id = open(36);
    say(36, id, EXAMPLE);
    JsonNode made = act(36, id, "create");
    JsonNode saved = save(36, id, layersOf(made), false);
    assertThat(saved.path("saved").path("added").asBoolean()).isTrue();
    assertThat(rows("lego_contribution WHERE origin = 'ai-tao'")).isEqualTo(1);

    JsonNode mine = say(36, open(36), EXAMPLE);
    assertThat(codes(mine).get(0)).startsWith("gv-");
    assertThat(mine.path("suggestions").get(0).path("tier").asInt()).isEqualTo(1);
    assertThat(mine.path("suggestions").get(0).path("solutionSource").asString()).isEqualTo("ai");
    assertThat(mine.path("matched").path("items").asInt()).isEqualTo(1);
    String code = codes(mine).get(0);
    assertThat(item(36, code).path("solution").asString()).isNotBlank();

    String theirs = open(37);
    JsonNode other = say(37, theirs, EXAMPLE);
    assertThat(codes(other)).noneMatch(c -> c.startsWith("gv-"));
    assertThat(other.path("matched").path("items").asInt()).isZero();
    assertThat(get(BASE + "/items/" + code, tk(37)).statusCode()).isEqualTo(404);
    assertThat(send(37, "/sessions/" + theirs + "/use", Map.of("itemCode", code)).statusCode())
        .isEqualTo(404);
    String docId = saved.path("saved").path("docId").asString();
    for (String ref : List.of(code, docId, saved.path("draft").path("id").asString())) {
      assertThat(send(37, "/solutions/check", Map.of("docId", ref, "verdict", "dung")).statusCode())
          .as(ref)
          .isEqualTo(404);
    }
    // phiên của người khác
    assertThat(send(37, "/sessions/" + id + "/save", Map.of()).statusCode()).isEqualTo(404);

    // "Dùng bài này" đề của mình: đề và lời giải như lúc chốt
    String reuse = open(36);
    JsonNode used = call(36, "/sessions/" + reuse + "/use", Map.of("itemCode", code));
    assertThat(used.path("draft").path("solution").asString())
        .isEqualTo(made.path("draft").path("solution").asString());
  }

  @Test
  @DisplayName("BE-5 · nạp kho lại không xoá bài và dạng giáo viên đã lưu")
  void reimportKeepsSavedProblems(@TempDir Path dir) throws Exception {
    String kho = open(38);
    String code = solvedItem();
    call(38, "/sessions/" + kho + "/use", Map.of("itemCode", code));
    save(38, kho, Map.of(), false);
    String id = withDraft(38, "Cho hình chóp giữ qua lần nạp. Tính thể tích khối chóp.");
    save(38, id, NEW_FORM, false);
    long pendingForms = rows("lego_form WHERE status = 'moi-cho-soat'");
    assertThat(pendingForms).isEqualTo(1);

    copyWithout(dir, code); // gói nạp mới bỏ đúng mục giáo viên đang tham chiếu
    assertThat(importer.run(dir).removed()).isEqualTo(1);
    assertThat(rows("lego_contribution")).isEqualTo(2);
    assertThat(rows("lego_form WHERE status = 'moi-cho-soat'")).isEqualTo(pendingForms);
    var mine = jdbc.sql("SELECT id FROM lego_contribution").query(UUID.class).list();
    for (UUID c : mine) {
      assertThat(item(38, "gv-" + c).path("stem").asString()).isNotBlank();
    }
    importer.run();
  }

  private void copyWithout(Path dir, String code) throws IOException {
    Path src = importer.dataPath();
    for (String sub : List.of("items", "final")) {
      Files.createDirectories(dir.resolve(sub));
      try (var files = Files.list(src.resolve(sub))) {
        for (Path f : files.toList()) {
          Files.write(
              dir.resolve(sub).resolve(f.getFileName()),
              Files.readAllLines(f).stream()
                  .filter(line -> !line.contains("\"" + code + "\""))
                  .toList());
        }
      }
    }
  }

  // ---------------------------------------------------------------- nhãn lời giải

  @Test
  @DisplayName(
      "BE-5 · người thứ 3 xác nhận mới đổi nhãn; bấm hai lần tính một; có báo sai thì không")
  void thirdTeacherChangesTheLabel() throws Exception {
    String code = solvedItem();
    assertThat(check(30, "itemCode", code, "dung").path("confirmed").asInt()).isEqualTo(1);
    JsonNode twice = check(30, "itemCode", code, "dung");
    assertThat(twice.path("confirmed").asInt()).isEqualTo(1);
    assertThat(twice.path("threshold").asInt()).isEqualTo(3);
    assertThat(check(31, "itemCode", code, "dung").path("source").asString()).isEqualTo("nguon");
    assertThat(item(31, code).path("confirmed").asInt()).isEqualTo(2);
    assertThat(check(32, "itemCode", code, "dung").path("source").asString())
        .isEqualTo("nguoi-dung");
    assertThat(item(33, code).path("solutionSource").asString()).isEqualTo("nguoi-dung");
    // nháp dùng bài này là CÙNG một bản
    String id = open(33);
    JsonNode used = call(33, "/sessions/" + id + "/use", Map.of("itemCode", code));
    assertThat(used.path("draft").path("solutionSource").asString()).isEqualTo("nguoi-dung");
    assertThat(used.path("draft").path("confirmed").asInt()).isEqualTo(3);

    // đủ người kiểm vẫn "Báo sai" được: về chờ kiểm lại, bộ đếm đếm lại từ sau lượt báo
    JsonNode wrong = check(34, "itemCode", code, "sai");
    assertThat(wrong.path("source").asString()).isEqualTo("nguon");
    assertThat(wrong.path("confirmed").asInt()).isZero();
    // BUG-LEGO-15: màn nhớ lượt của chính mình sau khi tải lại
    assertThat(item(34, code).path("myVerdict").asString()).isEqualTo("sai");
    // lượt "đúng" trước lần báo sai không còn tính: người đó được kiểm lại
    assertThat(item(30, code).path("myVerdict").isNull()).isTrue();
    assertThat(item(35, code).path("myVerdict").isNull()).isTrue();
    assertThat(ok(get(BASE + "/sessions/" + id, tk(33))).path("draft").path("myVerdict").isNull())
        .isTrue();
    assertThat(item(30, code).path("solutionSource").asString()).isEqualTo("nguon");
    assertThat(send(30, "/solutions/check", Map.of("itemCode", code, "verdict", "x")).statusCode())
        .isEqualTo(400);
  }

  @Test
  @DisplayName("BUG-LEGO-23 · một người báo sai thì ai xem cùng bản lời giải cũng thấy reported")
  void anyReportIsVisibleToEveryone() throws Exception {
    String code = solvedItem();
    assertThat(item(31, code).path("reported").asBoolean(true)).isFalse();
    assertThat(check(30, "itemCode", code, "dung").path("reported").asBoolean(true)).isFalse();
    assertThat(check(32, "itemCode", code, "sai").path("reported").asBoolean()).isTrue();
    assertThat(item(31, code).path("reported").asBoolean()).isTrue();
    String id = open(33);
    JsonNode used = call(33, "/sessions/" + id + "/use", Map.of("itemCode", code));
    assertThat(used.path("draft").path("reported").asBoolean()).isTrue();
    assertThat(used.path("draft").path("myVerdict").isNull()).isTrue();
    // một người báo đổi ý chưa đủ: cần đủ ngưỡng lượt "đúng" sau lần báo sai gần nhất
    assertThat(check(32, "itemCode", code, "dung").path("reported").asBoolean()).isTrue();
    assertThat(item(31, code).path("reported").asBoolean()).isTrue();
  }

  @Test
  @DisplayName(
      "K-GEODEMO6 · đủ ngưỡng lượt đúng SAU lần báo sai gần nhất thì hết cờ; đếm không vượt ngưỡng")
  void enoughConfirmationsAfterTheReportClearIt() throws Exception {
    String code = solvedItem();
    for (int tc : new int[] {30, 31, 32, 33}) {
      assertThat(check(tc, "itemCode", code, "dung").path("confirmed").asInt())
          .isLessThanOrEqualTo(3);
    }
    assertThat(item(30, code).path("confirmed").asInt()).isEqualTo(3); // BUG-LEGO-28: không "4/3"
    check(34, "itemCode", code, "sai");
    check(30, "itemCode", code, "dung");
    JsonNode two = check(31, "itemCode", code, "dung");
    assertThat(two.path("reported").asBoolean()).isTrue();
    assertThat(two.path("confirmed").asInt()).isEqualTo(2);
    assertThat(two.path("source").asString()).isEqualTo("nguon");
    // lần báo sai mới đặt lại mốc đếm
    assertThat(check(35, "itemCode", code, "sai").path("confirmed").asInt()).isZero();
    check(30, "itemCode", code, "dung");
    check(31, "itemCode", code, "dung");
    JsonNode cleared = check(32, "itemCode", code, "dung");
    assertThat(cleared.path("reported").asBoolean(true)).isFalse();
    assertThat(cleared.path("confirmed").asInt()).isEqualTo(3);
    assertThat(cleared.path("source").asString()).isEqualTo("nguoi-dung");
    assertThat(check(33, "itemCode", code, "dung").path("confirmed").asInt()).isEqualTo(3);
    // lượt báo đã được giải quyết: người báo không còn bị khoá nút
    assertThat(item(34, code).path("myVerdict").isNull()).isTrue();
    assertThat(rows("lego_solution_check WHERE reported_at IS NOT NULL"))
        .isEqualTo(2); // giữ lịch sử
  }

  @Test
  @DisplayName("K-GEODEMO6 · lời giải soạn lại thành bản mới: đếm từ 0, không mang cờ báo sai sang")
  void newSolutionVersionStartsClean() throws Exception {
    String code = unsolvedItem();
    makeSolvable(code);
    call(30, "/items/" + code + "/solve", Map.of());
    check(30, "itemCode", code, "dung");
    check(31, "itemCode", code, "sai");
    jdbc.sql("UPDATE lego_ai_solution SET solution = solution || ' (bản sửa)'").update();
    JsonNode fresh = item(31, code);
    assertThat(fresh.path("confirmed").asInt()).isZero();
    assertThat(fresh.path("reported").asBoolean(true)).isFalse();
    assertThat(fresh.path("myVerdict").isNull()).isTrue();
  }

  @Test
  @DisplayName("BE-5 · bài kho chưa có lời giải: sinh một lần, mọi người kiểm cùng một bản")
  void generatedSolutionIsShared() throws Exception {
    String code =
        jdbc.sql(
                "SELECT code FROM lego_item WHERE status = 'chot' AND solution_source = 'ai'"
                    + " ORDER BY code LIMIT 1")
            .query(String.class)
            .single();
    makeSolvable(code);
    assertThat(item(30, code).path("solution").isNull()).isTrue();
    assertThat(
            send(30, "/solutions/check", Map.of("itemCode", code, "verdict", "dung")).statusCode())
        .isEqualTo(409);
    JsonNode made = call(30, "/items/" + code + "/solve", Map.of());
    assertThat(made.path("solutionSource").asString()).isEqualTo("ai");
    assertThat(item(31, code).path("solution").asString())
        .isEqualTo(made.path("solution").asString());
    for (int tc : new int[] {30, 31, 32}) {
      check(tc, "itemCode", code, "dung");
    }
    assertThat(item(30, code).path("solutionSource").asString()).isEqualTo("nguoi-dung");
  }

  @Test
  @DisplayName("BE-5 · nháp chưa lưu kiểm bằng draft.id, thẻ đã lưu bằng docId: cùng một lượt")
  void draftAndSavedDocShareTheVote() throws Exception {
    String id = open(39);
    say(39, id, EXAMPLE);
    JsonNode made = act(39, id, "create");
    String draftId = made.path("draft").path("id").asString();
    assertThat(check(39, "docId", draftId, "dung").path("confirmed").asInt()).isEqualTo(1);
    String docId = save(39, id, layersOf(made), false).path("saved").path("docId").asString();
    assertThat(check(39, "docId", docId, "dung").path("confirmed").asInt()).isEqualTo(1);
    assertThat(ok(get(BASE + "/sessions/" + id, tk(39))).path("draft").path("confirmed").asInt())
        .isEqualTo(1);
  }

  // ---------------------------------------------------------------- lỗi RUN-LEGO-R1

  @Test
  @DisplayName("BUG-LEGO-01 · AI không soạn được thì không ghi gì, báo lỗi thử lại được")
  void failedSolveStoresNothing() throws Exception {
    String code = unsolvedItem();
    var failed = send(30, "/items/" + code + "/solve", Map.of());
    assertThat(failed.statusCode()).isEqualTo(503);
    assertThat(failed.body()).contains("AI giả lập không có lời giải mẫu");
    assertThat(rows("lego_ai_solution")).isZero();
    assertThat(item(31, code).path("solution").isNull()).isTrue();

    makeSolvable(code); // lượt sau AI soạn được
    JsonNode made = call(30, "/items/" + code + "/solve", Map.of());
    assertThat(made.path("solution").asString()).isNotBlank().doesNotContain("Chưa soạn được");
    assertThat(rows("lego_ai_solution")).isEqualTo(1);
  }

  /** AI giả cho bốn bước: đề hộp chữ nhật dựng bằng bộ dựng của engine, lời giải tùy ca. */
  private void boxAi(String solveReply) {
    pipeline.overrideForTest(
        null,
        q ->
            new AiResponse(
                switch (q.task()) {
                  case "draft_read" -> "{\"kind\":\"space\"}";
                  case "draft_build" ->
                      """
                      {"figure":{"space":{"solid":"box","template":"box",
                      "params":{"a":"a","b":"a√2","c":"a"},"unit":"a","chips":[],"hidden":[],
                      "asked":[{"name":"AC","kind":"length","points":["A","C"]},
                      {"name":"g","kind":"angle_line_plane","points":["A′","C","A","B","C"]}]}}}
                      """;
                  default -> solveReply;
                },
                "gia",
                1));
  }

  private static final String BOX =
      "Cho hình hộp chữ nhật ABCD.A′B′C′D′ có AB = a, AD = a√2, AA′ = a. a) Tính AC. "
          + "b) Tính góc giữa A′C và (ABCD).";

  @Test
  @DisplayName("K-GEOUX27 · đề nhiều ý: máy đối chiếu ý cuối, đáp số đủ ý theo AI")
  void engineConfirmsTheLastPart() throws Exception {
    boxAi(
        "{\"steps\":[\"AC = a√3.\",\"tan A′CA = AA′ / AC = a / (a√3), góc A′CA = 30°.\","
            + "\"Vậy góc giữa A′C và (ABCD) = 30°.\"],\"answer\":\"a) a√3; b) 30°\"}");
    String id = withDraft(30, BOX);
    JsonNode d = act(30, id, "solve").path("draft");
    assertThat(d.path("answer").asString()).isEqualTo("a) a√3; b) 30°");
    assertThat(d.path("machine").asString()).isEqualTo("ok");
  }

  @Test
  @DisplayName("K-GEOUX27 · AI chỉ trả câu báo thất bại: không gắn làm lời giải, báo lỗi")
  void brokenDraftSolutionIsNotAttached() throws Exception {
    boxAi("{\"steps\":[\"Chưa soạn được lời giải cho đề này.\"]}");
    String id = withDraft(31, BOX);
    assertThat(send(31, "/sessions/" + id + "/solve", Map.of()).statusCode()).isEqualTo(503);
    assertThat(ok(get(BASE + "/sessions/" + id, tk(31))).path("draft").path("solution").isNull())
        .isTrue();
  }

  @Test
  @DisplayName("BUG-LEGO-01 · bảng lời giải dùng chung không nhận bản rỗng hay câu báo thất bại")
  void brokenSharedSolutionIsRejected() {
    for (String broken :
        List.of("", "  \n ", "Chưa soạn được lời giải cho đề này.", "Máy chưa có dạng hình này.")) {
      assertThatThrownBy(() ->
              jdbc.sql(
                      "INSERT INTO lego_ai_solution (item_code, statement_key, solution)"
                          + " VALUES ('x', 'k', :s)")
                  .param("s", broken)
                  .update())
          .as(broken)
          .hasMessageContaining("lego_ai_solution_usable_ck");
    }
  }

  @Test
  @DisplayName("BUG-LEGO-02 · thêm ý thể tích: đáp số đủ ý, lời giải không còn câu kết thừa")
  void appendedPartHasItsAnswer() throws Exception {
    String id = open(30);
    say(30, id, EXAMPLE);
    act(30, id, "create");
    say(30, id, "thêm câu tính thể tích");
    JsonNode d = act(30, id, "accept").path("draft");
    assertThat(d.path("answer").asString()).contains("60°").contains("a³/8");
    assertThat(d.path("solution").asString()).endsWith("a³/8.");

    JsonNode p = say(30, id, "đổi SA = a/2").path("draft").path("proposal");
    assertThat(p.path("warning").isNull()).as(p.toString()).isTrue();
    d = act(30, id, "accept").path("draft");
    assertThat(d.path("answer").asString()).contains("45°").contains("a³√3/24");
    assertThat(d.path("solution").asString()).endsWith("a³√3/24.");
  }

  @Test
  @DisplayName("BUG-LEGO-02 · đề xuất có đáp số thiếu ý thì cảnh báo, vẫn nhận được")
  void missingAnswerIsWarned() throws Exception {
    String id = open(31);
    say(31, id, EXAMPLE);
    act(31, id, "create");
    say(31, id, "thêm câu tính khoảng cách");
    act(31, id, "accept");
    // bộ giả lập chỉ tính lại góc, không có khoảng cách
    JsonNode p = say(31, id, "đổi SA = a/2").path("draft").path("proposal");
    assertThat(p.path("warning").asString()).contains("thiếu");
    assertThat(act(31, id, "accept").path("draft").path("answer").asString()).isEqualTo("45°");
  }

  @Test
  @DisplayName(
      "BUG-LEGO-05 · tạo mới ở phiên mới ra nháp sạch: không đề xuất chờ, không hoàn tác cũ")
  void newSessionStartsClean() throws Exception {
    String old = open(32);
    say(32, old, EXAMPLE);
    String draftText = act(32, old, "create").path("draft").path("stem").asString();
    say(32, old, "thêm câu tính thể tích");
    act(32, old, "accept");
    act(32, old, "undo");
    say(32, old, "thêm câu tính thể tích"); // bỏ dở

    String id = open(32);
    say(32, id, EXAMPLE);
    JsonNode s = act(32, id, "create");
    assertThat(s.path("draft").path("stem").asString()).isEqualTo(draftText);
    assertThat(s.path("draft").path("proposal").isNull()).as(s.toString()).isTrue();
    assertThat(s.path("messages").size()).isEqualTo(2);
    assertThat(send(32, "/sessions/" + id + "/undo", Map.of()).statusCode()).isEqualTo(409);
    assertThat(save(32, id, layersOf(s), false).path("saved").isNull()).isFalse();
  }

  @Test
  @DisplayName("BUG-LEGO-08, 11 · trùng y hệt: hỏi trước; 'vẫn lưu' báo đúng lý do")
  void exactDuplicateAsksFirst() throws Exception {
    String text = "Cho hình chóp chốt trùng y hệt. Tính thể tích khối chóp.";
    JsonNode first = save(33, withDraft(33, text), NEW_FORM, false).path("saved");

    String second = withDraft(33, text);
    JsonNode asked = save(33, second, NEW_FORM, false);
    assertThat(asked.path("saved").isNull()).as(asked.toString()).isTrue();
    assertThat(asked.path("duplicate").path("code").asString()).startsWith("gv-");

    // BUG-LEGO-11: "Vẫn lưu" khi trùng y hệt không thêm được bản: báo đúng lý do
    assertThat(asked.path("duplicate").path("exact").asBoolean()).isTrue();
    var forced =
        send(33, "/sessions/" + second + "/save", Map.of("layers", NEW_FORM, "force", true));
    assertThat(forced.statusCode()).isEqualTo(409);
    assertThat(forced.body()).contains("trùng y hệt");
    assertThat(rows("lego_contribution")).isEqualTo(1);

    // chọn "Dùng bài đã có" rồi chốt thì không hỏi lại
    String third = withDraft(33, text);
    String code = asked.path("duplicate").path("code").asString();
    call(33, "/sessions/" + third + "/use", Map.of("itemCode", code));
    JsonNode used = save(33, third, NEW_FORM, false);
    assertThat(used.path("duplicate").isNull()).isTrue();
    assertThat(used.path("saved").path("added").asBoolean()).isFalse();
  }

  // ---------------------------------------------------------------- lỗi RUN-LEGO-R2

  @Test
  @DisplayName(
      "BUG-LEGO-14 · Nhận đề xuất mà soạn lại hỏng: giữ lời giải cũ có cờ, báo và thử lại được")
  void failedRebuildKeepsTheOldSolution() throws Exception {
    String id = open(33);
    JsonNode used = call(33, "/sessions/" + id + "/use", Map.of("itemCode", solvedItem()));
    String old = used.path("draft").path("solution").asString();
    say(33, id, "thêm câu tính thể tích");
    JsonNode s = act(33, id, "accept");
    JsonNode d = s.path("draft");
    assertThat(d.path("solution").isNull()).as(d.toString()).isTrue();
    assertThat(d.path("solutionStale").asBoolean()).isTrue();
    assertThat(d.path("staleSolution").asString()).isEqualTo(old);
    assertThat(d.path("machineNote").asString()).contains("chưa cập nhật theo đề mới");
    assertThat(s.path("refusal").asString()).contains("chưa soạn lại được lời giải");
    // tải lại vẫn còn; nhận thêm một đề xuất nữa cũng không mất
    assertThat(
            ok(get(BASE + "/sessions/" + id, tk(33)))
                .path("draft")
                .path("staleSolution")
                .asString())
        .isEqualTo(old);
    say(33, id, "thêm câu tính khoảng cách");
    assertThat(act(33, id, "accept").path("draft").path("staleSolution").asString()).isEqualTo(old);
    act(33, id, "undo");
    d = act(33, id, "undo").path("draft");
    assertThat(d.path("solution").asString()).isEqualTo(old);
    assertThat(d.path("solutionStale").asBoolean()).isFalse();
  }

  @Test
  @DisplayName(
      "BUG-LEGO-14 · tạo lại đúng đề đó mà soạn lời giải hỏng: không ghi đè lời giải đã có")
  void failedRecreateKeepsTheSolution() throws Exception {
    String id = open(39);
    say(39, id, EXAMPLE);
    String first = act(39, id, "create").path("draft").path("solution").asString();
    assertThat(first).isNotBlank();
    boxAi("không phải JSON");
    assertThat(act(39, id, "create").path("draft").path("solution").asString()).isEqualTo(first);
  }

  @Test
  @DisplayName("K-GEOUX33 · đề đã lưu dài hơn 2.000 ký tự: 'Dùng bài này' chạy được")
  void longSavedStatementCanBeReused() throws Exception {
    String id = withDraft(33, "Cho hình chóp dài. Tính thể tích khối chóp.");
    JsonNode saved = save(33, id, NEW_FORM, false);
    assertThat(saved.path("saved").isNull()).isFalse();
    String longText = "Cho hình chóp S.ABC. " + "Dữ kiện dài. ".repeat(200);
    jdbc.sql("UPDATE lego_contribution SET statement = :s").param("s", longText).update();
    String code = "gv-" + jdbc.sql("SELECT id FROM lego_contribution").query(UUID.class).single();
    JsonNode s = call(33, "/sessions/" + open(33) + "/use", Map.of("itemCode", code));
    assertThat(s.path("draft").path("stem").asString()).hasSizeGreaterThan(2000);
    String draft = s.path("draft").path("id").asString();
    assertThat(ok(get(DRAFTS + "/" + draft, tk(33))).path("maxChars").asInt()).isEqualTo(4000);
  }

  // ---------------------------------------------------------------- thêm / bỏ ý

  @Test
  @DisplayName("BE-5 · thêm ý → Nhận → đề có ý mới; bỏ ý → cảnh báo; hoàn tác; chờ đề xuất thì 409")
  void appendAndRemoveParts() throws Exception {
    String id =
        withDraft(
            30,
            "Cho hình chóp S.ABC có SA vuông góc đáy.\na) Chứng minh BC vuông góc SA.\n"
                + "b) Tính góc giữa SB và đáy.");
    JsonNode s = say(30, id, "thêm ý tính thể tích");
    assertThat(s.path("draft").path("proposal").path("target").asString()).isEqualTo("append");
    assertThat(send(30, "/sessions/" + id + "/save", Map.of()).statusCode()).isEqualTo(409);
    s = act(30, id, "accept");
    assertThat(s.path("draft").path("parts").size()).isEqualTo(3);
    assertThat(s.path("draft").path("parts").get(2).asString()).startsWith("c) Tính thể tích");
    s = say(30, id, "bỏ ý a");
    assertThat(s.path("draft").path("proposal").path("target").asString()).isEqualTo("remove");
    assertThat(s.path("draft").path("proposal").path("warning").asString()).isNotBlank();
    s = act(30, id, "accept");
    assertThat(s.path("draft").path("parts").size()).isEqualTo(2);
    s = act(30, id, "undo");
    assertThat(s.path("draft").path("parts").size()).isEqualTo(3);

    // lưu rồi sửa đề: thẻ "đã lưu" không còn đúng cho đề mới, hoàn tác thì hiện lại
    assertThat(save(30, id, NEW_FORM, false).path("saved").isNull()).isFalse();
    say(30, id, "bỏ ý b");
    assertThat(act(30, id, "accept").path("saved").isNull()).isTrue();
    assertThat(act(30, id, "undo").path("saved").isNull()).isFalse();
  }

  // ---------------------------------------------------------------- nhãn và quyền

  @Test
  @DisplayName("BE-5 · nhãn lạ bị chặn; mục mới do giáo viên đặt tên ở trạng thái chờ soát")
  void labelsAreRechecked() throws Exception {
    String id = withDraft(31, "Cho hình lạ cần nút mới. Tính thể tích khối đó.");
    assertThat(
            send(31, "/sessions/" + id + "/save", Map.of("layers", Map.of("H", "H.KHONG-CO")))
                .statusCode())
        .isEqualTo(400);
    assertThat(send(31, "/sessions/" + id + "/save", Map.of("layers", Map.of())).statusCode())
        .isEqualTo(400);
    JsonNode s =
        call(
            31,
            "/sessions/" + id + "/save",
            Map.of(
                "layers", Map.of("H", "H.CHOP.TG"),
                "newNodes", List.of(Map.of("facet", "D", "name", "Tam giác tù"))));
    assertThat(s.path("saved").path("form").path("name").asString()).contains("đáy tam giác tù");
    assertThat(rows("lego_node WHERE status = 'moi-cho-soat' AND proposed_org = '" + ORG + "'"))
        .isEqualTo(1);
    // học sinh bị chặn
    assertThat(
            postJson(
                    BASE + "/solutions/check",
                    token(ORG, teacher(31), Role.STUDENT),
                    "{\"itemCode\":\"x\",\"verdict\":\"dung\"}")
                .statusCode())
        .isEqualTo(403);
  }

  @Test
  @DisplayName(
      "BE-5 · vai geo_app: thêm được dạng / đề lưu, không sửa không xoá, không đọc lời giải AI")
  void appRoleHasMinimalRights() throws SQLException {
    try (Connection c = dataSource.getConnection();
        Statement s = c.createStatement()) {
      c.setAutoCommit(false);
      s.execute("SET LOCAL ROLE geo_app");
      s.execute(
          "INSERT INTO lego_form (id, h, status) VALUES (gen_random_uuid(), 'H.THU', 'moi-cho-soat')");
      s.execute(
          "INSERT INTO lego_ai_solution (item_code, statement_key, solution) VALUES ('t', 'k', 's')"
              + " ON CONFLICT (item_code, statement_key) DO NOTHING");
      s.execute("SELECT count(*) FROM lego_contribution");
      s.execute("SELECT count(*) FROM lego_solution_check");
      for (String denied :
          List.of(
              "SELECT solution FROM lego_ai_solution",
              "UPDATE lego_contribution SET status = 'da-soat'",
              "DELETE FROM lego_contribution",
              "DELETE FROM lego_solution_check",
              "UPDATE lego_form SET status = 'chot'",
              "DELETE FROM lego_node")) {
        Savepoint p = c.setSavepoint();
        String state = null;
        try {
          s.execute(denied);
        } catch (SQLException e) {
          state = e.getSQLState();
        }
        c.rollback(p);
        assertThat(state).as(denied).isEqualTo("42501");
      }
      c.rollback();
    }
  }
}
