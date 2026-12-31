# F6 cần gì ở máy chủ (B11): kết quả và chấm câu chờ
Phiên bản: v1.01 · 2026-12-31 · (Dev FE) Hank · thẻ K-GEOEX21

Màn đã dựng (`app/web/src/features/dethi/`) theo hình dạng dưới đây, mới chạy với dữ liệu giả trong ca e2e. Đây là **đề nghị**: tên trường đổi được, báo lại thì FE chỉ sửa `api.ts` và `types.ts`. Theo luật chung API-M1 (mục 1: giờ, dạng lỗi, `value` ở mục 3b).

**v1.01:** B11, B12 đã có mã theo `API-M1.md` v1.06 (mục 3e, 3g) và màn đã nối thật (K-GEOEX37); tệp này từ nay chỉ để tra lịch sử. Máy chủ còn chưa trả `solution`, `solutionSource`, `aiAnswer` (mục 3h).

## 1. Ba đường
| Đường | Ai | Việc |
|---|---|---|
| `GET /api/v1/teacher/quizzes/{id}/results` | thầy cô của lớp | cả lớp × từng câu |
| `PUT /api/v1/teacher/quizzes/{id}/students/{studentId}/questions/{questionId}/grade` | thầy cô của lớp | thân `{"correct": true}`; trả **nguyên** dạng của đường trên, đã tính lại |
| `GET /api/v1/student/quizzes/{id}/result` | em | chỉ sau giờ công bố |

FE chỉ gọi đường của em khi `GET …/quizzes/{id}` cho `status` = `submitted` | `time_up` | `missed` **và** `serverTime` ≥ `releaseAt`. Hai trường đó đã có ở API-M1, đừng bỏ. Máy chủ vẫn phải tự chặn.

## 2. Thầy cô
```json
{"serverTime": "…", "quiz": { "như Bài (thầy) ở API-M1 mục 2" },
 "questions": [{"number": 5, "questionId": "…", "type": "tra-loi-ngan", "points": 2, "stem": "…", "key": "1,41"}],
 "students": [{"studentId": "…", "name": "HS-3", "state": "submitted", "late": true, "total": 6, "provisional": true,
   "answers": [{"questionId": "…", "mark": "pending", "value": "1;41"}]}]}
```
- `questions`: đủ dạng câu như lúc làm bài (`options`, `statements`), thêm `key`: `"C"` · `{"a":true,"b":false,…}` · chuỗi đáp số.
- `students`: **mọi** em đang hoạt động, theo thứ tự danh sách lớp (FE không sắp lại, E01-SC3). Không có hạng.
- `state`: `not_started` · `in_progress` · `submitted` · `time_up` (tự chốt) · `missed`. `late: true` khi nộp muộn.
- `total`, `provisional`, `answers`: chỉ khi đã nộp; chưa nộp thì `answers: []`, không có `total` (không trả 0). Đã nộp thì `answers` đủ mọi câu, câu trống `mark: "blank"`.
- `mark`: `correct` · `wrong` · `partial` (đúng / sai một phần) · `pending` · `blank`. `earned` vắng khi `pending`.
- `value`: cần cho câu trả lời ngắn (đúng chuỗi em gõ).
- Câu thầy đã chấm: thêm `graded: {"by": "tên", "at": "…", "correct": true}` và `autoMark` (kết luận của máy trước khi chấm).

## 3. Em
```json
{"serverTime": "…", "quiz": { "như quiz ở API-M1 mục 3" },
 "attempted": true, "total": 9, "maxTotal": 10, "provisional": false,
 "questions": [{"number": 2, "questionId": "…", "type": "tn4", "points": 1, "stem": "…", "options": [],
   "key": "C", "chosen": "D", "mark": "wrong", "earned": 0, "solution": "…", "solutionSource": "ai"}]}
```
- Em không làm: `attempted: false`, không `total`, câu `mark: "blank"`, vẫn có `key`.
- Câu chờ: `mark: "pending"`, không `earned`. `provisional: true` khi còn câu chờ.
- Không có lời giải: **vắng** `solution` (FE coi chuỗi trắng là không có, hiện MSG-DT-20). `solutionSource`: `ai` (hiện nhãn "AI soạn") · `document` (không nhãn).

## 4. Mã lỗi
| Khi | Mã | `details[0]` | Màn hiện |
|---|---|---|---|
| thầy cô khác, mã bài lạ | 404 NOT_FOUND | - | "Không tìm thấy bài này." |
| học sinh gọi đường của thầy cô (D02-FC4) | 403 | - | không tới được màn |
| em gọi kết quả trước giờ công bố (E02-FC1) | 409 CONFLICT, MSG-DT-08; thân **không** có điểm, đáp án, lời giải | `status` / `NOT_RELEASED` | câu máy chủ |
| em lớp khác, đã rời lớp, mã lạ | 404 | - | câu máy chủ |
| chấm câu không phải trả lời ngắn, câu trống, hoặc em chưa nộp (D02-FC3) | 409 CONFLICT | `questionId` / `NOT_GRADABLE` | câu máy chủ trong hộp chấm |
| thiếu `correct` | 400 VALIDATION_FAILED | `correct` | câu máy chủ |

`message` phải là câu tiếng Việt hiện được. Màn hiện nguyên câu đó, giữ hộp chấm, điểm không đổi.

## 5. Lưu ý cho B04
Đường của em nằm dưới `/api/v1/student/quizzes…` nên đã ở danh sách được gọi khi đang khoá (mục 3c): em đang làm bài B thì vẫn xem được kết quả bài A, gồm đáp án và lời giải. B11 cần PO / Dev BE xác nhận chỗ này có chấp nhận không.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Ghi đã nối thật, ba trường còn thiếu | (Dev FE) Hank |
| v1.00 | 2026-12-31 | Bản đầu: ba đường, trường, mã lỗi | (Dev FE) Hank |
