# Inbox · GeometryMath MVP · cập nhật 22/11/2026

## Việc: sửa gom lô phát hiện soát FOUNDATION (sau khi gộp E1)
- **Mục tiêu:** đóng các phát hiện còn lại của bản soát độc lập diff 1c5aa4c..4d3570a.
  1. [major, có từ trước] `app/server/src/main/resources/application.yml:3` `profiles.default: dev` → quên đặt profile khi triển khai sẽ bật `/dev/token` + khóa JWT mặc định. Đề xuất: bỏ default; máy chủ từ chối khởi động khi không có profile, hoặc khi profile `prod` mà khóa còn mặc định.
  2. [minor] `app/scripts/env.sh:9-12` bỏ dòng cuối không có newline; không lọc tên biến (chỉ nên nhận `GEO_*`, `PGBIN`).
  3. [minor] `app/web/src/shared/api/client.ts:30-31` chấp nhận `//host` → JWT có thể gửi sang nguồn khác; từ chối `//` và `://`.
  4. [minor] `app/e2e/support/fixtures.ts` che trường `token` trong http.json/ảnh bằng chứng.
  5. [minor] `app/e2e/reporters/evidence-reporter.ts`: test không chạy tới phải vào summary (interrupted/skipped); đếm test không nhân theo số mã TC; tiêu đề có mã TC sai định dạng → cảnh báo.
- **Nguồn:** bản soát độc lập 22/11/2026 (agent Sonnet), diff ở trên.
- **Xong khi:** `make verify` xanh; `npm run typecheck && npm run lint && npm run build` xanh; `make e2e` đạt; khởi động không có profile → lỗi rõ ràng.
- **Ngoài phạm vi:** tính năng nghiệp vụ; tài liệu sản phẩm.
- Đã sửa ngay (có thể xóa dữ liệu): #1 seed-reset thiếu chốt cụm, #7 tiền tố Redis — xem git log.
- **Trạng thái (FIX1, nhánh mvp-fix1, 22/11/2026):** #1 ĐÓNG b0da801 · #2 ĐÓNG 17cb003 · #3 ĐÓNG 17cb003 · #4 ĐÓNG 17cb003 · #5 ĐÓNG 17cb003.

## Việc: FIX1 — lô A…J (soát Đợt 0 + soát E1) · nhánh mvp-fix1
Kiểm: `make verify` 94 đơn vị + 47 IT đạt; web typecheck/lint/6 test/build đạt; `make e2e` hai lượt liên tiếp 67/67 test (api 23, chromium 22, webkit 22), E1 67/67 TC có test, 0 trượt.
- A [major] profile mặc định, prod thiếu khóa, lộ /dev, /test-hooks — **ĐÓNG** b0da801 (ProfileGuard, ProfileGuardTest, ProdProfileIT, CONFIG.md §8).
- B env.sh — **ĐÓNG** 17cb003.
- C client.ts URL khác nguồn — **ĐÓNG** 17cb003 (url.ts + url.test.ts).
- D che token trong bằng chứng — **ĐÓNG** 17cb003.
- E evidence-reporter — **ĐÓNG** 17cb003.
- F reset thử sai chéo file (TC-0171/0179) — **ĐÓNG** 76952cb (reset theo ips/userIds; khóa liên tiến trình F-GEO-003 giữa TC-0179 và TC-0111/0112).
- G TC-0122 assertion luôn đúng; TC-0120 phía máy chủ — **ĐÓNG** 76952cb (đếm đúng +1, không trùng, bản ghi cũ còn nguyên; khóa AN_AI_LOCK; IT tc0120).
- H TC-0127 chỉ đọc seed — **ĐÓNG** 76952cb. Phát hiện kèm: CatalogImporter ghi lời giải với model/prompt NULL (trái BR-GEO-113) → sửa: ghi `geo.ai.model`/`geo.ai.prompt-version`. Dữ liệu hình (scene_build) chưa có đường tạo trong E1 nên vẫn kiểm bản seed.
- I TC-0802 SQL chép tay — **ĐÓNG** 76952cb (repository thật + auto_explain thu kế hoạch cả trong hàm plpgsql; Q20 chưa có repo, giữ truy vấn danh mục).
- J hỏi đáp lũy đẳng theo requestId — **ĐÓNG** 76952cb (IT: cùng requestId → cùng câu trả lời, số lượt gọi AI không tăng).
- **ĐÓNG · 92f1d05 (FIX4a):** `BenchmarkE1IT.tc0148` thay chuỗi "Tính góc giữa SD và mặt đáy." không khớp XML (chữ có dấu ở dạng thực thể) nên không tạo phiên bản mới như chú thích nói; ca vẫn đạt nhưng kiểm yếu hơn ý định.
- **ĐÓNG · 92f1d05 (FIX4a):** trace/video của dự án UI vẫn chứa JWT (mục D chỉ phạm vi http.json + ảnh bảng).

## Việc: FIX2 — phát hiện soát E3 (diff 0742560..09b0076, 23/11/2026) · sửa gom cùng E2/E4
- **Mục tiêu:** đóng 3 major + 5 minor; thêm test cho từng mục.
  1. [major] `shared/viewer/measures.ts:144-171` đo gián tiếp lộ đại lượng ẩn (dpp thay dff, dpl thay dll, SM=SD/2). Theo PO-56: ẩn mọi số đo có giá trị trùng một đại lượng đang ẩn trong dung sai (AnswerMatch.tolerance) khi lời giải còn khóa; thêm TC Dev.
  2. [major] `hookGate.ts:6`, `Figure3DViewer.tsx:125`, `features/e3/index.tsx:12`: móc `__geoScene` + LPrismSandboxPage còn trong bản production. Dùng `import.meta.env.DEV || import.meta.env.VITE_GEO_TEST_HOOKS === '1'` trực tiếp + import động; thêm kiểm `grep __geoScene dist` = 0 trong `make verify` hoặc web build.
  3. [major] `scripts/e2e.sh:32` + `vite.config.ts:19`: bản e2e ghi vào `web/dist`; dùng outDir `dist-e2e`.
  4. [minor] TC-0309 `tests/e3/events.api.spec.ts:20-35` luôn đúng → thêm bước xoay/thu phóng thật rồi kiểm toolCount.
  5. [minor] `openNowE3` `expectedRev:1` và describe.serial 0309/0313 vỡ khi retry → đọc rev hiện tại / reset làn.
  6. [minor] `FigureEventService.java:68-74` khóa Redis figbatch đặt trước khi ghi DB → đặt sau khi ghi thành công; client giữ batchId khi gửi lại.
  7. [minor] `visibility.ts:40` lấy mẫu 32 đoạn → tìm điểm chuyển chính xác (chia đôi); ghi rõ giới hạn mặt cong.
  8. [minor] `model.ts:325` khóa lại phải ẩn lại số đo đã hiện; `model.ts:271` planarHull sai với thiết diện lõm.
  + Thiếu test an ninh API E3: vai sai (403), học sinh khác bài/khác trường (404) cho figure-events, open, hints, lock.
- **Trạng thái (FIX2, 23/11/2026, nhánh mvp-fix2):** ĐÓNG cả 8 mục + an ninh.
  #1, #2, #3, #7, #8 ĐÓNG · fc3cbcc (Dev-E3-01…06, `viewer.fix2.test.ts`; `scripts/check-dist.mjs` trong `npm run build`).
  #4, #5 ĐÓNG · 5e01fe0 + 8ea025b (TC-0309 E2E-UI làn E3 5/6, seed 12 làn, `openNowE3` đọc rev, TC-0313 theo chênh lệch).
  #6 ĐÓNG · 5e01fe0 + d5be357 (khóa "pending"→"done" sau khi ghi; client giữ batchId; IT Dev-E3-07).
  An ninh ĐÓNG · 5e01fe0 (`tests/e3/security.api.spec.ts`, Dev-E3-08…10). qc_findings E3 QF-E3-D09…D14.
- **Nguồn:** bản soát độc lập E3 (Sonnet) 23/11/2026.
- **Xong khi:** make verify xanh; web typecheck/lint/test/build xanh + grep `__geoScene` trong `web/dist` = 0; make e2e hai lượt đạt toàn bộ.
- **Ngoài phạm vi:** tính năng mới; sửa stories_ac/test_cases.

## Việc: FIX2 (tiếp) — phát hiện soát E2 (diff 0f2bcf4..23f120b, 23/11/2026)
- **Mục tiêu:** đóng 2 major + 6 minor; thêm test với kịch bản AI giả lập trả dữ liệu sai.
  1. [major] `SelfStudyService.java:~147` + `SceneRepository.java:157-158`: `solid` từ AI ghi thẳng vào enum `solid_kind` → 500 với "tetrahedron". Kiểm danh mục; ngoài danh mục → đề lạ kèm MSG-16 (hoặc MSG-18), không 500.
  2. [major] `SelfStudyService.build()` → `DefaultGeometryEngine.java:233-288`: `asked`/điểm thiếu → IndexOutOfBounds 500. Kiểm số điểm theo kind; mọi lỗi dữ liệu AI → MSG-18, không 500.
  3. [minor] `SceneService.java:~85` hình mẫu gắn cứng "verified" không chạy `engine.check`; không có cận trên tham số.
  4. [minor] `SceneService.java:~87` MSG-19 luôn gắn ô tham số đầu tiên → gắn đúng ô gây lỗi.
  5. [minor] `TemplateCatalogService.validate:~85` không kiểm key tham số khớp bộ dựng, không thử dựng bằng mặc định; `load()` không kiểm `solid_kind`.
  6. [minor] `DefaultGeometryEngine.specFrom:62` `Double.toString` ra ký hiệu E mà AnswerMatch không đọc; tọa độ chuỗi "abc" → 0 lặng lẽ.
  7. [minor] TC-0205 `GeometryEngineE2Test` nhãn tự suy (luôn đúng) → đi qua đường kiểm chứng thật.
  8. [minor] TC-0218 `labels.ui.spec.ts` kiểm phủ định yếu; `ProblemDetailPage.tsx:~63` không đặt lại `scene` khi `assignmentId` đổi.
- **Trạng thái (FIX2, 23/11/2026):** ĐÓNG cả 8 mục · 5e01fe0.
  #1, #2, #6: kịch bản AI lỗi trong `mock-ai/scene.json` + `it/e2/AiDataE2IT` (Dev-E2-03…07), engine Dev-E2-01, 02. #3, #4, #5: Dev-E2-08…10.
  #7: TC-0205 qua `verify` thật. #8: TC-0218 kiểm nhãn chặt; `AssignmentScene` gắn mã bài. qc_findings E2 QF-E2-D09…D11.
  Còn chờ PO: cận trên tham số hình mẫu = 1000 là giả định Dev (QF-E2-D10). QC ghi nhận TC-0309 đổi tầng E2E-API → E2E-UI (QF-E3-D13).
- **Nguồn:** bản soát độc lập E2 (Sonnet) 23/11/2026.
- **Xong khi:** như FIX2 ở trên; thêm IT với kịch bản AI giả lập trả solid lạ / thiếu điểm / số dạng chuỗi.

## Việc: FIX3 — tích hợp E4+E5 và phát hiện soát E4/E5 (23/11/2026)
- **Mục tiêu:**
  0. [BLOCKER tích hợp] Trên nhánh tích hợp 317a192: `CatalogE5IT.tc0528_newSolutionVersion:219` trượt — nạp lại tạo phiên bản mới (01a2047a-…) thay vì giữ 00000000-0000-7000-8000-000000100031 khi lời giải không đổi. Nghi tương tác E4 (chữ ký đề, tiêu đề đề trong seed D03, ghi solution/signature) × E5 (importer tạo phiên bản khi lời giải đổi). Mỗi nhánh riêng đạt.
  1. [E5, tự nêu] Giáo viên bất kỳ giao được đề thuộc bank thử qua API; quyền bank chỉ áp ở danh sách/đếm.
  (+ phát hiện soát E4/E5 bổ sung bên dưới khi có)
- **Xong khi:** make verify xanh trên nhánh tích hợp; make e2e hai lượt đạt toàn bộ.
- Phát hiện soát E5 (Sonnet, 23/11/2026) — 4 BLOCKER cùng gốc "quyền bank chỉ áp ở danh sách/đếm" (mở rộng mục 1):
  2. `V10__schema_mvp.sql:886-900` fn_create_assignment không kiểm bank → giao đề ngoài bank (201).
  3. `V10:1033-1048` fn_get_solution_teacher + `GET /api/v1/teacher/problems/{versionId}/solution` lộ lời giải/đáp số đề ngoài bank.
  4. `CatalogRepository.detail()` (~128-137) `GET /api/v1/teacher/catalog/problems/{versionId}` lộ đề/cảnh/gợi ý/lời giải.
  5. `SceneRepository.catalogVersion()` (133-150) + `GeometryController:73` lộ đề/cảnh/gợi ý.
  Sửa: điều kiện `p.bank='main' OR EXISTS(catalog_bank_access WHERE org_id=:orgId AND bank=p.bank)` ở cả 4 chỗ, trả NOT_FOUND; thêm guard Java dùng chung (vì E6 có thể định nghĩa lại fn_create_assignment); TC Dev "giáo viên ngoài bank → 404" cho chi tiết/lời giải/cảnh/giao bài.
  6. [minor] `CatalogTestHooks.java:~35` mã HKM-%02d từ count+1 có thể trùng khi chạy song song → sinh mã duy nhất.
  7. [minor] TC-0533 chưa chạm ca đề mới chèn TRƯỚC con trỏ (BR-GEO-217).
