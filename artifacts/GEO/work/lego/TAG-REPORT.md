# TAG-REPORT: gắn nhãn category bằng keyword trên 1.170 mục
Phiên bản: v1.02 · 2026-12-25 · (BA) Kane · nhãn máy: taxonomy.json v1.05 + tools/tag_input.py v1.02

## Vòng 3: độ đúng trên gold, gold2, gold3 (`python3 tools/eval_gold.py --gold …`)
"Trước" = nhãn máy v1.01, "Sau" = v1.02. `check_tags.py`: exit 0, 1.170 mục, 1.715 câu, ví dụ chuẩn 9/9, unsure 34 mục (2,9 %).

| Lớp | gold trước → sau | gold2 trước → sau | **gold3 trước → sau** | gold3 ≥ 90 |
|---|---:|---:|---:|---|
| M | 98,0 → 98,0 | 97,0 → 98,0 | **98,0 → 98,0** | đạt |
| H | 98,2 → 99,1 | 88,7 → 97,1 | **95,9 → 95,9** | đạt |
| D | 95,2 → 96,2 | 87,9 → 95,4 | **94,1 → 94,1** | đạt |
| Q | 94,2 → 90,4 | 86,4 → 98,5 | **91,2 → 95,6** | đạt |
| A | 99,1 → 98,6 | 90,9 → 99,2 | **94,4 → 95,1** | đạt |
| C | 97,5 → 98,1 | 83,2 → 97,9 | **84,0 → 86,8** (cha-con 4 → 90,6 nếu tính lỏng) | chưa |
| O | 91,9 → 95,2 | 78,4 → 86,5 | **81,6 → 81,6** | chưa |
| P | 88,9 → 90,7 | 85,7 → 96,3 | **71,8 → 74,4** | chưa |
| K | 96,0 → 98,0 | 86,0 (80,6 bỏ Oxyz) → 97,2 | **83,3 → 94,4** | đạt |
| X | 94,7 → 98,7 | 93,0 → 99,0 | **90,0 → 90,0** | đạt |
| E loại | 96,7 → 96,7 | 89,0 (84,7) → 90,3 | **81,9 → 83,3** | chưa |
| E cặp | 88,7 → 89,3 | 86,0 (80,6) → 90,3 | **80,6 → 81,9** | chưa |

- **Chỉ gold3 là số đo thật**: gold và gold2 đã dùng để sửa luật. gold3 chỉ xem bảng %, không xem nội dung, không sửa theo.
- gold2 tăng mạnh (C 83 → 98) nhưng gold3 chỉ tăng 2–3 điểm ở C: phần lớn mức tăng trên gold2 là quá khớp.
- "Trước" trên gold3 đo lại bằng nhãn v1.01 trên chính gold3, nên khác con số gold2 (hai bộ khác mẫu, khác người gắn).
- gold2 "trước" tính K, E trên cả Oxyz; số trong ngoặc là cách mới (bỏ Oxyz).

### Luật hai bộ nhãn mâu thuẫn (theo `rule` taxonomy, ghi để Jarvis / Harry chốt)
| Chỗ | gold | gold2 | Đang làm |
|---|---|---|---|
| Lăng trụ / hộp không cho gì ngoài tên | Q.XIEN | Q.KHONG | Q.KHONG khi không có số đo (theo REVIEW L16); vì vậy Q trên gold giảm 94,2 → 90,4. Node `rule` chưa nói rõ |
| Công thức V = Bh (chỉ tham số chữ) | M.LY-THUYET | — | M.KHOI (luật v1.04: có tham số chữ) |
| Mặt cầu bán kính R | — | M.LY-THUYET | M.TRON-XOAY (luật v1.04) |
| K, E ở Oxyz | có ghi | rỗng | rỗng (luật v1.04) |

### Tín hiệu (`tools/build_signals.py` → `signals` trong taxonomy.json)
- 27 tín hiệu. Mạnh nhất (≥ 60 mục): `ABC.A'B'C'` → H.LT.TG 105/105; `S.ABCD` → H.CHOP.TUG 238/239; `S.ABC` → H.CHOP.TG 80/83; `SA = a…` → Q.CHAN.DINH 61/66.
- Giới hạn: số đếm lấy từ nhãn máy, tín hiệu về H phần nào tự xác nhận (mẫu trùng keyword của node).
- Làm bằng chứng phụ (tỉ lệ ≥ 80 %, ≥ 12 mục, thay default / unsure): hiện chỉ đổi 3 lớp trên toàn kho, không đổi số đo. Giá trị chính là để gợi ý khi điều hướng.
- Nhãn do tín hiệu gắn ghi `"by": {"D": "signal"}` ở mục (C: `"by": "signal"` ở ý).

