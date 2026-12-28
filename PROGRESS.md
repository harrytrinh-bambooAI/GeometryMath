# PROGRESS · GeometryMath (GEO) · cập nhật 28/12/2026 18:40
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 2 (Harry 28/12 18:28: "Xử lí lời giải từng bước, lưu ý tách bước mà đó thuộc tài liệu thì ghi rõ, bước đó thuộc AI cũng ghi rõ. Sau đó nạp vào dữ liệu hệ thống") — (1) tách bước 2.159 lời giải cũ, nhãn tài liệu / AI từng bước; (2) nạp toàn bộ lời giải từng bước vào dữ liệu app (story SOL-S1). Cách làm: DECISIONS 28/12 18:33. Giai đoạn 1 (1.307 bài có lời giải từng bước) đã xong, commit e20720a.

Số (script 28/12 16:11; chạy trong worktree: `python3 artifacts/GEO/materials/input/solutions/check_solutions.py` v1.04 → "dòng 1307 · lỗi 0 · cảnh báo 0 · khop 989 · lech 0 · khong-co-dap-an-nguon 219 · tl-khong-so-may 86 · khong-chuan-hoa-duoc 13 · khop-lan-dau 770/774"; `--selftest` 64/64; `python3 artifacts/GEO/materials/input/check_input.py` v1.10 → lỗi 0; `python3 artifacts/GEO/work/lego/tools/lint_noans.py` v1.01 → 0 bài nghi):
- Kho 3.466 bài. 1.307 bài có lời giải TỪNG BƯỚC có nhãn nguồn (đầu phiên: 0) = 242 chép từ tài liệu (solutions/source/) + 1.065 AI Fable (solutions/ai/: b1 80, b2 120, b3 111, b4 120, b5 120, b6 115, b7 120, b8 119, b9 115, b10 24, redo1 9, redo2 10, redo3 2). 2.127 ý, 6.256 bước (1.006 nhãn tài liệu, 5.250 nhãn AI), 0 bước thiếu mã / nhãn.
- 2.159 bài còn lại chỉ có lời giải cũ một khối chữ trong items (CHƯA tách bước — Harry loại khỏi đợt này). 0 bài không có lời giải nào. Đáp án trong kho: 3.006/3.466.
- So máy 1.065 bài AI: khớp đáp án kho 774, lệch 0, kho không có đáp án 219, tự luận không so máy 59, không chuẩn hoá được 13 (đa số là bài để trống đáp án có chủ ý). LƯU Ý: 24 bài đáp án in sai đã đổi theo QC tính lại (PO-92, solfix/REVIEW-PO92.jsonl) nên "khớp" ở các bài đó không độc lập.
- Lần giải đầu khớp đáp án đề (số gốc, trước mọi sửa): b1–b3 300/312, b4 110/113, b5 116/120, redo1 7/8, b6 109/115, b8 9/10 (1 khớp giả), b9 74/75, b10 24/24, redo2 7/7, redo3 2/2; b7 không có đáp án đề.
- Soát độc lập (38 tệp REVIEW-*.md): b1–b6 mẫu ngẫu nhiên 190 bài, nặng 0; b7 120/120, b8 120/120 (QC tự giải trước rồi so / đối bản in); b9 74 khớp đề + 39 QC tự giải + 12 đối bản in; đợt cuối: 11/11 bài giải lại đúng theo bản in + hình, mẫu b10 8/8, 39 dòng sửa bước đã áp (33 đã QC kiểm lại: 30 đạt, 2 chưa đủ → đã sửa ở lượt cuối; 6 dòng lượt cuối CHƯA có QC kiểm lại). AI sai toán / sai kết quả: 0 bài tìm thấy. Bất thường đều từ đầu vào: kho gõ lệch bản in (~55 bài đã vá), khoá in sai (24), bản in tự sai / tự thiếu (~35, giữ theo PO-94).
- Bài AI để trống đáp án có chủ ý: 18 (không phương án nào đúng / nhiều đáp số / thiếu dữ kiện); cờ: de-mau-thuan 20, nghi-dap-an-nguon-sai 20, nhieu-dap-an 11, de-thieu-du-kien 7, phu-thuoc-lam-tron 3. 26 lời giải đã rút lưu ở solutions/retired/.
- Chi phí đo: Fable 120–380 nghìn token / đợt; QC Sonnet 110–230 nghìn / lượt.

