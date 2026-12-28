# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 12:4x
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Nền DATA-10K giữ nguyên (mọi dạng ≥ 10 câu, thước đo `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`).

Số (script 28/12): kho 3.466 bài · 5.428 câu · đáp án nguồn 2.998 bài · lời giải nguồn (một chuỗi, chưa tách bước) 2.168 bài · chưa có lời giải 1.298 bài = 685 bài thuộc 114 tệp có dấu hiệu lời giải (378 bài / 73 tệp chắc) + 547 bài AI giải (404 có đáp án nguồn để so) + 66 bài ảnh quét. DATA-10K còn thiếu 4.933 câu.

Quy ước: `artifacts/GEO/materials/input/solutions/README.md` v1.00 (source/ = chép nguồn, ai/ = AI soạn, mỗi bước có sid + origin; không sửa items). Danh sách việc: `solutions/worklist/` (build_worklist.py, make_batch.py).

Đã có (script 28/12 12:38, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` → 433 dòng, lỗi 0): 233 bài lời giải chép từ tài liệu (official 130 + official2 5, thithu 61, lop 37) + 200 bài AI Fable (b1 80, b2 120; lần giải đầu khớp đáp án đề 193/200 = 96,5 %; ~2 nghìn token/bài). NOSOL (nguồn không có lời giải, chuyển AI): 145 dòng. QC: REVIEW-SOL1 (official), SOL2 (số trang 192 bài + 4 bài AI), SOL3 (đề thi thử: NOSOL sai 1/52, mẫu 20 bài chép nặng 0). PO chốt phần app: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91, story SOL-S1…S6).

Harry 28/12 (AskUserQuestion, trả lời trước 12:38): CHẠY HẾT bài chưa có lời giải (1 Fable + 2 Sonnet cùng lúc); KHÔNG tách bước 2.168 lời giải cũ trong đợt này. Mỗi lần giao thêm agent hook context-guard có thể đòi hỏi lại: đã có xác nhận này trong DECISIONS.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL12 (BA) Celine · Fable · giải 120 bài đợt b3 → solutions/ai/b3.jsonl · ba-celine-sol12.md
- K-GEOSOL13 (BA) Kane · Sonnet · xét 41 tệp nghi (307 bài) + bài thanhhoa2 → source/lop2.jsonl, thithu2.jsonl, FILE-VERDICT-lot4.md · ba-kane-sol13.md
- K-GEOSOL14 (QC) Tiara · Sonnet · soát đợt 3 (83 NOSOL + 30 bài chép) → REVIEW-SOL4.md · qc-tiara-sol14.md
Chờ ghế BA: K-GEOSOL5 story Dev-Ready SOL-S1…S3 (Kane). Thẻ K-GEOSOL1–4, 6–8, 10, 11 đã nghiệm thu (bình luận trên thẻ) nhưng còn [running] trong queue (LESSONS L-03; chờ Harry chỉ cách đóng).

Agent xong thì: chạy check_solutions → commit → việc kế:
1. AI: `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b4 120 <các lô còn>` (ai.jsonl còn 227 bài sau b3; hết bài có đáp án thì thêm `--no-answer-ok`); rồi cắt đợt từ NOSOL.jsonl (145 + đợt 4) + worklist/scan.jsonl (66) + thin.jsonl (9) — make_batch chưa đọc các nguồn này, cần thêm tham số.
2. Gỡ dòng NOSOL cũ của `thithu-2025-thanhhoa2-p7-phanicau11` sau khi Kane chép xong; áp các vá `nosol` của REVIEW-SOL4.
3. QC soát đợt 4 của Kane; QC soát mẫu lời giải AI (bước có đúng, có nhảy cóc) + bài lệch: haugiang1-ds2, t4-td4-ds2/ds3/tln3, thaibinh-ds1/tln1.
4. K-GEOSOL5 → Dev BE/FE (nạp solutions/ vào app, thẻ nguồn, báo sai từng phần). Inbox SOL-ALL việc con 3–11.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): b0621f8 (REVIEW-D14 áp 13/13) và các lô d7–d14 trước đó.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.11): H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09 (đã thu hẹp), H-01, H-03, H-06, H-07, H-08.
Quyết định mới nhất: DECISIONS 28/12 09:49 (SOL-ALL: hướng, định dạng, nguồn lực 1 Fable + 2 Sonnet).
Rủi ro: lời giải AI chưa có giáo viên kiểm (nhãn "AI soạn" bắt buộc); chưa đo token/bài của Fable (đợt b1 để đo); app chưa đọc thư mục solutions/.
