package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;

/**
 * Cổng 2, máy tính lại (DESIGN-CHANG-2 mục 5.2): viết lại {@code aigen/calc.py} và {@code gate3},
 * {@code so_tu_chu} của {@code score.py}.
 */
final class CauMay {

  enum KetQua {
    DAT,
    TRUOT,
    KHONG_AP_DUNG
  }

  /**
   * @param khopDapAn mọi phép tính đều đối chiếu được với đáp án của ý; false thì máy chỉ so toạ độ
   *     với số AI khai (luôn vậy ở câu đúng / sai)
   * @param ghiChu chỉ để ghi nhật ký
   */
  record May(KetQua ketQua, boolean khopDapAn, List<String> ghiChu) {}

  private static final double EPS = 1e-9;
  private static final Pattern UNIT_TEXT =
      Pattern.compile(
          "\\\\(text|mathrm)\\s*\\{[^{}]*\\}(\\^\\{?[23]\\}?)?", Pattern.UNICODE_CHARACTER_CLASS);
  private static final Pattern DEGREE =
      Pattern.compile(
          "(?<=\\d)\\s*\\^\\s*\\{?0\\}?(?=\\s*\\$?\\s*\\.?\\s*$)", Pattern.UNICODE_CHARACTER_CLASS);
  private static final Pattern LETTER_A = Pattern.compile("(\\\\[a-zA-Z]+)|a");

  /** Kiểu -> số điểm tối thiểu, tối đa. */
  private static final Map<String, int[]> SO_DIEM =
      Map.ofEntries(
          Map.entry("do_dai", new int[] {2, 2}),
          Map.entry("goc_3_diem", new int[] {3, 3}),
          Map.entry("goc_dt_dt", new int[] {4, 4}),
          Map.entry("goc_dt_mp", new int[] {5, 5}),
          Map.entry("goc_mp_mp", new int[] {6, 6}),
          Map.entry("kc_diem_dt", new int[] {3, 3}),
          Map.entry("kc_diem_mp", new int[] {4, 4}),
          Map.entry("kc_dt_dt", new int[] {4, 4}),
          Map.entry("the_tich_chop", new int[] {4, 99}),
          Map.entry("the_tich_lang_tru", new int[] {4, 99}),
          Map.entry("dien_tich", new int[] {3, 99}));

  private CauMay() {}

  /** {@code gate3}: câu đã đúng khuôn (không có R01). */
  static May kiem(JsonNode cau) {
    JsonNode km = cau.path("kiem_may");
    if (km.path("hoi").size() == 0) {
      return new May(KetQua.KHONG_AP_DUNG, false, List.of());
    }
    Map<String, double[]> points = new HashMap<>();
    for (JsonNode p : km.path("diem")) {
      double[] xyz = new double[p.path("toa_do").size()];
      for (int i = 0; i < xyz.length; i++) {
        xyz[i] = p.path("toa_do").path(i).asDouble();
      }
      points.put(p.path("ten").asString(), xyz);
    }
    Map<String, String> results = CauSoDapAn.results(cau);
    String loai = cau.path("loai_cau").asString();
    boolean ok = true;
    boolean matched = true;
    List<String> notes = new ArrayList<>();
    for (JsonNode h : km.path("hoi")) {
      String kieu = h.path("kieu").asString();
      String y = h.path("y").asString();
      String tag = "ý " + y + " " + kieu;
      double got;
      try {
        List<double[]> pts = new ArrayList<>();
        for (JsonNode name : h.path("diem")) {
          double[] p = points.get(name.asString());
          if (p == null) {
            throw new IllegalArgumentException("điểm chưa khai: " + name.asString());
          }
          pts.add(p);
        }
        got = tinh(kieu, pts);
      } catch (IllegalArgumentException e) {
        ok = false;
        matched = false;
        notes.add(tag + ": không tính được (" + e.getMessage() + ")");
        continue;
      }
      double g = h.path("gia_tri").asDouble();
      double[] alts = "goc_mp_mp".equals(kieu) ? new double[] {g, 180 - g} : new double[] {g};
      if (!near(got, alts)) {
        ok = false;
        notes.add(tag + ": máy tính " + String.format(Locale.ROOT, "%.4f", got) + ", AI khai " + g);
      }
      String answer = results.get(y);
      if (answer == null) {
        ok = false;
        matched = false;
        notes.add(tag + ": ý không tồn tại");
        continue;
      }
      if ("TN".equals(loai)) {
        int i = answer.length() == 1 ? "ABCD".indexOf(answer) : -1;
        answer =
            i >= 0 && i < cau.path("lua_chon").size()
                ? cau.path("lua_chon").path(i).asString()
                : "";
      }
      CauSoDapAn.Norm n =
          "DS".equals(loai) ? null : soTuChu(answer, kieu, km.path("don_vi").asString());
      if (n == null) {
        matched = false;
        notes.add(tag + ": không so được đáp án");
      } else if (!answerNear(n, alts)) {
        ok = false;
        notes.add(
            tag
                + ": đáp án "
                + String.format(Locale.ROOT, "%.4f", n.val())
                + " khác số AI khai "
                + g);
      }
    }
    return new May(ok ? KetQua.DAT : KetQua.TRUOT, matched, List.copyOf(notes));
  }

