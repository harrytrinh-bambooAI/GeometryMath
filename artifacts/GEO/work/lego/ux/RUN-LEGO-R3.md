# Kết quả chạy TC-LEGO, lượt 3 (màn "Soạn đề bằng chat", `/gv/soan-de`)
Phiên bản: v1.01 · 2026-12-26 · (Tester) Anna · thẻ K-GEOUX37, K-GEOUX40

## 1. Kết luận
**v1.01: đã sẵn cho giáo viên dùng thử.** Lỗi chặn duy nhất (BUG-LEGO-23) đã sửa. Còn 3 việc mức Nhẹ, không chặn: công thức còn lẫn chữ thường ở vài dòng (BUG-20), "không cần thực tế" bị hiểu ngược (BUG-27), bộ đếm ra "4/3" (BUG-28). Kết luận áp dụng cho mã ở `8c1139f`. Chi tiết ở mục 8.

**Kết luận v1.00 (trước khi sửa, giữ để đối chiếu):**
**Chưa nên đưa giáo viên dùng thử. Chặn đúng 1 việc: BUG-LEGO-23 (Nặng).** Lời giải đã bị báo sai vẫn hiện nhãn xanh "Lời giải đã được 3 thầy cô kiểm". Sửa xong và kiểm lại ca này thì dùng thử được; các bug còn lại là Vừa / Nhẹ.

| Phần | Kết quả |
|---|---|
| 12 bug vòng 2 (11 … 22) | **11 Đã sửa · 1 Sửa một phần (20) · 0 Còn** |
| Ý "thực tế" / "dễ" (AI thật) | Sửa một phần: "Tạo mới" đạt, gợi ý từ kho vẫn bỏ qua (BUG-LEGO-27) |
| 7 ca Trượt vòng 2 (đều thuộc bug 11 … 17) | 7 đạt. Không có ca Trượt nào nằm ngoài danh sách bug |
| Điểm mới (a) … (e) | (b), (c), (e) đạt; (a) đạt một phần (BUG-24, 25); (d) trượt (BUG-23) |
| Bug mới | Chặn 0 · Nặng 1 (23) · Vừa 1 (24) · Nhẹ 3 (25, 26, 27) |
| Soát toán đề AI thật | 10 lời giải, tính lại đều đúng, 0 bug toán |
| Lệnh gọi AI thật | **57 / 60**, 0 lỗi, 136.625 token vào, 21.430 token ra, khoảng 0,38 USD (`ai_call_log`) |

**Môi trường.** Worktree `geo-input-lego`, mã ở `510a9ce`, jar và web build lại trước khi chạy; profile dev, CSDL `geo_e2e`, cổng 54329 / 6389 / 8080 / 5173; Chromium không cửa sổ (chưa chạy WebKit / thiết bị thật). Kho nạp: taxonomy v1.06, **3.057 mục**. AI thật: `claude-sonnet-5-6`; phần còn lại AI giả lập. Đã `make down`, bốn cổng trống.

**Bằng chứng:** `artifacts/GEO/evidence/lego-r3/<thư mục>/` (`checks.json` từng điểm kiểm, `http.json`, ảnh `.jpg` khoanh đỏ và chữ trên màn `.txt`), 18 MB. Script ở `_env/`. Đã quét: không có khoá AI, không có mã phiên.

