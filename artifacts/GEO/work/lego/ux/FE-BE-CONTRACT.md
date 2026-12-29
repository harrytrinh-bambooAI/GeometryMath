# Hợp đồng FE–BE màn "Soạn đề" (FE-4 nối API thật)
Phiên bản: v1.22 · 2026-12-29

Nguồn: `LegoViews.java`, `LegoController.java` (BE-4, commit d65b76b); `app/web/src/features/s2e4/lego/types.ts`, `api.ts`.
Gốc: `/api/v1/teacher/lego` (viết tắt `…`). Kiểu `Session`, `Item`, `SaveResult`, `Duplicate`, `CheckResult` theo `types.ts`.

## 1. Lời gọi

| Phương thức (FE) | Đường dẫn | Request | Response | BE đã có? |
|---|---|---|---|---|
| `open` | `POST …/sessions` | `{}` | `Session` | Có |
| `openFromImage` | `POST …/sessions` (sau `/confirm-text`) | `{draftId}` | `Session` (`phase = chinh-de`, có cả `draft` và `suggestions`) | Có |
| `send` | `POST …/sessions/{id}/messages` | `{text}` | `Session` | Có |
| `setLayers` | `PUT …/sessions/{id}/layers` | `{layers:{facet:code}}` | `Session` | Có |
| `item` / `solveItem` | `GET …/items/{code}` / `POST …/items/{code}/solve` | `{}` | `Item` | Có |
| `use` / `create` | `POST …/sessions/{id}/use` / `create` | `{itemCode}` / `{}` | `Session` | Có |
| `accept` / `reject` / `undo` / `discard` / `solveDraft` | `POST …/sessions/{id}/accept` / `reject` / `undo` / `discard` / `solve` | `{after?}` hoặc `{}` | `Session` | Có |
| `save` | `POST …/sessions/{id}/save` | `{layers:{facet:code}, force?}` | `Session` có `saved` hoặc `duplicate` | **Chưa (BE-5)** |
| `check` | `POST …/solutions/check` | `{itemCode, verdict}` hoặc `{docId, verdict}` | `{source, confirmed, threshold}` | **Chưa (BE-5)** |
| ảnh | `POST /problem-drafts`, `PUT …/{id}/image`, `GET/PUT …/{id}`, `/confirm-text` | như màn Thêm đề | `DraftView` | Có |

## 2. BE-5 cần giữ
1. `save` trả cả `Session`, **kèm `draft`** (màn vẽ lại đề từ `draft`); lưu xong thì `saved` khác null, trùng thì `duplicate` khác null và chưa lưu gì.
2. `layers` của `save`: facet nhiều mã (E) nối bằng ",", như `PUT /layers`. FE chưa gửi `newNodes`.
3. `duplicate.code` phải là mã mà `POST /use` nhận: nút "Dùng bài đã có" gọi `use(duplicate.code)`. Bài trùng là bài riêng đã chốt thì `/use` hiện trả 404.
4. `check`: FE gửi `docId` khi tham chiếu là UUID. Ở bản nháp chưa lưu, UUID đó là `draft.id` (không phải id tài liệu); thẻ đã lưu gửi `saved.docId`. BE nhận cả hai.
5. `saved.form.name` là các phần nối bằng " · "; `status` = `moi-cho-soat` thì màn hiện "Mới, chờ soát".

## 3. Chỗ FE đổi cho khớp BE-4 (`save` / `check` giữ nguyên kiểu)
- `LegoClient.temp` bỏ (không còn dữ liệu tạm).
- Phiên từ ảnh có sẵn `draft`: màn bày bản nháp và bài tương tự bên dưới.
- Đề xuất không có kết quả máy kiểm: khung trước / sau luôn ghi "Máy chưa kiểm".
- "Sửa chữ" nháp ảnh gửi `PUT {cells}` (ô đầu là cả đề, ô sau rỗng), vì `PUT {statement}` giữ cờ chưa chắc và `/confirm-text` trả 409.
- `Item.choices` (bài trắc nghiệm) hiện dưới đề.

## 4. Trường mới sau RUN-LEGO-R2 (K-GEOUX33) · việc của FE

| Trường | Ở đâu | Ý nghĩa | FE cần làm |
|---|---|---|---|
| `draft.solutionStale`, `draft.staleSolution`, `draft.staleAnswer` | `Session.draft` | Đề đã đổi mà chưa soạn lại được lời giải. `solution` = `answer` = null (nên nút "Tạo lời giải với AI" hiện, "Chốt đề" mờ); bản của đề cũ nằm ở hai trường `stale*`; `machineNote` = "Lời giải chưa cập nhật theo đề mới"; lượt `accept` có thêm `refusal` | Vẽ lời giải cũ (chỉ đọc, không có nút kiểm) kèm nhãn "chưa cập nhật theo đề mới" |
| `myVerdict` (`dung` / `sai` / null) | `Session.draft`, `Item` | Lượt kiểm của chính giáo viên cho đúng bản đang xem | Khoá nút tương ứng, hiện "Đã ghi báo sai" sau khi tải lại |
| `maxChars` | `DraftView` | Trần ký tự của đề (2000 hoặc 4000) | Bỏ hằng 4.000 chép tay |
| `cells[].suspect` | `DraftView` | Chỗ AI nghi đề in lỗi; chữ giữ nguyên, ô `state = unsure`; `notice` liệt kê | Không bắt buộc: `notice` và ô vàng đã hiện sẵn |
| `duplicate.exact` | `Session` | true = trùng y hệt, không lưu thêm được; gửi `force` thì 409 kèm lời nhắn | Ẩn nút "Vẫn lưu bài mới" khi true |

