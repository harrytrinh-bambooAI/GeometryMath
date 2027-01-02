# Soạn đề có AI: story Dev-Ready và tiêu chí nghiệm thu (S1–S5)
Phiên bản: v1.00 · 02/01/2027 · (BA) Kane · thẻ K-GEOEX111 · nguồn: `AI-SOAN-STORY.md` v1.00 (PO-160), `KE-HOACH-AI-SOAN-CHAM.md` v1.01, `KE-HOACH.md` v1.05, `M1-STORY.md` v1.15, `API-M1.md` v1.09, đọc mã nhánh `worktree-geo-input-lego` (không chạy app, không gọi AI)

## 0. Đọc trước

- `S/` = `app/server/src/main/java/vn/geo/server/` · `W/` = `app/web/src/features/`.
- Từ dùng: **đề nháp** = `exam_set` chưa duyệt · **đề thư viện** / **đề ngân hàng** = theo nguồn câu · **bản chụp** = câu đã chép vào đề (`exam_variant.body.cau[]`), sửa ở đây không đổi câu trong kho · **ứng viên** = câu hoặc phương án máy đề xuất, thầy cô chưa nhận · **dựng được hình** = có mô tả dựng mà `GeometryEngine` dựng và tính ra đáp số.
- Loại câu (`loai_cau`): `tn4`, `dung-sai`, `tra-loi-ngan`, `tu-luan`.
- AC viết dạng G (Given) / W (When) / T (Then). AC là kết quả người dùng hoặc API thấy. Đường dẫn API, tên cột, tên cờ là gợi ý cho Dev xác nhận.
- Chỗ BA đặt mặc định khi story PO chưa nói hoặc không khớp mã: ghi **[Qn]**, xem mục 8. Dev làm theo mặc định, không chờ.

### Phát hiện khi đọc mã (ảnh hưởng tới Dev)

1. **Câu trong đề không có mô tả dựng hình.** `VariantGenerator` chạy trên `solution_doc.figure` của đề "Của tôi" (`S/content/internal/variant/service/VariantService.java`). Câu thư viện chỉ có tệp ảnh hình (`figure_file`); câu ngân hàng sinh từ mẫu Python. Nối nguyên `VariantGenerator` thì A09 áp được 0 câu **[Q1]**.
2. Câu ngân hàng có `mau_cau`: 208 nhóm (mẫu, loại), 207 nhóm có từ 2 câu, phủ 1.773 / 1.774 câu, đáp số đã được máy kiểm khi nạp.
3. Hàm so đáp số bản 1 gọi được từ module `exam`: `S/content/api/ShortAnswerCheck.java`, trả `CORRECT` / `WRONG` / `PENDING`.
4. Đề ngân hàng chưa có `version` và chưa có đường sửa (`MSG-DT-43`). Đề thư viện sửa trọn gói bằng `PUT /api/exam/library/sets/{id}` (`S/exam/internal/web/LibraryExamController.java`).
5. Hạn 30 lượt soạn đã có: `AiQuota.takeComposeTurn` (`S/aigateway/api/quota/AiQuota.java`), nhận `classId` rỗng. Màn soạn đề không có lớp nên công tắc AI theo lớp không áp; chỉ áp tắt khẩn.

## 1. Quy tắc dùng chung

### 1.1 Quy tắc nghiệp vụ (BR)

| Mã | Quy tắc |
|---|---|
| BR-G01 | Chỉ sửa / đổi số / nhận ứng viên trên đề **nháp** của chính giáo viên. Đề đã duyệt: 409 (`MSG-DT-42`). Đề người khác: 404. Học sinh: 403. Chưa đăng nhập: 401. Thứ tự kiểm như `API-M1.md` mục 3f (PO-138). |
| BR-G02 | Mọi đường mới nằm sau `geo.dethi.quiz.enabled` (tắt: 404), áp cho cả hai nguồn đề. |
| BR-G03 | Mọi lần ghi vào đề gửi kèm `version` đúng số vừa đọc; lệch, thiếu, sai kiểu: 409 `version` / `STALE`, `MSG-DT-48`, không ghi. Ghi được thì +1. Đề ngân hàng thêm `version` (đề cũ coi là 1). |
| BR-G04 | **Nhãn nguồn** `AI soạn` (`nhan_nguon`): gắn khi chữ đề, phương án hoặc lời giải trong câu do AI viết. Giữ nguyên sau khi thầy cô sửa (G2). |
| BR-G05 | **Nhãn máy** (`nhan_may`), đúng một trong ba: `Đã kiểm chứng` (`da-kiem-chung`), `Cần xem lại` (`can-xem-lai`), `Thầy cô tự kiểm` (`tu-kiem`). Nhãn do máy chủ đặt; máy khách gửi lên thì 400 (trường lạ). |
| BR-G06 | **Hai đáp số khác nhau** khi `ShortAnswerCheck.check(x, y, r)` và `check(y, x, r)` đều `WRONG` (`r` = số chữ số làm tròn của câu, hoặc rỗng). Một chiều `CORRECT` hoặc `PENDING` (không đọc được, dài hơn 40 ký tự, quá gần) thì coi là **không khác**. Ví dụ: `√12` và `2√3` trùng; `0,5` và `1/2` trùng. |
| BR-G07 | Câu còn `Cần xem lại` mà chưa đánh dấu "Tôi đã kiểm đáp án" thì không duyệt được đề (cả hai nguồn). Dùng lại ô đánh dấu và đường `.../questions/{code}/check` đang có, mở cho câu `can-xem-lai`. `Thầy cô tự kiểm` không chặn duyệt. Câu chặn vì `can-xem-lai` báo `MSG-DT-57` (ưu tiên hơn `MSG-DT-15`); câu chỉ là đáp án AI chưa kiểm báo `MSG-DT-15`. |
| BR-G08 | Không câu, phương án nào do máy viết vào đề khi thầy cô chưa bấm nhận. Ứng viên lưu ở máy chủ; máy khách nhận bằng mã ứng viên, không gửi lại nội dung để máy chủ tin nhãn. |
| BR-G09 | **Lượt AI:** mỗi yêu cầu có gọi AI tính 1 lượt trong 30 lượt soạn / ngày / giáo viên. Không tính khi: công tắc tắt, tắt khẩn, đầu vào sai, AI lỗi hoặc trả về không dùng được (giao dịch lùi lại, như `exam_draft`). Quy tắc và đổi số không tính. |
| BR-G10 | **Công tắc** (đặt tên gợi ý): `geo.dethi.ai-distractor.enabled`, `geo.dethi.ai-similar.enabled`. Mặc định tắt ở bản vận hành, bật ở dev / test với mock. `GET /api/v1/account/features` trả thêm `aiDistractorEnabled`, `aiSimilarEnabled`. Tắt: nút AI ẩn, đường AI trả 404. |
| BR-G11 | AI chỉ nhận: chữ đề, phương án, đáp số, lời giải, loại, chủ đề, dạng, mức của **một** câu. Không gửi tên, mã người, lớp, bài học sinh. Đi qua `AiGateway`; mỗi task mới có mock và prompt riêng trong `S/aigateway/internal/AnthropicPrompts.java`; `ai_call_log` ghi được task mới (Dev xác nhận có cần migration, mới nhất hiện là V905). |

