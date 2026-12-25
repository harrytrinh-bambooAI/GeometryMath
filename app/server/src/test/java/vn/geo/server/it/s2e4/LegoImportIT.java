package vn.geo.server.it.s2e4;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.SQLException;
import java.sql.Savepoint;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import javax.sql.DataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.internal.lego.service.LegoImportService;
import vn.geo.server.content.internal.lego.service.LegoImportService.Report;
import vn.geo.server.content.internal.lego.service.LegoIndex;
import vn.geo.server.it.AbstractIT;

/**
 * BE-2 (TECH-LEGO-UX §3(a)): nạp kho Lego trên geo_test. Dữ liệu là bản sao của
 * artifacts/GEO/materials/input (items + final; solfix do từng test tự viết).
 */
class LegoImportIT extends AbstractIT {

  private static final String PLATFORM = "00000000-0000-7000-8000-00000000f001";

  private static final JsonMapper MAPPER = JsonMapper.builder().build();

  @Autowired LegoImportService importer;
  @Autowired LegoIndex index;
  @Autowired JdbcClient jdbc;
  @Autowired DataSource dataSource;
  @TempDir Path dir;

  @BeforeEach
  void copyData() throws IOException {
    Path src = importer.dataPath();
    for (String sub : List.of("items", "final")) {
      Files.createDirectories(dir.resolve(sub));
      try (var files = Files.list(src.resolve(sub))) {
        for (Path f : files.toList()) {
          Files.copy(f, dir.resolve(sub).resolve(f.getFileName()));
        }
      }
    }
  }

  @Test
  @DisplayName(
      "BE-2 · nạp đủ kho của các lô đã chốt: số mục, ý, chờ soát, dạng, nút, nguồn lời giải")
  void importsWholeCatalog() throws IOException {
    Expected e = expected();
    Report r = importer.run(dir);
    assertThat(r.items()).isEqualTo(e.items()).isPositive();
    assertThat(r.parts()).isEqualTo(e.parts());
    assertThat(r.pending()).isEqualTo(e.pending());
    assertThat(count("lego_item")).isEqualTo(e.items());
    assertThat(count("lego_item_part")).isEqualTo(e.parts());
    assertThat(count("lego_node")).isEqualTo(e.nodes());
    assertThat(count("lego_form")).isEqualTo(e.forms());
    assertThat(count("lego_pack")).isEqualTo(1);
    assertThat(count("lego_item WHERE status = 'cho-soat'")).isEqualTo(e.pending());
    assertThat(count("lego_item WHERE solution_source = 'nguon'")).isEqualTo(e.fromSource());
    assertThat(count("lego_item WHERE solution_source = 'ai'"))
        .isEqualTo(e.items() - e.fromSource());
    assertThat(count("lego_item_part WHERE form_id IS NULL"))
        .isEqualTo(
            count(
                "lego_item_part p JOIN lego_item i ON i.code = p.item_code WHERE i.status = 'cho-soat'"));
    assertThat(count("lego_node WHERE code = 'H.CHOP.TG' AND parent = 'H.CHOP' AND facet = 'H'"))
        .isEqualTo(1);
    assertThat(text("SELECT vocab->>'hinh chop' FROM lego_pack")).isEqualTo("hình chóp");
    assertThat(text("SELECT vocab->>'vuong goc' FROM lego_pack")).isEqualTo("vuông góc");
  }

  @Test
  @DisplayName("BE-2 · lô chưa chốt bị bỏ qua; lô đã chốt thiếu nhãn một mục thì lỗi, không ghi gì")
  void onlyFinishedLotsAreImported() throws IOException {
    int items = expected().items();
    Files.writeString(dir.resolve("items/zz-thu.jsonl"), "{\"id\":\"zz-thu-1\",\"stem\":\"x\"}\n");
    assertThat(importer.run(dir).items()).isEqualTo(items);

    Files.writeString(dir.resolve("final/zz-thu.jsonl"), "");
    assertThatThrownBy(() -> importer.run(dir))
        .hasMessageContaining("mục zz-thu-1 không có nhãn chốt");
    assertThat(count("lego_item")).isEqualTo(items);
  }

