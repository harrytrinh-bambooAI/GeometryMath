package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import vn.geo.server.common.security.Role;
import vn.geo.server.content.draft.DraftS2E3TestImages;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * PO-110 (chín ví dụ nghiệm thu, ở mức API) và PO-111 ({@code aiComposed}). Đề và nhãn là bản sao
 * kho thật; tag lớp do ca tự đặt (mặt cầu ngoại / nội tiếp, tròn xoay, Oxyz là 12; còn lại 11) nên
 * không phụ thuộc số bài hay bản vá của GRADE.jsonl.
 */
class LegoGradeIT extends AbstractE1IT {

  private static final UUID ORG = UUID.fromString("00000000-0000-7000-8002-000000840001");
  private static final String BASE = "/api/v1/teacher/lego";
  private static final String DRAFTS = "/api/v1/teacher/problem-drafts";
  private static final String EXAMPLE =
      "Hình chóp S.ABC, đáy tam giác cân, SA ⊥ (ABC). H là trung điểm SB, K là trung điểm SC. "
          + "Tính góc giữa (AHK) và (ABC).";
  private static final String NO_TEN =
      "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.";
  private static final String MC = "mặt cầu ngoại tiếp hình chóp, khối 11";

  @Autowired LegoImportService importer;
  @Autowired JdbcClient jdbc;
  @TempDir Path dir;
  private final HttpClient http = HttpClient.newHttpClient();

  @BeforeEach
  void catalog() throws IOException {
    Path src = importer.dataPath();
    for (String sub : List.of("items", "final")) {
      Files.createDirectories(dir.resolve(sub));
      try (var files = Files.list(src.resolve(sub))) {
        for (Path f : files.toList()) {
          Files.copy(f, dir.resolve(sub).resolve(f.getFileName()));
        }
      }
    }
    importer.run(dir);
    StringBuilder grades = new StringBuilder();
    jdbc.sql(
            "SELECT code, labels->>'M' IN ('M.TRON-XOAY', 'M.OXYZ') OR labels::text LIKE '%C.MC%'"
                + " FROM lego_item")
        .query((rs, i) ->
            grades
                .append("{\"id\":\"")
                .append(rs.getString(1))
                .append("\",\"grades\":[")
                .append(rs.getBoolean(2) ? "12" : "11")
                .append("],\"gradesLegacy\":")
                .append(rs.getBoolean(2))
                .append("}\n"))
        .list();
    Files.createDirectories(dir.resolve("grade"));
    Files.writeString(dir.resolve("grade/GRADE.jsonl"), grades);
    assertThat(importer.run(dir).gradesRejected()).isEmpty();
  }

  @AfterEach
  void restore() throws Exception {
    jdbc.sql("DELETE FROM lego_item_grade").update();
    post("/test-hooks/ai/reset", null, "{}");
  }

  // ---------------------------------------------------------------- PO-110

  @Test
  @DisplayName("PO-110 vd 1, 6 · chỉ gõ 'lớp 11': thẻ, câu hỏi tiếp; gõ 'lớp 12' thì thay")
  void onlyGradeThenReplaced() throws Exception {
    String id = open(21);
    JsonNode s = say(21, id, "lớp 11");
    assertThat(code(s, "G")).isEqualTo("G.11");
    assertThat(lastMessage(s)).doesNotContain("Tôi chưa nhận ra");
    assertThat(s.path("next").path("facet").asString()).isEqualTo("H");
    assertThat(s.path("gradeOptions").size()).isZero();
    for (JsonNode option : s.path("next").path("options")) {
      JsonNode picked = layers(21, id, Map.of("H", option.path("code").asString(), "G", "G.11"));
      assertThat(picked.path("gradeEmpty").isNull()).as(option.toString()).isTrue();
    }

    // bấm nút đổi lớp rồi gõ lớp khác: chữ gõ sau thay nút
    layers(21, id, Map.of("G", "G.12"));
    s = say(21, id, "toán 11");
    assertThat(code(s, "G")).isEqualTo("G.11");
    s = say(21, id, "lớp 12");
    assertThat(code(s, "G")).isEqualTo("G.12");
    assertThat(s.path("layers").toString()).doesNotContain("G.11\",\"name\":\"Lớp 11\",\"by\"");
  }

  @Test
  @DisplayName("PO-110 vd 2, 3 · gợi ý chỉ còn lớp đã chọn; lựa chọn không có mục 0 bài")
  void hardFilter() throws Exception {
    String id = open(22);
    JsonNode s = say(22, id, "thể tích khối chóp lớp 11");
    assertThat(code(s, "G")).isEqualTo("G.11");
    assertThat(code(s, "C")).isNotNull();
    assertAllGrade(s, 11);
    // "bài khác" và bậc lùi (khác đáy, khác quan hệ) cũng không nới lớp
    assertAllGrade(say(22, id, "bài khác"), 11);

    String other = open(23);
    say(23, other, "thể tích khối chóp");
    s = say(23, other, "toán 12");
    assertThat(code(s, "G")).isEqualTo("G.12");
    for (JsonNode layer : s.path("layers")) {
      String facet = layer.path("facet").asString();
      if (!"C".equals(facet)) {
        continue;
      }
      for (JsonNode choice : layer.path("choices")) {
        if (choice.path("code").asString().equals(layer.path("code").asString())) {
          continue;
        }
        JsonNode picked =
            layers(
                23,
                other,
                Map.of("H", code(s, "H"), "C", choice.path("code").asString(), "G", "G.12"));
        assertAllGrade(picked, 12);
      }
    }
  }

  @Test
  @DisplayName(
      "PO-110 vd 4, 5 · 0 bài: giữ thẻ, câu và ba nút; bỏ lọc thì thấy bài chương trình cũ")
  void emptyThenUnfiltered() throws Exception {
    String id = open(24);
    JsonNode s = say(24, id, MC);
    assertThat(code(s, "G")).isEqualTo("G.11");
    assertThat(s.path("suggestions").size()).isZero();
    assertThat(s.path("gradeEmpty").path("grade").asInt()).isEqualTo(11);
    assertThat(s.path("gradeEmpty").path("message").asString())
        .isEqualTo("Chưa có bài lớp 11 khớp các điều kiện này.");
    assertThat(s.path("gradeEmpty").path("actions").toString())
        .isEqualTo("[\"bo-loc-lop\",\"doi-dieu-kien\",\"tao-moi\"]");
    assertThat(lastMessage(s)).isEqualTo("Chưa có bài lớp 11 khớp các điều kiện này.");

    Map<String, String> kept = new java.util.LinkedHashMap<>();
    s.path("layers")
        .forEach(l -> {
          if (!"G".equals(l.path("facet").asString())) {
            kept.put(l.path("facet").asString(), l.path("code").asString());
          }
        });
    JsonNode open = layers(24, id, kept);
    assertThat(code(open, "G")).isNull();
    assertThat(open.path("gradeEmpty").isNull()).isTrue();
    assertThat(open.path("suggestions").size()).isPositive();
    assertThat(open.path("suggestions").get(0).path("grades").get(0).asInt()).isEqualTo(12);
    assertThat(open.path("suggestions").get(0).path("gradesLegacy").asBoolean()).isTrue();
    kept.forEach((f, v) -> assertThat(code(open, f)).isEqualTo(v));
    assertThat(open.path("gradeOptions").toString()).contains("G.12").doesNotContain("G.11");
  }