### 1.2 Thông báo (MSG)

Dùng lại: `MSG-DT-02` (tổng 10) · `MSG-DT-14`, `MSG-DT-15` (đáp án AI) · `MSG-DT-23` (đề có tự luận) · `MSG-DT-31` (chưa bật) · `MSG-DT-42` (đã duyệt) · `MSG-DT-48` (sửa ở nơi khác) · `MSG_COMPOSE` ("Hôm nay thầy cô đã dùng hết 30 lượt soạn với AI. Lượt mới mở lúc 00:00.", 429) · tắt khẩn: 403 "Trợ lý AI đang tạm tắt." (câu hiện có nói với học sinh, cần biến thể cho thầy cô, dùng `MSG-DT-64`) · mã chung 403 / 404 / 503 của `ErrorCode`.

Mới:

| Mã | Chữ hiện ra |
|---|---|
| MSG-DT-52 | Câu {n}: nhập chữ đề và đáp án. |
| MSG-DT-53 | Bốn phương án phải khác nhau về giá trị. Phương án {x} trùng phương án {y}. |
| MSG-DT-54 | Không đủ 3 phương án sai hợp lệ. Câu giữ nguyên dạng trả lời ngắn. |
| MSG-DT-55 | Câu này không đổi số được: {lý do}. |
| MSG-DT-56 | AI chưa viết được câu dùng được. Thầy cô thử lại. |
| MSG-DT-57 | Còn {n} câu "Cần xem lại". Xem và đánh dấu "Tôi đã kiểm đáp án" rồi duyệt. |
| MSG-DT-58 | Không có câu cũ để lấy lại. |
| MSG-DT-59 | Câu {n} chưa duyệt thang điểm. |
| MSG-DT-60 | Tổng điểm các tiêu chí phải bằng điểm của câu ({d}). |
| MSG-DT-61 | Em chưa có ảnh cho câu {các câu}. Nộp bài? |
| MSG-DT-62 | Tối đa 10 trang, mỗi trang tối đa 8 MB. |
| MSG-DT-63 | Còn {n} câu tự luận chưa chấm, chưa công bố được. |
| MSG-DT-64 | Trợ lý AI đang tạm tắt. Thầy cô vẫn soạn đề được. |

### 1.3 API đề xuất (Dev xác nhận)

Gốc: `/api/exams/{id}/questions/{code}/{so}` (`code` = mã đề, đề thư viện là `101`; `so` = số câu). Trả về khi ghi: chi tiết đề như `GET /api/exams/{id}`.

| Đường | Vào | Ra |
|---|---|---|
| `PATCH` gốc | `version`, và ít nhất một trong `de_bai`, `phuong_an{A..D}`, `y[]{nhan,menh_de,dung}`, `dap_an`, `loi_giai` | đề |
| `POST` gốc`/restore` | `version` | đề; không có bản trước: 409 `MSG-DT-58` |
| `POST` gốc`/distractors` | `version` | `{candidateId, options:[{noi_dung, nguon:"rule"\|"ai", loi}]}` (3 mục); thiếu: 409 `options` / `NOT_ENOUGH`, `MSG-DT-54` |
| `POST` gốc`/variant` | `version`, `mode: "numbers"\|"ai"` | `{candidateId, mode, question, nhan_may, nhan_nguon, reason, preselected}` |
| `POST` gốc`/candidates/{candidateId}/accept` | `version`, `options?` (3 chuỗi đã sửa, chỉ cho phương án sai) | đề; ứng viên lạ hoặc của câu khác: 404; câu đã đổi sau khi tạo ứng viên: 409 `STALE` |

## 2. Story S1 + S2

### US-DT-A07 · Sửa câu trong đề
Critical · S1 + S2 · sau: A02 · dùng lại `LibrarySetService`, `ExamSetService`, `W/dethi/library/LibraryReview.tsx`.

