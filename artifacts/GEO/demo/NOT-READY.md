Phiên bản: v1.00 · 2026-12-26

# NOT-READY · việc cho Dev FE (K-GEODEMO1)

- 18 mục. Đường dẫn mã tính từ `app/web/src/features/`, trừ đường bắt đầu bằng `app/`.
- Rà trên cây làm việc `geo-input-lego` (có sửa đổi chưa commit của việc khác): số dòng có thể lệch.
- Kết luận "không nút dẫn tới" là từ tìm chuỗi đường dẫn trong mã, chưa bấm thử trên màn.

## Danh sách

| # | Màn, nút | Tệp:dòng | Lý do | Đề xuất |
|---|---|---|---|---|
| 1 | Tổng quan học sinh `/hs`, mục "Tổng quan"; trang `/gv` | `app/web/src/app/AreaLayout.tsx:81` | Liệt kê mã nội bộ (E1, S2E3…) và số màn | Ẩn mục "Tổng quan" học sinh; `/hs` chuyển tới Bài của em, `/gv` chuyển tới Tổng quan giáo viên |
| 2 | Soạn đề · nút "Giao bài (sắp có)" | `s2e4/lego/SavePanel.tsx:78` | Bấm chỉ hiện câu "sắp có" | Gắn nhãn "Sắp có" + vô hiệu hoá |
| 3 | Soạn đề · nút "Đề xuất vào Kho chung (sắp có)" | `s2e4/lego/SavePanel.tsx:82` | Như trên | Gắn nhãn "Sắp có" + vô hiệu hoá |
| 4 | Soạn đề · nút "Sửa lời giải (sắp có)" | `s2e4/lego/ItemPanel.tsx:141` | Chưa có chức năng | Vô hiệu hoá, giữ nhãn |
| 5 | Thêm đề · câu về trình dựng tay | `s2e3/Unbuildable.tsx:55` | Chưa có trình dựng tay | Giữ nguyên, thêm nhãn "Sắp có" |
| 6 | Nhập tệp · mục lý thuyết | `s2e4/logic.ts:17` | Không tách lý thuyết | Giữ nguyên kèm ghi chú |
| 7 | Đăng nhập: giáo viên và học sinh | `e1/TeacherLoginPage.tsx:70` | Không có liên kết tới đăng nhập bằng mã người dùng và đăng ký; lớp, bộ bài, kết quả cần tài khoản này | Thêm liên kết "Đăng nhập bằng mã người dùng" (cả màn Vào lớp) |
| 8 | Bài hình phẳng `/hs/bai-phang/:id` | `s2e2/index.tsx:5` | Không nút nào dẫn tới; thẻ bài giao mở màn 3D | Giữ nguyên kèm ghi chú; nối thẻ bài phẳng ở đợt sau |
| 9 | Hình mẫu `/hs/hinh-mau/:code` và `/gv/de/:versionId/hinh` | `e3/index.tsx:8` | Không nút dẫn tới (đã có Tự khám phá thay) | Giữ ẩn |
| 10 | Nhãn lời giải `/hs/nhan-loi-giai/:id` | `s2e5/index.tsx:10` | Không nút dẫn tới | Giữ ẩn |
| 11 | Danh sách soát lời giải `/gv/soat-loi-giai` | `s2e5/index.tsx:18` | Chỉ vào được từng đề, không có mục danh sách | Giữ nguyên kèm ghi chú |
| 12 | Lịch sử hỏi đáp của lớp `/gv/kho-tri-thuc/lich-su/:id` | `s5e3/index.tsx:16` | Không nút dẫn tới | Giữ ẩn |
| 13 | Soạn đề từ tài liệu `/gv/ra-de/tu-tai-lieu/:docId` | `s5e2/index.tsx:13` | Không nút dẫn tới | Giữ ẩn |
| 14 | Lỗi sai của lớp `/gv/bai-co-cham/:id/loi-cua-lop` | `s5e5/index.tsx:9` | Không nút dẫn tới | Thêm nút ở Bài chấm hoặc giữ ẩn |
| 15 | Mục Rubric, Bài chấm, Hàng chờ, Nộp bài, Kết quả | `s5e4/index.tsx:36` | Máy chủ tắt cờ chấm mặc định (`application.yml` dòng 123) nhưng thanh bên vẫn hiện, màn báo lỗi | Cờ tắt thì ẩn mục; cờ bật (bản thử) thì gắn nhãn "Thử nghiệm" |
| 16 | AI đề xuất điểm `/gv/cham-ai/:id` | `s5e6/index.tsx:8` | Cờ riêng tắt mặc định (dòng 124) | Gắn nhãn "Thử nghiệm" |
| 17 | Mọi chỗ dùng AI khi máy chủ chạy AI giả lập | `app/server/src/main/resources/application.yml:66` | Mặc định là câu trả lời giả lập | Khi quay: bật AI thật; ngoài bản thật gắn nhãn "AI giả lập" (Soạn đề đã có) |
| 18 | Hai lối song song: "Bài của em" và "Bộ bài"; "Theo dõi" và "Xem nhanh"; hai mục tên "Thông báo" (thầy cô: soạn; học sinh: nhận) | `s3e4/index.tsx:45` | Người dùng dễ nhầm; hai loại lớp (mã mẫu và lớp có duyệt) | Giữ nguyên kèm ghi chú một dòng trên màn |

## Lỗi đã biết ở màn Soạn đề (không gắn nhãn, cần Dev sửa hoặc tránh khi quay)

| Lỗi | Nguồn | Tình trạng |
|---|---|---|
| Lời giải bị báo sai vẫn hiện "đã được 3 thầy cô kiểm" (nặng) | `artifacts/GEO/work/lego/ux/RUN-LEGO-R3.md` BUG-LEGO-23 | Mã làm việc đã sửa (`s2e4/lego/logic.ts:142`), chưa kiểm lại |
| Dạng "Tính chất thừa nhận" không gợi ý được bài | BUG-LEGO-24 | Chờ người soát nội dung chốt 3 mục |
| "toạ độ trong không gian" không hiểu là Oxyz | BUG-LEGO-25 | Chưa rõ đã sửa |
| Dải cảnh báo nhắc tên nút không có trên màn | BUG-LEGO-26 | Chưa rõ đã sửa |
| Gợi ý từ kho bỏ ý "thực tế", "dễ" mà không nói | BUG-LEGO-27 | Chưa rõ đã sửa |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Bản đầu | (BA) Celine |
