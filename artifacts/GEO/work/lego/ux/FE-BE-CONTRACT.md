# Hợp đồng FE–BE màn "Soạn đề" (FE-4 nối API thật)
Phiên bản: v1.12 · 2026-12-29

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

Không thêm trường. Giáo viên gõ cả câu "bài khác" / "xem thêm" trong ô trao đổi thì `suggestions` là 12 bài kế (hết thì quay lại đầu); câu trả lời trong trao đổi nhắc cách này khi còn hơn 12 bài khớp. `matched` vẫn đếm cả danh sách. "Không cần / đừng ra bài thực tế" thì bài thực tế xếp sau cùng trong bậc. Việc của FE: không phải sửa; nút "Xem thêm" (gửi tin "bài khác") là tuỳ chọn về sau.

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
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
