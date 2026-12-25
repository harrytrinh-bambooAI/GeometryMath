# Input đề thật đợt 5 (K-GEODATA4) · lô cuoikyd5
Phiên bản: v1.01 · 2026-12-26 · (BA) Celine

## Kết quả
- `items/cuoikyd5.jsonl`: **261** mục, đủ đáp án 261 / 261 và lời giải 261 / 261, chép theo nguồn.
- Không trùng theo bộ đếm của `check_input.py`: **259**. Hai mục bị đếm trùng là `ck5-o61` (với `ck5-o43`) và `ck5-w41` (với `thithu-2025-daklak-p2-phaniicau1`): cùng 160 ký tự đầu đề, câu hỏi khác.
- Đã bỏ 5 mục trùng thật: góc A'B với đáy (trùng `l11d5-20`), lăng trụ trọng tâm (trùng `official-2018-tn18-101-tn42`), thể tích MBP.A'B'N (trùng trong lô), bồn khí hóa lỏng (trùng `t4-td3-tln3`), bóng VAR (trùng `oxyz-006`).
- `manifest/cuoikyd5.csv`: url và sha256 chép từ manifest các lô trước. Không tải thêm gì.

## Tên lô
Brief đặt tên `cuoikyd5`, nhưng nội dung là **sách chuyên đề và tài liệu luyện tập**, không phải đề cuối kỳ. `year` để trống.

## Theo nguồn
| Nguồn | Mục | hhkg | oxyz | TN | DS | TLN | TL | Tệp |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Dạng toán xác định góc giữa đường thẳng và mặt phẳng (11) | 39 | 39 | 0 | 39 | 0 | 0 | 0 | `lop11/dang-toan-xac-dinh-goc-giua-duong-thang-va-mat-phang-toan-11.pdf` |
| Trắc nghiệm thể tích khối đa diện vận dụng cao | 90 | 90 | 0 | 90 | 0 | 0 | 0 | `lop11/bai-tap-trac-nghiem-the-tich-khoi-da-dien-van-dung-cao.pdf` |
| Ứng dụng tỷ số thể tích | 18 | 18 | 0 | 18 | 0 | 0 | 0 | `lop11/mot-so-ung-dung-hay-ve-ty-so-the-tich-trong-viec-giai-toan-trac-nghiem.pdf` |
| Toán thực tế quan hệ song song (11) | 11 | 11 | 0 | 0 | 0 | 0 | 11 | `lop11/chuyen-de-toan-thuc-te-quan-he-song-song-trong-khong-gian-toan-11.pdf` |
| Toán thực tế phương pháp tọa độ trong không gian (12) | 60 | 0 | 60 | 3 | 11 | 37 | 9 | `oxyz/toan-thuc-te-phuong-phap-toa-do-trong-khong-gian-toan-12.pdf` |
| Toán thực tế vectơ và hệ trục tọa độ (12) | 43 | 16 | 27 | 0 | 6 | 17 | 20 | `oxyz/toan-thuc-te-vecto-va-he-truc-toa-do-trong-khong-gian-toan-12.pdf` |
| **Tổng** | **261** | **174** | **87** | **150** | **17** | **54** | **40** | |

## Sửa ở v1.01 (K-GEODATA11)
- Tách ý thành `parts`: `ck5-o19` (a–d), `ck5-o20` (a–e), `ck5-o23` (a, b), `ck5-o24` (a, b), `ck5-o50` (a, b, c).
- `topic`: `ck5-w35`, `ck5-w39` đổi `oxyz` → `hhkg`. Cột hhkg / oxyz trong bảng trên là số của v1.00; tổng sau sửa: hhkg 176, oxyz 85.
- `read/read9.jsonl` (nhãn người gắn thứ hai) làm theo bản cũ: 7 mục trên cần gắn lại.

## Cách làm và giới hạn
- Gõ lại từ ảnh trang (`extract = ocr`, `confidence = 0.9`). Đề giữ nguyên văn, công thức trong `$…$`, giữ lỗi của nguồn. Lời giải giữ các bước, gộp các dòng thành đoạn.
- **Đáp án và lời giải chưa được kiểm tính.** Đã thấy chỗ nguồn viết lệch: `ck5-o52` (viết t = (14 − 2√33)/13 thay vì √23; kết luận 1,22 km), `ck5-o55` (thiếu bình phương trong căn), `ck5-o23` (tọa độ A trong lời giải khác đề), `ck5-t12`, `ck5-t13` (lỗi chữ trong lời giải).
- Định dạng `TL` gồm cả bài trả lời một kết quả hoặc nhiều ý; `answer` của các mục này là câu tóm tắt do người gõ rút từ lời giải.
- 50 mục gắn `has_figure = true` theo từ khóa trong đề, chưa cắt ảnh; cờ có thể sót.
- Một số mục mức kiến thức thấp (giải thích hiện tượng song song) hoặc là bài vật lý dùng vectơ (lực căng dây, `ck5-w3..w17`, gắn `hhkg`): PO / BA quyết giữ hay loại.

## Tự soát 20 mục
- Mẫu: `random.seed(5)`, 20 mục, đối chiếu đề, lựa chọn, đáp án, lời giải với ảnh trang nguồn. **Sai 1** (`ck5-v40` thiếu cụm "(tham khảo hình vẽ)"), đã sửa.
- So máy toàn lô: khoá TN khớp "Chọn X", khoá DS khớp Đúng / Sai trong lời giải; TN đủ 4 lựa chọn, DS đủ 4 ý, số dấu `$` chẵn.
- Người soát cũng là người gõ, chưa phải soát độc lập.

## Còn nguồn
- Sách tỷ số thể tích mới lấy trang đầu (khối 0-15 trên 27 khối đã cắt trong 30 trang đầu, sách 105 trang); sách song song thực tế còn vài khối; lời giải của bộ 10 đề ôn CTST chủ yếu trùng kho nên bỏ.

## Lịch sử
- v1.01 · 2026-12-26 · (BA) Celine · tách `parts` 5 mục, sửa `topic` 2 mục, gắn nhãn máy lại.
- v1.00 · 2026-12-26 · (BA) Celine · bản đầu (kèm `check_input.py` nhận lô cuoikyd5).
