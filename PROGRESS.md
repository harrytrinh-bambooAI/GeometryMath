# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 14:06
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 ~12:38: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (còn thiếu 4.933 câu; H-09).

Số (script 28/12 14:05, `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` v1.03 → 922 dòng, lỗi 0; `check_input.py` v1.10 lỗi 0, cảnh báo nghi-sai-dang 0):
- 922 bài đã có lời giải từng bước có nhãn nguồn = 242 chép từ tài liệu (solutions/source/; riêng l11d4-15 ý d do AI soạn) + 680 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, b6 120, redo1 9). 13 lời giải cũ lưu ở solutions/retired/.
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8, b6 109/115. 16 bài đáp án in sai đã đổi theo QC (PO-92, solfix/REVIEW-PO92.jsonl) nên số của check_solutions cao hơn và không còn độc lập cho các bài đó.
- b6 (lô oxyzd5) CHƯA soát: 6 bài lệch, 6 bài de-mau-thuan (không phương án nào khớp), 5 bài can-hinh, 11 bài tự chọn cách hiểu → nghi kho gõ lệch bản in.
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 265 bài chờ AI giải sau b7 (108 có đáp án đề; cắt đợt luôn kèm `--no-answer-ok`). NOSOL: 443 dòng.
- QC: REVIEW-SOL1…SOL5 (chép nguồn), REVIEW-AI1/AI2/AI3 (bước AI b1–b4: mẫu 100 bài nặng 0, vừa 0), REVIEW-OXD3 + WARN1 + L11D3TL + FIX1 (đề gõ lệch bản in ở lô oxyzd3, lop11d3, thithu3: 46 bài đã vá qua 3 đợt), SOL-EXCEPTIONS-PO v1.00 (PO-92…98 TẠM).
- Chi phí đo: Fable ~1,7–2,1 nghìn token/bài (b3 248, b4 231, b5 206 nghìn).

Quy ước + công cụ (đều trong `artifacts/GEO/materials/input/solutions/`): README.md v1.03 · check_solutions.py v1.02 (--selftest 64/64, --verdict-only) · check_pages.py · worklist/make_batch.py v1.01 · fix/REVIEW-*.jsonl (vá; AI1 6 dòng CHƯA áp).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91) + `SOL-STORIES.md` v1.00 (S1…S3, 30 AC) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL37 (BA) Celine · Fable · b7 120 bài lớp 11 (37 tự luận, phần lớn KHÔNG có đáp án đề để so) → solutions/ai/b7.jsonl · ba-celine-sol37.md
- K-GEOSOL38 (QC) Helen · Sonnet · soát b6: 28 bài có cờ / tự chọn cách hiểu + 4 bài có hình, đối bản in → REVIEW-AI5H.md + solfix/REVIEW-AI5H.jsonl (vá đề) + solutions/fix/REVIEW-AI5H.jsonl (vá bước) · qc-helen-sol38.md
- K-GEOSOL39 (QC) Tiara · Sonnet · soát mẫu 30 bài b6 + 9 bài redo1 → REVIEW-AI5M.md + solutions/fix/REVIEW-AI5M.jsonl · qc-tiara-sol39.md
Xong 13:4x–14:0x (đã commit): vá kho đợt bốn (2fbfc64), b6 + check_solutions v1.03 nhận cờ can-hinh (fd759b7).
Khi K-GEOSOL38 xong: BA Kane áp vá đề theo solfix/REVIEW-AI5H.jsonl + đáp án in sai theo PO-92 (hoặc tự áp bằng `solfix/apply_review.py` nếu chỉ vài dòng) → rút lời giải b6 của bài đổi đề sang retired/ + lập `worklist/ai-redo2` → Fable giải lại sau b7. Khi b7 xong: check + commit → b8 (`make_batch.py b8 120 ALL --pool-all --no-answer-ok`); QC soát b7 chú trọng 37 bài tự luận (không có đáp án đề).

Vòng lặp khi một đợt AI xong (làm tới khi make_batch báo còn 0):
1. `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` (lỗi 0) → `git add solutions/ai/b<N>.jsonl` → commit.
2. `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b<N+1> 120 ALL --pool-all` (hết bài có đáp án thì thêm `--no-answer-ok`; script loại vĩnh viễn id đã từng cắt → bài rút để giải lại phải lập danh sách tay).
3. `queue.py … add K-GEOSOL<n> …` + `--agent Celine set … running` (check: `cd <worktree> && python3 …check_solutions.py`) → Agent `(BA) Celine`, model fable, brief như K-GEOSOL19 (đổi số đợt, tệp, thành phần lô).
4. Mỗi 2 đợt: (QC) Helen soát bài có cờ / first_final / lệch + 40 mẫu (brief như K-GEOSOL16) → REVIEW-AI<k>.md.
Việc Sonnet kế tiếp khi trống chỗ: inbox SOL-ALL việc con 17 (áp vá bước REVIEW-AI1 + AI2), 20 (check_input cảnh báo TL có đáp án Đ/S, LESSONS L-04), 21 (QC tính lại oxd5-28, thaibinh-ds1; AI soạn ý d l11d4-15).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → fd759b7 (SOL-ALL: quy ước, 3 đợt AI, 4 đợt chép nguồn, 6 lượt soát, story app).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa), H-10 (lời giải chép nguyên văn có cho người ngoài đội xem), H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 12:39 (Harry: chạy hết bài chưa có lời giải).
Rủi ro: lời giải AI mới soát mẫu 40/200 (bài dài ít); ~12 bài nghi đáp án đề sai chờ giáo viên; lô oxyzd3 có đề bị cắt; app chưa đọc solutions/.
