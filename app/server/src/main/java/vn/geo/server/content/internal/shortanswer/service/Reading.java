package vn.geo.server.content.internal.shortanswer.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import vn.geo.server.content.internal.shortanswer.service.Exact.Same;
import vn.geo.server.content.internal.shortanswer.service.Exact.Unreadable;
import vn.geo.server.content.internal.shortanswer.service.Expr.Value;

/**
 * Một đáp số đã đọc (BR-C1).
 *
 * @param label vế trái đã bỏ ("V" trong "V = 12"), chữ thường; null khi không ghi
 * @param unit đơn vị ở cuối ("cm3", "°"); null khi không ghi
 * @param exact các cách hiểu của giá trị (thường một; hai khi viết kiểu 1/2√3); rỗng khi chỉ ghi
 *     "≈"
 * @param literal giá trị viết bằng đúng một số
 * @param decimal trong cách viết có số thập phân
 * @param decimals số chữ số sau dấu phẩy, khi {@code literal}
 * @param grouped có thể là dấu phân cách nghìn: 1.000
 * @param approx phần sau dấu ≈, hoặc null
 * @param equation vế trái trừ vế phải của phương trình theo x, y, z, hoặc null
 */
record Reading(
    String label,
    String unit,
    List<Value> exact,
    boolean literal,
    boolean decimal,
    int decimals,
    boolean grouped,
    Reading approx,
    Value equation) {

  private static final int MAX = 200;

  private static final Pattern SPACE = Pattern.compile("[\\s\\p{Z}\\u200B\\uFEFF]+");
  private static final Pattern LATEX_SPACE =
      Pattern.compile("\\\\(?:left|right|displaystyle)(?![A-Za-z])|\\\\[,;:! ]");
  private static final Pattern TEXT =
      Pattern.compile("\\\\(?:text|mathrm|operatorname)\\s*\\{([^{}]*)\\}");
  private static final Pattern DEGREE =
      Pattern.compile("\\^\\s*(?:\\\\circ|\\{\\s*\\\\circ\\s*\\})");
  private static final Pattern SUPERSCRIPT = Pattern.compile("[⁰¹²³⁴⁵⁶⁷⁸⁹]+");
  private static final Pattern SQRT_WORD =
      Pattern.compile("(?<!\\\\)sqrt", Pattern.CASE_INSENSITIVE);
  private static final Pattern PI_WORD = Pattern.compile("\\\\?pi", Pattern.CASE_INSENSITIVE);
  private static final Pattern FRAC = Pattern.compile("\\\\[dt]?frac(?![A-Za-z])");

  private static final String EXPONENT = "(?:\\s*\\^\\s*(?:([23])|\\(([23])\\))|([23]))?";
  private static final Pattern UNIT =
      Pattern.compile(
          "(.*(?:[\\d)π]|\\s))(\\()?\\s*(km|cm|dm|mm|m|độ|°|đvtt|đvdt|đvđd)"
              + EXPONENT
              + "\\s*(\\))?");

  /** Hai số cách nhau bởi khoảng trắng, hoặc dấu phẩy có khoảng trắng bên cạnh: không dính lại. */
  private static final Pattern SPLIT_NUMBER = Pattern.compile("[\\d.,] [\\d.,]");

  private static final String LETTER = "[\\p{L}&&[^π]]";
  private static final Pattern LABEL =
      Pattern.compile(LETTER + "(?:" + LETTER + "|[(){}.,;'’]|_\\{?[A-Za-z0-9]+\\}?)*");
  private static final Pattern NUMBER = Pattern.compile("[+-]?(?:\\d+(?:\\.(\\d+))?|\\.(\\d+))");
  private static final Pattern GROUPED = Pattern.compile("[+-]?\\d{1,3}\\.\\d{3}");

  static Reading of(String raw) {
    if (raw.length() > MAX) {
      throw new Unreadable("quá dài");
    }
    String s = clean(raw);
    if (s.endsWith(".")) {
      s = s.substring(0, s.length() - 1).strip();
    }
    String unit = null;
    Matcher u = UNIT.matcher(s);
    if (u.matches() && !u.group(1).isBlank() && (u.group(2) == null) == (u.group(7) == null)) {
      unit = unit(u);
      s = u.group(1).strip();
    }
    String[] around = s.split("≈", -1);
    if (around.length > 2) {
      throw new Unreadable("nhiều dấu ≈");
    }
    Reading main = around[0].isBlank() && around.length == 2 ? empty(null) : sides(around[0]);
    if (around.length == 2) {
      Reading tail = single(around[1]);
      if (main.equation != null || !main.exact.isEmpty() && !near(main, tail)) {
        throw new Unreadable("hai vế của ≈ không khớp");
      }
      main = main.with(tail);
    }
    return main.withUnit(unit);
  }

  private static String unit(Matcher u) {
    String name = u.group(3);
    String exp = u.group(4) != null ? u.group(4) : u.group(5) != null ? u.group(5) : u.group(6);
    return switch (name) {
      case "độ", "°" -> {
        if (exp != null) {
          throw new Unreadable("đơn vị lạ");
        }
        yield "°";
      }
      case "đvtt", "đvdt", "đvđd" -> null;
      default -> exp == null ? name : name + exp;
    };
  }

  private static Reading empty(String label) {
    return new Reading(label, null, List.of(), false, false, 0, false, null, null);
  }

  private Reading with(Reading tail) {
    return new Reading(label, unit, exact, literal, decimal, decimals, grouped, tail, equation);
  }

  private Reading withUnit(String u) {
    return new Reading(label, u, exact, literal, decimal, decimals, grouped, approx, equation);
  }

  /** Phần trước dấu ≈: "V", "V = 12", "3/4 = 0,75", "x²+y² = 4". */
  private static Reading sides(String s) {
    String[] parts = s.split("=", -1);
    String first = SPACE.matcher(parts[0].strip()).replaceAll("");
    boolean label = !parts[0].strip().contains(" ") && LABEL.matcher(first).matches();
    if (parts.length == 2 && first.length() > 1) {
      Value left = tryParse(parts[0]);
      Value right = tryParse(parts[1]);
      if (left != null && right != null && (left.has("xyz") || right.has("xyz"))) {
        Value diff = left.join(right.negate(), Exact::plus);
        return new Reading(null, null, List.of(), false, false, 0, false, null, diff);
      }
    }
    if (parts.length == 1) {
      return single(s);
    }
    Reading last = null;
    for (int k = label ? 1 : 0; k < parts.length; k++) {
      Reading next = single(parts[k]);
      if (last != null && !equal(last.exact.getFirst(), next.exact.getFirst())) {
        throw new Unreadable("các vế không bằng nhau");
      }
      last = next;
    }
    String name = label ? first.toLowerCase(Locale.ROOT) : null;
    return new Reading(
        name,
        null,
        last.exact,
        last.literal,
        last.decimal,
        last.decimals,
        last.grouped,
        null,
        null);
  }

  private static Value tryParse(String s) {
    try {
      return Expr.parse(flat(s), false);
    } catch (Unreadable e) {
      return null;
    }
  }

  private static String flat(String s) {
    if (SPLIT_NUMBER.matcher(s).find()) {
      throw new Unreadable("hai số rời nhau");
    }
    return s.replace(" ", "").replace(',', '.');
  }

  private static Reading single(String raw) {
    String s = flat(raw.strip());
    Value loose = Expr.parse(s, false);
    if (loose.has("xyz")) {
      throw new Unreadable("có ẩn x, y, z");
    }
    List<Value> ways = new ArrayList<>(List.of(loose));
    Value tight = Expr.parse(s, true);
    // √3/2a hiểu thành √3/(2a) thì a càng lớn đáp số càng nhỏ: không phải độ dài, diện tích, thể
    // tích
    boolean absurd = tight.has("a") && Math.abs(tight.at(1).v()) < Math.abs(tight.at(0).v());
    if (!absurd && !equal(loose, tight)) {
      ways.add(tight);
    }
    Matcher n = NUMBER.matcher(s);
    boolean literal = n.matches();
    String tail = !literal ? null : n.group(1) != null ? n.group(1) : n.group(2);
    return new Reading(
        null,
        null,
        ways,
        literal,
        s.indexOf('.') >= 0,
        tail == null ? 0 : tail.length(),
        GROUPED.matcher(s).matches(),
        null,
        null);
  }

  private static boolean equal(Value x, Value y) {
    for (int k = 0; k < Expr.N; k++) {
      if (x.at(k).same(y.at(k)) != Same.YES) {
        return false;
      }
    }
    return true;
  }

  private static boolean near(Reading exact, Reading approx) {
    double x = exact.exact.getFirst().at(0).v();
    double y = approx.exact.getFirst().at(0).v();
    return Math.abs(x - y) <= Math.max(Math.pow(10, -approx.decimals), 0.01 * Math.abs(x));
  }

  // ---------------------------------------------------------------- chuẩn hoá chữ

  private static String clean(String raw) {
    String s = Normalizer.normalize(raw, Normalizer.Form.NFC);
    s = s.replace("$", "").replace("{,}", ",");
    s = TEXT.matcher(s).replaceAll("$1");
    s = LATEX_SPACE.matcher(s).replaceAll(" ");
    s = DEGREE.matcher(s).replaceAll("°").replace('º', '°').replace('˚', '°');
    s = s.replaceAll("[−–—‐‑]", "-").replaceAll("\\\\cdot|\\\\times|[·×⋅∙•]", "*");
    s = s.replaceAll("[÷∕⁄]", "/").replaceAll("\\\\approx|\\\\simeq|[≃≅]", "≈");
    s = SQRT_WORD.matcher(s).replaceAll("√");
    s = PI_WORD.matcher(s).replaceAll("π");
    s =
        SUPERSCRIPT
            .matcher(s)
            .replaceAll(m -> "^(" + Normalizer.normalize(m.group(), Normalizer.Form.NFKC) + ")");
    s = SPACE.matcher(s).replaceAll(" ").strip();
    return s.indexOf('\\') >= 0 || s.indexOf('{') >= 0 ? latex(s) : s;
  }

  /** {@code \frac{p}{q}}, {@code \sqrt{p}}, {@code ^{p}} thành ((p)/(q)), √(p), ^(p). */
  private static String latex(String s) {
    StringBuilder out = new StringBuilder();
    Matcher frac = FRAC.matcher(s);
    int i = 0;
    while (i < s.length()) {
      if (frac.region(i, s.length()).lookingAt()) {
        int[] p = argument(s, frac.end());
        int[] q = argument(s, p[2]);
        out.append("((").append(latex(s.substring(p[0], p[1]))).append(")/(");
        out.append(latex(s.substring(q[0], q[1]))).append("))");
        i = q[2];
      } else if (s.startsWith("\\sqrt", i)) {
        int[] p = argument(s, i + 5);
        String inside = s.substring(p[0], p[1]);
        if (inside.equals("[") || twoDigits(s, p)) {
          throw new Unreadable("căn viết không rõ");
        }
        out.append("√(").append(latex(inside)).append(')');
        i = p[2];
      } else if (s.charAt(i) == '^' && i + 1 < s.length() && s.charAt(i + 1) == '{') {
        int[] p = argument(s, i + 1);
        out.append("^(").append(latex(s.substring(p[0], p[1]))).append(')');
        i = p[2];
      } else {
        out.append(s.charAt(i++)); // ngoặc nhọn của nhãn S_{xq}; ở chỗ khác bộ đọc sẽ từ chối
      }
    }
    return out.toString();
  }

  /** {@code \sqrt12}: LaTeX hiện là √1·2 nhưng người chép có thể muốn √12. */
  private static boolean twoDigits(String s, int[] p) {
    return p[1] == p[2] // đối số không có ngoặc nhọn
        && Character.isDigit(s.charAt(p[0]))
        && p[2] < s.length()
        && Character.isDigit(s.charAt(p[2]));
  }

  /** Đối số LaTeX từ vị trí i: {đầu, cuối, vị trí kế}; là {…} hoặc một ký tự. */
  private static int[] argument(String s, int i) {
    while (i < s.length() && s.charAt(i) == ' ') {
      i++;
    }
    if (i >= s.length()) {
      throw new Unreadable("thiếu đối số");
    }
    if (s.charAt(i) != '{') {
      return new int[] {i, i + 1, i + 1};
    }
    int depth = 0;
    for (int j = i; j < s.length(); j++) {
      depth += s.charAt(j) == '{' ? 1 : s.charAt(j) == '}' ? -1 : 0;
      if (depth == 0) {
        return new int[] {i + 1, j, j + 1};
      }
    }
    throw new Unreadable("thiếu }");
  }
}
