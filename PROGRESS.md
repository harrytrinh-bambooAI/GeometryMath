# PROGRESS · GeometryMath (GEO) · cập nhật 25/12/2026 18:39 (phân loại Lego: vòng 3 xong, đang chạy "hai người gắn")
Mục tiêu hiện tại: phân loại category kiểu Lego + cấu trúc biến thiên + lời giải đi kèm, theo `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.02 (§8, §9 là bổ sung của Harry tối 25/12). Mục tiêu độ đúng nhãn 90–95 %.
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (H-01).

Đã xong (mọi lệnh kiểm phiên chính chạy lại):
- Thiết kế: `work/lego/CATEGORY-TREE.md` v1.06 (§11 số đo, §12 theo bổ sung của Harry — thắng mục trước), `taxonomy.json` v1.05 (159 node, 27 tín hiệu), `TAG-SCHEMA.md` v1.02.
- Kho: 1.472 mục (đợt 3 +302, lô thithu3 / lop11d3 / oxyzd3, CHƯA có đáp án + lời giải); check_input exit 0. Lời giải kho cũ: 647 / 1.170 có, 397 ≥ 300 ký tự.
- Nhãn máy 1.472 mục (check_tags exit 0, ví dụ chuẩn 9/9). Đo trên gold3 (100 mục giữ riêng): Miền 98,0 · Hình 95,9 · Quan hệ 95,6 · Hành động 95,1 · Số đo 94,4 · Đáy 94,1 | chưa đạt: Câu hỏi 86,8 · Dữ kiện thêm 83,3 · Oxyz 81,6 · Liên quan đáy 74,4 %.
- Công cụ `work/lego/tools/`: tag_input, check_tags, eval_gold (--gold gold|gold2|gold3), nav_sim, parse_query (--eval QUERY-SET.jsonl: 55 % độc lập, 75 % sau sửa), build_signals, build_chain. Tài liệu: NAV-SIM v1.02, TAG-REPORT v1.02, CHAIN v1.00, VG-RULES v1.00, REVIEW-LEGO v1.01 (46 lỗi luật; 8 nặng đã sửa).
- Nhãn tay: gold (150, Celine), gold2 (100, Helen), gold3 (100, Helen, chỉ để đo).

Đang chạy (giao ~18:40, Sonnet, H-02 Harry đã duyệt):
- K-GEOCAT9 (QC) Anna lô 1 · K-GEOCAT10 (QC) Tiara lô 2 · K-GEOCAT11 (QC) Jennie lô 3: đọc đề gắn 4 lớp (C, E, O, P) + đánh giá lời giải (`sol`), mỗi lô 234 mục → `materials/input/read/read<n>.jsonl`. Kiểm: `python3 artifacts/GEO/materials/input/read/check_read.py <n>`. Tiến độ: `.claude/progress/qc-{anna-cat9,tiara-cat10,jennie-cat11}.md`.
- K-GEOCAT12 (BA) Celine: chép đáp án + lời giải từ tệp gốc cho 302 mục đợt 3.

Bước tiếp theo:
1. Nghiệm thu 3 lô đọc → đo người đọc trên gold3 (100 id gold3 nằm trong lô 1–3) → so máy ↔ người đọc: trùng thì nhận, lệch thì phân xử (QC Helen) → viết `merge_labels.py`, ra nhãn chốt `materials/input/final/`.
2. Số đợt thử tốt → chạy lô 4, 5 (read/batch4, batch5) + 302 mục đợt 3.
3. DEMO (Harry yêu cầu, làm cuối): trang tương tác một tệp (chọn / gõ → hỏi tầng kế → gợi ý đề ba bậc lùi → ghép câu theo CHAIN → nhãn nguồn lời giải) + quay video màn hình headless; giao (Dev FE) khi nhãn chốt.
4. Còn nợ: máy tính thử "giá trị thay được + kết quả đẹp"; độ khó Oxyz; 10 + 27 lỗi luật vừa / nhẹ; bộ câu gõ tự do mới để đo lại.

Board Harry (.claude/boards/OWNER.md): H-01 (push dữ liệu đề), H-03 (ngưỡng số giáo viên kiểm lời giải, tạm 3). Quyết định: .claude/DECISIONS.md.
Rủi ro: nhãn tay và người đọc đều là agent, chưa có giáo viên Toán soát; đợt 3 gõ lại từ ảnh chưa soát độc lập; bản quyền đề (nội bộ).
