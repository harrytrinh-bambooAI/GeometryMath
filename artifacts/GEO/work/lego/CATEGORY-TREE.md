# CÂY CATEGORY + KEYWORD cho tạo bài kiểu Lego
Phiên bản: v1.09 · 2026-12-26 · Jarvis (Delivery Lead), (Dev BE) Justin · trạng thái: **đã đo vòng 1 trên 1.170 mục + 150 nhãn tay; điều chỉnh ở §11 (thắng các mục trước khi mâu thuẫn); vòng 2 đang chạy**

- Đề bài: `BAI-TOAN-PHAN-LOAI.md` v1.00 (lời Harry). Tệp này là lời giải đề xuất cho §6 của đề bài.
- Node + keyword: **chỉ nằm ở `taxonomy.json`** (cùng thư mục, cùng phiên bản). Tệp này giải thích cấu trúc và luật, không chép lại keyword.
- Căn cứ: đọc mẫu phân tầng 130 đề (5 lô × 4 định dạng) + `materials/input/COVERAGE-INPUT.md` v1.02 (1.170 mục, ~1.715 câu hỏi).

## 1. Ý chính (đọc 1 phút)
- Một bài = **KHUNG** (dựng được hình) + **các KHỐI dữ kiện thêm** + **các KHỐI câu hỏi**. Ba thứ này là ba loại viên Lego.
- Không dùng một cây duy nhất. Dùng **12 lớp (facet)**, mỗi lớp là một cây nhỏ 1–3 tầng. Một bài = một bộ giá trị, mỗi lớp một giá trị (hoặc một danh sách).
- Thứ tự hỏi giáo viên **không cố định cứng**: có một thứ tự phụ thuộc tối thiểu (phải biết Hình mới hỏi Đáy), trong phạm vi đó hệ thống hỏi lớp **chia kho đề còn lại đều nhất**.
- Đồng nghĩa giải bằng **chuẩn hoá về ý nghĩa hình học**, không bằng danh sách từ: mọi cách nói về đỉnh đều quy về "chân đường cao nằm ở đâu".
- Oxyz là **cây riêng** (lớp O), dùng chung lớp Miền, Hành động, nhãn ngang.

## 2. Mười hai lớp
| Lớp | Tên | Gắn vào | Trả lời câu | Số node | Nguồn nhãn |
|---|---|---|---|---:|---|
| M | Miền | bài | Bài thuộc loại nào: hình khối, tròn xoay, lý thuyết, Oxyz | 4 | keyword |
| H | Hình | bài | Hình gì: chóp, tứ diện, lăng trụ, hộp, lập phương, trụ, nón, cầu | 17 | keyword + tên đỉnh |
| D | Đáy | bài | Đáy là đa giác gì, đặc điểm gì | 15 | keyword + mặc định theo H |
| Q | Quan hệ dựng hình | bài | Chân đường cao nằm ở đâu | 11 | keyword (chuẩn hoá đồng nghĩa) |
| K | Kiểu số đo cho trước | bài | Cho độ dài trực tiếp, hay gián tiếp qua góc, khoảng cách, thể tích | 6 | keyword |
| E | Dữ kiện thêm | bài + câu | Thêm điểm, đường, mặt gì; **của cái gì** | 11 × 7 | keyword + luật tên điểm |
| A | Hành động | câu | Tính, chứng minh, dựng, chọn mệnh đề, tìm cực trị | 5 | keyword + format |
| C | Đại lượng × đối tượng | câu | Hỏi gì, giữa cái gì với cái gì | 41 | keyword |
| P | Liên quan đáy | câu | Đối tượng hỏi là mặt đáy, mặt bên, mặt chéo hay mặt phụ | 5 | luật tên điểm |
| O | Dạng Oxyz | câu | Dạng câu hỏi tọa độ | 19 | keyword |
| X | Nhãn ngang | bài | Thực tế, có hình vẽ, kết quả tham số, làm tròn | 4 | keyword |
| V, G | Cần vẽ thêm, Hướng giải | câu | Phải dựng thêm gì, giải theo hướng nào | 8 + 12 | lời giải (agent đọc) + bảng luật |

Lớp chưa thành cây ở bản này (ghi là trường, lý do ở §8): tên đỉnh, điểm của câu, độ khó, bài SGK.

### 2.1 Ba viên Lego và lớp tương ứng
| Viên | Gồm lớp | "Cần gì" | "Tạo ra gì" |
|---|---|---|---|
| KHUNG | M, H, D, Q, K | không cần gì | tập điểm + quan hệ đủ dựng hình (tên đỉnh, chân đường cao, cạnh, góc) |
| KHỐI DỮ KIỆN | E (loại, chủ thể) | các điểm / cạnh / mặt mà nó gắn vào phải có trong khung hoặc khối trước | điểm / đường / mặt mới có tên |
| KHỐI CÂU HỎI | A, C, P (+ V, G) | mọi điểm nó nhắc tới phải tồn tại; nếu A = Tính thì khung phải có đủ số đo | một kết quả (số, mệnh đề, hình dựng); kết quả này có thể thành dữ kiện cho câu sau |

### 2.2 Ví dụ chuẩn của Harry đi qua cây
Đề: chóp S.ABC, đáy tam giác cân, SA ⊥ (ABC); H trung điểm SB, K trung điểm SC; tính góc giữa (AHK) và (ABC).

| Lớp | Node | Vì sao |
|---|---|---|
| M | M.KHOI | có "hình chóp" |
| H | H.CHOP.TG | S.ABC |
| D | D.TG.CAN | "đáy tam giác cân" |
| Q | Q.CHAN.DINH | SA ⊥ (ABC): chân đường cao tại đỉnh A |
| K | K.KHONG | chưa cho số đo → câu Tính góc cần bổ sung (xem §5.3) |
| E | (E.TRUNG-DIEM, S.CANH-BEN) × 2 | SB, SC chứa đỉnh S → cạnh bên |
| A | A.TINH | "tính" |
| C | C.GOC.MP-MP | góc giữa hai mặt phẳng |
| P | P.MAT-PHU + P.DAY | (AHK) chứa điểm dữ kiện thêm; (ABC) là đáy |

Ca kiểm máy: `taxonomy.json` → `canonical_example`; bộ gắn nhãn phải ra đúng bảng này.

## 3. Trả lời câu 1: bao nhiêu tầng, thứ tự hỏi
- Số tầng: mỗi lớp 1–3 tầng (ví dụ C: Góc → Góc đường–mặt). Không có cây 8 tầng; độ sâu của một bài = số lớp đã có giá trị.
- Thứ tự phụ thuộc tối thiểu (bắt buộc):
  - M trước mọi lớp.
  - H trước D và Q (đáy và quan hệ phụ thuộc loại hình).
  - Khung (H, D, Q) trước E (dữ kiện thêm phải gắn vào cạnh có thật).
  - C trước P.
