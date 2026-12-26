Phiên bản: v1.01 · 2026-12-26

# Hướng dẫn tính năng · Hình Học Không Gian Cùng AI

## Tóm tắt

| Trạng thái | Số tính năng | Nghĩa |
|---|---|---|
| Dùng được | 52 | Có lối vào trên màn, dùng được (hạn chế nếu có ghi ở cột "Làm được gì") |
| Thử nghiệm | 5 | Dùng được nhưng còn đang thử; chỉ hiện khi nhà trường bật chấm bài |
| Sắp có | 12 | Chưa dùng được: nút đang khoá, chưa hỗ trợ, hoặc màn đang ẩn. Chưa hẹn ngày |
| Tổng | 69 | |

Cách đếm khác v1.00 (tách và gộp một số dòng), nên không so trực tiếp với con số 61 trước đây.

## Đọc trước

- Trang chủ có hai cửa: **Giáo viên** và **Học sinh**.
- Vào nhanh: học sinh gõ tên và mã lớp; thầy cô gõ mã giáo viên.
- Tài khoản riêng: bấm "Đăng nhập bằng mã người dùng" trên màn đăng nhập.
- Câu trả lời của AI cần được kiểm lại. Bản dùng thử (dev) chạy AI thật (Claude Sonnet).
- Lời giải có ba nguồn, mỗi lời giải mang đúng một nhãn:
  - "Lời giải theo đề gốc".
  - "Lời giải của AI — cần thầy cô kiểm lại".
  - "Lời giải đã được N thầy cô kiểm" (đủ ngưỡng giáo viên kiểm).
- Khi có người bấm "Báo sai", lời giải hiện "Có thầy cô báo sai, cần kiểm lại". Đủ 3 lượt "đã kiểm, đúng" sau lần báo sai gần nhất thì cảnh báo được gỡ. Lời giải sửa hoặc soạn lại được đếm lại từ 0.
- Phụ huynh, quản trị: chưa có màn hình nào.

## Cách làm nhanh

- **Học sinh làm bài:** Bài của em → bấm làm bài. Kéo để xoay, lăn chuột hoặc chụm hai ngón để phóng. Chọn **Điểm**, **Đường**, **Mặt phẳng**, **Mở rộng** để vẽ thêm; **Đo dài**, **Đo góc** để đo; **Xóa hết** để xoá phần vẽ.
- **Thầy cô giao bài:** Kho đề → lọc → mở đề → giao → chọn lớp, đặt giờ mở.
- **Thầy cô soạn đề:** Soạn đề → gõ điều kiện → chọn bài hoặc "Tạo mới" → chat để chỉnh → kiểm lời giải → chốt đề.

## Vào và tài khoản

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Vào lớp bằng tên và mã lớp | Học sinh | Trang chủ → Học sinh | Gõ tên, mã lớp để thấy bài được giao. Gõ đúng tên cũ thì giữ được bài đã làm | Dùng được |
| Đăng nhập bằng mã giáo viên | Giáo viên | Trang chủ → Giáo viên | Vào vùng giáo viên | Dùng được |
| Tài khoản riêng: đăng ký, đăng nhập, khôi phục | Giáo viên, học sinh | Liên kết "Đăng nhập bằng mã người dùng" trên màn Vào lớp và màn đăng nhập giáo viên | Tạo tài khoản, đăng nhập, lấy lại mật khẩu. Lớp có duyệt, bộ bài, kết quả lớp cần tài khoản này | Dùng được |
| Trang đầu có lối tắt | Giáo viên, học sinh | Mục **Tổng quan** | Bấm thẻ để mở nhanh việc hay làm. Giáo viên còn thấy tình hình lớp | Dùng được |
| Cài đặt | Giáo viên, học sinh | Mục **Cài đặt** | Đổi giao diện, xem thông báo riêng tư, xoá tài khoản | Dùng được |
| Dòng "Đang dùng câu trả lời mẫu" | Giáo viên, học sinh | Đầu các màn có AI | Chỉ hiện khi máy chủ chạy AI giả lập, để không nhầm với AI thật | Dùng được |

