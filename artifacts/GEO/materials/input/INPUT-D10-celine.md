# Input đề thật đợt 10 (K-GEODATA24) · lô lop11d10
Phiên bản: v1.00 · 2026-12-28 · (BA) Celine

## Kết quả
- `items/lop11d10.jsonl`: **4** mục (TN 3, TL 1; 4 câu hỏi). Có đáp án **4**, có lời giải **2**.
- Cả 4 chạm dạng gốc nằm trong `GAP-DANG.jsonl` (100 %). Đo trên kho hiện tại, lô làm HHKG còn thiếu 5.165 → **5.162** (3 câu).
- Mốc đầu lượt của brief là HHKG 5.196 + Oxyz 14; hiện 5.162 + 14. Phần giảm còn lại không do lô này.
- Kém xa ngân sách ~150 mục: nguồn được giao không còn đủ bài mới thuộc dạng thiếu.

## Vì sao ít
| Nguồn | Kết quả |
|---|---|
| Hai tệp "lời giải chi tiết đề thi thử 2025" (191 + 179 trang) | Lọc máy toàn bộ theo lớp chữ, được 106 bài có từ khoá hình / Oxyz. Phần lớn là các đề Sở đã tách ở lô `thithu`, `thithu3` (gần trùng 0,6–1,0). Giữ 1 mục |
| Lê Lợi (2 tệp), Trần Phú | Chủ yếu chóp có cạnh bên vuông góc đáy, dạng đã đủ. Giữ 3 mục |
| Nguyễn Hữu Thọ | 1 bài tự luận 3 ý, dạng ngoài phần còn thiếu. Giữ 0 |
| Chuyên Sơn La | Không có bài hình. 0 |
| Đề chính thức TN 2025 | Ảnh quét, không đọc; nội dung đã có ở lô `official` (hướng dẫn giải). 0 |

Đã gõ nháp 36 mục, loại 32 (trùng kho hoặc dạng không còn thiếu).

## Nguồn (`materials/input-raw/`, không tải thêm; `manifest/lop11d10.csv`)
| id | Tệp | Trang |
|---|---|---:|
| l11d10-0 | thithu/…tn-thpt-2025…phan-2.pdf | 135 |
| l11d10-1 | lop11/…le-loi-quang-tri.pdf (2023-2024, mã 162) | 3 |
| l11d10-2 | lop11/…so-1-le-loi-quang-tri.pdf (2025-2026, mã 0101) | 3 |
| l11d10-3 | lop11/…tran-phu-phu-yen.pdf (mã 235) | 2 |

## Cách làm và giới hạn
- Đọc lớp chữ PDF (`pdftotext`), không gõ từ ảnh. Nhãn do máy (`tag_input.tag()`), chưa soát tay; chưa soát độc lập.
- Gần trùng: so tỉ lệ ký tự 0,6 với toàn kho (gồm `lop11d9`); 4 mục giữ lại có tỉ lệ 0,73–0,84 với bài khác đề, đã đọc đối chiếu.
- `l11d10-0`: nguồn nghi sai (ghi "Chọn A" = AC, lời giải ra AB = B); giữ theo nguồn, đã ghi `note`.

## Nguồn còn lại
- HHKG: ngoài `BATCH1-kane.txt`, không còn tệp đã tải nào chưa tách thuộc hình không gian.
- Oxyz: còn 39 tệp chưa tách, ngoài cả hai lô chia. Oxyz chỉ thiếu 14 câu (`O.MC` 9, `O.VEC` 5); đề xuất một lượt ngắn lọc máy hai dạng này.
- HHKG còn thiếu 5.162 câu: theo quyết định 28/12 02:49, phần nguồn đã cạn chuyển sang bài AI tạo có nhãn chờ giáo viên kiểm (đề xuất, PO quyết).

## Lệnh kiểm
- `check_input.py`: lỗi 0 (toàn kho 3.251 mục, gồm 26 `lop11d9` lúc chạy). Đã thêm `lop11d10` vào `LOTS`, giữ `lop11d9`.
- `check_tags.py`: số lỗi 0, exit 0.
- `coverage_dang.py` v1.01: HHKG còn thiếu 5.162 · Oxyz 14 (không tính lô này: 5.165 · 14).

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Celine · bản đầu.
