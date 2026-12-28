package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * PO-110: lớp. Hai việc: đọc "lớp 11 / toán 11 / khối 11" trong câu gõ (lớp lọc G, giống
 * parse_query.py) và tính lớp của bài tự lưu từ nhãn của chính bài theo GRADE-MAP.json (giống
 * classify() của tag_grade.py; tính không được thì rỗng, không đoán).
 */
final class LegoGrades {

  private static final int FLAGS =
      Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS;

  private static final String WORD = "(?:l[ớo]p|to[áa]n|kh[ốo]i)";
  private static final String UNIT = "(?:cm|mm|dm|m(?![\\p{L}])|°|√|mặt đều|mat deu)";

  /** Số đứng sau "lớp / toán / khối", kèm các số nối tiếp ("lớp 11 và 12"). Số đo không tính. */
  private static final Pattern MENTION =
      Pattern.compile(
          "(?<![\\p{L}\\p{N}])"
              + WORD
              + "\\s*1[012](?![\\p{L}\\p{N}])(?![.,]\\d|\\s*"
              + UNIT
              + ")(?:\\s*(?:,|/|-|–|&|và|va|hoặc|hoac|hay)\\s*(?:"
              + WORD
              + "\\s*)?1[012](?![\\p{L}\\p{N}])(?![.,]\\d|\\s*(?:"
              + UNIT
              + "|bài|bai|câu|cau|đề)))*",
          FLAGS);

  private static final Pattern NUMBER = Pattern.compile("1[012]");

  static final String NO_GRADE_10 =
      "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.";

  /** Các số lớp (10, 11, 12) câu nhắc tới. */
  static Set<Integer> mentioned(String text) {
    Set<Integer> out = new TreeSet<>();
    Matcher m = MENTION.matcher(Normalizer.normalize(text, Normalizer.Form.NFC));
    while (m.find()) {
      NUMBER.matcher(m.group()).results().forEach(n -> out.add(Integer.parseInt(n.group())));
    }
    return out;
  }

  /** Câu bỏ phần nhắc lớp, để số lớp không bị đọc thành số đo. */
  static String strip(String text) {
    return MENTION.matcher(Normalizer.normalize(text, Normalizer.Form.NFC)).replaceAll(" ");
  }

  /** G.11 / G.12 khi câu nhắc đúng một trong hai lớp; cả hai hoặc không lớp nào: null. */
  static String filter(Set<Integer> mentioned) {
    boolean eleven = mentioned.contains(11);
    return eleven == mentioned.contains(12) ? null : eleven ? "G.11" : "G.12";
  }

  static int number(String code) {
    return Integer.parseInt(code.substring(2));
  }

  static String name(String code) {
    return "Lớp " + code.substring(2);
  }

  // ---------------------------------------------------------------- lớp của bài

  record Tag(List<Integer> grades, boolean legacy) {}

  private static final Tag NONE = new Tag(List.of(), false);

  // pom.xml chép artifacts/GEO/work/lego/GRADE-MAP.json vào classpath: một nguồn duy nhất
  private static final JsonNode MAP = map();

  private static final Pattern COORDINATES =
      Pattern.compile(
          "[Oo]xyz|toạ độ|tọa độ|hệ trục|vectơ|vecto|véctơ|véc[- ]tơ|vec-tơ|\\\\vec|overrightarrow"
              + "|phương trình|\\(\\s*-?[\\d\\\\{][^()]*;[^()]*\\)",
          FLAGS);
  private static final Pattern VECTOR =
      Pattern.compile(
          "[Oo]xyz|vectơ|vecto|véctơ|véc[- ]tơ|vec-tơ|\\\\vec\\b|\\\\vec\\{|overrightarrow",
          Pattern.UNICODE_CHARACTER_CLASS);
  private static final Pattern SPACE =
      Pattern.compile(
          "không gian|Oxyz|\\([^();]*;[^();]*;[^();]*\\)|chóp|hình hộp|lăng trụ|lập phương|tứ diện"
              + "|vuông góc với mặt phẳng|lực thứ ba vuông góc|[Bb]a (sợi|chân|lực|cạnh|dây)|đôi một"
              + "|\\\\vec\\s*\\{?k\\b",
          Pattern.UNICODE_CHARACTER_CLASS);
  private static final Pattern SOLID =
      Pattern.compile("chóp|hình hộp|lăng trụ|lập phương|tứ diện|phòng|bức tường|mái|hình hộp|bể");
  private static final Pattern ROUND =
      Pattern.compile("(hình|khối|mặt)\\s+(nón|trụ|cầu)(?!\\s+trượt)|hình nêm", FLAGS);

