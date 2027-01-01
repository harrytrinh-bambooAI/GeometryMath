package vn.geo.server.content.internal.service;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import vn.geo.server.geometry.api.AnswerMatch;
import vn.geo.server.geometry.api.GeometryEngine.AskedQuantity;
import vn.geo.server.geometry.api.SceneDto.SceneChip;

/**
 * Bộ lọc thẻ số đề cho của bài tự học do AI mô tả (PO-156): chỉ giữ số CÓ GHI trong đề, không tin
 * lời AI. Thẻ trượt lọc bỏ im lặng, không sửa số. Không chắc thì bỏ: thiếu thẻ em còn đọc được ở
 * đề, thừa thẻ có thể lộ đáp số.
 */
final class GivenChips {

  /**
   * K-GEOEX99: chỉ ghi mã lý do, chỉ số thẻ (theo danh sách AI gửi) và số điểm. Không ghi chữ đề,
   * chữ thẻ, giá trị hay đáp số (dữ liệu học sinh).
   */
  private static final Logger LOG = LoggerFactory.getLogger(GivenChips.class);

  /** Sai số tương đối khi so giá trị với độ dài, góc tính từ toạ độ (a = 1). */
  private static final double REL = 0.001;

  /**
   * Số đứng riêng trong nhãn ("d 2,4 AB"): chữ thẻ hiện nguyên văn nên không cho kèm số thứ hai.
   */
  private static final Pattern EXTRA_NUMBER = Pattern.compile("(?<![\\p{L}\\d.,])\\d");

  /** Trước giá trị: không phải phần đuôi của số, căn, phân số, luỹ thừa hay bội của a. */
  private static final String BEFORE =
      "(?<![\\p{Lu}0-9√/^])(?<![0-9][.,])(?<![√/^]\\s)(?<!(?<!\\p{L})a)(?<!(?<!\\p{L})a\\s)";

  /** Sau giá trị: "13" không khớp "13√2", "2" không khớp "2,4", "2a" hay "2NB". */
  private static final String AFTER =
      "(?![0-9])(?![.,][0-9])(?!\\s*[√/^²³π])(?!\\s*a(?!\\p{L}))(?!\\p{Lu})";

  /** Ký tự không hiện (rộng 0): bỏ. */
  private static final Pattern INVISIBLE = Pattern.compile("[\\u200B-\\u200D\\u2060\\uFEFF]");

  /** Mọi loại khoảng trắng Unicode, kể cả không ngắt và xuống dòng. */
  private static final Pattern SPACES = Pattern.compile("(?U)\\s+");

  /** Dấu giống dấu bằng nhưng không phải: vẫn bỏ, chỉ ghi mã riêng để biết AI viết kiểu gì. */
  private static final Pattern EQ_LIKE = Pattern.compile("[:≈≃≅∼꞊∶]");

  private static final Pattern NUMBER_THEN_LETTER = Pattern.compile("^\\d+(?:[.,]\\d+)?\\p{L}{2}");

  private GivenChips() {}

  static List<SceneChip> filter(
      String statement,
      List<SceneChip> chips,
      Map<String, double[]> points,
      List<AskedQuantity> asked) {
    String st = nfc(statement);
    List<SceneChip> written = chips;
    chips = IntStream.range(0, written.size()).mapToObj(i -> prepare(i, written.get(i))).toList();
    // thẻ trùng chữ chỉ giữ thẻ đầu (giá trị là chỉ số của thẻ trong danh sách AI gửi)
    Map<String, Integer> passed = new LinkedHashMap<>();
    for (int i = 0; i < chips.size(); i++) {
      SceneChip c = chips.get(i);
      String reason = rejection(st, c, points, asked);
      if (reason == null && passed.putIfAbsent(c.text(), i) != null) {
        reason = "duplicate";
      }
      if (reason != null) {
        logDrop(reason, i, c);
      }
    }
    List<SceneChip> out = dropRepeats(st, chips, passed.values());
    LOG.info("the de cho: giu {} / bo {}", out.size(), chips.size() - out.size());
    return out;
  }

