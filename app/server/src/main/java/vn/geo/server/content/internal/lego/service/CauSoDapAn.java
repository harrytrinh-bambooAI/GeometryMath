package vn.geo.server.content.internal.lego.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;

/**
 * Cổng 3, so đáp án của người soạn và người giải độc lập (DESIGN-CHANG-2 mục 5.3): viết lại {@code
 * compare} của {@code materials/input/solutions/check_solutions.py} và {@code khop}, {@code gate4}
 * của {@code aigen/score.py}. Không chạy {@code python3}; biểu thức đọc bằng bộ đọc viết tay, chỉ
 * nhận số, biến a x y z, {@code + - * / ^}, {@code sqrt}, {@code pi}.
 */
final class CauSoDapAn {

  /**
   * Đáp án trả lời ngắn đã chuẩn hoá ({@code norm_tln}). {@code kind}: num (val, dec, var), expr /
   * eq (vals: giá trị tại các điểm mẫu), point (coords).
   */
  record Norm(String kind, double val, Integer dec, boolean var, double[] vals, List<Norm> coords) {
    static Norm num(double val) {
      return num(val, null, false);
    }

    static Norm num(double val, Integer dec, boolean var) {
      return new Norm("num", val, dec, var, null, null);
    }
  }

  /**
   * Kết quả cổng 3. {@code yLech}: id các ý lệch; {@code khacSoY}: hai bên khác bộ ý; {@code
   * saiPhuongAn}: trắc nghiệm mà người chấm không chọn đúng một chữ trùng đáp án; {@code co}: mã cờ
   * của người chấm, {@code khong} khi không có.
   */
  record Cham(boolean dat, List<String> yLech, boolean khacSoY, boolean saiPhuongAn, String co) {}

  private static final int U = Pattern.UNICODE_CHARACTER_CLASS;

  /** Năm điểm mẫu của a, x, y, z. */
  private static final double[][] SAMPLES = {
    {1.3, 0.7, -1.9, 2.3},
    {2.1, -3.1, 0.4, 1.1},
    {0.6, 2.9, 1.7, -0.8},
    {1.9, -0.2, -2.6, -1.4},
    {3.2, 4.3, 3.1, 0.2}
  };

  private static final Pattern TN = Pattern.compile("\\$?\\s*([A-D])\\s*\\.?\\s*\\$?", U);
  private static final Pattern DS_COMPACT_DROP = Pattern.compile("[\\s,;\\-]", U);
  private static final Pattern DS_PART = Pattern.compile("(?:^|(?<=[\\s,;]))([a-d])\\s*[).:]", U);
  private static final Pattern NOTE_SOURCE =
      Pattern.compile("\\s*\\((?:theo nguồn|nguồn)\\b.*\\)\\s*$", U);
  private static final Pattern NOTE_UNIT = Pattern.compile("\\s*\\([\\s$^\\dmcdkhs]+\\)\\s*$", U);
  private static final Pattern DEGREE = Pattern.compile("\\^\\{?\\\\circ\\}?|°");
  private static final Pattern UNIT =
      Pattern.compile("\\s*(?<=[\\d\\s)}])(km|cm|dm|mm|m)(\\^?\\{?[23]\\}?|[²³])?\\.?$", U);
  private static final Pattern NUMBER = Pattern.compile("-?\\d+([.,]\\d+)?");
  private static final Pattern POINT = Pattern.compile("[A-Z]?\\s*\\(([^()=]*;[^()=]*)\\)", U);
  private static final Pattern DECIMAL_COMMA = Pattern.compile("(?<=\\d),(?=\\d)", U);
  private static final Pattern APPROX = Pattern.compile("\\\\approx|≈");
  private static final Pattern APPROX_TAIL = Pattern.compile("(-?\\d+(?:\\.(\\d+))?)\\s*(a?)", U);
  private static final Pattern XYZ = Pattern.compile("[xyz]");
  private static final Pattern FRAC = Pattern.compile("\\\\[dt]?frac\\s*", U);
  private static final Pattern SQRT = Pattern.compile("(\\\\sqrt|√)\\s*", U);
  private static final Pattern SPACING = Pattern.compile("\\\\(left|right|,|;|!| )");
  private static final Pattern TOKEN =
      Pattern.compile("\\d+(?:\\.\\d+)?|sqrt|pi|\\*\\*|[axyz()+\\-*/]|.");
  private static final Pattern LEFT = Pattern.compile("^(?:[0-9axyz)]|pi)");
  private static final Pattern RIGHT = Pattern.compile("^(?:[0-9axyz(]|sqrt|pi)");

