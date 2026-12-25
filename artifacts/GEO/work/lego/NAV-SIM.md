# NAV-SIM: mô phỏng hỏi giáo viên trên kho thật
Phiên bản: v1.03 · 2026-12-25 · (BA) Kane, Jarvis · sinh bằng `LEGO_LABELS=final python3 tools/nav_sim.py` trên 1472 mục (thư mục nhãn: final), không sửa tay

Kho: 905 bài M.KHOI, 1552 câu hỏi; dùng 1552 câu có nhãn C (0 câu thiếu C bị loại). Giá trị trống của H, D, Q ghi "—" và tính như một giá trị.

## a. Số dạng đề = (H, D, Q) × C
Tổng **464 dạng**, trung bình 3.3 câu / dạng.

| Cỡ dạng | Số dạng | % dạng | Số câu | % câu |
|---|---:|---:|---:|---:|
| ≥ 10 câu | 33 | 7 | 475 | 31 |
| 3–9 câu | 155 | 33 | 733 | 47 |
| 1–2 câu | 276 | 59 | 344 | 22 |

### Top 30 dạng
| # | H | D | Q | C | Số câu | Ví dụ |
|---:|---|---|---|---|---:|---|
| 1 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.GT.TUYEN | 31 | lop11-107#a |
| 2 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.DT-MP | 25 | lop11-001#a |
| 3 | H.CHOP.TUG | D.TUG.THUONG | Q.KHONG | C.GT.TUYEN | 21 | lop11-103#a |
| 4 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.KC.DIEM-MP | 21 | lop11-001#b |
| 5 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC.DT-DT | 21 | lop11-101#a |
| 6 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.GOC.DT-MP | 20 | lop11-015#b |
| 7 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.KC.CHEO | 19 | lop11-005#b |
| 8 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.TT.KHOI | 17 | lop11-021#b |
| 9 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.GOC.MP-MP | 16 | lop11-002#c |
| 10 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.TT.KHOI | 16 | lop11-002#a |
| 11 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.GT.DIEM | 15 | lop11-123#a |
| 12 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.DT-DT | 14 | lop11-041#a |
| 13 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.MP-MP | 14 | lop11-005#a |
| 14 | H.HOP | D.TUG.BH | Q.KHONG | C.VEC | 14 | official-2025-mh25-tn11 |
| 15 | H.CHOP.TG | D.TG.THUONG | Q.KHONG | C.TT.TI-SO | 13 | lop11c7-nnd-p7-btptrcnghimc13 |
| 16 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.VEC | 13 | official-2026-tn26-0101-tn7 |
| 17 | H.LT.TG | D.TG.DEU | Q.DUNG | C.TT.KHOI | 13 | lop11-003#a |
| 18 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.DAI | 13 | lop11-244#d |
| 19 | H.CHOP.TUG | D.TUG.THUONG | Q.KHONG | C.GT.DIEM | 12 | lop11-114#a |
| 20 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.GOC.DT-MP | 12 | lop11-017#b |
| 21 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC.DT-MP | 12 | lop11c7-pnl-p70-c21 |
| 22 | H.CHOP.TG | D.TG.VUONG | Q.CHAN.DINH | C.VG.DT-MP | 11 | lop11-042#a |
| 23 | H.CHOP.TUG | D.TUG.BH | Q.KHONG | C.GT.TUYEN | 11 | lop11-129#a |
| 24 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.VG.DT-MP | 11 | lop11-014#a |
| 25 | H.CHOP.TUG | D.TUG.BH | Q.KHONG | C.SS.DT-MP | 10 | lop11-157#b |
| 26 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.GOC.DT-MP | 10 | lop11-006#b |
| 27 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.KC.DIEM-MP | 10 | lop11-006#c |
| 28 | H.CHOP.TUG | D.TUG.THOI | Q.CHAN.TRONG | C.VG.DT-MP | 10 | lop11-077#a |
| 29 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.KC.CHEO | 10 | lop11-031#c |
| 30 | H.HOP.CN | D.TUG.CN | Q.DUNG | C.MC.NGOAI | 10 | lop11c7-lvd-p55-rnluynln1c18 |

## b. Thứ tự hỏi tham lam theo entropy (H trước D, Q; C trước P)

**Cửa hình (hỏi H trước)**

| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |
|---:|---|---:|---:|
| 1 | H | 2.63 | 94.2 |
| 2 | C | 3.91 | 5.8 |
| 3 | D | 1.10 | 2.0 |
| 4 | Q | 0.55 | 1.0 |
| 5 | P | 0.41 | 1.0 |

**Cửa câu hỏi (hỏi C trước)**

| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |
|---:|---|---:|---:|
| 1 | C | 4.38 | 25.4 |
| 2 | H | 2.17 | 5.8 |
| 3 | D | 1.10 | 2.0 |
| 4 | Q | 0.55 | 1.0 |
| 5 | P | 0.41 | 1.0 |

## c. Số lượt hỏi để còn ≤ 5 dạng (mỗi câu thật làm đích một lần, thứ tự thích nghi)
| Cửa | Trung bình | p50 | p90 | Lớn nhất | % câu cần > 4 lượt |
|---|---:|---:|---:|---:|---:|
| Hình trước | 2.48 | 2 | 3 | 4 | 0.0 |
| Câu hỏi trước | 2.51 | 2 | 3 | 4 | 0.0 |
| Tự do (entropy) | 2.51 | 2 | 3 | 4 | 0.0 |

## d. Node lá mỏng (< 10 mục) và node dày (> 25 %)
Đếm theo mục; % tính trên số mục mà lớp đó có giá trị.

| Lớp | Lá < 10 mục (số) | Node > 25 % |
|---|---|---|
| M (1463) | — | M.OXYZ (35 %), M.KHOI (62 %) |
| H (941) | H.CHOP.NG (0), H.CHOP-CUT (3), H.LT.NG (1), H.NON (9), H.CAU (3), H.GHEP (7) | H.CHOP.TUG (33 %) |
| D (897) | D.NG (1), D.KHONG (7) | D.TUG.VUONG (30 %) |
| Q (897) | Q.CB-BANG (7) | Q.DUNG (28 %) |
| E (435) | E.DOI-XUNG (8), E.TRUC-TAM (3) | E.TRUNG-DIEM (55 %) |
| A (1452) | — | A.TINH (65 %) |
| C (961) | C.TT.CAT (5), C.DT.THIET-DIEN (8), C.DT.TG (7), C.MC.NOI (3) | — |
| P (413) | P.KHAC (3) | P.DAY (62 %), P.MAT-BEN (69 %) |
| O (510) | — | — |

## e. Phân bố C: H.TUDIEN so với H.CHOP.TG
| C | TUDIEN % (n=203) | CHOP.TG % (n=242) |
|---|---:|---:|
| C.GOC.DT-MP | 4.4 | 14.5 |
| C.GT.TUYEN | 17.2 | 1.7 |
| C.GOC.MP-MP | 3.4 | 13.2 |
| C.DAI | 9.4 | 6.2 |
| C.VG.DT-MP | 3.9 | 11.6 |
| C.TT.KHOI | 5.9 | 8.7 |
| C.KC.DIEM-MP | 4.4 | 9.1 |
| C.VG.DT-DT | 5.9 | 5.4 |
| C.GT.DIEM | 7.4 | 1.2 |
| C.TT.TI-SO | 1.0 | 7.0 |
| C.GOC.DT-DT | 5.4 | 2.5 |
| C.VG.MP-MP | 1.5 | 5.0 |
| C.KC.CHEO | 1.5 | 4.5 |
| C.GT.DONG-QUY | 4.9 | 0.0 |
| C.GT.HINH-GI | 4.9 | 0.0 |

Theo nhóm lớn: GT 39/7 % · SS 5/1 % · VG 11/22 % · GOC 13/30 % · KC 6/14 % · TT 8/16 % (tứ diện / chóp tam giác).

Khoảng cách phân bố (total variation) = **53 %** (0 % = giống hệt). Đề xuất: TÁCH (giữ hai node), dùng chung kho câu hỏi.

## f. Gợi ý ba bậc lùi (CATEGORY-TREE §11.3)
Mỗi câu thật làm đích một lần; bài mẫu = bài KHÁC (đếm theo mục, không tính chính bài đó) có ít nhất 1 câu khớp. Bậc sau bao gồm bậc trước.

| Bậc | Khoá khớp | % câu có ≥ 3 bài mẫu | % câu có 1–2 | % câu có 0 | Trung vị số bài |
|---:|---|---:|---:|---:|---:|
| 1 | (H, D, Q, C) | 61.0 | 21.9 | 17.1 | 4 |
| 2 | (H, Q, C) | 74.4 | 15.3 | 10.2 | 8 |
| 3 | (H, C) | 89.5 | 7.7 | 2.8 | 14 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-25 | Sinh lại trên NHÃN CHỐT final/ (1.472 mục, máy + người đọc) | Jarvis |
| v1.02 | 2026-12-25 | Sinh lại trên nhãn máy v1.02 (taxonomy v1.05, K-GEOCAT7) | Kane |
| v1.01 | 2026-12-25 | Sinh lại trên nhãn máy v1.01 (taxonomy v1.03); +mục f ba bậc lùi | Kane |
| v1.00 | 2026-12-25 | Sinh lần đầu trên nhãn máy v1.00 (taxonomy v1.01) | Kane |
