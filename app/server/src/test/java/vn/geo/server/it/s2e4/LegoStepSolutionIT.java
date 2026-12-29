package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;
import vn.geo.server.common.security.Role;
import vn.geo.server.content.internal.lego.service.LegoImportRunner;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.content.internal.lego.service.LegoImportService.Report;
import vn.geo.server.content.internal.lego.service.LegoIndex;
import vn.geo.server.content.internal.lego.service.LegoLabels;
import vn.geo.server.it.e1.AbstractE1IT;

/**
 * SOL-S1 (K-GEOSOL57): nạp lời giải chia bước có nhãn nguồn và đọc ra cho giáo viên. Đề và nhãn là
 * bản sao của kho thật; lời giải là tệp mẫu tự viết trong thư mục tạm (D1…D10, FX-S1…FX-S6 của
 * SOL-STORIES.md), không phụ thuộc số dòng thật.
 */
class LegoStepSolutionIT extends AbstractE1IT {

  private static final UUID ORG = UUID.fromString("00000000-0000-7000-8002-000000840001");
  private static final UUID TEACHER = UUID.fromString("00000000-0000-7000-8002-000841003500");
  private static final String BASE = "/api/v1/teacher/lego";

  private static final String D1 = "lop11c7-ttsv-p15-vd16";
  private static final String D2 = "thithu-2025-haugiang1-tn4";
  private static final String D3 = "thithu-2025-ninhbinh2-tln3";
  private static final String D8 = "lop11-020";
  private static final String D10 = "l11d12-32";

  /** Mapper của máy chủ bỏ trường null; tệp mẫu phải giữ "flag": null như dữ liệu thật. */
  private static final JsonMapper RAW = JsonMapper.builder().build();

  @Autowired LegoImportService importer;
  @Autowired LegoIndex index;
  @Autowired JdbcClient jdbc;
  @Autowired DataSource dataSource;
  @TempDir Path dir;

  @BeforeEach
  void copyCatalog() throws IOException {
    clean();
    // hạn mức nháp mỗi giờ tính cả nháp của ca và lượt chạy trước: lùi giờ tạo
    jdbc.sql(
            "UPDATE problem_draft SET created_at = now() - interval '2 hours'"
                + " WHERE owner_user_id = :t")
        .param("t", TEACHER)
        .update();
    Path src = importer.dataPath();
    for (String sub : List.of("items", "final")) {
      Files.createDirectories(dir.resolve(sub));
      try (var files = Files.list(src.resolve(sub))) {
        for (Path f : files.toList()) {
          Files.copy(f, dir.resolve(sub).resolve(f.getFileName()));
        }
      }
    }
    Files.createDirectories(dir.resolve("solutions/source"));
    Files.createDirectories(dir.resolve("solutions/ai"));
    Files.deleteIfExists(dir.resolve("final/" + lotOf(D10)));
  }

  @AfterEach
  void clean() {
    for (String sql :
        List.of(
            "UPDATE lego_session SET saved = NULL",
            "DELETE FROM lego_solution_check",
            "DELETE FROM lego_item_solution",
            "DELETE FROM lego_solution_key",
            "DELETE FROM lego_check_carried",
            "DELETE FROM lego_doc_check",
            "DELETE FROM lego_answer_printed",
            "DELETE FROM lego_item_grade",
            "UPDATE lego_item SET step_source = NULL")) {
      jdbc.sql(sql).update();
    }
  }

  // ---------------------------------------------------------------- AC

  @Test
  @DisplayName("AC-SOL-S1-01 · bài chép từ tài liệu: 9 bước s1…s9 'source', trang 15, nguon")
  void documentSolution() throws Exception {
    write("source/lop.jsonl", d1());
    Report r = importer.run(dir);
    assertThat(r.solutionsRejected()).isEmpty();
    assertThat(r.solutionsLoaded()).isEqualTo(1);

    JsonNode i = item(D1);
    assertThat(i.path("solutionOrigin").asString()).isEqualTo("source");
    assertThat(i.path("solutionSource").asString()).isEqualTo("nguon");
    assertThat(i.path("sourcePage").asInt()).isEqualTo(15);
    assertThat(i.path("source").asString()).contains("trang 15");
    JsonNode part = i.path("solutionParts").get(0);
    assertThat(part.path("part").asString()).isEmpty();
    assertThat(part.path("steps").size()).isEqualTo(9);
    for (int n = 0; n < 9; n++) {
      JsonNode s = part.path("steps").get(n);
      assertThat(s.path("sid").asString()).isEqualTo("s" + (n + 1));
      assertThat(s.path("origin").asString()).isEqualTo("source");
      assertThat(s.path("flagged").asBoolean(true)).isFalse();
    }
    assertThat(part.path("result").path("origin").asString()).isEqualTo("source");
    assertThat(part.path("result").path("value").asString()).isEqualTo("C");
    assertThat(part.path("answerMatch").asString()).isEqualTo("khop"); // SOL-S2
    assertThat(part.path("answer").asString()).isEqualTo("C");
    assertThat(i.path("solution").asString()).startsWith("Chép bước 1\nChép bước 2");
    assertThat(i.path("versionKey").asString()).hasSize(64);
    assertThat(i.path("problemReported").asBoolean(true)).isFalse();
    assertThat(i.path("myReports").size()).isZero();
  }

