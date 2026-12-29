# Đọc từng bước 79 câu, lô b (E082–E162)
Phiên bản: v1.00 · 2026-12-30 · (QC) Jennie · thẻ K-GEOSOL279

Nguồn: gói đọc lô b (79 câu) và chuẩn `CHUAN-T4-b.jsonl`. Dữ liệu từng câu: `DOC-T4-b.jsonl`.

## 1. Kết quả

| Mức | Số câu | Đáp số khớp | Đáp số lệch |
|---|---|---|---|
| Nặng | 0 | 0 | 0 |
| Vừa | 0 | 0 | 0 |
| Nhẹ | 2 | 2 | 0 |
| Không thấy lỗi | 77 | 77 | 0 |
| Cộng | 79 | 79 | 0 |

- Loại câu: đúng 79 / 79. Đề: đạt 79 / 79.
- 15 câu có ý chứng minh, tính cả hai ý "có song song không, vì sao" của E156: 15 / 15 đúng.

## 2. Lỗi nặng và vừa

Không có câu nào.

## 3. Lỗi nhẹ

| Câu | Chỗ | Lỗi | Cách sửa |
|---|---|---|---|
| E134 | Đề | Thầy cô ra 2 ý a, b; câu soạn tách thành 5 ý. Đủ điều hỏi, đúng thứ tự | Giữ 2 ý như lời thầy cô |
| E134 | Ý a, bước 1 và 2 | "$AC\not\subset(BC'A')$", "$AD'\not\subset(BC'A')$" ghi ra mà không nói vì sao | Thêm: $A\notin(BC'A')$ vì $(BC'A')\cap(ABB'A')=A'B$ và $A\notin A'B$ |
| E151 | Đề | Thầy cô ra 2 ý a, b; câu soạn tách thành 4 ý. Đủ điều hỏi, đúng thứ tự | Giữ 2 ý như lời thầy cô |

## 4. Lỗi lặp lại từ 2 lần

Tách ý khác cách chia của thầy cô: 2 lần (E134, E151). Cả hai lần, một ý của thầy cô chứa nhiều câu hỏi.

## 5. Câu nghi chuẩn sai

Không có câu nào có đáp số chuẩn sai. Một ghi chú thừa: chuẩn E102 ý c nêu trường hợp IM song song SC, nhưng trường hợp này không xảy ra. M nằm ngoài đoạn AC, còn IM // SC buộc M nằm trong đoạn AC. Đáp số chuẩn vẫn đúng.

## 6. Chỗ máy so báo trượt

| Câu | Máy báo | Kết luận khi đọc |
|---|---|---|
| E090 | Hai phương án cùng giá trị | Báo nhầm: BF = 3/4 BD và BF = 1/4 BD khác nhau |
| E122 | Mất số liệu 30^0 | Báo nhầm: đề có $30^\circ$ |
| E144 | Mất số liệu 9 | Báo nhầm: "tất cả các cạnh bằng 2a" đủ ý 9 cạnh |

Các câu máy ghi "cần người đọc" đều khớp; phần lớn chỉ khác tên điểm hoặc cách viết.

## 7. Cách kiểm và giới hạn

- Đọc từng bước của mọi ý, và đọc thêm dòng kết của từng ý trong đầu ra gốc `runs/B10-C3-soan-hai/out` vì gói đọc không in dòng này.
- Tính lại bằng toạ độ: 61 / 61 phép so khớp, gồm phần lớn đáp số khoảng cách, diện tích, bán kính.
- Dựng lại thiết diện bằng toạ độ cho E083, E088, E089, E090, E091, E093, E096, E152, E154: đúng cạnh bị cắt và đúng tỉ số.
- Toạ độ chỉ kiểm một hình cụ thể cho mỗi câu. Các ý chứng minh, giao tuyến và câu đúng sai còn lại được kiểm bằng cách đọc.
- Thêm điều kiện để hình tồn tại hoặc không suy biến (E087, E088, E091, E093, E129, E133, E155) không tính là lỗi, vì không đổi bài và AI có báo ở mục chưa chắc.

## Lịch sử

- v1.00 · 2026-12-30 · Bản đầu, đọc đủ 79 câu · (QC) Jennie
