# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 13:43
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 ~12:38: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (còn thiếu 4.933 câu; H-09).

Số (script 28/12 13:42, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` → 802 dòng, lỗi 0; `check_input.py` v1.10 lỗi 0, cảnh báo nghi-sai-dang 0):
- 802 bài đã có lời giải từng bước có nhãn nguồn = 242 chép từ tài liệu (solutions/source/; riêng l11d4-15 ý d do AI soạn) + 560 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, redo1 9). 13 lời giải cũ lưu ở solutions/retired/.
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8. 15 bài đáp án in sai đã đổi theo QC (PO-92, solfix/REVIEW-PO92.jsonl) nên số của check_solutions cao hơn và không còn độc lập cho các bài đó.
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 385 bài chờ AI giải sau b6 (108 có đáp án đề; b7 trở đi phải thêm `--no-answer-ok`). NOSOL: 443 dòng.
- QC: REVIEW-SOL1…SOL5 (chép nguồn), REVIEW-AI1/AI2/AI3 (bước AI b1–b4: mẫu 100 bài nặng 0, vừa 0), REVIEW-OXD3 + WARN1 + L11D3TL + FIX1 (đề gõ lệch bản in ở lô oxyzd3, lop11d3, thithu3: 46 bài đã vá qua 3 đợt), SOL-EXCEPTIONS-PO v1.00 (PO-92…98 TẠM).
- Chi phí đo: Fable ~1,7–2,1 nghìn token/bài (b3 248, b4 231, b5 206 nghìn).

Quy ước + công cụ (đều trong `artifacts/GEO/materials/input/solutions/`): README.md v1.03 · check_solutions.py v1.02 (--selftest 64/64, --verdict-only) · check_pages.py · worklist/make_batch.py v1.01 · fix/REVIEW-*.jsonl (vá; AI1 6 dòng CHƯA áp).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91) + `SOL-STORIES.md` v1.00 (S1…S3, 30 AC) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL35 (BA) Celine · Fable · b6 120 bài (107 TN Oxyz lô oxyzd5, 12 bài oxyzd3, 1 lop11d3; 14 bài có hình không kèm tệp) → solutions/ai/b6.jsonl · ba-celine-sol35.md
- K-GEOSOL36 (BA) Kane · Sonnet · vá kho đợt bốn: dữ kiện trên hình l11d7-29 + oxd3-6, đáp án oxd3-55 (PO-92), source_label 22 bài lop11d3 → solfix/REVIEW-FIX5.jsonl · ba-kane-sol36.md
Xong 13:3x–13:4x (đã commit): b5 (07f3572), đợt giải lại + 12 dòng vá bước + ý d l11d4-15 (36336d2), REVIEW-AI4M (b5 mẫu 30: nặng 0), REVIEW-AI4H (24/24 bài có hình khớp hình thật; 4 khoá in sai đã vá).
Khi b6 xong: check + commit → b7 (`make_batch.py b7 120 ALL --pool-all --no-answer-ok`) → giao Celine; QC soát b6 + redo1 (bài có cờ, bài có hình đối hình thật, mẫu 30) như K-GEOSOL33/34. Sau K-GEOSOL36: nếu oxd3-6 có thêm dữ kiện thì AI giải nốt ý d (đợt vá bước kế, kèm 4 dòng nhẹ fix/REVIEW-AI4M + AI4H).

Vòng lặp khi một đợt AI xong (làm tới khi make_batch báo còn 0):
1. `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` (lỗi 0) → `git add solutions/ai/b<N>.jsonl` → commit.
2. `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b<N+1> 120 ALL --pool-all` (hết bài có đáp án thì thêm `--no-answer-ok`; script loại vĩnh viễn id đã từng cắt → bài rút để giải lại phải lập danh sách tay).
3. `queue.py … add K-GEOSOL<n> …` + `--agent Celine set … running` (check: `cd <worktree> && python3 …check_solutions.py`) → Agent `(BA) Celine`, model fable, brief như K-GEOSOL19 (đổi số đợt, tệp, thành phần lô).
4. Mỗi 2 đợt: (QC) Helen soát bài có cờ / first_final / lệch + 40 mẫu (brief như K-GEOSOL16) → REVIEW-AI<k>.md.
Việc Sonnet kế tiếp khi trống chỗ: inbox SOL-ALL việc con 17 (áp vá bước REVIEW-AI1 + AI2), 20 (check_input cảnh báo TL có đáp án Đ/S, LESSONS L-04), 21 (QC tính lại oxd5-28, thaibinh-ds1; AI soạn ý d l11d4-15).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → 36336d2 (SOL-ALL: quy ước, 3 đợt AI, 4 đợt chép nguồn, 6 lượt soát, story app).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa), H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 12:39 (Harry: chạy hết bài chưa có lời giải).
Rủi ro: lời giải AI mới soát mẫu 40/200 (bài dài ít); ~12 bài nghi đáp án đề sai chờ giáo viên; lô oxyzd3 có đề bị cắt; app chưa đọc solutions/.
