package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.function.UnaryOperator;
import java.util.regex.MatchResult;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import tools.jackson.databind.JsonNode;

/**
 * Đọc câu giáo viên gõ thành nhãn category, chỉ bằng luật. Chép từ bản Python đã nghiệm thu
 * (artifacts/GEO/work/lego/tools: parse_query.py và các hàm pick_* / extract_e của tag_input.py);
 * mẫu từ khoá lấy từ danh mục đã nạp. Sửa luật bên Python thì sửa ở đây và sinh lại tệp đối chiếu
 * (gen_java_golden.py). Bất biến sau khi tạo, dùng chung giữa các luồng được.
 */
public final class LegoParser {

  private record Sub(Pattern pattern, String replacement) {}

  /** Tên đỉnh: đỉnh chóp, đáy, đáy trên. Chuỗi rỗng là không có. */
  private record Names(String apex, String base, String top) {}

  private record Obj(int at, String kind, String text) {}

  private final Map<String, String> vocab;
  private final Map<String, List<Pattern>> patterns = new LinkedHashMap<>();
  private final Map<String, List<String>> nodes = new LinkedHashMap<>();

  public LegoParser(JsonNode taxonomy, Map<String, String> vocab) {
    this.vocab = Map.copyOf(vocab);
    for (JsonNode f : taxonomy.path("facets")) {
      List<String> codes =
          nodes.computeIfAbsent(f.path("id").asString(), k -> new ArrayList<String>());
      for (JsonNode n : f.path("nodes")) {
        codes.add(n.get(0).asString());
        List<Pattern> own = new ArrayList<>();
        // dấu chấm trong S.ABCD, 0.5 không kết câu
        n.path(2)
            .forEach(p ->
                own.add(
                    re(
                        p.asString()
                            .replace("[^.]", "(?:[^.]|\\.(?=[a-z0-9]))")
                            .replace("[^.;]", "(?:[^.;]|\\.(?=[a-z0-9]))"))));
        patterns.put(n.get(0).asString(), own);
      }
    }
  }

  public LegoLabels parse(String text) {
    LegoGrades.Said said = LegoGrades.said(text);
    String grade = said.filter();
    String s = clean(said.rest());
    int at = splitAt(s);
    String given = s;
    String ask = "";
    if (at >= 0) {
      ask = s.substring(at);
      if (at < 25) { // câu hỏi nói trước: dữ kiện lấy cả câu, câu hỏi cắt ở mệnh đề đầu
        Matcher end = ASK_END.matcher(ask);
        if (end.find()) {
          ask = ask.substring(0, end.start());
        }
      } else {
        given = s.substring(0, at);
      }
    }
    String m = null;
    String d = null;
    String q = null;
    boolean oxyz = first("M.OXYZ", s) >= 0;
    String h = pickH(given);
    if (h == null) {
      h = pickH(s);
    }
    if (h == null || h.equals("H.CHOP") || h.equals("H.LT")) {
      boolean shape = SHAPE.matcher(s).find();
      boolean tri = TRIANGLE.matcher(s).find();
      if (h != null && (shape || tri)) {
        h += shape ? ".TUG" : ".TG";
      }
    }
    if (oxyz) {
      m = "M.OXYZ";
    } else if (h != null) {
      m = ROUND.contains(h) ? "M.TRON-XOAY" : "M.KHOI";
    } else if (first("M.LY-THUYET", s) >= 0) {
      m = "M.LY-THUYET";
    }
    if (h != null) {
      if (!ROUND.contains(h)) {
        d = pickD(h, given);
        q = pickQ(h, given);
      }
      if (d == null) {
        d = h.equals("H.HOP.LP") ? "D.TUG.VUONG" : h.equals("H.HOP.CN") ? "D.TUG.CN" : null;
      }
      if (q == null && (h.equals("H.HOP.LP") || h.equals("H.HOP.CN"))) {
        q = "Q.DUNG";
      }
    }
    Names names = namesOf(s);
    List<String> e = extractE(HEIGHT_FOOT.matcher(given).replaceAll(" "), names, d);
    String a = ask.isEmpty() ? null : pickA(ask);
    String c = null;
    String o = null;
    if (oxyz) {
      o = first("O.VEC.LUC", s) >= 0 ? "O.VEC.LUC" : pickO(ask.isEmpty() ? s : ask);
    } else if (!ask.isEmpty()) {
      c = pickC(ask, "A.CM".equals(a));
      if ("C.GOC".equals(c) || "C.KC".equals(c)) {
        String by = byObjects(c, ask, names);
        c = by != null ? by : c;
      }
      if ("C.TT".equals(c)) {
        c = "C.TT.KHOI";
      }
      if (c != null) {
        c = child(c, ask);
      }
    }
    if (!oxyz) { // tên bài nói rõ dạng, không cần động từ hỏi
      for (String k : List.of("C.VEC.LUC", "C.VT.THUA-NHAN")) {
        if ((c == null || k.startsWith(c + ".")) && first(k, s) >= 0) {
          c = k;
        }
      }
    }
    // PO-110 vd 4: câu nói lớp mà không có động từ hỏi, tên mặt cầu ngoại / nội tiếp là điều kiện
    if (!oxyz && c == null && ask.isEmpty() && said.about()) {
      for (String k : List.of("C.MC.NGOAI", "C.MC.NOI")) {
        if (c == null && first(k, s) >= 0) {
          c = k;
        }
      }
    }
    if (a == null && (c != null || o != null)) {
      a = "A.TINH";
    }
    return new LegoLabels(m, h, d, q, e, null, a, c, o, null, grade);
  }

  // ---------- chuẩn hoá câu gõ ----------

  private static Pattern re(String regex) {
    return LegoText.pattern(regex);
  }

  private static Sub sub(String regex, String replacement) {
    return new Sub(re(regex), replacement);
  }

  /** viết tắt giáo viên hay gõ (cả dạng có dấu và không dấu) */
  // "ko", "k" trước động từ mong muốn hay tên loại câu là "không" (R-22); đứng đầu ABBR
  private static final List<Sub> PHU_DINH_TAT =
      List.of(
          sub("(?i)\\b(ko|hok|k0)\\b", "không"),
          sub(
              // R-29: "tỉ số k", "m kg", "tìm k" là tham số / đơn vị
              "(?<!\\d)(?<!\\d )(?<!số )(?<!so )(?<!(?<![a-zà-ỹ])m )(?<!=)(?<!= )(?<!ìm )(?<!(?<![a-z])tim )"
                  + "\\b(kg|k)\\b(?= +(?:cần|can|muốn|muon|lấy|lay|dùng|dung|tự luận|tu luan|trắc nghiệm|trac nghiem|chứng minh|chung minh|cmr?\\b|đúng sai|trả lời|(?:có|co|ra|cho|làm|chọn|hỏi) (?:bài|bai|câu|cau|dạng|đề|tự|trắc|chứng|cm)))",
              "không"));

