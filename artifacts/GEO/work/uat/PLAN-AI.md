Phiên bản: v1.0 · 2026-11-28

# Phương án tích hợp AI cho các điểm xử lý local chưa phủ hết (UAT-08)

Trình owner duyệt (CLAUDE.md §3). Nguồn: owner UAT 28/11 21:37 ("nếu xử lý local không đáp ứng được tất cả mọi trường
hợp thì nghĩ cách tích hợp AI"), `.claude/inbox.md` §Lô UAT local 28/11, `artifacts/GEO/evidence/UAT-RETEST-20261128/RETEST.md`,
DECISIONS 28/11 (AI thật Anthropic `claude-sonnet-5-5`, một khoá dùng chung; mock chỉ cho test tự động).
Người soạn: runner-T-261128-78 (agent). Mục đánh dấu **đã làm** là phần đã có trong nhánh `uat-ai` của task T-261128-78.

## Nguyên tắc giữ nguyên

1. **AI đề xuất, engine kiểm, giáo viên duyệt.** AI không tự quyết đáp số, không tự lưu bản chính thức, không tự giao bài.
2. AI trả **JSON theo schema** của từng task; máy chủ kiểm schema rồi mới dùng. Sai định dạng / bị engine từ chối thì
   **hỏi lại tối đa 1 lần kèm lý do**, vẫn sai thì báo rõ trên màn hình (không 500, không im lặng).
3. Test tự động (`make e2e*`, IT, unit) **luôn chạy AI giả lập** với đáp mẫu theo đúng schema mới; AI thật chỉ cho
   bản local / kiểm tay / bench.
4. Mỗi điểm có bench nhỏ với AI thật (≥ 10 đề thật/điểm) báo tỉ lệ đúng trước khi coi là xong.

## Bảng điểm xử lý

Chi phí ước tính theo bảng giá trong `application.yml` (`geo.ai.pricing`: Sonnet 5.5 = 2 USD / 1 triệu token vào,
10 USD / 1 triệu token ra) và cỡ prompt hiện tại; chưa tính token suy luận khi `effort` = high (xem Rủi ro chung).

| # | Điểm xử lý | Hiện trạng (trước 28/11) | Cách tích hợp AI | Kiểm chứng | Chi phí ước tính / lượt | Rủi ro | Trạng thái |
|---|---|---|---|---|---|---|---|
| a | Đọc ảnh đề (UAT-02, UAT-11) | Task `draft_ocr` rơi vào prompt chung, ảnh gửi dạng chuỗi base64 trong chữ (provider chỉ gắn ảnh cho task `ocr`) → AI trả lời bằng lời ("Mình…") → 500 (N-1) | Prompt `DRAFT_OCR` riêng; ảnh gửi khối `image` (vision); trả `{isProblem, cells:[{text, confidence}]}`, công thức LaTeX `$…$`; dòng < 0,8 tô vàng để GV sửa. Dán ảnh Ctrl/Cmd+V + kéo-thả | Schema; hỏi lại 1 lần; vẫn sai → 503 "AI chưa đọc được chữ trong ảnh…", ảnh tạm xoá để tải lại; GV xác nhận chữ trước khi dựng (BR-S2E3-08) | ~2,5k token vào (ảnh ~1,5k) + ~0,3k ra ≈ 0,008 USD (~200 đ) | Ảnh chữ viết tay / mờ đọc sai mà độ tin cậy AI tự khai vẫn cao → GV phải soát | **đã làm** (T-261128-78) |
| b | Hiểu đề → dữ liệu dựng hình (UAT-03) | `draft_read/build/solve` cùng rơi vào prompt chung (văn bản thuần) → bước Dựng hình luôn "không dựng được"; hình không gian chỉ dựng được khi khớp mã đề có sẵn (`catalogCode`); đề không gian bị đưa vào PlaneEngine (`plane.unsupported`) | Prompt `DRAFT_READ` (phân loại plane/space, có lưới chặn theo chữ đề) + `DRAFT_BUILD` 3 dạng: A hình phẳng, B **bộ dựng engine** (template + params + asked), C **tọa độ AI tự chọn + điểm phụ (derived) + điều kiện (checks)** cho đề giao tuyến / giao điểm / tứ giác bất kỳ. `DRAFT_SOLVE` lời giải từng bước | B: engine dựng, kiểm ràng buộc, đo đại lượng hỏi, đối chiếu đáp số (nhãn "Đã kiểm chứng" chỉ do engine). C: máy chủ tự tính O, E, F…, kiểm từng điều kiện (không song song, không đồng phẳng, giao tuyến nằm trong cả hai mặt…), sai → hỏi lại AI kèm lý do; đạt → hình 3D, nhãn "Cần xem lại · hình do AI dựng" chờ GV duyệt | read ~0,8k/0,05k ≈ 0,002 USD; build ~2,5k/0,8k ≈ 0,013 USD (hỏi lại ×2); solve ~1,5k/0,6k ≈ 0,009 USD → **một lần Dựng hình ≈ 0,025–0,05 USD (~600–1 300 đ)** | Dạng C kiểm được điều kiện hình học, KHÔNG kiểm được AI có hiểu đúng đề hay không (AI khai thiếu điều kiện thì hình vẫn đạt) → giữ nhãn "Cần xem lại", GV duyệt. Hạn 30 giây/bước (BR-S2E3-12) sát với Sonnet khi phải hỏi lại → đặt `GEO_DRAFT_STAGE_LIMIT_MS` cho bản dùng AI thật | **đã làm** (T-261128-78); bench ≥ 10 đề: chưa |
| c | Chat chỉnh nháp (UAT-09, màn uat-08) | Đã chạy AI thật (RETEST: 8–10 s, đề xuất có nội dung) nhưng đề xuất chỉ sửa chữ (`target: statement\|answer`), chưa có "dựng thêm vào hình" | Thêm loại đề xuất `figure_patch` dùng lại schema dạng C (điểm/điểm phụ/điều kiện mới, ví dụ mặt (α) ∥ (ABCD) cắt SA…); Nhận → chạy lại bước Dựng hình | Engine kiểm như (b); Nhận / Hoàn tác như hiện có | ~3k/0,8k ≈ 0,014 USD / tin | Đề xuất hình phức tạp vượt bộ điều kiện hiện có → cần thêm loại điều kiện (song song mặt phẳng, thiết diện) | chưa làm · ước 0,5–1 ngày |
| d | Trình bày thành danh sách (UAT-07) | Chuỗi đề / lời giải / bài giảng hiển thị một đoạn liền | **Không cần AI cho phần hiển thị**: component chung tách ý theo "1.", "a)", "(1)", "-", "•" thành `ol/ul` (dùng MathText). AI chỉ hỗ trợ ở đầu vào: các prompt (OCR, solve, chat, bài giảng) yêu cầu mỗi ý một dòng — `DRAFT_OCR`/`DRAFT_SOLVE` **đã** yêu cầu | Test UI: ≥ 2 ý → `ol/ul`; math-render đạt | 0 (quy tắc) | Tách nhầm khi chữ có "1." trong số thập phân / tên mục → quy tắc chặt + test | chưa làm (task riêng) |
| e | Tách bài khi nhập docx/pdf (`ExerciseSplitter`) | Quy tắc cố định theo "Bài n.", "Câu n" | Giữ quy tắc làm đường chính; tài liệu tách ra 0 bài, hoặc bài dài bất thường → gửi AI `{items:[{title, body}]}` | So số bài AI tách với tiêu đề tìm được; GV tick chọn trước khi tạo nháp (đã có) | ~5k/2k ≈ 0,03 USD / tệp | Tệp dài vượt ngữ cảnh / chi phí tăng theo trang → cắt theo trang, trần 20 trang | chưa làm · ước 0,5 ngày |
| f1 | Hình minh hoạ bài giảng (UAT-12) | Bài giảng chỉ có chữ | AI sinh dữ liệu dựng hình dạng B/C cho từng bài giảng → engine dựng ảnh tĩnh → GV duyệt (owner chốt: hình tĩnh) | Như (b) + GV duyệt trước khi HS thấy | ~0,02 USD / bài giảng (một lần) | Hình đúng điều kiện nhưng sai ý sư phạm → GV duyệt | chưa làm (T-261128-79 / task sau) |
| f2 | Lời giải cho đề "Chưa có lời giải" (UAT-15) | Không có nút tạo | Dùng lại `DRAFT_SOLVE` + engine kiểm đáp số (đề tính) hoặc kiểm điều kiện dạng C (đề dựng hình) → hàng "Soát lời giải" | Như (b) | ~0,01 USD / đề | Như (b) | chưa làm (T-261128-79) |
| f3 | Hỏi đáp AI ở Trình chiếu (UAT-16) | Chưa có ô nhập | Dùng lại task `qa` (đã có prompt không lộ đáp số) với ngữ cảnh đề + trạng thái "Che lời giải" | Bộ câu thử lộ đáp số (đã có cho HS) | ~0,005 USD / câu | Lộ đáp số khi đang che → chặn bằng prompt + lọc đáp số engine | chưa làm (T-261128-79) |

## Phần đã làm trong T-261128-78 (nhánh `uat-ai`)

- Prompt JSON riêng cho `draft_ocr / draft_read / draft_build / draft_solve` (`AnthropicPrompts`), provider gắn ảnh cho
  `draft_ocr`; đáp mẫu giả lập theo schema mới (`MockDraftReplies`: đề giao tuyến owner dạng C, HKG-01 dạng B, kịch bản
  `s2e3:ocr-garbage`, `s2e3:build-garbage`, `s2e3:build-wrong-first`).
- `DraftAi`: hỏi lại 1 lần kèm lý do khi AI sai định dạng / bị engine từ chối; `SpaceFigure`: máy tự tính điểm phụ và
  kiểm 10 loại điều kiện; `FigureFacts` dựng cảnh 3D cho hình `{"space": …}`.
- Nhãn đúng trạng thái: dựng lỗi không có hình → "Chưa có hình", không giao được (API 409 + nút tắt kèm lý do).
- Test: `SpaceFigureTest` (unit), `e2e/tests/s2e3/uatfix.api.spec.ts`, `uatfix.ui.spec.ts` (AI giả lập).

## Việc cần owner quyết

1. Duyệt bảng trên và thứ tự làm tiếp: đề xuất c → e → f (d làm bằng quy tắc, không cần AI).
2. Trần chi phí: đề xuất trần mềm 0,05 USD / lần Dựng hình, 0,02 USD / tin chat; vượt thì báo trong nhật ký `ai_call_log`.
3. Hạn mỗi bước khi chạy AI thật: đề xuất 60 giây (`GEO_DRAFT_STAGE_LIMIT_MS=60000`) cho bản local / prod, giữ 30 giây
   mặc định cho test (BR-S2E3-12 cần PO xác nhận nếu đổi chính thức).

## Rủi ro chung

- `effort` mặc định của Sonnet 5.5 là high: token suy luận tính như token ra → chi phí / độ trễ thực tế có thể gấp 2–3
  lần bảng trên. Bench với `GEO_AI_EFFORT=medium` cho `draft_build` trước khi chốt.
- Một khoá dùng chung mọi môi trường: lộ khoá ảnh hưởng tất cả; giữ quy tắc không đọc / in / ghi khoá.
- Phụ thuộc mạng / nhà cung cấp: mọi điểm phải có đường lui (dán chữ thay ảnh; "Bổ sung điều kiện / Dựng tay / Lưu
  bản nháp chữ" khi không dựng được).

## Lịch sử

- v1.0 · 2026-11-28 · bản đầu, đánh dấu (a), (b) đã làm · runner-T-261128-78
