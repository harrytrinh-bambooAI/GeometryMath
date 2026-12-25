# Soạn đề bằng chat — bản UI đề xuất (mockup tĩnh)
Phiên bản: v1.01 · 2026-12-25 · (Dev FE) Will · thẻ K-GEOUX8 · sửa theo `../REVIEW-DOM.md` v1.00, chờ (Designer) Dom xem lại

Mở `index.html?s=<mã>` (không cần máy chủ). Chụp và tự kiểm: `node shoot.mjs` (headless). Ảnh ở `shots/`, tên `s<mã số>-<bề rộng>.png` hoặc `<mã chữ>-<bề rộng>.png`; 27 trạng thái × 1440 / 1024 / 390 = 81 ảnh.

`shoot.mjs` kiểm ở từng ảnh, cả khi mở hết khối thu gọn và khi đang gõ: đúng một `.btn-primary` đang hiện; nút / liên kết / summary cao ≥ 44 px; không chữ hay công thức bị cắt, không tràn ngang (bỏ qua thanh điều hướng dưới ở điện thoại, cuộn ngang có chủ ý như app); không lỗi console, LaTeX trần, icon thiếu glyph. Kiểm thêm bốn hành vi: ô vàng chặn "Đúng, tìm bài"; Esc đóng menu thẻ; "Dùng câu ví dụ" chỉ điền ô; "Nhận" về s5b.

## Trạng thái và mã
| Mã | Trạng thái |
|---|---|
| 1 | Mở màn: gõ, tải ảnh, chọn tầng; liên kết "Dán chữ / nạp tệp" |
| 2 | "Tôi hiểu là" + hỏi một câu |
| 3 | Khớp đủ |
| 4 | Không khớp đủ, có "Xem lời giải từng bước" |
| 5 | Đề xuất chờ Nhận / Bác (lời giải mới nằm trong thẻ đề xuất) |
| 5b | Bản nháp chờ chốt, nút "Chốt đề" |
| 6 | Ảnh đề, ô chưa chắc sửa / xác nhận được |
| 7 | Đã chốt, dạng mới |
| p1 / p2 | Đang xử lý: AI soạn / đọc ảnh (quá 20 giây có "Dừng") |
| e1 / e2 / e3 | Lỗi: AI / mất mạng / lưu |
| e4 | Không nhận ra hình |
| e5 / e6 / e7 | Ảnh mờ / quá cỡ hoặc sai định dạng (chặn trước khi gửi) / không phải đề |
| c1 | "Cần xem lại" (máy không kiểm được), vẫn chốt được |
| r1 / r2 / r3 | Từ chối ghép mâu thuẫn / "Vẫn bỏ, Giữ lại" / từ chối phá thứ tự tiền đề |
| m1 / m2 | Sửa tay / đã Bác |
| t1 | Sửa chữ đề đọc từ ảnh |
| d1 / d2 | Chốt vào dạng đã có / trùng bài |
| n1 | Bài kho thiếu lời giải |

