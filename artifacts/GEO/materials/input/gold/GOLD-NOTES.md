# GOLD-NOTES: bộ nhãn tay 150 mục (K-GEOCAT2)
Phiên bản: v1.00 · 2026-12-25 · (BA) Celine · nhãn: `gold.jsonl` · kiểm: `python3 check_gold.py` (exit 0, lỗi 0)

## 0. Cách gắn (giả định TẠM, cần Jarvis chốt)
- Người đọc đề, không dùng keyword hay regex. Script chỉ in đề, gộp dòng và kiểm định dạng.
- V, G: 60 mục ghi `V,G suy` trong note (không có lời giải, hoặc lời giải lạc đề). Đối chiếu độ đúng thì nên tách nhóm này.
- E lấy cả dữ kiện nêu trong ý hỏi. Điểm trên tứ diện → S.KHAC (không có đỉnh ưu tiên).
- P: đối tượng hỏi là mặt hoặc đường, bỏ qua điểm. Cạnh đáy, đường chéo đáy → P.DAY. Cạnh bên, mặt bên → P.MAT-BEN. Mặt hoặc đường chứa điểm dữ kiện → P.MAT-PHU. Mặt chéo như (SAC) → P.MAT-CHEO. Còn lại (mặt tứ diện, đường chéo khối, (A'BC)) → P.KHAC. Câu hỏi thể tích cả khối → [].
- Oxyz: H, D, Q = null, K, E, names rỗng (theo TAG-SCHEMA). Có ngữ cảnh thực tế → O.TT (theo luật lớp O).
- Lý thuyết không hình cụ thể: H, D, Q = null. Hai mục công thức tổng quát vẫn giữ H (LT, CHOP).
- Lời giải lạc đề (đề khác): lop11-042, lop11-189. Nên báo đội input.

## 1. THIEU-NODE (16 mục)
| Node cần thêm | Lớp | Số mục | Ví dụ |
|---|---|---:|---|
| Tìm hai điểm chung / giao điểm qua mặt phẳng phụ (giao tuyến, giao điểm không dùng song song) | G | 7 | lop11-108, 123, 129, 150, 159, 175, 244 |
| Chứng minh một hình là hình gì (hình bình hành, hình hộp) | C | 2 | lop11-292, lop11-297 |
| Dựng hình chiếu của đường lên mặt; phép chiếu song song | C | 2 | lop11-183, lop11-267 |
| Tập hợp điểm (quỹ tích) | C | 1 | lop11-161 |
| Menelaus / tỉ số trong tam giác | G | 1 | lop11-244 |
| Bất đẳng thức / phương tích (cực trị không dùng hàm số) | G | 1 | thithu-2025-haiphong-tln6 |
| Quan hệ nội tiếp, ngoại tiếp khối tròn xoay; thiết diện qua trục | E hoặc K | 1 | lop11c7-cdmntmcd-p200-ltnoitiep |
| Khối sinh từ dữ kiện (tám mặt có đỉnh là trung điểm cạnh) | H | 1 | lop11c7-kda-p56-dng6c8 |
| H cho bài Oxyz trên hình khối (CATEGORY-TREE §7 cho H, TAG-SCHEMA cấm) | H / O | 1 | oxyz-035 |

## 2. MO-HO (29 mục)
| Cặp hay lẫn | Số lần | Đề xuất luật phân định | Ví dụ |
|---|---:|---|---|
| O.TT ↔ node toán (O.GOC, O.MC, O.DT, O.CUC-TRI, O.MP) | 6 | Bỏ O.TT; ngữ cảnh chỉ ghi X.THUC-TE, O ghi node toán | oxyz-009, oxyz-024 |
| Ý gộp hai hành động (A.CM / A.DUNG ↔ A.TINH) | 4 | A thành danh sách, hoặc quy ước lấy yêu cầu cuối cùng | lop11-051, lop11-061 |
| M.LY-THUYET ↔ M.KHOI (công thức tổng quát) | 2 | Không có tên đỉnh, không có số đo cụ thể → LY-THUYET | official-2019-tn19-101-tn12 |
| Q.DEU ↔ Q.CB-BANG ↔ Q.TD-VUONG; đáy đều chỉ suy ra được | 3 | Ghi theo chữ đề; hình học suy ra thì không nâng node | lop11-040, lop11c7-tt-p13-c20 |
| H.GHEP ↔ H của khối được hỏi | 2 | H = khối được hỏi; GHEP chỉ khi hỏi vật thể ghép | lop11c7-cdmntmcd-p200-ltnoitiep |
| Chọn O theo tính chất (VTTD ↔ MP.PT / MC.PT) | 2 | Theo đại lượng phải trả lời | official-2018-tn18-101-tn39 |
| C.DAI ↔ C.TT / C.DT (cực trị, hỏi cạnh để diện tích nhỏ nhất) | 2 | C = đại lượng phải trả lời; mục tiêu cực trị thêm cờ riêng | thithu-2025-ams2-tln6 |
| Lẻ: E.TAM ↔ E.GIAO (hình thang) | 1 | TAM chỉ khi đáy là hình bình hành trở lên | lop11-148 |
| Lẻ: C.GT.HINH-GI ↔ C.GT.THIET-DIEN | 1 | "là hình gì" → HINH-GI | lop11-208 |
| Lẻ: C.VT ↔ C.SS.DT-MP; C.VG ↔ C.VT; C.GOC ↔ C.VEC | 3 | Giữ thứ tự ưu tiên của lớp C | lop11-286, lop11-164, thithu-2025-laichau-tn8 |
| Lẻ: Q.CHAN.CANH ↔ Q.CHAN.TRONG (mặt chéo ⊥ đáy) | 1 | Chân trên đường chéo đáy → TRONG | thithu-2025-thainguyen1-tln2 |
| Lẻ: P.KHAC cho (A'BC) | 1 | Thêm luật P cho lăng trụ và tứ diện (xem §5) | lop11c7-cdqhvgtk-p271-c26chol |
| Lẻ: chủ thể E trên tứ diện; bài tường sàn không tọa độ (M.KHOI ↔ O.TT) | 2 | Tứ diện → S.KHAC; không có tọa độ trong đề → KHOI | lop11-123, thithu-2025-thainguyen2-p3-phaniiicau1 |

## 3. Cách diễn đạt chưa có trong CATEGORY-TREE §4
| Cụm chữ trong đề | Node |
|---|---|
| "tất cả các cạnh bằng a" (chóp) | Q.DEU |
| "sáu mặt đều là hình vuông" | H.HOP.LP |
| "hai cạnh đối AB, CD không song song" · "đáy không là hình thang" | D.TUG.THUONG |
| "SA = SC, SB = SD" (đáy bình hành) | Q.CHAN.TRONG |
| "tam giác SBD cân tại S và nằm trong mp vuông góc đáy" (SBD chứa đường chéo) | Q.CHAN.TRONG (regex "nằm trong mặt phẳng vuông góc" sẽ gắn nhầm CHAN.CANH) |
| "SA, SB, SC đôi một vuông góc" (không phải OA, OB, OC) | Q.TD-VUONG |
| "khoảng cách từ AB đến (SCD)" (từ đường đến mặt) | C.KC.SS |
| "góc phẳng nhị diện [S,BD,C]" · "côsin của góc nhị diện" | C.GOC.MP-MP |
| "góc tạo bởi cạnh SB và mặt phẳng (ABC)" | C.GOC.DT-MP |
| "góc giữa hai vectơ AB và DC'" | C.GOC.DT-DT |
| "đường chéo của mặt bên và đáy ... là 60°" | K.GOC-KG |
| "cạnh bên gấp hai lần cạnh đáy" · "kích thước a, 2a, 4a" · "bán kính đáy r, chiều cao h" | K.DAI |
| "cách trục một khoảng bằng 1" | K.KC |
| "M là điểm tuỳ ý / di động thuộc cạnh" · "trên các tia SA, SB, SC lấy" | E.DIEM-THUOC |
| "thiết diện ... là hình gì" · "xét hình tính tứ giác" | C.GT.HINH-GI |
| "tìm tập hợp giao điểm" | THIEU-NODE (quỹ tích) |
| "lều", "mái nhà", "flycam", "AUV", "đài kiểm soát không lưu", "trạm 5G", "cốt pha" | X.THUC-TE |

## 4. (Q, C, P) → (V, G) từ lời giải
Nguồn: 61 mục hình khối có lời giải đúng đề, 82 ý. Không gồm Oxyz và các mục `V,G suy`.

| Q | C | P | V | G | Số mục | Số ý | id ví dụ |
|---|---|---|---|---|---:|---:|---|
| Q.KHONG | C.DAI | P.KHAC + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-244 |
| Q.XIEN | C.DAI | P.MAT-PHU | V.SS | G.TB-THALES | 1 | 1 | lop11-261 |
| Q.KHAC | C.DT.THIET-DIEN | P.MAT-PHU | V.KHONG | G.DN | 1 | 1 | lop11-179 |
| Q.DEU | C.GOC.DT-DT | P.DAY + P.MAT-BEN | V.KHONG | G.DN | 1 | 1 | lop11c7-pnl-p15-trcnghimc18 |
| Q.DUNG | C.GOC.DT-DT | P.DAY | V.KHONG | G.DN | 1 | 2 | lop11c7-tt-p7-vd13 |
| Q.DUNG | C.GOC.DT-DT | P.MAT-BEN + P.MAT-PHU | V.KHONG | G.TB-THALES + G.DN | 1 | 1 | lop11-115 |
| Q.DUNG | C.GOC.DT-DT | P.KHAC + P.MAT-BEN | V.KHONG | G.3DVG | 1 | 1 | lop11c7-pnl-p14-trcnghimc10 |
| Q.DUNG | C.GOC.DT-DT | P.DAY + P.MAT-BEN | V.KHONG | G.DN | 1 | 1 | lop11c7-tt-p7-vd13 |
| Q.TD-VUONG | C.GOC.DT-DT | P.DAY + P.MAT-PHU | V.TRUNG-DIEM | G.TB-THALES | 2 | 2 | lop11c7-pnl-p13-tluync8 |
| Q.CHAN.DINH | C.GOC.DT-MP | P.DAY + P.MAT-BEN | V.KHONG | G.DN | 1 | 1 | lop11-183 |
| Q.CHAN.DINH | C.GOC.DT-MP | P.DAY + P.MAT-CHEO | V.KHONG | G.DN | 1 | 1 | lop11-183 |
| Q.DEU | C.GOC.DT-MP | P.MAT-CHEO + P.MAT-PHU | V.TRUNG-DIEM + V.HC-MP | G.DN + G.TB-THALES | 1 | 1 | lop11c7-pnl-p73-c25 |
| Q.DEU | C.GOC.DT-MP | P.DAY + P.MAT-BEN | V.KHONG | G.DN | 1 | 1 | lop11c7-pnl-p76-trcnghimc14 |
| Q.DUNG | C.GOC.DT-MP | P.DAY + P.MAT-BEN | V.KHONG | G.DN | 4 | 4 | lop11c7-cdqhvgtk-p113-c4choh |
| Q.DUNG | C.GOC.DT-MP | P.DAY + P.KHAC | V.KHONG | G.DN | 2 | 2 | lop11c7-hoc247-260213-p1-cauhoi |
| Q.DUNG | C.GOC.DT-MP | P.MAT-BEN | V.CAO-TG | G.3DVG | 1 | 1 | lop11c7-cdqhvgtk-p179-c41choh |
| Q.DUNG | C.GOC.DT-MP | P.KHAC + P.MAT-BEN | V.KHONG | G.DN | 1 | 1 | lop11c7-pnl-p336-cau22 |
| Q.DUNG | C.GOC.MP-MP | P.DAY + P.KHAC | V.TRUNG-DIEM | G.3DVG | 1 | 1 | lop11c7-cdqhvgtk-p271-c26chol |
| Q.KHONG | C.GT.DIEM | P.KHAC + P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 1 | 1 | lop11-246 |
| Q.XIEN | C.GT.DIEM | P.DAY + P.MAT-PHU | V.KEO-DAI | G.3-GIAO-TUYEN | 1 | 1 | lop11-292 |
| Q.KHONG | C.GT.DONG-QUY | — | V.KHONG | G.3-GIAO-TUYEN | 1 | 1 | lop11-244 |
| Q.KHONG | C.GT.HINH-GI | P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 2 | 2 | lop11-220 |
| Q.KHONG | C.GT.HINH-GI | P.MAT-PHU | V.KHONG | G.3-GIAO-TUYEN | 1 | 1 | lop11-161 |
| Q.XIEN | C.GT.HINH-GI | P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 1 | 1 | lop11-208 |
| Q.KHAC | C.GT.THIET-DIEN | P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 1 | 1 | lop11-179 |
| Q.KHAC | C.GT.TUYEN | P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 1 | 1 | lop11-179 |
| Q.KHONG | C.GT.TUYEN | P.MAT-BEN + P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 2 | 3 | lop11-161 |
| Q.KHONG | C.GT.TUYEN | P.MAT-BEN | V.SS | G.3-GIAO-TUYEN | 1 | 2 | lop11-230 |
| Q.KHONG | C.GT.TUYEN | P.MAT-BEN + P.MAT-PHU | V.KEO-DAI | G.3-GIAO-TUYEN | 1 | 1 | lop11-108 |
| Q.KHONG | C.GT.TUYEN | P.KHAC + P.MAT-PHU | V.SS | G.3-GIAO-TUYEN | 1 | 1 | lop11-296 |
| Q.CHAN.DINH | C.KC.CHEO | P.DAY + P.MAT-BEN | V.CAO-TG | G.3DVG | 1 | 1 | thithu-2025-dongnai-p3-phaniiicau1 |
| Q.CHAN.DINH | C.KC.CHEO | P.DAY + P.MAT-BEN | V.CAO-TG | G.KC-VE-DIEM-MP + G.3DVG | 1 | 1 | thithu-2025-gialai10-p4-phaniiicau1 |
| Q.DUNG | C.KC.CHEO | P.DAY + P.MAT-BEN | V.KHONG | G.KC-VE-DIEM-MP | 1 | 1 | lop11c7-knttvcs-p417-cau84 |
| Q.DUNG | C.KC.CHEO | P.DAY | V.KHONG | G.DN | 1 | 1 | lop11c7-qhvgtkgp-p243-c2choh |
| Q.DUNG | C.KC.CHEO | P.MAT-PHU | V.KHONG | G.TOA-DO | 1 | 1 | thithu-vinhphuclan2-p8-phniiic1 |
| Q.CHAN.DINH | C.KC.DIEM-MP | P.MAT-BEN | V.CAO-TG | G.3DVG | 1 | 1 | lop11-057 |
| Q.DEU | C.KC.DIEM-MP | P.MAT-BEN | V.TRUNG-DIEM + V.CAO-TG | G.DOI-DIEM + G.3DVG | 1 | 1 | lop11c7-cdqhvgtk-p409-c75choh |
| Q.DUNG | C.KC.DIEM-MP | P.MAT-CHEO | V.CAO-TG | G.3DVG | 1 | 1 | lop11c7-pnl-p154-trcnghimc9 |
| Q.DUNG | C.KC.DIEM-MP | P.KHAC | V.CAO-TG + V.HC-MP | G.DOI-DIEM + G.3DVG | 1 | 1 | lop11c7-pnl-p164-trlingnc14 |
| Q.TD-VUONG | C.KC.DIEM-MP | P.DAY | V.KHONG | G.TD-VUONG | 1 | 1 | lop11c7-kddtt4-p137-c8chot |
| Q.CHAN.DINH | C.MC.NGOAI | P.MAT-PHU | V.TRUNG-DIEM | G.3DVG + G.DN | 1 | 1 | lop11c7-cdtnmchc-p8-vd5cho |
| Q.DUNG | C.MC.NGOAI | — | V.KHONG | G.DN | 2 | 2 | lop11c7-dvdc-p354-cau231 |
| Q.DUNG | C.MC.NGOAI | P.KHAC | V.KHONG | G.DN | 1 | 1 | lop11c7-cdmnmtmc-p298-c127choh |
| Q.DUNG | C.MC.NGOAI | — | V.TRUC-MC | G.DN | 1 | 1 | lop11c7-dvdc-p253-cau65 |
| Q.KHONG | C.SS.DT-DT | P.MAT-BEN + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-161 |
| Q.XIEN | C.SS.DT-DT | P.DAY + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-297 |
| Q.KHONG | C.SS.DT-MP | P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-148 |
| Q.KHONG | C.SS.DT-MP | P.KHAC + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-240 |
| Q.XIEN | C.SS.DT-MP | P.KHAC + P.MAT-PHU | V.KHONG | G.DN | 1 | 1 | lop11-297 |
| Q.KHONG | C.SS.MP-MP | P.MAT-BEN + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-148 |
| Q.KHONG | C.SS.MP-MP | P.KHAC + P.MAT-PHU | V.TRUNG-DIEM | G.TB-THALES | 1 | 1 | lop11-296 |
| Q.XIEN | C.SS.MP-MP | P.MAT-BEN | V.KHONG | G.DN | 1 | 1 | lop11-196 |
| Q.XIEN | C.SS.MP-MP | P.MAT-BEN + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-292 |
| Q.XIEN | C.SS.MP-MP | P.KHAC + P.MAT-PHU | V.TRUNG-DIEM | G.TB-THALES | 1 | 1 | lop11-297 |
| Q.DUNG | C.TT.KHOI | — | V.KHONG | G.DN | 5 | 5 | lop11c7-cdmntmcd-p200-ltnoitiep |
| Q.DUNG | C.TT.KHOI | — | V.TRUNG-DIEM | G.TI-SO-TT | 1 | 1 | lop11c7-cdqhvgtk-p523-c74choh |
| Q.KHONG | C.TT.KHOI | — | V.KHONG | G.TI-SO-TT | 1 | 1 | lop11c7-kda-p365-c73 |
| Q.KHONG | C.TT.TI-SO | — | V.KHONG | G.TI-SO-TT | 2 | 2 | lop11c7-hoc247-33015-p1-cauhoi |
| Q.DUNG | C.VEC | P.MAT-BEN | V.KHONG | G.TOA-DO | 1 | 1 | thithu-2025-chuyenthaibinh-p1-phanicau3 |
| Q.CHAN.DINH | C.VG.DT-DT | P.DAY + P.MAT-BEN + P.MAT-PHU | V.KHONG | G.3DVG | 1 | 1 | lop11-164 |
| Q.CHAN.DINH | C.VG.DT-DT | P.MAT-BEN | V.KHONG | G.3DVG | 1 | 1 | lop11-164 |
| Q.DUNG | C.VG.DT-DT | P.DAY + P.MAT-BEN + P.MAT-PHU | V.KHONG | G.TB-THALES | 1 | 1 | lop11-115 |
| Q.CHAN.DINH | C.VG.DT-MP | P.DAY + P.MAT-BEN | V.KHONG | G.3DVG | 2 | 2 | lop11-057 |
| Q.CHAN.DINH | C.VG.DT-MP | P.MAT-BEN + P.MAT-PHU | V.KHONG | G.3DVG | 1 | 2 | lop11-073 |

Mẫu lặp dùng làm hạt giống luật:
- Chứng minh ⊥, Q.CHAN.DINH → V.KHONG + G.3DVG.
- C.GT.TUYEN / GT.HINH-GI / thiết diện có song song → V.SS + G.3-GIAO-TUYEN.
- C.GOC.DT-MP, lăng trụ đứng → V.KHONG + G.DN.
- C.SS.* có trung điểm, trọng tâm → G.TB-THALES.
- C.KC.CHEO, Q.CHAN.DINH → V.CAO-TG + G.3DVG hoặc G.KC-VE-DIEM-MP.
- C.KC.DIEM-MP, chóp đều → V.TRUNG-DIEM + V.CAO-TG + G.DOI-DIEM + G.3DVG.

## 5. Nhận xét
- Lớp khó gắn nhất: P. Luật chỉ viết cho chóp có đỉnh S; tứ diện, lăng trụ, hộp, đường thẳng không phải cạnh đều phải tự quy ước (§0). Nên đo độ đúng lớp P riêng.
- Khó thứ hai: G. Thiếu node giao điểm; G.DN gom cả công thức trực tiếp, đổi cạnh song song và định nghĩa góc.
- Node quá rộng: G.DN (111 ý), V.KHONG (144 ý), O.TT (27/61 ý Oxyz, vượt band 25 %), E.TRUNG-DIEM (53), K.DAI (67 mục).
- Node gần như trống trong mẫu: Q.CHAN.CANH 1 mục, H.LT.TUG 1, D.TUG.THANG 1.
- Luật M và lớp O va nhau ở bài thực tế không cho tọa độ; CATEGORY-TREE §7 và TAG-SCHEMA va nhau về H của bài Oxyz.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo cùng gold.jsonl 150 mục | (BA) Celine |