  @Test
  @DisplayName("BE-2 · nạp lần hai không đổi gì")
  void secondImportChangesNothing() {
    int items = importer.run(dir).items();
    String before = rowVersions();
    Report again = importer.run(dir);
    assertThat(again.added()).isZero();
    assertThat(again.changed()).isZero();
    assertThat(again.removed()).isZero();
    assertThat(again.unchanged()).isEqualTo(items);
    assertThat(rowVersions()).isEqualTo(before);
  }

  @Test
  @DisplayName(
      "BE-2 · solfix status=ok thay lời giải; dòng khác ok và dòng đang ghi dở bị bỏ qua; nạp lại cập nhật")
  void solfixOverridesSolution() throws IOException {
    importer.run(dir); // chưa có thư mục solfix
    String original = text("SELECT solution FROM lego_item WHERE code = 'oxyz-002'");
    Files.createDirectories(dir.resolve("solfix"));
    Files.writeString(
        dir.resolve("solfix/fix1.jsonl"),
        """
        {"id":"oxyz-001","status":"ok","solution":"Lời giải $x=1$ đã chép lại.","note":""}
        {"id":"oxyz-002","status":"khong-co","solution":null,"note":""}
        {"id":"oxyz-003","status":"ok","solu\
        """);
    Report r = importer.run(dir);
    assertThat(r.changed()).isEqualTo(1);
    assertThat(r.solfixApplied()).isEqualTo(1);
    assertThat(r.solfixBadLines()).isEqualTo(1);
    assertThat(text("SELECT solution FROM lego_item WHERE code = 'oxyz-001'"))
        .isEqualTo("Lời giải $x=1$ đã chép lại.");
    assertThat(text("SELECT solution FROM lego_item WHERE code = 'oxyz-002'")).isEqualTo(original);
  }

  @Test
  @DisplayName("BE-2 · geo_app không SELECT được solution / answer; chỉ giáo viên đọc qua hàm cổng")
  void appRoleCannotReadSolution() throws SQLException {
    importer.run(dir);
    UUID org = UUID.randomUUID();
    UUID teacher = UUID.randomUUID();
    UUID student = UUID.randomUUID();
    jdbc.sql("INSERT INTO org (id, parent_id, kind, name) VALUES (:o, :p, 'school', 'Trường Lego')")
        .param("o", org)
        .param("p", UUID.fromString(PLATFORM))
        .update();
    jdbc.sql(
            """
            INSERT INTO app_user (id, org_id, role, account_kind, display_name)
            VALUES (:t, :o, 'teacher', 'verified', 'GV'), (:s, :o, 'student', 'light', 'HS')
            """)
        .param("t", teacher)
        .param("s", student)
        .param("o", org)
        .update();
    assertThat(
            asApp(
                "SELECT solution FROM lego_item LIMIT 1",
                "SELECT answer FROM lego_item LIMIT 1",
                "SELECT * FROM lego_item LIMIT 1",
                "SELECT code, stem, parts, labels, status FROM lego_item LIMIT 1",
                "UPDATE lego_item SET stem = 'x'"))
        .containsExactly("42501", "42501", "42501", null, "42501");
    String gate = "SELECT count(solution) FROM fn_lego_solution_teacher(:o, :u, 'oxyz-001')";
    assertThat(jdbc.sql(gate).param("o", org).param("u", teacher).query(Long.class).single())
        .isEqualTo(1);
    assertThat(jdbc.sql(gate).param("o", org).param("u", student).query(Long.class).single())
        .isZero();
  }

  @Test
  @DisplayName("BE-3 · LegoIndex dựng từ bảng kho: đọc câu và ví dụ chuẩn ra như bản Python")
  void indexReadsFromTables() {
    importer.run(dir);
    var kho = index.get();
    var labels =
        kho.parser()
            .parse(
                "Hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H và K là trung điểm SB, SC."
                    + " Tính góc giữa (AHK) và (ABC).");
    assertThat(labels.h()).isEqualTo("H.CHOP.TG");
    assertThat(labels.d()).isEqualTo("D.TG.CAN");
    assertThat(labels.c()).isEqualTo("C.GOC.MP-MP");
    var found = kho.navigator().suggest(labels);
    assertThat(found).filteredOn(s -> s.tier() == 1).isEmpty();
    assertThat(found).filteredOn(s -> s.tier() == 2).hasSizeGreaterThanOrEqualTo(13);
    assertThat(kho.names()).containsEntry("H.CHOP", "Hình chóp");
    assertThat(index.get()).isSameAs(kho);
  }