  @Test
  @DisplayName(
      "PO-110 vd 7, 8 · 'lớp 10' chỉ trả một dòng; cả 11 và 12 thì bỏ lọc; số đo không tính")
  void notAGrade() throws Exception {
    String id = open(25);
    JsonNode before = say(25, id, "thể tích khối chóp");
    JsonNode s = say(25, id, "lớp 10");
    assertThat(lastMessage(s))
        .isEqualTo("Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.");
    assertThat(code(s, "G")).isNull();
    assertThat(s.path("layers")).isEqualTo(before.path("layers"));
    assertThat(s.path("suggestions")).isEqualTo(before.path("suggestions"));

    assertThat(code(say(25, id, "lớp 11"), "G")).isEqualTo("G.11");
    assertThat(code(say(25, id, "lớp 11 và 12"), "G")).isNull();

    s = say(25, open(25), "hình chóp đáy hình vuông cạnh 12");
    assertThat(code(s, "D")).isEqualTo("D.TUG.VUONG");
    assertThat(code(s, "G")).isNull();
    assertThat(s.path("gradeOptions").size()).isEqualTo(2);
  }

  @Test
  @DisplayName(
      "PO-110 vd 9 · bài AI tạo lúc đang lọc: lớp tính từ nhãn của nó, tìm lớp khác không ra")
  void savedProblemGetsItsOwnGrade() throws Exception {
    String id = open(26);
    say(26, id, EXAMPLE);
    say(26, id, "lớp 11");
    JsonNode made = act(26, id, "create");
    assertThat(made.path("draft").path("aiComposed").asBoolean()).isTrue();
    String code = saveOwn(26, id, made);

    JsonNode item = item(26, code);
    assertThat(item.path("grades").toString()).isEqualTo("[11]");
    assertThat(item.path("gradesLegacy").asBoolean(true)).isFalse();
    assertThat(codes(say(26, open(26), "góc giữa hai mặt phẳng lớp 11"))).contains(code);
    assertThat(codes(say(26, open(26), "góc giữa hai mặt phẳng lớp 12"))).doesNotContain(code);
  }

  // ---------------------------------------------------------------- PO-116 và bản soát mã S4

  @Test
  @DisplayName(
      "CR-S4-01 · bấm nút lớp, 'Bỏ lọc lớp': câu đang hỏi còn nguyên, không tính đã trả lời")
  void gradeButtonKeepsQuestion() throws Exception {
    String id = open(31);
    JsonNode s = say(31, id, "hình chóp");
    String facet = s.path("next").path("facet").asString();
    Map<String, String> held = shown(s);
    Map<String, String> filtered = new java.util.LinkedHashMap<>(held);
    filtered.put("G", "G.11");
    assertThat(layers(31, id, filtered).path("next").path("facet").asString()).isEqualTo(facet);
    assertThat(layers(31, id, held).path("next").path("facet").asString()).isEqualTo(facet);
    assertThat(s.path("gradeNotice").isNull()).isTrue();
  }

  @Test
  @DisplayName("PO-116 điểm 1 · bỏ lọc và phủ định lớp")
  void negatedGrade() throws Exception {
    String id = open(32);
    JsonNode s = say(32, id, "thể tích khối chóp, không lấy bài lớp 12");
    assertThat(code(s, "G")).isEqualTo("G.11");
    assertThat(code(s, "C")).isNotNull();
    assertAllGrade(s, 11);
    assertThat(code(say(32, id, "trừ lớp 11"), "G")).isEqualTo("G.12");
    assertThat(code(say(32, id, "không phải lớp 11 mà lớp 12"), "G")).isEqualTo("G.12");
    assertThat(code(say(32, id, "không lấy lớp 10"), "G")).isEqualTo("G.12");
    s = say(32, id, "bỏ lọc lớp 12");
    assertThat(code(s, "G")).isNull();
    assertThat(code(s, "C")).isNotNull();
    say(32, id, "lớp 11");
    assertThat(code(say(32, id, "không lấy lớp 11 và 12"), "G")).isNull();

    s = say(32, open(32), "bỏ lọc lớp");
    assertThat(lastMessage(s)).doesNotContain("Tôi chưa nhận ra");
    assertThat(s.path("gradeNotice").asString()).isEqualTo(lastMessage(s));
  }

  @Test
  @DisplayName("PO-116 điểm 2, PO-115 điểm 3 · tin đầu 'lớp 11 và 12', 'lớp 10': có gradeNotice")
  void gradeNotice() throws Exception {
    String both = "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.";
    String ten = "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.";
    String id = open(33);
    JsonNode s = say(33, id, "lớp 11 và 12");
    assertThat(s.path("gradeNotice").asString()).isEqualTo(both);
    assertThat(lastMessage(s)).startsWith(both + " ").doesNotContain("Tôi chưa nhận ra");
    assertThat(code(s, "G")).isNull();
    assertThat(s.path("next").path("facet").asString()).isEqualTo("H");
    assertThat(ok(get(BASE + "/sessions/" + id, tk(33))).path("gradeNotice").isNull()).isTrue();
    assertThat(say(33, id, "hình chóp").path("gradeNotice").isNull()).isTrue();

    s = say(33, open(33), "lớp 10");
    assertThat(s.path("gradeNotice").asString()).isEqualTo(ten);
    assertThat(lastMessage(s)).isEqualTo(ten);
    assertThat(s.path("layers").size()).isZero();
  }

  @Test
  @DisplayName(
      "CR-S4-12, NG-1 · đang ở trang 2 gõ 'lớp 10.', 'tìm bài lớp 10': danh sách giữ nguyên")
  void gradeTenKeepsPage() throws Exception {
    String id = open(34);
    say(34, id, "thể tích khối chóp");
    JsonNode before = say(34, id, "bài khác");
    for (String text : List.of("lớp 10", "lớp 10.", "tìm bài lớp 10")) {
      JsonNode s = say(34, id, text);
      assertThat(s.path("suggestions")).as(text).isEqualTo(before.path("suggestions"));
      assertThat(s.path("layers")).as(text).isEqualTo(before.path("layers"));
    }
  }

