package vn.geo.server.content.internal.lego.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import java.util.Set;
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
  @DisplayName("BUG-LEGO-27 · phủ định: không muốn thực tế / mức độ; lời nói sau thắng lời trước")
  void negatedWishes() {
    for (String no :
        List.of(
            "không cần thực tế",
            "không cần bài thực tế",
            "không cần bài toán thực tế",
            "đừng ra bài thực tế",
            "bài thuần lý thuyết",
            "bỏ bài thực tế đi",
            "cho bài thực tế\nthôi, không cần thực tế")) {
      assertThat(LegoBrief.realLife(no)).as(no).isFalse();
      assertThat(LegoBrief.wishes(no)).as(no).contains("không dùng bối cảnh thực tế");
    }
    assertThat(LegoBrief.realLife("không cần thực tế\nà, cho bài thực tế")).isTrue();
    assertThat(LegoBrief.realLife("tính thể tích khối chóp")).isNull();
    assertThat(LegoBrief.wishes("không cần dễ")).isEmpty();
    assertThat(LegoBrief.wishes("đừng ra câu khó, ra câu dễ")).isEqualTo("\nMức độ: dễ");
  }

  @Test
  @DisplayName(
      "BUG-LEGO-30 · dạng câu / hình vẽ: muốn hay không, lời sau thắng; ghi chú khi còn lọt")
  void kindsAndNotes() {
    assertThat(LegoBrief.kinds("đừng ra bài trắc nghiệm")).containsExactly(Map.entry("TN", false));
    assertThat(LegoBrief.kinds("không cần trắc nghiệm hay đúng sai"))
        .containsOnly(Map.entry("TN", false), Map.entry("DS", false));
    assertThat(LegoBrief.kinds("đừng ra trắc nghiệm\nà, cho bài trắc nghiệm"))
        .containsExactly(Map.entry("TN", true));
    var traits = Map.of("a", Set.of("TN"), "b", Set.of("TL"));
    assertThat(note("đừng ra bài trắc nghiệm", List.of("b"), traits)).isNull();
    assertThat(note("đừng ra bài trắc nghiệm", List.of("b", "a"), traits))
        .isEqualTo(
            "Chưa đủ bài khác khớp điều kiện này nên danh sách dưới đây vẫn còn bài trắc nghiệm.");
    assertThat(note("cho bài tự luận", List.of("a"), traits)).startsWith("Kho chưa có bài tự luận");
    assertThat(note("cho bài tự luận", List.of("b", "a"), traits))
        .isEqualTo("Bài tự luận được xếp lên đầu.");
    assertThat(note("không hỏi góc, bỏ câu khó", List.of("a"), traits))
        .contains("không khó")
        .contains("«không hỏi góc»");
  }

  private static String note(String said, List<String> shown, Map<String, Set<String>> traits) {
    return LegoBrief.suggestionNote(said, said, shown, Set.of(), traits);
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
    return new LegoLabels("M.KHOI", h, d, null, null, null, null, null, null, null, null);
  }
}
