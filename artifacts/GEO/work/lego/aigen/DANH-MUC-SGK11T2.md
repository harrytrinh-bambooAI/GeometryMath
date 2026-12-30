# Danh mục bài hình học SGK Toán 11 tập 2 (Kết nối tri thức) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Dillian · thẻ K-GEOSOL318 · chưa gọi AI

## 1. Tóm tắt
- 102 bài: 92 bài Chương VII (trang in 27-65) và 10 bài hình của "Bài tập ôn tập cuối năm" (câu 11-15, 31-35).
- Theo loại: 55 bài tập (7.1-7.45 đủ, không thiếu số; on-11 đến on-15, on-31 đến on-35), 24 ví dụ, 16 luyện tập, 7 vận dụng.
- Lời giải trong sách: 24 bài, đều là ví dụ; 8 trong số đó có đáp số ghi được thành một biểu thức. Không bài 7.x hay bài ôn tập nào có lời giải hoặc đáp số (đã xem chương VII và phần ôn tập).
- Kiểu câu: tự luận 52, chứng minh 29, giải thích 11, trắc nghiệm 10.
- 61 bài không có hình kèm đề (`co_hinh` = false).

Chữ đề và lời giải sách ở `materials/input-raw/sgk/BAI-SGK11T2.jsonl` (ngoài git). Tệp `DANH-MUC-SGK11T2.jsonl` không có chữ của sách.

Mã: `sgk11-7.x` bài tập; `sgk11-on-<số>` ôn tập cuối năm; `sgk11-b<bài>-vd<n>` ví dụ, `-lt<n>` luyện tập, `-vdg<n>` vận dụng. Không lấy các mục HĐ, câu hỏi nhanh, Khám phá, Trải nghiệm, Thảo luận, Em có biết.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng các cột lớn hơn số bài.

| Dạng | Nghĩa | Số bài | trong đó 7.x | trong đó ôn tập | không có hình | có lời giải sách |
|---|---|---|---|---|---|---|
| C.DAI | Độ dài đoạn / tỉ số độ dài | 7 | 5 | 0 | 5 | 2 |
| C.GOC.DT-DT | Góc đường thẳng – đường thẳng | 3 | 1 | 0 | 1 | 1 |
| C.GOC.DT-MP | Góc đường thẳng – mặt phẳng | 9 | 7 | 0 | 7 | 2 |
| C.GOC.MP-MP | Góc hai mặt phẳng / góc nhị diện | 10 | 5 | 0 | 5 | 2 |
| C.GT.DONG-QUY | Đồng quy / thẳng hàng / cố định | 1 | 0 | 0 | 1 | 0 |
| C.GT.HINH-CHIEU | Hình chiếu / ảnh qua phép chiếu song song; quỹ tích | 8 | 5 | 0 | 5 | 1 |
| C.GT.HINH-GI | Một tứ giác / thiết diện là hình gì (hỏi hoặc chứng minh là hình bình hành, hình thang…) | 6 | 1 | 0 | 1 | 3 |
| C.GT.TUYEN | Giao tuyến hai mặt phẳng | 1 | 0 | 0 | 1 | 0 |
| C.KC.CHEO | Khoảng cách hai đường thẳng chéo nhau | 9 | 5 | 2 | 7 | 1 |
| C.KC.DIEM-DT | Khoảng cách điểm – đường thẳng | 3 | 1 | 0 | 1 | 0 |
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng | 11 | 6 | 2 | 8 | 1 |
| C.KC.SS | Khoảng cách đường ∥ mặt, hai mặt song song | 7 | 4 | 0 | 4 | 1 |
| C.SS.DT-DT | Hai đường thẳng song song | 1 | 0 | 1 | 1 | 0 |
| C.SS.DT-MP | Đường thẳng song song mặt phẳng | 1 | 0 | 0 | 0 | 0 |
| C.SS.MP-MP | Hai mặt phẳng song song | 2 | 1 | 0 | 2 | 0 |
| C.TT.KHOI | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | 23 | 10 | 7 | 18 | 3 |
| C.TT.TI-SO | Tỉ số thể tích | 3 | 1 | 2 | 3 | 0 |
| C.VG.DT-DT | Hai đường thẳng vuông góc | 10 | 4 | 1 | 4 | 3 |
| C.VG.DT-MP | Đường thẳng vuông góc mặt phẳng | 21 | 8 | 2 | 11 | 6 |
| C.VG.MP-MP | Hai mặt phẳng vuông góc | 13 | 7 | 1 | 10 | 2 |
| C.VT | Vị trí tương đối / hình biểu diễn / đếm (lý thuyết) | 3 | 1 | 0 | 1 | 1 |

## 3. Bảy dạng còn thiếu
| Dạng | Đã đo | Còn thiếu tới 11 | SGK này bù được |
|---|---|---|---|
| C.KC.DT-SS (hai đường thẳng song song) | 5 | 6 | 0 |
| C.MC.NOI | 4 | 7 | 0 |
| C.SS.DT-DT | 10 | 1 | 1: `sgk11-on-33` (ý a, đọc chữ được, không có lời giải sách). Đủ về số bài nếu có đáp án |
| C.VEC.LUC | 1 | 10 | 0 |
| C.VT.THUA-NHAN | 0 | 11 | 0 |
| O.MC | 0 | 11 | 0 |
| O.VEC | 2 | 9 | 0 |

- Khoảng cách từ đường thẳng tới mặt phẳng song song KHÔNG thuộc C.KC.DT-SS. Theo bảng mã ở `BO-T4.md`, C.KC.DT-SS là hai đường thẳng song song, còn đường song song mặt là C.KC.SS. Sách có 7 bài C.KC.SS (b26-vd2, b26-lt2, b26-vdg1, 7.22, 7.23, 7.25, 7.27), dạng này đã đo đủ.
- Chương VII và phần ôn tập không có mặt cầu, vectơ hay toạ độ.

## 4. Dạng MOI
| Tên dạng | Số bài | Bài | Ghi chú |
|---|---|---|---|
| Chứng minh đồng phẳng | 1 | b25-vd3 (ý b) | Cùng loại đã gặp ở SGK tập 1. PO hoặc người giữ bộ mã quyết: thêm mã hay gộp |

## 5. Bài nghi sách in sai hoặc đề không dùng được
| Bài | Trang in | Vấn đề | Mức chắc |
|---|---|---|---|
| `sgk11-7.45` | 65 | Cột tạo với mặt đất 80° thì góc giữa cột và mọi đường thẳng trên đất nằm trong khoảng 80° đến 100°; đề cho góc giữa cột và bóng là 120°, không dựng được. Không đưa vào bộ đo | Cao (suy từ định nghĩa góc đường - mặt) |
| `sgk11-b27-vd2` | 62 | Đề in tam giác cân tại A, lời giải dùng cân tại A' (đã phóng to ảnh) | Cao |
| `sgk11-b25-vd6` | 50 | Lời giải in thiếu số mũ 2 ở một số hạng dưới căn (đã phóng to ảnh); kết quả vẫn đúng | Cao |

Hai tệp dữ liệu chép đúng như sách in ở cả ba chỗ.

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai. Lời giải các ví dụ dài được chép rút gọn câu chữ, giữ đủ bước và kết quả; cần nguyên văn thì đọc lại trang in.
- Gắn dạng là phán đoán của người lập, chưa có người thứ hai soát.
- Chưa tìm bài gần giống trong kho (`gan_giong_kho` để rỗng).
- Mới rà lỗi in ở mức tình cờ khi chép; không giải bài nào.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Dillian |