  private static final List<Sub> ABBR =
      List.of(
          sub("\\b(vg|v\\.g)\\b", "vuông góc"),
          sub("\\b(tđ|td)\\b(?! ?= )", "trung điểm"),
          sub("\\bkc\\b", "khoảng cách"),
          sub("\\b(ttích|tt)\\b", "thể tích"),
          sub("\\b(dtích|dt)\\b", "diện tích"),
          sub("\\b(đt|dgt)\\b", "đường thẳng"),
          sub("\\bhcn\\b", "hình chữ nhật"),
          sub("\\bhv\\b", "hình vuông"),
          sub("\\bhbh\\b", "hình bình hành"),
          sub("\\b(tgv|tg vuông)\\b", "tam giác vuông"),
          sub("\\btg\\b", "tam giác"),
          sub("\\bss\\b", "song song"),
          sub("\\bgt\\b", "giao tuyến"),
          sub("\\btdien\\b", "thiết diện"),
          sub("\\b(mc)\\b", "mặt cầu"),
          sub("\\blt\\b", "lăng trụ"),
          sub("\\bs(abc[d]?)\\b", "s.$1"),
          sub("\\bh ?thoi\\b", "hình thoi"),
          sub("đáy cn\\b", "đáy hình chữ nhật"),
          sub("\\bhc\\b", "hình chiếu"),
          sub("(?<!\\d)\\bc/m\\b(?![\\^\\d])", "chứng minh"),
          sub("\\b(câu|ý|phần) ([a-z])\\)? cm\\b(?![\\^\\d²³)])", "$1 $2 chứng minh"),
          sub(
              "\\b(bài|câu|ý|phần|dạng|yêu cầu|yc|không|cần|đừng|hỏi|chưa|bắt|bai|cau|phan|dang|yeu cau|khong|can|dung|chua|bat|hoi) cm\\b(?![\\^\\d²³)])"
                  // "hỏi CM bằng bao nhiêu", "cần CM = 2" là đoạn CM
                  + "(?!(?<=(?:hỏi|cần|hoi|can) cm)\\s*(?:=|bằng|bang\\b))",
              "$1 chứng minh"),
          sub(
              // R-28: "bằng cm:", "đơn vị cm:" là đơn vị
              "(?<!\\d)(?<!\\d )(?<!\\()(?<!(?<![a-zà-ỹ])[abhlrxy] )"
                  + "(?<!bằng )(?<!bang )(?<!theo )(?<!đơn vị )(?<!don vi )(?<!là )(?<!la )\\bcm\\b(?=\\s*:?\\s*(?:thì (?:không|thôi|khỏi|đừng)|rằng|rang\\b|đường|duong\\b|mặt|mat\\b|mp\\b|tam giác|tam giac|tứ giác|tu giac|hình|hinh\\b|(?:ba|bốn|bon|các|cac|hai) (?:điểm|diem|đường|duong|đt|mặt|mat|mp|tam|góc|goc|vectơ|đoạn|doan)|điểm|diem\\b|góc|goc\\b|đẳng thức|dang thuc|hệ thức|he thuc|d ?\\(|\\((?!dv)[a-z][a-z0-9']{2,7}\\)|[a-z]'?[a-z0-9']{0,5} ?(?:⊥|//|∥|=|[+<>²]|vuông|vuong|song song|thẳng|thang hang|cắt|cat\\b|đi qua|di qua|đồng|dong\\b|cùng|cung\\b|là\\b|la\\b|bằng|bang\\b|, ?[a-z][a-z'](?![a-zà-ỹ])|(?:và|va) [a-z][a-z'](?![a-zà-ỹ]))))",
              "chứng minh"),
          sub("(?<!\\()\\btln\\b", "trả lời ngắn"),
          sub("\\btl (?=ngắn|ngan)", "trả lời "),
          sub("\\b(câu|bài|dạng|đề|loại|ra|không|cau|bai|dang|de|loai|khong) tl\\b", "$1 tự luận"),
          sub(
              "\\b(câu|bài|dạng|đề|loại|ra|không|cau|bai|dang|de|loai|khong) tn\\b(?! ?(?://|∥|⊥|vuông|song))"
                  // R-29: "đề tn 2024", "đề tn thpt" là đề tốt nghiệp
                  + "(?!(?<=(?:đề|de) tn) ?(?:(?:19|20)\\d\\d|thpt))",
              "$1 trắc nghiệm"),
          sub("\\b(câu|bài|dạng|loại|cau|bai|dang|loai) đ ?/ ?s\\b", "$1 đúng sai"),
          sub("\\bđ ?/ ?s\\b", "mệnh đề"),
          sub("\\bvtpt\\b", "vectơ pháp tuyến"),
          sub("\\bvtcp\\b", "vectơ chỉ phương"),
          sub("\\bpt\\b", "phương trình"),
          sub("\\bbk\\b", "bán kính"),
          sub("\\bvs\\b", "và"),
          sub("tỉ số v\\b", "tỉ số thể tích"),
          sub("\\bv ?= ?\\?", "thể tích"),
          sub("\\btt (?=[a-z]\\b)", "trung điểm "),
          sub("\\bgiao diem\\b", "giao điểm"),
          sub("_\\|_", "⊥"));

  /** cách nói tắt -> cách nói của mẫu taxonomy */
  private static final List<Sub> PHRASE =
      List.of(
          sub("^(nón|trụ|cầu)\\b", "hình $1"),
          sub("^hộp\\b", "hình hộp"),
          sub("(?<!hình )(?<!khối )\\bchóp\\b", "hình chóp"),
          sub("đáy (là )?(?=(vuông|chữ nhật|thoi|bình hành|thang)\\b)", "đáy là hình "),
          sub("đáy (là )?(tam giác )?(đều|cân|vuông cân)\\b", "đáy là tam giác $3"),
          sub("đáy (là )?tam giác vuông\\b", "đáy là tam giác vuông"),
          sub("hình (chóp )?đỉnh s\\b", "hình chóp đỉnh s"),
          sub("(mặt )?đáy abcd?\\b(?= |,|$)", "$0"),
          sub("((hình học|phương pháp) )?(tọa|toạ) độ ((trong|trọng) )?không gian", "oxyz"));

  private static final Pattern TOKEN = re("[\\p{L}\\p{Nl}\\p{No}]+|[^\\p{L}\\p{Nl}\\p{No}]+");

