# Đọc từng bước 80 câu lô c, bộ đo cuối
Phiên bản: v1.00 · 2026-12-30 · (QC) June · thẻ K-GEOSOL280

Nguồn: gói đọc lô c (E163 đến E243, không có E218), đầu ra `runs/B10-C3-soan-hai`. Dữ liệu từng câu: `DOC-T4-c.jsonl`.

## 1. Kết quả
| Mục | Số câu |
|---|---|
| Đáp số khớp chuẩn | 80 / 80 |
| Đáp số lệch | 0 |
| Mức nặng | 0 |
| Mức vừa | 0 |
| Mức nhẹ | 3 |
| Không thấy lỗi | 77 |
| Sai loại câu | 0 |
| Đề không đạt | 0 |
| Chứng minh sai | 0 (đọc 22 ý chứng minh ở 18 câu) |

Tính lại độc lập bằng máy (toạ độ, thể tích, quét số): 27 câu khó, tất cả khớp. Các câu còn lại soát bằng đọc và tính tay.

## 2. Lỗi nặng, vừa
Không có.

## 3. Lỗi nhẹ
| Câu | Chỗ | Lỗi | Đúng ra |
|---|---|---|---|
| E170 | bước 1, 2 | Kết luận B'D' ∥ (BDC') và AD' ∥ (BDC') chỉ từ việc song song với một đường nằm trong mặt phẳng, không nêu hai đường này không nằm trong (BDC'). | Thêm: B' ∉ (BDC') và A ∉ (BDC') nên B'D', AD' không nằm trong (BDC'). |
| E199 | phương án | Đề hỏi 'Đường chéo nào của mặt bên ADD'A'' nhưng hai phương án AA', AD là cạnh, không phải đường chéo; học sinh loại được ngay. Vẫn đúng một phương án đúng. | Hỏi 'Đường thẳng nào sau đây vuông góc với BC'?' hoặc thay hai nhiễu. AI đã tự báo ở chua_chac. |
| E237 | bước 4 | Câu trong ngoặc '(hoặc H trùng M không xảy ra do sin α < 1)' viết tối nghĩa, sai cú pháp; ý toán vẫn đúng. | Viết: 'Vì sin α < 1 nên MN không vuông góc với (P), do đó H khác M và tam giác NHM vuông tại H'. |

## 4. Lặp lại từ 2 lần
- Lỗi trong đề, lời giải: không có lỗi nào lặp lại.
- Lời dặn `chua_chac` lộ chuyện nội bộ mà thầy cô không hề nói: E204, E214 (vị trí đáp án A được đề nghị / yêu cầu), E220 (bản mô tả tách 3 ý). Không tính vào mức vì nằm ngoài đề và lời giải, nhưng thầy cô đọc sẽ khó hiểu.
- Bộ so bằng máy báo trượt nhầm 4 câu: E198 (cách ghi 10 m/s²), E220 (dấu chấm phẩy), E224 và E229 (tưởng hai phương án trùng). Cả bốn đều đạt.

## 5. Câu nghi chuẩn sai
Không có.

## Lịch sử
- v1.00 · 2026-12-30 · đọc đủ 80 câu lô c · (QC) June
