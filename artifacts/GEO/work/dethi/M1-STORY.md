# Bản mock 1: đề trắc nghiệm từ kho, giao, em làm trên app, máy chấm
Phiên bản: v1.01 · 2026-12-31 · (BA) Celine, nghiệm thu (PO) Mia · thẻ K-GEOEX3, K-GEOEX4 · nguồn: `KE-HOACH.md` v1.00, `HIEN-TRANG.md` v1.00, đọc mã (không chạy app) · chưa được Harry duyệt, chưa viết mã

## 0. Đọc trước
- Viết tắt: `S/` = `app/server/src/main/java/vn/geo/server/` · `W/` = `app/web/src/features/` · **thư viện** = 3.650 câu (`lego_item`) · **ngân hàng** = 1.774 câu máy sinh (`exam_bank_item`).
- Từ dùng: **đề** = bộ đề đã duyệt (`exam_set`) · **bài giao** = đề giao cho một lớp · **lượt làm** = một em làm một bài giao · **công bố** = giờ em được xem điểm, đáp án, lời giải · **chờ thầy cô** = máy không tự kết luận đúng / sai.
- M1 chỉ có ba loại câu: một đáp án (TN), đúng / sai 4 ý (ĐS), trả lời ngắn (TLN). Một mã đề. Không tự luận, ảnh, AI.
- Dạng "Dev xác nhận" là gợi ý kỹ thuật; kết quả người dùng thấy (G/W/T) mới là tiêu chí.
- Dữ liệu mẫu cho mọi G/W/T: lớp `11A-thử`, thầy `GV-1`, em `HS-1`, `HS-2`; đề `Đ-1` gồm 2 TN × 1,0 (đáp án B, C), 1 ĐS × 4,0 (đáp án Đ,S,Đ,S), 2 TLN × 2,0 (đáp án `0,5`; `1,41` làm tròn); tổng 10; thời gian 15 phút; mở 08:00, hạn 09:00, công bố 09:00.

Mã tiêu chí: `US-DT-<story>` + đuôi, ví dụ `A01-SC1` (luồng đúng), `A01-FC1` (luồng lỗi).

## 1. Thông báo dùng chung
| Mã | Chữ hiện ra |
|---|---|
| MSG-DT-01 | Ô "{ô}" thiếu {n} câu. Thầy cô giảm số câu hoặc đổi bộ lọc. |
| MSG-DT-02 | Tổng điểm phải bằng 10. (đang có: `MSG_10`) |
| MSG-DT-03 | Bộ đề chưa duyệt, chưa giao được. (đang có) |
| MSG-DT-04 | Bài mở lúc {giờ, ngày}. |
| MSG-DT-05 | Em còn {n} câu chưa làm. Nộp bài? |
| MSG-DT-06 | Đang mất mạng. Bài làm được giữ trên máy này và sẽ gửi lại. |
| MSG-DT-07 | Đã hết giờ. Bài đã được nộp. |
| MSG-DT-08 | Đã nộp. Điểm hiện lúc {giờ, ngày}. |
| MSG-DT-09 | Bài đã nộp, không sửa được. |
| MSG-DT-10 | Hết hạn làm bài. |
| MSG-DT-11 | Câu này chờ thầy cô xem. |
| MSG-DT-12 | Điểm tạm tính: còn {n} câu chờ thầy cô. |

## 2. Story
### US-DT-A01 · Lấy câu từ hai kho vào đề
**Luồng chính:** thầy mở `/gv/ra-de` → chọn nguồn "Thư viện" (lọc chuyên đề, loại câu, chữ trong đề) hoặc "Ngân hàng" (theo ma trận đang có) → chọn câu → câu được chép nguyên vào mã đề.
**Luồng lỗi:** lọc không ra câu → danh sách trống, giữ bộ lọc; thiếu câu → MSG-DT-01; kho chưa nạp → nguồn đó mờ, ghi "Kho chưa nạp".
- **A01-SC1** Given thư viện đã nạp; When GV-1 lọc "Oxyz" + "Trả lời ngắn"; Then chỉ thấy TLN Oxyz còn dùng được (luật A03), mỗi câu ghi tên nguồn, mức "chưa gắn".
- **A01-SC2** Given đề đã duyệt có câu thư viện X; When kho sửa chữ / đáp án của X rồi nạp lại; Then đề, màn em làm và điểm vẫn theo bản chép.
- **A01-SC3** Given ma trận `TN-THPT-764`; When chọn "Ngân hàng"; Then đề có 12 TN, 4 ĐS, 6 TLN, 1 mã.
- **A01-FC1** Given câu X đã trong đề; When thêm X lần nữa; Then không thêm, nút ghi "Đã có trong đề".
- **Dữ liệu:** `lego_item` (format, stem, parts, choices, answer, solution, source_label, has_figure), lời giải từng bước (đáp án AI khi nguồn không ghi), nhãn chuyên đề `M`; `exam_bank_item.body`.
- **Dùng lại:** `S/content/internal/lego/repo/LegoCatalogRepository.java`, `S/exam/internal/domain/Assembler.java`, `ExamSetService`, `exam_variant.body` (cùng hình dạng `cau[]`), `W/s5e2/ExamFormPage.tsx`.
- **Thêm:** API liệt kê / lọc thư viện cho đề (hiện chỉ tìm qua phiên soạn đề); hàm đổi câu thư viện sang `cau[]` (bỏ tiền tố "A. " trong `choices`, giữ thứ tự A–D; ĐS 4 ý a–d); đáp án chuẩn = đáp án nguồn, thiếu thì `final` của lời giải và gắn "đáp án AI".

