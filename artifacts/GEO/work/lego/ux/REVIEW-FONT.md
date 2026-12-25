# Soát phông chữ tiếng Việt, theme C "Giấy kẻ ô" (K-GEOUX18)

Phiên bản: v1.00 · 2026-12-25 · (Designer) Dom

**Kết luận: Đạt có điều kiện.** Chữ giao diện, tiêu đề, toán: **Be Vietnam Pro**. Mã / số đều cột: JetBrains Mono (như cũ). Điều kiện: cập nhật ca e2e theme đang đòi Bad Script (mục 5, dòng 1).

Vì sao chốt: đủ 134/134 chữ có dấu ở mọi độ đậm; đọc rõ ở 12–14 px; đúng phông mà `Design/styles/STYLES.md` ghi cho theme C (dòng 26). Không thêm phông viết tay: chất "vở học sinh" đã nằm ở nền giấy ô li, bo góc và xanh mực.

## 1. Kiểm dấu tiếng Việt bằng máy

Lệnh (chạy từ gốc worktree, tham số là thư mục e2e đã cài Playwright):

```
node artifacts/GEO/work/lego/ux/font-shots/check-vn-font.mjs /Users/harry/IdeaProjects/GeometryMathSupport/app/e2e
```

Cách đo: Chromium không cửa sổ, nạp đúng link phông trong `app/web/index.html`, mỗi chữ một ô, hỏi trình duyệt phông nào thực sự vẽ (CDP `CSS.getPlatformFontsForNode`). Cỡ 12, 14, 15, 16, 17, 22, 26, 34 px. Nhật ký: `font-shots/check-vn-font.log`.

| Phông | 400 | 500 | 600 | 700 | 800 |
|---|---|---|---|---|---|
| Be Vietnam Pro (có mạng) | 134/134 | 134/134 | 134/134 | 134/134 | 134/134 |
| JetBrains Mono (có mạng) | 134/134 | 134/134 | (app không nạp) | 134/134 | (app không nạp) |
| Mất mạng: phông hệ thống macOS (.SF NS) | 134 đọc được | 134 đọc được | 134 đọc được | 134 đọc được | 134 đọc được |

**Ca mất mạng** (chặn `fonts.googleapis.com`, `fonts.gstatic.com`): mọi chữ rơi về phông hệ thống (0/134 bằng Be Vietnam Pro, đúng như mong đợi), đủ dấu, 8 màn ở 1440 và 390 px không tràn ngang, không vỡ bố cục (ảnh `*-matmang-*`). Chỉ đo trên macOS; Windows (Segoe UI) và Android (Roboto) chưa đo trên máy thật.

**Dấu có bị cắt không:** dấu chồng chữ hoa (Ẳ, Ẫ) của Be Vietnam Pro nhô lên khỏi hộp dòng tối đa khoảng 2 px ở cỡ 14 px, 3 px ở cỡ 22 px (line-height 1.45 hoặc `normal`). Đo trên CSS app (`font-shots/dau-hop-chu.log`, ảnh `font-shots/dau-nut-chip-rail-tieude.png`):

| Chỗ | Nét vượt hộp dòng | Chỗ trống phía trên | Kết quả |
|---|---|---|---|
| Nút 44 px, 14/700 | 3,1 px | 13 px | không cắt |
| Chip 30 px, 14/700 | 2,0 px | 4 px | không cắt |
| Nhãn rail 12/600 | 1,4 px | 9 px | không cắt |
| Tiêu đề 22/700 | 3,0 px | 0 px (không đặt `overflow`) | không cắt; đừng thêm `overflow: hidden` mà không có đệm trên |

Ảnh đã xem: nút, chip, tiêu đề, nhãn đủ dấu.

## 2. Phát hiện theo màn (trước / sau)

Ảnh ở `font-shots/<màn>-<truoc|sau|matmang>-<1440|390>.png`; "trước" là ép lại `--font` cũ bằng CSS. 8 màn: `dang-nhap`, `soan-de-trong`, `soan-de-nhan`, `soan-de-menu`, `cai-dat`, `kho-de`, `theo-doi`, `theo-doi-lop`. API giả lập. Máy đo không thấy tràn ngang trang, nhãn rail xuống dòng, hay nút / chip bị gãy dòng ở màn nào.

