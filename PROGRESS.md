# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 00:22
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x): (1) bài đã gõ vào kho; 128 bài chờ: kiểm tài liệu, có lời giải thì chép + chia bước, không có thì AI giải, GIỮ đáp án đề nếu có; (2) lớp 11 / 12 là BỘ LỌC như các phân loại khác (lọc cứng, PO-110 v1.06); (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải (PO-111 v1.06, trường `aiComposed` do máy chủ quyết); bài kho có đề thật + lời giải AI ghi "AI soạn"; (4) icon ở từng bước (PO-112); (5) kế hoạch AI soạn đề từ đầu: `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00, CHỜ Harry duyệt chặng 1 (thẻ H-18).

QUY ƯỚC SỐ (L-10): "N câu hỏi (M bài)", số từ `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`. Lúc 00:20: tệp kho 5.527 câu hỏi (3.530 bài; 3.069 bài có đáp án đề); app đã nạp 5.446 câu hỏi (3.466 bài). 683/800 dạng hình không gian dưới 10 câu hỏi.

ĐÃ LÀM 29/12 00:12–00:25:
- H-01: đã đẩy nhánh `worktree-geo-input-lego` lên GitHub (repo vẫn CÔNG KHAI); trước khi đẩy quét khoá = 0. Từ nay commit xong thì đẩy nhánh này (không main, không ép).
- Khoá API: biến GEO_AI_API_KEY có trong môi trường phiên; thử 00:15: danh sách model HTTP 200, một lượt gọi claude-sonnet-5-6 HTTP 200. Chỉ dùng cho thử kết nối + lượt đo Harry duyệt; không in, không ghi tệp. App mặc định chạy AI giả lập (bật thật: GEO_AI_PROVIDER=anthropic).
- Xong + nghiệm thu: K-GEOSOL102 (Mia v1.05), 103 (Kane: lô bosung1), 104 (Celine: tag lớp, lớp 11: 2.362 bài, lớp 12: 1.104 bài, lớp 10: 0, 246 chưa chắc), 107 (Helen c71adc9: 52 đạt, 9 nhẹ, 6 nặng, rút 3 bài), 109 (Mia 2be004c: SOL-PROVENANCE-PO v1.06 — PO-110 lọc cứng, PO-111 nghĩa mới, PO-113 chốt 5 điểm).

ĐANG CHẠY (Sonnet):
- K-GEOSOL105 (Dev FE) Will: icon bước, thẻ lớp, dấu; đã nhắn chỉnh nghĩa "AI soạn 100%" lúc 00:14 (vị trí dấu theo PO-111 v1.06 = đầu khối lời giải, giao ở thẻ sau).
- K-GEOSOL106 (Dev BE) Justin: nạp GRADE.jsonl, migration V892, API `grades` + `gradesLegacy`, hợp đồng v1.12, make verify trọn.
- K-GEOSOL108 (BA) Kane: phần A xong (6fa2921: rút bs1-1, bs1-10, bs1-64, vá theo QC); phần B đối chiếu tài liệu cho 128 bài chờ → lô bosung2 + danh sách cho AI giải ở `solutions/worklist/`.

KẾ TIẾP (phiên chính, thẻ kế: K-GEOSOL110):
1. QC soát độc lập mẫu tag lớp 60 bài (lớp đã thành lọc cứng) → REVIEW-GRADE.md.
2. Sau 106: Dev BE Justin làm lọc theo lớp trong phiên soạn đề + `aiComposed` (make verify trọn, L-09). Sau 105: Dev FE Will làm thẻ lọc lớp, nút "Bỏ lọc lớp", dấu theo `aiComposed`.
3. Sau 108: BA Celine cho AI giải bài chờ không có lời giải (giữ đáp án đề), áp PO-113 (b), (d), (e) vào dữ liệu; QC soát; chốt lô bosung1 + bosung2 (merge_labels), tag_grade, nạp app.
4. Tester bấm thử; Tech Lead Ben soát diff; bộ kiểm trọn ở phiên chính (`cd app && make web-build && make verify && make lego-import` ×2, `scripts/e2e.sh tests/s2e4`, `make down`), bộ kiểm dữ liệu; báo Harry + dòng result.
Mẫu brief (máy chặn): Bước 0 `queue.py --roster ~/IdeaProjects/BambooAI-PMS/.claude/TEAM_ROSTER.md whoami --agent <Tên> --role <vai>`; 400 ký tự đầu brief PO / BA / Dev FE không có chữ "test", "TC"; có nguyên câu "MỌI lệnh Bash ghi description bắt đầu bằng `XX/Total · ` (test/QC) hoặc `XX% · ` (việc khác)". `queue.py add` không có dry-run (L-08); sau add / set grep lại thẻ. Thẻ cho Harry viết lời thường (L-11).

GIAI ĐOẠN 3 ĐÃ XONG (lượt kiểm cuối 28/12 23:42–23:53 trên 19f667a: verify 426 + 403 ca 0 lỗi, lego-import ×2 3466 bài, e2e s2e4 120 passed). Nợ còn: inbox mục 104–126.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.24, 🔴 8): H-18 (cho chạy thử 100 lượt AI soạn đề, 10–15 USD), H-03, H-06, H-07, H-08, H-10, H-12, H-14.
Quyết định mới nhất: DECISIONS 29/12 00:15 (Harry trả lời H-01, H-15, H-16, H-17; quyền dùng khoá API).
Rủi ro: repo công khai chứa đề thật + video demo; tag lớp có 246 bài chưa chắc mà lớp là lọc cứng; nháp gốc của 128 bài chờ nằm ở /tmp; cụm dev có thể đang bật (agent bật) → phiên chính `make down` sau lượt kiểm cuối.