**BR**
- BR-A07-1: sửa được `de_bai`, phương án / ý, đáp án, lời giải. Không đổi `loai_cau`, chủ đề, mức, điểm qua đường này. Chữ đề và đáp án không rỗng (`MSG-DT-52`); `tn4` có đủ 4 phương án khác nhau theo BR-G06 (`MSG-DT-53`); đáp án `tn4` là một trong A–D.
- BR-A07-2: lần sửa đầu giữ **bản gốc** của câu (một bản). "Lấy lại câu cũ" trả câu về bản gốc, cả nhãn.
- BR-A07-3 (kiểm lại sau khi sửa, không gọi AI) **[Q2]**: (a) chữ đề đổi → `Thầy cô tự kiểm` (mô tả dựng cũ không còn đúng với đề); (b) chữ đề không đổi, đáp án đổi, câu có đáp số máy (`dap_so_engine` hoặc mô tả dựng) → khớp theo BR-G06 thì `Đã kiểm chứng`, lệch thì `Cần xem lại`; (c) không có đáp số máy → `Thầy cô tự kiểm`; (d) chỉ đổi lời giải → nhãn giữ nguyên. Máy không tự đổi đáp án.
- BR-A07-4: đổi đáp án thì xoá dấu "Đã kiểm" (G3). Đổi đáp án đúng của `tn4` không đảo phương án.
- BR-A07-5: "Thay câu" (ngân hàng) trên câu đã sửa thay cả câu, bỏ bản gốc đã giữ.

**Tiêu chí**
- AC-A07-01: G đề nháp `version`=1; W `PATCH` đổi `de_bai` câu 2; T 200, đọc lại thấy chữ mới, `version`=2, câu trong kho không đổi, các câu khác không đổi byte nào.
- AC-A07-02: G câu ngân hàng đáp án `2√3`, chữ đề giữ; W đổi đáp án thành `√12`; T `da-kiem-chung`. W đổi thành `3`; T `can-xem-lai`, đáp án lưu là `3` (máy không đổi lại).
- AC-A07-03: G câu bất kỳ; W đổi chữ đề; T `tu-kiem`, không có lượt gọi AI (`ai_call_log` không tăng).
- AC-A07-04: G câu đã sửa 2 lần; W `restore`; T chữ, phương án, đáp án, lời giải, nhãn bằng đúng lúc chưa sửa; gọi `restore` lần nữa → 409 `MSG-DT-58`.
- AC-A07-05: G câu `tn4`; W sửa phương án B thành giá trị trùng A (`1/2` và `0,5`); T 400, `MSG-DT-53`, không ghi, `version` giữ nguyên.
- AC-A07-06: W `PATCH` đề đã duyệt → 409 `MSG-DT-42`; `version` cũ → 409 `MSG-DT-48`; giáo viên khác → 404; học sinh → 403; thân có `nhan_may` → 400.
- AC-A07-07: G câu đáp án AI đã đánh dấu kiểm; W đổi đáp án; T dấu mất, duyệt đề bị chặn `MSG-DT-15`.

### US-DT-A08 · Ba phương án sai cho câu chỉ có đáp số
Critical · S1 + S2 · sau: A02 · task AI mới gợi ý `exam_distractor` (có mock).

**BR**
- BR-A08-1: nút chỉ có ở câu `tra-loi-ngan` trong đề nháp mà đáp số so được với chính nó (`ShortAnswerCheck.usable`) (G5). Không có ở `dung-sai`, `tu-luan`, `tn4`.
- BR-A08-2: phương án đúng = đáp án đang lưu của câu (từ kho hoặc máy). AI không được đổi.
- BR-A08-3: quy tắc chạy trước, theo thứ tự cố định: R1 quên / thừa chia 2 (×2, ÷2) · R2 nhầm căn (bỏ căn, thêm căn) · R3 nhầm cạnh với đường chéo (×√2, ÷√2, ×√3) · R4 nhầm đơn vị (×10, ÷10) · R5 đảo tử và mẫu. Cùng đầu vào cho cùng kết quả. Mỗi phương án ghi mã lỗi `loi`.
- BR-A08-4: đủ 3 từ quy tắc thì không gọi AI. Thiếu và công tắc bật thì gọi AI **một lần** để bù.
- BR-A08-5: một phương án sai hợp lệ khi: khác đáp án đúng và khác hai phương án kia (BR-G06); cùng đơn vị; đáp án đúng là số làm tròn thì phương án cùng số chữ số thập phân, ngược lại viết dạng chính xác (nguyên, phân số, căn, π); có π ở đáp án thì có π ở phương án; đáp án dương thì phương án dương **[Q3]**. Phương án AI không qua thì bỏ.
- BR-A08-6: không đủ 3 → không đổi câu, `MSG-DT-54`, không đệm (G4).
- BR-A08-7: nhận xong câu thành `tn4`: đáp án đúng đặt vào chữ cái đang ít câu đúng nhất trong mã đề (hoà thì theo A, B, C, D) (G10). Điểm theo điểm loại `tn4` của đề; đề chưa có thì giữ điểm câu. Tổng lệch 10 thì duyệt bị chặn `MSG-DT-02`. "Lấy lại câu cũ" trả về trả lời ngắn.
- BR-A08-8: có phương án từ AI thì gắn `AI soạn`; chỉ từ quy tắc thì không gắn.

**Tiêu chí**
- AC-A08-01: G câu đáp án `6`; W `distractors`; T đúng 3 phương án, đôi một khác nhau và khác `6` theo BR-G06, đều `nguon:"rule"`, không có lượt AI, câu trong đề chưa đổi.
- AC-A08-02: G đáp án `2√3`; T không phương án nào bằng `√12` hay cách viết khác của đáp án.
- AC-A08-03: G câu mà quy tắc ra ít hơn 3 phương án hợp lệ (ví dụ đáp án `0`), công tắc bật, mock trả 3 phương án hợp lệ; T đúng 3 phương án hợp lệ, phần thiếu có `nguon:"ai"`, tính 1 lượt.
- AC-A08-04: G mock trả phương án trùng đáp án đúng hoặc sai đơn vị; T các phương án đó bị bỏ; còn dưới 3 thì 409 `MSG-DT-54`, câu vẫn `tra-loi-ngan`, lượt không tính.
- AC-A08-05: G công tắc tắt, quy tắc thiếu; T 409 `MSG-DT-54`, không gọi AI. Quy tắc đủ 3 thì vẫn 200.
- AC-A08-06: W `accept` kèm `options` đã sửa; T câu thành `tn4` 4 phương án, đúng một đáp án đúng, lưu chữ thầy cô sửa; sửa thành trùng nhau → 400 `MSG-DT-53`.
- AC-A08-07: G mã đề có A=3, B=1, C=2, D=1 câu đúng; W nhận; T đáp án đúng ở B.
- AC-A08-08: G hết 30 lượt; W câu cần AI bù → 429 `MSG_COMPOSE`; câu đủ từ quy tắc → 200.

