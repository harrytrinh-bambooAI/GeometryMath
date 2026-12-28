# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 15:25
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 12:39: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước 2.168 lời giải cũ đợt này. Nền DATA-10K giữ nguyên (H-09).

Số (script 28/12 15:20; `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` v1.04 → 1.156 dòng, lỗi 0; `python3 artifacts/GEO/materials/input/check_input.py` v1.10 → lỗi 0, nghi-sai-dang 0; `artifacts/GEO/work/lego/tools/lint_noans.py` v1.01 → 0 bài nghi):
- 1.156 bài đã có lời giải từng bước có nhãn nguồn = 242 chép từ tài liệu (solutions/source/; l11d4-15 ý d do AI soạn) + 914 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, b6 115, b7 120, b8 119, redo1 9). 19 lời giải cũ lưu ở solutions/retired/ (9 b3 đề gõ lệch → đã giải lại; 5 b6 cần hình → chờ redo2; 4 lời giải nguồn sai → về NOSOL).
- b7 (120 bài lớp 11, không có đáp án đề): ĐÃ có người kiểm kết quả 120/120 (QC tự giải trước rồi so: khớp hết; REVIEW-AI6H, AI6M, AI6R), 5 lỗi bước nhẹ.
- b8 (119 bài sau khi rút l11d4-3; 10 bài có đáp án đề: khớp 9 trong đó oxd5-71 khớp giả, lệch 1 oxd5-68): ĐÃ soát 120/120 (REVIEW-AI7H 44 bài đối bản in / tính lại, REVIEW-AI7R 76 bài QC tự giải khớp 76/76): AI sai toán 0; bản in tự sai 9, tự thiếu 3, kho gõ lệch 1 (l11d4-3, đã vá + rút lời giải).
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8, b6 109/115. 20 bài đáp án in sai đã đổi theo QC (PO-92, solfix/REVIEW-PO92.jsonl) → số của check_solutions cao hơn, không còn độc lập cho các bài đó.
- Kho 3.466 bài: 2.168 bài chỉ có lời giải cũ một khối chữ (chưa tách bước); còn 25 bài chờ AI giải sau b9 (25 có đáp án đề) + gói redo2. NOSOL 443 dòng.
- QC bước AI (b1–b6, redo1): mẫu ngẫu nhiên 190 bài → nặng 0, vừa 0. Bất thường chủ yếu do ĐẦU VÀO: kho gõ lệch bản in (lô oxyzd3, lop11d3, thithu3; ~50 bài đã vá qua 5 đợt), khoá in sai (20 bài), bản in tự sai (lô oxyzd5: 9 bài, giữ theo PO-94).
- Chi phí đo: Fable 205–250 nghìn token / đợt 120 bài; QC Sonnet 90–310 nghìn / lượt.

Quy ước + công cụ (trong `artifacts/GEO/materials/input/`): solutions/README.md v1.03 · solutions/check_solutions.py v1.03 (--selftest 64/64, --verdict-only) · check_input.py v1.10 (--selftest, --warn-list) · solutions/worklist/make_batch.py v1.01 (loại vĩnh viễn id đã từng cắt → bài giải lại phải lập danh sách tay) · solfix/apply_review.py v1.00 (áp tệp vá đề; `--dry-run`) · solutions/fix/REVIEW-AI*.jsonl (vá bước) · solfix/REVIEW-*.jsonl (vá đề, đã áp hết).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91), `SOL-STORIES.md` v1.00 (S1…S3, 30 AC), `SOL-EXCEPTIONS-PO.md` v1.00 (PO-92…98 TẠM) — CHƯA code, chờ H-11.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`; giao 15:20):
- K-GEOSOL47 (BA) Celine · Fable · b9 120 bài (thithu 63, thithu3 46, oxyzd5 11; 82 TN, 24 TLN, 13 Đ/S, 1 TL; 73 bài có đáp án đề) → solutions/ai/b9.jsonl · ba-celine-sol47.md
Xong 14:4x–15:2x (đã commit tới 91925e3): soát b7 3 lượt, soát b8 2 lượt; K-GEOSOL44/45 tìm bảng khoá 29 tệp đề thi (59 bài: 54 xác nhận nguồn không có, 4 đáp án ghi vào kho; tệp vá KEY2 áp SAU KEY1, không chạy lại KEY1); dọn kho FIX7, FIX8; lint_noans v1.01; README + check_solutions v1.04 (không phương án nào đúng → final null). Đáp án in sai đã đổi theo PO-92: 22 bài. `worklist/stepfix-r2.jsonl` hiện 33 dòng; `worklist/ai-redo2` 6 bài (5 Oxyz + l11d4-3).

Việc kế (theo thứ tự, không cần hỏi):
2. b9 về: check_solutions + check_input lỗi 0 → `git add solutions/ai/b9.jsonl` → commit. QC b9: Helen bài có cờ / lệch / có hình đối bản in (brief như K-GEOSOL48); Tiara tự giải các bài KHÔNG có đáp án đề (~47 bài, brief như K-GEOSOL49) — bài đã khớp đáp án đề thì chỉ lấy mẫu.
3. Đợt Fable CUỐI (thẻ mới, (BA) Celine model fable): (a) b10 = `python3 artifacts/GEO/materials/input/solutions/worklist/make_batch.py b10 25 ALL --pool-all --no-answer-ok` (25 bài, đều có đáp án đề); (b) giải mù `worklist/ai-redo2.blind.jsonl` (6 bài: 5 Oxyz + l11d4-3, + bài b9 bị đổi đề nếu có) → `ai/redo2.jsonl`; (c) áp `worklist/stepfix-r2.jsonl` vào đúng tệp ai/ (brief như K-GEOSOL32: sửa đúng bước theo địa chỉ, không đổi kết quả trừ khi dòng vá yêu cầu; bài không phương án nào đúng → final null theo README v1.04).
4. QC đợt cuối (mẫu) → cập nhật PROGRESS → báo cáo cuối: số bài bổ sung, tỉ lệ khớp, bảng tiêu chí ✅/❌, inbox còn lại, phần CHƯA làm (2.168 lời giải cũ chưa tách bước; app chưa đọc solutions/ — H-11).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → 91925e3 (quy ước, 8 đợt AI + 1 đợt giải lại, 4 đợt chép nguồn, 14 lượt soát, 5 đợt vá kho, story + quyết định PO).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa — mặc định chưa), H-10, H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 13:26 (bản in tự sai → PO-94), 13:1x (phát hiện đề gõ lệch bằng 3 tín hiệu, không đối ảnh toàn kho), 12:39 (Harry: chạy hết).
Rủi ro: b7, b8 không có đáp án đề nhưng đã được QC tự giải độc lập 100 %; cờ has_figure lô lop11d3 không đáng tin; 83 bài đúng/sai lop11d3 chưa đối ảnh; app chưa đọc solutions/.