  // BUG-LEGO-27: điều giáo viên nói KHÔNG muốn thì bỏ khỏi câu trước khi đọc (khớp parse_query.py).
  // "không" của hình học (không gian, không vuông góc, không đổi…) giữ nguyên: phải có động từ mong
  // muốn, chữ "bài / đề", hoặc đối tượng chỉ có nghĩa là yêu cầu (thực tế, toạ độ, dạng câu hỏi,
  // hình vẽ).
  // BUG-LEGO-30: dạng câu hỏi (nhận cả khi khôi phục dấu chưa đúng: "trac nghiệm", "tứ luận").
  static final String KIND =
      "(?:(?:tr[aắ]c ngh?i[eệ]m )?(?:đ[uú]ng ?[-/]? ?sai|dung ?[-/]? ?sai|tr[aả] l[oờồ]i ng[aắ]n)"
          + "|tr[aắ]c ngh?i[eệ]m(?: (?:khách quan|nhiều lựa chọn|nhiều phương án))?|t[uựứ] lu[aậ]n)";
  private static final String NOT_A_SHAPE =
      "(?! (?:chóp|chiếu|lăng|hộp|nón|trụ|cầu|vuông|chữ|thoi|bình|thang|lập))";
  static final String FIGURE =
      "(?:(?:có |kèm )?hình vẽ(?! thêm)|(?:có|kèm) hình" + NOT_A_SHAPE + ")";
  static final String OXYZ = "(?:(?:(?:phương pháp|hệ(?: trục)?) )?(?:tọa|toạ) độ|oxyz)";
  static final String REAL = "(?:thực tế|thực tiễn|đời sống)";
  private static final String ASKED_SHAPE =
      "(?:(?:(?:hình|khối) )?(?:chóp|lăng trụ|hộp|lập phương|tứ diện|nón|trụ)"
          + "(?: (?:đều|đứng|xiên|cụt|tam giác|tứ giác))*"
          + "|(?:hình|khối|mặt) cầu|(?:đáy (?:là )?)?hình (?:vuông|chữ nhật|thoi|bình hành|thang)"
          + "|đáy (?:là )?(?:hình )?tam giác(?: (?:đều|cân|vuông cân|vuông))?|lý thuyết|mệnh đề)";
  private static final String NEG_WORD =
      "(?:(?<![a-zà-ỹ])(?:không|đừng|chẳng|chả|khỏi)"
          + "|(?<![a-zà-ỹ])(?<!sử )(?<!áp )(?<!tác )d[uụ]ng(?= (?:ra|cho|lấy) ))";
  private static final String NEG_VERB =
      "(?:(?:cần|cân|muốn|dùng|sử dụng|lấy|ra|cho|yêu cầu|thích|đưa|chọn|làm|hỏi|phải|nên) )";
  private static final String NEG_FILL =
      "(?:(?:bài|đề|câu|bai|cau|toán|loại|dạng|phần|gì|về|đến|tới|là|có|các|một|yếu tố|bối cảnh|ý|phải|tính) )*";
  private static final String KINDS =
      KIND + "(?: (?:và|hay|hãy|hoặc|lẫn) (?:(?:bài|câu|dạng|loại) )?" + KIND + ")*";
  private static final String NEG_PLAIN =
      "(?:" + REAL + "|" + OXYZ + "|" + KINDS + "|" + FIGURE + ")";
  private static final String NEG_OBJ =
      "(?:"
          + NEG_PLAIN
          + "|(?:(?:hình|đỉnh|điểm) )?(?:vẽ|dựng) thêm(?: (?:một )?(?:đỉnh|điểm))?"
          + "|(?:đỉnh|điểm) (?:vẽ|dựng) thêm"
          + "|trung điểm|trọng tâm|thể tích|khoảng cách|diện tích|góc|thiết diện|giao tuyến"
          + "|chứng minh|(?:[a-z]{2} )?vuông góc(?: với)?(?: mặt)? đáy|"
          + ASKED_SHAPE
          + "|mặt bên|mặt đáy|mặt chéo|số đo|số liệu|tham số|làm tròn|hướng giải|vectơ)";
  static final Pattern NEGATED =
      re(
          "(?:"
              + NEG_WORD
              + " (?:"
              + NEG_VERB
              + "{1,3}"
              + NEG_FILL
              + NEG_OBJ
              + "|(?:bài|đề) "
              + NEG_FILL
              + NEG_OBJ
              + "|"
              + NEG_PLAIN
              + ")|(?<![a-zà-ỹ])(?:đừng|bỏ|tránh|thay vì) "
              + NEG_FILL
              + NEG_OBJ
              + "|(?<![a-zà-ỹ])"
              + KINDS
              + " thì (?:không|đừng|khỏi|thôi)(?: (?:cần|lấy|ra))?|"
              + NEG_WORD
              + " (?:(?:cần|cân|phải|có|muốn|lấy|ra|cho|dùng|chọn|làm|hỏi|bắt|yêu cầu|theo) )*"
              + "(?:(?:bài|đề|câu hỏi|câu|bai|cau|loại|dạng|phần|ý|là|kiểu|hình thức) )*"
              + KINDS
              + ")(?![a-zà-ỹ])");

  String clean(String text) {
    return NEGATED.matcher(restored(text)).replaceAll(" ");
  }

  /** Chữ gõ nguyên văn, chỉ mở lời phủ định gõ tắt (cho chỗ đọc mức độ, bối cảnh). */
  static String moPhuDinh(String said) {
    String s = said;
    for (Sub x : PHU_DINH_TAT) {
      s = x.pattern().matcher(s).replaceAll(x.replacement());
    }
    return s;
  }

  /** Chuẩn hoá, mở viết tắt, khôi phục dấu; còn nguyên lời phủ định. */
  String restored(String text) {
    String s = LegoText.norm(text);
    boolean plain = s.equals(LegoText.stripAccents(s));
    for (Sub x : Stream.concat(PHU_DINH_TAT.stream(), ABBR.stream()).toList()) {
      String to = plain ? LegoText.stripAccents(x.replacement()) : x.replacement();
      s = x.pattern().matcher(s).replaceAll(to);
    }
    // câu trộn có / không dấu: chỉ khôi phục cụm từ 2 chữ
    s = restore(s, plain ? new int[] {3, 2, 1} : new int[] {3, 2});
    for (Sub x : PHRASE) {
      s = x.pattern().matcher(s).replaceAll(x.replacement());
    }
    return s;
  }

