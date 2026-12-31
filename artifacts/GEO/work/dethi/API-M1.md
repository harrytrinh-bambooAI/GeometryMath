# API làm đề (bản mock 1): giao đề, em thấy bài, bắt đầu làm
Phiên bản: v1.01 · 2026-12-31 · (Dev BE) Justin · thẻ K-GEOEX10 · khớp mã lát B1, B7, B8. Ví dụ ở mục 5 chép từ lần chạy thật trên máy chủ thử.

## 1. Chung
- Công tắc `geo.dethi.quiz.enabled` (biến `GEO_DETHI_QUIZ_ENABLED`), mặc định tắt. Tắt: mọi đường dưới đây trả 404.
- `GET /api/v1/account/features` thêm trường `quizEnabled` (boolean), không phụ thuộc `gradingEnabled`.
- Xác thực `Authorization: Bearer …`. Sai vai: 403. Không có đăng nhập: 401.
- Giờ: chuỗi ISO-8601. Máy chủ trả UTC (`2026-12-31T01:00:00Z`), nhận cả dạng có múi giờ (`2026-12-31T08:00:00+07:00`). Đồng hồ trên máy em tính theo `serverTime`, không theo giờ máy.
- Lỗi: `{"code","message","requestId","details":[{"field","message"}]}`. `message` là chữ tiếng Việt hiện được cho người dùng. Với 409, `details[0].message` là mã lý do viết hoa hoặc trạng thái, để màn hình rẽ nhánh; với 400 nó là câu hiện dưới ô.

## 2. Thầy cô
| Đường | Việc |
|---|---|
| `POST /api/v1/teacher/quizzes` | giao một đề ngân hàng đã duyệt cho một lớp, trả 201 |
| `GET /api/v1/teacher/quizzes?classId=` | `{"items":[bài]}`, `classId` tuỳ chọn; hạn muộn nhất trước, tối đa 200 |
| `GET /api/v1/teacher/quizzes/{id}` | một bài |

Thân giao: `classId`, `examSetId`, `openAt`, `dueAt` (bắt buộc); `examCode` (bỏ được khi bộ đề chỉ có một mã); `title` (mặc định tên bộ đề, tối đa 120); `durationMinutes` (1–300, mặc định theo đề); `releaseAt` (mặc định và sớm nhất = `dueAt` + 120 giây); `confirmSharedPaper` (true khi thầy bấm "Vẫn giao").

Bài (thầy): `id`, `title`, `classId`, `className`, `examSetId`, `examCode`, `openAt`, `dueAt`, `durationMinutes`, `releaseAt`, `questionCount`, `totalPoints`.

| Khi | Mã | `details[0]` |
|---|---|---|
| thiếu / sai một ô | 400 VALIDATION_FAILED | `field` = tên ô (`classId`, `examSetId`, `examCode`, `title`, `openAt`, `dueAt`, `durationMinutes`, `releaseAt`); công bố sớm quá: `releaseAt` + "Giờ công bố sớm nhất là …" |
| lớp của người khác, lớp lưu trữ, đề của người khác | 404 NOT_FOUND | - |
| đề chưa duyệt | 409 CONFLICT, "Bộ đề chưa duyệt, chưa giao được." | `examSetId` / `NOT_APPROVED` |
| đề có câu tự luận | 409 CONFLICT | `examSetId` / `HAS_ESSAY` |
| đề có câu cần hình | 409 CONFLICT | `examSetId` / `HAS_FIGURE` |
| đề không có câu nào | 409 CONFLICT | `examSetId` / `EMPTY` |
| cùng đề đang giao cho lớp khác, chưa công bố | 409 CONFLICT, "Đề này đang giao cho lớp …" | `confirmSharedPaper` / `SHARED_PAPER` (gửi lại kèm `confirmSharedPaper: true`) |

## 3. Học sinh
| Đường | Việc |
|---|---|
| `GET /api/v1/student/quizzes` | `{"serverTime","items":[bài]}`: bài của các lớp em đang học (lớp lưu trữ không hiện); hạn muộn nhất trước, tối đa 200 |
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