  private CauSoDapAn() {}

  /** {@code gate4}: câu đã đúng khuôn {@code cau.v1}, lời chấm đúng khuôn {@code cham.v1}. */
  static Cham so(JsonNode cau, JsonNode cham) {
    String loai = cau.path("loai_cau").asString();
    Map<String, String> mine = results(cham);
    Map<String, String> ref = results(cau);
    boolean khacSoY = !mine.keySet().equals(ref.keySet());
    List<String> lech = khacSoY ? List.of() : khop(loai, mine, ref);
    if ("TL".equals(loai)) { // ý chỉ chứng minh không có giá trị để so
      List<String> real = new ArrayList<>(lech);
      for (JsonNode y : cau.path("y")) {
        if ("chung-minh".equals(y.path("ket_qua").path("kieu").asString())) {
          real.remove(y.path("id").asString());
        }
      }
      lech = real;
    }
    boolean saiPhuongAn = false;
    if ("TN".equals(loai)) {
      JsonNode chosen = cham.path("phuong_an_dung");
      String answer = cau.path("y").path(0).path("ket_qua").path("gia_tri").asString();
      saiPhuongAn = chosen.size() != 1 || !chosen.path(0).asString().equals(answer);
    }
    String co = cham.path("co").path("ma").asString();
    boolean dat = !khacSoY && lech.isEmpty() && !saiPhuongAn && "khong".equals(co);
    return new Cham(dat, List.copyOf(lech), khacSoY, saiPhuongAn, co);
  }

  /** id ý -> chuỗi kết quả. */
  static Map<String, String> results(JsonNode o) {
    Map<String, String> out = new LinkedHashMap<>();
    o.path("y")
        .forEach(
            y -> out.put(y.path("id").asString(), y.path("ket_qua").path("gia_tri").asString()));
    return out;
  }

  /** Id các ý lệch ({@code khop}); hai bên đã cùng bộ ý. */
  private static List<String> khop(String fmt, Map<String, String> mine, Map<String, String> ref) {
    List<String> out = new ArrayList<>();
    for (var e : ref.entrySet()) {
      String m = mine.get(e.getKey());
      String r = e.getValue();
      boolean same;
      if ("DS".equals(fmt)) {
        same = dsOne(m) != null && dsOne(m).equals(dsOne(r));
      } else if ("TN".equals(fmt) || "TLN".equals(fmt)) {
        same = "khop".equals(compare(fmt, m, r));
      } else { // TL: compare của kho không so máy
        Norm a = normTln(m);
        Norm b = normTln(r);
        same = nfc(m).equals(nfc(r)) || a != null && b != null && Boolean.TRUE.equals(cmpTln(a, b));
      }
      if (!same) {
        out.add(e.getKey());
      }
    }
    return out;
  }

  /**
   * {@code compare}: khop | lech | khong-co-dap-an-nguon | tl-khong-so-may | khong-chuan-hoa-duoc.
   */
  static String compare(String fmt, String fin, String answer) {
    if ("TL".equals(fmt)) {
      return "tl-khong-so-may";
    }
    if (answer == null || answer.isEmpty()) {
      return "khong-co-dap-an-nguon";
    }
    boolean missing = fin == null || fin.isEmpty();
    Boolean ok;
    switch (fmt) {
      case "TN" -> {
        String a = normTn(answer);
        String f = missing ? null : normTn(fin);
        if (a == null || f == null) {
          return "khong-chuan-hoa-duoc";
        }
        ok = a.equals(f);
      }
      case "DS" -> {
        List<String> a = normDs(answer);
        List<String> f = missing ? null : normDs(fin);
        if (a == null || f == null) {
          return "khong-chuan-hoa-duoc";
        }
        boolean all = true;
        for (int i = 0; i < 4; i++) {
          all &= a.get(i) == null || a.get(i).equals(f.get(i));
        }
        ok = all;
      }
      case "TLN" -> {
        Norm a = normTln(answer);
        Norm f = missing ? null : normTln(fin);
        if (a == null || f == null) {
          return "khong-chuan-hoa-duoc";
        }
        ok = cmpTln(f, a);
      }
      default -> {
        return "khong-chuan-hoa-duoc";
      }
    }
    if (ok == null) {
      return "khong-chuan-hoa-duoc";
    }
    return ok ? "khop" : "lech";
  }

