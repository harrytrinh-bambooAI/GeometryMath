# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 13:1x
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 ~12:38: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (còn thiếu 4.933 câu; H-09).

Số (script 28/12 13:00, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` → 566 dòng, lỗi 0, khop-lan-dau 300/312):
- 566 bài đã có lời giải từng bước có nhãn nguồn = 246 chép từ tài liệu (solutions/source/: official 130, official2 5, thithu 61, thithu2 1, lop 37, lop2 10, lop3 2) + 320 AI Fable (solutions/ai/: b1 80, b2 120, b3 120).
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 621 bài chờ AI giải sau b4 (344 có đáp án đề). NOSOL (nguồn không có lời giải): 439 dòng.
- Chép nguồn ĐÃ HẾT danh sách. QC: REVIEW-SOL1…SOL5 (chép nguồn), REVIEW-AI1 (bước AI: mẫu 40 bài nặng 0, vừa 0).
- Chi phí đo: Fable ~1,8–2,5 nghìn token/bài (200–250 nghìn/đợt 120 bài).

Quy ước + công cụ (đều trong `artifacts/GEO/materials/input/solutions/`): README.md v1.03 · check_solutions.py v1.02 (--selftest 64/64, --verdict-only) · check_pages.py · worklist/make_batch.py v1.01 · fix/REVIEW-*.jsonl (vá; AI1 6 dòng CHƯA áp).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91) + `SOL-STORIES.md` v1.00 (S1…S3, 30 AC) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL19 (BA) Celine · Fable · b4 120 bài → solutions/ai/b4.jsonl · ba-celine-sol19.md
- K-GEOSOL23 (BA) Kane · Sonnet · áp vá đề oxyzd3 (solfix/REVIEW-OXD3.jsonl, 36 dòng / 18 bài) + gõ lại 5 bài nghi (thithu3-101, -26, -74, l11d3-122, l11d14-13) + vá đáp án 7 bài PO-92 → items/, solfix/apply_review.py · ba-kane-sol23.md
Xong 13:0x–13:1x (đã commit): K-GEOSOL20 REVIEW-AI2 (b3: mẫu 30 nặng 0, vừa 0), K-GEOSOL21 REVIEW-OXD3 (81 bài: nặng 14), K-GEOSOL22 SOL-EXCEPTIONS-PO v1.00 (PO-92…98 TẠM).
Sau K-GEOSOL23: phiên chính làm inbox việc con 19 (rút lời giải AI của bài bị đổi đề khỏi ai/b3.jsonl để giải lại ở b5; l11d5-33/34 → NOSOL), rồi giao QC đối ảnh độc lập các bài Kane gõ lại.

Vòng lặp khi một đợt AI xong (làm tới khi make_batch báo còn 0):
1. `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` (lỗi 0) → `git add solutions/ai/b<N>.jsonl` → commit.
2. `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b<N+1> 120 ALL --pool-all` (hết bài có đáp án thì thêm `--no-answer-ok`).
3. `queue.py … add K-GEOSOL<n> …` + `--agent Celine set … running` (check: `cd <worktree> && python3 …check_solutions.py`) → Agent `(BA) Celine`, model fable, brief như K-GEOSOL19 (đổi số đợt, tệp, thành phần lô).
4. Mỗi 2 đợt: (QC) Helen soát bài có cờ / first_final / lệch + 40 mẫu (brief như K-GEOSOL16) → REVIEW-AI<k>.md.
Việc Sonnet kế tiếp khi trống chỗ: inbox SOL-ALL việc con 17 (áp vá bước REVIEW-AI1 + AI2), 20 (check_input cảnh báo TL có đáp án Đ/S, LESSONS L-04), 21 (QC tính lại oxd5-28, thaibinh-ds1; AI soạn ý d l11d4-15).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → 5864a4e (SOL-ALL: quy ước, 3 đợt AI, 4 đợt chép nguồn, 6 lượt soát, story app).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa), H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 12:39 (Harry: chạy hết bài chưa có lời giải).
Rủi ro: lời giải AI mới soát mẫu 40/200 (bài dài ít); ~12 bài nghi đáp án đề sai chờ giáo viên; lô oxyzd3 có đề bị cắt; app chưa đọc solutions/.