## 2. Mười hai bug vòng 2
| Bug | Nội dung | Kết luận | Bằng chứng |
|---|---|---|---|
| 11 | Trùng y hệt, "Vẫn lưu bài mới" không lưu | **Đã sửa**: ghi "Đề này đã lưu rồi nên không lưu thêm", bỏ nút, kho vẫn 1 bản | `BUG-11/ui-trung-y-het.jpg` |
| 12 | 390 px không thấy "Chưa có bài nào gần" | **Đã sửa** (390 và 1440) | `BUG-12/ui-390.jpg` |
| 13 | "Kho của tôi" hiện LaTeX thô | **Đã sửa** | `BUG-13/ui-kho.jpg` |
| 14 | Soạn lại lời giải hỏng thì mất lời giải | **Đã sửa** (390 và 1440): hiện "Lời giải cũ, chưa cập nhật theo đề mới", còn chữ cũ, có "Tạo lại lời giải", "Chốt đề" mờ, API lưu trả 4xx, tải lại còn | `BUG-14/ui-1440-loi-giai-cu.jpg`, `ui-1440-chot-mo.jpg` |
| 15 | "Báo sai" mất dấu khi tải lại | **Đã sửa** (nút "Đã báo sai" khoá, còn dòng ghi nhận) | `R2-01/ui-sau-tai-lai.jpg` |
| 16 | Không hiểu "chân đường cao ở đỉnh đáy" | **Đã sửa**: 4/4 cách nói | `BUG-16/ui-*.jpg`, `R2-06/` |
| 17 | "chóp đều tứ giác" thành đáy tam giác | **Đã sửa** (AI thật): 3/3 hiểu đúng, 3/3 đề AI đúng chóp tứ giác đều, đáy vuông | `BUG-17/hieu-*.jpg`, `de-*.jpg` |
| 18 | Đọc ảnh tự sửa lỗi in | **Đã sửa** (AI thật): 3/3 giữ "bàng" và gắn "Nghi in lỗi"; ảnh v1.04 1/1; sửa được ô | `BUG-18/doc-*.jpg`, `sua.jpg`, `v104.jpg` |
| 19 | Ô "TRƯỚC" trống khi thêm ý | **Đã sửa**: ghi "(thêm mới)" (giả lập; 1 lượt AI thật) | `BUG-19/ui-de-xuat.jpg`, `DE-bu/de-xuat.jpg` |
| 20 | Công thức lẫn chữ trần (AI thật) | **Sửa một phần**: phân số, căn, mũ đã dựng. Còn `S_ABCD` hiện nguyên dấu gạch dưới ở 2/10 lời giải; phân số số học viết dòng (`1/3`, `a / (2a) = 1 / 2`); đơn vị m, cm³ bị in nghiêng như biến | `DE-bu/de.jpg`, `THUC-TE/de-2.jpg`, `BUG-17/de-1.jpg` |
| 21 | "Điền đáp số:" lọt vào đề | **Đã sửa** (AI thật): 3/3, câu hỏi vẫn đủ | `BUG-21/doc-*.jpg` |
| 22 | `cd6-cd244-277` ý e dính ý g | **Đã sửa** | `BUG-22/ui.jpg` |

**Ý "thực tế" / "dễ" (AI thật, bấm "Tạo mới").**
| Loại | Đạt | Ghi chú |
|---|---|---|
| Thực tế | 3/3 | Lều (m), kim tự tháp (m), bể cá (cm, lít) |
| Dễ / nhận biết | 3/3 đề, mỗi đề tối đa 2 ý | Lăng trụ, lập phương, chóp đáy vuông. Câu "chóp … mức nhận biết" không nêu đại lượng thì màn hỏi "Hỏi về đại lượng nào?" (đúng), nên thay bằng một câu có "tính thể tích" (`DE-bu/`). Đề khi "Thêm ý" sau đó thành 3 ý là do giáo viên yêu cầu |

## 3. Ca chạy lại
| Ca | Kết quả | Ghi chú |
|---|---|---|
| TC-LEGO-037 (trùng y hệt / gần trùng) | Pass | Y hệt: BUG-11. Gần trùng: hỏi so đề, "Vẫn lưu bài mới" sinh đúng 1 bản (`037-gan-trung/`) |
| TC-LEGO-016 | Pass | BUG-12 |
| TC-LEGO-064 | Pass | BUG-13 (`BUG-13/`, `TC-LEGO-064/`) |
| R2-01 | Pass | BUG-15 |
| R2-06 | Pass | BUG-16; 5 gợi ý như trước |
| R2-09 | Pass | BUG-14. Kỳ vọng cũ "còn lời giải" đổi thành "còn lời giải cũ, có nhãn"; `R2-09/checks.json` còn 1 dòng FAIL theo kỳ vọng cũ |
| R2-10 | Pass | BUG-17 |

