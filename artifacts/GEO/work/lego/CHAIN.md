# CHAIN: câu nào hay đi sau câu nào (bài nhiều ý trong kho)
Phiên bản: v1.00 · 2026-12-25 · (BA) Kane · sinh bởi `tools/build_chain.py` từ nhãn máy (C của ý liền trước -> ý liền sau)

- Bài nhiều ý (hình không gian, không Oxyz): 231; trong đó Đúng/Sai 18 bài **không** đưa vào chuỗi (ý độc lập). Còn 213 bài, 289 cặp liền nhau.
- Ý sau (không phải ý đầu): 291. Dùng lại **đoạn / mặt** đã gọi ở ý trước: 85 = 29.2 %. Dùng lại **điểm do ý trước đặt thêm** (không có trong đề dẫn): 15 = 5.2 %.
- Suy bằng tên điểm: là dấu hiệu có thể phụ thuộc, **chưa phải** chứng minh ý sau dùng kết quả ý trước. Nhãn C là nhãn máy.

## 1. 40 cặp hay gặp nhất
| # | Ý trước | Ý sau | Số cặp | Số bài | Ví dụ |
|---:|---|---|---:|---:|---|
| 1 | C.GT.TUYEN Giao tuyến hai mặt phẳng | C.GT.TUYEN Giao tuyến hai mặt phẳng | 21 | 11 | lop11-103, lop11-107, lop11-108 |
| 2 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | 12 | 11 | lop11-073, lop11-084, lop11-104 |
| 3 | C.VG.DT-DT Hai đường thẳng vuông góc | C.VG.DT-DT Hai đường thẳng vuông góc | 12 | 10 | lop11-091, lop11-095, lop11-096 |
| 4 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | 11 | 11 | lop11-015, lop11-018, lop11-040 |
| 5 | C.TT.KHOI Thể tích khối | C.KC.CHEO Khoảng cách hai đường thẳng chéo nhau | 10 | 10 | lop11-013, lop11-029, lop11-030 |
| 6 | C.VG.MP-MP Hai mặt phẳng vuông góc | C.KC.CHEO Khoảng cách hai đường thẳng chéo nhau | 9 | 9 | lop11-005, lop11-012, lop11-014 |
| 7 | C.GT.DIEM Giao điểm đường thẳng – mặt phẳng | C.GT.DIEM Giao điểm đường thẳng – mặt phẳng | 8 | 8 | lop11-121, lop11-126, lop11-140 |
| 8 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | 7 | 7 | lop11-028, lop11-058, lop11-087 |
| 9 | C.GT.DIEM Giao điểm đường thẳng – mặt phẳng | C.GT.TUYEN Giao tuyến hai mặt phẳng | 7 | 7 | lop11-114, lop11-123, lop11-141 |
| 10 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 6 | 6 | lop11-001, lop11-010, lop11-011 |
| 11 | C.GOC.DT-DT Góc đường thẳng – đường thẳng | C.GOC.DT-DT Góc đường thẳng – đường thẳng | 6 | 5 | lop11-101, lop11-109, lop11-112 |
| 12 | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | 6 | 6 | lop11-137, lop11-147, lop11-156 |
| 13 | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 5 | 5 | lop11-006, lop11-062, lop11-067 |
| 14 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.KC.CHEO Khoảng cách hai đường thẳng chéo nhau | 5 | 5 | lop11-042, lop11-055, lop11-060 |
| 15 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.VG.DT-DT Hai đường thẳng vuông góc | 5 | 5 | lop11-050, lop11-081, lop11-082 |
| 16 | C.GT.DIEM Giao điểm đường thẳng – mặt phẳng | C.GT.DONG-QUY Đồng quy / thẳng hàng / cố định | 5 | 5 | lop11-128, lop11-132, lop11-167 |
| 17 | C.GT.TUYEN Giao tuyến hai mặt phẳng | C.GT.HINH-GI Một tứ giác / thiết diện là hình gì | 5 | 5 | lop11-138, lop11-149, lop11-154 |
| 18 | C.SS.DT-MP Đường thẳng song song mặt phẳng | C.SS.DT-MP Đường thẳng song song mặt phẳng | 5 | 3 | lop11-176, lop11-210, lop11-231 |
| 19 | C.TT.KHOI Thể tích khối | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | 4 | 4 | lop11-003, lop11-006, lop11-026 |
| 20 | C.VG.DT-MP Đường thẳng vuông góc mặt phẳng | C.VG.MP-MP Hai mặt phẳng vuông góc | 4 | 4 | lop11-014, lop11-069, lop11-070 |
| 21 | C.VG.DT-DT Hai đường thẳng vuông góc | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | 4 | 4 | lop11-019, lop11-078, lop11-079 |
| 22 | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | C.KC.CHEO Khoảng cách hai đường thẳng chéo nhau | 4 | 4 | lop11-031, lop11-033, lop11-034 |
| 23 | C.VG.MP-MP Hai mặt phẳng vuông góc | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 4 | 4 | lop11-035, lop11-037, lop11-046 |
| 24 | C.GT.THIET-DIEN Thiết diện | C.DT.THIET-DIEN Diện tích thiết diện | 4 | 4 | lop11-100, lop11-127, lop11-224 |
| 25 | C.VG.MP-MP Hai mặt phẳng vuông góc | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | 3 | 3 | lop11-016, lop11-017, lop11-074 |
| 26 | C.TT.KHOI Thể tích khối | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 3 | 3 | lop11-021, lop11-045, lop11-054 |
| 27 | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 3 | 3 | lop11-028, lop11-050, lop11-075 |
| 28 | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 3 | 2 | lop11-039, lop11-072 |
| 29 | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | C.KC.CHEO Khoảng cách hai đường thẳng chéo nhau | 3 | 3 | lop11-062, lop11-067, lop11-068 |
| 30 | C.GOC.DT-MP Góc đường thẳng – mặt phẳng | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | 3 | 3 | lop11-071, lop11-075, lop11-131 |
| 31 | C.VG.MP-MP Hai mặt phẳng vuông góc | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | 3 | 3 | lop11-076, lop11-110, lop11-188 |
| 32 | C.GT.TUYEN Giao tuyến hai mặt phẳng | C.GT.DIEM Giao điểm đường thẳng – mặt phẳng | 3 | 3 | lop11-152, lop11-186, lop11-245 |
| 33 | C.KC.DIEM-DT Khoảng cách điểm – đường thẳng | C.KC.DIEM-DT Khoảng cách điểm – đường thẳng | 3 | 3 | lop11-153, lop11-162, lop11-171 |
| 34 | C.KC.CHEO Khoảng cách hai đường thẳng chéo nhau | C.KC.SS Khoảng cách đường ∥ mặt, hai mặt song song | 3 | 3 | lop11-180, lop11c7-pnl-p148-vd21, lop11c7-hnams-p1-c4 |
| 35 | C.KC.SS Khoảng cách đường ∥ mặt, hai mặt song song | C.KC.SS Khoảng cách đường ∥ mặt, hai mặt song song | 3 | 2 | lop11-180, lop11c7-pnl-p148-vd21 |
| 36 | C.TT.KHOI Thể tích khối | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | 2 | 2 | lop11-004, lop11-051 |
| 37 | C.TT.KHOI Thể tích khối | C.VG.MP-MP Hai mặt phẳng vuông góc | 2 | 2 | lop11-008, lop11-009 |
| 38 | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | C.GOC.DT-DT Góc đường thẳng – đường thẳng | 2 | 2 | lop11-033, lop11-034 |
| 39 | C.GOC.DT-DT Góc đường thẳng – đường thẳng | C.GOC.MP-MP Góc hai mặt phẳng / góc nhị diện | 2 | 2 | lop11-033, lop11-034 |
| 40 | C.VG.DT-DT Hai đường thẳng vuông góc | C.KC.DIEM-MP Khoảng cách điểm – mặt phẳng | 2 | 2 | lop11-041, lop11-056 |