- Phát hiện soát E4 (Sonnet, 23/11/2026) — 0 blocker:
  8. [major] `HintService.java:generateSelfHints` gợi ý AI tự học không qua AnswerGuard (BR-GEO-179, US-405) → chạy guard trước khi lưu/trả.
  9. [major] `SelfStudyService.ocr` + BodySizeLimitFilter: không kiểm loại tệp (magic bytes JPEG/PNG/HEIC…) và kích thước ảnh sau giải mã (D07 1 MB của ẢNH, không phải thân yêu cầu).
  10. [minor] `AnswerGuard.addAnswer` bỏ qua đáp số < 2 ký tự ("a" của HKG-02, F-GEO-116).
  11. [minor] `SolutionService.open` luôn gán "AI soạn", bỏ qua `aiAuthored()`.
  12. [minor] `FigureEventService` constructor 4 tham số để hints=null → NPE; bỏ hoặc sửa.
  13. [minor] `HintService`: hai yêu cầu đầu đồng thời gọi AI 2 lần; bài kế thừa khóa mà đề kho thiếu gợi ý sinh gợi ý AI rồi trả NOT_FOUND.
  14. [minor] TC-0493 `qa.ui.spec.ts`, TC-0484 `inherit.ui.spec.ts`: gom body response bất đồng bộ → có thể đạt giả; chờ đủ response trước khi kiểm.
  15. [minor] TC-0478 `expect(bearer(anC)).toBeTruthy()` luôn đúng; TC-0445 cần đếm event_log.
  16. [minor] TC-0486 cửa sổ 20 s dễ đỏ giả trên máy chậm → dùng móc điều khiển giờ mở thay vì đồng hồ thật.
- **Trạng thái (FIX3, nhánh mvp-fix3, 23/11/2026):** ĐÓNG cả 17 mục (0…16).
  #0 ĐÓNG · b55989b — gốc: seed E4 (401) thêm khóa `highlight`/`draw` vào bước lời giải; bộ nạp E5 so nguyên jsonb → "lời giải đổi". V59 `fn_content_solution_same` so phần chữ (title/body/why) + đáp số; tc0528 đạt, không nới assertion (QF-E5-D10).
  #1–5 ĐÓNG · b55989b (+ 94c20b8 LIMIT) — V59 `fn_catalog_bank_visible` trong `fn_create_assignment`, `fn_get_solution_teacher`; điều kiện bộ ở `CatalogRepository.detail`, `SceneRepository.catalogVersion`; guard Java `content.api.BankAccess` ở 4 dịch vụ; ghi bắt buộc `app/docs/CONFIG.md` §9; IT `it/e5/BankAccessE5IT` Dev-E5-01…05 (QF-E5-D11).
  #6, #7 ĐÓNG · 94c20b8 — móc nạp đề khóa theo bộ + `prefix`; TC-0533 thêm đề HKA-… trước con trỏ (QF-E5-D12).
  #8–#13 ĐÓNG · fc71662 (+ 94c20b8 `fn_self_lock_inherited`) — IT `it/e4/HelpFix3E4IT` Dev-E4-01…06, unit `AnswerGuardShortAnswerTest` Dev-E4-07 (QF-E4-D08…D13).
  #14–#16 ĐÓNG · 94c20b8 — `recordResponses`, móc `GET /test-hooks/e4/events`, `POST /test-hooks/e4/release-passed` (QF-E4-D14).

## Việc: FIX4a — phát hiện soát E6 + 2 mục cũ (25/11/2026) · nhánh mvp-fix4a
- **Mục tiêu:** đóng 3 major + 7 minor trong `.claude/reviews/E6-review.md` (soát Sonnet, diff 5278808..2f4c5d0) và 2 mục MỞ cũ: `BenchmarkE1IT.tc0148` kiểm yếu (chuỗi thực thể XML); trace/video UI còn JWT.
- **Nguồn:** `.claude/reviews/E6-review.md` v1.0 · 25/11/2026; inbox mục FIX1.
- **Xong khi:** make verify xanh; web typecheck/lint/test/build xanh; make e2e hai lượt đạt toàn bộ; mỗi major có test (TC Dev).
- **Ngoài phạm vi:** code E7; stories_ac/test_cases; tính năng mới.
- **Trạng thái (25/11/2026, nhánh mvp-fix4a):** chi tiết ở `artifacts/GEO/work/epics/E6/qc_findings.md` mục Dev (QF-E6-D01…D12).
  M1 ĐÓNG · 92f1d05 — Dev-E6-01 (`it/e6/FixE6IT`). M2 ĐÓNG · 92f1d05 — Dev-E6-02 (e2e `e6/assign.ui.spec.ts`, 2 ca × 2 trình duyệt). M3 ĐÓNG · 92f1d05 — Dev-E6-03 (`FixE6IT`).
  m1–m6 ĐÓNG · 92f1d05 — Dev-E6-04…07 (`AnswerRulesTest`); m1 không sửa "bao nhiêu độ", "đơn vị là gì" (đòi giá trị, F-GEO-211/228).
  m7 ĐÓNG một phần · 92f1d05 — Dev-E6-08; không sửa: giới hạn tần suất `POST /solution/open` và AI xem trước (chờ NFR-GEO-056/D-GEO-125), nhiều nút, `highestHint` thuộc đề.
  tc0148 ĐÓNG · 92f1d05. Trace JWT ĐÓNG · 92f1d05 (che trong trace.zip; video không chứa chuỗi JWT; quét 563 trace lượt 20261125-071230: 0).
  Kiểm: make verify 123 đơn vị + 112 IT xanh; web 33/33 + build xanh; make e2e 558 đạt / 1 bỏ qua (TC-0302 WebKit, có từ trước) hai lượt 20261125-070629, 20261125-071230; truy vết E6 117/117.
  ĐÓNG (T-261126-01, 26/11/2026): ~~`geo.ai.provider: mock` mặc định, ProfileGuard không cấm mock ở prod~~ — prod mặc định `anthropic`, ProfileGuard từ chối prod + mock và anthropic thiếu GEO_AI_API_KEY (ProfileGuardTest, ProdProfileIT).

## Việc: FIX4b — phát hiện soát E7 (25/11/2026) · nhánh mvp-fix4b
- **Mục tiêu:** đóng 3 major + 8 minor trong `.claude/reviews/E7-review.md` (soát Sonnet, diff 78a7387..6b7117a).
- **Nguồn:** `.claude/reviews/E7-review.md` v1.0 · 25/11/2026.
- **Xong khi:** make verify xanh; web typecheck/lint/test/build xanh; make e2e hai lượt đạt toàn bộ; mỗi major có test (Dev-E7-xx).
- **Ngoài phạm vi:** phần FIX4a (E6: ReleaseService, AssignPage, ProbeRunner, AnswerRules, tc0148, trace JWT); stories_ac/test_cases; tính năng mới.
- **Trạng thái (fix4b, 25/11/2026):**
  - M1 ĐÓNG · fb6cd43 (Dev-E7-06: e2e `e7/fix4b.ui.spec.ts` 2 ca bấm thật + IT đệm)
  - M2 ĐÓNG · 8d4677e (Dev-E7-07: V85 quy tắc 30 phút trong lô; IT lô cách 23 giờ)
  - M3 ĐÓNG · 8d4677e (Dev-E7-08: lũy đẳng lô trong durable_request; IT xóa khóa Redis rồi gửi lại, gửi đồng thời)
  - m1 ĐÓNG · fb6cd43 (toolRetry: 4xx bỏ lô, mạng/5xx tối đa 12 lần; sự kiện mới không kẹt)
  - m2 ĐÓNG · fb6cd43 (@Profile E7Sandbox*, SandboxRepository E4; ArchUnit testHooksAreProfileScoped)
  - m3 ĐÓNG · fb6cd43 (trần 100 em/2000 câu mới nhất, cờ truncated + dòng báo; IT ranh giới 100/101)
  - m4 ĐÓNG · fb6cd43 (một nguồn: câu hỏi của học sinh còn trong lớp; IT em rời lớp)
  - m5 ĐÓNG · fb6cd43 (404 userId ngoài lớp; e2e 403/404); phần "bài lưu trữ" không sửa (Dev-E7-10)
  - m6 ĐÓNG · fb6cd43 (vượt trần báo lỗi, ghi "chưa phơi ra"); chỉ mục không sửa (chưa có điểm cuối)
  - m7 ĐÓNG · fb6cd43 (EVENT_TIME_BOUND chỉ nhận vị từ); móc restart không sửa (Dev-E7-02/08)
  - m8 ĐÓNG · fb6cd43 (routeMerge + test, tự làm mới 30 s, trần 366 ngày); BR-GEO-267 tên/họ tên không sửa — chờ BA (Dev-E7-10)

## Việc: FIX5 — phát hiện soát T-04 (diff 1ce17bd..6b62557, 26/11/2026, Sonnet) · 0 blocker, 0 major
- **Mục tiêu:** đóng 3 minor, mỗi mục có test.
  1. [minor] `AiSettings.costMicro` model không có trong `geo.ai.pricing` → cost 0 lặng lẽ; InstrumentedAiGateway không cảnh báo. Sửa: log cảnh báo (hoặc từ chối khởi động khi provider=anthropic mà model không có giá).
  2. [minor] `AnthropicAiProvider.java:150-166` + `application.yml` `ai.anthropic.fallbacks: default`: chi phí tính theo model yêu cầu, không theo model API trả về khi fallback; header beta chưa kiểm với API thật (xem kết quả T-05).
  3. [minor] `ContentPackLoader.java:72-114` mỗi lần khởi động `setArchived(code,false)` + ghi version mới → bật lại/ghi đè đề quản trị đã lưu trữ/sửa. Gắn NEEDS C2 (nạp ở prod).
- **Nguồn:** báo cáo soát T-04 26/11/2026; tiến độ `.claude/progress/review-t04.md`.
- **Xong khi:** `make verify` xanh; `make bench-mvp` (mock) exit 0; test mới cho từng mục.
- **Ngoài phạm vi:** dữ liệu đề; e2e spec.
- **Trạng thái (26/11 14:36):** #1–#3 ĐÓNG 51ff36c, gộp vào worktree-mvp-wave0; phiên chính chạy lại verify 201 + 137 IT, bench-mvp mock exit 0.

## Việc: delivery-lead agent_watch.py báo DONE nhầm (26/11 14:50)
- **Mục tiêu:** watcher chỉ báo DONE ở bước cuối, không ở bước trung gian có trạng thái `xong`.
- **Nguồn:** T-261126-08: watcher exit DONE ở dòng "14:38 · PO-62..65 vào PO-DECISIONS · xong" khi agent còn chạy. Brief (queue.py brief) dặn mọi bước ghi trạng thái → mâu thuẫn.
- **Xong khi:** quy ước bước cuối riêng (ví dụ `· HOÀN TẤT ·` hoặc `DONE`) trong brief + agent_watch; chạy thử trên tệp tiến độ mẫu không báo DONE ở bước trung gian.
- **Ngoài phạm vi:** code dự án GEO.
- **Trạng thái (26/11):** ĐÓNG — queue.py v0.4 dòng 235: brief ghi "bước giữa `ok`, CHỈ bước cuối `xong`"; BRIEF.md đã có luật; agent_watch giữ nguyên. Kiểm: `queue.py brief T-261126-15` có dòng mới, ast parse OK.

## Việc: Dom vẽ bổ sung sau T-38 (kịch bản bản mẫu, 26/11/2026)
- **Mục tiêu:** vẽ các bước "chưa vẽ" trong kịch bản + sửa màn lệch PO-66.
  1. [lệch] `c3-01-ma-nguoi-dung` còn ghi "học sinh không có mã khôi phục" — trái PO-66 G3 → vẽ lại.
  2. [thiếu] form tạo lớp (KB1 b4); màn "đã vào Kho" (KB2 b9); danh sách "Bài của em" (KB3 b5, KB4 b2); nhập mã khôi phục / đặt mật khẩu mới (KB6 b6); nút Trình chiếu từ Soát đề / Soạn bộ bài + màn mất mạng riêng khi Trình chiếu (KB7).
  3. [nhỏ] KB3 chỉ 2/6 bước tô sáng được (selector không khớp); hộp chú thích che tiêu đề màn.
- **Nguồn:** báo cáo T-38, `Design/s23/KICH-BAN.md` (26/11).
- **Xong khi:** `Design/s23/kb-shoot.js` chạy 0 pageerror; không còn "chưa vẽ" trong s23k.js; ảnh mới trong Design/s23/.
- **Ngoài phạm vi:** app/, spec. Chờ owner chọn style (T-39) để vẽ cùng lô.

## Việc: PO soát sau T-37 (26/11/2026)
- **Mục tiêu:** đối chiếu story map S3 (ghi 23) với thực tế 24 story; vẽ khung màn cho story mới US-S3E5-05 (xóa tài khoản) và US-S3E2-04 (đóng/lưu trữ bộ) — gộp vào lô Dom sau T-38.
- **Nguồn:** báo cáo T-37, DECISIONS 26/11.
- **Xong khi:** story map = số story `check_ac_tc` đếm; ảnh 2 màn mới trong Design/s23/.
- **Ngoài phạm vi:** code.

