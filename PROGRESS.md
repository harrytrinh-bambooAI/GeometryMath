# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 12:5x
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Nền DATA-10K giữ nguyên (mọi dạng ≥ 10 câu, thước đo `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`).

Số (script 28/12): kho 3.466 bài · 5.428 câu · đáp án nguồn 2.998 bài · lời giải nguồn (một chuỗi, chưa tách bước) 2.168 bài · chưa có lời giải 1.298 bài = 685 bài thuộc 114 tệp có dấu hiệu lời giải (378 bài / 73 tệp chắc) + 547 bài AI giải (404 có đáp án nguồn để so) + 66 bài ảnh quét. DATA-10K còn thiếu 4.933 câu.

Quy ước: `artifacts/GEO/materials/input/solutions/README.md` v1.00 (source/ = chép nguồn, ai/ = AI soạn, mỗi bước có sid + origin; không sửa items). Danh sách việc: `solutions/worklist/` (build_worklist.py, make_batch.py).

Đã có (script 28/12 12:53, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` lỗi 0): 244 bài lời giải chép từ tài liệu (official 130 + official2 5, thithu 61 + thithu2 1, lop 37, lop2 10; số 259 báo lúc 12:47 là SAI vì cộng nhầm 15 dòng b3 đang ghi) + 200 bài AI Fable đã nghiệm thu (b1 80, b2 120; lần giải đầu khớp đáp án đề 193/200) + b3 đang ghi. NOSOL (nguồn không có lời giải, chuyển AI): 441. Việc chép nguồn ĐÃ HẾT danh sách (còn 2 bài sót: l11d4-15, lop11-046). QC: REVIEW-SOL1…SOL5 (đợt 2–4: NOSOL sai 1/52, 1/83, 0 tệp/41). App: SOL-PROVENANCE-PO v1.00 (PO-86…91) + SOL-STORIES v1.00 (S1…S3, 30 AC) — CHƯA code, chờ H-11.

Harry 28/12 (~12:38): CHẠY HẾT bài chưa có lời giải (1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Code app là phạm vi MỚI → hỏi H-11 trước khi giao Dev.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL12 (BA) Celine · Fable · b3 120 bài → solutions/ai/b3.jsonl · ba-celine-sol12.md
- K-GEOSOL16 (QC) Helen · Sonnet · soát lời giải AI b1 + b2 (9 bắt buộc + 40 mẫu) → REVIEW-AI1.md + fix/REVIEW-AI1.jsonl · qc-helen-sol16.md
- K-GEOSOL17 (QC) Tiara · Sonnet · check_solutions v1.02 (steps rỗng có cờ, khớp lần đầu, độ phủ + NOSOL) · qc-tiara-sol17.md

Agent xong thì: chạy check_solutions → commit → việc kế:
1. AI b4…: `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b4 120 ALL --pool-all` (ưu tiên bài có đáp án; hết thì thêm `--no-answer-ok`); còn 743 bài sau b3 (464 có đáp án) → 6–7 đợt, mỗi đợt giao (BA) Celine model fable, brief như K-GEOSOL12.
2. Kane (sau khi K-GEOSOL17 xong): chép 2 bài sót (l11d4-15 ý a–c + cờ nguon-giai-mot-phan, tr.33–34; lop11-046 câu 31 tr.12 Lê Hồng Phong) rồi phiên chính gỡ 2 dòng NOSOL.
3. PO Mia: 3 câu hỏi của BA trong SOL-STORIES §Hỏi PO + các bài nguồn tự sai (inbox việc con 13).
4. Sau REVIEW-AI1: giao người soạn sửa bước lỗi (vá chưa áp); QC soát b3+.
5. H-11 trả lời → QC viết TC → Dev BE/FE theo SOL-STORIES (mỗi story một worktree).
Thẻ đã nghiệm thu còn [running] trong queue: K-GEOSOL1–8, 10 (LESSONS L-03; chờ Harry chỉ cách đóng); 11, 13, 14, 15 đã done.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): b0621f8 (REVIEW-D14 áp 13/13) và các lô d7–d14 trước đó.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.12): H-11 (code phần app: S1 / S1–S3 / chưa), H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09 (đã thu hẹp), H-01, H-03, H-06, H-07, H-08.
Quyết định mới nhất: DECISIONS 28/12 09:49 (SOL-ALL: hướng, định dạng, nguồn lực 1 Fable + 2 Sonnet).
Rủi ro: lời giải AI chưa có giáo viên kiểm (nhãn "AI soạn" bắt buộc); chưa đo token/bài của Fable (đợt b1 để đo); app chưa đọc thư mục solutions/.