## Học sinh

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Bài của em | Học sinh | Mục **Bài của em** | Xem bài được giao và trạng thái lời giải | Dùng được |
| Xem hình 3D | Học sinh | Bài của em → làm bài | Xoay, phóng to, nhìn từ trước hoặc trên | Dùng được |
| Vẽ thêm trên hình | Học sinh | Màn làm bài | Thêm điểm, đoạn, mặt phẳng, giao điểm, giao tuyến, kéo dài. Phần vẽ không được lưu | Dùng được |
| Đo độ dài, đo góc | Học sinh | Màn làm bài | Đo trên hình; đại lượng đề đang hỏi bị ẩn tới khi mở lời giải | Dùng được |
| Gợi ý hai mức | Học sinh | Màn làm bài → Gợi ý | Mở gợi ý lần lượt | Dùng được |
| Lời giải từng bước | Học sinh | Màn làm bài → Lời giải | Mở theo giờ thầy cô đặt; bấm từng bước thì hình tô đúng chỗ | Dùng được |
| Hỏi trợ lý trong bài | Học sinh | Màn làm bài → Hỏi | Gõ câu hỏi; trợ lý không đưa đáp số khi bài còn khoá | Dùng được |
| Bài giảng ngắn theo từ khoá | Học sinh | Màn làm bài, bấm từ được đánh dấu | Đọc giải thích ngắn | Dùng được |
| Lịch sử hỏi đáp | Học sinh | Mục **Lịch sử** | Xem lại câu đã hỏi | Dùng được |
| Tự khám phá hình mẫu | Học sinh | Cuối trang Bài của em | Chọn hình mẫu, đổi số đo trong ô, hình vẽ lại | Dùng được |
| Tự học: dán đề, dựng hình | Học sinh | Mục **Tự học** | Dán đề, dựng hình, xin gợi ý. Đề lạ cần AI thật | Dùng được |
| Tự học: chụp ảnh đề | Học sinh | Mục **Tự học** | Đọc chữ từ ảnh, sửa lại rồi dựng hình. Cần AI thật | Dùng được |
| Lớp của em | Học sinh | Mục **Lớp của em** | Gõ mã lớp để xin vào, chờ thầy cô duyệt | Dùng được |
| Bộ bài của lớp | Học sinh | Mục **Bộ bài** | Xem hạn nộp và giờ mở lời giải | Dùng được |
| Bài luyện | Học sinh | Mục **Bài luyện** | Gõ đáp số hoặc chọn đáp án, xem kết quả, báo nếu máy chấm sai | Dùng được |
| Thông báo nhận từ lớp | Học sinh | Mục **Thông báo** | Biết bài mới, lời giải đã mở | Dùng được |
| Hỏi đáp theo tài liệu của lớp | Học sinh | Mục **Hỏi đáp** | Câu trả lời kèm nguồn; bấm nguồn để đọc | Dùng được |
| Nộp bài viết tay | Học sinh | Mục **Nộp bài** | Chụp từng trang, xếp thứ tự, nộp | Thử nghiệm |
| Xem kết quả chấm | Học sinh | Mục **Kết quả** | Xem điểm và nhận xét sau khi thầy cô trả bài | Thử nghiệm |
| Làm bài hình phẳng (2D) | Học sinh | Chưa có nút dẫn tới | Màn làm bài hình phẳng; thẻ bài giao hiện mở màn 3D | Sắp có |