## 2. Theo khung (H, Q), khung có từ 8 cặp, 5 cặp đầu mỗi khung
| Khung H · Q | Tổng cặp | Cặp (số) |
|---|---:|---|
| H.CHOP.TUG · Q.CHAN.DINH | 83 | C.VG.DT-MP → C.KC.DIEM-MP (5) · C.VG.DT-MP → C.GOC.DT-MP (5) · C.TT.KHOI → C.KC.CHEO (5) · C.VG.MP-MP → C.KC.CHEO (4) · C.GOC.DT-MP → C.KC.DIEM-MP (4) |
| H.CHOP.TUG · Q.KHONG | 51 | C.GT.TUYEN → C.GT.TUYEN (14) · C.GT.DIEM → C.GT.DIEM (5) · C.SS.DT-MP → C.SS.DT-MP (4) · C.GT.DIEM → C.GT.DONG-QUY (3) · C.GT.TUYEN → C.GT.HINH-GI (3) |
| H.CHOP.TG · Q.CHAN.DINH | 27 | C.VG.DT-MP → C.VG.DT-MP (4) · C.VG.DT-MP → C.GOC.DT-MP (3) · C.GOC.DT-MP → C.GOC.DT-MP (3) · C.VG.MP-MP → C.KC.CHEO (2) · C.VG.DT-MP → C.KC.CHEO (2) |
| H.TUDIEN · Q.KHONG | 20 | C.GT.TUYEN → C.GT.TUYEN (5) · C.GT.DIEM → C.GT.TUYEN (4) · C.GT.DIEM → C.GT.DONG-QUY (2) · C.GT.TUYEN → C.GT.DONG-QUY (2) · C.GT.TUYEN → C.GT.HINH-GI (1) |
| H.HOP.LP · Q.DUNG | 12 | C.GOC.DT-DT → C.GOC.DT-DT (4) · C.VG.DT-MP → C.VG.DT-MP (1) · C.GOC.MP-MP → C.GOC.MP-MP (1) · C.DAI → C.VG.MP-MP (1) · C.VG.MP-MP → C.GOC.MP-MP (1) |
| H.HOP.CN · Q.DUNG | 10 | C.KC.CHEO → C.KC.SS (2) · C.KC.SS → C.KC.SS (2) · C.TT.KHOI → C.TT.KHOI (1) · C.DAI → C.TT.KHOI (1) · C.DT → C.TT.KHOI (1) |
| H.CHOP.TUG · Q.CHAN.TRONG | 10 | C.VG.DT-MP → C.GOC.MP-MP (5) · C.VG.DT-MP → C.GOC.DT-DT (1) · C.VG.DT-MP → C.VG.DT-MP (1) · C.VG.DT-MP → C.VG.DT-DT (1) · C.VG.DT-DT → C.VG.DT-DT (1) |
| H.LT.TG · Q.DUNG | 9 | C.VG.MP-MP → C.KC.CHEO (2) · C.VG.DT-DT → C.VG.DT-DT (2) · C.TT.KHOI → C.GOC.DT-MP (1) · C.KC.DIEM-MP → C.GOC.DT-DT (1) · C.GOC.DT-DT → C.GOC.MP-MP (1) |
| H.CHOP.TUG · Q.DEU | 9 | C.VG.MP-MP → C.GOC.DT-MP (1) · C.VG.DT-DT → C.TT.KHOI (1) · C.TT.KHOI → C.KC.DIEM-MP (1) · C.KC.DIEM-MP → C.GOC.MP-MP (1) · C.GOC.MP-MP → C.KC.CHEO (1) |
| H.HOP · Q.KHONG | 9 | C.SS.MP-MP → C.GT.DIEM (2) · C.VT → C.VG.DT-DT (1) · C.SS.MP-MP → C.GT.HINH-GI (1) · C.GT.DIEM → C.DAI (1) · C.SS.DT-DT → C.GT.HINH-GI (1) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Bản đầu (K-GEOCAT7) | (BA) Kane |
