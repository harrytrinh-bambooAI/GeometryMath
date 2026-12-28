# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 10:1x
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Nền DATA-10K giữ nguyên (mọi dạng ≥ 10 câu, thước đo `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`).

Số (script 28/12): kho 3.466 bài · 5.428 câu · đáp án nguồn 2.998 bài · lời giải nguồn (một chuỗi, chưa tách bước) 2.168 bài · chưa có lời giải 1.298 bài = 685 bài thuộc 114 tệp có dấu hiệu lời giải (378 bài / 73 tệp chắc) + 547 bài AI giải (404 có đáp án nguồn để so) + 66 bài ảnh quét. DATA-10K còn thiếu 4.933 câu.

Quy ước: `artifacts/GEO/materials/input/solutions/README.md` v1.00 (source/ = chép nguồn, ai/ = AI soạn, mỗi bước có sid + origin; không sửa items). Danh sách việc: `solutions/worklist/` (build_worklist.py, make_batch.py).

Đã có (script 28/12 10:1x, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` lỗi 0): lời giải nguồn tách bước 130 bài official (+14 NOSOL) · AI Fable 80 bài b1 (lần đầu khớp đáp án đề 77/80; 2 bài có first_final; đo 2,5 nghìn token/bài). PO chốt phần app: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91, story SOL-S1…S6).

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL6 (BA) Kane · Sonnet · chép lời giải nguồn 114 bài đề thi thử → solutions/source/thithu.jsonl · ba-kane-sol6.md
- K-GEOSOL7 (QC) Tiara · Sonnet · soát độc lập lô official 63 mục → REVIEW-SOL1.md + solutions/fix/REVIEW-SOL1.jsonl · qc-tiara-sol7.md
- K-GEOSOL8 (BA) Celine · Fable · giải 120 bài đợt b2 → solutions/ai/b2.jsonl · ba-celine-sol8.md
Chờ ghế BA: K-GEOSOL5 story Dev-Ready SOL-S1…S3 (Kane, sau các đợt chép). Thẻ K-GEOSOL1–4 đã nghiệm thu nhưng còn [running] trong queue (LESSONS L-03).

Agent xong thì: chạy check_solutions (+ --selftest) → commit → mở đợt kế: AI b3… (`python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b3 120 thithu4,thithu3,official,…`; hết bài có đáp án thì thêm `--no-answer-ok`; rồi NOSOL + 66 bài ảnh quét + 9 thin); chép nguồn 120 bài tệp chắc còn lại (lop11d4, lop11d3, lop11c7…) + 41 tệp nghi (307 bài); áp tệp vá của QC; inbox SOL-ALL việc con 3–9.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): b0621f8 (REVIEW-D14 áp 13/13) và các lô d7–d14 trước đó.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.11): H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09 (đã thu hẹp), H-01, H-03, H-06, H-07, H-08.
Quyết định mới nhất: DECISIONS 28/12 09:49 (SOL-ALL: hướng, định dạng, nguồn lực 1 Fable + 2 Sonnet).
Rủi ro: lời giải AI chưa có giáo viên kiểm (nhãn "AI soạn" bắt buộc); chưa đo token/bài của Fable (đợt b1 để đo); app chưa đọc thư mục solutions/.