  private String restore(String s, int[] sizes) {
    List<String> tok = TOKEN.matcher(s).results().map(MatchResult::group).toList();
    StringBuilder out = new StringBuilder();
    int i = 0;
    while (i < tok.size()) {
      int used = 0;
      for (int k : sizes) {
        String gram = gram(tok, i, k);
        if (gram != null && vocab.containsKey(gram)) {
          out.append(vocab.get(gram));
          used = 2 * k - 1;
          break;
        }
      }
      if (used == 0) {
        out.append(tok.get(i));
        used = 1;
      }
      i += used;
    }
    return out.toString();
  }

  /** k từ cách nhau đúng một dấu cách, bắt đầu ở token i; null nếu không phải. */
  private static String gram(List<String> tok, int i, int k) {
    if (i + 2 * k - 1 > tok.size()) {
      return null;
    }
    List<String> seg = tok.subList(i, i + 2 * k - 1);
    for (int j = 0; j < seg.size(); j++) {
      boolean ok =
          j % 2 == 0
              ? seg.get(j).codePoints().allMatch(Character::isLetter)
              : seg.get(j).equals(" ");
      if (!ok) {
        return null;
      }
    }
    return String.join("", seg);
  }

  // ---------- tách dữ kiện / câu hỏi ----------

  private static final Pattern ASK =
      re("\\b(hỏi|câu hỏi|yêu cầu|tính|tìm(?! tòi)|chứng minh|cmr|xác định|dựng(?! thêm))\\b");
  private static final Pattern QTY =
      re(
          "(?<!biết )(?<!cho )\\b(thể tích|khoảng cách|góc giữa|góc nhị diện|diện tích|bán kính|độ dài"
              + "|(?<!vuông )(?<!lục )góc(?! vuông)|giao tuyến|giao điểm|thiết diện|tỉ số)\\b"
              + "(?![^,;]{0,30}(bằng|=))");
  private static final Pattern ASK_END = re("[,;.] | (có|biết|với|cho) (?!bao)");

  private static int splitAt(String s) {
    Matcher m = ASK.matcher(s);
    if (m.find()) {
      return m.start();
    }
    m = QTY.matcher(s);
    return m.find() ? m.start() : -1;
  }

  // ---------- khớp mẫu ----------

  /** vị trí khớp sớm nhất của node trong text, -1 nếu không khớp */
  private int first(String node, String text) {
    int best = -1;
    for (Pattern p : patterns.getOrDefault(node, List.of())) {
      Matcher m = p.matcher(text);
      if (m.find() && (best < 0 || m.start() < best)) {
        best = m.start();
      }
    }
    return best;
  }

  /** nút của một lớp có khớp -> vị trí, giữ thứ tự danh mục */
  private Map<String, Integer> hits(String facet, String text) {
    Map<String, Integer> out = new LinkedHashMap<>();
    for (String n : nodes.getOrDefault(facet, List.of())) {
      int at = first(n, text);
      if (at >= 0) {
        out.put(n, at);
      }
    }
    return out;
  }

  private static final Set<String> ROUND = Set.of("H.TRU", "H.NON", "H.CAU");
  private static final Pattern SHAPE =
      re("đáy (là )?(một )?(hình )?(vuông|chữ nhật|thoi|bình hành|thang)");
  private static final Pattern TRIANGLE = re("đáy (là )?(một )?tam giác");
  private static final Pattern HEIGHT_FOOT =
      re("hình chiếu (vuông góc )?của (đỉnh )?(s|a') [^,;]*?(là|trùng)");

  private static long dots(String code) {
    return code.chars().filter(ch -> ch == '.').count();
  }

  private static String family(String h) {
    String f = h.split("\\.")[1];
    return f.equals("CHOP-CUT") ? "CHOP" : f;
  }

  private String pickH(String text) {
    Map<String, Integer> h = hits("H", text);
    if (h.isEmpty()) {
      return null;
    }
    Map<String, Integer> solid = new LinkedHashMap<>(h);
    solid.keySet().removeAll(ROUND); // đa diện thắng khối tròn xoay
    if (solid.isEmpty()) {
      solid = h;
    }
    Map<String, Integer> pos = solid;
    String lead =
        pos.keySet().stream()
            .min(Comparator.<String>comparingInt(pos::get).thenComparingLong(k -> -dots(k)))
            .orElseThrow();
    List<String> order = nodes.get("H");
    Comparator<String> rank =
        Comparator.<String>comparingLong(LegoParser::dots)
            .thenComparing(k -> k.equals("H.CHOP-CUT"))
            .thenComparing(k -> k.equals("H.HOP.CN") || k.equals("H.HOP.LP"))
            .thenComparingInt(k -> -pos.get(k))
            .thenComparingInt(k -> -order.indexOf(k));
    return pos.keySet().stream()
        .filter(k -> family(k).equals(family(lead)))
        .max(rank)
        .orElseThrow();
  }

  private static final List<String> D_ORDER =
      List.of(
          "D.TG.VUONG-CAN",
          "D.TG.DEU",
          "D.TG.VUONG",
          "D.TG.CAN",
          "D.TUG.THANG-VUONG",
          "D.TUG.VUONG",
          "D.TUG.CN",
          "D.TUG.THOI",
          "D.TUG.BH",
          "D.TUG.THANG",
          "D.TUG.THUONG",
          "D.NG",
          "D.TG.THUONG");
  private static final Pattern NOT_TRAPEZOID = re("không (là hình thang|song song)");

  private static String baseKind(String h) {
    if (h.equals("H.CHOP.TG") || h.equals("H.TUDIEN") || h.equals("H.LT.TG")) {
      return "TG";
    }
    if (h.equals("H.CHOP.TUG") || h.equals("H.LT.TUG") || h.startsWith("H.HOP")) {
      return "TUG";
    }
    return h.equals("H.CHOP.NG") || h.equals("H.LT.NG") ? "NG" : null;
  }

  private String pickD(String h, String text) {
    String kind = baseKind(h);
    if (first("D.KHONG", text) >= 0) { // công thức tổng quát
      return "D.KHONG";
    }
    if ("TUG".equals(kind) && NOT_TRAPEZOID.matcher(text).find()) {
      return "D.TUG.THUONG";
    }
    for (String n : D_ORDER) {
      if ((kind == null || n.split("\\.")[1].equals(kind)) && first(n, text) >= 0) {
        return n;
      }
    }
    return null;
  }

