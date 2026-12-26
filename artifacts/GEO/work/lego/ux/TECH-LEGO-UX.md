# TECH-LEGO-UX: đưa Lego, chat ra đề và nhận diện ảnh vào app thật
Phiên bản: v1.01 · 2026-12-26 · (Tech Lead) Ben, (Dev BE) Justin · thẻ K-GEOUX1

Nguồn: `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.03 (§3, §8, §9, §10), `artifacts/GEO/work/lego/CATEGORY-TREE.md` v1.08 (§12), code `app/` của nhánh `worktree-geo-input-lego` (commit b5a4371) và nhánh `worktree-mvp-wave0` (commit 5637e43), tài liệu Vision của Anthropic (đọc 25/12/2026).

Quy ước: tệp ghi **(mới)** là đề xuất tạo; tệp ghi **(wave0)** chưa có ở nhánh này, chỉ có ở nhánh `worktree-mvp-wave0`, và sẽ có sau bước S0. Đường dẫn trong dấu nháy ngược tính từ gốc repo.

**Ba điều phải biết trước khi làm**
1. **Nhánh này thiếu 16 commit của app**, gồm bản sửa để AI thật đọc được ảnh. Phải gộp `worktree-mvp-wave0` trước (S0). Đã thử gộp trên giấy bằng `git merge-tree`: không xung đột.
2. **Phần lớn khung đã có**: tải ảnh đề, chat chỉnh nháp có Nhận / Bác / Hoàn tác, dựng hình, soạn và soát lời giải. Việc mới là kho có nhãn, chat tìm đề, lưu vào dạng, đếm giáo viên kiểm.
3. **Chạy được hết bằng AI giả lập.** Chất lượng đọc ảnh và chất lượng đề do AI tạo chỉ đo được khi có khoá thật.

## 1. Hiện trạng

### 1.1 Màn giáo viên liên quan
Bản đồ route: `app/web/src/app/router.tsx`; mỗi epic tự khai route trong `index.tsx` của mình.

| Route | Trang | API chính | Dùng cho việc này |
|---|---|---|---|
| `/gv/them-de` | `app/web/src/features/s2e3/AddProblemPage.tsx` | `/api/v1/teacher/problem-drafts` (tạo, `/image`, `/confirm-text`, `/build`) | Dán chữ hoặc tải ảnh đề; đọc, dựng, giải, kiểm |
| `/gv/chinh-nhap`, `/gv/chinh-nhap/:id` | `app/web/src/features/s2e4/DraftListPage.tsx`, `app/web/src/features/s2e4/ChatPage.tsx` | `/api/v1/teacher/problem-drafts/{id}/chat` (`/messages`, `/proposals/{id}/accept`, `/reject`, `/undo`, `/recheck`) | Chat sửa đề. **Nền để mở rộng** |
| `/gv/nhap-tu-tep` | `app/web/src/features/s2e4/ImportPage.tsx` | `/api/v1/teacher/problem-imports` | Tách bài từ docx, pdf |
| `/gv/soat-loi-giai/:id` | `app/web/src/features/s2e5/SolutionReviewPage.tsx` | `/api/v1/teacher/solutions/{id}` | Soát, sửa, duyệt lời giải |
| `/gv/kho-de` | `app/web/src/features/e5/KhoDePage.tsx` | `/api/v1/catalog/problems` | Kho đề có sẵn, chưa có nhãn Lego |
| `/gv/kho-de-cua-toi` | `app/web/src/features/s2e6/LibraryPage.tsx` | `/api/v1/teacher/library` | Của tôi, Kho chung, hàng đợi soát |
| `/gv/ra-de` | `app/web/src/features/s5e2/ExamFormPage.tsx` | `/api/exam/catalog`, `/api/exams` | Lắp đề kiểm tra theo ma trận; không phải soạn một bài |
| `/gv/ra-de/tu-tai-lieu/:docId` | `app/web/src/features/s5e2/draft/ExamDraftPanel.tsx` | `/api/copilot/exam-drafts` | AI soạn đề nháp từ tài liệu |
| `/gv/xuat-de` | `app/web/src/features/s2e9/ToolsPage.tsx` | `/api/v1/teacher/variants`, `/exports` | Biến thể đổi số (hình phẳng), xuất |
| `/gv/giao-an/moi` | `app/web/src/features/s5e1/NewLessonPage.tsx` | API giáo án S5-E1 | Soạn giáo án; ngoài việc này |

### 1.2 Luồng AI soạn bài hiện có
1. `DraftService` tạo nháp, nhận chữ hoặc ảnh: `app/server/src/main/java/vn/geo/server/content/internal/draft/service/DraftService.java`.
2. `DraftStages` chạy bốn bước với task `draft_read`, `draft_build`, `draft_solve`, rồi máy kiểm: `app/server/src/main/java/vn/geo/server/content/internal/draft/service/DraftStages.java`.
3. `DraftChatService` gọi task `authoring_chat`. AI hỏi lại một câu hoặc nêu **một** đề xuất thay đoạn chữ; giáo viên bấm Nhận thì nháp mới đổi. Giới hạn 30 lượt, 1.000 ký tự mỗi tin, hoàn tác 10 bước: `app/server/src/main/java/vn/geo/server/content/internal/authoring/service/DraftChatService.java`.
4. `SolutionReviewService` giữ phiên bản lời giải, kiểm từng bước, duyệt: `app/server/src/main/java/vn/geo/server/content/internal/solution/service/SolutionReviewService.java`.

**Chưa có:** hiểu câu gõ thành nhãn, tìm bài theo dạng, danh sách lựa chọn bước tiếp, tạo đề mới từ yêu cầu, thêm ý hỏi (chat hiện chỉ thay đoạn chữ đang có), đếm số giáo viên đã kiểm.

### 1.3 Ảnh và OCR
Repo **không có** thư viện OCR cục bộ. Mọi chỗ "OCR" là gửi ảnh cho AI qua cổng:

| Chỗ | Task | Ở nhánh này, với AI thật |
|---|---|---|
| Giáo viên thêm đề bằng ảnh | `draft_ocr` | **Hỏng**: base64 bị gửi như chữ, không có prompt riêng |
| Học sinh tự học bằng ảnh | `ocr` | Gửi đúng dạng ảnh |
| Đọc bài làm học sinh để chấm | `grade_ocr` | Cũng gửi như chữ; ngoài phạm vi, nên ghi vào inbox |

- **Nguyên nhân khớp với lỗi đã ghi nhận.** Bản kiểm UAT ngày 28/11 (UAT-02) ghi: tải ảnh thì máy chủ trả 500 vì AI trả lời bằng lời, không phải JSON. Có thể đây là lần "thử OCR kết quả kém" của Harry; tôi chưa xác nhận được với Harry.
- **Bản sửa đã có ở `worktree-mvp-wave0`** (T-261128-78): gửi khối ảnh, prompt đọc đề ra LaTeX kèm độ tin cậy từng dòng, hỏi lại một lần khi JSON hỏng. Bằng chứng ghi một ảnh đề được đọc đúng nguyên văn trong 3 giây với Sonnet 5.5. Một ảnh chụp màn hình chưa đủ để kết luận cho ảnh chụp giấy.
- **Lỗi còn lại ở cả hai nhánh:** `app/server/src/main/java/vn/geo/server/content/internal/draft/service/ImageSanitizer.java` xoá toàn bộ EXIF của JPEG, gồm cả hướng xoay, mà không xoay điểm ảnh. Ảnh điện thoại chụp dọc có thể tới AI ở tư thế nằm ngang. Tài liệu Anthropic nêu ảnh xoay làm giảm độ chính xác. Xử lý ở §3(e).

## 2. Cổng AI

### 2.1 Cấu hình đang có

| Việc | Hiện trạng |
|---|---|
| Chọn provider | `geo.ai.provider` (biến `GEO_AI_PROVIDER`): `mock` mặc định, `anthropic` là thật. Hồ sơ prod cấm `mock` |
| Model | `geo.ai.model` (biến `GEO_AI_MODEL`): giả lập là `gia-lap-1`, thật mặc định là `claude-sonnet-5-5` |
| Khoá | Chỉ đọc từ biến `GEO_AI_API_KEY`, chỉ ở máy chủ |
| Gọi API | HTTP thuần bằng HttpClient của JDK: `app/server/src/main/java/vn/geo/server/aigateway/internal/AnthropicAiProvider.java` |
| Đo và ghi nhật ký | `app/server/src/main/java/vn/geo/server/aigateway/internal/InstrumentedAiGateway.java` |
| Prompt theo task | `app/server/src/main/java/vn/geo/server/aigateway/internal/AnthropicPrompts.java` |
| Giả lập | `app/server/src/main/java/vn/geo/server/aigateway/internal/MockAiProvider.java`, `app/server/src/main/java/vn/geo/server/aigateway/internal/MockDraftReplies.java`, `app/server/src/main/java/vn/geo/server/aigateway/internal/MockAuthoringReplies.java` |

### 2.2 Việc cần đổi để dùng `claude-sonnet-5-6`
1. Gộp `worktree-mvp-wave0` để `draft_ocr` gửi khối ảnh (S0).
2. Đổi mặc định 5.5 thành 5.6 ở **bốn** chỗ:
   - hằng `ANTHROPIC_DEFAULT_MODEL` trong `app/server/src/main/java/vn/geo/server/aigateway/internal/AiProperties.java`;
   - chuỗi cứng trong `app/server/src/main/java/vn/geo/server/common/config/ProfileGuard.java`;
   - `app/server/src/main/resources/application-prod.yml`;
   - bảng giá `geo.ai.pricing` trong `app/server/src/main/resources/application.yml`: thêm dòng 5.6, giá 2 / 10 USD mỗi triệu token vào / ra, đọc cache 0,10. Giữ dòng 5.5 vì chế độ dự phòng có thể trả lời bằng 5.5. Thiếu dòng 5.6 thì prod từ chối khởi động, còn dev ghi chi phí 0.
3. Đặt rõ `GEO_AI_EFFORT=medium`. Mặc định của 5.6 là `medium`, của 5.5 là `high`, nên để trống là đổi hành vi mà không ai thấy.
4. Chỉ nhận phản hồi có `stop_reason` là `end_turn`. Hiện code chặn `refusal` và `max_tokens`, còn lại coi là đạt.
5. Không gửi `temperature`, không tắt thinking, không ép `tool_choice`. Code hiện tại đã đúng.
6. Cập nhật `app/docs/CONFIG.md` và các test đang ghi cứng 5.5: `app/server/src/test/java/vn/geo/server/aigateway/internal/AnthropicAiProviderTest.java`, `app/server/src/test/java/vn/geo/server/aigateway/internal/FakeAnthropic.java`, `app/server/src/test/java/vn/geo/server/it/mvp/AnthropicProviderIT.java`, `app/server/src/test/java/vn/geo/server/common/config/ProfileGuardTest.java`.

Khi bật AI thật phải tăng trần chờ: `GEO_AI_TIMEOUT=60s` (dev mặc định 10 giây) và `GEO_DRAFT_STAGE_LIMIT_MS=90000` (có sau S0). Hai giá trị này là giá trị lượt kiểm tay ngày 28/11 đã dùng.

### 2.3 Ảnh: định dạng và giới hạn

| Giới hạn | Của Anthropic | Của app |
|---|---|---|
| Định dạng | JPEG, PNG, GIF, WebP | JPEG, PNG |
| Dung lượng | 10 MB sau khi mã base64 | 5 MB tệp gốc (khoảng 6,7 MB base64), tải theo đoạn 1 MB |
| Kích thước | Tối đa 8000 × 8000 px | Chưa kiểm |
| Tự thu nhỏ | Cạnh dài quá 2.576 px hoặc quá 4.784 token ảnh | Không |
| Thứ tự | Ảnh đặt trước chữ | Đã đúng |

Chi phí phần ảnh tối đa: 4.784 token × 2 USD / 1 triệu ≈ 0,01 USD mỗi ảnh, chưa tính chữ và đầu ra.

### 2.4 Test không cần khoá thật
- **Đơn vị, tích hợp:** `FakeAnthropic` là máy chủ HTTP giả. Test khẳng định thân yêu cầu có khối `image`, `media_type` đúng và model là `claude-sonnet-5-6`.
- **E2E:** provider `mock`. Ảnh mẫu mang dấu `GEO-S2E3:<TÊN>` trong đoạn chú thích JPEG, giả lập trả chữ cố định theo dấu đó (`app/e2e/tests/s2e3/s2e3.ts`).
- **Task mới** cần đáp mẫu trong `app/server/src/main/java/vn/geo/server/aigateway/internal/MockLegoReplies.java` (mới).
- **Lỗi và chậm:** móc `POST /test-hooks/ai` đã giả lập được AI lỗi, quá giờ, trả lời chậm.

## 3. Thiết kế

### 3.0 Nguyên tắc
- **Mở rộng luồng nháp, không dựng luồng thứ hai.** Chat Lego có hai pha: *tìm đề* (mới) và *chỉnh đề* (gọi lại `DraftChatService`). Chọn bài hoặc tạo mới đều sinh ra một `problem_draft`.
- **Luật chạy trước, AI bổ sung.** Bộ luật đọc câu gõ luôn chạy; AI chỉ điền lớp còn thiếu. AI lỗi hoặc đang giả lập thì vẫn dùng được. Lý do cần AI: bộ luật chỉ đúng mọi lớp 55 % trên câu chưa từng thấy.
- **Máy chủ quyết, AI đề xuất.** Mã nhãn AI trả về phải có trong danh mục, nếu không thì bỏ. AI không tự sửa đề, không tự lưu.
- **Công thức** hiện bằng `app/web/src/shared/math/MathText.tsx`, không hiện chữ `$…$` trần.

Vị trí code mới:
- Máy chủ: gói `content.internal.lego` với ba gói con `web`, `service`, `repo` (mới), thuộc module content để dùng được nháp và lời giải mà không phá luật ranh giới module.
- Web: thư mục `app/web/src/features/s2e4/lego/` (mới), khai route trong `app/web/src/features/s2e4/index.tsx`. Không tạo feature mới, vì sửa `app/web/src/features/index.ts` làm mức kiểm E2E nhảy lên trọn bộ.
- Route đề xuất: `/gv/soan-de`, nhãn "Soạn đề". Dom và Mia chốt tên và bố cục.

### 3(a) Nạp kho 1.472 mục
**Số liệu đã đếm:** 1.472 mục, 2.595 ý hỏi, danh mục 13 lớp với 159 nút. Miền: 905 hình khối, 511 Oxyz, 28 tròn xoay, 19 lý thuyết, **9 mục chưa có Miền**. Lời giải: 606 theo đề gốc, 866 cần AI. Đề dài nhất tính cả ý và phương án là 1.162 ký tự, nên vừa trần 2.000 ký tự của nháp.

**Migration.** Nhánh này dừng ở V847, `worktree-mvp-wave0` ở V865, thiết kế Workbench đã giữ V870–V872. Lego dùng **V880–V889**.

| Tệp | Nội dung |
|---|---|
| `app/server/src/main/resources/db/migration/V880__lego_ai_purpose.sql` (mới) | Thêm `lego_understand`, `lego_create` vào enum `ai_purpose`. Tệp riêng, vì giá trị enum mới không dùng được trong cùng giao dịch |
| `app/server/src/main/resources/db/migration/V881__lego_catalog.sql` (mới) | Bảng kho, không theo trường |
| `app/server/src/main/resources/db/migration/V882__lego_runtime.sql` (mới) | Bảng phiên chat, đóng góp, lượt kiểm; theo trường (`org_id`) |

| Bảng (mới) | Cột chính | Ghi chú |
|---|---|---|
| `lego_pack` | `version`, `content_hash`, `taxonomy` jsonb, `vocab` jsonb, `report` jsonb | `vocab` là bảng khôi phục dấu tiếng Việt, tính lúc nạp |
| `lego_node` | `code`, `facet`, `name`, `parent`, `status` (`chot`, `moi-cho-soat`), `proposed_org` | Nút danh mục |
| `lego_form` | `id`, `m`, `h`, `d`, `q`, `c`, `o`, `status`, `proposed_org` | Dạng. `UNIQUE NULLS NOT DISTINCT (m,h,d,q,c,o)` |
| `lego_item` | `code`, `stem`, `parts`, `choices`, `answer`, `solution`, `solution_source`, `labels` jsonb, `source_label`, `status`, `content_hash` | Mọi mục của lô đã chốt ghi `status = chot` và được gợi ý, kể cả mục thiếu Miền (chỉ bị loại khi lựa chọn có Miền); `cho-soat` không còn do bộ nạp sinh ra |
| `lego_item_part` | `item_code`, `part_id`, `form_id`, `a`, `c`, `o`, `p` | Khoá tìm theo ý hỏi |

- `lego_item.solution` và `answer` **không cấp SELECT cho `geo_app`**; đọc qua hàm `fn_lego_solution_teacher`, theo mẫu `fn_library_steps_teacher` trong `app/server/src/main/resources/db/migration/V230__s2e6_library_shelf.sql`. Đây là chốt chặn học sinh xem đáp án.
- **Nạp:** `make lego-import` và `LegoImportService` (mới), chép khuôn `app/server/src/main/java/vn/geo/server/exam/internal/service/ExamImportService.java`: đọc thư mục dữ liệu, kiểm, ghi trong một giao dịch, chạy lại không nhân đôi. Dữ liệu không nằm trong migration.
- **Móc kiểm thử** `POST /test-hooks/lego/import` (chỉ hồ sơ dev, test), vì mỗi lần đặt lại dữ liệu E2E sẽ xoá sạch các bảng này.
- Celine và Kane đang chép lại 378 lời giải vỡ công thức (K-GEOUX3, K-GEOUX4). Khi xong chỉ cần nạp lại.

### 3(b) Chat: tin nhắn thành nhãn, gợi ý và lựa chọn
Bảng (mới) `lego_session` (`id`, `org_id`, `owner_user_id`, `layers` jsonb, `draft_id`, `base_item_code`, thời gian) và `lego_message` (`session_id`, `seq`, `role`, `text`, `payload` jsonb).

| Endpoint (mới), gốc `/api/v1/teacher/lego` | Việc |
|---|---|
| `POST /sessions` | Mở phiên; thân rỗng hoặc `{"draftId":"…"}` khi đi từ ảnh |
| `GET /sessions/{id}` | Đọc lại phiên khi tải lại trang |
| `POST /sessions/{id}/messages` | Gửi tin, trả trạng thái mới |
| `PUT /sessions/{id}/layers` | Bấm một lựa chọn, bỏ một nhãn, quay lại tầng trước |

Yêu cầu và phản hồi (số đếm trong ví dụ là kết quả chạy thật `parse_query.py` ngày 25/12 trên **nhãn máy**; số trên nhãn chốt có thể lệch):
```json
{"text":"Tôi muốn tạo bài tập với hình chóp đỉnh S, đáy là hình vuông, SA vuông góc với đáy"}
```
```json
{"id":"0194…","phase":"tim-de",
 "layers":[{"facet":"H","code":"H.CHOP.TUG","name":"Chóp tứ giác S.ABCD","by":"luat"},
           {"facet":"D","code":"D.TUG.VUONG","name":"Hình vuông","by":"luat"}],
 "matched":{"items":79,"forms":19},
 "next":{"facet":"C","question":"Thầy cô muốn hỏi gì?",
         "options":[{"code":"C.VG.DT-MP","name":"Đường thẳng vuông góc mặt phẳng","items":23},
                    {"code":"C.KC.DIEM-MP","name":"Khoảng cách điểm – mặt phẳng","items":21}]},
 "suggestions":[],"actions":["tao-moi"],"messages":[]}
