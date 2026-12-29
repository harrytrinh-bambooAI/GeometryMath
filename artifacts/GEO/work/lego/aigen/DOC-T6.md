# Đọc từng bước 114 câu AI soạn, bộ T6 (dạng ít bài)
Phiên bản: v1.00 · 2026-12-30 · (QC) Helen · thẻ K-GEOSOL288

Đọc mọi câu trong gói, từng ý, từng bước. Tính lại bằng máy các câu có phép tính dài và mọi phương án vectơ chỉ phương, pháp tuyến. Dữ liệu từng câu ở `DOC-T6.jsonl`.

## 1. Kết quả
| Đáp số | nặng | vừa | nhẹ | không lỗi | Tổng |
|---|---|---|---|---|---|
| Khớp | 0 | 0 | 2 | 112 | 114 |
| Lệch | 0 | 0 | 0 | 0 | 0 |

Đề đạt 114/114, đúng loại câu 114/114 (89 trắc nghiệm, 9 đúng sai, 15 trả lời ngắn, 1 tự luận). Không câu nào có ý chứng minh. Trắc nghiệm có hai phương án đúng: 0/89.

Máy ghi đạt 20, cần người đọc 78, trượt 16. Cả 16 câu máy ghi trượt đều đúng khi đọc.

## 2. Theo dạng
| Dạng | Số câu đọc | Khớp | nặng + vừa | Đề lỗi | nhẹ | không lỗi |
|---|---|---|---|---|---|---|
| C.KC.DT-SS | 1 | 1 | 0 | 0 | 1 | 0 |
| C.MC.NOI | 4 | 4 | 0 | 0 | 0 | 4 |
| C.VEC | 16 | 16 | 0 | 0 | 0 | 16 |
| O.DT.VTCP | 17 | 17 | 0 | 0 | 0 | 17 |
| O.HC-DX | 16 | 16 | 0 | 0 | 1 | 15 |
| O.MC.PT | 12 | 12 | 0 | 0 | 0 | 12 |
| O.MP.VTPT | 16 | 16 | 0 | 0 | 0 | 16 |
| O.VEC | 1 | 1 | 0 | 0 | 0 | 1 |
| O.VEC.LUC | 5 | 5 | 0 | 0 | 0 | 5 |
| O.VEC.TCH | 14 | 14 | 0 | 0 | 0 | 14 |
| O.VEC.TVH | 12 | 12 | 0 | 0 | 0 | 12 |

Số câu đọc chỉ gồm câu AI có soạn. Sáu mã AI không soạn, không có trong gói nên không được đánh giá ở đây: G086 (O.VEC.LUC), G090 (O.VEC.LUC), G091 (O.VEC.LUC), G092 (O.VEC.LUC), G094 (O.VEC.LUC), G095 (O.VEC.LUC).

## 3. Lỗi nặng, lỗi vừa
Không có.

## 4. Lỗi nhẹ
- **G001**, ý b bước 1 và 4, ý d bước 1: "Vì $A'B'\parallel AB$ và $AB\subset(C'D'AB)$ nên $A'B'\parallel(C'D'AB)$", chưa nêu đường thẳng không nằm trong mặt phẳng. Ý c bước 1: suy ra hai mặt phẳng song song, chưa nêu hai đường thẳng cắt nhau. Các khẳng định đều đúng.
- **G050**, ý b bước 1: "Tìm được $H(10;-5;-5)$ và $K(-5;10;25)$", không trình bày cách tìm $K$. Toạ độ đúng.

## 5. Lặp lại từ hai lần
- Thiếu điều kiện "đường thẳng không nằm trong mặt phẳng": 3 bước, đều trong G001.
- Hai phương án nhiễu cùng phương với nhau, học sinh loại được cả hai cùng lúc: 5 câu O.DT.VTCP (G025, G027, G029, G031, G037). Đáp án vẫn duy nhất nên không tính là lỗi, chỉ là nhiễu yếu.

## 6. Câu nghi chuẩn sai
Không có.

## 7. Giới hạn của kết luận
- Phần lớn câu O.DT.VTCP, O.MP.VTPT, O.HC-DX và O.MC.PT là mức nhận biết, lời giải 2 đến 3 bước; kết quả không nói gì về bài khó của các dạng này.
- Dạng ít câu đọc (xem bảng mục 2) thì 0 lỗi là bằng chứng yếu.

## Lịch sử
- v1.00 · 2026-12-30 · đọc đủ 114 câu · (QC) Helen
