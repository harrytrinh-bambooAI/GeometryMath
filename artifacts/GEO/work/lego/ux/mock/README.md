# Soạn đề bằng chat — bản UI đề xuất (mockup tĩnh)
Phiên bản: v1.00 · 2026-12-25 · (Dev FE) Will · thẻ K-GEOUX5 · chờ (Designer) Dom review

Mở `index.html?s=1…7` (không cần máy chủ). Chụp và tự kiểm: `node shoot.mjs` (headless, ảnh ở `shots/`).
Giao diện chép nguyên token và CSS của app (theme C mặc định); chat và khối Nhận / Bác dùng lại hình thức của "Chỉnh nháp". Công thức dựng bằng KaTeX trong `vendor/`.

**Bố cục chung.** Trái: trao đổi (lịch sử + ô gõ). Phải: trạng thái hiện tại (thẻ "Tôi hiểu là", kết quả, 2–4 nút). Đầu trang: ba bước Tìm đề, Chỉnh đề, Chốt đề.
Quyết định: thẻ và nút chỉ nằm ở bên phải, không lặp trong bong bóng chat, nên mỗi việc chỉ có một chỗ bấm. Trên điện thoại cột phải lên trước (`shots/s2-mobile.png`).

## Các trạng thái
1. **Mở màn.** Thấy ba cách bắt đầu: gõ điều kiện, tải ảnh, chọn từng tầng. Bấm câu ví dụ, "Chọn ảnh" hoặc một loại hình.
   Quyết định: ba thẻ ngang hàng, vì giáo viên mới chưa biết gõ gì.
2. **Hệ thống nói lại.** Thấy năm lớp thẻ, "Câu hỏi" viền đứt vì chưa có. Bấm thẻ để sửa (thẻ "Đáy" mở được danh sách), hoặc một trong bốn nút.
   Quyết định: hỏi đúng một câu; nút đầu tô đậm là đường khuyên dùng (PO-LEGO §3).
3. **Khớp đủ.** Danh sách bài bên trái, bài đang mở bên phải: đề, ý, đáp số, lời giải, nhãn "Lời giải theo đề gốc". Bấm Dùng bài này, Chỉnh đề, Xem bài khác, Tạo mới.
   Quyết định: dùng đề đáy vuông (bài thật, có lời giải gốc), vì ví dụ chuẩn đáy cân chưa có bài khớp đủ.
4. **Không khớp đủ.** Thấy dải cam nói thiếu "đáy tam giác cân" và bài gần nhất gắn nhãn "Khác: đáy tam giác vuông". Bấm Tạo mới với AI, Dùng bài gần nhất, Đổi điều kiện.
   Quyết định: chỗ thiếu đứng trước bài, để không ai nhầm là bài khớp. Ở đây nút đầu là Tạo mới (theo kịch bản C).
5. **Nháp AI và chỉnh bằng chat.** Thấy đề, khối trước / sau cho "SA = a/2" (60° thành 45°), câu nhắc lời giải AI, "0/3 thầy cô đã kiểm". Bấm Nhận, Sửa tay, Bác; Hoàn tác mờ cho tới khi Nhận lần đầu.
   Quyết định: giữ khối đề xuất của app; bỏ gạch ngang ở ô TRƯỚC vì gạch xuyên qua phân số khó đọc. "Chốt đề" ẩn khi còn đề xuất chờ.
6. **Ảnh đề.** Ảnh bên trái, chữ đọc được bên phải, chỗ chưa chắc tô vàng; thẻ category bên dưới. Bấm Đúng tìm bài, Sửa chữ, Tải ảnh khác.
   Quyết định: đặt ảnh cạnh chữ để soát bằng mắt. Ảnh là hình mô phỏng dựng từ đề thật, không phải ảnh chụp.
7. **Đã chốt.** Thấy đã lưu vào "Đề của tôi", dạng mới "Mới, chờ soát", ai thấy được. Bấm Xem trong Đề của tôi, Soạn bài khác, Đề xuất vào Kho chung, Giao bài.
   Quyết định: báo dạng ngay trên đầu vì đó là điều mới so với lưu thường.

## Cần Dom / Mia xem
- Chữ viết tay (Bad Script) của theme C ở nút, chip, tiêu đề khó đọc khi chữ dày đặc.
- Tên nút ở trạng thái 7: brief ghi "Soạn bài khác", tài liệu PO ghi "Ra đề mới" và có thêm "Tạo bài tương tự". Mockup theo brief.
- Trạng thái 7 chưa vẽ ca dạng đã có (chỉ khác: không có nhãn "Mới, chờ soát") và các ca lỗi của kịch bản A–G.
- Nút giả: chỉ các nút chính chuyển trạng thái; thẻ sửa chưa đổi dữ liệu. "Sửa tay", "Bác", "Sửa chữ" chưa có màn.

## Dữ liệu
- Đề thật: `l11d3-69` (mở ở 3), `thithu-2025-thainguyen2-p3-phaniiicau2` (3), `lop11-169` (4), `l11d3-139` (6). Đề ở 5 và 7 theo kịch bản B–D của PO.
- **Lỗi dữ liệu nguồn:** lời giải `l11d3-69` ý b ghi góc phẳng là SCA, đúng phải là CAD. Mockup đã sửa thành CAD; tệp `materials/` chưa sửa.
- Số "13 bài cùng Hình" lấy theo tài liệu PO, chưa đếm lại.
- Phông giao diện (Bad Script, Be Vietnam Pro) tải từ Google Fonts như app, đã lưu vào `vendor/ui-fonts/`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo 7 trạng thái, ảnh chụp, script tự kiểm | (Dev FE) Will |
