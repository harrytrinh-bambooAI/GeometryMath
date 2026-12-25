package vn.geo.server.content.internal.lego.service;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/** Phần ràng buộc đưa vào lời nhắn "Tạo mới với AI" và phép kiểm đề AI trả (BUG-LEGO-17). */
final class LegoBrief {

  /** Đầu lời từ chối khi đề lệch nhãn. */
  static final String MISMATCH = "đề trả về lệch điều kiện: ";

  private static final int FLAGS = Pattern.UNICODE_CASE | Pattern.CASE_INSENSITIVE;

  // "đường trung bình" là hình học, không phải mức độ
  private static final Pattern LEVEL =
      Pattern.compile(
          "(?<![\\p{L}])(rất dễ|dễ|cơ bản|nhận biết|thông hiểu|(?<!đường )trung bình|vận dụng cao"
              + "|vận dụng|khó|nâng cao)(?![\\p{L}])",
          FLAGS);
  private static final Pattern REAL_LIFE = Pattern.compile("thực tế|thực tiễn|đời sống", FLAGS);

  private LegoBrief() {}

  static String required(Map<String, List<String>> labels, Map<String, String> names) {
    StringBuilder out = new StringBuilder();
    for (var f : List.of(Map.entry("H", "Hình bắt buộc"), Map.entry("D", "Đáy bắt buộc"))) {
      List<String> v = labels.get(f.getKey());
      if (v != null) {
        out.append('\n').append(f.getValue()).append(": ").append(name(names, v.get(0)));
      }
    }
    return out.toString();
  }

  static String wishes(String said) {
    StringBuilder out = new StringBuilder();
    Set<String> levels = new LinkedHashSet<>();
    LEVEL.matcher(said).results().forEach(m -> levels.add(m.group().toLowerCase()));
    if (!levels.isEmpty()) {
      out.append("\nMức độ: ").append(String.join(", ", levels));
    }
    if (REAL_LIFE.matcher(said).find()) {
      out.append("\nBối cảnh: thực tế");
    }
    return out.toString();
  }

  /** null = đề không trái Hình / Đáy đã xác nhận (đề không nói rõ thì không coi là trái). */
  static String mismatch(
      Map<String, List<String>> labels, LegoLabels read, Map<String, String> names) {
    String h = one(labels, "H");
    if (h != null && read.h() != null && !sameSolid(h, read.h())) {
      return MISMATCH + "cần " + name(names, h) + ", đề ra " + name(names, read.h());
    }
    String d = one(labels, "D");
    if (d != null
        && !"D.KHONG".equals(d)
        && read.d() != null
        && !(read.d().equals(d) || read.d().startsWith(d + ".") || read.d().startsWith(d + "-"))) {
      return MISMATCH + "cần đáy " + name(names, d) + ", đề ra đáy " + name(names, read.d());
    }
    return null;
  }

  private static boolean sameSolid(String wanted, String read) {
    return under(read, wanted)
        || under(wanted, read)
        || Set.of(wanted, read).equals(Set.of("H.CHOP.TG", "H.TUDIEN"));
  }

  private static boolean under(String code, String parent) {
    return code.equals(parent) || code.startsWith(parent + ".");
  }

  private static String one(Map<String, List<String>> labels, String facet) {
    List<String> v = labels.get(facet);
    return v == null ? null : v.get(0);
  }

  private static String name(Map<String, String> names, String code) {
    return names.getOrDefault(code, code);
  }
}