- Ngoài các ràng buộc trên, thứ tự **tuỳ kho**: ở mỗi bước, trong các lớp được phép hỏi, chọn lớp có **độ chia đều cao nhất** trên tập đề còn khớp (entropy của phân bố node). Lớp chỉ còn 1 giá trị thì bỏ qua, không hỏi.
- Giáo viên được vào từ hai cửa:
  - Cửa hình: H → D → Q → (C hoặc E).
  - Cửa câu hỏi: C ("tôi muốn bài khoảng cách hai đường chéo nhau") → H → D → Q.
- Mặc định cho người mới: H → D → Q → C → E → K, đúng luồng §3.1 của đề bài. Số liệu thứ tự theo kho thật: xem `NAV-SIM.md` (sinh bằng script).

## 4. Trả lời câu 2: keyword → node, đồng nghĩa
- Ba tầng nhận dạng, chạy lần lượt:
  1. **Chuẩn hoá chữ** (LaTeX → ký hiệu, chính tả): `taxonomy.json` → `normalize`.
  2. **Keyword → node**: mỗi node có danh sách mẫu; chọn node sâu nhất khớp.
  3. **Luật tên điểm**: suy "của cái gì" và "liên quan đáy" từ tên điểm, không từ chữ.
- Đồng nghĩa quy về nghĩa hình học:

| Cách nói | Node |
|---|---|
| "SA ⊥ (ABCD)" · "cạnh bên SA vuông góc đáy" · "(SAB) và (SAD) cùng vuông góc đáy" · "hình chiếu của S trên đáy là A" · "SA ⊥ AB, SA ⊥ AD" | Q.CHAN.DINH |
| "(SAB) ⊥ đáy" · "tam giác SAB đều nằm trong mặt phẳng vuông góc đáy" · "hình chiếu của S là trung điểm AB" | Q.CHAN.CANH |
| "hình chiếu của S là trọng tâm / tâm O" · "SO ⊥ (ABCD)" | Q.CHAN.TRONG |
| "chóp đều" · "tứ diện đều" | Q.DEU |
| "SA = SB = SC" · "các cạnh bên bằng nhau" | Q.CB-BANG |
| "OA, OB, OC đôi một vuông góc" | Q.TD-VUONG |
| "góc nhị diện [A, BC, D]" · "góc giữa (ABC) và (DBC)" | C.GOC.MP-MP |
| "d(A,(SBC))" · "khoảng cách từ A đến mặt phẳng (SBC)" | C.KC.DIEM-MP |

