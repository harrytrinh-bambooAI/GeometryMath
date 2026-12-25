package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class LegoBriefTest {

  @Test
  @DisplayName("BUG-LEGO-17 · mức độ, bối cảnh vào lời nhắn; 'đường trung bình' không phải mức độ")
  void wishes() {
    assertThat(LegoBrief.wishes("bài loại dễ cho học sinh trung bình, có tình huống thực tế"))
        .isEqualTo("\nMức độ: dễ, trung bình\nBối cảnh: thực tế");
    assertThat(LegoBrief.wishes("dùng đường trung bình của tam giác")).isEmpty();
  }

  @Test
  @DisplayName("BUG-LEGO-17 · chỉ coi là lệch khi đề nói trái Hình / Đáy")
  void mismatch() {
    var want = Map.of("H", List.of("H.CHOP.TUG"), "D", List.of("D.TUG.VUONG"));
    assertThat(LegoBrief.mismatch(want, read("H.CHOP.TUG", "D.TUG.VUONG"), Map.of())).isNull();
    assertThat(LegoBrief.mismatch(want, read("H.CHOP", null), Map.of())).isNull();
    assertThat(LegoBrief.mismatch(want, read("H.CHOP.TG", "D.TG.DEU"), Map.of()))
        .startsWith(LegoBrief.MISMATCH);
    assertThat(LegoBrief.mismatch(want, read("H.CHOP.TUG", "D.TUG.CN"), Map.of()))
        .contains("D.TUG.CN");
  }

  private static LegoLabels read(String h, String d) {
    return new LegoLabels("M.KHOI", h, d, null, null, null, null, null, null, null);
  }
}
