# NAV-SIM: mô phỏng hỏi giáo viên trên kho thật
Phiên bản: v1.00 · 2026-12-25 · (BA) Kane · sinh bằng `tools/nav_sim.py`, không sửa tay

Kho: 751 bài M.KHOI, 1096 câu hỏi; dùng 1085 câu có nhãn C (11 câu thiếu C bị loại). Giá trị trống của H, D, Q ghi "—" và tính như một giá trị.

## a. Số dạng đề = (H, D, Q) × C
Tổng **370 dạng**, trung bình 2.9 câu / dạng.

| Cỡ dạng | Số dạng | % dạng | Số câu | % câu |
|---|---:|---:|---:|---:|
| ≥ 10 câu | 15 | 4 | 193 | 18 |
| 3–9 câu | 124 | 34 | 591 | 54 |
| 1–2 câu | 231 | 62 | 301 | 28 |

### Top 30 dạng
| # | H | D | Q | C | Số câu | Ví dụ |
|---:|---|---|---|---|---:|---|
| 1 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.DT-MP | 17 | lop11-001#a |
| 2 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.KC.DIEM-MP | 16 | lop11-001#b |
| 3 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.GT.TUYEN | 16 | lop11-107#a |
| 4 | H.CHOP.TUG | D.TUG.THUONG | Q.KHONG | C.GT.TUYEN | 15 | lop11-103#a |
| 5 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.KC.CHEO | 15 | lop11-005#b |
| 6 | H.TUDIEN | D.TG.THUONG | Q.KHONG | C.GT.DIEM | 14 | lop11-123#a |
| 7 | H.CHOP.TG | D.TG.THUONG | Q.KHONG | C.TT.TI-SO | 13 | lop11c7-nnd-p7-btptrcnghimc13 |
| 8 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC.DT-DT | 13 | lop11c7-pnl-p13-tluync5#a |
| 9 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.TT.KHOI | 12 | lop11-002#a |
| 10 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.GOC.DT-MP | 11 | lop11-015#b |
| 11 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.TT.KHOI | 11 | lop11-021#b |
| 12 | H.CHOP.TG | D.TG.VUONG | Q.CHAN.DINH | C.VG.DT-MP | 10 | lop11-042#a |
| 13 | H.CHOP.TUG | D.TUG.BH | Q.KHONG | C.SS | 10 | lop11-135#a |
| 14 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.VG.DT-MP | 10 | lop11-014#a |
| 15 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC | 10 | lop11c7-pnl-p71-c23 |
| 16 | H.CHOP.TUG | D.TUG.THANG | Q.KHONG | C.GT.DIEM | 9 | lop11-121#a |
| 17 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.KC.CHEO | 9 | lop11-031#c |
| 18 | H.HOP | D.TUG.BH | Q.XIEN | C.GT.THIET-DIEN | 9 | lop11-200 |
| 19 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.GOC.DT-MP | 9 | lop11c7-pnl-p70-c21 |
| 20 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.MC.NGOAI | 9 | lop11c7-lvd-p55-rnluynln1c17 |
| 21 | H.HOP.LP | D.TUG.VUONG | Q.DUNG | C.TT.KHOI | 9 | lop11c7-kda-p56-dng6c5 |
| 22 | H.LT.TG | D.TG.VUONG-CAN | Q.DUNG | C.TT.KHOI | 9 | lop11c7-tt-p92-vd72 |
| 23 | H.CHOP.TUG | D.TUG.BH | Q.KHONG | C.SS.DT-MP | 8 | lop11-157#b |
| 24 | H.CHOP.TUG | D.TUG.CN | Q.CHAN.DINH | C.KC.DIEM-MP | 8 | lop11-006#c |
| 25 | H.CHOP.TUG | D.TUG.THANG | Q.KHONG | C.GT.TUYEN | 8 | lop11-007#a |
| 26 | H.CHOP.TUG | D.TUG.VUONG | Q.CHAN.DINH | C.VG.MP-MP | 8 | lop11-005#a |
| 27 | H.CHOP.TUG | D.TUG.VUONG | Q.DEU | C.GOC.DT-MP | 8 | lop11-017#b |
| 28 | H.HOP | D.TUG.BH | Q.XIEN | C.SS | 8 | lop11-191 |
| 29 | H.HOP | D.TUG.BH | Q.XIEN | C.VEC | 8 | official-2025-mh25-tn11 |
| 30 | H.LT.TG | D.TG.DEU | Q.DUNG | C.KC.CHEO | 8 | lop11c7-pnl-p160-ngsaic13#b |

