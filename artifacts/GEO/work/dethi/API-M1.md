# API làm đề (bản mock 1): giao đề, em thấy bài, bắt đầu làm
Phiên bản: v1.09 · 2026-12-31 · (Dev BE) Justin · thẻ K-GEOEX52 · luật hình theo PO-151, số kho 2.188 sửa trong ví dụ (V15). Bản trước: thẻ K-GEOEX45 · đề nháp thư viện có `version` (409 MSG-DT-48), đọc đề có `cau[].can_hinh`, luật tên đề / tên bài (PO-141, 142, 146). Bản trước: thẻ K-GEOEX36 · thư viện và đề nháp thư viện (mục 3f), lời giải ở kết quả của em (mục 3h) đã có mã; migration là V900. Trước đó (K-GEOEX35): chấm Đúng / Sai (mục 3g); (K-GEOEX23): kết quả (mục 3e). Ví dụ ở mục 5 chép từ lần chạy thật trên máy chủ thử (lát B8).

## 1. Chung
- Công tắc `geo.dethi.quiz.enabled` (biến `GEO_DETHI_QUIZ_ENABLED`), mặc định tắt. Tắt: mọi đường dưới đây trả 404 (riêng ba đường `/api/exams/{id}`, `/approve`, `/replace` ở mục 3f không theo công tắc).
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

Thân giao: `classId`, `examSetId`, `openAt`, `dueAt` (bắt buộc); `examCode` (bỏ được khi bộ đề chỉ có một mã); `title` (mặc định tên bộ đề; luật tên ở dưới); `durationMinutes` (1–300, mặc định theo đề); `releaseAt` (mặc định và sớm nhất = `dueAt` + 120 giây); `confirmSharedPaper` (true khi thầy bấm "Vẫn giao").

**Luật tên** (PO-146; tên bài và tên đề thư viện): chuẩn hoá NFC, cắt hai đầu đúng tập khoảng trắng của JS `trim()` (gồm U+00A0, U+3000, U+FEFF), đếm code point, 1–120, lưu và trả bản đã chuẩn hoá. Tên bài rỗng sau khi cắt thì lấy tên bộ đề.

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

Hình dạng theo đề nghị của FE (`F6-CAN-B11.md` v1.00); câu mục 5 của tệp đó: đường của em **bị khoá** khi đang làm bài khác. Đường chấm: mục 3g.

Cả hai `Cache-Control: no-store`, sau công tắc làm đề (tắt: 404). Đọc bài quá hạn riêng chưa nộp thì chốt và chấm trước.

**Thầy** `{"serverTime","quiz": bài (mục 2),"questions":[câu],"students":[em]}`
- câu: `number`, `questionId`, `type`, `points`, `stem`, `options` / `statements` (như mục 3), `key`: chữ phương án, đáp số dạng chữ, hoặc `{"a":true,…}` với đúng / sai.
- em, theo thứ tự danh sách lớp (không theo điểm, không hạng): `studentId`, `name`, `state` (`not_started` · `in_progress` · `submitted` · `time_up` · `missed`), `late` (chỉ khi `true`), `total`, `provisional` (chỉ khi đã nộp; chưa nộp thì vắng, không phải 0), `answers` (rỗng khi chưa nộp).
- Em đang học của lớp; em đã rời lớp chỉ hiện khi có lượt làm.
- ô trả lời: `questionId`, `mark`, `earned`, `value`.

**Em** `{"serverTime","quiz","attempted","total"?,"maxTotal","provisional"?,"questions":[câu + "chosen"?, "mark", "earned"?]}`
- `quiz` như mục 3, không có `message`. `attempted:false` (không làm): không có `total`, `provisional`; mọi câu `blank`.
- `mark`: `correct` · `wrong` · `partial` (đúng / sai được một phần điểm) · `pending` (chờ thầy cô: không có `earned`, tổng `provisional:true`, hiện "tạm tính", MSG-DT-11, MSG-DT-12) · `blank` (bỏ trống: không có `chosen` / `value`).
- Đề ngân hàng không có lời giải: không có trường `solution`, màn hiện MSG-DT-20. `graded`, `autoMark` (bảng thầy) theo mục 3g; `solution`, `solutionSource` chưa trả (mục 3h).

