# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 14:50
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 12:39: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (H-09).

Số (script 28/12 14:40; `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` v1.03 → 1.037 dòng, lỗi 0; `python3 artifacts/GEO/materials/input/check_input.py` v1.10 → lỗi 0, nghi-sai-dang 0):
- 1.037 bài đã có lời giải từng bước có nhãn nguồn = 242 chép từ tài liệu (solutions/source/; l11d4-15 ý d do AI soạn) + 795 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, b6 115, b7 120, redo1 9). 18 lời giải cũ lưu ở solutions/retired/ (9 b3 đề gõ lệch → đã giải lại; 5 b6 cần hình → chờ redo2; 4 lời giải nguồn sai → về NOSOL).
- b7 (lớp 11) KHÔNG có bài nào so được với đáp án đề (84 nguồn không có đáp án, 36 tự luận); 119/120 AI tự kiểm bằng máy; 5 bài có cờ; ĐANG soát độc lập (K-GEOSOL42, 43).
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8, b6 109/115. 20 bài đáp án in sai đã đổi theo QC (PO-92, solfix/REVIEW-PO92.jsonl) → số của check_solutions cao hơn, không còn độc lập cho các bài đó.
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 145 bài chờ AI giải sau b8 (98 có đáp án đề) + gói redo2. NOSOL 443 dòng.
- QC bước AI (b1–b6, redo1): mẫu ngẫu nhiên 190 bài → nặng 0, vừa 0. Bất thường chủ yếu do ĐẦU VÀO: kho gõ lệch bản in (lô oxyzd3, lop11d3, thithu3; ~50 bài đã vá qua 5 đợt), khoá in sai (20 bài), bản in tự sai (lô oxyzd5: 9 bài, giữ theo PO-94).
- Chi phí đo: Fable 205–250 nghìn token / đợt 120 bài; QC Sonnet 90–310 nghìn / lượt.

Quy ước + công cụ (trong `artifacts/GEO/materials/input/`): solutions/README.md v1.03 · solutions/check_solutions.py v1.03 (--selftest 64/64, --verdict-only) · check_input.py v1.10 (--selftest, --warn-list) · solutions/worklist/make_batch.py v1.01 (loại vĩnh viễn id đã từng cắt → bài giải lại phải lập danh sách tay) · solfix/apply_review.py v1.00 (áp tệp vá đề; `--dry-run`) · solutions/fix/REVIEW-AI*.jsonl (vá bước) · solfix/REVIEW-*.jsonl (vá đề, đã áp hết).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91), `SOL-STORIES.md` v1.00 (S1…S3, 30 AC), `SOL-EXCEPTIONS-PO.md` v1.00 (PO-92…98 TẠM) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`; giao 14:42):
- K-GEOSOL41 (BA) Celine · Fable · b8 120 bài (lop11d4 36, lop11d7 35, oxyzd3 26, oxyzd5 18, lop11d5 5; 44 Đ/S, 32 TN, 29 TLN, 15 TL; 15 bài có hình không kèm tệp; chỉ 10 bài có đáp án đề) → solutions/ai/b8.jsonl · ba-celine-sol41.md
- K-GEOSOL44 (QC) Helen · Sonnet · tìm bảng khoá trong 29 tệp đề thi cho 59 bài kho trống đáp án (danh sách `worklist/qc-key-a.json`, `qc-key-b.json`) → REVIEW-KEY1.md + solfix/REVIEW-KEY1.jsonl (chưa áp; phiên chính áp bằng apply_review rồi chạy check_solutions để so với lời giải AI) · qc-helen-sol44.md
Xong 14:4x (đã commit d0825f9, 1f25ff3): soát b7 — Tiara 30 bài tự luận (đạt 29, nhẹ 1; 49/49 ý đáp số tự tính khớp AI), Helen 38 bài (đạt 35, nhẹ 3; mẫu 26 tự giải khớp 26/26; bản in tự thiếu 3, tự sai 2, kho gõ lệch 0). 51 bài TN / Đ-S không cờ của b7 chưa ai kiểm. `worklist/stepfix-r2.jsonl` hiện 15 dòng.

Việc kế (theo thứ tự, không cần hỏi):
1. K-GEOSOL44 về: commit báo cáo; `python3 artifacts/GEO/materials/input/solfix/apply_review.py artifacts/GEO/materials/input/solfix/REVIEW-KEY1.jsonl`; chạy check_solutions → bài AI lệch đáp án in thì đưa QC đối + tính lại (PO-92 nếu khoá in sai).
2. b8 về: check_solutions + check_input lỗi 0 → `git add solutions/ai/b8.jsonl` → commit.
3. b9 (đợt cuối theo số, 145 bài: cắt 145 hoặc 120 + 25): `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b9 145 ALL --pool-all --no-answer-ok` → (BA) Celine model fable, brief như K-GEOSOL41.
4. Fable gói GIẢI LẠI 2 (brief như K-GEOSOL32; chạy sau b9 hoặc xen giữa khi chỗ Fable trống): phần A giải mù `worklist/ai-redo2.blind.jsonl` (5 bài Oxyz đã có dữ kiện hình trong thân đề) + bài b7 / b8 bị đổi đề → `ai/redo2.jsonl`; phần B áp `worklist/stepfix-r2.jsonl` (8 dòng) + các dòng vá bước mới của REVIEW-AI6H / AI6M.
5. QC mỗi đợt (2 Sonnet): (QC) Helen bài có cờ / tự chọn cách hiểu / có hình ĐỐI BẢN IN + mẫu tự giải độc lập (brief như K-GEOSOL42); (QC) Tiara bài tự luận / mẫu (brief như K-GEOSOL43).
6. Còn nợ nhẹ: `source_label` của l11d3-5, l11d3-103. Cuối việc: báo cáo bằng chứng (số bài, tỉ lệ khớp, bảng tiêu chí, inbox còn lại).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → 1f25ff3 (quy ước, 7 đợt AI + 1 đợt giải lại, 4 đợt chép nguồn, 14 lượt soát, 5 đợt vá kho, story + quyết định PO).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa — mặc định chưa), H-10, H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 13:26 (bản in tự sai → PO-94), 13:1x (phát hiện đề gõ lệch bằng 3 tín hiệu, không đối ảnh toàn kho), 12:39 (Harry: chạy hết).
Rủi ro: b7, b8 phần lớn bài không có đáp án đề (dựa vào AI tự kiểm + QC mẫu); cờ has_figure lô lop11d3 không đáng tin; 83 bài đúng/sai lop11d3 chưa đối ảnh; app chưa đọc solutions/.