  private static final List<String> Q_CHOP =
      List.of(
          "Q.DEU",
          "Q.TD-VUONG",
          "Q.CHAN.DINH",
          "Q.CHAN.CANH",
          "Q.CHAN.TRONG",
          "Q.CB-BANG",
          "Q.KHAC");
  private static final List<String> Q_PRISM = List.of("Q.XIEN.HC", "Q.DUNG");
  private static final Pattern UPRIGHT = re("đứng|lăng trụ (tam giác |tứ giác |lục giác )?đều");
  private static final Pattern FOOT_ON_DIAGONAL =
      re(
          "(tam giác |\\()s(ac|bd)\\b\\)?[^.]{0,60}(nằm trong (mặt phẳng|mp) vuông góc|⊥ ?\\(abcd"
              + "|vuông góc (với )?(mặt )?(phẳng )?đáy)");

  private String pickQ(String h, String text) {
    boolean prism = h.startsWith("H.LT") || h.startsWith("H.HOP");
    List<String> order;
    if (h.equals("H.HOP.LP") || h.equals("H.HOP.CN") || (prism && UPRIGHT.matcher(text).find())) {
      order = List.of("Q.DUNG");
    } else {
      order = prism ? Q_PRISM : Q_CHOP;
    }
    if (order.contains("Q.CHAN.CANH") && FOOT_ON_DIAGONAL.matcher(text).find()) {
      return "Q.CHAN.TRONG";
    }
    return order.stream().filter(n -> first(n, text) >= 0).findFirst().orElse(null);
  }

  private static final List<String> C_GROUPS =
      List.of(
          "C.MC", "C.TT", "C.KC", "C.GOC", "C.DT", "C.VG", "C.SS", "C.GT", "C.DAI", "C.VEC",
          "C.VT");

  private String pickC(String text, boolean proof) {
    Map<String, Integer> h = hits("C", text);
    if (h.containsKey("C.GT.HINH-GI")) { // "thiết diện là hình gì" -> hình gì
      h.remove("C.GT.THIET-DIEN");
    }
    // "tìm giao tuyến ... song song": đại lượng là giao, song song chỉ là dữ kiện
    if (!proof && h.keySet().stream().anyMatch(k -> k.startsWith("C.GT."))) {
      h.keySet().removeIf(k -> k.startsWith("C.SS") || k.startsWith("C.VG"));
    }
    if (h.containsKey("C.VEC.LUC")) { // bài lực: "độ dài hợp lực", "lực đồng quy" vẫn là bài lực
      h.keySet().removeIf(k -> k.startsWith("C.DAI") || k.equals("C.GT.DONG-QUY"));
    }
    for (String g : C_GROUPS) {
      List<String> family =
          h.keySet().stream().filter(k -> k.equals(g) || k.startsWith(g + ".")).toList();
      if (family.isEmpty()) {
        continue;
      }
      List<String> kids = family.stream().filter(k -> !k.equals(g)).toList();
      for (String top :
          List.of("C.GT.HINH-CHIEU", "C.GT.DONG-QUY", "C.GT.HINH-GI", "C.KC.DT-SS", "C.KC.SS")) {
        if (kids.contains(top)) {
          return top;
        }
      }
      return kids.stream().min(Comparator.comparingInt(h::get)).orElse(g);
    }
    return null;
  }

  private static final List<String> A_ORDER =
      List.of("A.CUC-TRI", "A.CM", "A.DUNG", "A.MENH-DE", "A.TINH");
  private static final Pattern CLAUSE =
      re(
          "(?:[.;] |\\brồi\\b|\\btừ đó\\b|(?:,| và) (?=(?:hãy )?(?:tính|chứng minh|tìm|xác định|dựng)\\b))");
  private static final Pattern VERB =
      re("\\b(tính(?! chất)|chứng minh|chứng tỏ|cmr|tìm|xác định|dựng|là hình gì)\\b");

  private String pickA(String text) {
    List<String> commands =
        Arrays.stream(CLAUSE.split(text))
            .filter(c -> !c.isEmpty() && VERB.matcher(c).find())
            .toList();
    if (commands.size() > 1) { // ý gộp hai hành động -> yêu cầu cuối
      String a = pickA(commands.getLast());
      if (a != null) {
        return a;
      }
    }
    return A_ORDER.stream().filter(n -> first(n, text) >= 0).findFirst().orElse(null);
  }

  private static final List<List<String>> O_TIERS =
      List.of(
          List.of("O.VEC.LUC"),
          List.of("O.CUC-TRI"),
          List.of("O.MP.PT", "O.DT.PT", "O.MC.PT"),
          List.of("O.KC"),
          List.of("O.GOC"),
          List.of("O.HC-DX"),
          List.of("O.VTTD"),
          List.of("O.MP.VTPT", "O.DT.VTCP", "O.MC.DOC"),
          List.of("O.VEC.TCH", "O.VEC.TVH"),
          List.of("O.VEC.TOADO"),
          List.of("O.MC", "O.MP", "O.DT"),
          List.of("O.VEC"));
  private static final Pattern COORDINATES = re("hệ (trục )?(tọa độ|toạ độ)( đề[- ]?các)?( oxyz)?");

  private String pickO(String text) {
    Map<String, Integer> h = hits("O", COORDINATES.matcher(text).replaceAll(" "));
    for (List<String> tier : O_TIERS) {
      List<String> c = tier.stream().filter(h::containsKey).toList();
      if (!c.isEmpty()) {
        return c.stream().min(Comparator.comparingInt(h::get)).orElseThrow();
      }
    }
    return null;
  }

  // ---------- tên điểm ----------

  private static final Pattern POINT = re("[a-z]'?");
  private static final Pattern PYRAMID = re("\\b([a-z])\\.([a-h]{3,6})\\b(?!')");
  private static final Pattern PRISM = re("\\b([a-h]{3,6})\\.((?:[a-h]'){3,6})");
  private static final Pattern PRISM_LETTERS = re("\\b([a-d]{3,4})\\.([e-q]{3,4})\\b");
  private static final Pattern TETRA = re("tứ diện (đều )?([a-z]{4})\\b");
  private static final Pattern TETRA_HEIGHT =
      re("\\b([a-d])([a-d]) ?(?:⊥|vuông góc(?: với)?) ?(?:mặt phẳng )?\\(([a-d]{3})\\)");

  private static List<String> points(String s) {
    return POINT.matcher(s).results().map(MatchResult::group).toList();
  }

  private static Names namesOf(String text) {
    Matcher m = PYRAMID.matcher(text);
    if (m.find() && !m.group(2).contains(m.group(1))) {
      return new Names(m.group(1), m.group(2), "");
    }
    m = PRISM.matcher(text);
    if (m.find()) {
      return new Names("", m.group(1), m.group(2));
    }
    m = PRISM_LETTERS.matcher(text);
    if (m.find() && m.group(1).length() == m.group(2).length()) { // ABC.DEF, ABCD.MNPQ
      StringBuilder top = new StringBuilder();
      m.group(2).chars().forEach(c -> top.append((char) c).append('\''));
      return new Names("", m.group(1), top.toString());
    }
    m = TETRA.matcher(text);
    if (m.find() && m.group(2).chars().distinct().count() == 4) {
      String w = m.group(2);
      String apex = w.contains("s") ? "s" : w.substring(0, 1);
      Matcher p = TETRA_HEIGHT.matcher(text);
      if (p.find()) {
        apex = p.group(3).contains(p.group(1)) ? p.group(2) : p.group(1);
      }
      return new Names(apex, w.replace(apex, ""), "");
    }
    return new Names("", "", "");
  }