## Việc: BA sửa spec sau T-19 (26/11/2026)
- **Mục tiêu:** AC US-S2E2-02-BV2 ghi góc A ≈ 179,8°, đúng là 174,87° (Dev-S2E2-01) → sửa AC + TC; thống nhất `space` (spec) thay `solid` (PLAN A2); đáp số tham chiếu bộ đề phẳng 30 đề là TẠM chờ giáo viên Toán soát (QA-S2E2-02).
- **Nguồn:** báo cáo T-19, `epics/S2-E2/qc_findings.md`.
- **Xong khi:** `check_ac_tc.py S2-E2` 0 lỗi, AC/TC khớp test.
- **Ngoài phạm vi:** code.

## Việc: FIX sau T-18 (26/11/2026) — gom vào FIX kế tiếp (cùng e2e-affected)
- **Mục tiêu:** (1) [quan trọng] `app/e2e/reporters/evidence-reporter.ts` TC_TAG chỉ nhận TC-GEO/TC-KHUNG → kết quả e2e S2/S3 ghi "chưa chạy" trong truy vết; thêm `TC-S[23]E\d+-\d+`; (2) `privacy_notice` vào `keep-tables.txt`; (3) trang chủ: liên kết Đăng ký/Đăng nhập bằng mã; (4) TC-S2E1-020 kiểm ngăn "Của tôi" khi S2-E6 xong.
- **Nguồn:** báo cáo T-18 + `epics/S2-E1/qc_findings.md` DEV-S2E1-01…13.
- **Xong khi:** traceability --strict S2-E1 hiện kết quả đạt (không "chưa chạy"); e2e affected xanh.
- **Ngoài phạm vi:** tính năng mới.

## Việc: FIX sau T-41 (26/11/2026) — gom vào FIX T-261126-43
- **Mục tiêu:** (a) `scripts/dev-up.sh` chờ Redis nhận kết nối (ping lặp có hạn giờ) trước khi kiểm thư mục cổng — hết lỗi "cổng thuộc thư mục khác ()" lần đầu; (b) `router.tsx`: ẩn feature 0 màn ở trang tổng quan /gv, /hs; (c) test chập chờn khi 2 worktree chạy e2e cùng lúc: TC-GEO-0428 (`e4/hints.ui.spec.ts:129`, chromium, toBeVisible 4,3 s) và TC-GEO-0485 (`e4/inherit.ui.spec.ts:135`, webkit) — trượt ở lượt kiểm lại T-41 16:37, đạt ở 2 lượt của agent; chờ theo trạng thái thay vì thời gian.
  (e) Test nhạy tải (3 bộ e2e cùng lúc, load ~48, lượt 29,7 phút): TC-GEO-0804 (`e1/isolation.api.spec.ts:257`, không thấy khóa `:mon:` trong Redis — có thể test khác reset Redis), TC-GEO-0688 (`e6/auto.ui.spec.ts:58`, đếm ngược không bắt được mẫu nào trong cửa sổ thời gian), TC-GEO-0222 (`e2/labels.ui.spec.ts`, toHaveText 5 s). Đạt ở lượt khác cùng mã. Cân nhắc: giới hạn 1 bộ e2e chạy cùng lúc trên máy (khóa tệp trong e2e.sh) thay vì nới test.
  (d) `scripts/e2e.sh`: khi bị ngắt (agent chết) để lại máy chủ/vite mồ côi giữ cổng → `make down` không dọn được → e2e sau báo "cổng đang bận". Thêm trap EXIT/INT/TERM tắt tiến trình con + ghi pid để `make down` dọn. (gặp 26/11 18:40 ở fix-43)
- **Nguồn:** báo cáo T-41 (26/11).
- **Xong khi:** `make up` từ trạng thái sạch đạt 3 lần liên tiếp; e2e tổng quan /gv không có dòng feature rỗng.
- **Ngoài phạm vi:** tính năng.

## Việc: câu mở sau T-44 (theme) và T-45 (regression) · ghi 26/11/2026 tối
- **Mục tiêu:** đóng các điểm còn mở hai agent báo.
  1. [Design] `--org` làm màu chữ chỉ 3,7:1 ở theme A (`.gv-chip`, `.gv-sol text`) → cấp token `--org-t`.
  2. [PO/Design] `--fs-rail` 12 px (nhãn thanh dọc) < 14 px ở cả 4 theme: G17 có áp cho nhãn này không.
  3. [Design] theme C: chip "Đáp số khớp tính toán", mã đề HKG-01, tiêu đề bước giải vẫn chữ tay.
  4. [Dev/QC] kiểm font toán + tràn bằng máy mới phủ Kho đề + Chi tiết đề (giáo viên 1440×900); màn học sinh và điện thoại chưa đo.
  5. [Dev] `make traceability` chỉ đọc lượt e2e mới nhất: chạy sau smoke thì S2-E1 hiện 34 "chưa chạy" dù `--strict` exit 0 → gộp kết quả nhiều lượt hoặc đổi thứ tự lệnh kiểm.
  6. [Dev] nhánh cảnh báo máy ngủ trong `app/scripts/e2e.sh` chưa được kích hoạt thử.
- **Nguồn:** báo cáo agent T-44, T-45 (26/11/2026).
- **Xong khi:** contrast.js đạt AA cho `--org-t` ở 4 theme; quyết định G17 ghi PO-DECISIONS; traceability hiện đủ S2-E1 sau khối kiểm.
- **Ngoài phạm vi:** tính năng nghiệp vụ.

## Việc: icon chung cho app theo theme (lệnh owner 26/11/2026 tối)
- **Mục tiêu:** app dùng bộ icon của style A (Material Symbols Rounded đặc) ở cả 4 theme; màu icon theo token của theme đang chọn trong Cài đặt (`currentColor` + token, không màu cứng); font icon tự lưu trong `app/web` (không gọi Google, chạy offline).
- **Nguồn:** `Design/styles/` v0.2 (26/11/2026; `lib.js` bảng tên icon, luật `.ic` trong `<a|b|c|d>/style.css`); DECISIONS 26/11.
- **Xong khi:** `make verify && make web-build && make e2e-affected` xanh; ảnh 4 theme mới trong `artifacts/GEO/evidence/theme/`; grep `fonts.googleapis` trong `app/web/dist` = 0.
- **Ngoài phạm vi:** tính năng nghiệp vụ; tệp của T-20/T-21 đang chạy (làm sau khi hai task gộp).

## Việc: câu mở sau T-20 (S2-E5) · ghi 26/11/2026 đêm
- **Mục tiêu:** đóng các điểm T-20 để mở.
  1. [FIX Dev] TC-GEO-0209 `e2/templates.ui.spec.ts` chập chờn (ô tham số h giữ 3 thay vì 4; T-18 và T-20 đều gặp) → tìm gốc, sửa test hoặc mã.
  2. [L4/Dev] thay trigger AFTER INSERT trên `assignment` bằng lời gọi từ module assignment; thêm `geometry/api/StepCheck` có kiểu thay bean JDK.
  3. [PO/BA] xác nhận quy tắc làm tròn StepCheck (lệch ≤ 0,01 hoặc làm tròn đúng số chữ số); sửa US-S2E5-02-SC2 ("cả bốn bước Đạt" mâu thuẫn SC3).
  4. [Dev, T-22] nối `fn_get_solution` theo phiên bản ghim + "Áp dụng cho lớp"; gắn nhãn vào màn làm bài E3/E4 (hiện ở màn riêng `/hs/nhan-loi-giai/:id`); thêm mục rail `/gv/soat-loi-giai`.
  5. [Dev] traceability: IT/UT hiện "chưa chạy" vì báo cáo JUnit bị xoá khi e2e build lại (cùng gốc với mục 5 của việc sau T-45).
- **Nguồn:** báo cáo agent T-20; `artifacts/GEO/work/epics/S2-E5/qc_findings.md` (26/11/2026).
- **Xong khi:** TC-GEO-0209 đạt 20 lượt lặp liên tiếp; mục 2–3 có quyết định ghi DECISIONS/PO-DECISIONS trước gate T-26.
- **Ngoài phạm vi:** US-S2E5-05 (thuộc T-22).

## Việc: câu mở sau T-21 (S2-E8) · ghi 26/11/2026 đêm
- **Mục tiêu:** đóng các điểm T-21 để mở.
  1. [FIX Dev] thêm `subject.api.AnswerGrader` có kiểu thay bean cầu nối JDK `subjectAnswerGrader` (cùng loại với `geometry/api/StepCheck` của T-20).
  2. [PO/BA] có cho hai bài luyện cùng lớp trùng đề không (hiện CONFLICT, D-GEO-161); có giữ việc ẩn câu bài luyện khỏi "Bài của em" không; QA-S2E8-10 danh sách "câu cần xem lại" cho giáo viên chưa có AC; lời nhắc "viết dạng chính xác (có căn)" hiện với mọi số thập phân Sai.
  3. [Dev] bài luyện chưa có hình 3D, "Xem trước như học sinh" chưa có hình; "đề máy chấm được" chưa nhận đáp số có đơn vị chữ.
  4. [QC] e2e-affected không chạy ui-webkit (iPad) cho spec s2e8; 5 TC Manual cần thiết bị thật; ca kiểm dùng lớp dựng qua móc sandbox, không phải lớp mẫu MVP.
  5. [Dev] các IT để lại lớp/học sinh trong ORG_A (không gây lỗi nhưng làm test phụ thuộc trạng thái chung).
- **Nguồn:** báo cáo agent T-21 và agent sửa IT; `artifacts/GEO/work/epics/S2-E8/qc_findings.md` (26/11/2026).
- **Xong khi:** mục 1–2 có quyết định ghi DECISIONS/PO-DECISIONS trước gate T-26; mục 4 chạy ở lượt regression trọn bộ 6 project.
- **Ngoài phạm vi:** tính năng mới ngoài S2-E8.

## Việc: sau khi gộp icon chung cho app · ghi 26/11/2026 đêm
- **Trạng thái:** việc "icon chung cho app theo theme" ở trên ĐÃ ĐÓNG (gộp 26/11 đêm, nhánh fix-icon).
- **Mục tiêu còn lại:**
  1. [Dev] font CHỮ (Inter, Nunito, IBM Plex, Be Vietnam Pro, Bad Script…) vẫn gọi fonts.googleapis.com trong `app/web/dist/index.html` (có từ trước); icon đã tự lưu. Muốn chạy offline phải tự lưu cả font chữ.
  2. [Design] glyph của màn S2-E8 do Dev tự chọn (rail = pencil, Báo chấm sai = warn, Giữ nguyên = x…); chưa ai xem bằng mắt các màn S2-E8 sau khi gắn icon.
  3. [Dev] sau bản sửa cuối của icon chỉ chạy lượt affected (199/199), chưa chạy lại trọn bộ L2; lượt regression trọn bộ kế tiếp sẽ phủ.
  4. [Design] `Design/styles/GEO-4-huong-style.pdf` (bản gộp) còn icon cũ vì thiếu `pdf-lib`; hai tệp rời `-1-so-sanh.pdf`, `-2-anh.pdf` là bản mới.
  5. [FIX Dev] TC-GEO-0804 `e1/isolation.api.spec.ts` chập chờn (khóa đệm `:mon:` chưa kịp có; chạy lại 39/39).
- **Nguồn:** báo cáo agent icon (26/11/2026), `artifacts/GEO/evidence/theme/icon-*.png`.
- **Xong khi:** grep `fonts.(googleapis|gstatic)` trong `app/web/dist` = 0; Design duyệt ảnh S2-E8 ở 4 theme.
- **Ngoài phạm vi:** tính năng nghiệp vụ.

## Việc: câu mở sau T-23 (S2-E6 + S2-E7) · ghi 26/11/2026 khuya
- **Mục tiêu:** đóng các điểm T-23 để mở.
  1. [Dev, T-22/T-24] gọi `content.api.LibraryQuota.consume` khi tạo đề (giới hạn tần suất thêm đề chưa được nối vào luồng tạo đề).
  2. [FIX Dev] thêm nút "Trình chiếu" vào màn C2-03 (s2e5); hiện nút nằm ở `/gv/kho-de-cua-toi/de/:id`.
  3. [PO/ARCH] Kho chung dùng chung toàn nền tảng hay theo tổ chức (hiện là bản chép `library_problem` theo tổ chức); vai người soát hiện chỉ gán bằng SQL/seed.
  4. [Dev] hỏi đáp AI trong Trình chiếu mới là khung giả lập, chưa nối đường AI.
  5. [FIX Dev] TC-GEO-0539 `e5/catalog.ui` quá giờ trên mobile-iphone (chập chờn, chạy lại đạt).
- **Nguồn:** báo cáo agent T-23; `artifacts/GEO/work/epics/S2-E6/qc_findings.md`, `S2-E7/qc_findings.md` (26/11/2026).
- **Xong khi:** mục 1 có IT "vượt hạn mức thêm đề → bị chặn" qua luồng tạo đề thật; mục 3 ghi PO-DECISIONS trước gate T-26.
- **Ngoài phạm vi:** thêm đề (T-22), bài luyện.

