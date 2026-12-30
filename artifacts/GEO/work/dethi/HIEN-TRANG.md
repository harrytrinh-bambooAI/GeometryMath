# Hiện trạng cho đợt "tạo đề thi, nhận dạng bài viết tay, chấm điểm"
Phiên bản: v1.00 · 2026-12-31 · (BA) Celine · thẻ K-GEOEX1

Đọc mã, tài liệu và đếm tệp trong nhánh `worktree-geo-input-lego`. KHÔNG bật app, không build, không gọi AI: mọi câu "hỏng / không tới được" là suy ra từ mã, chưa tái hiện trên máy chạy. Chưa chia epic.

Viết tắt: `S/` = `app/server/src/main/java/vn/geo/server/` · `W/` = `app/web/src/features/` · `IN/` = `artifacts/GEO/materials/input/` · `BANK/` = `artifacts/GEO/materials/de-thi/`.

## 0. Ba kết luận chính
1. **Đã chạy với dữ liệu thật (không cần AI):** lập bộ đề theo ma trận, tối đa 8 mã, duyệt, xuất DOCX / PDF. Nguồn là ngân hàng 1.774 câu sinh từ mẫu, KHÔNG phải thư viện 3.650 câu của màn Soạn đề.
2. **Mới có khung:** nộp ảnh bài viết tay, đọc chữ, AI đề xuất điểm, duyệt, trả bài. Đủ màn và API, test đạt bằng **AI giả lập**, cờ tắt ở prod, và lớp gọi AI thật chưa gửi ảnh dưới dạng ảnh (mục e).
3. **Chưa có:** học sinh làm đề (đọc câu, chọn phương án, điền đáp án) và chấm máy đề trắc nghiệm.

Có **hai kho câu tách rời**: (A) `BANK/ngan-hang/` → bảng `exam_bank_item` → màn "Ra đề" `/gv/ra-de`; (B) `IN/` → bảng `lego_*` → màn "Soạn đề" `/gv/soan-de`. Không mã nào nối hai kho.

## a) Luồng đầu cuối
| Bước | Màn | API | Thật / giả lập | Đo chất lượng | Còn thiếu |
|---|---|---|---|---|---|
| 1. Thầy cô tạo đề (kho A) | Có: `W/s5e2/ExamFormPage.tsx`, `ExamSetPage.tsx` | Có: `/api/exams*` (`S/exam/internal/web/ExamController.java`) | Thật, tất định, không AI | Test 29/29 (28/11, `artifacts/GEO/work/epics/S5-E2/status.md`); chưa có giáo viên soát đề | Nạp ngân hàng ở prod (chỉ khi bật `geo.s5.exam.import`, `S/exam/internal/service/ExamImportRunner.java`); chưa chọn được câu từ kho B |
| 1b. Soạn từng câu (kho B) | Có: `W/s2e4` | Có: `S/content/internal/lego/web/LegoController.java` | Thật (tìm kho), AI khi soạn / giải | Có bộ đo AI soạn ở `artifacts/GEO/work/lego/aigen/` | Chỉ ra từng câu, không gom thành đề |
| 2. Giao | Một phần: `/gv/bai-co-cham` (`W/s5e4/assign`) không có chỗ chọn bộ đề (web không tham chiếu `examSetId`) | Có: `/api/v1/teacher/graded-assignments` | Sau cờ `geo.s5.grading.enabled` (tắt mặc định, `application.yml:130`) | Test chặng 5 | Riêng API nhận bộ đề đã duyệt + 1 mã đề + 1 rubric cho cả lớp; thiếu màn giao đề và phát nhiều mã |
| 3a. Học sinh đọc đề, làm trắc nghiệm / trả lời ngắn | **Chưa** | **Chưa** | - | - | `studentList()` trả `statement = null` khi bài là bộ đề (`S/assessment/internal/assign/service/GradedAssignmentService.java` ~dòng 236): em chỉ thấy tên bài và mã đề |
| 3b. Học sinh nộp ảnh bài viết | Có: `/nop-bai` (`W/s5e4/submit`) | Có: `/uploads`, nộp, `/mine` (`SubmissionController.java`) | Thật (lưu mã hoá, gỡ EXIF); cờ tắt | Test S5-E4 51/51 (28/11); HEIC trên iPhone thật ghi chưa kiểm (`epics/S5-E4/status.md`) | Ảnh chụp thật |
| 4. Nhận dạng chữ viết tay | Bản đọc chữ sửa được | Có: `/api/v1/submissions/{id}/ocr` (+ `retry`) | **Giả lập** (`MockAiProvider`, task `grade_ocr`) | **0 ảnh** viết tay thật | Lệnh gửi ảnh thật và prompt (mục e) |
| 5. Chấm | Có: `/gv/cham/:id`, `/gv/hang-cho` | Có: `grade`, `proposal`, `comparison`, `kpi/report` | Chấm tay: thật. AI đề xuất: **giả lập**, cờ `geo.s5.ai-grading.enabled` tắt | Test S5-E6 37/37 (28/11); KPI chưa đo trên bài thật | Chấm máy trắc nghiệm của đề; đề bài và đáp án của bộ đề không tới lệnh chấm |
| 6. Thầy cô duyệt | Có: `W/s5e4/review`, `W/s5e6/review` | Có | Thật | Test | Duyệt theo từng câu của đề (nay một rubric cho cả bài) |
| 7. Trả bài | Có: `/ket-qua` (`W/s5e4/return`) | Có: `return`, `return/undo`, `result`, `solution` | Thật; cờ tắt | Test | Trả lời giải từng câu của đề (chưa kiểm được đường này với bộ đề) |