### US-DT-A02 · Lập, xem, đổi câu, duyệt đề
**Luồng chính:** đặt tên, số câu và điểm mỗi câu từng phần, thời gian (phút, số nguyên 5–180) → máy lắp hoặc thầy chọn tay → xem trước như em thấy → đổi câu → duyệt.
**Luồng lỗi:** tổng ≠ 10 → MSG-DT-02; thiếu câu → MSG-DT-01, không lấy câu ngoài kho / bộ lọc; đổi câu khi không còn câu thay → MSG-DT-01, giữ câu cũ.
- **A02-SC1** Given đề nháp Đ-1; When xem trước; Then thấy đúng chữ, công thức, thứ tự phương án như màn em làm; đáp án chỉ hiện khi thầy bật "Xem đáp án".
- **A02-SC2** Given đề nháp; When đổi câu 2; Then câu 2 thành câu khác cùng loại, điểm giữ nguyên, câu khác không đổi.
- **A02-SC3** Given đề tổng 10; When duyệt; Then nhãn "Giáo viên đã duyệt", không đổi câu được nữa.
- **A02-FC1** Given tổng 9,5; When duyệt; Then MSG-DT-02, đề vẫn nháp.
- **Dữ liệu:** như A01; `exam_set` (status, params), `exam_variant`.
- **Dùng lại:** `ExamFormService` (ràng buộc), `Replacer`, `/api/exams`, `/preview`, `/{id}/replace`, `/{id}/approve`, `W/s5e2/ExamSetPage.tsx`.
- **Thêm:** lập đề không ma trận (thư viện; `matrix_code` đặt giá trị riêng, Dev xác nhận); số mã đề khoá ở 1; loại ma trận `CK2-L11` khỏi M1 (có 2 câu tự luận).

### US-DT-A03 · Lọc câu không dùng được, ghi nguồn
**Luồng chính:** kho chỉ trả câu qua bốn luật loại, theo thứ tự: (L1) đề cần hình; (L2) đáp án lệch, đề tự mâu thuẫn hoặc cờ `nghi-dap-an-nguon-sai`, `de-mau-thuan`, `nhieu-dap-an`, `de-thieu-du-kien`, `khong-giai-duoc`, `can-hinh`; (L3) TN ≠ 4 phương án, ĐS ≠ 4 ý; (L4) không có đáp án máy đọc được.
**Luồng lỗi:** tệp so đáp án / lời giải chưa nạp → không coi là "sạch": nguồn thư viện đóng.
- **A03-SC1** Given thư viện đã nạp; When mở nguồn "Thư viện"; Then đầu danh sách ghi số câu bị loại theo từng lý do, khớp script mục 6.
- **A03-SC2** Given câu có lời giải hoặc đáp án AI; When duyệt đề hoặc xem lời giải sau công bố; Then có nhãn "AI soạn".
- **A03-FC1** Given câu `has_figure = true` (kể cả có `figure_file`); When lọc hoặc tìm theo mã; Then không hiện, không thêm được vào đề.
- **Dữ liệu:** `has_figure`, `figure_file`, cờ lời giải, `solutions/COMPARE.jsonl` (trạng thái `lech`), `choices`, `parts`.
- **Dùng lại:** `LegoStepSolutions.blocksAnswer`, `answerMatch` (`LegoAnswerMatch`), nhãn nguồn `origin`, `source_label`.
- **Thêm:** bộ lọc L1–L4 ở máy chủ (không lọc ở web). L1 rộng hơn KE-HOACH vì app chưa phát tệp hình (mục 7, V1).

### US-DT-B01 · Giao đề cho lớp
**Luồng chính:** `/gv/bai-co-cham` → chọn đề đã duyệt, lớp của mình, giờ mở, hạn nộp, thời gian làm (mặc định theo đề), giờ công bố (mặc định = hạn nộp) → giao. Trắc nghiệm không hỏi rubric, không hỏi chế độ chấm.
**Luồng lỗi:** đề nháp → MSG-DT-03; lớp người khác → không thấy (NOT_FOUND); giờ mở ≥ hạn, hạn ≤ bây giờ, công bố < hạn → báo tại ô, không tạo bài; lớp lưu trữ → không có trong danh sách chọn.
- **B01-SC1** Given Đ-1 đã duyệt; When giao cho 11A-thử như dữ liệu mẫu; Then HS-1 thấy bài trong "Bài cần làm"; trước 08:00 chỉ có tên, lớp, giờ mở, hạn (MSG-DT-04).
- **B01-SC2** Given đã có em bắt đầu; When thầy sửa bài giao; Then chỉ kéo dài được hạn, lùi muộn hơn giờ công bố; không đổi đề, không rút ngắn thời gian.
- **B01-FC1** Given đề nháp; When gọi API giao; Then 409 + MSG-DT-03, không có bài giao.
- **Dữ liệu:** `graded_assignment` (class, exam_set_id, exam_code, due_at, release_mode, release_at) + cần thêm giờ mở, số phút.
- **Dùng lại:** `/api/v1/teacher/graded-assignments`, `ExamSetGuard.requireAssignable`, `ownedClass`, `W/s5e4/assign/GradedPage.tsx`.
- **Thêm:** chỗ chọn đề; bỏ bắt buộc rubric khi đề không có tự luận (cột `rubric_version_id` đang `NOT NULL`; Dev xác nhận sửa bảng này hay bảng riêng); giờ mở, số phút; mặc định `at_time` = hạn nộp.