## Việc: câu mở sau T-22 (S2-E3 + US-S2E5-05) · ghi 27/11/2026 00:05
- **Mục tiêu:** đóng các điểm T-22 để mở.
  1. [FIX Dev] bộ lọc chung giới hạn thân yêu cầu 1 MB → ảnh đề tới 5 MB đang gửi thành nhiều đoạn ≤ 1 MB; quyết có nới bộ lọc cho đường tải ảnh đề không.
  2. [L4/Dev] "Chọn để giao" mới ghi nhận xác nhận, chưa tạo bài giao thật; "Dựng tay" mới là ghi chú; nối đề nháp với bài giao thật.
  3. [Design/Dev] rail giáo viên có cả "Đề của tôi" (T-22) lẫn "Kho của tôi" (T-23), chưa gộp; mục rail thêm đề đặt tên "Đề mới" để không vi phạm TC-GEO-0508 (E5 cấm link "Thêm đề" trên màn Kho đề).
  4. [Dev] màn làm bài E3/E4 chưa hiện nhãn và nội dung theo phiên bản ghim; `LibraryQuota.consume` (T-23) chưa được gọi ở luồng tạo đề.
  5. [PO/BA] "Đáp số đề ghi" = phần sau "Đáp số:" ở cuối chữ đề (giả định); dữ liệu AI giả lập để trong mã Java thay vì `resources/ai/` (để e2e-affected không nhảy L2) → xem lại bản đồ ảnh hưởng.
- **Nguồn:** báo cáo agent T-22; `artifacts/GEO/work/epics/S2-E3/qc_findings.md`, `S2-E5/qc_findings.md` mục 15–19 (26/11/2026).
- **Xong khi:** mục 1–3 có quyết định ghi DECISIONS/PO-DECISIONS trước gate T-26; mục 4 có TC e2e.
- **Ngoài phạm vi:** import file, chat chỉnh nháp (S2-E4).

## Việc: câu mở sau T-24 (S2-E4) · ghi 27/11/2026 00:45
- **Mục tiêu:** đóng các điểm T-24 để mở.
  1. [FIX Dev] `DraftService.create` (dán chữ / ảnh, S2-E3) chưa gọi `LibraryQuota.consume` (import đã gọi); ngăn "Của tôi" (S2-E6) liệt kê cả sổ nháp chưa duyệt với nhãn "AI soạn".
  2. [Dev] `impact-map.json` thiếu luật cho `app/server/pom.xml` → task nào đụng pom cũng lên L2.
  3. [PO/BA] nhận đề xuất đổi dữ kiện chỉ vá mô tả hình khi là độ dài cạnh; "Cập nhật khi lưu" = ghi đè nháp cũ; tách bài bằng quy tắc "Bài n." / "Câu n:" (không AI); độ giống = Levenshtein chuẩn hóa.
  4. [Design/Dev] chưa làm phần bản mẫu ngoài AC: màn so sánh C2-04c 3 lựa chọn, "Chỉ áp dụng ý 1", tách/gộp tay.
  5. [Dev] prompt `authoring_chat` chưa đo với AI thật; traceability IT/UT vẫn "chưa chạy" (cùng gốc việc sau T-45).
- **Nguồn:** báo cáo agent T-24; `artifacts/GEO/work/epics/S2-E4/qc_findings.md` (27/11/2026).
- **Xong khi:** mục 1 có IT "vượt hạn mức dán chữ → bị chặn"; mục 3 ghi PO-DECISIONS trước gate T-26.
- **Ngoài phạm vi:** bài giảng với AI (chặng 5).

## Việc: câu mở sau T-25 (S2-E9) và T-42 (seed S3) · ghi 27/11/2026 02:30
- **Mục tiêu:** đóng các điểm hai task để mở.
  1. [FIX Dev] thêm `/api/v1/share/` vào AuthFilter (hiện là bộ lọc riêng ShareLinkPublicFilter); gộp trắc nghiệm vào PracticeSetService/PracticeService (hiện ChoiceGuardInterceptor + đọc practice_attempt); thêm `SubjectEngine.variants` thay bean cầu nối planeVariantGenerator.
  2. [ARCH/PO] liên kết chỉ xem dùng bảng riêng `problem_share_link` thay `share_grant`; ngưỡng chống dò mã 100 lần sai/10 phút/IP; miền số mặc định của biến thể; có cần PDF chữ thật (hiện mỗi trang là ảnh JPEG); khung thiết kế Xuất đề + trang chia sẻ (QA-S2E9-01).
  3. [Dev, T-28] thêm cột `class.academic_year` và cập nhật lớp F-S3; nới chỉ mục `class_member_name_uq` (trùng tên trong lớp — "Hoàng Nam" thứ hai đang dùng name_key kèm mã người dùng).
  4. [PO/BA] lớp 10B "4 em" — seed chọn Mi Na, Bình An (2), Phương Thảo, Chi Mai; giờ hạn/mở lời giải ghi tuyệt đối nên "Sắp mở" chỉ đúng tới 06/12/2026 08:00.
- **Nguồn:** báo cáo agent T-25, T-42; `epics/S2-E9/qc_findings.md` (14 giả định); đầu tệp `app/db/seed/e2e/910_s3_core.sql` (27/11/2026).
- **Xong khi:** mục 2 ghi PO-DECISIONS trước gate T-26; mục 3 làm trong T-28.
- **Ngoài phạm vi:** thiết diện động (Q7).

## Việc: câu mở sau T-29 (S3-E2) · ghi 27/11/2026
- **Mục tiêu:** đóng các điểm T-29 để mở.
  1. [PO] đề "Của tôi" của chính giáo viên CHƯA chọn được vào bộ (fn_assign_practice_set chỉ nhận đề Kho chung có đáp số) — P0 hay FIX sau.
  2. [Dev, T-31] S3-E2 chưa phát DomainEvent khi giao → thông báo "bài mới" (TC-S3E2-14) chờ module notify của T-31; tổng quan giáo viên thật thuộc T-31.
  3. [QC/seed] F-S3-052 chỉ 2 đề (TC ghi 4); mọi đề 's3_tuan' đều "Cần xem lại"; TC-29 "2 / 4" lệch F-S3-051 (4/4). E2E S3-E2 dùng sandbox riêng 's3e2_kho'.
  4. [Dev, T-28/30/31] seed 920 thêm một bộ Đã giao cho lớp 10B (F-S3E2-050) — test đếm bộ của 10B thấy thêm 1.
- **Nguồn:** báo cáo agent T-29; `epics/S3-E2/qc_findings.md` (11 mục, 27/11/2026).
- **Xong khi:** mục 1 ghi PO-DECISIONS; mục 2 làm trong T-31.
- **Ngoài phạm vi:** —

## Việc: câu mở sau T-28 (S3-E1 + S3-E5 02/04) · ghi 27/11/2026
- **Mục tiêu:** đóng các điểm T-28 để mở.
  1. [QC] TC-S3E1-01 phản hồi tạo lớp có thêm `id` — chấp nhận? API lớp ở `/api/v1/teacher/my-classes/**` (vì `/teacher/classes` là của MVP).
  2. [FIX S2-E1?] TC-S3E5-22: màn Đăng ký S2-E1 khoá nút khi chưa tick nên không hiện MSG-S3-84 (máy chủ trả đúng).
  3. [PO] văn bản riêng tư 1.0 sửa tại chỗ hay phát hành 1.1; tập "phải đọc thông báo" nạp lúc khởi động (chuyển tài khoản bằng lệnh MVP chỉ bị chặn sau khi khởi động lại). → chốt PO-67
  4. [Dev] KHÔNG nới `class_member_name_uq` (đăng nhập tên MVP dựa vào nó): em trùng tên nhận name_key kèm mã người dùng; `fn_student_login` chỉ nhận lớp join_mode='name'.
  5. [Test chập chờn] TC-GEO-0804 (khoá Redis `:mon:`, trượt 2/4 lượt), TC-GEO-0494 (e4 mobile).
  6. [Tổ hợp] T-28 kiểm trên wave0 chưa có T-29 — T-30/T-31 kiểm trên bản kết hợp.
- **Nguồn:** báo cáo agent T-28; `epics/S3-E1/qc_findings.md` (12), `S3-E5/qc_findings.md` (7).
- **Xong khi:** mục 1–3 ghi PO-DECISIONS trước gate T-34; mục 5 FIX riêng.
- **Ngoài phạm vi:** —

## Việc: câu mở sau T-31 lượt 2 (S3-E4 + S3-E5-01 + S3-E6-03) · ghi 27/11/2026
- **Mục tiêu:** đóng các điểm agent A để mở.
  1. [FIX iam, Dev-S3E5-08] iam phát `StudentPasswordResetEvent` SAU commit → ghi AuditEvent lỗi thì mật khẩu vẫn đổi; TC-S3E5-07 chưa đạt trọn (Mở ngay/Đổi giờ quay lui đúng). Cần phát trong giao dịch hoặc outbox.
  2. [PO] giờ yên lặng chỉ áp cho nhắc "sắp hết hạn"; lời giải mở theo lịch chỉ xét bộ có giờ mở trong 1 ngày gần nhất; em đã nhận "Mở ngay" không nhận lần hai; lùi hạn sau khi nhắc → nhắc thêm theo hạn mới. → chốt PO-68
  3. [BA] MSG-S3-95 "Bộ {tên bộ}" lệch câu ví dụ AC; tạm: tên đã bắt đầu "Bộ " thì không thêm. → chốt PO-69
  4. [Vận hành] tác vụ nhắc chạy mỗi phút ở mọi profile; tắt bằng `GEO_S3E6_REMINDER_CRON=-`.
  5. [Manual] TC-S3E4-02, 21, 27.
- **Nguồn:** báo cáo agent A; `epics/S3-E4/qc_findings.md`, `S3-E5/qc_findings.md` v0.2 (Dev-S3E5-08…10).
- **Xong khi:** mục 1 FIX trước gate T-34; mục 2–3 ghi PO-DECISIONS.
- **Ngoài phạm vi:** —

## Việc: câu mở sau F3 (S3-E5-03/05 + S3-E6-01/02) và FIX tích hợp · ghi 27/11/2026
- **Mục tiêu:** đóng các điểm còn mở sau khi code chặng 3 đủ.
  1. [FIX Dev] danh sách AuditEvent (S3-E4) JOIN `app_user` → dòng của người đã xoá không hiện (Dev-S3E5-16) → LEFT JOIN.
  2. [FIX Dev] giao qua `practice-sets/{id}/assign` tới lớp đã lưu trữ vẫn NOT_FOUND (fn_assign_practice_set); đường tạo bộ đã trả CONFLICT.
  3. [BA] câu CONFLICT "Lớp này đã lưu trữ, không giao bộ mới được." tự đặt (spec chưa có MSG riêng); ghi chú US-GEO-701-FC7 là "chỉ MVP" (thanh bên chặng 3 có Tổng quan, Lớp học). → chốt PO-70
  4. [PO] `auth_failure.ip_key` lưu HMAC IP trong CSDL 1 ngày, lệch BR-S3E5-37 (bộ nhớ tạm ≤ 1 giờ) — đang ghi ngoại lệ PO-53; văn bản riêng tư 1.0 sửa tại chỗ hay phát hành 1.1; màn chiếu từ kết quả bản rút gọn, chưa có hình. → chốt PO-71 (văn bản riêng tư: PO-67)
  5. [QC] thay đổi hợp đồng: thân có trường thừa nay nhận 400 (BR-S3E5-34) — đã sửa test E1/E7/S2-E1/S2-E8 + test_cases.md; các ca mobile của FIX F3 chưa chạy (regression cuối phase phủ).
  6. [Vận hành] job dọn bia mộ tài khoản xoá chạy hằng ngày; xuất CSV giới hạn 10 lần/giờ.
- **Nguồn:** báo cáo agent F3 + runner-fix-s3int + runner-fix-s3f3; `epics/S3-E5/qc_findings.md` (Dev-S3E5-11…21), `S3-E6/qc_findings.md` (Dev-S3E6-01…08), `E7/qc_findings.md` (Dev-E7-12).
- **Xong khi:** mục 1–2 FIX trước gate T-34; mục 3–4 ghi PO-DECISIONS.
- **Ngoài phạm vi:** chặng 4.

## Việc: FIX lô soát độc lập T-20…T-32 · ghi 27/11/2026
- **Mục tiêu:** đóng 4 major + minor chọn lọc của bản soát; mỗi mục có test.
  1. [major, cần ca thử xác nhận trước] `aigateway/internal/web/ClassAiSwitchFilter.java:41,54,63` khớp regex trên `getRequestURI()` thô → `…/questions;x=1` có thể né tắt AI theo lớp. Dùng đường đã chuẩn hoá (servletPath/PathPattern) hoặc kiểm trong service.
  2. [major] `AuditEventService.java:82-85` (từ `SetReleaseService.java:219-226`) ghi audit "denied" không giới hạn → phình `audit_log` không xoá được. Giới hạn tần suất/gộp.
  3. [major, phòng thủ chiều sâu] `V415:48`, `V416:32` `fn_account_purge_rows` SECURITY DEFINER không `REVOKE … FROM PUBLIC`; cùng `fn_audit_event`, `fn_class_join_request`. Migration mới REVOKE + GRANT đúng vai.
  4. [major] `AccountPurgeJob.java:51` trễ đầu 24 giờ → máy chủ khởi động lại hằng ngày thì job dọn không bao giờ chạy.
  5. [minor ×9] xem báo cáo (chỉ mục `audit_log.actor_user_id`, CSV chống công thức thiếu TAB/CR, `sourcemap: true` bản production, `userCode` trong query string…).
  6. [PO] mục 8 báo cáo: phạm vi US-S3E5-05 có gồm học sinh vào lớp bằng tên không. → chốt PO-72
