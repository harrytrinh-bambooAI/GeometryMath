package vn.geo.server.content.internal.lego.service;

import java.text.Normalizer;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Chuẩn hoá chữ và bảng khôi phục dấu, chép từ bản Python (artifacts/GEO/work/lego/tools:
 * tag_input.norm, parse_query.vocab). Sửa bên này phải sửa bên kia.
 */
public final class LegoText {

  private static final Pattern PY_BOUNDARY = Pattern.compile("(?<!\\\\)\\\\b");
  private static final String WORD_CHAR = "[\\p{L}\\p{N}_]";
  private static final String BOUNDARY =
      "(?:(?<=" + WORD_CHAR + ")(?!" + WORD_CHAR + ")|(?<!" + WORD_CHAR + ")(?=" + WORD_CHAR + "))";

  private record Sub(Pattern pattern, String replacement) {}

  private static final List<Sub> SUBS =
      List.of(
          sub("\\\\(left|right|middle|bigg?[lrm]?|displaystyle)(?![a-z])", ""),
          sub("\\\\[,;!:]|\\\\q?quad|~", " "),
          sub("\\$", ""),
          sub("\\\\(mathrm|text|mathbf|mathit)\\s*\\{([^{}]*)\\}", "$2"),
          sub("\\\\perp|\\\\bot", "⊥"),
          sub("\\\\parallel|//|\\\\\\|", "∥"),
          sub("\\^\\s*\\{?\\s*\\\\circ\\s*\\}?|(?<=\\d)\\^\\{?0\\}?", "°"),
          sub("\\\\[dt]frac", "\\\\frac"),
          sub("\\\\widehat\\s*\\{([^{}]*)\\}", "góc $1"),
          sub("\\\\(?:overrightarrow|vec)\\s*\\{([^{}]*)\\}", "vec($1)"),
          sub("\\\\vec\\s*([a-z])", "vec($1)"),
          sub("\\\\alpha", "α"),
          sub("\\\\beta", "β"),
          sub("\\\\(var)?phi", "φ"),
          sub("\\\\in(?![a-z])", "∈"),
          sub("\\\\cap", "∩"),
          sub("\\\\(triangle|delta(?= *[a-z]{3}))", "tam giác "),
          sub("\\^\\s*\\{?\\\\prime\\}?|’|′", "'"),
          sub("(?<![\\\\a-z])([a-d]{1})_\\{?1\\}?(?![0-9])", "$1'"),
          sub("toạ", "tọa"),
          sub("véctơ|véc tơ|vec-tơ|véc-tơ", "vectơ"),
          sub("côsin", "cosin"),
          sub("\\bmp ?(?=\\()", "mặt phẳng "),
          sub("\\bmp\\b", "mặt phẳng"),
          sub("\\bs ?\\. ?(?=[abcd]{3})", "s."),
          sub("\\s+", " "));

  private static final Pattern WORD = Pattern.compile("[\\p{L}\\p{Nl}\\p{No}]+");

  private LegoText() {}

  private static Sub sub(String regex, String replacement) {
    return new Sub(pattern(Normalizer.normalize(regex, Normalizer.Form.NFC)), replacement);
  }

  /**
   * Biên dịch mẫu viết cho Python. {@code \b} của Python coi ³, ² là chữ (nên "cm³" không tách ra
   * "cm"), của Java thì không, nên thay bằng ranh giới theo đúng định nghĩa Python. Mẫu chỉ dùng
   * {@code \b} ngoài lớp ký tự.
   */
  static Pattern pattern(String regex) {
    // "\\\\bot" là dấu gạch chéo thật rồi chữ b, không phải ranh giới từ
    return Pattern.compile(
        PY_BOUNDARY.matcher(regex).replaceAll(Matcher.quoteReplacement(BOUNDARY)),
        Pattern.UNICODE_CHARACTER_CLASS);
  }

  public static String norm(String s) {
    String out = Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFC).toLowerCase();
    for (Sub x : SUBS) {
      out = x.pattern().matcher(out).replaceAll(x.replacement());
    }
    return out.strip();
  }

  public static String stripAccents(String s) {
    return Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}", "").replace('đ', 'd');
  }

  /**
   * Cụm không dấu (1–3 từ) -> cụm có dấu hay gặp nhất; chỉ cụm gặp từ 2 lần. Hoà thì lấy cụm gặp
   * trước (như Counter.most_common), nên thứ tự {@code texts} có ý nghĩa.
   */
  public static Map<String, String> vocab(List<String> texts) {
    Map<String, Map<String, Integer>> counts = new LinkedHashMap<>();
    for (String t : texts) {
      List<String> w =
          WORD.matcher(norm(t)).results().map(java.util.regex.MatchResult::group).toList();
      for (int k = 1; k <= 3; k++) {
        for (int j = 0; j + k <= w.size(); j++) {
          String gram = String.join(" ", w.subList(j, j + k));
          counts
              .computeIfAbsent(stripAccents(gram), x -> new LinkedHashMap<>())
              .merge(gram, 1, Integer::sum);
        }
      }
    }
    Map<String, String> out = new LinkedHashMap<>();
    counts.forEach((plain, seen) -> {
      int total = 0;
      Map.Entry<String, Integer> best = null;
      for (Map.Entry<String, Integer> e : seen.entrySet()) {
        total += e.getValue();
        if (best == null || e.getValue() > best.getValue()) {
          best = e;
        }
      }
      if (total >= 2 && best != null) {
        out.put(plain, best.getKey());
      }
    });
    return out;
  }
}
