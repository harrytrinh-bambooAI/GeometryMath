package vn.geo.server.exam.api;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Cổng đọc đề đã duyệt cho module quiz (K-GEOEX10). Kết quả CÓ ĐÁP ÁN: chỉ dùng phía máy chủ. Gọi
 * trong ngữ cảnh đã xác thực của giáo viên chủ bộ đề.
 */
public interface ExamPaperQuery {

  /**
   * Loại câu trong mã đề. Thêm giá trị mới thì mọi {@code switch} dùng nó phải khai thêm (không có
   * {@code default}), nếu không sẽ lỗi biên dịch.
   */
  enum Kind {
    TN4,
    DUNG_SAI,
    TRA_LOI_NGAN,
    TU_LUAN
  }

  /** Một ý đúng / sai. */
  record Statement(String key, String text, boolean correct) {}

  /**
   * @param options phương án A–D (chỉ {@code TN4})
   * @param statements các ý (chỉ {@code DUNG_SAI})
   * @param answer chữ phương án đúng hoặc đáp số (rỗng với đúng / sai và tự luận)
   * @param needsFigure câu nhắc hoặc nhúng hình: bản 1 không phát được
   * @param solution lời giải chép lúc tạo đề; null khi không có (đề ngân hàng luôn null)
   * @param solutionSource {@code document} | {@code ai}, đi cùng {@code solution}
   * @param aiAnswer true khi đáp án của câu do AI giải; còn lại null
   */
  record Question(
      int number,
      Kind kind,
      BigDecimal points,
      String stem,
      Map<String, String> options,
      List<Statement> statements,
      String answer,
      boolean needsFigure,
      String solution,
      String solutionSource,
      Boolean aiAnswer) {}

  record Paper(String name, String examCode, int minutes, List<Question> questions) {}

  /**
   * Đề của một mã trong bộ đề đã duyệt. {@code examCode} rỗng: lấy mã duy nhất. Ném {@code
   * NOT_FOUND} khi bộ đề không thuộc giáo viên hiện tại, {@code CONFLICT} khi chưa duyệt, {@code
   * VALIDATION_FAILED} khi mã đề không có hoặc phải chọn.
   */
  Paper approvedPaper(UUID examSetId, String examCode);
}