### US-DT-B02 · Em làm đề trên điện thoại / iPad
**Luồng chính:** mở bài → "Bắt đầu" (đồng hồ chạy) → đọc câu, chọn A–D / bấm Đúng–Sai từng ý / gõ đáp số (có phím `√ π a / - ,`) → nhảy giữa câu, thấy câu chưa làm → "Nộp bài" → xác nhận.
**Luồng lỗi:** chưa đến giờ → MSG-DT-04; quá hạn chưa bắt đầu → MSG-DT-10; đã nộp → MSG-DT-09; không thuộc lớp → NOT_FOUND.
- **B02-SC1** Given 08:10; When HS-1 bắt đầu Đ-1; Then thấy 5 câu đủ chữ và công thức, chưa câu nào có đáp án chọn sẵn.
- **B02-SC2** Given câu 3 (ĐS) còn thiếu một ý và câu 5 trống; When bấm "Nộp bài"; Then MSG-DT-05 với n = 2 (câu ĐS thiếu ≥ 1 ý tính là chưa làm); "Huỷ" quay lại bài.
- **B02-SC3** Given đã nộp; When mở lại trên máy bất kỳ; Then thấy MSG-DT-08, không sửa được.
- **B02-FC1** Given đã nộp; When gửi thêm đáp án bằng API; Then 409 + MSG-DT-09, điểm không đổi.
- **Dữ liệu:** bản em được nhận (mục 5); lượt làm (em, bài, bắt đầu, hạn riêng, nộp); đáp án theo câu / ý (chuỗi em gõ tối đa 40 ký tự).
- **Dùng lại:** `GradedAssignmentService.studentList()` (đang trả `statement = null` với bộ đề), ô đáp số và kiểu chọn của `S/assignment/internal/service/ChoiceService.java` (không dùng luật nhiều lượt thử của nó).
- **Thêm:** bảng lượt làm + đáp án (UNIQUE em + bài); API bắt đầu / lưu / nộp; màn làm bài.

### US-DT-B03 · Giờ làm và mất mạng
**Luồng chính:** hạn riêng = sớm hơn của (bắt đầu + số phút) và hạn nộp, do máy chủ tính; mỗi lần đổi đáp án tự lưu trong ≤ 3 giây; hết giờ tự nộp bản đã lưu.
**Luồng lỗi:** mất mạng → MSG-DT-06, làm tiếp, có mạng thì gửi lại (lũy đẳng theo câu); bản tới sau hạn riêng ≤ 120 giây được nhận, ghi "nộp muộn"; > 120 giây bị bỏ, giữ bản máy chủ đã có.
- **B03-SC1** Given bắt đầu 08:10, 15 phút; When đóng app, mở lại 08:18; Then còn 7 phút, đáp án đã lưu còn nguyên.
- **B03-SC2** Given bắt đầu 08:55, hạn 09:00; Then đồng hồ còn 5 phút.
- **B03-SC3** Given mất mạng 08:12–08:20 có chọn 2 câu; When có mạng lại 08:20; Then 2 câu được lưu, MSG-DT-06 tắt.
- **B03-SC4** Given hạn riêng 08:25, em tắt máy; Then bài tự nộp với bản đã lưu; mở lại thấy MSG-DT-07.
- **B03-FC1** Given hạn riêng 08:25; When bản lưu tới 08:28; Then bị từ chối, điểm tính theo bản đã lưu.
- **B03-FC2** Given đổi giờ máy em lùi 1 giờ; Then thời gian còn lại không tăng.
- **Dữ liệu:** bắt đầu, hạn riêng, giờ máy chủ, số thứ tự bản lưu (bản cũ không đè bản mới), cờ nộp muộn.
- **Dùng lại:** cách gửi lại lũy đẳng `W/s5e4/submit/draft.ts`, `requestKey` của `ChoiceService`.
- **Thêm:** tự nộp khi hết giờ (job hoặc chốt ở lần đọc đầu sau hạn; Dev xác nhận, kết quả như SC4); hàng đợi gửi trên máy em; mở máy thứ hai dùng chung một lượt, bản lưu sau cùng thắng.

### US-DT-B04 · Không lộ đáp án trước công bố
**Luồng chính:** API học sinh dựng dữ liệu theo **danh sách trường được phép** (mục 5), không lọc bớt từ `exam_variant.body`.
**Luồng lỗi:** em gọi API giáo viên (`/api/exams/**`, `/api/v1/teacher/lego/**`) → 403 / NOT_FOUND.
- **B04-SC1** Given Đ-1 đang mở; When soát mọi phản hồi mạng của HS-1 (danh sách, bắt đầu, lưu, nộp); Then không có trường nào trong danh sách cấm (mục 5), không có đúng / sai từng câu.
- **B04-SC2** Given đã nộp, trước 09:00; Then chỉ có MSG-DT-08.
- **B04-SC3** Given công bố 09:00; When 08:59:59 gọi API kết quả; Then từ chối, dù đồng hồ máy em là 09:05.
- **B04-FC1** Given token học sinh; When gọi `GET /api/exams/{id}`; Then không nhận được nội dung đề.
- **Dữ liệu:** `release_at`, vai trò, thành viên lớp.
- **Dùng lại:** `Roles.require` ở `ExamSetService`, `LegoSessionService` (đã chỉ cho giáo viên); `@NoStore`.
- **Thêm:** DTO học sinh riêng; test quét khoá JSON. Câu trong đề không phải `problem_version` nên khoá lời giải cũ (`AnswerGuard`) không phủ: xem V5.

### US-DT-D01 · Máy chấm một đáp án và đúng / sai
**Luồng chính:** khi nộp (hoặc tự nộp) máy chủ chấm theo mục 3, lưu điểm từng câu, từng ý; không gọi AI.
**Luồng lỗi:** đề thiếu đáp án chuẩn ở một câu (không được xảy ra nhờ A03) → câu đó "chờ thầy cô", không cho 0.
- **D01-SC1** Given HS-1 chọn B, D; ĐS đúng cả 4 ý; TLN `1/2`, `1,41`; Then 1 + 0 + 4 + 2 + 2 = **9,00**.
- **D01-SC2** Given HS-2 bỏ trống 2 câu TN; ĐS đúng 3 ý; TLN đúng cả hai; Then 0 + 2,00 + 4,00 = **6,00**.
- **D01-SC3** Given câu ĐS 4,0 điểm, đúng 1 / 2 / 3 / 4 ý; Then 0,40 / 1,00 / 2,00 / 4,00; đúng 0 ý: 0.
- **D01-SC4** Given chấm lại cùng bài 2 lần; Then điểm giống hệt.
- **Dữ liệu:** đáp án chuẩn trong bản chép của đề; đáp án em.
- **Dùng lại:** `thang_diem_y` trong `ma-tran/TN-THPT-764.json`.
- **Thêm:** hàm chấm thuần (BigDecimal) + bảng ca; hiện chưa có hàm thang ĐS.