  private static JsonNode map() {
    try (InputStream in = LegoGrades.class.getResourceAsStream("/lego/GRADE-MAP.json")) {
      if (in == null) {
        throw new IllegalStateException("thiếu lego/GRADE-MAP.json trên classpath");
      }
      return JsonMapper.builder().build().readTree(in.readAllBytes());
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  private static final class Sum {
    final Set<Integer> grades = new TreeSet<>();
    boolean modern12;

    void add(JsonNode rule, boolean legacy) {
      rule.path("grades")
          .forEach(g -> {
            grades.add(g.asInt());
            modern12 |= g.asInt() == 12 && !legacy;
          });
    }
  }

  /**
   * @param labels nhãn hình dạng {@code lego_item.labels}
   * @param statement chữ đề của bài
   */
  static Tag of(JsonNode labels, String statement) {
    String s = Normalizer.normalize(statement, Normalizer.Form.NFC).replace('\n', ' ');
    JsonNode rules = MAP.path("rules");
    String m = labels.path("M").asString("");
    String h = labels.path("H").asString("");
    boolean oxyz = "M.OXYZ".equals(m);
    boolean round =
        !oxyz && ("M.TRON-XOAY".equals(m) || List.of("H.NON", "H.TRU", "H.CAU").contains(h));
    List<String> codes = new ArrayList<>();
    labels.path("parts").forEach(p -> codes.add(p.path(oxyz ? "O" : "C").asString(null)));
    boolean force = codes.stream().anyMatch(c -> c != null && c.endsWith("VEC.LUC"));
    Sum sum = new Sum();
    for (String code : codes) {
      if (code == null) {
        if (oxyz && COORDINATES.matcher(s).find()) {
          sum.add(rules.path("OXYZ-Y-CHUA-NHAN"), false);
          continue;
        }
        return NONE;
      }
      JsonNode own = MAP.path(oxyz ? "O" : "C").path(code);
      if (own.isMissingNode()) {
        return NONE;
      }
      boolean measure =
          code.startsWith("C.TT") || code.startsWith("C.DT") || code.startsWith("C.DAI");
      boolean coordinates = COORDINATES.matcher(s).find();
      if (code.equals("C.DAI") && force && !SPACE.matcher(s).find()) {
        continue; // độ dài phụ trong bài lực phẳng: kiến thức dùng kèm
      }
      if (code.endsWith("VEC.LUC") && !SPACE.matcher(s).find()) {
        sum.add(rules.path("VEC-PHANG"), false);
      } else if (oxyz && !coordinates && code.startsWith("O.MC") && ROUND.matcher(s).find()) {
        sum.add(rules.path("TRON-XOAY"), true);
      } else if (oxyz && !coordinates && !code.endsWith("VEC.LUC")) {
        sum.add(
            rules.path(SOLID.matcher(s).find() ? "OXYZ-KHONG-TOA-DO" : "OXYZ-KHONG-HINH-KHOI"),
            false);
      } else if (!oxyz && !measure && !code.startsWith("C.VEC") && VECTOR.matcher(s).find()) {
        sum.add(rules.path("CO-VECTO-TOA-DO"), false);
      } else if (!oxyz && measure && (round || ROUND.matcher(s).find())) {
        sum.add(rules.path("TRON-XOAY"), true);
      } else {
        sum.add(own, code.startsWith("C.MC"));
      }
    }
    List<Integer> grades = List.copyOf(sum.grades);
    return new Tag(grades, grades.equals(List.of(12)) && !sum.modern12);
  }

  private LegoGrades() {}
}
