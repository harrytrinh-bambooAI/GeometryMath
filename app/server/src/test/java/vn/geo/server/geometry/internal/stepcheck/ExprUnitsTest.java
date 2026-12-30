package vn.geo.server.geometry.internal.stepcheck;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

/** K-GEOEX6: số mũ của đơn vị trong bước giải không được mũ hoá giá trị. */
class ExprUnitsTest {

  @Test
  void unitExponentDoesNotPowerTheValue() {
    for (String u : List.of("mm", "cm", "dm", "m", "km")) {
      for (String p : List.of("", "2", "3", "²", "³", "^2", "^3", "^{3}")) {
        for (String gap : List.of("", " ")) {
          String s = "12" + gap + u + p;
          assertThat(Expr.eval(s, null)).as(s).isEqualTo(12);
        }
      }
    }
    assertThat(Expr.eval("12 đvđd", null)).isEqualTo(12);
    assertThat(Expr.eval("3² cm²", null)).isEqualTo(9);
  }

  @Test
  void parameterMInSumsIsUnreadable() {
    for (String s : List.of("10m^2-28", "3m^2+6m+5", "2m+1")) {
      assertThatThrownBy(() -> Expr.eval(s, null)).as(s).isInstanceOf(Expr.Unreadable.class);
    }
    assertThat(Expr.eval("12 m² + 5 m²", null)).isEqualTo(17);
  }
}