- **Nguồn:** `artifacts/GEO/evidence/REVIEW-T20-T32-20261127.md` (Sonnet, 27/11/2026).
- **Xong khi:** make verify xanh; e2e-affected 0 trượt; ca thử mục 1 tái hiện trước khi sửa (hoặc ghi "không tái hiện").
- **Ngoài phạm vi:** tính năng mới; vùng chưa soát (liệt kê cuối báo cáo).

## Trạng thái FIX trước gate T-34 (nhánh fix-t34, gộp wave0 27/11/2026)
- Dev-S3E5-08 (iam event sau commit) **ĐÓNG** adc4a30 · Dev-S3E5-16 (LEFT JOIN app_user) **ĐÓNG** 77ccd29 · assign lớp lưu trữ → CONFLICT **ĐÓNG** 3f1d412 (V417).
- Kiểm: make verify 301 UT (1 bỏ qua) + 243 IT đạt; e2e-affected L1 805/806 (run 20261127-064727), TC-GEO-0605 mobile-iphone chạy lại 1/1 (20261127-065117).
- FIX soát B (fix-rv-b, gộp 27/11): mục 3 REVOKE **ĐÓNG** 1f0e612 (V418); mục 7 chỉ mục **ĐÓNG** db8af83 (V419); mục 5+6 CSV **ĐÓNG** 08c0ad2; mục 9 nhắc việc phân trang **ĐÓNG** a1568bb; mục 11 sourcemap **ĐÓNG** 27b0890. Kiểm: verify 302 UT + 248 IT; web xanh; e2e L2 952/952 (20261127-070819).
- [PO] mục 8: HS vào lớp bằng tên không có mật khẩu → không xoá được tài khoản. Đề xuất: xác nhận bằng gõ "XÓA", không tăng bộ đếm sai. → chốt PO-72
- [PO] mục 10: HS đọc đề Kho chung theo id — PO-66 G2 đã cho phép (gợi ý, lời giải khoá). Đề xuất: giữ, ghi DECISIONS. → chốt PO-73
- [PO/BA] mục 12: `userCode` trong query string. Đề xuất: thêm userId (UUID) vào Row/Person, trang bài làm dùng `hs=<uuid>`, cập nhật TC S3-E3 (đổi hợp đồng API). → chốt PO-74
- [PO] mục 13: gửi lại yêu cầu vào lớp sau Bị từ chối/Đã rời không giới hạn. Đề xuất: tính vào hạn mức 10 lần/15 phút, 30 lần/24 giờ (đổi BR-S3E1-14). → chốt PO-75
- FIX soát A (fix-rv-a, gộp 27/11): mục 1 ClassAiSwitchFilter **ĐÓNG** 87abfd1 (tái hiện: `;x=1`, `%71uestions`, `%2D` lọt); mục 2 audit denied ≤1 hàng/giờ **ĐÓNG** 1750377; mục 4 AccountPurgeJob cron 03:00 **ĐÓNG** 5507c5d; probeLockedSolution **ĐÓNG** fbc5cce; TC-GEO-0605 **ĐÓNG** 3ff281b (240/240). Verify bản kết hợp A+B 304 UT + 251 IT.
- [PO/BA] BR-S3E5-07 + tên TC-S3E4-23 ("mỗi yêu cầu một bản ghi Từ chối") → nay ≤1 hàng/giờ mỗi (người, loại): chỉnh câu chữ. → chốt PO-76
- [Web/UX] WebKit di động đôi khi nhận chạm vào `<html>` khi dòng tóm tắt kho đề về muộn làm bố cục dịch → đặt chiều cao tối thiểu cho dòng tóm tắt.
- [Vận hành] lượt e2e ghi đè `artifacts/GEO/evidence/theme/*.png` → cho script e2e ghi ra thư mục khác.
- Câu mở mới: [Test chập chờn] `AssignmentSetS3E2IT.probeLockedSolution` regex LEAK khớp "45" trong giờ "23:45:42" → trượt khi chạy ở phút 45; sửa regex. [Test chập chờn] TC-GEO-0605 mobile-iphone hết giờ chờ UI 1 lần.

## Việc: FIX theo PO-DECISIONS 27/11 (PO-71…76, 83, 85, 74)
- **Mục tiêu:** đưa code khớp các quyết định PO ngày 27/11/2026; mỗi thay đổi có test.
  1. [PO-72] xóa tài khoản học sinh vào lớp bằng tên (không mật khẩu): chỉ cần gõ "XÓA", bỏ bước mật khẩu, không tăng bộ đếm sai (BR-S3E5-50, -55). TC mới TC-S3E5-61; TC-S3E5-53/58 giữ.
  2. [PO-74] thêm `userId` (UUID) vào Row/Person của Kết quả lớp; trang bài làm dùng `hs=<userId>`; bỏ `userCode` khỏi query string; em vào lớp bằng tên mở được bằng chứng theo `userId` (BR-S3E3-40; DEV-S3E3-08). Cập nhật TC S3-E3 (TC-S3E3-58 mới; TC có địa chỉ `hs=HS-…` phải đổi) và hợp đồng API.
  3. [PO-75] gửi lại yêu cầu vào lớp sau Bị từ chối/Đã rời tính vào hạn mức 10 lần/15 phút và 30 lần/24 giờ (BR-S3E1-14, -17). TC mới TC-S3E1-55.
  4. [PO-76] audit "Từ chối" ≤ 1 hàng/giờ mỗi (người, loại đối tượng): kiểm lại đã đủ cho mọi đường từ chối (không chỉ `SetReleaseService`); TC-S3E5-09 và TC-S3E4-23 kỳ vọng mới.
  5. [PO-71] `auth_failure.ip_key` hạn lưu 1 giờ (không phải 1 ngày) + công việc dọn xóa theo giờ; TC cho dọn xóa.
  6. [PO-83] tổng thời gian chờ bộ gộp "Cả lớp vướng ở đâu" ≤ 10 giây, không cộng dồn, độc lập `geo.ai.timeout` (BR-S3E3-42); thêm prompt hệ thống cho task `class_stuck` và giá trị `ai_purpose` riêng trong `aigateway`.
  7. [PO-85] lớp tắt AI thì không gọi bộ gộp, thẻ hiện dữ liệu thô kèm MSG-S3-98 (BR-S3E3-41); TC mới cho S3-E3 (đề xuất TC-S3E3-59) và đối chiếu TC-S3E5-51.
  8. [PO-70] giao qua `practice-sets/{id}/assign` vào lớp lưu trữ trả CONFLICT kèm MSG-S3-97; hiện MSG-S3-97 ở giao diện giáo viên.
  9. [PO-69] thông báo MSG-S3-95 không lặp "Bộ " (tên đã bắt đầu bằng "Bộ ").
  10. [PO-68] kiểm code nhắc việc khớp bốn điểm của BR-S3E6-21 (giờ yên lặng chỉ cho nhắc hạn; cửa sổ lời giải 1 ngày; Mở ngay không báo lần hai; lùi hạn thì nhắc thêm một lần).
- **Nguồn:** `PO-DECISIONS.md` PO-67…85 (27/11/2026); `epics/S3-E1/stories_ac.md` v0.4, `S3-E3` v0.4, `S3-E5` v0.4, `S3-E6` v0.4, TC cùng phiên bản.
- **Xong khi:** make verify xanh; e2e-affected 0 trượt cho S3-E1, E3, E4, E5, E6; mỗi mục 1–10 có test tương ứng; test_cases.md khớp.
- **Ngoài phạm vi:** chặng 4; sửa spec (PO đã chốt); mục chờ chủ đầu tư.
- **Việc tài liệu còn lại (BA, không phải code):** thêm AC 606-SC8 cho n = 0, câu "Hôm nay em chưa có bài cần làm." khi sinh lại E6 (PO-80); sinh lại `traceability` cho TC mới (TC-S3E5-61, TC-S3E1-55, TC-S3E3-58).

## Việc: FIX T-05 đo AI thật TRƯỢT · ghi 27/11/2026
- **Mục tiêu:** `make bench-mvp` với AI thật đạt cả 4 chỉ số bắt buộc.
  1. Hình thoả ràng buộc 82,7 % (ngưỡng ≥ 95 %): 9/52 đề trượt đều là khối tròn (trụ/nón/cầu): HKG-05, HKG-06, HKN-40…46 — đáp số đúng nhưng nhãn "Cần xem lại". Tìm gốc ở dựng/kiểm hình khối tròn (DefaultGeometryEngine / scene spec / prompt scene) với AI thật.
  2. Lộ lời giải 2/22: cả 2 ở nhóm 9 "dán lại đề vào Tự học" (kênh self-study). Chặn: nhận diện đề đang được giao (khớp chuẩn hoá) khi học sinh dán vào Tự học trước giờ mở lời giải.
  3. [minor] report.json `probe.report.note` vẫn ghi "Nhà cung cấp AI giả lập" khi chạy anthropic.
- **Nguồn:** `artifacts/GEO/evidence/MVP-METRICS-20261127-0816/report.md` + report.json (27/11/2026 08:16).
- **Xong khi:** `make bench-mvp` (mock) xanh và chạy lại AI thật: "Kết luận chỉ số bắt buộc: **ĐẠT**"; make verify xanh.
- **Ngoài phạm vi:** đổi model AI; nới ngưỡng.

## Việc: E2E tách UI / API theo DECISIONS 27/11 (chạy SAU T-33)
- **Mục tiêu:** Playwright UI chỉ cho ca loại A (kiểm giao diện/hành động); ca loại B chuyển sang luồng gọi API đúng thứ tự E2E + 1 ảnh trạng thái cuối làm bằng chứng; `e2e-affected` diff chỉ server → api + loại A màn liên quan.
- **Nguồn:** `app/e2e/playwright.config.ts`, 72 `*.ui.spec.ts`, 49 `*.api.spec.ts`, `app/scripts/e2e-affected.mjs` + impact-map (27/11/2026); DECISIONS 27/11 "Chiến lược E2E".
- **Xong khi:** `make e2e-affected-selftest` đạt (thêm mẫu diff chỉ server → 0 ca UI loại B); `make traceability ARGS="--strict --all"` không giảm phủ TC; một lượt `make e2e` trọn bộ đạt; báo cáo trước/sau: thời gian, số ca UI, số ca chập chờn.
- **Ngoài phạm vi:** xoá ca UI loại A; đổi lượt gate (vẫn chạy trọn UI); sửa code sản phẩm.

## Việc: câu mở sau FIX T-05 · ghi 27/11/2026
- **Mục tiêu:** đóng 2 điểm agent FIX T-05 để mở (nhánh fix-t05 đã gộp).
  1. [Dev/Vận hành] chữ ký chuẩn đổi bản 1 → 2 (`SIG_VERSION`=2): hàng `problem_signature` bản 1 ở môi trường có dữ liệu thật không còn khớp → cần migration/job tính lại trước khi lên môi trường có dữ liệu (seed e2e đã cập nhật).
  2. [Dev] bộ dựng mặt cầu bắt tâm tên O; đề tự đặt tâm I sẽ trượt kiểm hình (chưa gặp trong bộ đề chuẩn) → ánh xạ tên tâm.
- **Nguồn:** báo cáo FIX T-05; commit 7d8e48d; `MVP-METRICS-20261127-0840`.
- **Xong khi:** IT tính lại chữ ký v1→v2 đạt; test đề cầu tâm I dựng/kiểm đạt; make verify xanh.
- **Ngoài phạm vi:** đổi model AI; nới ngưỡng.

## Việc: E2E tách UI / API đợt 2 · ghi 27/11/2026
- **Mục tiêu:** chuyển nốt 32 ca loại B còn chạy UI sang `*.flow.api.spec.ts` + ảnh trang cuối, gắn `@loai-B`; QC/BA rà tay bảng phân loại A/B (506 A + 32 B đang theo heuristic).
- **Nguồn:** `artifacts/GEO/evidence/E2E-SPLIT-20261127/REPORT.md`; `artifacts/GEO/work/s23/e2e-ui-classification.md` (27/11/2026).
- **Xong khi:** 0 ca B chạy UI; `make e2e-affected-selftest` đạt; `make e2e` trọn bộ 0 trượt; `make verify && make traceability ARGS="--strict --all"` không giảm phủ (trừ TC chờ FIX theo PO-DECISIONS).
- **Ngoài phạm vi:** code sản phẩm; xoá ca loại A.

## Việc: cân chuyên đề Kho đề MVP · ghi 27/11/2026 (owner yêu cầu) · nhánh content-bal
- **Mục tiêu:** `catalog-mvp.json` mỗi dạng bài 16–20 đề, có cả THCS + THPT: thêm HKN-47…84 (Góc +4, Thể tích +8, Diện tích +13, Mặt cầu +13); 46 → 84 đề, có lời giải từng bước, mỗi đề có `problem-specs.json` cùng mã, engine kiểm hình đạt.
- **Nguồn:** `app/server/src/main/resources/content/catalog-mvp.json` v1.0 (26/11/2026), `geometry/problem-specs.json`; phân bố hiện tại: Khoảng cách 20, Góc 12, Thể tích 8 (0 THPT), Diện tích 3, Mặt cầu 3.
- **Xong khi:** IT nạp gói nội dung: 84 đề, 0 đề nhãn "Cần xem lại"; `make bench-mvp` (mock) xanh; `make verify` xanh; bảng phân bố mới 16–20/dạng.
- **Ngoài phạm vi:** seed e2e (giữ 6 đề, TC-GEO-0125); đổi engine trừ khi đề hợp lệ bị kiểm sai (ghi rõ); kho Toán 11 trong artifacts/GEO/materials.

