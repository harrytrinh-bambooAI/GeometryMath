Phiên bản: v1.00 · 2026-12-26

# Video 3 · Thầy cô và học sinh cùng làm việc (khoảng 5 phút)

## Chuẩn bị (hệ thống thật, dữ liệu seed)

- Như video 2: profile `dev`, `seed-reset.sh geo_dev`, AI thật.
- Nạp kho bài cho Soạn đề: `cd app && make lego-import` (lượt kiểm vòng 3 nạp 3.057 mục).
- Hai cửa sổ riêng (thầy cô, học sinh) để không lẫn phiên đăng nhập.
- Mở địa chỉ `/gv/dang-nhap-ma`, `/hs/dang-nhap-ma` trực tiếp (chưa có nút dẫn).

| Tài khoản seed | Đăng nhập | Lớp |
|---|---|---|
| Cô Lan | `GV-7K2M-9QPA` / `MatKhau#2026` | 11A1 (`HK-4P7Q`), 11A2 |
| Bình An (học sinh) | `HS-4P9T-37WD` / `MatKhau#2026` | 11A1 |
| Giáo viên mẫu | mã `GQ7KX2MTB4HN` tại `/gv/dang-nhap` | 11A1 trường THPT Mẫu A |

- Nguồn: `app/db/seed/e2e/100_e1_core.sql`, `910_s3_core.sql`.

## Cảnh

| # | Giờ | Màn · tài khoản | Thao tác | Dữ liệu, con số hiện trên màn | Lời đọc |
|---|---|---|---|---|---|
| 1 | 0:00 | `/gv/tong-quan` · Cô Lan | Đăng nhập, xem ba thẻ | 3 em chờ duyệt; bộ bài đang giao | Vào là thấy ngay việc cần làm hôm nay. |
| 2 | 0:20 | `/gv/bo-bai` · Cô Lan | Mở nháp "Bộ bài tuần 16", đặt hạn và giờ mở lời giải, giao 11A1 | 2 đề: TUAN-21 (lăng trụ), TUAN-22 (lập phương) | Cô chọn đề, đặt hạn và giờ mở lời giải, rồi giao. |
| 3 | 0:50 | `/hs/bo-bai` · Bình An | Xem Thông báo, mở bộ tuần 16, làm đề lăng trụ, gõ 24, gửi | Thông báo bài mới; máy chấm đúng | Em nhận thông báo, làm bài và biết kết quả ngay. |
| 4 | 1:25 | `/gv/ket-qua-lop` · Cô Lan | Chọn 11A1, bộ tuần 15 | 8 em × 4 đề. Hà My đúng 4/4; Khánh Linh chưa làm; đề 2: 3 em đúng, 4 em cần xem lại | Cả lớp nằm trong một bảng, không xếp hạng ai. |
| 5 | 1:50 | Cùng màn | Bấm ô Bình An, đề 2; "Mở bài làm" | 3 lượt, đáp số 5/12 (đúng là 12/5) | Bấm một ô, cô thấy em đã gửi gì. |
| 6 | 2:10 | Cùng màn | Xem "Cả lớp vướng ở đâu" (**dùng AI thật**), bấm "Chữa bài này" | Thẻ nhận định; màn chiếu hỏi trước khi hiện lời giải còn khoá | Chỗ nhiều em vướng được gom lại để cô chữa ngay. |
| 7 | 2:35 | `/gv/chua-bai` | Xác nhận, hiện 2 bước bằng phím mũi tên | Đề 2, đáp số 12/5 (đề dạng chữ, không có hình) | Cô chiếu lời giải từng bước trên lớp. |
| 8 | 2:55 | `/gv/theo-doi/00000000-0000-7000-8000-000000000040` · Giáo viên mẫu | Xem lớp 11A1 bài HKG-01; bấm "Mở ngay", xác nhận | 5 học sinh, 4 đã mở bài, 7 câu hỏi; Hà chưa mở | Với bài có hình, cô biết ai đã mở, ai hỏi gì. |
| 9 | 3:25 | `/gv/soan-de` · Cô Lan | Gõ "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC."; rồi "Góc giữa (AHK) và (ABC)." (**dùng AI thật**) | Thẻ "Tôi hiểu là", bài gợi ý từ kho | Cô gõ như nói chuyện, máy tìm bài trong kho. |
| 10 | 4:05 | Cùng màn | "đổi SA = a/2", bấm Nhận, kiểm lời giải, "Chốt đề" (**dùng AI thật**) | So trước và sau bằng chữ; nhãn lời giải AI | Sửa bằng một câu, cô duyệt rồi mới lưu. |
| 11 | 4:35 | `/gv/kho-de-cua-toi` → đề vừa chốt | Mở đề, bấm "Trình chiếu" | Đề vừa soạn | Đề mới nằm trong kho, sẵn sàng đem lên lớp. |

## Cảnh tuỳ chọn: nhận xét bài viết tay

- Chỉ quay khi có **một trang bài làm viết tay thật** của bài có chấm BC-01 (không dùng ảnh mẫu trong bộ kiểm).
- Bình An: `/hs/nop-bai`, chụp trang, nộp (hạn seed 11/12/2026 đã qua nên hiện nhãn nộp muộn).
- Cô Lan: `/gv/hang-cho`, chấm theo rubric RB-01, ghi nhận xét, trả bài.
- Bình An: `/hs/ket-qua`, đọc điểm và nhận xét.
- Lời đọc: "Em nộp ảnh bài viết, cô chấm và ghi nhận xét riêng."
- Đây là phần duy nhất có nhận xét bằng chữ của thầy cô; chạy ở bản thử (cờ chấm bài).

## Diễn tập trước khi quay

- Số ở cảnh 4, 5, 8 tính từ seed ngay sau khi nạp; quay đúng thứ tự, nạp lại nếu quay lại.
- Cảnh 1: đọc số thẻ "bài đang giao", "lời giải đang khoá" trên màn, chưa đối chiếu.
- Cảnh 6: nếu AI không gộp được, dùng bảng dữ liệu thô và bỏ câu đọc.
- Cảnh 9 đến 11: kết quả AI mỗi lần khác; đề trùng đã lưu thì máy báo trùng.
- Cảnh 11: đề mới có thể chưa có hình.

## Chưa quay được vì chưa có

- Giao bài ngay từ Soạn đề, đề xuất Kho chung từ Soạn đề, sửa lời giải trên màn Soạn đề (nút ghi "sắp có"): không bấm vào.
- Hình 3D trong bộ bài tuần (đề seed dạng chữ).
- Số "3.057 bài" không hiện trên màn nào: chỉ nêu trong lời dẫn nếu chủ sản phẩm muốn.
- Nhận xét của thầy cô trên bộ bài đáp số: chưa có (chỉ có ở bài viết tay).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Bản đầu | (BA) Celine |