## Phát hiện của Dom
| Mã | Đã sửa thế nào / chưa sửa vì sao |
|---|---|
| DQ-LEGO-01 | Thêm s5b. "Nhận", "Dùng bài này", "Dùng bài gần nhất" về s5b; chỉ "Chốt đề" sang s7; "Hoàn tác" sáng sau khi Nhận; bước 3 viền đứt làm đích. |
| DQ-LEGO-02 | s5: lời giải mới thu gọn trong thẻ đề xuất ("Lời giải sau đổi"), không có nút kiểm. Ba nút kiểm chỉ ở s5b / s7. |
| DQ-LEGO-03 | s7 hiện lời giải mở sẵn giữa câu cảnh báo và ba nút (lời giải ngắn nên không thu gọn, nút bật ngay). |
| DQ-LEGO-04 | Chép hình thức `ImageCells`: ô nhập + "đúng" / "Lưu sửa" 44 px; chip đếm về 0; "Đúng, tìm bài" mờ kèm "Còn 1 chỗ cần soát". |
| DQ-LEGO-05 | Container query: cột phải < 640 px thì `.lg-starts`, `.lg-split`, `.lg-photo`, khối trước / sau về một cột. Kiểm ở 390, 1024, 1440. |
| DQ-LEGO-06 | "Dùng câu ví dụ" là nút viền, chỉ điền ô và focus. Nút chính của s1 là "Gửi". |
| DQ-LEGO-07 | "Gửi" `disabled` khi ô trống. Khi đang gõ, "Gửi" thành nút chính và nút khuyên dùng bên phải hạ xuống viền, nên luôn chỉ một. |
| DQ-LEGO-08 | `.chip`, nhãn tầng, thanh bước, `.s2e4-cap`, `.s2e4-sub` dùng `--font-math`. Không sửa token chung. |
| DQ-LEGO-09 | `min-height: var(--touch)` cho mọi nút, thẻ, mục menu, liên kết, ở mọi loại con trỏ. |
| DQ-LEGO-10 | Rail một mục "Soạn đề" thay "Đề mới"; "Chỉnh nháp" giữ; "Dán chữ / nạp tệp" ở s1 (mock chưa nối sang màn cũ; khi code trỏ `/gv/them-de`). |
| DQ-LEGO-11 | Cột chat `minmax(300px, 340px)`, lịch sử neo đáy, bong bóng một câu. |
| DQ-LEGO-12 | KaTeX 1.05em, không ngắt giữa công thức; trong dòng `\tfrac`, khối trước / sau và dòng lời giải riêng giữ `\dfrac`. |
| DQ-LEGO-13 | "Ra đề mới"; s7 ẩn nút đầu trang, đáy: Giao bài (chính), Đề xuất vào Kho chung, Tạo bài tương tự, Ra đề mới; "Xem trong Kho của tôi" là liên kết. |
| DQ-LEGO-14 | Có lại dòng "Nguồn:" và "Chưa chắc:", chip máy kiểm, không gạch ngang. Khi code `ProposalPanel` cần thêm tham số chip và tắt gạch ngang. |
| DQ-LEGO-15 | Chip vàng "AI giả lập" đầu trang; "AI soạn (giả lập)", "Đọc ảnh giả lập" cạnh nội dung. |
| DQ-LEGO-16 | ≤ 720 px: DOM xếp kết quả trước chat (không dùng `order`), ô gõ + "Gửi" ghim trên thanh dưới, lịch sử thu vào "Xem trao đổi". |
| DQ-LEGO-17 | Mọi thẻ có menu; `aria-label` kèm tên tầng, `aria-haspopup`, `aria-expanded`, Esc trả focus; thread `role="log"`. |
| DQ-LEGO-18 | Ảnh và chữ chia 1:1 (một cột khi hẹp); bấm ảnh mở `dialog`, Esc đóng, cao tối đa 60vh. |
| DQ-LEGO-19 | Dải "Thiếu…" chữ `--text`, viền trái và icon `--org`; ô chưa chắc viền đứt `--yel-t`. |
| DQ-LEGO-20 | s4 có "Xem lời giải từng bước"; s7 ghi đủ a), b); chip "Đáp số: đã kiểm chứng" (nhãn PO-02, Mia xác nhận). |

## Cần Dom / Mia xem
- s5 ở 390 px: ô gõ ghim + thanh dưới chiếm khoảng 150 px.
- e1–e3: "Thử lại" là nút chính; `ErrorNotice` của app đang vẽ nút viền, khi code cần thêm tham số.
- "Sửa lời giải", "Báo sai" (US-LEGO-08, mức Should) để mờ kèm "(sắp có)".
- Tên mục kho theo app đang hiển thị ("Kho của tôi"), khác chữ "Đề của tôi" trong tài liệu PO.
- Nút bấm không đổi dữ liệu thật; một số chỉ để hình (ví dụ "Giao bài").

## Dữ liệu
- Đề thật: `l11d3-69` (3, n1), `thithu-2025-thainguyen2-p3-phaniiicau2` (3), `lop11-169` (4), `l11d3-139` (6). Đề ở 5, 5b, 7 theo kịch bản B–D của PO.
- **Lỗi dữ liệu nguồn:** lời giải `l11d3-69` ý b ghi góc phẳng là SCA, đúng phải là CAD. Mockup đã sửa; tệp `materials/` chưa sửa.
- Số "13 bài cùng Hình" lấy theo tài liệu PO, chưa đếm lại.
- Phông giao diện (Bad Script, Be Vietnam Pro) lưu ở `vendor/ui-fonts/`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-25 | Sửa 20 phát hiện DQ-LEGO, thêm 20 trạng thái (tổng 27), chụp 3 bề rộng, thêm luật kiểm trong `shoot.mjs` | (Dev FE) Will |
| v1.00 | 2026-12-25 | Tạo 7 trạng thái, ảnh chụp, script tự kiểm | (Dev FE) Will |