```

Xử lý một tin khi còn ở pha tìm đề:
1. `LegoParser` (mới) đọc câu bằng luật. Chuyển từ `artifacts/GEO/work/lego/tools/parse_query.py`; bản JS trong `artifacts/GEO/work/lego/demo/index.html` là mẫu đối chiếu thứ hai.
2. Gọi task `lego_understand` với câu gõ, nhãn luật đã đọc và danh sách mã hợp lệ. AI trả `{"layers":{…},"intent":"tim|tao-moi|sua|khac"}`.
3. Ghép: nhãn giáo viên tự bấm thắng luật, luật thắng AI; AI chỉ điền chỗ trống. Nhãn do AI điền có `by = "ai"` để giao diện cho sửa.
4. `LegoNavigator` (mới) chọn câu hỏi kế: Hình trước, sau đó lớp chia kho còn lại đều nhất; dừng khi còn tối đa 5 dạng hoặc đã hỏi 4 câu. Theo `artifacts/GEO/work/lego/tools/nav_sim.py` và bản demo.

**Bẫy khi chuyển regex từ Python sang Java:** `\b`, `\w` của Java mặc định không hiểu chữ có dấu. Phải biên dịch với `UNICODE_CHARACTER_CLASS`. Khoá bằng test so khớp Java với Python trên `artifacts/GEO/work/lego/QUERY-SET.jsonl` và `artifacts/GEO/work/lego/tools/query_dev.jsonl`.

Nhãn được giữ trong bộ nhớ (`LegoIndex`, mới) và nạp lại sau mỗi lần nhập kho; 1.472 mục đủ nhỏ, không cần bộ tìm kiếm riêng.

### 3(c) Khớp bài có sẵn hoặc tạo mới với AI
**Khớp** theo khoá Hình, Đáy, Quan hệ, Câu hỏi:

| Bậc | Khoá khớp | Nhãn hiện cho giáo viên | Tỉ lệ câu có ≥ 3 bài mẫu |
|---:|---|---|---:|
| 1 | Hình, Đáy, Quan hệ, Câu hỏi | "Khớp đủ" | 61,0 % |
| 2 | Hình, Quan hệ, Câu hỏi | "Khác đáy" | 74,4 % |
| 3 | Hình, Câu hỏi | "Khác quan hệ" | 89,5 % |

Bậc trước dưới 3 bài thì mới thêm bậc sau. Dữ kiện thêm, kiểu số đo và hành động chỉ xếp hạng, không loại bài. Oxyz khớp theo Miền và Dạng Oxyz. Bài giáo viên đã lưu cũng được gợi ý lại cho chính người đó.

Ví dụ chuẩn của Harry (đáy tam giác cân) có **0 bài bậc 1 và 13 bài bậc 2** theo sổ quyết định ngày 25/12. Màn hình phải nói rõ "chưa có bài khớp đủ", không trình bài khác đáy như bài khớp.

| Endpoint (mới) | Việc |
|---|---|
| `GET /items/{code}` | Xem đủ đề, đáp án, lời giải và nhãn nguồn |
| `POST /sessions/{id}/use` với `{"itemCode":"lop11-001"}` | Tạo nháp từ bài có sẵn, sang pha chỉnh đề |
| `POST /sessions/{id}/create` với `{"note":"SA = a, hỏi thêm thể tích"}` | Tạo mới với AI |

**Dùng bài có sẵn:** ghép đề, các ý và phương án thành chữ rồi gọi `DraftService.create`. Bài có lời giải gốc thì tạo sổ lời giải kèm phiên bản 1 từ lời giải đó.

**Tạo mới:** task `lego_create` chỉ viết đề:
```json
{"statement":"Cho hình chóp $S.ABC$ …\na) …\nb) …","layers":{"H":"H.CHOP.TG","D":"D.TG.CAN"},"unsure":[]}
```
Đề đi tiếp vào bốn bước đọc, dựng, giải, kiểm đang có. Nhờ vậy hình và đáp số do máy kiểm, và lời giải nằm đúng chỗ soát hiện tại. Đáp số không khớp hoặc hình không dựng được thì nhãn giữ "Cần xem lại".

AI trả hỏng thì hỏi lại một lần bằng `DraftAi` (wave0; lớp này đang giới hạn trong gói, cần mở thành `public`). Vẫn hỏng thì báo lỗi rõ và giữ nguyên nhãn đã chọn.

### 3(d) Chat chỉnh đề, thêm ý hỏi
Khi phiên đã có `draft_id`, `POST /sessions/{id}/messages` chuyển tin cho `DraftChatService.send`. Giao diện dùng lại Nhận, Sửa tay, Bác, Hoàn tác của `app/web/src/features/s2e4/ProposalPanel.tsx`.

Phải mở rộng:
- **Thêm ý hỏi:** loại đề xuất mới `target = "append"`, `before` rỗng, `after` là ý mới. Sửa ba chỗ: `DraftChatService` (hiện từ chối khi `before` rỗng), prompt `AUTHORING_CHAT`, `MockAuthoringReplies`.
- **Bỏ một ý:** hiện `after` rỗng bị từ chối. Thêm `target = "remove"`; chỉ nhận khi `before` trùng trọn một ý.
- **Cảnh báo ghép:** khi thêm ý, phản hồi có `warnings`, ví dụ `[{"kind":"thieu-du-kien","text":"Ý mới nhắc điểm M chưa có trong đề"}]`. Bản đầu chỉ kiểm tên điểm chưa khai báo, giống demo. Kiểm mâu thuẫn bằng toạ độ để sau.

Đề đổi thì nhãn máy tự về "Cần xem lại" (`app/server/src/main/java/vn/geo/server/content/internal/authoring/service/DraftEditor.java`), và lời giải gốc không còn được coi là đúng cho đề mới.

### 3(e) Nhận diện đề từ ảnh
Không thêm endpoint đọc ảnh:
1. `POST /api/v1/teacher/problem-drafts` với `{"source":"image"}`.
2. `PUT /api/v1/teacher/problem-drafts/{id}/image?offset=&total=` gửi từng đoạn. Sonnet trả từng dòng kèm độ tin cậy; dòng dưới 0,8 tô vàng.
3. Giáo viên sửa hoặc xác nhận chữ (`/confirm-text`). Ảnh gốc bị xoá ở bước này.
4. `POST /api/v1/teacher/lego/sessions` với `{"draftId":"…"}`: gắn nhãn đề vừa đọc, trả bài tương tự và lựa chọn tiếp theo.

**Sửa hướng xoay và cỡ ảnh ở trình duyệt, trước khi tải lên:** khi ảnh có hướng EXIF khác 1 hoặc cạnh dài quá 2.576 px, vẽ lại qua canvas rồi xuất JPEG chất lượng 0,9. Các ảnh khác **gửi nguyên**. Không được vẽ lại mọi ảnh: canvas xoá dấu `GEO-S2E3` khiến ca E2E dùng AI giả lập đọc ra rỗng.

### 3(f) Lưu vào dạng, tạo dạng mới
Bảng (mới) `lego_contribution`: `id`, `org_id`, `owner_user_id`, `doc_id`, `form_id`, `origin` (`co-san`, `chinh-sua`, `ai-tao`, `tu-anh`), `base_item_code`, `labels`, `status` (`moi-cho-soat`, `da-soat`), `UNIQUE (org_id, doc_id)`.

`POST /sessions/{id}/save`:
```json
{"layers":{"M":"M.KHOI","H":"H.CHOP.TG","D":"D.TG.CAN","Q":"Q.CHAN.DINH","C":"C.GOC.MP-MP"},"newNodes":[]}
```
```json
{"docId":"0194…","added":true,"form":{"id":"0194…","name":"Chóp tam giác · đáy cân · góc hai mặt phẳng","isNew":true,"status":"moi-cho-soat"},"solutionLabel":"ai"}
```

1. Giáo viên xác nhận nhãn trên màn trước khi lưu; máy chủ kiểm lại từng mã.
2. Tìm dạng theo khoá. Chưa có thì tạo `lego_form` ở `moi-cho-soat`. Hai người lưu cùng lúc: ghi với `ON CONFLICT DO NOTHING` rồi đọc lại.
3. Thiếu hẳn một nút thì `newNodes` mang tên nút; máy chủ sinh mã `<LỚP>.MOI-<6 ký tự>` ở `moi-cho-soat`. Chỉ trường đề xuất thấy cho tới khi được soát.
4. Đề có nhiều ý thì mỗi ý trỏ tới dạng của nó; `form_id` của đóng góp là dạng của ý đầu.
5. Bài lấy nguyên từ kho, chữ không đổi (so bằng `app/server/src/main/java/vn/geo/server/content/internal/dedup/service/Dedup.java`): vẫn ghi đóng góp `co-san` để giáo viên tìm lại, nhưng trả `added: false` và không cộng vào số bài của dạng.
6. Bấm lưu hai lần chỉ có một bản ghi.

Đưa bài của mình cho cả trường dùng vẫn đi qua hàng đợi soát Kho chung hiện có. Lego không mở đường tắt qua bước đó.

### 3(g) Nhãn nguồn lời giải

| Mã | Điều kiện | Chữ hiện |
|---|---|---|
| `nguon` | Kho có lời giải đầy đủ và đề chưa bị sửa | "Lời giải theo đề gốc" |
| `ai` | Không có lời giải gốc, hoặc đề đã sửa | "Lời giải của AI — cần thầy cô kiểm lại" (luôn hiện) |
| `nguoi-dung` | Từ 3 giáo viên khác nhau xác nhận cùng một bản, không ai báo sai | "Lời giải đã được N thầy cô kiểm" |

- Bảng (mới) `lego_solution_check`: `org_id`, `user_id`, `item_code` hoặc `doc_id`, `solution_hash`, `verdict` (`dung`, `sai`), `UNIQUE` theo người và bản lời giải. Lời giải đổi thì mã băm đổi, đếm lại từ 0.
- `POST /api/v1/teacher/lego/solutions/check` với `{"itemCode":"lop11-001","verdict":"dung"}` trả `{"source":"ai","confirmed":1,"threshold":3}`.
- Ngưỡng là khoá cấu hình `geo.lego.confirm-threshold`, mặc định 3 (tạm, thẻ H-03).
- Đếm gộp nhiều trường cần đánh dấu ngoại lệ cho bộ quét SQL, kèm lý do; chỉ trả con số, không trả tên người.
- **Giới hạn cần biết:** nháp riêng của một giáo viên thì người khác không thấy, nên không thể đủ 3 người kiểm. Ngưỡng chỉ đạt được với bài trong kho hoặc bài đã vào Kho chung. Với bài riêng, dùng nút Duyệt hiện có và hiện "Bạn đã duyệt".
- Bài kho thuộc nhóm `ai` chưa có lời giải nào. Lời giải sinh khi giáo viên chọn bài đó, không sinh trước hàng loạt.

### 3.8 Lỗi phải xử lý
| Tình huống | Hành vi |
|---|---|
| AI lỗi hoặc quá giờ khi hiểu câu | Dùng kết quả luật, không báo lỗi |
| AI lỗi khi tạo đề | Báo lỗi và nút thử lại; nhãn giữ nguyên |
| Không đọc được nhãn nào | Hỏi Hình kèm lựa chọn, không gợi ý bừa |
| Ảnh không phải đề toán | "Máy không đọc được chữ trong ảnh, hãy gõ lại đề" (câu đã có) |
| Phiên của người khác | 404 |
| Học sinh gọi API | 403 |
| Quá 20 nháp mỗi giờ | 429 kèm thời gian chờ (giới hạn đã có ở `DraftService`) |

## 4. Chia story

Một Dev BE và một Dev FE làm song song, không sửa chung tệp. Cỡ: **S** dưới 200 dòng, **M** 200–600, **L** trên 600, tính cả test. Tôi không ghi số giờ vì chưa có số đo thật để dựa vào.

Lệnh máy chủ chạy trong `app/server`, lệnh `make` chạy trong `app`. Test tích hợp cần `make up` trước. `IT(X)` là viết tắt của `./mvnw verify -Dit.test=X -Dtest=X -Dsurefire.failIfNoSpecifiedTests=false`.

### 4.1 Chuẩn bị (Jarvis hoặc Tech Lead, trước mọi story)
| Mã | Việc | Kiểm | Cỡ |
|---|---|---|---|
| S0 | Gộp nhánh `worktree-mvp-wave0` vào nhánh này | `make verify` và `make web-build` đạt; `git merge-base --is-ancestor worktree-mvp-wave0 HEAD` thoát 0 | S |

### 4.2 Backend
| Mã | Việc | Tệp sở hữu | Phụ thuộc | Lệnh kiểm | Cỡ |
|---|---|---|---|---|---|
| BE-1 | Model 5.6, giá, effort, `stop_reason` | `aigateway/internal/AiProperties`, `AnthropicAiProvider`, `ProfileGuard`, `application*.yml`, `app/docs/CONFIG.md` và test ở §2.2 | S0 | `./mvnw test -Dtest='AnthropicAiProviderTest,ProfileGuardTest'`; `IT(AnthropicProviderIT)` | S |
| BE-2 | Bảng kho, lệnh nạp, móc nạp | V880, V881; `lego/repo`, `LegoImportService`; `Makefile` | S0 | `IT(LegoImportIT)` (mới): 1.472 mục, 2.595 ý, 9 mục chờ soát; nạp lần hai không đổi gì; `geo_app` không SELECT được `solution` | M |
| BE-3 | Đọc câu, điều hướng, ba bậc lùi | `LegoParser`, `LegoIndex`, `LegoNavigator`, tệp đối chiếu sinh từ Python | BE-2 | `./mvnw test -Dtest='LegoParserTest,LegoNavigatorTest'` (mới): khớp Python 100 % trên hai bộ câu; ví dụ chuẩn ra 0 bài bậc 1 | L |
| BE-4 | Phiên chat, dùng bài, tạo mới | V882; `LegoSessionService`, `LegoController`; prompt và giả lập `lego_*`; mở `DraftAi` | BE-3 | `IT(LegoChatIT)` (mới): AI lỗi vẫn ra gợi ý; mã lạ bị bỏ; phiên người khác 404 | L |
| BE-5 | Thêm / bỏ ý, lưu vào dạng, nhãn lời giải | `content/internal/authoring/*`, `LegoSaveService`, `LegoSolutionService` | BE-4 | `IT(LegoSaveIT)` (mới): lưu hai lần một bản ghi; hai người lưu cùng lúc một dạng; người thứ 3 xác nhận mới đổi nhãn; `./mvnw test -Dtest=MockAuthoringRepliesTest` | M |

BE giữ các tệp luật dùng chung: `app/server/quality/sql-lint.properties`, `app/server/src/test/java/vn/geo/server/quality/allowed_fields.tsv`, `artifacts/GEO/work/s23/impact-map.json` (thêm khoảng V880–V889). Quên khai bảng hoặc trường mới ở hai tệp đầu thì `make verify` đỏ.

### 4.3 Frontend
| Mã | Việc | Tệp sở hữu | Phụ thuộc | Lệnh kiểm | Cỡ |
|---|---|---|---|---|---|
| FE-1 | Khung màn `/gv/soan-de`: chat, thẻ nhãn, lựa chọn, danh sách gợi ý | `app/web/src/features/s2e4/lego/` (mới), `app/web/src/features/s2e4/index.tsx` | Dom duyệt UI; dùng `temp1`, `temp2` | `make web-build`; test hàm thuần `lego/logic.test.ts` (mới) | L |
| FE-2 | Tải ảnh trong màn chat, sửa hướng xoay và cỡ | `lego/ImageDrop.tsx`, `lego/prepareImage.ts` (mới) | FE-1 | `make web-build`; `lego/prepareImage.test.ts` (mới): đọc đúng hướng EXIF, ảnh nhỏ giữ nguyên byte | M |
| FE-3 | Xem bài, chỉnh bằng chat, lưu, nhãn lời giải | `lego/ItemPanel.tsx`, `lego/SavePanel.tsx` (mới) | FE-1; dùng `temp3`, `temp4` | `make web-build` | M |
| FE-4 | Nối API thật (INT), E2E | `lego/api.ts` (mới); `app/e2e/tests/s2e4/lego.api.spec.ts`, `app/e2e/tests/s2e4/lego.ui.spec.ts` (mới) | BE-4, BE-5 | `make e2e ARGS="--project=api --project=ui-chromium tests/s2e4 tests/s2e3"` | M |

### 4.4 Property tạm cho FE
| Tên | Hình dạng | BE thay bằng |
|---|---|---|
| `temp1` | Phản hồi phiên chat ở §3(b) | `GET /sessions/{id}` |
| `temp2` | `[{"code","tier","tierLabel","stem","parts","solutionSource"}]` | `suggestions` trong phiên |
| `temp3` | `{"code","stem","parts","choices","answer","solution","solutionSource","confirmed","threshold"}` | `GET /items/{code}` |
| `temp4` | Phản hồi lưu ở §3(f) | `POST /sessions/{id}/save` |

### 4.5 Thứ tự và ca nghiệm thu
S0, rồi song song hai nhánh: BE-1 → BE-2 → BE-3 → BE-4 → BE-5 và FE-1 → FE-2 → FE-3; cuối cùng FE-4, rồi quay demo.

| Ca E2E | Ý của Harry (§10) |
|---|---|
| Gõ "hình chóp đỉnh S, đáy hình vuông, SA vuông góc đáy" → thấy nhãn, câu hỏi kế, chọn, ra bài | 3, 4, 5 |
| Gõ ví dụ chuẩn → nói rõ chưa có bài khớp đủ, hiện bài khác đáy | 5 |
| Bấm "Tạo mới với AI" → đề mới, nhãn lời giải AI | 6 |
| Tải ảnh mẫu → sửa ô vàng → ra nhãn và bài tương tự | 2 |
| "Thêm câu tính thể tích" → Nhận → đề có ý mới; Hoàn tác → mất ý | 3 |
| Lưu vào dạng chưa có → dạng mới "chờ soát"; tìm lại thấy bài | 7 |

## 5. Cách chạy cục bộ + quay demo

### 5.1 Cổng và hồ sơ
- PostgreSQL 54329, Redis 6389, máy chủ 8080, web 5173. Không dùng 5432, 6379. Chỉ dùng hồ sơ `dev`.
- Lúc 23 giờ ngày 25/12, không có tiến trình nào nghe trên bốn cổng này.
- **Mỗi thư mục làm việc có cụm dữ liệu riêng.** `app/scripts/dev-up.sh` từ chối chạy nếu 54329 đang do thư mục khác phục vụ. Muốn chỉ dùng 54329 / 6389 thì mỗi lúc một thư mục chạy; BE và FE nên dùng chung worktree này.

### 5.2 Khởi động
Worktree này chưa có `node_modules` và chưa build máy chủ, nên lần đầu cần đủ các bước:
```bash
cd /Users/harry/IdeaProjects/GeometryMathSupport/.claude/worktrees/geo-input-lego/app
unset GEO_AI_PROVIDER GEO_AI_API_KEY      # bảo đảm dùng AI giả lập
make web-install && (cd e2e && npm ci)
make up                                   # PostgreSQL 54329, Redis 6389, tạo CSDL
make lego-import                          # có sau BE-2
make run                                  # máy chủ 8080, hồ sơ dev
make web-dev                              # cửa sổ dòng lệnh khác, web 5173
make down                                 # tắt khi xong
```
Lệnh `unset` là cần thiết: bằng chứng ngày 28/11 ghi khoá thật được nạp từ tệp cấu hình shell của máy này.

### 5.3 Test
```bash
make test            # đơn vị, quét SQL, kiến trúc; không cần CSDL
make verify          # trọn bộ máy chủ
make web-build       # kiểm kiểu, lint, test, build web
make e2e ARGS="--project=api --project=ui-chromium tests/s2e4 tests/s2e3"
```
**Luôn `unset GEO_AI_PROVIDER GEO_AI_API_KEY` trước `make e2e`.** `app/scripts/e2e.sh` không tự bỏ hai biến này (khác `app/e2e/demo/stack-up.sh`), nên có thể gọi AI thật và tốn tiền nếu shell đã đặt.

`make e2e` tự bật máy chủ và web trên 8080 / 5173, nên phải tắt `make run` và `make web-dev` trước. Trọn bộ E2E chỉ chạy ở cổng nghiệm thu cuối.

### 5.4 Quay demo trên app thật
Dùng lại bộ quay có sẵn, chạy headless, 1920 × 1080:
1. Build một lần: `(cd server && ./mvnw -DskipTests package)` và `(cd web && npm run build:e2e)`.
2. `bash e2e/demo/stack-up.sh`: bật máy chủ với CSDL `geo_e2e`, tự bỏ biến AI thật, đặt lại dữ liệu mẫu.
3. Kịch bản `app/e2e/demo/lego.demo.ts` (mới), dùng `say`, `tap`, `hold` của `app/e2e/demo/kit.ts`. Bước đầu gọi `POST /test-hooks/lego/import`, vì bước 2 vừa xoá kho.
4. `(cd e2e && npx playwright test -c demo/demo.config.ts lego.demo.ts)`. Video WebM nằm ở `app/e2e/test-results/demo-raw/` (sinh khi chạy).
5. Đổi sang MP4 bằng `ffmpeg` (máy đã có ở `/opt/homebrew/bin/ffmpeg`).
6. `bash e2e/demo/stack-down.sh`.

- Bước lỗi trong `kit.ts` không làm hỏng clip, chỉ ghi vào `failures.log`. Kịch bản mới phải **trượt khi tệp này có dòng**, nếu không sẽ có video thiếu cảnh mà vẫn báo đạt.
- Bản demo tĩnh cũ quay bằng `artifacts/GEO/work/lego/demo/record.mjs`; dùng lại được cách kiểm mốc và kiểm tràn chữ.
- Video quay bằng AI giả lập phải ghi rõ "AI giả lập" ở cảnh đọc ảnh và cảnh tạo đề mới, vì nội dung ở hai cảnh đó là đáp mẫu soạn sẵn.

## 6. Rủi ro + câu cần Harry
1. **Khoá AI thật:** ngày 28/11 Harry đã chốt dùng Anthropic Sonnet, một khoá cho mọi môi trường; ngày 25/12 sổ quyết định lại xếp khoá vào vùng cấm. Harry cho phép dùng khoá đó để đo khoảng 30 ảnh đề và 20 đề tạo mới không? Chưa đo thì chưa thể nói Sonnet đọc ảnh tốt.
2. **Bản quyền:** 1.472 đề lấy từ đề thi và tài liệu công khai trên mạng. Dùng nội bộ và demo thì đưa vào app; trước khi mở cho giáo viên ngoài cần Harry quyết có được hiện nguyên văn đề, lời giải và tên nguồn không.
3. **Ngưỡng 3 giáo viên** (thẻ H-03): đang là số tạm, và chỉ có nghĩa với bài nhiều người cùng thấy (§3(g)).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-26 | BUG-LEGO-24: bỏ trạng thái chờ soát của bài kho (K-GEOUX39) | (Dev BE) Justin |
| v1.00 | 2026-12-25 | Tạo: hiện trạng, cổng AI, thiết kế 7 phần, chia story, cách chạy và quay demo | (Tech Lead) Ben |
