# Đọc T7, lô a (K-GEOSOL302)

Phiên bản: v1.00 · 2026-12-30 · (QC) June

Phạm vi: 139/139 câu của gói `goi-doc-t7-a.txt` (H002–H184), đọc từng bước, không gọi API. Dữ liệu từng câu: `DOC-T7-a.jsonl`.

## Số câu theo mức và đáp số

| Mức | Số câu |
|---|---|
| nang | 0 |
| vua | 0 |
| nhe | 5 |
| khong | 134 |

| Đáp số | Số câu |
|---|---|
| khớp chuẩn (so theo nội dung, từng ý) | 139 |
| lệch | 0 |

Loại câu đúng 139/139. Đề đạt 139/139. Ý chứng minh: 14 câu có, cả 14 đúng; 125 câu không có (`khong-co`).

Kiểm máy (toạ độ): H034, H046, H022, H122, diện tích H158 tại 3 vị trí; tính lại số H060, H061, H063, H068, H071, H078. Các câu còn lại kiểm tay.

## Lỗi nặng, vừa

Không có.

## Lỗi nhẹ

| Mã | Ý / bước | Trích | Đúng ra |
|---|---|---|---|
| H011 | đề | "Mặt phẳng $(P)$ ... cắt ... tại $M$, $N$, $P$" | mặt phẳng tên $(\alpha)$ (lặp lại theo lời thầy cô) |
| H014 | bước 2 | "cắt $SC$ tại $P$" trong khi mặt phẳng là $(P)$ | đổi tên mặt phẳng |
| H043 | bước 6 | "cắt $SB$, $SC$ lần lượt tại $Q$, $P$" trong khi mặt phẳng là $(P)$ | đổi tên mặt phẳng |
| H145 | a, bước 1 | "$\dfrac{CP}{CB}=\dfrac12$ khác $1-\dfrac13$" | so $BP/BC$ với $1-AN/AB$ (số trùng vì P là trung điểm) |
| H145 | b, bước 5 | "Mà $Q$ thuộc cạnh $DC$" | thiếu một dòng lí do |
| H165 | b, bước 2 | "của tam giác $IAB$... nên $P$ nằm trong tam giác $SAB$" | câu bỏ lửng; IB là trung tuyến của SAB |

## Lỗi lặp lại (từ 2 lần)

- Trùng tên mặt phẳng $(P)$ với điểm $P$: 3 câu (H011, H014, H043).
- `chua_chac` (lời gửi thầy cô) chứa lời nội bộ: "bản mô tả tách thành ... ý" (H106, H135), "toạ độ kiểm máy lấy tạm AB=4" (H042). Không tính vào mức.

## Câu nghi chuẩn sai

Không thấy đáp án chuẩn nào sai về giá trị. Ghi nhận, không sửa:

- Câu đúng / sai: nhiều khoá chuẩn xếp a–d theo thứ tự đề gốc, khác thứ tự yêu cầu (ví dụ H025, H026, H038, H057; H136, H159, H168 có ghi rõ trong ghi chú chuẩn). Máy so theo chữ cái sẽ chấm sai.
- H103: chuẩn 25,7 (một chữ số), AI làm tròn 26; thầy cô không nêu cách làm tròn. Đọc là khớp.
- H121: "làm tròn đến hàng chục" (đáp 50) theo đúng lời thầy cô; nhiều khả năng đề gốc gõ nhầm.

## Lịch sử

- v1.00 · 2026-12-30 · đọc đủ 139 câu lô a · (QC) June