| Khi | Mã | `details[0]` |
|---|---|---|
| em gọi trước giờ công bố, đã nộp | 409, MSG-DT-08 "Đã nộp. Điểm hiện lúc …" | `status` / `NOT_RELEASED` |
| em gọi trước giờ công bố, chưa nộp hoặc không làm | 409, MSG-DT-19 "Thầy cô chưa công bố điểm." | `status` / `NOT_RELEASED` |
| em đang có lượt mở (bài này hay bài khác) | 409, MSG-DT-13 | `quiz` / `QUIZ_OPEN` |
| lớp khác, đã rời lớp, lớp lưu trữ, mã lạ; thầy cô không phải chủ bài | 404 | - |
| sai vai | 403 | - |

**Đường cũ đã soát** (`QuizResultIT#oldPathsKnowNothingAboutQuizzes`, gọi bằng mã bài, mã lượt làm, mã câu trước công bố): `student/graded-assignments/{id}/solution`, `submissions/{id}/result`, `student/assignments/{id}/solution`, `…/solution-labels`, `…/help`, `student/assignment-sets/{id}/items/1/solution`, `student/self-study/{id}`, `student/library/{id}/solution` → 404; `/api/exams/{bộ đề}` → 403, `…/preview` → 404. Danh sách và một bài của em (mục 3) trước công bố không có điểm, đáp án (`QuizSubmitIT#responsesCarryNoScore`, `QuizStudentIT`).

**Đổi ở bài tự học (PO-97, không thuộc làm đề):** phản hồi tạo và mở lại bài tự học luôn có `ask:unknown` trong `scene.hiddenMeasures`.

## 3f. Thư viện và đề nháp thư viện (lát B2, B3, B4, B4b) — ĐÃ CÓ MÃ
Mục 3f–3i là hợp đồng để FE dựng trước; ví dụ JSON trong đó là **minh hoạ**, chưa chép từ lần chạy nào. Toàn bộ: thầy cô, `Cache-Control: no-store`.

**Thứ tự kiểm lỗi (PO-138, áp cho 3f, 3g):** 401 → công tắc tắt 404 → sai vai 403 → đề không có / không phải của mình 404 → đề đã duyệt 409 → đề ngân hàng 409 → lệch `version` 409 (chỉ T3) → thân gói / câu 400. JSON hỏng cú pháp ở T2, T3 vẫn trả 400 trước khi xét vai (chưa đổi). Học sinh đang có lượt mở thì cổng mục 3c trả 409 `QUIZ_OPEN` thay cho 403.

| # | Phương thức, đường | Việc | Tắt công tắc |
|---|---|---|---|
| T1 | `GET /api/exam/library/questions` | liệt kê, lọc (không đáp án, không lời giải) | 404 |
| T2 | `POST /api/exam/library/sets` | tạo đề nháp, 201 | 404 |
| T3 | `PUT /api/exam/library/sets/{id}` | lưu đề nháp (thay trọn) | 404 |
| T4 | `PUT /api/exam/library/sets/{id}/questions/{code}/check` | đánh dấu đã kiểm đáp án AI | 404 |
| T5 | `DELETE …/questions/{code}/check` | bỏ dấu | 404 |
| T6 | `GET /api/exams/{id}` (đang có) | đọc đề kèm đáp án, cờ AI, nguồn | vẫn chạy (F04-SC7) |
| T7 | `POST /api/exams/{id}/approve` (đang có) | duyệt | vẫn chạy |
| T8 | `POST /api/exams/{id}/replace` (đang có) | đề thư viện: luôn từ chối | vẫn chạy |

Đường mới nằm dưới `/api/exam/library/` (không phải `/api/exams/…`) để khi tắt công tắc ra đúng 404, không đụng `/api/exams/{id}`.

