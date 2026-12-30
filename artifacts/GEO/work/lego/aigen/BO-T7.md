# Bộ T7: thêm bài thật cho mọi dạng, tới 30 bài mỗi dạng hoặc hết kho
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL290 · PLAN B11 · không gọi AI

## 1. Tóm tắt
- **T7: 718 bài** (H001–H718). Kế hoạch ghi khoảng 700; không nới điều kiện nào để đạt số.
- **50 dạng. Gộp T4 + T6 + T7: 44 dạng từ 11 bài (trước T7: 8), 28 dạng đúng 30 bài.**
- **Dưới 11 bài, kho đã hết (6 dạng, không kết luận riêng được):** C.KC.DT-SS 5, C.MC.NOI 4, C.VEC.LUC 1, O.VEC 2, C.VT.THUA-NHAN 0, O.MC 0.
- 22 dạng chưa đủ 30: kho không còn bài nào vừa đạt điều kiện vừa không gần trùng (`selftest` kiểm).
- Loại câu: TN 355, TL 185, DS 102, TLN 76. Lớp: 11 có 453, 12 có 265. Chương trình lớp 12 cũ: 48 bài. Nhãn còn ngờ: 50 bài.
- Mảng: M.KHOI 448, M.OXYZ 219, M.LY-THUYET 29, M.TRON-XOAY 22.
- Lời giải trong kho: 399 bài chép trọn từ tài liệu (`loi_giai_tu` = nguon), 319 bài có phần AI viết (ai). Đáp án chuẩn đều là của tài liệu.

## 2. Luật và cách lập
- Điều kiện một bài và luật gần trùng dùng nguyên `ly_do`, `trung` của `lap_t6.py` (xem BO-T6.md mục 2).
- Loại mọi bài đã ở BENCH-100, T3, T4C, T4, T6 và bốn câu mẫu; bỏ bài gần trùng với các bộ ấy hoặc nhau trong T7.
- Đếm 30 bài theo dạng chính (dạng bài được chọn cho). Cột "có mặt" tính cả bài chọn cho dạng khác mà có ý thuộc dạng này.
- Dạng khan bài chọn trước. Trong một dạng: lời giải trọn từ tài liệu, nhãn chắc, bài hỏi chủ yếu về dạng đó, tổ hợp hình / đáy / quan hệ chưa có (tính cả bài T4, T6 của dạng), hình còn ít, loại câu ít, lô nguồn ít, rồi thứ tự băm.
- Hạt giống `geo-bench-t7-v1`, vân tay kho `e4061557dfbfe194`; cùng kho chạy lại ra y hệt.
- Tệp: `lap_t7.py` (`--check`, `--do`, `selftest`), `BENCH-T7.jsonl`, `PHIEU-T7.jsonl`. Bộ `t7` đã có trong `check_cau.py`, `build_lenh.py`; `so_t4.py` đọc `CHUAN-T7.jsonl` (một tệp, gộp từ các lô như T6).

## 3. Giới hạn
- Gần trùng là luật máy (khoá chữ, cụm từ, điểm cùng toạ độ, phương trình). Bài cùng khuôn khác số, hoặc cùng đề viết lại nhiều chữ mà không có toạ độ, có thể lọt.
- Đo thêm: 119 bài T7 có một bài khác (ở bất kỳ bộ nào) giống cụm 3 từ từ 0,35 đến dưới ngưỡng 0,5. Chúng không bị bỏ; chưa ai đọc xem bao nhiêu cặp thật sự là cùng đề.
- "Đạt điều kiện" dựa vào cờ và `answerMatch` kho đã ghi. Chưa ai đọc từng bài của T7, chưa ai đọc lời giải AI; câu lệch thì QC giải lại.
- Nhiều dạng lệch về một loại câu hoặc toàn lời giải AI (mục 5): kết luận theo dạng chỉ đúng cho phân bố ấy.
- Dạng từ 11 bài nhưng sát ngưỡng: C.SS.DT-DT 11, C.KC.SS 12, C.SS.MP-MP 12.
- T7 là bộ đo cuối: người viết lệnh không mở. `build_lenh.py selftest --khong-t4` không mở tệp T7.
- `kiem_yeu_cau.py` không có danh sách bộ (nhận tệp và khoảng mã từ dòng lệnh) nên không sửa; chưa có `YEU-CAU-T7.jsonl` để chạy.

