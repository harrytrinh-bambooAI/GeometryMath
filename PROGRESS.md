# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 13:35
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 ~12:38: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (còn thiếu 4.933 câu; H-09).

Số (script 28/12 13:32, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` → 793 dòng, lỗi 0; `check_input.py` v1.10 lỗi 0, cảnh báo nghi-sai-dang 0):
- 793 bài đã có lời giải từng bước có nhãn nguồn = 242 chép từ tài liệu (solutions/source/) + 551 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120). 13 lời giải đã rút sang solutions/retired/ (9 AI b3 dựa trên đề gõ lệch → đang giải lại; 4 lời giải nguồn sai / không trả lời câu hỏi → về NOSOL).
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120. Sau khi vá đáp án in sai theo PO-92 (11 bài), số của check_solutions cao hơn và không còn độc lập cho các bài đó.
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 503 bài chờ AI giải sau b5 (226 có đáp án đề). NOSOL: 443 dòng.
- QC: REVIEW-SOL1…SOL5 (chép nguồn), REVIEW-AI1/AI2/AI3 (bước AI b1–b4: mẫu 100 bài nặng 0, vừa 0), REVIEW-OXD3 + WARN1 + L11D3TL + FIX1 (đề gõ lệch bản in ở lô oxyzd3, lop11d3, thithu3: 46 bài đã vá qua 3 đợt), SOL-EXCEPTIONS-PO v1.00 (PO-92…98 TẠM).
- Chi phí đo: Fable ~1,7–2,1 nghìn token/bài (b3 248, b4 231, b5 206 nghìn).

Quy ước + công cụ (đều trong `artifacts/GEO/materials/input/solutions/`): README.md v1.03 · check_solutions.py v1.02 (--selftest 64/64, --verdict-only) · check_pages.py · worklist/make_batch.py v1.01 · fix/REVIEW-*.jsonl (vá; AI1 6 dòng CHƯA áp).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91) + `SOL-STORIES.md` v1.00 (S1…S3, 30 AC) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL32 (BA) Celine · Fable · đợt giải lại: 9 bài (worklist/ai-redo1.blind.jsonl → ai/redo1.jsonl) + áp 12 dòng vá bước (worklist/stepfix-r1.jsonl) + ý d l11d4-15 (source/lop3.jsonl) · ba-celine-sol32.md
- K-GEOSOL33 (QC) Helen · Sonnet · soát b5: 8 bài có cờ + 24 bài có hình (đối với hình thật trên trang nguồn) → REVIEW-AI4H.md + fix/REVIEW-AI4H.jsonl · qc-helen-sol33.md
- K-GEOSOL34 (QC) Tiara · Sonnet · soát b5 mẫu 30 bài → REVIEW-AI4M.md + fix/REVIEW-AI4M.jsonl · qc-tiara-sol34.md
Khi K-GEOSOL32 xong: check + commit → cắt b6 (`make_batch.py b6 120 ALL --pool-all`) → giao Celine (brief như K-GEOSOL27: bài có hình không kèm tệp → cờ can-hinh nếu phải nhìn hình).
Việc Sonnet khi trống chỗ: BA Kane áp vá kho theo REVIEW-AI4H (nếu có); vá source_label 22 bài lop11d3 (nhẹ).

Vòng lặp khi một đợt AI xong (làm tới khi make_batch báo còn 0):
1. `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` (lỗi 0) → `git add solutions/ai/b<N>.jsonl` → commit.
2. `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b<N+1> 120 ALL --pool-all` (hết bài có đáp án thì thêm `--no-answer-ok`; script loại vĩnh viễn id đã từng cắt → bài rút để giải lại phải lập danh sách tay).
3. `queue.py … add K-GEOSOL<n> …` + `--agent Celine set … running` (check: `cd <worktree> && python3 …check_solutions.py`) → Agent `(BA) Celine`, model fable, brief như K-GEOSOL19 (đổi số đợt, tệp, thành phần lô).
4. Mỗi 2 đợt: (QC) Helen soát bài có cờ / first_final / lệch + 40 mẫu (brief như K-GEOSOL16) → REVIEW-AI<k>.md.
Việc Sonnet kế tiếp khi trống chỗ: inbox SOL-ALL việc con 17 (áp vá bước REVIEW-AI1 + AI2), 20 (check_input cảnh báo TL có đáp án Đ/S, LESSONS L-04), 21 (QC tính lại oxd5-28, thaibinh-ds1; AI soạn ý d l11d4-15).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → 07f3572 (SOL-ALL: quy ước, 3 đợt AI, 4 đợt chép nguồn, 6 lượt soát, story app).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa), H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 12:39 (Harry: chạy hết bài chưa có lời giải).
Rủi ro: lời giải AI mới soát mẫu 40/200 (bài dài ít); ~12 bài nghi đáp án đề sai chờ giáo viên; lô oxyzd3 có đề bị cắt; app chưa đọc solutions/.