### T1. Liệt kê
Tham số (đều tuỳ chọn): `type` (`tn4` | `dung-sai` | `tra-loi-ngan`), `topic` (mã chuyên đề), `q` (chữ trong đề, không phân biệt hoa thường, ≤ 100 ký tự), `cursor` (lấy từ `nextCursor`), `limit` (1–50, mặc định 20). Xếp theo mã câu. Tham số sai: 400, `field` = tên tham số.

| Trường trả | Kiểu | Ghi chú |
|---|---|---|
| `loaded` | boolean | `false`: kho chưa nạp (hoặc chưa nạp lại sau V900, hoặc kho nạp khi thiếu tệp lời giải / có dòng lời giải không đọc được). Khi đó `items` rỗng, các số bằng 0; màn mờ nguồn, ghi "Kho chưa nạp" |
| `total` | số | số câu khớp bộ lọc ("Tìm thấy {n} câu") |
| `usable` | `{"total","tn4","dung-sai","tra-loi-ngan"}` | cả kho dùng được, không theo bộ lọc |
| `rejected` | `{"figure","mismatch","structure","noAnswer"}` | L1…L4 của A03 |
| `topics` | `[{"code","name"}]` | cho ô "Chuyên đề" |
| `items` | mảng | dưới |
| `nextCursor` | chuỗi | vắng khi hết |

`items[]`: `code` (string), `type`, `topic?` (`{"code","name"}`), `sourceLabel`, `stem`, `options` [{`key` A–D, `text`}] (`tn4`, đã bỏ tiền tố "A. ") hoặc `statements` [{`key` a–d, `text`}] (`dung-sai`), `aiAnswer`, `aiSolution` (boolean). Mức độ: không có trường, màn ghi "mức: chưa gắn". Lọc không ra gì: 200, `total` 0, `items` [] (MSG-DT-38 do web hiện).
```json
{"loaded":true,"total":349,"usable":{"total":2188,"tn4":1520,"dung-sai":319,"tra-loi-ngan":349},
 "rejected":{"figure":504,"mismatch":66,"structure":0,"noAnswer":1},
 "topics":[{"code":"M1","name":"…"}],
 "items":[{"code":"bs1-32","type":"tra-loi-ngan","topic":{"code":"M1","name":"…"},"sourceLabel":"…","stem":"…","aiAnswer":false,"aiSolution":false}],
 "nextCursor":"bs1-32"}
```

### T2, T3. Tạo và lưu đề nháp
Thân (T3 là thay trọn, thêm `version`). Trường lạ (kể cả "Số câu cần") → 400, `field` = tên trường.

| Trường | Kiểu | Bắt buộc | Luật |
|---|---|---|---|
| `name` | chuỗi | có | luật tên ở mục 2 (PO-146) |
| `minutes` | **số** nguyên | có | 1–300 |
| `points` | `{"tn4"?,"dung-sai"?,"tra-loi-ngan"?}`, giá trị **số** | có | điểm mỗi câu theo loại; bắt buộc cho loại có câu, loại không có câu thì bỏ qua; > 0, ≤ 10, ≤ 2 chữ số thập phân xét theo giá trị (PO-139) |
| `questions` | mảng mã câu (`items[].code`) | có | 1–50, không lặp |
| `version` | **số** | T3 (T2 gửi là trường lạ, 400) | đúng số vừa đọc (PO-141) |

**Khoá phiên bản (PO-141).** Đề mới = 1; mỗi lần T3 lưu được thì +1; T4, T5 không đổi số; duyệt (T7) không gửi số. T3 thiếu, khác hoặc sai kiểu `version` (kể cả không có thân): 409 `CONFLICT`, `details[0]` = `version` / `STALE`, "Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng." (MSG-DT-48), không ghi gì. So và ghi trong cùng khoá dòng. Số xét theo giá trị (`2.0` = 2).

