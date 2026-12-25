# Input đề thật đợt 6 (K-GEODATA11) · lô cd6 (tự luận nhiều ý)
Phiên bản: v1.00 · 2026-12-26 · (BA) Celine

## Kết quả
- `items/cd6.jsonl`: **167** bài tự luận hình không gian lớp 11. 167 / 167 có từ 2 ý (`parts`, tổng 424 ý), 167 / 167 có lời giải và đáp án chép từ nguồn.
- **Chưa đạt chỉ tiêu 180 bài mới (thiếu 13).** Không độn bài một ý.
- Toàn kho sau lô (đo lúc bàn giao, gồm lô của người khác): 3.057 mục, không trùng **3.021** (mốc 3.000 đã qua). `check_input.py`: lỗi 0. `check_tags.py`: lỗi 0.
- `manifest/cd6.csv`: url và sha256 chép từ manifest các lô trước. Không tải thêm gì.

## Theo nguồn
| Mục | Tệp (trong `input-raw/`) |
|---:|---|
| 36 | `lop11/tai-lieu-quan-he-vuong-goc-trong-khong-gian-toan-11-ctst.pdf` |
| 33 | `lop11/tai-lieu-quan-he-song-song-trong-khong-gian-toan-11-ctst.pdf` |
| 23 | `lop11/bai-giang-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf` |
| 21 | `lop11/bai-giang-quan-he-song-song-trong-khong-gian-toan-11-knttvcs.pdf` |
| 19 | `lop11/quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf` |
| 18 | `lop11/bai-giang-quan-he-vuong-goc-trong-khong-gian-toan-11-ctst.pdf` |
| 9 | `lop11/duong-thang-va-mat-phang-quan-he-song-song-trong-khong-gian-toan-11-ctst.pdf` |
| 8 | `lop11/chuyen-de-quan-he-song-song-trong-khong-gian-toan-11-knttvcs.pdf` |

## Bỏ trùng
- Bỏ bài giống kho hoặc giống nhau trong lô: độ giống cụm 6 ký tự của đề + các ý trên 0,6, cộng danh sách 31 bài (phần lớn giống 0,43–0,6) đã soát tay là cùng một bài viết khác câu chữ.
- Sách giáo trình trùng nhau nhiều (cùng ví dụ ở ba bộ sách và ở các lô lop11*), đây là lý do thiếu 13 bài.

## Cách làm và giới hạn
- Gõ lại từ ảnh trang (`extract = ocr`, `confidence = 0.9`). Công thức trong `$…$`. Lời giải giữ các bước, gộp thành một đoạn, có chỗ rút gọn; `answer` do người gõ tóm tắt từ lời giải.
- **Đáp án và lời giải chưa được kiểm tính.** Chỗ nguồn viết sai hoặc lệch được giữ và ghi `(nguồn viết …)` trong lời giải.
- `page` là số trang của tệp PDF, không phải số in trên trang.
- Chưa cắt ảnh hình; cờ `has_figure` không đáng tin cho lô này.
- Người gắn thứ hai (`read/`) chưa chạy cho lô này.

## Tự soát
- Đối chiếu với ảnh trang nguồn hơn 20 bài lấy ngẫu nhiên (`random.seed` 26, 27, 28); trong mẫu còn lại ở lô có 19 bài của hai lượt đầu và 6 bài gõ sau.
- Nội dung đề, ý, đáp án của mẫu không thấy sai. Lỗi tìm được là **số trang** (nhiều mục ghi trang đầu của cặp trang đã dựng); đã soát máy toàn lô và sửa. Còn 3 mục máy báo lệch trang vì sách lặp đoạn chữ (`cd6-cd174-56`, `cd6-cd66-224`, `cd6-cd115-231`), chưa soát lại từng mục.
- Người soát cũng là người gõ, chưa phải soát độc lập.

## Lịch sử
- v1.00 · 2026-12-26 · (BA) Celine · bản đầu (kèm `check_input.py` v1.07 nhận lô cd6).
