# Hợp đồng FE–BE màn "Soạn đề" (FE-4 nối API thật)
Phiên bản: v1.00 · 2026-12-26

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Tạo khi nối API thật (K-GEOUX21) | (Dev FE) Will |
