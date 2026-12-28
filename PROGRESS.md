# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 01:04
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x): (1) bài đã gõ vào kho; 128 bài chờ: kiểm tài liệu, có lời giải thì chép + chia bước, không có thì AI giải, GIỮ đáp án đề nếu có; (2) lớp 11 / 12 là BỘ LỌC như các phân loại khác (lọc cứng, PO-110 v1.06); (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải (PO-111 v1.06, trường `aiComposed` do máy chủ quyết); bài kho có đề thật + lời giải AI ghi "AI soạn"; (4) icon ở từng bước (PO-112); (5) kế hoạch AI soạn đề từ đầu: `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00, CHỜ Harry duyệt chặng 1 (thẻ H-18).

QUY ƯỚC SỐ (L-10): "N câu hỏi (M bài)", số từ `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`. Lúc 01:02: tệp kho 5.657 câu hỏi (3.651 bài); app đã nạp 5.446 câu hỏi (3.466 bài). 683/800 dạng hình không gian dưới 10 câu hỏi.

ĐÃ XONG giai đoạn 4 (nghiệm thu): H-01 đã đẩy nhánh (repo CÔNG KHAI; từ nay commit xong thì đẩy nhánh `worktree-geo-input-lego`, không main, không ép) · khoá API thử được 00:15 (chỉ dùng cho thử kết nối + lượt đo Harry duyệt) · K-GEOSOL102–104, 107–112: PO v1.06 (2be004c: PO-110 lọc cứng, PO-111 nghĩa mới + `aiComposed`, PO-113); lô bosung1 64 bài (6fa2921); lô bosung2 121 bài = 21 lời giải tài liệu (ed57d5f) + 100 bài AI giải, khớp đáp án đề 85/87 (8417712); tag lớp 3.466 bài (e774da5) + soát mẫu 60 bài, lớp đúng 60/60, 3 bài khối tròn xoay gắn nhầm (996239a); máy chủ: nạp tag lớp V892 (c55a933), lọc theo lớp + `aiComposed` V893, hợp đồng v1.13 §14 (9d64ee2, 3c62526).

ĐANG CHẠY (Sonnet, giao 01:03):
- K-GEOSOL105 (Dev FE) Will: icon bước, thẻ lớp, dấu "AI soạn 100%" theo nghĩa mới (chưa commit; ảnh ở `artifacts/GEO/work/lego/ux/sol-s4/`).
- K-GEOSOL113 (QC) Helen: nhãn người đọc 121 bài bosung2 + soát 21 lời giải tài liệu → `artifacts/GEO/materials/input/REVIEW-BOSUNG2.md`.
- K-GEOSOL114 (QC) Tiara: soát lời giải AI (13 bài không đáp án, 2 bài lệch bs2-74 / bs2-75, bài cờ, mẫu 30) → `REVIEW-AI-BS2.md`.
- K-GEOSOL115 (BA) Kane: vá 3 bài gắn nhầm lớp + PO-113 + gắn lớp 185 bài hai lô mới (check_grade đang LỖI 185) + INVENTORY v1.02.

KẾ TIẾP (phiên chính, thẻ kế: K-GEOSOL116):
1. Sau 105: Dev FE Will nối hợp đồng v1.13 §14 (thẻ lọc lớp, hai nút lớp, trạng thái 0 bài + ba nút, câu lớp 10, dấu theo `aiComposed` ở đầu khối lời giải), ảnh màn thật; cụm dev phải khởi động lại máy chủ.
2. Sau 113 + 114 + 115: áp vá QC, chốt lô bosung1 + bosung2 (`merge_labels.py`), chạy lại `tag_grade.py`, sinh lại tệp từ kho, `make lego-import`, `make verify` (Dev BE).
3. PO Mia soát các điểm Justin tự quyết (DECISIONS 29/12 01:0x); BA sửa SOL-STORIES theo PO-112.
4. Tester bấm thử (lọc lớp 9 ví dụ PO-110, dấu, icon, bài lô mới, màn 390 px); Tech Lead Ben soát diff (ca kiểm lọc lớp viết sau mã); bộ kiểm trọn ở phiên chính (`cd app && make web-build && make verify && make lego-import` ×2, `scripts/e2e.sh tests/s2e4`, `make down`) + bộ kiểm dữ liệu; báo Harry + dòng result.
Mẫu brief (máy chặn): Bước 0 `queue.py --roster ~/IdeaProjects/BambooAI-PMS/.claude/TEAM_ROSTER.md whoami --agent <Tên> --role <vai>`; 400 ký tự đầu brief PO / BA / Dev FE không có chữ "test", "TC"; có nguyên câu "MỌI lệnh Bash ghi description bắt đầu bằng `XX/Total · ` (test/QC) hoặc `XX% · ` (việc khác)". `queue.py add` không có dry-run (L-08); sau add / set grep lại thẻ. Thẻ cho Harry viết lời thường (L-11).

GIAI ĐOẠN 3 ĐÃ XONG (lượt kiểm cuối 28/12 23:42–23:53 trên 19f667a: verify 426 + 403 ca 0 lỗi, lego-import ×2 3466 bài, e2e s2e4 120 passed). Nợ còn: inbox mục 104–126.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.24, 🔴 8): H-18 (cho chạy thử 100 lượt AI soạn đề, 10–15 USD), H-03, H-06, H-07, H-08, H-10, H-12, H-14.
Quyết định mới nhất: DECISIONS 29/12 00:15 (Harry trả lời H-01, H-15, H-16, H-17; quyền dùng khoá API).
Rủi ro: repo công khai chứa đề thật + video demo; tag lớp có 246 bài chưa chắc mà lớp là lọc cứng; nháp gốc của 128 bài chờ nằm ở /tmp; cụm dev có thể đang bật (agent bật) → phiên chính `make down` sau lượt kiểm cuối.