## 5. Ví dụ chép từ lần chạy (31/12, đề Đ-1 của story)
`GET /api/v1/account/features`
```json
{"gradingEnabled":true,"aiGradingEnabled":true,"quizEnabled":true,"aiMode":"mock"}
```
`POST /api/v1/teacher/quizzes` thân gửi
```json
{"classId":"01a2ca21-80b8-75d7-adbc-88442d10305e","examSetId":"01a2ca21-80f4-71bf-b634-a3930b5dc9a1","openAt":"2026-12-31T03:15:23Z","dueAt":"2026-12-31T04:15:23Z"}
```
Trả 201
```json
{
 "id": "01a2ca21-83de-711f-a20b-f21f810adfea",
 "title": "Đ-1",
 "classId": "01a2ca21-80b8-75d7-adbc-88442d10305e",
 "className": "11A-thử",
 "examSetId": "01a2ca21-80f4-71bf-b634-a3930b5dc9a1",
 "examCode": "101",
 "openAt": "2026-12-31T03:15:23Z",
 "dueAt": "2026-12-31T04:15:23Z",
 "durationMinutes": 15,
 "releaseAt": "2026-12-31T04:17:23Z",
 "questionCount": 5,
 "totalPoints": 10
}
```
Giao cùng đề cho lớp thứ hai, trả 409
```json
{
 "code": "CONFLICT",
 "message": "Đề này đang giao cho lớp 11A-thử, hạn 11:15, 31/12/2026. Công bố ở lớp này có thể để lộ đáp án cho lớp kia.",
 "requestId": "01a2ca21-841d-706f-bbb7-312ea63e5f6b",
 "details": [
  {
   "field": "confirmSharedPaper",
   "message": "SHARED_PAPER"
  }
 ]
}
```
Công bố sớm quá, trả 400
```json
{
 "code": "VALIDATION_FAILED",
 "message": "Giờ công bố sớm nhất là 11:17, 31/12/2026 (hạn nộp + 2 phút).",
 "requestId": "01a2ca21-8432-7711-98b6-98c088a93678",
 "details": [
  {
   "field": "releaseAt",
   "message": "Giờ công bố sớm nhất là 11:17, 31/12/2026 (hạn nộp + 2 phút)."
  }
 ]
}
```
`GET /api/v1/student/quizzes`
```json
{
 "serverTime": "2026-12-31T03:25:23.978588Z",
 "items": [
  {
   "id": "01a2ca21-844d-7600-932d-2680cdbcc772",
   "title": "Đ-1",
   "className": "11A-thử",
   "status": "not_open",
   "openAt": "2026-12-31T03:55:23Z",
   "dueAt": "2026-12-31T04:55:23Z",
   "message": "Bài mở lúc 10:55, 31/12/2026."
  },
  {
   "id": "01a2ca21-83de-711f-a20b-f21f810adfea",
   "title": "Đ-1",
   "className": "11A-thử",
   "status": "open",
   "openAt": "2026-12-31T03:15:23Z",
   "dueAt": "2026-12-31T04:15:23Z",
   "durationMinutes": 15,
   "questionCount": 5,
   "releaseAt": "2026-12-31T04:17:23Z"
  }
 ]
}
```
`POST /api/v1/student/quizzes/{id}/start` trả 200 (rút còn 3 trong 5 câu)
```json
{
 "serverTime": "2026-12-31T03:25:24.021760Z",
 "quiz": {
  "id": "01a2ca21-83de-711f-a20b-f21f810adfea",
  "title": "Đ-1",
  "className": "11A-thử",
  "status": "in_progress",
  "openAt": "2026-12-31T03:15:23Z",
  "dueAt": "2026-12-31T04:15:23Z",
  "durationMinutes": 15,
  "questionCount": 5,
  "releaseAt": "2026-12-31T04:17:23Z",
  "startedAt": "2026-12-31T03:25:24.021760Z",
  "deadlineAt": "2026-12-31T03:40:24.021760Z"
 },
 "questions": [
  {
   "number": 1,
   "questionId": "c33bc78e-1045-492b-9d6d-fdfdb95e8067",
   "type": "tn4",
   "points": 1.0,
   "stem": "Cho $x^2=4$, $x>0$. Giá trị của $x$ là",
   "options": [
    {
     "key": "A",
     "text": "$1$"
    },
    {
     "key": "B",
     "text": "$2$"
    },
    {
     "key": "C",
     "text": "$4$"
    },
    {
     "key": "D",
     "text": "$8$"
    }
   ]
  },
  {
   "number": 3,
   "questionId": "0b86ad2a-bdb0-4f14-a763-d3929fbaf2c9",
   "type": "dung-sai",
   "points": 4.0,
   "stem": "Xét các mệnh đề sau.",
   "statements": [
    {
     "key": "a",
     "text": "Mệnh đề a"
    },
    {
     "key": "b",
     "text": "Mệnh đề b"
    },
    {
     "key": "c",
     "text": "Mệnh đề c"
    },
    {
     "key": "d",
     "text": "Mệnh đề d"
    }
   ]
  },
  {
   "number": 4,
   "questionId": "bed8484d-4edb-4595-a303-eb088f4a6a07",
   "type": "tra-loi-ngan",
   "points": 2.0,
   "stem": "Tính $\\dfrac{1}{2}$."
  }
 ],
 "answers": []
}
```
Bắt đầu trước giờ mở, trả 409
```json
{
 "code": "CONFLICT",
 "message": "Bài mở lúc 10:55, 31/12/2026.",
 "requestId": "01a2ca21-84ec-7661-9e80-c3a0e61caa8c",
 "details": [
  {
   "field": "status",
   "message": "not_open"
  }
 ]
}
```

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Theo mã đã viết: lỗi dùng `details[].message` (không phải `issue`), thêm mã `EMPTY`, thứ tự danh sách; thêm ví dụ thật (mục 5) | (Dev BE) Justin |
| v1.00 | 2026-12-31 | Bản nháp hợp đồng cho lát B1, B7, B8 | (Dev BE) Justin |