## Giáo viên: kho đề và giao bài

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Kho đề mẫu | Giáo viên | Mục **Kho đề** | Lọc theo cấp học, loại hình; xem hình, đáp số, lời giải. Kho có 3.057 bài | Dùng được |
| Giao một bài | Giáo viên | Kho đề → mở đề | Chọn lớp, bật tắt gợi ý và hỏi đáp, đặt giờ mở (công tắc không đổi được sau khi giao) | Dùng được |
| Xem như học sinh | Giáo viên | Lúc giao bài | Thấy đúng những gì học sinh thấy trước khi giao | Dùng được |
| Theo dõi bài đã giao | Giáo viên | Mục **Theo dõi** | Xem từng em; bấm "Mở ngay" hoặc "Đổi giờ" cho lời giải | Dùng được |
| Xem nhanh | Giáo viên | Mục **Xem nhanh** | Thấy em chưa mở bài, mở lời giải ngay | Dùng được |

## Giáo viên: soạn đề

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Soạn đề bằng chat từ kho bài | Giáo viên | Mục **Soạn đề** | Gõ điều kiện, trả lời câu hỏi lại, chọn bài gợi ý hoặc "Tạo mới", chỉnh bằng chat, kiểm lời giải, chốt đề vào Kho của tôi | Dùng được |
| Xem thêm bài gợi ý, hiểu câu phủ định | Giáo viên | Ô trao đổi trong Soạn đề | Gõ "bài khác" hoặc "xem thêm" để xem 12 bài kế (hết thì quay lại đầu). Câu như "không cần bài thực tế" đẩy bài thực tế xuống cuối | Dùng được |
| Kiểm lời giải, báo sai | Giáo viên | Soạn đề → lời giải | Bấm "Tôi đã kiểm, đúng" hoặc "Báo sai" | Dùng được |
| Tạo bài tương tự | Giáo viên | Soạn đề, sau khi chốt đề | Ra thêm bài cùng dạng | Dùng được |
| Giao bài ngay từ Soạn đề | Giáo viên | Nút "Giao bài" sau khi chốt đề | Nút đang khoá. Giao bài qua Kho đề | Sắp có |
| Đề xuất vào Kho chung từ Soạn đề | Giáo viên | Nút "Đề xuất vào Kho chung" | Nút đang khoá. Đề xuất qua Kho của tôi | Sắp có |
| Sửa lời giải ngay trên Soạn đề | Giáo viên | Nút "Sửa lời giải" | Nút đang khoá | Sắp có |
| Đề mới: thêm đề bằng chữ hoặc ảnh | Giáo viên | Mục **Đề mới** | Dán đề hoặc chụp ảnh, máy dựng hình. Cần AI thật | Dùng được |
| Dựng hình bằng tay | Giáo viên | Thẻ "Dựng tay" khi máy không dựng được | Thẻ đang khoá. Hiện chỉ có cách bổ sung điều kiện cho đề | Sắp có |
| Đề của tôi | Giáo viên | Mục **Đề của tôi** | Xem các bản nháp | Dùng được |
| Chỉnh nháp bằng chat | Giáo viên | Mục **Chỉnh nháp** | Sửa bằng chat, so trước và sau bằng chữ, hoàn tác | Dùng được |
| Nhập đề từ tệp docx, pdf | Giáo viên | Mục **Nhập tệp** | Nạp tệp, tích bài cần lấy | Dùng được |
| Tách phần lý thuyết khi nhập tệp | Giáo viên | Mục **Nhập tệp** | Chưa hỗ trợ; màn có câu báo rõ | Sắp có |
| Soát lời giải có phiên bản | Giáo viên | Mở từng đề → soát lời giải | Sửa từng bước thành phiên bản mới rồi duyệt | Dùng được |
| Danh sách soát lời giải (mọi đề một chỗ) | Giáo viên | Chưa có mục trên thanh bên | Hiện vào từ từng đề | Sắp có |
| Kho của tôi và Kho chung | Giáo viên | Mục **Kho của tôi** | Sao chép đề chung về, đề xuất đề của mình vào Kho chung | Dùng được |
| Hàng đợi soát đề vào Kho chung | Người soát nội dung | Kho của tôi → hàng đợi soát | Duyệt hoặc trả lại đề xin vào Kho chung | Dùng được |
| Trình chiếu | Giáo viên | Mở một đề → **Trình chiếu** | Chiếu đề, hình, lời giải từng bước bằng phím mũi tên | Dùng được |
| Xuất đề, biến thể, liên kết chỉ xem | Giáo viên | Mục **Xuất đề** | Xuất PDF, ảnh; tạo biến thể (cần AI thật); tạo liên kết chỉ xem | Dùng được |
| Soạn đề từ một tài liệu | Giáo viên | Chưa có nút dẫn tới | Đang ẩn | Sắp có |

