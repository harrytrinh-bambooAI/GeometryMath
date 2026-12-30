# Danh mục bài toạ độ SBT Toán 12 tập 2 (Cánh diều) theo mã dạng
Phiên bản: v1.01 · 2026-12-30 · (QC) Alice · thẻ K-GEOSOL325 · chưa gọi AI

## 1. Tóm tắt
- 103 bài của Chương V (trang in 40-71, lời giải trang in 71-80; số trang PDF trùng số trang in): 75 bài tập (số 1 đến 75, đủ) và 28 ví dụ.
- 103 bài đều có đáp số hoặc lời giải trong sách. 97 bài có đáp số, 55 bài có lời giải (phần còn lại chỉ cho chữ cái, Đ / S, kết quả, hoặc là chứng minh không có đáp số).
- Kiểu câu: tự luận 47, trắc nghiệm 39, đúng / sai 11, chứng minh 6. 6 bài có hình hoặc ảnh.
- Bù được cho 7 dạng thiếu: chỉ O.MC, 5 bài.

Chữ đề và lời giải sách ở `materials/input-raw/sgk/BAI-SBT12T2CD.jsonl` (ngoài git). Tệp `DANH-MUC-SBT12T2CD.jsonl` không có chữ của sách.

Mã: `sbt12cd2-<số>` bài tập; `sbt12cd2-c5s<mục>-vd<n>` ví dụ.

**Trùng mã với tập 1:** số bài của tập 2 bắt đầu lại từ 1, nên `sbt12cd2-1` đến `sbt12cd2-43` có ở cả hai danh mục (`SBT12T1CD` và `SBT12T2CD`) và là hai bài khác nhau. Khi gộp phải dùng cặp (mã sách, mã bài), hoặc đổi tiền tố. Mã ở đây giữ đúng như thẻ giao.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng cột lớn hơn số bài.

| Dạng | Nghĩa | Số bài | có đáp số hoặc lời giải | có lời giải |
|---|---|---|---|---|
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng (hình khối) | 2 | 2 | 2 |
| O.DT.PT | Viết phương trình đường thẳng | 12 | 12 | 7 |
| O.DT.VTCP | Đọc vectơ chỉ phương / điểm thuộc đường thẳng | 9 | 9 | 4 |
| O.GOC | Góc bằng toạ độ | 20 | 20 | 13 |
| O.HC-DX | Hình chiếu vuông góc, điểm đối xứng | 1 | 1 | 1 |
| O.KC | Khoảng cách bằng toạ độ | 10 | 10 | 6 |
| O.MC | Mặt cầu (ngoài đọc và viết phương trình) | 5 | 5 | 5 |
| O.MC.DOC | Đọc tâm, bán kính; điều kiện là mặt cầu | 13 | 13 | 5 |
| O.MC.PT | Viết phương trình mặt cầu | 15 | 15 | 8 |
| O.MP.PT | Viết phương trình mặt phẳng | 17 | 17 | 13 |
| O.MP.VTPT | Đọc vectơ pháp tuyến / điểm thuộc mặt phẳng | 14 | 14 | 6 |
| O.VEC.TCH | Tích có hướng | 1 | 1 | 1 |
| O.VEC.TOADO | Toạ độ điểm / vectơ, trung điểm, trọng tâm | 6 | 6 | 4 |
| O.VEC.TVH | Tích vô hướng, độ dài | 2 | 2 | 1 |
| O.VTTD | Vị trí tương đối, giao điểm, vuông góc / song song | 17 | 17 | 15 |

Theo quy ước của `DANH-MUC-SGK12T2.md`, bài vuông góc hoặc song song trong Oxyz xếp vào O.VTTD.

## 3. Bảy dạng chưa mở
| Dạng | Còn thiếu (đợt B11) | Sách này có | Bài |
|---|---|---|---|
| C.KC.DT-SS | 6 | 0 | - |
| C.MC.NOI | 7 | 0 | - |
| C.SS.DT-DT | 1 | 0 | - |
| C.VEC.LUC | 10 | 0 | - |
| C.VT.THUA-NHAN | 11 | 0 | - |
| O.MC | 11 | 5 | c5s3-vd10, 51, 53, 54, 75 |
| O.VEC | 9 | 0 | - |

- O.MC còn thiếu 6. Năm bài đều đọc chữ là đủ (ảnh ở vd10 và 54 chỉ minh hoạ), đều có lời giải trong sách:
  - `c5s3-vd10`: tìm điểm là giao bốn mặt cầu.
  - `51`: điểm trong / trên / ngoài mặt cầu (b, c, d) và giao đường thẳng với mặt cầu (g).
  - `53`: giao đường thẳng với mặt cầu.
  - `54`, `75`: một vị trí có nằm trong vùng cầu hay không.
- Không có bài nào về vị trí tương đối mặt phẳng - mặt cầu, đường tròn giao tuyến, tiếp xúc hay cực trị trên mặt cầu.
- Không có bài O.VEC chung: các bài vectơ đều rơi vào mã con (O.VEC.TOADO, TCH, TVH).

## 4. Dạng MOI
Không có.

## 5. Bài nghi sách in sai
Đã tính lại đáp số cả 5 bài O.MC: khớp sách. Không có bài O.VEC. Lượt đọc cũng rà nhanh đáp số các bài còn lại, không thấy đáp số sai.

| Bài | Vấn đề |
|---|---|
| sbt12cd2-63 | Nghi phương trình mặt phẳng in sai: các phương án nhiễu gợi ý mặt phẳng khác; với đề như in thì đáp án A đúng |
| sbt12cd2-48 | Phương án A và C in giống nhau; đáp án D vẫn đúng |
| sbt12cd2-31 | Ý c gọi đường thẳng là d, đề đặt tên khác; đáp số không đổi |

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai; lời giải được chép rút gọn, giữ các bước và số.
- Chưa tìm bài gần giống trong kho.
- Gán dạng là phán đoán của người lập, chưa có người thứ hai soát.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Alice |
| v1.01 | 2026-12-30 | Đổi tiền tố mã sang sbt12cd2- vì trùng mã với tập 1 | Jarvis |
