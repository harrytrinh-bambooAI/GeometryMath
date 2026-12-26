Phiên bản: v1.02 · 2026-12-26

# NOT-READY · việc cho Dev FE (K-GEODEMO1)

- 18 mục. Đường dẫn mã tính từ `app/web/src/features/`, trừ đường bắt đầu bằng `app/`.
- Rà trên cây làm việc `geo-input-lego` (có sửa đổi chưa commit của việc khác): số dòng có thể lệch.
- Kết luận "không nút dẫn tới" là từ tìm chuỗi đường dẫn trong mã, chưa bấm thử trên màn.

## Danh sách

| # | Màn, nút | Tệp:dòng | Lý do | Đề xuất | Đã xử lý |
|---|---|---|---|---|---|
| 1 | Tổng quan học sinh `/hs`, mục "Tổng quan"; trang `/gv` | `app/web/src/app/AreaLayout.tsx:81` | Liệt kê mã nội bộ (E1, S2E3…) và số màn | Ẩn mục "Tổng quan" học sinh; `/hs` chuyển tới Bài của em, `/gv` chuyển tới Tổng quan giáo viên | Thay bằng lối tắt lời thường tới tính năng "Sẵn sàng", bỏ mã nội bộ và số màn; giữ mục "Tổng quan" · `app/AreaLayout.tsx`, `app/shortcuts.ts`, `app/router.tsx` |
| 2 | Soạn đề · nút "Giao bài (sắp có)" | `s2e4/lego/SavePanel.tsx:78` | Bấm chỉ hiện câu "sắp có" | Gắn nhãn "Sắp có" + vô hiệu hoá | (a) Nhãn "Sắp có" + vô hiệu; nút chính sau chốt đề chuyển sang "Tạo bài tương tự" · `lego/SavePanel.tsx`, `lego/logic.ts` |
| 3 | Soạn đề · nút "Đề xuất vào Kho chung (sắp có)" | `s2e4/lego/SavePanel.tsx:82` | Như trên | Gắn nhãn "Sắp có" + vô hiệu hoá | (a) Nhãn "Sắp có" + vô hiệu · `lego/SavePanel.tsx` |
| 4 | Soạn đề · nút "Sửa lời giải (sắp có)" | `s2e4/lego/ItemPanel.tsx:141` | Chưa có chức năng | Vô hiệu hoá, giữ nhãn | (a) Nhãn "Sắp có" + vô hiệu · `lego/ItemPanel.tsx` |
| 5 | Thêm đề · câu về trình dựng tay | `s2e3/Unbuildable.tsx:55` | Chưa có trình dựng tay | Giữ nguyên, thêm nhãn "Sắp có" | (a) Thẻ "Dựng tay": nhãn "Sắp có" + vô hiệu · `s2e3/Unbuildable.tsx` |
| 6 | Nhập tệp · mục lý thuyết | `s2e4/logic.ts:17` | Không tách lý thuyết | Giữ nguyên kèm ghi chú | (d) Giữ: câu đã nói rõ chưa hỗ trợ, do máy chủ trả (`ImportViews.THEORY`); chữ "chặng này" cần máy chủ sửa |
| 7 | Đăng nhập: giáo viên và học sinh | `e1/TeacherLoginPage.tsx:70` | Không có liên kết tới đăng nhập bằng mã người dùng và đăng ký; lớp, bộ bài, kết quả cần tài khoản này | Thêm liên kết "Đăng nhập bằng mã người dùng" (cả màn Vào lớp) | Thêm liên kết "Đăng nhập bằng mã người dùng" (màn đích đã chạy, có sẵn "Tạo tài khoản") · `e1/TeacherLoginPage.tsx`, `e1/JoinClassPage.tsx` |
| 8 | Bài hình phẳng `/hs/bai-phang/:id` | `s2e2/index.tsx:5` | Không nút nào dẫn tới; thẻ bài giao mở màn 3D | Giữ nguyên kèm ghi chú; nối thẻ bài phẳng ở đợt sau | (d) Giữ: không có lối vào nhưng màn chạy được; nối thẻ bài phẳng là việc mới |
| 9 | Hình mẫu `/hs/hinh-mau/:code` và `/gv/de/:versionId/hinh` | `e3/index.tsx:8` | Không nút dẫn tới (đã có Tự khám phá thay) | Giữ ẩn | (b) Giữ ẩn (không có mục điều hướng, không nút dẫn tới) |
| 10 | Nhãn lời giải `/hs/nhan-loi-giai/:id` | `s2e5/index.tsx:10` | Không nút dẫn tới | Giữ ẩn | (b) Giữ ẩn |
| 11 | Danh sách soát lời giải `/gv/soat-loi-giai` | `s2e5/index.tsx:18` | Chỉ vào được từng đề, không có mục danh sách | Giữ nguyên kèm ghi chú | (d) Giữ: vào từ từng đề, màn chạy được |
| 12 | Lịch sử hỏi đáp của lớp `/gv/kho-tri-thuc/lich-su/:id` | `s5e3/index.tsx:16` | Không nút dẫn tới | Giữ ẩn | (b) Giữ ẩn |
| 13 | Soạn đề từ tài liệu `/gv/ra-de/tu-tai-lieu/:docId` | `s5e2/index.tsx:13` | Không nút dẫn tới | Giữ ẩn | (b) Giữ ẩn |
| 14 | Lỗi sai của lớp `/gv/bai-co-cham/:id/loi-cua-lop` | `s5e5/index.tsx:9` | Không nút dẫn tới | Thêm nút ở Bài chấm hoặc giữ ẩn | (b) Giữ ẩn (thêm nút là việc mới) |
| 15 | Mục Rubric, Bài chấm, Hàng chờ, Nộp bài, Kết quả | `s5e4/index.tsx:36` | Máy chủ tắt cờ chấm mặc định (`application.yml` dòng 123) nhưng thanh bên vẫn hiện, màn báo lỗi | Cờ tắt thì ẩn mục; cờ bật (bản thử) thì gắn nhãn "Thử nghiệm" | (c) Cờ tắt: ẩn mục, đường dẫn trực tiếp hiện "Tính năng chưa bật"; cờ bật: nhãn "Thử nghiệm" · `shared/flags/`, `s5e4/index.tsx` (cả "Lỗi sai của lớp", `s5e5/index.tsx`) |
| 16 | AI đề xuất điểm `/gv/cham-ai/:id` | `s5e6/index.tsx:8` | Cờ riêng tắt mặc định (dòng 124) | Gắn nhãn "Thử nghiệm" | (c) Nhãn "Thử nghiệm"; chỉ mở khi cả hai cờ bật · `s5e6/index.tsx`, `s5e6/review/AiReviewPage.tsx` |
| 17 | Mọi chỗ dùng AI khi máy chủ chạy AI giả lập | `app/server/src/main/resources/application.yml:66` | Mặc định là câu trả lời giả lập | Khi quay: bật AI thật; ngoài bản thật gắn nhãn "AI giả lập" (Soạn đề đã có) | Dòng "Đang dùng câu trả lời mẫu" trên đầu mọi màn có AI khi `aiMode` = "mock" · `shared/flags/flags.ts` (danh sách màn), `app/AreaLayout.tsx` |
| 18 | Hai lối song song: "Bài của em" và "Bộ bài"; "Theo dõi" và "Xem nhanh"; hai mục tên "Thông báo" (thầy cô: soạn; học sinh: nhận) | `s3e4/index.tsx:45` | Người dùng dễ nhầm; hai loại lớp (mã mẫu và lớp có duyệt) | Giữ nguyên kèm ghi chú một dòng trên màn | (d) Giữ, thêm một dòng ghi chú · `s3e2/StudentSets.tsx`, `s3e4/FollowPage.tsx`, `e7/AssignedPage.tsx`, `s3e4/Notifications.tsx`, `s5e5/NoticePage.tsx` |