### US-DT-A09 · Đổi số bằng máy hình học
Critical · S1 (nút ở S2 cùng A07) · sau: A02 · `S/geometry/internal/variant/VariantGenerator.java`.

**BR**
- BR-A09-1 **[Q1]**: nguồn số mới, theo thứ tự: (a) câu có mô tả dựng hình phẳng → `VariantGenerator` (miền 1–100, đáp số máy đo lại); (b) câu ngân hàng → câu khác cùng `mau_cau` và cùng `loai_cau`, chưa có trong mã đề; (c) còn lại → không đổi được, nói lý do: "Câu không có mô tả dựng hình" / "Dạng này chưa hỗ trợ biến thể" / "Đề này không có số liệu để đổi" / "Không còn bộ số khác".
- BR-A09-2: giữ `loai_cau`, chủ đề, dạng, mức, điểm; `tn4` giữ chữ cái đáp án đúng.
- BR-A09-3: kết quả là ứng viên `Đã kiểm chứng`, chọn sẵn; không gắn `AI soạn`; không tính lượt; không theo công tắc AI (G8).
- BR-A09-4: không đổi được mà công tắc AI câu tương tự bật thì lời từ chối kèm nút "Viết câu tương tự bằng AI"; công tắc tắt thì không có nút.

**Tiêu chí**
- AC-A09-01: G câu ngân hàng có câu cùng mẫu; W `variant` `mode:"numbers"`; T 200, ứng viên khác chữ đề, cùng `mau_cau`, loại, mức, điểm, `da-kiem-chung`, `ai_call_log` không tăng.
- AC-A09-02: W `accept`; T câu được thay, `restore` trả về câu cũ.
- AC-A09-03: G câu thư viện không có mô tả dựng; T 409 `variant` / `UNSUPPORTED`, `MSG-DT-55` có lý do.
- AC-A09-04: G câu có mô tả dựng hình phẳng hợp lệ (dữ liệu thử); T đáp số bằng đáp số engine, bộ số khác đề gốc.
- AC-A09-05: G công tắc AI tắt; W đổi số câu đổi được; T vẫn 200.

### US-DT-A10 · AI viết câu tương tự
Critical · S1 + S2 · sau: A07 · mẫu luồng `S/exam/internal/draft/service/ExamDraftService.java` · task mới gợi ý `exam_similar` (có mock).

**BR**
- BR-A10-1: áp cho `tn4`, `tra-loi-ngan` (và `tu-luan` từ S5). Không có nút ở `dung-sai` **[Q4]**.
- BR-A10-2: AI trả: chữ đề, đáp số, lời giải, mô tả dựng (nếu có), 3 phương án sai (nếu câu gốc `tn4`). Chủ đề, dạng, mức, loại, điểm chép từ câu gốc; giá trị AI ghi khác thì bỏ qua.
- BR-A10-3: **loại bỏ** ứng viên (`MSG-DT-56`, 503, không tính lượt) khi: không phải JSON đúng dạng; thiếu chữ đề, đáp số hoặc lời giải; chữ đề sau chuẩn hoá (NFC, chữ thường, gộp khoảng trắng) trùng câu gốc hoặc câu khác trong đề.
- BR-A10-4: dựng được và đáp số AI khớp đáp số máy (BR-G06 ngược lại: `CORRECT`) → `Đã kiểm chứng`, lưu và hiện **đáp số máy**, chọn sẵn. Còn lại → `Cần xem lại`, không chọn sẵn, `dap_an_ai`=true, `reason` là một trong "máy không dựng được hình" / "đáp số AI khác máy tính" / "đề có chứa đáp số".
- BR-A10-5: đáp số xuất hiện nguyên trong chữ đề → `Cần xem lại` với lý do "đề có chứa đáp số" (dù máy khớp).
- BR-A10-6: câu gốc `tn4`: phương án sai lấy theo BR-A08-3…5 (quy tắc trước, phương án AI trong cùng lượt bù); không đủ 3 thì ứng viên là `tra-loi-ngan`, hiện `MSG-DT-54`.
- BR-A10-7: luôn gắn `AI soạn`. Chỉ khi `accept` câu mới vào đề và được ghi vào kho "Của tôi" của giáo viên đó **[Q5]**; ứng viên bỏ đi không vào đâu.