  @Test
  @DisplayName("CR-S4-05 a b · bài không có lớp bị loại; bậc lùi vẫn lọc lớp")
  void noGradeExcludedAndFallbackFiltered() throws Exception {
    String query = EXAMPLE + " lớp 11";
    JsonNode s = say(35, open(35), query);
    assertThat(s.path("suggestions").findValuesAsString("tier")).contains("2");
    List<String> first = codes(s);
    String none = first.get(0);
    List<String> moved = first.subList(1, 1 + first.size() / 2);
    Path file = dir.resolve("grade/GRADE.jsonl");
    var lines = new ArrayList<String>();
    for (String line : Files.readAllLines(file)) {
      String id = mapper.readTree(line).path("id").asString();
      if (id.equals(none)) {
        line = "{\"id\":\"" + id + "\",\"grades\":[],\"gradesLegacy\":false}";
      } else if (moved.contains(id)) {
        line = "{\"id\":\"" + id + "\",\"grades\":[12],\"gradesLegacy\":false}";
      }
      lines.add(line);
    }
    Files.write(file, lines);
    assertThat(importer.run(dir).gradesRejected()).isEmpty();

    String id = open(35);
    s = say(35, id, query);
    assertAllGrade(s, 11);
    assertThat(codes(s)).doesNotContain(none).doesNotContainAnyElementsOf(moved);
  }

  @Test
  @DisplayName("CR-S4-13 · hai nút lớp đếm cả bài tự lưu")
  void gradeOptionsCountOwn() throws Exception {
    String id = open(36);
    say(36, id, EXAMPLE);
    saveOwn(36, id, act(36, id, "create"));
    Path file = dir.resolve("grade/GRADE.jsonl");
    Files.writeString(file, Files.readString(file).replace("\"grades\":[11]", "\"grades\":[12]"));
    assertThat(importer.run(dir).gradesRejected()).isEmpty();

    String other = open(36);
    JsonNode s = say(36, other, "góc giữa hai mặt phẳng");
    assertThat(s.path("gradeOptions").toString()).contains("G.11");
    Map<String, String> picked = shown(s);
    picked.put("G", "G.11");
    assertThat(codes(layers(36, other, picked))).isNotEmpty().allMatch(c -> c.startsWith("gv-"));
  }

  // ---------------------------------------------------------------- PO-111

  @Test
  @DisplayName(
      "PO-114 điểm 1, PO-115 điểm 2 · nhận nguyên văn giữ true; sửa tay rồi nhận false, hoàn tác true")
  void composedByAi() throws Exception {
    String id = open(27);
    say(27, id, EXAMPLE);
    JsonNode s = act(27, id, "create");
    assertThat(composed(s)).isTrue();
    String code = saveOwn(27, id, s);
    assertThat(item(27, code).path("aiComposed").asBoolean()).isTrue();
    assertThat(composed(call(27, "/sessions/" + open(27) + "/use", Map.of("itemCode", code))))
        .isTrue();

    say(27, id, "đổi SA = a/2");
    s = act(27, id, "accept");
    assertThat(composed(s)).as("nhận nguyên văn").isTrue();
    assertThat(item(27, saveOwn(27, id, s)).path("aiComposed").asBoolean()).isTrue();
    assertThat(composed(act(27, id, "undo"))).as("hoàn tác bản nhận nguyên văn").isTrue();

    say(27, id, "đổi SA = a/2");
    JsonNode edited = call(27, "/sessions/" + id + "/accept", Map.of("after", "SA = a/3"));
    assertThat(composed(edited)).as("sửa tay").isFalse();
    assertThat(item(27, saveOwn(27, id, edited)).path("aiComposed").asBoolean(true)).isFalse();
    // bản đang false nhận nguyên văn vẫn false (AC-S4-35)
    say(27, id, "thêm câu tính thể tích");
    assertThat(composed(act(27, id, "accept"))).as("false nhận nguyên văn").isFalse();
    act(27, id, "undo");
    assertThat(composed(act(27, id, "undo"))).as("hoàn tác về bản AI (CR-S4-09)").isTrue();
  }

  @Test
  @DisplayName(
      "PO-115 điểm 2b, PO-118 điểm 6 · đổi đáp số, hoàn tác: false; tạo lại giải được: true")
  void changedAnswerNeverComposedAgain() throws Exception {
    String id = open(37);
    say(37, id, EXAMPLE);
    assertThat(composed(act(37, id, "create"))).isTrue();
    say(37, id, "sửa đáp số thành 80°");
    assertThat(composed(act(37, id, "accept"))).isFalse();
    assertThat(composed(act(37, id, "undo"))).isFalse();
    say(37, id, "sửa đáp số thành 80°");
    act(37, id, "accept");
    // lượt giải hỏng: còn giữ số thầy cô
    post(
        "/test-hooks/ai",
        null,
        json(Map.of("userId", teacher(37), "scenario", "s2e3:build-error")));
    JsonNode failed = act(37, id, "create");
    assertThat(failed.path("draft").path("answer").asString()).isEqualTo("80°");
    assertThat(composed(failed)).isFalse();
    post("/test-hooks/ai/reset", null, "{}");
    JsonNode solved = act(37, id, "create");
    assertThat(solved.path("draft").path("answer").asString()).isNotEqualTo("80°");
    assertThat(composed(solved)).isTrue();
  }

  @Test
  @DisplayName("PO-111 · phiên cũ ghi dấu dạng một chuỗi vẫn đọc được")
  void oldMarkShape() throws Exception {
    String id = open(38);
    say(38, id, EXAMPLE);
    assertThat(composed(act(38, id, "create"))).isTrue();
    assertThat(
            jdbc.sql(
                    "UPDATE lego_session SET solutions = jsonb_set(solutions, '{aiStatement}',"
                        + " solutions->'aiStatement'->0) WHERE id = CAST(:id AS uuid)")
                .param("id", id)
                .update())
        .isEqualTo(1);
    assertThat(composed(ok(get(BASE + "/sessions/" + id, tk(38))))).isTrue();
    say(38, id, "đổi SA = a/2");
    assertThat(composed(act(38, id, "accept"))).isTrue();
  }

  @Test
  @DisplayName("PO-116 điểm 5 · thầy cô dán đề, AI trả lại đúng chữ đó: false ở nháp và bản chốt")
  void pastedStatementIsNotComposed() throws Exception {
    String probe = open(11);
    say(11, probe, EXAMPLE);
    String made = act(11, probe, "create").path("draft").path("stem").asString();
    JsonNode draft = ok(get(BASE + "/sessions/" + probe, tk(11))).path("draft");
    String whole = made;
    for (JsonNode part : draft.path("parts")) {
      whole += "\n" + part.asString();
    }

    String id = open(12);
    say(
        12,
        id,
        "Cô cần đề này: " + whole.replaceAll("\\.$", "").toUpperCase(java.util.Locale.ROOT));
    say(12, id, "hình chóp đáy tam giác cân");
    String again = open(13);
    say(13, again, whole.replaceAll("\\.$", "").replace(" ", "  "));
    JsonNode s = act(13, again, "create");
    assertThat(composed(s)).isFalse();
    assertThat(item(13, saveOwn(13, again, s)).path("aiComposed").asBoolean(true)).isFalse();
    assertThat(composed(act(12, id, "create"))).isFalse();
  }

