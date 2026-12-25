package vn.geo.server.content.internal.draft.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class PartsTest {

  @Test
  @DisplayName("K-GEOUX30 · đề dùng \"a.\" \"b.\" (dòng ảnh nối bằng dấu cách) được tách thành ý")
  void splitsDottedParts() {
    assertThat(
            Parts.split(
                "Cho hình chóp S.ABC có SA = 2a. a. Chứng minh BC vuông góc (SAB). b. Tính thể tích."))
        .containsExactly(
            "Cho hình chóp S.ABC có SA = 2a.",
            "a. Chứng minh BC vuông góc (SAB).",
            "b. Tính thể tích.");
    assertThat(Parts.split("Cho tứ diện ABCD.\na. Tính AB.\nb. Tính CD.")).hasSize(3);
  }

  @Test
  @DisplayName("K-GEOUX30 · độ dài \"a\" ở cuối câu không bị coi là ý; \"a)\" vẫn như cũ")
  void keepsLengthA() {
    String one = "Cho hình vuông cạnh a. Gọi M là trung điểm AB. Tính CM theo a.";
    assertThat(Parts.split(one)).containsExactly(one);
    assertThat(Parts.split("Cho hình chóp cạnh a. a) Tính AC. b) Tính BD."))
        .containsExactly("Cho hình chóp cạnh a.", "a) Tính AC.", "b) Tính BD.");
  }
}