**Hồi quy thêm** (vùng Dev đã đụng, AI giả lập): R2-01b, 02 … 05, 07, 08 và TC-LEGO-004, 036, 041, 058 đạt hết. 26 ca Vừa / Thấp: 24 đạt (028 và 054 đạt theo kỳ vọng mới: lời giải được soạn lại; lời giải dùng chung đã đủ 3 người kiểm nên không còn "Sửa lời giải"), **013 không chạy xong** vì bài `l11d3-139` mà ca dùng không còn trong gợi ý khi kho tăng. **TC-LEGO-012 cũng chưa chạy lại** vì cùng lý do; đường "soạn lời giải lỗi → Thử lại" đã đi qua ở BUG-14.

## 4. Điểm mới
| Điểm | Kết quả | Chi tiết |
|---|---|---|
| (a) Hợp lực / cân bằng lực, hình không gian | Pass | 4/4 câu hiểu đúng, 5 bài đầu đúng dạng (`NEW-LUC-KG/`) |
| (a) Hợp lực, Oxyz | Pass* | 3/3 câu có chữ "Oxyz" đúng; "toạ độ trong không gian" (không có chữ "Oxyz") ra bản hình không gian (BUG-25) |
| (a) KC hai đường thẳng song song | Pass | 3/3 hiểu và ra đúng bài (kho có 7) (`NEW-KC-SS/`) |
| (a) Xác định mặt phẳng theo tính chất thừa nhận | **Fail** | 3/3 hiểu đúng dạng nhưng 0 bài: cả 3 bài của dạng đang "chờ soát" (BUG-24) |
| (a) Dựng thêm đỉnh | Pass* | 3/3 hiểu. Chỉ nói "dựng thêm đỉnh" thì màn hỏi hình gì (đúng). "tứ diện đều, dựng thêm một đỉnh" ra `cd6-ct200-61` đứng đầu; lăng trụ thì hỏi tiếp đại lượng. Kho chỉ có 2 bài (`NEW-DINH/`, `NEW-DINH-2/`) |
| (b) Kho 3.057 bài | Pass* | Nạp 3.057 = CSDL 3.057 (3.020 đã chốt, 37 chờ soát); `l11d6` 174, `cd6` 167 khớp tệp. **Màn Soạn đề không hiện tổng số bài** nên không có con số trên màn để so |
| (b) Tìm bài lô mới | Pass | Gợi ý ra và mở được bài `l11d6-`, `cd6-` (`NEW-COUNT/`) |
| (c) Ô "Nghi in lỗi" | Pass | Có nhãn chữ đánh số, có chú giải, sửa được (`BUG-18/`) |
| (d) "Báo sai" khi đã đủ 3 người kiểm | **Fail** | Nút có, lượt báo được ghi, trạng thái còn sau tải lại; nhưng nhãn không về "AI" (BUG-23) |
| (e) Chốt đề trùng y hệt | Pass | BUG-11 |

## 5. Soát toán (AI thật)
| Đề | Tính lại | Đáp số của AI |
|---|---|---|
| Chóp tứ giác đều AB = a√2, SA = 2a | AO = a, cos SAO = 1/2; SO = a√3, tan MAH = (a√3/2)/(3a/2) = 1/√3 | 60°; 30° · đúng |
| Chóp tứ giác đều AB = 2a, SA = a√6 | SO² = 6a² − 2a² = 4a²; V = 4a²·2a/3 | 2a; 8a³/3 · đúng |
| Chóp tứ giác đều cạnh a, cạnh bên a√5/2 | SO = a√3/2, tan SMO = √3; SM = SN = MN = a | 60°; 60° · đúng |
| Lều: đáy 3 m, SM = 2,5 m, 1,4 m³/người | SO = √(6,25 − 2,25) = 2; V = 9·2/3 = 6; 6/1,4 = 4,29 | 2 m; 6 m³; 4 người · đúng |
| Kim tự tháp AC = 24, cạnh bên 20 | SO = √(400 − 144) = 16; V = 288·16/3 | 16 m; 1536 m³ · đúng |
| Bể 80 × 40 × 50 cm, cách miệng 10, dâng 2,5 | 80·40·40 = 128 l; 80·40·2,5 = 8 l | 128; 8 · đúng |
| Lăng trụ đứng AB = 3a, BC = 5a, AA′ = 4a | AC = 4a; S = 6a²; V = 24a³ | đúng |
| Lập phương: (A′C′, AD), (A′C′, AD′) | góc CAD = 45°; tam giác ACD′ đều | 45°; 60° · đúng |
| Chóp đáy vuông 3a, SB = 5a (+ góc SC với đáy) | SA = 4a; V = 9a²·4a/3 = 12a³; tan = 4/(3√2) = 0,943 → 43,3° | 4a; 12a³; 43° · đúng |