  @Test
  @DisplayName("PO-116 điểm 3 · đề AI khác lớp đang lọc: thêm một dòng báo; đúng lớp thì không")
  void warnsWhenMadeGradeDiffers() throws Exception {
    String warning =
        "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng.";
    String id = open(14);
    say(14, id, EXAMPLE);
    say(14, id, "lớp 12");
    JsonNode s = act(14, id, "create");
    assertThat(lastMessage(s)).isEqualTo(warning);
    assertThat(composed(s)).isTrue();

    String same = open(15);
    say(15, same, EXAMPLE);
    say(15, same, "lớp 11");
    assertThat(act(15, same, "create").path("messages").toString()).doesNotContain("Đề vừa tạo");
  }

  @Test
  @DisplayName("CR-S4-08, PO-116 điểm 4 · lấy nguyên bài kho rồi lưu: giữ lớp của bài gốc")
  void verbatimKeepsCatalogGrade() throws Exception {
    Path file = dir.resolve("grade/GRADE.jsonl");
    var lines = new ArrayList<String>();
    for (String line : Files.readAllLines(file)) {
      String code = mapper.readTree(line).path("id").asString();
      if (code.equals("cd6-tl126-85")) {
        line = "{\"id\":\"cd6-tl126-85\",\"grades\":[11],\"gradesLegacy\":false}";
      } else if (code.equals("l11d14-40")) {
        line = "{\"id\":\"l11d14-40\",\"grades\":[12],\"gradesLegacy\":true}";
      }
      lines.add(line);
    }
    Files.write(file, lines);
    assertThat(importer.run(dir).gradesRejected()).isEmpty();

    for (var wanted : Map.of("cd6-tl126-85", "[11]false", "l11d14-40", "[12]true").entrySet()) {
      String id = open(16);
      JsonNode s = call(16, "/sessions/" + id + "/use", Map.of("itemCode", wanted.getKey()));
      JsonNode saved =
          call(
              16,
              "/sessions/" + id + "/save",
              Map.of("layers", Map.of("H", "H.CHOP"), "force", true));
      assertThat(saved.path("saved").isNull()).as(s.toString()).isFalse();
      UUID docId = UUID.fromString(saved.path("saved").path("docId").asString());
      String own =
          "gv-"
              + jdbc.sql("SELECT id FROM lego_contribution WHERE doc_id = :d OR draft_id = :d")
                  .param("d", docId)
                  .query(String.class)
                  .single();
      JsonNode item = item(16, own);
      assertThat(item.path("grades").toString() + item.path("gradesLegacy").asBoolean())
          .as(wanted.getKey())
          .isEqualTo(wanted.getValue());
    }
  }

  @Test
  @DisplayName(
      "AC-S4-68 · lọc lớp 11, đề AI thuộc 'Lớp 11, 12' hoặc không tính được lớp: không báo")
  void noWarningWhenMadeGradeCoversFilterOrIsUnknown() throws Exception {
    // AI giả lập trả một đề cố định; đề trùng nguyên văn bài kho thì lấy lớp của bài kho đó
    String made = text(madeFor(9));
    assertThat(made).contains("120^\\circ");
    String code = "l11d14-40";
    Map<Path, String> original = new java.util.LinkedHashMap<>();
    try (var files = Files.list(dir.resolve("items"))) {
      for (Path f : files.toList()) {
        String text = Files.readString(f);
        var lines = new ArrayList<String>();
        for (String line : text.split("\n")) {
          if (!line.isBlank() && mapper.readTree(line).path("id").asString().equals(code)) {
            var item = (tools.jackson.databind.node.ObjectNode) mapper.readTree(line);
            item.put("stem", made);
            item.putArray("parts");
            item.putArray("choices");
            line = mapper.writeValueAsString(item);
            original.put(f, text);
          }
          lines.add(line);
        }
        Files.write(f, lines);
      }
    }
    assertThat(original).hasSize(1);
    try {
      // đối chứng: đề được nhận là bài kho này, lớp kho khác lớp lọc thì có báo ở cả hai nơi
      catalogGrade(code, "[12]");
      String warning =
          "Đề vừa tạo được xếp lớp 12, không phải lớp 11 đang lọc. Thầy cô kiểm lại trước khi dùng.";
      JsonNode other = madeFor(9);
      assertThat(lastMessage(other)).isEqualTo(warning);
      assertThat(other.path("draft").path("gradeWarning").asString()).isEqualTo(warning);

      int tc = 10;
      for (String grades : List.of("[11,12]", "[]")) {
        catalogGrade(code, grades);
        JsonNode s = madeFor(tc);
        tc += 7;
        assertThat(text(s)).isEqualTo(made);
        assertThat(composed(s)).as(grades).isTrue();
        assertThat(s.path("messages").toString()).as(grades).doesNotContain("Đề vừa tạo");
        assertThat(s.path("draft").has("gradeWarning")).as(grades).isTrue();
        assertThat(s.path("draft").path("gradeWarning").isNull()).as(grades).isTrue();
      }
    } finally {
      for (var e : original.entrySet()) {
        Files.writeString(e.getKey(), e.getValue());
      }
      importer.run(dir);
    }
  }

  @Test
  @DisplayName("AC-S4-71 · bản lưu từ trước đợt sửa, đề trùng bài kho: thẻ gợi ý mang lớp của kho")
  void oldSavedCopyShowsCatalogGradeInSuggestions() throws Exception {
    // lớp của bản lưu không nằm trong CSDL: bản cũ = ghi khi kho chưa có lớp này, chưa có
    // ai_composed
    String code = "l11d14-40";
    String id = open(18);
    JsonNode used = call(18, "/sessions/" + id + "/use", Map.of("itemCode", code));
    String own = saveOwn(18, id, used);
    jdbc.sql("UPDATE lego_contribution SET ai_composed = DEFAULT WHERE 'gv-' || id = :c")
        .param("c", own)
        .update();
    // lớp kho (12) khác lớp máy tự tính từ nhãn và chữ đề (11), nên ca phân biệt được
    catalogGrade(code, "[12]");

    // gõ đúng hình và đáy của bản lưu rồi lọc lớp 12
    JsonNode labels =
        mapper.readTree(
            jdbc.sql("SELECT labels::text FROM lego_contribution WHERE 'gv-' || id = :c")
                .param("c", own)
                .query(String.class)
                .single());
    Map<String, String> wanted = new java.util.LinkedHashMap<>();
    for (String facet : List.of("H", "D")) {
      if (labels.path(facet).isString()) {
        wanted.put(facet, labels.path(facet).asString());
      }
    }
    wanted.put("G", "G.12");
    JsonNode s = layers(18, open(18), wanted);
    JsonNode card = null;
    for (JsonNode c : s.path("suggestions")) {
      if (own.equals(c.path("code").asString())) {
        card = c;
      }
    }
    assertThat(card).as(codes(s).toString()).isNotNull();
    assertThat(card.path("grades").toString()).isEqualTo("[12]");

    // đối chứng: cùng bản ghi mà đề không còn trùng bài kho thì ra lớp 11
    jdbc.sql("UPDATE lego_contribution SET statement = statement || ' x' WHERE 'gv-' || id = :c")
        .param("c", own)
        .update();
    assertThat(item(18, own).path("grades").toString()).isEqualTo("[11]");
  }

