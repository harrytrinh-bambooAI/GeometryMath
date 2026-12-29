package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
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
  // nhóm 1: lời phủ định (cùng luật với bộ đọc câu) hoặc "thuần lý thuyết"; nhóm 2: lời muốn thực
  // tế
  private static final Pattern REAL_LIFE_MENTION =
      Pattern.compile(
          "("
              + LegoParser.NEGATED.pattern()
              + "|thuần (?:lý thuyết|hình học|toán))|(thực tế|thực tiễn|đời sống)",
          FLAGS);
  // BUG-LEGO-30 · nhóm 1: lời phủ định; nhóm 2: dạng câu / hình vẽ được nhắc theo nghĩa muốn
  private static final Pattern KIND_MENTION =
      Pattern.compile(
          "("
              + LegoParser.NEGATED.pattern()
              + ")|("
              + LegoParser.KIND
              + "|(?:có|kèm) hình vẽ(?! thêm)|(?:có|kèm) hình(?! (?:chóp|chiếu|lăng|hộp|nón|trụ|cầu|vuông|chữ|thoi|bình|thang|lập)))(?![a-zà-ỹ])",
          FLAGS);
  private static final Pattern KIND_TERM =
      Pattern.compile(LegoParser.KIND + "|" + LegoParser.FIGURE + "|" + LegoParser.OXYZ, FLAGS);

  /** Mã dạng -> tên trong câu ghi chú. */
  private static final Map<String, String> KIND_NAMES =
      Map.of(
          "TN", "bài trắc nghiệm",
          "TL", "bài tự luận",
          "TLN", "bài trả lời ngắn",
          "DS", "bài đúng/sai",
          "X.HINH-VE", "bài có hình vẽ",
          "M.OXYZ", "bài toạ độ Oxyz");

  private static final Pattern NEGATED_LEVEL =
      Pattern.compile(
          "(?<![\\p{L}])(?:không|đừng|chẳng|chả|khỏi|bỏ|tránh)(?: (?:cần|muốn|ra|cho|lấy|phải|có|làm|chọn|hỏi|dùng))*"
              + "(?: (?:bài|đề|câu|loại|mức|độ|quá))* (?:"
              + LEVEL.pattern()
              + ")",
          FLAGS);

  // nhóm 1: phủ định, nhóm 2: mức được nhắc
  private static final Pattern LEVEL_MENTION =
      Pattern.compile("(" + NEGATED_LEVEL.pattern() + ")|(" + LEVEL.pattern() + ")", FLAGS);
  // R-20, R-21 · nhóm 1: phủ định đứng trước; nhóm 2: phủ định đứng sau, hết mệnh đề
  private static final Pattern PROOF =
      Pattern.compile(
          "((?<![\\p{L}])(?:không|đừng|chẳng|chả|khỏi|chưa|bỏ|tránh|thay vì"
              + "|(?<!sử )(?<!áp )(?<!tác )d[uụ]ng)"
              + "(?: (?:cần|cân|muốn|yêu cầu|phải|bắt|có|là|lấy|ra|cho|làm|hỏi|chọn|dùng|đưa|thích"
              + "|nên|theo|bài|đề|câu|ý|phần|loại|dạng|kiểu))* )?"
              + "(?<![\\p{L}])(?:chứng minh|chứng tỏ|cmr)(?![\\p{L}])"
              + "((?: rằng)?(?: thì)? (?:không|đừng|khỏi|thôi)(?: (?:cần|lấy|ra|nữa|làm|hỏi))*"
              + "(?= ?(?:[,.;!?\\n]|$|nhé|đâu|gì)))?",
          FLAGS);

  // PO-134 điểm 2 · yêu cầu tính; nhóm 1: phủ định đứng trước
  private static final Pattern COMPUTE =
      Pattern.compile(
          "((?<![\\p{L}])(?:không|đừng|chẳng|chả|khỏi|bỏ|tránh)(?: (?:cần|phải|muốn|yêu cầu))* )?"
              + "(?<![\\p{L}])(?:viết phương trình(?![\\p{L}])"
              // R-27: sau động từ phải là đại lượng / đối tượng ("dễ tính", "tìm bài khác" thì
              // không)
              + "|(?:(?<!máy )tính|tìm|xác định)"
              + "(?:[ :]+(?:theo [a-z](?![\\p{L}])|giúp|cho|mình|em|ra|được|luôn|xem|cả|các|cái|giá trị"
              + "|số đo|độ lớn))*[ :]+"
              + "(?:(?:thể tích|khoảng cách|góc|diện tích|bán kính|đường kính|độ dài|chiều cao"
              + "|đường cao|đường sinh|tỉ số|giao tuyến|giao điểm|thiết diện|hình chiếu|toạ độ"
              + "|tọa độ|phương trình|vectơ|tâm|cạnh|đoạn|sin|cos|côsin|cosin|tan|cot|lớn nhất"
              + "|nhỏ nhất|max|min|gtln|gtnn|v|s|m(?= (?:để|sao)))(?![\\p{L}])"
              // tên đoạn / điểm: "tính SA"
              + "|(?!ra(?![\\p{L}]))[a-ikmnopqs]'?[a-ikmnopqs]'?(?=\\s*(?:$|[,.;!?=)]| theo| biết| và))))",
          FLAGS);
  // tin nói thêm ý: không thay yêu cầu trước
  private static final Pattern ADDENDUM =
      Pattern.compile(
          "^\\s*(?:(?:thêm|và|rồi)(?![\\p{L}])|b ?\\))"
              + "|(?<![\\p{L}])(?:(?:ý|câu) b|ý 2|tính thêm|hỏi thêm|thêm (?:một )?(?:ý|câu)"
              + "|bổ sung|sau đó)(?![\\p{L}\\p{N}])",
          FLAGS);

  private LegoBrief() {}

  /**
   * PO-134 điểm 2: yêu cầu mới nhất có phải chứng minh không. {@code read} mỗi dòng một tin. Tin có
   * "chứng minh" (kể cả kèm "tính") là chứng minh, "không cần chứng minh" là bỏ; tin chỉ tính / tìm
   * / xác định một đại lượng, đối tượng (R-27) hoặc viết phương trình thì thôi chứng minh, trừ tin
   * nói thêm ý; tin khác không thay gì.
   */
  static boolean proof(String read) {
    boolean wanted = false;
    for (String tin : read.split("\n")) {
      Boolean said = null;
      var m = PROOF.matcher(tin);
      while (m.find()) {
        said = m.group(1) == null && m.group(2) == null;
      }
      if (said != null) {
        wanted = said;
      } else if (!ADDENDUM.matcher(tin).find()
          && COMPUTE.matcher(tin).results().anyMatch(r -> r.group(1) == null)) {
        wanted = false;
      }
    }
    return wanted;
  }

  /** Mức độ còn giữ sau cùng; null = chưa nói, hoặc tin sau phủ định đúng mức đó (R-25). */
  static String lastLevel(String said) {
    String last = null;
    var m = LEVEL_MENTION.matcher(LegoParser.moPhuDinh(said));
    while (m.find()) {
      if (m.group(1) == null) {
        last = m.group().toLowerCase();
      } else if (last != null) {
        var bo = LEVEL.matcher(m.group());
        if (bo.find() && doDai(bo.group().toLowerCase()) == doDai(last)) {
          last = null;
        }
      }
    }
    return last;
  }

  /** 0 = lời giải ngắn, 1 = vừa ("trung bình", "thông hiểu"), 2 = dài. */
  static int doDai(String level) {
    if (level.equals("khó") || level.equals("nâng cao") || level.startsWith("vận dụng")) {
      return 2;
    }
    boolean de = level.endsWith("dễ") || level.equals("cơ bản") || level.equals("nhận biết");
    return de ? 0 : 1;
  }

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
    Set<String> levels = levels(said);
    if (!levels.isEmpty()) {
      out.append("\nMức độ: ").append(String.join(", ", levels));
    }
    Boolean real = realLife(said);
    if (real != null) {
      out.append(real ? "\nBối cảnh: thực tế" : "\nBối cảnh: không dùng bối cảnh thực tế");
    }
    return out.toString();
  }

  /** Lần nhắc sau cùng thắng: true = muốn bài thực tế, false = không muốn, null = chưa nói. */
  static Boolean realLife(String said) {
    Boolean wanted = null;
    var m = REAL_LIFE_MENTION.matcher(LegoParser.moPhuDinh(said));
    while (m.find()) {
      if (m.group(2) != null) {
        wanted = true;
      } else if (REAL_LIFE.matcher(m.group()).find() || m.group().startsWith("thuần")) {
        wanted = false;
      }
    }
    return wanted;
  }

  /**
   * BUG-LEGO-30: dạng câu / hình vẽ / toạ độ -> muốn (true) hay không muốn (false); lần nhắc sau
   * cùng thắng. {@code read} là các tin đã qua {@link LegoParser#restored} (khớp
   * parse_query.wishes).
   */
  static Map<String, Boolean> kinds(String read) {
    Map<String, Boolean> out = new LinkedHashMap<>();
    var m = KIND_MENTION.matcher(read);
    while (m.find()) {
      if (m.group(2) != null) {
        out.put(kindCode(m.group(2)), true);
      } else {
        KIND_TERM.matcher(m.group(1)).results().forEach(t -> out.put(kindCode(t.group()), false));
      }
    }
    return out;
  }

  /**
   * Loại câu (TN, DS, TLN, TL) thầy cô muốn: lần nhắc sau thắng, lời phủ định sau đó huỷ lời cũ;
   * null = chưa nói. {@link #kinds} giữ thứ tự nhắc đầu nên không dùng được cho việc này.
   */
  static String loaiCauNoi(String read) {
    String wanted = null;
    var m = KIND_MENTION.matcher(read);
    while (m.find()) {
      if (m.group(2) != null) {
        String code = kindCode(m.group(2));
        wanted = code.contains(".") ? wanted : code;
      } else if (wanted != null) {
        String last = wanted;
        boolean dropped =
            KIND_TERM.matcher(m.group(1)).results().anyMatch(t -> last.equals(kindCode(t.group())));
        wanted = dropped ? null : wanted;
      }
    }
    return wanted;
  }

  private static String kindCode(String term) {
    if (term.contains("sai")) {
      return "DS";
    }
    if (term.contains("ngắn") || term.contains("ngan")) {
      return "TLN";
    }
    if (term.contains("luận") || term.contains("luân") || term.contains("luan")) {
      return "TL";
    }
    if (term.contains("ngh") || term.contains("ngi")) {
      return "TN";
    }
    return term.contains("hình") ? "X.HINH-VE" : "M.OXYZ";
  }

  /** Điều bị phủ định mà danh sách gợi ý không xếp lại được (hình, đại lượng, điểm phụ…). */
  private static Set<String> unsorted(String read) {
    Set<String> out = new LinkedHashSet<>();
    LegoParser.NEGATED
        .matcher(read)
        .results()
        .map(m -> m.group().strip())
        .filter(x -> !KIND_TERM.matcher(x).find() && !REAL_LIFE.matcher(x).find())
        .forEach(out::add);
    return out;
  }

  /**
   * BUG-LEGO-27: điều giáo viên nói mà danh sách gợi ý chưa đáp ứng; null = không có gì phải nói.
   * Kho không có nhãn mức độ; bối cảnh thực tế, dạng câu, hình vẽ chỉ xếp thứ tự, không lọc.
   */
  static String suggestionNote(
      String said,
      String read,
      List<String> shown,
      Set<String> realLife,
      Map<String, Set<String>> traits) {
    if (shown.isEmpty()) {
      return null;
    }
    List<String> notes = new ArrayList<>();
    if (Boolean.TRUE.equals(realLife(said))) {
      long real = shown.stream().filter(realLife::contains).count();
      if (real == 0) {
        notes.add(
            "Kho chưa có bài thực tế khớp điều kiện này, các bài dưới đây chưa xét bối cảnh thực tế.");
      } else if (real < shown.size()) {
        notes.add("Bài có bối cảnh thực tế được xếp lên đầu.");
      }
    }
    kinds(read)
        .forEach((kind, wanted) -> {
          long n =
              shown.stream().filter(c -> traits.getOrDefault(c, Set.of()).contains(kind)).count();
          String name = KIND_NAMES.get(kind);
          if (wanted && n == 0) {
            notes.add(
                "Kho chưa có "
                    + name
                    + " khớp điều kiện này, các bài dưới đây không thuộc loại đó.");
          } else if (wanted && n < shown.size()) {
            notes.add(capital(name) + " được xếp lên đầu.");
          } else if (!wanted && n > 0) {
            notes.add(
                "Chưa đủ bài khác khớp điều kiện này nên danh sách dưới đây vẫn còn " + name + ".");
          }
        });
    Set<String> levels = levels(said);
    NEGATED_LEVEL
        .matcher(said)
        .results()
        .forEach(m ->
            LEVEL
                .matcher(m.group())
                .results()
                .forEach(l -> levels.add("không " + l.group().toLowerCase())));
    if (!levels.isEmpty()) {
      notes.add(
          "Kho chưa lọc được theo mức độ ("
              + String.join(", ", levels)
              + "), các bài dưới đây chưa xét điều kiện đó.");
    }
    Set<String> unsorted = unsorted(read);
    if (!unsorted.isEmpty()) {
      notes.add(
          "Kho chưa lọc bỏ được theo «"
              + String.join("», «", unsorted)
              + "», các bài dưới đây chưa xét điều kiện đó.");
    }
    return notes.isEmpty() ? null : String.join(" ", notes);
  }

  private static String capital(String s) {
    return Character.toUpperCase(s.charAt(0)) + s.substring(1);
  }

  /** Các mức độ thầy cô nói (đã bỏ mức bị phủ định), theo thứ tự nhắc. */
  static Set<String> levels(String said) {
    Set<String> levels = new LinkedHashSet<>();
    LEVEL
        .matcher(NEGATED_LEVEL.matcher(LegoParser.moPhuDinh(said)).replaceAll(" "))
        .results()
        .forEach(m -> levels.add(m.group().toLowerCase()));
    return levels;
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