### US-DT-D02 · Chấm trả lời ngắn nhiều cách viết
**Luồng chính:** chuẩn hoá chữ em gõ và đáp án theo BR-C1–C4 → ra **đúng / sai / chờ thầy cô**. Thầy bấm "Chấp nhận cách viết này" (hoặc "Không chấp nhận") trên một câu chờ → áp cho mọi em cùng câu, cùng bài giao, cùng chữ sau chuẩn hoá.
**Luồng lỗi:** không đọc được, nhập sai cú pháp → chờ (MSG-DT-11), không tự cho 0; bỏ trống → 0.
- **D02-SC1** Given đáp án `0,5`; When em gõ `1/2`, `0,5`, `0.5`; Then đều đúng.
- **D02-SC2** Given đáp án `a√2/2`; When em gõ `√2a/2`; Then đúng.
- **D02-SC3** Given đề làm tròn 2 chữ số, đáp án `1,41`; When `1,4142`; Then sai.
- **D02-SC4** Given 3 em gõ `50%`; When thầy chấp nhận một lần; Then cả 3 được điểm, tổng tính lại, ghi ai / lúc nào.
- **D02-FC1** Given `1,2,3`; Then chờ, điểm câu chưa cộng, tổng "tạm tính".
- **Dữ liệu:** đáp án chuẩn, cờ "làm tròn" + số chữ số của từng câu (suy từ đề, thầy sửa được khi duyệt), danh sách cách viết đã chấp nhận.
- **Dùng lại:** `CauSoDapAn` (`S/content/internal/lego/service/`, biến a x y z, `sqrt`, `pi`) làm nền; `AnswerCompare` / `AnswerExpr` **không đạt** nếu dùng nguyên (mục 4).
- **Thêm:** so ba kết quả theo BR-C; bộ ca mục 4 là test chấp nhận (100 %).

### US-DT-E01 · Thầy cô xem kết quả đề
**Luồng chính:** mở bài giao → bảng em × câu; trạng thái chưa bắt đầu / đang làm / đã nộp (nộp muộn); tỉ lệ đúng từng câu, từng ý; danh sách câu chờ.
**Luồng lỗi:** giáo viên khác → NOT_FOUND; chưa ai nộp → bảng trống, tỉ lệ "—".
- **E01-SC1** Given HS-1 đã nộp, HS-2 chưa bắt đầu; Then HS-1 "9,00", HS-2 "Chưa bắt đầu", không có điểm 0.
- **E01-SC2** Given 2 em đã nộp; Then tỉ lệ câu = số bài đúng / số bài đã nộp; câu chờ không tính đúng cũng không tính sai, ghi số chờ.
- **E01-SC3** Then danh sách xếp theo tên lớp học, không có thứ hạng, không nút xếp theo điểm (PO-04).
- **E01-FC1** Given GV khác; When gọi API kết quả; Then NOT_FOUND.
- **Dữ liệu:** lượt làm, đáp án, điểm, thành viên lớp.
- **Dùng lại:** bố cục Kết quả lớp (`W/s3e3/`), quyền chủ lớp của `GradedAssignmentService`.
- **Thêm:** API + màn kết quả theo đề (màn cũ đọc dữ liệu bài luyện, không đọc đề).

### US-DT-E02 · Công bố và em xem bài
**Luồng chính:** đến giờ công bố em thấy điểm tổng, từng câu, đáp án em chọn, đáp án đúng, lời giải có nhãn nguồn. Thầy bấm "Rút công bố" → em về lại MSG-DT-08; bấm công bố lại (đặt giờ mới ≥ bây giờ).
**Luồng lỗi:** chưa đến giờ → MSG-DT-08; không làm bài → sau công bố thấy đề, đáp án, "Chưa làm", không điểm; câu chờ → MSG-DT-11 + MSG-DT-12.
- **E02-SC1** Given 09:00; When HS-1 mở; Then 9,00 và câu 2 ghi "Em chọn D · Đáp án C".
- **E02-SC2** Given còn 1 câu chờ; Then tổng ghi "tạm tính", câu đó không ghi đúng / sai.
- **E02-SC3** Given đã công bố; When thầy rút; Then lần tải kế tiếp của em không còn điểm, đáp án.
- **E02-FC1** Given chưa công bố; When gọi API kết quả; Then không trả điểm, đáp án, lời giải.
- **Dữ liệu:** `release_at`, điểm, bản chép đề (kèm lời giải lúc duyệt).
- **Dùng lại:** `W/s5e4/return/ResultPage.tsx`, lịch công bố (PO-22).
- **Thêm:** kết quả cho bài không có ảnh nộp; công bố theo cả bài (đường cũ trả từng bài nộp).

### US-DT-F04 · Công tắc riêng cho làm đề
**Luồng chính:** `geo.dethi.quiz.enabled` (`GEO_DETHI_QUIZ_ENABLED`, mặc định `false` mọi môi trường prod) bật tạo đề từ thư viện, giao trắc nghiệm, làm, chấm, kết quả.
**Luồng lỗi:** tắt giữa lúc em đang làm → API 404, máy em giữ bản đang gõ; bật lại trong hạn thì gửi được.
- **F04-SC1** Given tắt; Then menu ẩn, mọi API mới trả 404, không job nào chạy.
- **F04-SC2** Given bật `quiz`, tắt `geo.s5.grading.enabled`; Then làm đề chạy; `/nop-bai`, rubric, hàng chờ vẫn 404.
- **F04-SC3** Given có bài đã nộp; When tắt rồi bật; Then bài và điểm còn nguyên.
- **F04-FC1** Given tắt; When mở đường dẫn màn bằng tay; Then trang "không có tính năng".
- **Dữ liệu:** cấu hình; danh sách tính năng gửi cho web.
- **Dùng lại:** kiểu `@ConditionalOnProperty` + `FeatureGate` (`W/s5e4/index.tsx`), `application.yml` mục chặng 5.
- **Thêm:** khoá mới; tách đường giao / xem bài của học sinh khỏi điều kiện `geo.s5.grading.enabled` (hiện gắn cả `GradedAssignmentController`). `/gv/ra-de` hiện không sau cờ: phần ngân hàng giữ nguyên, phần thư viện theo cờ mới.