```json
{"name":"Đ-TV","minutes":15,"points":{"tn4":1,"dung-sai":4,"tra-loi-ngan":2},
 "questions":["bs1-6","bs1-7","bs1-29","bs1-32","bs1-33"]}
```
Trả 201 (T2) / 200 (T3): dạng của T6. Máy chủ xếp `tn4` → `dung-sai` → `tra-loi-ngan`, trong loại giữ thứ tự gửi lên (PO-101, PO-135). Tổng ≠ 10 vẫn lưu. T3: câu đang có trong bản đã lưu và còn trong gói giữ nguyên bản chép và dấu đã kiểm (PO-102, PO-136), không kiểm lại "dùng được"; chỉ câu thêm mới chép từ kho.

400 `VALIDATION_FAILED`, kiểm theo thứ tự dưới, dừng ở nhóm đầu tiên sai:

| Thứ tự | Khi | `details[].field` | Câu |
|---|---|---|---|
| 1 | tên trống / quá 120 | `name` | MSG-DT-37 / MSG-DT-46 |
| 2 | phút không phải số nguyên 1–300 | `minutes` | "Thời gian làm từ 1 đến 300 phút." (MSG-DT-32) |
| 3 | không có câu / quá 50 | `questions` | MSG-DT-25 / MSG-DT-47 |
| 4 | một mã gửi hai lần | mã câu, mỗi câu một phần tử | MSG-DT-45 |
| 5 | câu thêm mới không dùng được, tự luận, mã lạ | mã câu, **liệt kê hết** | MSG-DT-39 |
| 6 | điểm thiếu / sai | `points.tn4`, `points.dung-sai`, `points.tra-loi-ngan` | MSG-DT-40 |

`message` ở ngoài = câu của phần tử đầu. 409: T3 trên đề đã duyệt → MSG-DT-42 (`status` / `APPROVED`); trên đề ngân hàng còn nháp → MSG-DT-43 (`source` / `BANK`).
```json
{"code":"VALIDATION_FAILED","message":"Câu này không còn dùng được, bỏ ra rồi chọn câu khác.","requestId":"…",
 "details":[{"field":"oxd5-61","message":"Câu này không còn dùng được, bỏ ra rồi chọn câu khác."}]}
```

### T4, T5. Đánh dấu / bỏ dấu đã kiểm
Không thân. 200: dạng của T6. Gọi lại T4 giữ người và giờ cũ; T5 khi chưa đánh dấu: 200, không đổi.

| Khi | Mã | `details[0]` |
|---|---|---|
| đề không có / của người khác; `code` không nằm trong đề | 404 "Không tìm thấy bộ đề." | - |
| đề đã duyệt | 409, MSG-DT-42 | `status` / `APPROVED` |
| đề ngân hàng | 409, MSG-DT-43 | `source` / `BANK` |
| câu có đáp án của tài liệu | 400, MSG-DT-44 | `code` |

### T6. Đọc đề (mở rộng phản hồi đang có; chỉ cộng thêm)
Giữ mọi trường hiện tại (`id`, `name`, `matrixCode`, `status`, `humanLabel`, `approvedBy`, `approvedAt`, `params`, `report`, `variants[]` {`code`, `position`, `difficulty`, `cau[]`, `thoi_gian_phut`, `tong_diem`} …). Thêm cho mọi đề, cả ở `GET /api/exams`: `source` = `bank` | `library`. Mọi đề, mọi phần tử `cau[]`: `can_hinh` (boolean, PO-142): chữ đề, ý hoặc phương án chỉ vào hình; tính lúc đọc, không lưu; cùng luật với lọc thư viện và `HAS_FIGURE`. Đề thư viện: thêm `version` (số, ở gốc; có ở T2–T7), `uncheckedAi` (số câu AI chưa kiểm), `matrixCode` = `THU-VIEN`, một mã `101`, `params` = `{"minutes","points","version"}` (đề tạo trước v1.08 chưa có `params.version`: `version` = 1), `report` = `{}`, `difficulty` = 0, `rang_buoc` vắng.

`cau[]` đề thư viện:

