package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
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

  // số đếm sau "khối" (mặt, cạnh, đỉnh, lít) không phải lớp; "mặt cầu / nón / trụ / phẳng" không
  // phải số đếm
  private static final String COUNT =
      "(?:mặt(?!\\s+(?:cầu|nón|trụ|phẳng|đáy|bên))|mat(?!\\s+(?:cau|non|tru|phang|day|ben))"
          + "|cạnh|canh|đỉnh|dinh|lít|lit)";

  private static final String HEAD =
      "(?:l[ớo]p|to[áa]n|kh[ốo]i(?!\\s*1[012]\\s*" + COUNT + "(?!\\p{L})))";

  /** Số đứng sau "lớp / toán / khối", kèm các số nối tiếp ("lớp 11 và 12"). Số đo không tính. */
  private static final String LIST =
      HEAD
          + "\\s*1[012](?![\\p{L}\\p{N}])(?![.,]\\d|\\s*"
          + UNIT
          + ")(?:\\s*(?:,|/|-|–|&|\\+|và|va|hoặc|hoac|hay|với|voi|đến|den|tới|toi|lẫn|lan)\\s*(?:"
          + WORD
          + "\\s*)?1[012](?![\\p{L}\\p{N}])(?![.,]\\d|\\s*(?:"
          + UNIT
          + "|bài|bai|câu|cau|đề)))*";

  private static final Pattern MENTION = Pattern.compile("(?<![\\p{L}\\p{N}])" + LIST, FLAGS);

  // PO-116 điểm 1, PO-118 điểm 1-3: (a) bỏ lọc; (b) loại lớp N. Giống parse_query.py
  private static final String GRADE_WORD = "l[ớo]p(?![\\p{L}\\p{N}])";
  private static final Pattern DROP =
      Pattern.compile(
          "(?<!\\p{L})(?:(?:bỏ|bo|thôi|thoi|không|khong|đừng|dung|không cần|khong can)\\s+(?:lọc|loc)"
              + "\\s+(?:"
              + LIST
              + "|"
              + GRADE_WORD
              + ")|(?<!loại )(?<!loai )(?:bỏ|bo)\\s+(?:"
              + LIST
              + "|"
              + GRADE_WORD
              + "(?=\\s*(?:$|[,.;!?]|đi\\b|nhé\\b))))",
          FLAGS);
  private static final Pattern EXCLUDE =
      Pattern.compile(
          "(?<!\\p{L})(?:không lấy|khong lay|đừng lấy|dung lay|không cần|khong can|không muốn|khong muon"
              + "|không phải|khong phai|tránh|tranh|ngoại trừ|ngoai tru|trừ|loại bỏ|loai bo|bỏ"
              // "các loại bài lớp 12": "loại" là danh từ
              + "|(?<!các )(?<!cac )(?<!những )(?<!nhung )(?<!mấy )(?<!may )(?<!một )(?<!mot )"
              + "(?<!phân )(?<!phan )(?<!thể )(?<!the )(?<!dạng )(?<!dang )(?:loại|loai)"
              // không dấu "bo de / bo cau hoi / bo bai tap" là "bộ ..."
              + "|bo(?!\\s+(?:de|cau|bai tap)(?!\\p{L}))"
              // gõ không dấu: "lang / khoi / hinh / mat tru" là trụ
              + "|(?<!lang )(?<!lăng )(?<!khoi )(?<!hinh )(?<!mat )(?<!khối )(?<!hình )(?<!mặt )tru)"
              + "(?:\\s+(?:lấy|lay|chọn|chon|các|cac|những|nhung|bài tập|bai tap|bài|bai|đề thi|de thi"
              + "|đề|de|câu hỏi|cau hoi|câu|cau|là|la)(?!\\p{L})){0,3}\\s+"
              + LIST,
          FLAGS);
  // "không lấy lớp 12, lớp 11 thôi": lớp đứng trước "thôi" là lớp được chọn, không thuộc lời loại
  private static final Pattern ONLY_THAT =
      Pattern.compile(",(?=\\s*" + WORD + "\\s*1[012]\\s*(?:thôi|thoi)(?!\\p{L}))", FLAGS);

  // chữ đệm của câu chỉ nói lớp ("tìm bài lớp 10."): không có điều kiện nào cho AI đọc
  private static final Pattern FILLER =
      Pattern.compile(
          "(?:[\\s\\p{P}+]|(?<!\\p{L})(?:tìm|tim|cho|tôi|toi|mình|minh|em|thầy|thay|cô|co|cần|can|muốn"
              + "|muon|xem|lấy|lay|bài|bai|đề|de|toán|toan|hình|hinh|các|cac|với|voi|ạ|nhé|nhe|đi|di"
              + "|giúp|giup|chọn|chon|lọc|loc|chỉ|chi|thôi|thoi|kho|có|không|khong|nào|nao|tập|tap|học|hoc|thi"
              + "|câu|cau|hỏi|hoi|nữa|nua)(?!\\p{L}))*",
          FLAGS);

  private static final Pattern NUMBER = Pattern.compile("1[012]");

  static final String NO_GRADE_10 =
      "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.";

  static final String BOTH_GRADES = "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.";

  /**
   * Điều một câu gõ nói về lớp.
   *
   * @param chosen các số lớp được chọn
   * @param excluded các số lớp bị loại ("không lấy lớp 12")
   * @param dropped có lời bỏ lọc lớp
   * @param rest câu sau khi cắt hết phần nói về lớp
   */
  record Said(Set<Integer> chosen, Set<Integer> excluded, boolean dropped, String rest) {

    boolean about() {
      return dropped || !chosen.isEmpty() || !excluded.isEmpty();
    }

    /** Câu chỉ nói về lớp. */
    boolean only() {
      return about() && FILLER.matcher(rest).matches();
    }

    boolean both() {
      return chosen.contains(11) && chosen.contains(12);
    }

    /** G.11 / G.12 cần lọc; null: câu không đặt lớp lọc nào. Lớp được chọn thắng lời loại. */
    String filter() {
      boolean eleven = chosen.contains(11);
      if (eleven || chosen.contains(12)) {
        return both() ? null : eleven ? "G.11" : "G.12";
      }
      boolean not11 = excluded.contains(11);
      return dropped || not11 == excluded.contains(12) ? null : not11 ? "G.12" : "G.11";
    }

    /** Câu bảo bỏ lớp lọc đang có. */
    boolean clears() {
      return filter() == null
          && (dropped || both() || (excluded.contains(11) && excluded.contains(12)));
    }
  }

  static Said said(String text) {
    // R-31: "ko lấy bài lớp 12" là "không lấy"; câu gõ không dấu thì mở ra cũng không dấu
    String raw = nfc(text);
    String open = LegoParser.moPhuDinh(raw);
    if (raw.equals(LegoText.stripAccents(raw))) {
      open = open.replace("không", "khong");
    }
    String s = ONLY_THAT.matcher(open).replaceAll(";");
    // đọc và cắt lời bỏ / loại TRƯỚC, kẻo số lớp trong đó bị đọc thành chọn lớp
    Matcher drop = DROP.matcher(s);
    boolean dropped = drop.find();
    s = DROP.matcher(s).replaceAll(" ");
    Set<Integer> excluded = numbers(EXCLUDE, s);
    s = EXCLUDE.matcher(s).replaceAll(" ");
    Set<Integer> chosen = numbers(MENTION, s);
    return new Said(chosen, excluded, dropped, MENTION.matcher(s).replaceAll(" "));
  }

  private static Set<Integer> numbers(Pattern phrase, String s) {
    Set<Integer> out = new TreeSet<>();
    Matcher m = phrase.matcher(s);
    while (m.find()) {
      Matcher n = NUMBER.matcher(m.group());
      while (n.find()) {
        out.add(Integer.parseInt(n.group()));
      }
    }
    return out;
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
  private static final String MAP_PATH = "/lego/GRADE-MAP.json";

  private static final JsonNode MAP = map(MAP_PATH);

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
      Pattern.compile("(hình|khối|mặt)\\s+(nón|trụ|cầu)(?!\\s+trượt)|quả\\s+cầu|hình nêm", FLAGS);
  private static final Pattern SURFACE = Pattern.compile("diện tích (xung quanh|toàn phần)", FLAGS);
  private static final Pattern CAP =
      Pattern.compile("chỏm\\s+cầu|cắt\\s+(bỏ\\s+)?(một\\s+phần\\s+)?khối\\s+cầu", FLAGS);
  private static final Pattern SPHERE = Pattern.compile("(khối|mặt|quả)\\s+cầu", FLAGS);
  private static final Pattern CIRCUMSCRIBED = Pattern.compile("(ngoại|nội)\\s+tiếp", FLAGS);

  /** Gọi lúc khởi động: bản dựng thiếu bảng lớp thì máy chủ dừng ngay, không để phiên trả 500. */
  static void requireMap() {
    Objects.requireNonNull(MAP);
  }

  static JsonNode map(String path) {
    try (InputStream in = LegoGrades.class.getResourceAsStream(path)) {
      if (in == null) {
        throw new IllegalStateException(
            "Máy chủ không khởi động được: thiếu " + path.substring(1) + " trên classpath");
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
   * Bài tự lưu: chỉ có chữ đề, không tách ý.
   *
   * @param labels nhãn hình dạng {@code lego_item.labels}
   */
  static Tag of(JsonNode labels, String statement) {
    return of(labels, statement, Map.of(), List.of());
  }

  /** Khoá so "nguyên văn": bỏ khác biệt khoảng trắng. */
  static String textKey(String statement) {
    return LegoSolutionService.squash(nfc(statement));
  }

  /** Bài tự lưu: trùng nguyên văn một bài kho ({@code kho}) thì giữ lớp của bài đó. */
  static Tag saved(JsonNode labels, String statement, Map<String, Tag> kho) {
    Tag original = kho.get(textKey(statement));
    return original != null ? original : of(labels, statement);
  }

  /** Bài trong tệp kho {@code items/*.jsonl}: đề, các ý theo id và lựa chọn trắc nghiệm. */
  static Tag of(JsonNode labels, JsonNode item) {
    // PO chốt tay cho đúng bài này (GRADE-MAP overrides), thắng mọi luật
    JsonNode fixed = MAP.path("overrides").path(item.path("id").asString(""));
    if (fixed.isObject()) {
      List<Integer> grades = new ArrayList<>();
      fixed.path("grades").forEach(g -> grades.add(g.asInt()));
      return new Tag(grades, fixed.path("legacy").asBoolean());
    }
    Map<String, String> parts = new LinkedHashMap<>();
    item.path("parts")
        .forEach(p -> parts.put(p.path("id").asString(""), p.path("text").asString("")));
    List<String> choices = new ArrayList<>();
    item.path("choices").forEach(c -> choices.add(c.isString() ? c.asString() : c.toString()));
    return of(labels, item.path("stem").asString(""), parts, choices);
  }

  private static Tag of(
      JsonNode labels, String stem, Map<String, String> parts, List<String> choices) {
    List<String> all = new ArrayList<>(List.of(stem));
    all.addAll(parts.values());
    all.addAll(choices);
    String s = nfc(String.join(" ", all));
    JsonNode rules = MAP.path("rules");
    String m = labels.path("M").asString("");
    String h = labels.path("H").asString("");
    boolean oxyz = "M.OXYZ".equals(m);
    boolean round =
        !oxyz && ("M.TRON-XOAY".equals(m) || List.of("H.NON", "H.TRU", "H.CAU").contains(h));
    List<String> codes = new ArrayList<>(); // mã C của từng ý ("" khi thiếu)
    labels.path("parts").forEach(p -> codes.add(p.path("C").asString("")));
    boolean force = codes.stream().anyMatch(c -> c.endsWith("VEC.LUC"));
    boolean coordinates = COORDINATES.matcher(s).find();
    Sum sum = new Sum();
    for (JsonNode part : labels.path("parts")) {
      String code = part.path(oxyz ? "O" : "C").asString("");
      // chữ của riêng ý đang hỏi: "here" kèm đề dẫn, "asked" chỉ ý
      String own = parts.getOrDefault(part.path("id").asString(""), "");
      String here = parts.isEmpty() ? s : nfc(stem + " " + own);
      String asked = parts.isEmpty() ? s : nfc(own);
      if (code.isEmpty()) {
        if (oxyz && coordinates) {
          sum.add(rules.path("OXYZ-Y-CHUA-NHAN"), false);
        } else if (oxyz) {
          return NONE; // tag_grade.py dừng ở đây: thiếu mã O, không đoán
        } else if (codes.stream().allMatch(String::isEmpty)) {
          // ý khác đã có mã thì lớp tính từ các ý đó
          boolean old = round || ROUND.matcher(s).find();
          sum.add(rules.path(old ? "TRON-XOAY" : "KHONG-MA-CAU"), old);
        }
        continue;
      }
      JsonNode rule = MAP.path(oxyz ? "O" : "C").path(code);
      if (rule.isMissingNode()) {
        return NONE;
      }
      boolean measure =
          code.startsWith("C.TT") || code.startsWith("C.DT") || code.startsWith("C.DAI");
      boolean revolution =
          !oxyz
              && !code.startsWith("C.MC")
              && (measure && (round || ROUND.matcher(here).find())
                  || round && SURFACE.matcher(here).find());
      if (code.equals("C.DAI") && force && !SPACE.matcher(s).find()) {
        continue; // độ dài phụ trong bài lực phẳng: kiến thức dùng kèm
      }
      if (code.endsWith("VEC.LUC") && !SPACE.matcher(s).find()) {
        sum.add(rules.path("VEC-PHANG"), false);
      } else if (oxyz && !coordinates && code.startsWith("O.MC") && ROUND.matcher(here).find()) {
        sum.add(rules.path("TRON-XOAY"), true);
      } else if (oxyz && !coordinates && !code.endsWith("VEC.LUC")) {
        sum.add(
            rules.path(SOLID.matcher(s).find() ? "OXYZ-KHONG-TOA-DO" : "OXYZ-KHONG-HINH-KHOI"),
            false);
      } else if (!oxyz && !measure && !code.startsWith("C.VEC") && VECTOR.matcher(asked).find()) {
        sum.add(rules.path("CO-VECTO-TOA-DO"), false);
      } else if (revolution) {
        sum.add(rules.path("TRON-XOAY"), true);
      } else {
        sum.add(rule, code.startsWith("C.MC"));
      }
    }
    List<Integer> grades = List.copyOf(sum.grades);
    boolean legacy = grades.equals(List.of(12)) && !sum.modern12;
    // PO-113.2: cắt khối cầu (chỏm cầu) không mang "chương trình cũ"
    boolean cut =
        CAP.matcher(s).find()
            || codes.contains("C.TT.CAT")
                && SPHERE.matcher(s).find()
                && !CIRCUMSCRIBED.matcher(s).find();
    if (cut && codes.stream().noneMatch(c -> c.startsWith("C.MC"))) {
      legacy = false;
    }
    return new Tag(grades, legacy);
  }

  private static String nfc(String text) {
    return Normalizer.normalize(text, Normalizer.Form.NFC);
  }

  private LegoGrades() {}
}