## b) Tạo đề
**Màn "Ra đề" (kho A) đã có ma trận:**
- 4 ma trận sẵn trong `BANK/ma-tran/`: thi thử TN THPT (QĐ 764), giữa kì II lớp 11, cuối kì II lớp 11 (có tự luận), 15 phút lớp 11.
- Ô ma trận = chủ đề × dạng × YCCĐ × loại câu × mức (NB / TH / VD / VDC) × số câu × điểm (`S/exam/internal/domain/ExamModel.java`).
- Thầy cô chỉnh được: chương, số câu và điểm từng phần, tỉ lệ mức độ, thời gian, số mã 1–8, seed (`ExamFormService.FormInput`). Ràng buộc: tổng điểm 10, đủ thời gian. Thay được từng câu; duyệt rồi mới khoá.
- **Trộn mã đề:** có, mỗi mã lắp câu riêng (báo số câu dùng lại), thứ tự phương án được xáo (`Assembler.java`). Chưa thấy kiểu "một đề gốc, chỉ đảo thứ tự câu".
- **Xuất in:** DOCX và PDF; đề, đáp án, hướng dẫn chấm, đặc tả (`ExamExportController.java`). Không thấy mẫu phiếu trả lời.
- Còn một đường khác: nháp câu từ tài liệu của thầy cô (`/api/copilot/exam-drafts`, 1–10 câu, dùng AI). Đợt này Harry chốt không gọi AI soạn câu khi tạo đề (DECISIONS 31/12 00:23).

**Màn "Soạn đề" (kho B):** tìm câu theo nhãn, dùng / đổi / soạn một câu, giải, lưu. Không có đề nhiều câu, ma trận, mã đề.

**Vì sao đề soạn ra chưa giao được cho học sinh:**
- Kho B: `assign` chỉ ghi `assign_confirmed_at`, không sinh `problem_version` hay bài giao; bảng `lego_*` không module nào khác đọc (`artifacts/GEO/work/hinh3d/KHAO-SAT-OXYZ-BE.md` mục 3).
- Kho A: API tạo được bài có chấm trỏ vào bộ đề (`graded_assignment.exam_set_id`, V625), nhưng màn giao chưa chọn được bộ đề và phía học sinh không trả nội dung câu (bước 3a).
- Bài giao thường (`/api/v1/teacher/assignments`) chỉ nhận đề có `problem_version` (84 đề hình không gian, cùng nguồn khảo sát).