`create` có thể trả 503 "AI đã ra đề hai lần vẫn sai điều kiện (…)": hiện nguyên câu, cho bấm lại.
"Báo sai" máy chủ luôn nhận, kể cả khi đã đủ số giáo viên kiểm (nhãn về `ai` / `nguon`, `confirmed` giữ các lượt đúng): FE vẫn hiện nút khi `solutionSource = nguoi-dung`.

## 5. Trường mới sau RUN-LEGO-R3 (K-GEOUX39) · việc của FE

| Trường | Ở đâu | Ý nghĩa | FE cần làm |
|---|---|---|---|
| `catalogItems` (số, luôn có) | `Session` | Tổng số bài của kho gợi ý được (nay 3057), có ngay từ lúc mở phiên | Hiện "Kho hiện có N bài" |
| `suggestionNote` (chuỗi / null) | `Session` | Điều giáo viên nói mà danh sách gợi ý chưa đáp ứng: mức độ (kho chưa lọc được), bối cảnh thực tế (chỉ xếp lên đầu, hoặc không có bài nào) | Khác null thì hiện nguyên câu ngay trên danh sách bài gợi ý. Câu trả lời trong trao đổi không nhắc lại |
| `reported` (true / false, luôn có) | `Item`, `Session.draft`, kết quả `/solutions/check` | Đang có ít nhất một giáo viên (kể cả người khác, chưa đủ ngưỡng, khác trường) báo bản lời giải này sai; người báo đổi sang "đúng" thì hết. Chưa có lời giải thì false (BUG-LEGO-23) | true thì hiện "Có thầy cô báo sai, cần kiểm lại", không hiện nhãn "đã được kiểm" dù `confirmed >= threshold` |

## 6. Cờ tính năng và chế độ AI cho toàn giao diện (K-GEODEMO4) · việc của FE

`GET /api/v1/account/features` · mọi vai đã đăng nhập (chưa đăng nhập: 401; cổng riêng tư không chặn). Gọi một lần sau đăng nhập; giá trị chỉ đổi khi máy chủ khởi động lại.

```json
{"gradingEnabled": false, "aiGradingEnabled": false, "aiMode": "mock"}
```

| Trường | Ý nghĩa | FE cần làm |
|---|---|---|
| `gradingEnabled` (true / false) | Cờ `s5.grading.enabled`: Rubric, Bài chấm, Hàng chờ, Nộp bài, Kết quả | false thì khoá / gắn nhãn các mục đó, không gọi API của chúng (404) |
| `aiGradingEnabled` (true / false) | Cờ `s5.ai-grading.enabled`: AI đề xuất điểm (giá trị thô của cờ) | Chỉ hiện khi cả `gradingEnabled` và `aiGradingEnabled` là true |
| `aiMode` (`"mock"` / `"real"`) | AI giả lập hay AI thật, áp cho mọi chỗ dùng AI | `"mock"` thì hiện nhãn "đang dùng AI giả lập" ở mọi chỗ dùng AI |

Kèm theo: dòng báo khi nhập tệp đổi thành "Phần lý thuyết hiện chưa được hỗ trợ" (FE: `features/s2e4/logic.ts` `MSG.theory`; e2e: `tests/s2e4/s2e4.ts`).

## 7. Gỡ cảnh báo "Có thầy cô báo sai" và bộ đếm (K-GEODEMO6) · thay nghĩa ở §4, §5

Không thêm, không đổi tên trường. Đổi nghĩa:

| Trường | Nghĩa mới |
|---|---|
| `confirmed` | Số lượt "đúng" SAU lần báo sai gần nhất của đúng bản đang xem, không vượt `threshold` (BUG-LEGO-28). Vừa báo sai thì về 0 |
| `reported` | true khi đã có người báo sai và `confirmed < threshold`. Đủ ngưỡng thì false, nhãn về `nguoi-dung`. Người báo đổi sang "đúng" không tự gỡ cờ, chỉ tính là một lượt "đúng" |
| `myVerdict` | null nếu lượt đó thuộc vòng trước ("đúng" trước lần báo sai gần nhất, hoặc "sai" đã được gỡ): người đó bấm được lại |

Lời giải đổi chữ (sửa / soạn lại) là bản mới: đếm từ 0, `reported` = false. Lịch sử báo sai vẫn lưu ở máy chủ. Việc của FE: không phải sửa gì.

## 8. Danh sách gợi ý: "bài khác" và lời phủ định (K-GEODEMO6)

Không thêm trường. Giáo viên gõ cả câu "bài khác" / "xem thêm" trong ô trao đổi thì `suggestions` là 12 bài kế (hết thì quay lại đầu); câu trả lời trong trao đổi nhắc cách này khi còn hơn 12 bài khớp. `matched` vẫn đếm cả danh sách. Thẻ nào đổi thật (gõ hay `PUT …/layers`) thì danh sách mới bắt đầu lại từ 12 bài đầu; không đổi thẻ nào thì giữ trang (PO-118 điểm 5). "Không cần / đừng ra bài thực tế" thì bài thực tế xếp sau cùng trong bậc. Việc của FE: không phải sửa; nút "Xem thêm" (gửi tin "bài khác") là tuỳ chọn về sau.

## 9. Phủ định dạng câu hỏi và điều chưa lọc được (v1.06, BUG-LEGO-30)

Không thêm trường; chỉ `suggestionNote` có thêm câu và thứ tự `suggestions` đổi.

