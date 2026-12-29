# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 09:51
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x), 8 yêu cầu: (1) bài đã soạn vào kho; (2) lớp 11 / 12 là BỘ LỌC; (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải; (4) icon AI ở từng bước; (5) 128 bài chờ lời giải; (6) đẩy nhánh; (7) thử khoá API; (8) giải thích H-18 + kế hoạch `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00.
TRẠNG THÁI: GIAI ĐOẠN 4 ĐÃ CHỐT 29/12/2026 08:28; nhánh `worktree-geo-input-lego` đã đẩy; báo cáo bảng 8 yêu cầu đã gửi Harry. Không còn agent hay tiến trình thử nào của phiên đang chạy. 29/12/2026 09:51: Harry hỏi "H19 là gì" → đã trả lời; thẻ H-19 viết lại theo số tra CSDL dev (bảng Harry v1.31); không đổi mã, không đổi dữ liệu.

QUY ƯỚC SỐ (L-10, L-12, L-16): "N câu hỏi (M bài)". Số tra CSDL dev 08:22: kho 5.656 câu hỏi (3.650 bài); lớp 11: 2.539 bài (3.931 câu hỏi), lớp 12: 1.111 bài (1.725 câu hỏi), lớp 10: 0; lớp "chưa chắc" 211. LƯU Ý: lớp đọc ở bảng `lego_item_grade` (bảng bộ lọc dùng); cột `lego_item.grade` là lớp thô cũ (2.219 / 1.431), KHÔNG dùng để báo cáo. Lời giải: 3.650 / 3.650 bài (từ tài liệu 2.396, AI 1.176, trộn 78); 95 bài lời giải mang cờ; 597 bài có cờ hình; lô bosung1 64 bài (81 câu hỏi), bosung2 120 bài (129 câu hỏi). 128 bài chờ = 21 chép từ tài liệu + 100 AI giải (87 có đáp án đề: khớp 85, lệch 2 giữ đáp án đề kèm cờ; 13 AI giải cả đáp án) + 7 loại vì trùng.

LƯỢT KIỂM CUỐI phiên chính TỰ CHẠY (AI giả lập, `env -u GEO_AI_API_KEY`); mã app của HEAD giống a316a9f (`git diff a316a9f..HEAD -- app` rỗng):
- `cd app && make verify` 08:05–08:12: thoát 0, VERIFY OK, 436 ca đơn vị (1 bỏ qua) + 460 ca tích hợp, 0 lỗi; 22 / 22 ca nêu tên trong story có mặt và xanh.
- `cd app && scripts/e2e.sh tests/s2e4` 08:13–08:18: thoát 0, 184/184, 0 chập chờn, 32/32 mã TC; bằng chứng `app/e2e/evidence/20261229-081253/`.
- `cd app && make web-build` 07:30 (web không đổi từ đó): thoát 0, 247/247.
- Lượt bấm 4 trên bản cuối (Tester Anna + Helen, 34 mục): Đạt 30 · Lỗi 1 (BUG-S4-18 màu dòng cờ, PO-127 nhận, story đã sửa câu) · TBD 0 · Ghi nhận 3; ngoài danh mục: BUG-S4-16 (ghi vào NỢ-SOL-S4-22). Báo cáo: `artifacts/GEO/work/lego/ux/sol-s4/tester/TEST-SOL-S4.md` v1.04, `TEST-SOL-S4-SO-CHUOI.md` v1.02; ảnh `R4-*.png`, `SC4-*.png` cùng thư mục.
- Soát mã độc lập lần 5 ((Tech Lead) Ben, chỉ đọc mã; `artifacts/GEO/work/lego/REVIEW-CODE-S4.md` v1.04, f1405d4), phần `git diff fd14cf2..HEAD -- app/web/src app/server/src/main`: 0 lỗi nghiêm trọng / cao / vừa; 1 thấp CR-S4-35; 2 ngờ thấp NG-15, NG-16; chưa có ca tự động cho AC-S4-167, 169 (đã bấm trên màn, Đạt).

TÀI LIỆU CHỐT: PO `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.20 (PO-127, có dòng "Những điều phải nói khi demo"; mọi mục TẠM, lời Harry thắng) · story `SOL-STORIES.md` v1.10 (SOL-S4 183 tiêu chí) · hợp đồng `ux/FE-BE-CONTRACT.md` v1.22 · bản soát mã `REVIEW-CODE-S4.md` v1.04.

NỢ CÓ TÊN (story v1.10, NỢ-SOL-S4-01…25): High 02 (đổi đáp số ở "Chỉnh nháp" không sang "Soạn đề"), 06 (bản nháp / bản lưu chưa có icon AI từng bước), 22 (chưa ghi đè được bản lưu; kèm BUG-S4-16), 23 ("Kho của tôi" / "Soát lời giải" gắn "AI soạn" cho bản lưu từ tài liệu) · Medium 09, 10, 13, 17, 18, 19, 21 · Low 07, 08, 11, 12, 14, 15, 16, 20, 24, 25 · PO chưa xếp mức 01, 03, 04, 05. Chưa vào danh sách nợ của story: CR-S4-35, NG-15, NG-16 (bản soát v1.04).

Đang dở: không.
Bước tiếp theo (phiên mới, chờ Harry gõ Go): việc "ĐỢT KẾ SOL-S4 — trả bốn khoản nợ mức cao + ba mục thấp của bản soát lần 5" đã ghi 4 dòng ở `.claude/inbox.md` của repo chính; việc đầu tiên: giao PO chốt hành vi lưu lại bản lưu (ghi đè hay bản mới) cho NỢ-SOL-S4-22 + 02.
AI soạn đề TỪ ĐẦU chặng 1 (100 lượt, 10–15 USD) CHỈ chạy khi Harry trả lời thẻ H-18 "chạy"; mặc định chưa chạy.
Inbox còn: 2 việc (đợt kế SOL-S4; AI soạn đề từ đầu chờ H-18).
Chờ Harry (`.claude/boards/OWNER.md` v1.31, 11 thẻ): H-18, H-19, H-20, H-21, H-03, H-06, H-07, H-08, H-10, H-12, H-14. H-19 = bài mà tài liệu in sai đáp án thì giữ đáp án tài liệu hay sửa: kho có 52 bài diện này, 29 bài kho cũ ĐÃ dùng đáp án tính lại (PO-107), 23 bài còn giữ đáp án tài liệu kèm dòng "Nghi đáp án của đề sai" (19 kho cũ + bs2-6, 7, 17, 75); trả lời H-19 là trả lời luôn câu 1 của H-12; mặc định để nguyên hiện trạng. Khi báo Harry: mỗi mã H phải kèm câu hỏi của thẻ (L-19).
Quyết định đã chốt: `.claude/DECISIONS.md` của repo chính (mới nhất 29/12/2026 09:51); bài học `.claude/LESSONS.md` L-01…L-19.
Rủi ro / chặn:
- AI thật chưa thử trên luồng soạn đề (mọi lượt kiểm dùng AI giả lập); 50 bài AI của lô bosung2 chưa ai đọc từng bước; 211 bài lớp "chưa chắc".
- Bước triển khai bắt buộc: sau khi chạy di trú V894 phải nạp lại kho (`make lego-import`), kiểm `itemsWithFigure` = 597.
- App thử (cổng 8095 / 5195) đã tắt 08:12. Cụm dev (postgres 54329, redis 6389) vẫn chạy, KHÔNG `make down` (phiên khác có thể dùng).
- Thư mục chưa theo dõi `artifacts/GEO/evidence/MVP-METRICS-20261229-0134/` không rõ ai sinh: để nguyên. KHÔNG commit `artifacts/GEO/materials/input/solutions/COMPARE.jsonl`, `…/REPORT.md`, mp4 trong `artifacts/GEO/work/lego/demo/`, `.claude/queue.md.lock`.
- Bảng việc `.claude/queue.md`: mọi thẻ của giai đoạn 4 đã done; 4 thẻ cũ đã nghiệm thu từ 28/12 (K-GEOSOL4, 5, 57, 58) còn ghi đang chạy vì công cụ không cho đóng (dòng kiểm ghi bằng lời), đã nêu trong thẻ H-21.
- Mở phiên mới: gõ `đọc PROGRESS.md và làm tiếp`.