| # | Màn | Mức | Phát hiện | Cách sửa (chưa sửa, ngoài phạm vi) |
|---|---|---|---|---|
| F1 | Mọi màn | Tốt | Số liệu, tên lớp, chip, nút, nhãn rail đọc rõ hơn hẳn chữ viết tay (rõ nhất ở `theo-doi-lop`, `kho-de`) | Không |
| F2 | Mọi màn giáo viên | Vừa | Thứ bậc tiêu đề lộn: nhãn vùng "Giáo viên" 24 px to hơn hoặc bằng tên màn ("Soạn đề" 22, "Kho đề" 24, "Theo dõi lớp" 24, "Theo dõi" 32). Có từ trước, nay lộ rõ hơn | Trong `base.css` / `AreaLayout`: nhãn vùng 16 px / 600 màu `--muted`; mọi h1 trang 24 px / 700. Không có token cỡ tiêu đề nên không chỉnh được trong `tokens.css` |
| F3 | `theo-doi-lop` | Vừa | Nút "1 câu" … "4 câu" (`button.chip`) vẽ bằng Arial (có từ trước) | `.chip { font-family: inherit }` trong `base.css` |
| F4 | Rail 390 px | Nhẹ | Phông mới rộng hơn: dải rail dài 1651 px so với 1542 px (+7 %); số mục hiện trọn vẫn là 6, mục kế chỉ còn ló một mép nên khó đoán là cuộn được | Thêm mờ mép phải hoặc giảm bề rộng mục rail trên điện thoại |
| F5 | `soan-de-*` 390 px | Nhẹ | Nút "Ra đề mới" xuống hàng riêng dưới hai chip (trước nằm cùng hàng) | Chấp nhận, hoặc thu khoảng cách hàng chip |
| F6 | `kho-de` | Nhẹ | Thân đề và dòng đếm đậm 600 nên nặng mắt (CSS `e5.css`, có từ trước) | `.e5-statement` và `.e5-summary` về 400 |
| F7 | `theo-doi-lop` 390 px | Nhẹ | Bảng phải cuộn ngang, cột tên gãy 3–4 dòng (có từ trước, cả ảnh trước cũng vậy) | Thẻ hoá dòng trên điện thoại |
| F8 | Bài giảng (chưa chụp) | Nhẹ | `lecture.css` dùng chữ nghiêng nhưng link không nạp bản nghiêng Be Vietnam Pro, trình duyệt tự nghiêng giả | Thêm trục `ital` vào link nếu dùng nhiều |

## 3. Đã sửa

| Tệp | Thay đổi | Lý do |
|---|---|---|
| `app/web/index.html` | Bỏ `family=Bad+Script` khỏi link phông, thêm chú thích | Không token nào còn dùng, đỡ một lần tải |
| `app/web/src/styles/tokens.css` | Không sửa thêm (giữ nguyên commit 0733a42) | `--font`, `--fs*` đạt |

Kiểm sau sửa: `npm run typecheck` và `npm run lint` trong `app/web` đều exit 0. Không chạy test và build trọn bộ (theo brief).

## 4. Phong cách

Theme C vẫn ra chất vở toán: nền ô li, giấy kem, xanh mực, bo 10–14 px, nút 44 px. Be Vietnam Pro là phông không chân do người Việt thiết kế, dấu gọn và rõ, hợp cả giáo viên lẫn học sinh. Đánh đổi: bớt cảm giác "viết tay". Nếu sau này muốn lấy lại một chút, chỉ nên dùng cho một lời chào ở trang chủ và phải qua cùng script kiểm dấu; không dùng cho nhãn, nút, số.

## 5. Chỗ khác còn phụ thuộc phông cũ (liệt kê, không sửa)

1. `app/e2e/tests/theme/theme.ui.spec.ts`: dòng 143 (chú thích), 171–175 (nạp Bad Script), 176 và 192 (đòi `body`, `.e5-detail-head h2` là Bad Script). Dòng 176, 192 sẽ đỏ; đổi thành `Be Vietnam Pro`. Phụ trách: Dev FE hoặc Tester.
2. Chú thích "theme chữ tay" còn lại: `styles/base.css:284`, `features/e1/e1.css:74`, `e3/e3.css:14`, `e5/e5.css:47`, `s2e1/s2e1.css:29` (CSS vẫn đúng, chỉ lời cũ).
3. Mock `artifacts/GEO/work/lego/ux/mock/`: `index.html:234` (`--font` còn Bad Script), `README.md:65`, `vendor/ui-fonts/fonts.css`.
4. `artifacts/GEO/work/lego/ux/REVIEW-DOM.md`: DQ-LEGO-08 (chữ viết tay) nay đóng được.
5. `app/Design/styles/index.html:47` (nhắc "nền và chữ tay"), nếu còn dùng làm tài liệu.

## 6. Chưa soát được (cần máy chủ và dữ liệu thật)

Màn học sinh (bài của em, làm bài, tự học, bài luyện); chi tiết đề, giao bài, xem trước; hình 3D và nhãn hình; bài giảng và trình chiếu; soát lời giải, chỉnh nháp, nhập tệp; xuất đề / bản in; kết quả lớp, bộ bài, thông báo. Chưa thử iPad / iPhone thật và Windows. Trạng thái tải ảnh, lưu đề của Soạn đề đang được Dev FE sửa dở nên chưa soát.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Bản đầu: kiểm 134 chữ có dấu, ca mất mạng, 8 màn trước / sau, bỏ Bad Script khỏi link | (Designer) Dom |