- Luật tên điểm (cho E.chủ thể và P):
  - Tập đỉnh đáy và đỉnh chóp lấy từ tên hình (S.ABCD → đỉnh S, đáy A B C D; ABC.A'B'C' → hai đáy).
  - Đoạn chứa đỉnh chóp, hoặc nối hai đáy lăng trụ → cạnh bên. Hai đỉnh đáy kề → cạnh đáy. Hai đỉnh đáy đối → đường chéo đáy.
  - Mặt gồm toàn đỉnh đáy → mặt đáy. Đỉnh chóp + 2 đỉnh đáy kề → mặt bên. Đỉnh chóp + 2 đỉnh đáy đối → mặt chéo. Mặt chứa điểm sinh từ E → mặt phụ.
- Vai của LLM: chỉ dịch câu gõ tự do của giáo viên sang tập node; kết quả phải là mã node có trong `taxonomy.json`, máy kiểm. Kho đề gắn nhãn bằng keyword + luật; LLM chỉ xử lý phần `unsure`.

## 5. Trả lời câu 3, 4: khi nào gợi ý đề; luật ghép / gỡ
### 5.1 Đủ rõ để gợi ý
- **Dạng đề** = khoá (H, D, Q) × (C). Hai bài cùng khoá là cùng dạng.
- Dừng hỏi và đưa gợi ý khi thoả một trong hai:
  - còn ≤ 5 dạng khớp; hoặc
  - đã hỏi 4 câu (trần, tránh hỏi dài).
- Gợi ý xếp theo số bài thật của dạng (dạng gặp nhiều lên trước), mỗi dạng kèm 1 bài mẫu.
- Ngưỡng 5 và trần 4 là giá trị khởi đầu, chỉnh theo band §9.

### 5.2 Ghép câu hỏi mới vào bài đang có
Kiểm lần lượt, dừng ở lỗi đầu tiên:
| # | Kiểm | Kết quả khi không đạt |
|---|---|---|
| 1 | Miền / chương: câu hỏi cần quan hệ vuông góc mà khung là Q.KHONG | "Không ghép được: hình chưa có quan hệ vuông góc" + gợi ý thêm Q |
| 2 | Điểm tồn tại: mọi điểm trong câu hỏi có trong khung hoặc khối dữ kiện | danh sách khối dữ kiện phải thêm |
| 3 | Số đo: A = Tính mà K không đủ xác định hình | danh sách số đo phải thêm (§5.3) |
| 4 | Lộ đáp số: đại lượng hỏi trùng một dữ kiện đã cho (K.GOC-KG cho đúng góc đang hỏi) | "Xung đột: đề đã cho giá trị này" |
| 5 | Suy biến / sai mệnh đề: máy tính thử trên toạ độ dựng từ khung; chứng minh phải đúng, góc khác 0° và 90° tầm thường, khoảng cách khác 0 | "Không hợp lý" + lý do |
| 6 | Trùng: câu mới cùng (C, đối tượng) với câu đã có | "Đã có câu này" |

- Trong kho không có bài nào cùng khung chứa câu đó, và kiểm 1–5 đạt → vẫn ghép được nhưng ghi "dạng mới, chưa có bài mẫu".
- Kiểm 1–5 không đạt và không sửa được bằng thêm dữ kiện → trả lời rõ "không ghép được".

### 5.3 "Cần bổ sung dữ kiện gì"
- Dữ kiện cần bổ sung = (điểm câu hỏi cần − điểm đã có) + (số đo câu hỏi cần − số đo đã có).
- Số đo cần theo hành động:
  - Chứng minh, dựng: không cần số đo.
  - Tính góc, tỉ số: cần hình xác định **sai khác đồng dạng** (đủ tỉ lệ các cạnh, hoặc góc).
  - Tính độ dài, khoảng cách, diện tích, thể tích: cần thêm **một độ dài**.
- Ví dụ chuẩn: khung "đáy tam giác cân, SA ⊥ đáy" chưa có số đo → câu "tính góc (AHK),(ABC)" cần bổ sung: tỉ lệ AB : BC (hoặc góc ở đỉnh cân) và tỉ lệ SA : AB. Hệ thống báo "phải thêm 2 dữ kiện".
- Gỡ câu hỏi: gỡ khối câu hỏi; khối dữ kiện nào không còn câu nào dùng thì đề nghị gỡ theo.

## 6. Trả lời câu 5: độ khó, điểm, vẽ thêm, hướng giải
- Điểm của câu: lấy từ nguồn khi có (hiện 119 / 1.170 mục). Không tự đoán.
- Nhãn mức độ từ nguồn: 0 / 1.170 mục → **độ khó phải tự suy**.
- Độ khó tự suy = điểm cộng, 4 bậc (NB, TH, VD, VDC):

| Tín hiệu | Cộng |
|---|---:|
| P có mặt phụ hoặc mặt chéo (không chỉ đáy / mặt bên) | +1 |
| K gián tiếp (cho góc không gian, khoảng cách, thể tích) | +1 |
| Mỗi khối dữ kiện thêm ngoài trung điểm, tâm | +1 |
| C thuộc nhóm phải dựng hình phụ: C.KC.CHEO, C.GOC.MP-MP không chứa đáy, C.TT.CAT, C.MC.NGOAI, A.CUC-TRI | +1 |
| Q.XIEN.HC, Q.CHAN.TRONG, Q.KHAC | +1 |
| Vị trí câu trong đề (đề TN: câu ≥ 40; phần trả lời ngắn) — chỉ dùng để hiệu chỉnh | hiệu chỉnh |

  0 → NB · 1 → TH · 2 → VD · ≥ 3 → VDC. Trọng số chỉnh theo band §9.
- Cần vẽ thêm (V) và hướng giải (G): không đánh bằng keyword đề bài.
  - Bước 1: agent đọc lời giải của mục có lời giải, gắn V và G.
  - Bước 2: từ kết quả bước 1, lập bảng luật (Q, C, P) → (V, G) thường gặp, áp cho mục không có lời giải, ghi `suy=true`.
  - Ví dụ luật dự kiến: (Q.CHAN.DINH, C.KC.DIEM-MP, mặt bên) → V.CAO-TG × 2, G.3DVG.

## 7. Trả lời câu 6: Oxyz
- Cây riêng (lớp O, 20 node, 6 nhánh: vectơ, mặt phẳng, đường thẳng, mặt cầu, góc – khoảng cách – vị trí, thực tế).
- Dùng chung: M (M.OXYZ), A, X.
- Không dùng H, D, Q, E, P. Lý do: trong Oxyz "hình" là điểm, mặt, đường, cầu cho bằng tọa độ / phương trình; dữ kiện là cách cho (qua điểm, song song, vuông góc, tiếp xúc), không dựng hình từ đáy.
- Cầu nối: bài hình khối giải bằng tọa độ hoá gắn G.TOA-DO; bài Oxyz đặt trên hình khối gắn O.TDH + H.
- Bài thực tế Oxyz (radar, máy bay, flycam, mái nhà) chiếm tỉ lệ lớn ở đề 2025 → O.TT + X.THUC-TE; ngữ cảnh ghi ở trường `context`, chưa thành node.

## 8. Chưa chốt ở bản này (TẠM, có lý do)
| Điểm | Tạm quyết | Lý do | Điều làm đổi |
|---|---|---|---|
| Tứ diện và chóp tam giác | hai node H riêng, ghi "đồng cấu", kho câu hỏi dùng chung | giáo viên gõ hai từ khác nhau; đề "tứ diện" thường không có đỉnh ưu tiên | số đo cho thấy phân bố câu hỏi của hai node giống nhau → gộp |
| Tên đỉnh (S, A…) | trường `names`, không là node | không chia kho đề; chỉ cần cho hiển thị và luật tên điểm | giáo viên muốn lọc theo tên |
| Ngữ cảnh thực tế | cờ X.THUC-TE + trường `context` | chưa đủ số liệu chia node | ≥ 10 bài / ngữ cảnh |
| Bài SGK | chưa có lớp | input là đề thi, không có mã bài SGK | có nguồn ánh xạ |
| Nút taxonomy G11 cũ (84 nút loại hình × đại lượng) | thay bằng khoá (H, D, Q) × C | G11 thiếu nút đề thật có nhiều (chóp tam giác × chứng minh vuông góc 19, × góc đường–mặt 18) và thừa 15 nút nguồn cạn | — |

## 9. Trả lời câu 7: band điều chỉnh
| Chỉ số | Đo bằng | Mục tiêu khởi đầu | Chỉnh gì khi lệch |
|---|---|---|---|
| Tỉ lệ gắn nhãn tự động theo lớp bắt buộc | `check_tags.py` | ≥ 90 % mục không `unsure` | thêm mẫu keyword |
| Độ đúng nhãn tự động | so với bộ nhãn tay (150 mục) | ≥ 90 % mỗi lớp M, H, D, Q, A, C | sửa mẫu, sửa thứ tự ưu tiên |
| Node lá quá mỏng | số bài thật / node | ≥ 10 hoặc ghi "thiếu dữ liệu" | gộp node lên cha |
| Node lá quá dày | % kho rơi vào 1 node | ≤ 25 % | tách node |
| Số câu hỏi tới khi còn ≤ 5 dạng | `nav_sim.py` trên kho thật | trung bình ≤ 4 | đổi thứ tự, đổi ngưỡng |
| Ví dụ chuẩn | `canonical_example` | đúng 9 / 9 lớp | — |
| Khi có giáo viên thật | % chọn gợi ý thứ 1–3; số lần quay lại | ≥ 70 %; ≤ 1 | đổi cách xếp gợi ý |

## 10. Việc tiếp theo
1. Bộ gắn nhãn + kiểm (`tag_input.py`, `check_tags.py`, `nav_sim.py`) chạy trên 1.170 mục → số đo cho §9.
2. Bộ nhãn tay 150 mục (đọc đề, không dùng keyword) → đo độ đúng, tìm node thiếu.
3. v1.01: chỉnh node theo số đo; gắn V, G từ lời giải.

## 11. Số đo vòng 1 và điều chỉnh (v1.01) — mục này thắng §2–§9 khi mâu thuẫn
Nguồn số: `tools/check_tags.py`, `NAV-SIM.md` v1.00, `TAG-REPORT.md` v1.00, `materials/input/gold/GOLD-NOTES.md` v1.00; độ đúng = nhãn máy so với 150 nhãn tay.

### 11.1 Số đo
| Chỉ số | Kết quả | Mục tiêu §9 | Đạt |
|---|---|---|---|
| Mục có ít nhất 1 lớp `unsure` | 42 / 1.170 (3,6 %) | ≤ 10 % | ✅ |
| Ví dụ chuẩn | 9 / 9 lớp | 9 / 9 | ✅ |
| Độ đúng M · H · Q · A · D | 98,0 · 97,2 · 92,3 · 93,2 · 90,2 % | ≥ 90 % | ✅ |
| Độ đúng C | 80,7 % (85,7 % nếu tính cả lệch cha–con) | ≥ 90 % | ❌ |
| Độ đúng O | 88,7 % | ≥ 90 % | ❌ |
| Độ đúng K · E (loại) · E (loại + chủ thể) | 83,3 · 90,7 · 84,7 % | — | theo dõi |
| Độ đúng P | 32,5 % (máy bỏ trống, quy ước chưa chốt) | — | ❌ |
| Số dạng (H, D, Q) × C | 370 dạng / 1.085 câu; 15 dạng ≥ 10 câu, 124 dạng 3–9, 231 dạng 1–2 | — | kho mỏng theo dạng |
| Số lượt hỏi tới khi còn ≤ 5 dạng | trung bình 2,3 · p90 3 · tối đa 4 | ≤ 4 | ✅ |
| Thứ tự hỏi theo kho thật | Hình → Câu hỏi → Đáy → Liên quan đáy → Quan hệ (cửa hình); Câu hỏi → Hình → … (cửa câu hỏi) | — | khác mặc định §3 |

### 11.2 Điều chỉnh đã chốt (TẠM, hoàn tác = về taxonomy v1.01)
| # | Điều chỉnh | Bằng chứng |
|---|---|---|
| 1 | Bỏ node O.TT và O.TDH. Lớp O chỉ ghi dạng toán; thực tế là cờ X.THUC-TE; Oxyz trên hình khối là cờ X.TDH và được ghi H | O.TT nuốt dạng hỏi của 174 / 571 câu Oxyz; 27 / 61 ý Oxyz trong nhãn tay |
| 2 | E.GIAO, E.MP-PHU, E.DOI-XUNG không có chủ thể | 88 / 98 cặp S.KHAC thuộc 3 loại này |
| 3 | Giữ tách Tứ diện và Chóp tam giác; thêm S.CANH, S.MAT, P.MAT-TD cho tứ diện không có đỉnh ưu tiên | phân bố câu hỏi lệch 56 %: tứ diện nghiêng giao tuyến – giao điểm, chóp tam giác nghiêng góc – vuông góc – tỉ số thể tích |
| 4 | Thêm P.MAT-XIEN cho mặt kiểu (A'BC) của lăng trụ; chốt quy ước P: đối tượng là mặt hoặc đường, bỏ điểm | P là lớp khó gắn nhất; nhãn tay phải tự quy ước |
| 5 | Thêm C.GT.HINH-CHIEU; mở rộng C.GT.HINH-GI cho "chứng minh là hình bình hành" | 6 câu máy + 5 mục nhãn tay không có node |
| 6 | Thêm D.KHONG (đề công thức tổng quát) | 7 mục |
| 7 | Thêm G.DIEM-CHUNG, G.PHANG | 9 mục nhãn tay thiếu node hướng giải |
| 8 | Luật A: trắc nghiệm chỉ là "mệnh đề" khi lựa chọn là mệnh đề; ý gộp lấy yêu cầu cuối | lệch A.MENH-DE ↔ A.TINH 8 / 15 lỗi lớp A |
| 9 | Luật K: tham số chữ (a, r, h) là K.DAI | lệch K.DAI ↔ K.KHONG 15 / 25 lỗi lớp K |
| 10 | KHÔNG gộp node lá mỏng (C.DT.*, C.MC.NOI, C.KC.SS); ghi "thiếu dữ liệu" | giáo viên vẫn cần chọn được; gộp làm mất nghĩa |
| 11 | Band "node > 25 %" đo trên dạng, không đo từng lớp | dạng lớn nhất chỉ 1,6 % kho; M.KHOI 65 % là bản chất đề |

### 11.3 Sửa luật điều hướng (thay §3 và §5.1)
- Mặc định mới: **Hình → Câu hỏi → Đáy → Quan hệ → Dữ kiện thêm → Số đo**. Hai câu đầu (Hình, Câu hỏi) đã đưa kho từ 370 dạng xuống trung bình 4,5 dạng.
- Vì 231 / 370 dạng chỉ có 1–2 bài, gợi ý theo **ba bậc lùi**: khớp đủ (H, D, Q, C) → nếu dưới 3 bài thì thêm bài khớp (H, Q, C) → rồi (H, C). Bài lùi bậc hiện kèm nhãn "khác đáy" hoặc "khác quan hệ" để giáo viên biết phải chỉnh gì.
- Đáy và Quan hệ vẫn phải hỏi dù ít chia kho, vì cần để dựng hình (khung), không phải để lọc.

### 11.4 Còn mở
- Độ đúng C, O, K, P chưa đạt → vòng 2 sửa bộ gắn nhãn theo §11.2 rồi đo lại.
- V, G: nhãn tay có 147 / 150 mục, trong đó 60 mục là suy (không có lời giải); bảng luật (Q, C, P) → (V, G) ở GOLD-NOTES §4 chưa áp cho toàn kho.
- Nhãn tay do agent gắn, chưa có giáo viên Toán soát.
- Lời giải lạc đề ở input: lop11-042, lop11-189.

### 11.5 Số đo vòng 2 (bộ gắn nhãn v1.01, taxonomy v1.03, nhãn tay v1.01)
Lệnh: `python3 tools/check_tags.py` (exit 0) và `python3 tools/eval_gold.py`, phiên chính chạy lại.

| Lớp | Vòng 1 | Vòng 2 | Mục tiêu | Đạt |
|---|---:|---:|---:|---|
| Miền | 98,0 % | 98,0 % | ≥ 90 % | ✅ |
| Hình | 97,2 % | 98,2 % | ≥ 90 % | ✅ |
| Đáy | 90,2 % | 95,2 % | ≥ 90 % | ✅ |
| Quan hệ dựng hình | 92,3 % | 94,2 % | ≥ 90 % | ✅ |
| Hành động | 93,2 % | 99,1 % | ≥ 90 % | ✅ |
| Đại lượng × đối tượng | 80,7 % | 97,5 % | ≥ 90 % | ✅ |
| Dạng Oxyz | 88,7 % | 91,9 % | ≥ 90 % | ✅ |
| Kiểu số đo | 83,3 % | 96,0 % | ≥ 80 % | ✅ |
| Dữ kiện thêm (loại) | 90,7 % | 96,7 % | — | ✅ |
| Dữ kiện thêm (loại + chủ thể) | 84,7 % | 88,7 % | ≥ 80 % | ✅ |
| Liên quan đáy | 32,5 % | 88,9 % (54 ý) | ≥ 80 % | ✅ |
| Mục có lớp chưa gắn được | 3,6 % | 2,8 % (33 / 1.170) | ≤ 10 % | ✅ |

- **Giới hạn của số này:** mẫu regex được sửa bằng cách đọc chính các mục lệch trong 150 mục nhãn tay, và nhãn tay cũng đổi quy ước giữa hai vòng → số vòng 2 lạc quan. Kane soát không chính thức 20 mục ngoài mẫu thấy khoảng 4–5 mục còn ít nhất 1 lỗi. Số thật cần bộ nhãn tay giữ riêng (K-GEOCAT5).
- Gợi ý ba bậc lùi (NAV-SIM v1.01): % câu có ≥ 3 bài mẫu = 54,7 % ở (H, D, Q, C) → 70,7 % ở (H, Q, C) → 82,2 % ở (H, C); 4,8 % câu không có bài mẫu nào ở bậc 3.
- Vẽ thêm + Hướng giải: `VG-RULES.md` v1.00 có 42 luật (7 cao, 16 vừa, 19 thấp); chưa áp cho toàn kho.

### 11.6 Số đo trên 100 mục giữ riêng (độ đúng THẬT) và bản soát độc lập
Nguồn: `materials/input/gold2/gold2.jsonl` ((QC) Helen gắn, không xem nhãn máy và nhãn tay cũ; `check_gold2.py` exit 0); bản soát `REVIEW-LEGO.md` v1.00 (36 lỗi: 9 nặng, 20 vừa, 7 nhẹ).

| Lớp | Trên 150 mục đã dùng để sửa | Trên 100 mục giữ riêng | Mục tiêu | Đạt |
|---|---:|---:|---:|---|
| Miền | 98,0 % | 97,0 % | ≥ 90 % | ✅ |
| Hành động | 99,1 % | 90,9 % | ≥ 90 % | ✅ |
| Hình | 98,2 % | 88,7 % | ≥ 90 % | ❌ |
| Đáy | 95,2 % | 87,9 % | ≥ 90 % | ❌ |
| Quan hệ dựng hình | 94,2 % | 86,4 % | ≥ 90 % | ❌ |
| Đại lượng × đối tượng | 97,5 % | 83,2 % (91,6 % nếu tính lệch cha–con) | ≥ 90 % | ❌ |
| Dạng Oxyz | 91,9 % | 78,4 % | ≥ 90 % | ❌ |
| Kiểu số đo (không tính Oxyz) | 96,0 % | 80,6 % | ≥ 80 % | ✅ |
| Dữ kiện thêm, loại (không tính Oxyz) | 96,7 % | 84,7 % | — | theo dõi |
| Liên quan đáy | 88,9 % | 85,7 % (28 ý) | ≥ 80 % | ✅ |

- Kết luận: keyword + luật đủ tốt để gắn Miền, Hành động; các lớp Hình, Đáy, Quan hệ, Câu hỏi còn 8–17 % sai trên đề chưa thấy; Oxyz yếu nhất. Chênh giữa hai cột chính là mức quá khớp của vòng 2.
- Số này cũng có sai số của người gắn: 32 / 100 mục Helen ghi không chắc, phần lớn vì luật mơ hồ.

Chín lỗi nặng của bản soát và cách xử lý (đã sửa trong tài liệu này; bộ gắn nhãn chưa cài):
| Lỗi | Nội dung | Sửa |
|---|---|---|
| L01 | §5.3 đòi số đo cho bài tỉ số, trong khi tỉ số độ dài / diện tích / thể tích trên hình tổng quát không cần số đo nào | Tính tỉ số trên khung không có quan hệ vuông góc: không cần số đo |
| L02 | §5.2 kiểm 5 loại mệnh đề sai, nhưng đề Đúng/Sai cố ý có ý sai | Kiểm đúng–sai chỉ áp cho câu Chứng minh; câu Mệnh đề được phép sai, ghi đáp án Đ/S |
| L03 | §5.2 kiểm 2 loại câu hỏi tự đặt tên điểm mới (giao điểm cần tìm) | Khối câu hỏi được khai báo điểm do chính nó tạo ra; chỉ kiểm điểm tham chiếu |
| L04 | §6 cộng điểm khó cho "cho sẵn chiều cao" → câu công thức một bước thành Vận dụng | Không cộng khi đại lượng cho sẵn là thành phần trực tiếp của công thức |
| L05 | §6 không có tín hiệu độ khó cho Oxyz → câu 49 đề chính thức ra Nhận biết | CHƯA SỬA: cần bảng điểm riêng cho Oxyz (số điều kiện đồng thời, tham số, cực trị) |
| L07 | §5.2–5.3 không có luật cho bài cực trị (hình chưa xác định) | Bài cực trị: cần còn ít nhất một bậc tự do, không đòi hình xác định |
| L10 | Thứ tự xét Miền mâu thuẫn với luật "lý thuyết" | Xét Lý thuyết trước; tham số chữ tính là số đo (taxonomy v1.04) |
| L11 | Ưu tiên "cực trị" mâu thuẫn với "lấy yêu cầu cuối" | Có cực trị ở bất kỳ bước nào → Cực trị (taxonomy v1.04) |
| L12 | Số đo cho ở ý hỏi bị bỏ sót | Kiểu số đo xét cả đề lẫn ý hỏi (taxonomy v1.04) |

27 lỗi vừa và nhẹ: chưa xử lý, xem `REVIEW-LEGO.md`.

## 12. Điều chỉnh theo bổ sung của Harry (BAI-TOAN §8) — mục này thắng mọi mục trước
### 12.1 Vẽ thêm, Hướng giải, Độ khó: KHÔNG bắt buộc
| Lớp | Có cần để lọc kho / điều hướng? | Dùng khi nào | Quyết |
|---|---|---|---|
| Cần vẽ thêm (V) | Không. Giáo viên không chọn đề theo "phải kẻ đường nào" | Làm gợi ý từng bước cho học sinh | Tuỳ chọn; gắn khi có lời giải |
| Hướng giải (G) | Không ở bước chọn hình và câu hỏi. Chỉ là bộ lọc phụ ("bài dùng ba đường vuông góc") | Gợi ý cho học sinh; lọc phụ | Tuỳ chọn; gắn khi có lời giải |
| Độ khó | Không cần gắn riêng cho bài biến thể: biến thể giữ độ khó của bài gốc | Xếp gợi ý; đổi thứ tự câu "cùng độ khó" | Tuỳ chọn; lấy từ nguồn khi có, không thì suy thô từ vị trí câu trong đề |
- Hệ quả: điều kiện "xong" của việc đánh category chỉ còn 9 lớp M, H, D, Q, K, E, A, C / O, P. V, G, độ khó không chặn.
- Lý do gốc: ba lớp này là **thuộc tính của lời giải**, không phải của đề. Giáo viên tạo đề bằng dữ kiện và câu hỏi; lời giải do máy sinh và kiểm sau.

### 12.2 Keyword là tín hiệu thu hẹp, không phải danh mục
- Tên đỉnh, "nối", "kẻ", "gọi", "lần lượt"… KHÔNG thành node. Chúng là **tín hiệu**: mỗi tín hiệu làm tăng / loại một số node ở tầng kế tiếp.
- Bảng tín hiệu (trường mới `signals` trong taxonomy.json): mẫu chữ → danh sách node được ưu tiên, kèm số bài thật ủng hộ. Ví dụ:
  - "S.ABCD", "đỉnh S" → H.CHOP.TUG; "S.ABC" → H.CHOP.TG; "ABCD" đứng một mình + "tứ diện" → H.TUDIEN; "ABC.A'B'C'" → H.LT.TG.
  - "nối MN", "đoạn MN" sau hai E.TRUNG-DIEM → câu hỏi thường là song song / đường trung bình / mặt phụ (MN…).
  - "O là tâm" → đáy hình vuông / chữ nhật / thoi / bình hành.
- Số ủng hộ lấy từ kho thật (đếm đồng xuất hiện), không gõ tay.
- Câu gõ tự do của giáo viên đi qua đúng các tầng: Miền → Hình → Câu hỏi → Đáy → Quan hệ → Dữ kiện thêm; tầng nào chữ đã trả lời thì bỏ qua, tầng nào chưa thì hỏi tiếp. Phải thử trên bộ câu gõ mẫu (K-GEOCAT8).

### 12.3 Cấu trúc bài để biến thiên (Lego + đổi giá trị)
Mỗi bài trong kho, ngoài nhãn category, cần 4 phần mới:
| Phần | Nội dung | Ví dụ (đề chuẩn của Harry) |
|---|---|---|
| `params` — giá trị thay được | mỗi số đo trong đề là một tham số có tên, kiểu, và miền giá trị cho kết quả đẹp | AB = AC = a, BC = a√2 … ; SA = a |
| `wording` — cách hỏi thay được | các cách nói tương đương của cùng một câu hỏi | "góc giữa (AHK) và (ABC)" = "góc nhị diện [H, AK…]" = "côsin góc giữa…" |
| `order` — thứ tự thay được | thứ tự khai báo dữ kiện (H trước K hay K trước H) và thứ tự các ý; chỉ đổi giữa các ý **không phụ thuộc nhau** và cùng độ khó | hai trung điểm đổi chỗ được |
| `chain` — ý trên là tiền đề ý dưới | với bài nhiều ý: ý nào dùng kết quả ý nào (a → b → c) | a) chứng minh BC ⊥ (SAM) → b) tính khoảng cách (dùng a) |
- **Kết quả đẹp:** miền giá trị của `params` chỉ nhận bộ số cho đáp số thuộc dạng đẹp: số nguyên, phân số nhỏ, a√n / m với n ∈ {2, 3, 5, 6, 7}, góc 30°, 45°, 60°, 90° hoặc tan / cos là số đẹp. Máy tính thử từng bộ, loại bộ ra số xấu.
- **Luật chuỗi tiền đề:** khi ghép câu hỏi mới vào bài, ưu tiên câu mà kho thật cho thấy hay đứng SAU các câu đã có (ví dụ: chứng minh đường ⊥ mặt → rồi góc đường–mặt → rồi khoảng cách). Bảng "câu nào hay đi sau câu nào" đếm từ 309 bài nhiều ý trong kho.
- Gỡ một ý: nếu ý đó là tiền đề của ý sau → cảnh báo "ý b sẽ mất gợi ý".
- Quan hệ với quyết định 13/12 (Workbench "Đề tương tự": đổi số, tên điểm, câu chữ, cách hỏi, thứ tự, máy kiểm): đây là cùng một việc; cây category là cách TÌM bài gốc, 4 phần trên là cách BIẾN bài gốc.