| Giáo viên nói không muốn (hoặc muốn) | Máy chủ làm | `suggestionNote` |
|---|---|---|
| Dạng câu (trắc nghiệm, tự luận, trả lời ngắn, đúng/sai), hình vẽ, toạ độ Oxyz, bối cảnh thực tế | Cùng bậc: bài loại bị loại xếp sau cùng, bài loại được xin xếp trước | Chỉ khi trang đang xem vẫn còn bài loại bị loại, hoặc loại được xin không có / không đủ |
| Mức độ ("đừng ra câu khó") | Không xếp được (kho không có nhãn) | "Kho chưa lọc được theo mức độ (không khó), …" |
| Hình, đáy, đại lượng (góc, thể tích…), điểm phụ, vẽ thêm, số đo, tham số, làm tròn, hướng giải | Không lọc bỏ; chỉ không coi là điều kiện muốn | "Kho chưa lọc bỏ được theo «không hỏi góc», …" |

"Trắc nghiệm" hiểu là loại bốn phương án (`TN`); đúng/sai và trả lời ngắn tính riêng. Việc của FE: không phải sửa (đã hiện nguyên câu `suggestionNote`).

## 10. Lời giải chia bước có nhãn nguồn (SOL-S1, K-GEOSOL57) · việc của FE

Không thêm lời gọi. `GET /api/v1/teacher/lego/items/{code}` (và `POST …/items/{code}/solve`) thêm trường; trường cũ giữ tên. Không có giá trị là `null`.

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `versionKey` | string / null | null = chuỗi cũ. Đổi chữ, nhãn hoặc kết quả thì đổi |
| `solutionOrigin` | `source` / `ai` / `mixed` / null | null = chuỗi cũ: một khối, không thẻ từng bước (BR-S1-06) |
| `sourcePage` | int / null | có khi có nội dung `source`; đầu khối ghép với `source` (nhãn nguồn của đề) |
| `solutionParts` | mảng / null | `[{part, steps[], result, answerMatch, answer}]`; `part` = `""` cho bài một ý |
| `solutionParts[].steps[]` | `{sid, origin, text, flagged}` | `origin` = `source` / `ai`; `flagged` luôn `false` đến S3 |
| `solutionParts[].result` | `{origin, value, text, flagged}` / null | null: khi có cờ `de-thieu-du-kien` / `can-hinh` / `khong-giai-duoc` (kể cả khi dữ liệu ghi `value`), hoặc ý không có bước. `value` có thể `null` khi `de-mau-thuan` / `nhieu-dap-an` (các giá trị ở `text`) |
| `steps` = `[]` | | tài liệu không giải ý này và chưa có bản AI: hiện "Tài liệu không giải ý này" |
| `answerMatch`, `answer` (theo ý) | null | S2 |
| `flag` | string / null | cờ của lời giải (chữ hiện thuộc S2) |
| `problemReported`, `myReports` | `false`, `[]` | S3 |

`solution` = chữ các bước ghép bằng xuống dòng (bài nhiều ý: `a) ` ở bước đầu mỗi ý). `solutionSource`: `nguon` chỉ khi mọi bước và kết quả là `source`; `ai` khi có bất kỳ phần AI; `nguoi-dung` như cũ (đủ lượt kiểm trên đúng `versionKey`). `POST …/solutions/check` giữ nguyên; bản nháp "Dùng bài" còn nguyên chữ thì chung lượt kiểm và cờ báo sai với bài kho.

Thẻ gợi ý `Suggestion.solutionSource`: `nguon` khi mọi bước và kết quả là `source` (bài chưa có lời giải chia bước: như cũ), còn lại `null`.

Ví dụ (rút gọn):
```json
{"code":"lop11c7-ttsv-p15-vd16","solutionSource":"nguon","solutionOrigin":"source","sourcePage":15,
 "source":"… trang 15, Ví dụ 16","versionKey":"9f2c…","confirmed":0,"threshold":3,"reported":false,
 "solution":"bước 1\nbước 2",
 "solutionParts":[{"part":"",
   "steps":[{"sid":"s1","origin":"source","text":"bước 1","flagged":false},
            {"sid":"s2","origin":"source","text":"bước 2","flagged":false}],
   "result":{"origin":"source","value":"C","text":"…","flagged":false},
   "answerMatch":null,"answer":null}],
 "flag":null,"problemReported":false,"myReports":[]}
```

## 11. So khớp đáp án của đề và cảnh báo (SOL-S2, K-GEOSOL90) · việc của FE

Không thêm lời gọi. `GET /api/v1/teacher/lego/items/{code}` (và `…/solve`): §10 giữ nguyên tên trường; `solutionParts[].answerMatch` / `.answer` nay có giá trị, mỗi ý thêm `aiChangedAnswer`, `Item` thêm `warnings`. Học sinh vẫn 403. Trạng thái tính lúc nạp (`make lego-import`) bằng đúng hàm của `check_solutions.py`.

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `solutionParts[].answerMatch` | `khop` / `lech` / `khong-co-dap-an-nguon` / `tl-khong-so-may` / `khong-chuan-hoa-duoc` / null | theo từng ý. null khi `flag` thuộc `de-thieu-du-kien` / `can-hinh` / `khong-giai-duoc` |
| `solutionParts[].answer` | string / null | đáp án CỦA ĐỀ cho ý đó: TN `A`–`D`; đúng/sai `Đ` / `S` (một chữ); TLN chuỗi như đề ghi (`0,58`). null khi tự luận, đề không có đáp án, hoặc `answerMatch` = null |
| `solutionParts[].result.value` | string / null | đáp án CỦA LỜI GIẢI (trường sẵn có). Câu "Lời giải: X · Đề: Y" = `result.value` · `answer`; `result.origin` (`ai` / `source`) chọn câu chữ khi `lech` |
| `warnings` | string[] ở mức BÀI (luôn có, có thể rỗng; hiện một lần cho cả bài) | `nghi-dap-an-nguon-sai` / `nhieu-dap-an` / `de-mau-thuan` / `phu-thuoc-lam-tron`. Mỗi mã một dòng, không đổi trạng thái |
| `solutionParts[].aiChangedAnswer` | boolean (luôn có) | PO-102, PO-106: AI đã đổi đáp án ý này sau khi xem đáp án của đề. Chỉ true ở ý `khop` (không tách được theo ý thì true ở mọi ý `khop` của bài). true: thay câu "Khớp" bằng câu cảnh báo PO-102. Không có giá trị đáp án cũ |
| `flag` | string / null | (§10) với ba cờ chặn đây là LÝ DO hiện ở chỗ đáp số (BR-S2-03), `result` = null |

