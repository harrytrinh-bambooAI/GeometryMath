package vn.geo.server.content.internal.lego.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import vn.geo.server.content.internal.draft.service.Parts;

/**
 * Cổng 1, khuôn (DESIGN-CHANG-2 mục 5.1): viết lại {@code schema_errors} và R01–R08 của {@code
 * aigen/check_cau.py}, đọc đúng tệp khuôn trên classpath; thêm luật riêng của app (R09, R10, khớp
 * phiếu).
 */
final class CauKhuon {

  /** Một luật trượt: mã (R01…R10, P-LOAI, P-LOP, P-SO-Y) và mô tả cho nhật ký. */
  record Loi(String luat, String moTa) {}

  private static final int FLAGS = Pattern.UNICODE_CHARACTER_CLASS;
  private static final Pattern NUM = Pattern.compile("-?\\d+(,\\d+)?\n?", FLAGS);
  private static final Pattern LETTERED = Pattern.compile("^[A-D][.)]\\s", FLAGS);

  /** {@code DraftService.MAX_LONG_CHARS}. */
  private static final int MAX_DE = 4000;

  private final JsonNode cauSchema;
  private final JsonNode chamSchema;
  private final Set<String> codes;

  /** {@code codes}: mã danh mục; nhóm {@code S} không phải mã nhãn nên bị bỏ. */
  CauKhuon(JsonMapper mapper, Set<String> codes) {
    this.cauSchema = load(mapper, "/lego/aigen/cau.v1.schema.json");
    this.chamSchema = load(mapper, "/lego/aigen/cham.v1.schema.json");
    this.codes = codes.stream().filter(c -> !c.startsWith("S.")).collect(Collectors.toSet());
  }