### 12.4 Nâng độ đúng lên 90–95 %
- Cần thêm dữ liệu ở hai chỗ khác nhau:
  - **Thêm đề** (K-GEOCAT6): để các dạng mỏng có bài mẫu (231 / 370 dạng chỉ 1–2 bài), không trực tiếp làm nhãn đúng hơn.
  - **Thêm nhãn tay** (K-GEOCAT8): để sửa luật (250 mục hiện có) và đo trên mẫu chưa ai dùng (100 mục mới).
- Keyword + luật đang dừng ở 78–89 % trên đề chưa thấy. Đường tới 90–95 %:
  1. Vòng 3 (K-GEOCAT7): cài luật v1.04, bảng tín hiệu, sửa theo 250 nhãn tay; đo trên 100 mục mới.
  2. Nếu vẫn dưới 90 %: **hai người gắn** — máy gắn, agent đọc đề gắn độc lập; trùng thì nhận, lệch thì người thứ ba phân xử. Chi phí ước ~1,6–2 triệu token cho toàn kho → cần Harry duyệt (thẻ H-02).

### 12.5 Số đo vòng 3 (bộ gắn nhãn v1.02, taxonomy v1.05) — phiên chính chạy lại
Đo trên `gold3` (100 mục, (QC) Helen gắn, KHÔNG dùng để sửa luật; 23 mục người gắn ghi không chắc). `check_tags.py` exit 0, ví dụ chuẩn 9/9.

