# Danh mục bài hình học SGK Toán 11 tập 1 (Kết nối tri thức) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Jennie · thẻ K-GEOSOL311 · chưa gọi AI

## 1. Tóm tắt
- 103 bài chương IV (trang in 70-103): 46 bài tập 4.1-4.46, 24 ví dụ, 24 luyện tập, 9 vận dụng.
- 24 bài có lời giải trong sách, đều là ví dụ. Không bài 4.x nào có lời giải hay đáp số (đã xem chương IV và các trang cuối sách).
- 77 bài đọc chữ là đủ (41 bài 4.x). Trong đó 22 bài có lời giải sách, chấm được ngay.
- 37 bài có bài gần giống trong kho (26 bài 4.x); 28 bài có bản kho mang đáp án của tài liệu; 18 bài có bản kho đã nằm trong một bộ đo `BENCH-*`.
- Kiểu câu: tự luận 45, chứng minh 31, giải thích 16, trắc nghiệm 6, đúng / sai 5.

Chữ đề và lời giải sách ở `materials/input-raw/sgk/BAI-SGK11T1.jsonl` (ngoài git). Tệp `DANH-MUC-SGK11T1.jsonl` không có chữ của sách.

Mã: `sgk11-4.x` bài tập; `sgk11-b<bài>-vd<n>` ví dụ, `-lt<n>` luyện tập, `-vdg<n>` vận dụng.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng các cột lớn hơn số bài. Cột "Đã đo" lấy mẫu số ở bảng từng dạng, mục "Đợt B11" của `KET-QUA-B10.md`.

| Dạng | Nghĩa | SGK: số bài | trong đó bài 4.x | đọc chữ là đủ | đọc chữ đủ và có lời giải sách | Đã đo (B10) | Còn thiếu tới 11 |
|---|---|---|---|---|---|---|---|
| C.DAI | Độ dài, tỉ số độ dài | 10 | 7 | 8 | 1 | 30 | 0 |
| C.GT.DIEM | Giao điểm đường thẳng - mặt phẳng | 7 | 5 | 6 | 1 | 24 | 0 |
| C.GT.DONG-QUY | Đồng quy, thẳng hàng, cố định | 3 | 1 | 3 | 2 | 16 | 0 |
| C.GT.HINH-CHIEU | Phép chiếu song song | 13 | 6 | 10 | 3 | 30 | 0 |
| C.GT.HINH-GI | Hình gì | 12 | 7 | 11 | 3 | 30 | 0 |
| C.GT.TUYEN | Giao tuyến | 18 | 8 | 12 | 4 | 29 | 0 |
| C.SS.DT-DT | Hai đường thẳng song song | 9 | 8 | 5 | 0 | 10 | 1 |
| C.SS.DT-MP | Đường thẳng song song mặt phẳng | 13 | 8 | 11 | 2 | 30 | 0 |
| C.SS.MP-MP | Hai mặt phẳng song song | 11 | 5 | 10 | 2 | 12 | 0 |
| C.VT | Vị trí tương đối, hình biểu diễn, đếm | 21 | 6 | 13 | 5 | 28 | 0 |
| C.VT.THUA-NHAN | Tính chất thừa nhận, cách xác định mặt phẳng | 11 | 5 | 10 | 2 | 0 | 11 |

"Đọc chữ là đủ" bỏ bài phải xem hình hay ảnh, bài dựa vào đề của ví dụ hoặc hoạt động khác, và bài yêu cầu vẽ. Đây là phán đoán của người lập, chưa có người thứ hai soát.

## 3. Bảy dạng chưa mở
| Dạng | Đã đo | Còn thiếu | SGK bù được |
|---|---|---|---|
| C.SS.DT-DT | 10 | 1 | Đủ về số bài. Cả 5 bài đọc chữ đủ đều mang thêm mã khác và không có lời giải sách. Bài dùng được sớm nhất: 4.45, bản kho `cd6-bgss138-183` có đáp án tài liệu, chưa nằm trong bộ đo |
| C.VT.THUA-NHAN | 0 | 11 | 11 bài, 10 bài đọc chữ đủ: chưa đủ 11, thiếu 1 kể cả khi có đáp án cho hết. Có đáp án sẵn 5 bài: vd1, vd2 của Bài 10 (lời giải sách); 4.2, 4.7, 4.8 (bản kho, chưa kiểm theo điều kiện bộ đo). 4 bài là câu giải thích, máy khó chấm |
| C.KC.DT-SS | 5 | 6 | 0 |
| C.MC.NOI | 4 | 7 | 0 |
| C.VEC.LUC | 1 | 10 | 0 |
| O.MC | 0 | 11 | 0 |
| O.VEC | 2 | 9 | 0 |

Chương IV chỉ nói về quan hệ song song, nên không có khoảng cách, mặt cầu, vectơ hay tọa độ.

## 4. Dạng MOI
| Tên dạng | Số bài | Bài | Ghi chú |
|---|---|---|---|
| Chứng minh đồng phẳng | 3 | b11-lt3, b13-vd2, b13-lt2 | 50 mã hiện có chỉ nêu đồng quy, thẳng hàng, cố định (C.GT.DONG-QUY), không nêu đồng phẳng. PO hoặc người giữ bộ mã quyết: thêm mã hay gộp vào C.VT.THUA-NHAN |

Nếu gộp vào C.VT.THUA-NHAN thì dạng đó có thêm 2 bài đọc chữ đủ.

## 5. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai.
- "Gần giống" là cùng đề hoặc cùng cấu hình và điều hỏi. Lọc bằng độ giống chữ rồi chọn tay; bài diễn đạt khác xa có thể bị sót.
- Bài giống kho không phải bài mới cho bộ đo. Cần loại mã kho đã có trong `BENCH-*` trước khi thêm.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Jennie |
