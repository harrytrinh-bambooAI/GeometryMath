# PROGRESS · GeometryMath (GEO) · cập nhật 2026-12-26 00:15 (đưa Lego vào hệ thống thật: đang làm)
Mục tiêu: yêu cầu Harry 25/12 23:02 (`artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.03 §10): UI cho Dom review → cập nhật app thật (chat ra đề, khớp / tạo mới với AI, đọc ảnh đề bằng Sonnet, lưu vào dạng, tạo dạng mới) → quay demo trên chính hệ thống.
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (H-01). Đã gộp `worktree-mvp-wave0` (bfe96c0).

Đã xong (phiên chính chạy lại lệnh kiểm, đã commit):
- Phạm vi: `work/lego/ux/FEATURE-CHAT-RA-DE.md` v1.00 (Mia; 9 story US-LEGO, 10 quyết định PO-LEGO tạm).
- Thiết kế: `work/lego/ux/TECH-LEGO-UX.md` v1.00 (Ben; S0 + BE-1…5 + FE-1…4, §5 cách chạy + quay demo).
- UI đề xuất: `work/lego/ux/mock/` v1.00 (Will; `node shoot.mjs` 8/8) → `REVIEW-DOM.md` v1.00: Duyệt có điều kiện (Chặn 2, Nặng 7).
- BE-0 + BE-1 (Justin, 96d2edc): seed giao bài tính ngày tương đối; cổng AI mặc định claude-sonnet-5-6. `make verify`: 412 đơn vị, 295/295 tích hợp.
- Lời giải: 378 mục chữ thô PDF đã chép lại LaTeX từ ảnh trang gốc: `materials/input/solfix/fix1.jsonl`, `fix2.jsonl` (`check_solfix.py 1 2` exit 0: 375 ok, 3 nguồn không có); `SOLFIX-NOTES.md` 21 mục nghi lệch / sai (kho chưa sửa).

Đang dở (queue `.claude/queue.md`, thẻ K-GEOUX*):
- K-GEOUX8 Will: mock v1.01 theo review Dom → Dom xem lại → FE-1…3 code vào `app/web/src/features/s2e4/lego/`.
- K-GEOUX9 Justin: BE-2 bảng kho + `make lego-import` (dùng solfix khi status ok) → BE-3 đọc câu + điều hướng → BE-4 phiên chat → BE-5 lưu vào dạng.
- QC Anna: soát độc lập 38 mục solfix (`solfix/sample-qc.txt`).

Bước tiếp theo: nghiệm thu từng thẻ bằng lệnh "Xong khi" → commit → giao thẻ kế; cuối: FE-4 nối API + e2e, K-GEOUX10 (test e2e ghi cứng ngày 12/2026), quay demo theo TECH §5.4 (AI giả lập, màn ghi rõ) → gửi Harry.
LUÔN `unset GEO_AI_PROVIDER GEO_AI_API_KEY` trước lệnh chạy app (khoá thật có thể nằm trong cấu hình shell; không đọc / in).

Board Harry (`.claude/boards/OWNER.md`): H-01 push dữ liệu đề · H-03 ngưỡng giáo viên kiểm (tạm 3) · H-04 mở rộng kho 3.000 (đề xuất: bổ sung có mục tiêu) · H-05 demo AI thật hay giả lập (mặc định giả lập) · H-06 lưu ảnh đề (mặc định lưu).
Nợ dữ liệu: 866 bài chưa có lời giải (cần AI viết + giáo viên kiểm); 157 chưa đáp án; 6 nhãn Đáy lop11d3; l11d3-69 ý b; 5 đề có ký hiệu toán ngoài $…$; các nợ cũ ở CATEGORY-TREE §12.8.
Rủi ro: chưa gọi AI thật lần nào cho Sonnet 5.6; người gắn nhãn / chép lời giải đều là agent.
