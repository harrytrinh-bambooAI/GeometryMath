package vn.geo.server.aigateway.internal;

import java.net.http.HttpTimeoutException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * Đáp mẫu GIẢ LẬP (D-GEO-047) cho hai việc {@code soan_cau}, {@code cham_cau}. Không gọi AI thật.
 * Câu mẫu theo phiếu (loại câu, số ý, lớp, vị trí phương án đúng), chỉ có hai hình: chóp đáy tam
 * giác cân (đáy {@code D.TG.CAN}) và chóp đáy hình vuông, SA ⊥ đáy, SA = a.
 *
 * <p>Kịch bản {@code cau:*} theo {@code aigen/TEST-CAU-V1.md} mục 4; cổng AI nối thêm {@code #n} là
 * số thứ tự lượt gọi của việc đó kể từ lúc đặt kịch bản.
 */
final class MockCauReplies {

  /** Bài kho dùng cho {@code cau:trung}: chép nguyên đề bài {@code ck5-v34}. */
  static final String TRUNG_KHO =
      "Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác cân tại $A$ với $AB=a$ và"
          + " $\\widehat{BAC}=120^\\circ$, $\\widehat{SBA}=\\widehat{SCA}=90^\\circ$. Biết góc giữa"
          + " $SB$ và mặt đáy $(ABC)$ bằng $60^\\circ$, thể tích khối chóp $S.ABC$ bằng";

  private static final String ISO =
      "Trong mô hình kiểm thử, cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác cân tại $A$,"
          + " $AB = AC = a$, $\\widehat{BAC} = 120^\\circ$, $SA\\perp(ABC)$, $SA = a$.";
  private static final String SQUARE =
      "Trong mô hình kiểm thử, cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$,"
          + " $SA\\perp(ABCD)$, $SA = a$.";
  // khối tròn xoay: để ca chọn thẻ hình trụ / nón ra được nháp; không có phép máy tính lại
  private static final Map<String, String> ROUND =
      Map.of(
          "H.TRU",
          "Trong mô hình kiểm thử, cho hình trụ có bán kính đáy $a$, chiều cao $a$.",
          "H.NON",
          "Trong mô hình kiểm thử, cho hình nón có bán kính đáy $a$, chiều cao $a$.");
  private static final String ISO_VOLUME = "$\\dfrac{a^3\\sqrt{3}}{12}$";
  private static final String SQUARE_VOLUME = "$\\dfrac{a^3}{3}$";
  private static final List<String> WRONG = List.of("$\\dfrac{a^3}{2}$", "$a^3$", "$2a^3$");
  private static final String ROOT2 = "a\\sqrt{2}";
  // bằng a√2 nhưng dài hơn 100 ký tự: ô đáp số không chứa nổi (TC-CAU-49)
  private static final String LONG_ROOT2 = ROOT2 + " + a - a".repeat(13);
  private static final List<String> TRUTH = List.of("Đ", "S", "Đ", "S");
  private static final Pattern PART = Pattern.compile("(?m)^([a-f])\\) ");

  private enum Soan {
    GOOD,
    SAI_MAY,
    KHONG_MAY,
    CHUA_CHAC,
    TRUNG,
    HONG,
    SAI_DAY,
    TU_CHOI,
    LOI,
    HET_GIO
  }

  /** Kịch bản soạn: lần gọi thứ n lấy phần tử n, hết danh sách thì lấy phần tử cuối. */
  private static final Map<String, List<Soan>> SOAN =
      Map.ofEntries(
          Map.entry("cau:khong-may", List.of(Soan.KHONG_MAY)),
          Map.entry("cau:sai-may", List.of(Soan.SAI_MAY)),
          Map.entry("cau:sai-may-lech", List.of(Soan.SAI_MAY)),
          Map.entry("cau:sai-may-cham-loi", List.of(Soan.SAI_MAY)),
          Map.entry("cau:sai-may-roi-hong", List.of(Soan.SAI_MAY, Soan.HONG)),
          Map.entry("cau:sai-may-roi-loi", List.of(Soan.SAI_MAY, Soan.LOI)),
          Map.entry("cau:sai-may-roi-het-gio", List.of(Soan.SAI_MAY, Soan.HET_GIO)),
          Map.entry("cau:trung", List.of(Soan.TRUNG)),
          Map.entry("cau:chua-chac", List.of(Soan.CHUA_CHAC)),
          Map.entry("cau:hong-khuon", List.of(Soan.HONG)),
          Map.entry("cau:hong-khuon-1", List.of(Soan.HONG, Soan.GOOD)),
          Map.entry("cau:sai-day", List.of(Soan.SAI_DAY)),
          Map.entry("cau:sai-day-1", List.of(Soan.SAI_DAY, Soan.GOOD)),
          Map.entry("cau:sai-day-roi-hong", List.of(Soan.SAI_DAY, Soan.HONG)),
          Map.entry("cau:sai-day-roi-loi", List.of(Soan.SAI_DAY, Soan.LOI)),
          Map.entry("cau:hong-roi-sai-day", List.of(Soan.HONG, Soan.SAI_DAY)),
          Map.entry("cau:tu-choi", List.of(Soan.TU_CHOI)),
          Map.entry("cau:tu-choi-1", List.of(Soan.TU_CHOI, Soan.GOOD)),
          Map.entry("cau:tu-choi-roi-hong", List.of(Soan.TU_CHOI, Soan.HONG)),
          Map.entry("cau:tu-choi-roi-sai-day", List.of(Soan.TU_CHOI, Soan.SAI_DAY)));

  private final JsonMapper mapper;

  MockCauReplies(JsonMapper mapper) {
    this.mapper = mapper;
  }

  static boolean handles(String task) {
    return CauLenh.SOAN_TASK.equals(task) || CauLenh.CHAM_TASK.equals(task);
  }

  String reply(String task, String prompt, String scenario) throws HttpTimeoutException {
    String name = "";
    int n = 1;
    if (scenario != null && scenario.startsWith("cau:")) {
      int at = scenario.lastIndexOf('#');
      name = scenario.substring(0, at);
      n = Integer.parseInt(scenario.substring(at + 1));
    }
    return CauLenh.SOAN_TASK.equals(task) ? soan(prompt, name, n) : cham(prompt, name, n);
  }

  private String soan(String prompt, String name, int n) throws HttpTimeoutException {
    List<Soan> plan = SOAN.getOrDefault(name, List.of(Soan.GOOD));
    Soan kind = plan.get(Math.min(n, plan.size()) - 1);
    switch (kind) {
      case HONG -> {
        return "{}";
      }
      case TU_CHOI -> throw new IllegalStateException("nhà cung cấp giả lập: bị từ chối (refusal)");
      case LOI -> throw new IllegalStateException("nhà cung cấp giả lập: lỗi gọi");
      case HET_GIO -> throw new HttpTimeoutException("nhà cung cấp giả lập: quá giờ");
      default -> {
        // ra một câu
      }
    }
    JsonNode phieu =
        mapper.readTree(
            prompt.substring(prompt.indexOf("<phieu>\n") + 8, prompt.indexOf("\n</phieu>")));
    String d = phieu.path("dang").path("D").asString("");
    String h = phieu.path("dang").path("H").asString("");
    boolean iso =
        "D.TG.CAN".equals(d)
            || !d.startsWith("D.TUG") && (h.equals("H.CHOP.TG") || h.equals("H.TUDIEN"));
    if (kind == Soan.SAI_DAY) {
      iso = !iso;
    }
    if (h.length() >= 5 && ROUND.containsKey(h.substring(0, 5))) {
      iso = false; // người chấm giả lập chọn phương án theo chữ đề, đề tròn xoay không nêu tam giác
      // cân
    }
    ObjectNode out = cau(phieu, iso, kind, name);
    if (name.equals("cau:dat-chua-chac")) {
      out.withArray("chua_chac").add("Số đo góc lấy theo độ.").add("Đơn vị độ dài là a.");
    }
    return mapper.writeValueAsString(out);
  }

  private ObjectNode cau(JsonNode phieu, boolean iso, Soan kind, String name) {
    // đáp án còn chữ a mà đơn vị không phải a: máy tính lại được số, không so được đáp án
    boolean khongSo = name.equals("cau:khong-so-duoc");
    String loai = phieu.path("loai_cau").asString();
    String h = phieu.path("dang").path("H").asString("");
    String round = h.length() < 5 ? null : ROUND.get(h.substring(0, 5));
    String base = round != null ? round : iso ? ISO : SQUARE;
    ObjectNode out = mapper.createObjectNode();
    out.put("khuon", "cau.v1").put("loai_cau", loai).put("lop", phieu.path("lop").asInt());
    ArrayNode ys = out.putArray("y");
    ArrayNode choices = out.putArray("lua_chon");
    ObjectNode bai = out.putObject("nhan_bai");
    for (String f : List.of("M", "H", "D", "Q")) {
      bai.set(f, phieu.path("dang").path(f));
    }
    bai.set("K", phieu.path("du_kien"));
    bai.putArray("E");
    bai.putArray("X");
    ObjectNode may = out.putObject("kiem_may");
    may.put("don_vi", khongSo ? "so" : "a");
    points(may.putArray("diem"), iso, kind == Soan.SAI_MAY || kind == Soan.CHUA_CHAC ? 2 : 1);
    ArrayNode hoi = may.putArray("hoi");
    ArrayNode unsure = out.putArray("chua_chac");
    if (kind == Soan.CHUA_CHAC) {
      unsure
          .add("Số đo góc lấy theo độ.")
          .add("Đơn vị độ dài là a.")
          .add("Hình chiếu của S là điểm A.")
          .add("Mục thứ tư không được hiện.");
    }
    JsonNode asked = phieu.path("y");
    switch (loai) {
      case "TN" -> {
        out.put("de", base + " Thể tích của khối chóp đã cho bằng");
        int at = "ABCD".indexOf(phieu.path("vi_tri_dung").asString("A"));
        List<String> options = new ArrayList<>(WRONG);
        options.add(at, iso ? ISO_VOLUME : SQUARE_VOLUME);
        options.forEach(choices::add);
        y(ys, asked.path(0), "_", "", "lua-chon", String.valueOf("ABCD".charAt(at)));
        ArrayNode through =
            hoi(hoi, "_", "the_tich_chop", iso ? 0.1443376 : 0.3333333).add("S").add("A");
        through.add("B").add("C");
        if (!iso) {
          through.add("D");
        }
      }
      case "TLN" -> {
        if (khongSo) {
          out.put("de", base + " Tính độ dài đoạn thẳng $SB$ theo $a$.");
          y(ys, asked.path(0), "_", "", "bieu-thuc", ROOT2);
          hoi(hoi, "_", "do_dai", 1.4142136).add("S").add("B");
        } else {
          out.put("de", base + " Tính số đo (độ) của góc giữa đường thẳng $SB$ và mặt đáy.");
          y(ys, asked.path(0), "_", "", "so", "45");
          hoi(hoi, "_", "goc_3_diem", 45).add("S").add("B").add("A");
        }
      }
      case "DS" -> {
        out.put("de", base + " Xét tính đúng sai của các mệnh đề sau.");
        List<String> claims =
            List.of(
                "Đường thẳng $SA$ vuông góc với mặt đáy.",
                "Độ dài đoạn thẳng $SB$ bằng $2a$.",
                "Góc giữa đường thẳng $SB$ và mặt đáy bằng $45^\\circ$.",
                "Thể tích của khối chóp bằng $a^3$.");
        for (int i = 0; i < 4; i++) {
          String id = String.valueOf((char) ('a' + i));
          y(ys, asked.path(i), id, claims.get(i), "dung-sai", TRUTH.get(i));
        }
        hoi(hoi, "b", "do_dai", 1.4142136).add("S").add("B");
        hoi(hoi, "c", "goc_3_diem", 45).add("S").add("B").add("A");
      }
      default -> {
        out.put("de", base);
        int count = asked.size();
        for (int i = 0; i < count; i++) {
          String id = count == 1 ? "_" : String.valueOf((char) ('a' + i));
          String text = count == 1 ? "" : "Tính độ dài đoạn thẳng $SB$ theo cách " + (i + 1) + ".";
          String value = name.equals("cau:dap-an-dai") ? LONG_ROOT2 : ROOT2;
          y(ys, asked.path(i), id, text, "bieu-thuc", value);
        }
      }
    }
    if (kind == Soan.TRUNG) {
      out.put("de", TRUNG_KHO);
      hoi.removeAll();
    } else if (kind == Soan.KHONG_MAY || round != null) {
      hoi.removeAll();
    }
    return out;
  }

  private static void y(
      ArrayNode ys, JsonNode asked, String id, String text, String kind, String value) {
    ObjectNode y = ys.addObject().put("id", id).put("noi_dung", text);
    ObjectNode labels = y.putObject("nhan");
    for (String f : List.of("A", "C", "O", "P")) {
      labels.set(f, asked.path(f));
    }
    y.putArray("buoc")
        .add("Tam giác $SAB$ vuông tại $A$ nên $SB = a\\sqrt{2}$.")
        .add("Tính theo công thức của khối chóp.");
    y.putObject("ket_qua")
        .put("kieu", kind)
        .put("gia_tri", value)
        .put("cau_chot", "Vậy kết quả là " + value + ".");
  }

  private static ArrayNode hoi(ArrayNode hoi, String y, String kind, double value) {
    return hoi.addObject().put("y", y).put("kieu", kind).put("gia_tri", value).putArray("diem");
  }

  private static void points(ArrayNode out, boolean iso, double apex) {
    point(out, "A", 0, 0, 0);
    point(out, "B", 1, 0, 0);
    if (iso) {
      point(out, "C", -0.5, 0.8660254, 0);
    } else {
      point(out, "C", 1, 1, 0);
      point(out, "D", 0, 1, 0);
    }
    point(out, "S", 0, 0, apex);
  }

  private static void point(ArrayNode out, String name, double x, double y, double z) {
    out.addObject().put("ten", name).putArray("toa_do").add(x).add(y).add(z);
  }

  private String cham(String prompt, String name, int n) {
    boolean chamHongRoiLech = name.equals("cau:cham-hong-roi-lech");
    if (chamHongRoiLech && n == 1) {
      return "{}";
    }
    if (name.equals("cau:cham-loi") || name.equals("cau:sai-may-cham-loi")) {
      throw new IllegalStateException("nhà cung cấp giả lập: lượt chấm lỗi");
    }
    boolean wrong =
        name.equals("cau:lech")
            || name.equals("cau:sai-may-lech")
            || chamHongRoiLech
            || name.equals("cau:lech-1") && n == 1;
    boolean wrongB = name.equals("cau:lech-b");
    String loai = prompt.substring(prompt.indexOf("Loại câu: ") + 10).split(" ")[0];
    ObjectNode out = mapper.createObjectNode().put("khuon", "cham.v1");
    ArrayNode ys = out.putArray("y");
    ArrayNode chosen = out.putArray("phuong_an_dung");
    switch (loai) {
      case "TN" -> {
        String right = prompt.contains("tam giác cân") ? ISO_VOLUME : SQUARE_VOLUME;
        String letter =
            prompt
                .lines()
                .filter(l -> l.endsWith(". " + right))
                .map(l -> l.substring(0, 1))
                .findFirst()
                .orElse("A");
        if (wrong) {
          letter = "A".equals(letter) ? "B" : "A";
        }
        solved(ys, "_", letter);
        chosen.add(letter);
      }
      case "TLN" -> solved(ys, "_", wrong ? "30" : name.equals("cau:khong-so-duoc") ? ROOT2 : "45");
      case "DS" -> {
        for (int i = 0; i < 4; i++) {
          String value = TRUTH.get(i);
          if (wrong || wrongB && i == 1 || name.equals("cau:lech-ab") && i < 2) {
            value = "Đ".equals(value) ? "S" : "Đ";
          }
          solved(ys, String.valueOf((char) ('a' + i)), value);
        }
      }
      default -> {
        List<String> ids = PART.matcher(prompt).results().map(m -> m.group(1)).toList();
        String right = name.equals("cau:dap-an-dai") ? LONG_ROOT2 : ROOT2;
        (ids.isEmpty() ? List.of("_") : ids).forEach(id -> solved(ys, id, wrong ? "a" : right));
      }
    }
    ObjectNode bai = out.putObject("nhan_bai").put("M", "M.KHOI");
    bai.putNull("H").putNull("D").putNull("Q");
    bai.putArray("K");
    bai.putArray("E");
    bai.putArray("X");
    String flag =
        switch (name) {
          case "cau:co-thieu" -> "de-thieu-du-kien";
          case "cau:co-mau-thuan" -> "de-mau-thuan";
          case "cau:co-nhieu" -> "nhieu-dap-an";
          case "cau:co-lam-tron" -> "phu-thuoc-lam-tron";
          default -> "khong";
        };
    out.putObject("co").put("ma", flag).put("ly_do", "");
    out.putArray("chua_chac");
    return mapper.writeValueAsString(out);
  }

  private static void solved(ArrayNode ys, String id, String value) {
    ObjectNode y = ys.addObject().put("id", id);
    ObjectNode labels = y.putObject("nhan").put("A", "A.TINH").put("C", "C.TT.KHOI");
    labels.putNull("O");
    labels.putArray("P");
    y.putArray("buoc").add("Giải độc lập (giả lập).");
    y.putObject("ket_qua").put("kieu", "so").put("gia_tri", value).put("cau_chot", "");
  }
}