## c) Kho câu dùng được cho đề
### c1. Kho B: thư viện 3.650 câu (đếm `IN/items` + `final`, `solutions/COMPARE.jsonl`, `grade/GRADE.jsonl`)
| Loại | Số câu | Đủ phương án / ý + đáp án (nguồn hoặc lời giải) | Có đáp án ngay từ nguồn (`answer`) | Lời giải từng bước: nguồn / AI | Lớp 11 / 12 (nhãn `grade`) | Cần hình / thiếu tệp hình |
|---|---|---|---|---|---|---|
| Trắc nghiệm 1 đáp án | 1.883 | 1.881 | 1.776 | 1.179 / 704 | 1.229 / 654 | 320 / 261 |
| Đúng / sai 4 ý | 413 | 411 | 333 | 178 / 235 | 222 / 191 | 76 / 50 |
| Trả lời ngắn | 463 | 462 | 423 | 296 / 167 | 274 / 189 | 95 / 62 |
| Tự luận | 891 | 890 | 644 | 821 / 70 | 814 / 77 | 106 / 96 |
| **Tổng** | **3.650** | **3.644** | **3.176** | **2.474 / 1.176** | **2.539 / 1.111** | **597 / 469** |

- Chuyên đề (nhãn `M`): khối đa diện 2.594; Oxyz 850; tròn xoay 87; lý thuyết 78; không nhãn 41. **Chỉ có hình học không gian và Oxyz.**
- Dạng: nhãn `H` (hình) + `D`, `Q` và từng ý; hình nhiều nhất: chóp tứ giác 902, chóp tam giác 406, lăng trụ tam giác 394; 951 câu không nhãn hình.
- **Mức độ: gần như không có** (`level_label` chỉ 11 / 3.650: TH 7, NB 4). **Thang điểm: 119 câu có `points`**; lời giải từng bước không kèm điểm từng bước.
- Đối chiếu đáp án (chỉ TN, Đ/S, TLN): khớp 2.512; không có đáp án nguồn để so 227; không chuẩn hoá được 19; lệch 1. Tự luận 891 không so máy. Thẻ OWNER còn nêu 23 câu tài liệu mâu thuẫn (4 mới + 19 kho cũ QC nghi).
- **Hình:** 469 câu gắn cờ cần hình mà không có tệp hình (`has_figure` mà `figure_file` rỗng). Chưa soát bao nhiêu câu vẫn làm được chỉ từ chữ.
- **AI soạn:** 0 trong 3.650 câu đề (đều tách từ tài liệu); 1.176 lời giải là AI soạn, có nhãn `origin: ai`. Câu AI soạn trong app được lưu kèm cờ (V893), số lượng là dữ liệu chạy, chưa đếm. 210 câu soạn khi đo chưa nạp kho.
- Luật nguồn: `IN/README.md` ghi "Dùng nội bộ để phân tích dạng; không phát lại nguyên văn ra ngoài". Phát đề cho học sinh cần gỡ luật này (câu hỏi 1).

### c2. Kho A: ngân hàng 1.774 câu sinh mẫu (`BANK/ngan-hang/`)
| Loại | NB | TH | VD | VDC | Tổng |
|---|---|---|---|---|---|
| Trắc nghiệm (`tn4`) | 438 | 305 | 61 | 0 | 804 |
| Đúng / sai | 0 | 0 | 80 | 0 | 80 |
| Trả lời ngắn | 241 | 422 | 124 | 25 | 812 |
| Tự luận | 0 | 24 | 54 | 0 | 78 |

