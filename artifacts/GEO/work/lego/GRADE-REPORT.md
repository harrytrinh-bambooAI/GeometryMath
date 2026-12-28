# Tag lớp 10 / 11 / 12 cho kho câu hỏi
Phiên bản: v1.02 · 2026-12-29 · (BA) Kane · thẻ K-GEOSOL119 (v1.01: K-GEOSOL115; v1.00: (BA) Celine, K-GEOSOL104)

## 0. Số liệu hiện tại (v1.02; thắng số ở các mục dưới)
- 3.650 / 3.650 bài có lớp (5.656 câu hỏi; rút bs2-37). Lớp 11: 2.539 bài / 3.931 câu; lớp 12: 1.111 bài / 1.725 câu; sure=false 252.
- PO-114 mục 6: `l11d14-40` → lớp 12, chương trình cũ (GRADE-MAP v1.02 khoá mới `overrides`); `c17choh` giữ 11, `ck5-w19` giữ 12.

## 1. Kết quả
- 3.651 / 3.651 bài có lớp (5.657 câu hỏi). Lớp 10: **0 bài**; lớp 11: **2.541 bài / 3.933 câu**; lớp 12: **1.110 bài / 1.724 câu**; hai lớp: 0; bài để rỗng: 0.
- `sure: false`: 254 bài. Lớp 12 chỉ nhờ chương trình cũ (`gradesLegacy: true`): 210 bài.
- Theo **PO-110, PO-113** (`SOL-PROVENANCE-PO.md` v1.06, TẠM). Chỉ xét nội dung câu đang hỏi, kiến thức dùng kèm lớp dưới không tính.
- Lớp theo nội dung khác trường `grade` sẵn có (lấy từ tệp nguồn) ở 394 bài: 348 bài nguồn 12 → 11, 46 bài nguồn 11 → 12.
- Căn cứ chương trình trong `GRADE-MAP.json` ghi theo tên mạch / chủ đề, viết theo hiểu biết của BA, **chưa đối chiếu với văn bản TT 32/2018** (không tải mạng).

Chạy lại khi kho thêm bài (bài phải có nhãn dạng trước; chưa có thì `grades` rỗng và lệnh kiểm báo lỗi):
`python3 artifacts/GEO/work/lego/tools/tag_grade.py && python3 artifacts/GEO/work/lego/tools/check_grade.py`

## 2. Số bài và số câu hỏi theo lớp × lô
| Lô | bài L10 | bài L11 | bài L12 | bài L11+12 | tổng bài | câu L10 | câu L11 | câu L12 | tổng câu |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| cd6 | 0 | 167 | 0 | 0 | 167 | 0 | 426 | 0 | 426 |
| cuoikyd5 | 0 | 162 | 99 | 0 | 261 | 0 | 163 | 160 | 323 |
| lop11 | 0 | 288 | 0 | 0 | 288 | 0 | 574 | 0 | 574 |
| lop11c7 | 0 | 216 | 68 | 0 | 284 | 0 | 268 | 68 | 336 |
| lop11d10 | 0 | 4 | 0 | 0 | 4 | 0 | 4 | 0 | 4 |
| lop11d11 | 0 | 55 | 0 | 0 | 55 | 0 | 55 | 0 | 55 |
| lop11d12 | 0 | 80 | 3 | 0 | 83 | 0 | 130 | 3 | 133 |
| lop11d13 | 0 | 20 | 10 | 0 | 30 | 0 | 23 | 10 | 33 |
| lop11d14 | 0 | 4 | 43 | 0 | 47 | 0 | 4 | 43 | 47 |
| lop11d3 | 0 | 116 | 0 | 0 | 116 | 0 | 419 | 0 | 419 |
| lop11d4 | 0 | 289 | 0 | 0 | 289 | 0 | 339 | 0 | 339 |
| lop11d5 | 0 | 121 | 2 | 0 | 123 | 0 | 136 | 2 | 138 |
| lop11d6 | 0 | 174 | 0 | 0 | 174 | 0 | 325 | 0 | 325 |
| lop11d7 | 0 | 99 | 1 | 0 | 100 | 0 | 181 | 4 | 185 |
| lop11d8 | 0 | 64 | 0 | 0 | 64 | 0 | 70 | 0 | 70 |
| lop11d9 | 0 | 26 | 0 | 0 | 26 | 0 | 41 | 0 | 41 |
| lop12d4 | 0 | 26 | 47 | 0 | 73 | 0 | 26 | 47 | 73 |
| lop12d5 | 0 | 24 | 4 | 0 | 28 | 0 | 24 | 4 | 28 |
| official | 0 | 50 | 109 | 0 | 159 | 0 | 50 | 124 | 174 |
| oxyz | 0 | 4 | 118 | 0 | 122 | 0 | 5 | 180 | 185 |
| oxyzd3 | 0 | 0 | 81 | 0 | 81 | 0 | 0 | 320 | 320 |
| oxyzd5 | 0 | 16 | 143 | 0 | 159 | 0 | 19 | 151 | 170 |
| thithu | 0 | 105 | 212 | 0 | 317 | 0 | 105 | 341 | 446 |
| thithu3 | 0 | 32 | 73 | 0 | 105 | 0 | 35 | 124 | 159 |
| thithu4 | 0 | 217 | 94 | 0 | 311 | 0 | 304 | 139 | 443 |
| bosung1 | 0 | 63 | 1 | 0 | 64 | 0 | 80 | 1 | 81 |
| bosung2 | 0 | 119 | 2 | 0 | 121 | 0 | 128 | 2 | 130 |
| **Tổng** | 0 | 2541 | 1110 | 0 | 3651 | 0 | 3933 | 1724 | 5657 |