  /** Gõ đề mẫu, lọc lớp 11, "Tạo mới với AI". */
  private JsonNode madeFor(int tc) throws Exception {
    String id = open(tc);
    say(tc, id, EXAMPLE);
    say(tc, id, "lớp 11");
    return act(tc, id, "create");
  }

  /** Chữ đề của bản nháp: đề dẫn rồi từng ý, mỗi ý một dòng. */
  private static String text(JsonNode session) {
    var lines = new ArrayList<String>(List.of(session.path("draft").path("stem").asString()));
    session.path("draft").path("parts").forEach(p -> lines.add(p.asString()));
    return String.join("\n", lines);
  }

  /** Đổi dòng lớp của một bài trong tệp kho rồi nạp lại bằng lệnh nạp thật. */
  private void catalogGrade(String code, String grades) throws Exception {
    Path file = dir.resolve("grade/GRADE.jsonl");
    var lines = new ArrayList<String>();
    for (String line : Files.readAllLines(file)) {
      if (mapper.readTree(line).path("id").asString().equals(code)) {
        line = "{\"id\":\"" + code + "\",\"grades\":" + grades + ",\"gradesLegacy\":false}";
      }
      lines.add(line);
    }
    Files.write(file, lines);
    assertThat(importer.run(dir).gradesRejected()).isEmpty();
  }

  @Test
  @DisplayName("PO-111 · bài kho, đề gõ tay, đề từ ảnh: false")
  void notComposedByAi() throws Exception {
    String kho =
        say(28, open(28), "thể tích khối chóp").path("suggestions").get(0).path("code").asString();
    assertThat(item(28, kho).path("aiComposed").asBoolean(true)).isFalse();
    assertThat(
            call(28, "/sessions/" + open(28) + "/use", Map.of("itemCode", kho))
                .path("draft")
                .path("aiComposed")
                .asBoolean(true))
        .isFalse();

    var typed = ok(postJson(DRAFTS, tk(29), json(Map.of("source", "text", "statement", EXAMPLE))));
    JsonNode s = call(29, "/sessions", Map.of("draftId", typed.path("id").asString()));
    assertThat(s.path("draft").path("aiComposed").asBoolean(true)).isFalse();

    String draft = ok(postJson(DRAFTS, tk(30), "{\"source\":\"image\"}")).path("id").asString();
    byte[] img = DraftS2E3TestImages.jpegWithGps("LEGO-CHOP");
    JsonNode read =
        ok(
            put(
                DRAFTS + "/" + draft + "/image?offset=0&total=" + img.length,
                30,
                "application/octet-stream",
                img));
    var cells = new ArrayList<Map<String, String>>();
    read.path("cells")
        .forEach(c -> cells.add(Map.of("text", c.path("text").asString(), "state", "confirmed")));
    ok(
        put(
            DRAFTS + "/" + draft,
            30,
            "application/json",
            mapper.writeValueAsBytes(Map.of("cells", cells))));
    ok(postJson(DRAFTS + "/" + draft + "/confirm-text", tk(30), "{}"));
    s = call(30, "/sessions", Map.of("draftId", draft));
    s = act(30, s.path("id").asString(), "solve");
    assertThat(s.path("draft").path("aiComposed").asBoolean(true)).isFalse();
  }

  // ---------------------------------------------------------------- K-GEOSOL131

  @Test
  @DisplayName("CR-S4-16 · đề xuất đúng chữ thầy cô đã gõ trong phiên: không ghi dấu AI soạn")
  void acceptedTypedStatementIsNotComposed() throws Exception {
    String probe = open(1);
    say(1, probe, EXAMPLE);
    act(1, probe, "create");
    say(1, probe, "đổi SA = a/2");
    JsonNode draft = act(1, probe, "accept").path("draft");
    String wanted = draft.path("stem").asString();
    for (JsonNode part : draft.path("parts")) {
      wanted += "\n" + part.asString();
    }

    String id = open(8);
    say(8, id, "Cô cần đề này: " + wanted);
    say(8, id, EXAMPLE);
    assertThat(composed(act(8, id, "create"))).isTrue();
    say(8, id, "đổi SA = a/2");
    JsonNode s = act(8, id, "accept");
    assertThat(s.path("draft").path("stem").asString()).isEqualTo(draft.path("stem").asString());
    assertThat(composed(s)).isFalse();
    assertThat(item(8, saveOwn(8, id, s)).path("aiComposed").asBoolean(true)).isFalse();
  }

  @Test
  @DisplayName("CR-S4-17 · nhận đổi đáp số rồi hoàn tác: đáp số trên màn và lúc chốt về cũ")
  void undoRestoresAnswer() throws Exception {
    String id = open(2);
    say(2, id, EXAMPLE);
    String before = act(2, id, "create").path("draft").path("answer").asString("");
    assertThat(before).isNotBlank().isNotEqualTo("80°");
    say(2, id, "sửa đáp số thành 80°");
    assertThat(act(2, id, "accept").path("draft").path("answer").asString()).isEqualTo("80°");
    say(2, id, "sửa đáp số thành 70°");
    assertThat(act(2, id, "accept").path("draft").path("answer").asString()).isEqualTo("70°");
    assertThat(act(2, id, "undo").path("draft").path("answer").asString()).isEqualTo("80°");
    JsonNode s = act(2, id, "undo");
    assertThat(s.path("draft").path("answer").asString("")).isEqualTo(before);
    saveOwn(2, id, s);
    assertThat(
            jdbc.sql(
                    "SELECT c.answer FROM lego_contribution c JOIN lego_session l"
                        + " ON l.draft_id = c.draft_id WHERE l.id = CAST(:id AS uuid)")
                .param("id", id)
                .query(String.class)
                .single())
        .isEqualTo(before);
  }