| Trường | Kiểu | Có khi |
|---|---|---|
| `so`, `loai_cau`, `diem`, `de_bai` | như đề ngân hàng | luôn |
| `id_cau` | chuỗi, mã kho; là `{code}` của T4, T5 | luôn |
| `phuong_an` | `{"A":…,"D":…}` | `tn4` |
| `y` | [{`nhan`, `menh_de`, `dung`, `ai` (boolean)}] | `dung-sai` |
| `dap_an` | chữ phương án hoặc đáp số | `tn4`, `tra-loi-ngan` |
| `lam_tron` / `so_chu_so` | boolean / số (vắng khi không làm tròn) | `tra-loi-ngan`; suy từ lời đề đúng như lúc chấm, chỉ hiện |
| `dap_an_ai`, `loi_giai_ai` | boolean | luôn |
| `loi_giai` | chuỗi | có lời giải |
| `ten_nguon`, `chu_de`, `chu_de_ten` | chuỗi | `ten_nguon` luôn; chuyên đề khi có nhãn |
| `da_kiem` | `{"ten","luc"}` | đã đánh dấu |

```json
{"so":1,"id_cau":"bs1-6","loai_cau":"tn4","diem":1,"de_bai":"…","phuong_an":{"A":"…","B":"…","C":"…","D":"…"},
 "dap_an":"C","dap_an_ai":true,"loi_giai_ai":true,"loi_giai":"…","ten_nguon":"…","da_kiem":{"ten":"GV-1","luc":"2026-12-31T05:00:00Z"}}
```
Đề không có / không phải của mình: 404. Học sinh: 403. (Đáp án AI, nhãn AI trong JSON ví dụ chỉ để tả trường.)

### T7. Duyệt
Đề ngân hàng: không đổi. Đề thư viện: 409 `CONFLICT`, đề vẫn nháp; hai lỗi cùng lúc thì `details` có cả hai, `message` = câu đầu. Kiểm cả khi công tắc tắt (A02-FC9). Đã duyệt rồi thì 200 như hiện tại.

| `details[].field` / `message` | Câu |
|---|---|
| `total` / `TOTAL_NOT_10` | MSG-DT-02 |
| `checked` / `AI_UNCHECKED` | MSG-DT-15 (n = `uncheckedAi`; câu nằm ở `message` ngoài nếu là lỗi đầu, nếu không web tự ghép từ `uncheckedAi`) |

T3, T4, T5, T7 cùng khoá dòng `exam_set` (`FOR UPDATE`): sau giờ duyệt nội dung không đổi (A02-FC8).

### T8. "Thay câu"
Đề thư viện nháp: 409 MSG-DT-41 (`source` / `LIBRARY`), công tắc bật hay tắt. Đề đã duyệt: giữ 409 đang có "Bộ đề đã duyệt, không thay câu được.". Đề ngân hàng: không đổi.

Giao đề thư viện: `POST /api/v1/teacher/quizzes` như mục 2. Lọc thư viện (L1) và `HAS_FIGURE` dùng CHUNG một luật (`content.api.FigureMention`: `includegraphics`, `tikzpicture`, `<svg`, `<img`, `![`, "hình vẽ / bên / dưới / trên / sau", "hình (ảnh) minh hoạ / minh họa sơ đồ", "(hình (ảnh) minh hoạ / minh họa)" trong ngoặc; theo PO-151 thêm "(xem hình)" và "(xem hình (ảnh) minh hoạ)" trong ngoặc, "xem / quan sát / như / theo [trong, ở] hình (ảnh) minh hoạ", trỏ số hình ("(Hình 77)", "(xem Hình 2.15)", "xem / quan sát / như / trong / ở / theo [các] Hình 9"), "Hình 2.53 minh hoạ / mô tả / mô phỏng"; "hình minh hoạ cho …" và "(Đề thi minh họa lần 3)" không tính; riêng "hình nào trong các hình sau" không tính), nên câu qua lọc không bị `HAS_FIGURE`.

