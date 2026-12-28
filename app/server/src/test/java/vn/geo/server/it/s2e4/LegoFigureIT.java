package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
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
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.it.e1.AbstractE1IT;

/** PO-119 điểm 1 (AC-S4-97…104): dòng báo đề gốc có hình mà app không hiện. Kho thật. */
class LegoFigureIT extends AbstractE1IT {

  private static final UUID ORG = UUID.fromString("00000000-0000-7000-8002-000000840001");
  private static final String BASE = "/api/v1/teacher/lego";
  private static final String NOTICE = "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu.";
  private static final String EXAMPLE =
      "Hình chóp S.ABC, đáy tam giác cân, SA ⊥ (ABC). H là trung điểm SB, K là trung điểm SC. "
          + "Tính góc giữa (AHK) và (ABC).";

  @Autowired LegoImportService importer;
  @Autowired JdbcClient jdbc;
  @TempDir Path dir;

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
  }

  @AfterEach
  void reset() throws Exception {
    post("/test-hooks/ai/reset", null, "{}");
  }

  @Test
  @DisplayName("AC-S4-97, 98, 102, 104 · mở bài: có cờ thì có câu, kể cả chưa có tệp hình")
  void itemNotice() throws Exception {
    for (String code : List.of("bs2-63", "bs2-57", "bs1-0")) {
      JsonNode item = ok(get(BASE + "/items/" + code, tk(1)));
      assertThat(item.path("figureNotice").asString()).as(code).isEqualTo(NOTICE);
      assertThat(item.toString()).doesNotContain("/fig/");
    }
    JsonNode plain = ok(get(BASE + "/items/lop11-056", tk(1)));
    assertThat(plain.has("figureNotice")).isTrue();
    assertThat(plain.path("figureNotice").isNull()).isTrue();
  }

  @Test
  @DisplayName("AC-S4-99, 100 · nháp 'Dùng bài': sửa đề thì mất câu, hoàn tác thì hiện lại")
  void draftNotice() throws Exception {
    String id = open(2);
    assertThat(notice(use(2, id, "bs2-63"))).isEqualTo(NOTICE);
    assertThat(notice(ok(get(BASE + "/sessions/" + id, tk(2))))).isEqualTo(NOTICE);

    call(2, "/sessions/" + id + "/messages", Map.of("text", "thêm câu tính thể tích"));
    JsonNode edited = call(2, "/sessions/" + id + "/accept", Map.of());
    assertThat(edited.path("draft").path("parts").size()).isPositive();
    assertThat(edited.path("draft").path("figureNotice").isNull()).isTrue();
    assertThat(ok(get(BASE + "/sessions/" + id, tk(2))).path("draft").path("figureNotice").isNull())
        .isTrue();

    assertThat(notice(call(2, "/sessions/" + id + "/undo", Map.of()))).isEqualTo(NOTICE);
  }

  @Test
  @DisplayName("AC-S4-98 · nháp từ bài không cờ và nháp 'Tạo mới với AI' không có câu")
  void draftWithoutNotice() throws Exception {
    String id = open(3);
    assertThat(use(3, id, "lop11-056").path("draft").path("figureNotice").isNull()).isTrue();

    String made = open(4);
    use(4, made, "bs2-63");
    call(4, "/sessions/" + made + "/discard", Map.of());
    call(4, "/sessions/" + made + "/messages", Map.of("text", EXAMPLE));
    JsonNode created = call(4, "/sessions/" + made + "/create", Map.of());
    assertThat(created.path("draft").has("figureNotice")).isTrue();
    assertThat(created.path("draft").path("figureNotice").isNull()).isTrue();
  }

  @Test
  @DisplayName("CR-S4-27 · bài gốc bị gỡ khỏi kho: phiên vẫn xem, nhắn, nhận, hoàn tác, chốt được")
  void removedBaseKeepsSession() throws Exception {
    String id = open(5);
    use(5, id, "bs2-63");
    remove("bs2-63");
    assertThat(get(BASE + "/items/bs2-63", tk(5)).statusCode()).isEqualTo(404);

    JsonNode seen = ok(get(BASE + "/sessions/" + id, tk(5)));
    assertThat(seen.path("draft").has("figureNotice")).isTrue();
    assertThat(seen.path("draft").path("figureNotice").isNull()).isTrue();
    call(5, "/sessions/" + id + "/messages", Map.of("text", "thêm câu tính thể tích"));
    JsonNode edited = call(5, "/sessions/" + id + "/accept", Map.of());
    assertThat(edited.path("draft").path("parts").size()).isPositive();
    JsonNode back = call(5, "/sessions/" + id + "/undo", Map.of());
    assertThat(back.path("draft").path("figureNotice").isNull()).isTrue();
    JsonNode saved =
        call(
            5, "/sessions/" + id + "/save", Map.of("layers", Map.of("H", "H.CHOP"), "force", true));
    assertThat(saved.path("saved").isNull()).as(saved.toString()).isFalse();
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
  }

  @Test
  @DisplayName("PO-119 · nạp kho ghi cờ hình, đếm đúng; nạp lần hai không đổi")
  void importKeepsFigureFlag() throws IOException {
    long flagged = 0;
    try (var files = Files.list(dir.resolve("final"))) {
      for (Path lot : files.filter(f -> f.toString().endsWith(".jsonl")).toList()) {
        for (String line : Files.readAllLines(dir.resolve("items").resolve(lot.getFileName()))) {
          if (!line.isBlank() && mapper.readTree(line).path("has_figure").asBoolean(false)) {
            flagged++;
          }
        }
      }
    }
    JsonNode again = mapper.valueToTree(importer.run(dir));
    assertThat(flagged).isPositive();
    assertThat(again.path("itemsWithFigure").asLong()).isEqualTo(flagged);
    assertThat(again.path("changed").asInt()).isZero();
    assertThat(again.path("added").asInt()).isZero();
    assertThat(
            jdbc.sql("SELECT count(*) FROM lego_item WHERE has_figure").query(Long.class).single())
        .isEqualTo(flagged);
  }

  // ----------------------------------------------------------------

  private static String notice(JsonNode session) {
    return session.path("draft").path("figureNotice").asString("");
  }

  private String tk(int tc) {
    UUID teacher =
        UUID.fromString(String.format("00000000-0000-7000-8002-%012d", 841000000L + tc * 100L + 5));
    return token(ORG, teacher, Role.TEACHER);
  }

  private JsonNode ok(HttpResponse<String> r) {
    assertThat(r.statusCode()).as(r.body()).isBetween(200, 299);
    return json(r);
  }

  private JsonNode call(int tc, String path, Object body) throws Exception {
    return ok(postJson(BASE + path, tk(tc), mapper.writeValueAsString(body)));
  }

  private String open(int tc) throws Exception {
    return call(tc, "/sessions", Map.of()).path("id").asString();
  }

  private JsonNode use(int tc, String id, String code) throws Exception {
    return call(tc, "/sessions/" + id + "/use", Map.of("itemCode", code));
  }
}