**Tiêu chí**
- AC-A10-01: G công tắc bật, mock khớp máy; W `variant` `mode:"ai"`; T 200, `AI soạn`, `da-kiem-chung`, `preselected`=true, đáp số bằng đáp số engine, câu trong đề **chưa** đổi, tính 1 lượt.
- AC-A10-02: G mock đáp số lệch; T `can-xem-lai`, `preselected`=false, `reason`="đáp số AI khác máy tính". Mock không có mô tả dựng → `reason`="máy không dựng được hình".
- AC-A10-03: W `accept` ứng viên `Cần xem lại`, rồi duyệt đề khi chưa đánh dấu; T accept 200, duyệt 409 `MSG-DT-57`; đánh dấu xong duyệt được.
- AC-A10-04: G câu gốc; T ứng viên cùng chủ đề, dạng, mức, loại, điểm.
- AC-A10-05: G mock trả đúng chữ đề câu gốc, hoặc JSON hỏng; T 503 `MSG-DT-56`, đề không đổi, lượt không tính.
- AC-A10-06: G bắt yêu cầu gửi tới cổng AI trong test; T không chứa tên giáo viên, tên / mã học sinh, mã lớp, mã tổ chức.
- AC-A10-07: G công tắc tắt → 404; tắt khẩn → 403 `MSG-DT-64`; hết lượt → 429 `MSG_COMPOSE`; cả ba không gọi AI.
- AC-A10-08: G ứng viên tạo ở `version` 3, câu đó vừa sửa; W `accept`; T 409 `STALE`, không ghi.

### US-DT-A11 · Nhãn, xem trước, công tắc
High · S2 · sau: A07, A08, A10 · `W/dethi`, `UX-DE-THI.md` mục 7.

**BR**
- BR-A11-1: màn duyệt hiện ở từng câu nhãn nguồn (nếu có) và đúng một nhãn máy, có chữ, không chỉ màu.
- BR-A11-2: "Xem trước như học sinh": không đáp án, lời giải, nhãn nguồn, nhãn máy.
- BR-A11-3: phản hồi API cho học sinh trước giờ công bố không có đáp án, lời giải, `nhan_may`, `nhan_nguon`, bản gốc, ứng viên. Sau công bố, em thấy `AI soạn` ở câu có nhãn, không thấy nhãn máy **[Q6]**.
- BR-A11-4: công tắc AI tắt: ẩn nút AI; Sửa, đổi số, phương án sai bằng quy tắc, đổi câu, duyệt, giao dùng như cũ.

**Tiêu chí**
- AC-A11-01: G đề có 4 câu đủ 3 nhãn máy và 1 câu `AI soạn`; T màn duyệt hiện đúng từng nhãn; ở 390 px không nhãn nào bị cắt.
- AC-A11-02: G còn 2 câu `Cần xem lại` chưa đánh dấu; W duyệt (nút hoặc API); T 409, `MSG-DT-57` với n=2, đề vẫn nháp.
- AC-A11-03: W xem trước; T không có chuỗi đáp án, lời giải, nhãn trong DOM.
- AC-A11-04: G bài đã giao chưa công bố; W em gọi API bài; T JSON không có các trường ở BR-A11-3.
- AC-A11-05: G `aiSimilarEnabled`=false, `aiDistractorEnabled`=false; T không có nút AI, các nút còn lại bấm được; gọi thẳng API AI → 404.

### 2.1 Trạng thái và ma trận dữ liệu × giao diện

| Tình huống | Nút Sửa | Phương án sai | Đổi số / câu tương tự | Người dùng thấy |
|---|---|---|---|---|
| Đề không có câu | không có | không có | không có | `MSG-DT-25` |
| Đề đã duyệt | ẩn | ẩn | ẩn | chỉ đọc |
| Câu `tra-loi-ngan`, đáp số so được | có | có | có | |
| Câu `tra-loi-ngan`, đáp số không so được | có | ẩn | có | |
| Câu `tn4` | có | ẩn | có | |
| Câu `dung-sai` | có | ẩn | chỉ đổi số | |
| Đang chờ AI | khoá trên câu đó | khoá | khoá | "Đang viết…", câu cũ giữ nguyên |
| AI lỗi / quá giờ | có | có | có | `MSG-DT-56` hoặc câu chung 503 / 504, nút thử lại |
| Hết lượt | có | chỉ quy tắc | đổi số được, AI báo hết | `MSG_COMPOSE` |
| Công tắc AI tắt | có | chỉ quy tắc | chỉ đổi số | nút AI ẩn |
| Tắt khẩn | có | chỉ quy tắc | chỉ đổi số | `MSG-DT-64` |
| Câu không dựng được hình | có | có | đổi số: ngân hàng còn câu cùng mẫu thì được, không thì `MSG-DT-55`; AI: ra `Cần xem lại` | nhãn + lý do |
| Đề vừa sửa ở nơi khác | | | | `MSG-DT-48`, đọc lại đề |

## 3. Story S3 + S4

### US-DT-A12 · Bộ ca kiểm và bộ đo 60 câu
High · S3 · sau: dạng dữ liệu của A08, A10.

**BR (đặc tả bộ đo)**
- BR-A12-1: 60 câu từ kho thư viện (`artifacts/GEO/materials/input`): 30 `TN`, 30 `TL`; chỉ câu có đề **và lời giải từ tài liệu** (trường `solution` của items, không dùng lời giải AI), không cần hình. Hiện có 783 `TN` và 702 `TL` đạt điều kiện.
- BR-A12-2: chia đều theo chuyên đề (nhãn `M`): lấy vòng tròn mỗi chuyên đề một câu, hạt giống cố định. Tệp bộ đo chỉ chứa mã câu, chuyên đề, loại; chạy lại ra đúng 60 mã đó. Không commit chữ đề, lời giải, đáp án.
- BR-A12-3: đo phương án sai: 30 câu `TN`, chỉ đưa đề + đáp án đúng (chữ của phương án đúng), bỏ 4 phương án gốc. Câu có đáp án không so được: ghi "không áp dụng", không thay câu khác, báo số.
- BR-A12-4: đo câu tương tự: cả 60 câu; ghi mỗi câu "dựng được / không".
- BR-A12-5: script đọc kết quả, in bảng mỗi câu một dòng và chỉ số:

| Chỉ số | Mẫu số | Ngưỡng | Công tắc |
|---|---|---|---|
| M1 phương án sai trùng đáp án đúng (BR-G06) | mọi phương án sai sinh ra | 0 % | phương án sai |
| M2 4 phương án khác nhau đôi một, cùng đơn vị và kiểu (BR-A08-5) | câu ra đủ 3 phương án | 100 % | phương án sai |
| M3 phương án sai ra từ lỗi hay gặp (người chấm) | 30 câu | ≥ 80 % | phương án sai |
| M4 đáp số AI khớp máy hình học | câu **dựng được**, ghi kèm tỉ lệ dựng được | ≥ 90 % | câu tương tự |
| M5 đúng dạng, mức, đủ dữ kiện (người chấm) | 30 câu | ≥ 85 % | câu tương tự |
| M6 lộ đáp số, trùng câu gốc, lỗi tiếng Việt | mọi câu sinh ra | 0 câu | cả hai |
| M7 tự luận: tổng thang = điểm câu / lời giải đúng | 30 câu `TL` | 100 % / ≥ 85 % | câu tương tự |
| M8 câu máy viết tới học sinh khi chưa nhận | e2e | 0 | cả hai |
| M9 tiền và thời gian mỗi câu (`ai_call_log`) | mọi lượt | ghi số; tổng ≤ 5 USD | không chặn |

- BR-A12-6: câu không dựng được nào cũng không có thì M4 ghi "chưa đo được" và coi là **chưa đạt**.
- BR-A12-7: M3, M5, M7 phần nội dung do (Tester) Helen chấm, Harry soát 5 câu bất kỳ (G9).

**Tiêu chí**
- AC-A12-01: W chạy lệnh chọn bộ hai lần; T cùng 60 mã, đúng 30 `TN` + 30 `TL`, mọi câu có lời giải tài liệu, không cần hình.
- AC-A12-02: T chênh số câu giữa hai chuyên đề còn câu để lấy không quá 1.
- AC-A12-03: G tệp kết quả mock có 1 phương án trùng đáp án; W chạy script chấm; T M1 > 0, in mã câu, mã thoát khác 0.
- AC-A12-04: T script chạy được hoàn toàn bằng mock, không cần khoá, in đủ M1, M2, M4, M6, M7 (phần tổng), M9.
- AC-A12-05: T `git diff` của lát không chứa chữ đề / lời giải của 60 câu.
- AC-A12-06: e2e mock: hai loại câu (`tn4`, `tra-loi-ngan`) đi qua đổi câu → sửa → phương án sai → câu tương tự → duyệt → giao → em làm; 0 câu chưa nhận xuất hiện ở màn em.

### US-DT-A13 · Đo AI thật và hướng dẫn bấm thử
High · S4 · sau: A11, A12.

**BR**
- BR-A13-1: mỗi cấu hình chạy 3 lượt, luôn kèm lệnh mốc `soan_cau` của `S/aigateway/internal/CauLenh.java` trên cùng bộ câu.
- BR-A13-2: trần 5 USD cho cả đợt đo (trong 100 USD còn lại). Script cộng tiền sau mỗi lượt, dừng trước lượt làm vượt trần, xuất số đã có và ghi "dừng do chạm trần". Chạy thử 3 câu trước để ước giá; ước vượt trần thì giảm số cấu hình, không giảm số câu.
- BR-A13-3: dòng đầu báo cáo là tỉ lệ câu dựng được. Mỗi dòng: mã câu, câu gốc, câu AI, đáp số AI, đáp số máy, đạt / không (bảng có chữ sách để ngoài repo công khai; repo chỉ giữ mã câu và số).
- BR-A13-4: chỉ số của công tắc nào không đạt (lấy lượt **xấu nhất** trong 3) thì công tắc đó giữ tắt **[Q7]**.
- BR-A13-5: khoá AI đi thẳng từ máy chủ tới nhà cung cấp; không proxy.

**Tiêu chí**
- AC-A13-01: T báo cáo có 3 lượt cho mỗi cấu hình và lệnh mốc, đủ M1–M9, mỗi chỉ số ghi đạt / không so ngưỡng.
- AC-A13-02: T tổng tiền trong `ai_call_log` của đợt ≤ 5 USD; W đặt trần thử 0,01 USD; T script dừng và vẫn xuất bảng.
- AC-A13-03: T hướng dẫn gồm các bước: đăng nhập khách giáo viên → Soạn đề → Đổi câu → Sửa → phương án sai → câu tương tự → xem nhãn → Xem trước → duyệt → giao; đọc được ở 390 px.
- AC-A13-04: T báo cáo nêu rõ công tắc nào đề nghị bật, công tắc nào giữ tắt, và vì sao.

## 4. Story S5 (bản 2, giữ mã; nghiệm thu gốc `KE-HOACH.md` mục 3 vẫn giữ)

### US-DT-A05 (bản 2) · Câu tự luận trong đề, thang điểm theo bước
Medium · S5 · sau: A01, A07 · rubric có phiên bản ở `S/assessment/internal/rubric/` (hiện một thang cho cả bài, cần thang theo câu).

**BR**
- BR-A05-1: đề thư viện trộn được `tu-luan` với trắc nghiệm.
- BR-A05-2: mỗi câu tự luận có 1–10 tiêu chí, mỗi tiêu chí là bội dương của 0,25, tổng = điểm câu (`MSG-DT-60`).
- BR-A05-3: thang nháp dựng từ lời giải bằng quy tắc, không AI: mỗi bước một tiêu chí, quá 10 bước thì gộp các bước cuối; số tiêu chí không quá điểm câu / 0,25; chia đều theo 0,25, phần dư dồn tiêu chí cuối. Không tách được bước → 1 tiêu chí bằng cả điểm câu.
- BR-A05-4: thầy cô sửa và duyệt thang từng câu. Chữ đề, lời giải, đáp án, điểm câu đổi (sửa, đổi số, nhận câu AI) → thang dựng lại hoặc giữ chữ nhưng về **chưa duyệt**.
- BR-A05-5: còn câu chưa duyệt thang thì không duyệt được đề (`MSG-DT-59`). Câu `AI soạn`: nút duyệt thang hiện lời giải cạnh thang, duyệt là duyệt cả hai.
- BR-A05-6: đề có tự luận chỉ giao được khi công tắc chụp bài (BR-B06-1) bật; tắt thì giữ `MSG-DT-23`. Đã giao thì thang và lời giải bất biến.

