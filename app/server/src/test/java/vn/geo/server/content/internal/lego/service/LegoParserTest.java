package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/**
 * BE-3: bộ đọc câu Java phải ra đúng như parse_query.py. Tệp đối chiếu sinh bằng
 * artifacts/GEO/work/lego/tools/gen_java_golden.py.
 */
class LegoParserTest {

  @Test
  @DisplayName("BE-3 · khớp Python 100 % trên QUERY-SET, query_dev, bản không dấu và đề trong kho")
  void matchesPython() {
    LegoParser parser = parser();
    Map<String, int[]> bySet = new LinkedHashMap<>();
    List<String> wrong = new ArrayList<>();
    for (JsonNode row : LegoKho.golden("parser-golden")) {
      int[] n = bySet.computeIfAbsent(row.path("set").asString(), s -> new int[2]);
      n[1]++;
      JsonNode got = LegoKho.JSON.valueToTree(parser.parse(row.path("q").asString()));
      JsonNode wish =
          LegoKho.JSON.valueToTree(
              LegoBrief.kinds(
                  row.path("q")
                      .asString()
                      .lines()
                      .map(parser::restored)
                      .collect(java.util.stream.Collectors.joining("\n"))));
      if (got.equals(row.path("layers")) && wish.equals(row.path("wish"))) {
        n[0]++;
      } else {
        wrong.add(
            row.path("q").asString()
                + "\n  python "
                + row.path("layers")
                + row.path("wish")
                + "\n  java   "
                + got
                + wish);
      }
    }
    bySet.forEach((set, n) -> System.out.println("LegoParser " + set + ": " + n[0] + "/" + n[1]));
    assertThat(bySet.keySet())
        .containsExactly("query-set", "query-dev", "khong-dau", "de-trong-kho", "de-kem-y", "lop");
    assertThat(wrong).isEmpty();
  }

  @Test
  @DisplayName("K-GEOUX36 · năm dạng mới và ngoặc lớn LaTeX được nhận ra")
  void newNodesAndBigBrackets() {
    LegoParser parser = parser();
    assertThat(parser.parse("soạn bài vectơ tính lực căng dây").c()).isEqualTo("C.VEC.LUC");
    assertThat(parser.parse("trong Oxyz, tìm hợp lực tác dụng lên vật").o()).isEqualTo("O.VEC.LUC");
    assertThat(parser.parse("kc giữa 2 đt song song").c()).isEqualTo("C.KC.DT-SS");
    assertThat(parser.parse("ba điểm không thẳng hàng xác định một mặt phẳng").c())
        .isEqualTo("C.VT.THUA-NHAN");
    assertThat(parser.parse("bài tứ diện đều có đỉnh vẽ thêm").e()).contains("E.DINH-VE-THEM");
    assertThat(parser.parse("chóp S.ABC, tính $d\\big(B,(SAC)\\big)$").c())
        .isEqualTo("C.KC.DIEM-MP");
  }

  static LegoParser parser() {
    JsonNode tax = LegoKho.taxonomy();
    List<String> texts = new ArrayList<>();
    for (JsonNode it : LegoKho.lots("items")) {
      StringBuilder text = new StringBuilder(it.path("stem").asString());
      for (JsonNode p : it.path("parts")) {
        text.append(' ').append(p.path("text").asString());
      }
      texts.add(text.toString());
    }
    for (JsonNode f : tax.path("facets")) {
      for (JsonNode node : f.path("nodes")) {
        texts.add(node.get(1).asString());
      }
    }
    return new LegoParser(tax, LegoText.vocab(texts));
  }
}