  /** Chuẩn hoá cách viết, rồi ghép tên đoạn cho thẻ 2 điểm chỉ có số (PO-159). */
  private static SceneChip prepare(int index, SceneChip chip) {
    String text = normalise(chip.text());
    if (chip.points().size() == 2 && isNumber(text)) {
      LOG.debug("ghep the de cho: the={} diem=2", index);
      text = String.join("", chip.points()) + " = " + text;
    }
    return new SceneChip(text, chip.points());
  }

  /** Cả chữ là một số, đơn vị kèm được: đọc bằng đúng bộ đọc dùng để so toạ độ. */
  private static boolean isNumber(String text) {
    try {
      new AnswerMatch.Quantity("", AnswerMatch.stripUnits(text), 0).valueAt(1);
      return true;
    } catch (IllegalArgumentException e) {
      return false;
    }
  }

  private static void logDrop(String reason, int index, SceneChip chip) {
    LOG.debug("bo the de cho: ma={} the={} diem={}", reason, index, chip.points().size());
  }

  /**
   * PO-158: một giá trị đứng n lần trong đề thì tối đa n thẻ cùng giá trị (cạnh suy từ "đều" chỉ
   * một thẻ). Thẻ có nguyên cụm trong đề giữ trước, còn lại lấy theo thứ tự AI gửi; thứ tự không
   * đổi.
   */
  private static List<SceneChip> dropRepeats(
      String statement, List<SceneChip> all, Collection<Integer> indexes) {
    Map<String, Integer> kept = new HashMap<>();
    for (int i : indexes) {
      SceneChip c = all.get(i);
      if (quotes(statement, c)) {
        kept.merge(sameValueKey(c), 1, Integer::sum);
      }
    }
    List<SceneChip> out = new ArrayList<>();
    for (int i : indexes) {
      SceneChip c = all.get(i);
      if (quotes(statement, c)
          || kept.merge(sameValueKey(c), 1, Integer::sum)
              <= number(value(c)).matcher(statement).results().count()) {
        out.add(c);
      } else {
        logDrop("repeated", i, c);
      }
    }
    return out;
  }

  /** Cả cụm nhãn + giá trị của thẻ nằm liền trong đề. */
  private static boolean quotes(String statement, SceneChip chip) {
    return phrase(label(chip), value(chip)).matcher(statement).find();
  }

  /** "Cùng giá trị": bỏ đơn vị, khoảng trắng, dấu phẩy như dấu chấm. */
  private static String sameValueKey(SceneChip chip) {
    return value(chip).replace(',', '.');
  }

  /**
   * K-GEOEX101: chỉ đổi cách viết không đổi nghĩa (NFC, khoảng trắng, dấu bằng Unicode). Không đụng
   * chữ số, đơn vị hay chữ: luật giá trị và "có trong đề" giữ nguyên.
   */
  private static String normalise(String text) {
    String s = INVISIBLE.matcher(nfc(text)).replaceAll("").replace('＝', '=').replace('﹦', '=');
    return SPACES.matcher(s).replaceAll(" ").strip();
  }

  private static String label(SceneChip chip) {
    String text = chip.text();
    return text.substring(0, text.indexOf('=')).strip();
  }

  private static String value(SceneChip chip) {
    String text = chip.text();
    return AnswerMatch.stripUnits(text.substring(text.indexOf('=') + 1).strip());
  }

  /** Mã lý do bỏ thẻ, null là thẻ qua lọc. */
  private static String rejection(
      String statement, SceneChip chip, Map<String, double[]> points, List<AskedQuantity> asked) {
    String text = chip.text();
    int eq = text.indexOf('=');
    if (eq < 0) {
      return EQ_LIKE.matcher(text).find() ? "fmt_eq_like" : "fmt_eq_none";
    }
    if (eq != text.lastIndexOf('=')) {
      return "fmt_eq_many";
    }
    String label = label(chip);
    String value = value(chip);
    if (label.isEmpty()) {
      return "fmt_label_empty";
    }
    if (value.isEmpty()) {
      return "fmt_value_empty";
    }
    List<String> names = chip.points();
    if (names.isEmpty()) {
      return quotes(statement, chip) ? null : "not_in_text";
    }
    if (names.size() != 2 && names.size() != 3) {
      return "points_invalid";
    }
    if (EXTRA_NUMBER.matcher(label).find()) {
      return "extra_number";
    }
    if (!number(value).matcher(statement).find()) {
      return "not_in_text";
    }
    String measured = measures(value, names, points);
    if (measured != null) {
      return measured;
    }
    return asked.stream().anyMatch(q -> same(q, names)) ? "asked" : null;
  }

