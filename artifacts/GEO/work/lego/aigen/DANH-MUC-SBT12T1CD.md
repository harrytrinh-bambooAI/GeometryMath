# Danh mục bài vectơ, toạ độ SBT Toán 12 tập 1 (Cánh diều) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Jenny · thẻ K-GEOSOL323 · chưa gọi AI

## 1. Tóm tắt
- 61 bài của Chương II (trang in 54-78, lời giải trang in 78-85): 43 bài tập (số 1 đến 43, đủ) và 18 ví dụ.
- 59 bài có đáp số trong sách, 34 bài có lời giải (phần còn lại là trắc nghiệm chỉ cho chữ cái, hoặc chứng minh không có đáp số).
- Chương này không có bài tính công. Bài về lực: ví dụ 5 (mục 1), bài 9 (không toạ độ) và ví dụ 8 (mục 3, có toạ độ).

Chữ đề và lời giải sách ở `materials/input-raw/sgk/BAI-SBT12T1CD.jsonl` (ngoài git). Tệp `DANH-MUC-SBT12T1CD.jsonl` không có chữ của sách.

Mã: `sbt12cd-<số>` bài tập; `sbt12cd-c2s<mục>-vd<n>` ví dụ.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng cột lớn hơn số bài.

| Dạng | Nghĩa | Số bài | có đáp số hoặc lời giải | có lời giải |
|---|---|---|---|---|
| C.VEC | Vectơ trong hình khối (tổng, tích vô hướng, độ dài) | 12 | 12 | 7 |
| C.VEC.LUC | Ứng dụng vectơ: hợp lực, cân bằng, công | 2 | 2 | 2 |
| O.VEC | Điểm – vectơ | 2 | 2 | 0 |
| O.VEC.LUC | Ứng dụng vectơ Oxyz: hợp lực, cân bằng, công | 1 | 1 | 1 |
| O.VEC.TCH | Tích có hướng, diện tích, thể tích bằng tọa độ | 4 | 4 | 4 |
| O.VEC.TOADO | Tọa độ điểm / vectơ, trung điểm, trọng tâm, hình bình hành | 33 | 33 | 18 |
| O.VEC.TVH | Tích vô hướng, độ dài, góc hai vectơ | 14 | 14 | 8 |

## 3. Bảy dạng chưa mở
| Dạng | Còn thiếu (đợt B11) | Sách này có | Bài |
|---|---|---|---|
| C.KC.DT-SS | 6 | 0 | - |
| C.MC.NOI | 7 | 0 | - |
| C.SS.DT-DT | 1 | 0 | - |
| C.VEC.LUC | 10 | 2 | c2s1-vd5, 9 |
| C.VT.THUA-NHAN | 11 | 0 | - |
| O.MC | 11 | 0 | - |
| O.VEC | 9 | 2 | 3, 6 |

- C.VEC.LUC bù 2 bài (còn thiếu 8). Bài 9 phải thêm giả thiết mới dùng được (mục 5).
- O.VEC bù 2 bài (còn thiếu 7). Cả hai là trắc nghiệm không gắn toạ độ; `c2s1-6` mang cả mã C.VEC.
- O.VEC.LUC (có toạ độ, không nằm trong bảy dạng) có 1 bài: `c2s3-vd8`.

## 4. Dạng MOI
Không có.

## 5. Bài nghi sách sai hoặc dễ tranh cãi
Đã tính lại đáp số của cả 61 bài: khớp sách, không có đáp số sai.

| Bài | Vấn đề |
|---|---|
| sbt12cd-9 | Nghi đề thiếu: không cho tam giác ABC đều, lời giải tự dùng |
| sbt12cd-3 | Các phương án sai chỉ khác cách viết thứ tự hệ số |
| sbt12cd-c2s3-vd8 | Chiều lực theo quy ước của sách (hướng xuống); hiểu là lực dây kéo vật thì đổi dấu |

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai; lời giải dài được chép rút gọn, giữ các bước và số.
- Chưa tìm bài gần giống trong kho.
- Gán dạng là phán đoán của người lập, chưa có người thứ hai soát.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Jenny |
