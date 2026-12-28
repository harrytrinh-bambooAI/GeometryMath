package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * PO-110: LegoGrades phải cho đúng grades + gradesLegacy như tag_grade.py trên toàn kho.
 * GRADE.jsonl là đầu ra của tag_grade.py: đổi đề / nhãn / luật thì chạy lại tag_grade.py trước khi
 * chạy ca này.
 */
class LegoGradesTest {

  private static final Path INPUT = LegoKho.repo("artifacts/GEO/materials/input");

  /** Mọi dòng .jsonl của một thư mục con, theo id (dòng sau ghi đè dòng trước). */
  private static Map<String, JsonNode> byId(String sub) throws IOException {
    Map<String, JsonNode> out = new LinkedHashMap<>();
    try (var files = Files.list(INPUT.resolve(sub))) {
      for (Path f : files.filter(p -> p.toString().endsWith(".jsonl")).sorted().toList()) {
        LegoKho.jsonl(f).forEach(r -> out.put(r.path("id").asString(), r));
      }
    }
    return out;
  }

  @Test
  @DisplayName("PO-110 · lớp của mọi bài trong kho khớp tag_grade.py")
  void matchesPython() throws IOException {
    Map<String, JsonNode> items = byId("items");
    Map<String, JsonNode> labels = byId("tags");
    labels.putAll(byId("final")); // nhãn chốt ghi đè nhãn máy, như coverage_dang.load()
    Map<String, JsonNode> wish = byId("grade");
    assertThat(wish.keySet()).containsExactlyInAnyOrderElementsOf(items.keySet());

    List<String> wrong = new ArrayList<>();
    items.forEach((id, item) -> {
      var tag = LegoGrades.of(labels.getOrDefault(id, LegoKho.JSON.createObjectNode()), item);
      var got = LegoKho.JSON.valueToTree(tag.grades());
      JsonNode row = wish.get(id);
      if (!got.equals(row.path("grades")) || tag.legacy() != row.path("gradesLegacy").asBoolean()) {
        wrong.add(
            id
                + " python "
                + row.path("grades")
                + row.path("gradesLegacy")
                + " java "
                + got
                + tag.legacy());
      }
    });
    System.out.println("LegoGrades: " + (items.size() - wrong.size()) + "/" + items.size());
    assertThat(wrong).isEmpty();
  }

  @Test
  @DisplayName("CR-S4-08 · đường chữ đề: bản tự lưu nguyên văn của mọi bài trong kho giữ đúng lớp")
  void savedStatementKeepsCatalogGrade() throws IOException {
    Map<String, JsonNode> items = byId("items");
    Map<String, JsonNode> labels = byId("final");
    Map<String, JsonNode> wish = byId("grade");
    Map<String, LegoGrades.Tag> kho = new LinkedHashMap<>();
    items.forEach((id, item) -> {
      List<Integer> grades = new ArrayList<>();
      wish.get(id).path("grades").forEach(g -> grades.add(g.asInt()));
      kho.put(
          LegoGrades.textKey(LegoImportService.statement(item)),
          new LegoGrades.Tag(grades, wish.get(id).path("gradesLegacy").asBoolean()));
    });

    List<String> wrong = new ArrayList<>();
    items.forEach((id, item) -> {
      // bỏ khác biệt khoảng trắng vẫn là "nguyên"
      String saved = " " + LegoImportService.statement(item).replace("\n", " \n\n ");
      var tag =
          LegoGrades.saved(labels.getOrDefault(id, LegoKho.JSON.createObjectNode()), saved, kho);
      var want = kho.get(LegoGrades.textKey(LegoImportService.statement(item)));
      if (!tag.equals(want)) {
        wrong.add(id + " " + want + " " + tag);
      }
    });
    assertThat(wrong).isEmpty();
  }
}