  @Test
  @DisplayName("BE-2 · móc POST /test-hooks/lego/import nạp kho (chỉ dev, test)")
  void testHookImports() throws Exception {
    int items = expected().items();
    var res = post("/test-hooks/lego/import", null, "{}");
    assertThat(res.statusCode()).isEqualTo(200);
    assertThat(json(res).path("items").asInt()).isEqualTo(items);
  }

  private record Expected(
      int items, int parts, int pending, int forms, int nodes, int fromSource) {}

  /** Đếm lại độc lập với bộ nạp: các lô có tệp trong final/, đề ở items/ cùng tên. */
  private Expected expected() throws IOException {
    int items = 0;
    int parts = 0;
    int pending = 0;
    int fromSource = 0;
    Set<List<String>> forms = new HashSet<>();
    List<Path> lots;
    try (var files = Files.list(dir.resolve("final"))) {
      lots = files.toList();
    }
    for (Path lot : lots) {
      Map<String, JsonNode> labels = new HashMap<>();
      for (String line : Files.readAllLines(lot)) {
        if (!line.isBlank()) {
          JsonNode n = MAPPER.readTree(line);
          labels.put(n.path("id").asString(), n);
        }
      }
      for (String line : Files.readAllLines(dir.resolve("items").resolve(lot.getFileName()))) {
        if (line.isBlank()) {
          continue;
        }
        JsonNode label = labels.get(MAPPER.readTree(line).path("id").asString());
        items++;
        parts += label.path("parts").size();
        fromSource += "nguon".equals(label.path("solution_source").asString()) ? 1 : 0;
        if (!label.path("M").isString()) {
          pending++;
          continue;
        }
        for (JsonNode p : label.path("parts")) {
          forms.add(
              Stream.of(
                      label.path("M"),
                      label.path("H"),
                      label.path("D"),
                      label.path("Q"),
                      p.path("C"),
                      p.path("O"))
                  .map(v -> v.isString() ? v.asString() : "")
                  .toList());
        }
      }
    }
    int nodes = 0;
    for (JsonNode f :
        MAPPER
            .readTree(
                Files.readString(importer.dataPath().resolve("../../work/lego/taxonomy.json")))
            .path("facets")) {
      nodes += f.path("nodes").size();
    }
    return new Expected(items, parts, pending, forms.size(), nodes, fromSource);
  }

  private long count(String from) {
    return jdbc.sql("SELECT count(*) FROM " + from).query(Long.class).single();
  }

  private String text(String sql) {
    return jdbc.sql(sql).query(String.class).single();
  }

  /** xmin đổi khi dòng bị ghi lại. */
  private String rowVersions() {
    StringBuilder out = new StringBuilder();
    for (String t : List.of("lego_pack", "lego_node", "lego_form", "lego_item", "lego_item_part")) {
      out.append(text("SELECT md5(string_agg(xmin::text, ',' ORDER BY ctid)) FROM " + t))
          .append(';');
    }
    return out.toString();
  }

  private List<String> asApp(String... sqls) throws SQLException {
    try (Connection c = dataSource.getConnection()) {
      c.setAutoCommit(false);
      List<String> out = new ArrayList<>();
      try (Statement st = c.createStatement()) {
        st.execute("SET LOCAL ROLE geo_app");
        for (String sql : sqls) {
          Savepoint sp = c.setSavepoint();
          try {
            st.execute(sql);
            out.add(null);
          } catch (SQLException e) {
            out.add(e.getSQLState());
            c.rollback(sp);
          }
        }
      } finally {
        c.rollback();
      }
      return out;
    }
  }
}