Quy ước + công cụ (trong `artifacts/GEO/materials/input/`): solutions/README.md v1.05 · solutions/check_solutions.py v1.04 · check_input.py v1.10 · solutions/worklist/make_batch.py v1.01 (nguồn cắt đã về 0) · solfix/apply_review.py v1.00 (KEY2 áp SAU KEY1, không chạy lại KEY1) · solutions/fix/APPLIED-r2.jsonl, APPLIED-r3.jsonl (log sửa bước).
App: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.00 (PO-86…91), `SOL-STORIES.md` v1.00 (S1…S3, 30 AC), `SOL-EXCEPTIONS-PO.md` v1.00 (PO-92…98 TẠM) — CHƯA code, chờ H-11.

Đang chạy (giao 18:38, đều Sonnet, cùng worktree, tiến độ ở repo chính `.claude/progress/`):
- K-GEOSOL56 (BA) Kane: `solutions/split_legacy.py` cắt nguyên văn chuỗi cũ (items.solution chồng solfix) thành bước nhãn tài liệu → `solutions/source/cu-<lô>.jsonl`; bài nguồn chỉ có đáp án / thiếu ý → `solutions/worklist/legacy-ai.jsonl`. KHÔNG tự commit. Tiến độ: kane-sol56.md.
- K-GEOSOL57 (Dev BE) Justin: SOL-S1 máy chủ (migration sau V887, lệnh nạp `make lego-import` đọc solutions/, hàm đọc giáo viên, trường Item / Suggestion, FE-BE-CONTRACT §10 v1.07). Tự commit riêng đường dẫn app/. Tiến độ: justin-sol57.md.
- K-GEOSOL58 (QC) Helen: nhãn người đọc lô 13 (lop11d7…d14, 409 bài) → `read/read13.jsonl` → `merge_labels.py` chốt 8 lô vào `final/` (app chỉ nạp lô có final/; hiện 3.057/3.466 bài). KHÔNG tự commit. Tiến độ: helen-sol58.md.
Nghiệm thu khi agent về: chạy lại lệnh "Xong khi" trong brief (split_legacy --check, check_solutions, check_input, check_read, merge_labels, check_tags, make verify, make lego-import), commit theo đường dẫn (`git commit … -- <đường dẫn>`), đóng thẻ + grep lại.
Kế tiếp (mở khi có chỗ trống; trần 3 Sonnet, hoặc 1 Fable + 2 Sonnet): (a) QC Tiara: lệnh kiểm nguyên văn độc lập + soát mẫu ~100 bài tách bước; (b) BA Celine (Fable): soạn bước nhãn AI cho `legacy-ai.jsonl`; (c) Dev FE Will: SOL-S1 giao diện (thẻ "Từ tài liệu" / "AI soạn" từng bước) sau khi Justin xong; (d) nạp lại toàn bộ + Tester bấm thử.

Việc cũ còn treo (không tự mở):
1. H-11 thu hẹp: S2 (trạng thái khớp đáp án trên màn), S3 (báo sai từng phần) chờ Harry. Ghi nhớ cho S1 FE: `note`, `check.note` là sổ nội bộ, không hiện.
3. H-09: tách thêm đề thi thật vào kho.
4. Nợ nhỏ: `check_input.py` thêm cảnh báo "TL có đáp án Đ/S" (L-04); 83 bài đúng/sai lop11d3 chưa đối ảnh; cờ has_figure lô lop11d3 không đáng tin; tệp Marie Curie gạch chân sai Câu 3 ý b; `confidence` của 18 bài để trống đáp án giữ số cũ (README chưa định nghĩa).

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — H-01): 0ccde63 → e20720a (quy ước, 10 đợt AI + 3 đợt giải lại, 4 đợt chép nguồn, 24 lượt soát, 8 đợt vá kho, tìm bảng khoá đề thi, story + quyết định PO).
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.14): H-12 (ba nguyên tắc bài ngoại lệ, mặc định (a)), H-11 (code phần app — mặc định chưa), H-10, H-09, H-01, H-03, H-06, H-07, H-08; cách đóng thẻ K-GEOSOL1–8, 10 còn [running] dù đã nghiệm thu (LESSONS L-03).
Quyết định mới nhất: DECISIONS 28/12 16:05 (trả lời ngắn nhiều đáp số → final trống; note là sổ nội bộ; không mở vòng QC thứ ba), 15:18, 14:46, 12:39 (Harry: chạy hết).
Inbox còn: việc con 43, 45, 46, 51 (đều gắn với H-11 hoặc nợ công cụ ở trên).
Rủi ro: QC tự giải không bắt được lỗi gõ đề mà vẫn ra đáp án hợp lí; app chưa đọc solutions/ nên người dùng CHƯA thấy được lời giải từng bước.