| Lớp | Vòng 2 trên 100 mục giữ riêng cũ | Vòng 3 trên 100 mục giữ riêng mới | Mục tiêu 90–95 % |
|---|---:|---:|---|
| Miền | 97,0 % | 98,0 % | ✅ |
| Hình | 88,7 % | 95,9 % | ✅ |
| Quan hệ dựng hình | 86,4 % | 95,6 % | ✅ |
| Hành động | 90,9 % | 95,1 % | ✅ |
| Kiểu số đo | 80,6 % | 94,4 % | ✅ |
| Đáy | 87,9 % | 94,1 % | ✅ |
| Đại lượng × đối tượng | 83,2 % | 86,8 % (90,6 % nếu tính lệch cha–con) | ❌ |
| Dữ kiện thêm (loại) | 84,7 % | 83,3 % | ❌ |
| Dạng Oxyz | 78,4 % | 81,6 % | ❌ |
| Liên quan đáy | 85,7 % | 74,4 % (39 ý) | ❌ |

- Hai cột đo trên hai mẫu khác nhau, mỗi mẫu 100 mục → sai số vài điểm; không so từng điểm phần trăm.
- 6 / 10 lớp đã vào khoảng 90–95 %. Bốn lớp còn lại (Câu hỏi, Dữ kiện thêm, Oxyz, Liên quan đáy) không lên được bằng keyword + luật → cần bước "hai người gắn" (§12.4 bước 2, thẻ H-02), chỉ cho 4 lớp này.
- Câu gõ tự do (`QUERY-SET.jsonl`, 60 câu do QC viết): lần chấm đầu, khi người viết bộ phân tích chưa xem câu, đúng mọi lớp **55,0 %**; sau khi xem câu sai và thêm viết tắt: 75,0 % (Miền 100 · Hình 97,9 · Hành động 96,7 · Đáy 95,7 · Oxyz 87,5 · Câu hỏi 82,9 · Quan hệ 79,2 · Dữ kiện thêm 57,1 %). Số độc lập là 55 %; cần bộ câu mới để đo lại.
- Tín hiệu (§12.2): 27 tín hiệu trong `taxonomy.json` → `signals`. Mạnh nhất: "ABC.A'B'C'" → lăng trụ tam giác 105 / 105; "S.ABCD" → chóp tứ giác 238 / 239. Dùng làm bằng chứng phụ chỉ đổi 3 lớp trên toàn kho: tín hiệu hữu ích cho câu gõ tự do hơn là cho gắn nhãn đề.
- Chuỗi tiền đề (`CHAIN.md` v1.00): cặp hay gặp nhất là giao tuyến → giao tuyến (21), đường ⊥ mặt → đường ⊥ mặt (12), đường ⊥ đường → đường ⊥ đường (12), đường ⊥ mặt → góc đường–mặt (11), thể tích → khoảng cách chéo nhau (10). Ý sau dùng lại đoạn / mặt của ý trước ở 29,2 % bài nhiều ý — suy bằng tên điểm nên là cận dưới.
- Chốt quy ước: lăng trụ / hộp không cho quan hệ gì → Q.KHONG; Q.XIEN chỉ khi đề nói rõ xiên hoặc cho góc / hình chiếu của cạnh bên. (Hai bộ nhãn tay trước lệch nhau ở điểm này.)
- Chưa xử lý: 10 lỗi luật mới của `REVIEW-LEGO.md` v1.01 (L37–L46) và 27 lỗi vừa / nhẹ cũ.

