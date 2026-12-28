package vn.geo.server.content.internal.lego.service;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

/**
 * Nhãn theo lớp category (mã trong taxonomy.json): vừa là kết quả đọc câu, vừa là lựa chọn đang giữ
 * của một phiên. Lớp chưa biết là null; {@code e} (dữ kiện thêm), {@code k} (số đo đã cho) rỗng.
 */
@JsonInclude(JsonInclude.Include.NON_EMPTY)
public record LegoLabels(
    @JsonProperty("M") String m,
    @JsonProperty("H") String h,
    @JsonProperty("D") String d,
    @JsonProperty("Q") String q,
    @JsonProperty("E") List<String> e,
    @JsonProperty("K") List<String> k,
    @JsonProperty("A") String a,
    @JsonProperty("C") String c,
    @JsonProperty("O") String o,
    @JsonProperty("P") String p,
    @JsonProperty("G") String g) {

  public LegoLabels {
    e = e == null ? List.of() : List.copyOf(e);
    k = k == null ? List.of() : List.copyOf(k);
  }

  /** Mã của một lớp đơn trị (M H D Q A C O P G). G là lớp lọc theo lớp 11 / 12 (PO-110). */
  public String get(String layer) {
    return switch (layer) {
      case "M" -> m;
      case "H" -> h;
      case "D" -> d;
      case "Q" -> q;
      case "A" -> a;
      case "C" -> c;
      case "O" -> o;
      case "P" -> p;
      case "G" -> g;
      default -> throw new IllegalArgumentException("lớp " + layer);
    };
  }
}