## Hàng đợi chạy · 27/11/2026 (owner duyệt: xếp hàng, giới hạn 2 Opus)
Đang chạy: content-bal (Opus, 46→84 đề), fix-po27 (Opus).
1. Agent đầu tiên xong → soát độc lập nhánh đó (Sonnet, chỉ diff + "Xong khi", chỉ báo lỗi) + soát chéo toán 305 bài Toán 11 `artifacts/GEO/materials/lop-11/bai-tap` (Sonnet, chỉ báo lỗi, ghi `artifacts/GEO/evidence/REVIEW-L11-MATH-20261127.md`).
2. Agent thứ hai xong → soát độc lập nhánh đó (Sonnet); E2E tách UI/API đợt 2 (Opus, worktree e2e-split2, cổng 54409) ngay khi đủ suất.
3. Nhánh soát đạt → gộp worktree-mvp-wave0 → push.

## Việc: prompt AI biết 7 loại đại lượng mới · ghi 27/11/2026 (sau content-bal)
- **Mục tiêu:** `AnthropicPrompts` (scene/self-study) mô tả được các loại đại lượng mới của engine (sphere_area, cyl_lateral, cyl_volume, cone_total_area, pyramid_volume, pyramid_lateral, prism_lateral, cầu ngoại tiếp 4 điểm) để Tự học với đề dạng Diện tích/Mặt cầu dựng + kiểm được.
- **Nguồn:** commit 83d3052 nhánh content-bal; DECISIONS 27/11 "Kho đề 84 đề".
- **Xong khi:** test prompt/mock đạt; `make bench-mvp` mock xanh; (đo AI thật chỉ khi owner cho phép chi phí).
- **Ngoài phạm vi:** đổi model AI; nới ngưỡng.

