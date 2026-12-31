package vn.geo.server.exam.internal.service;

import java.math.BigDecimal;
import tools.jackson.databind.JsonNode;
import vn.geo.server.content.api.FigureMention;

/** Đề thư viện trong {@code exam_set} / {@code exam_variant}: nhận dạng và các số tính từ mã đề. */
final class LibraryPaper {

  /** Giá trị riêng của {@code matrix_code}: đề không lắp theo ma trận. */
  static final String MATRIX = "THU-VIEN";

  static final String CODE = "101";

  static final String MSG_02 = "Tổng điểm phải bằng 10.";
  static final String MSG_15 =
      "Còn %d câu đáp án do AI chưa kiểm. Đánh dấu \"Tôi đã kiểm đáp án\" rồi duyệt.";
  static final String MSG_41 =
      "Đề thư viện không thay câu tự động. Thầy cô bỏ câu rồi chọn câu khác.";
  static final String MSG_42 = "Bộ đề đã duyệt, không sửa được.";
  static final String MSG_43 = "Đề ngân hàng không sửa theo cách này. Thầy cô dùng \"Thay câu\".";

  private LibraryPaper() {}

  /** Số phiên bản của đề nháp (PO-141), nằm trong {@code params}; đề tạo trước khi có số là 1. */
  static int version(JsonNode params) {
    return params.path("version").asInt(1);
  }

  /** Câu có chữ chỉ vào hình (PO-142): tính lúc đọc, dùng chung cho đọc đề và giao bài. */
  static boolean needsFigure(JsonNode q) {
    return FigureMention.needsFigure(q.path("de_bai").asString(""))
        || q.path("phuong_an").properties().stream()
            .anyMatch(e -> FigureMention.needsFigure(e.getValue().asString("")))
        || q.path("y")
            .valueStream()
            .anyMatch(y -> FigureMention.needsFigure(y.path("menh_de").asString("")));
  }

  static BigDecimal total(JsonNode cau) {
    BigDecimal sum = BigDecimal.ZERO;
    for (JsonNode q : cau) {
      sum = sum.add(new BigDecimal(q.path("diem").asString()));
    }
    return sum;
  }

  /** Số câu đáp án AI thầy cô chưa đánh dấu đã kiểm. */
  static int uncheckedAi(JsonNode cau) {
    int n = 0;
    for (JsonNode q : cau) {
      if (q.path("dap_an_ai").asBoolean(false) && !q.has("da_kiem")) {
        n++;
      }
    }
    return n;
  }
}
