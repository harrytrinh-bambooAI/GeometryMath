# TAG-REPORT: gắn nhãn category bằng keyword trên 1.170 mục
Phiên bản: v1.00 · 2026-12-25 · (BA) Kane · nhãn máy: taxonomy.json v1.01 + tools/tag_input.py v1.00

## 1. Tỉ lệ từng lớp (`python3 tools/check_tags.py`, exit 0, số lỗi 0, ví dụ chuẩn 9/9)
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

## 3. Đề xuất đổi cấu trúc node (CHƯA làm, chờ Jarvis)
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

## 4. Sai số đã thấy khi đọc mẫu (chưa sửa)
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
| v1.00 | 2026-12-25 | Bản đầu sau 3 vòng chỉnh mẫu (K-GEOCAT1) | (BA) Kane |
