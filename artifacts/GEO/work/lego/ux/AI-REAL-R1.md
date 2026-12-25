# Chạy màn "Soạn đề" với AI thật · lượt R1
Phiên bản: v1.02 · 2026-12-26 · (Dev BE) Justin · thẻ K-GEOUX27, K-GEOUX30, K-GEOUX33

Model `claude-sonnet-5-6`, profile dev, cơ sở dữ liệu `geo_e2e`, chạy qua API `/api/v1/teacher/lego` và `/problem-drafts` (không qua trình duyệt).

## 1. Số đo

| Luồng | Mẫu | Kết quả | Mốc so sánh | Thời gian TB |
|---|---|---|---|---|
| Gắn nhãn câu gõ (`QUERY-SET`) | 60 câu | nhãn đúng 149/157 (thiếu 8, thừa hoặc sai 23); khớp trọn câu 43/60 | chỉ luật: đúng 137/157 (thiếu 20, thừa hoặc sai 19); khớp trọn 39/60 | 2,6 s (tối đa 4,9 s) |
| Siết prompt gắn nhãn (30 câu) | 30 câu | đúng 79, thừa hoặc sai 12, khớp trọn 22/30 | prompt cũ: đúng 79, thừa hoặc sai 16, khớp trọn 20/30 | không đổi |
| "Tạo mới với AI" | 15 lượt | 15/15 ra đề và lời giải. 12 đề tính toán: đáp số cuối tôi tính tay đều đúng. 3 đề chứng minh: chưa chấm từng bước | AI giả lập: chỉ có 2 đề mẫu | 17,4 s |
| Chỉnh đề bằng chat | 10 lượt | 10/10 đúng ý (9 đề xuất nhận được, 1 lần hỏi lại đúng chỗ mơ hồ) | không đo | 2,6 s |
| "Tạo lời giải" | 8 lượt | 8/8 đáp số đúng khi tính tay; 2 lượt đề dựng bằng bộ dựng được máy xác nhận (`ok`) | không đo | 12,6 s (6 lượt nháp AI tạo), 5,8 s (2 lượt đề dán) |
| Đọc đề từ ảnh | 15 ảnh: 12 đề cắt từ PDF + 3 bản giả ảnh điện thoại (nghiêng 3°, mờ, nén mạnh) | 15/15 đọc được; phủ chữ so với kho trung bình 96,5 %, 10/15 ảnh phủ từ 97 %. Soát mắt phần lệch: 1 lỗi chữ ("Giả sử" thành "Già sử"), còn lại do kho đã viết gọn đề | chữ trong `materials/input/items`. Không có OCR cũ trên máy để so trực tiếp | 2,5 s |
| Từ chữ trong ảnh tới bài tương tự | 12 đề | 12/12 ra nhãn và gợi ý; 4/12 có đúng bài gốc trong 12 gợi ý (3 bài đứng đầu, 1 bài hạng 4) | không đo | 3,9 s |

Giới hạn của số đo: ảnh đều cắt từ PDF có lớp chữ, chưa có ảnh chụp thật bằng điện thoại hay chữ viết tay.
Ba ảnh cắt đầu tiên trúng nhầm câu (hai câu đại số, một câu khác phần); tôi đã thay bằng ba đề khác và không tính chúng.
Gợi ý theo nhãn dạng, không theo số, nên bài Oxyz (38 đến 90 bài cùng nhãn) thường không thấy đúng bài gốc.

## 2. Lỗi lộ ra và đã sửa