  @Test
  @DisplayName("AC-SOL-S1-02 · bài AI soạn: mọi nhãn 'ai', 0/3, không phải bấm tạo với AI")
  void aiSolution() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    JsonNode i = item(D2);
    assertThat(i.path("solutionOrigin").asString()).isEqualTo("ai");
    assertThat(i.path("solutionSource").asString()).isEqualTo("ai");
    assertThat(i.path("sourcePage").isNull()).isTrue();
    assertThat(i.path("confirmed").asInt()).isZero();
    assertThat(i.path("threshold").asInt()).isEqualTo(3);
    assertThat(i.path("solutionParts").get(0).path("steps").size()).isEqualTo(3);
    assertThat(i.path("solutionParts").toString()).doesNotContain("\"source\"");
  }

  @Test
  @DisplayName("AC-SOL-S1-03 · bài trộn (FX-S1): s9 'ai', còn lại 'source', tính là ai")
  void mixedSolution() throws Exception {
    write("source/lop.jsonl", fxS1());
    importer.run(dir);
    JsonNode i = item(D1);
    assertThat(i.path("solutionOrigin").asString()).isEqualTo("mixed");
    assertThat(i.path("solutionSource").asString()).isEqualTo("ai");
    assertThat(i.path("sourcePage").asInt()).isEqualTo(15);
    JsonNode part = i.path("solutionParts").get(0);
    assertThat(part.path("steps").get(7).path("origin").asString()).isEqualTo("source");
    assertThat(part.path("steps").get(8).path("origin").asString()).isEqualTo("ai");
    assertThat(part.path("result").path("origin").asString()).isEqualTo("source");
  }

  @Test
  @DisplayName("AC-SOL-S1-04 · nguồn giải một phần (FX-S6): ý b lấy cả ý từ bản ai")
  void partialSourceIsFilledByAi() throws Exception {
    write("source/lop.jsonl", fxS6Source());
    write("ai/b1.jsonl", d8Ai());
    Report r = importer.run(dir);
    assertThat(r.solutionsRejected()).isEmpty();
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    JsonNode i = item(D8);
    assertThat(i.path("solutionOrigin").asString()).isEqualTo("mixed");
    assertThat(i.path("solutionSource").asString()).isEqualTo("ai");
    assertThat(i.path("sourcePage").asInt()).isEqualTo(73);
    JsonNode a = i.path("solutionParts").get(0);
    JsonNode b = i.path("solutionParts").get(1);
    assertThat(a.path("part").asString()).isEqualTo("a");
    assertThat(a.path("steps").size()).isEqualTo(3);
    assertThat(a.path("steps").get(0).path("origin").asString()).isEqualTo("source");
    assertThat(b.path("steps").size()).isEqualTo(2);
    assertThat(b.path("steps").get(0).path("origin").asString()).isEqualTo("ai");
    assertThat(b.path("result").path("origin").asString()).isEqualTo("ai");
    assertThat(i.path("solution").asString()).contains("a) Nguồn a1").contains("b) Máy b1");
  }

  @Test
  @DisplayName("BR-S1-05 · nguồn giải một phần, không có bản ai: ý b không bước, không kết quả")
  void partialSourceWithoutAi() throws Exception {
    write("source/lop.jsonl", fxS6Source());
    importer.run(dir);
    JsonNode i = item(D8);
    assertThat(i.path("solutionOrigin").asString()).isEqualTo("source");
    assertThat(i.path("flag").asString()).isEqualTo("nguon-giai-mot-phan");
    assertThat(i.path("solutionParts").get(1).path("steps").size()).isZero();
    assertThat(i.path("solutionParts").get(1).path("result").isNull()).isTrue();
  }

  @Test
  @DisplayName("AC-SOL-S1-05 · first_final, note, check, confidence: lưu trong kho, không trả ra")
  void internalFieldsStayInside() throws Exception {
    Map<String, Object> line = d3();
    write("ai/b1.jsonl", line);
    importer.run(dir);
    HttpResponse<String> res = get(BASE + "/items/" + D3, teacher());
    assertThat(res.statusCode()).as(res.body()).isEqualTo(200);
    assertThat(json(res).path("solutionParts").get(0).path("result").path("value").asString())
        .isEqualTo("6");
    assertThat(res.body())
        .doesNotContain("first_final", "firstFinal", "confidence", "\"note\"", "\"check\"")
        .doesNotContain("GHI-CHU-NOI-BO", "KIEM-NOI-BO", "DAP-AN-LAN-DAU", "claude-", "lop11c7/");
    assertThat(text("SELECT first_final FROM lego_item_solution WHERE item_code = '" + D3 + "'"))
        .isEqualTo("DAP-AN-LAN-DAU");
    assertThat(
            text(
                "SELECT provenance->>'note' FROM lego_item_solution WHERE item_code = '"
                    + D3
                    + "'"))
        .isEqualTo("GHI-CHU-NOI-BO");
  }

  @Test
  @DisplayName("AC-SOL-S1-06 · nạp lại không đổi: 0 nạp, versionKey và lượt kiểm giữ nguyên")
  void reimportIsIdempotentAndNewTextIsANewVersion() throws Exception {
    write("ai/b1.jsonl", d2());
    write("source/lop.jsonl", d1());
    importer.run(dir);
    String key = item(D2).path("versionKey").asString();
    JsonNode checked = check(D2, "dung");
    assertThat(checked.path("confirmed").asInt()).isEqualTo(1);

    String rows =
        text("SELECT string_agg(xmin::text, ',' ORDER BY item_code) FROM lego_item_solution");
    Report again = importer.run(dir);
    assertThat(again.solutionsLoaded()).isZero();
    assertThat(again.solutionsRemoved()).isZero();
    assertThat(again.solutionsUnchanged()).isEqualTo(2);
    assertThat(
            text("SELECT string_agg(xmin::text, ',' ORDER BY item_code) FROM lego_item_solution"))
        .isEqualTo(rows);
    assertThat(item(D2).path("versionKey").asString()).isEqualTo(key);
    assertThat(item(D2).path("confirmed").asInt()).isEqualTo(1);
    assertThat(item(D2).path("myVerdict").asString()).isEqualTo("dung");

    check(D2, "sai");
    assertThat(item(D2).path("reported").asBoolean()).isTrue();
    Map<String, Object> changed = d2();
    step(changed, 0, 1).put("text", "Bước đã sửa chữ");
    write("ai/b1.jsonl", changed);
    assertThat(importer.run(dir).solutionsLoaded()).isEqualTo(1);
    JsonNode i = item(D2);
    assertThat(i.path("versionKey").asString()).isNotEqualTo(key);
    assertThat(i.path("confirmed").asInt()).isZero();
    assertThat(i.path("reported").asBoolean()).isFalse();
  }

  @Test
  @DisplayName("AC-SOL-S1-06 · đổi nhãn một bước là bản mới; chỉ khác khoảng trắng thì cùng bản")
  void versionKeyFollowsLabelsNotWhitespace() throws Exception {
    write("source/lop.jsonl", d1());
    importer.run(dir);
    String key = item(D1).path("versionKey").asString();
    Map<String, Object> spaced = d1();
    step(spaced, 0, 0).put("text", "Chép   bước 1 ");
    write("source/lop.jsonl", spaced);
    importer.run(dir);
    assertThat(item(D1).path("versionKey").asString()).isEqualTo(key);
    write("source/lop.jsonl", fxS1());
    importer.run(dir);
    assertThat(item(D1).path("versionKey").asString()).isNotEqualTo(key);
  }

  @Test
  @DisplayName("AC-SOL-S1-07 · FX-S3 + FX-S4: báo tệp, dòng, id, lý do; dòng tốt vẫn nạp; mã 1")
  void badLinesAreReportedAndNothingIsRemoved() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    Files.delete(dir.resolve("solutions/ai/b1.jsonl")); // D2 vắng mặt
    write("source/lop.jsonl", d1());
    append("source/lop.jsonl", "{\"id\": \"thithu-2025-haugiang1-ds2\", \"origin\": \"sour");
    Map<String, Object> unknown = d2();
    unknown.put("id", "khong-co-bai-nay");
    write("ai/zz.jsonl", unknown);

    Report r = importer.run(dir);
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    assertThat(r.solutionsRemoved()).isZero();
    assertThat(r.solutionsRejected()).hasSize(2);
    assertThat(r.solutionsRejected())
        .anySatisfy(x -> {
          assertThat(x.file()).isEqualTo("source/lop.jsonl");
          assertThat(x.line()).isEqualTo(2);
          assertThat(x.id()).isEqualTo("thithu-2025-haugiang1-ds2");
          assertThat(x.reason()).contains("JSON");
        })
        .anySatisfy(x -> {
          assertThat(x.file()).isEqualTo("ai/zz.jsonl");
          assertThat(x.line()).isEqualTo(1);
          assertThat(x.id()).isEqualTo("khong-co-bai-nay");
          assertThat(x.reason()).contains("items");
        });
    assertThat(LegoImportRunner.exitCode(r)).isEqualTo(1);
    assertThat(item(D2).path("solutionOrigin").asString()).isEqualTo("ai");
  }

  @Test
  @DisplayName("AC-SOL-S1-07 · tệp cắt giữa một chữ có dấu không làm hỏng cả lượt nạp")
  void truncatedUtf8IsJustABadLine() throws Exception {
    write("source/lop.jsonl", d1());
    byte[] half = "{\"id\": \"x\", \"t\": \"ạ".getBytes(StandardCharsets.UTF_8);
    Files.write(
        dir.resolve("solutions/source/lop.jsonl"),
        java.util.Arrays.copyOf(half, half.length - 1),
        StandardOpenOption.APPEND);
    Report r = importer.run(dir);
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    assertThat(r.solutionsRejected()).hasSize(1);
  }

  @Test
  @DisplayName("AC-SOL-S1-08 · thiếu origin ở s2: từ chối, giữ bản cũ, không lấy bản khác đè")
  void invalidLineKeepsTheOldOne() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    String key = item(D2).path("versionKey").asString();
    Map<String, Object> broken = d2();
    step(broken, 0, 1).remove("origin");
    write("ai/b1.jsonl", broken);
    Report r = importer.run(dir);
    assertThat(r.solutionsRejected())
        .singleElement()
        .satisfies(x -> {
          assertThat(x.id()).isEqualTo(D2);
          assertThat(x.reason()).contains("origin bước phải là source/ai");
        });
    assertThat(r.solutionsRemoved()).isZero();
    assertThat(item(D2).path("versionKey").asString()).isEqualTo(key);
  }

  @Test
  @DisplayName(
      "AC-SOL-S1-08 · bài chưa từng có: dòng nguồn hỏng thì theo chuỗi cũ, không lấy bản ai")
  void invalidFirstLoadFallsBackToTheOldChain() throws Exception {
    Map<String, Object> broken = d1();
    step(broken, 0, 1).remove("origin");
    write("source/lop.jsonl", broken);
    Map<String, Object> ai = d2();
    ai.put("id", D1);
    write("ai/b1.jsonl", ai);
    Report r = importer.run(dir);
    assertThat(r.solutionsLoaded()).isZero();
    JsonNode i = item(D1);
    assertThat(i.path("solutionOrigin").isNull()).isTrue();
    assertThat(i.path("solutionParts").isNull()).isTrue();
    assertThat(i.path("versionKey").isNull()).isTrue();
  }

  @Test
  @DisplayName("SOL-S1 lệnh nạp · từng luật kiểm dòng từ chối đúng lý do")
  void everyValidationRule() throws Exception {
    List<Map<String, Object>> bad = new ArrayList<>();
    List<String> reasons = new ArrayList<>();
    Map<String, Object> l = d2();
    l.remove("confidence");
    bad.add(l);
    reasons.add("thiếu trường confidence");
    l = d2();
    l.put("origin", "source");
    bad.add(l);
    reasons.add("origin không khớp thư mục");
    l = d2();
    step(l, 0, 1).put("sid", "s7");
    bad.add(l);
    reasons.add("sid phải liên tục");
    l = d2();
    step(l, 0, 1).put("text", "  ");
    bad.add(l);
    reasons.add("text không được rỗng");
    l = d2();
    step(l, 0, 1).put("origin", "source");
    bad.add(l);
    reasons.add("tệp ai/ chỉ chứa nhãn ai");
    l = d2();
    part(l, 0).put("part", "a");
    bad.add(l);
    reasons.add("ý không khớp items");
    l = d2();
    part(l, 0).put("steps", new ArrayList<>());
    bad.add(l);
    reasons.add("steps rỗng");
    l = d2();
    result(l, 0).put("value", null);
    bad.add(l);
    reasons.add("result.value rỗng");
    l = d2();
    result(l, 0).put("origin", "may");
    bad.add(l);
    reasons.add("origin kết quả phải là source/ai");
    l = d2();
    step(l, 0, 0).put("text", "a\u0000b");
    bad.add(l);
    reasons.add("ký tự NUL");
    for (int n = 0; n < bad.size(); n++) {
      write("ai/b1.jsonl", bad.get(n));
      Report r = importer.run(dir);
      assertThat(r.solutionsRejected()).as(reasons.get(n)).hasSize(1);
      assertThat(r.solutionsRejected().get(0).reason()).contains(reasons.get(n));
      assertThat(r.solutionsLoaded()).isZero();
    }
    Map<String, Object> noPage = d1();
    noPage.put("by", map("file", "x.pdf", "page", 0));
    Files.delete(dir.resolve("solutions/ai/b1.jsonl"));
    write("source/lop.jsonl", noPage);
    assertThat(importer.run(dir).solutionsRejected().get(0).reason()).contains("by.page");
  }

  @Test
  @DisplayName("SOL-S1 lệnh nạp · trùng id trong một thư mục: nhận dòng đầu, dòng sau là lỗi")
  void duplicateIdKeepsFirst() throws Exception {
    write("ai/a.jsonl", d2());
    Map<String, Object> second = d2();
    step(second, 0, 0).put("text", "Bản thứ hai");
    write("ai/b.jsonl", second);
    Report r = importer.run(dir);
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    assertThat(r.solutionsRejected())
        .singleElement()
        .satisfies(x -> assertThat(x.file()).isEqualTo("ai/b.jsonl"));
    assertThat(item(D2).path("solution").asString()).doesNotContain("Bản thứ hai");
  }

  @Test
  @DisplayName("SOL-S1 lệnh nạp · có cả source lẫn ai thì dùng source")
  void sourceWinsOverAi() throws Exception {
    write("source/lop.jsonl", d1());
    Map<String, Object> ai = d2();
    ai.put("id", D1);
    write("ai/b1.jsonl", ai);
    importer.run(dir);
    assertThat(item(D1).path("solutionOrigin").asString()).isEqualTo("source");
    assertThat(item(D1).path("solutionParts").get(0).path("steps").size()).isEqualTo(9);
  }

  @Test
  @DisplayName("SOL-S1 · cờ can-hinh (FX-S5): không trả kết quả như đáp số, vẫn giữ các bước")
  void noResultUnderBlockingFlag() throws Exception {
    Map<String, Object> l = d2();
    l.put("flag", "can-hinh");
    l.put("final", null);
    result(l, 0).put("value", null);
    write("ai/b1.jsonl", l);
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    JsonNode i = item(D2);
    assertThat(i.path("flag").asString()).isEqualTo("can-hinh");
    assertThat(i.path("solutionParts").get(0).path("steps").size()).isEqualTo(3);
    assertThat(i.path("solutionParts").get(0).path("result").isNull()).isTrue();
  }

  @Test
  @DisplayName("AC-SOL-S1-09 · lô chưa có final/: đếm solutionsNotInApp; chốt lô rồi nạp thì có")
  void unfinishedLot() throws Exception {
    // D10 là bài tự luận hai ý
    Map<String, Object> l =
        line(
            D10,
            "ai",
            "claude-test",
            "y",
            part("a", "ai", "a", 2, "x"),
            part("b", "ai", "b", 2, "y"));
    write("source/lop.jsonl", d1());
    write("ai/b1.jsonl", l);
    gradeFile(grade(D1, "[11]", false));
    Report r = importer.run(dir);
    assertThat(r.solutionsNotInApp()).isEqualTo(1);
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    assertThat(r.solutionsRejected()).isEmpty();
    assertThat(LegoImportRunner.exitCode(r)).isZero();

    StringBuilder labels = new StringBuilder();
    for (String line : Files.readAllLines(dir.resolve("items/" + lotOf(D10)))) {
      if (!line.isBlank()) {
        labels.append(
            mapper.writeValueAsString(
                    map(
                        "id",
                        mapper.readTree(line).path("id").asString(),
                        "solution_source",
                        "ai",
                        "parts",
                        List.of()))
                + "\n");
      }
    }
    Files.writeString(dir.resolve("final/" + lotOf(D10)), labels);
    Report after = importer.run(dir);
    assertThat(after.solutionsNotInApp()).isZero();
    assertThat(after.solutionsLoaded()).isEqualTo(1);
    assertThat(item(D10).path("solutionOrigin").asString()).isEqualTo("ai");
  }

  @Test
  @DisplayName("AC-SOL-S1-10 · dòng bị xoá khỏi mọi tệp: gỡ lời giải, giữ lịch sử lượt kiểm")
  void removedAtSource() throws Exception {
    write("source/lop.jsonl", d1());
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    check(D1, "dung");
    Files.writeString(dir.resolve("solutions/source/lop.jsonl"), "");
    Files.writeString(
        dir.resolve("solutions/source/NOSOL.jsonl"), "{\"id\":\"" + D1 + "\",\"why\":\"x\"}\n");
    Report r = importer.run(dir);
    assertThat(r.solutionsRemoved()).isEqualTo(1);
    assertThat(r.solutionsRejected()).isEmpty();
    assertThat(item(D1).path("solutionParts").isNull()).isTrue();
    assertThat(text("SELECT coalesce(step_source,'-') FROM lego_item WHERE code = '" + D1 + "'"))
        .isEqualTo("-");
    assertThat(text("SELECT count(*)::text FROM lego_solution_check")).isEqualTo("1");
  }

  @Test
  @DisplayName("SOL-S1 lệnh nạp · vắng thư mục solutions/: 0 lời giải, không lỗi, không xoá")
  void missingDirectoryRemovesNothing() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    Files.delete(dir.resolve("solutions/ai/b1.jsonl"));
    Files.delete(dir.resolve("solutions/ai"));
    Files.delete(dir.resolve("solutions/source"));
    Files.delete(dir.resolve("solutions"));
    Report r = importer.run(dir);
    assertThat(r.solutionsLoaded()).isZero();
    assertThat(r.solutionsRemoved()).isZero();
    assertThat(r.solutionsRejected()).isEmpty();
    assertThat(item(D2).path("solutionOrigin").asString()).isEqualTo("ai");
  }

  @Test
  @DisplayName("AC-SOL-S1-11 · thẻ gợi ý và 'Dùng bài': nguồn là nguon, bản trộn không lên nguon")
  void suggestionAndUseNeverPromoteAi() throws Exception {
    write("source/lop.jsonl", d1());
    importer.run(dir);
    JsonNode card = suggestionOf(D1);
    assertThat(card.path("solutionSource").asString()).isEqualTo("nguon");
    JsonNode draft = use(D1);
    assertThat(draft.path("solutionSource").asString()).isEqualTo("nguon");
    assertThat(draft.path("solution").asString()).contains("Chép bước 1").contains("Chép bước 9");

    write("source/lop.jsonl", fxS1()); // lượt nạp sau: s9 là của AI
    importer.run(dir);
    assertThat(suggestionOf(D1).path("solutionSource").asString()).isEqualTo("ai");
    assertThat(use(D1).path("solutionSource").asString()).isEqualTo("ai");
  }

  @Test
  @DisplayName("AC-SOL-S1-11 · lời giải đổi từ AI sang tài liệu: 'Dùng bài' không giữ chữ cũ")
  void useDoesNotRelabelOldText() throws Exception {
    Map<String, Object> ai = d2();
    ai.put("id", D1);
    write("ai/b1.jsonl", ai);
    importer.run(dir);
    assertThat(use(D1).path("solution").asString()).contains("Máy bước 1");
    write("source/lop.jsonl", d1());
    importer.run(dir);
    JsonNode draft = use(D1);
    assertThat(draft.path("solutionSource").asString()).isEqualTo("nguon");
    assertThat(draft.path("solution").asString())
        .contains("Chép bước 1")
        .doesNotContain("Máy bước 1");
  }

  @Test
  @DisplayName("SOL-S1 · bản nháp 'Dùng bài' là CÙNG một bản: lượt kiểm và cờ báo sai đi theo")
  void draftSharesVotesWithTheItem() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    check(D2, "dung");
    String id = open();
    JsonNode draft = call("/sessions/" + id + "/use", Map.of("itemCode", D2)).path("draft");
    assertThat(draft.path("confirmed").asInt()).isEqualTo(1);
    assertThat(draft.path("myVerdict").asString()).isEqualTo("dung");
    call("/solutions/check", Map.of("docId", draft.path("id").asString(), "verdict", "sai"));
    JsonNode i = item(D2);
    assertThat(i.path("reported").asBoolean()).isTrue();
    assertThat(i.path("myVerdict").asString()).isEqualTo("sai");
  }

  @Test
  @DisplayName("SOL-S1 lệnh nạp · tự luận nhiều ý: final dạng {ý: đáp số} hợp lệ (check_solutions)")
  void objectFinalOfEssayParts() throws Exception {
    Map<String, Object> l = d8Ai();
    l.put("final", map("a", "x", "b", "y"));
    write("ai/b1.jsonl", l);
    Map<String, Object> single = d2();
    single.put("final", map("a", "x"));
    write("ai/b2.jsonl", single);
    Report r = importer.run(dir);
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    assertThat(r.solutionsRejected())
        .singleElement()
        .satisfies(x -> assertThat(x.id()).isEqualTo(D2));
    assertThat(item(D8).path("solutionParts").size()).isEqualTo(2);
  }

  @Test
  @DisplayName("AC-SOL-S1-12 · học sinh 403, không có gì lộ ra; geo_app không SELECT được bảng")
  void studentsCannotRead() throws Exception {
    write("source/lop.jsonl", d1());
    importer.run(dir);
    HttpResponse<String> res = get(BASE + "/items/" + D1, token(ORG, TEACHER, Role.STUDENT));
    assertThat(res.statusCode()).isEqualTo(403);
    assertThat(res.body()).doesNotContain("Chép bước", "solutionParts");
    try (Connection c = dataSource.getConnection()) {
      c.setAutoCommit(false);
      try (Statement st = c.createStatement()) {
        st.execute("SET LOCAL ROLE geo_app");
        String state = null;
        try {
          st.execute("SELECT * FROM lego_item_solution LIMIT 1");
        } catch (SQLException e) {
          state = e.getSQLState();
        }
        assertThat(state).isEqualTo("42501");
      } finally {
        c.rollback();
      }
    }
    assertThat(
            jdbc.sql("SELECT count(*) FROM fn_lego_item_solution_teacher(:o, :u, :c)")
                .param("o", ORG)
                .param("u", UUID.randomUUID())
                .param("c", D1)
                .query(Long.class)
                .single())
        .isZero();
  }

  @Test
  @DisplayName("CR-S1-02 · ba cờ chặn mà value khác null: vẫn không trả kết quả (BR-S2-03)")
  void blockingFlagsHideAResultThatHasAValue() throws Exception {
    for (String flag : List.of("de-thieu-du-kien", "can-hinh", "khong-giai-duoc")) {
      Map<String, Object> l = d2();
      l.put("flag", flag);
      write("ai/b1.jsonl", l);
      assertThat(importer.run(dir).solutionsRejected()).as(flag).isEmpty();
      JsonNode part = item(D2).path("solutionParts").get(0);
      assertThat(part.path("steps").size()).as(flag).isEqualTo(3);
      assertThat(part.path("result").isNull()).as(flag).isTrue();
    }
  }

  @Test
  @DisplayName("CR-S1-06 · ý không có bước mà value khác null: result null (hợp đồng §10)")
  void partWithoutStepsHasNoResult() throws Exception {
    Map<String, Object> l = fxS6Source();
    result(l, 1).put("value", "5");
    write("source/lop.jsonl", l);
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    assertThat(item(D8).path("solutionParts").get(1).path("result").isNull()).isTrue();
  }

  @Test
  @DisplayName("CR-S1-03 · dòng ai/ hỏng không chặn dòng source/ hợp lệ cùng id")
  void badAiLineDoesNotBlockSource() throws Exception {
    write("source/lop.jsonl", d1());
    Map<String, Object> ai = d2();
    ai.put("id", D1);
    ai.remove("check");
    write("ai/b1.jsonl", ai);
    Report r = importer.run(dir);
    assertThat(r.solutionsRejected())
        .singleElement()
        .satisfies(x -> assertThat(x.file()).isEqualTo("ai/b1.jsonl"));
    assertThat(r.solutionsLoaded()).isEqualTo(1);
    assertThat(item(D1).path("solutionOrigin").asString()).isEqualTo("source");
  }

  @Test
  @DisplayName("CR-S1-04 · by.page vượt int: từ chối một dòng, các dòng khác vẫn nạp")
  void hugePageIsOneRejectedLine() throws Exception {
    Map<String, Object> l = d1();
    l.put("by", map("file", "x.pdf", "page", 3_000_000_000L));
    write("source/lop.jsonl", l);
    write("ai/b1.jsonl", d2());
    Report r = importer.run(dir);
    assertThat(r.solutionsRejected())
        .singleElement()
        .satisfies(x -> assertThat(x.reason()).contains("by.page"));
    assertThat(r.solutionsLoaded()).isEqualTo(1);
  }

  // ---------------------------------------------------------------- SOL-S2: so khớp đáp án của đề

  private static final String D4 = "thithu-2025-haugiang1-ds2";
  private static final String D5 = "thithu-2025-thaibinh-ds1";
  private static final String D6 = "thithu-2025-thaibinh-tln1";
  private static final String D7 = "thithu3-83";
  private static final String FXS2 = "lop11c7-htt-p8-c13";

  @Test
  @DisplayName("AC-SOL-S2-01 · D1, D2: khop, đáp án đề C; không tự thành 'đã kiểm'")
  void matchingAnswer() throws Exception {
    write("source/lop.jsonl", d1());
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    for (String code : List.of(D1, D2)) {
      JsonNode i = item(code);
      JsonNode part = i.path("solutionParts").get(0);
      assertThat(part.path("answerMatch").asString()).as(code).isEqualTo("khop");
      assertThat(part.path("answer").asString()).as(code).isEqualTo("C");
      assertThat(i.path("warnings").isArray()).isTrue();
      assertThat(i.path("warnings").size()).isZero();
      assertThat(part.path("aiChangedAnswer").asBoolean(true)).isFalse();
      assertThat(i.path("confirmed").asInt()).isZero();
    }
  }

  @Test
  @DisplayName("AC-SOL-S2-02 · D4 chỉ ý b lech (Đ · S) kèm cờ; D7 lech (D · C)")
  void aiMismatchPerPart() throws Exception {
    // đáp án kho đã được sửa theo PO-92 sau khi viết story: đặt lại đúng ca D4…D7 trong bản sao
    sourceAnswer(D4, "ĐSSĐ");
    sourceAnswer(D7, "C");
    Map<String, Object> ds = ds(D4, "ai", "claude-test", "ĐĐSĐ");
    ds.put("flag", "nghi-dap-an-nguon-sai");
    Map<String, Object> d7 = line(D7, "ai", "claude-test", "D", part("", "ai", "x", 2, "D"));
    write("ai/b1.jsonl", ds);
    write("ai/b2.jsonl", d7);
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    JsonNode i = item(D4);
    assertThat(matches(i)).containsExactly("khop", "lech", "khop", "khop");
    assertThat(i.path("solutionParts").get(1).path("result").path("value").asString())
        .isEqualTo("Đ");
    assertThat(i.path("solutionParts").get(1).path("answer").asString()).isEqualTo("S");
    assertThat(i.path("warnings").toString()).isEqualTo("[\"nghi-dap-an-nguon-sai\"]");
    JsonNode seven = item(D7).path("solutionParts").get(0);
    assertThat(seven.path("answerMatch").asString()).isEqualTo("lech");
    assertThat(seven.path("result").path("value").asString()).isEqualTo("D");
    assertThat(seven.path("answer").asString()).isEqualTo("C");
  }

  @Test
  @DisplayName("AC-SOL-S2-03 · tài liệu tự lệch: D5 chỉ ý d; D6 0,57 · 0,58")
  void documentDisagreesWithItself() throws Exception {
    sourceAnswer(D5, "ĐĐSS");
    sourceAnswer(D6, "0,58");
    write("source/a.jsonl", ds(D5, "source", byFile(1), "ĐĐSĐ"));
    write(
        "source/b.jsonl",
        line(D6, "source", byFile(2), "0,57", part("", "source", "x", 2, "0,57")));
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    assertThat(matches(item(D5))).containsExactly("khop", "khop", "khop", "lech");
    assertThat(item(D5).path("solutionParts").get(3).path("answer").asString()).isEqualTo("S");
    JsonNode six = item(D6).path("solutionParts").get(0);
    assertThat(six.path("answerMatch").asString()).isEqualTo("lech");
    assertThat(six.path("answer").asString()).isEqualTo("0,58");
    assertThat(six.path("result").path("origin").asString()).isEqualTo("source");
  }

  @Test
  @DisplayName("AC-SOL-S2-04 · không có đáp án (FX-S2) và tự luận (D8): không chỗ nào khop")
  void noAnswerAndEssay() throws Exception {
    write("ai/b1.jsonl", line(FXS2, "ai", "claude-test", "A", part("", "ai", "x", 2, "A")));
    write("ai/b2.jsonl", d8Ai());
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    JsonNode none = item(FXS2).path("solutionParts").get(0);
    assertThat(none.path("answerMatch").asString()).isEqualTo("khong-co-dap-an-nguon");
    assertThat(none.path("answer").isNull()).isTrue();
    assertThat(matches(item(D8))).containsExactly("tl-khong-so-may", "tl-khong-so-may");
    assertThat(item(D8).path("solutionParts").get(0).path("answer").isNull()).isTrue();
  }

  @Test
  @DisplayName("AC-SOL-S2-05 · ba cờ chặn: answerMatch, answer, result đều null; flag là lý do")
  void blockingFlagsHaveNoMatch() throws Exception {
    for (String flag : List.of("can-hinh", "de-thieu-du-kien", "khong-giai-duoc")) {
      Map<String, Object> l = d2();
      l.put("flag", flag);
      l.put("note", "x");
      write("ai/b1.jsonl", l);
      assertThat(importer.run(dir).solutionsRejected()).isEmpty();
      JsonNode i = item(D2);
      JsonNode part = i.path("solutionParts").get(0);
      assertThat(i.path("flag").asString()).isEqualTo(flag);
      assertThat(part.path("answerMatch").isNull()).as(flag).isTrue();
      assertThat(part.path("answer").isNull()).as(flag).isTrue();
      assertThat(part.path("result").isNull()).as(flag).isTrue();
      assertThat(part.path("steps").size()).isEqualTo(3);
      assertThat(i.path("warnings").size()).isZero();
    }
  }

  @Test
  @DisplayName("BR-S2-04 · bốn cờ cảnh báo: có trong warnings, không đổi answerMatch")
  void warningFlags() throws Exception {
    for (String flag :
        List.of("nghi-dap-an-nguon-sai", "nhieu-dap-an", "de-mau-thuan", "phu-thuoc-lam-tron")) {
      Map<String, Object> l = d2();
      l.put("flag", flag);
      write("ai/b1.jsonl", l);
      importer.run(dir);
      JsonNode i = item(D2);
      assertThat(i.path("warnings").toString()).isEqualTo("[\"" + flag + "\"]");
      assertThat(matches(i)).as(flag).containsExactly("khop");
    }
  }

  @Test
  @DisplayName(
      "PO-106 · first_final: aiChangedAnswer chỉ ở ý đã đổi và đang khop; không trả giá trị")
  void changedAfterSeeingTheAnswer() throws Exception {
    sourceAnswer(D4, "ĐSSĐ");
    sourceAnswer(D5, "ĐĐSS");
    Map<String, Object> one = d2();
    one.put("first_final", "A");
    Map<String, Object> ds = ds(D4, "ai", "claude-test", "ĐĐSĐ"); // đề ĐSSĐ: ý b lech
    ds.put("first_final", "SSSĐ"); // đổi ý a (đang khop) và ý b (đang lech)
    Map<String, Object> unsplit = ds(D5, "ai", "claude-test", "ĐĐSĐ"); // đề ĐĐSS: ý d lech
    unsplit.put("first_final", "khác");
    write("ai/b1.jsonl", one);
    write("ai/b2.jsonl", ds);
    write("ai/b3.jsonl", unsplit);
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    HttpResponse<String> res = get(BASE + "/items/" + D2, teacher());
    assertThat(res.body()).doesNotContain("first_final", "firstFinal");
    assertThat(changed(json(res))).containsExactly(true);
    assertThat(changed(item(D4))).containsExactly(true, false, false, false);
    assertThat(changed(item(D5))).containsExactly(true, true, true, false);
  }

  private static List<Boolean> changed(JsonNode item) {
    List<Boolean> out = new ArrayList<>();
    item.path("solutionParts").forEach(p -> out.add(p.path("aiChangedAnswer").asBoolean()));
    return out;
  }

  @Test
  @DisplayName(
      "AC-SOL-S2-06 · toàn kho thật: trạng thái ghép của từng bài trùng check_solutions.py")
  void sameRuleAsTheCheckingTool() throws Exception {
    Path real = importer.dataPath();
    Path copy = dir.resolve("tool");
    for (String sub : List.of("items", "solutions")) {
      try (var walk = Files.walk(real.resolve(sub))) {
        for (Path f : walk.toList()) {
          if (!f.toString().contains("__pycache__")) {
            Path to = copy.resolve(real.relativize(f).toString());
            if (Files.isDirectory(f)) {
              Files.createDirectories(to);
            } else {
              Files.copy(f, to);
            }
          }
        }
      }
    }
    Process tool =
        new ProcessBuilder("python3", "-B", "check_solutions.py")
            .directory(copy.resolve("solutions").toFile())
            .redirectOutput(ProcessBuilder.Redirect.DISCARD)
            .redirectError(ProcessBuilder.Redirect.INHERIT)
            .start();
    assertThat(tool.waitFor()).isZero();
    Map<String, String> expected = new LinkedHashMap<>();
    for (String line : Files.readAllLines(copy.resolve("solutions/COMPARE.jsonl"))) {
      JsonNode n = mapper.readTree(line);
      expected.put(n.path("id").asString(), n.path("status").asString());
    }

    Report r = importer.run();
    assertThat(r.solutionsRejected()).isEmpty();
    List<String> differ = new ArrayList<>();
    Map<String, Integer> byStatus = new java.util.TreeMap<>();
    int[] compared = {0};
    jdbc.sql(
            "SELECT item_code, parts::text, flag FROM lego_item_solution -- sqllint:allow=unbounded ca kiểm")
        .query((rs, n) -> {
          JsonNode parts = mapper.readTree(rs.getString(2));
          List<String> got = new ArrayList<>();
          parts.forEach(p -> {
            String m = p.path("answerMatch").asString("null");
            got.add(m);
            byStatus.merge(m, 1, Integer::sum);
          });
          if (!List.of("de-thieu-du-kien", "can-hinh", "khong-giai-duoc")
              .contains(String.valueOf(rs.getString(3)))) {
            compared[0]++;
            String whole =
                java.util.stream.Stream.of("lech", "khong-chuan-hoa-duoc", "khop")
                    .filter(got::contains)
                    .findFirst()
                    .orElse(got.get(0));
            if (!whole.equals(expected.get(rs.getString(1)))) {
              differ.add(rs.getString(1) + " " + whole + " != " + expected.get(rs.getString(1)));
            }
          }
          return 0;
        })
        .list();
    System.out.println(
        "AC-SOL-S2-06 so " + compared[0] + " bài, khác " + differ.size() + "; theo ý " + byStatus);
    assertThat(compared[0]).isGreaterThan(3000);
    assertThat(differ).isEmpty();
  }

  /** Đổi đáp án của đề trong bản sao items/ của ca kiểm. */
  private void sourceAnswer(String id, String answer) throws IOException {
    edit("items/" + lotOf(id), id, "answer", answer);
  }

  private static List<String> matches(JsonNode item) {
    List<String> out = new ArrayList<>();
    item.path("solutionParts").forEach(p -> out.add(p.path("answerMatch").asString("null")));
    return out;
  }

  /** Bài đúng/sai bốn ý: mỗi ký tự của {@code fin} là kết quả một ý. */
  @SuppressWarnings("unchecked")
  private static Map<String, Object> ds(String id, String origin, Object by, String fin) {
    Map<String, Object>[] parts = new Map[4];
    for (int k = 0; k < 4; k++) {
      parts[k] =
          part(String.valueOf("abcd".charAt(k)), origin, "x", 2, String.valueOf(fin.charAt(k)));
    }
    return line(id, origin, by, fin, parts);
  }

  // ---------------------------------------------------------------- PO-101, PO-104, PO-105

  /** Đề D1…: bản một khối của tài liệu (solution_source = nguon) trong bản sao items/ + final/. */
  private void blockSolution(String id, String solution) throws IOException {
    edit("items/" + lotOf(id), id, "solution", solution);
    edit("final/" + lotOf(id), id, "solution_source", "nguon");
  }

  private static String d1Block() {
    return java.util.stream.IntStream.rangeClosed(1, 9)
        .mapToObj(n -> "Chép bước " + n)
        .collect(java.util.stream.Collectors.joining("  \n\n"));
  }

  private JsonNode vote(int tc, String ref, String verdict) throws Exception {
    Map<String, Object> body =
        map(
            ref.length() == 36 && ref.charAt(8) == '-' ? "docId" : "itemCode",
            ref,
            "verdict",
            verdict);
    return ok(
        postJson(
            BASE + "/solutions/check",
            token(ORG, teacher(tc), Role.TEACHER),
            mapper.writeValueAsString(body)));
  }

  private static UUID teacher(int tc) {
    return UUID.fromString(String.format("00000000-0000-7000-8002-%012d", 841000000L + tc * 100L));
  }

  private JsonNode itemAs(int tc, String code) throws Exception {
    return ok(get(BASE + "/items/" + code, token(ORG, teacher(tc), Role.TEACHER)));
  }

  private String votes() {
    return text(
        "SELECT coalesce(string_agg(concat_ws('|', user_id, solution_hash, verdict, updated_at,"
            + " reported_at), ';' ORDER BY user_id, solution_hash), '') FROM lego_solution_check");
  }

  @Test
  @DisplayName(
      "PO-101 (a)(c)(f) · chữ trùng: chuyển mọi lượt; nạp lại không nhân đôi, không ghi đè")
  void votesFollowTheSameText() throws Exception {
    blockSolution(D1, d1Block());
    importer.run(dir);
    vote(35, D1, "dung");
    vote(36, D1, "dung");
    vote(37, D1, "sai");
    vote(38, D1, "dung");
    write("source/lop.jsonl", d1());
    Report r = importer.run(dir);
    assertThat(r.checksMoved()).containsExactly(D1);
    assertThat(r.checksWarningOnly()).isEmpty();
    assertThat(r.checksNotMoved()).isEmpty();
    JsonNode i = itemAs(37, D1);
    assertThat(i.path("confirmed").asInt()).isEqualTo(1);
    assertThat(i.path("reported").asBoolean()).isTrue();
    assertThat(i.path("myVerdict").asString()).isEqualTo("sai");
    assertThat(itemAs(38, D1).path("myVerdict").asString()).isEqualTo("dung");

    vote(37, D1, "dung"); // lượt mới trên bản mới
    String after = votes();
    Report again = importer.run(dir);
    assertThat(again.checksMoved()).isEmpty();
    assertThat(votes()).isEqualTo(after);
    assertThat(itemAs(37, D1).path("myVerdict").asString()).isEqualTo("dung");

    JsonNode cleared = vote(39, D1, "dung"); // đúng sau báo sai: 38, 37, 39
    assertThat(cleared.path("reported").asBoolean()).isFalse();
    assertThat(cleared.path("confirmed").asInt()).isEqualTo(3);
  }

  @Test
  @DisplayName(
      "PO-101 (b)(f) · không trùng: lượt đúng về 0, cảnh báo của tài liệu vẫn còn, gỡ được")
  void onlyTheWarningFollowsChangedText() throws Exception {
    blockSolution(D1, "Một khối chữ khác");
    blockSolution(D2, "Khối của bài hai");
    importer.run(dir);
    vote(35, D1, "dung");
    vote(36, D1, "sai");
    vote(35, D2, "dung");
    write("source/lop.jsonl", d1());
    write("ai/b1.jsonl", d2());
    Report r = importer.run(dir);
    assertThat(r.checksMoved()).isEmpty();
    assertThat(r.checksWarningOnly()).containsExactly(D1);
    assertThat(r.checksNotMoved()).containsExactly(D2);
    assertThat(itemAs(35, D1).path("confirmed").asInt()).isZero();
    assertThat(itemAs(35, D1).path("myVerdict").isNull()).isTrue();
    assertThat(itemAs(35, D1).path("reported").asBoolean()).isTrue();
    assertThat(itemAs(35, D2).path("reported").asBoolean()).isFalse();
    vote(35, D1, "dung");
    vote(37, D1, "dung");
    JsonNode cleared = vote(38, D1, "dung");
    assertThat(cleared.path("reported").asBoolean()).isFalse();
    assertThat(cleared.path("confirmed").asInt()).isEqualTo(3);
  }

  @Test
  @DisplayName("PO-101 · có kết quả AI soạn là KHÔNG trùng dù chữ bước trùng")
  void anAiResultIsNewText() throws Exception {
    blockSolution(D1, d1Block());
    importer.run(dir);
    vote(35, D1, "dung");
    Map<String, Object> l = fxS1();
    step(l, 0, 8).put("origin", "source");
    result(l, 0).put("origin", "ai");
    write("source/lop.jsonl", l);
    Report r = importer.run(dir);
    assertThat(r.checksMoved()).isEmpty();
    assertThat(r.checksNotMoved()).containsExactly(D1);
    assertThat(item(D1).path("confirmed").asInt()).isZero();
  }

  @Test
  @DisplayName("PO-104 (d) · kho đổi: bản nháp giữ cảnh báo, bài kho đếm từ 0; đổi nhãn thì chung")
  void draftKeepsItsOwnVotes() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    String session = open();
    String doc =
        call("/sessions/" + session + "/use", Map.of("itemCode", D2))
            .path("draft")
            .path("id")
            .asString();
    vote(35, D2, "dung");
    vote(36, D2, "sai");

    Map<String, Object> relabelled = d2(); // chỉ đổi chữ của kết quả thì là bản mới
    result(relabelled, 0).put("value", "D");
    relabelled.put("final", "D");
    write("ai/b1.jsonl", relabelled);
    importer.run(dir);
    assertThat(item(D2).path("reported").asBoolean()).isFalse();
    assertThat(draft(session).path("reported").asBoolean()).isTrue();

    Map<String, Object> changed = d2();
    step(changed, 0, 1).put("text", "Bước đã sửa chữ");
    write("ai/b1.jsonl", changed);
    importer.run(dir);
    assertThat(item(D2).path("confirmed").asInt()).isZero();
    assertThat(item(D2).path("reported").asBoolean()).isFalse();
    JsonNode kept = draft(session);
    assertThat(kept.path("reported").asBoolean()).isTrue();
    assertThat(kept.path("confirmed").asInt()).isZero(); // lượt đúng trước lần báo sai
    vote(35, doc, "dung"); // nháp là của giáo viên 35
    assertThat(draft(session).path("confirmed").asInt()).isEqualTo(1);
    assertThat(item(D2).path("confirmed").asInt()).isZero();
  }

  @Test
  @DisplayName("PO-104 · chữ và kết quả như cũ, chỉ đổi mã/nhãn bước: kho dùng chung lượt kiểm")
  void sameTextSharesVotes() throws Exception {
    write("source/lop.jsonl", d1());
    importer.run(dir);
    vote(35, D1, "dung");
    String key = item(D1).path("versionKey").asString();
    write("source/lop.jsonl", fxS1()); // s9 đổi nhãn sang ai
    importer.run(dir);
    assertThat(item(D1).path("versionKey").asString()).isNotEqualTo(key);
    assertThat(itemAs(35, D1).path("confirmed").asInt()).isEqualTo(1);
    assertThat(itemAs(35, D1).path("myVerdict").asString()).isEqualTo("dung");
  }

  @Test
  @DisplayName("PO-105 (e) · 'Dùng bài' nhiều lần cùng chữ chỉ thêm tối đa một phiên bản")
  void useDoesNotDuplicateVersions() throws Exception {
    write("ai/b1.jsonl", d2());
    importer.run(dir);
    String session = open();
    Map<String, String> body = Map.of("itemCode", D2);
    String draftId =
        call("/sessions/" + session + "/use", body).path("draft").path("id").asString();
    Map<String, Object> changed = d2();
    step(changed, 0, 1).put("text", "Bước đã sửa chữ");
    write("ai/b1.jsonl", changed);
    importer.run(dir);
    for (int n = 0; n < 3; n++) {
      call("/sessions/" + session + "/use", body);
    }
    assertThat(
            text(
                "SELECT latest_version::text FROM solution_doc WHERE draft_id = '" + draftId + "'"))
        .isEqualTo("2");
  }

  private JsonNode draft(String session) throws Exception {
    return ok(get(BASE + "/sessions/" + session, teacher())).path("draft");
  }

  private void edit(String file, String id, String field, String value) throws IOException {
    Path path = dir.resolve(file);
    StringBuilder out = new StringBuilder();
    for (String line : Files.readAllLines(path)) {
      if (!line.isBlank()) {
        var n = (tools.jackson.databind.node.ObjectNode) mapper.readTree(line);
        if (id.equals(n.path("id").asString())) {
          n.put(field, value);
        }
        out.append(mapper.writeValueAsString(n)).append('\n');
      }
    }
    Files.writeString(path, out);
  }

  // ---------------------------------------------------------------- PO-107: đáp án in

  private static final String L56 = "lop11-056";

  private static Map<String, Object> l56() {
    return line(
        L56, "ai", "claude-test", "y", part("a", "ai", "a", 2, "x"), part("b", "ai", "b", 2, "y"));
  }

  private void printedFile(String content) throws IOException {
    Files.createDirectories(dir.resolve("solfix"));
    Files.writeString(dir.resolve("solfix/ANSWER-PRINTED.jsonl"), content);
  }

  private static List<Boolean> revised(JsonNode item) {
    List<Boolean> out = new ArrayList<>();
    item.path("solutionParts").forEach(p -> out.add(p.path("answerRevised").asBoolean()));
    return out;
  }

  @Test
  @DisplayName(
      "PO-107 · tệp thật 29 dòng: lop11-056 chỉ ý b; bài mang cờ không bản ghi: null/false")
  void printedAnswers() throws Exception {
    printedFile(Files.readString(importer.dataPath().resolve("solfix/ANSWER-PRINTED.jsonl")));
    write("ai/b1.jsonl", l56());
    Map<String, Object> flagged = d2();
    flagged.put("flag", "nghi-dap-an-nguon-sai");
    flagged.put("note", "x");
    write("ai/b2.jsonl", flagged);
    Report r = importer.run(dir);
    assertThat(r.answerPrintedRejected()).isEmpty();
    assertThat(r.answerPrintedLoaded()).isEqualTo(29);
    JsonNode i = item(L56);
    assertThat(i.path("answerPrinted").asString()).startsWith("a) chứng minh; b) ");
    assertThat(revised(i)).containsExactly(false, true);
    JsonNode other = item(D2);
    assertThat(other.path("answerPrinted").isNull()).isTrue();
    assertThat(revised(other)).containsExactly(false);

    String rows = "SELECT string_agg(xmin::text, ',' ORDER BY item_code) FROM lego_answer_printed";
    String before = text(rows);
    assertThat(importer.run(dir).answerPrintedLoaded()).isEqualTo(29);
    assertThat(text(rows)).isEqualTo(before);
    assertThat(get(BASE + "/items/" + L56, token(ORG, TEACHER, Role.STUDENT)).statusCode())
        .isEqualTo(403);
    // PO-125 điểm 1: bản nháp còn đúng chữ đề mang đáp án in như bài kho
    assertThat(use(L56).path("answerPrinted")).isEqualTo(i.path("answerPrinted"));
  }

  @Test
  @DisplayName("PO-107 · dòng hỏng, id lạ, ý lạ: báo trong báo cáo, lượt nạp vẫn xong, giữ bản cũ")
  void badPrintedLines() throws Exception {
    String good = "{\"id\":\"lop11-056\",\"printed\":\"b) x\",\"parts\":[\"b\"]}\n";
    printedFile(good);
    write("ai/b1.jsonl", l56());
    importer.run(dir);
    printedFile(
        "{\"id\":\"lop11-056\",\"printed\":\n"
            + "{\"id\":\"khong-co-bai-nay\",\"printed\":\"x\",\"parts\":[\"\"]}\n"
            + "{\"id\":\""
            + D2
            + "\",\"printed\":\"x\",\"parts\":[\"z\"]}\n");
    Report r = importer.run(dir);
    assertThat(r.answerPrintedRejected()).extracting(x -> x.line()).containsExactly(1, 2, 3);
    assertThat(r.solfixBadLines()).isZero();
    assertThat(r.solutionsLoaded() + r.solutionsUnchanged()).isEqualTo(1);
    assertThat(LegoImportRunner.exitCode(r)).isEqualTo(1);
    assertThat(item(L56).path("answerPrinted").asString()).isEqualTo("b) x");
    printedFile("");
    importer.run(dir);
    assertThat(item(L56).path("answerPrinted").isNull()).isTrue();
    assertThat(revised(item(L56))).containsExactly(false, false);
  }

  // ---------------------------------------------------------------- PO-115 điểm 6: nguồn theo bước

  /** Chép đúng dòng thật của các bài vào tệp lời giải của ca. */
  private void realSolutions(String... codes) throws IOException {
    for (String sub : List.of("source", "ai")) {
      StringBuilder out = new StringBuilder();
      try (var files = Files.list(importer.dataPath().resolve("solutions/" + sub))) {
        for (Path f : files.filter(p -> p.toString().endsWith(".jsonl")).sorted().toList()) {
          for (String line : Files.readAllLines(f)) {
            for (String code : codes) {
              if (line.contains("\"" + code + "\"")
                  && code.equals(mapper.readTree(line).path("id").asString())) {
                out.append(line).append('\n');
              }
            }
          }
        }
      }
      Files.writeString(dir.resolve("solutions/" + sub + "/that.jsonl"), out);
    }
  }

  @Test
  @DisplayName("PO-115 điểm 6 · nguồn theo các bước, không theo solution_source của final/")
  void sourceFollowsSteps() throws Exception {
    String document = "lop11-011"; // nhãn thô ai, mọi bước là tài liệu
    String ai = "bs1-40"; // nhãn thô nguon, mọi bước là AI
    String mixed = "lop11-008"; // trộn
    String example = "lop11-056"; // trộn, ví dụ của AC-S4-107
    realSolutions(document, ai, mixed, example);
    importer.run(dir);

    for (var e : Map.of(document, "nguon", ai, "ai", mixed, "ai", example, "ai").entrySet()) {
      String code = e.getKey();
      JsonNode i = item(code);
      assertThat(i.path("solutionSource").asString()).as(code).isEqualTo(e.getValue());
      assertThat(suggestionOf(code).path("solutionSource").asString(""))
          .as(code)
          .isEqualTo(e.getValue());
      String id = open();
      JsonNode used = call("/sessions/" + id + "/use", Map.of("itemCode", code));
      String origin = code.equals(document) ? "source" : code.equals(ai) ? "ai" : "mixed";
      assertThat(used.path("draft").path("solutionOrigin").asString()).as(code).isEqualTo(origin);
      assertThat(used.path("draft").path("solutionSource").asString())
          .as(code)
          .isEqualTo(e.getValue());
      JsonNode saved =
          call("/sessions/" + id + "/save", Map.of("layers", Map.of("H", "H.CHOP"), "force", true));
      assertThat(saved.path("saved").path("solutionLabel").asString())
          .as(code)
          .isEqualTo(e.getValue());
      // AC-S4-107: mở bản lưu thì nguồn vẫn theo bài kho
      String own = "gv-" + savedRow(saved);
      assertThat(item(own).path("solutionOrigin").asString("")).as(code).isEqualTo(origin);
    }
    // xếp hạng trong cùng bậc: bài có bước tài liệu đứng trước bài có bước AI
    var order =
        index
            .get()
            .navigator()
            .suggest(
                new LegoLabels(
                    null, "H.CHOP", null, null, null, null, null, null, null, null, null))
            .stream()
            .map(x -> x.code())
            .toList();
    assertThat(order.indexOf(document)).isNotNegative().isLessThan(order.indexOf(ai));
  }

  @Test
  @DisplayName("AC-S4-108 · lời giải bản lưu khác lời giải bài kho thì không mượn nguồn của bài")
  void differentSavedSolutionHasOwnOrigin() throws Exception {
    String code = "lop11-056";
    realSolutions(code);
    importer.run(dir);
    forgetSaved();
    String id = open();
    call("/sessions/" + id + "/use", Map.of("itemCode", code));
    String own = saveOwn(id);
    assertThat(item(own).path("solutionOrigin").asString("")).isEqualTo("mixed");

    // hai lời giải tách nhau (ở đây lời giải bài kho đổi sau khi chốt): bản lưu theo chữ của nó
    Path file = dir.resolve("solutions/source/that.jsonl");
    var line = (ObjectNode) mapper.readTree(Files.readString(file).strip());
    ((ObjectNode) line.path("parts").get(0).path("steps").get(0)).put("text", "Bước đã viết lại.");
    Files.writeString(file, mapper.writeValueAsString(line) + "\n");
    importer.run(dir);

    JsonNode kept = item(own);
    assertThat(kept.path("solutionOrigin").isNull()).as(kept.toString()).isTrue();
    assertThat(kept.path("solutionSource").asString()).isEqualTo("ai");
  }

  @Test
  @DisplayName(
      "PO-123 ví dụ 1 · bài gốc bị gỡ rồi mới chốt: nguồn theo lúc lưu, không tra từng bước")
  void savedAfterBaseRemovedKeepsRecordedSource() throws Exception {
    String mixed = "lop11-056";
    String document = "lop11c7-ttsv-p15-vd16";
    realSolutions(mixed, document);
    importer.run(dir);
    forgetSaved();

    // web: 'ai' + không có nguồn bước -> "AI soạn"; 'nguon' -> "Từ tài liệu"
    for (var e : Map.of(mixed, "ai", document, "nguon").entrySet()) {
      String code = e.getKey();
      String id = open();
      call("/sessions/" + id + "/use", Map.of("itemCode", code));
      remove(code);
      JsonNode saved =
          call("/sessions/" + id + "/save", Map.of("layers", Map.of("H", "H.CHOP"), "force", true));
      String row = savedRow(saved);
      JsonNode own = item("gv-" + row);
      assertThat(own.path("solutionSource").asString()).as(code).isEqualTo(e.getValue());
      assertThat(own.path("solutionOrigin").isNull()).as(own.toString()).isTrue();
      assertThat(own.path("aiComposed").asBoolean(true)).as(code).isFalse();
      assertThat(own.path("figureNotice").isNull()).as(code).isTrue();
      assertThat(
              text(
                  "SELECT origin || ' ' || base_item_code FROM lego_contribution WHERE id = '"
                      + row
                      + "'"))
          .isEqualTo("chinh-sua " + code);
    }
  }

  @Test
  @DisplayName("PO-123 ví dụ 2 · chỉ đổi đáp số: nguồn vẫn theo bài kho, đáp số máy chưa kiểm")
  void changedAnswerKeepsOriginOfItem() throws Exception {
    String mixed = "lop11-056";
    realSolutions(mixed);
    importer.run(dir);
    forgetSaved();
    String id = open();
    String before =
        call("/sessions/" + id + "/use", Map.of("itemCode", mixed))
            .path("draft")
            .path("solution")
            .asString();
    call("/sessions/" + id + "/messages", Map.of("text", "sửa đáp số thành 80°"));
    JsonNode draft = call("/sessions/" + id + "/accept", Map.of()).path("draft");
    assertThat(draft.path("machine").asString()).isEqualTo("unchecked");

    JsonNode own = item(saveOwn(id));
    assertThat(own.path("answer").asString()).isEqualTo("80°");
    assertThat(own.path("solution").asString()).isEqualTo(before);
    assertThat(own.path("solutionOrigin").asString("")).isEqualTo("mixed");
    // web coi đáp số là "máy chưa kiểm" khi nhãn không phải 'nguon' và chưa đủ lượt kiểm
    assertThat(own.path("solutionSource").asString()).isEqualTo("ai");
    assertThat(own.path("confirmed").asInt()).isZero();
  }

  @Test
  @DisplayName(
      "PO-124 điểm 1 · bài không có đáp số chung: chốt được, mở lại ở Tìm đề và Kho của tôi")
  void blankAnswerCanBeSaved() throws Exception {
    // đáp số theo từng ý · bài tài liệu không in đáp án · trắc nghiệm không có đáp án
    String[] codes = {"bs1-0", "bs2-57", "bs2-60"};
    realSolutions(codes);
    importer.run(dir);
    forgetSaved();
    for (String code : codes) {
      String id = open();
      JsonNode used = call("/sessions/" + id + "/use", Map.of("itemCode", code));
      JsonNode draft = used.path("draft");
      assertThat(draft.path("answer").asString("")).as(code).isEmpty();
      assertThat(draft.path("solution").asString("")).as(code).isNotBlank();
      JsonNode saved = call("/sessions/" + id + "/save", Map.of("layers", Map.of(), "force", true));
      String docId = saved.path("saved").path("docId").asString("");
      assertThat(docId).as(saved.toString()).isNotEmpty();

      String own = "gv-" + savedRow(saved);
      JsonNode kept = item(own);
      assertThat(kept.path("answer").asString("")).as(code).isEmpty();
      assertThat(kept.path("solution").asString()).isEqualTo(draft.path("solution").asString());
      assertThat(kept.path("solutionSource").asString())
          .as(code)
          .isEqualTo(draft.path("solutionSource").asString());
      assertThat(kept.path("solutionOrigin").asString(""))
          .as(code)
          .isEqualTo(draft.path("solutionOrigin").asString(""));
      // "Tìm đề" chọn đúng các thẻ của bản lưu: bản lưu có trong danh sách gợi ý
      JsonNode labels =
          mapper.readTree(
              text(
                  "SELECT labels::text FROM lego_contribution WHERE id = '"
                      + own.substring(3)
                      + "'"));
      Map<String, String> layers = new java.util.LinkedHashMap<>();
      for (String facet : List.of("M", "H", "D")) {
        if (labels.path(facet).isString()) {
          layers.put(facet, labels.path(facet).asString());
        }
      }
      JsonNode first = labels.path("parts").path(0);
      for (String facet : List.of("C", "O")) {
        if (first.path(facet).isString()) {
          layers.put(facet, first.path(facet).asString());
        }
      }
      assertThat(foundByLayers(layers, own)).as(code + " " + layers).isTrue();

      String library = "/api/v1/teacher/library";
      JsonNode mine = ok(get(library + "?shelf=mine&limit=50", teacher()));
      assertThat(mine.path("items").toString()).as(code).contains(docId);
      assertThat(ok(get(library + "/problems/" + docId, teacher())).path("id").asString())
          .isEqualTo(docId);
    }
  }

  @Test
  @DisplayName("PO-124 điểm 1 · bài đáp số rỗng đang có đề xuất chờ: máy chủ từ chối chốt 409")
  void blankAnswerWithPendingProposalIsRefused() throws Exception {
    realSolutions("bs1-0");
    importer.run(dir);
    forgetSaved();
    String id = open();
    call("/sessions/" + id + "/use", Map.of("itemCode", "bs1-0"));
    JsonNode s = call("/sessions/" + id + "/messages", Map.of("text", "thêm câu tính thể tích"));
    assertThat(s.path("draft").path("proposal").path("state").asString()).isEqualTo("pending");
    HttpResponse<String> r =
        postJson(
            BASE + "/sessions/" + id + "/save",
            teacher(),
            mapper.writeValueAsString(Map.of("layers", Map.of("H", "H.CHOP"), "force", true)));
    assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
    assertThat(r.body()).contains("Còn một đề xuất đang chờ");
  }

  @Test
  @DisplayName("PO-124 việc 2 · đáp số dài hơn 100 ký tự còn đủ ở bản nháp và bản lưu")
  void longAnswerSurvives() throws Exception {
    String code = "l11d3-109";
    realSolutions(code);
    importer.run(dir);
    forgetSaved();
    String full = item(code).path("answer").asString();
    assertThat(full.length()).isGreaterThan(100);
    String id = open();
    JsonNode draft = call("/sessions/" + id + "/use", Map.of("itemCode", code)).path("draft");
    assertThat(draft.path("answer").asString("")).as("bản nháp").isEqualTo(full);
    assertThat(item(saveOwn(id)).path("answer").asString("")).as("bản lưu").isEqualTo(full);
  }

  private boolean foundByLayers(Map<String, String> layers, String code) throws Exception {
    String id = open();
    JsonNode s =
        ok(
            java.net.http.HttpClient.newHttpClient()
                .send(
                    HttpRequest.newBuilder(
                            URI.create(
                                "http://127.0.0.1:" + port + BASE + "/sessions/" + id + "/layers"))
                        .header("Authorization", "Bearer " + teacher())
                        .header("Content-Type", "application/json")
                        .PUT(
                            HttpRequest.BodyPublishers.ofString(
                                mapper.writeValueAsString(Map.of("layers", layers))))
                        .build(),
                    HttpResponse.BodyHandlers.ofString()));
    for (int page = 0; page < 30; page++) {
      for (JsonNode card : s.path("suggestions")) {
        if (code.equals(card.path("code").asString())) {
          return true;
        }
      }
      s = call("/sessions/" + id + "/messages", Map.of("text", "bài khác"));
    }
    return false;
  }

  private static final String NOT_OVERWRITTEN =
      "Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở \"Tìm đề\" vẫn giữ"
          + " đáp số và lời giải cũ; dòng \"Đề ghi\" ở \"Soát lời giải\" có thể đã đổi, thầy cô"
          + " kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt.";

  @Test
  @DisplayName(
      "BUG-S4-12 a, b · dùng bản lưu của mình: đổi đáp số thì 409, không đổi thì chốt như cũ")
  void changedAnswerOnOwnSavedIsNotSilentlyDropped() throws Exception {
    String own = savedWithAnswer("60°");

    String same = open();
    call("/sessions/" + same + "/use", Map.of("itemCode", own));
    assertThat(saveResponse(same).statusCode()).isEqualTo(200);

    String id = open();
    call("/sessions/" + id + "/use", Map.of("itemCode", own));
    answer(id, "80°");
    HttpResponse<String> r = saveResponse(id);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo(NOT_OVERWRITTEN);
    assertThat(item(own).path("answer").asString()).isEqualTo("60°");
    JsonNode after = ok(get(BASE + "/sessions/" + id, teacher()));
    assertThat(after.path("draft").path("answer").asString()).isEqualTo("80°");
    assertThat(after.path("saved").isNull()).as(after.toString()).isTrue();
  }

  @Test
  @DisplayName("BUG-S4-12 c · dùng bản lưu của mình, chỉ lời giải khác: 409")
  void changedSolutionOnOwnSavedIsNotSilentlyDropped() throws Exception {
    String own = savedWithAnswer("60°");
    String id = open();
    String draft =
        call("/sessions/" + id + "/use", Map.of("itemCode", own))
            .path("draft")
            .path("id")
            .asString();
    // bản lưu giữ lời giải khác chữ bản nháp đang có
    assertThat(
            jdbc.sql(
                    "UPDATE lego_contribution SET solution_version = NULL WHERE id = CAST(:id AS uuid)")
                .param("id", own.substring(3))
                .update())
        .isEqualTo(1);
    assertThat(draft).isNotEmpty();
    HttpResponse<String> r = saveResponse(id);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo(NOT_OVERWRITTEN);
  }

  @Test
  @DisplayName("BUG-S4-12 d · cùng một phiên: chốt xong, đổi đáp số, chốt lần nữa: 409")
  void changedAnswerAfterSaveInSameSessionIsRefused() throws Exception {
    realSolutions("lop11-021");
    importer.run(dir);
    forgetSaved();
    String id = open();
    call("/sessions/" + id + "/use", Map.of("itemCode", "lop11-021"));
    answer(id, "60°");
    String own = saveOwn(id);
    assertThat(saveResponse(id).statusCode()).isEqualTo(200);
    answer(id, "80°");
    HttpResponse<String> r = saveResponse(id);
    assertThat(r.statusCode()).as(r.body()).isEqualTo(409);
    assertThat(json(r).path("message").asString()).isEqualTo(NOT_OVERWRITTEN);
    assertThat(item(own).path("answer").asString()).isEqualTo("60°");
  }

  @Test
  @DisplayName("NG-14 a · bản nháp từ bản lưu gv-: đáp số luôn ở trạng thái chưa kiểm")
  void draftFromOwnSavedIsUnchecked() throws Exception {
    String own = savedWithAnswer("80°");
    String id = open();
    JsonNode draft = call("/sessions/" + id + "/use", Map.of("itemCode", own)).path("draft");
    assertThat(draft.path("answer").asString()).isEqualTo("80°");
    assertThat(draft.path("machine").asString()).isEqualTo("unchecked");
    // lượt kiểm máy đã đạt ở phiên bản này vẫn không xác nhận số thầy cô tự gõ
    verify("CAST('" + draft.path("id").asString() + "' AS uuid)");
    JsonNode again = ok(get(BASE + "/sessions/" + id, teacher()));
    assertThat(again.path("draft").path("machine").asString()).isEqualTo("unchecked");
    assertThat(saveResponse(id).statusCode()).isEqualTo(200);
    assertThat(
            ok(get(BASE + "/sessions/" + id, teacher())).path("draft").path("machine").asString())
        .isEqualTo("unchecked");
  }

  /** Giả lượt kiểm máy đã đạt cho mọi phiên bản lời giải của nháp. */
  private void verify(String draftId) {
    String versions =
        " FROM solution_version WHERE doc_id = (SELECT doc_id FROM problem_draft WHERE id = "
            + draftId
            + ")";
    jdbc.sql(
            "INSERT INTO step_check_result (org_id, version_id, step_no, status, reason)"
                + " SELECT org_id, id, 1, 'pass', 'ca kiểm'"
                + versions
                + " ON CONFLICT DO NOTHING")
        .update();
    assertThat(
            jdbc.sql(
                    "UPDATE solution_version SET final_state = 'match', machine_status = 'verified',"
                        + " checked_at = now() WHERE id IN (SELECT id"
                        + versions
                        + ")")
                .update())
        .isPositive();
  }

  @Test
  @DisplayName(
      "BUG-S4-13 · NỢ: phiên khác đổi đáp số ghi đè 'Đề ghi' của bản đã lưu (hành vi hiện tại)")
  void otherSessionOverwritesStatedAnswerDebt() throws Exception {
    realSolutions("lop11-021");
    importer.run(dir);
    forgetSaved();
    String first = open();
    call("/sessions/" + first + "/use", Map.of("itemCode", "lop11-021"));
    answer(first, "60°");
    String own = saveOwn(first);
    assertThat(statedOfSaved(own)).isEqualTo("60°");

    String second = open();
    call("/sessions/" + second + "/use", Map.of("itemCode", own));
    answer(second, "80°");
    // NỢ (BUG-S4-13): đúng ra vẫn 60°. Phiên thứ hai dùng lại nháp và sổ lời giải của bản lưu
    assertThat(statedOfSaved(own)).isEqualTo("80°");
    assertThat(saveResponse(second).statusCode()).isEqualTo(409);
    assertThat(statedOfSaved(own)).isEqualTo("80°");
    assertThat(item(own).path("answer").asString()).isEqualTo("60°");

    // đường đối chứng của người bấm: "Dùng bài" lại bài kho cũng ghi đè
    String third = open();
    call("/sessions/" + third + "/use", Map.of("itemCode", "lop11-021"));
    answer(third, "90°");
    assertThat(statedOfSaved(own)).isEqualTo("90°");
  }

  /** "Đề ghi" ở "Soát lời giải" của bản lưu. */
  private String statedOfSaved(String own) throws Exception {
    String doc =
        text("SELECT doc_id::text FROM lego_contribution WHERE id = '" + own.substring(3) + "'");
    return ok(get("/api/v1/teacher/solutions/" + doc, teacher()))
        .path("answers")
        .path("stated")
        .asString("");
  }

  private String savedWithAnswer(String value) throws Exception {
    realSolutions("lop11-021");
    importer.run(dir);
    forgetSaved();
    String id = open();
    call("/sessions/" + id + "/use", Map.of("itemCode", "lop11-021"));
    answer(id, value);
    return saveOwn(id);
  }

  private void answer(String id, String value) throws Exception {
    call("/sessions/" + id + "/messages", Map.of("text", "sửa đáp số thành " + value));
    call("/sessions/" + id + "/accept", Map.of());
  }

  private HttpResponse<String> saveResponse(String id) throws Exception {
    return postJson(
        BASE + "/sessions/" + id + "/save",
        teacher(),
        mapper.writeValueAsString(Map.of("layers", Map.of("H", "H.CHOP"), "force", true)));
  }

  @Test
  @DisplayName("CR-S4-34 · bản nháp Dùng bài còn đúng chữ đề mang cờ và đáp án in của bài kho")
  void draftCarriesItemWarnings() throws Exception {
    String[] codes = {"oxd5-116", "l11d4-108", "bs2-118", "bs2-17", "lop11-056", "lop11-021"};
    // đúng kho thật: cờ nằm ở tệp nào cũng nạp, kể cả bài có dòng NOSOL bên tài liệu
    for (String sub : List.of("solutions/source", "solutions/ai", "solfix")) {
      Files.createDirectories(dir.resolve(sub));
      try (var files = Files.list(importer.dataPath().resolve(sub))) {
        for (Path f : files.filter(Files::isRegularFile).toList()) {
          Files.copy(f, dir.resolve(sub).resolve(f.getFileName()));
        }
      }
    }
    importer.run(dir);
    forgetSaved();
    for (String code : codes) {
      JsonNode item = item(code);
      String id = open();
      JsonNode draft = call("/sessions/" + id + "/use", Map.of("itemCode", code)).path("draft");
      System.out.println(
          "CR34 "
              + code
              + " flag="
              + item.path("flag")
              + " item="
              + item.path("warnings")
              + " / "
              + item.path("answerPrinted")
              + " draft="
              + draft.path("warnings")
              + " / "
              + draft.path("answerPrinted"));
      List<String> expected = new java.util.ArrayList<>();
      item.path("warnings").forEach(w -> expected.add(w.asString()));
      assertThat(draft.has("flag")).as(code).isTrue();
      assertThat(draft.path("flag")).as(code).isEqualTo(item.path("flag"));
      if (code.equals("oxd5-116")) {
        assertThat(draft.path("flag").asString()).isEqualTo("de-thieu-du-kien");
      }
      List<String> got = new java.util.ArrayList<>();
      draft.path("warnings").forEach(w -> got.add(w.asString()));
      assertThat(draft.has("warnings") && draft.has("answerPrinted")).as(code).isTrue();
      assertThat(got).as(code).isEqualTo(expected);
      assertThat(draft.path("answerPrinted")).as(code).isEqualTo(item.path("answerPrinted"));
    }
    String id = open();
    JsonNode used = call("/sessions/" + id + "/use", Map.of("itemCode", "lop11-056"));
    assertThat(used.path("draft").path("answerPrinted").asString("")).isNotEmpty();
    call("/sessions/" + id + "/messages", Map.of("text", "thêm câu tính thể tích"));
    JsonNode edited = call("/sessions/" + id + "/accept", Map.of()).path("draft");
    assertThat(edited.path("flag").isNull()).isTrue();
    assertThat(edited.path("warnings").isNull()).as(edited.toString()).isTrue();
    assertThat(edited.path("answerPrinted").isNull()).isTrue();
  }

  /** Bản đã lưu không bị dọn giữa các ca, mà một chữ đề chỉ lưu được một bản. */
  private void forgetSaved() {
    // nháp cùng chữ đề bị dùng lại giữa các ca (UAT-05): đổi chữ nháp cũ để ca bắt đầu sạch
    jdbc.sql("UPDATE problem_draft SET statement = 'ca cũ ' || id WHERE owner_user_id = :t")
        .param("t", TEACHER)
        .update();
    jdbc.sql("DELETE FROM lego_contribution WHERE owner_user_id = :t").param("t", TEACHER).update();
  }

  private void remove(String code) throws IOException {
    for (String sub : List.of("items", "final")) {
      try (var files = Files.list(dir.resolve(sub))) {
        for (Path f : files.filter(p -> p.toString().endsWith(".jsonl")).toList()) {
          List<String> kept = new java.util.ArrayList<>();
          for (String line : Files.readAllLines(f)) {
            if (line.isBlank() || !code.equals(mapper.readTree(line).path("id").asString())) {
              kept.add(line);
            }
          }
          Files.write(f, kept);
        }
      }
    }
    importer.run(dir);
    assertThat(
            text(
                "SELECT count(*)::text FROM lego_item WHERE status = 'chot' AND code = '"
                    + code
                    + "'"))
        .isEqualTo("0");
  }

  private String saveOwn(String id) throws Exception {
    JsonNode saved =
        call("/sessions/" + id + "/save", Map.of("layers", Map.of("H", "H.CHOP"), "force", true));
    return "gv-" + savedRow(saved);
  }

  private String savedRow(JsonNode saved) {
    return text(
        "SELECT id::text FROM lego_contribution WHERE doc_id = '"
            + saved.path("saved").path("docId").asString()
            + "' ORDER BY id DESC LIMIT 1");
  }

  // ---------------------------------------------------------------- PO-110: tag lớp

  private void gradeFile(String content) throws IOException {
    Files.createDirectories(dir.resolve("grade"));
    Files.writeString(dir.resolve("grade/GRADE.jsonl"), content);
  }

  private static String grade(String id, String grades, boolean legacy) {
    return "{\"id\":\""
        + id
        + "\",\"grades\":"
        + grades
        + ",\"basis\":\"x\",\"sure\":true,\"gradesLegacy\":"
        + legacy
        + "}\n";
  }

  private static void assertGrades(JsonNode node, boolean legacy, int... grades) {
    assertThat(node.path("grades").isArray()).isTrue();
    List<Integer> got = new ArrayList<>();
    node.path("grades").forEach(g -> got.add(g.asInt()));
    assertThat(got).containsExactlyElementsOf(java.util.Arrays.stream(grades).boxed().toList());
    assertThat(node.path("gradesLegacy").isBoolean()).isTrue();
    assertThat(node.path("gradesLegacy").asBoolean()).isEqualTo(legacy);
    assertThat(node.has("basis")).isFalse();
    assertThat(node.has("sure")).isFalse();
  }

  @Test
  @DisplayName("PO-110 · bài và thẻ gợi ý trả grades / gradesLegacy; chưa có tag: [] / false")
  void grades() throws Exception {
    gradeFile(grade(D1, "[11]", false) + grade(D2, "[12]", true) + grade(L56, "[11,12]", false));
    write("source/lop.jsonl", d1());
    Report r = importer.run(dir);
    assertThat(r.gradesRejected()).isEmpty();
    assertThat(r.gradesLoaded()).isEqualTo(3);
    assertGrades(item(D1), false, 11);
    assertGrades(item(D2), true, 12);
    assertGrades(item(L56), false, 11, 12);
    assertGrades(item(D8), false);
    assertGrades(suggestionOf(D1), false, 11);
    assertGrades(suggestionOf(D2), true, 12);
    // CR-S4-14: tệp rỗng trong khi kho có bài: từ chối, không gỡ lớp
    gradeFile("");
    Report empty = importer.run(dir);
    assertThat(empty.gradesRejected())
        .extracting(x -> x.file())
        .containsExactly("grade/GRADE.jsonl");
    assertThat(LegoImportRunner.exitCode(empty)).isEqualTo(1);
    assertGrades(suggestionOf(D1), false, 11);
  }

  @Test
  @DisplayName(
      "PO-110 · nạp lần hai không ghi gì; đổi một dòng chỉ ghi dòng đó; thiếu dòng thì giữ lớp cũ")
  void gradesTwice() throws Exception {
    gradeFile(grade(D1, "[11]", false) + grade(D2, "[12]", true));
    importer.run(dir);
    String rows = "SELECT string_agg(xmin::text, ',' ORDER BY item_code) FROM lego_item_grade";
    String before = text(rows);
    Report again = importer.run(dir);
    assertThat(again.gradesLoaded()).isZero();
    assertThat(again.gradesUnchanged()).isEqualTo(2);
    assertThat(text(rows)).isEqualTo(before);

    gradeFile(grade(D1, "[11,12]", false));
    Report changed = importer.run(dir);
    assertThat(changed.gradesLoaded()).isEqualTo(1);
    assertGrades(item(D1), false, 11, 12);
    // CR-S4-22: thiếu dòng không gỡ lớp
    assertGrades(item(D2), true, 12);
    assertThat(LegoImportRunner.exitCode(changed)).isEqualTo(1);

    // tệp vắng mặt: giữ bản đã nạp, báo từ chối (CR-S4-14)
    Files.delete(dir.resolve("grade/GRADE.jsonl"));
    Report absent = importer.run(dir);
    assertThat(absent.gradesLoaded() + absent.gradesUnchanged()).isZero();
    assertThat(LegoImportRunner.exitCode(absent)).isEqualTo(1);
    assertThat(absent.itemsWithoutGrade()).isEqualTo(absent.items() - 2);
    assertGrades(item(D1), false, 11, 12);
  }

  @Test
  @DisplayName("CR-S4-22 · tệp lớp cắt cụt còn 10 dòng: giữ lớp cũ, báo số bài, thoát mã 1")
  void truncatedGradeFileKeepsGrades() throws Exception {
    var codes =
        jdbc.sql("SELECT code FROM lego_item ORDER BY code LIMIT 25").query(String.class).list();
    StringBuilder all = new StringBuilder();
    codes.forEach(c -> all.append(grade(c, "[11]", false)));
    gradeFile(all.toString());
    assertThat(importer.run(dir).gradesRejected()).isEmpty();

    StringBuilder cut = new StringBuilder();
    codes.subList(0, 10).forEach(c -> cut.append(grade(c, "[11]", false)));
    gradeFile(cut.toString());
    Report r = importer.run(dir);
    assertThat(r.gradesRejected()).singleElement().asString().contains("15 bài");
    assertThat(LegoImportRunner.exitCode(r)).isEqualTo(1);
    assertThat(text("SELECT count(*)::text FROM lego_item_grade")).isEqualTo("25");
  }

  @Test
  @DisplayName("PO-110 · dòng hỏng: liệt kê, lượt nạp vẫn xong, dòng tốt được ghi, giữ bản cũ")
  void badGradeLines() throws Exception {
    gradeFile(grade(D1, "[11]", false));
    importer.run(dir);
    gradeFile(
        "{\"id\":\""
            + D1
            + "\",\"grades\":\n"
            + grade("khong-co-bai-nay", "[11]", false)
            + grade(D1, "[9]", false)
            + grade(D1, "[\"11\"]", false)
            + grade(D1, "[11.5]", false)
            + grade(D1, "[12,11]", false)
            + grade(D1, "[11,11]", false)
            + grade(D1, "11", false)
            + "{\"id\":\""
            + D1
            + "\",\"grades\":[11],\"gradesLegacy\":\"false\"}\n"
            + "[1]\n"
            + grade(D2, "[12]", true)
            + grade(D2, "[11]", false));
    Report r = importer.run(dir);
    assertThat(r.gradesRejected())
        .extracting(x -> x.line())
        .containsExactly(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12);
    assertThat(r.gradesLoaded()).isEqualTo(1);
    assertThat(LegoImportRunner.exitCode(r)).isEqualTo(1);
    assertGrades(item(D1), false, 11);
    assertGrades(item(D2), true, 12);
  }

  // ---------------------------------------------------------------- soát code S2 (CR-S2-*)

  private String useInSession(String session, String code) throws Exception {
    return call("/sessions/" + session + "/use", Map.of("itemCode", code))
        .path("draft")
        .path("id")
        .asString();
  }

  @Test
  @DisplayName("CR-S2-01 · nạp về đúng chữ một khối cũ: nháp và bài kho giữ cảnh báo, lượt đúng")
  void oldBlockTextComingBackKeepsItsVotes() throws Exception {
    blockSolution(D1, d1Block());
    importer.run(dir);
    String session = open();
    String doc = useInSession(session, D1);
    vote(35, doc, "sai");
    vote(36, D1, "dung");
    Map<String, Object> other = d1();
    step(other, 0, 0).put("text", "Chép bước khác");
    write("source/lop.jsonl", other);
    importer.run(dir);
    assertThat(draft(session).path("reported").asBoolean()).isTrue();
    write("source/lop.jsonl", d1());
    importer.run(dir);
    for (JsonNode x : List.of(draft(session), item(D1))) {
      assertThat(x.path("reported").asBoolean()).isTrue();
      assertThat(x.path("confirmed").asInt()).isEqualTo(1);
    }
    String after = votes();
    importer.run(dir);
    assertThat(votes()).isEqualTo(after);
  }

  /** Trạng thái ngay sau V889 trên dữ liệu nạp từ S1: chưa có khoá nào. */
  private String s1StateWithAReportedDraft() throws Exception {
    write("source/lop.jsonl", d1());
    importer.run(dir);
    String session = open();
    String doc = useInSession(session, D1);
    vote(35, doc, "sai");
    for (String sql :
        List.of(
            "DELETE FROM lego_doc_check",
            "DELETE FROM lego_solution_key",
            "DELETE FROM lego_check_carried",
            "UPDATE lego_item_solution SET check_key = NULL")) {
      jdbc.sql(sql).update();
    }
    return session;
  }

  @Test
  @DisplayName("CR-S2-02 (a)(b) · V891 đưa bản S1 vào bảng khoá; nạp đổi chữ nháp vẫn còn cảnh báo")
  void s1RowsKeepTheirKeyThroughTheUpgrade() throws Exception {
    String session = s1StateWithAReportedDraft();
    try (var sql =
        getClass().getResourceAsStream("/db/migration/V891__lego_check_key_backfill.sql")) {
      jdbc.sql(new String(sql.readAllBytes(), StandardCharsets.UTF_8)).update();
    }
    assertThat(draft(session).path("reported").asBoolean()).isTrue();
    Map<String, Object> other = d1();
    step(other, 0, 0).put("text", "Chép bước khác");
    write("source/lop.jsonl", other);
    importer.run(dir);
    assertThat(draft(session).path("reported").asBoolean()).isTrue();
    assertThat(item(D1).path("reported").asBoolean()).isFalse();
  }

  @Test
  @DisplayName("CR-S2-02 (c) · lần nạp đầu sau V889 chỉ đổi nhãn bước: bài kho giữ cảnh báo")
  void s1RowsKeepTheirVotesWhenOnlyLabelsChange() throws Exception {
    s1StateWithAReportedDraft();
    write("source/lop.jsonl", fxS1());
    importer.run(dir);
    assertThat(item(D1).path("reported").asBoolean()).isTrue();
  }

  @Test
  @DisplayName(
      "CR-S2-03 · người đã đổi 'sai' sang 'đúng': cảnh báo vẫn chuyển, nút không chọn 'sai'")
  void warningOnlyVoteDoesNotReselectWrong() throws Exception {
    blockSolution(D1, "Một khối chữ khác");
    importer.run(dir);
    vote(36, D1, "sai");
    vote(36, D1, "dung");
    write("source/lop.jsonl", d1());
    importer.run(dir);
    JsonNode i = itemAs(36, D1);
    assertThat(i.path("reported").asBoolean()).isTrue();
    assertThat(i.path("confirmed").asInt()).isZero();
    assertThat(i.path("myVerdict").isNull()).isTrue();
  }

  @Test
  @DisplayName("CR-S2-04 · chuỗi bị cắt theo sổ: 'Dùng bài' nhiều lần vẫn một phiên bản")
  void useDoesNotDuplicateCutText() throws Exception {
    blockSolution("thithu3-83", "x".repeat(2500) + "\nhết");
    importer.run(dir);
    String session = open();
    String draftId = "";
    for (int n = 0; n < 4; n++) {
      draftId = useInSession(session, "thithu3-83");
    }
    assertThat(
            text(
                "SELECT latest_version::text FROM solution_doc WHERE draft_id = '" + draftId + "'"))
        .isEqualTo("1");
  }

  @Test
  @DisplayName("CR-S2-05 · dòng đáp án in xấu (ý null, ký tự NUL) bị từ chối riêng")
  void badPrintedValuesAreOneRejectedLine() throws Exception {
    printedFile(
        "{\"id\":\""
            + D2
            + "\",\"printed\":\"x\",\"parts\":[null]}\n"
            + "{\"id\":\"lop11-056\",\"printed\":\"a\\u0000b\",\"parts\":[\"b\"]}\n");
    write("ai/b1.jsonl", d2());
    Report r = importer.run(dir);
    assertThat(r.answerPrintedRejected()).extracting(x -> x.line()).containsExactly(1, 2);
    assertThat(r.solutionsLoaded()).isEqualTo(1);
  }

  @Test
  @DisplayName("CR-S2-05 · đúng/sai hơn bốn ý không làm chết lượt nạp: ý thừa chưa so máy")
  void fiveStatementsDoNotKillTheImport() throws Exception {
    Path file = dir.resolve("items/" + lotOf(D4));
    StringBuilder out = new StringBuilder();
    for (String line : Files.readAllLines(file)) {
      if (!line.isBlank()) {
        var n = (tools.jackson.databind.node.ObjectNode) mapper.readTree(line);
        if (D4.equals(n.path("id").asString())) {
          ((tools.jackson.databind.node.ArrayNode) n.get("parts"))
              .addObject()
              .put("id", "e")
              .put("text", "y");
        }
        out.append(mapper.writeValueAsString(n)).append('\n');
      }
    }
    Files.writeString(file, out);
    Map<String, Object> l = ds(D4, "ai", "claude-test", "ĐĐSĐ");
    @SuppressWarnings("unchecked")
    List<Object> list = new ArrayList<>((List<Object>) l.get("parts"));
    list.add(part("e", "ai", "x", 2, "Đ"));
    l.put("parts", list);
    write("ai/b1.jsonl", l);
    assertThat(importer.run(dir).solutionsLoaded()).isEqualTo(1);
    assertThat(matches(item(D4)).get(4)).isEqualTo("khong-chuan-hoa-duoc");
  }

  @Test
  @DisplayName("CR-S2-06 · bài trộn: cờ cảnh báo và first_final của dòng AI đi theo ý AI giải")
  void mixedKeepsTheAiLineWarnings() throws Exception {
    sourceAnswer(D4, "ĐSSĐ");
    Map<String, Object> source = ds(D4, "source", byFile(3), "ĐSSĐ");
    source.put("flag", "nguon-giai-mot-phan");
    part(source, 1).put("steps", new ArrayList<>());
    result(source, 1).put("value", null);
    Map<String, Object> ai = ds(D4, "ai", "claude-test", "ĐSSĐ");
    ai.put("flag", "nghi-dap-an-nguon-sai");
    ai.put("first_final", "ĐĐSĐ");
    write("source/lop.jsonl", source);
    write("ai/b1.jsonl", ai);
    assertThat(importer.run(dir).solutionsRejected()).isEmpty();
    JsonNode i = item(D4);
    assertThat(i.path("warnings").toString()).isEqualTo("[\"nghi-dap-an-nguon-sai\"]");
    assertThat(changed(i)).containsExactly(false, true, false, false);
  }

  // ---------------------------------------------------------------- tệp mẫu

  private static Map<String, Object> d1() {
    return line(D1, "source", byFile(15), "C", part("", "source", "Chép bước ", 9, "C"));
  }

  private static Map<String, Object> d2() {
    return line(D2, "ai", "claude-test", "C", part("", "ai", "Máy bước ", 3, "C"));
  }

  private static Map<String, Object> d3() {
    Map<String, Object> l = line(D3, "ai", "claude-test", "6", part("", "ai", "Đếm ", 2, "6"));
    l.put("first_final", "DAP-AN-LAN-DAU");
    l.put("note", "GHI-CHU-NOI-BO");
    l.put("check", map("method", "logic", "note", "KIEM-NOI-BO"));
    l.put("flag", "nhieu-dap-an");
    return l;
  }

  private static Map<String, Object> fxS1() {
    Map<String, Object> l = d1();
    step(l, 0, 8).put("origin", "ai");
    return l;
  }

  private static Map<String, Object> fxS6Source() {
    Map<String, Object> b = part("b", "source", "Nguồn b", 0, null);
    Map<String, Object> l =
        line(D8, "source", byFile(73), null, part("a", "source", "Nguồn a", 3, "x"), b);
    l.put("flag", "nguon-giai-mot-phan");
    return l;
  }

  private static Map<String, Object> d8Ai() {
    return line(
        D8,
        "ai",
        "claude-test",
        "y",
        part("a", "ai", "Máy a", 2, "x"),
        part("b", "ai", "Máy b", 2, "y"));
  }

  private static Map<String, Object> byFile(int page) {
    return map("file", "lop11c7/tep.pdf", "page", page);
  }

  @SafeVarargs
  private static Map<String, Object> line(
      String id, String origin, Object by, String fin, Map<String, Object>... parts) {
    return map(
        "id",
        id,
        "origin",
        origin,
        "by",
        by,
        "date",
        "2026-12-28",
        "parts",
        new ArrayList<>(List.of(parts)),
        "final",
        fin,
        "check",
        map("method", "copy"),
        "confidence",
        0.9,
        "flag",
        null);
  }

  private static Map<String, Object> part(
      String part, String origin, String prefix, int steps, String value) {
    List<Object> list = new ArrayList<>();
    for (int n = 1; n <= steps; n++) {
      list.add(map("sid", "s" + n, "origin", origin, "text", prefix + n));
    }
    return map(
        "part",
        part,
        "steps",
        list,
        "result",
        map("origin", origin, "value", value, "text", value == null ? "" : "Kết quả " + value));
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> part(Map<String, Object> line, int p) {
    return (Map<String, Object>) ((List<Object>) line.get("parts")).get(p);
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> step(Map<String, Object> line, int p, int s) {
    return (Map<String, Object>) ((List<Object>) part(line, p).get("steps")).get(s);
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> result(Map<String, Object> line, int p) {
    return (Map<String, Object>) part(line, p).get("result");
  }

  private static Map<String, Object> map(Object... kv) {
    Map<String, Object> out = new LinkedHashMap<>();
    for (int i = 0; i < kv.length; i += 2) {
      out.put((String) kv[i], kv[i + 1]);
    }
    return out;
  }

  // ---------------------------------------------------------------- tiện ích

  private void write(String file, Map<String, Object> line) throws IOException {
    Files.writeString(dir.resolve("solutions/" + file), RAW.writeValueAsString(line) + "\n");
  }

  private void append(String file, String raw) throws IOException {
    Files.writeString(dir.resolve("solutions/" + file), raw, StandardOpenOption.APPEND);
  }

  private String lotOf(String code) throws IOException {
    try (var files = Files.list(dir.resolve("items"))) {
      for (Path f : files.toList()) {
        if (Files.readString(f).contains("\"" + code + "\"")) {
          return f.getFileName().toString();
        }
      }
    }
    throw new IllegalStateException("không thấy " + code);
  }

  private String teacher() {
    return token(ORG, TEACHER, Role.TEACHER);
  }

  private JsonNode ok(HttpResponse<String> r) {
    assertThat(r.statusCode()).as(r.body()).isEqualTo(200);
    return json(r);
  }

  private JsonNode item(String code) throws Exception {
    return ok(get(BASE + "/items/" + code, teacher()));
  }

  private JsonNode call(String path, Object body) throws Exception {
    return ok(postJson(BASE + path, teacher(), mapper.writeValueAsString(body)));
  }

  private JsonNode check(String code, String verdict) throws Exception {
    return call("/solutions/check", Map.of("itemCode", code, "verdict", verdict));
  }

  private String open() throws Exception {
    return call("/sessions", Map.of()).path("id").asString();
  }

  /** Thẻ gợi ý của bài: nói đúng đề của bài rồi xin "bài khác" tới khi thấy. */
  private JsonNode suggestionOf(String code) throws Exception {
    JsonNode item = item(code);
    String stem = item.path("stem").asString();
    // đề có ý hỏi thì gõ cả ý, để đủ điều kiện ra danh sách
    for (JsonNode part : item.path("parts")) {
      stem += " " + part.asString();
    }
    String id = open();
    JsonNode s = call("/sessions/" + id + "/messages", Map.of("text", stem));
    for (int page = 0; page < 30; page++) {
      for (JsonNode card : s.path("suggestions")) {
        if (code.equals(card.path("code").asString())) {
          return card;
        }
      }
      s = call("/sessions/" + id + "/messages", Map.of("text", "bài khác"));
    }
    throw new AssertionError("không thấy " + code + " trong gợi ý: " + s.path("suggestions"));
  }

  private JsonNode use(String code) throws Exception {
    return call("/sessions/" + open() + "/use", Map.of("itemCode", code)).path("draft");
  }

  private String text(String sql) {
    return jdbc.sql(sql).query(String.class).single();
  }
}