### 12.6 Lời giải đi kèm đề (BAI-TOAN §9)
Hiện trạng kho (đếm 25/12 trên 1.170 mục): có đáp án 1.123 (96 %); có lời giải bất kỳ 647 (55 %); lời giải từ 300 ký tự trở lên 397 (34 %). Theo lô: đề chính thức 0 / 159 có lời giải; thi thử 69 / 317; lớp 11 tự luận 233 / 288; lớp 11 chương 7 223 / 284; Oxyz 122 / 122. Chất lượng từng lời giải (đầy đủ / sơ lược / lạc đề) đang được người đọc đánh giá cùng đợt gắn nhãn (trường `sol`).

Mỗi bài có trường `solution_source` với 3 trạng thái, hiển thị cho giáo viên:
| Trạng thái | Khi nào | Gợi ý + đáp án lấy từ đâu | Nhãn hiển thị |
|---|---|---|---|
| `nguon` | kho có lời giải đầy đủ của đề gốc | cấu trúc lời giải gốc: tách thành các bước; mỗi bước → 1 gợi ý; bài biến thể thay số vào đúng các bước đó | "Lời giải theo đề gốc" |
| `ai` | kho không có lời giải, hoặc chỉ sơ lược / lạc đề | AI viết lời giải; máy tính kiểm đáp số bằng tọa độ trước khi hiện | **"Lời giải của AI — cần thầy cô kiểm lại"** (luôn hiện, không tắt được) |
| `nguoi-dung` | đủ số giáo viên đã kiểm và sửa lời giải AI | bản lời giải giáo viên đã duyệt thay bản AI | "Lời giải đã được N thầy cô kiểm" |