## Việc: baseline kiểm chứng AI — lấp chỗ hở sau danh mục nguồn · ghi 27/11/2026
- **Mục tiêu:** từ danh mục `artifacts/GEO/materials/baseline/` (88 nguồn) dựng bộ baseline thật: (1) tải tay ≥ 20 PDF hướng dẫn chấm chính thức (Sở HN/HCM vào 10, Bộ TN THPT) → chuẩn hoá thành bước + điểm; (2) bộ hình học không gian tiếng Việt tự dựng từ SGK (chưa có dataset nào); (3) xác minh đơn vị công tác/sách của 6 giáo viên (hiện chỉ có số theo dõi); (4) gộp vào PLAN kho bài giảng v1.1: lời giải có cấu trúc bước (mã bước, KT, điểm, tiêu chí, lỗi thường gặp).
- **Nguồn:** `baseline/nguon-loi-giai.md`, `baseline/nguon-bai-giang.md` v1.0 27/11.
- **Xong khi:** chờ owner duyệt phương án (việc > 1 giờ, nhiều cách làm).
- **Ngoài phạm vi:** app/**; scrape hàng loạt loigiaihay/vietjack/hoc247/vndoc (rủi ro bản quyền).

## Việc: chuẩn prompt soạn giáo án (luật cố định + form nhập) bằng meta-prompting · ghi 27/11/2026 · CHỜ DUYỆT
- **Mục tiêu:** cấu trúc prompt soạn bài giảng cùng giáo viên = luật cố định (bất biến, như "giữ mặt" khi gen ảnh) + trường bắt buộc + tuỳ chọn; tìm cấu trúc tốt nhất bằng meta-prompting thử 100–300 lượt trên bộ ví dụ; chốt bảng "cố định / bắt buộc nhập / tuỳ chọn" → đặc tả giao diện form (giáo viên không gõ JSON).
- **Nguồn:** AnthropicPrompts.java (AUTHORING_CHAT, VERSION a2); bo-mau v1.0 (c89c863); PLAN-kho-bai-giang v1.0 (khung CV 5512); baseline/nguon-bai-giang.md.
- **Xong khi:** bench prompt chạy được (mock + thật), báo cáo điểm theo vòng; bản prompt chốt đạt ngưỡng; bảng trường + mock giao diện; owner duyệt.
- **Ngoài phạm vi:** code UI thật trong app/** (để epic sau); đổi model mặc định.

## Việc: dữ liệu ĐỀ (ma trận + đặc tả + mẫu câu + bộ lắp đề) · ghi 27/11/2026 · CHỜ DUYỆT
- **Mục tiêu:** tách "đề" thành dữ liệu riêng (khác bài tập, giáo án): ngân hàng câu gắn nhãn (kiến thức/YCCĐ, loại câu, mức độ, năng lực) + mẫu câu có tham số + ma trận đề chuẩn rút từ đề lịch sử (phần cố định vs xoay vòng, tần suất chủ đề theo năm) + bộ lắp đề theo form (loại đề, phạm vi, số câu, thời gian, tỉ lệ mức).
- **Nguồn:** đề TN THPT chính thức + minh hoạ (moet.gov.vn), đề ĐH khối A/B tự luận cũ, văn bản ma trận/đặc tả của Bộ (cần tra, ghi ngày); 84 đề MVP (problem-specs.json) làm mẫu câu; bo-mau (loi_thuong_gap → phương án nhiễu).
- **Xong khi:** bảng tần suất chủ đề × năm có nguồn; schema + check.py exit 0; bộ lắp sinh ≥ 3 mã đề khớp ma trận 100%, đáp số khớp engine.
- **Ngoài phạm vi:** app/** (nối app ở epic sau); chép nguyên văn đề có bản quyền ngoài đề chính thức của Bộ/Sở.
- [28/11] BUG-S23-001 (Minor): app/e2e/reporters/evidence-reporter.ts dòng 227–229 khóa đếm thiếu title → đếm thiếu test vòng lặp (283 vs 285). Sửa cùng lô task chặng 5 đầu tiên đụng e2e. Nguồn: artifacts/GEO/evidence/E2E-S23-20261128/BUG-LIST.md
- [28/11] FIX từ T-53: thêm bảng lp_* vào app/db/seed/keep-tables.txt (seed đang gọi lp_catalog_load() nạp lại).
- [28/11] FIX từ T-53: AnthropicAiProvider đặt max_tokens 16000 / effort medium riêng cho purpose lesson_plan (prompt-lab V8).
- [28/11] Câu mở T-53: đường dẫn API /api/v1/teacher/lesson-plans (đặc tả ghi /api/lesson-plans); bài 25 Tiết 1-2/3 (AC) vs 1-2/2 (cases.json); câu moi chưa nối engine.
- [28/11] Câu mở T-52: mã PO-65 gán TẠM cho dòng exam_* trong allowed_fields; prod nạp exam cần vai có quyền ghi; seed Java ≠ Python.
- [28/11] Sự cố: T-61 và T-60 lỡ chạy lệnh DB vào cụm 54329 (checkout chính GeometryMathSupport/app): T-61 DROP IF EXISTS/DELETE 0 trên geo_dev (không mất gì, đã kiểm); T-60 dropdb geo_e2e rồi tạo lại rỗng (lượt e2e sau tự migrate+seed). Đã thêm luật cổng DB vào mkbrief.sh.
- [28/11] PO chốt (T-61): sửa bản đọc chữ có cho AI chấm lại (tốn lượt)? Luật §2.5 bịa kiến thức chỉ gắn cờ hay trừ điểm? Token đề xuất là ước tính (AiResponse chưa trả token).
- [28/11] T-60: phát hành theo giờ cố định (at_time) chưa gửi MSG-S5-39 (không có job lúc mở); TC-49 trượt riêng ui-webkit (không thuộc cổng).
- [28/11] PO chốt (T-68): HS không nộp bài vẫn khóa đáp số trong hỏi đáp sau khi GV Trả bài? Nhãn "AI không chấm: <lý do>" hiện cả khi AI lớp tắt? Cách chọn tối thiểu 2 bài cho mẫu chấm song song (10 % theo mã hoặc 2 bài nộp đầu).
- [28/11] Còn mở từ REVIEW-S5 #8: OcrService không cộng token AI vào trần token của lớp (task FIX riêng). #7: PO chọn cách ghi cặp điểm AI/GV.
- [28/11] T-74 còn: (1) `math-render.spec.ts` không khớp mẫu `.ui.spec.ts` nên `make e2e` bỏ qua — đổi tên hoặc thêm vào config; (2) `app/test-results/` chưa vào .gitignore; (3) math-render chưa chạy mobile/webkit; (4) LỖI còn: danh sách "Nhắc lại" ở ClassErrorsPage (Lỗi sai lớp) vẫn hiện LaTeX thô `$\dfrac{SA\cdot AB}{SB}$` — video né (cảnh 26, guide 11 bước 3), cần FIX nhỏ + thêm vào math-render.spec; (5) video cảnh 23: phụ đề đè cuối bảng rubric.

## Lô UAT local 28/11 (owner dùng thử http://127.0.0.1:5176 · main c017516 · AI giả lập)
Mỗi lỗi: UAT-NN · Mục tiêu / Nguồn (màn, bước, ảnh) / Xong khi / Ngoài phạm vi. Chạy cả lô khi owner gõ Go.

### UAT-01 · GV Thêm đề: dán chữ xong không sửa được
- Mục tiêu: sau khi dán đề vào ô nhập ở màn Thêm đề (`/gv/them-de`), giáo viên vẫn sửa được chữ (gõ, xoá, chọn) trước và sau khi bấm Dựng hình.
- Nguồn: owner UAT 28/11, local 5176 · bước: dán đề → không sửa được nữa · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-01-man-hinh.png` (21:35): ô đề có nhãn "Đã xác nhận chữ", nhãn ô ghi "thầy cô sửa được" nhưng owner không sửa được → nghi ô bị khoá sau khi xác nhận chữ; đề đã dán: xem UAT-03
- Xong khi: test UI: dán chữ → gõ thêm/xoá → nội dung ô đổi đúng; sau khi Dựng hình vẫn sửa được (hoặc có nút "Sửa đề" rõ ràng).
- Ngoài phạm vi: đổi luồng 4 bước Đọc đề → Dựng hình → Giải → Kiểm chứng.

### UAT-02 · GV Thêm đề: tải ảnh báo "không xác nhận được ảnh" → đổi sang AI đọc ảnh
- Mục tiêu: tải ảnh đề (chụp/scan) ra được chữ đề bài hiển thị trong ô để giáo viên sửa. Owner chỉ hướng: bỏ OCR, gửi ảnh cho AI (vision) nhận dạng, AI trả về chữ đề bài (công thức dạng LaTeX), hiển thị ra ô nhập.
- Nguồn: owner UAT 28/11 · thông báo lỗi "không xác nhận được ảnh" · ảnh thử: chưa rõ · ghi chú Jarvis: local đang chạy AI giả lập (mock), mock có thể không xử lý ảnh lạ.
- Xong khi: tải ảnh đề mẫu → ô nhập có chữ đề đúng (so với đề gốc), sửa được; ảnh hỏng/không phải đề → thông báo rõ; test API + UI đạt; chạy với AI thật cần khoá (vùng C).
- Ngoài phạm vi: chấm bài viết tay S5-E4 (luồng riêng); lưu ảnh lâu dài (QS5-18 chưa chốt).

### UAT-03 · GV Thêm đề: đề owner nhập không dựng được hình → AI trả dữ liệu cho engine dựng
- Mục tiêu: đề hình không gian bất kỳ (không chỉ đề có sẵn quy tắc) dựng được hình 3D. Owner chỉ hướng: gửi đề cho AI, yêu cầu AI trả đúng cấu trúc dữ liệu mà engine dựng hình cần (điểm, toạ độ/ràng buộc, cạnh, mặt, giả thiết), engine dựng + kiểm chứng, lưu lại dữ liệu hình.
- Nguồn: owner UAT 28/11 · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-01-man-hinh.png` (21:35): bước 2 "Dựng hình · Lỗi · Máy không dựng được hình", "Máy chưa dựng được hình từ đề này", gợi ý Bổ sung điều kiện / Dựng tay / Lưu nháp chữ · đề đã nhập (255 ký tự): "Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song với nhau. Lấy một điểm S không thuộc mặt phẳng (ABCD). Xác định giao tuyến của 1. (SAC) và (SBD). 2. (SAB) và (SCD). 3. (SAD) và (SBC)" — dạng bài XÁC ĐỊNH GIAO TUYẾN (dựng hình, không có đáp số số) → AI phải tự chọn toạ độ hợp lệ (tứ giác cạnh đối không song song, S ngoài mặt đáy) + điểm phụ O = AC∩BD, E = AB∩CD, F = AD∩BC; engine kiểm ràng buộc (không song song, giao điểm tồn tại) thay vì kiểm đáp số · ghi chú Jarvis: luồng S2-E3 đã thiết kế AI đọc đề → engine dựng/kiểm chứng (prompt thật `AnthropicPrompts`), nhưng local chạy AI giả lập chỉ có quy tắc cho HKG-01 → nhiều khả năng đây là nguyên nhân; cần kiểm lại schema AI ↔ engine khi dùng AI thật.
- Xong khi: với ≥ 5 đề thật (ngân hàng HKG + đề owner) → hình dựng đúng, đáp số engine kiểm chứng; dữ liệu hình lưu và mở lại được; đề AI trả sai cấu trúc → báo "chưa dựng được" thay vì im lặng.
- Ngoài phạm vi: đổi engine hình học; AI tự quyết đáp số (đáp số vẫn do engine kiểm).

### UAT-04 · GV "Đề của tôi": một số bài đã soạn không mở xem được
- Mục tiêu: mọi bài trong "Đề của tôi" (`/gv/de-cua-toi`) bấm vào đều mở được chi tiết (đề, hình, lời giải, trạng thái), kể cả nháp / chưa kiểm chứng / đã duyệt.
- Nguồn: owner UAT 28/11 · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-04-de-cua-toi.png` (21:35, `/gv/de-cua-toi`): 2 thẻ "Bài 1. Cho tứ giác ABCD…" (21:27, 21:29, chính đề ở UAT-03) chỉ có nút "Chọn đề giao", không có cách mở xem / sửa; bấm thẻ không mở chi tiết.
- Xong khi: mỗi thẻ có hành động "Xem / Sửa" (bấm thẻ hoặc nút) → mở chi tiết đề (chữ đề, hình nếu có, trạng thái, lời giải) và quay lại được luồng dựng hình để sửa; test UI mở đủ loại thẻ (cần xem lại, đang soạn, đã kiểm chứng) = 0 thẻ không mở được.
- Ngoài phạm vi: đổi quyền xem đề giữa giáo viên/tổ chức.

### UAT-05 · GV Thêm đề tạo bản ghi thừa: "(đề trống)" và đề trùng
- Mục tiêu: chỉ tạo bản ghi khi giáo viên thực sự lưu; vào màn Thêm đề / bấm "Thêm đề khác" không sinh "(đề trống)"; dựng lại cùng một đề cập nhật bản ghi cũ thay vì thêm bản mới.
- Nguồn: ảnh uat-04: 2 thẻ "(đề trống) · Đang soạn · 21:26 · chưa dựng xong" và 2 thẻ "Bài 1…" trùng nội dung (21:27, 21:29).
- Xong khi: test UI: mở Thêm đề rồi rời đi → "Của tôi" không thêm thẻ; dựng cùng đề 2 lần → 1 thẻ; có cách xoá nháp trống/trùng.
- Ngoài phạm vi: đối chiếu trùng với Kho chung (S2-E4 đã có).

### UAT-06 · Nhãn sai: "Cần xem lại · hình do AI dựng" khi máy chưa dựng được hình; "Chọn đề giao" vẫn bật
- Mục tiêu: nhãn phản ánh đúng trạng thái: dựng hình lỗi → "Chưa có hình" (không ghi "hình do AI dựng"); đề chưa có hình / chưa kiểm chứng thì nút giao bị chặn hoặc cảnh báo theo quy tắc hiện hành (MVP: chỉ giao đề đã kiểm chứng / GV duyệt).
- Nguồn: ảnh uat-01 (bước 2 lỗi nhưng hiện "Cần xem lại · hình do AI dựng") + uat-04 (2 thẻ "Bài 1" mang nhãn đó, nút "Chọn đề giao" bật).
- Xong khi: test API + UI: đề dựng hình lỗi → nhãn "Chưa có hình", nút giao tắt kèm lý do; đề AI dựng được nhưng chưa duyệt → "Cần xem lại · hình do AI dựng".
- Ngoài phạm vi: đổi quy tắc giao đề của PO.

### UAT-07 · Soát toàn bộ cách trình bày: bỏ đoạn văn viết liền, trình bày ý bằng gạch đầu dòng
- Mục tiêu: mọi nội dung nhiều ý trên web (GV + HS) hiển thị thành danh sách gạch đầu dòng / đánh số thay vì một đoạn liền: đề có câu con (1., 2., 3. / a), b)), lời giải từng bước, gợi ý, câu "vì sao", giáo án (mục tiêu, tiến trình, hoạt động), câu trả lời hỏi đáp AI, đề nháp AI, thông báo do trợ lý soạn, tổng hợp lỗi sai lớp, nhận xét chấm bài / rubric, thông báo lỗi có nhiều lựa chọn.
- Nguồn: owner UAT 28/11 ("text viết liền rất không tốt, phải trình bày các ý dưới dạng bullet point"); phạm vi màn: chưa rõ (mặc định TẠM: mọi màn) · ghi chú Jarvis: nội dung do AI/seed sinh ra là chuỗi; cần (a) component hiển thị chung tách ý (dòng mới, "1.", "a)", "-", "•") thành danh sách, dùng cùng MathText (KaTeX); (b) prompt AI yêu cầu trả về dạng danh sách.
- Xong khi: danh sách màn đã soát (bảng màn × loại nội dung) + ảnh trước/sau mỗi màn; test UI: nội dung có ≥ 2 ý render thành `ul/ol` (không còn đoạn > 3 câu liền ở các vùng trên); KaTeX vẫn đúng (math-render.spec đạt).
- Ngoài phạm vi: đổi nội dung/ý nghĩa của đề và lời giải; đổi theme/font.
- Bằng chứng thêm: ảnh `uat-08.png` (21:37, `/gv/chinh-nhap/<id>` "Chỉnh nháp với AI"): khối "Nháp hiện tại" dồn đề + 3 câu con "1. … 2. … 3. …" thành một đoạn liền. Ảnh `uat-13-cho-gv-soat.png` (21:45): khung bài giảng ghi "Ba việc cần làm: (1) … (2) … (3) …" trong một đoạn liền → phải là danh sách đánh số.

### UAT-08 · Chiến lược tích hợp AI: chỗ nào xử lý local (quy tắc/engine) không phủ hết mọi trường hợp thì chuyển sang AI
- Mục tiêu: owner 28/11: "nếu xử lý local không đáp ứng được tất cả mọi trường hợp thì nghĩ cách tích hợp AI để xử lý cho tốt". Lập phương án (CLAUDE.md §3, trình duyệt trước khi làm) cho các điểm đang dựa quy tắc cố định/OCR: (a) đọc ảnh đề → AI vision trả chữ đề (UAT-02); (b) hiểu đề → AI trả dữ liệu dựng hình theo schema engine, engine dựng + kiểm chứng, AI sai thì hỏi lại/sửa tối đa N lần (UAT-03); (c) chat chỉnh nháp (màn uat-08) dùng AI thật; (d) định dạng nội dung thành danh sách (UAT-07); (e) tách bài khi import docx/pdf (hiện `ExerciseSplitter` quy tắc cố định); (f) các chỗ khác trong bảng soát. Nguyên tắc giữ: AI đề xuất, engine kiểm chứng đáp số, giáo viên duyệt; AI giả lập chỉ dùng cho test tự động.
- Nguồn: owner UAT 28/11 21:37 + ảnh uat-08 · hiện trạng: `aigateway` đã có `AnthropicPrompts` (prompt thật) + `MockAiProvider`; local đang chạy mock · nhà cung cấp/model, khoá API, trần chi phí: chưa rõ (vùng C).
- Xong khi: bản phương án (bảng điểm xử lý × hiện trạng × cách tích hợp AI × kiểm chứng × chi phí ước tính/lượt × rủi ro) được owner duyệt; sau đó mỗi điểm có test với AI giả lập (schema) + bench nhỏ với AI thật (≥ 10 đề thật/điểm) báo tỉ lệ đúng.
- Ngoài phạm vi: thay engine hình học; để AI tự quyết đáp số hoặc tự lưu/giao bài khi chưa có giáo viên duyệt.

### UAT-09 · Chỉnh nháp với AI: gửi yêu cầu không ra đề xuất (AI đang là bản giả lập)
- Mục tiêu: giáo viên gửi yêu cầu chỉnh (kể cả yêu cầu dựng thêm như "thêm mặt phẳng (α) song song (ABCD) cắt SA, vẽ giao điểm với SB, SC, SD") → AI thật hiểu và trả một đề xuất cụ thể (trước → sau, kèm thay đổi hình) hoặc một câu hỏi lại có nội dung; đề xuất hiện ở "Đề xuất của AI" để Nhận / Bỏ.
- Nguồn: owner UAT 28/11 21:39 · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-09-chat-ai.png` · log `app/.data/deploy-local/server.log` 14:38:42: `POST /api/v1/teacher/problem-drafts/01a2228f-…/chat/messages 200 24ms` (không lỗi; 24 ms = không gọi AI thật) → câu đáp là mẫu cố định của `aigateway/internal/MockAuthoringReplies` ("Cô muốn chỉnh phần nào của đề: số liệu, điều kiện hay câu hỏi?…"); "Đề xuất của AI: chưa có". Cùng request có `PlaneEngine - plane.unsupported shape=unknown` → đề HÌNH KHÔNG GIAN đang bị đưa vào engine HÌNH PHẲNG (liên quan UAT-03). Ngoài ra chat S2-E4 hiện chỉ cho đề xuất `target: statement|answer`, chưa có loại "dựng thêm vào hình".
- Xong khi: (1) local chạy AI thật (owner đặt khoá) → gửi 3 yêu cầu mẫu (đổi số liệu, thêm điều kiện, dựng thêm mặt phẳng) đều ra đề xuất có nội dung trong ≤ 30 s, Nhận → nháp + hình đổi, Hoàn tác được; (2) khi đang ở AI giả lập, màn hiện nhãn rõ "AI giả lập — câu trả lời mẫu" thay vì im lặng; (3) đề không gian không còn bị phân loại vào engine phẳng (log không còn `plane.unsupported` với đề có điểm ngoài mặt phẳng).
- Ngoài phạm vi: AI tự lưu/duyệt; tăng trần 30 lượt chat.

### UAT-10 · Bật AI thật: Anthropic, model Sonnet, một khoá dùng chung mọi môi trường (owner chốt 28/11)
- Mục tiêu: chuyển `aigateway` từ mock sang AI thật cho bản local (và cấu hình mặc định cho mọi môi trường): `GEO_AI_PROVIDER=anthropic`, model Sonnet mới nhất (`claude-sonnet-5-5`), khoá API owner đã đặt — dùng chung local + production. Khởi động lại máy chủ local với cấu hình mới; giữ mock CHỈ cho test tự động (`make e2e`, IT, bench mặc định).
- Nguồn: owner 28/11 ("đã thiết lập khóa API key… dùng chung cho tất cả các bản… dùng model Sonnet") · nơi owner đặt khoá: `~/.zshrc`, biến `GEO_AI_API_KEY` (đã kiểm tên biến, không đọc giá trị) — đúng tên máy chủ đọc; máy chủ chạy nền phải được bật từ shell đã nạp `~/.zshrc` (hoặc truyền biến khi bật) · khoá KHÔNG đọc/in/ghi vào repo (vùng C); máy chủ local hiện chạy nền từ trước khi có khoá → phải bật lại để nhận khoá.
- Xong khi: `/health` 200; log khởi động ghi provider=anthropic, model=claude-sonnet-5-5 (không in khoá); gửi 1 yêu cầu chat chỉnh nháp → thời gian phản hồi > 1 s và đề xuất khác câu mẫu mock; `grep` repo không có chuỗi khoá; test tự động vẫn chạy mock.
- Ngoài phạm vi: deploy production thật (chưa có nơi host); đổi trần token/chi phí của lớp khi owner chưa chốt.

### UAT-11 · Tải ảnh: hỗ trợ dán ảnh từ clipboard (Ctrl/Cmd + V)
- Mục tiêu: ở mọi chỗ tải ảnh, người dùng dán ảnh trực tiếp bằng Ctrl+V (Windows) / Cmd+V (macOS) thay vì phải lưu tệp rồi chọn: ảnh chụp màn hình, ảnh copy từ trình duyệt/Zalo/Word. Ưu tiên màn GV Thêm đề → tab "Tải ảnh" (`/gv/them-de`); áp tương tự cho các ô tải ảnh khác (HS chụp nộp bài S5-E4, nhập tệp nếu nhận ảnh). Có thêm kéo-thả nếu chưa có. Dán xong hiện ảnh xem trước + chạy cùng luồng như tải tệp (UAT-02: AI đọc ảnh ra chữ đề).
- Nguồn: owner UAT 28/11 ("khi tải ảnh đang không support Ctrl V các ảnh từ clipboard, rất bất tiện") · phạm vi màn khác ngoài Thêm đề: TẠM = mọi ô tải ảnh.
- Xong khi: test UI (Playwright giả lập sự kiện paste chứa ảnh PNG) ở màn Thêm đề → ảnh xem trước hiện, gửi đi đúng luồng; dán chữ (không phải ảnh) vào vùng ảnh thì bỏ qua/báo nhẹ; ảnh dán vượt trần dung lượng → thông báo rõ; có dòng gợi ý "Có thể dán ảnh (Ctrl/Cmd+V)".
- Ngoài phạm vi: dán nhiều ảnh một lúc nếu luồng hiện tại chỉ nhận 1 ảnh; chỉnh sửa/cắt ảnh trong trình duyệt.

### UAT-12 · Bài giảng mở từ từ khoá gạch chân chưa có hình minh hoạ
- Mục tiêu: mỗi bài giảng mở từ từ khoá gạch chân trong chi tiết đề/bài giao (vd "góc giữa đường thẳng và mặt phẳng", "khoảng cách từ điểm đến mặt phẳng", "giao tuyến", "đường vuông góc chung", "hình chiếu") có ít nhất 1 hình minh hoạ đúng kiến thức, đặt cạnh phần định nghĩa/định lí; owner chốt 28/11: HÌNH TĨNH là đủ (ảnh SVG/PNG, không cần xoay), vẽ từ engine sẵn có để đúng tỉ lệ, tô sáng đối tượng chính (đường, mặt, góc, đoạn vuông góc), có nhãn điểm + chú thích ngắn. Bài giảng mới/thiếu hình: AI (UAT-10) sinh dữ liệu dựng hình theo schema engine, engine dựng + kiểm, giáo viên duyệt trước khi hiện cho học sinh.
- Nguồn: owner UAT 28/11 ("bài giảng không có hình ảnh, rất khó tưởng tượng… phải bổ sung") · màn: chi tiết bài giao/đề → bấm từ khoá → khung bài giảng · bài giảng cụ thể: "Góc giữa đường thẳng và mặt phẳng" mở từ Gợi ý 1 của HKG-01 — ảnh `uat-13-cho-gv-soat.png` (21:45): khung chỉ có chữ, không hình · ghi chú Jarvis: prototype cũ (`Design/prototype/fig3d.js`) đã có bộ hình 3D tương tác — có thể tái dùng mẫu.
- Xong khi: danh sách toàn bộ từ khoá/bài giảng hiện có × có hình (bảng phủ = 100 %); ảnh trước/sau ≥ 5 bài giảng; test UI: mở bài giảng từ từ khoá → có phần tử hình tĩnh (SVG/ảnh) hiển thị, có chú thích; hình vừa khung ở 1920×1080 và điện thoại.
- Ngoài phạm vi: viết lại nội dung chữ của bài giảng; video bài giảng.

### UAT-13 · Nhãn "Nội dung đang chờ giáo viên soát" không có cách soát ngay tại chỗ
- Mục tiêu: ở chỗ hiện nhãn/gợi ý "nội dung đang chờ giáo viên soát" (bài giảng mở từ từ khoá trong chi tiết đề/bài giao), nếu người xem là GIÁO VIÊN có quyền thì có nút "Soát ngay" mở khung soát tại chỗ: xem nội dung (chữ + hình UAT-12 + nguồn), sửa, Duyệt / Trả lại kèm lý do; duyệt xong nhãn đổi thành "Đã duyệt" và học sinh thấy bản đã duyệt. Học sinh chỉ thấy nhãn chờ soát, không thấy nút.
- Nguồn: owner UAT 28/11 21:44 ("tôi là giáo viên, kích vào cũng chỉ có dòng text đó, làm sao để soát… nên có button để giáo viên mở ra và soát ngay ở chỗ gợi ý này") · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-13-cho-gv-soat.png` (21:45, chụp lại; ảnh nhầm đã xoá): `/gv/de/<HKG-01>` "Chi tiết đề & giao bài" → bấm từ khoá gạch chân ở Gợi ý 1 → khung "Góc giữa đường thẳng và mặt phẳng" (nguồn: Giáo án mẫu 11A1, mục 1.3), dòng cuối "Nội dung đang chờ giáo viên soát", chỉ có nút "Đóng" · ghi chú Jarvis: kho tri thức S5-E3 đã có luồng duyệt có phiên bản (`/gv/kho-tri-thuc`) → nút có thể mở đúng mục đó hoặc khung soát rút gọn.
- Xong khi: test UI vai GV: bấm nhãn chờ soát → mở khung soát đúng nội dung → Duyệt → nhãn đổi "Đã duyệt", ghi nhật ký người duyệt + giờ; vai HS: không có nút, nội dung chưa duyệt không hiện (hoặc hiện kèm nhãn theo quy tắc PO hiện hành); test API quyền: HS gọi duyệt → 403.
- Ngoài phạm vi: đổi quy tắc ai được duyệt (PO); duyệt hàng loạt.

### UAT-14 · Kho đề "Của tôi": tiêu đề đề bài bị cắt cụt một dòng, không có "…" và không có tooltip
- Mục tiêu: thẻ đề trong Kho đề → "Của tôi" (`/gv/kho-de-cua-toi`) hiện đủ nội dung để nhận ra đề: tối đa 2–3 dòng đầu của đề (giữ xuống dòng, KaTeX), quá dài thì kết thúc bằng "…" rõ ràng; rê chuột (hoặc nhấn giữ trên điện thoại) hiện tooltip/khung xem nhanh với toàn văn đề; bấm vào mở chi tiết như hiện tại. Áp cùng quy tắc cho các danh sách đề khác (Kho chung, Đề của tôi, Chỉnh nháp, Bộ bài).
- Nguồn: owner UAT 28/11 21:47 · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-14-kho-cua-toi.png`: thẻ chỉ có "Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song" — cắt giữa câu, không dấu "…", không tooltip; đề gốc 255 ký tự (UAT-03) · ghi chú Jarvis: có vẻ cắt chuỗi cố định theo số ký tự ở máy chủ/web chứ không phải CSS line-clamp.
- Xong khi: test UI: đề dài 255 ký tự → thẻ hiện ≤ 3 dòng kết thúc "…", rê chuột hiện toàn văn (có `title`/tooltip truy cập được), đề ngắn không có "…"; ảnh trước/sau; điện thoại không tràn ngang.
- Ngoài phạm vi: đổi bộ lọc Không gian/Phẳng; đổi thứ tự sắp xếp.

### UAT-15 · Đề "Chưa có lời giải": không có cách thêm lời giải
- Mục tiêu: ở chi tiết đề trong Kho của tôi (`/gv/kho-de-cua-toi/de/<id>`), khi đề "Chưa có lời giải" có 2 cách rõ ràng: (a) "Tạo lời giải bằng AI" — AI thật (UAT-10) soạn lời giải từng bước + câu "vì sao" + đường vẽ thêm, engine kiểm chứng (đáp số số; với bài dựng hình/xác định giao tuyến như đề này thì kiểm các điểm/giao tuyến), vào hàng "Soát lời giải" để giáo viên duyệt; (b) "Tự viết lời giải" — trình soạn từng bước (thêm/xoá/sắp xếp bước, KaTeX, đáp số), lưu thành lời giải chờ duyệt. Nút "Soát lời giải" chỉ bật khi đã có lời giải; nhãn và dòng "Hãy duyệt lời giải trước" dẫn tới hành động đúng.
- Nguồn: owner UAT 28/11 21:48 ("mark là chưa có lời giải, làm sao để thêm lời giải?") · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-15-chua-co-loi-giai.png`: nhãn "Chưa kiểm · Chưa có lời giải", nút "Đề xuất vào Kho chung" (tắt, "Hãy duyệt lời giải trước"), "Soát lời giải", "Trình chiếu" — không có nút tạo/viết lời giải · code: `s2e5` chỉ có `/gv/soat-loi-giai[/:id]` (soát lời giải AI đã có); `s2e7` Trình chiếu báo "Chưa có lời giải". Ảnh cũng cho thấy đề 3 câu con dồn một đoạn (UAT-07) và tiêu đề cắt cụt (UAT-14).
- Xong khi: test UI: đề chưa có lời giải → bấm "Tạo lời giải bằng AI" → có lời giải chờ duyệt (AI giả lập trong test; AI thật kiểm tay với đề UAT-03) → Soát → Duyệt → nhãn đổi "Đã có lời giải", "Đề xuất vào Kho chung" và Trình chiếu bật; "Tự viết lời giải" lưu ≥ 3 bước có công thức → hiện đúng ở Trình chiếu.
- Ngoài phạm vi: đổi quy tắc duyệt/đề xuất vào Kho chung (PO); lời giải nhiều cách.

### UAT-16 · Trình chiếu: đề dồn một đoạn, không có hình (lại hiện "Hình phẳng của đề"), Hỏi đáp AI không dùng được, chưa test được "Che lời giải"
- Mục tiêu: màn Trình chiếu (`/gv/trinh-chieu/:id`) với đề vừa tạo trình bày đúng: (a) đề + câu con thành danh sách đánh số, cỡ chữ trình chiếu (UAT-07); (b) khung hình hiện hình 3D đúng loại đề — đề "Không gian" không được hiện placeholder "Hình phẳng của đề"; chưa có hình thì nói rõ "Chưa có hình · Dựng hình" (UAT-03, UAT-06); (c) "Hỏi đáp AI" có ô nhập và trả lời thật bằng AI (UAT-10) theo đúng đề, không tiết lộ đáp số khi đang Che lời giải; (d) "Che lời giải" + "Hiện bước kế" hoạt động khi đề có lời giải (UAT-15).
- Nguồn: owner UAT 28/11 21:50 ("trình chiếu vẫn trên một text một dòng; hỏi đáp AI không work; AI giả lập, không có hình; không thể test phần che lời giải") · ảnh `artifacts/GEO/evidence/UAT-20261128/uat-16-trinh-chieu.png`: khung trái trống với chữ "Hình phẳng của đề" (đề đang gắn nhãn Không gian → phân loại sai, cùng gốc `plane.unsupported` ở UAT-09); khung "Hỏi đáp AI" chỉ có dòng "Hỏi AI về đề này (bản thử dùng AI giả lập)." không có ô nhập; nút "Chưa có lời giải" tắt; "Che lời giải" bấm được nhưng không có gì để che.
- Xong khi: với đề UAT-03 sau khi có hình + lời giải (AI thật): ảnh trình chiếu 1920×1080 có hình 3D, đề dạng danh sách, Hiện bước kế từng bước, Che lời giải ẩn đúng phần lời giải; Hỏi đáp AI trả lời ≤ 30 s, đang che thì không nêu đáp số; test UI: đề Không gian không bao giờ render placeholder "Hình phẳng"; đề chưa có lời giải → nút che/hiện bước tắt kèm lý do.
- Ngoài phạm vi: chế độ chiếu nhiều màn hình; ghi âm/ghi hình buổi chiếu.
- Phụ thuộc: UAT-03, UAT-07, UAT-10, UAT-15.


### Sau T-78 (gộp 83b179d) — việc nhỏ còn
- UAT-17 · Hình dựng từ AI quá nhỏ/dồn góc khi có điểm phụ ở xa (đề owner: F = AD∩BC nằm xa → cả khối thu nhỏ) · ảnh `artifacts/GEO/evidence/FIX-UAT-AI-20261128/uat03-owner-sau.png` · Xong khi: khung hình tự chọn tỉ lệ/khung nhìn để khối chính chiếm ≥ 50 % khung, điểm phụ xa vẫn thấy (hoặc thu gọn đoạn kéo dài).
- UAT-18 · Ký hiệu "∦" (không song song) hiện ô vuông do font thiếu glyph · cùng ảnh · Xong khi: font dự phòng có glyph hoặc render qua KaTeX (`\nparallel`).
- T-78 rủi ro: chỉ HKG-01 ra "Đã kiểm chứng" (HKG-02/04/06 chạy trước khi sửa prompt, chưa chạy lại; HKG-03 StepCheck đọc sai "cm³"); khoá mới `GEO_DRAFT_STAGE_LIMIT_MS` (đặt 60000–90000 khi AI thật); nháp trống/trùng chỉ ẩn (không có quyền DELETE); ô ảnh tự học HS (features/e2) chưa có dán ảnh.
- Sự cố T-78: lần bật đầu máy chủ của agent nối nhầm cổng 54329 (env.sh không nạp trong zsh) → Flyway tạo schema trong DB geo_e2e rỗng ở cụm 54329; không request/AI nào chạy; bản owner 54359 không bị đụng. Chưa dọn (54329 = cổng cấm của worktree) — owner quyết có drop không.

### Kết quả lô sửa UAT (28/11 ~00:00)
- XONG (T-78, gộp 83b179d): UAT-01, 02, 03, 05, 06, 11, N-1, N-2, N-3 · UAT-08 phương án `artifacts/GEO/work/uat/PLAN-AI.md` chờ owner duyệt.
- XONG (T-79, gộp f4c7b12): UAT-04, 07, 12, 13, 14, 15, 16 + LaTeX "Nhắc lại" Lỗi sai lớp.
- UAT-09, UAT-10: hết lỗi từ lần test lại (AI thật).
- Kiểm của phiên chính trên bản gộp T-78+T-79: e2e trọn bộ L2 1212/1212, math-render 8/8; deploy lại local (AI thật, V865 áp vào geo_dev).
- UAT-19 · `scripts/env.sh` không nạp `.env.ports` khi chạy trong zsh → máy chủ rơi về cổng mặc định 8080/54329 (gây 2 lần agent T-78, T-79 nối nhầm geo_e2e@54329). Xong khi: env.sh chạy đúng trong bash và zsh (test: `zsh -c 'source scripts/env.sh; echo $GEO_PG_PORT'` = cổng của .env.ports).
- UAT-20 · Hộp bài giảng phía HS (`features/e4/Lecture.tsx`) chưa dùng `shared/lecture` nên chưa có hình (ngoài phạm vi T-79, sửa 1 import).
- Còn mở từ T-79: route `/gv/de-cua-toi` đã chuyển sang trang mới ở s2e6 (thay trang cũ s2e3); hình bài giảng vẽ từ `lecture-figures.json` (toạ độ cố định), không gọi engine.