  private static boolean near(double got, double[] alts) {
    for (double x : alts) {
      if (Math.abs(got - x) <= Math.max(0.005 * Math.abs(x), 0.01)) {
        return true;
      }
    }
    return false;
  }

  private static boolean answerNear(CauSoDapAn.Norm n, double[] alts) {
    for (double x : alts) {
      if (Boolean.TRUE.equals(CauSoDapAn.cmpTln(CauSoDapAn.Norm.num(x), n))
          || Math.abs(x - n.val()) <= Math.max(0.005 * Math.abs(x), 0.01)) {
        return true;
      }
    }
    return false;
  }

  /** Chuỗi đáp án -> dạng chuẩn kiểu số, hoặc null ({@code so_tu_chu}). */
  private static CauSoDapAn.Norm soTuChu(String s, String kieu, String donVi) {
    s = UNIT_TEXT.matcher(s).replaceAll("");
    if (kieu.startsWith("goc")) {
      s = DEGREE.matcher(s).replaceAll(""); // 30^0 là 30 độ
    }
    if ("a".equals(donVi)) { // thay a = 1, chừa tên lệnh LaTeX
      s =
          LETTER_A
              .matcher(s)
              .replaceAll(m ->
                  java.util.regex.Matcher.quoteReplacement(
                      m.group(1) != null ? m.group(1) : "{1}"));
    }
    CauSoDapAn.Norm n = CauSoDapAn.normTln(s);
    return n != null && n.kind().equals("num") ? n : null;
  }

  /**
   * Một đại lượng hình học từ toạ độ (góc tính bằng độ), như {@code calc.tinh}.
   *
   * @throws IllegalArgumentException kiểu lạ, sai số điểm, hoặc suy biến
   */
  static double tinh(String kieu, List<double[]> p) {
    int[] range = SO_DIEM.get(kieu);
    if (range == null) {
      throw new IllegalArgumentException("kiểu lạ: " + kieu);
    }
    if (p.size() < range[0] || p.size() > range[1]) {
      throw new IllegalArgumentException(kieu + " nhận sai số điểm: " + p.size());
    }
    for (double[] x : p) {
      if (x.length != 3
          || !Double.isFinite(x[0])
          || !Double.isFinite(x[1])
          || !Double.isFinite(x[2])) {
        throw new IllegalArgumentException("mỗi điểm cần đúng 3 toạ độ hữu hạn");
      }
    }
    return switch (kieu) {
      case "do_dai" -> len(vec(p.get(0), p.get(1)));
      case "goc_3_diem" -> {
        double[] u = vec(p.get(1), p.get(0));
        double[] v = vec(p.get(1), p.get(2));
        yield acos(dot(u, v) / (len(u) * len(v)));
      }
      case "goc_dt_dt" -> {
        double[] u = vec(p.get(0), p.get(1));
        double[] v = vec(p.get(2), p.get(3));
        yield acos(Math.abs(dot(u, v)) / (len(u) * len(v)));
      }
      case "goc_dt_mp" -> {
        double[] u = vec(p.get(0), p.get(1));
        double[] n = normal(p.get(2), p.get(3), p.get(4));
        yield 90 - acos(Math.abs(dot(u, n)) / (len(u) * len(n)));
      }
      case "goc_mp_mp" -> {
        double[] m = normal(p.get(0), p.get(1), p.get(2));
        double[] n = normal(p.get(3), p.get(4), p.get(5));
        yield acos(Math.abs(dot(m, n)) / (len(m) * len(n)));
      }
      case "kc_diem_dt" -> pointLine(p.get(0), p.get(1), p.get(2));
      case "kc_diem_mp" -> {
        double[] n = normal(p.get(1), p.get(2), p.get(3));
        yield Math.abs(dot(sub(p.get(0), p.get(1)), n)) / len(n);
      }
      case "kc_dt_dt" -> {
        double[] u = vec(p.get(0), p.get(1));
        double[] v = vec(p.get(2), p.get(3));
        double[] n = cross(u, v);
        yield len(n) <= 1e-6 * len(u) * len(v)
            ? pointLine(p.get(2), p.get(0), p.get(1))
            : Math.abs(dot(sub(p.get(2), p.get(0)), n)) / len(n);
      }
      case "dien_tich" -> polygon(p).area();
      case "the_tich_chop" -> {
        Polygon base = polygon(p.subList(1, p.size()));
        yield base.area() * height(p.get(0), p.get(1), base) / 3;
      }
      default -> {
        Polygon base = polygon(p.subList(0, p.size() - 1));
        yield base.area() * height(p.get(p.size() - 1), p.get(0), base);
      }
    };
  }

