# Input đề thật đợt 4 (K-GEODATA1) · lô thithu4
Phiên bản: v1.01 · 2026-12-26 · (BA) Celine

## Kết quả
- Mục mới ghi vào `items/thithu4.jsonl`: **311** (kho 1.472 → 1.783 mục).
- `check_input.py`: exit 0, lỗi 0. Số mục không trùng **1.448 → 1.755 (+307)**. Bộ đếm "trùng nội dung" 24 → 28: phần thêm là mục cùng 160 ký tự đầu đề, còn ý hoặc số liệu khác.
- Loại vì trùng khi ghi: **15** mục (gõ 326, ghi 311).
- `tag_input.py` gắn 1.783 mục; `check_tags.py` exit 0, số lỗi 0. Chỉ `tags/thithu4.jsonl` là tệp nhãn mới, tệp nhãn lô cũ không đổi.

## Lưu ý về tên lô
Tên `thithu4` theo brief, nhưng nội dung **không phải đề thi thử TN THPT**, mà là đề kiểm tra, đề ôn cuối kỳ lớp 11 và lớp 12 trong `lop11/`, `oxyz/`.
Lúc kiểm, `thithu/` chỉ còn 2 tệp gộp "lời giải đề thi thử các Sở" (179 và 191 trang) chưa tách, không phải 21 tệp. Phần lớn các Sở trong hai tệp đó đã có trong kho từ tệp lẻ, nên đợt này chưa lấy.

## Theo đề nguồn
| Nguồn | Số đề | Mục | hhkg | oxyz | TN | DS | TLN | TL | Có đáp án |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Bộ đề cuối kỳ 2 Toán 11 Cánh diều 2024-2025 (Toán Từ Tâm) | 10 | 69 | 69 | 0 | 34 | 10 | 17 | 8 | 61 |
| Bộ đề cuối kỳ 2 Toán 11 Chân trời sáng tạo 2024-2025 | 5 | 39 | 39 | 0 | 20 | 5 | 9 | 5 | 34 |
| Bộ đề cuối kỳ 2 Toán 11 Kết nối tri thức 2024-2025 | 4 | 31 | 31 | 0 | 16 | 4 | 8 | 3 | 27 |
| 10 đề ôn thi cuối kỳ 2 Toán 11 Kết nối tri thức | 10 | 78 | 78 | 0 | 48 | 10 | 20 | 0 | 61 |
| Đề ôn tập cuối HK2 Toán 12, THPT Thủ Đức | 7 | 67 | 0 | 67 | 41 | 11 | 15 | 0 | 67 |
| Đề KT học kỳ 2 Toán 12, THPT Bình Chiểu, mã 1001 | 1 | 17 | 0 | 17 | 9 | 3 | 5 | 0 | 17 |
| Đề ôn tập cuối kỳ 2 Toán 12, THPT Nguyễn Trãi | 1 | 10 | 0 | 10 | 4 | 1 | 3 | 2 | 8 |
| **Tổng** | **38** | **311** | **217** | **94** | **172** | **44** | **77** | **18** | **275** |

Trang và số câu của từng mục nằm ở `page`, `source_label`; URL và sha256 của tệp ở `manifest/thithu4.csv`.

## Đáp án và lời giải (v1.01, K-GEODATA4)
- Có đáp án: **311 / 311** (36 đáp số trước để trống nay chép từ lời giải nguồn). Không tự giải.
- Có lời giải: **218 / 311**, chép từ nguồn, giữ các bước; `note` ghi trang bắt đầu tra.
- Không có lời giải 93 mục: 84 mục đề Thủ Đức và Bình Chiểu chỉ có bảng đáp án; `t4-cd8-c6`, `t4-ct1-c9`, `t4-kn4-c1` nguồn chỉ ghi "Chọn X"; `t4-nt1-tn5..tn8`, `t4-nt1-ds1` chỉ có bảng đáp án; `t4-nt1-tln3` lời giải trong nguồn là của bài khác nên không chép.
- Nghi nguồn sai, giữ nguyên lời nguồn và ghi `note`: `t4-on8-tln4` (bước tính AM·OD thừa hệ số 2; theo đề đáp số là 7√10/10·a, nguồn ghi √190/5·a), `t4-on10-tln3` (nguồn viết tan CSI = SI/IC, đúng là IC/SI; đáp số 64,3 vẫn đúng).

## Bỏ và lý do
- 15 mục trùng với kho cũ hoặc trùng trong lô (đề, ý và số liệu).
- Câu đại số, giải tích, xác suất, thống kê trong cùng đề.
- Một số đề trong bộ Kết nối tri thức và 2 đề đầu bộ 10 đề ôn Chân trời sáng tạo đã xem lặp lại đề của sách khác; không gõ. Đề 6-10 của bộ CTST và KNTT (Toán Từ Tâm) suy là lặp theo bảng khoá, **chưa xem trang để xác nhận**.
- THPT Nguyễn Trãi câu 9, 10 trắc nghiệm: ảnh dựng bị cắt mất một phần đề, chưa gõ.
- Vài câu trả lời ngắn chưa gõ vì chưa xem tới trang (bộ 10 đề ôn) hoặc bị bỏ sót.

## Tự soát 30 mục
- Mẫu: `random.seed(20261226)`, 30 mục; đối chiếu đề, công thức, lựa chọn với ảnh trang nguồn. **Sai 0.**
- Riêng khoá trắc nghiệm bộ 10 đề ôn được so bằng máy với lớp chữ: 48 / 48 khớp.
- Ngoài mẫu, đã bắt và sửa 3 lỗi lúc gõ (đề bị cắt ở mép trang): `t4-td4-ds3` ý c, `t4-td7-ds1` ý a, `t4-td7-tn5` phương trình hai đường thẳng.
- Người soát cũng là người gõ, nên **chưa phải soát độc lập**.

## Tự soát lời giải (v1.01)
- Mẫu: `random.seed(5)`, 20 lời giải, đối chiếu với ảnh trang lời giải của nguồn. **Sai 0.**
- So máy: "Chọn X", "Trả lời", Đúng / Sai trong lời giải khớp trường `answer`.
- Người soát cũng là người gõ, chưa phải soát độc lập.

## Nợ chất lượng
1. 39 mục gắn `has_figure = true`, chưa cắt ảnh hình; cờ này gắn tay lúc gõ, có thể sót.
2. Gõ lại từ ảnh trang (`extract = ocr`, `confidence = 0.9`); giữ nguyên lỗi của nguồn.
3. `year` trống ở bộ 10 đề ôn (tên tệp không có năm).
4. Hai mục nghi nguồn sai ở trên cần người soát quyết.

## Còn nguồn cho đợt sau
Tệp `oxyz/` và `lop11/` đã tải chưa tách vẫn còn nhiều (đề cuối kỳ các trường, sách chuyên đề, bộ 10 đề ôn Chân trời sáng tạo đề 3-10).

## Lịch sử
- v1.01 · 2026-12-26 · (BA) Celine · K-GEODATA4: chép 218 lời giải và 36 đáp số từ nguồn; thêm mục tự soát lời giải. Số 275 đáp án trong bảng theo đề nguồn là số của v1.00.
- v1.00 · 2026-12-26 · (BA) Celine · bản đầu (kèm `check_input.py` v1.03 nhận lô thithu4).
