package vn.geo.server.content.internal.lego.service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;
import java.util.random.RandomGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * Lập phiếu soạn câu từ lựa chọn của thầy cô (DESIGN-CHANG-2 mục 3) và dựng tin gửi AI đúng từng ký
 * tự như {@code aigen/build_lenh.py}. Không gọi AI, không đọc CSDL; chỉ mã trong danh mục mới vào
 * phiếu, chữ thầy cô gõ không vào (PO-128).
 */
final class CauPhieu {

  private static final Logger LOG = LoggerFactory.getLogger(CauPhieu.class);

  /** Số bước theo loại câu x độ dài lời giải (mục 3.3): ngan, vua, dai. */
  private static final Map<String, List<Integer>> SO_BUOC =
      Map.of(
          "TN", List.of(2, 5, 10),
          "TLN", List.of(3, 5, 10),
          "DS", List.of(4, 5, 13),
          "TL", List.of(3, 6, 12));

  private static final Map<String, String> TEN_LOAI =
      Map.of(
          "TN", "trắc nghiệm 4 phương án",
          "DS", "đúng / sai 4 mệnh đề",
          "TLN", "trả lời ngắn",
          "TL", "tự luận");

  /** Bài kho làm khuôn: nhãn chốt ({@code lego_item.labels}) và tag lớp. */
  record Khuon(JsonNode labels, List<Integer> grades) {}

  /** Phiếu đúng dạng gửi lệnh {@code soan_cau} cùng số bước yêu cầu. */
  record Phieu(ObjectNode json, int soBuoc) {
    String loaiCau() {
      return json.path("loai_cau").asString();
    }
  }

  private final JsonMapper mapper;
  private final Map<String, String> codeNames;
  private final RandomGenerator random;

  /** {@code codeNames}: cả danh mục kể cả nhóm {@code S} ({@code Snapshot.codeNames()}). */
  CauPhieu(JsonMapper mapper, Map<String, String> codeNames, RandomGenerator random) {
    this.mapper = mapper;
    this.codeNames = codeNames;
    this.random = random;
  }

  /**
   * PO-128 điểm 1 (chữ ở PO-132) và PO-133 điểm 2, chỉ theo chữ thầy cô gõ: nói loại câu thì theo
   * đó; đã nói "không tự luận" thì trắc nghiệm; yêu cầu chứng minh hoặc "không trắc nghiệm" thì tự
   * luận; còn lại trắc nghiệm. Thẻ câu hỏi không đổi loại câu.
   */
  static String loaiCau(String read) {
    String said = LegoBrief.loaiCauNoi(read);
    if (said != null) {
      return said;
    }
    var kinds = LegoBrief.kinds(read);
    if (Boolean.FALSE.equals(kinds.get("TL"))) {
      return "TN";
    }
    return LegoBrief.proof(read) || Boolean.FALSE.equals(kinds.get("TN")) ? "TL" : "TN";
  }

  /**
   * Bốc một bài khuôn trong các bài bậc 1 (khớp đủ) đúng loại câu; không có thì rỗng. Không bao giờ
   * bốc bài toạ độ (PO-130 điểm 4); bài chương trình cũ chỉ khi không còn bài khớp nào khác (PO-130
   * điểm 5).
   */
  Optional<String> chonBai(
      List<LegoNavigator.Suggestion> goiY, Map<String, Set<String>> traits, String loaiCau) {
    List<String> fit =
        goiY.stream()
            .filter(s -> s.tier() == 1)
            .map(LegoNavigator.Suggestion::code)
            .filter(c -> traits.getOrDefault(c, Set.of()).contains(loaiCau))
            .filter(c -> !traits.getOrDefault(c, Set.of()).contains(LegoIndex.TOA_DO))
            .toList();
    List<String> moi =
        fit.stream()
            .filter(c -> !traits.getOrDefault(c, Set.of()).contains(LegoIndex.CT_CU))
            .toList();
    if (!moi.isEmpty()) {
      fit = moi;
    }
    return fit.isEmpty() ? Optional.empty() : Optional.of(fit.get(random.nextInt(fit.size())));
  }