| # | Lỗi | Cách sửa | Ca tái hiện (không gọi AI thật) |
|---|---|---|---|
| 1 | Profile dev + AI thật bị trần 10 s mỗi lượt gọi (tạo đề mất 17 s cả bốn bước; đọc ảnh cả trang 14 s) | bỏ trống `GEO_AI_TIMEOUT` = 90 s khi AI thật, 10 s khi giả lập | `AnthropicAiProviderTest.realProviderWaitsLongerThanMockWhenTimeoutUnset` |
| 2 | Trần một bước soạn nháp 30 s khi AI thật | mặc định 90 s khi `anthropic` | chưa có ca riêng |
| 3 | Ảnh cạnh quá 8000 px: API từ chối, màn báo "AI chưa đọc được chữ" (503) | thu ảnh về khoảng 2576 px trước khi gửi | `…oversizedImageIsShrunkBeforeSending` |
| 4 | Đề nhiều ý bị báo lệch giả: máy so đáp số cuối (45°) với đại lượng của ý đầu (AC = 1,73) | so với đại lượng cuối của `asked`; prompt yêu cầu xếp đúng thứ tự | `LegoSaveIT.engineConfirmsTheLastPart` |
| 5 | Ô đáp số ra chữ vô nghĩa ("G₂C′", "a, thể tích lăng trụ là…") | AI trả `answer` theo từng ý; đề chứng minh để trống | cùng ca số 4 |
| 6 | "Tạo lời giải" cho nháp riêng có thể gắn câu "Chưa soạn được…" làm lời giải | từ chối câu báo thất bại (cùng một hàm cho bài kho và nháp) | `LegoSaveIT.brokenDraftSolutionIsNotAttached` |
| 7 | Hình không dựng được thì bấm "Tạo lời giải" trả màn như cũ, không báo gì | trả 503 kèm lời nhắn | cùng ca số 6 |
| 8 | Chế độ giả lập: bài kho không có mẫu báo "thử lại" mãi | báo "AI giả lập không có lời giải mẫu cho đề này; chạy với AI thật để tạo lời giải" | `LegoSaveIT.failedSolveStoresNothing` |
| 9 | AI gắn nhãn đoán thêm (đáy chung chung, "không có quan hệ vuông góc") | siết prompt `lego_understand` | chỉ đo lại với AI thật (bảng mục 1) |
| 10 | Nhật ký lỗi AI chỉ ghi tên lớp lỗi | ghi thêm mã HTTP và loại lỗi (không có khoá, không có nội dung) | không có |

## 3. Còn lại

1. Nhãn máy của bản AI tạo vẫn là "Cần xem lại" khi AI tự đặt toạ độ (14/15 lượt tạo): máy chỉ kiểm quan hệ, không kiểm được số đo. Máy chỉ xác nhận đáp số khi hình dựng bằng bộ dựng.
2. Nhận đề xuất sửa từ AI thật thì lời giải cũ mất, phải bấm "Tạo lời giải" lại (AI thật không trả `steps` kèm đề xuất).
3. Ảnh cả trang: ra 48 dòng, 2.589 ký tự, phần đề bị cắt ở 2.000 ký tự mà không báo.
4. Đề dùng "a." "b." (không phải "a)") không được tách thành các ý; các dòng đọc từ ảnh nối bằng dấu cách.
5. Chữ sai trong ảnh có thể không được tô vàng ("Già sử" có độ tin 0,96).
6. Bộ đọc bằng luật vẫn sai ở một số câu (thừa 19 nhãn trên 60 câu); luật thắng AI nên AI không sửa được.
7. Danh sách mã nhãn (~5.000 token) nằm trong tin người dùng nên không được lưu đệm; chuyển sang prompt hệ thống sẽ giảm chi phí gắn nhãn.
8. `make verify` tại worktree đang trượt `LegoParserTest.matchesPython`: commit 75c1d61 (lô `thithu4`, K-GEODATA1) đổi từ vựng khôi phục dấu ("hinh hop chu nhat" nay ra `H.HOP.CN`), tệp kết quả mẫu `parser-golden.jsonl` chưa sinh lại. Không thuộc thay đổi của thẻ này.
9. `IdentityS2E1IT.tc_S2E1_017_codesNeverCollide` (xóa 1.000 tài khoản một câu lệnh) quá trần SQL 2 s khi máy tải cao (load 40–70); chạy riêng với trần 30 s thì qua.

Kết quả `make verify` trên bản sao của worktree không có lô `thithu4` (2 lượt như nhau): 417 ca đơn vị qua hết (1 bỏ qua), 326/327 ca tích hợp qua, ca trượt là mục 9; thoát mã 2.

## 4. Ví dụ nguyên văn