Bổ sung khi làm mã: đường dẫn `{code}` không nằm trong đề trả 404 sau khi đã kiểm 409; khoá lạ trong `points` trả 400, `field` = `points.<khoá>`; T7 và T8 khoá dòng bộ đề cho cả đề ngân hàng; xuất DOCX / PDF đề thư viện chạy được (không có tiêu đề "Phần"). Kho hiện tại dùng được **2.188** câu (TN 1.520, ĐS 319, TLN 349), không phải 2.194 như A03-SC1: `ck5-o33` có đáp án là câu văn nên bị loại (PO-90). Theo lý do đầu tiên L1 → L4: hình 504, lệch 66, không đáp án 1.

## 3g. Chấm Đúng / Sai từng câu trả lời ngắn (lát B12)
`PUT /api/v1/teacher/quizzes/{id}/students/{studentId}/questions/{questionId}/grade` · thầy cô chủ bài giao · thân `{"correct": true}` (boolean, bắt buộc, không trường khác). Trả 200 **nguyên** dạng `GET …/{id}/results`, đã tính lại. Chấm được trước và sau giờ công bố; bấm lại thì quyết định sau cùng thắng; gửi lại đúng quyết định đang có: 200, không ghi thêm.

Chấm được khi: câu trả lời ngắn, em đã nộp (kể cả tự chốt), ô không trống, và **máy không chấm đúng** (`autoMark` = `wrong` | `pending`).

| Thứ tự | Khi | Mã | `details[0]` |
|---|---|---|---|
| 1–3 | không đăng nhập · công tắc tắt · sai vai | 401 · 404 · 403 | - |
| 4 | không phải chủ bài; em không trong bảng; câu không trong đề | 404 | - |
| 5 | không chấm được (D02-FC3) | 409, "Câu này không chấm tay được." | `questionId` / `NOT_GRADABLE` |
| 6 | thân không phải JSON | 400, "Nội dung gửi lên không đọc được." | - |
| 6 | thiếu `correct` hoặc không phải boolean | 400, "Chọn Đúng hoặc Sai." | `correct` |

Phản hồi: ô `students[].answers[]` của câu đã chấm thêm `autoMark` (`wrong` | `pending`) và `graded` `{"by": tên, "at": giờ, "correct": boolean}`; `mark` = `correct` / `wrong` theo thầy, `earned` = điểm câu / 0; `total`, `provisional` tính lại.
```json
{"questionId":"bed8484d-…","mark":"correct","earned":2,"value":"1;41","autoMark":"pending",
 "graded":{"by":"GV-1","at":"2026-12-31T05:10:00Z","correct":true}}
```
Quyết định gắn với đúng chữ đã chấm: bản lưu muộn (trong 120 giây sau tự chốt) không đổi chữ của câu thì giữ quyết định của thầy; đổi chữ thì máy chấm lại, `autoMark` / `graded` vắng, quyết định cũ còn trong sổ (em đổi về đúng chữ cũ trong 120 giây thì quyết định đó dùng lại). Phản hồi cho em (`…/student/…/result`) không có `autoMark`, `graded`.

## 3h. Trường F6 còn thiếu (`autoMark`, `graded` đã có mã; ba trường còn lại đã có mã)
| Phản hồi | Trường | Kiểu, khi có |
|---|---|---|
| `GET …/student/quizzes/{id}/result`, `questions[]` | `solution` | chuỗi; vắng khi không có (đề ngân hàng luôn vắng → MSG-DT-20). Lát B4 |
| như trên | `solutionSource` | `document` \| `ai`; đi cùng `solution` |
| như trên | `aiAnswer` | chỉ `true`, khi đáp án của câu do AI giải (A03-SC2: nhãn "AI soạn" kể cả không có lời giải) |
| `GET …/teacher/quizzes/{id}/results`, `answers[]` | `autoMark`, `graded` | mục 3g; vắng khi thầy chưa chấm câu đó |

Lời giải là bản chép lúc duyệt (kho sửa sau không đổi). Trước giờ công bố không trường nào ở trên rời máy chủ.

## 3i. Công bố và rút công bố
**Bản 1 (đang chạy):** công bố tự động theo `releaseAt` đặt lúc giao (mục 2); không có đường riêng, không có nút.