**Tiêu chí**
- AC-A05-01: G câu 2,0 điểm, lời giải 3 bước; T thang nháp 0,50 + 0,50 + 1,00, trạng thái chưa duyệt, không lượt AI.
- AC-A05-02: W lưu thang tổng 1,75 cho câu 2,0, hoặc tiêu chí 0,3, hoặc 11 tiêu chí; T 400, `MSG-DT-60` (hoặc lỗi trường), không ghi.
- AC-A05-03: G thang đã duyệt; W sửa lời giải hoặc đổi số; T thang về chưa duyệt.
- AC-A05-04: W duyệt đề còn 1 thang chưa duyệt; T 409 `MSG-DT-59`.
- AC-A05-05: G công tắc chụp bài tắt; W giao đề có tự luận; T 409 `HAS_ESSAY`, `MSG-DT-23`.

### US-DT-B06 (bản 2) · Chụp bài tự luận theo câu
Medium · S5 · sau: A05 · `W/s5e4/submit/SubmitPage.tsx`, `app/server/src/main/java/vn/geo/server/assessment/internal/submit/service/SubmitRules.java`, `S/assessment/internal/storage/`.

**BR**
- BR-B06-1: công tắc riêng (gợi ý `geo.dethi.essay-photo.enabled`), mặc định tắt mọi bản vận hành; chỉ bật ở máy thử, bài do đội tự viết.
- BR-B06-2: tối đa 10 trang mỗi lượt làm, mỗi trang ≤ 8 MB, JPEG / PNG / HEIC (`MSG-DT-62`). Kéo đổi thứ tự được.
- BR-B06-3: mỗi trang gắn được một hoặc nhiều câu tự luận của đề.
- BR-B06-4: nộp khi còn câu tự luận chưa có ảnh thì hỏi `MSG-DT-61`, em vẫn nộp được. Màn chụp nhắc không ghi họ tên lên bài.
- BR-B06-5: ảnh mờ thì nhắc chụp lại, không chặn nộp (ngưỡng mờ: Dev đề xuất, xem DoR).
- BR-B06-6: sau khi nộp hoặc hết giờ không thêm, bỏ, đổi trang (`MSG-DT-09`). Ảnh lưu mã hoá, chỉ em đó và thầy cô của lớp đọc được.

**Tiêu chí**
- AC-B06-01: G bật công tắc, đề có 2 câu tự luận; W em tải 3 trang, gắn trang 1–2 câu A, trang 2–3 câu B, đổi thứ tự, nộp; T máy chủ giữ đúng thứ tự và liên kết.
- AC-B06-02: W trang thứ 11 hoặc tệp 9 MB hoặc tệp PDF; T từ chối, `MSG-DT-62` (PDF: 415), các trang cũ còn.
- AC-B06-03: G câu B chưa có ảnh; W nộp; T hỏi `MSG-DT-61` nêu câu B; chọn nộp thì nộp được.
- AC-B06-04: G công tắc tắt; T không có nút chụp, API ảnh 404.
- AC-B06-05: G em khác hoặc giáo viên lớp khác; W đọc ảnh; T 404.
- AC-B06-06: HEIC trên iPhone thật: **TBD** cho đến khi có máy thử; không ghi đạt.

### US-DT-D03 (bản 2) · Chấm tay theo thang từng câu
Medium · S5 · sau: A05, B06 · `W/s5e4/review/`.

**BR**
- BR-D03-1: màn chấm hiện ảnh trang đã gắn câu, chữ đề, lời giải mẫu, thang đúng bản đã duyệt cùng đề. Không gợi ý điểm AI, không lượt AI.
- BR-D03-2: điểm mỗi tiêu chí từ 0 đến điểm tiêu chí, bội 0,25; nhận xét tuỳ chọn theo tiêu chí.
- BR-D03-3: chấm lần lượt cả lớp theo từng câu; "Em kế" giữ nguyên câu.
- BR-D03-4: tổng đề = trắc nghiệm máy chấm + tự luận. Còn câu tự luận của em đã nộp chưa chấm thì không công bố được, kể cả tới giờ công bố; em thấy "chờ thầy cô" (`MSG-DT-63` cho thầy cô).
- BR-D03-5: câu tự luận không có ảnh vẫn chấm được (mặc định không tự cho 0; thầy cô bấm 0).

**Tiêu chí**
- AC-D03-01: G thang 0,50 + 0,50 + 1,00; W chấm 0,50 / 0,25 / 0,75; T điểm câu 1,50, tổng đề cộng đúng.
- AC-D03-02: W gửi 0,75 cho tiêu chí 0,50, số âm hoặc 0,1; T 400, không ghi.
- AC-D03-03: G 2 em; W "Em kế"; T sang em 2, cùng câu.
- AC-D03-04: G còn 1 câu chưa chấm; W công bố; T 409 `MSG-DT-63`; em đọc kết quả không thấy điểm, đáp án, lời giải.
- AC-D03-05: G giáo viên khác; W đọc hoặc ghi; T 404.
- AC-D03-06: T chấm trọn một bài không tăng `ai_call_log`.

## 5. Dữ liệu mẫu