## 6. Bug mới
Tài khoản: giáo viên thử của seed s2e4. "Ví dụ chuẩn" = "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC." rồi "Góc giữa (AHK) và (ABC)."

### BUG-LEGO-23 · Nặng · Lời giải bị báo sai vẫn hiện "đã được 3 thầy cô kiểm"
- Tái hiện: GV 1, 2, 3 cùng tạo nháp từ ví dụ chuẩn, "đổi SA = a/2", "Nhận", bấm "Tôi đã kiểm, đúng". GV 4 làm cùng đề, bấm "Báo sai". GV 5 làm cùng đề.
- Mong đợi: nhãn về "Lời giải của AI — cần thầy cô kiểm lại" với mọi người.
- Thực tế: GV 4 (trước và sau tải lại) và GV 5 đều thấy nhãn xanh "Lời giải đã được 3 thầy cô kiểm", ngay trên dòng "Đã ghi báo sai. Lời giải này chưa được tính là đã kiểm" (`NEW-BAOSAI-DU/ui-tai-lai.jpg`, `BUG-23-GV-khac/ui-gv-khac.jpg`).
- Máy chủ đúng: trả `source: "ai", confirmed: 3, threshold: 3`. Lỗi ở giao diện: `solutionLabel` (`app/web/src/features/s2e4/lego/logic.ts` dòng 136–143) tự nâng `ai` thành "đã kiểm" khi `confirmed >= threshold`. `logic.test.ts` dòng 92 đang khoá đúng hành vi này nên phải sửa theo. Hàm `answerChecked` dùng chung nhãn này nên ô đáp số cũng bị ảnh hưởng.
- Ghi chú: vòng 2 ca R2-01b chỉ kiểm phản hồi API (khi đó màn chưa có nút), nên chưa lộ.

### BUG-LEGO-24 · Vừa (dữ liệu) · Dạng "Tính chất thừa nhận" không có bài nào để gợi ý
- Tái hiện: "bài về tính chất thừa nhận và cách xác định mặt phẳng" (hoặc "qua ba điểm không thẳng hàng xác định được bao nhiêu mặt phẳng", "vì sao cái kiềng ba chân đứng vững").
- Mong đợi: ra `ck5-s0`, `ck5-s2`, `ck5-s5b`. Thực tế: "Chưa có bài nào gần điều kiện này." Cả 3 mục có `status = cho-soat` (`NEW-THUA-NHAN/`).
- Cần: người soát nội dung chốt 3 mục (hoặc thêm bài đã chốt).

### BUG-LEGO-25 · Nhẹ · "toạ độ trong không gian" không được hiểu là Oxyz
- Tái hiện: "bài toạ độ trong không gian về lực cân bằng". Thực tế: câu hỏi "Ứng dụng vectơ" (hình không gian), 5 bài đầu `ck5-w…` không phải bài Oxyz (`NEW-LUC-OXYZ/cau-3.jpg`). "bài Oxyz về ba lực cân bằng" thì đúng.

### BUG-LEGO-26 · Nhẹ · Dải cảnh báo gọi tên nút không có trên màn
- Tái hiện: như BUG-14. Dải ghi 'bấm "Tạo lời giải với AI" để thử lại', nút trên màn là "Tạo lại lời giải" (`BUG-14/ui-1440-loi-giai-cu.jpg`).
- Kèm theo (không tính bug riêng): trong khối lời giải cũ, đáp số cũ và lời giải cũ dính liền, không có dòng ngăn.