## 3. Luật chấm
| Mã | Luật | Nguồn |
|---|---|---|
| BR-S1 | TN: đúng = điểm câu; sai = 0 | KE-HOACH D01(1); `materials/de-thi/README.md` dòng 41 |
| BR-S2 | ĐS theo số ý đúng 0 / 1 / 2 / 3 / 4: 0 / 0,1 / 0,25 / 0,5 / 1,0 × điểm câu | `ma-tran/TN-THPT-764.json` `thang_diem_y`; README dòng 41. Mức 0 ý = 0: suy ra |
| BR-S3 | TLN: đúng = điểm câu; sai = 0; không có điểm một phần | README dòng 41 (× 0,5). "Không điểm một phần": **cần xác nhận**, mặc định vậy |
| BR-S4 | Bỏ trống câu / ý = 0 và ý đó không tính là đúng; không trừ điểm | TN: KE-HOACH D01(1). Ý ĐS trống, không trừ điểm: **cần xác nhận**, mặc định vậy |
| BR-S5 | Điểm chuẩn: TN 0,25 · ĐS 1,0 · TLN 0,5 (đề TN THPT); đề khác thầy đặt | `TN-THPT-764.json` |
| BR-S6 | Tổng điểm đề = 10 | `ExamFormService` (MSG_10); README `tong_diem` cố định |
| BR-S7 | Giữ đủ chữ số thập phân cho từng câu; chỉ làm tròn **tổng** tới 2 chữ số, nửa lên (6,125 → 6,13); hiện dấu phẩy | **cần xác nhận**, mặc định vậy |
| BR-S8 | Câu chờ chưa cộng; tổng = phần đã chấm, ghi "tạm tính" | KE-HOACH E02(4) |
| BR-C1 | Chuẩn hoá: bỏ khoảng trắng đầu cuối và quanh phép tính; bỏ `$`, `{,}`; `,` = `.` = thập phân; `−`,`–` = `-`; `sqrt(` = `√`, `pi` = `π`; bỏ "X =" đầu chuỗi; bỏ đơn vị ở CUỐI: mm, cm, dm, m (kèm ², ³, ^2, ^3, 2, 3), `°`, "độ"; không đổi đơn vị | KE-HOACH D02(1); BA đề xuất |
| BR-C2 | Đề không yêu cầu làm tròn: đúng khi bằng giá trị (sai số tương đối ≤ 1e-9; có `a` thì so tại nhiều giá trị a), ngược lại sai. Ngoại lệ: em gõ số thập phân mà đáp án là số thập phân vô hạn (1/3, √2/2, π) thì không tự cho đúng: lệch ≤ 0,01 → **chờ**, hơn → sai | **cần xác nhận**, mặc định vậy (mã đang dùng dung sai 0,01, PO-66 cho soát lời giải, không phải chấm em) |
| BR-C3 | Đề yêu cầu làm tròn d chữ số: đúng khi số em viết bằng đáp án (cho phép thêm số 0); số thập phân khác → sai; biểu thức chưa làm tròn → chờ | KE-HOACH D02(2); phần "biểu thức → chờ": **cần xác nhận** |
| BR-C4 | Chờ (không tự cho 0): không phân tích được, hai giá trị, hỗn số, hai số cách nhau bởi khoảng trắng, `1.000` khi đáp án ≥ 1000, `%`, chia cho 0, thiếu `a` | KE-HOACH D02(3) |

## 4. Bộ ca so đáp số trả lời ngắn (test chấp nhận của D02)
Chạy lại: `python3 artifacts/GEO/work/dethi/tools/so_dap_so_m1.py`. **A** = `AnswerCompare.value` + `same` (bản chép Python do đọc mã Java, chưa chạy Java). **B** = `compare()` của `check_solutions.py` (chạy thật; `CauSoDapAn.java` là bản viết lại, chưa đối chiếu từng ca trên Java). Chữ **đậm** = mã hiện chưa đáp ứng. Ca bỏ trống không qua hàm so.

