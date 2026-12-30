package vn.geo.server.content.internal.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import vn.geo.server.content.internal.solution.service.AnswerCompare;
import vn.geo.server.geometry.api.AnswerMatch;

/** K-GEOEX6: đơn vị gõ bằng bàn phím được bỏ đúng; không đọc được thì báo, không ra số sai. */
class AnswerUnitsTest {

  private static final List<String> POWERS = List.of("", "2", "3", "²", "³", "^2", "^3", "^{3}");

  private static void reads(String text, double expected) {
    var expr = AnswerExpr.parse(text);
    assertThat(expr).as(text).hasSize(1);
    assertThat(expr.get(0).valueAt(1)).as(text).isCloseTo(expected, within());
    assertThat(AnswerMatch.parse(text).get(0).valueAt(1)).as(text).isCloseTo(expected, within());
    assertThat(AnswerCompare.value(text)).as(text).isCloseTo(expected, within());
  }

  private static org.assertj.core.data.Offset<Double> within() {
    return org.assertj.core.data.Offset.offset(1e-9);
  }

  @Test
  void lengthAreaVolumeUnits() {
    List<String> cases = new ArrayList<>();
    for (String u : List.of("mm", "cm", "dm", "m", "km")) {
      for (String p : POWERS) {
        for (String gap : List.of("", " ")) {
          cases.add("12" + gap + u + p);
          cases.add("12" + gap + "(" + u + p + ")");
        }
      }
    }
    cases.addAll(List.of("12 cm ^ 3", "12 cm3.", "V = 12 cm3", "12 m³."));
    cases.forEach(c -> reads(c, 12));
    reads("4√3 cm2", 4 * Math.sqrt(3));
    reads("12,5 cm3", 12.5);
  }

  @Test
  void unitWordsAndDegrees() {
    for (String u : List.of("đvtt", "đvdt", "đvđd")) {
      reads("12 " + u, 12);
      reads("12" + u, 12);
      reads("12 (" + u + ")", 12);
    }
    reads("45°", 45);
    reads("45 độ", 45);
  }

  @Test
  void parameterIsNotAUnit() {
    for (String t : List.of("a", "a^3", "2a³", "a m", "a cm", "a³ cm3", "2a (dm)", "a√3/2 m²")) {
      var q = AnswerExpr.parse(t).get(0);
      assertThat(q.dependsOnA()).as(t).isTrue();
      assertThat(q.valueAt(2)).as(t).isNotNaN();
    }
    assertThat(AnswerExpr.parse("a m").get(0).valueAt(3)).isEqualTo(3);
    assertThat(AnswerExpr.parse("2a³ cm³").get(0).valueAt(2)).isEqualTo(16);
    // m là tham số (không đứng sau một giá trị ở cuối): không bỏ, báo không đọc được.
    for (String t : List.of("m", "m²", "m^3/6", "m√3", "2·m", "2 + m a", "am")) {
      assertThat(AnswerCompare.value(t)).as(t).isNull();
    }
  }

  @Test
  void unreadableNeverBecomesAWrongNumber() {
    for (String t :
        List.of("12 cm4", "12 m 3", "12 kg", "5 cm, 12 cm", "12 cm 3", "cm3", "12 cm 12")) {
      assertThat(AnswerCompare.value(t)).as(t).isNull();
      var q = AnswerExpr.parse(t).get(0);
      assertThatThrownBy(() -> q.valueAt(1)).as(t).isInstanceOf(IllegalArgumentException.class);
    }
  }

  @Test
  void manyQuantities() {
    var qs = AnswerExpr.parse("Sxq = 15π cm2; V = 12,5π cm^3; h = 4 m");
    assertThat(qs).extracting(AnswerExpr.Quantity::expr).containsExactly("15π", "12,5π", "4");
    assertThat(AnswerExpr.matches("Sxq = 15π (cm²); V = 12,5π cm3; h = 4", qs)).isTrue();
    assertThat(AnswerExpr.matches("Sxq = 15π; V = 12,5π cm^2; h = 5 m", qs)).isFalse();
  }
}