Thành phần dùng chung: `app/web/src/shared/ui/Soon.tsx`, `status.ts` (nhãn "Sắp có" / "Thử nghiệm", `aria-disabled` + chú giải).

## Mục tìm thêm (K-GEODEMO3)

| # | Chỗ | Đã xử lý |
|---|---|---|
| T1 | Câu giữ chỗ ở bảng làm bài lộ mã "(E4)" (`e3/WorkspacePanel.tsx`; bình thường không hiện vì E4 đã cắm) | Bỏ mã |
| T2 | Câu "Phần lý thuyết chưa hỗ trợ ở chặng này" dùng chữ nội bộ (`ImportViews.java`) | Đã sửa (máy chủ: Justin; giao diện và e2e: `s2e4/logic.ts`, `tests/s2e4/s2e4.ts`) |

Đã rà thêm, không thấy: nút `onClick` rỗng; liên kết `to=` / `navigate()` tới đường dẫn ngoài bảng định tuyến (đối chiếu bằng mắt).

## Cần máy chủ trả

Không còn: `GET /api/v1/account/features` đã có (FE-BE-CONTRACT v1.04 §6).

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
| v1.02 | 2026-12-26 | Nối cờ máy chủ: ẩn mục chấm, dòng AI giả lập mọi màn AI, câu lý thuyết mới | (Dev FE) Will |
| v1.01 | 2026-12-26 | Thêm cột "Đã xử lý", mục tìm thêm, thứ cần máy chủ (K-GEODEMO3) | (Dev FE) Will |
| v1.00 | 2026-12-26 | Bản đầu | (BA) Celine |