## 3. Nhóm `sure: false` (bảng dưới là 246 bài của v1.00; phần thêm ở v1.01 xem §6)
| Nhóm | Số bài | Nhãn (số câu hỏi) | Đang gắn | Đề xuất |
|---|---:|---|---|---|
| Mặt cầu ngoại / nội tiếp | 100 | C.MC.NGOAI 95, C.MC.NOI 5 | 12, chương trình cũ | Giữ theo PO-110 |
| Khối nón, trụ, cầu | 112 | TT.KHOI 43, DT.XQ-TP 42, DAI 11, TT.CAT 7, TT.TI-SO 7, DT.THIET-DIEN 5, O.MC 1 | 12, chương trình cũ | Giữ, trừ điểm PO 2 |
| Nhãn Oxyz, đề là hình khối thuần (không toạ độ, không vectơ) | 20 | O.KC 7, O.GOC 6, O.CUC-TRI 5, O.VEC.TVH 1, O.VEC.TCH 1 | 11 | Giữ 11 (theo nội dung) |
| Nhãn Oxyz, không toạ độ, không hình khối (khinh khí cầu, máy bay…) | 6 | O.CUC-TRI 2, O.KC, O.VEC.TOADO, O.GOC, O.VTTD | 12 | Giữ 12 (lời giải phải đặt hệ trục) |
| Lực / công trong một mặt phẳng (ứng viên lớp 10) | 8 | O.VEC.LUC 7, C.VEC.LUC 1 | 12 | Giữ 12 theo PO-110; xem điểm PO 1 |

Id của ba nhóm sau và toàn bộ 246 bài: lọc `"sure": false` trong `GRADE.jsonl`. Id nhóm lớp 10: ck5-w16, oxd5-38, oxd5-48, oxd5-50, oxd5-54, oxd5-59, oxd5-81, oxd5-82.

## 4. Soát tay 40 bài ngẫu nhiên (seed 104): 40 đúng / 0 sai
Lượt đọc đầu phát hiện 1 bài sai (l11d8-7: thể tích bị gắn lớp 12 vì đề có vectơ); đã sửa luật rồi chạy lại cùng mẫu. Vì vậy 40 / 40 không phải mẫu độc lập sau sửa; người soát là chính người viết luật. Đề được đọc phần đầu (khoảng 300 ký tự).

