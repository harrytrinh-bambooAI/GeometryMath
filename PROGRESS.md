# PROGRESS · GeometryMath (GEO) · cập nhật 2026-12-25 18:50 (phân loại Lego: NHÃN CHỐT xong, đang làm demo)
Mục tiêu hiện tại: phân loại category kiểu Lego + cấu trúc biến thiên + lời giải đi kèm, theo `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.02. Việc cuối Harry yêu cầu: quay demo tương tác.
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (H-01).

Đã xong (phiên chính chạy lại mọi lệnh kiểm):
- Thiết kế `work/lego/CATEGORY-TREE.md` v1.08 (§11, §12 thắng mục trước; §12.8 = nhãn chốt), `taxonomy.json` v1.05, `TAG-SCHEMA.md` v1.02.
- Kho 1.472 mục (check_input exit 0). Nhãn máy `materials/input/tags/`; nhãn người đọc 6 lô `materials/input/read/read1..6.jsonl` (check_read exit 0 cả 6).
- NHÃN CHỐT `materials/input/final/<lô>.jsonl`: `python3 artifacts/GEO/work/lego/tools/merge_labels.py --eval gold3` exit 0; khớp gold3: Miền 98,0 · Hình 95,9 · Đáy 94,1 · Quan hệ 95,6 · Số đo 94,4 · Hành động 95,1 · Dữ kiện thêm 95,8 · Câu hỏi 99,1 · Oxyz 92,1 · Liên quan đáy 97,4 %.
- Nguồn lời giải: 594 mục có lời giải đề gốc, 878 cần lời giải AI (sẽ đổi sau khi chép lời giải đợt 3).

Đang chạy:
- K-GEOCAT12 (BA) Celine: chép đáp án + lời giải từ tệp gốc cho 302 mục đợt 3 (48/302 lúc 18:45). Xong → chạy lại check_input + merge_labels.
- K-GEOCAT16 (Dev FE) Will (Opus): `work/lego/demo/` trang demo tương tác + video mp4. Kiểm: `cd artifacts/GEO/work/lego/demo && node record.mjs`. Tiến độ `.claude/progress/fe-will-cat16.md`.

Bước tiếp theo:
1. Nghiệm thu demo (chạy lại record.mjs, xem khung hình video) → gửi Harry đường dẫn mp4 + index.html.
2. Nghiệm thu K-GEOCAT12 → chạy lại merge_labels, commit.
3. Chạy lại nav_sim trên `final/` (nav_sim hiện đọc tags/) → NAV-SIM v1.03.
4. Nợ: máy tính thử "giá trị thay được + kết quả đẹp"; độ khó Oxyz; 37 lỗi luật vừa / nhẹ (REVIEW-LEGO v1.01); 14 mục đợt 3 đề gõ lỗi; 18 lời giải lạc đề; 7 đáp án kho nghi sai (CATEGORY-TREE §12.8); bộ câu gõ tự do mới (hiện 55 % độc lập).

Board Harry (.claude/boards/OWNER.md): H-01 (push dữ liệu đề), H-03 (ngưỡng số giáo viên kiểm lời giải, tạm 3). Quyết định: .claude/DECISIONS.md.
Rủi ro: mọi người gắn nhãn đều là agent, chưa có giáo viên Toán soát; đợt 3 gõ lại từ ảnh chưa soát; bản quyền đề (nội bộ).