- Cả 1.774 câu có đáp án; 78 câu (đúng bằng số tự luận) có lời giải / hướng dẫn chấm. Lớp 10: 60; lớp 11: 1.050; lớp 12: 664. 20 chủ đề, gồm đạo hàm, mũ-lôgarit, tích phân, xác suất, thống kê.
- Câu do mẫu của dự án sinh (`nguon.loai = tu-soan`), máy tính đáp số; bộ đề mang nhãn `may-lap` cho tới khi thầy cô duyệt.

### c3. Ô trống
- Kho B không lập được đề theo mức độ (không có mức) và không lập được đề thi môn Toán đầy đủ (thiếu đại số, giải tích, xác suất, thống kê).
- Kho A: đúng / sai chỉ có mức VD; tự luận chỉ TH / VD, không có ở Oxyz, thống kê, khối tròn xoay; trắc nghiệm không có VDC; lượng giác chỉ 3 câu; lớp 10 gần như trống.

## d) Đối chiếu cấu trúc đề
| Cấu trúc | Nguồn trong repo | Hệ thống |
|---|---|---|
| TN THPT: phần I 12 câu nhiều lựa chọn × 0,25; phần II 4 câu đúng / sai 4 ý (0,1 / 0,25 / 0,5 / 1,0); phần III 6 câu trả lời ngắn × 0,5; 90 phút | `BANK/README.md` dòng 41, 57 (dẫn QĐ 764/QĐ-BGDĐT) | Kho A lập được (`ma-tran/TN-THPT-764.json`, 4 mã mẫu ở `BANK/de-mau/`); trả lời ngắn ≤ 4 ký tự |
| Đề 764 có còn là bản hiện hành cho kì thi tới | repo chỉ có đề 2025, 2026, minh hoạ 2025 | **cần xác nhận** |
| Kiểm tra trường có tự luận | `ma-tran/CK2-L11.json`: 12 TN + 2 đúng / sai + 4 trả lời ngắn + 2 tự luận × 1,5 (7 + 3 điểm) | Lập được; đây là giả định của dự án, README ghi "CV 7991 chưa đọc toàn văn": **cần xác nhận** |
| Tỉ lệ mức độ, cấu trúc đề giữa kì / cuối kì lớp 10, 12 | không có | **cần xác nhận** |

## e) Nhận dạng bài viết tay
- **Nhà cung cấp:** Anthropic (Claude), model mặc định prod `claude-sonnet-5-6`; dev / test dùng giả lập (`application.yml:66-69`, `application-prod.yml:16-18`).
- **Lệnh gửi:** `OcrService.prompt(...)`: đọc chữ viết tay, ký hiệu √ ⊥ ², trả các đoạn kèm độ tin cậy 0–1 và vùng ảnh; không giải, không chấm. Đoạn < 0,6 tô vàng (`questions-s5.md` QS5-20).
- **Lỗ hổng khi dùng AI thật (đọc mã):** ảnh được nối vào chữ dạng `data:...;base64`; `AnthropicAiProvider.requestBody` chỉ tạo khối ảnh cho task `ocr` và `draft_ocr`. `grade_ocr` không có prompt hệ thống riêng (rơi vào `GENERIC`, `AnthropicPrompts.system`), không nằm trong `expectsJson`. Lệnh chấm `grade` cũng gửi ảnh dạng chữ. Đây đúng lỗi đã gặp với ảnh đề (`artifacts/GEO/work/uat/PLAN-AI.md` dòng 26), mới sửa cho `draft_ocr`. Cần Dev tái hiện.
- **Giới hạn ảnh:** JPEG / PNG / HEIC, ≤ 8 MB mỗi trang, ≤ 10 trang (`SubmitRules.java`); HEIC kèm bản chuyển đổi.
- **Ảnh mờ:** máy khách chấm độ rõ (`SubmitPage.tsx`), ngưỡng 0,50; không gửi điểm thì máy chủ coi là đạt. AI được trả `refuse`, chuyển chấm tay. Không thấy bước tự cắt mép nêu ở `STAGES-AFTER-MVP.md` Luồng A (chưa soát kỹ web).
- **Công thức:** chỉ có câu nhắc trong prompt; chưa đo. **Hình vẽ tay:** lệnh chấm hỏi `hinh` = đúng / không có / sai; chưa đo, và ảnh chưa tới model như ảnh.
- **Số ảnh viết tay đã đo: 0** (`artifacts/GEO/work/s5/estimate-s5.md` R2; kế hoạch cần ≥ 30 bài có điểm giáo viên, QS5-27 còn mở).
- **Đừng nhầm với đọc ảnh ĐỀ BÀI (chữ in):** 140 ảnh rõ đạt 4 / 4 điều kiện; 324 ảnh làm xấu có 41 ảnh sai mà không báo, 11 ảnh đổi đáp số (`artifacts/GEO/work/lego/aigen/KET-QUA-ANH.md`). Chưa đo ảnh chụp thật; kết quả này không nói gì về chữ viết tay.
- **Dữ liệu học sinh, luật đang có:** ảnh mã hoá, gỡ EXIF, băm, URL ký, job xoá theo tài khoản / năm học (`S/assessment/internal/storage`); thông báo riêng tư phải bấm trước khi nộp. Nhưng PO-64 (TẠM) vẫn cấm thu ảnh bài làm khi chưa có quyết định riêng; QS5-01 (điều kiện thu) và QS5-30 (gửi ảnh cho nhà cung cấp ngoài Việt Nam) chưa thấy câu trả lời trong DECISIONS / OWNER.

