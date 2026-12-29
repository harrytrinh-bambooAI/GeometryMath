# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 08:24
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x), 8 yêu cầu: (1) bài đã soạn vào kho; (2) lớp 11 / 12 là BỘ LỌC; (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải; (4) icon AI ở từng bước; (5) 128 bài chờ lời giải; (6) đẩy nhánh; (7) thử khoá API; (8) giải thích H-18 + kế hoạch `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00.
TRẠNG THÁI: việc của giai đoạn đã làm xong và qua lượt kiểm cuối. CÒN LẠI: lượt soát mã độc lập lần 5 (thẻ K-GEOSOL176, (Tech Lead) Ben, giao 08:22) → đẩy nhánh → báo cáo bảng 8 yêu cầu.

QUY ƯỚC SỐ (L-10, L-12, L-16): "N câu hỏi (M bài)". Số tra CSDL dev 08:22: kho 5.656 câu hỏi (3.650 bài); lớp 11: 2.539 bài (3.931 câu hỏi), lớp 12: 1.111 bài (1.725 câu hỏi), lớp 10: 0; lớp "chưa chắc" 211. LƯU Ý: lớp đọc ở bảng `lego_item_grade` (bảng bộ lọc dùng); cột `lego_item.grade` là lớp thô cũ (2.219 / 1.431), KHÔNG dùng để báo cáo. Lời giải: 3.650 / 3.650 bài (từ tài liệu 2.396, AI 1.176, trộn 78); 95 bài lời giải mang cờ; 597 bài có cờ hình; lô bosung1 64 bài (81 câu hỏi), bosung2 120 bài (129 câu hỏi). 128 bài chờ = 21 chép từ tài liệu + 100 AI giải (87 có đáp án đề: khớp 85, lệch 2 giữ đáp án đề kèm cờ; 13 AI giải cả đáp án) + 7 loại vì trùng.

LƯỢT KIỂM CUỐI phiên chính TỰ CHẠY (AI giả lập, `env -u GEO_AI_API_KEY`); mã app của HEAD giống a316a9f (`git diff a316a9f..HEAD -- app` rỗng):
- `cd app && make verify` 08:05–08:12: thoát 0, VERIFY OK, 436 ca đơn vị (1 bỏ qua) + 460 ca tích hợp, 0 lỗi; 22 / 22 ca nêu tên trong story có mặt và xanh.
- `cd app && scripts/e2e.sh tests/s2e4` 08:13–08:18: thoát 0, 184/184, 0 chập chờn, 32/32 mã TC; bằng chứng `app/e2e/evidence/20261229-081253/`.
- `cd app && make web-build` 07:30 (web không đổi từ đó): thoát 0, 247/247.
- Lượt bấm 4 trên bản cuối (Tester Anna + Helen, 34 mục): Đạt 30 · Lỗi 1 (BUG-S4-18 màu dòng cờ, PO-127 nhận, story đã sửa câu) · TBD 0 · Ghi nhận 3; ngoài danh mục: BUG-S4-16 (ghi vào NỢ-SOL-S4-22). Báo cáo: `artifacts/GEO/work/lego/ux/sol-s4/tester/TEST-SOL-S4.md` v1.04, `TEST-SOL-S4-SO-CHUOI.md` v1.02; ảnh `R4-*.png`, `SC4-*.png` cùng thư mục.

TÀI LIỆU CHỐT: PO `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.20 (PO-127, có dòng "Những điều phải nói khi demo"; mọi mục TẠM, lời Harry thắng) · story `SOL-STORIES.md` v1.10 (SOL-S4 183 tiêu chí) · hợp đồng `ux/FE-BE-CONTRACT.md` v1.22 · bản soát mã `REVIEW-CODE-S4.md` v1.03 (v1.04 đang soát).

NỢ CÓ TÊN (story v1.10, NỢ-SOL-S4-01…25): High 02 (hai nguồn đáp số "Soạn đề" / "Chỉnh nháp"), 06 (bản nháp / bản lưu chưa có icon AI từng bước), 22 (chưa ghi đè được bản lưu; kèm BUG-S4-16), 23 ("Kho của tôi" / "Soát lời giải" gắn "AI soạn" cho bản lưu từ tài liệu) · Medium 09, 10, 13, 17, 18, 19, 21 · Low 07, 08, 11, 12, 14, 15, 16, 20, 24, 25 · PO chưa xếp mức 01, 03, 04, 05.

Đang dở: K-GEOSOL176 soát mã lần 5, phần `git diff fd14cf2..HEAD -- app/web/src app/server/src/main` (12 tệp, +166 −55). Luật dừng đã ghi DECISIONS: lỗi mức cao trở lên → PO phân loại + Dev sửa + kiểm lại; vừa / thấp → ghi bản soát v1.04 cho đợt kế.
Bước tiếp theo: (1) đọc báo cáo Ben, nghiệm thu commit bản soát; (2) quét mẫu khoá trong `git diff origin/worktree-geo-input-lego..HEAD` rồi `git push -q origin worktree-geo-input-lego` (origin đang ở 1e4c548); (3) báo Harry Xong · Lỗi · Còn lại + bảng 8 yêu cầu.
Sau giai đoạn: AI soạn đề TỪ ĐẦU chặng 1 (100 lượt, 10–15 USD) CHỈ chạy khi Harry trả lời thẻ H-18 "chạy"; mặc định chưa chạy.
Inbox còn: mục "AI soạn đề + lời giải TỪ ĐẦU theo dạng" chờ H-18 (`.claude/inbox.md` của repo chính).
Chờ Harry (`.claude/boards/OWNER.md` v1.29, 11 thẻ): H-18, H-19, H-20, H-21, H-03, H-06, H-07, H-08, H-10, H-12, H-14.
Quyết định đã chốt: `.claude/DECISIONS.md` của repo chính (mới nhất 29/12/2026 08:24); bài học `.claude/LESSONS.md` L-01…L-17.
Rủi ro / chặn:
- AI thật chưa thử trên luồng soạn đề (mọi lượt kiểm dùng AI giả lập); 50 bài AI của lô bosung2 chưa ai đọc từng bước; 211 bài lớp "chưa chắc".
- Bước triển khai bắt buộc: sau khi chạy di trú V894 phải nạp lại kho (`make lego-import`), kiểm `itemsWithFigure` = 597.
- App thử (cổng 8095 / 5195) đã tắt 08:12. Cụm dev (postgres 54329, redis 6389) vẫn chạy, KHÔNG `make down` (phiên khác có thể dùng).
- Thư mục chưa theo dõi `artifacts/GEO/evidence/MVP-METRICS-20261229-0134/` không rõ ai sinh: để nguyên. KHÔNG commit `artifacts/GEO/materials/input/solutions/COMPARE.jsonl`, `…/REPORT.md`, mp4 trong `artifacts/GEO/work/lego/demo/`, `.claude/queue.md.lock`.
- Mở phiên mới: gõ `đọc PROGRESS.md và làm tiếp`.
