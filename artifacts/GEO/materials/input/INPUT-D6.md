# Input đề thật đợt 6 (K-GEODATA10): 16 dạng chưa tăng
Phiên bản: v1.01 · 2026-12-26 · (BA) Kane

## v1.01 (K-GEODATA13): lời giải chép lại nguyên văn
Theo REVIEW-D6 v1.00 (8 / 30 lời giải rút gọn sai). Các số về lời giải, đáp án ở phần v1.00 bên dưới đã cũ, dùng số ở đây.

| `lop11d6` (174 mục) | v1.00 | v1.01 |
|---|---:|---:|
| có lời giải | 165 | 174 |
| có đáp án | 114 | 125 |
| mục còn ghi "rút gọn" | 165 | 0 |

- Cả 174 mục chép lại từ ảnh trang (gồm trang nối). Lỗi in của nguồn giữ nguyên, ghi `note` "nguồn in sai". Chưa soát lại độc lập.
- l11d6-159: đề về đúng nguồn ("tâm J"). l11d6-89: giữ đáp án B theo nguồn, `note` ghi nghi sai.
- l11d6-142: `source_label` ghi Câu 27, trang nguồn là Câu 26 (không sửa vì ngoài trường được sửa).
- Tự soát 30 mục ngoài mẫu REVIEW-D6 (`random.Random(26122026).sample(mục ngoài 30 mục đó, 30)`): 26 mục so nội dung đã lưu, 4 mục (l11d6-14, 35, 36, 156) chỉ kiểm số ý và dòng đầu, dòng cuối; thấy 0 mục thiếu ý hay thiếu bước. Hạn chế: người gõ tự soát, so với ảnh trang đã đọc khi chép, không dựng lại ảnh.

### Rà cùng mẫu ở các lô khác
| lô | kết quả |
|---|---|
| `lop11d5` | không chắc nguyên văn toàn bộ. Đã trả về nguyên văn 5 mục tự sửa lỗi in (43, 60, 87, 104, 24). Mẫu thử 2 mục thấy 1 mục sửa ngầm (24), nên có thể còn |
| `lop11d4`, `lop12d4`, `lop12d5`, `oxyzd5` | không chắc. Mỗi lô thử 2 mục với lớp chữ PDF: không thấy rút gọn ở phần so được; vài mục lời giải nằm trang khác hoặc chép từ tài liệu khác nên chưa so hết. Không sửa |

Muốn khẳng định "nguyên văn" cho năm lô này thì cần soát từng mục (khoảng 280 lời giải), chưa làm.

### `oxyz`, `oxyzd3`: đáp án bổ sung được theo gạch chân
**0 mục.** `oxyz` thiếu đáp án 1 (oxyz-042, tệp không có gạch chân ở phương án). `oxyzd3` thiếu 26: các trang của những mục này không có gạch chân ở chữ phương án, kể cả ở hai tệp có gạch chân chỗ khác (`luyen-tap-chung`, `vo-cong-truong`). Dò bằng máy, không xét chữ tô màu.

## Kết quả (v1.00)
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
- v1.01 · 2026-12-26 · (BA) Kane · K-GEODATA13: chép nguyên văn 174 lời giải lop11d6, thêm 9 lời giải và 11 đáp án, sửa đề l11d6-159; trả nguyên văn 5 mục lop11d5.
- v1.00 · 2026-12-26 · (BA) Kane · bản đầu.