**Bản 2 (E02-SC3, SC4, FC2; M1-STORY mục 9) — chưa làm, FE chưa dựng.** Hợp đồng giữ chỗ:

| Đường | Thân | Trả | Lỗi |
|---|---|---|---|
| `DELETE /api/v1/teacher/quizzes/{id}/release` (rút) | không | 200 Bài (thầy) + `withdrawnAt`; rút lại: không đổi | 404 |
| `PUT /api/v1/teacher/quizzes/{id}/release` (công bố lại) | `{"releaseAt"?}` (vắng = ngay) | 200 Bài (thầy), mất `withdrawnAt` | 400 `releaseAt`, MSG-DT-17 (sớm hơn bây giờ hoặc hạn nộp + 120 giây); 404 |

Đang rút thì `GET …/result` của em: 409, MSG-DT-19, `status` / `WITHDRAWN`. Thứ tự kiểm: 401 → 404 công tắc → 403 → 404 → 400.

## 3j. Tiêu chí → đường (mục 3f–3i)
| Tiêu chí | Đường / chỗ làm |
|---|---|
| A01-SC1, SC5, SC6, FC3, FC4; A03-SC1, FC1 | T1 |
| A01-SC2, SC4; A03-SC3 | T2 (bản chép, giữ A–D); lệnh nạp kho |
| A01-FC1 | T2, T3 (MSG-DT-45); web khoá nút |
| A01-FC2 | web (MSG-DT-21); máy chủ: T3 trên đề ngân hàng trả 43, không có đường trộn kho |
| A01-SC3 | `POST /api/exams` đang có |
| A03-FC2 | T1, T2, T3 |
| A03-SC2 | T6 `dap_an_ai`, `loi_giai_ai`; `result` `solutionSource`, `aiAnswer` |
| A02-SC3, FC1, FC2 | T7 |
| A02-SC4, SC10 | T6 |
| A02-SC5, SC11, FC11 | T4, T5 |
| A02-SC6, SC7, FC5, FC7 | T2, T3 |
| A02-SC8, SC9, FC8 | T3 |
| A02-SC12, FC10 | T8 |
| A02-FC6 | web (không gửi "Số câu cần") |
| A02-FC9; F04-SC7 | T6, T7 |
| A02-FC12 | T3–T7 (404 / 403) |
| F04-FC3 | T1–T5 |
| D02-SC10, FC4, FC3 | mục 3g |
| E02-SC1, SC2, SC5, FC1 | mục 3e, 3h |
| E02-SC3, SC4, FC2 (bản 2) | mục 3i |

## 3k. Cơ sở dữ liệu và phần đụng kho Lego
| Migration | Lát | Nội dung |
|---|---|---|
| `V900` (kho) | B2 | `lego_item` thêm `dt_reject` (`figure` \| `mismatch` \| `structure` \| `no_answer`, rỗng = dùng được), `dt_ai_answer` (boolean), `dt_checked_at`; cấp SELECT cho `geo_app`. Chỉ cộng; rỗng `dt_checked_at` = chưa nạp lại → `loaded:false` |
| `V899` (quiz) | B12 | bảng `quiz_grade_decision` (chỉ thêm dòng, không cấp UPDATE / DELETE): lượt, câu, đúng / sai, chữ em gõ lúc chấm, kết quả máy, kết quả trước, người, giờ. **Đã có** |
| `V901` (quiz) | Bản 2 | `quiz_assignment` thêm `withdrawn_at` |
| không | B4 | đề thư viện nằm trong `exam_set` / `exam_variant` (jsonb), dấu đã kiểm nằm trong `cau[]` |

V899 và V900 đã dùng; V901 là số trống lúc viết, làn khác lấy trước thì lấy số kế.

