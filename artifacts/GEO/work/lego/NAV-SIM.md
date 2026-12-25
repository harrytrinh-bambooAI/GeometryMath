# NAV-SIM: mô phỏng hỏi giáo viên trên kho thật
Phiên bản: v1.01 · 2026-12-25 · (BA) Kane · sinh bằng `tools/nav_sim.py`, không sửa tay

Kho: 751 bài M.KHOI, 1096 câu hỏi; dùng 1092 câu có nhãn C (4 câu thiếu C bị loại). Giá trị trống của H, D, Q ghi "—" và tính như một giá trị.

## a. Số dạng đề = (H, D, Q) × C
Tổng **375 dạng**, trung bình 2.9 câu / dạng.

| Cỡ dạng | Số dạng | % dạng | Số câu | % câu |
|---|---:|---:|---:|---:|
| ≥ 10 câu | 16 | 4 | 214 | 20 |
| 3–9 câu | 116 | 31 | 561 | 51 |
| 1–2 câu | 243 | 65 | 317 | 29 |

### Top 30 dạng
| # | H | D | Q | C | Số câu | Ví dụ |
|---:|---|---|---|---|---:|---|
| 1 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC.DT-DT | 19 | lop11c7-pnl-p13-tluync5#a |
| 2 | H.CHOP.TUG | D.TUG.THUONG | Q.KHONG | C.GT.TUYEN | 18 | lop11-103#a |
| 3 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.KC.CHEO | 16 | lop11-005#b |
| 4 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.KC.DIEM-MP | 16 | lop11-001#b |
| 5 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.DT-MP | 16 | lop11-001#a |
| 6 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.GT.TUYEN | 16 | lop11-107#a |
| 7 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.TT.KHOI | 14 | lop11-002#a |
| 8 | H.CHOP.TG | D.TG.THUONG | Q.KHONG | C.TT.TI-SO | 13 | lop11c7-nnd-p7-btptrcnghimc13 |
| 9 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.GOC.DT-MP | 13 | lop11-015#b |
| 10 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.TT.KHOI | 11 | lop11-021#b |
| 11 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC.DT-MP | 11 | lop11c7-pnl-p70-c21 |
| 12 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.GT.DIEM | 11 | lop11-123#a |
| 13 | H.CHOP.TUG | D.TUG.BH | Q.KHONG | C.GT.TUYEN | 10 | lop11-129#a |
| 14 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.VG.DT-MP | 10 | lop11-014#a |
| 15 | H.CHOP.TUG | D.TUG.THUONG | Q.KHONG | C.GT.DIEM | 10 | lop11-114#a |
| 16 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.KC.CHEO | 10 | lop11c7-pnl-p158-ngsaic8#c |
| 17 | H.CHOP.TUG | D.TUG.THOI | Q.CHAN.TRONG | C.VG.DT-MP | 9 | lop11-077#a |
| 18 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.MP-MP | 9 | lop11-005#a |
| 19 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.KC.CHEO | 9 | lop11-031#c |
| 20 | H.HOP | D.TUG.BH | Q.XIEN | C.GT.HINH-GI | 9 | lop11-202 |
| 21 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.MC.NGOAI | 9 | lop11c7-lvd-p55-rnluynln1c17 |
| 22 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.TT.KHOI | 9 | lop11c7-kda-p56-dng6c5 |
| 23 | H.LT.TG | D.TG.VUONG-CAN | Q.DUNG | C.TT.KHOI | 9 | lop11c7-tt-p92-vd72 |
| 24 | H.CHOP.TUG | D.TUG.BH | Q.KHONG | C.SS.DT-MP | 8 | lop11-157#b |
| 25 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.KC.DIEM-MP | 8 | lop11-006#c |
| 26 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.GOC.DT-MP | 8 | lop11-017#b |
| 27 | H.HOP | D.TUG.BH | Q.XIEN | C.VEC | 8 | official-2025-mh25-tn11 |
| 28 | H.HOP.CN | D.TUG.CN | Q.DUNG | C.GOC.DT-MP | 8 | lop11c7-pnl-p74-trcnghimc2 |
| 29 | H.HOP.CN | D.TUG.CN | Q.DUNG | C.KC.CHEO | 8 | lop11-180#a |
| 30 | H.LT.TG | D.TG.DEU | Q.DUNG | C.KC.CHEO | 8 | lop11c7-pnl-p160-ngsaic13#b |

## b. Thứ tự hỏi tham lam theo entropy (H trước D, Q; C trước P)

**Cửa hình (hỏi H trước)**

| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |
|---:|---|---:|---:|
| 1 | H | 2.65 | 71.6 |
| 2 | C | 3.98 | 4.3 |
| 3 | D | 0.94 | 1.7 |
| 4 | P | 0.51 | 1.5 |
| 5 | Q | 0.34 | 1.0 |