  /**
   * @param layers lựa chọn đang giữ của phiên
   * @param said mọi tin thầy cô gõ (nguyên văn)
   * @param read các tin đó sau {@link LegoParser#restored}
   * @param khuon bài khuôn, null khi kho không có bài khớp
   */
  Phieu lap(Map<String, List<String>> layers, String said, String read, Khuon khuon) {
    JsonNode labels = khuon == null ? mapper.createObjectNode() : khuon.labels();
    String loai = loaiCau(read);
    JsonNode mau = labels.path("parts");
    int soY =
        switch (loai) {
          case "DS" -> 4;
          case "TL" -> mau.size() == 0 ? 2 : Math.min(mau.size(), 6);
          default -> 1;
        };

    ObjectNode phieu = mapper.createObjectNode();
    phieu.put("phieu", "APP");
    phieu.put("lop", lop(layers, khuon));
    phieu.put("loai_cau", loai);
    phieu.put("so_y", soY);

    String h = first(layers, labels, "H");
    // thầy cô chọn hình thì suy miền từ hình; chọn miền thì giữ; còn lại suy từ hình bài khuôn
    String chosenH = ma(one(layers, "H"), "H");
    String m = chosenH != null ? mien(chosenH) : first(layers, labels, "M");
    // phiếu không bao giờ mang miền toạ độ (PO-130 điểm 4)
    if (m == null || LegoIndex.TOA_DO.equals(m)) {
      m = h == null ? "M.KHOI" : mien(h);
    }
    phieu
        .putObject("dang")
        .put("M", m)
        .put("H", h)
        .put("D", first(layers, labels, "D"))
        .put("Q", first(layers, labels, "Q"));

    // bài khuôn lệch số ý: chỉ dùng nhãn bài, phần ý theo mặc định
    boolean theoMau = mau.size() == soY;
    // ý nhận lựa chọn của thầy cô: ý của bài khuôn đang khớp nó, không có thì ý a (R-05)
    String chonA = ma(one(layers, "A"), "A");
    String chonC = ma(one(layers, "C"), "C");
    int khopA = theoMau ? yKhop(mau, "A", c -> c.equals(chonA)) : -1;
    int khopC = -1;
    if (theoMau && chonC != null) {
      khopC = yKhop(mau, "C", c -> c.equals(chonC));
      if (khopC < 0) {
        khopC = yKhop(mau, "C", c -> nhom(c).equals(nhom(chonC)));
      }
    }
    int yC = khopC >= 0 ? khopC : Math.max(khopA, 0);
    // hành động đã có sẵn ở một ý và không chọn câu hỏi thì không đè lên ý nào
    int yA = chonC == null && khopA >= 0 ? khopA : yC;
    ArrayNode ys = phieu.putArray("y");
    for (int i = 0; i < soY; i++) {
      JsonNode part = theoMau ? mau.path(i) : mapper.createObjectNode();
      String a = i == yA ? chonA : null;
      if (a == null) {
        a = ma(text(part, "A"), "A");
        // câu hỏi đại lượng đè vào ý chứng minh thì không còn là "chứng minh"
        if (i == yC
            && chonC != null
            && khopC < 0
            && "A.CM".equals(a)
            && !CHUNG_MINH.contains(nhom(chonC))) {
          a = "A.TINH";
        }
      }
      if ("DS".equals(loai)) {
        a = "A.MENH-DE";
      } else if (a == null) {
        a = "A.TINH";
      }
      if ("A.CM".equals(a) && ("TN".equals(loai) || "TLN".equals(loai))) {
        a = "A.MENH-DE";
      }
      String c = i == yC ? chonC : null;
      c = c != null ? c : ma(text(part, "C"), "C");
      if (c == null) {
        c = "C.TT.KHOI";
      }
      ObjectNode y = ys.addObject();
      y.put("id", soY == 1 ? "_" : String.valueOf((char) ('a' + i)));
      // câu hỏi nhóm O chỉ thuộc bài toạ độ, không bao giờ vào phiếu
      y.put("A", a).put("C", c).putNull("O");
      List<String> p = i == yC ? mas(layers.getOrDefault("P", List.of()), "P") : List.of();
      p = p.isEmpty() ? mas(strings(part.path("P")), "P") : p;
      p.forEach(y.putArray("P")::add);
    }

    List<String> k = mas(layers.getOrDefault("K", List.of()), "K");
    k = k.isEmpty() ? mas(strings(labels.path("K")), "K") : k;
    ArrayNode duKien = phieu.putArray("du_kien");
    (k.isEmpty() ? List.of("K.DAI") : k).forEach(duKien::add);

    ArrayNode diemPhu = phieu.putArray("diem_phu");
    for (String e : mas(layers.getOrDefault("E", List.of()), "E")) {
      String noi = null;
      for (JsonNode pair : labels.path("E")) {
        if (noi == null && e.equals(pair.path(0).asString(""))) {
          noi = ma(pair.path(1).isString() ? pair.path(1).asString() : null, "S");
        }
      }
      diemPhu.addArray().add(e).add(noi);
    }

    Set<String> x = new LinkedHashSet<>(mas(strings(labels.path("X")), "X"));
    x.remove("X.HINH-VE");
    Boolean real = LegoBrief.realLife(said);
    if (Boolean.TRUE.equals(real)) {
      x.add("X.THUC-TE");
    } else if (Boolean.FALSE.equals(real)) {
      x.remove("X.THUC-TE");
    }
    x.forEach(phieu.putArray("dac_diem")::add);

    int doDai = 1;
    String doDaiTen = "vua";
    String level = LegoBrief.lastLevel(said);
    if (level != null) {
      if (level.equals("khó") || level.equals("nâng cao") || level.startsWith("vận dụng")) {
        doDai = 2;
        doDaiTen = "dai";
      } else if (level.endsWith("dễ") || level.equals("cơ bản") || level.equals("nhận biết")) {
        doDai = 0;
        doDaiTen = "ngan";
      } // "trung bình", "thông hiểu": vừa
    }
    phieu.put("do_dai_loi_giai", doDaiTen);
    if ("TN".equals(loai)) {
      phieu.put("vi_tri_dung", chuCai());
    }
    return new Phieu(phieu, SO_BUOC.get(loai).get(doDai));
  }

