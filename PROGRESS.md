# PROGRESS · GeometryMath (GEO) · cập nhật 25/12/2026 17:52 (brainstorm bản 1, đang đo trên kho đề)
Mục tiêu hiện tại: phân loại category kiểu Lego cho giáo viên tạo bài (đơn vị = 1 bài / 1 câu hỏi) theo `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.00.

Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (chờ H-01).

Đã xong:
- Input đề thật chốt: 1.170 mục / ~1.715 câu hỏi (commit dd1a8cf).
- Brainstorm bản 1 (commit 3e328c2, 18ed4c1): `artifacts/GEO/work/lego/CATEGORY-TREE.md` v1.00 (12 lớp, luật điều hướng, luật ghép/gỡ, độ khó, Oxyz riêng, band), `taxonomy.json` v1.00 (154 node + keyword, nguồn duy nhất), `TAG-SCHEMA.md` v1.00, `materials/input/gold/sample_ids.txt` (150 mục).

Đang dở (2 agent Sonnet, giao 17:55, ngân sách 90 phút):
- K-GEOCAT1 · (BA) Kane: tools/{tag_input,check_tags,nav_sim}.py, tags/<lô>.jsonl, TAG-REPORT.md, NAV-SIM.md. Tiến độ: `.claude/progress/ba-kane-cat1.md` (repo chính). Kiểm: `python3 artifacts/GEO/work/lego/tools/check_tags.py`.
- K-GEOCAT2 · (BA) Celine: gold/gold.jsonl (150 nhãn tay, có V/G), check_gold.py, GOLD-NOTES.md. Tiến độ: `.claude/progress/ba-celine-cat2.md`. Kiểm: `python3 artifacts/GEO/materials/input/gold/check_gold.py`.
- Agent KHÔNG commit; phiên chính chạy lại lệnh kiểm rồi commit.

Bước tiếp theo:
1. Nghiệm thu K-GEOCAT1, 2 (chạy lại 2 lệnh kiểm) → commit.
2. So nhãn máy với nhãn tay 150 mục (độ đúng từng lớp) → CATEGORY-TREE + taxonomy v1.01: chỉnh node theo TAG-REPORT, GOLD-NOTES, NAV-SIM; điền số đo §9.
3. Gắn V, G cho toàn kho (bảng luật từ GOLD-NOTES + agent đọc lời giải); soát độc lập (QC) trên diff + tiêu chí.
4. Sau đó: thiết kế luồng điều hướng cho giáo viên (màn chọn / gõ) dựa trên NAV-SIM.

Inbox còn: xem .claude/inbox.md (không có mục mới cho việc này). Board Harry: H-01 (push dữ liệu đề hay giữ cục bộ).
Quyết định: .claude/DECISIONS.md (mới nhất 25/12 17:50: brainstorm bản 1 — 12 lớp, dạng đề = (H, D, Q) × C).
Việc cũ còn treo: 20 câu MINUTES §4 + Q-01/Q-02 TECH-DESIGN; lô sửa 13 LỖI + 165 Major.
Rủi ro: keyword có thể phủ thấp ở lớp Q, E, P (đo ở K-GEOCAT1); nhãn tay do agent gắn, chưa có giáo viên thật soát; bản quyền đề (chỉ dùng nội bộ).
