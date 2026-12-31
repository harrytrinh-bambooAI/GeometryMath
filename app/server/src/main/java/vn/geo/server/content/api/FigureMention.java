package vn.geo.server.content.api;

import java.util.regex.Pattern;

/**
 * Chữ đề có chỉ vào hình không (bản 1 không phát được hình). MỘT luật cho cả hai chỗ: lọc thư viện
 * lúc nạp kho (L1) và chặn lúc giao đề (HAS_FIGURE), để câu qua lọc thì giao được. Ngoại lệ "hình
 * nào trong các hình sau": phương án là tên hình, không có hình nào để xem.
 */
public final class FigureMention {

  private static final Pattern FIGURE =
      Pattern.compile(
          "\\\\includegraphics|\\\\begin\\{tikzpicture}|<svg|<img|!\\["
              + "|hình (vẽ|bên|dưới|trên)|(?<!hình nào trong các )hình sau"
              // Minh hoạ (PO-142, PO-151): "hình minh hoạ cho …" thì dùng được
              + "|hình (ảnh )?minh (hoạ|họa) sơ đồ"
              + "|\\(\\s*((xem\\s+)?hình\\s+(ảnh\\s+)?minh\\s+(hoạ|họa)|xem\\s+hình)\\s*\\)"
              + "|(?<!\\p{L})(xem|quan sát|như|theo)\\s+((trong|ở)\\s+)?hình\\s+(ảnh\\s+)?minh\\s+(hoạ|họa)"
              // trỏ số hình (PO-151): "(Hình 77)", "trong Hình 9", "Hình 2.53 minh hoạ"
              + "|\\(\\s*(xem\\s+)?hình\\s*\\d"
              + "|(?<!\\p{L})(xem|quan sát|như|trong|ở|theo)\\s+(các\\s+)?hình\\s*\\d"
              + "|hình\\s*\\d+(\\.\\d+)*\\s+(minh (hoạ|họa)|mô tả|mô phỏng)",
          Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

  private FigureMention() {}

  public static boolean needsFigure(String text) {
    return FIGURE.matcher(text).find();
  }
}