| # | Em gõ | Đáp án | Tròn | Mong đợi | A | B | Lý do |
|---|---|---|---|---|---|---|---|
| SA-01 | `1/2` | `0,5` |  | đúng | đúng | đúng | phân số bằng đúng số thập phân |
| SA-02 | `0,5` | `0,5` |  | đúng | đúng | đúng | dấu phẩy thập phân |
| SA-03 | `0.5` | `0,5` |  | đúng | đúng | đúng | dấu chấm thập phân |
| SA-04 | `0,50` | `0,5` |  | đúng | đúng | đúng | số 0 thừa cuối |
| SA-05 | `00,5` | `0,5` |  | đúng | đúng | đúng | số 0 thừa đầu |
| SA-06 | `,5` | `0,5` |  | đúng | đúng | **chờ** | thiếu số 0 trước phẩy |
| SA-07 | `2/4` | `0,5` |  | đúng | đúng | đúng | phân số chưa rút gọn |
| SA-08 | ` 1 / 2 ` | `0,5` |  | đúng | đúng | đúng | khoảng trắng thừa |
| SA-09 | `$0{,}5$` | `0,5` |  | đúng | **chờ** | đúng | chữ dán có ký hiệu LaTeX |
| SA-10 | `0,33` | `1/3` |  | chờ | **đúng** | **đúng** | gần đúng, đề không cho làm tròn |
| SA-11 | `0,333333333` | `1/3` |  | chờ | **đúng** | **đúng** | rất gần nhưng vẫn là số làm tròn |
| SA-12 | `2/6` | `1/3` |  | đúng | đúng | đúng | phân số tương đương |
| SA-13 | `0,51` | `0,5` |  | sai | **đúng** | **đúng** | lệch 0,01 là số khác |
| SA-14 | `1,41` | `1,41` | có | đúng | đúng | đúng | đúng số làm tròn |
| SA-15 | `1,4142` | `1,41` | có | sai | **đúng** | **đúng** | thừa chữ số khi đề yêu cầu làm tròn |
| SA-16 | `1,42` | `1,41` | có | sai | **đúng** | sai | làm tròn sai |
| SA-17 | `1,40` | `1,41` | có | sai | **đúng** | sai | sai ở chữ số cuối |
| SA-18 | `2,50` | `2,5` | có | đúng | đúng | đúng | số 0 thêm không đổi giá trị |
| SA-19 | `√2` | `1,41` | có | chờ | **đúng** | **đúng** | biểu thức đúng nhưng chưa làm tròn |
| SA-20 | `1.41` | `1,41` | có | đúng | đúng | đúng | dấu chấm thập phân, có làm tròn |
| SA-21 | `√2/2` | `√2/2` |  | đúng | đúng | đúng | căn trên mẫu |
| SA-22 | `1/√2` | `√2/2` |  | đúng | đúng | đúng | khác dạng, cùng giá trị |
| SA-23 | `sqrt(2)/2` | `√2/2` |  | đúng | **chờ** | đúng | gõ bằng bàn phím thường |
| SA-24 | `0,707` | `√2/2` |  | chờ | **đúng** | **đúng** | xấp xỉ, đề không cho làm tròn |
| SA-25 | `2√3` | `√12` |  | đúng | đúng | **sai** | căn đã rút gọn |
| SA-26 | `a√2/2` | `a√2/2` |  | đúng | **chờ** | đúng | đáp án theo a |
| SA-27 | `√2a/2` | `a√2/2` |  | đúng | **chờ** | đúng | đổi thứ tự thừa số |
| SA-28 | `a*√2/2` | `a√2/2` |  | đúng | **chờ** | đúng | có dấu nhân |
| SA-29 | `a/√2` | `a√2/2` |  | đúng | **chờ** | đúng | khác dạng, cùng biểu thức theo a |
| SA-30 | `√2/2` | `a√2/2` |  | chờ | chờ | chờ | thiếu a: hỏi thầy cô, không tự cho 0 |
| SA-31 | `2a³/3` | `(2a^3)/3` |  | đúng | **chờ** | **chờ** | số mũ viết hai cách |
| SA-32 | `-3` | `-3` |  | đúng | đúng | đúng | số âm |
| SA-33 | `−3` | `-3` |  | đúng | đúng | đúng | dấu trừ dài (bàn phím iOS) |
| SA-34 | `3` | `-3` |  | sai | sai | sai | thiếu dấu âm |
| SA-35 | `-1/2` | `-0,5` |  | đúng | đúng | đúng | phân số âm |
| SA-36 | `12 cm` | `12` |  | đúng | đúng | đúng | đơn vị cm thừa |
| SA-37 | `12cm3` | `12` |  | đúng | **sai** | đúng | cm3 gõ số thường |
| SA-38 | `12 cm^3` | `12` |  | đúng | **sai** | đúng | cm mũ 3 |
| SA-39 | `12 m` | `12` |  | đúng | **chờ** | đúng | đơn vị mét |
| SA-40 | `45°` | `45` |  | đúng | đúng | đúng | ký hiệu độ |
| SA-41 | `45 độ` | `45` |  | đúng | đúng | **chờ** | chữ độ |
| SA-42 | `V = 12` | `12` |  | đúng | đúng | đúng | có vế trái |
| SA-43 | `12;5` | `12` |  | chờ | **đúng** | chờ | hai giá trị cho một ô |
| SA-44 | `1 1/2` | `1,5` |  | chờ | **sai** | **sai** | hỗn số: không đoán |
| SA-45 | `1 2` | `12` |  | chờ | **đúng** | **đúng** | hai số cách nhau: không dính lại |
| SA-46 | `1.000` | `1000` |  | chờ | **sai** | **sai** | chấm có thể là phân cách nghìn |
| SA-47 | `1,2,3` | `1,23` |  | chờ | chờ | chờ | sai cú pháp |
| SA-48 | `√(2` | `√2` |  | chờ | chờ | chờ | thiếu ngoặc |
| SA-49 | `1/0` | `0` |  | chờ | chờ | chờ | chia cho 0 |
| SA-50 | `hai` | `2` |  | chờ | chờ | chờ | viết bằng chữ |
| SA-51 | `50%` | `0,5` |  | chờ | chờ | chờ | phần trăm: thầy cô quyết |
| SA-52 | `2π` | `6,28` | có | chờ | **đúng** | chờ | biểu thức π chưa làm tròn |
| SA-53 | `` | `2` |  | sai | sai | sai | bỏ trống: 0 điểm |

Tổng 53 ca · A chưa đáp ứng 23 · B chưa đáp ứng 13

## 5. Trạng thái bài làm và ai thấy gì
| Trạng thái | Vào khi | Em thấy | Thầy của lớp thấy | Máy chủ nhận |
|---|---|---|---|---|
| Chưa mở | trước giờ mở | tên, lớp, giờ mở, hạn | đề, đáp án; 0 bài | không |
| Đã mở, chưa bắt đầu | tới giờ mở | thêm số phút, số câu, nút "Bắt đầu" | "Chưa bắt đầu" | bắt đầu |
| Đang làm | bấm "Bắt đầu" | đề, đáp án của mình, đồng hồ | "Đang làm" (chưa cho điểm) | lưu, nộp |
| Mất mạng | máy không gửi được | như đang làm + MSG-DT-06 | vẫn "Đang làm" (máy chủ không biết) | bản tới trễ ≤ 120 giây sau hạn riêng |
| Hết giờ | qua hạn riêng | MSG-DT-07 | "Đã nộp (hết giờ)" | chỉ bản trễ ≤ 120 giây |
| Đã nộp | bấm nộp / tự nộp | MSG-DT-08 | điểm, từng câu, câu chờ | không (MSG-DT-09) |
| Đã công bố | tới `release_at` | điểm, đáp án đúng, lời giải | như trên + nút rút | không |
| Không làm | quá hạn, chưa bắt đầu | MSG-DT-10; sau công bố xem đề + đáp án | "Không làm" | không |