Chữ (BR-S2-03, BR-S2-04): `de-thieu-du-kien` "Đề thiếu dữ kiện, chưa ra được đáp số"; `can-hinh` "Đề cần hình vẽ, chưa ra được đáp số"; `khong-giai-duoc` "Chưa giải được bài này"; `nghi-dap-an-nguon-sai` "Nghi đáp án của đề sai"; `nhieu-dap-an` "Đề có thể có nhiều đáp án"; `de-mau-thuan` "Đề tự mâu thuẫn"; `phu-thuoc-lam-tron` "Đáp án tuỳ cách làm tròn". `solutionParts` = null (chuỗi cũ, bản nháp): "Chưa so bằng máy".

Ví dụ (rút gọn) — một ý khớp:
```json
{"flag":null,"warnings":[],
 "solutionParts":[{"part":"","steps":[…],"result":{"origin":"ai","value":"C","text":"…","flagged":false},
                   "answerMatch":"khop","answer":"C","aiChangedAnswer":false}]}
```
Một ý lệch (đúng/sai, ý b):
```json
{"flag":"nghi-dap-an-nguon-sai","warnings":["nghi-dap-an-nguon-sai"],
 "solutionParts":[{"part":"b","steps":[…],"result":{"origin":"ai","value":"Đ","text":"…","flagged":false},
                   "answerMatch":"lech","answer":"S","aiChangedAnswer":false}]}
```
Bài cờ chặn:
```json
{"flag":"can-hinh","warnings":[],
 "solutionParts":[{"part":"","steps":[…],"result":null,"answerMatch":null,"answer":null,"aiChangedAnswer":false}]}
```

## 12. Đáp án in trong tài liệu (PO-107, K-GEOSOL94)

`GET /api/v1/teacher/lego/items/{code}` (và `…/solve`), chỉ bài trong kho. Học sinh 403; bản đã lưu: `null` / `false`; bản nháp và màn học sinh không có.

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `answerPrinted` | string / null | mức bài: đáp án in trong tài liệu, khi đáp án đang dùng là đáp án tính lại. Nguồn `solfix/ANSWER-PRINTED.jsonl` |
| `solutionParts[].answerRevised` | boolean (luôn có) | ý này đã đổi đáp án theo tính lại (không phụ thuộc cờ cảnh báo) |

```json
{"code":"lop11-056","answerPrinted":"a) chứng minh; b) $\\dfrac{8a\\sqrt2}{33}$",
 "solutionParts":[{"part":"a","answerRevised":false,"…":"…"},{"part":"b","answerRevised":true,"…":"…"}]}
```

## 13. Tag lớp của bài (PO-110, K-GEOSOL106)

Hai trường ở **mức bài**, luôn có (không `null`), chỉ màn giáo viên. Nguồn `grade/GRADE.jsonl`; `basis`, `sure` không ra API; cột `grade` cũ không dùng. FE coi là trường tuỳ chọn.

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `grades` | number[] | tăng dần, không lặp, giá trị trong 10 / 11 / 12. Chưa có tag, hoặc bài tự lưu (`Kho của tôi`): `[]` |
| `gradesLegacy` | boolean | `true`: chữ "chương trình cũ". Chưa có tag: `false` |

Có ở:
- `GET …/items/{code}` (và `POST …/items/{code}/solve`): gốc đối tượng `Item`.
- Mọi lời gọi trả `Session`: từng phần tử của `suggestions[]`. `draft` không có hai trường này: đầu khối đề đọc từ `Item` / thẻ gợi ý.

```json
{"code":"cd6-ct85-1","grades":[11],"gradesLegacy":false,"…":"…"}
{"suggestions":[{"code":"…","tier":1,"tierLabel":"…","stem":"…","parts":[],"solutionSource":null,"grades":[12],"gradesLegacy":true}]}
```

## 14. Lớp lọc `G` và dấu "AI soạn 100%" (PO-110, PO-111, K-GEOSOL112) · việc của FE

FE coi mọi trường dưới đây là tuỳ chọn. Màn giáo viên.

### 14.1 Lớp lọc trong `Session`

- Thẻ: `layers` có thêm một phần tử `facet: "G"`, đứng cuối, đi như mọi thẻ khác. Đổi / bỏ bằng `PUT …/layers` (gửi đủ các thẻ như hiện nay; không gửi `G` = bỏ lọc). `POST …/save` gửi kèm `G` hay không đều được (máy chủ bỏ qua).

```json
{"facet":"G","code":"G.11","name":"Lớp 11","by":"luat","choices":[{"code":"G.11","name":"Lớp 11"},{"code":"G.12","name":"Lớp 12"}]}
```

- `gradeOptions`: hai nút ở hàng riêng cạnh lựa chọn bước tiếp. `[]` khi đã có thẻ `G` hoặc chưa bắt đầu; lớp không có bài nào thì không có nút. Bấm = `PUT …/layers` với các thẻ đang có + `"G":"G.11"`. Không tính vào 4 câu hỏi.

```json
{"gradeOptions":[{"code":"G.11","name":"Lớp 11","items":128},{"code":"G.12","name":"Lớp 12","items":40}]}
```