  private static JsonNode load(JsonMapper mapper, String path) {
    try (InputStream in = CauKhuon.class.getResourceAsStream(path)) {
      if (in == null) {
        throw new IllegalStateException("thiếu tệp khuôn trên classpath: " + path);
      }
      return mapper.readTree(in.readAllBytes());
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /** R01–R08, đúng như {@code check_cau.check}; rỗng = đạt. */
  List<Loi> kiem(JsonNode c) {
    List<Loi> e = new ArrayList<>();
    schemaErrors(c, cauSchema, "$").forEach(m -> e.add(new Loi("R01", m)));
    if (!e.isEmpty()) {
      return e;
    }
    String de = c.path("de").asString();
    int len = de.codePointCount(0, de.length());
    if (len < 20 || len > 2000) {
      e.add(new Loi("R02", "đề dài " + len + " ký tự"));
    }
    if (strings(c).stream()
        .anyMatch(s -> s.replace("\\$", "").chars().filter(ch -> ch == '$').count() % 2 != 0)) {
      e.add(new Loi("R02", "dấu $ lẻ"));
    }
    loai(c, e);
    int steps = 0;
    for (JsonNode y : c.path("y")) {
      String id = y.path("id").asString();
      JsonNode buoc = y.path("buoc");
      steps += buoc.size();
      if (buoc.size() == 0 || values(buoc).stream().anyMatch(CauKhuon::blank)) {
        e.add(new Loi("R04", "ý " + id + ": thiếu bước"));
      }
      JsonNode n = y.path("nhan");
      List<String> labels = new ArrayList<>(List.of(text(n, "A"), text(n, "C"), text(n, "O")));
      labels.addAll(values(n.path("P")));
      List<String> bad = unknown(labels);
      if (!bad.isEmpty()) {
        e.add(new Loi("R05", "ý " + id + ": mã lạ " + bad));
      }
      if (text(n, "C").isEmpty() && text(n, "O").isEmpty()) {
        e.add(new Loi("R06", "ý " + id + ": thiếu nhãn câu hỏi"));
      }
      JsonNode k = y.path("ket_qua");
      if (!"chung-minh".equals(k.path("kieu").asString()) && blank(k.path("gia_tri").asString())) {
        e.add(new Loi("R07", "ý " + id + ": thiếu giá trị kết quả"));
      }
    }
    if (steps > 40) {
      e.add(new Loi("R04", "quá 40 bước"));
    }
    JsonNode nb = c.path("nhan_bai");
    List<String> labels =
        new ArrayList<>(List.of(text(nb, "M"), text(nb, "H"), text(nb, "D"), text(nb, "Q")));
    labels.addAll(values(nb.path("K")));
    labels.addAll(values(nb.path("X")));
    for (JsonNode pair : nb.path("E")) {
      if (pair.size() > 0 && pair.path(0).isString()) {
        labels.add(pair.path(0).asString());
      }
    }
    List<String> bad = unknown(labels);
    if (!bad.isEmpty()) {
      e.add(new Loi("R05", "nhãn bài: mã lạ " + bad));
    }
    kiemMay(c, e);
    return e;
  }

  /** Cổng 1 của app: R01–R08, rồi R09 (độ dài chữ đề), R10 (tách ý) và ba trường theo phiếu. */
  List<Loi> kiemApp(JsonNode c, JsonNode phieu) {
    List<Loi> e = new ArrayList<>(kiem(c));
    if (e.stream().anyMatch(x -> x.luat().equals("R01"))) {
      return e;
    }
    String de = deBai(c);
    if (de.codePointCount(0, de.length()) > MAX_DE) {
      e.add(new Loi("R09", "chữ đề sau khi ghép quá " + MAX_DE + " ký tự"));
    }
    long lettered = values(c.path("y"), "id").stream().filter(id -> !"_".equals(id)).count();
    int split = Parts.split(de).size() - 1;
    if (split != lettered) {
      e.add(new Loi("R10", "chữ đề tách ra " + split + " ý, câu có " + lettered));
    }
    if (!c.path("loai_cau").asString().equals(phieu.path("loai_cau").asString())) {
      e.add(new Loi("P-LOAI", "loại câu khác phiếu"));
    }
    if (c.path("lop").asInt() != phieu.path("lop").asInt()) {
      e.add(new Loi("P-LOP", "lớp khác phiếu"));
    }
    if (c.path("y").size() != phieu.path("so_y").asInt()) {
      e.add(new Loi("P-SO-Y", "số ý khác phiếu"));
    }
    return e;
  }

  /** Đầu ra người chấm có đúng khuôn {@code cham.v1} không. */
  List<Loi> kiemCham(JsonNode cham) {
    return schemaErrors(cham, chamSchema, "$").stream().map(m -> new Loi("R01", m)).toList();
  }

  /** Chữ đề của bản nháp: phần dẫn, mỗi ý {@code a) …}, mỗi phương án {@code A. …}. */
  static String deBai(JsonNode c) {
    List<String> lines = new ArrayList<>();
    lines.add(CauSoDapAn.strip(c.path("de").asString()));
    for (JsonNode y : c.path("y")) {
      String text = CauSoDapAn.strip(y.path("noi_dung").asString());
      if (!"_".equals(y.path("id").asString())) {
        lines.add(y.path("id").asString() + ") " + text);
      } else if (!text.isEmpty()) {
        lines.add(text);
      }
    }
    int i = 0;
    for (JsonNode choice : c.path("lua_chon")) {
      lines.add((char) ('A' + i++) + ". " + CauSoDapAn.strip(choice.asString()));
    }
    return String.join("\n", lines);
  }

  private void loai(JsonNode c, List<Loi> e) {
    String fmt = c.path("loai_cau").asString();
    JsonNode ys = c.path("y");
    List<String> ids = values(ys, "id");
    List<String> choices = values(c.path("lua_chon"));
    Set<String> kinds = new HashSet<>();
    List<String> results = new ArrayList<>();
    for (JsonNode y : ys) {
      kinds.add(y.path("ket_qua").path("kieu").asString());
      results.add(y.path("ket_qua").path("gia_tri").asString());
    }
    switch (fmt) {
      case "TN" -> {
        if (!ids.equals(List.of("_"))
            || choices.size() != 4
            || new HashSet<>(choices).size() != 4
            || choices.stream().anyMatch(CauKhuon::blank)) {
          e.add(new Loi("R03", "TN cần 1 ý và 4 phương án khác nhau"));
        } else if (choices.stream().anyMatch(x -> LETTERED.matcher(x).find())) {
          e.add(new Loi("R03", "phương án không ghi chữ A. B. C. D."));
        }
        if (!kinds.equals(Set.of("lua-chon")) || !results.get(0).matches("[A-D]")) {
          e.add(new Loi("R03", "TN cần kết quả lua-chon A–D"));
        }
      }
      case "DS" -> {
        if (!ids.equals(List.of("a", "b", "c", "d"))
            || values(ys, "noi_dung").stream().anyMatch(CauKhuon::blank)
            || !choices.isEmpty()) {
          e.add(new Loi("R03", "DS cần 4 mệnh đề a–d, không có phương án"));
        }
        if (!kinds.equals(Set.of("dung-sai"))
            || results.stream().anyMatch(r -> !r.equals("Đ") && !r.equals("S"))) {
          e.add(new Loi("R03", "DS cần kết quả Đ hoặc S ở từng mệnh đề"));
        }
      }
      case "TLN" -> {
        if (!ids.equals(List.of("_"))
            || !choices.isEmpty()
            || !Set.of("so", "bieu-thuc").containsAll(kinds)) {
          e.add(new Loi("R03", "TLN cần 1 ý, kết quả là số hoặc biểu thức"));
        }
      }
      default -> {
        List<String> want =
            ids.equals(List.of("_"))
                ? ids
                : List.of("a", "b", "c", "d", "e", "f").subList(0, Math.min(ids.size(), 6));
        if (ids.isEmpty()
            || ids.size() > 6
            || !ids.equals(want)
            || !choices.isEmpty()
            || kinds.contains("lua-chon")
            || kinds.contains("dung-sai")) {
          e.add(new Loi("R03", "TL cần 1–6 ý theo thứ tự, không có phương án"));
        }
      }
    }
    for (JsonNode y : ys) {
      JsonNode k = y.path("ket_qua");
      if ("so".equals(k.path("kieu").asString())
          && !NUM.matcher(k.path("gia_tri").asString()).matches()) {
        e.add(
            new Loi(
                "R03", "ý " + y.path("id").asString() + ": kết quả kiểu số phải dạng 12 hoặc 1,5"));
      }
    }
  }

  private static void kiemMay(JsonNode c, List<Loi> e) {
    JsonNode km = c.path("kiem_may");
    List<String> names = values(km.path("diem"), "ten");
    boolean thieu = false;
    for (JsonNode p : km.path("diem")) {
      thieu |= p.path("toa_do").size() != 3;
    }
    if (names.size() != new HashSet<>(names).size() || thieu) {
      e.add(new Loi("R08", "điểm trùng tên hoặc không đủ 3 toạ độ"));
    }
    List<String> ids = values(c.path("y"), "id");
    for (JsonNode hq : km.path("hoi")) {
      if (!ids.contains(hq.path("y").asString()) || !names.containsAll(values(hq.path("diem")))) {
        e.add(
            new Loi(
                "R08", "mục hỏi " + hq.path("kieu").asString() + " trỏ tới ý hoặc điểm chưa khai"));
      }
    }
  }

  /** Bộ kiểm nhỏ cho đúng các từ khoá mà khuôn dùng ({@code schema_errors}). */
  private static List<String> schemaErrors(JsonNode v, JsonNode s, String path) {
    if (s.has("anyOf")) {
      for (JsonNode option : s.path("anyOf")) {
        if (schemaErrors(v, option, path).isEmpty()) {
          return List.of();
        }
      }
      return List.of(path + ": không khớp kiểu nào");
    }
    String t = s.path("type").asString("");
    boolean ok =
        switch (t) {
          case "string" -> v.isString();
          case "integer" -> v.isIntegralNumber();
          case "number" -> v.isNumber();
          case "array" -> v.isArray();
          case "object" -> v.isObject();
          case "null" -> v.isNull();
          case "" -> true;
          default -> throw new IllegalStateException("khuôn dùng kiểu lạ: " + t);
        };
    if (!ok) {
      return List.of(path + ": cần " + t);
    }
    List<String> out = new ArrayList<>();
    if (s.has("enum")) {
      boolean found = false;
      for (JsonNode option : s.path("enum")) {
        found |= option.equals(v);
      }
      if (!found) {
        out.add(path + ": giá trị lạ " + v);
      }
    }
    if (t.equals("object")) {
      JsonNode props = s.path("properties");
      for (JsonNode k : s.path("required")) {
        if (!v.has(k.asString())) {
          out.add(path + ": thiếu " + k.asString());
        }
      }
      v.properties().stream()
          .filter(p -> !props.has(p.getKey()))
          .forEach(p -> out.add(path + ": trường lạ " + p.getKey()));
      props.properties().stream()
          .filter(p -> v.has(p.getKey()))
          .forEach(p ->
              out.addAll(schemaErrors(v.get(p.getKey()), p.getValue(), path + "." + p.getKey())));
    }
    if (t.equals("array")) {
      for (int i = 0; i < v.size(); i++) {
        out.addAll(schemaErrors(v.get(i), s.path("items"), path + "[" + i + "]"));
      }
    }
    return out;
  }

  private List<String> unknown(List<String> labels) {
    return labels.stream().filter(x -> !x.isEmpty() && !codes.contains(x)).toList();
  }

  private static List<String> strings(JsonNode c) {
    List<String> out = new ArrayList<>();
    out.add(c.path("de").asString());
    out.addAll(values(c.path("lua_chon")));
    for (JsonNode y : c.path("y")) {
      out.add(y.path("noi_dung").asString());
      out.addAll(values(y.path("buoc")));
      out.add(y.path("ket_qua").path("cau_chot").asString());
    }
    return out;
  }

  private static boolean blank(String s) {
    return CauSoDapAn.strip(s).isEmpty();
  }

  /** Chữ của trường, "" khi null hoặc vắng. */
  private static String text(JsonNode n, String field) {
    JsonNode v = n.path(field);
    return v.isString() ? v.asString() : "";
  }

  private static List<String> values(JsonNode array) {
    List<String> out = new ArrayList<>();
    array.forEach(v -> out.add(v.asString()));
    return out;
  }

  private static List<String> values(JsonNode array, String field) {
    List<String> out = new ArrayList<>();
    array.forEach(v -> out.add(v.path(field).asString()));
    return out;
  }
}