  /** chuỗi đỉnh -> loại đối tượng trong hình (BEN, DAY, CHEO, CAO, MAT-BEN...) */
  private static String classify(String obj, Names nm) {
    List<String> p = points(obj);
    List<String> base = nm.base().chars().mapToObj(c -> String.valueOf((char) c)).toList();
    String apex = nm.apex();
    Set<String> top = new HashSet<>(points(nm.top()));
    if (base.isEmpty()) {
      return "KHAC";
    }
    int n = base.size();
    Set<String> known = new HashSet<>(base);
    known.addAll(top);
    known.add(apex);
    if (!known.containsAll(p)) {
      if (p.size() == 2 && p.contains(apex)) {
        return p.contains("o") || p.contains("h") ? "CAO" : "PHU";
      }
      return p.size() >= 3 ? "PHU" : "KHAC";
    }
    UnaryOperator<String> letter = x -> x.substring(0, 1);
    java.util.function.BiPredicate<String, String> adjacent =
        (a, b) -> {
          int gap = Math.abs(base.indexOf(letter.apply(a)) - base.indexOf(letter.apply(b)));
          return n == 3 || gap == 1 || gap == n - 1;
        };
    if (!apex.isEmpty()) {
      List<String> rest = p.stream().filter(x -> !x.equals(apex)).toList();
      if (p.size() == 2) {
        if (p.contains(apex)) {
          return "BEN";
        }
        return adjacent.test(p.get(0), p.get(1)) ? "DAY" : "CHEO";
      }
      if (!p.contains(apex)) {
        return "MAT-DAY";
      }
      if (rest.size() == 2) {
        return adjacent.test(rest.get(0), rest.get(1)) ? "MAT-BEN" : "MAT-CHEO";
      }
      return "PHU";
    }
    if (!top.isEmpty()) {
      List<String> low = p.stream().filter(x -> !x.contains("'")).toList();
      List<String> up = p.stream().filter(x -> x.contains("'")).toList();
      if (p.size() == 2) {
        if (up.isEmpty() || low.isEmpty()) {
          return adjacent.test(p.get(0), p.get(1)) ? "DAY" : "CHEO";
        }
        if (letter.apply(p.get(0)).equals(letter.apply(p.get(1)))) {
          return "BEN";
        }
        return adjacent.test(p.get(0), p.get(1)) ? "CHEO-BEN" : "KHAC"; // đường chéo mặt bên
      }
      if (up.isEmpty() || low.isEmpty()) {
        return "MAT-DAY";
      }
      if (p.size() == 4
          && low.size() == 2
          && low.stream()
              .map(letter)
              .collect(java.util.stream.Collectors.toSet())
              .equals(up.stream().map(letter).collect(java.util.stream.Collectors.toSet()))) {
        return adjacent.test(low.get(0), low.get(1)) ? "MAT-BEN" : "MAT-CHEO";
      }
      return "PHU";
    }
    return "KHAC";
  }

  private static final Map<String, String> S_MAP =
      Map.ofEntries(
          Map.entry("BEN", "S.CANH-BEN"),
          Map.entry("DAY", "S.CANH-DAY"),
          Map.entry("CHEO", "S.CHEO-DAY"),
          Map.entry("CAO", "S.DUONG-CAO"),
          Map.entry("MAT-BEN", "S.MAT-BEN"),
          Map.entry("MAT-CHEO", "S.MAT-BEN"),
          Map.entry("MAT-DAY", "S.MAT-DAY"),
          Map.entry("PHU", "S.KHAC"),
          Map.entry("CHEO-BEN", "S.MAT-BEN"),
          Map.entry("KHAC", "S.KHAC"));

  private static final String OBJ = "\\(?((?:[a-z]'?){2,4})\\)?(?![a-zà-ỹ0-9])";
  private static final String FILL =
      "(?: |của |các |lần lượt |cạnh |đoạn thẳng |đoạn |đường thẳng |tam giác |mặt phẳng |mặt bên "
          + "|mặt |hai |ba |bên |đáy (?=\\(?[a-z]{2}))*";
  private static final String SEP = "(?: ?[,;] ?| và | , và )";
  private static final Pattern LIST = re(FILL + "(" + OBJ + "(?:" + SEP + FILL + OBJ + ")*)");
  private static final Pattern FILLS = re(FILL.substring(0, FILL.length() - 1) + "+");
  private static final Pattern LISTED =
      re("(?<![a-zà-ỹ])\\(?((?:[a-z]'?){2,4})\\)?(?![a-zà-ỹ0-9'])");
  private static final Pattern OF_THE = re("^ ?[a-z]'? (?=của )");

  /** các đối tượng (chuỗi đỉnh) liệt kê ngay đầu đoạn văn */
  private static List<String> objectList(String tail) {
    Matcher m = LIST.matcher(OF_THE.matcher(tail).replaceAll(" "));
    if (!m.lookingAt()) {
      return List.of();
    }
    return LISTED
        .matcher(FILLS.matcher(m.group(1)).replaceAll(" "))
        .results()
        .map(r -> r.group(1))
        .toList();
  }

  private static final List<String> NO_SUBJECT =
      List.of("E.DOI-XUNG", "E.GIAO", "E.MP-PHU", "E.DINH-VE-THEM");
  private static final Pattern DIAGONALS_MEET =
      re(
          "(?:[a-z] ?= ?ac ?∩ ?bd|(?:[a-z] là )?giao điểm (?:của )?(?:hai đường chéo )?ac (?:và|với) bd)");
  private static final Pattern FOOT =
      re(
          "(?:hình chiếu (?:vuông góc )?của (?:điểm )?[a-rt-z]'? (?:trên|lên|xuống)"
              + "|(?:kẻ|dựng) [a-z]{2} ?(?:⊥|vuông góc(?: với)?))");
  private static final Pattern ONTO_BASE = re(" ?\\(?(abcd?|a'b'c'd?')\\)?");
  private static final Pattern TWO_FEET = re("\\b([a-z]), ?([a-z]) (lần lượt )?là (các )?$");
  private static final Pattern RATIO =
      re(
          "([a-z]'?)([a-z]'?) ?= ?(?:\\d|\\\\frac ?\\{?\\d\\}? ?\\{?\\d\\}?) ?\\.? ?([a-z]'?)([a-z]'?)\\b");
  private static final Pattern ON =
      re(
          "(?:thuộc|∈|lần lượt (?:nằm )?trên|trên (?:các )?tia"
              + "|(?:thuộc|trên) (?:các )?(?:cạnh|đoạn thẳng|đoạn|miền trong|mặt)(?: bên| đáy)?)");
  private static final Pattern EQUAL_HALVES = re("\\b([a-z])([a-z]) ?= ?([a-z])\\2\\b");
  private static final Pattern RATIO_FRAC =
      re("\\\\frac\\{([a-z])([a-z])\\}\\{([a-z])([a-z])\\} ?=");

