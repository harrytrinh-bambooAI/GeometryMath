# GOLD-NOTES: bộ nhãn tay 150 mục (K-GEOCAT2)
Phiên bản: v1.01 · 2026-12-25 · (BA) Celine · nhãn: `gold.jsonl` · kiểm: `python3 check_gold.py` (exit 0, lỗi 0)

## 0. Cách gắn
- Người đọc đề, không dùng keyword hay regex. Quy ước theo `taxonomy.json` v1.02 (trường `rule`) và CATEGORY-TREE §11.
- V, G: mục không có lời giải (hoặc lời giải lạc đề) ghi `V,G suy` trong note. Đo độ đúng nên tách nhóm này.
- E lấy cả dữ kiện nêu trong ý hỏi. P chỉ ghi cho C.GOC*, C.KC*.
- Mục đổi ở v1.01 có `"rev":"v1.01"`.
- Lời giải lạc đề (đề khác): lop11-042, lop11-189. Nên báo đội input.

## Thay đổi v1.01
91 / 150 mục đổi. Số mục theo lớp (một mục có thể đổi nhiều lớp):

| Lớp | Mục | Nội dung |
|---|---:|---|
| P | 67 | Bỏ P ở câu không phải góc / khoảng cách; P.MAT-XIEN, mặt chéo theo luật mới; sắp theo mã |
| E | 18 | E.GIAO, E.MP-PHU, E.DOI-XUNG chủ thể null; tứ diện không có đỉnh ưu tiên → S.CANH / S.MAT |
| A | 10 | Trắc nghiệm mà lựa chọn không phải mệnh đề → A.TINH (8); ý gộp lấy yêu cầu cuối (lop11-179.b, lop11-292.b → A.CM) |
| O | 9 | Bỏ O.TT, gắn dạng toán theo từng ý |
| G | 8 | G.DIEM-CHUNG (giao điểm, giao tuyến, thẳng hàng không dùng song song), G.PHANG |
| C | 6 | C.GT.HINH-CHIEU (lop11-161.c, 183.c, 267); C.GT.HINH-GI (lop11-179.b, 292.b, 297.b) |
| K | 2 | official-2019-tn19-101-tn12, thithu-2025-lamdong-tn11: thêm K.DAI / K.TT |
| D | 2 | Cùng hai mục trên → D.KHONG |
| X, H | 1 | oxyz-035: X.TDH + H.HOP |
| note / unsure | 29 | Xoá ghi chú đã được quy ước mới giải quyết; hết `unsure` |

Chỗ tôi tự quyết khi áp luật (TẠM, hoàn tác = về v1.00):
- X.TDH chỉ cho bài trên khối đa diện nêu trong đề (oxyz-035). Gắn hệ trục vào nhà, mái, cột (oxyz-009, binhphuoc1-ds4) chỉ ghi X.THUC-TE.
- "Vị trí của điểm / đường so với mặt cầu" (vùng phủ sóng, radar) → O.VTTD; khoảng cách nhỏ nhất phải so ngưỡng → O.KC; "lớn nhất / ngắn nhất" → O.CUC-TRI.
- Lăng trụ tam giác: (ACC'A') là mặt bên → P.MAT-BEN; hộp: (ACC'A') → P.MAT-CHEO.
- Mặt đáy được gọi tên qua điểm dữ kiện ((ADM) trong lop11-002.c) vẫn là P.DAY; đường qua điểm dữ kiện (DM, SM) là P.MAT-PHU.

## 1. THIEU-NODE còn lại (2 mục; v1.00 là 16)
| Node cần thêm | Lớp | Số mục | Ví dụ |
|---|---|---:|---|
| Quan hệ nội tiếp, ngoại tiếp khối tròn xoay; thiết diện qua trục | E hoặc K | 1 | lop11c7-cdmntmcd-p200-ltnoitiep |
| Khối sinh từ dữ kiện (tám mặt có đỉnh là trung điểm cạnh) | H | 1 | lop11c7-kda-p56-dng6c8 |

## 2. MO-HO còn lại (12 mục; v1.00 là 29)
| Cặp hay lẫn | Đang chọn | Đề xuất luật | Ví dụ |
|---|---|---|---|
| D.TG.DEU suy ra từ OA=OB=OC đôi một vuông góc (đề không ghi "đều") | DEU | Áp "ghi theo chữ đề" cho cả lớp D | lop11c7-pnl-p13-tluync8, tt-p13-c20 |
| Q.DEU ↔ Q.CB-BANG khi đề ghi "tất cả các cạnh bằng a" | DEU | Thêm câu này vào keyword của Q.DEU | lop11-040 |
| E.TAM ↔ E.GIAO ở đáy hình thang | GIAO | TAM chỉ khi đáy từ hình bình hành trở lên | lop11-148 |
| C.VG.DT-DT ↔ C.VT ("mặt bên là tam giác vuông") | VG.DT-DT | Giữ thứ tự ưu tiên của lớp C | lop11-164 |
| C.SS.DT-MP ↔ C.VT; C.GOC ↔ C.VEC | SS; GOC | Theo ưu tiên của lớp C (không cần sửa) | lop11-286, thithu-2025-laichau-tn8 |
| H.TRU ↔ H.GHEP; H.LT.TUG ↔ H.GHEP | khối được hỏi | H = khối được hỏi | official-2019-tn19-101-tn27, lop11c7-cdmntmcd-p200-ltnoitiep |
| C.DAI ↔ C.TT / C.DT (hỏi cạnh để diện tích nhỏ nhất) | DAI | C = đại lượng phải trả lời | official-2019-tn19-101-tn27, thithu-2025-ams2-tln6 |
| O.MP.PT ↔ O.VTTD; O.VTTD ↔ O.MC.PT | theo đại lượng phải trả lời | O = dạng của đáp án | official-2018-tn18-101-tn39, official-2022-tn22-101-tn49 |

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

## 4. (Q, C, P) → (V, G)
Chuyển sang `artifacts/GEO/work/lego/VG-RULES.md` v1.00 (bảng v1.00 ở đây dùng quy ước P, G cũ nên đã bỏ).

## 5. Nhận xét
- P vẫn là lớp phải quy ước nhiều nhất: cạnh và đường chéo mặt của lăng trụ / hộp.
- V.KHONG và G.DN quá rộng (đa số ý), nên bảng luật đúng nhiều ở nhóm này mà ít giúp giáo viên.
- Node gần như trống trong mẫu: Q.CHAN.CANH 1 mục, H.LT.TUG 1, D.TUG.THANG 1.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo cùng gold.jsonl 150 mục | (BA) Celine |
| v1.01 | 2026-12-25 | 91 mục đổi theo taxonomy v1.02; cập nhật THIEU-NODE, MO-HO; bảng V,G chuyển sang VG-RULES.md | (BA) Celine |
