# PROGRESS · GeometryMath (GEO) · cập nhật 2026-12-26 01:05 (đưa Lego vào app thật: còn BE-5, e2e, test, demo)
Mục tiêu: yêu cầu Harry 25/12 23:02 (`artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.03 §10): UI cho Dom review → app thật có chat ra đề, khớp / tạo mới với AI, đọc ảnh bằng Sonnet, lưu vào dạng, tạo dạng mới → quay demo bằng chính hệ thống. Thêm 26/12: bỏ phông viết tay (đã làm, Dom đã kiểm).
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (H-01). Đã gộp `worktree-mvp-wave0`.

Đã xong (phiên chính chạy lại lệnh kiểm, đã commit; tài liệu ở `artifacts/GEO/work/lego/ux/`):
- FEATURE-CHAT-RA-DE v1.00 (Mia) · TECH-LEGO-UX v1.00 (Ben; §5 cách chạy + quay demo) · mock v1.01 + REVIEW-DOM v1.01 (Duyệt có điều kiện) · REVIEW-FONT v1.00 (Be Vietnam Pro, 134/134 dấu) · TC-LEGO v1.00 (Helen, 65 ca, chưa chạy) · FE-BE-CONTRACT v1.00.
- Backend (Justin): BE-0 seed theo ngày, BE-1 Sonnet 5.6, BE-2 kho V880/V881 + `make lego-import`, BE-3 đọc câu + điều hướng, BE-4 phiên chat V882 `/api/v1/teacher/lego` (commit d65b76b; `make verify` 415 đơn vị, 307/307 tích hợp).
- Frontend (Will): FE-1…3 màn `/gv/soan-de` (`app/web/src/features/s2e4/lego/`), FE-4 phần 1 nối API thật + 19 ca e2e CHƯA CHẠY, K-GEOUX22 (2.000 ký tự, giữ phiên `?p=<id>`, 409, Kiểm tra lại); `make web-build` exit 0, 170 ca.
- Dữ liệu: 378 lời giải chép lại LaTeX (`materials/input/solfix/`, `check_solfix.py 1 2` exit 0), soát mẫu 38 + nhóm nguy cơ 57, vá 8 chỗ; ~283 mục chưa soát độc lập.

Đang dở: K-GEOUX20 (Dev BE) Justin BE-5: V883, save / check, bài trùng, ngưỡng 3 giáo viên, bài lưu không bị lần nạp sau xoá, theo FE-BE-CONTRACT §2. CHƯA commit; khi xong chạy: `cd app && unset GEO_AI_PROVIDER GEO_AI_API_KEY && make up && make verify; make down` → commit.

Bước tiếp theo (theo thứ tự):
1. Nghiệm thu BE-5 → commit.
2. Chạy e2e: `cd app && unset GEO_AI_PROVIDER GEO_AI_API_KEY && make e2e ARGS="--project=api --project=ui-chromium tests/s2e4 tests/s2e3 tests/theme"` (tắt make run / web-dev trước); sửa lỗi lộ ra (giao Will / Justin). Lưu ý: reporter coi mã TC-LEGO-* sai định dạng; ảnh mẫu s2e3 `jpeg()` thiếu SOF → dùng `photo()`.
3. K-GEOUX10: test e2e ghi cứng ngày 12/2026 (s3e2, s5e4/s5e5), thứ bậc tiêu đề, nút Arial.
4. Tester chạy TC-LEGO (ưu tiên Cao trước) → bug → sửa.
5. Quay demo theo TECH §5.4: `app/e2e/demo/lego.demo.ts` (mới), AI GIẢ LẬP ghi rõ trên màn; kịch bản: gõ ví dụ chuẩn → không khớp đủ → Tạo mới với AI → đổi SA = a/2 → Chốt đề → gõ lại ra bài vừa lưu → tải ảnh. Giới hạn giả lập: chỉ tạo chóp đáy tam giác cân / vuông; SA chỉ a/2 ↔ a√3/2; nhãn máy "Cần xem lại". → gửi Harry video + báo cáo Xong · Lỗi · Còn lại.
LUÔN `unset GEO_AI_PROVIDER GEO_AI_API_KEY` trước lệnh chạy app. Chỉ cổng 54329 / 6389; một thư mục dùng cụm tại một thời điểm (không cho hai agent cùng make up / down).

Board Harry (`.claude/boards/OWNER.md`): H-01 push dữ liệu đề · H-03 ngưỡng giáo viên kiểm (tạm 3) · H-04 mở rộng kho 3.000 (mặc định: bổ sung có mục tiêu sau đợt UI) · H-05 demo AI thật hay giả lập (mặc định giả lập) · H-06 lưu ảnh đề (mặc định lưu).
Nợ: 866 bài chưa có lời giải; 157 chưa đáp án; ~283 lời giải chép lại chưa soát độc lập; SOLFIX-NOTES 21 mục nghi lệch / nguồn sai; 6 nhãn Đáy lop11d3; l11d3-69 ý b; "Giao bài" / "Kho chung" mới là thông báo; prompt lego_* chưa đo với AI thật; các màn cũ chưa soát phông mới với máy chủ thật.