  /** Một dữ kiện thêm: loại và chủ thể (null khi loại không có chủ thể). */
  private record Extra(String code, String subject) {}

  private record Found(String code, String obj) {}

  private static final class Extras {
    private final Names nm;
    private final List<Extra> out = new ArrayList<>();
    private final Set<Found> seen = new LinkedHashSet<>();

    Extras(Names nm) {
      this.nm = nm;
    }

    void add(String code, String obj) {
      String subject = obj.isEmpty() ? "S.KHAC" : S_MAP.get(classify(obj, nm));
      if (NO_SUBJECT.contains(code)) {
        subject = null;
      }
      if (seen.add(new Found(code, obj)) || obj.isEmpty()) {
        out.add(new Extra(code, subject));
      }
    }
  }

  private static Set<String> letters(String s) {
    Set<String> out = new HashSet<>();
    s.chars().forEach(c -> out.add(String.valueOf((char) c)));
    return out;
  }

  private static List<String> common(String a, String b) {
    List<String> out = new ArrayList<>(new LinkedHashSet<>(points(a)));
    out.retainAll(points(b));
    return out;
  }

  /** dữ kiện thêm (mã loại, đã sắp xếp) */
  private List<String> extractE(String text, Names nm, String d) {
    Extras x = new Extras(nm);
    Set<String> ratioSegs = new HashSet<>();
    for (String code : List.of("E.TRUNG-DIEM", "E.TRONG-TAM", "E.TRUC-TAM")) {
      for (Pattern p : patterns.getOrDefault(code, List.of())) {
        Matcher m = p.matcher(text);
        while (m.find()) {
          List<String> objs = objectList(text.substring(m.end()));
          (objs.isEmpty() ? List.of("") : objs).forEach(o -> x.add(code, o));
        }
      }
    }
    // giao hai đường chéo của hình thang không phải tâm
    boolean trapezoid =
        d != null && List.of("D.TUG.THANG", "D.TUG.THANG-VUONG", "D.TUG.THUONG").contains(d);
    String centreText = trapezoid ? DIAGONALS_MEET.matcher(text).replaceAll(" ") : text;
    String meetText = trapezoid ? text : DIAGONALS_MEET.matcher(text).replaceAll(" ");
    if (patterns.getOrDefault("E.TAM", List.of()).stream()
        .anyMatch(p -> p.matcher(centreText).find())) {
      x.out.add(new Extra("E.TAM", "S.MAT-DAY"));
    }
    Matcher m = FOOT.matcher(text);
    while (m.find()) {
      String tail = text.substring(m.end());
      List<String> o = objectList(tail);
      if (ONTO_BASE.matcher(tail.replace(" mặt phẳng", "")).lookingAt()
          && m.group().contains("hình chiếu")) {
        continue; // chân đường cao của đỉnh lên mặt đáy: đã nằm trong Q
      }
      boolean two = TWO_FEET.matcher(text.substring(0, m.start())).find() && o.size() > 1;
      List<String> feet = o.isEmpty() ? List.of("") : o.subList(0, two ? 2 : 1);
      feet.forEach(foot -> x.add("E.HINH-CHIEU", foot));
    }
    m = RATIO.matcher(text);
    while (m.find()) {
      String a = m.group(1) + m.group(2);
      String b = m.group(3) + m.group(4);
      List<String> shared = common(a, b);
      if (!shared.isEmpty()) {
        List<String> ends = new ArrayList<>(points(a));
        ends.addAll(points(b));
        ends.removeAll(shared);
        ratioSegs.add(a);
        ratioSegs.add(b);
        x.add("E.TI-SO", ends.size() >= 2 ? ends.get(0) + ends.get(1) : "");
      }
    }
    m = ON.matcher(text);
    while (m.find()) {
      List<String> objs = objectList(text.substring(m.end()));
      if (objs.isEmpty() && !m.group().equals("∈")) {
        objs = List.of("");
      }
      for (String o : objs) {
        if (!x.seen.contains(new Found("E.TI-SO", o)) && !ratioSegs.contains(o)) {
          x.add("E.DIEM-THUOC", o);
        }
      }
    }
    Set<String> verts = letters(String.join("", points(nm.base())));
    verts.addAll(letters(nm.apex()));
    m = EQUAL_HALVES.matcher(text);
    while (m.find()) { // AM = CM
      if (!verts.contains(m.group(2))
          && verts.contains(m.group(1))
          && verts.contains(m.group(3))
          && text.contains("sao cho")) {
        x.add("E.TRUNG-DIEM", m.group(1) + m.group(3));
        ratioSegs.add(m.group(1) + m.group(3));
      }
    }
    m = RATIO_FRAC.matcher(text);
    while (m.find()) {
      String a = m.group(1) + m.group(2);
      String b = m.group(3) + m.group(4);
      Set<String> shared = letters(a);
      shared.retainAll(letters(b));
      if (shared.size() == 1 && !verts.containsAll(shared)) {
        StringBuilder rest = new StringBuilder();
        (a + b)
            .chars()
            .filter(c -> !shared.contains(String.valueOf((char) c)))
            .forEach(c -> rest.append((char) c));
        String seg = rest.substring(0, Math.min(2, rest.length()));
        ratioSegs.add(seg);
        x.add("E.TI-SO", seg);
      }
    }
    dropCoveredPoints(x, ratioSegs, nm);
    for (String code : NO_SUBJECT) {
      String source = code.equals("E.GIAO") ? meetText : text;
      if (patterns.getOrDefault(code, List.of()).stream().anyMatch(p -> p.matcher(source).find())) {
        x.add(code, "");
      }
    }
    return List.copyOf(new TreeSet<>(x.out.stream().map(Extra::code).toList()));
  }

