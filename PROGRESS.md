# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 06:15
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x), 8 yêu cầu: (1) bài đã soạn vào kho; (2) lớp 11 / 12 là BỘ LỌC; (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải; (4) icon AI ở từng bước; (5) 128 bài chờ lời giải; (6) đẩy nhánh; (7) thử khoá API; (8) giải thích H-18 + kế hoạch `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00. CÒN LẠI: lượt kiểm cuối trên bản có lô sửa PO-124 → thử lại mục đã sửa → story v1.09 → dọn → báo cáo + dòng result.

QUY ƯỚC SỐ (L-10, L-12): "N câu hỏi (M bài)" từ `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`. Kho: 5.656 câu hỏi (3.650 bài); lớp 11: 2.539 bài, lớp 12: 1.111 bài, chưa chắc 252; 597 bài có cờ hình; 491 bài đáp số chung rỗng (474 tài liệu không in đáp án + 17 lưu theo từng ý).

ĐÃ XONG + NGHIỆM THU từ 04:44 (mới → cũ; chi tiết ở `.claude/DECISIONS.md` các dòng 29/12 05:06 → 06:04):
- 157 (Dev BE Justin, db5f138, chỉ thêm ca): chốt bài đáp số rỗng (bs1-0, bs2-57, bs2-60), đề xuất chờ → 409, đáp số dài 164 ký tự còn đủ; bảng tiêu chí → tên ca cho PO-124 điểm 3.
- 156 (Dev FE Will, fd14cf2): PO-124 phía web: chốt được bài không đáp số chung + câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."; bản lưu gv- luôn "Đáp số (máy chưa kiểm):"; BUG-S4-11 mọi cỡ màn; thẻ "AI soạn (giả lập)" chỉ khi aiComposed (quyết định TẠM của Jarvis).
- 158 (BA Celine, c57cb2e): SOL-STORIES v1.08, SOL-S4 160 tiêu chí, nợ NỢ-SOL-S4-01…17.
- 155 (PO Mia, 7ae2e9a): PO v1.17, PO-124. 152 (b25d0b7): PO-123. 154 (Will 71fce67): BUG-S4-11. 153 (Justin 6564ff0): ca khoá PO-123.
- 150 (Tester Anna, 191ef56): TEST-SOL-S4.md v1.02 mục H: 29 mục, Đạt 26, Lỗi 1 (BUG-S4-06), TBD 2. 151 (Tester Helen, edfd1c5): TEST-SOL-S4-SO-CHUOI.md v1.00: 26 tiêu chí / 40 câu chữ, Đạt 23, Lỗi 2 (BUG-S4-11), TBD 1.
- 149, 147, 148, 146 và trước đó: xem git log.

LƯỢT KIỂM phiên chính TỰ CHẠY (AI giả lập):
- 05:04 lego-import: unchanged 3650, itemsWithFigure 597; 05:05 bảy script dữ liệu 7/7 đạt (dữ liệu kho không đổi từ đó).
- 05:46–05:52 make verify trên 6564ff0: 435 đơn vị (1 bỏ qua) + 447 tích hợp, 0 lỗi. 05:53–05:58 bộ ca màn s2e4 trên 71fce67: 166/166, 0 chập chờn. 06:03 make web-build trên fd14cf2: 244/244.
- CHƯA CÓ trên bản cuối (db5f138): make verify (chạy nền từ 06:06, mốc giờ + log: `~/.claude/jobs/74cc88b7/tmp/verify-final3.t0`, `verify-final3.log`), bộ ca màn (chạy SAU verify vì chung thư mục dựng maven; có ca màn mới của thẻ 156 chưa từng chạy).

KẾ TIẾP (tự làm, không hỏi):
1. verify xong → đếm XML theo giờ ghi; dò tên ca PO-124 điểm 3: LegoGradeIT.changedAnswerNeverComposedAgain (AC-S4-85), undoOnceRestoresSolutionAndSavedAnswer (87, chỉ câu có dấu), sameAsOpenCatalogItemIsNotComposed (93), gradeReadFromStatement (94); LegoStepSolutionIT.differentSavedSolutionHasOwnOrigin (108), savedAfterBaseRemovedKeepsRecordedSource, changedAnswerKeepsOriginOfItem, blankAnswerCanBeSaved, blankAnswerWithPendingProposalIsRefused, longAnswerSurvives; LegoGradeSaidTest.bareParentCodes (120), bareParentBesideElevenPart (121).
2. `cd app && env -u GEO_AI_API_KEY scripts/e2e.sh tests/s2e4` (cổng 8080 / 5173). Ca đỏ → nhắn Dev FE Will.
3. Bật lại app thử: chép `app/server/target/geo-server-0.1.0-SNAPSHOT.jar` + `app/web/dist-e2e` vào `~/.claude/jobs/74cc88b7/tmp/anna-app/`, `start.sh` (cổng 8095 / 5195), `cd app && scripts/seed-reset.sh geo_e2e`, `curl -X POST http://127.0.0.1:8095/test-hooks/lego/import`.
4. K-GEOSOL159 (Tester) Anna, agent MỚI, ~25 mục theo story v1.08: AC-S4-137…150, 155…160, 64, 65, 91; hồi quy 3 luồng + bs1-0; dò 3 cách tìm bs2-63 (NỢ-17) → TEST-SOL-S4.md v1.03 mục I.
5. K-GEOSOL160 (BA) Celine story v1.09: điền tên ca vào bảng "kiểm ở tầng API", hai quyết định TẠM của Jarvis (thẻ giả lập; bản lưu không đáp số ở "Tìm đề" không có ô đáp số), hạn chế AC-S4-87 gõ không dấu (cần AI thật), kết quả thử lại.
6. Dọn: `anna-app/stop.sh`; `make down` chỉ khi không phiên khác dùng cụm dev; chuyển `artifacts/GEO/evidence/MVP-METRICS-20261229-0134/` sang thư mục tạm của job. Báo Harry bảng 8 yêu cầu + nợ + thẻ chờ → dòng result.

NỢ có tên (story v1.08): NỢ-SOL-S4-01…17 (High: 02, 06; Medium mới: 17 bài không có nhãn hình không lên gợi ý, sơ bộ 951 bài H rỗng trong đó 105 lớp 11). Hạn chế: CR-S4-21, 26; AC-S4-87 gõ không dấu chưa kiểm (cần AI thật); ItemPanel.tsx 521 dòng (trần 500); Justin thấy một bản lưu không lên gợi ý khi gõ lại nguyên đề (chưa điều tra).

MẪU GIAO VIỆC: `subagent_type` = "(Vai) Tên"; description "(Vai) Tên XX% Task" (người bấm thử "n/Tổng"); Bước 0 whoami; lệnh xem hàng đợi chạy RIÊNG `ps -axo command | grep '[P]ython.*queue\.py'`; thẻ có lệnh kiểm ngắn, bộ kiểm dài phiên chính tự chạy (L-13, L-15). Thẻ kế: K-GEOSOL159.

Inbox còn: việc con 216–224 (gđ 4) + nợ cũ (.claude/inbox.md).
Quyết định đã chốt: `.claude/DECISIONS.md` (mới nhất 29/12 06:04); PO-110…124 đều TẠM.
Chờ Harry (boards/OWNER.md v1.29, 11 thẻ): H-18 (chạy thử AI soạn đề chặng 1, 10–15 USD; mặc định CHƯA chạy), H-21 (công cụ ghi thẻ của kit làm mất thẻ), H-19, H-20, H-03, 06, 07, 08, 10, 12, 14.
Rủi ro / chặn: khoá API chỉ dùng cho việc Harry duyệt; bộ ca màn dùng chung geo_e2e với app thử (không chạy cùng lúc).