### 4.1 Gắn nhãn
1. Tốt · "Tôi cần bài hình chóp S.ABC có đáy là tam giác cân tại A, SA vuông góc với đáy, H và K lần lượt là trung điểm của SB, SC. Tính góc giữa mặt phẳng (AHK) và mặt phẳng (ABC)." → luật đọc đủ 5 lớp; trả lời "Chưa có bài khớp đủ. Đây là các bài gần nhất, có ghi chỗ khác."
2. Vừa · "Hình chóp tam giác có ba cạnh bên dài bằng nhau, tính đường cao hạ từ S xuống đáy." → AI thêm đúng `Q.CB-BANG`, sai `C.DAI` (chuẩn: `C.KC.DIEM-MP`); hỏi lại "Đáy là hình gì?"
3. Xấu · "Trong hệ trục toạ độ, gắn hình lập phương vào rồi tính khoảng cách giữa hai đường chéo nhau." → ra `H.HOP.LP`, `Q.DUNG`, AI thêm `C.KC.CHEO` (bộ chuẩn để `M.OXYZ`, `O.KC`, không có lớp C).

### 4.2 Tạo mới với AI
1. Tốt · đề: "Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình chữ nhật với $AB = 2a$, $AD = a\sqrt{3}$ $(a > 0)$. Hình chiếu vuông góc của $S$ trên mặt phẳng $(ABCD)$ là trung điểm $H$ của cạnh $AB$. Góc giữa đường thẳng $SC$ và mặt phẳng $(ABCD)$ bằng $60°$." (4 ý, đáp số cuối 3a³, đúng)
2. Tốt · đề: "Cho hình hộp chữ nhật $ABCD.A′B′C′D′$ có $AB = a$, $AD = a\sqrt{3}$, $AA′ = 2a\sqrt{3}$ với $a > 0$." → đáp: "a) AC = 2a, A′C = 4a; b) 60°; c) 30°"
3. Xấu (trước khi sửa lỗi 5) · đề chứng minh (BDA′) ∥ (B′D′C) → ô đáp số hiện "G₂C′".

### 4.3 Chỉnh đề bằng chat
1. "bỏ câu d" → đề xuất bỏ "d) Tính khoảng cách từ điểm $A$ đến mặt phẳng $(SBD)$ theo $a$."
2. "làm đề khó hơn" → "Thầy/cô muốn làm đề khó hơn theo hướng nào: thêm ý e) tính khoảng cách (ví dụ từ điểm A đến mặt phẳng (SHC)), hay đổi dữ kiện đã cho (ví dụ thay góc 60° giữa SC và (ABCD) bằng góc giữa mặt phẳng (SCD) và mặt đáy)?"
3. "đổi đáy thành tam giác vuông cân tại B" → đổi "tam giác vuông tại $B$, $AB = a$, $AC = 2a$" thành "tam giác vuông cân tại $B$, $AB = a$", kèm chỗ chưa chắc: "Đề xuất này giữ $AB = a$ và bỏ $AC = 2a$…"

### 4.4 Tạo lời giải
1. "Xét tam giác ABC cân tại A có M là trung điểm BC nên AM ⊥ BC, AM là phân giác của góc BAC, do đó góc BAM = 120° / 2 = 60°. … Vậy d(A, (SBC)) = a√2 / 4." (đúng)
2. "…Vì NA = NM = SM / 2 nên tam giác NAM cân tại N, suy ra góc NAM = góc SMA. Ta có tan SMA = SA / AM = 2a / a = 2, nên góc giữa (AHK) và (ABC) bằng arctan 2 ≈ 63,43°." (đúng)
3. Xấu (trước khi sửa lỗi 5) · cùng lượt trên, đề hỏi 4 ý mà ô đáp số chỉ hiện "2a³√3 / 3" (ý cuối).