  @Test
  @DisplayName("AC-S4-87 · nhận đổi đáp số, hoàn tác một lần: đáp số, lời giải về cũ, 'AI soạn'")
  void undoOnceRestoresSolutionAndSavedAnswer() throws Exception {
    String id = open(39);
    say(39, id, EXAMPLE);
    JsonNode made = act(39, id, "create").path("draft");
    String answer = made.path("answer").asString("");
    String solution = made.path("solution").asString("");
    assertThat(answer).isNotBlank().isNotEqualTo("80°");
    say(39, id, "sửa đáp số thành 80°");
    assertThat(act(39, id, "accept").path("draft").path("answer").asString()).isEqualTo("80°");
    JsonNode back = act(39, id, "undo");
    assertThat(back.path("draft").path("answer").asString()).isEqualTo(answer);
    assertThat(back.path("draft").path("solution").asString()).isEqualTo(solution);
    assertThat(composed(back)).isFalse();
    assertThat(back.path("draft").path("solutionOrigin").asString()).isEqualTo("ai");
    assertThat(item(39, saveOwn(39, id, back)).path("answer").asString()).isEqualTo(answer);
  }

  @Test
  @DisplayName("NG-14 b · đề AI đã đổi đáp số, máy chưa kiểm số mới: trạng thái chưa kiểm")
  void typedAnswerOnComposedDraftIsUnchecked() throws Exception {
    // nháp cùng chữ đề của ca trước bị dùng lại (UAT-05): đổi chữ nháp cũ
    jdbc.sql("UPDATE problem_draft SET statement = 'ca cũ ' || id WHERE owner_user_id = :t")
        .param("t", teacher(39))
        .update();
    String id = open(39);
    say(39, id, EXAMPLE);
    String draftId = act(39, id, "create").path("draft").path("id").asString();
    // giả lượt kiểm máy đã đạt cho lời giải và số của AI
    String versions =
        " FROM solution_version WHERE doc_id = (SELECT doc_id FROM problem_draft"
            + " WHERE id = CAST(:id AS uuid))";
    jdbc.sql(
            "INSERT INTO step_check_result (org_id, version_id, step_no, status, reason)"
                + " SELECT org_id, id, 1, 'pass', 'ca kiểm'"
                + versions
                + " ON CONFLICT DO NOTHING")
        .param("id", draftId)
        .update();
    assertThat(
            jdbc.sql(
                    "UPDATE solution_version SET final_state = 'match', machine_status = 'verified',"
                        + " checked_at = now() WHERE id IN (SELECT id"
                        + versions
                        + ")")
                .param("id", draftId)
                .update())
        .isPositive();
    JsonNode checked = ok(get(BASE + "/sessions/" + id, tk(39)));
    assertThat(checked.path("draft").path("machine").asString()).isEqualTo("ok");
    say(39, id, "sửa đáp số thành 80°");
    JsonNode draft = act(39, id, "accept").path("draft");
    assertThat(draft.path("answer").asString()).isEqualTo("80°");
    assertThat(draft.path("machine").asString()).isNotEqualTo("ok");
  }

  @Test
  @DisplayName("CR-S4-12 a · sau 'bài khác', bấm thẻ thì danh sách về trang đầu")
  void layerButtonResetsPage() throws Exception {
    String fresh = open(3);
    JsonNode s = say(3, fresh, "thể tích khối chóp");
    Map<String, String> filtered = shown(s);
    filtered.put("G", "G.11");
    List<String> first = codes(layers(3, fresh, filtered));
    assertThat(first).hasSize(12);

    String id = open(3);
    say(3, id, "thể tích khối chóp");
    say(3, id, "bài khác");
    assertThat(codes(layers(3, id, filtered))).isEqualTo(first);
    // trang sau đếm lại từ đây; bỏ nháp không làm sống lại "bài khác" cũ
    assertThat(codes(say(3, id, "bài khác"))).doesNotContainAnyElementsOf(first);
  }

  @Test
  @DisplayName("CR-S4-12 a · danh sách lọc còn ít hơn 12 bài: sau 'bài khác' bấm nút vẫn đủ")
  void layerButtonResetsPageShortList() throws Exception {
    String query = "thể tích khối chóp";
    String probe = open(4);
    List<String> keep = codes(say(4, probe, query)).subList(0, 5);
    Path file = dir.resolve("grade/GRADE.jsonl");
    var lines = new ArrayList<String>();
    for (String line : Files.readAllLines(file)) {
      String code = mapper.readTree(line).path("id").asString();
      lines.add(
          "{\"id\":\""
              + code
              + "\",\"grades\":["
              + (keep.contains(code) ? "11" : "12")
              + "],\"gradesLegacy\":false}");
    }
    Files.write(file, lines);
    assertThat(importer.run(dir).gradesRejected()).isEmpty();

    String id = open(4);
    JsonNode s = say(4, id, query);
    say(4, id, "bài khác");
    Map<String, String> filtered = shown(s);
    filtered.put("G", "G.11");
    assertThat(codes(layers(4, id, filtered))).containsExactlyInAnyOrderElementsOf(keep);
  }

  @Test
  @DisplayName("CR-S4-18 · câu chỉ nói lớp 10 kèm chữ đệm: giữ hành động, thứ tự và trang")
  void gradeTenKeepsActionAndPage() throws Exception {
    String id = open(5);
    say(5, id, "chứng minh đường thẳng vuông góc với mặt phẳng hình chóp");
    JsonNode before = say(5, id, "bài khác");
    for (String text :
        List.of(
            "tìm bài lớp 10",
            "tim bai lop 10",
            "bài tập lớp 10",
            "hình học lớp 10",
            "đề thi lớp 10",
            "không lấy bài lớp 10",
            "khong lay bai lop 10")) {
      JsonNode s = say(5, id, text);
      assertThat(s.path("suggestions")).as(text).isEqualTo(before.path("suggestions"));
      assertThat(s.path("layers")).as(text).isEqualTo(before.path("layers"));
      // BUG-S4-05: so đúng chuỗi, không chỉ thẻ và danh sách
      assertThat(lastMessage(s)).as(text).isEqualTo(NO_TEN);
      assertThat(s.path("gradeNotice").asString("")).as(text).isEqualTo(NO_TEN);
    }
  }

  /**
   * "câu đặt trước &gt; câu gõ => thẻ lớp | gradeNotice | câu trả lời" ("-" là không có); mỗi hàng
   * một phiên mới.
   */
  private void replies(int tc, String... rows) throws Exception {
    List<String> got = new ArrayList<>();
    for (String row : rows) {
      String asked = row.substring(0, row.indexOf(" => "));
      String id = open(tc);
      JsonNode s = null;
      for (String text : asked.split(" > ")) {
        s = say(tc, id, text);
      }
      String card = code(s, "G");
      String shape = code(s, "H");
      got.add(
          asked
              + " => "
              + (card == null ? "-" : card)
              + " "
              + (shape == null ? "-" : shape)
              + " | "
              + s.path("gradeNotice").asString("-")
              + " | "
              + lastMessage(s));
    }
    assertThat(got).containsExactly(rows);
  }