  /** "điểm thuộc cạnh" đã được nói rõ hơn bằng trung điểm / tỉ số thì bỏ. */
  private static void dropCoveredPoints(Extras x, Set<String> ratioSegs, Names nm) {
    Set<Set<String>> done = new HashSet<>();
    for (Found f : x.seen) {
      if (!f.obj().isEmpty() && (f.code().equals("E.TI-SO") || f.code().equals("E.TRUNG-DIEM"))) {
        done.add(letters(f.obj()));
      }
    }
    ratioSegs.forEach(seg -> done.add(letters(seg)));
    for (Found f : x.seen) {
      if (f.code().equals("E.DIEM-THUOC")
          && !f.obj().isEmpty()
          && done.contains(letters(f.obj()))) {
        x.out.remove(new Extra(f.code(), S_MAP.get(classify(f.obj(), nm))));
      }
    }
  }

  // ---------- đối tượng của câu hỏi ----------

  private static final Pattern SOLID_NAMES =
      re(
          "\\b(?:[a-z]\\.)?[a-h]{3,4}\\.(?:[a-h]'){3,4}|\\b[a-z]\\.[a-h]{3,6}(?![a-z'])|\\d ?(?:cm|dm|km|m)\\b");
  private static final Pattern DIHEDRAL =
      re("\\[ ?([a-z]'?) ?, ?([a-z]'?[a-z]'?) ?, ?([a-z]'?) ?\\]");
  private static final Pattern BRACKETS = re("\\[[^\\]]*\\]");
  private static final Pattern FACE =
      re("\\(((?:[a-z]'?){3,6})\\)|(?<=mặt phẳng )((?:[a-z]'?){3,4})(?![a-zà-ỹ0-9'])");
  private static final Pattern WORDS =
      re("mặt đáy|mặt bên|cạnh bên|cạnh đáy|đáy(?! (là|lớn|nhỏ|bằng))");
  private static final Pattern PAIR =
      re("(?<![a-zà-ỹ0-9\\\\_.])([a-z]'?)([a-z]'?)(?![a-zà-ỹ0-9'{(])");

  private static String blank(Pattern p, String s) {
    return p.matcher(s).replaceAll(r -> " ".repeat(r.group().length()));
  }

  /** đối tượng mặt / đường của câu hỏi (bỏ điểm), theo vị trí */
  private static List<Obj> objects(String text, Names nm) {
    String q = blank(SOLID_NAMES, text);
    List<Obj> out = new ArrayList<>();
    Matcher m = DIHEDRAL.matcher(q); // nhị diện [S,BD,C]
    while (m.find()) {
      out.add(new Obj(m.start(), "face", m.group(1) + m.group(2)));
      out.add(new Obj(m.start() + 1, "face", m.group(3) + m.group(2)));
    }
    q = blank(BRACKETS, q);
    m = FACE.matcher(q);
    while (m.find()) {
      out.add(new Obj(m.start(), "face", m.group(1) != null ? m.group(1) : m.group(2)));
    }
    q = blank(FACE, q);
    m = WORDS.matcher(q);
    while (m.find()) {
      out.add(new Obj(m.start(), "word", m.group()));
    }
    Set<String> known = letters(String.join("", points(nm.base())) + nm.apex() + "hkmnpqoigefj");
    m = PAIR.matcher(q);
    while (m.find()) {
      String a = m.group(1);
      String b = m.group(2);
      if (known.contains(a.substring(0, 1)) && known.contains(b.substring(0, 1)) && !a.equals(b)) {
        out.add(new Obj(m.start(), "line", a + b));
      }
    }
    out.sort(Comparator.comparingInt(Obj::at).thenComparing(Obj::kind).thenComparing(Obj::text));
    return out;
  }

  private static final Pattern BETWEEN = re("(góc (giữa|tạo bởi)|khoảng cách (giữa|từ))(.*)");
  private static final Pattern FROM_POINT = re(" ?(?:điểm )?[a-z]'? (?:đến|tới) ");

  /**
   * góc / khoảng cách giữa hai đối tượng: loại con suy từ loại đối tượng; null nếu không suy được
   */
  private static String byObjects(String c, String q, Names nm) {
    Matcher m = BETWEEN.matcher(q);
    boolean found = m.find();
    if (!found && q.length() > 40) {
      return null;
    }
    String t = found ? m.group(4) : q; // ý chỉ liệt kê đối tượng: "AB và B'C'"
    List<String> o =
        objects(t, nm).stream()
            .map(x ->
                !x.kind().equals("word") ? x.kind() : x.text().contains("cạnh") ? "line" : "face")
            .limit(2)
            .toList();
    if (c.equals("C.KC") && FROM_POINT.matcher(t).lookingAt() && !o.isEmpty()) {
      return o.get(0).equals("face") ? "C.KC.DIEM-MP" : "C.KC.DIEM-DT";
    }
    if (o.size() < 2) {
      return null;
    }
    int faces = (int) o.stream().filter("face"::equals).count();
    if (c.equals("C.GOC")) {
      return List.of("C.GOC.DT-DT", "C.GOC.DT-MP", "C.GOC.MP-MP").get(faces);
    }
    return faces > 0 ? "C.KC.SS" : "C.KC.CHEO";
  }

  private record Rule(Pattern pattern, String kid) {}

  private static Rule rule(String regex, String kid) {
    return new Rule(re(regex), kid);
  }

  private static final Map<String, List<Rule>> CHILDREN =
      Map.of(
          "C.KC",
          List.of(rule("chéo nhau", "CHEO"), rule("điểm ?(-|–|đến|tới) ?(mặt|mp)", "DIEM-MP")),
          "C.GOC",
          List.of(
              rule("(đường|cạnh)[^,.]{0,30}(và|với) (mặt đáy|đáy|mặt phẳng)", "DT-MP"),
              rule("hai mặt", "MP-MP"),
              rule("hai đường thẳng|góc [a-z]'?[a-z] và [a-z]'?[a-z]\\b", "DT-DT")),
          "C.VG",
          List.of(
              rule("(vuông góc|⊥) (với )?mặt", "DT-MP"),
              rule("hai mặt", "MP-MP"),
              rule("hai (cạnh|đường)", "DT-DT")),
          "C.SS",
          List.of(
              rule("(song song|∥) (với )?mặt", "DT-MP"),
              rule("hai mặt", "MP-MP"),
              rule("hai đường", "DT-DT")));

  /** câu gõ chỉ ra đại lượng cha: đoán con theo loại đối tượng gọi tên bằng chữ */
  private static String child(String c, String text) {
    return CHILDREN.getOrDefault(c, List.of()).stream()
        .filter(r -> r.pattern().matcher(text).find())
        .findFirst()
        .map(r -> c + "." + r.kid())
        .orElse(c);
  }
}