### 4.5 Đọc đề từ ảnh
1. "Câu 74: Cho hình lăng trụ đứng $ABC.A'B'C'$ có đáy $ABC$ là tam giác vuông, $AB = BC = a$. Biết rằng góc giữa hai mặt phẳng $(ACC')$ và $(AB'C')$ bằng $60^\circ$. Tính thể tích khối chóp $B'.ACC'A'$." (đúng trọn)
2. "Với hệ trục tọa độ $Oxyz$ thích hợp, mặt đất là mặt phẳng $(Oxy)$, … dọc theo đường thẳng $d: \begin{cases} x = 0 \\ y = t \\ z = 20 \end{cases}$ ($t$ là tham số)." (đúng)
3. Xấu · "Già sử tại thời điểm $9h00'$…" (sai dấu, không tô vàng). Dòng bị cắt ở mép trang thì được tô vàng (độ tin 0,45), đúng như mong đợi.

## 5. Chi phí

244 lượt gọi AI thật (trần 400), ghi theo `ai_call_log`: 3.404.994 token vào (gồm cả token đệm), 105.040 token ra, khoảng 2,45 USD theo bảng giá trong cấu hình.
2 lượt trong số đó lỗi (ảnh quá lớn, trước khi sửa). Nhật ký máy chủ không chứa khoá.

## 6. Bốn lỗi còn lại đã sửa (K-GEOUX30)

| Mục ở phần 3 | Cách sửa | Ca tái hiện (AI giả lập) |
|---|---|---|
| 2 · Nhận đề xuất sửa thì mất lời giải | đề trước đó có lời giải mà đề xuất không kèm lời giải (hoặc giáo viên sửa tay) thì tự soạn lại bốn bước cho đề mới; hoàn tác trỏ về sổ lời giải cũ. Đổi lại: bấm "Nhận" chờ lâu hơn và tốn thêm lượt gọi | `LegoChatIT.acceptKeepsASolution`, `createThenEditByChat` |
| 3 · Ảnh cả trang bị cắt ở 2.000 ký tự | đề từ ảnh tối đa 4.000 ký tự (migration V885; gõ tay vẫn 2.000); vượt 4.000 thì có `notice` và "xác nhận chữ" trả 409 kèm lời nhắn | `LegoChatIT.longPageFromImage` |
| 4 · "a." "b." không tách ý | tách khi đứng sau dấu kết câu, trước chữ hoa và có đủ a. rồi b. ("cạnh a. Gọi M" không bị tách) | `PartsTest` |
| 1 · Toạ độ AI tự đặt luôn "Cần xem lại" | máy không tính lại được đáp số từ toạ độ AI nên giữ nhãn và ghi lý do: `machineNote` của màn soát / màn thêm đề (đã hiện sẵn) và trường mới `draft.machineNote` của màn "Soạn đề" | `LegoChatIT.acceptKeepsASolution` |

Xác nhận với AI thật (một lượt qua API): tạo đề, rồi "thêm một ý tính thể tích". Đề xuất không kèm lời giải; sau "Nhận" màn vẫn có lời giải mới, đáp số thêm "d) a³ / 8", `machineNote` đúng lý do. Lỗi 3 và 4 chưa thử lại với AI thật.

Còn lại: màn "Soạn đề" (`app/web`) chưa vẽ `draft.machineNote`; ô "Sửa chữ" của ảnh còn `maxLength=2000`.

## 7. Lỗi phía máy chủ / prompt của RUN-LEGO-R2 (K-GEOUX33)