  private record Polygon(double area, double[] normal) {}

  private static Polygon polygon(List<double[]> pts) {
    double[] o = pts.get(0);
    double[] n = new double[3];
    for (int i = 1; i + 1 < pts.size(); i++) {
      double[] c = cross(sub(pts.get(i), o), sub(pts.get(i + 1), o));
      n = new double[] {n[0] + c[0], n[1] + c[1], n[2] + c[2]};
    }
    double size = 0;
    for (double[] p : pts) {
      size = Math.max(size, len(sub(p, o)));
    }
    if (len(n) <= EPS * size * size + EPS * EPS) {
      throw new IllegalArgumentException("đa giác suy biến (diện tích 0)");
    }
    double l = len(n);
    double[] u = {n[0] / l, n[1] / l, n[2] / l};
    // nới vì toạ độ AI khai thường làm tròn
    for (double[] p : pts) {
      if (Math.abs(dot(sub(p, o), u)) > 0.01 * size) {
        throw new IllegalArgumentException("các đỉnh đa giác không đồng phẳng");
      }
    }
    return new Polygon(l / 2, u);
  }

  private static double height(double[] apex, double[] on, Polygon base) {
    double h = Math.abs(dot(sub(apex, on), base.normal()));
    if (h < EPS) {
      throw new IllegalArgumentException("khối suy biến: đỉnh nằm trên mặt đáy");
    }
    return h;
  }

  private static double[] sub(double[] a, double[] b) {
    return new double[] {a[0] - b[0], a[1] - b[1], a[2] - b[2]};
  }

  private static double dot(double[] a, double[] b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  private static double[] cross(double[] a, double[] b) {
    return new double[] {
      a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]
    };
  }

  private static double len(double[] a) {
    return Math.sqrt(dot(a, a));
  }

  private static double[] vec(double[] p, double[] q) {
    double[] v = sub(q, p);
    if (len(v) < EPS) {
      throw new IllegalArgumentException("hai điểm trùng nhau");
    }
    return v;
  }

  private static double[] normal(double[] a, double[] b, double[] c) {
    double[] u = vec(a, b);
    double[] v = vec(a, c);
    double[] n = cross(u, v);
    if (len(n) < EPS * len(u) * len(v) + EPS * EPS) {
      throw new IllegalArgumentException("ba điểm thẳng hàng, không lập được mặt phẳng");
    }
    return n;
  }

  private static double acos(double x) {
    return Math.toDegrees(Math.acos(Math.max(-1.0, Math.min(1.0, x))));
  }

  private static double pointLine(double[] p, double[] a, double[] b) {
    double[] d = vec(a, b);
    return len(cross(sub(p, a), d)) / len(d);
  }
}
