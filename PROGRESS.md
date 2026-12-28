# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 10:0x
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Nền DATA-10K giữ nguyên (mọi dạng ≥ 10 câu, thước đo `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`).

Số (script 28/12): kho 3.466 bài · 5.428 câu · đáp án nguồn 2.998 bài · lời giải nguồn (một chuỗi, chưa tách bước) 2.168 bài · chưa có lời giải 1.298 bài = 685 bài thuộc 114 tệp có dấu hiệu lời giải (378 bài / 73 tệp chắc) + 547 bài AI giải (404 có đáp án nguồn để so) + 66 bài ảnh quét. DATA-10K còn thiếu 4.933 câu.

Quy ước: `artifacts/GEO/materials/input/solutions/README.md` v1.00 (source/ = chép nguồn, ai/ = AI soạn, mỗi bước có sid + origin; không sửa items). Danh sách việc: `solutions/worklist/` (build_worklist.py, make_batch.py).

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL1 (BA) Kane · Sonnet · chép lời giải nguồn 144 bài lô official → solutions/source/official.jsonl (+ NOSOL.jsonl) · ba-kane-sol1.md
- K-GEOSOL2 (BA) Celine · Fable · giải 80 bài đề thi thử đợt b1 (bản đề không kèm đáp án) → solutions/ai/b1.jsonl · ba-celine-sol2.md
- K-GEOSOL3 (QC) Tiara · Sonnet · check_solutions.py (định dạng + so khớp + độ phủ, --verdict-only, --selftest) · qc-tiara-sol3.md

Agent xong thì: chạy `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` (+ --selftest) → đọc REPORT.md (khớp / lệch, độ phủ) → commit → đổi thẻ done → mở đợt kế (inbox SOL-ALL việc con 1–6: chép nguồn lô còn lại + 41 tệp nghi; AI đợt b2…; tách bước 2.168 lời giải cũ; QC soát bài lệch; app hiện nhãn nguồn + báo sai từng phần; mở lại tách đề thi thật).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): b0621f8 (REVIEW-D14 áp 13/13) và các lô d7–d14 trước đó.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.10): H-09 (đã thu hẹp: phần thiếu ~4.300 câu có cho AI tạo bài mới không), H-01, H-03, H-06, H-07, H-08.
Quyết định mới nhất: DECISIONS 28/12 09:49 (SOL-ALL: hướng, định dạng, nguồn lực 1 Fable + 2 Sonnet).
Rủi ro: lời giải AI chưa có giáo viên kiểm (nhãn "AI soạn" bắt buộc); chưa đo token/bài của Fable (đợt b1 để đo); app chưa đọc thư mục solutions/.
