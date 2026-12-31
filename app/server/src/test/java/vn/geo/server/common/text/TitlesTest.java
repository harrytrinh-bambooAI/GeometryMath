package vn.geo.server.common.text;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class TitlesTest {

  @Test
  @DisplayName("PO-146: cắt đúng tập khoảng trắng của JS trim(), rồi NFC")
  void trimsLikeJavaScriptAndComposes() {
    String spaces = "\t\n\013\f\r \u00a0\u1680\u2000\u2007\u2028\u2029\u202f\u205f\u3000\ufeff";
    assertThat(Titles.normalise(spaces + "a\u00a0b" + spaces)).isEqualTo("a\u00a0b");
    assertThat(Titles.normalise(spaces)).isEmpty();
    assertThat(Titles.normalise("e\u0302\u0301")).isEqualTo("\u1ebf");
    // JS trim() không cắt ba ký tự này
    for (String kept : new String[] {"\u0085", "\u200b", "\u001f"}) {
      assertThat(Titles.normalise(kept)).isEqualTo(kept);
    }
  }
}
