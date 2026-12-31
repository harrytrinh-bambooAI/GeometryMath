# API làm đề (bản mock 1): giao đề, em thấy bài, bắt đầu làm
Phiên bản: v1.04 · 2026-12-31 · (Dev BE) Justin · thẻ K-GEOEX23 · thêm kết quả của thầy và em (mục 3e, lát B11). Trước đó (K-GEOEX19): thêm khoá khi đang làm (mục 3c, lát B10, PO-95), bảng mã ↔ MSG (mục 3d). Ví dụ ở mục 5 chép từ lần chạy thật trên máy chủ thử (lát B8).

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
- Đáp án đã lưu: `answers` [{`questionId`, `value`}]; câu chưa chọn hoặc đã bỏ chọn thì không có trong danh sách. Kèm `saveSeq` (mục 3b). Dạng `value` ở mục 3b.

| Khi bắt đầu | Mã | `details[0]` |
|---|---|---|
| chưa tới giờ mở | 409, "Bài mở lúc 08:00, 31/12/2026." | `status` / `not_open` |
| quá hạn, chưa bắt đầu | 409, "Hết hạn làm bài." | `status` / `missed` |
| đã nộp | 409, "Bài đã nộp, không sửa được." | `status` / `submitted` |
| đã qua hạn riêng | 409, "Đã hết giờ. Bài đã được nộp." | `status` / `time_up` |
| lớp khác, đã rời lớp, lớp lưu trữ, mã lạ | 404 | - |

## 3b. Lưu và nộp (lát B9)
| Đường | Việc |
|---|---|
| `PUT /api/v1/student/quizzes/{id}/answers` | tự lưu (gửi trong ≤ 3 giây sau mỗi lần đổi) |
| `POST /api/v1/student/quizzes/{id}/submit` | bấm "Nộp bài" |

Cả hai nhận cùng một dạng thân:
```json
{"seq": 7, "answers": [
  {"questionId": "c33bc78e-…", "value": "B"},
  {"questionId": "0b86ad2a-…", "value": {"a": true, "c": false}},
  {"questionId": "bed8484d-…", "value": "0,5"}]}
```
Thân chỉ có `seq`, `answers[].questionId`, `answers[].value`; thêm trường khác (kể cả giờ của máy em) bị từ chối 400.

| Loại câu | `value` | Bỏ chọn / xoá |
|---|---|---|
| `tn4` | chữ phương án `"A"`–`"D"` | `null` |
| `dung-sai` | đối tượng khoá ý → `true` / `false`; chỉ ghi ý em đã bấm; gửi cả câu (đè cả câu) | `null` hoặc `{}` |
| `tra-loi-ngan` | đúng chuỗi em gõ, tối đa 40 ký tự, không ký tự điều khiển | `null` hoặc `""` |

**Số thứ tự `seq`** (số nguyên ≥ 1, máy em giữ): mỗi lần gửi một bộ mới thì tăng; gửi lại đúng gói cũ thì giữ nguyên số. Khi mở bài, lấy `saveSeq` máy chủ trả rồi đếm tiếp từ đó. Máy chủ giữ số theo từng câu: gói có `seq` không lớn hơn số đã ghi của câu đó thì câu đó không đổi.

**Tự lưu** (`answers` chỉ cần các câu vừa đổi; gửi cả bộ cũng được). Trả 200:
`{"serverTime","status","deadlineAt","releaseAt","saveSeq"}` — `status` là `in_progress`, hoặc `time_up` khi gói tới sau hạn riêng nhưng chưa đủ 120 giây (vẫn được ghi, bài ghi "nộp muộn"). `saveSeq` = số lớn nhất máy chủ đã ghi; nếu nó ≥ số máy em vừa dùng cho một thay đổi chưa chắc đã ghi (hai máy cùng làm) thì gửi lại thay đổi đó với `saveSeq + 1`.

**Nộp**: `answers` mang **trọn** đáp án đang hiện trên máy (câu không có trong danh sách = bỏ trống). Trả 200:
`{"serverTime","status","submittedAt","releaseAt","message"}` — `status` = `submitted`, `message` = "Đã nộp. Điểm hiện lúc …". Không có điểm, đáp án, đúng / sai.
- Gửi lại đúng bộ đó (mạng rớt, bấm hai lần): 200, cùng `submittedAt`.
- Bài đã tự chốt vì hết giờ: gửi đúng bộ máy chủ đang giữ thì 200 với `status` = `time_up`, `message` = "Đã hết giờ. Bài đã được nộp.".
- Bấm nộp sau hạn riêng nhưng chưa đủ 120 giây: nhận, chấm, `status` = `submitted`.
- `seq` không lớn hơn `saveSeq` mà bộ đáp án khác bản đang giữ (máy khác đã lưu sau): 409 `seq` / `STALE`; tải lại bài (GET), rồi nộp với `saveSeq + 1`. Không ghi gì.

