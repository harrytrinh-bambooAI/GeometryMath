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
              // "minh hoạ sơ đồ" và cụm trong ngoặc; "hình minh hoạ cho …" thì dùng được (PO-142)
              + "|hình (ảnh )?minh (hoạ|họa) sơ đồ|\\(\\s*hình (ảnh )?minh (hoạ|họa)\\s*\\)",
          Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

  private FigureMention() {}

  public static boolean needsFigure(String text) {
    return FIGURE.matcher(text).find();
  }
}