## f) Chấm
**Trắc nghiệm, đúng / sai, trả lời ngắn của đề:** chưa có chấm máy. Phần dùng lại được:
- chấm một đáp án trong bài luyện (`S/assignment/internal/service/ChoiceService.java`);
- so đáp số dạng biểu thức có dung sai (`S/content/internal/solution/service/AnswerCompare.java`, `AnswerMatch` dùng ở `aigrade/internal/engine`);
- thang đúng / sai 0,1 / 0,25 / 0,5 / 1,0 mới có ở tài liệu và đề xuất in, không có hàm tính điểm.

**Tự luận (đã có khung):**
- Rubric 1–10 tiêu chí, điểm bội 0,25, có phiên bản, bất biến khi đã giao (V625). **Một rubric cho cả bài giao**, không theo từng câu; không có thang điểm từng bước tự sinh từ lời giải kho.
- **AI chỉ đề xuất** (PO-03: không tự duyệt trong mọi trường hợp). Chế độ `manual` / `parallel` (chạy bóng, thầy cô chấm trước rồi mới thấy đề xuất) / `ai_proposal`.
- Cổng mở "AI đề xuất" cho một lớp: ≥ 20 bài chạy bóng; khớp macro ≥ 85 % (không dạng < 70 %); lệch trong ±0,25 ≥ 85 %; đúng chiều engine ≥ 95 %; bắt bước sai ≥ 80 %, báo nhầm ≤ 10 % (`application.yml:157-163`, `materials/baseline/KPI.md` mục 4). Đây là giá trị mặc định TẠM.
- **Điểm từng phần:** có (theo tiêu chí). **Sai dây chuyền:** có luật: bước phụ thuộc bước sai tính 0, bước độc lập giữ; sai hướng thì tiêu chí phụ thuộc bằng 0 (`S/aigrade/internal/proposal/service/GradeRules.java`). Nghĩa là KHÔNG có "sai trước, làm đúng tiếp vẫn được điểm": PO cần xác nhận khớp cách chấm của trường.
- **Cách giải khác đáp án:** lệnh chấm chỉ đưa đề, đáp số engine, rubric (không đưa lời giải mẫu); không thấy luật hay ca đo riêng cho cách giải khác.
- **Với bộ đề:** bài giao dạng bộ đề không có `problem_version_id` nên đề và đáp số engine đều trống trong lệnh chấm.
- Thầy cô của lớp nhận / sửa / bỏ từng tiêu chí rồi duyệt; lịch công bố điểm và lời giải (PO-22); có lịch sử điểm; có công tắc AI theo lớp.

