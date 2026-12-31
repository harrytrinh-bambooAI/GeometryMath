# API làm đề (bản mock 1): giao đề, em thấy bài, bắt đầu làm
Phiên bản: v1.00 · 2026-12-31 · (Dev BE) Justin · thẻ K-GEOEX10 · BẢN NHÁP hợp đồng, viết trước mã. Ví dụ ở bản này là minh hoạ; bản sau chép từ lần chạy thật.

## 1. Chung
- Công tắc `geo.dethi.quiz.enabled` (biến `GEO_DETHI_QUIZ_ENABLED`), mặc định tắt. Tắt: mọi đường dưới đây trả 404.
- `GET /api/v1/account/features` thêm trường `quizEnabled` (boolean), không phụ thuộc `gradingEnabled`.
- Xác thực `Authorization: Bearer …`. Sai vai: 403. Không có đăng nhập: 401.
- Giờ: chuỗi ISO-8601. Máy chủ trả UTC (`2026-12-31T01:00:00Z`), nhận cả dạng có múi giờ (`2026-12-31T08:00:00+07:00`). Đồng hồ trên máy em tính theo `serverTime`, không theo giờ máy.
- Lỗi: `{"code","message","requestId","details":[{"field","issue"}]}`. `message` là chữ tiếng Việt hiện được cho người dùng.

## 2. Thầy cô
| Đường | Việc |
|---|---|
| `POST /api/v1/teacher/quizzes` | giao một đề ngân hàng đã duyệt cho một lớp, trả 201 |
| `GET /api/v1/teacher/quizzes?classId=` | `{"items":[bài]}`, `classId` tuỳ chọn |
| `GET /api/v1/teacher/quizzes/{id}` | một bài |

Thân giao: `classId`, `examSetId`, `openAt`, `dueAt` (bắt buộc); `examCode` (bỏ được khi bộ đề chỉ có một mã); `title` (mặc định tên bộ đề, tối đa 120); `durationMinutes` (1–300, mặc định theo đề); `releaseAt` (mặc định và sớm nhất = `dueAt` + 120 giây); `confirmSharedPaper` (true khi thầy bấm "Vẫn giao").

Bài (thầy): `id`, `title`, `classId`, `className`, `examSetId`, `examCode`, `openAt`, `dueAt`, `durationMinutes`, `releaseAt`, `questionCount`, `totalPoints`.

| Khi | Mã | `details[0]` |
|---|---|---|
| thiếu / sai một ô | 400 VALIDATION_FAILED | `field` = tên ô; công bố sớm quá: `releaseAt` + "Giờ công bố sớm nhất là …" |
| lớp của người khác, lớp lưu trữ, đề của người khác | 404 NOT_FOUND | - |
| đề chưa duyệt | 409 CONFLICT, "Bộ đề chưa duyệt, chưa giao được." | `examSetId` / `NOT_APPROVED` |
| đề có câu tự luận | 409 CONFLICT | `examSetId` / `HAS_ESSAY` |
| đề có câu cần hình | 409 CONFLICT | `examSetId` / `HAS_FIGURE` |
| cùng đề đang giao cho lớp khác, chưa công bố | 409 CONFLICT, "Đề này đang giao cho lớp …" | `confirmSharedPaper` / `SHARED_PAPER` (gửi lại kèm `confirmSharedPaper: true`) |

## 3. Học sinh
| Đường | Việc |
|---|---|
| `GET /api/v1/student/quizzes` | `{"serverTime","items":[bài]}`: bài của các lớp em đang học (lớp lưu trữ không hiện) |
| `GET /api/v1/student/quizzes/{id}` | `{"serverTime","quiz", "questions"?, "answers"?}` |
| `POST /api/v1/student/quizzes/{id}/start` | bắt đầu; gọi lại (kể cả máy khác, hai yêu cầu cùng lúc) trả đúng lượt đang làm. Cùng dạng trả về với đường trên, 200. Không có thân |

`quiz`: `id`, `title`, `className`, `status`, `openAt`, `dueAt`; từ lúc mở thêm `durationMinutes`, `questionCount`, `releaseAt`; đã bắt đầu thêm `startedAt`, `deadlineAt` (hạn riêng = sớm hơn của bắt đầu + số phút và hạn nộp); đã nộp thêm `submittedAt`; `message` khi có câu cần hiện (chưa mở, hết hạn, hết giờ, đã nộp). Trường không có giá trị thì vắng mặt.

`status`: `not_open` · `open` (nút Bắt đầu) · `in_progress` · `time_up` (đã bắt đầu, qua hạn riêng) · `submitted` · `missed` (quá hạn, chưa bắt đầu).

`questions` và `answers` chỉ có khi `status` = `in_progress`.
- Câu: `number`, `questionId` (mã mờ riêng của bài giao), `type` (`tn4` | `dung-sai` | `tra-loi-ngan`), `points`, `stem`; `tn4` có `options` [{`key` A–D, `text`}]; `dung-sai` có `statements` [{`key` a–d, `text`}].
- Đáp án đã lưu: `answers` [{`questionId`, `value`}]. Lát lưu (B9) chưa làm nên luôn rỗng. Dự kiến `value`: `"B"` · `{"a":true,"b":false}` · `"0,5"`.

| Khi bắt đầu | Mã | `details[0]` |
|---|---|---|
| chưa tới giờ mở | 409, "Bài mở lúc 08:00, 31/12/2026." | `status` / `not_open` |
| quá hạn, chưa bắt đầu | 409, "Hết hạn làm bài." | `status` / `missed` |
| đã nộp | 409, "Bài đã nộp, không sửa được." | `status` / `submitted` |
| đã qua hạn riêng | 409, "Đã hết giờ. Bài đã được nộp." | `status` / `time_up` |
| lớp khác, đã rời lớp, lớp lưu trữ, mã lạ | 404 | - |

## 4. Chưa có ở lát này
Lưu, nộp, chấm, kết quả, công bố, khoá AI khi đang làm, sửa / gia hạn bài giao. Đừng gọi.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản nháp hợp đồng cho lát B1, B7, B8 | (Dev BE) Justin |