- `gradeEmpty`: `null`, hoặc trạng thái 0 bài khi đang lọc lớp (`suggestions` = `[]`, thẻ `G` vẫn còn). Câu chữ lấy từ `message`; ba nút theo `actions`, đúng thứ tự.

```json
{"gradeEmpty":{"grade":11,"message":"Chưa có bài lớp 11 khớp các điều kiện này.","actions":["bo-loc-lop","doi-dieu-kien","tao-moi"]}}
```

| `actions` | Nhãn nút | FE làm |
|---|---|---|
| `bo-loc-lop` | "Bỏ lọc lớp" | `PUT …/layers` không gửi `G` |
| `doi-dieu-kien` | "Đổi điều kiện" | đưa con trỏ về ô trao đổi (không gọi API) |
| `tao-moi` | "Tạo mới với AI" | `POST …/create` như nút hiện có (lớp đã chọn tự đi kèm). Không có trong `actions` khi là bài toạ độ Oxyz |

- **`gradeNotice`** (trường mới của `Session`, `string | null`): câu báo về lớp của LƯỢT VỪA GỬI. Chỉ có ở phản hồi của `POST …/sessions/{id}/messages` khi phiên chưa có bản nháp; `GET`, `PUT …/layers` và mọi lượt khác là `null`. `gradeNotice` khác `null` thì FE: không hiện thẻ "Tôi chưa nhận ra hình nào", bày câu này ra ngoài khối đang gấp ở màn hẹp; không so chữ tin nhắn.

| Lượt gõ | `gradeNotice` | Tin trợ lý cuối |
|---|---|---|
| nói "lớp 10" | "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11." | đúng câu đó |
| nêu cả 11 và 12 ("lớp 11 và 12", "lớp 11 với 12") | "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." | câu đó, rồi câu hỏi / câu trả lời kế |
| chỉ bỏ / loại lớp mà sau lượt đó không có thẻ nào (ví dụ phiên mới gõ "bỏ lọc lớp") | câu hỏi về hình | đúng câu đó |

```json
{"gradeNotice":"Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.","layers":[],"next":{"facet":"H","question":"…","options":[]}}
```

- "lớp 10": không có thẻ lớp; các thẻ (kể cả hành động), danh sách gợi ý, thứ tự và trang đang xem giữ nguyên, không hỏi AI. Câu chỉ nói lớp 10 kèm chữ đệm ("tìm bài lớp 10", "bài tập lớp 10", "hình học lớp 10", "đề thi lớp 10", "không lấy bài lớp 10") xử lý y như "lớp 10" (PO-118 điểm 4). Câu chỉ nói lớp (bất kỳ lớp nào) không đổi thẻ nào ngoài `G`.
- Bỏ lọc và phủ định lớp (PO-116 điểm 1, PO-118 điểm 1-3; "lớp / toán / khối", có hoặc không dấu):
  - **Bỏ lọc** (gỡ thẻ `G`): "bỏ / thôi / không / đừng / không cần lọc lớp [N]" ở BẤT KỲ vị trí nào trong câu, phần còn lại hiểu như thường; "bỏ lớp N" không có từ đệm; "bỏ lớp" trần chỉ khi "lớp" ở cuối câu, trước dấu câu, hoặc trước "đi / nhé".
  - **Loại lớp N** (lọc lớp còn lại): "không lấy, không cần, không muốn, không phải, đừng lấy, loại, bỏ, tránh, trừ, ngoại trừ" + tối đa ba cụm đệm ("lấy, chọn, các, những, bài, bài tập, đề, đề thi, câu, câu hỏi, là") + "lớp N". Loại cả 11 và 12 thì không lọc; loại lớp 10 thì không đổi gì. Vừa loại vừa nêu lớp kia thì theo lớp được nêu ("không lấy lớp 12, lớp 11 thôi" → `G.11`).
  - Không phải phủ định: "loại" sau "các, những, mấy, một, phân, thể, dạng"; không dấu "bo de / bo cau hoi / bo bai tap" (hiểu là "bộ đề…").
  - PO-120: gõ không dấu "bo de / bo cau hoi / bo bai tap lop N" hiểu là "bộ …" nên LỌC lớp N.
  - PO-120: "loại bỏ lớp N" là LOẠI lớp N.
  - Không dấu: "tru" sau "lang, khoi, hinh, mat" là trụ, chỗ khác là "trừ" ("tru lop 12" → `G.11`).
  - "không lấy bài lớp 12" → `G.11`; "trừ lớp 11" → `G.12`; "không phải lớp 11 mà lớp 12" → `G.12`; "bỏ lọc lớp 11" → không có `G`.
  - "không lấy bài lớp 12" → `G.11`; "trừ lớp 11" → `G.12`; "không phải lớp 11 mà lớp 12" → `G.12`; "bỏ lọc lớp 11" → không có `G`.
- "lớp 11 và 12", "lớp 11 với / đến / tới / lẫn / + 12": nêu cả hai lớp, thẻ `G` bị bỏ.
- Số đếm sau "khối" không phải lớp: "khối 12 mặt / cạnh / đỉnh / lít". Ngoại lệ vẫn là lớp 12: "khối 12 mặt cầu / mặt nón / mặt trụ / mặt phẳng" (cũng vậy với "mặt đáy", "mặt bên") (PO-117).
- Bấm nút lớp hoặc "Bỏ lọc lớp" không tính là trả lời câu đang hỏi: `next` còn nguyên câu hỏi đó.
- `gradeOptions[].items`: đếm trên cùng tập với danh sách gợi ý, gồm bài kho VÀ bài thầy cô tự lưu; nút có mặt khi bấm vào ra ít nhất 1 bài.
- Đề "Tạo mới với AI" có lớp khác lớp đang lọc (máy tính được lớp và không có lớp N): `messages` có thêm một tin trợ lý thường "Đề vừa tạo được xếp lớp M, không phải lớp N đang lọc. Thầy cô kiểm lại trước khi dùng." FE không làm gì thêm. **Mã theo luật này từ K-GEOSOL127.**

