# Danh mục bài hình học Sách bài tập Toán 11 tập 2 (Kết nối tri thức) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) June · thẻ K-GEOSOL314 · chưa gọi AI

## 1. Tóm tắt
- 88 bài: 56 bài tập chương VII (7.1-7.56, đủ, không sót số), 12 bài hình của ôn tập cuối năm (18-24 và 39-43), 20 ví dụ (Bài 22-27).
- 71 bài có lời giải trong sách; 17 câu trắc nghiệm chỉ có chữ cái đáp án. Cả 88 bài có ít nhất một trong hai.
- 75 bài có đáp số; 13 bài còn lại là chứng minh hoặc giải thích không có giá trị để so.
- 4 bài có hình hoặc ảnh đi kèm đề (`co_hinh`): b22-vd3, b25-vd4, 7.5, 7.56. Hình chỉ nằm trong lời giải không tính. b22-vd3 bắt buộc xem ảnh.
- Kiểu câu: tự luận 56, trắc nghiệm 17, chứng minh 12, giải thích 3.
- **8 bài nghi sách in sai** (mục 4). Không dùng đáp án sách của 8 bài này để chấm AI.

Chữ đề và lời giải ở `materials/input-raw/sgk/BAI-SBT11T2.jsonl` (ngoài git). Tệp `DANH-MUC-SBT11T2.jsonl` không có chữ của sách. Trang PDF = trang in + 1.

Mã: `sbt11-7.x` bài tập chương VII; `sbt11-on-<số>` ôn tập cuối năm; `sbt11-b<bài>-vd<n>` ví dụ.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng các cột lớn hơn số bài. "Dùng được" bỏ bài có hình kèm đề và bài nghi in sai.

| Dạng | Nghĩa | Số bài | trong đó bài tập | có đáp số hoặc lời giải | dùng được |
|---|---|---|---|---|---|
| C.DAI | Độ dài đoạn / tỉ số độ dài | 3 | 2 | 3 | 2 |
| C.GOC.DT-DT | Góc đường thẳng – đường thẳng | 10 | 8 | 10 | 8 |
| C.GOC.DT-MP | Góc đường thẳng – mặt phẳng | 13 | 10 | 13 | 13 |
| C.GOC.MP-MP | Góc hai mặt phẳng / góc nhị diện | 11 | 7 | 11 | 8 |
| C.GT.DONG-QUY | Đồng quy / thẳng hàng / cố định | 1 | 1 | 1 | 1 |
| C.GT.HINH-GI | Một tứ giác / thiết diện là hình gì (hỏi hoặc chứng minh là hình bình hành, hình thang…) | 1 | 0 | 1 | 1 |
| C.KC.CHEO | Khoảng cách hai đường thẳng chéo nhau | 14 | 12 | 14 | 14 |
| C.KC.DIEM-DT | Khoảng cách điểm – đường thẳng | 4 | 3 | 4 | 3 |
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng | 10 | 8 | 10 | 9 |
| C.KC.DT-SS | Khoảng cách hai đường thẳng song song | 2 | 1 | 2 | 2 |
| C.KC.SS | Khoảng cách đường ∥ mặt, hai mặt song song | 2 | 1 | 2 | 2 |
| C.TT.CAT | Thể tích phần khối bị mặt phẳng chia | 1 | 1 | 1 | 0 |
| C.TT.KHOI | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | 22 | 19 | 22 | 20 |
| C.TT.TI-SO | Tỉ số thể tích | 2 | 2 | 2 | 2 |
| C.VEC.LUC | Ứng dụng vectơ: hợp lực, cân bằng, công | 1 | 1 | 1 | 1 |
| C.VG.DT-DT | Hai đường thẳng vuông góc | 6 | 5 | 6 | 6 |
| C.VG.DT-MP | Đường thẳng vuông góc mặt phẳng | 13 | 10 | 13 | 13 |
| C.VG.MP-MP | Hai mặt phẳng vuông góc | 6 | 6 | 6 | 6 |
| C.VT | Vị trí tương đối / hình biểu diễn / đếm (lý thuyết) | 1 | 1 | 1 | 1 |

## 3. Bảy dạng thiếu
| Dạng | Còn thiếu tới 11 | SBT tập 2 có | Bài |
|---|---|---|---|
| C.KC.DT-SS | 6 | 2 | b26-vd2, 7.27 |
| C.MC.NOI | 7 | 0 | - |
| C.SS.DT-DT | 1 | 0 | - |
| C.VEC.LUC | 10 | 1 | 7.26 |
| C.VT.THUA-NHAN | 11 | 0 | - |
| O.MC | 11 | 0 | - |
| O.VEC | 9 | 0 | - |

- C.KC.DT-SS: hai bài đều là một ý trong bài nhiều ý, bù được 2 trên 6.
- C.VEC.LUC: 7.26 là câu giải thích hướng lăn do hợp lực, máy khó chấm; gắn mã này là phán đoán.
- Sách không có toạ độ, mặt cầu, nên các dạng O.* và C.MC.NOI không bù được.

## 4. Bài nghi sách in sai
Đã tính lại bằng toạ độ ở cả 8 bài. Chưa có người thứ hai soát, chưa đối chiếu bản đính chính của nhà xuất bản.

| Bài | Trang in đề | Nội dung sai |
|---|---|---|
| sbt11-7.18 | 31 | đề hỏi khoảng cách BH = AB.cos60 = 500 cm; lời giải tính độ cao AH = 866 cm |
| sbt11-7.23 | 34 | đáp số đúng là 1/3, không phải 2/9 |
| sbt11-7.24 | 34 | đúng là -1/2, không phải -3/4 |
| sbt11-7.34 | 41 | SO = a.sqrt3/2 nên V = a^3.sqrt3/6 |
| sbt11-7.48 | 42 | tới BB' khoảng cách bằng a (không có trong phương án); đáp án B đúng nếu đề là đường thẳng BC' |
| sbt11-7.49 | 42 | A, B, C', D' đồng phẳng nên thể tích bằng 0; đáp án a^3/3 ứng với tứ diện ACB'D' |
| sbt11-7.56 | 43 | MH = AD = 1,5 m (không phải 1 m) và phần nước là lăng trụ đáy hình thang, không phải chóp cụt; V đúng xấp xỉ 1,00 m^3 |
| sbt11-on-20 | 69 | khoảng cách đúng là a.sqrt21/14, không có trong bốn phương án |

Điểm nhẹ, đáp số không đổi: 7.5 (đề cho chiều cao, lời giải dùng làm cạnh bên); 7.12 (lời giải coi sàn nằm ngang).

## 5. Dạng MOI
| Tên dạng | Số bài | Bài | Ghi chú |
|---|---|---|---|
| Cực trị thể tích khối | 1 | 7.40 | Bộ mã chỉ có cực trị cho Oxyz (O.CUC-TRI). Cũng mang mã C.TT.KHOI |

## 6. Giới hạn
- Đề chép từ ảnh quét bằng mắt; lời giải chép rút gọn (giữ các bước và kết quả, bỏ câu dẫn và hình), không phải nguyên văn từng chữ. Chưa đối chiếu lần hai.
- Gắn dạng là phán đoán của một người.
- Chưa tìm bài gần giống trong kho (`gan_giong_kho` để trống).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) June |