## 4. Bảy lô (mã liền nhau)
Mã xếp theo dạng, nên mỗi lô gồm một nhóm dạng; không lấy một lô làm mẫu đại diện cho cả bộ.

| Lô | Mã đầu | Mã cuối | Số bài | Loại câu |
|---|---|---|---|---|
| a | H001 | H103 | 103 | DS 10, TL 31, TLN 14, TN 48 |
| b | H104 | H206 | 103 | DS 11, TL 41, TLN 11, TN 40 |
| c | H207 | H309 | 103 | DS 10, TL 47, TLN 14, TN 32 |
| d | H310 | H412 | 103 | DS 7, TL 19, TLN 5, TN 72 |
| e | H413 | H514 | 102 | DS 18, TL 33, TLN 7, TN 44 |
| f | H515 | H616 | 102 | DS 29, TLN 7, TN 66 |
| g | H617 | H718 | 102 | DS 17, TL 14, TLN 18, TN 53 |

## 5. Từng dạng
"Trước" và "Sau" đếm theo dạng chính. "Trong kho" = ở bộ khác + không đạt + gần trùng + lấy cho dạng khác + T7 + số còn dư khi dạng đã đủ 30.

| Dạng | Nghĩa | Trong kho | Trước (T4+T6) | T7 | Sau | Có mặt (T4+T6+T7) | Kho hết | Loại câu T7 | Lời giải T7 | Ở bộ khác | Không đạt | Gần trùng | Lấy cho dạng khác |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C.DAI | Độ dài đoạn / tỉ số độ dài | 206 | 8 | 22 | 30 | 74 | — | TL 5, TLN 3, TN 14 | nguon 22 | 45 | 70 | 4 | 33 |
| C.DT.TG | Diện tích tam giác / tứ giác trong hình | 33 | 8 | 10 | 18 | 21 | hết | DS 7, TL 1, TN 2 | ai 10 | 13 | 6 | 3 | 1 |
| C.DT.THIET-DIEN | Diện tích thiết diện | 49 | 8 | 20 | 28 | 32 | hết | DS 2, TL 13, TN 5 | ai 3, nguon 17 | 21 | 6 | 0 | 2 |
| C.DT.XQ-TP | Diện tích xung quanh / toàn phần | 54 | 8 | 22 | 30 | 30 | — | DS 1, TLN 5, TN 16 | ai 7, nguon 15 | 10 | 11 | 1 | 0 |
| C.GOC.DT-DT | Góc đường thẳng – đường thẳng | 157 | 8 | 22 | 30 | 39 | — | TL 9, TLN 4, TN 9 | nguon 22 | 21 | 70 | 2 | 6 |
| C.GOC.DT-MP | Góc đường thẳng – mặt phẳng | 285 | 8 | 22 | 30 | 58 | — | TL 9, TLN 5, TN 8 | nguon 22 | 26 | 87 | 9 | 23 |
| C.GOC.MP-MP | Góc hai mặt phẳng / góc nhị diện | 210 | 8 | 22 | 30 | 57 | — | DS 1, TL 8, TLN 8, TN 5 | nguon 22 | 25 | 76 | 5 | 22 |
| C.GT.DIEM | Giao điểm đường thẳng – mặt phẳng | 86 | 8 | 16 | 24 | 57 | hết | TL 13, TN 3 | ai 3, nguon 13 | 24 | 23 | 0 | 23 |
| C.GT.DONG-QUY | Đồng quy / thẳng hàng / cố định | 46 | 8 | 9 | 17 | 18 | hết | DS 1, TL 8 | ai 1, nguon 8 | 13 | 23 | 1 | 0 |
| C.GT.HINH-CHIEU | Hình chiếu / ảnh qua phép chiếu song song; quỹ tích | 66 | 8 | 22 | 30 | 32 | — | DS 8, TL 3, TN 11 | ai 15, nguon 7 | 15 | 21 | 2 | 0 |
| C.GT.HINH-GI | Một tứ giác / thiết diện là hình gì (hỏi hoặc chứng minh là hình bình hành, hình thang…) | 108 | 8 | 22 | 30 | 50 | — | DS 1, TL 4, TN 17 | ai 3, nguon 19 | 30 | 41 | 1 | 9 |
| C.GT.THIET-DIEN | Thiết diện (dựng, hình dạng) | 60 | 8 | 19 | 27 | 39 | hết | DS 4, TL 12, TN 3 | ai 4, nguon 15 | 16 | 16 | 2 | 7 |
| C.GT.TUYEN | Giao tuyến hai mặt phẳng | 110 | 8 | 22 | 30 | 72 | — | DS 1, TL 14, TN 7 | ai 8, nguon 14 | 29 | 28 | 0 | 29 |
| C.KC.CHEO | Khoảng cách hai đường thẳng chéo nhau | 222 | 8 | 22 | 30 | 49 | — | DS 1, TL 8, TLN 7, TN 6 | nguon 22 | 29 | 99 | 2 | 13 |
| C.KC.DIEM-DT | Khoảng cách điểm – đường thẳng | 28 | 8 | 9 | 17 | 17 | hết | DS 2, TL 3, TLN 2, TN 2 | ai 4, nguon 5 | 13 | 6 | 0 | 0 |
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng | 241 | 8 | 22 | 30 | 60 | — | DS 1, TL 9, TLN 5, TN 7 | nguon 22 | 26 | 82 | 1 | 27 |
| C.KC.DT-SS | Khoảng cách hai đường thẳng song song | 7 | 5 | 0 | 5 | 5 | hết | — | — | 6 | 1 | 0 | 0 |
| C.KC.SS | Khoảng cách đường ∥ mặt, hai mặt song song | 35 | 8 | 4 | 12 | 16 | hết | DS 1, TN 3 | ai 4 | 16 | 15 | 0 | 0 |
| C.MC.NGOAI | Mặt cầu ngoại tiếp (bán kính, diện tích, thể tích) | 95 | 8 | 22 | 30 | 30 | — | TN 22 | ai 2, nguon 20 | 10 | 16 | 5 | 0 |
| C.MC.NOI | Mặt cầu nội tiếp / tiếp xúc cạnh, mặt | 5 | 4 | 0 | 4 | 4 | hết | — | — | 4 | 1 | 0 | 0 |
| C.SS.DT-DT | Hai đường thẳng song song | 43 | 7 | 4 | 11 | 11 | hết | DS 1, TL 1, TN 2 | ai 4 | 11 | 28 | 0 | 0 |
| C.SS.DT-MP | Đường thẳng song song mặt phẳng | 92 | 8 | 22 | 30 | 34 | — | DS 4, TL 10, TN 8 | ai 10, nguon 12 | 17 | 50 | 1 | 2 |
| C.SS.MP-MP | Hai mặt phẳng song song | 66 | 8 | 4 | 12 | 12 | hết | DS 1, TL 1, TN 2 | ai 4 | 16 | 46 | 0 | 0 |
| C.TT.CAT | Thể tích phần khối bị mặt phẳng chia | 48 | 8 | 10 | 18 | 18 | hết | DS 1, TLN 2, TN 7 | ai 7, nguon 3 | 13 | 23 | 2 | 0 |
| C.TT.KHOI | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | 669 | 8 | 22 | 30 | 59 | — | TL 7, TLN 3, TN 12 | nguon 22 | 39 | 241 | 10 | 20 |
| C.TT.TI-SO | Tỉ số thể tích | 83 | 8 | 22 | 30 | 30 | — | TN 22 | nguon 22 | 10 | 26 | 1 | 0 |
| C.VEC | Vectơ trong hình khối (tổng, tích vô hướng, độ dài) | 45 | 19 | 0 | 19 | 19 | hết | — | — | 21 | 19 | 5 | 0 |
| C.VEC.LUC | Ứng dụng vectơ: hợp lực, cân bằng, công | 19 | 1 | 0 | 1 | 1 | hết | — | — | 4 | 15 | 0 | 0 |
| C.VG.DT-DT | Hai đường thẳng vuông góc | 135 | 8 | 22 | 30 | 36 | — | DS 5, TL 5, TN 12 | ai 13, nguon 9 | 15 | 72 | 5 | 5 |
| C.VG.DT-MP | Đường thẳng vuông góc mặt phẳng | 212 | 8 | 22 | 30 | 56 | — | DS 7, TL 12, TN 3 | ai 4, nguon 18 | 22 | 91 | 5 | 22 |
| C.VG.MP-MP | Hai mặt phẳng vuông góc | 166 | 8 | 22 | 30 | 40 | — | DS 3, TL 15, TN 4 | nguon 22 | 21 | 73 | 2 | 7 |
| C.VT | Vị trí tương đối / hình biểu diễn / đếm (lý thuyết) | 56 | 8 | 20 | 28 | 28 | hết | DS 1, TL 1, TN 18 | ai 20 | 10 | 24 | 2 | 0 |
| C.VT.THUA-NHAN | Tính chất thừa nhận, cách xác định mặt phẳng | 4 | 0 | 0 | 0 | 0 | hết | — | — | 0 | 4 | 0 | 0 |
| O.CUC-TRI | Cực trị hình học Oxyz | 120 | 8 | 22 | 30 | 43 | — | DS 3, TLN 7, TN 12 | ai 20, nguon 2 | 19 | 43 | 4 | 11 |
| O.DT.PT | Viết phương trình đường thẳng (tham số, chính tắc, giao tuyến, vuông góc mặt) | 106 | 8 | 22 | 30 | 45 | — | DS 1, TLN 1, TN 20 | ai 22 | 15 | 31 | 3 | 11 |
| O.DT.VTCP | Đọc vectơ chỉ phương / điểm thuộc đường thẳng | 67 | 20 | 10 | 30 | 44 | — | DS 2, TN 8 | ai 10 | 24 | 10 | 5 | 12 |
| O.GOC | Góc (đường–đường, đường–mặt, mặt–mặt) bằng tọa độ | 68 | 8 | 20 | 28 | 32 | hết | DS 14, TN 6 | ai 20 | 21 | 25 | 1 | 1 |
| O.HC-DX | Hình chiếu vuông góc, điểm đối xứng | 52 | 20 | 5 | 25 | 27 | hết | DS 5 | ai 5 | 25 | 21 | 1 | 0 |
| O.KC | Khoảng cách (điểm–mặt, điểm–đường, hai mặt song song, chéo nhau) | 96 | 8 | 22 | 30 | 39 | — | DS 1, TLN 5, TN 16 | ai 18, nguon 4 | 19 | 41 | 0 | 6 |
| O.MC | Mặt cầu | 1 | 0 | 0 | 0 | 0 | hết | — | — | 0 | 1 | 0 | 0 |
| O.MC.DOC | Đọc tâm, bán kính; điều kiện là mặt cầu | 63 | 8 | 22 | 30 | 36 | — | DS 6, TLN 1, TN 15 | ai 22 | 11 | 6 | 3 | 6 |
| O.MC.PT | Viết phương trình mặt cầu (tâm + bán kính, đường kính, tiếp xúc) | 85 | 20 | 10 | 30 | 48 | — | DS 2, TN 8 | ai 8, nguon 2 | 29 | 15 | 2 | 15 |
| O.MP.PT | Viết phương trình mặt phẳng (qua điểm + VTPT, 3 điểm, song song / vuông góc, trung trực, đoạn chắn) | 90 | 8 | 22 | 30 | 42 | — | TL 5, TLN 6, TN 11 | ai 14, nguon 8 | 15 | 15 | 2 | 9 |
| O.MP.VTPT | Đọc vectơ pháp tuyến / điểm thuộc mặt phẳng | 63 | 20 | 10 | 30 | 40 | — | DS 3, TN 7 | ai 10 | 25 | 11 | 9 | 7 |
| O.VEC | Điểm – vectơ | 3 | 2 | 0 | 2 | 2 | hết | — | — | 3 | 0 | 0 | 0 |
| O.VEC.LUC | Ứng dụng vectơ Oxyz: hợp lực, cân bằng, công | 24 | 11 | 0 | 11 | 11 | hết | — | — | 11 | 12 | 1 | 0 |
| O.VEC.TCH | Tích có hướng, diện tích, thể tích bằng tọa độ | 27 | 16 | 0 | 16 | 16 | hết | — | — | 16 | 10 | 1 | 0 |
| O.VEC.TOADO | Tọa độ điểm / vectơ, trung điểm, trọng tâm, hình bình hành | 171 | 8 | 22 | 30 | 40 | — | DS 1, TL 8, TLN 2, TN 11 | ai 15, nguon 7 | 16 | 77 | 4 | 7 |
| O.VEC.TVH | Tích vô hướng, độ dài, góc hai vectơ | 87 | 20 | 10 | 30 | 38 | — | TLN 5, TN 5 | ai 10 | 28 | 30 | 2 | 4 |
| O.VTTD | Vị trí tương đối, giao điểm, tiếp xúc | 142 | 8 | 22 | 30 | 54 | — | DS 10, TL 1, TLN 5, TN 6 | ai 19, nguon 3 | 24 | 45 | 2 | 19 |