  @Test
  @DisplayName("PO-118 vd 1 · mỗi câu loại / chọn lớp: thẻ và đúng chuỗi trả về")
  void repliesExcluding() throws Exception {
    replies(
        9,
        "thể tích khối chóp, không lấy các bài lớp 12 => G.11 H.CHOP | - | Mời thầy cô xem bài gợi ý. Muốn xem tiếp, thầy cô gõ \"bài khác\". Thầy cô muốn hình gì?",
        "the tich khoi chop, khong lay cac bai lop 12 => G.11 H.CHOP | - | Mời thầy cô xem bài gợi ý. Muốn xem tiếp, thầy cô gõ \"bài khác\". Thầy cô muốn hình gì?",
        "không phải là lớp 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "khong phai la lop 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "không lấy lớp 12, lớp 11 thôi => G.11 - | - | Thầy cô muốn hình gì?",
        "khong lay lop 12, lop 11 thoi => G.11 - | - | Thầy cô muốn hình gì?",
        "lớp 12 > bỏ lớp 12 => - - | Thầy cô muốn hình gì? | Thầy cô muốn hình gì?",
        "lớp 12 > bo lop 12 => - - | Thầy cô muốn hình gì? | Thầy cô muốn hình gì?",
        "lớp 12 > bỏ các bài lớp 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "lớp 12 > bo cac bai lop 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "các loại bài lớp 12 => G.12 - | - | Thầy cô muốn hình gì?",
        "cac loai bai lop 12 => G.12 - | - | Thầy cô muốn hình gì?");
  }

  @Test
  @DisplayName("PO-118 vd 2 · 'bỏ lọc lớp': thẻ và đúng chuỗi trả về")
  void repliesDropping() throws Exception {
    replies(
        10,
        "lớp 11 > bỏ lọc lớp và tìm hình trụ => - H.TRU | - | Hỏi về đại lượng nào?",
        "lớp 11 > bo loc lop va tim hinh tru => - H.TRU | - | Hỏi về đại lượng nào?",
        "lớp 11 > không lọc lớp nữa => - - | Thầy cô muốn hình gì? | Thầy cô muốn hình gì?",
        "lớp 11 > bo loc lop di => - - | Thầy cô muốn hình gì? | Thầy cô muốn hình gì?");
  }

  @Test
  @DisplayName("PO-118 vd 3 · 'tru' không dấu: thẻ và đúng chuỗi trả về")
  void repliesPrism() throws Exception {
    replies(
        17,
        "lang tru lop 11 => G.11 H.LT | - | Thầy cô muốn hình gì?",
        "lăng trụ lớp 11 => G.11 H.LT | - | Thầy cô muốn hình gì?",
        "the tich khoi lang tru lop 12 => G.12 H.LT | - | Chưa có bài lớp 12 khớp các điều kiện này.",
        "thể tích khối lăng trụ lớp 12 => G.12 H.LT | - | Chưa có bài lớp 12 khớp các điều kiện này.",
        "hinh tru lop 12 => G.12 H.TRU | - | Hỏi về đại lượng nào?",
        "hình trụ lớp 12 => G.12 H.TRU | - | Hỏi về đại lượng nào?",
        "tru lop 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "trừ lớp 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "tim bai tru lop 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "tìm bài trừ lớp 12 => G.11 - | - | Thầy cô muốn hình gì?",
        "lang tru, tru lop 12 => G.11 H.LT | - | Thầy cô muốn hình gì?",
        "lăng trụ, trừ lớp 12 => G.11 H.LT | - | Thầy cô muốn hình gì?");
  }

  @Test
  @DisplayName("PO-110, PO-116 · 'lớp 11 và 12', 'Chưa có bài lớp 11': đúng chuỗi, có và không dấu")
  void repliesBothAndEmpty() throws Exception {
    replies(
        18,
        "lớp 11 và 12 => - - | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì?",
        "lop 11 va 12 => - - | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì?",
        "mặt cầu ngoại tiếp hình chóp, khối 11 => G.11 H.CHOP | - | Chưa có bài lớp 11 khớp các điều kiện này.",
        "mat cau ngoai tiep hinh chop, khoi 11 => G.11 H.CHOP | - | Chưa có bài lớp 11 khớp các điều kiện này.",
        "mặt cầu ngoại tiếp hình chóp, không lấy lớp 12 => G.11 H.CHOP | - | Chưa có bài lớp 11 khớp các điều kiện này.",
        "mat cau ngoai tiep hinh chop, khong lay lop 12 => G.11 H.CHOP | - | Chưa có bài lớp 11 khớp các điều kiện này.");
  }

  @Test
  @DisplayName("PO-118 điểm 11 · nguồn theo bước của bản nháp; đề AI soạn là 'ai'")
  void draftSolutionOrigin() throws Exception {
    String id = open(6);
    say(6, id, EXAMPLE);
    assertThat(act(6, id, "create").path("draft").path("solutionOrigin").asString())
        .isEqualTo("ai");
  }

  @Test
  @DisplayName("PO-118 điểm 13 · cảnh báo lớp trên bản nháp: tính mỗi lần xem, mất khi bỏ thẻ")
  void draftGradeWarning() throws Exception {
    String warning =
        "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng.";
    String id = open(7);
    say(7, id, EXAMPLE);
    say(7, id, "lớp 12");
    JsonNode s = act(7, id, "create");
    assertThat(s.path("draft").path("gradeWarning").asString()).isEqualTo(warning);
    assertThat(
            ok(get(BASE + "/sessions/" + id, tk(7))).path("draft").path("gradeWarning").asString())
        .isEqualTo(warning);
    Map<String, String> picked = shown(s);
    picked.put("G", "G.11");
    assertThat(layers(7, id, picked).path("draft").path("gradeWarning").isNull()).isTrue();
    picked.remove("G");
    assertThat(layers(7, id, picked).path("draft").path("gradeWarning").isNull()).isTrue();
    picked.put("G", "G.12");
    assertThat(layers(7, id, picked).path("draft").path("gradeWarning").asString())
        .isEqualTo(warning);
  }