### BUG-LEGO-27 · Nhẹ · Gợi ý từ kho bỏ ý "thực tế" / "dễ" mà không nói
- Tái hiện: "soạn giúp tôi 1 bài thực tế về cái lều hình chóp để học sinh tính thể tích".
- Thực tế: bài đầu là `cd6-cd244-277` (hình chóp thuần), trả lời "Mời thầy cô xem bài gợi ý. Thầy cô muốn hình gì?", không nói gợi ý chưa lọc theo bối cảnh. Chỉ "Tạo mới" mới dùng ý này (`THUC-TE/checks.json`).

## 7. Ca cần QC sửa kỳ vọng / tiền đề
| Ca | Cần sửa |
|---|---|
| 012, 013 | Không phụ thuộc mã bài `l11d3-139` có trong gợi ý; chọn "bài gợi ý chưa có lời giải" |
| 028 | "Lời giải trống" đổi thành "lời giải được soạn lại; soạn hỏng thì giữ lời giải cũ" |
| 037, R2-09 | Theo hành vi mới của BUG-11 và BUG-14 |
| 054 | "Sửa lời giải (sắp có)" chỉ có ở lời giải AI chưa đủ người kiểm; thêm ca "Báo sai khi đã đủ 3 người" (BUG-23) |

## 8. Kiểm lại sau sửa (v1.01, thẻ K-GEOUX40)
**Môi trường.** Mã `8c1139f`, jar và web build từ mã đó; profile dev, CSDL `geo_e2e`, cổng 54329 / 6389 / 8080 / 5173; Chromium không cửa sổ; kho nạp 3.057. Sau 07:37 có phiên khác sửa `app/` trong worktree này (chưa commit); các thay đổi đó **chưa được kiểm**. Đã `make down`, bốn cổng trống. Bằng chứng: `artifacts/GEO/evidence/lego-r3/recheck/<thư mục>/` (ảnh có khung đỏ, `checks.json`, `http.json`; script ở `_env/`).

| Bug | Kết luận | Thấy gì | Bằng chứng |
|---|---|---|---|
| 23 | **Đã sửa** | (a) Đủ 3 người kiểm rồi bị báo sai: người báo, giáo viên khác và người đã kiểm đều thấy "Có thầy cô báo sai, cần kiểm lại" + "3/3", không còn xanh, còn đúng sau tải lại. (b) Mới 1/3 đã bị báo: cũng cảnh báo, "1/3". (c) Đáp số bài kho chuyển từ xanh sang vàng. (d) Đủ 3, không ai báo: nhãn và đáp số xanh | `BUG-23-nhap-du3/`, `-nhap-chua-du/`, `-nhap-xanh/`, `-kho-du3-dap-so/`, `-kho-chua-du/`, `-kho-xanh/` |
| 24 | **Đã sửa** | 3/3 cách nói ra đủ 3 bài `ck5-s0`, `s2`, `s5b` | `BUG-24-thua-nhan/` |
| 25 | **Đã sửa** | 3/3 câu "toạ / tọa độ trong không gian" ra Oxyz; câu "hình chóp trong không gian" vẫn ra hình không gian | `BUG-25/` |
| 26 | **Đã sửa** | Dải cảnh báo ghi "Tạo lời giải với AI", đúng tên nút (1440 và 390) | `BUG-26/ui-390-sau-bam.jpg` |
| 27 | **Một phần** | "thực tế" / "thực tiễn": ghi "Bài có bối cảnh thực tế được xếp lên đầu". "dễ" / "nhận biết": ghi kho chưa lọc theo mức độ. **Còn:** "không cần thực tế" và "đừng ra bài thực tế" vẫn đưa bài thực tế (kim tự tháp Louvre) lên đầu kèm ghi chú trên. "không cần dễ" ghi "chưa lọc được theo mức độ (dễ)", đúng sự thật nhưng không nhận ra ý phủ định | `BUG-27/cau-5.jpg`, `cau-6.jpg`, `cau-7.jpg` |
| 20 | **Một phần** (nhẹ hơn nhiều) | 5 đề AI thật: gạch dưới trần **0/5**, phân số viết dòng như `1/3` **0/5**, đơn vị in nghiêng **0/5**. Công thức chữ thường lẫn công thức dựng còn **2/5**: đề lăng trụ (ý a, b và ô đáp số "BC = 4a, AA′"), đề bể cá (các dòng h₁, V₁, V₂) | `AI-de-1` … `AI-de-5/ui.jpg` |