## Giáo viên: lớp, bộ bài, kết quả

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Lớp học | Giáo viên | Mục **Lớp học** | Tạo lớp, đưa mã hoặc trang in, duyệt học sinh, đặt lại mật khẩu | Dùng được |
| Lưu trữ lớp | Giáo viên | Lớp học → mở lớp | Cất lớp cuối năm | Dùng được |
| Bộ bài | Giáo viên | Mục **Bộ bài** | Chọn nhiều đề, đặt hạn và giờ mở lời giải, giao | Dùng được |
| Bài luyện | Giáo viên | Mục **Bài luyện** | Soạn bài điền đáp số hoặc trắc nghiệm, giao, xem báo chấm sai | Dùng được |
| Kết quả lớp | Giáo viên | Mục **Kết quả lớp** | Bảng từng em theo từng bài, mở bài làm, xuất bảng | Dùng được |
| Cả lớp vướng ở đâu | Giáo viên | Trong Kết quả lớp | Nhóm chỗ sai chung bằng AI | Dùng được |
| Chữa bài trên lớp | Giáo viên | Kết quả lớp → "Chữa bài này" | Mở luôn màn trình chiếu | Dùng được |
| Lịch sử hỏi đáp của lớp | Giáo viên | Chưa có nút dẫn tới | Đang ẩn | Sắp có |

## Giáo viên: công cụ soạn bài và chấm bài

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Giáo án | Giáo viên | Mục **Giáo án** | Soạn theo tiết, sửa bằng chat, xuất tệp | Dùng được |
| Ra đề theo ma trận | Giáo viên | Mục **Ra đề** | Lắp đề, thay câu, duyệt, xuất. Phụ thuộc số đề trong kho | Dùng được |
| Kho tri thức | Giáo viên | Mục **Kho TT** | Thêm tài liệu, duyệt, gắn cho lớp để học sinh hỏi đáp | Dùng được |
| Soạn thông báo lớp | Giáo viên | Mục **Thông báo** | Trợ lý soạn, thầy cô sửa rồi gửi | Dùng được |
| Rubric và bài có chấm | Giáo viên | Mục **Rubric**, **Bài chấm** | Soạn tiêu chí chấm, tạo bài chấm | Thử nghiệm |
| Hàng chờ chấm | Giáo viên | Mục **Hàng chờ** | Chấm từng tiêu chí, nhận xét, trả bài hoặc thu hồi | Thử nghiệm |
| AI đề xuất điểm | Giáo viên | Hàng chờ → bài có đề xuất của AI | Điểm AI chỉ để tham khảo, thầy cô quyết định | Thử nghiệm |
| Lỗi sai của lớp trên bài có chấm | Giáo viên | Chưa có nút dẫn tới | Đang ẩn | Sắp có |

## Màn đang ẩn khác

| Tính năng | Ai dùng | Vào từ đâu | Làm được gì | Trạng thái |
|---|---|---|---|---|
| Trang hình mẫu riêng | Giáo viên, học sinh | Chưa có nút dẫn tới | Đang ẩn; học sinh dùng Tự khám phá | Sắp có |
| Trang nhãn lời giải riêng | Học sinh | Chưa có nút dẫn tới | Đang ẩn | Sắp có |

## Đối chiếu 18 mục đã khoá hoặc gắn nhãn (NOT-READY v1.02)

