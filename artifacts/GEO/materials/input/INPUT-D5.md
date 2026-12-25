# Input đề thật đợt 5 (K-GEODATA5): dạng chưa tăng và Oxyz
Phiên bản: v1.01 · 2026-12-26 · (BA) Kane

## Số mục mới: 310 không trùng
| lô | mục | có đáp án | có lời giải | TN / TL / TLN / DS | tệp nguồn |
|---|---:|---:|---:|---|---:|
| lop11d5 | 123 | 78 | 111 | 63 / 40 / 19 / 1 | 25 |
| lop12d5 | 28 | 22 | 24 | 27 / 1 / 0 / 0 | 5 |
| oxyzd5 | 159 | 17 | 23 | 136 / 7 / 13 / 3 | 14 |

- Đã loại 63 mục trùng kho (kể cả `cuoikyd5` của Celine) và mục thuộc tệp Celine / thithu4 đã dùng.
- `check_input.py`: 2.716 mục, trùng nội dung 33, 0 lỗi **khi bỏ qua `items/zz-thu.jsonl`**. Tệp đó (xuất hiện 04:20, không phải của đợt này, Kane không sửa) làm lệnh kiểm trả exit 1, và làm `check_tags.py` báo thiếu 1 id. Xoá hoặc dời tệp rồi chạy lại.
- `tag_input.py` chỉ chạy cho d4 và d5 (không ghi đè nhãn lô khác).
- Nguồn: tệp đã tải ở các đợt trước trong `materials/input-raw/`, không tải thêm; tệp, trang, câu ghi trong từng mục và `manifest/*d5.csv`.

## Cách tách
- Đọc ảnh trang (62–70 dpi), gõ lại đề; `extract = ocr`, `confidence = 0.9`. Đáp án và lời giải chỉ chép từ nguồn, không có thì để trống.
- Phần lớn Oxyz lấy từ hai bộ "Luyện kỹ năng" (Giang Sơn). Đáp án chi tiết không kèm trong tệp.
- **Đính chính (v1.01, K-GEODATA10):** bản v1.00 ghi chữ cái gạch chân chỉ là định dạng; sai với tệp "luyen-ky-nang-toan-12-vector...": gạch chân ở đó là khoá đáp án. Tệp "ung-dung-thuc-te" thì gạch chân ở A đúng là định dạng mặc định, không chép.
- Đã chép bổ sung: `oxyzd5` đáp án **17 → 110 / 159**, lời giải giữ **23 / 159** (nguồn không có thêm). Đáp án còn trống ghi lý do trong `note`. Tự tính lại khoảng 19 đáp án lấy theo gạch chân: 1 câu nghi sai (`oxd5-142`, giữ nguồn, ghi `note`); phần còn lại chưa soát.
- Các lô Oxyz cũ (`oxyz`, `oxyzd3`) lấy từ cùng loại tệp có thể còn đáp án gạch chân chưa chép; chưa kiểm.

## 26 dạng chưa tăng ở đợt 4 (nhãn máy, không soát tay)
"Trước" = kho gồm cả d4, không gồm d5 và cuoikyd5. Kết quả: **10 / 26 dạng tăng, tổng 64 → 80 lượt mục; 16 dạng chưa tăng.** Phần Oxyz chiếm hơn nửa số mục mới và không nằm trong 26 dạng.

| Dạng | Trước | Sau |
|---|---:|---:|
| TUDIEN × VG.MP-MP | 4 | 4 |
| TUDIEN × SS.MP-MP | 1 | 1 |
| LT.TG × VG.MP-MP | 4 | 4 |
| LT.TG × VG.DT-MP | 2 | 3 |
| LT.TG × KC.DIEM-DT | 2 | 2 |
| LT.TUG × GOC.DT-MP | 2 | 2 |
| LT.TUG × GOC.MP-MP | 4 | 5 |
| LT.TUG × VG.MP-MP | 3 | 4 |
| LT.TUG × VG.DT-MP | 3 | 3 |
| LT.TUG × KC.DIEM-MP | 1 | 2 |
| LT.TUG × KC.SS | 1 | 3 |
| HOP.LP × KC.SS | 4 | 4 |
| HOP.LP × KC.DIEM-DT | 4 | 5 |
| HOP.LP × VG.DT-MP | 3 | 3 |
| HOP.LP × VG.MP-MP | 3 | 3 |
| HOP.LP × VG.DT-DT | 1 | 1 |
| HOP.CN × KC.SS | 3 | 4 |
| HOP.CN × KC.DIEM-MP | 3 | 4 |
| HOP.CN × GOC.DT-DT | 3 | 5 |
| HOP.CN × GOC.MP-MP | 3 | 8 |
| HOP.CN × VG.DT-MP | 1 | 1 |
| CHOP.TG × SS.DT-DT | 1 | 1 |
| CHOP.TG × GT.THIET-DIEN | 1 | 1 |
| CHOP.TG × KC.DIEM-DT | 2 | 2 |
| CHOP.TUG × KC.SS | 3 | 3 |
| CHOP.TUG × SS.MP-MP | 2 | 2 |

## Phần C: kho còn lớn được bao nhiêu nếu không có nguồn mới
- 458 tệp gốc trong manifest; tệp chưa từng nằm trong manifest nào: **0**.
- Nhưng tách rất thưa: lop11 89 / 236 tệp và oxyz 45 / 104 tệp chưa có mục nào (đo trước đợt 5).
- Ước lượng thô: 357 tài liệu lop11 / lop11c7 / oxyz có **22.791 khối "Câu / Bài / Ví dụ" chứa từ khoá hình khác nhau**. Đây là cận trên (lẫn tiêu đề lý thuyết và câu gần trùng); kho hiện 2.716 mục. Kho còn có thể tăng vài lần mà không cần nguồn mới; con số chính xác chưa biết.

## Tự soát 20 mục mới (random.seed 7) so trang nguồn
- Sai đề, số, phương án: 0 / 20. Sai nhãn số câu: 1 (Bài 7.32 → 7.31), đã sửa.
- Đây là tự soát của người gõ, chưa soát độc lập.

## Nghi nguồn sai (giữ nguyên nguồn, lý do trong `note`)
Các mục có `note` nói rõ: đáp án `2028` (tính lại được 2027), công thức lăng trụ có hệ số 1/3, lời giải tính sai tích có hướng (bỏ, không chép).

## Nợ chất lượng
1. 193 mục `answer = null`; 152 mục chưa có lời giải.
2. `has_figure` chỉ đánh theo chữ trong đề; chưa cắt hình; `year` trống.
3. Một số mục xếp `topic = hhkg` / `oxyz` theo tài liệu nguồn, không theo từng câu.

## Lịch sử
- v1.01 · 2026-12-26 · (BA) Kane · chép đáp án oxyzd5 (17 → 110); đính chính nhận định về chữ gạch chân. Số "193 mục answer = null" ở mục Nợ chất lượng là số của v1.00, nay còn 100.
- v1.00 · 2026-12-26 · (BA) Kane · bản đầu.
