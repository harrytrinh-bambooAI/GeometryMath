package vn.geo.server.content.internal.shortanswer.service;

import java.math.BigDecimal;
import java.math.BigInteger;

/**
 * Một số thực: trị gần đúng {@code v} và, khi biết chính xác, dạng c·√n·π^k với {@code sq} = c²·n
 * (hữu tỉ), {@code pi} = k. {@code sq} null: chỉ biết trị gần đúng (ví dụ 1 + √2). Nhờ {@code sq}
 * mà 0,333333333 không bao giờ bị coi là 1/3.
 */
record Exact(double v, Ratio sq, int pi) {

  /** Không đọc được, hoặc phép tính không có nghĩa / quá lớn: thầy cô chấm. */
  static final class Unreadable extends RuntimeException {
    private static final long serialVersionUID = 1L;

    Unreadable(String why) {
      super(why, null, false, false);
    }
  }

  /** Phân số tối giản, mẫu dương. */
  record Ratio(BigInteger n, BigInteger d) {
    static Ratio of(BigInteger n, BigInteger d) {
      BigInteger g = n.gcd(d);
      if (d.signum() < 0) {
        g = g.negate();
      }
      return new Ratio(n.divide(g), d.divide(g));
    }

    Ratio times(Ratio o) {
      return of(n.multiply(o.n), d.multiply(o.d));
    }

    /** Căn bậc hai nếu là số hữu tỉ, không thì null. */
    Ratio root() {
      BigInteger p = n.sqrt();
      BigInteger q = d.sqrt();
      return p.multiply(p).equals(n) && q.multiply(q).equals(d) ? new Ratio(p, q) : null;
    }

    /** Viết được thành số thập phân hữu hạn. */
    boolean terminating() {
      BigInteger r = d;
      for (BigInteger p : new BigInteger[] {BigInteger.TWO, BigInteger.valueOf(5)}) {
        while (r.mod(p).signum() == 0) {
          r = r.divide(p);
        }
      }
      return r.equals(BigInteger.ONE);
    }
  }

  enum Same {
    YES,
    UNSURE,
    NO
  }

  static final Exact PI = new Exact(Math.PI, Ratio.of(BigInteger.ONE, BigInteger.ONE), 1);

  private static final double HUGE = 1e18;
  private static final int MAX_BITS = 400;
  private static final int MAX_POWER = 12;

  Exact {
    if (!(Math.abs(v) <= HUGE) || v != 0 && Math.abs(v) < 1 / HUGE) {
      throw new Unreadable("số quá lớn hoặc quá nhỏ");
    }
    if (sq != null && sq.n.bitLength() + sq.d.bitLength() > MAX_BITS) {
      sq = null;
    }
  }

  static Exact of(BigDecimal x) {
    BigInteger d = BigInteger.TEN.pow(Math.max(0, x.scale()));
    Ratio r = Ratio.of(x.multiply(new BigDecimal(d)).toBigIntegerExact(), d);
    return new Exact(x.doubleValue(), r.times(r), 0);
  }

  static Exact of(long x) {
    return of(BigDecimal.valueOf(x));
  }

  private boolean zero() {
    return sq != null && sq.n.signum() == 0;
  }

  /** Trị hữu tỉ chính xác, hoặc null. */
  Ratio ratio() {
    Ratio r = sq == null || pi != 0 && !zero() ? null : sq.root();
    return r != null && v < 0 ? new Ratio(r.n.negate(), r.d) : r;
  }

  boolean terminating() {
    Ratio r = ratio();
    return r != null && r.terminating();
  }

  Exact negate() {
    return new Exact(-v, sq, pi);
  }

  Exact plus(Exact o) {
    if (zero()) {
      return o;
    }
    if (o.zero()) {
      return this;
    }
    double sum = v + o.v;
    Ratio k = // hai căn đồng dạng: k = this / o hữu tỉ thì tổng = o·(1 + k)
        sq == null || o.sq == null || pi != o.pi
            ? null
            : sq.times(new Ratio(o.sq.d, o.sq.n)).root();
    if (k == null) {
      return new Exact(sum, null, 0);
    }
    Ratio f = Ratio.of(v < 0 == o.v < 0 ? k.d.add(k.n) : k.d.subtract(k.n), k.d);
    return f.n.signum() == 0 ? of(0) : new Exact(sum, o.sq.times(f).times(f), pi);
  }

  Exact times(Exact o) {
    if (zero() || o.zero()) {
      return of(0);
    }
    return new Exact(v * o.v, sq == null || o.sq == null ? null : sq.times(o.sq), pi + o.pi);
  }

  Exact over(Exact o) {
    if (o.zero() || Math.abs(o.v) < 1e-12) {
      throw new Unreadable("chia cho 0");
    }
    return zero()
        ? this
        : new Exact(
            v / o.v,
            sq == null || o.sq == null ? null : sq.times(new Ratio(o.sq.d, o.sq.n)),
            pi - o.pi);
  }

  Exact sqrt() {
    if (v < 0) {
      throw new Unreadable("căn của số âm");
    }
    if (zero()) {
      return this;
    }
    Ratio inside = sq == null || pi % 2 != 0 ? null : sq.root();
    return new Exact(Math.sqrt(v), inside, inside == null ? 0 : pi / 2);
  }

  Exact power(Exact e) {
    Ratio p = e.ratio();
    if (p == null || Math.abs(e.v) > MAX_POWER) {
      throw new Unreadable("số mũ không hỗ trợ");
    }
    if (p.d.equals(BigInteger.TWO)) {
      return sqrt().power(of(p.n.longValueExact()));
    }
    if (!p.d.equals(BigInteger.ONE)) {
      if (v <= 0) {
        throw new Unreadable("số mũ không hỗ trợ");
      }
      return new Exact(Math.pow(v, e.v), null, 0);
    }
    Exact out = of(1);
    for (int i = Math.abs(p.n.intValueExact()); i > 0; i--) {
      out = out.times(this);
    }
    return e.v < 0 ? of(1).over(out) : out;
  }

  Same same(Exact o) {
    if (sq != null && o.sq != null) {
      return sq.equals(o.sq) && (zero() || pi == o.pi && v < 0 == o.v < 0) ? Same.YES : Same.NO;
    }
    double gap = Math.abs(v - o.v) / Math.max(1e-9, Math.max(Math.abs(v), Math.abs(o.v)));
    if (gap <= 1e-12 && sq == null && o.sq == null) {
      return Same.YES;
    }
    return gap <= 1e-9 ? Same.UNSURE : Same.NO;
  }
}
