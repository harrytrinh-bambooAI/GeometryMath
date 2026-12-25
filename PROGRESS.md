# PROGRESS · GeometryMath (GEO) · cập nhật 2026-12-25 18:12 (brainstorm phân loại Lego: xong 2 vòng đo + soát độc lập)
Mục tiêu hiện tại: phân loại category kiểu Lego cho giáo viên tạo bài, theo `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.00.
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (chờ H-01). Không agent nào chạy.

Đã xong (25/12, mọi lệnh kiểm phiên chính chạy lại):
- `work/lego/CATEGORY-TREE.md` v1.03: 12 lớp, luật điều hướng, ghép/gỡ, độ khó, Oxyz riêng, band; §11 = số đo + điều chỉnh (thắng các mục trước).
- `work/lego/taxonomy.json` v1.04 (159 node + keyword; luật v1.04 CHƯA cài vào bộ gắn nhãn), `TAG-SCHEMA.md` v1.01.
- Bộ gắn nhãn `work/lego/tools/{tag_input,check_tags,eval_gold,nav_sim}.py`; nhãn máy `materials/input/tags/` 1.170 mục (check_tags exit 0, ví dụ chuẩn 9/9, 2,8 % mục có lớp chưa gắn được).
- Nhãn tay: `materials/input/gold/` 150 mục (Celine, v1.01, có V, G) · `materials/input/gold2/` 100 mục giữ riêng (Helen).
- Độ đúng thật (100 mục giữ riêng): Miền 97,0 · Hành động 90,9 · Hình 88,7 · Đáy 87,9 · Quan hệ 86,4 · Câu hỏi 83,2 · Oxyz 78,4 · Số đo 80,6 · Liên quan đáy 85,7 %.
- `NAV-SIM.md` v1.01: 2,3 lượt hỏi trung bình tới ≤ 5 dạng; ba bậc lùi 54,7 → 70,7 → 82,2 % câu có ≥ 3 bài mẫu.
- `VG-RULES.md` v1.00 (42 luật suy vẽ thêm / hướng giải), `TAG-REPORT.md` v1.01, `REVIEW-LEGO.md` v1.00 (36 lỗi; 8/9 lỗi nặng đã sửa trong tài liệu).

Bước tiếp theo:
1. Bộ gắn nhãn vòng 3: cài luật taxonomy v1.04 + sửa theo lỗi trên gold (150), ĐO trên gold2 (100) — không được sửa theo gold2; mục tiêu ≥ 90 % ở Hình, Đáy, Quan hệ, Câu hỏi, Oxyz. Lớp còn < 90 % → agent đọc đề gắn phần `unsure` + phần lệch.
2. Bảng điểm độ khó riêng cho Oxyz (REVIEW L05); xử lý 27 lỗi vừa / nhẹ.
3. Áp VG-RULES (độ tin cậy cao + vừa) cho toàn kho; phần không suy được → agent đọc lời giải.
4. Soát 6 mục nghi nhãn tay sai (TAG-REPORT §0.2); báo đội input 2 lời giải lạc đề (lop11-042, lop11-189).
5. Sau đó: thiết kế màn điều hướng cho giáo viên (chọn / gõ) theo NAV-SIM.

Board Harry: H-01 (push dữ liệu đề hay giữ cục bộ). Quyết định: .claude/DECISIONS.md (mới nhất 2026-12-25 18:12).
Việc cũ còn treo: 20 câu MINUTES §4 + Q-01/Q-02 TECH-DESIGN; lô sửa 13 LỖI + 165 Major.
Rủi ro: nhãn tay do agent gắn (32/100 mục gold2 ghi không chắc), chưa có giáo viên Toán soát; kho mỏng theo dạng (231/370 dạng chỉ 1–2 bài); bản quyền đề (chỉ dùng nội bộ).