  /** Giá trị đứng trọn trong đề, bỏ qua khoảng trắng (trừ giữa hai chữ số). */
  private static Pattern number(String value) {
    return Pattern.compile(BEFORE + valueRegex(value) + AFTER);
  }

  /** Nhãn + (bằng | = | là, có thể không có) + giá trị, liền nhau trong đề. */
  private static Pattern phrase(String label, String value) {
    String words =
        Pattern.compile("(?U)\\s+")
            .splitAsStream(label)
            .map(Pattern::quote)
            .collect(Collectors.joining("\\s+"));
    return Pattern.compile(
        "(?<!\\p{L})(?iu:"
            + words
            + "\\s*(?:(?:bằng|là|=)\\s*)?)"
            + BEFORE
            + valueRegex(value)
            + AFTER);
  }

  private static String valueRegex(String value) {
    StringBuilder re = new StringBuilder();
    // giá trị bắt đầu bằng chữ ("a") không được là đuôi của một từ ("qua")
    if (Character.isLetter(value.charAt(0))) {
      re.append("(?<!\\p{L})");
    }
    for (int i = 0; i < value.length(); i++) {
      char c = value.charAt(i);
      if (i > 0 && !(Character.isDigit(c) && Character.isDigit(value.charAt(i - 1)))) {
        re.append("\\s*");
      }
      re.append(c == '.' || c == ',' ? "[.,]" : Pattern.quote(String.valueOf(c)));
    }
    if (Character.isLetter(value.charAt(value.length() - 1))) {
      re.append("(?![\\p{L}0-9])");
    }
    return re.toString();
  }

  /**
   * Độ dài (2 điểm) hoặc góc tại điểm giữa (3 điểm, độ) tính từ toạ độ bằng giá trị của thẻ: null;
   * không thì mã lý do.
   */
  private static String measures(String value, List<String> names, Map<String, double[]> points) {
    List<double[]> p = names.stream().map(points::get).filter(x -> x != null).toList();
    if (p.size() != names.size()) {
      return "points_invalid";
    }
    double want;
    try {
      want = new AnswerMatch.Quantity("", value, 0).valueAt(1);
    } catch (IllegalArgumentException e) {
      // số đứng trước chữ ("6đơnvị"): đơn vị hoặc chữ thừa mà stripUnits không biết
      return NUMBER_THEN_LETTER.matcher(value).find() ? "fmt_value_unit" : "fmt_value_nan";
    }
    double got;
    if (p.size() == 2) {
      got = length(p.get(0), p.get(1));
    } else {
      double[] u = p.get(0);
      double[] o = p.get(1);
      double[] v = p.get(2);
      double dot = 0;
      for (int i = 0; i < 3; i++) {
        dot += (u[i] - o[i]) * (v[i] - o[i]);
      }
      double cos = dot / (length(u, o) * length(v, o));
      got = Math.toDegrees(Math.acos(Math.max(-1, Math.min(1, cos))));
    }
    // NaN (điểm trùng) hoặc giá trị không dương: so sánh sai, bỏ thẻ
    return Math.abs(got - want) <= REL * want ? null : "value_mismatch";
  }

  private static double length(double[] a, double[] b) {
    return Math.hypot(Math.hypot(a[0] - b[0], a[1] - b[1]), a[2] - b[2]);
  }

  /** Thẻ trùng đoạn (length, bán kính cầu) hoặc góc (angle) mà đề hỏi. */
  private static boolean same(AskedQuantity q, List<String> names) {
    List<String> p = q.points();
    if (p.size() != names.size()) {
      return false;
    }
    if (p.size() == 2) {
      return ("length".equals(q.kind()) || "sphere_radius".equals(q.kind()))
          && Set.copyOf(p).equals(Set.copyOf(names));
    }
    return "angle".equals(q.kind())
        && p.get(1).equals(names.get(1))
        && Set.of(p.get(0), p.get(2)).equals(Set.of(names.get(0), names.get(2)));
  }

  private static String nfc(String s) {
    return Normalizer.normalize(s, Normalizer.Form.NFC);
  }
}