### 14.2 `aiComposed`

`Draft.aiComposed` (`session.draft`) và `Item.aiComposed` (`GET …/items/{code}`): boolean, luôn có. `true` thì đầu khối lời giải ghi "AI soạn 100%" (thay dòng "AI soạn"); `false` theo các dòng hiện nay. FE không tự suy. `Suggestion` không có trường này.

```json
{"draft":{"id":"…","stem":"…","solution":"…","solutionSource":"ai","aiComposed":true}}
{"code":"gv-…","solutionSource":"ai","grades":[11],"gradesLegacy":false,"aiComposed":false}
```

`true` chỉ khi máy chủ chứng minh được đề, đáp án, lời giải của bản đang hiện đều là nguyên bản AI (PO-111, PO-114 điểm 1, PO-115 điểm 2, PO-116 điểm 5); không chứng minh được thì `false`. **Mã theo luật này từ K-GEOSOL127.**

- Đề do "Tạo mới với AI" sinh ra, lời giải và đáp số do AI sinh, chưa ai sửa tay: `true`.
- Nhận NGUYÊN VĂN đề xuất chỉnh đề do AI viết: giữ giá trị trước đó (đang `true` vẫn `true`, đang `false` không thành `true`).
- Đổi đáp số, hoặc thầy cô sửa chữ đề xuất rồi mới nhận: `false`. Đề mới nằm trọn trong chữ thầy cô đã gõ ở phiên (tin nhắn, ghi chú, chữ sửa tay lúc nhận) cũng `false`, kể cả nhận nguyên văn (PO-118 điểm 8).
- Hoàn tác: cờ đi theo bản đang hiện; về lại đúng bản AI nguyên bản thì `true` (kể cả sau khi đã sửa tay đề). Hoàn tác đổi đáp số trả `draft.answer` về số trước (màn và lúc chốt) nhưng cờ vẫn `false`. "Tạo mới" lại đúng đề đã đổi đáp số: lượt giải mới chạy được thì đáp số là của AI và `true`; lượt giải hỏng, còn giữ số thầy cô thì `false` (PO-118 điểm 6).
- Thầy cô gõ / dán đề vào ô trao đổi mà AI trả lại đúng chữ đó (bỏ khác biệt khoảng trắng, hoa thường, dấu chấm cuối): `false` ở cả bản nháp và bản chốt.
- Bài kho chung, đề gõ tay, đề từ ảnh, bản chốt trước đợt này: `false`.

### 14.3 Lớp của bài tự lưu (đổi nghĩa §13)

Bài "Kho của tôi" (`gv-…`) nay có `grades` / `gradesLegacy` do máy chủ tính từ nhãn của bài theo `GRADE-MAP.json`; không tính được thì `[]`. Bản lưu có chữ đề trùng một bài kho (bỏ khác biệt khoảng trắng) thì lấy `grades` / `gradesLegacy` của bài kho đó, áp cả bản đã lưu trước đây (PO-116 điểm 4).

### 14.4 Nguồn lời giải (PO-115 điểm 6)

`solutionSource` (bài, thẻ gợi ý, bản nháp) và `solutionLabel` (kết quả lưu) theo nguồn của các bước đang hiện: mọi bước và kết quả của tài liệu thì `nguon`; toàn AI hoặc trộn thì `ai` (thẻ gợi ý trả đúng như vậy từ K-GEOSOL131; trước đó trả `null`). Chỉ khi bài chưa có bước mới theo nhãn thô của kho (không có nhãn thì `null`). Thứ tự gợi ý trong cùng bậc cũng theo nguồn này. Không đổi hình dạng trường.

**Bản lưu `gv-…` (v1.20, PO-120 điểm 4, CR-S4-28):** `Item.solutionOrigin` không còn luôn `null`. Bản lưu còn giữ đúng lời giải chia bước của bài kho gốc (bỏ khác biệt khoảng trắng) thì mang `source` / `mixed` / `ai` theo bài đó; đã sửa lời giải thì `null` (theo `solutionSource` như trước). `sourcePage`, `solutionParts` vẫn `null`; `source` vẫn là "Đề thầy cô đã lưu". **FE cần sửa:** `solutionHead` đang ghép `source` vào đầu khối ("Từ tài liệu: Đề thầy cô đã lưu"), AC-S4-107 đòi "Từ tài liệu · có bước AI bổ sung".

### 14.5 Hai trường mới của bản nháp `session.draft` (PO-118 điểm 11, 13; K-GEOSOL131)

Cả hai cùng đối tượng với `aiComposed`, luôn có mặt trong phản hồi (có thể `null`). FE coi là tuỳ chọn. **Mã đã trả hai trường này (K-GEOSOL131).**

**`solutionOrigin`: `"source" | "mixed" | "ai" | null`** · nguồn theo từng bước của lời giải đang hiện ở `draft.solution`.

| Giá trị | Nghĩa | Đầu khối bản nháp |
|---|---|---|
| `source` | mọi bước lấy từ tài liệu | "Từ tài liệu" |
| `mixed` | có bước tài liệu và có bước AI bổ sung | "Từ tài liệu · có bước AI bổ sung" |
| `ai` | mọi bước do AI viết | "AI soạn" (`aiComposed` = `true` thì "AI soạn 100%" như §14.2) |
| `null` | chưa có lời giải cho chữ đề này | theo các dòng hiện nay |