**Số bài gợi ý được của 5 dạng mới** (`NEW5-*/`): thừa nhận 3/3; hợp lực hình không gian 19/19; hợp lực Oxyz 24/24; khoảng cách hai đường song song 7/7; đỉnh vẽ thêm **1/2** (ra `cd6-ct200-61` bằng câu "tứ diện đều, dựng thêm một đỉnh để tính góc"; `l11d3-27` không hiện với các câu đã thử). Câu chỉ nói "dựng thêm đỉnh" thì màn hỏi hình gì, giống v1.00.

**Dòng tổng số:** màn ghi "Kho hiện có 3057 bài" ở 1440 và 390, khớp CSDL (`KHO-3057/`).

**Soát toán 5 đề AI thật (tính lại đều đúng).**
| Đề | Tính lại | Đáp số AI |
|---|---|---|
| Lều chóp tứ giác đều, đáy 3 m, SM = 2,5 m | SO = √(6,25 − 2,25) = 2; V = 9·2/3 = 6 | 2 m; 6 m³ |
| Chóp đáy vuông a, SA ⊥ đáy, SC = 2a√2 | AC = a√2, cos = 1/2; SA = a√6; V = a³√6/3 | 60°; a³√6/3 |
| Lăng trụ đứng AB = 3a, AC = 5a, A′B = 5a | BC = 4a; AA′ = 4a; V = 6a²·4a | 4a, 4a; 24a³ |
| Bể 80 × 50 × 60 cm, cách miệng 10 rồi 7 | 80·50·50 = 200 l; 80·50·3 = 12000 cm³ | 200 lít; 12000 cm³ |
| Chóp tứ giác đều AB = 2a, SA = a√5 | SO = a√3; OM = a; SM = 2a; d = a√3/2 | a√3; a√3/2 |

**Lệnh gọi AI thật:** 25 / 25 (hiểu 5, tạo 5, lời giải 5, hình 10), 0 lỗi, 62.236 token vào, 8.667 token ra, khoảng 0,17 USD (`ai_call_log`).

### BUG-LEGO-28 · Nhẹ · Bộ đếm vượt ngưỡng "4/3 thầy cô đã kiểm"
- Tái hiện: lời giải đã có 3 lượt đúng và 1 lượt báo sai; giáo viên mới mở cùng đề, bấm "Tôi đã kiểm, đúng".
- Mong đợi: bộ đếm không vượt ngưỡng (hoặc ghi số người, không ghi "/3"). Thực tế: "Có thầy cô báo sai, cần kiểm lại" + "4/3 thầy cô đã kiểm" (`BUG-28-dem-vuot-nguong/dem.jpg`). Cảnh báo và màu vẫn đúng.

**Ghi chú, không tính bug.**
- Một lượt báo sai giữ cảnh báo mãi: màn chưa có cách gỡ ("Sửa lời giải" còn "sắp có"). Cần người có quyền quyết trước khi mở rộng dùng thử.
- Bài kho loại "lời giải AI" không sinh được lời giải bằng AI giả lập. Ca đáp số bài kho dùng 3 dòng dữ liệu thử ghi thẳng vào `lego_ai_solution` của CSDL `geo_e2e` riêng (`_env/fix.mjs`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Lượt 3: 12 bug vòng 2, ca chạy lại, 5 dạng mới, kho 3.057, nghi in lỗi, báo sai, AI thật 57 lệnh | (Tester) Anna |
| v1.01 | 2026-12-26 | Kiểm lại sau sửa (mục 8): 23, 24, 25, 26 đã sửa; 20, 27 một phần; bug mới 28; kết luận: dùng thử được | (Tester) Anna |