  /** Phiếu cho lần soạn lại: giữ nguyên, chỉ bốc lại {@code vi_tri_dung}. */
  Phieu bocLai(Phieu cu) {
    ObjectNode json = cu.json().deepCopy();
    if (json.has("vi_tri_dung")) {
      json.put("vi_tri_dung", chuCai());
    }
    return new Phieu(json, cu.soBuoc());
  }

  /** Nhóm câu hỏi mà một ý chứng minh hỏi được (vuông góc, song song, giao tuyến / thiết diện). */
  private static final Set<String> CHUNG_MINH = Set.of("C.VG", "C.SS", "C.GT");

  /** {@code C.KC.DIEM-MP} -> {@code C.KC}. */
  private static String nhom(String code) {
    int dot = code.indexOf('.', 2);
    return dot < 0 ? code : code.substring(0, dot);
  }

  private static int yKhop(JsonNode mau, String facet, java.util.function.Predicate<String> khop) {
    for (int i = 0; i < mau.size(); i++) {
      String code = text(mau.path(i), facet);
      if (code != null && khop.test(code)) {
        return i;
      }
    }
    return -1;
  }

  private static String mien(String h) {
    boolean round = h.startsWith("H.TRU") || h.startsWith("H.NON") || h.startsWith("H.CAU");
    return round ? "M.TRON-XOAY" : "M.KHOI";
  }

  private String chuCai() {
    return String.valueOf("ABCD".charAt(random.nextInt(4)));
  }

  /** Tin người dùng của {@code soan_cau}, đúng như {@code user_soan}. */
  String tinSoan(Phieu phieu) {
    return tinSoan(phieu.json(), phieu.soBuoc());
  }

  String tinSoan(JsonNode phieu, int soBuoc) {
    Set<String> codes = new LinkedHashSet<>();
    // thứ tự D, H, M, Q như các tin đã đo
    for (String facet : List.of("D", "H", "M", "Q")) {
      add(codes, phieu.path("dang").path(facet));
    }
    for (JsonNode y : phieu.path("y")) {
      add(codes, y.path("A"));
      add(codes, y.path("C"));
      add(codes, y.path("O"));
      y.path("P").forEach(p -> add(codes, p));
    }
    phieu.path("du_kien").forEach(c -> add(codes, c));
    phieu.path("diem_phu").forEach(pair -> pair.forEach(c -> add(codes, c)));
    phieu.path("dac_diem").forEach(c -> add(codes, c));
    List<String> nghia = new ArrayList<>();
    for (String code : codes) {
      String name = codeNames.get(code);
      if (name == null) {
        throw new IllegalStateException("mã không có trong danh mục: " + code);
      }
      nghia.add(code + ": " + name);
    }
    StringBuilder json = new StringBuilder();
    dump(phieu, json);
    return "<phieu>\n"
        + json
        + "\n</phieu>\n<giai_nghia>\n"
        + String.join("\n", nghia)
        + "\n</giai_nghia>\n<so_buoc>"
        + soBuoc
        + "</so_buoc>";
  }

