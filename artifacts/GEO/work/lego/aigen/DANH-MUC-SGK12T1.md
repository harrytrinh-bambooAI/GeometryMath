# Danh mục bài vectơ và toạ độ SGK Toán 12 tập 1 (Kết nối tri thức) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Helen · thẻ K-GEOSOL315 · chưa gọi AI

## 1. Tóm tắt
- 94 bài chương II (trang in 45-74): 42 bài tập 2.1-2.42, 23 ví dụ, 23 luyện tập, 6 vận dụng. Không tính hoạt động (HĐ) và câu hỏi nhanh.
- Số đầu, số cuối: 2.1-2.42; Bài 6: vd1-vd11, lt1-lt11, vdg1-vdg4; Bài 7: vd1-vd5, lt1-lt5, vdg1-vdg2; Bài 8: vd1-vd7, lt1-lt7.
- Sách không có phần đáp số cuối sách: đã xem trang in 99-100 (bảng tra cứu, thuật ngữ) và hai trang cuối (trang xuất bản, bìa sau).
- 23 bài có lời giải, đều là ví dụ; 16 trong số đó có đáp số (7 ví dụ còn lại là chứng minh hoặc giải thích). Không bài 2.x nào có lời giải hay đáp số.
- Kiểu câu: tự luận 55, chứng minh 17, giải thích 10, trắc nghiệm 10, đúng / sai 2.

Chữ đề và lời giải sách ở `materials/input-raw/sgk/BAI-SGK12T1.jsonl` (ngoài git). Tệp `DANH-MUC-SGK12T1.jsonl` không có chữ của sách.

Mã: `sgk12-2.x` bài tập; `sgk12-b<bài>-vd<n>` ví dụ, `-lt<n>` luyện tập, `-vdg<n>` vận dụng.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng các cột lớn hơn số bài. "Đọc chữ là đủ" bỏ bài phải xem hình và bài dựa vào đề của bài khác. Cột "Đã đo" lấy mẫu số ở mục "Đợt B11" của `KET-QUA-B10.md`.

| Dạng | Nghĩa | SGK: số bài | trong đó bài 2.x | đọc chữ là đủ | có lời giải sách | đọc chữ đủ và có lời giải | Đã đo |
|---|---|---|---|---|---|---|---|
| O.VEC.TOADO | Toạ độ điểm / vectơ, trung điểm, trọng tâm, khoảng cách hai điểm | 39 | 18 | 31 | 10 | 9 | 30 |
| C.VEC | Vectơ trong hình khối | 37 | 15 | 33 | 11 | 11 | 18 |
| O.VEC.TVH | Tích vô hướng, độ dài, góc hai vectơ | 14 | 8 | 13 | 3 | 3 | 29 |
| O.VEC | Điểm - vectơ (khái niệm, lập hệ toạ độ) | 7 | 3 | 6 | 1 | 1 | 2 |
| C.VEC.LUC | Lực, cân bằng, công (không toạ độ) | 4 | 2 | 4 | 0 | 0 | 1 |
| O.VEC.LUC | Lực, công (cùng 4 bài trên) | 4 | 2 | 4 | 0 | 0 | 11 |
| C.KC.DIEM-MP | Khoảng cách điểm - mặt phẳng | 1 | 1 | 1 | 0 | 0 | 29 |
| C.GT.DONG-QUY | Thẳng hàng (2.37 ý b) | 1 | 1 | 1 | 0 | 0 | 16 |
| O.GOC | Góc bằng toạ độ (b8-lt6) | 1 | 0 | 1 | 0 | 0 | 28 |

"Đọc chữ là đủ" là phán đoán của người lập, chưa có người thứ hai soát.

## 3. Bảy dạng thiếu
| Dạng | Đã đo | Còn thiếu tới 11 | Sách này bù được |
|---|---|---|---|
| C.VEC.LUC | 1 | 10 | 4 bài (b6-vdg3, b6-vdg4, 2.3, 2.9), đều đọc chữ đủ: thiếu 6. Không bài nào có đáp án trong sách. b6-vdg3 cùng đề với bài kho `oxd5-34`, không phải bài mới. Chỉ b6-vdg3 hỏi một số; ba bài kia là giải thích, máy khó chấm (b6-vdg4 còn có ý hỏi mở) |
| O.VEC | 2 | 9 | 7 bài (b6-vdg1, b6-vdg2, b7-vd1, b7-lt1, 2.1, 2.13, 2.14), 6 đọc chữ đủ: còn thiếu 2 kể cả dùng cả 7; chỉ tính bài đọc chữ đủ thì thiếu 3. 1 bài có lời giải sách (b7-vd1). 2.1 và 2.13 là đúng / sai, chấm được nếu soạn đáp án |
| C.KC.DT-SS, C.MC.NOI, C.SS.DT-DT, C.VT.THUA-NHAN, O.MC | - | - | 0. Chương II không có các dạng này |

## 4. Dạng MOI
Không có. Hai chỗ xếp tạm, người giữ bộ mã nên xem:
- Bài lực, công không có toạ độ: kho gắn câu máy bay (`oxd5-34`) là O.VEC.LUC, thẻ này ưu tiên C.VEC.LUC. Cả 4 bài mang cả hai mã; khi đếm bù chỉ đếm một lần.
- Bài lập, mô tả hệ toạ độ (b7-vd1, b7-lt1, 2.13, 2.14) xếp O.VEC vì không mã nào nói về hệ trục.

Khoảng cách giữa hai điểm xếp O.VEC.TOADO theo quy ước đã dùng khi gắn nhãn kho (`materials/input/read/read9.jsonl`).

## 5. Bài nghi sách in sai
Chưa thấy. Chỉ tính lại nhanh các câu 2.29-2.34 và vài ví dụ; chưa giải toàn bộ.

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai.
- Không tìm bài gần giống trong kho (chỉ ghi một bài tình cờ thấy).
- Đề trỏ sang bài khác ("Trong Ví dụ ...") được giữ nguyên, ghi "dựa đề" ở `ghi_chu`. Một số đề "tình huống mở đầu" đã chép kèm dữ kiện, nên không còn là nguyên văn ở đoạn đó.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Helen |