**Trường ĐƯỢC gửi về máy em trước công bố:** bài (id, tên, lớp, giờ mở, hạn, số phút, giờ công bố, giờ máy chủ, hạn riêng, trạng thái); câu (số thứ tự, mã câu mờ của bài giao, loại, điểm, chữ đề, phương án A–D, chữ 4 ý, yêu cầu làm tròn); đáp án em đã lưu. Trước "Bắt đầu" không gửi câu nào.
**CẤM gửi trước công bố:** `dap_an`, `dap_so`, `dap_so_hien`, `dap_so_engine`, `answer`, `final`, `first_final`, `solution`, `parts[].steps`, `huong_dan_cham`, `y[].dung`, `y[].gia_tri_dung`, `y[].so`, `lua_chon[].dung`, `loi`, `nhieu`, `flag`, `check`, `note`, `confidence`, `answerMatch`; `id_cau` / mã kho, `mau_cau`, `bien_the`, `seed`; `source_label`, tên tệp, trang; `muc_do`, `do_kho`, `yccd`, `dang`; điểm đạt, đúng / sai, thống kê lớp.

## 6. Số câu còn dùng được cho bản 1
Lệnh: `python3 artifacts/GEO/work/dethi/tools/dem_cau_m1.py` (chỉ đọc tệp kho trong repo, chạy 31/12; đếm ở tệp nguồn, chưa đối chiếu bảng đã nạp).

| Thư viện (không tính 891 tự luận) | TN | ĐS | TLN | Cộng |
|---|---|---|---|---|
| Tổng | 1.883 | 413 | 463 | 2.759 |
| Loại: cần hình, thiếu tệp hình (L1a) | 261 | 50 | 62 | 373 |
| Loại: đáp án lệch / mâu thuẫn / cờ chặn (L2, sau L1a) | 33 | 17 | 18 | 68 |
| Còn theo đúng chữ KE-HOACH A03 | 1.589 | 346 | 383 | 2.318 |
| Loại nốt: có tệp hình nhưng app chưa hiện được (L1b) | 59 | 25 | 32 | 116 |
| **Dùng được cho bản 1 (mặc định)** | **1.530** | **321** | **351** | **2.202** |

- L3, L4 không loại thêm câu nào (7 câu không có đáp án đọc được đều đã rơi ở L1a / L2).
- Theo chuyên đề (2.202): khối đa diện, Oxyz chiếm phần lớn; script in bảng chuyên đề ở mức 2.318 (khối đa diện 1.493 · Oxyz 686 · tròn xoay 69 · lý thuyết 54 · không nhãn 16); ở mức 2.202 chưa tách theo chuyên đề.
- Trong 2.318: 962 câu lời giải do AI (cả bài hoặc một phần); 194 câu đáp án dựa vào AI; 164 TLN đề có chữ "làm tròn"; 31 đáp án TLN `AnswerCompare` không đọc được nguyên văn.

| Ngân hàng (còn dùng được theo chủ đề) | TN | ĐS | TLN |
|---|---|---|---|
| Cộng, không loại câu nào (78 tự luận để M2) | 804 | 80 | 812 |

Theo chủ đề (TN/ĐS/TLN): đạo hàm 61/12/72 · dãy số 57/0/57 · đồ thị 23/0/0 · mũ-log 91/12/139 · ứng dụng đạo hàm 14/6/23 · HHKG quan hệ 81/16/104 · HHKG thể tích 43/0/48 · tròn xoay 55/0/64 · lượng giác 3/0/0 · nguyên hàm-tích phân 59/0/72 · Oxyz đường thẳng 61/0/0 · mặt cầu 4/4/4 · mặt phẳng 52/0/0 · vectơ 32/0/32 · PT-BPT 9/0/28 · thống kê 102/0/108 · xác suất 24/6/25 · ứng dụng tích phân 13/12/14 · XS có điều kiện 20/12/22.

## 7. Điểm vênh giữa KE-HOACH và mã
| # | Vênh | Đã xử lý trong story |
|---|---|---|
| V1 | A01 / B02 đòi "đủ hình", A03 chỉ loại câu thiếu tệp. App không phát tệp hình (`LegoViews.FIGURE_NOTICE`), 128 tệp nằm ở `materials/input-raw/` bị `.gitignore`, không có trong nhánh làm việc | L1 loại mọi câu cần hình |
| V2 | B01 "đã nhận `exam_set_id`" đúng, nhưng bắt buộc rubric, chế độ chấm, chỉ có hạn nộp: không có giờ mở, số phút | B01 "Thêm" |
| V3 | F04 "công tắc không kéo theo nộp ảnh": giao bài và danh sách bài của em đang nằm sau `geo.s5.grading.enabled` | F04 |
| V4 | D02 "có sẵn `AnswerCompare`": dung sai 0,01, không đọc biểu thức theo `a`, chỉ lấy giá trị đầu, `12 cm3` thành 123; trượt 23 / 53 ca. Đường `check_solutions` trượt 13 / 53 | D02 |
| V5 | B04(2)(3) "tự học, hỏi đáp AI không trả đáp án câu đang trong bài": câu của đề không phải `problem_version`, không có cách khớp chữ em tự gõ với câu trong đề | chỉ bảo đảm API không phát đáp án; hỏi Q7 |
| V6 | A02 "có sẵn ma trận": chỉ cho ngân hàng (cần mức độ); thư viện chưa có đường lập đề, chưa có API liệt kê | A01, A02 "Thêm" |
| V7 | E01 "màn Kết quả lớp", E02 `/ket-qua`: viết cho bài luyện và bài nộp ảnh | E01, E02 "Thêm" |
| V8 | Ma trận `CK2-L11` (KE-HOACH DT-4 7 + 3) có tự luận, M1 chưa có | ẩn ở M1 |