### Câu gõ tự do (`tools/parse_query.py`)
| Bộ | Đúng mọi lớp | M | H | D | Q | E | A | C | O |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| query_dev (30 câu của tôi, đã dùng để sửa) | 96,7 % | 100 | 100 | 100 | 100 | 100 | 100 | 96,4 | 100 |
| QUERY-SET của QC, lần 1 (chưa xem) | 55,0 % | 96,3 | 89,4 | 87,0 | 79,2 | 57,1 | 86,7 | 56,1 | 62,5 |
| QUERY-SET lần 2 (**đã xem câu sai**, thêm viết tắt + đại lượng con) | 75,0 % | 100 | 97,9 | 95,7 | 79,2 | 57,1 | 96,7 | 82,9 | 87,5 |

Số độc lập là lần 1. Còn sai chủ yếu ở cách nói đời thường ("chính giữa cạnh", "chiếu thẳng xuống", "độ nghiêng", "ba cạnh bên dài bằng nhau").

### Vì sao C, O, P, E chưa đạt
- C: trên gold3 có 4 lệch cha-con; phần còn lại chưa phân tích (không được đọc gold3). Trên gold / gold2 nguồn lỗi là đại lượng nêu trong lựa chọn hoặc đề dẫn, không nằm ở câu hỏi.
- O: dạng Oxyz thực tế (vùng phủ sóng, ra-đa, drone) cần hiểu nghĩa "đại lượng phải trả lời".
- P, E: phụ thuộc quy ước đỉnh, điểm phụ (REVIEW L17–L22 chưa xử lý); hai người gắn lệch nhau.
- Đề xuất: theo CATEGORY-TREE §12.4 bước 2 (hai người gắn) cho C, O, E, P; keyword đã gần trần.

## 0. Vòng 2 (lịch sử): độ đúng so với 150 nhãn tay (`python3 tools/eval_gold.py`)
"Trước" = nhãn máy v1.00; "Sau" = nhãn máy v1.01. Cả hai đo trên cùng `gold.jsonl` bản 18:02 ngày 25/12 (đang được cập nhật sang quy ước v1.02, cần chạy lại khi chốt). `check_tags.py`: exit 0, 1.170 mục, 1.715 câu, ví dụ chuẩn 9/9, mục có unsure 33 (2,8 %).

**Cảnh báo đọc số:** mẫu regex được sửa bằng cách đọc các mục lệch của chính 150 id này, nên số "Sau" lạc quan hơn độ đúng trên mục chưa thấy. Soát tay không chính thức 20 mục ngoài mẫu (seed 3, trước 2 sửa cuối): khoảng 4–5 mục có ít nhất 1 lỗi rõ. Muốn có số thật cần nhãn tay cho một tập giữ riêng.

| Lớp | Số so | Trước % | Sau % | Mục tiêu | Đạt |
|---|---:|---:|---:|---:|---|
| M | 150 | 98,0 | 98,0 | ≥ 90 | ✅ |
| H | 110 | 96,4 | 98,2 | ≥ 90 | ✅ |
| D | 104 | 88,5 | 95,2 | ≥ 90 | ✅ |
| Q | 104 | 92,3 | 94,2 | ≥ 90 | ✅ |
| A | 222 | 95,0 | 99,1 | ≥ 90 | ✅ |
| C | 161 | 80,1 | 97,5 | ≥ 90 | ✅ |
| O | 62 | 45,2 | 91,9 | ≥ 90 | ✅ |
| K | 150 | 83,3 | 96,0 | ≥ 80 | ✅ |
| E cặp | 150 | 82,0 | 88,7 | ≥ 80 | ✅ |
| P | 54 | 74,1 | 88,9 | ≥ 80 | ✅ |
| E loại | 150 | 90,7 | 96,7 | — | |
| X | 150 | 94,0 | 94,7 | — | |

Cách đếm: lớp đơn = mục / ý mà tay hoặc máy có giá trị; K, E, X = 150 mục (so tập); P = ý mà tay hoặc máy không rỗng.

