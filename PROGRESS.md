# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 08:30
Mục tiêu hiện tại: DATA-10K — mọi dạng đề có ≥ 10 câu hỏi; tổng để số thật, không làm tròn (Harry 28/12 02:46–02:5x). Thước đo: `python3 artifacts/GEO/work/lego/tools/coverage_dang.py` (v1.01, danh mục cố định `artifacts/GEO/work/lego/DANG-BASE.jsonl` 814 dạng; dạng mới vào danh mục khi ≥ 3 câu).

Số (script, 28/12 08:28): 3.251 bài · 5.160 câu · có đáp án 2.808 bài · 816 dạng trong danh mục · còn thiếu 5.176 câu (mốc đầu 5.326).
Hiệu quả: đề trường + 2 tệp đề thử gần cạn dạng thiếu (lô d9 26 bài, d10 4 bài; ~8.000 token/câu lấp). Harry chọn: tách tiếp nguồn chuyên đề.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01):
- d1d916c coverage_dang.py + GAP-DANG.jsonl + chia 85 tệp chưa tách (data10k/BATCH1-*.txt).
- e954edf Kane lop11d8 64 bài (chưa soát); DANG-BASE.
- 8d6ccd3 Celine lop11d7 100 bài / 185 câu (chưa soát; ~40 mục từ ảnh quét).
- Trước đó: bộ demo 3 video + FEATURE-GUIDE + BUG-LEGO-29/30 (0b48b90, a346315).

Đã commit thêm: e2890e1 Kane lop11d9 · c0eeb81 Celine lop11d10 + REVIEW-D7 (Helen) + NOANS-R1 (Tiara, áp 70/70 dòng vá đáp án).
Đang chạy: K-GEODATA27 Kane sửa 18 lỗi REVIEW-D7 + lô lop11d11 nguồn chuyên đề.
Cách tách (DECISIONS 28/12 03:00): lọc dạng trước khi gõ; ≤ 12 tệp/lượt; đáp án/lời giải chỉ chép nguyên văn nguồn.

Bước tiếp theo: khi mỗi agent xong → chạy check_input + check_tags + coverage_dang → commit → giao lượt kế; lỗi QC → BA sửa. Nguồn còn: phần chưa tách của 256 tệp đã dùng; 39 tệp oxyz chưa tách (Oxyz gần đủ, ưu tiên thấp).
Chờ Harry (.claude/boards/OWNER.md): H-09 (đề thật hay bù bài AI tạo cho dạng hiếm; mặc định: tiếp đề thật), H-01, H-03, H-06, H-07, H-08.
Còn từ bộ demo: Harry nghe lời đọc 3 video; Tester bấm lại BUG-LEGO-29/30 trên app thật.
Rủi ro: chi phí ~5.000 token / câu lấp được; nhiều dạng hiếm có thể không đủ 10 câu đề thật.
