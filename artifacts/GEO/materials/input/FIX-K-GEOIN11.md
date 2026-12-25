Phiên bản: v1.00 · 2026-12-25

# FIX K-GEOIN11 · (BA) Kane

## Hình lop11c7 (12 mục `has_figure` true, thiếu tệp)
- Cắt mới 6 (hình của đề): cdqhvgtk-p271-c26chol (trang 272), p354-c12, p376-c36choh, kddtt4-p402-c49chok, kpnlq1-p562-c17chok, qhvgtkgp-p105-c35choh.
- Đặt `has_figure: false` 6 (đề không có hình, hình chỉ ở lời giải): cdqhvgtk-p113-c4choh, p12-c12choh, p131-c30chot, p514-c53tht, kddtt4-p110-c14choh, p137-c8chot.

## Hình lop11
- Khôi phục hoặc cắt mới 3: lop11-122 (hình lều, có H là trung điểm BC), lop11-196 (hình hộp giữa đề và phương án), lop11-295 (đề ghi "Hình 11").
- Cắt gọn 2 tệp dính chữ: lop11-038, lop11-211. Không bỏ hình nào đang có.
- Soát 50 hình K-GEOIN7 đã gỡ (xem trang nguồn): 2 là hình của đề (122, 196), 48 giữ gỡ.

## Cờ đáp án nguồn (`note`, không sửa `answer`)
- oxyz-081: a² = 120 (đã tính lại).
- oxyz-064: ≈ 6,5 (theo AUDIT vòng 2).
- lop11c7-cdtnmchc-p8-vd5cho: V = 32π/3, không có trong phương án (theo AUDIT vòng 2).
- lop11-028: ý c) a√6/3 (theo AUDIT vòng 2).
- oxyz-033: sửa "điêm" thành "điểm".

## Kiểm
- `check_input.py`: exit 0, "lỗi: 0".
- lop11 (288), lop11c7 (284), oxyz (122): 0 mục `has_figure` true thiếu `figure_file`; mọi `figure_file` đều tồn tại.

## Lịch sử
- v1.00 · 2026-12-25 · tạo · (BA) Kane