### 0.1 Lỗi còn lại theo nguyên nhân
| Nguyên nhân | Lớp | Ví dụ |
|---|---|---|
| Phải suy luận hình học (SA=SB=SC đôi một vuông góc → đáy đều; AB=BC + tam giác vuông → vuông cân) | D, Q | lop11c7-pnl-p13-tluync8, lop11c7-cdqhvgtk-p523-c74choh |
| Vật thể thực tế không gọi tên khối; công thức tổng quát B, h vẫn ra M.KHOI | M, H, D, Q | thithu-2025-thainguyen2-p3-phaniiicau1, official-2019-tn19-101-tn12 |
| Khối ghép (trụ + lăng trụ nội tiếp): máy lấy khối đầu | H, D, Q | lop11c7-cdmntmcd-p200-ltnoitiep |
| X.THUC-TE bắt theo đơn vị (cm, m) hơn nhãn tay | X | 4 mục thừa, 2 mục thừa kèm X.LAM-TRON |
| Điểm chia viết bằng tỉ số SM/SA = … chưa bắt E.TI-SO; "trọng tâm H của tam giác" đôi khi thừa E.DIEM-THUOC (soát ngoài mẫu) | E | lop11-231, official-2025-tn25-101-tln4 |
| "mặt cầu (S) … diện tích của (S)" ra C.DT thay vì C.MC (soát ngoài mẫu) | C | official-2022-tn22-101-tn43 |
| Đề đánh máy sai tên đỉnh → không đọc được tên → P.KHAC | P | lop11c7-tt-p99-c21, lop11c7-qhvgtkgp-p243-c2choh (tên MNPQ.M'N'P'Q') |

