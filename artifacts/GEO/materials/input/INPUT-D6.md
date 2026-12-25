# Input đề thật đợt 6 (K-GEODATA10): 16 dạng chưa tăng
Phiên bản: v1.00 · 2026-12-26 · (BA) Kane

## Kết quả
- **`lop11d6`: 174 mục mới, không trùng** (165 có lời giải, 114 có đáp án; TL 100, DS 29, TN 27, TLN 18). Đã bỏ 49 mục trùng kho.
- **Chưa đạt mốc 180 bài đúng dạng.** Trong 174 mục: **23** thuộc 16 dạng đích, **55** thuộc dạng khác đang dưới 5 bài, **96** thuộc dạng đã có từ 5 bài trở lên (ghi trong `note`: "ngoài dạng đích của đợt 6"; lọc theo chuỗi đó nếu muốn bỏ). Đúng phạm vi brief: 78 mục.
- **`lop12d6`: không có mục nào**, nên không tạo tệp. Đợt này chỉ đọc tài liệu lớp 11.
- `oxyzd5`: xem `INPUT-D5.md` v1.01.
- Kho lúc ghi: 3.027 mục, 2.988 không trùng (đã gồm `cd6` 137 mục của Celine đang làm).

## 16 dạng (nhãn máy, không soát tay)
"Trước" = kho không gồm `cd6` và `lop11d6`. "Sau" = trước + `lop11d6`. **9 / 16 dạng tăng, 7 chưa tăng.**

| Dạng | Trước | Sau |
|---|---:|---:|
| TUDIEN × VG.MP-MP | 4 | 7 |
| TUDIEN × SS.MP-MP | 1 | 2 |
| LT.TG × VG.MP-MP | 4 | 5 |
| LT.TG × KC.DIEM-DT | 2 | 3 |
| LT.TUG × GOC.DT-MP | 2 | 3 |
| LT.TUG × VG.DT-MP | 3 | 3 |
| HOP.LP × KC.SS | 4 | 4 |
| HOP.LP × VG.DT-MP | 3 | 3 |
| HOP.LP × VG.MP-MP | 3 | 3 |
| HOP.LP × VG.DT-DT | 1 | 1 |
| HOP.CN × VG.DT-MP | 1 | 1 |
| CHOP.TG × SS.DT-DT | 1 | 4 |
| CHOP.TG × GT.THIET-DIEN | 1 | 4 |
| CHOP.TG × KC.DIEM-DT | 2 | 3 |
| CHOP.TUG × KC.SS | 3 | 3 |
| CHOP.TUG × SS.MP-MP | 2 | 11 |

Bảy dạng chưa tăng đều là hình hộp, lập phương, lăng trụ tứ giác và khoảng cách song song ở chóp tứ giác. Trong các trang đã đọc, bài loại này thường đã trùng kho hoặc hỏi góc, khoảng cách khác; chưa đọc hết tài liệu nên không kết luận là nguồn hết.

## Nguồn (đã có trong `materials/input-raw/`, không tải thêm; không tệp nào của `cd6`)
| tệp | mục |
|---|---:|
| lop11/duong-thang-va-mat-phang-...-gdpt-2018.pdf | 69 |
| lop11/chuyen-de-quan-he-vuong-goc-...-le-minh-tam.pdf | 45 |
| lop11c7/chuyen-de-qhvg-toan-11-362tr.pdf | 34 |
| lop11c7/kntt-phan-nhat-linh-qhvg-11.pdf | 26 |

Trang PDF, số câu ghi trong `source_label` và `page` từng mục; sha256 trong `manifest/lop11d6.csv`.

## Lệnh kiểm
- `check_input.py`: đã thêm lô `lop11d6` (v1.06). Lỗi còn lại đều là `cd6.jsonl ... lot sai cd6` (lô của Celine chưa được khai trong `LOTS`); lỗi ngoài `cd6`: 0.
- `check_tags.py`: exit 1; lỗi là thiếu nhãn của `cd6` và 5 mục `ck5-o*` "parts lệch" (lô `cuoikyd5`, không sửa). Không lỗi nào của `lop11d6`. Chỉ ghi `tags/lop11d6.jsonl`.

## Tự soát 20 mục mới (random.seed 20261226) so trang nguồn
- Đề, số liệu, đáp án đã chép: 0 sai; 1 chỗ đã sửa chữ nguồn (`l11d6-28`, "cắt mặt"), đưa về đúng nguồn.
- Kiểm số trang bằng chữ trong PDF cho cả 174 mục: sửa 5 mục lệch 1 trang.
- Đây là tự soát của người gõ, chưa soát độc lập. Lời giải không nằm trong phạm vi soát từng chữ.

## Nợ chất lượng
1. **Lời giải gõ lại có rút gọn**, không nguyên văn (ghi trong `note` từng mục). Ai cần nguyên văn phải gõ lại từ trang nguồn.
2. 60 mục chưa có đáp án, 9 mục chưa có lời giải; vài câu đúng/sai chỉ có đáp án một số ý.
3. `has_figure` theo chữ trong đề; chưa cắt hình; `year` trống.
4. Nghi nguồn sai, giữ nguyên nguồn và ghi `note`: ví dụ rubik ($6^3$ nguồn ghi 116), vài câu cho cạnh $a$ nhưng đáp số ứng với $a=1$.

## Lịch sử
- v1.00 · 2026-12-26 · (BA) Kane · bản đầu.