| # | Mục | Dòng ở bảng trên | Trạng thái | Trên màn |
|---|---|---|---|---|
| 1 | Tổng quan, trang đầu | Trang đầu có lối tắt | Dùng được | Bỏ mã nội bộ, thay bằng lối tắt lời thường |
| 2 | Nút Giao bài ở Soạn đề | Giao bài ngay từ Soạn đề | Sắp có | Gắn "Sắp có", khoá |
| 3 | Nút Đề xuất vào Kho chung ở Soạn đề | Đề xuất vào Kho chung từ Soạn đề | Sắp có | Gắn "Sắp có", khoá |
| 4 | Nút Sửa lời giải ở Soạn đề | Sửa lời giải ngay trên Soạn đề | Sắp có | Gắn "Sắp có", khoá |
| 5 | Thẻ Dựng tay | Dựng hình bằng tay | Sắp có | Gắn "Sắp có", khoá |
| 6 | Phần lý thuyết khi nhập tệp | Tách phần lý thuyết khi nhập tệp | Sắp có | Giữ câu báo chưa hỗ trợ (không có nhãn) |
| 7 | Đăng nhập bằng mã người dùng | Tài khoản riêng: đăng ký, đăng nhập, khôi phục | Dùng được | Đã thêm liên kết |
| 8 | Bài hình phẳng | Làm bài hình phẳng (2D) | Sắp có | Chưa có lối vào (không có nhãn) |
| 9 | Trang hình mẫu | Trang hình mẫu riêng | Sắp có | Ẩn |
| 10 | Trang nhãn lời giải | Trang nhãn lời giải riêng | Sắp có | Ẩn |
| 11 | Danh sách soát lời giải | Danh sách soát lời giải (mọi đề một chỗ) | Sắp có | Không có mục; soát từng đề vẫn dùng được |
| 12 | Lịch sử hỏi đáp của lớp | Lịch sử hỏi đáp của lớp | Sắp có | Ẩn |
| 13 | Soạn đề từ tài liệu | Soạn đề từ một tài liệu | Sắp có | Ẩn |
| 14 | Lỗi sai của lớp | Lỗi sai của lớp trên bài có chấm | Sắp có | Ẩn |
| 15 | Rubric, Bài chấm, Hàng chờ, Nộp bài, Kết quả | Rubric và bài có chấm; Hàng chờ chấm; Nộp bài viết tay; Xem kết quả chấm | Thử nghiệm | Nhãn "Thử nghiệm" khi bật; tắt thì ẩn mục |
| 16 | AI đề xuất điểm | AI đề xuất điểm | Thử nghiệm | Nhãn "Thử nghiệm"; cần bật cả chấm bài và AI chấm |
| 17 | AI giả lập | Dòng "Đang dùng câu trả lời mẫu" | Dùng được | Hiện dòng báo ở mọi màn có AI |
| 18 | Lối đi song song (Bài của em / Bộ bài; Theo dõi / Xem nhanh; hai mục Thông báo) | Bài của em; Bộ bài của lớp; Theo dõi bài đã giao; Xem nhanh; Thông báo nhận từ lớp; Soạn thông báo lớp | Dùng được | Giữ, thêm một dòng ghi chú trên màn |

## Chưa có (chưa hứa ngày, không tính vào bảng tóm tắt)

- Kéo tay đỉnh để co giãn hình.
- Xem trước hình sau khi sửa, trước khi nhận.
- Lưu hình đã vẽ, hoàn tác từng nét vẽ.
- Bấm một phát ra giao điểm của đường thẳng với mặt phẳng.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-26 | Theo nhãn "Sắp có" / "Thử nghiệm" và 18 mục NOT-READY v1.02; ba trạng thái; thêm "bài khác", phủ định, gỡ cảnh báo báo sai; bỏ cột mã nguồn và ca kiểm (xem v1.00 trong git) | (BA) Celine |
| v1.00 | 2026-12-26 | Bản đầu, rà từ mã nguồn | (BA) Celine |