- `solutionSource` giữ nguyên nghĩa và giá trị (`mixed` vẫn là `ai` ở trường đó); trường mới chỉ để chọn đúng chữ. Bản nháp không kèm tên tài liệu, số trang.
- "Dùng bài" lấy giá trị theo các bước của bài kho (ví dụ `lop11-056` → `mixed`); lời giải AI soạn hoặc soạn lại → `ai`.

```json
{"draft":{"id":"…","solution":"…","solutionSource":"ai","solutionOrigin":"mixed","aiComposed":false}}
```

**`gradeWarning`: `string | null`** · cả câu do máy chủ soạn, FE hiện nguyên văn (màu cảnh báo, dưới tiêu đề thẻ bản nháp, trên chữ đề, mọi cỡ màn):

"Đề vừa tạo được xếp lớp M, không phải lớp N đang lọc. Thầy cô kiểm lại trước khi dùng."

- Chỉ cho bản nháp "Tạo mới với AI". Tính lại mỗi lần xem theo chữ đề đang hiện và thẻ `G` đang lọc, nên còn sau khi tải lại trang.
- `null` khi: không có thẻ `G`; lớp của đề có lớp đang lọc; máy không tính được lớp; bỏ bản nháp.
- Tin trợ lý cùng câu trong `messages` giữ nguyên như §14.1.

```json
{"draft":{"id":"…","gradeWarning":"Đề vừa tạo được xếp lớp 12, không phải lớp 11 đang lọc. Thầy cô kiểm lại trước khi dùng."}}
```

### 14.6 Nạp kho tag lớp (PO-118 điểm 14; vận hành, màn không đổi)

`make lego-import` không gỡ lớp của bài chỉ vì `grade/GRADE.jsonl` thiếu dòng: bài đang có lớp mà tệp không nhắc tới thì giữ lớp cũ, báo số bài, thoát mã 1. Bài có dòng thì cập nhật theo dòng (kể cả dòng `grades: []`). Bài không còn trong kho thì gỡ lớp. Tệp vắng / rỗng: từ chối như trước.

### 14.7 Dòng báo đề gốc có hình: `figureNotice` (PO-119 điểm 1; K-GEOSOL137) · việc của FE

**`figureNotice: string | null`** · cả câu do máy chủ soạn, FE hiện nguyên văn, ngay trên chữ đề, mọi cỡ màn, không gấp, không nằm trong "Trao đổi":

"Đề gốc có hình vẽ; app chưa hiện hình của tài liệu."

| Màn đọc ở | Có câu khi | `null` khi |
|---|---|---|
| `Item.figureNotice` (`GET …/items/{code}`, `POST …/items/{code}/solve`) · khi mở bài | bài kho có `has_figure` = true | bài kho không có cờ; bài thầy cô tự lưu (nợ NỢ-SOL-S4-04) |
| `session.draft.figureNotice` (cạnh `gradeWarning`) · trên bản nháp | bản nháp "Dùng bài" của bài có cờ và chữ đề đang hiện còn đúng chữ đề của bài kho (bỏ qua khác biệt khoảng trắng) | đề đã sửa hoặc đã nhận đề AI viết lại; "Tạo mới với AI"; đề dán / từ ảnh; bài tự lưu |

- Trên bản nháp tính lại mỗi lần xem: hoàn tác về đúng chữ đề gốc thì câu hiện lại; còn sau khi tải lại trang.
- Trường luôn có mặt (có thể `null`); FE coi là tuỳ chọn. Thẻ gợi ý trong `suggestions` không có trường này. Không trả ảnh hay đường dẫn ảnh.

```json
{"code":"bs2-63","stem":"Hình đa diện trong hình vẽ có bao nhiêu mặt?","figureNotice":"Đề gốc có hình vẽ; app chưa hiện hình của tài liệu."}
{"draft":{"id":"…","gradeWarning":null,"figureNotice":"Đề gốc có hình vẽ; app chưa hiện hình của tài liệu."}}
{"code":"lop11-056","figureNotice":null}
```

### 14.8 Cờ của bài gốc trên bản nháp, lỗi 409 mới của chốt, trạng thái kiểm của bản nháp (v1.21, PO-125; K-GEOSOL163)

**`session.draft` thêm ba trường** (PO-125 điểm 1; cùng tên, cùng nghĩa, cùng cách tính như `Item` ở "Tìm đề"): `flag` (string / null, cờ của lời giải, gồm cả cờ chặn như `de-thieu-du-kien`), `warnings` (mảng mã cờ cảnh báo / null), `answerPrinted` (string / null). Trả đúng giá trị của bài kho khi bản nháp "Dùng bài" còn đúng chữ đề bài đó (bỏ khác biệt khoảng trắng, cùng luật `figureNotice`); bài không có cờ thì `flag` = null, `warnings` = `[]`. Đã sửa chữ đề, bài gốc bị gỡ, nháp "Tạo mới" hoặc từ bản lưu `gv-…`: cả ba `null`.

**`POST …/sessions/{id}/save` thêm một lỗi 409** (PO-125 điểm 2): máy định trả bản lưu cũ mà đáp số hoặc chữ lời giải của bản nháp khác bản đó thì không chốt, `message` = "Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở "Tìm đề" vẫn giữ đáp số và lời giải cũ; dòng "Đề ghi" ở "Soát lời giải" có thể đã đổi, thầy cô kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt." Đường "Dùng bài" lại bài kho (`duplicate`, hoặc 409 đề trùng khi `force`) không đổi. "Đề ghi" ở "Soát lời giải" của bản cũ đã đổi từ lúc nhận đề xuất (nợ BUG-S4-13).

