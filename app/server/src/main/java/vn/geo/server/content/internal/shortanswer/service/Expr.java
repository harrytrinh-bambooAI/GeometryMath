package vn.geo.server.content.internal.shortanswer.service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.function.BinaryOperator;
import java.util.function.UnaryOperator;
import vn.geo.server.content.internal.shortanswer.service.Exact.Unreadable;

/**
 * Bộ đọc biểu thức viết tay: số, a x y z, π, √, {@code + - * / ^}, ngoặc, nhân viết liền. Đầu vào
 * đã bỏ khoảng trắng và đổi LaTeX (xem {@link Reading}). Tính cùng lúc tại {@link #N} bộ giá trị
 * của a, x, y, z. Chỗ nào có hai cách hiểu (a3, --3, 2^3^2) thì không đọc.
 */
final class Expr {

  /** Giá trị nguyên không chính phương của a; đủ nhiều để phân biệt phương trình bậc hai ba ẩn. */
  private static final int[][] SAMPLES = {
    {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37},
    {1, -3, 4, 7, -2, 9, 5, -6, 8, 3, -7, 11},
    {2, 5, -1, 6, -8, 3, 11, 4, -5, 9, 7, -3},
    {-4, 1, 6, -7, 3, 10, -2, 8, 5, -9, 12, 7}
  };

  static final int N = SAMPLES[0].length;

  /** Trị tại các bộ mẫu (không có chữ nào thì chỉ một phần tử); {@code names}: các chữ có mặt. */
  record Value(Exact[] all, String names) {
    Exact at(int i) {
      return all[all.length == 1 ? 0 : i];
    }

    Value join(Value o, BinaryOperator<Exact> op) {
      Exact[] out = new Exact[Math.max(all.length, o.all.length)];
      for (int i = 0; i < out.length; i++) {
        out[i] = op.apply(at(i), o.at(i));
      }
      return new Value(out, names + o.names);
    }

    Value map(UnaryOperator<Exact> op) {
      return new Value(Arrays.stream(all).map(op).toArray(Exact[]::new), names);
    }

    Value negate() {
      return map(Exact::negate);
    }

    boolean has(String anyOf) {
      return names.chars().anyMatch(c -> anyOf.indexOf(c) >= 0);
    }
  }

  private final String s;

  /** Nhân viết liền ở mẫu làm trước phép chia: 1/2√3 là 1/(2√3) thay vì (1/2)√3. */
  private final boolean tight;

  private int i;

  private Expr(String s, boolean tight) {
    this.s = s;
    this.tight = tight;
  }

  static Value parse(String s, boolean tight) {
    Expr e = new Expr(s, tight);
    Value v = e.sum();
    if (e.i != s.length()) {
      throw new Unreadable("ký tự lạ");
    }
    return v;
  }

  private char peek() {
    return i < s.length() ? s.charAt(i) : 0;
  }

  private boolean take(char c) {
    if (peek() != c) {
      return false;
    }
    i++;
    return true;
  }

  private Value sum() {
    Value v = take('-') ? term().negate() : take('+') ? term() : term();
    while (peek() == '+' || peek() == '-') {
      v = take('+') ? v.join(term(), Exact::plus) : minus(v);
    }
    return v;
  }

  private Value minus(Value v) {
    i++;
    return v.join(term().negate(), Exact::plus);
  }

  private Value term() {
    Value v = factor();
    while (true) {
      if (take('*')) {
        v = v.join(signed(false), Exact::times);
      } else if (take('/')) {
        v = v.join(signed(tight), Exact::over);
      } else if (startsFactor()) {
        v = v.join(factor(), Exact::times);
      } else {
        return v;
      }
    }
  }

  private Value signed(boolean chain) {
    boolean negative = take('-');
    Value v = factor();
    while (chain && startsFactor()) {
      v = v.join(factor(), Exact::times);
    }
    return negative ? v.negate() : v;
  }

  /** Chữ số đứng ngay sau một thừa số thì không phải nhân (a3 thường là a³). */
  private boolean startsFactor() {
    return i < s.length() && "(√πaxyz".indexOf(peek()) >= 0;
  }

  private Value factor() {
    Value v = atom();
    if (take('^')) {
      boolean negative = take('-');
      Value e = atom();
      if (peek() == '^') {
        throw new Unreadable("mũ chồng mũ");
      }
      v = v.join(negative ? e.negate() : e, Exact::power);
    }
    return v;
  }

  private Value atom() {
    char c = peek();
    if (take('(')) {
      Value v = sum();
      if (!take(')')) {
        throw new Unreadable("thiếu ngoặc");
      }
      return v;
    }
    if (take('√')) {
      return atom().map(Exact::sqrt);
    }
    if (take('π')) {
      return constant(Exact.PI);
    }
    int name = c == 0 ? -1 : "axyz".indexOf(c);
    if (name >= 0) {
      i++;
      Exact[] at = new Exact[N];
      for (int k = 0; k < N; k++) {
        at[k] = Exact.of(SAMPLES[name][k]);
      }
      return new Value(at, String.valueOf(c));
    }
    int from = i;
    while (digit(peek())) {
      i++;
    }
    if (peek() == '.') {
      i++;
      int dot = i;
      while (digit(peek())) {
        i++;
      }
      if (i == dot || peek() == '.') {
        throw new Unreadable("số sai cú pháp");
      }
    }
    if (i == from) {
      throw new Unreadable("thiếu số");
    }
    return constant(Exact.of(new BigDecimal(s.substring(from, i))));
  }

  private static boolean digit(char c) {
    return c >= '0' && c <= '9';
  }

  private static Value constant(Exact x) {
    return new Value(new Exact[] {x}, "");
  }
}