| # | id | đề hỏi gì (đã đọc) | lớp gắn | đúng / sai |
|---:|---|---|---|---|
| 1 | cd6-kn126-32 | góc hai mặt phẳng trên chóp | 11 | Đúng |
| 2 | l11d4-140 | độ dài cạnh tứ diện | 11 | Đúng |
| 3 | t4-td3-tln4 | Oxyz: điểm đối xứng qua đường thẳng | 12 | Đúng |
| 4 | thithu-2025-hatinh-ds4 | Oxyz: nhà kho (toạ độ, khoảng cách, cực trị) | 12 | Đúng |
| 5 | l11d4-250 | song song, thiết diện hình hộp | 11 | Đúng |
| 6 | l12d4-65 | thể tích khối trụ (chương trình cũ) | 12 | Đúng |
| 7 | l11d7-13 | vuông góc trên chóp | 11 | Đúng |
| 8 | cd6-cd173-55 | khoảng cách trên chóp | 11 | Đúng |
| 9 | t4-on3-tln3 | góc đường - mặt, lăng trụ đều | 11 | Đúng |
| 10 | l11d12-31 | khoảng cách điểm - đường | 11 | Đúng |
| 11 | thithu-2025-soctrang-tln2 | Oxyz: phương trình mặt phẳng | 12 | Đúng |
| 12 | thithu-2025-vinhphuc1-tn8 | Oxyz: cộng vectơ | 12 | Đúng |
| 13 | cd6-dt24-264 | đường nằm trong mặt, điểm chung | 11 | Đúng |
| 14 | l11d3-139 | góc nhị diện | 11 | Đúng |
| 15 | l11d10-1 | khoảng cách S đến mặt đáy | 11 | Đúng |
| 16 | l11d14-10 | thể tích chỏm cầu cắt hai phía (chương trình cũ; xem điểm PO 2) | 12 | Đúng |
| 17 | l11d11-6 | thể tích chóp | 11 | Đúng |
| 18 | ck5-v23 | thể tích lăng trụ đều | 11 | Đúng |
| 19 | oxyz-074 | Oxyz: cực trị điểm trên mặt phẳng | 12 | Đúng |
| 20 | thithu-2025-chuyenhalong-p1-phanicau3 | Oxyz: độ dài đoạn thẳng | 12 | Đúng |
| 21 | l11d7-1 | công thức thể tích lăng trụ | 11 | Đúng |
| 22 | l11d8-7 | thể tích khối đa diện; vectơ chỉ để xác định điểm | 11 | Đúng |
| 23 | oxyz-033 | Oxyz: điểm đối xứng | 12 | Đúng |
| 24 | ck5-o5 | Oxyz: bài pháo phòng không | 12 | Đúng |
| 25 | l11d4-16 | thiết diện, đồng quy | 11 | Đúng |
| 26 | oxd3-19 | Oxyz: mặt phẳng, đường, mặt cầu | 12 | Đúng |
| 27 | l11d5-0 | hai mặt phẳng vuông góc | 11 | Đúng |
| 28 | l12d4-66 | thể tích lăng trụ | 11 | Đúng |
| 29 | l11d6-73 | tỉ số đoạn thẳng, giao điểm | 11 | Đúng |
| 30 | oxd5-4 | góc giữa hai vectơ trên lập phương | 12 | Đúng |
| 31 | l11d3-30 | góc, độ dài trên chóp đều | 11 | Đúng |
| 32 | oxd5-65 | Oxyz: vị trí tháp viễn thông | 12 | Đúng |
| 33 | l11d6-143 | độ dài SA từ khoảng cách chéo | 11 | Đúng |
| 34 | lop11-038 | tháp hộp + chóp: chiều cao, thể tích | 11 | Đúng |
| 35 | cd6-tl97-108 | khoảng cách trên chóp đáy hình thang | 11 | Đúng |
| 36 | lop11-280 | đường song song mặt | 11 | Đúng |
| 37 | lop11-185 | giao điểm, quỹ tích | 11 | Đúng |
| 38 | lop11c7-tt-p92-vd76 | thể tích lăng trụ đứng | 11 | Đúng |
| 39 | l11d4-50 | góc hai đường thẳng trong lập phương | 11 | Đúng |
| 40 | l11d5-103 | thể tích chậu hình chóp cụt | 11 | Đúng |

## 5. Điểm đã hỏi PO ở v1.00 (đã chốt bằng PO-113; cột "Mặc định" là của v1.00)
| # | Câu hỏi | Mặc định đang dùng | Ảnh hưởng |
|---|---|---|---:|
| 1 | Bài công / độ lớn lực trong mặt phẳng là nội dung vectơ phẳng (BA hiểu thuộc lớp 10). Gắn lớp 10 hay giữ 12? | 12 (PO-110: kho không có lớp 10) | 8 bài |
| 2 | Chương trình 2018 lớp 12 có thể tích khối tròn xoay bằng tích phân. Đề tốt nghiệp 2025 (official-2025-tn25-101-tln6, 102-tln1) và nhóm cắt khối cầu (TT.CAT) có nên bỏ chữ "chương trình cũ"? | Giữ "chương trình cũ" theo PO-110 | ít nhất 2 bài đề 2025; TT.CAT 7 câu |
| 3 | Bài cực trị hình khối (cần đạo hàm, lớp 12) có thêm lớp 12? | 11 (kiến thức dùng kèm không tính) | 80 bài lớp 11 có ý cực trị |
| 4 | Đề trong chương toạ độ nhưng hỏi góc / khoảng cách thuần hình khối: 11 hay 12? | 11 | 20 bài |