| Mục | Trạng thái | Ca tái hiện (AI giả lập / tự động) | Thử với AI thật (đạt / số lần) |
|---|---|---|---|
| BUG-LEGO-14 mất lời giải khi soạn lại hỏng | Đã sửa phía máy chủ: giữ bản cũ ở `staleSolution` + cờ, có `refusal`, bấm tạo lại được. `solution` = null nên giao diện hiện tại chưa vẽ bản cũ (việc của FE) | `LegoSaveIT.failedRebuildKeepsTheOldSolution`, `failedRecreateKeepsTheSolution` | Đường soạn lại thành công: 1/1. Đường hỏng không ép được với AI thật |
| BUG-LEGO-16 "chân đường cao ở đỉnh đáy" | Đã sửa (mẫu trong `taxonomy.json`, dùng chung Python và Java) | 23 câu mới trong `query_dev.jsonl` qua `parser-golden`; trước sửa đúng 3/23, sau 23/23; `QUERY-SET` 60 câu không đổi (46/60) | Không gọi AI (luật đọc câu) |
| BUG-LEGO-17 "chóp đều tứ giác" | Đã sửa: luật đọc; Hình / Đáy bắt buộc vào prompt; đề lệch thì hỏi lại một lần, vẫn lệch thì 503 nói rõ | `LegoChatIT.createRejectsWrongBase`, `LegoBriefTest` | 3/3 ra chóp tứ giác đáy vuông |
| "dễ", "thực tế" bị bỏ qua | Đã sửa cho "Tạo mới": dòng Mức độ / Bối cảnh trong lời nhắn + luật trong prompt. Xếp hạng bài gợi ý vẫn KHÔNG dùng mức độ (kho không có nhãn này) | `LegoBriefTest.wishes` | Lều thực tế 2/2 (đề có đơn vị m); lăng trụ "dễ" 2/2 (2 ý, tính trực tiếp; một đề ý b là khối chóp suy từ ý a) |
| BUG-LEGO-18 tự sửa lỗi in | Đã sửa: prompt chép nguyên chữ, trả `suspect`; ô tô vàng + `notice` | `LegoChatIT.ocrKeepsTyposAndDropsAnswerBlank` | Ảnh "bàng" 3/3 giữ chữ và tô; ảnh "của thuộc" 3/3 giữ chữ và tô |
| BUG-LEGO-21 "Điền đáp số:" | Đã sửa: prompt + luật dọn ở máy chủ | cùng ca trên | 3/3 không còn |
| BUG-LEGO-11 "Vẫn lưu bài mới" | Đã sửa: 409 nói đúng lý do, `duplicate.exact`; vẫn không lưu bản thứ hai (một giáo viên, một chữ đề, một bản). FE cần ẩn nút khi `exact` | `LegoSaveIT.exactDuplicateAsksFirst` | Không gọi AI |
| BUG-LEGO-15 quên "Báo sai" | Máy chủ trả `myVerdict` (phiên, chi tiết bài) và `DraftView.maxChars`; FE cần dùng | `LegoSaveIT.thirdTeacherChangesTheLabel` | Không gọi AI |
| "thêm câu tính thể tích" bị hỏi "khối nào" | Không tái hiện, không sửa prompt | | 5/5 ra đề xuất thêm ý |
| Đề dài hơn 2.000 ở "Soạn đề" | Đã sửa: trần dài 4.000 một hằng (`MAX_LONG_CHARS`) cho đề dùng lại / AI tạo; gõ tay vẫn 2.000; migration V886 | `LegoSaveIT.longSavedStatementCanBeReused` | Không gọi AI |
| "Báo sai" khi đã đủ người kiểm | Máy chủ đã cho phép sẵn; thêm ca kiểm (nhãn về gốc, bộ đếm giữ). FE chưa hiện nút | `LegoSaveIT.thirdTeacherChangesTheLabel` | Không gọi AI |

`make verify`: 421 ca đơn vị (1 bỏ qua), 335 ca tích hợp, 0 trượt, mã thoát 0. `make lego-sync` chạy được; do `items/` đang được BA sửa nên nó đổi `final/lop11d4`, `final/lop12d4` (nguồn lời giải), tôi đã trả hai tệp về như cũ rồi sinh lại hai tệp golden. Cần sinh lại golden sau khi BA chốt dữ liệu.
AI thật lượt này: 57 lượt gọi (trần 120), 0 lỗi, 138.887 token vào, 21.469 token ra, khoảng 0,38 USD.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Tạo: số đo lượt chạy AI thật đầu tiên, 10 lỗi đã sửa | (Dev BE) Justin |
| v1.01 | 2026-12-26 | Sửa 4 lỗi còn lại (mục 6); `make verify` 419 ca đơn vị, 330 ca tích hợp đạt | (Dev BE) Justin |
| v1.02 | 2026-12-26 | Mục 7: sửa lỗi phía máy chủ / prompt của RUN-LEGO-R2 (K-GEOUX33) | (Dev BE) Justin |