**`draft.machine`** (PO-125 điểm 6): bản nháp mở từ bản lưu `gv-…` (và màn sau chốt của nó) không bao giờ là `ok`. Đề "Tạo mới" đã đổi đáp số: lượt kiểm bị xoá lúc nhận nên cũng không `ok` cho tới khi máy kiểm lại số mới.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.22 | 2026-12-29 | §14.8: đổi câu 409 theo PO-126 điểm 1 · K-GEOSOL167 | (Dev BE) Justin |
| v1.21 | 2026-12-29 | §14.8: `draft.flag` / `warnings` / `answerPrinted`; 409 "Chưa lưu thay đổi" của chốt; `draft.machine` của nháp từ bản lưu (PO-125; K-GEOSOL163) | (Dev BE) Justin |
| v1.20 | 2026-12-29 | §14.4: `Item.solutionOrigin` của bản lưu `gv-…` theo bài kho gốc khi lời giải còn đúng (CR-S4-28); bài gốc bị gỡ khỏi kho thì `draft.figureNotice` = `null`, phiên vẫn mở (CR-S4-27) (K-GEOSOL147) | (Dev BE) Justin |
| v1.19 | 2026-12-29 | §14.1 ghi hai điểm PO-120 nhận (câu không dấu "bo de … lop N" là lọc; "loại bỏ lớp N" là loại); chỉ tài liệu, mã không đổi (K-GEOSOL137) | (Dev BE) Justin |
| v1.18 | 2026-12-29 | Thêm §14.7: `Item.figureNotice`, `draft.figureNotice` (PO-119 điểm 1; K-GEOSOL137) | (Dev BE) Justin |
| v1.17 | 2026-12-29 | §14.1 luật bỏ / loại lớp theo PO-118 và câu chỉ nói lớp 10; §8 đổi thẻ thì về trang đầu; §14.2 đáp số khi hoàn tác / tạo lại, đề trùng chữ thầy cô; §14.4 thẻ gợi ý trả `ai`; thêm §14.6 nạp tag lớp (K-GEOSOL131) | (Dev BE) Justin |
| v1.16 | 2026-12-29 | Thêm §14.5: `draft.solutionOrigin`, `draft.gradeWarning` (PO-118 điểm 11, 13; K-GEOSOL131) | (Dev BE) Justin |
| v1.15 | 2026-12-29 | §14.1: điều kiện của "bỏ lớp" không kèm số, ngoại lệ "khối 12 mặt cầu / nón / trụ / phẳng" (PO-117); §14.3 bản lưu nguyên văn giữ lớp bài kho; thêm §14.4 nguồn lời giải theo bước (K-GEOSOL127) | (Dev BE) Justin |
| v1.14 | 2026-12-29 | §14: trường `gradeNotice`; luật bỏ / phủ định lớp và "lớp 11 và 12"; `gradeOptions` đếm cả bài tự lưu; dòng báo đề AI khác lớp; viết lại luật `aiComposed` (PO-115, PO-116, K-GEOSOL126; hai mục sau cùng mã ở K-GEOSOL127) | (Dev BE) Justin |
| v1.13 | 2026-12-29 | Thêm §14: lớp lọc `G`, `gradeOptions`, `gradeEmpty`, `aiComposed`, lớp của bài tự lưu (PO-110, PO-111, K-GEOSOL112) | (Dev BE) Justin |
| v1.12 | 2026-12-29 | Thêm §13: `grades`, `gradesLegacy` (PO-110, K-GEOSOL106) | (Dev BE) Justin |
| v1.11 | 2026-12-28 | Thêm §12: `answerPrinted`, `answerRevised` (PO-107, K-GEOSOL94) | (Dev BE) Justin |
| v1.10 | 2026-12-28 | PO-106: `aiChangedAnswer` chuyển xuống từng ý (chỉ ý `khop`); `warnings` giữ ở mức bài | (Dev BE) Justin |
| v1.09 | 2026-12-28 | Thêm §11: `answerMatch`, `answer`, `warnings`, `aiChangedAnswer` (SOL-S2, K-GEOSOL90) | (Dev BE) Justin |
| v1.08 | 2026-12-28 | §10: `result` null dưới ba cờ chặn kể cả khi dữ liệu ghi `value` (CR-S1-02, K-GEOSOL88) | (Dev BE) Justin |
| v1.07 | 2026-12-28 | Thêm §10: lời giải chia bước có nhãn nguồn (SOL-S1, K-GEOSOL57) | (Dev BE) Justin |
| v1.06 | 2026-12-26 | Thêm §9: phủ định dạng câu hỏi / hình vẽ, ghi chú cho điều chưa lọc được (BUG-LEGO-30, K-GEODEMO10) | (Dev BE) Justin |
| v1.05 | 2026-12-26 | Thêm §7 (đổi nghĩa `confirmed`, `reported`, `myVerdict`; BUG-LEGO-28), §8 ("bài khác", phủ định) (K-GEODEMO6) | (Dev BE) Justin |
| v1.04 | 2026-12-26 | Thêm §6: `GET /api/v1/account/features`; đổi dòng báo lý thuyết (K-GEODEMO4) | (Dev BE) Justin |
| v1.03 | 2026-12-26 | §5: thêm `reported` (BUG-LEGO-23, K-GEOUX39) | (Dev BE) Justin |
| v1.02 | 2026-12-26 | Thêm §5: `catalogItems`, `suggestionNote` (K-GEOUX39) | (Dev BE) Justin |
| v1.01 | 2026-12-26 | Thêm §4: trường mới sau RUN-LEGO-R2 (K-GEOUX33) | (Dev BE) Justin |
| v1.00 | 2026-12-26 | Tạo khi nối API thật (K-GEOUX21) | (Dev FE) Will |