  /**
   * Tin người dùng của {@code cham_cau}, đúng như {@code user_cham}: không đáp án, lời giải, nhãn.
   */
  static String tinCham(JsonNode cau) {
    String loai = cau.path("loai_cau").asString();
    List<String> out = new ArrayList<>();
    out.add("Lớp: " + cau.path("lop").asInt());
    out.add("Loại câu: " + loai + " (" + TEN_LOAI.get(loai) + ")");
    out.add("Đề: " + cau.path("de").asString());
    for (JsonNode y : cau.path("y")) {
      if (!"_".equals(y.path("id").asString())) {
        out.add(y.path("id").asString() + ") " + y.path("noi_dung").asString());
      }
    }
    if ("TN".equals(loai)) {
      JsonNode choices = cau.path("lua_chon");
      if (choices.size() != 4) {
        throw new IllegalArgumentException("câu trắc nghiệm phải có 4 phương án");
      }
      for (int i = 0; i < 4; i++) {
        out.add("ABCD".charAt(i) + ". " + choices.path(i).asString());
      }
    }
    JsonNode dau = cau.path("y").path(0);
    if ("_".equals(dau.path("id").asString())
        && !CauSoDapAn.strip(dau.path("noi_dung").asString()).isEmpty()) {
      out.add(dau.path("noi_dung").asString());
    }
    return "<de_bai>\n" + String.join("\n", out) + "\n</de_bai>";
  }

  private static void add(Set<String> codes, JsonNode code) {
    if (code.isString() && !code.asString().isEmpty()) {
      codes.add(code.asString());
    }
  }

  /** {@code json.dumps(ensure_ascii=False, sort_keys=True)} của Python. */
  private static void dump(JsonNode v, StringBuilder out) {
    if (v.isObject()) {
      Map<String, JsonNode> sorted = new TreeMap<>();
      v.properties().forEach(e -> sorted.put(e.getKey(), e.getValue()));
      out.append('{');
      String sep = "";
      for (var e : sorted.entrySet()) {
        out.append(sep);
        quote(e.getKey(), out);
        out.append(": ");
        dump(e.getValue(), out);
        sep = ", ";
      }
      out.append('}');
    } else if (v.isArray()) {
      out.append('[');
      String sep = "";
      for (JsonNode x : v) {
        out.append(sep);
        dump(x, out);
        sep = ", ";
      }
      out.append(']');
    } else if (v.isString()) {
      quote(v.asString(), out);
    } else {
      out.append(v.toString());
    }
  }

  private static void quote(String s, StringBuilder out) {
    out.append('"');
    for (char ch : s.toCharArray()) {
      switch (ch) {
        case '"' -> out.append("\\\"");
        case '\\' -> out.append("\\\\");
        case '\n' -> out.append("\\n");
        case '\r' -> out.append("\\r");
        case '\t' -> out.append("\\t");
        case '\b' -> out.append("\\b");
        case '\f' -> out.append("\\f");
        default -> {
          if (ch < 0x20) {
            out.append(String.format("\\u%04x", (int) ch));
          } else {
            out.append(ch);
          }
        }
      }
    }
    out.append('"');
  }

  private static int lop(Map<String, List<String>> layers, Khuon khuon) {
    String g = one(layers, "G");
    if ("G.11".equals(g) || "G.12".equals(g)) {
      return Integer.parseInt(g.substring(2));
    }
    return khuon == null
        ? 11
        : khuon.grades().stream().filter(x -> x == 11 || x == 12).min(Integer::compare).orElse(11);
  }

  /** Lựa chọn của thầy cô; trống thì nhãn của bài khuôn. */
  private String first(Map<String, List<String>> layers, JsonNode labels, String facet) {
    String chosen = ma(one(layers, facet), facet);
    return chosen != null ? chosen : ma(text(labels, facet), facet);
  }

  /** Mã hợp lệ của đúng lớp; mã lạ thì bỏ và ghi nhật ký. */
  private String ma(String code, String facet) {
    if (code == null || code.isEmpty()) {
      return null;
    }
    if (code.startsWith(facet + ".") && codeNames.containsKey(code)) {
      return code;
    }
    LOG.warn("bỏ mã lạ khỏi phiếu: lớp {} mã {}", facet, code);
    return null;
  }

  private List<String> mas(List<String> codes, String facet) {
    return codes.stream()
        .map(c -> ma(c, facet))
        .filter(java.util.Objects::nonNull)
        .distinct()
        .toList();
  }

  private static String one(Map<String, List<String>> layers, String facet) {
    List<String> v = layers.get(facet);
    return v == null || v.isEmpty() ? null : v.get(0);
  }

  private static String text(JsonNode n, String field) {
    JsonNode v = n.path(field);
    return v.isString() ? v.asString() : null;
  }

  private static List<String> strings(JsonNode array) {
    List<String> out = new ArrayList<>();
    array.forEach(v -> out.add(v.asString()));
    return out;
  }
}