**Cửa câu hỏi (hỏi C trước)**

| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |
|---:|---|---:|---:|
| 1 | C | 4.55 | 18.9 |
| 2 | H | 2.09 | 4.3 |
| 3 | D | 0.94 | 1.7 |
| 4 | P | 0.51 | 1.5 |
| 5 | Q | 0.34 | 1.0 |

## c. Số lượt hỏi để còn ≤ 5 dạng (mỗi câu thật làm đích một lần, thứ tự thích nghi)
| Cửa | Trung bình | p50 | p90 | Lớn nhất | % câu cần > 4 lượt |
|---|---:|---:|---:|---:|---:|
| Hình trước | 2.33 | 2 | 3 | 4 | 0.0 |
| Câu hỏi trước | 2.29 | 2 | 3 | 4 | 0.0 |
| Tự do (entropy) | 2.29 | 2 | 3 | 4 | 0.0 |

## d. Node lá mỏng (< 10 mục) và node dày (> 25 %)
Đếm theo mục; % tính trên số mục mà lớp đó có giá trị.

| Lớp | Lá < 10 mục (số) | Node > 25 % |
|---|---|---|
| M (1161) | — | M.OXYZ (32 %), M.KHOI (65 %) |
| H (783) | H.CHOP.NG (0), H.CHOP-CUT (3), H.LT.TUG (8), H.LT.NG (1), H.NON (9), H.CAU (3), H.GHEP (0) | H.CHOP.TUG (32 %) |
| D (747) | D.TG.CAN (8), D.NG (1), D.KHONG (6) | D.TUG.VUONG (30 %) |
| Q (747) | Q.CB-BANG (4) | Q.DUNG (30 %) |
| E (347) | E.DOI-XUNG (6), E.TRUC-TAM (5) | E.TRUNG-DIEM (53 %) |
| A (1165) | — | A.TINH (77 %) |
| C (799) | C.KC.DIEM-DT (7), C.TT.CAT (4), C.DT.XQ-TP (6), C.DT.THIET-DIEN (4), C.DT.TG (1), C.MC.NOI (1) | — |
| P (324) | P.KHAC (7) | P.DAY (58 %), P.MAT-BEN (65 %) |
| O (370) | O.VEC.TCH (4) | — |

## e. Phân bố C: H.TUDIEN so với H.CHOP.TG
| C | TUDIEN % (n=143) | CHOP.TG % (n=126) |
|---|---:|---:|
| C.GOC.DT-MP | 4.9 | 17.5 |
| C.VG.DT-MP | 4.2 | 11.1 |
| C.GT.TUYEN | 11.9 | 3.2 |
| C.TT.TI-SO | 1.4 | 13.5 |
| C.KC.DIEM-MP | 5.6 | 8.7 |
| C.TT.KHOI | 4.2 | 8.7 |
| C.VG.DT-DT | 6.3 | 5.6 |
| C.GOC.MP-MP | 4.2 | 6.3 |
| C.GOC.DT-DT | 7.7 | 2.4 |
| C.GT.DIEM | 7.7 | 2.4 |
| C.KC.CHEO | 0.7 | 5.6 |
| C.MC.NGOAI | 0.7 | 4.8 |
| C.GT.THIET-DIEN | 4.2 | 0.8 |
| C.GT.HINH-GI | 4.9 | 0.0 |
| C.GT.HINH-CHIEU | 1.4 | 3.2 |

Theo nhóm lớn: GT 34/10 % · SS 6/0 % · VG 14/20 % · GOC 19/26 % · KC 6/16 % · TT 10/22 % (tứ diện / chóp tam giác).

Khoảng cách phân bố (total variation) = **55 %** (0 % = giống hệt). Đề xuất: TÁCH (giữ hai node), dùng chung kho câu hỏi.

## f. Gợi ý ba bậc lùi (CATEGORY-TREE §11.3)
Mỗi câu thật làm đích một lần; bài mẫu = bài KHÁC (đếm theo mục, không tính chính bài đó) có ít nhất 1 câu khớp. Bậc sau bao gồm bậc trước.

| Bậc | Khoá khớp | % câu có ≥ 3 bài mẫu | % câu có 1–2 | % câu có 0 | Trung vị số bài |
|---:|---|---:|---:|---:|---:|
| 1 | (H, D, Q, C) | 54.7 | 25.6 | 19.7 | 3 |
| 2 | (H, Q, C) | 70.7 | 16.2 | 13.1 | 6 |
| 3 | (H, C) | 82.2 | 13.0 | 4.8 | 9 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-25 | Sinh lại trên nhãn máy v1.01 (taxonomy v1.03); +mục f ba bậc lùi | Kane |
| v1.00 | 2026-12-25 | Sinh lần đầu trên nhãn máy v1.00 (taxonomy v1.01) | Kane |
