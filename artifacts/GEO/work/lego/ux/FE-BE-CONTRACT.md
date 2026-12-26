# Hợp đồng FE–BE màn "Soạn đề" (FE-4 nối API thật)
Phiên bản: v1.04 · 2026-12-26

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2026-12-26 | Thêm §6: `GET /api/v1/account/features`; đổi dòng báo lý thuyết (K-GEODEMO4) | (Dev BE) Justin |
| v1.03 | 2026-12-26 | §5: thêm `reported` (BUG-LEGO-23, K-GEOUX39) | (Dev BE) Justin |
| v1.02 | 2026-12-26 | Thêm §5: `catalogItems`, `suggestionNote` (K-GEOUX39) | (Dev BE) Justin |
| v1.01 | 2026-12-26 | Thêm §4: trường mới sau RUN-LEGO-R2 (K-GEOUX33) | (Dev BE) Justin |
| v1.00 | 2026-12-26 | Tạo khi nối API thật (K-GEOUX21) | (Dev FE) Will |