## b. Thứ tự hỏi tham lam theo entropy (H trước D, Q; C trước P)

**Cửa hình (hỏi H trước)**

| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |
|---:|---|---:|---:|
| 1 | H | 2.65 | 71.4 |
| 2 | C | 3.97 | 4.5 |
| 3 | D | 0.96 | 1.7 |
| 4 | P | 0.55 | 1.5 |
| 5 | Q | 0.34 | 1.0 |

**Cửa câu hỏi (hỏi C trước)**

| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |
|---:|---|---:|---:|
| 1 | C | 4.54 | 18.8 |
| 2 | H | 2.08 | 4.5 |
| 3 | D | 0.96 | 1.7 |
| 4 | P | 0.55 | 1.5 |
| 5 | Q | 0.34 | 1.0 |

## c. Số lượt hỏi để còn ≤ 5 dạng (mỗi câu thật làm đích một lần, thứ tự thích nghi)
| Cửa | Trung bình | p50 | p90 | Lớn nhất | % câu cần > 4 lượt |
|---|---:|---:|---:|---:|---:|
| Hình trước | 2.30 | 2 | 3 | 4 | 0.0 |
| Câu hỏi trước | 2.28 | 2 | 3 | 4 | 0.0 |
| Tự do (entropy) | 2.28 | 2 | 3 | 4 | 0.0 |

## d. Node lá mỏng (< 10 mục) và node dày (> 25 %)
Đếm theo mục; % tính trên số mục mà lớp đó có giá trị.

| Lớp | Lá < 10 mục (số) | Node > 25 % |
|---|---|---|
| M (1161) | — | M.OXYZ (32 %), M.KHOI (65 %) |
| H (775) | H.CHOP.NG (0), H.CHOP-CUT (3), H.LT.TUG (8), H.LT.NG (1), H.NON (9), H.CAU (3), H.GHEP (0) | H.CHOP.TUG (32 %) |
| D (743) | D.TG.CAN (8), D.NG (1) | D.TUG.VUONG (30 %) |
| Q (747) | Q.CHAN.TRONG (9), Q.CB-BANG (4) | Q.DUNG (30 %) |
| E (334) | E.DOI-XUNG (6), E.TRUC-TAM (5) | E.TRUNG-DIEM (55 %) |
| A (1165) | — | A.TINH (70 %) |
| C (798) | C.KC.DIEM-DT (7), C.KC.SS (5), C.TT.CAT (4), C.DT.XQ-TP (7), C.DT.THIET-DIEN (4), C.DT.TG (1), C.MC.NOI (1), C.GT.DONG-QUY (9), C.GT.HINH-GI (7) | — |
| P (324) | P.KHAC (5) | P.DAY (61 %), P.MAT-BEN (67 %), P.MAT-PHU (35 %) |
| O (370) | O.VEC.TVH (9), O.VEC.TCH (3), O.VTTD (8), O.TDH (0) | — |

## e. Phân bố C: H.TUDIEN so với H.CHOP.TG
| C | TUDIEN % (n=143) | CHOP.TG % (n=125) |
|---|---:|---:|
| C.GOC.DT-MP | 4.9 | 17.6 |
| C.VG.DT-MP | 4.2 | 13.6 |
| C.GT.TUYEN | 11.9 | 3.2 |
| C.TT.TI-SO | 1.4 | 13.6 |
| C.KC.DIEM-MP | 5.6 | 8.8 |
| C.TT.KHOI | 4.2 | 8.8 |
| C.GT.DIEM | 9.8 | 2.4 |
| C.VG.DT-DT | 6.3 | 5.6 |
| C.GOC.DT-DT | 7.7 | 2.4 |
| C.GOC.MP-MP | 4.2 | 5.6 |
| C.GT.THIET-DIEN | 7.7 | 0.8 |
| C.KC.CHEO | 0.0 | 5.6 |
| C.MC.NGOAI | 0.7 | 4.8 |
| C.VG | 2.8 | 1.6 |
| C.DAI | 2.8 | 0.8 |

Theo nhóm lớn: GT 33/6 % · SS 8/1 % · VG 14/22 % · GOC 19/26 % · KC 6/16 % · TT 10/22 % (tứ diện / chóp tam giác).

Khoảng cách phân bố (total variation) = **56 %** (0 % = giống hệt). Đề xuất: TÁCH (giữ hai node), dùng chung kho câu hỏi.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Sinh lần đầu trên nhãn máy v1.00 (taxonomy v1.01) | Kane |
