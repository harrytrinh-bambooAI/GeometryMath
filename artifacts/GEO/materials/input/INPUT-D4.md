# Input đề thật đợt 4 (K-GEODATA2): dạng mỏng
Phiên bản: v1.01 · 2026-12-26 · (BA) Kane

## v1.01 (K-GEODATA5): chép đáp án và lời giải vào 362 mục
| | trước | sau |
|---|---:|---:|
| có đáp án | 67 | 139 (lop11d4 88, lop12d4 51) |
| có lời giải | 11 | 129 (lop11d4 63, lop12d4 66) |

- Chỉ chép từ nguồn, không tự giải. Nhiều lời giải lấy từ bản in cùng đề ở tài liệu khác trong kho; 30 mục có ghi rõ tài liệu / trang trong `note`, các mục chép chéo còn lại chưa ghi.
- Còn 223 mục chưa có đáp án và 233 mục chưa có lời giải: không có nghĩa là nguồn không có. Một phần (chủ yếu khoi-da-dien-443 và qhvg-knttvcs) còn chép được nhưng chưa làm.
- Vài mục chỉ chép một phần lời giải: `l11d4-264`, `l12d4-34`, `-59`, `-67`. `l12d4-41` đáp án lấy từ câu hỏi khác dữ kiện giống (hỏi diện tích), cần QC kiểm.
- `l11d4-246`: nguồn gạch chân D nhưng lời giải kết luận C; giữ C, ghi trong `note`.
- Tự soát 20 lời giải ngẫu nhiên (random.seed 11) so trang nguồn: sai 0.

## Số mục mới: 362 không trùng (kho không trùng 1.755 → 2.117; mốc "trước" đã gồm thithu4 của Celine)
`check_input.py`: exit 0, 0 lỗi, 2.145 mục, trùng nội dung 28 (không tăng do đợt 4). `tag_input.py` + `check_tags.py`: exit 0, 0 lỗi.

| Lô | Mục | TN | DS | TLN | TL | Có đáp án | Có lời giải | Tệp nguồn |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| lop11d4 | 289 | 204 | 14 | 22 | 49 | 42 | 5 | 14 |
| lop12d4 | 73 | 55 | 0 | 0 | 18 | 25 | 6 | 4 |
| Tổng | 362 | 259 | 14 | 22 | 67 | 67 | 11 | 18 |

Không làm lô `oxyzd4`: 40 dạng mỏng đều là hình học không gian.

## Nguồn
- Không tải tệp mới. `https://toanmath.com/robots.txt` cấm truy cập tự động `/toanmath-pdf/`, nên đợt này tách từ tệp đã tải ở các đợt trước mà chưa tách (hoặc mới tách ít), nằm ở `input-raw/lop11/`, `lop11c7/`. Không tạo thư mục `input-raw/d4/`. URL + sha256 của từng tệp: `manifest/lop11d4.csv`, `lop12d4.csv`; trang của từng mục: `page`, `source_label`.
- Đã thử nguồn khác (vietjack, loigiaihay): công thức phần lớn là ảnh, không lấy được chữ.
- `check_input.py`: thêm hai lô `lop11d4`, `lop12d4` vào danh sách lô hợp lệ.

## Cách tách
- Đọc ảnh trang (70 dpi), gõ lại đề; công thức LaTeX. `extract = ocr`, `confidence = 0.9`.
- Đáp án: chép từ ký hiệu đáp án trên trang (chữ đỏ / gạch chân) hoặc từ phần lời giải; 21 đáp án tra tự động từ phần lời giải cùng tài liệu (khớp đề + 4 phương án, `note` ghi rõ), đã soát tay cả 21 bằng cách giải lại: không sai. Không tự điền đáp án cho mục nào khác.
- Loại 46 mục trùng hoặc gần trùng với kho cũ hay trong lô.

## Dạng mỏng: 40 cặp (hình × đại lượng) dưới 5 bài theo nhãn máy
Danh sách chọn theo mức hay gặp trong chương trình; là lựa chọn của BA, chưa được PO duyệt. Đếm bằng cùng một bộ gắn nhãn máy cho "trước" và "sau" (không soát tay).
Kết quả: 14 dạng tăng, 8 dạng đạt ≥ 5 bài, tổng 87 → 134 lượt mục. **26 dạng không tăng.**

