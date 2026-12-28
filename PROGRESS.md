# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 15:50
Mục tiêu hiện tại: SOL-ALL (Harry 28/12 09:43) — mọi bài trong kho có lời giải từng bước + kết quả + nhãn nguồn từng bước (tài liệu / AI); người dùng báo sai được từng phần. Harry 28/12 12:39: CHẠY HẾT bài chưa có lời giải (tối đa 1 Fable + 2 Sonnet cùng lúc, gồm QC soát); KHÔNG tách bước lời giải cũ đợt này. Nền DATA-10K giữ nguyên (H-09).

Số (script 28/12 15:48; `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` v1.04 → 1.271 dòng, lỗi 0; `python3 artifacts/GEO/materials/input/check_input.py` v1.10 → lỗi 0; `python3 artifacts/GEO/work/lego/tools/lint_noans.py` v1.01 → 0 bài nghi):
- Kho 3.466 bài: 1.271 bài có lời giải TỪNG BƯỚC có nhãn nguồn = 242 chép từ tài liệu (solutions/source/; l11d4-15 ý d do AI soạn) + 1.029 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, b6 115, b7 120, b8 119, b9 115, redo1 9). 36 bài đang giải ở đợt cuối (b10 25 + redo2 11) → sẽ là 1.307. 2.159 bài chỉ có lời giải cũ một khối chữ trong items (CHƯA tách bước, Harry loại khỏi đợt này). Sau đợt cuối: 0 bài không có lời giải nào. Đáp án trong kho: 3.006/3.466 bài.
- 24 lời giải lưu ở solutions/retired/ (9 b3 → đã giải lại ở redo1; 5 b6 + 1 b8 + 5 b9 → đang giải lại ở redo2; 4 lời giải nguồn sai → về NOSOL).
- Lần giải đầu khớp đáp án đề (số gốc): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8, b6 109/115, b8 9/10 (1 khớp giả), b9 74/75; b7 không có đáp án đề. 24 bài đáp án in sai đã đổi theo QC (PO-92, solfix/REVIEW-PO92.jsonl) → số "khop" của check_solutions không còn độc lập cho các bài đó.
- Soát độc lập: b1–b6 mẫu ngẫu nhiên 190 bài, nặng 0; b7 120/120 và b8 120/120 (QC tự giải trước rồi so / đối bản in); b9: 74 khớp đáp án đề + 39 QC tự giải khớp + 12 đối bản in. AI sai toán: 0. Bất thường đều do đầu vào: kho gõ lệch bản in (~55 bài đã vá), khoá in sai (24), bản in tự sai / tự thiếu (~35, giữ theo PO-94).
- Chi phí đo: Fable 250–380 nghìn token / đợt 120 bài; QC Sonnet 110–230 nghìn / lượt.

Quy ước + công cụ (trong `artifacts/GEO/materials/input/`): solutions/README.md v1.04 (không phương án nào đúng → final null) · solutions/check_solutions.py v1.04 (--selftest 64/64, --verdict-only) · check_input.py v1.10 · solutions/worklist/make_batch.py v1.01 (nguồn cắt đã về 0) · solfix/apply_review.py v1.00 (áp tệp vá đề; `--dry-run`; KEY2 áp SAU KEY1, không chạy lại KEY1) · solutions/fix/REVIEW-AI*.jsonl (vá bước của QC) · REVIEW-*.md (22 báo cáo soát).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91), `SOL-STORIES.md` v1.00 (S1…S3, 30 AC), `SOL-EXCEPTIONS-PO.md` v1.00 (PO-92…98 TẠM) — CHƯA code, chờ H-11. Ghi nhớ cho story: không hiện trường `check.note` cho người dùng.

Đang chạy (queue repo chính `.claude/queue.md`, tiến độ `.claude/progress/`; giao 15:47):
- K-GEOSOL52 (BA) Celine · Fable · ĐỢT CUỐI: (A) b10 25 bài (`worklist/ai-b10.blind.jsonl`) → `ai/b10.jsonl`; (B) giải lại 11 bài đã vá đề (`worklist/ai-redo2.blind.jsonl`) → `ai/redo2.jsonl`; (C) áp 33 dòng `worklist/stepfix-r2.jsonl` vào ai/b5–b8, redo1 → log `solutions/fix/APPLIED-r2.jsonl` · ba-celine-sol52.md

Việc kế (theo thứ tự, không cần hỏi):
1. K-GEOSOL52 về: `check_solutions.py` lỗi 0; đối `ai/b10.jsonl` 25 id, `ai/redo2.jsonl` 11 id, `fix/APPLIED-r2.jsonl` 33 dòng; số dòng ai/b5 120, b6 115, b7 120, b8 119, redo1 9 không đổi; `git diff --stat` chỉ đụng các tệp đó + 3 tệp mới → commit.
2. QC đợt cuối (2 Sonnet): (QC) Helen soát 11 bài giải lại + bài b10 có cờ / lệch đối bản in (brief như K-GEOSOL50); (QC) Tiara kiểm 33 dòng đã áp (bước sửa đúng chưa, final null đúng bài chưa) + tự giải bài b10 không so được (brief như K-GEOSOL51). Lỗi còn lại thì một lượt sửa nhỏ nữa.
3. Báo cáo cuối có bằng chứng: số bài bổ sung (0 → 1.307 bài có bước), tỉ lệ khớp lần đầu theo đợt, bảng tiêu chí ✅/❌ theo lời Harry 09:43, inbox còn lại, phần CHƯA làm: 2.159 lời giải cũ chưa tách bước, app chưa đọc solutions/ (H-11), tách thêm đề thi thật (H-09). Dòng `result:` chỉ viết khi QC đợt cuối xong.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → 1303ead (quy ước, 9 đợt AI + 1 đợt giải lại, 4 đợt chép nguồn, 22 lượt soát, 6 đợt vá kho, tìm bảng khoá đề thi, story + quyết định PO).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.13): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app: S1 / S1–S3 / chưa — mặc định chưa), H-10, H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 15:18 (không phương án nào đúng → final trống), 14:46 (b7 chấp nhận theo QC độc lập; tìm bảng khoá), 13:26 (bản in tự sai → PO-94), 12:39 (Harry: chạy hết).
Rủi ro: QC tự giải không bắt được lỗi gõ đề mà vẫn ra đáp án hợp lí; 83 bài đúng/sai lop11d3 chưa đối ảnh; cờ has_figure lô lop11d3 không đáng tin; app chưa đọc solutions/.