## 6. Vì sao bài bị loại
Bài chưa dùng bị loại 1234 · theo điều kiện đầu tiên: cần hình 492, không có đáp án của tài liệu 492, không qua check_cau 27, lời giải không khớp đáp án (hoặc không so được) 1, mang cờ 48, thiếu nhãn 37, tự luận toàn chứng minh 86, tự luận: kết quả không phải của tài liệu 17, đáp án bị sửa 34 · chỉ vướng đúng một điều: cần hình 489, không có đáp án của tài liệu 308, không qua check_cau 27, lời giải không khớp đáp án (hoặc không so được) 1, mang cờ 20, thiếu nhãn 13, tự luận toàn chứng minh 83, tự luận: kết quả không phải của tài liệu 13, đáp án bị sửa 5

## 7. Bài gần trùng đã bỏ (93 bài)
| Dạng chọn | Bài bỏ | Gần với | Độ giống |
|---|---|---|---|
| O.VEC.LUC | oxd5-38 | oxd5-50 | 0.64 |
| O.VEC.TCH | oxd5-91 | oxyz-069 | 0.30 |
| C.VEC | thithu-2025-thanhhoa2-p6-phanicau3 | thithu-2025-namdinh1-tn3 | 0.58 |
| C.VEC | thithu3-96 | l11d6-97 | 0.79 |
| C.VEC | thithu3-87 | l11d6-97 | 0.79 |
| C.VEC | thithu-2025-hatinh-tn12 | l11d6-97 | 0.56 |
| C.VEC | thithu-2025-vinhphuc1-tn5 | l11d6-97 | 0.56 |
| O.HC-DX | oxyz-055 | oxyz-114 | 1.00 |
| C.GT.DONG-QUY | l11d3-10 | t4-on6-ds2 | 0.63 |
| C.TT.CAT | lop11c7-kda-p367-c91 | l11d8-7 | 0.92 |
| C.TT.CAT | official-2017-tn17-101-tn44 | lop11c7-kda-p365-c74 | 0.85 |
| C.DT.TG | l11d6-60 | l11d3-4 | 0.55 |
| C.DT.TG | l11d3-8 | t4-on4-ds2 | 0.56 |
| C.VT | l11d4-89 | l11d6-23 | 0.81 |
| C.VT | l11d4-163 | l11d5-120 | 1.00 |
| O.GOC | t4-nt1-tln3 | oxyz-009 | 0.63 |
| C.SS.DT-MP | lop11-291 | lop11-212 | 0.81 |
| O.MP.VTPT | official-2019-tn19-101-tn1 | official-2021-tn21-101-tn23 | 0.60 |
| O.MP.VTPT | official-2025-mh25-tn7 | oxyz-012 | 0.74 |
| O.MP.VTPT | thithu-2025-hungyen-tn2 | official-2021-tn21-101-tn23 | 0.62 |
| O.MP.VTPT | thithu-2025-laocai-p1-phanicau5 | thithu3-scan-an-giang-p2c8 | 0.59 |
| O.MP.VTPT | thithu-2025-namdinh1-tn8 | oxyz-012 | 0.55 |
| O.MP.VTPT | thithu-2025-namdinhhk2-tn7 | oxyz-012 | 0.51 |
| O.MP.VTPT | thithu-2025-lamdong-tn5 | oxyz-012 | 0.50 |
| O.MP.VTPT | thithu-2025-nghean3-p1-phanicau7 | thithu-2025-ninhbinh3-p1-phanicau3 | 0.50 |
| O.MP.VTPT | oxyz-026 | oxd5-27 | 0.11 |
| C.GT.THIET-DIEN | lop11-229 | lop11-228 | 0.67 |
| C.GT.THIET-DIEN | l11d4-216 | lop11-200 | 0.64 |
| O.VEC.TVH | oxd5-10 | oxd5-5 | 0.88 |
| C.GT.HINH-CHIEU | lop11-265 | lop11-264 | 0.67 |
| C.GT.HINH-CHIEU | lop11-263 | lop11-262 | 0.67 |
| C.DT.XQ-TP | l12d4-0 | l11d6-45 | 0.07 |
| O.DT.VTCP | official-2024-tn24-101-tn3 | official-2019-tn19-101-tn7 | 0.54 |
| O.DT.VTCP | official-2020-tn20-101-tn19 | t4-bc1001-tn8 | 1.00 |
| O.DT.VTCP | t4-nt1-tn5 | t4-nt1-ds1 | 0.27 |
| O.DT.VTCP | thithu-2025-hatinh-tn3 | official-2018-tn18-101-tn8 | 0.45 |
| O.DT.VTCP | thithu-2025-lamson-tn5 | t4-bc1001-tn8 | 1.00 |
| C.GT.HINH-GI | lop11-202 | l11d6-95 | 0.75 |
| O.MC.PT | thithu-2025-binhphuoc1-tn7 | official-2023-tn23-101-tn19 | 0.57 |
| O.MC.DOC | thithu-2025-soctrang-tn8 | official-2022-tn22-101-tn6 | 1.00 |
| O.MC.DOC | thithu3-14 | thithu-2025-hoabinh2-p1-phanicau7 | 0.40 |
| O.MC.DOC | thithu-2025-khanhhoa-p1-phanicau7 | thithu3-24 | 0.51 |
| C.TT.TI-SO | ck5-t5 | ck5-v44 | 0.85 |
| C.VG.DT-DT | thithu3-15 | l11d6-97 | 0.50 |
| C.VG.DT-DT | l11d5-34 | l11d5-31 | 0.85 |
| C.VG.DT-DT | l11d5-33 | l11d5-31 | 0.89 |
| C.VG.DT-DT | thithu-2025-haugiang2-tn9 | l11d5-31 | 0.71 |
| C.VG.DT-DT | l11d5-30 | l11d5-31 | 0.79 |
| O.CUC-TRI | official-2026-tn26-0102-ds4 | official-2026-tn26-0101-ds4 | 0.57 |
| O.CUC-TRI | official-2021-tn21-101-tn49 | oxyz-075 | 0.50 |
| O.CUC-TRI | t4-td2-tln4 | ck5-o13 | 0.84 |
| O.CUC-TRI | thithu-2025-haiduong-p4-phaniiicau4 | thithu-2025-chuyenhalong-p4-phaniiicau2 | 0.74 |
| O.DT.PT | thithu-2025-bacgiang2-tn12 | thithu-2025-chuyenhungvuong-p1-phanicau5 | 1.00 |
| O.MP.PT | oxyz-108 | oxyz-058 | 0.22 |
| O.MP.PT | thithu-2025-hanoi-tn4 | thithu3-25 | 0.74 |
| C.GOC.DT-DT | lop11-077 | l11d5-28 | 0.05 |
| C.GOC.DT-DT | l11d5-88 | oxd5-24 | 0.50 |
| C.MC.NGOAI | lop11c7-cdmnmtmc-p352-c228chol | l11d3-98 | 0.08 |
| C.MC.NGOAI | lop11c7-cdbtvmck-p6-bt6cho | l11d6-142 | 0.04 |
| C.MC.NGOAI | lop11c7-cdmtxmnt-p53-c35choh | l11d3-98 | 0.05 |
| C.MC.NGOAI | l12d4-20 | l12d4-22 | 0.61 |
| C.MC.NGOAI | lop11c7-cdmnmtmc-p298-c127choh | lop11c7-dvdc-p306-cau143 | 0.51 |
| C.VG.MP-MP | l11d5-35 | t4-cd6-c7 | 0.52 |
| C.VG.MP-MP | t4-on10-tn5 | t4-cd1-c12 | 0.52 |
| O.VTTD | oxd3-30 | t4-td5-ds1 | 0.11 |
| O.VTTD | thithu-2025-haugiang2-tln4 | t4-bc1001-tln4 | 0.32 |
| O.VEC.TOADO | oxd5-118 | oxyz-035 | 0.62 |
| O.VEC.TOADO | oxyz-077 | thithu-2025-chuyenhalong-p3-phaniiicau1 | 0.26 |
| C.DAI | ck5-v80 | t4-cd9-c18 | 0.16 |
| C.DAI | l11d4-88 | l11d4-87 | 0.64 |
| C.KC.CHEO | lop11-060 | cd6-kn247-42 | 0.04 |
| C.KC.CHEO | l11d5-47 | l11d5-62 | 0.50 |
| C.VG.DT-MP | l11d3-37 | l11d5-28 | 0.02 |
| C.VG.DT-MP | lop11-088 | l11d5-28 | 0.03 |
| C.VG.DT-MP | lop11-001 | bs2-20 | 0.50 |
| C.GOC.MP-MP | t4-cd3-c18 | l11d5-28 | 0.03 |
| C.GOC.DT-MP | ck5-g21 | l11d6-66 | 0.10 |
| C.GOC.DT-MP | ck5-g18 | cd6-kn247-42 | 0.03 |
| C.GOC.DT-MP | ck5-g22 | ck5-g7 | 0.62 |
| C.GOC.DT-MP | ck5-g39 | ck5-g37 | 0.56 |
| C.GOC.DT-MP | ck5-g19 | cd6-kn247-42 | 0.02 |
| C.GOC.DT-MP | ck5-g24 | l11d6-66 | 0.09 |
| C.GOC.DT-MP | ck5-g23 | l11d6-66 | 0.09 |
| C.GOC.DT-MP | ck5-g20 | cd6-kn247-42 | 0.02 |
| C.GOC.DT-MP | cd6-tl139-94 | cd6-tl92-80 | 0.02 |
| C.TT.KHOI | l12d5-4 | l11d5-28 | 0.06 |
| C.TT.KHOI | lop11c7-cdqhvgtk-p519-c66choh | cd6-kn247-42 | 0.08 |
| C.TT.KHOI | lop11c7-kda-p55-dng5loi2c6 | lop11c7-dvdtx-p54-cau37 | 0.78 |
| C.TT.KHOI | lop11c7-pnl-p179-vd24 | l12d5-6 | 0.52 |
| C.TT.KHOI | lop11c7-kda-p55-dng5loi3c3 | cd6-kn247-42 | 0.23 |
| C.TT.KHOI | lop11c7-tt-p93-vd78 | lop11c7-kda-p54-dng5loi3c1hp | 0.14 |
| C.TT.KHOI | l11d4-200 | cd6-kn247-42 | 0.19 |
| C.TT.KHOI | lop11c7-kda-p53-phn1c2 | l11d3-98 | 0.12 |

## 8. Lệnh kiểm đã chạy
| Lệnh | Kết quả |
|---|---|
| `lap_t7.py --check` (PYTHONHASHSEED khác) | thoát 0, giống hệt |
| `lap_t7.py selftest` | thoát 0, 8/8 điều kiện |
| `lap_t4.py --check`, `lap_t6.py --check` | thoát 0, giống hệt |
| `check_cau.py --selftest`; `--bench --bo t7` | thoát 0; DS 102/102, TLN 76/76, TL 185/185, TN qua khuôn |
| `so_t4.py --selftest` | thoát 0 |
| `build_lenh.py selftest --khong-t4`; `build_lenh.py selftest` | thoát 0; bản đủ dựng 718 tin soạn, 718 tin giải của T7 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Tech Lead) Ben |