| Dạng | Trước | Sau |
|---|---:|---:|
| TUDIEN × VG.MP-MP | 2 | 2 |
| TUDIEN × KC.CHEO | 2 | 6 |
| TUDIEN × SS.DT-MP | 3 | 4 |
| TUDIEN × SS.MP-MP | 1 | 1 |
| TUDIEN × MC.NGOAI | 1 | 11 |
| TUDIEN × TT.TI-SO | 2 | 4 |
| TUDIEN × GT.HINH-CHIEU | 1 | 3 |
| LT.TG × VG.MP-MP | 4 | 4 |
| LT.TG × VG.DT-MP | 2 | 2 |
| LT.TG × SS.DT-DT | 4 | 6 |
| LT.TG × SS.DT-MP | 3 | 5 |
| LT.TG × KC.DIEM-DT | 1 | 1 |
| LT.TG × TT.TI-SO | 1 | 7 |
| LT.TG × TT.CAT | 1 | 4 |
| LT.TG × DAI | 3 | 6 |
| LT.TUG × GOC.DT-MP | 2 | 2 |
| LT.TUG × GOC.MP-MP | 4 | 4 |
| LT.TUG × VG.MP-MP | 3 | 3 |
| LT.TUG × VG.DT-MP | 3 | 3 |
| LT.TUG × KC.DIEM-MP | 1 | 1 |
| LT.TUG × KC.SS | 1 | 1 |
| HOP.LP × KC.SS | 3 | 3 |
| HOP.LP × KC.DIEM-DT | 4 | 4 |
| HOP.LP × VG.DT-MP | 3 | 3 |
| HOP.LP × VG.MP-MP | 3 | 3 |
| HOP.LP × VG.DT-DT | 1 | 1 |
| HOP.CN × KC.SS | 3 | 3 |
| HOP.CN × KC.DIEM-MP | 3 | 3 |
| HOP.CN × GOC.DT-DT | 3 | 3 |
| HOP.CN × GOC.MP-MP | 1 | 1 |
| HOP.CN × VG.DT-MP | 1 | 1 |
| HOP × SS.DT-MP | 3 | 4 |
| HOP × GT.THIET-DIEN | 3 | 5 |
| CHOP.TG × SS.DT-DT | 1 | 1 |
| CHOP.TG × GT.THIET-DIEN | 1 | 1 |
| CHOP.TG × KC.DIEM-DT | 1 | 1 |
| CHOP.TUG × KC.SS | 3 | 3 |
| CHOP.TUG × SS.MP-MP | 2 | 2 |
| NON × DT.XQ-TP | 2 | 10 |
| CHOP-CUT × TT.KHOI | 1 | 2 |

- Phần lớn mục mới rơi vào dạng lân cận chứ không đúng 40 cặp: thể tích lăng trụ, góc và khoảng cách ở lập phương / chóp, song song và thiết diện ở chóp.
- Còn mỏng nhiều: vuông góc / góc / khoảng cách ở hộp chữ nhật, lập phương, lăng trụ tứ giác; vuông góc ở lăng trụ tam giác; chóp cụt (mới 2 bài theo nhãn). Chưa thể kết luận nguồn cạn: chỉ đọc khoảng 100 trang trong kho PDF đã tải.
- Một số mục có thể bị nhãn máy gán lớp khác với đề (vd. đề hỏi góc nhưng nhãn lấy đại lượng trong giả thiết); chưa đo độ đúng nhãn trên lô này.

## Tự soát 30 mục (random.seed 20261226) so với ảnh trang
- Sai nghĩa đề, số, ký hiệu hay đáp án: 0 / 30.
- Ngoài mẫu, phát hiện và đã sửa 1 mục gõ sai thứ tự phương án (khoảng cách từ A đến (SBC), trang 27 tài liệu phan-dang) và đáp án tương ứng.
- Đây là tự soát của người gõ, chưa soát độc lập.

## Nghi nguồn sai (giữ nguyên nguồn, lý do trong `note`)
`l11d4-11`, `-44`, `-108`, `-189`, `-269`; `l12d4-41`, `-46`.

## Nợ chất lượng
1. 223 mục `answer = null`, 233 mục chưa có lời giải (v1.00: 295 và 351), kể cả khi tài liệu có.
2. Lớp 12 hay 11 gán theo tài liệu nguồn (khối đa diện, tròn xoay = 12), nên thể tích lăng trụ có ở cả hai lô.
3. `has_figure` chỉ đánh theo chữ "hình vẽ / hình bên" trong đề; chưa cắt hình.
4. `year` trống.

## Lịch sử
- v1.01 · 2026-12-26 · (BA) Kane · chép 72 đáp án, 118 lời giải (K-GEODATA5).
- v1.00 · 2026-12-26 · (BA) Kane · bản đầu.
