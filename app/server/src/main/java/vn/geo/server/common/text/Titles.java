package vn.geo.server.common.text;

import java.text.Normalizer;

/**
 * Tên đề, tên bài giao (PO-146): NFC rồi cắt hai đầu đúng tập khoảng trắng của JS {@code trim()}.
 */
public final class Titles {

  private Titles() {}

  /** Người gọi tự đếm code point trên kết quả; rỗng là "chưa nhập". */
  public static String normalise(String raw) {
    String s = Normalizer.normalize(raw, Normalizer.Form.NFC);
    int from = 0;
    int to = s.length();
    while (from < to && space(s.charAt(from))) {
      from++;
    }
    while (to > from && space(s.charAt(to - 1))) {
      to--;
    }
    return s.substring(from, to);
  }

  // không dùng strip(): nó bỏ sót U+00A0, U+202F, U+FEFF và cắt thừa U+001C–U+001F
  private static boolean space(char c) {
    return (c >= '\t' && c <= '\r')
        || c == '\u2028'
        || c == '\u2029'
        || c == '\uFEFF'
        || Character.getType(c) == Character.SPACE_SEPARATOR;
  }
}