## 6. Thay đổi v1.01 (so với GRADE.jsonl ở commit e774da5)
### 9 bài đổi lớp hoặc thẻ
| Bài | v1.00 | v1.01 | Vì sao |
|---|---|---|---|
| l12d4-7 | 11 | 12 (cũ) | QC M1: "Hình nón" viết hoa không được nhận |
| l12d4-8 | 11 | 12 (cũ) | QC M1: hỏi góc nhưng dùng diện tích xung quanh hình nón |
| thithu-2025-quangninh-p4-phaniiicau5 | 11 | 12 (cũ) | QC M1: "quả cầu" chưa nằm trong luật |
| l11d14-10, l11d14-12, l11d14-13, l11d14-14, official-2025-tn25-101-tln6, official-2025-tn25-102-tln1 | 12 (cũ) | 12 | PO-113.2: cắt khối cầu bỏ chữ "chương trình cũ" |

### Luật đã sửa (`tag_grade.py`, `check_grade.py` v1.01; `GRADE-MAP.json` v1.01)
1. Nhận khối tròn không phân biệt hoa thường, thêm "quả cầu".
2. Câu không phải số đo, khối là nón / trụ / cầu theo nhãn, có dùng diện tích xung quanh / toàn phần → 12 (cũ).
3. Cắt khối cầu, chỏm cầu (không ngoại / nội tiếp) → không mang "chương trình cũ".
4. Đề có khối tròn mà chỉ ra [11] → `sure: false`.
5. `GRADE-MAP.json`: thêm giá trị cho mã cha C.DT, C.GOC, C.KC, C.SS, C.VG trong bảng `C` và một luật `rules.KHONG-MA-CAU`; không đổi tên hay nghĩa khoá nào.
6. Câu thiếu mã dạng (không phải Oxyz): lấy lớp từ các ý khác của bài; cả bài không có mã thì khối tròn → 12 (cũ), còn lại → 11, `sure: false`.

### Hai lô mới
- bosung1 64 bài: 63 lớp 11, 1 lớp 12. bosung2 121 bài: 119 lớp 11, 2 lớp 12. Để rỗng: 0.
- Chưa chắc trong hai lô: bs1-16, bs2-48 (lý thuyết, không có mã; đọc đề: hình chóp / lăng trụ → 11), bs2-3 (thùng sơn hình trụ → 12 cũ).
- Lớp tính từ **nhãn máy**; QC đang gắn nhãn người đọc cho bosung2. Chốt nhãn xong phải chạy lại `tag_grade.py` và `check_grade.py`.

### Đối chiếu PO-113
| Điểm | Dữ liệu |
|---|---|
| 1. 8 bài lực phẳng giữ 12 | Khớp 8/8 |
| 2. Đề 2025 và cắt khối cầu bỏ "chương trình cũ" | Khớp sau v1.01 (6 bài) |
| 3. Bài có ý cực trị không thêm 12 | Khớp (0 bài hai lớp) |
| 4. 20 bài hình khối trong chương toạ độ là 11 | Khớp 20/20 |
| 5. bs1-40 mang dấu AI, đầu khối "AI soạn · in trong tài liệu" | CHƯA khớp: `solutions/` còn `origin: source`; không thuộc tag lớp, ngoài phạm vi thẻ này |

### Còn chờ PO
- Tranh cãi giữ nguyên, `sure: false`: lop11c7-cdmnmtmc-p439-c17choh (11), l11d14-40 (11), ck5-w19 (12).

### Máy chủ (bài thầy cô tự lưu) cần Dev BE làm theo
- `LegoGrades.java` chưa có luật 2, 3, 6 và "quả cầu" (luật 1). Luật 4 chỉ là cờ `sure`, máy chủ không dùng.
- cd6-tl126-85: Python (11) tìm vectơ theo chữ của từng ý, Java tìm trên cả đề (12). Giá trị đúng là 11 (vectơ chỉ để xác định điểm).
- l12d4-7: Java vốn đã nhận chữ hoa, nay hai bên cùng ra 12.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-29 | `overrides` theo id (PO-114 mục 6), gắn lại lớp sau khi chốt nhãn bosung1 / bosung2 (K-GEOSOL119) | (BA) Kane |
| v1.01 | 2026-12-29 | Vá QC K-GEOSOL110, áp PO-113.2, gắn lớp bosung1 và bosung2 (K-GEOSOL115) | (BA) Kane |
| v1.00 | 2026-12-28 | Tạo: GRADE-MAP v1.00, tag_grade / check_grade v1.00, GRADE.jsonl | (BA) Celine |