- Chuyển `ai` → `nguoi-dung`: khi số giáo viên kiểm đạt ngưỡng. Ngưỡng TẠM = 3 giáo viên khác nhau cùng xác nhận một bản, không ai báo sai (Harry nói "một số lượng nhất định", chưa cho con số → thẻ H-03).
- Bài biến thể (đổi giá trị) của đề có lời giải gốc: giữ cấu trúc bước của lời giải gốc, chỉ thay số; đáp số vẫn phải qua máy tính kiểm.
- Lớp Vẽ thêm (V) và Hướng giải (G) ở §12.1 lấy từ chính cấu trúc bước này: bài `nguon` rút từ lời giải gốc; bài `ai` rút từ lời giải AI và mang cùng nhãn "cần kiểm".
- Phụ thuộc quyết định PO cũ: "học trước đáp án sau", "giáo viên là người quyết cuối" — luật này khớp, không đổi quyết định PO nào.

### 12.7 Đợt thử "hai người gắn" (H-02 đã duyệt) — 702 mục, 3 người đọc
Ba người đọc (QC Anna, Tiara, Jennie) gắn độc lập 4 lớp cho 3 lô × 234 mục, không xem nhãn máy và nhãn tay; `check_read.py` exit 0 cả 3 lô. 100 mục giữ riêng (gold3) nằm rải trong 3 lô.

| Lớp | Máy so với gold3 | Người đọc so với gold3 | Máy trùng người đọc (702 mục) | Khi trùng: đúng | Khi lệch: người đọc đúng / máy đúng |
|---|---:|---:|---:|---:|---|
| Đại lượng × đối tượng | 86,8 % | 99,1 % | 91,1 % | 98,9 % | 13 / 0 |
| Dữ kiện thêm (loại) | 83,3 % | 95,8 % | 89,6 % | 98,3 % | 10 / 1 |
| Dạng Oxyz | 81,6 % | 92,1 % | 82,5 % | 93,8 % | 5 / 1 |
| Liên quan đáy | 82,9 % | 100 % | 93,5 % | 100 % | 6 / 0 |

- Quyết định: **bỏ bước phân xử**. Nhãn chốt = nhãn máy cho 6 lớp đã đạt (Miền, Hình, Đáy, Quan hệ, Số đo, Hành động) + **nhãn người đọc** cho 4 lớp (Câu hỏi, Dữ kiện thêm, Oxyz, Liên quan đáy). Lý do: ở 37 ô lệch trên gold3, người đọc đúng 34, máy đúng 2.
- Giới hạn phải nhớ: gold3 và người đọc đều là agent cùng loại, đọc cùng bộ luật → "người đọc đúng 92–100 %" thực chất là **mức thống nhất giữa hai người gắn**, chưa phải đúng so với giáo viên thật. Số Liên quan đáy chỉ trên 37 ý.
- Chỗ máy và người đọc lệch (185 ô / 160 mục trong 702) giữ làm danh sách ưu tiên khi có giáo viên soát.
- Lời giải trong kho, theo đánh giá của người đọc trên 702 mục: đầy đủ 329 · sơ lược 42 · không có 323 · lạc đề 8 (lop11-011, 059, 065, 082, 089, 090, 104, 125). Người đọc chỉ xem đầu và đuôi lời giải dài.