| Khi | Mã | `details[0]` |
|---|---|---|
| đã bấm nộp, gói tự lưu tới sau; hoặc nộp một bộ khác | 409, "Bài đã nộp, không sửa được." | `status` / `submitted` |
| từ giây thứ 120 sau hạn riêng: tự lưu; hoặc nộp bộ khác | 409, "Đã hết giờ. Bài đã được nộp." | `status` / `time_up` |
| chưa bấm "Bắt đầu" | 409, "Em chưa bắt đầu làm bài." | `status` / trạng thái hiện tại (`open`, `not_open`, `missed`) |
| nộp bằng số cũ | 409, "Bài vừa được lưu từ máy khác. Tải lại rồi nộp." | `seq` / `STALE` |
| `seq` thiếu hoặc ngoài 1…9007199254740991; câu lạ, lặp; `value` sai dạng | 400 VALIDATION_FAILED | `seq` · `answers` · `answers[i].questionId` · `answers[i].value` |
| lớp khác, đã rời lớp, lớp lưu trữ, mã lạ | 404 | - |

**Trạng thái sau nộp** (`GET` một bài và danh sách): `submitted` hoặc `time_up`, có `submittedAt` (tự chốt thì = hạn riêng), `releaseAt`, `message`; không có `questions`, `answers`, `saveSeq`. Tự chốt chạy khi có người đọc hoặc ghi sau hạn riêng, không có job.

**Chấm khi nộp** (máy chủ giữ, không gửi em): trắc nghiệm và đúng / sai chấm ngay; trả lời ngắn chưa chắc thì "chờ thầy cô", tổng là "tạm tính". Đọc kết quả là việc của lát B11 / B12.

**Móc lùi giờ cho test** (chỉ profile `test`, `e2e`; máy chủ e2e phải chạy `--spring.profiles.active=dev,e2e`): `POST /test-hooks/dethi/shift` thân `{"quizId": "…", "seconds": 900}` → `{"ok": true}`. Dời mọi giờ của bài và lượt làm lùi về quá khứ 900 giây (coi như 900 giây đã trôi). Cần thẻ đăng nhập.

## 3c. Khoá khi đang làm (lát B10, US-DT-B04)
Học sinh có lượt chưa nộp (kể cả đã tự chốt vì hết giờ) và chưa qua hạn riêng + 120 giây thì mọi đường `/api/**` ngoài danh sách dưới đây trả **409** `CONFLICT`, "Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được." (MSG-DT-13), `details[0]` = `quiz` / `QUIZ_OPEN`. Đường thêm sau này mặc định bị chặn.
- Được gọi: `/api/v1/auth/*`; `/api/v1/student/quizzes`, `/{id}`, `/{id}/start`, `/answers`, `/submit` (đường `/{id}/result` **bị khoá**: đang làm thì không đọc đáp án bài khác); `GET /api/v1/account/me`, `/features`, `/privacy`; `POST /api/v1/account/privacy-ack`; `GET /api/v1/me/settings`; `GET /api/v1/student/classes`, `/assignments`, `/assignments/todo`, `/assignment-sets`.
- Bị chặn gồm cả `GET /api/v1/notifications…`: màn hình im lặng, không báo lỗi đỏ.
- Bấm "Nộp bài" là mở khoá ngay. Em bị gỡ khỏi lớp hoặc lớp bị lưu trữ vẫn khoá tới mốc (PO-95), dù đường làm đề trả 404.
- Cổng không theo công tắc `geo.dethi.quiz.enabled`: tắt giữa chừng vẫn khoá tới mốc.
- Chỉ áp cho vai học sinh đã đăng nhập.

## 3d. Mã lý do và câu chữ (M1-STORY mục 4)
| `details[0]` | Câu |
|---|---|
| `seq` / `STALE` | MSG-DT-22 |
| `examSetId` / `HAS_ESSAY` | MSG-DT-23 |
| `examSetId` / `HAS_FIGURE` | MSG-DT-24 |
| `examSetId` / `EMPTY` | MSG-DT-25 |
| `status` / `open`, `not_open`, `missed` khi lưu, nộp lúc chưa bắt đầu | MSG-DT-26 |
| `quiz` / `QUIZ_OPEN` | MSG-DT-13 |

Phản hồi nộp ngoài trạng thái, giờ nộp, giờ công bố còn có `serverTime`, `message`; tự lưu còn có `serverTime`, `deadlineAt`, `saveSeq` (B04-SC1 bản story v1.06 cho phép).

## 3e. Kết quả (lát B11: US-DT-E01, E02, B04)
| Đường | Ai | Việc |
|---|---|---|
| `GET /api/v1/teacher/quizzes/{id}/results` | thầy cô chủ bài giao | bảng em × câu, có đáp án; đọc được mọi lúc |
| `GET /api/v1/student/quizzes/{id}/result` | em của lớp | điểm, từng câu, đáp án; **chỉ từ giờ công bố** (giờ máy chủ) |

Hình dạng theo đề nghị của FE (`F6-CAN-B11.md` v1.00); câu mục 5 của tệp đó: đường của em **bị khoá** khi đang làm bài khác. Đường chấm (`PUT …/grade`) là lát B12.