Đụng Lego: `LegoImportService` (tính bốn luật loại lúc nạp, TLN dùng `ShortAnswerCheck.usable`, "đáp án AI" = `lego_item.answer` trống và kết quả bước `origin` = `ai`), `LegoCatalogRepository` (truy vấn liệt kê), một cổng mới ở `content.api` cho module `exam` (liệt kê; chép câu kèm đáp án qua hai hàm `fn_lego_*_teacher` đang có, không cấp quyền đọc đáp án hàng loạt). **Phải nạp lại kho** (`make lego-import`) sau V900 ở mọi môi trường (Flyway không chạy lùi số: V899 đã có nên không dùng V898). Ngoài Lego: `exam.api.ExamPaperQuery.Question` thêm lời giải, nguồn lời giải, cờ đáp án AI; `QuizScoring` / `grade()` áp quyết định của thầy khi chấm lại; xuất DOCX / PDF phải chạy được với đề thư viện (thiếu trường ô ma trận) — Dev kiểm ở B4.

**Dev BE tự chọn, PO / FE sửa được:** đường `/api/exam/library/…`; đề ngân hàng gọi T4, T5 trả MSG-DT-43; câu 409 `NOT_GRADABLE`, câu 400 `correct`; máy chấm đúng thì thầy không lật thành sai (theo DT-10); đổi chữ sau khi chấm thì bỏ quyết định cũ.

## 4. Chưa có mã
Bản 2: công bố / rút (3i), tỉ lệ đúng từng câu, sửa / gia hạn bài giao. Đừng gọi. Ví dụ JSON ở mục 3f vẫn là minh hoạ.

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
| v1.09 | 2026-12-31 | PO-151: luật "câu cần hình" thêm "(xem hình …)", "xem / như … hình minh hoạ", chữ trỏ số hình; kho dùng được 2.188 (TN 1.520, ĐS 319, TLN 349; loại 571, hình 504); sửa ví dụ T1 và đoạn số kho (V15). Không đổi trường API, không thêm migration | (Dev BE) Justin |
| v1.08 | 2026-12-31 | PO-141 `version` (T2–T7, T3 gửi kèm, 409 MSG-DT-48); PO-142 `can_hinh` và luật "minh hoạ"; PO-146 luật tên; chấm (3g): thân hỏng JSON xét vai và chủ bài trước 400. Không thêm migration | (Dev BE) Justin |
| v1.07 | 2026-12-31 | Mục 3f, 3h đã có mã (B2–B4, B4b); migration thư viện là V900, bản 2 lùi sang V901; một luật hình chung cho lọc thư viện và `HAS_FIGURE` | (Dev BE) Justin |
| v1.06 | 2026-12-31 | Mục 3g đã có mã (B12, V899); ghi rõ quyết định gắn với đúng chữ đã chấm, phản hồi của em không có `autoMark` / `graded` | (Dev BE) Justin |
| v1.05 | 2026-12-31 | Mục 3f–3k: hợp đồng thư viện và đề nháp thư viện (B2–B4), chấm Đúng / Sai (B12), trường F6 thiếu, công bố / rút (bản 2), bảng tiêu chí → đường, migration V898–V900 | (Dev BE) Justin |
| v1.04 | 2026-12-31 | Lát B11: kết quả của thầy (`/results`) và em (`/result`); đường kết quả bị khoá khi đang làm; đường cũ đã soát; ghi chú PO-97 | (Dev BE) Justin |
| v1.03 | 2026-12-31 | Lát B10: cổng khoá khi đang làm (409 MSG-DT-13, `QUIZ_OPEN`, PO-95); bảng mã ↔ MSG (C10), ghi trường thêm của phản hồi (C11) | (Dev BE) Justin |
| v1.02 | 2026-12-31 | Lát B9: tự lưu, nộp, trạng thái sau nộp, móc lùi giờ; thêm `saveSeq` vào dữ liệu đang làm | (Dev BE) Justin |
| v1.01 | 2026-12-31 | Theo mã đã viết: lỗi dùng `details[].message` (không phải `issue`), thêm mã `EMPTY`, thứ tự danh sách; thêm ví dụ thật (mục 5) | (Dev BE) Justin |
| v1.00 | 2026-12-31 | Bản nháp hợp đồng cho lát B1, B7, B8 | (Dev BE) Justin |