### 12.8 Bộ nhãn chốt toàn kho (1.472 mục)
`python3 tools/merge_labels.py --eval gold3` (exit 0): nhãn chốt ở `materials/input/final/<lô>.jsonl` = nhãn máy (Miền, Hình, Đáy, Quan hệ, Số đo, nhãn ngang, Hành động) + nhãn người đọc (Câu hỏi, Liên quan đáy, Oxyz, Dữ kiện thêm). Cả 6 lô đọc qua `check_read.py` exit 0.

| Lớp | Độ khớp với 100 mục giữ riêng (gold3) | Mục tiêu 90–95 % |
|---|---:|---|
| Miền | 98,0 % | ✅ |
| Hình | 95,9 % | ✅ |
| Đáy | 94,1 % | ✅ |
| Quan hệ dựng hình | 95,6 % | ✅ |
| Kiểu số đo | 94,4 % | ✅ |
| Hành động | 95,1 % | ✅ |
| Dữ kiện thêm (loại) | 95,8 % | ✅ |
| Đại lượng × đối tượng | 99,1 % | ✅ |
| Dạng Oxyz | 92,1 % (38 ý) | ✅ |
| Liên quan đáy | 97,4 % (38 ý) | ✅ |

- Người đọc đổi nhãn máy ở: Câu hỏi 189 / 1.616 ý · Oxyz 349 / 979 ý · Dữ kiện thêm 105 / 961 mục.
- Nguồn lời giải theo nhãn chốt: 594 mục dùng lời giải đề gốc, 878 mục cần lời giải AI (792 không có, 68 sơ lược, 18 lạc đề). 302 mục đợt 3 đang được chép lời giải từ tệp gốc → số này sẽ đổi; chạy lại `merge_labels.py` sau khi chép xong.
- Giới hạn: gold3 và người đọc đều là agent → đây là mức thống nhất giữa hai người gắn. Chưa có giáo viên Toán soát. Chỉ đo được trên 100 mục kho cũ; 302 mục đợt 3 chưa có nhãn tay để đo, và 14 mục trong đó đề gõ lỗi.
- Nghi đáp án kho sai (người đọc báo, chưa kiểm): oxyz-081, oxyz-044, oxyz-068a, thithu-2025-haugiang2-tln6, lop11-162b, lop11-119a, lop11c7-tt-p102-c41.

### 12.9 Năm node bổ sung theo người đọc (K-GEOUX36, taxonomy v1.06)
| Lớp | Node | Nhánh cha | Nghĩa | Từ khoá nhận dạng chính |
|---|---|---|---|---|
| C | C.VEC.LUC | C.VEC | Ứng dụng vectơ trong hình khối: hợp lực, cân bằng, công | lực, trọng lượng, công sinh ra |
| O | O.VEC.LUC | O.VEC | Như trên, bản Oxyz; ưu tiên trước mọi dạng O khác | lực, trọng lượng, công sinh ra |
| C | C.KC.DT-SS | C.KC | Khoảng cách hai đường thẳng song song | khoảng cách (giữa) hai đường thẳng / cạnh song song |
| C | C.VT.THUA-NHAN | C.VT | Tính chất thừa nhận, cách xác định mặt phẳng | tính chất thừa nhận, ba điểm xác định một mặt phẳng, kiềng ba chân |
| E | E.DINH-VE-THEM | (không chủ thể, như E.DOI-XUNG) | Đỉnh / điểm dựng thêm ngoài hình đã cho | vẽ / dựng thêm đỉnh, vẽ hình bình hành XXXX |

Bài lực thắng C.VEC và C.DAI ("độ lớn / độ dài hợp lực" vẫn là C.VEC.LUC); góc, khoảng cách, thể tích vẫn thắng C.VEC.LUC ở nhãn máy khi ý hỏi không nhắc tới lực.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Bản brainstorm 1: 12 lớp, luật điều hướng, luật ghép, band | Jarvis (Delivery Lead) |
| v1.01 | 2026-12-25 | +§11 số đo vòng 1 và 11 điều chỉnh; thứ tự hỏi mặc định đổi thành Hình → Câu hỏi; gợi ý ba bậc lùi | Jarvis (Delivery Lead) |
| v1.02 | 2026-12-25 | +§11.5 số đo vòng 2 (mọi lớp đạt mục tiêu trên 150 nhãn tay; ghi rõ giới hạn quá khớp) | Jarvis (Delivery Lead) |
| v1.03 | 2026-12-25 | +§11.6 độ đúng thật trên 100 mục giữ riêng; xử lý 8 / 9 lỗi nặng của REVIEW-LEGO | Jarvis (Delivery Lead) |
| v1.04 | 2026-12-25 | +§12 theo bổ sung của Harry: V, G, độ khó không bắt buộc; keyword là tín hiệu; cấu trúc biến thiên (params, wording, order, chain, kết quả đẹp); đường tới 90–95 % | Jarvis (Delivery Lead) |
| v1.05 | 2026-12-25 | +§12.5 số đo vòng 3 trên gold3, câu gõ tự do, tín hiệu, chuỗi tiền đề; chốt Q.KHONG cho lăng trụ / hộp không cho quan hệ | Jarvis (Delivery Lead) |
| v1.06 | 2026-12-25 | +§12.6 lời giải đi kèm đề: 3 nguồn (đề gốc / AI cần kiểm / người dùng đã kiểm), số đếm hiện trạng | Jarvis (Delivery Lead) |
| v1.07 | 2026-12-25 | +§12.7 đợt thử hai người gắn: dùng nhãn người đọc cho 4 lớp, bỏ phân xử | Jarvis (Delivery Lead) |
| v1.08 | 2026-12-25 | +§12.8 bộ nhãn chốt 1.472 mục: mọi lớp 92–99 % khớp gold3 | Jarvis (Delivery Lead) |
| v1.09 | 2026-12-26 | +§12.9 năm node người đọc đề nghị (THIEU-NUT): C.VEC.LUC, O.VEC.LUC, C.KC.DT-SS, C.VT.THUA-NHAN, E.DINH-VE-THEM (K-GEOUX36) | (Dev BE) Justin |
