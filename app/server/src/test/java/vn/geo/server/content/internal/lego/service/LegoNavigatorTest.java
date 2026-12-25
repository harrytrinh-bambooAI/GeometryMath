package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** BE-3: câu hỏi kế, số dạng, ba bậc lùi phải khớp bản Python (gen_java_golden.py). */
class LegoNavigatorTest {

  static LegoNavigator navigator;

  @BeforeAll
  static void load() {
    List<String> nodes = new ArrayList<>();
    LegoKho.taxonomy()
        .path("facets")
        .forEach(f -> f.path("nodes").forEach(n -> nodes.add(n.get(0).asString())));
    navigator =
        new LegoNavigator(
            LegoKho.lots("final").stream()
                .filter(r -> r.path("M").isString())
                .map(r -> LegoIndex.item(r.path("id").asString(), r))
                .toList(),
            nodes);
  }

  @Test
  @DisplayName("BE-3 · khớp Python 100 %: lớp hỏi kế, lựa chọn, số dạng, bậc khớp, mã bài")
  void matchesPython() {
    List<JsonNode> rows = LegoKho.golden("navigator-golden");
    List<String> wrong = new ArrayList<>();
    for (JsonNode row : rows) {
      LegoLabels sel = LegoKho.JSON.treeToValue(row.path("sel"), LegoLabels.class);
      List<String> asked = new ArrayList<>();
      row.path("asked").forEach(a -> asked.add(a.asString()));

      var step = navigator.next(sel, asked);
      var options = step.options().stream().map(o -> List.of(o.code(), o.items())).toList();
      var next = row.path("next");
      boolean sameStep =
          step.tier() == next.path("tier").asInt()
              && step.items() == next.path("items").asInt()
              && step.forms() == next.path("forms").asInt()
              && java.util.Objects.equals(
                  step.layer(),
                  next.path("layer").isString() ? next.path("layer").asString() : null)
              && LegoKho.JSON.valueToTree(options).equals(next.path("options"));
      var suggested =
          navigator.suggest(sel).stream().map(s -> List.of(s.code(), s.tier())).toList();
      boolean sameList = LegoKho.JSON.valueToTree(suggested).equals(row.path("suggest"));
      if (!sameStep || !sameList) {
        wrong.add(
            row.path("case").asString()
                + (sameStep ? "" : " · python " + next + " java " + step)
                + (sameList ? "" : " · danh sách lệch"));
      }
    }
    System.out.println("LegoNavigator: " + (rows.size() - wrong.size()) + "/" + rows.size());
    assertThat(rows).hasSizeGreaterThan(400);
    assertThat(wrong).isEmpty();
  }

  @Test
  @DisplayName("BE-3 · ví dụ chuẩn của Harry: 0 bài khớp đủ, có bài khác đáy")
  void harryExample() {
    var found =
        navigator.suggest(
            new LegoLabels(
                "M.KHOI",
                "H.CHOP.TG",
                "D.TG.CAN",
                "Q.CHAN.DINH",
                List.of("E.TRUNG-DIEM"),
                null,
                "A.TINH",
                "C.GOC.MP-MP",
                null,
                null));
    assertThat(found).filteredOn(s -> s.tier() == 1).isEmpty();
    assertThat(found).filteredOn(s -> s.tier() == 2).hasSizeGreaterThanOrEqualTo(13);
  }
}