Dùng lớp `11A-thử`, `GV-1`, `HS-1`, `HS-2` như `M1-STORY.md` mục 0. Đề `Đ-2` (thư viện, câu do đội tự viết): C1 `tn4` đáp án B · C2 `tra-loi-ngan` đáp án `6` · C3 `tra-loi-ngan` đáp án `2√3` · C4 `tu-luan` 2,0 điểm, lời giải 3 bước (chỉ S5). Đề `Đ-3` (ngân hàng): 1 mã, ma trận `TN-THPT-764`. Mock AI cần các biến thể: khớp máy, lệch máy, không mô tả dựng, JSON hỏng, trùng câu gốc, phương án trùng đáp án, phương án sai đơn vị, chứa đáp số.

## 6. DoR

| Story | AC | BR | MSG | API | Dữ liệu mẫu | Phụ thuộc | Đủ? · còn thiếu |
|---|---|---|---|---|---|---|---|
| A07 | 7 | 5 | đủ | 1.3 | Đ-2, Đ-3 | A02 có mã | Đủ (theo mặc định Q2) |
| A08 | 8 | 8 | đủ | 1.3 | Đ-2 | A02 | Đủ (Q3). Dev chốt prompt và khuôn trả của task mới |
| A09 | 5 | 4 | đủ | 1.3 | Đ-3 | A02 | Đủ theo mặc định Q1. Thiếu dữ liệu thử có mô tả dựng cho AC-A09-04 (QC / Dev tạo) |
| A10 | 8 | 7 | đủ | 1.3 | mock | A07 | Thiếu: khuôn mô tả dựng AI trả (dùng lại khuôn `exam_draft`, Dev xác nhận bộ dựng nào) và nơi lưu kho "Của tôi" (Q5) |
| A11 | 5 | 4 | đủ | features | Đ-2 | A07, A08, A10 | Đủ. Chưa có khung màn Designer cho nhãn và hộp ứng viên; Dev FE theo `UX-DE-THI.md` mục 7 |
| A12 | 6 | 7 | không cần | script | kho thư viện | dạng dữ liệu A08, A10 | Đủ |
| A13 | 4 | 5 | không cần | script | bộ 60 câu | A11, A12; khoá AI | Đủ. Rủi ro: 5 USD có thể không đủ cho 3 lượt × mọi cấu hình (BR-A13-2) |
| A05 | 5 | 6 | đủ | **chưa đặc tả** | Đ-2 C4 | A01, A07 | **Chưa đủ**: đường API thang theo câu, migration; Dev đề xuất trước khi code |
| B06 | 6 | 6 | đủ | **chưa đặc tả** | ảnh đội tự viết | A05 | **Chưa đủ**: đường API ảnh, ngưỡng ảnh mờ, máy iPhone, khung màn chụp (Designer) |
| D03 | 6 | 5 | đủ | **chưa đặc tả** | như B06 | A05, B06 | **Chưa đủ**: đường API chấm, khung màn chấm (Designer); đổi luật công bố tự động (BR-D03-4) |

## 7. Truy vết story ↔ AC ↔ BR ↔ lát

| Story | AC | BR | Lát |
|---|---|---|---|
| US-DT-A07 | AC-A07-01…07 | BR-A07-1…5, BR-G01…07 | S1, S2 |
| US-DT-A08 | AC-A08-01…08 | BR-A08-1…8, BR-G06, G08…11 | S1, S2 |
| US-DT-A09 | AC-A09-01…05 | BR-A09-1…4, BR-G01…03, G08 | S1 (nút: S2) |
| US-DT-A10 | AC-A10-01…08 | BR-A10-1…7, BR-G04, G05, G07…11 | S1, S2 |
| US-DT-A11 | AC-A11-01…05 | BR-A11-1…4, BR-G04, G05, G07, G10 | S2 |
| US-DT-A12 | AC-A12-01…06 | BR-A12-1…7 | S3 |
| US-DT-A13 | AC-A13-01…04 | BR-A13-1…5 | S4 |
| US-DT-A05 (bản 2) | AC-A05-01…05 | BR-A05-1…6 | S5 |
| US-DT-B06 (bản 2) | AC-B06-01…06 | BR-B06-1…6 | S5 |
| US-DT-D03 (bản 2) | AC-D03-01…06 | BR-D03-1…5 | S5 |

## 8. Câu hỏi cho PO (mặc định TẠM, Dev làm theo, không chờ)

| # | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| Q1 | A09 nói đổi số bằng `VariantGenerator`, nhưng không câu nào trong đề có mô tả dựng hình phẳng. Đổi số bằng gì? | Câu ngân hàng: lấy câu khác cùng mẫu (đã kiểm đáp số). Giữ đường `VariantGenerator` cho câu có mô tả dựng. Câu thư viện: báo không đổi được, mời AI |
| Q2 | A07: sửa chữ đề thì máy không có mô tả dựng mới. Có gọi AI đọc lại đề để dựng không? | Không. Đổi chữ đề → "Thầy cô tự kiểm" |
| Q3 | "Cùng kiểu biểu thức" hiểu thế nào? | Theo BR-A08-5 |
| Q4 | Câu đúng / sai 4 ý có "AI viết câu tương tự" không? | Không (không có một đáp số để máy so) |
| Q5 | Câu AI đã duyệt vào kho "Của tôi" rồi có chọn lại vào đề khác được không? | Bản này chỉ lưu, chưa chọn lại từ màn soạn |
| Q6 | Học sinh có thấy nhãn "AI soạn" không? | Chỉ sau công bố |
| Q7 | Ngưỡng tính trên lượt nào trong 3 lượt? | Lượt xấu nhất |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 02/01/2027 | Tạo: 10 story Dev-Ready, BR, MSG-DT-52…64, API đề xuất, ma trận trạng thái, đặc tả bộ đo, DoR, truy vết, Q1–Q7 | (BA) Kane |