### 0.2 Nghi nhãn tay sai (6 mục, chưa sửa gold)
| id | Lớp | Nhãn tay | Đề nghị | Lý do |
|---|---|---|---|---|
| lop11-161 | E | thiếu E.GIAO | thêm E.GIAO | ý b cho Q = SC ∩ (MNP); quy ước "E lấy cả dữ kiện trong ý hỏi" |
| lop11-179 | E | thiếu E.TI-SO | thêm E.TI-SO | ý c cho IM = 1/3 IJ, cùng quy ước trên |
| lop11c7-cdqhvgtk-p271-c26chol | P | P.KHAC | P.MAT-XIEN | (A'BC) của lăng trụ, luật v1.02 |
| lop11c7-pnl-p13-tluync8 | D | D.TG.DEU | D.TG.THUONG | đề không nói đáy đều; luật "ghi theo chữ đề" |
| lop11c7-tt-p13-c20 | D | D.TG.DEU | D.TG.THUONG | như trên |
| lop11-261 | E | thiếu E.GIAO | thêm E.GIAO | "đường thẳng … cắt A'B và MN lần lượt tại …" |

### 0.3 Đề xuất tiếp
1. Gắn tay thêm 50–100 mục giữ riêng (không dùng để sửa regex) để đo độ đúng thật.
2. Gợi ý ba bậc lùi: % câu có ≥ 3 bài mẫu = 54,7 → 70,7 → 82,2 % (NAV-SIM §f); 4,8 % câu không có bài mẫu nào ở bậc 3, cần thêm kho hoặc bậc 4 theo riêng C.
3. Chốt cách đo X.THUC-TE (đơn vị cm / m có tính là thực tế không).

## 1. Tỉ lệ từng lớp (số của vòng 1, v1.00)
1.170 mục, 1.715 câu hỏi. "Gắn được" nghĩa là khớp chữ hoặc luật, **chưa phải đúng**; độ đúng phải đo với bộ nhãn tay.

| Lớp | Áp dụng | Gắn được % | Default % | Unsure % |
|---|---:|---:|---:|---:|
| M | 1170 | 99.2 | 0.0 | 0.8 |
| H | 776 | 99.9 | 0.0 | 0.1 |
| D | 750 | 54.4 | 44.7 | 0.9 |
| Q | 751 | 71.4 | 28.1 | 0.5 |
| A | 1715 | 98.3 | 1.5 | 0.3 |
| C | 1144 | 99.0 | 0.0 | 1.0 |
| P | 412 | 98.3 | 0.0 | 1.7 |
| O | 571 | 99.1 | 0.0 | 0.9 |

Mục có ít nhất 1 unsure: 42 (3,6 %). Mục tiêu unsure ≤ 10 % ở M, H, A, C, O: **đạt**.
Lần chạy đầu (mẫu v1.00): unsure M 2,1 · Q 3,5 · A 7,5 · P 5,2 · O 3,9 %; mục có unsure 14,2 %.

D default 44,7 % và Q default 28,1 % là theo luật (đề không nói đáy là tam giác gì; đề chương song song không cho vuông góc), không phải lỗi.

## 2. 30 cụm chữ hay gặp nhất trong phần `unsure`
Đếm theo số mục; lớp unsure nhỏ (mỗi lớp ≤ 11 chỗ) nên cụm chữ chỉ có tính gợi ý.
thể tích (15) · mặt phẳng (11) · chiều cao (10) · thể tích của (8) · và chiều (8) · đường thẳng (7) · diện tích (7) · song song (7) · tam giác (7) · làm tròn (7) · đến hàng (7) · tích của khối (6) · diện tích đáy (6) · thể tích khối (6) · có diện tích (6) · và chiều cao (6) · khối chóp (6) · bao nhiêu (6) · là hình (6) · đáy là (6) · đơn vị (6) · của khối chóp (5) · tròn đến hàng (5) · đến hàng phần (5) · làm tròn đến (5) · xác định (5) · với mặt (5) · chóp có (5) · hình vẽ (5) · với mặt phẳng (4)

Ba nhóm nguyên nhân: (1) "khối chóp / lăng trụ có diện tích đáy B, chiều cao h" không nói đáy gì (D, 7 mục); (2) vật thể thực tế không gọi tên khối (M, 9 mục); (3) câu hỏi không thuộc node C nào (hình chiếu, "là hình gì" viết khác) (C, 11 câu).

## 3. Đề xuất đổi cấu trúc node của vòng 1 (đã chốt ở CATEGORY-TREE §11 và cài ở v1.01; riêng đề xuất 6 bị bác)
| # | Đề xuất | Bằng chứng | Ví dụ |
|---:|---|---|---|
| 1 | Bỏ luật "O.TT thắng": O giữ dạng câu hỏi (PT mặt, khoảng cách…), thực tế chỉ là cờ X.THUC-TE. Hiện O.TT nuốt dạng câu hỏi | 174/571 câu Oxyz (30 %), 82 mục | official-2022-tn22-101-tn49, official-2025-mh25-ds4 |
| 2 | E.GIAO, E.MP-PHU (và E.DOI-XUNG) không cần chủ thể S, hoặc định nghĩa chủ thể riêng; hiện luôn rơi S.KHAC | 88/98 cặp S.KHAC thuộc 3 loại này (GIAO 42, MP-PHU 40, DOI-XUNG 6) | lop11-132, lop11-127 |
| 3 | Chốt quy ước đỉnh cho tứ diện (đang TẠM: đỉnh = S nếu có, hoặc đầu đoạn vuông góc đáy, hoặc chữ đầu A.BCD); hoặc thêm S.CANH (không phân bên / đáy) | 69 mục tứ diện có dữ kiện E | official-2017-tn17-101-tn44 |
| 4 | **Giữ tách** H.TUDIEN và H.CHOP.TG (dùng chung kho câu hỏi) | total variation phân bố C = 56 %; giao–thiết diện 33 % so với 6 % | NAV-SIM §e |
| 5 | Thêm node C "hình chiếu / ảnh qua phép chiếu" (đang nằm ở C.SS hoặc unsure) | 6 câu dựng hình chiếu (ít, dưới ngưỡng 10) | lop11-119#a, lop11-120#b |
| 6 | Gộp lá quá mỏng: C.DT.TG / THIET-DIEN / XQ-TP → C.DT; C.MC.NOI → C.MC; C.KC.SS → C.KC.DIEM-MP | 28 câu trên 6 node, không node nào đủ 10 | NAV-SIM §d |
| 7 | Band "node > 25 %" nên đo trên **dạng** (H,D,Q,C), không đo từng lớp: M.KHOI 65 %, A.TINH 70 %, D.TUG.VUONG 30 % dày là bản chất đề | dạng lớn nhất 17/1.085 câu (1,6 %) | NAV-SIM §a |
| 8 | Cho phép D = "không cho" (đề công thức V = Bh/3) thay vì unsure | 7 mục | official-2022-tn22-101-tn2, official-2019-tn19-101-tn12 |

Kho mỏng theo dạng: 231/370 dạng chỉ có 1–2 câu (28 % số câu). Gợi ý "bài mẫu" cho các dạng này sẽ ít lựa chọn.

## 4. Sai số đã thấy khi đọc mẫu ở vòng 1 (lịch sử)
- A: TN hỏi "… nào dưới đây / có phương trình là" được ra MENH-DE hoặc TINH tuỳ cách viết, không nhất quán.
- C: câu hỏi ra một độ dài nhưng đề dẫn nặng thể tích ra C.TT (official-2019-tn19-101-tn27). C.GOC cha còn 21 câu khi đề gọi "góc giữa hai đối tượng" không rõ loại.
- Q.KHONG default có thể sai khi đề cho dữ kiện bằng cách khác (cạnh bằng nhau, góc ở đỉnh).
- E: chỉ bắt đoạn / mặt gọi bằng tên đỉnh; điểm phụ của điểm phụ ra S.KHAC.
- P: khi đề không đặt tên đỉnh, đường thẳng không suy được → P.KHAC + unsure.

## 5. Quyết định TẠM khi cài (độ tin cậy vừa)
- Bản ghi phiên bản của nhãn máy nằm ở `materials/input/tags/_VERSION.txt` (không chèn dòng chữ vào `.jsonl` để tệp còn parse được).
- Mẫu D, Q được lọc theo họ hình (đáy tam giác không nhận D.TUG; lăng trụ / hộp chỉ nhận Q.DUNG, Q.XIEN*).
- Thứ tự ưu tiên A: CUC-TRI > CM > DUNG > MENH-DE > TINH. A không khớp ở TN/TLN → TINH (default).
- C ra node cha (GOC, KC, TT) thì tìm loại con ở câu trước / đề dẫn.
- H.CHOP, H.LT chung được tinh chỉnh .TG / .TUG theo số đỉnh đáy trong tên.
- Luật ưu tiên O: cực trị > viết phương trình > khoảng cách > góc > hình chiếu > vị trí > đọc vectơ / tâm > vectơ > đối tượng chung.

## 6. Mẫu regex đã sửa (v1.00 → v1.01, không đổi mã node)
Lỗi nặng đã sửa: `góc` khớp cả "vuông góc"; `\bv_?…` khớp chữ "vuông" thành C.TT; "góc giữa đường thẳng … và mặt phẳng" ra C.GOC.DT-DT. Chuẩn hoá thêm: `mp` → mặt phẳng, `A_1` → `A'`, bỏ `\mathrm`, `\text`.

| Node | Thêm | Bỏ / thay |
|---|---|---|
| M.KHOI | `\bs\.[a-z]{3,6}\b` · `\b[a-h]{3,4}\.[a-h]'` · `khối đa diện` | — |
| M.TRON-XOAY | `khối tròn xoay` | — |
| M.LY-THUYET | `mệnh đề\|khẳng định\|phát biểu` · `vị trí tương đối` · `trong không gian,? (cho )?(hai \|ba \|bốn )?(đường\|mặt\|vectơ\|điểm\|tam giác\|hình)` · `cho (hai \|ba )?(hình bình hành\|đường thẳng\|mặt phẳng\|tam giác\|vectơ\|điểm)` · `hình biểu diễn\|phép chiếu song song` | — |
| H.CHOP.TG | `\b[a-z]\.abc\b(?!d)` | — |
| H.CHOP.TUG | `\b[a-z]\.abcd\b` | — |
| H.LT.TG | `lăng trụ[^.;]{0,60}đáy[^.;]{0,30}tam giác` · `\babc\.(def\|mnp\|a_1b_1c_1)` | — |
| H.LT.TUG | `lăng trụ[^.;]{0,60}đáy[^.;]{0,30}(hình (vuông\|chữ nhật\|thoi\|thang\|bình hành)\|tứ giác)` | — |
| D.TG.DEU | `chóp cụt tam giác đều` · `(chóp\|lăng trụ) đều` | — |
| D.TUG.VUONG | `chóp cụt tứ giác đều` · `(chóp\|lăng trụ) đều` | — |
| D.TUG.THANG | `nửa lục giác` | — |
| Q.CHAN.DINH | `s[a-f]\b[^.;⊥]{0,30}?(và )?vuông góc (với )?(mặt )?(phẳng )?(đáy\|\(abc)` · `\b[a-d]{2} ?(⊥\|vuông góc( với)?) ?(mặt phẳng )?\((bcd\|abc\|abd\|acd)\)` | — |
| Q.CHAN.TRONG | `\bs[g-rt-z] ?⊥ ?\(abc` | — |
| Q.TD-VUONG | `vuông góc với nhau từng đôi\|từng đôi một vuông góc\|đôi một (cùng )?vuông` · `góc aob ?= ?góc boc ?= ?góc coa ?= ?90` | — |
| Q.DUNG | `\b[a-d][a-d]' ?(⊥\|vuông góc( với)?) ?(mặt )?(phẳng )?(đáy\|\(abc)` | — |
| Q.KHAC | `chiều cao (h )?(của [^.,;]{0,30})?(bằng\|là\|=)` · `đường cao[^.,;]{0,20}bằng` · `góc [a-z]{3} ?= ?\d+°` · `(đường\|chiều) cao (h ?)?(=\|bằng)` · `\b[a-d]{2} ?(⊥\|vuông góc( với)?) ?[a-d]{2}\b` | — |
| K.KC | `khoảng cách[^.]{0,80}bằng ?(\d\|a\b\|\\)` | `khoảng cách[^.]{0,80}bằng` |
| K.TT | `(thể tích\|diện tích)[^.]{0,60}bằng ?(\d\|a\b\|\\)` | `(thể tích\|diện tích)[^.]{0,60}bằng` |
| A.TINH | `tính(?! chất)` · `(viết\|lập) phương trình` · `bằng( bao nhiêu)?\s*[:?.…]*$` · `\blà\s*[:?.…]*$` · `bao nhiêu` · `^tìm ` · `\btìm (tọa độ\|tất cả\|các\|m\b)` · `\bgọi tên tọa độ` · `xác định (tọa độ\|một vectơ)` · `\btìm [kmxt]\b` · `so sánh` | `tính` |
| A.DUNG | `tìm tập hợp` · `là hình gì` · `vẽ hình` · `xác định (điểm \|vị trí )?[a-z]\b` · `tìm (điểm )?[a-z]\b[^.]{0,20}(sao cho\|để)` · `(xác định\|xét) vị trí` | — |
| A.MENH-DE | `hay không` · `(cặp\|hình) nào` · `ta có[.:]?$` | — |
| C.GOC | `(?<!vuông )(?<!lục )góc` | `góc` |
| C.GOC.DT-DT | `góc (giữa\|tạo bởi) (hai \|các cặp )đường thẳng\|góc (giữa\|tạo bởi) đường thẳng [a-z']{2,3} (và\|với) (đường thẳng )?[a-z']{2,3}(?![a-z])` | `góc giữa (hai \|các cặp )?đường thẳng` |
| C.GOC.DT-MP | `góc (giữa\|tạo bởi) (các )?(đường thẳng \|cạnh )[^.]{0,25}(và\|với) (mặt )?(phẳng )?(đáy\|\()` | — |
| C.KC.DIEM-DT | `d ?\( ?[a-z]'? ?[,;] ?[a-z]'?[a-z]'? ?\)` | — |
| C.TT | `\bv_\{?[a-z.']+` | `\bv_?\{?[a-z.']+` |
| C.TT.TI-SO | `tỉ số [^.]{0,15}thể tích` | — |
| C.GT.HINH-GI | `(chứng minh\|tứ giác)[^.]{0,30}là (một )?hình (bình hành\|thang\|chữ nhật\|thoi\|vuông\|lăng trụ)` | — |
| C.DAI | `quãng đường\|con đường\|đường đi\|dài nhất\|ngắn nhất` · `^(độ dài đoạn )?[a-z']{2,3} ?= ?` · `tính [a-z]'?[a-z]'?(?![a-zà-ỹ])` · `^chứng minh( rằng)? [a-z']{2} ?= ?` | — |
| C.VEC | `\blực\b` | — |
| C.VT | `hình biểu diễn\|phép chiếu` | — |
| O.VEC.TOADO | `thẳng hàng` · `trọng tâm\|trung điểm` · `tọa độ` | — |
| O.VEC.TVH | `tam giác [a-z]{3} (là tam giác )?(vuông\|cân\|đều)` · `là tam giác (vuông\|cân\|đều)` · `độ dài (đoạn )?` | — |
| O.GOC | `(?<!vuông )góc` | `góc` |
| O.KC | `chiều cao` | — |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-25 | +Vòng 3 (K-GEOCAT7): độ đúng gold / gold2 / gold3, mâu thuẫn hai bộ nhãn, tín hiệu, câu gõ tự do | (BA) Kane |
| v1.01 | 2026-12-25 | +§0 độ đúng trước / sau (K-GEOCAT3), lỗi còn lại, nghi nhãn tay sai, đề xuất | (BA) Kane |
| v1.00 | 2026-12-25 | Bản đầu sau 3 vòng chỉnh mẫu (K-GEOCAT1) | (BA) Kane |