  private static String nfc(String s) {
    return strip(
        Normalizer.normalize(s, Normalizer.Form.NFC).replace('\u00d0', 'Đ').replace('\u2212', '-'));
  }

  /** {@code str.strip()} của Python: cả khoảng trắng không ngắt. */
  static String strip(String s) {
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

  static boolean space(int c) {
    return Character.isWhitespace(c) || Character.isSpaceChar(c) || c == 0x85;
  }

  private static String normTn(String v) {
    Matcher m = TN.matcher(nfc(v));
    return m.matches() ? m.group(1) : null;
  }

  private static String dsOne(String s) {
    s = nfc(s).toLowerCase(Locale.ROOT);
    int from = 0;
    int to = s.length();
    while (from < to && " .,;".indexOf(s.charAt(from)) >= 0) {
      from++;
    }
    while (to > from && " .,;".indexOf(s.charAt(to - 1)) >= 0) {
      to--;
    }
    return switch (s.substring(from, to)) {
      case "đúng", "đ" -> "Đ";
      case "sai", "s" -> "S";
      default -> null;
    };
  }

  /** Bốn phần tử Đ / S / null, hoặc null nếu không hiểu. */
  private static List<String> normDs(String v) {
    String s = nfc(v);
    String compact = DS_COMPACT_DROP.matcher(s).replaceAll("").toUpperCase(Locale.ROOT);
    if (compact.matches("[ĐS]{4}")) {
      return compact.chars().mapToObj(c -> String.valueOf((char) c)).toList();
    }
    Matcher m = DS_PART.matcher(s);
    Map<String, String> got = new HashMap<>();
    String key = null;
    int from = 0;
    while (m.find()) {
      if (key == null) {
        if (!strip(s.substring(0, m.start())).isEmpty()) {
          return null;
        }
      } else {
        got.put(key, dsOne(s.substring(from, m.start())));
      }
      key = m.group(1);
      from = m.end();
    }
    if (key == null) {
      return null;
    }
    got.put(key, dsOne(s.substring(from)));
    List<String> out = Arrays.asList(got.get("a"), got.get("b"), got.get("c"), got.get("d"));
    return out.stream().anyMatch(java.util.Objects::nonNull) ? out : null;
  }

  /** {@code norm_tln}; null = không chuẩn hoá được. */
  static Norm normTln(String v) {
    try {
      return norm(v);
    } catch (IllegalArgumentException | IndexOutOfBoundsException e) {
      return null;
    }
  }

  /** Đọc hỏng vì ra số phức (số âm mũ không nguyên): bản Python vẫn đọc được và so là lệch. */
  static boolean soPhuc(String v) {
    try {
      norm(v);
      return false;
    } catch (SoPhuc e) {
      return true;
    } catch (IllegalArgumentException | IndexOutOfBoundsException e) {
      return false;
    }
  }

  private static final class SoPhuc extends IllegalArgumentException {
    SoPhuc() {
      super("số phức");
    }
  }

  private static Norm norm(String v) {
    String s = nfc(v).replace("{,}", ",");
    s = NOTE_SOURCE.matcher(s).replaceAll(""); // ghi chú của người chép
    s = NOTE_UNIT.matcher(s).replaceAll(""); // đơn vị trong ngoặc: (dm$^3$)
    s = strip(s.replace("$", ""));
    s = DEGREE.matcher(s).replaceAll("");
    s = strip(UNIT.matcher(s).replaceAll(""));
    while (s.endsWith(".")) {
      s = s.substring(0, s.length() - 1);
    }
    if (s.endsWith(",")) {
      s = s.substring(0, s.length() - 1);
    }
    if (NUMBER.matcher(s).matches()) {
      int dot = Math.max(s.indexOf('.'), s.indexOf(','));
      return Norm.num(
          Double.parseDouble(s.replace(',', '.')), dot < 0 ? 0 : s.length() - dot - 1, false);
    }
    Matcher point = POINT.matcher(s);
    if (point.matches()) {
      List<Norm> coords = new ArrayList<>();
      for (String c : point.group(1).split(";", -1)) {
        Norm n = normTln(c);
        if (n == null || !(n.kind().equals("num") || n.kind().equals("expr"))) {
          return null;
        }
        coords.add(n);
      }
      return new Norm("point", 0, null, false, null, coords);
    }
    if (s.indexOf(';') >= 0) {
      return null;
    }
    s = DECIMAL_COMMA.matcher(s).replaceAll(".");
    if (s.contains("\\approx") || s.contains("≈")) {
      String[] pieces = APPROX.split(s, -1);
      Matcher m = APPROX_TAIL.matcher(strip(pieces[pieces.length - 1]));
      return m.matches()
          ? Norm.num(
              Double.parseDouble(m.group(1)),
              m.group(2) == null ? 0 : m.group(2).length(),
              !m.group(3).isEmpty())
          : null;
    }
    String[] sides = s.split("=", -1);
    if (sides.length == 2 && XYZ.matcher(sides[0]).find()) {
      Value eq = evaluate("(" + sides[0] + ")-(" + sides[1] + ")");
      return new Norm("eq", 0, null, false, eq.vals(), null);
    }
    if (sides.length > 1) {
      return normTln(sides[sides.length - 1]);
    }
    Value value = evaluate(s);
    if (!value.names().replace("a", "").isEmpty()) {
      return null;
    }
    return value.names().isEmpty()
        ? Norm.num(value.vals()[0])
        : new Norm("expr", 0, null, false, value.vals(), null);
  }

  private static boolean close(double x, double y) {
    return Math.abs(x - y) <= 1e-6 * Math.max(1.0, Math.max(Math.abs(x), Math.abs(y)));
  }

  /** f = đáp án cần so, a = đáp án gốc; null = không so được. */
  static Boolean cmpTln(Norm f, Norm a) {
    switch (a.kind()) {
      case "num" -> {
        if (f.kind().equals("expr") && a.var()) { // gốc "≈1,15a": so hệ số
          double[] coef = new double[SAMPLES.length];
          for (int i = 0; i < coef.length; i++) {
            coef[i] = f.vals()[i] / SAMPLES[i][0];
          }
          for (double c : coef) {
            if (!close(c, coef[0])) {
              return false;
            }
          }
          f = Norm.num(coef[0]);
        }
        if (!f.kind().equals("num")) {
          return false;
        }
        Integer dec = a.dec() != null ? a.dec() : f.dec();
        return dec == null
            ? close(f.val(), a.val())
            : Math.abs(f.val() - a.val()) <= 0.5 * Math.pow(10, -dec) + 1e-9;
      }
      case "expr" -> {
        if (f.kind().equals("num")) {
          return null;
        }
        return f.kind().equals("expr") && allClose(f.vals(), a.vals(), 1);
      }
      case "point" -> {
        if (!f.kind().equals("point") || f.coords().size() != a.coords().size()) {
          return false;
        }
        boolean all = true;
        boolean unknown = false;
        for (int i = 0; i < a.coords().size(); i++) {
          Boolean r = cmpTln(f.coords().get(i), a.coords().get(i));
          unknown |= r == null;
          all &= Boolean.TRUE.equals(r);
        }
        return unknown ? null : all;
      }
      default -> {
        if (!f.kind().equals("eq")) {
          return false;
        }
        int i = 0;
        for (int k = 1; k < SAMPLES.length; k++) {
          if (Math.abs(a.vals()[k]) > Math.abs(a.vals()[i])) {
            i = k;
          }
        }
        if (close(a.vals()[i], 0) || close(f.vals()[i], 0)) {
          return false;
        }
        return allClose(f.vals(), a.vals(), f.vals()[i] / a.vals()[i]);
      }
    }
  }

  private static boolean allClose(double[] x, double[] y, double ratio) {
    for (int i = 0; i < x.length; i++) {
      if (!close(x[i], ratio * y[i])) {
        return false;
      }
    }
    return true;
  }

  // ---------------------------------------------------------------- biểu thức

  private record Value(double[] vals, String names) {}

  /** Đối số LaTeX ở s[i]: {…} hoặc một ký tự. Trả {nội dung, vị trí kế}. */
  private static Map.Entry<String, Integer> group(String s, int i) {
    if (i >= s.length()) {
      throw new IllegalArgumentException("thiếu đối số");
    }
    if (s.charAt(i) != '{') {
      return Map.entry(s.substring(i, i + 1), i + 1);
    }
    int depth = 0;
    for (int j = i; j < s.length(); j++) {
      depth += s.charAt(j) == '{' ? 1 : s.charAt(j) == '}' ? -1 : 0;
      if (depth == 0) {
        return Map.entry(s.substring(i + 1, j), j + 1);
      }
    }
    throw new IllegalArgumentException("thiếu }");
  }

  /** LaTeX đơn giản -> biểu thức phẳng. */
  private static String plain(String s, int depth) {
    if (depth > 50) {
      throw new IllegalArgumentException("lồng quá sâu");
    }
    StringBuilder out = new StringBuilder();
    Matcher frac = FRAC.matcher(s);
    Matcher sqrt = SQRT.matcher(s);
    int i = 0;
    while (i < s.length()) {
      if (frac.region(i, s.length()).lookingAt()) {
        var p = group(s, frac.end());
        var q = group(s, p.getValue());
        i = q.getValue();
        out.append("((")
            .append(plain(p.getKey(), depth + 1))
            .append(")/(")
            .append(plain(q.getKey(), depth + 1))
            .append("))");
        continue;
      }
      if (sqrt.region(i, s.length()).lookingAt()) {
        var p = group(s, sqrt.end());
        i = p.getValue();
        out.append("sqrt(").append(plain(p.getKey(), depth + 1)).append(')');
        continue;
      }
      if (s.startsWith("\\pi", i)) {
        out.append("pi");
        i += 3;
      } else if (s.startsWith("\\cdot", i)) {
        out.append('*');
        i += 5;
      } else if (s.charAt(i) == '^') {
        var p = group(s, i + 1);
        i = p.getValue();
        out.append("**(").append(plain(p.getKey(), depth + 1)).append(')');
      } else if (s.charAt(i) == '{') {
        var p = group(s, i);
        i = p.getValue();
        out.append('(').append(plain(p.getKey(), depth + 1)).append(')');
      } else {
        out.append(s.charAt(i));
        i++;
      }
    }
    return out.toString();
  }

  /** {@code evaluate}: giá trị tại các điểm mẫu và tập biến. */
  private static Value evaluate(String expr) {
    String s = plain(SPACING.matcher(expr).replaceAll(""), 0).replace(" ", "");
    if (s.length() > 200) {
      throw new IllegalArgumentException("quá dài");
    }
    StringBuilder joined = new StringBuilder();
    StringBuilder names = new StringBuilder();
    String last = null;
    Matcher m = TOKEN.matcher(s);
    while (m.find()) {
      String t = m.group();
      // phép nhân viết liền: 2a, a(…), 2sqrt(3)
      if (last != null && LEFT.matcher(last).find() && RIGHT.matcher(t).find()) {
        joined.append('*');
        last = "*";
      }
      joined.append(t);
      last = t;
      if (t.length() == 1 && "axyz".contains(t) && names.indexOf(t) < 0) {
        names.append(t);
      }
    }
    double[] vals = new double[SAMPLES.length];
    for (int i = 0; i < vals.length; i++) {
      vals[i] = new Expr(joined.toString(), SAMPLES[i]).value();
    }
    return new Value(vals, names.toString());
  }

  /** Đọc đệ quy; ưu tiên như Python: {@code -2**2 = -4}, {@code **} kết hợp phải. */
  private static final class Expr {
    private final String s;
    private final double[] sample;
    private int at;
    private int depth;

    Expr(String s, double[] sample) {
      this.s = s;
      this.sample = sample;
    }

    double value() {
      double v = sum();
      if (at != s.length()) {
        throw new IllegalArgumentException("biểu thức không hỗ trợ");
      }
      return v;
    }

    private double sum() {
      double v = term();
      while (at < s.length() && (s.charAt(at) == '+' || s.charAt(at) == '-')) {
        v = s.charAt(at++) == '+' ? v + term() : v - term();
      }
      return v;
    }

    private double term() {
      double v = unary();
      while (at < s.length() && (s.charAt(at) == '*' || s.charAt(at) == '/')) {
        if (s.charAt(at++) == '*') {
          v *= unary();
        } else {
          double d = unary();
          if (d == 0) {
            throw new IllegalArgumentException("chia cho 0");
          }
          v /= d;
        }
      }
      return v;
    }

    private double unary() {
      if (++depth > 100) {
        throw new IllegalArgumentException("lồng quá sâu");
      }
      double v;
      if (at < s.length() && (s.charAt(at) == '+' || s.charAt(at) == '-')) {
        v = s.charAt(at++) == '-' ? -unary() : unary();
      } else {
        v = power();
      }
      depth--;
      return v;
    }

    private double power() {
      double x = atom();
      if (!s.startsWith("**", at)) {
        return x;
      }
      at += 2;
      double y = unary();
      double v = Math.pow(x, y);
      if (x < 0 && y != Math.rint(y)) {
        throw new SoPhuc();
      }
      if (Math.abs(y) > 12 || Math.abs(x) > 1e9 || Double.isNaN(v) || x == 0 && y < 0) {
        throw new IllegalArgumentException("luỹ thừa không hỗ trợ");
      }
      return v;
    }

    private double atom() {
      if (s.startsWith("sqrt(", at)) {
        at += 4;
        double v = atom();
        if (v < 0) {
          throw new IllegalArgumentException("căn số âm");
        }
        return Math.sqrt(v);
      }
      if (at >= s.length()) {
        throw new IllegalArgumentException("thiếu toán hạng");
      }
      char c = s.charAt(at);
      if (c == '(') {
        at++;
        double v = sum();
        if (at >= s.length() || s.charAt(at) != ')') {
          throw new IllegalArgumentException("thiếu )");
        }
        at++;
        return v;
      }
      if (digit(c) || c == '.') {
        return number();
      }
      int from = at;
      while (at < s.length() && Character.isLetter(s.charAt(at))) {
        at++;
      }
      return switch (s.substring(from, at)) {
        case "a" -> sample[0];
        case "x" -> sample[1];
        case "y" -> sample[2];
        case "z" -> sample[3];
        case "pi" -> Math.PI;
        default -> throw new IllegalArgumentException("tên lạ");
      };
    }

    private double number() {
      int from = at;
      int digits = digits();
      boolean real = false;
      if (at < s.length() && s.charAt(at) == '.') {
        at++;
        digits += digits();
        real = true;
      }
      if (digits == 0) {
        throw new IllegalArgumentException("số hỏng");
      }
      if (at < s.length() && (s.charAt(at) == 'e' || s.charAt(at) == 'E')) {
        at++;
        if (at < s.length() && (s.charAt(at) == '+' || s.charAt(at) == '-')) {
          at++;
        }
        if (digits() == 0) {
          throw new IllegalArgumentException("số hỏng");
        }
        real = true;
      }
      String text = s.substring(from, at);
      if (!real && text.startsWith("0") && !text.matches("0+")) {
        throw new IllegalArgumentException("số nguyên không viết 0 ở đầu"); // như Python
      }
      return Double.parseDouble(text);
    }

    private int digits() {
      int from = at;
      while (at < s.length() && digit(s.charAt(at))) {
        at++;
      }
      return at - from;
    }

    private static boolean digit(char c) {
      return c >= '0' && c <= '9';
    }
  }
}