## g) Khoảng trống xếp theo mức chặn
| # | Mức | Khoảng trống |
|---|---|---|
| G1 | Chặn | Học sinh không xem và không làm được đề (không màn, không API, không nơi lưu câu trả lời theo câu) |
| G2 | Chặn | Không chấm máy TN / Đ-S / trả lời ngắn của đề, không cộng điểm đề |
| G3 | Chặn | Đọc chữ và chấm bằng AI thật chưa gửi ảnh đúng cách; 0 số đo trên chữ viết tay |
| G4 | Chặn (phát hành) | Chưa có quyết định thu ảnh bài làm học sinh và gửi nhà cung cấp AI |
| G5 | Cao | Hai kho tách rời: kho câu thật (3.650) không vào được đề; kho vào được đề là câu sinh mẫu |
| G6 | Cao | Kho B thiếu mức độ (99,7 %), thiếu tệp hình (469 câu), chỉ có hình học |
| G7 | Cao | Chấm tự luận theo cả bài: chưa có rubric / đề / đáp án / lời giải theo từng câu |
| G8 | Cao | Giao đề: chưa có màn chọn bộ đề; API chỉ nhận một mã cho cả lớp; chưa phát nhiều mã; chưa có làm trên giấy + phiếu trả lời |
| G9 | Vừa | Ngân hàng kho A ở prod phải nạp tay bằng cờ; cờ chấm và AI chấm đang tắt |
| G10 | Vừa | Ô trống kho A (Đ/S chỉ VD, tự luận mỏng); cấu trúc đề trường chưa có nguồn |

## Câu cần Harry (chưa thấy trong DECISIONS / OWNER)
1. **Đề lấy câu ở kho nào?** Kho câu thật 3.650 (chỉ hình, từ đề sưu tầm) hay ngân hàng 1.774 câu máy sinh (đủ mảng, có mức độ), và câu sưu tầm có được phát nguyên văn cho học sinh không? Mặc định: đề chuyên đề hình lấy kho thật, đề thi thử đầy đủ lấy kho máy sinh, mỗi câu ghi nguồn, chỉ dùng trong lớp pilot.
2. **Ai gắn mức độ cho kho câu thật?** Mặc định: cho lập đề không cần mức trước; sau đó máy gắn nháp mức, thầy cô sửa khi duyệt đề.
3. **Học sinh làm phần trắc nghiệm ở đâu?** Trên app, hay trên giấy rồi chụp phiếu? Mặc định: trên app; tự luận viết giấy rồi chụp.
4. **Đề kiểm tra của trường cần cấu trúc nào?** Cần một ma trận hoặc đề mẫu có tự luận. Mặc định: 7 điểm trắc nghiệm + 3 điểm tự luận như đề cuối kì lớp 11 đang có, thầy cô chỉnh được.
5. **Có cho thu ảnh bài viết tay của học sinh và gửi cho nhà cung cấp AI (xử lý ngoài Việt Nam) không?** Mặc định: chưa bật với học sinh thật; làm và đo bằng bài người lớn chép tay.
6. **Có ≥ 30 bài viết tay đã được giáo viên chấm để đo không, ai cung cấp?** Mặc định: người lớn chép tay 30 lời giải (cài sẵn lỗi); kết quả chỉ để chỉnh lệnh, chưa đủ để mở AI đề xuất cho lớp.
7. **Thang điểm tự luận từng câu do ai làm?** Mặc định: máy soạn nháp từ lời giải trong kho, thầy cô duyệt trước khi giao.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản khảo sát đầu (đọc mã và đếm tệp, không chạy app) | (BA) Celine |