Cả hai `Cache-Control: no-store`, sau công tắc làm đề (tắt: 404). Đọc bài quá hạn riêng chưa nộp thì chốt và chấm trước.

**Thầy** `{"serverTime","quiz": bài (mục 2),"questions":[câu],"students":[em]}`
- câu: `number`, `questionId`, `type`, `points`, `stem`, `options` / `statements` (như mục 3), `key`: chữ phương án, đáp số dạng chữ, hoặc `{"a":true,…}` với đúng / sai.
- em, theo thứ tự danh sách lớp (không theo điểm, không hạng): `studentId`, `name`, `state` (`not_started` · `in_progress` · `submitted` · `time_up` · `missed`), `late` (chỉ khi `true`), `total`, `provisional` (chỉ khi đã nộp; chưa nộp thì vắng, không phải 0), `answers` (rỗng khi chưa nộp).
- Em đang học của lớp; em đã rời lớp chỉ hiện khi có lượt làm.
- ô trả lời: `questionId`, `mark`, `earned`, `value`.

**Em** `{"serverTime","quiz","attempted","total"?,"maxTotal","provisional"?,"questions":[câu + "chosen"?, "mark", "earned"?]}`
- `quiz` như mục 3, không có `message`. `attempted:false` (không làm): không có `total`, `provisional`; mọi câu `blank`.
- `mark`: `correct` · `wrong` · `partial` (đúng / sai được một phần điểm) · `pending` (chờ thầy cô: không có `earned`, tổng `provisional:true`, hiện "tạm tính", MSG-DT-11, MSG-DT-12) · `blank` (bỏ trống: không có `chosen` / `value`).
- Đề ngân hàng không có lời giải: không có trường `solution`, màn hiện MSG-DT-20. `solution`, `solutionSource`, `graded`, `autoMark` chưa trả (thư viện: lát B2, B3; chấm đè: B12).

| Khi | Mã | `details[0]` |
|---|---|---|
| em gọi trước giờ công bố, đã nộp | 409, MSG-DT-08 "Đã nộp. Điểm hiện lúc …" | `status` / `NOT_RELEASED` |
| em gọi trước giờ công bố, chưa nộp hoặc không làm | 409, MSG-DT-19 "Thầy cô chưa công bố điểm." | `status` / `NOT_RELEASED` |
| em đang có lượt mở (bài này hay bài khác) | 409, MSG-DT-13 | `quiz` / `QUIZ_OPEN` |
| lớp khác, đã rời lớp, lớp lưu trữ, mã lạ; thầy cô không phải chủ bài | 404 | - |
| sai vai | 403 | - |

**Đường cũ đã soát** (`QuizResultIT#oldPathsKnowNothingAboutQuizzes`, gọi bằng mã bài, mã lượt làm, mã câu trước công bố): `student/graded-assignments/{id}/solution`, `submissions/{id}/result`, `student/assignments/{id}/solution`, `…/solution-labels`, `…/help`, `student/assignment-sets/{id}/items/1/solution`, `student/self-study/{id}`, `student/library/{id}/solution` → 404; `/api/exams/{bộ đề}` → 403, `…/preview` → 404. Danh sách và một bài của em (mục 3) trước công bố không có điểm, đáp án (`QuizSubmitIT#responsesCarryNoScore`, `QuizStudentIT`).

**Đổi ở bài tự học (PO-97, không thuộc làm đề):** phản hồi tạo và mở lại bài tự học luôn có `ask:unknown` trong `scene.hiddenMeasures`.

## 4. Chưa có ở lát này
Công bố / rút công bố, thầy cô chấm câu chờ, tỉ lệ đúng từng câu (Bản 2), sửa / gia hạn bài giao, nguồn câu "Thư viện" (lát B2, B3; khi làm thì theo công tắc làm đề, tắt trả 404, PO-93). Đừng gọi.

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
| v1.04 | 2026-12-31 | Lát B11: kết quả của thầy (`/results`) và em (`/result`); đường kết quả bị khoá khi đang làm; đường cũ đã soát; ghi chú PO-97 | (Dev BE) Justin |
| v1.03 | 2026-12-31 | Lát B10: cổng khoá khi đang làm (409 MSG-DT-13, `QUIZ_OPEN`, PO-95); bảng mã ↔ MSG (C10), ghi trường thêm của phản hồi (C11) | (Dev BE) Justin |
| v1.02 | 2026-12-31 | Lát B9: tự lưu, nộp, trạng thái sau nộp, móc lùi giờ; thêm `saveSeq` vào dữ liệu đang làm | (Dev BE) Justin |
| v1.01 | 2026-12-31 | Theo mã đã viết: lỗi dùng `details[].message` (không phải `issue`), thêm mã `EMPTY`, thứ tự danh sách; thêm ví dụ thật (mục 5) | (Dev BE) Justin |
| v1.00 | 2026-12-31 | Bản nháp hợp đồng cho lát B1, B7, B8 | (Dev BE) Justin |
