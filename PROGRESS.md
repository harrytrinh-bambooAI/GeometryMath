# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 14:13
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 12:39: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (H-09).

Số (script 28/12 14:12; `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` v1.03 → 917 dòng, lỗi 0; `python3 artifacts/GEO/materials/input/check_input.py` v1.10 → lỗi 0, nghi-sai-dang 0):
- 917 bài đã có lời giải từng bước có nhãn nguồn = 242 chép từ tài liệu (solutions/source/; l11d4-15 ý d do AI soạn) + 675 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, b6 115, redo1 9). 18 lời giải cũ lưu ở solutions/retired/ (9 b3 đề gõ lệch → đã giải lại; 5 b6 cần hình → chờ redo2; 4 lời giải nguồn sai → về NOSOL).
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8, b6 109/115. 20 bài đáp án in sai đã đổi theo QC (PO-92, solfix/REVIEW-PO92.jsonl) → số của check_solutions cao hơn, không còn độc lập cho các bài đó.
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 265 bài chờ AI giải sau b7 (108 có đáp án đề) + gói redo2. NOSOL 443 dòng.
- QC bước AI (b1–b6, redo1): mẫu ngẫu nhiên 190 bài → nặng 0, vừa 0. Bất thường chủ yếu do ĐẦU VÀO: kho gõ lệch bản in (lô oxyzd3, lop11d3, thithu3; ~50 bài đã vá qua 5 đợt), khoá in sai (20 bài), bản in tự sai (lô oxyzd5: 9 bài, giữ theo PO-94).
- Chi phí đo: Fable 205–250 nghìn token / đợt 120 bài; QC Sonnet 90–310 nghìn / lượt.

Quy ước + công cụ (trong `artifacts/GEO/materials/input/`): solutions/README.md v1.03 · solutions/check_solutions.py v1.03 (--selftest 64/64, --verdict-only) · check_input.py v1.10 (--selftest, --warn-list) · solutions/worklist/make_batch.py v1.01 (loại vĩnh viễn id đã từng cắt → bài giải lại phải lập danh sách tay) · solfix/apply_review.py v1.00 (áp tệp vá đề; `--dry-run`) · solutions/fix/REVIEW-AI*.jsonl (vá bước) · solfix/REVIEW-*.jsonl (vá đề, đã áp hết).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91), `SOL-STORIES.md` v1.00 (S1…S3, 30 AC), `SOL-EXCEPTIONS-PO.md` v1.00 (PO-92…98 TẠM) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`):
- K-GEOSOL37 (BA) Celine · Fable · b7 120 bài lớp 11 (37 tự luận, phần lớn KHÔNG có đáp án đề) → solutions/ai/b7.jsonl · ba-celine-sol37.md (bắt đầu 14:04)

Việc kế (theo thứ tự, không cần hỏi):
1. b7 xong: check_solutions + check_input lỗi 0 → `git add solutions/ai/b7.jsonl` → commit.
2. Fable gói GIẢI LẠI 2 (brief như K-GEOSOL32): phần A giải mù `worklist/ai-redo2.blind.jsonl` (5 bài Oxyz đã có dữ kiện hình trong thân đề) → `ai/redo2.jsonl`; phần B áp `worklist/stepfix-r2.jsonl` (8 dòng: l11d7-5, l11d4-216, l11d8-38, l11d7-12, oxd3-6, oxd3-8, oxd5-132 không tự đổi đề, oxd5-151 không ghi "gần nhất").
3. b8: `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b8 120 ALL --pool-all --no-answer-ok` → (BA) Celine model fable, brief như K-GEOSOL37; lặp b9, b10 tới khi script báo còn 0.
4. QC mỗi đợt (2 Sonnet): (QC) Helen bài có cờ / tự chọn cách hiểu / có hình, ĐỐI BẢN IN (brief như K-GEOSOL38); (QC) Tiara mẫu 30 (brief như K-GEOSOL39). Với b7: thêm toàn bộ 37 bài tự luận vì không có đáp án đề.
5. Sau QC: vá đề bằng `solfix/apply_review.py` (vài dòng thì phiên chính tự áp; cần đọc ảnh thì (BA) Kane), đáp án in sai nối vào `solfix/REVIEW-PO92.jsonl`, bài đổi đề thì rút lời giải sang `solutions/retired/` + lập `worklist/ai-redo<N>`.
6. Còn nợ nhẹ: `source_label` của l11d3-5, l11d3-103.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → a7ef082 (quy ước, 6 đợt AI + 1 đợt giải lại, 4 đợt chép nguồn, 14 lượt soát, 5 đợt vá kho, story + quyết định PO).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa — mặc định chưa), H-10, H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 13:26 (bản in tự sai → PO-94), 13:1x (phát hiện đề gõ lệch bằng 3 tín hiệu, không đối ảnh toàn kho), 12:39 (Harry: chạy hết).
Rủi ro: từ b7 phần lớn bài không có đáp án đề (dựa vào AI tự kiểm + QC mẫu); cờ has_figure lô lop11d3 không đáng tin; 83 bài đúng/sai lop11d3 chưa đối ảnh; app chưa đọc solutions/.