  @Test
  @DisplayName(
      "AC-S4-93 · đang mở bài kho lớp 11, AI tạo trả đúng chữ đề đó: không ghi dấu AI soạn")
  void sameAsOpenCatalogItemIsNotComposed() throws Exception {
    String probe = open(19);
    say(19, probe, EXAMPLE);
    String made = act(19, probe, "create").path("draft").path("stem").asString();
    JsonNode draft = ok(get(BASE + "/sessions/" + probe, tk(19))).path("draft");
    for (JsonNode part : draft.path("parts")) {
      made += "\n" + part.asString();
    }
    Map<String, String> wanted = Map.of("H", "H.CHOP", "D", "D.TG.CAN", "G", "G.11");
    // đối chứng: đang mở bài kho chữ khác thì đề tạo ra vẫn là AI soạn
    String other = open(19);
    call(19, "/sessions/" + other + "/use", Map.of("itemCode", "cd6-tl126-85"));
    layers(19, other, wanted);
    assertThat(composed(act(19, other, "create"))).isTrue();

    // cho một bài kho đúng chữ mà AI giả lập sẽ trả
    int changed = 0;
    try (var files = Files.list(dir.resolve("items"))) {
      for (Path f : files.toList()) {
        var lines = new ArrayList<>(Files.readAllLines(f));
        for (int i = 0; i < lines.size(); i++) {
          if (lines.get(i).contains("\"cd6-tl126-85\"")) {
            var item = (tools.jackson.databind.node.ObjectNode) mapper.readTree(lines.get(i));
            item.put("stem", made).putArray("parts");
            lines.set(i, mapper.writeValueAsString(item));
            Files.write(f, lines);
            changed++;
          }
        }
      }
    }
    assertThat(changed).isEqualTo(1);
    importer.run(dir);

    String id = open(19);
    call(19, "/sessions/" + id + "/use", Map.of("itemCode", "cd6-tl126-85"));
    layers(19, id, wanted);
    assertThat(composed(act(19, id, "create"))).isFalse();
  }

  @Test
  @DisplayName("AC-S4-94 · đề AI không tính được lớp từ nhãn, chữ đề đọc ra lớp 12: báo và bản lưu")
  void gradeReadFromStatement() throws Exception {
    String id = open(20);
    say(20, id, EXAMPLE + " lớp 11");
    String draftId = act(20, id, "create").path("draft").path("id").asString();
    // chỉ còn đáy + lớp: nhãn đang giữ không có hình
    JsonNode s = layers(20, id, Map.of("D", "D.TG.CAN", "G", "G.11"));
    ok(
        put(
            DRAFTS + "/" + draftId,
            20,
            "application/json",
            mapper.writeValueAsBytes(
                Map.of(
                    "statement",
                    "Cho hình nón có bán kính đáy a.\n"
                        + "a) Tính diện tích xung quanh.\nb) Tính thể tích khối nón."))));
    s = ok(get(BASE + "/sessions/" + id, tk(20)));
    assertThat(code(s, "H")).isNull();
    assertThat(s.path("draft").path("gradeWarning").asString())
        .isEqualTo(
            "Đề vừa tạo được xếp lớp 12, không phải lớp 11 đang lọc. Thầy cô kiểm lại trước khi"
                + " dùng.");
    Map<String, String> chosen = shown(s);
    chosen.put("H", "H.CHOP");
    JsonNode saved = call(20, "/sessions/" + id + "/save", Map.of("layers", chosen, "force", true));
    UUID docId = UUID.fromString(saved.path("saved").path("docId").asString());
    String own =
        "gv-"
            + jdbc.sql("SELECT id FROM lego_contribution WHERE doc_id = :d OR draft_id = :d")
                .param("d", docId)
                .query(String.class)
                .single();
    assertThat(item(20, own).path("grades").toString()).isEqualTo("[12]");
  }

  // ----------------------------------------------------------------

  private static UUID teacher(int tc) {
    return UUID.fromString(
        String.format("00000000-0000-7000-8002-%012d", 841000000L + tc * 100L + 5));
  }

  private String tk(int tc) {
    return token(ORG, teacher(tc), Role.TEACHER);
  }

  private String json(Object body) {
    return mapper.writeValueAsString(body);
  }

  private JsonNode ok(HttpResponse<String> r) {
    assertThat(r.statusCode()).as(r.body()).isBetween(200, 299);
    return json(r);
  }

  private JsonNode call(int tc, String path, Object body) throws Exception {
    return ok(postJson(BASE + path, tk(tc), json(body)));
  }

  private String open(int tc) throws Exception {
    return call(tc, "/sessions", Map.of()).path("id").asString();
  }

  private JsonNode say(int tc, String id, String text) throws Exception {
    return call(tc, "/sessions/" + id + "/messages", Map.of("text", text));
  }

  private JsonNode act(int tc, String id, String verb) throws Exception {
    return call(tc, "/sessions/" + id + "/" + verb, Map.of());
  }

  private JsonNode item(int tc, String code) throws Exception {
    return ok(get(BASE + "/items/" + code, tk(tc)));
  }

  private HttpResponse<String> put(String path, int tc, String type, byte[] body) throws Exception {
    return http.send(
        HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
            .header("Authorization", "Bearer " + tk(tc))
            .header("Content-Type", type)
            .PUT(HttpRequest.BodyPublishers.ofByteArray(body))
            .build(),
        HttpResponse.BodyHandlers.ofString());
  }

  private JsonNode layers(int tc, String id, Map<String, String> layers) throws Exception {
    return ok(
        put(
            BASE + "/sessions/" + id + "/layers",
            tc,
            "application/json",
            mapper.writeValueAsBytes(Map.of("layers", layers))));
  }

  /** Chốt với đúng các thẻ đang hiện (kể cả G, máy chủ bỏ qua); trả mã bài tự lưu. */
  private String saveOwn(int tc, String id, JsonNode session) throws Exception {
    Map<String, String> shown = new java.util.LinkedHashMap<>();
    session
        .path("layers")
        .forEach(l -> shown.put(l.path("facet").asString(), l.path("code").asString()));
    JsonNode saved = call(tc, "/sessions/" + id + "/save", Map.of("layers", shown, "force", true));
    assertThat(saved.path("saved").isNull()).as(saved.toString()).isFalse();
    UUID docId = UUID.fromString(saved.path("saved").path("docId").asString());
    return "gv-"
        + jdbc.sql("SELECT id FROM lego_contribution WHERE doc_id = :d OR draft_id = :d")
            .param("d", docId)
            .query(String.class)
            .list()
            .getLast();
  }

  private static boolean composed(JsonNode session) {
    return session.path("draft").path("aiComposed").asBoolean();
  }

  private static String code(JsonNode session, String facet) {
    for (JsonNode l : session.path("layers")) {
      if (facet.equals(l.path("facet").asString())) {
        return l.path("code").asString();
      }
    }
    return null;
  }

  private static Map<String, String> shown(JsonNode session) {
    Map<String, String> shown = new java.util.LinkedHashMap<>();
    session
        .path("layers")
        .forEach(l -> shown.put(l.path("facet").asString(), l.path("code").asString()));
    return shown;
  }

  private static String lastMessage(JsonNode session) {
    JsonNode all = session.path("messages");
    return all.get(all.size() - 1).path("text").asString();
  }

  private static List<String> codes(JsonNode session) {
    List<String> out = new ArrayList<>();
    session.path("suggestions").forEach(s -> out.add(s.path("code").asString()));
    return out;
  }

  private static void assertAllGrade(JsonNode session, int grade) {
    assertThat(session.path("suggestions").size()).as(session.toString()).isPositive();
    for (JsonNode card : session.path("suggestions")) {
      assertThat(card.path("grades").toString()).as(card.toString()).contains("" + grade);
    }
  }
}
