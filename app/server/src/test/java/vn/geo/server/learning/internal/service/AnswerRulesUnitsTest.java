package vn.geo.server.learning.internal.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

/** K-GEOEX6: đáp số khóa viết kèm đơn vị bàn phím vẫn phải bị chặn lộ. */
class AnswerRulesUnitsTest {

  @Test
  void lockedAnswerWithTypedUnitIsStillGuarded() {
    for (String u : List.of("cm^3", "(cm3)", "mm", "km", "m3", "đvđd")) {
      var lk = new AnswerRules.Locked("12 " + u, null, List.of());
      assertThat(AnswerRules.values(lk)).as(u).containsExactly(12.0);
      assertThat(AnswerRules.valueLeak("Thể tích là 12.", lk)).as(u).isNotNull();
    }
  }
}
