package vn.geo.server.content.api;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** Một luật "câu cần hình" cho cả lúc lọc thư viện (L1) lẫn lúc giao đề (HAS_FIGURE). */
class FigureMentionTest {

  @ParameterizedTest
  @ValueSource(
      strings = {
        "Cho khối chóp như hình vẽ.",
        "Đồ thị ở Hình bên là",
        "Trong hình dưới đây",
        "Quan sát hình sau và trả lời.",
        "Trong các hình sau, hình nào là đa diện?",
        "Với các số đo trên hình trên",
        "Hình minh hoạ sơ đồ mạng điện",
        "Như hình minh họa sơ đồ",
        "Xem hình ảnh minh hoạ sơ đồ",
        "Hình ảnh minh họa sơ đồ",
        "Một cái lều (hình minh hoạ)",
        "Một cái lều (Hình minh họa).",
        "(hình ảnh minh hoạ)",
        "( hình ảnh minh họa )",
        "Một cái lều (xem hình minh họa)",
        "Một cái lều ( Xem hình ảnh minh hoạ )",
        "Một cái lều (xem hình).",
        "Xem hình minh hoạ và tính.",
        "Quan sát hình ảnh minh họa.",
        "Kích thước như hình minh hoạ.",
        "Đặt như trong hình minh họa",
        "Theo hình minh hoạ, ta có",
        "xem ở hình minh họa",
        "vuông góc với đáy (Hình 77).",
        "(xem Hình 2.15)",
        "(Hình 19, Hình 20)",
        "Xem Hình 9.",
        "Quan sát các Hình 3 và 4",
        "như Hình 9",
        "như trong Hình 9",
        "ở hình 2",
        "Theo Hình 40, ta có",
        "Hình 2.15 mô tả một lọ hoa",
        "Hình 2.53 minh họa một chiếc đèn",
        "Hình 5 minh hoạ",
        "Hình 12 mô phỏng cây cầu",
        "\\includegraphics{a.png}",
        "![hinh](a.png)"
      })
  @DisplayName("A03-FC2 lời đề chỉ vào hình: cần hình")
  void mentionsFigure(String text) {
    assertThat(FigureMention.needsFigure(text)).isTrue();
  }

  @ParameterizedTest
  @ValueSource(
      strings = {
        "Hình chiếu song song của hình chữ nhật không thể là hình nào trong các hình sau?",
        "Hình minh hoạ cho bài toán thực tế.",
        "Hình minh họa cho bài toán thực tế.",
        "(Đề thi minh họa lần 3)",
        "Trong mô hình 2, xác suất là",
        "(mô hình 1)",
        "Theo mô hình minh hoạ của Toán học",
        "Có bao nhiêu hình chữ nhật trong 3 hình lập phương?",
        "Cho hình chóp S.ABC."
      })
  @DisplayName("không chỉ vào hình nào: dùng được")
  void noFigure(String text) {
    assertThat(FigureMention.needsFigure(text)).isFalse();
  }
}