## 8. Câu hỏi cho PO (chưa trả lời thì theo mặc định)
| # | Câu hỏi | Mặc định | Tin cậy |
|---|---|---|---|
| Q1 | Bản 1 loại luôn 116 câu có tệp hình, hay thêm việc phát hình (M, ảnh cắt từ sách, liên quan H-10)? | Loại; phát hình để bản 2 | cao |
| Q2 | Câu chỉ có đáp án AI (194) có cho vào đề? | Cho, nhãn "đáp án AI" ở màn duyệt để thầy kiểm | vừa |
| Q3 | BR-C2: gần đúng khi đề không cho làm tròn (`0,33` cho 1/3) | Chờ thầy cô | vừa |
| Q4 | BR-C3: thừa chữ số khi đề yêu cầu làm tròn (`1,4142`) | Sai | vừa |
| Q5 | BR-S7: làm tròn tổng 2 chữ số nửa lên | Theo mặc định | vừa |
| Q6 | BR-S3, S4: không điểm một phần TLN, ý trống không tính, không trừ điểm | Theo mặc định | cao |
| Q7 | V5: trong giờ bài đang mở có chặn "tự học / hỏi AI" của em trong lớp đó không? | Không chặn ở bản 1, ghi giới hạn cho thầy | thấp |
| Q8 | Em vào lớp bằng tên không mật khẩu: "một em một lượt" tính theo tài khoản; hai máy chung tài khoản dùng chung lượt | Theo mặc định | vừa |
| Q9 | Phương án thư viện có đảo thứ tự A–D không? | Không đảo ở bản 1 (lời giải nhắc theo chữ A–D) | cao |
| Q10 | Trước công bố có giấu tên nguồn của câu với em không? (A03 chỉ nói thầy thấy) | Giấu (tên đề dễ tra ra đáp án) | vừa |

## 9. Nghiệm thu của PO (K-GEOEX4)
Câu trả lời Q1–Q10: `KE-HOACH.md` v1.01 mục 8; khi khác mặc định ở mục 8 tệp này thì theo PO. **Trả lại** = phải thêm hoặc đổi G/W/T trước khi Dev làm và QC viết ca cho phần đó. Designer làm được ngay theo cột "phải sửa".

| Story | Kết luận | Lý do | Phải sửa |
|---|---|---|---|
| A01 | Nhận | đủ luồng, tiêu chí kiểm được | nguồn "Thư viện" theo công tắc riêng (F04) |
| A02 | Trả lại | thiếu bước kiểm đáp án AI (Q2) | câu đáp án chỉ do AI: cảnh báo + ô "Tôi đã kiểm đáp án", thiếu thì không duyệt (thêm FC); màn duyệt hiện đáp án, yêu cầu làm tròn và số chữ số, sửa được |
| A03 | Nhận | bốn luật loại rõ, có số đối chiếu | L1 thêm câu đề nhắc "hình vẽ / hình bên" (7 câu TN); sửa script đếm và mục 6: TN 1.523, ĐS 321, TLN 351, cộng 2.195 |
| B01 | Trả lại | B01-SC2 đọc được hai nghĩa; công bố bằng hạn nộp lộ đáp án trong 120 giây nhận bản muộn | công bố thực không sớm hơn hạn nộp + 120 giây (mặc định đặt đúng mức này), sửa dữ liệu mẫu 09:00 thành 09:02; chỉ gia hạn khi chưa công bố, giờ công bố tự lùi theo hạn mới |
| B02 | Nhận | đủ trạng thái, có ca gọi thẳng API | M1 không có hình |
| B03 | Nhận | mất mạng, hết giờ, chỉnh giờ máy đều có ca | nói rõ: bản tới trong 120 giây sau hạn riêng được ghi và chấm lại cả khi đã tự nộp; phân biệt với B02-FC1 (em bấm nộp thì khoá ngay) |
| B04 | Trả lại | chưa có chặn AI trong giờ (Q7); thiếu ca công bố và bản muộn | thêm MSG-DT-13 "Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được."; FC cho tự học (gõ, chụp), hỏi về bài, gợi ý, lời giải, hỏi đáp kiến thức, thư viện; FC: trước hạn nộp + 120 giây API kết quả từ chối |
| D01 | Nhận | ca 9,00 và 6,00 khớp tính tay | không |
| D02 | Trả lại | chỉ cho "chấp nhận cách viết" trên câu chờ, câu chấm sai không có đường sửa (kế hoạch D02(4) không giới hạn) | cho chấp nhận cả trên câu sai, có ghi ai / lúc nào, thêm SC; BR-C2, C3 đã chốt, bỏ "cần xác nhận" |
| E01 | Nhận | không xếp hạng, đúng PO-04 | E01-SC3 ghi rõ "theo thứ tự danh sách lớp" |
| E02 | Nhận | rút công bố, tạm tính đủ | giờ công bố theo luật mới ở B01 |
| F04 | Trả lại | một công tắc không làm được "lớp ngoài đội chỉ dùng ngân hàng" (DT-1) | thêm `geo.dethi.library.enabled` (mặc định tắt ở prod) và SC: tắt thì chỉ còn nguồn ngân hàng, đề đã duyệt giữ nguyên |

Nhận 7: A01, A03, B02, B03, D01, E01, E02. Trả lại 5: A02, B01, B04, D02, F04. BR-S3, S4, S7 chốt theo mặc định (Q5, Q6).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-31 | Thêm mục 9 nghiệm thu PO: nhận 7, trả lại 5 | (PO) Mia |
| v1.00 | 2026-12-31 | Bản đầu: 12 story, luật chấm, 53 ca đáp số, trạng thái, đếm kho, 8 điểm vênh, 10 câu hỏi PO | (BA) Celine |
