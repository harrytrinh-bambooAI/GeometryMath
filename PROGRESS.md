# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 01:36
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x): (1) bài đã gõ vào kho; 128 bài chờ: tài liệu có lời giải thì chép + chia bước, không có thì AI giải, GIỮ đáp án đề nếu có; (2) lớp 11 / 12 là BỘ LỌC cứng (PO-110); (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải (PO-111, PO-114.1; trường `aiComposed` do máy chủ quyết); (4) icon ở từng bước (PO-112); (5) kế hoạch AI soạn đề từ đầu `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00, CHỜ Harry duyệt chặng 1 (thẻ H-18).

QUY ƯỚC SỐ (L-10): "N câu hỏi (M bài)" từ `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`. Lúc 01:30: tệp kho 5.656 câu hỏi (3.650 bài); cụm dev còn bản cũ 5.446 câu hỏi (3.466 bài) tới khi Dev BE nạp lại (bộ e2e tự nạp từ tệp nên đã thấy 3.650 bài).

ĐÃ XONG giai đoạn 4 (đã nghiệm thu):
- Dữ liệu: lô bosung1 64 bài / 81 câu hỏi; lô bosung2 120 bài / 129 câu hỏi (tệp bước: tài liệu 21 bài, AI giải 99 bài; rút bs2-37 vì trùng l11d4-146). QC: Helen soát 21 bài tài liệu (7e79798); Tiara tự tính 50/100 bài AI, đúng 49, tranh cãi 1 (f4f8b13). BA Kane áp vá QC + PO-114, chốt nhãn hai lô, gắn lại lớp (ec7dad3, 428444f, 43fccc0). Phiên chính tự chạy 01:30: check_input lỗi 0 · check_solutions lỗi 0 (khop 2512, lech 1 = bs2-75) · split_legacy lỗi 0 · lint_noans 0 · check_tags 0 · check_grade ĐẠT 3650/3650 (lớp 11: 2539, lớp 12: 1111) · tệp lớp khớp kho 3650 = 3650.
- PO: SOL-PROVENANCE-PO v1.07 (PO-110…PO-114, 17aaeab). BA: SOL-STORIES v1.01, story SOL-S4 có 45 tiêu chí AC-S4-01…45 (0354c1c).
- Máy chủ (Justin): nạp tag lớp V892 (c55a933); lọc theo lớp + `aiComposed` V893, hợp đồng v1.13 §14 (9d64ee2, 3c62526); LegoGrades theo luật BA v1.01 + ca đối chiếu toàn kho (80aeb1f, 1efa162).
- Web (Will): icon bước, thẻ lớp, dấu "AI soạn 100%" (8a20902); màn lọc lớp: thẻ lọc, hai nút lớp, 0 bài ba nút, câu lớp 10 (5a926ef; theo Will đơn vị 235/235, e2e s2e4 132 passed, phiên chính CHƯA tự chạy lại). Ảnh màn thật: `artifacts/GEO/work/lego/ux/sol-s4/that-*.png` (phiên chính đã xem 5 ảnh).

ĐANG CHẠY (giao 01:3x):
- K-GEOSOL116 (Dev BE) Justin: LegoGrades.java đọc `overrides` của GRADE-MAP v1.02 (BA thêm, 1 bài l11d14-40), ca đối chiếu coi dòng thừa / thiếu là lỗi, `make verify`.
- K-GEOSOL121 (Tech Lead) Ben, Opus: soát độc lập diff 19f667a..HEAD -- app → `artifacts/GEO/work/lego/REVIEW-CODE-S4.md`.
- K-GEOSOL122 (PO) Mia: PO-115 (SOL-PROVENANCE-PO v1.08) chốt 6 điểm còn mở: 0 bài ở bài Oxyz, hoàn tác sau khi nhận đề xuất, "lớp 10" là câu đầu, ba điểm web tự quyết, nháp AI chưa chia bước, nhãn nguồn mức bài.

KẾ TIẾP (phiên chính; thẻ kế: K-GEOSOL123):
1. Sau 116 + 122: (Dev BE) Justin — luật `aiComposed` theo PO-114.1 / PO-115 + hợp đồng §14.2; app hiện nguồn lời giải theo bước thật (402 bài nhãn thô `solution_source` lệch: 398 nhãn ai mà bước chỉ ở source/, 4 nhãn nguon mà bước chỉ ở ai/ gồm bs1-40; app đọc nhãn ở LegoImportService:243, 247 và LegoSaveService:228) kèm ca API cho lop11-008 và bs1-40; `make lego-import` ×2 không dòng bị từ chối; `make verify`; kèm lỗi nặng của Ben nếu có.
2. (BA) Celine cập nhật SOL-STORIES theo PO-115 (ba chỗ ghi "PO chưa quyết"); (Tester) Anna bấm thử theo AC-S4 trên app thật → `artifacts/GEO/work/lego/ux/sol-s4/tester/TEST-SOL-S4.md` (mẫu: `ux/sol-s2/tester/TEST-SOL-S2.md`): 9 ví dụ lọc lớp, dấu, icon, thẻ lớp, bài hai lô mới (bs1-40, bs2-6, bs2-74, bs2-75, bs2-118, hình bs2-57 / bs2-63), "lớp 10" là câu đầu, màn 390 px (thanh điều hướng dính có che ô nhập không).
3. Lượt kiểm cuối ở phiên chính với `env -u GEO_AI_API_KEY`: `cd app && make web-build && make verify && make lego-import` (×2), `scripts/e2e.sh tests/s2e4`, `make down`; bộ kiểm dữ liệu; báo Harry bảng tiêu chí + dòng result.
Mẫu brief (máy chặn): Bước 0 `queue.py --roster ~/IdeaProjects/BambooAI-PMS/.claude/TEAM_ROSTER.md whoami --agent <Tên> --role <vai>` (po, ba, dev-be, dev-fe, tester, qc; Tech Lead Ben dùng dev-be + dòng nạp `~/.claude/skills/dev-be/SKILL.md`); 400 ký tự đầu brief PO / BA / Dev FE không có chữ "test", "TC"; có nguyên câu "MỌI lệnh Bash ghi description bắt đầu bằng `XX/Total · ` (test/QC) hoặc `XX% · ` (việc khác)". `queue.py add` không có dry-run (L-08); sau add / set grep lại thẻ; `--check` là một lệnh chạy được từ gốc worktree (L-06). Hai agent cùng thư mục: đừng bắt bên này chờ thẻ bên kia đóng (01:14–01:27 Justin và Kane chờ nhau).

GIAI ĐOẠN 3 ĐÃ XONG (lượt kiểm cuối 28/12 23:42–23:53 trên 19f667a). Nợ còn: inbox mục 104–126 và 156–169.
Chờ Harry (repo chính `.claude/boards/OWNER.md` v1.26, 🔴 9): H-18 (chạy thử 100 lượt AI soạn đề, 10–15 USD; mặc định chưa chạy), H-19 (bài tài liệu in sai đáp án: giữ đáp án tài liệu kèm cảnh báo hay sửa thành đáp án đúng; mặc định giữ), H-03, H-06, H-07, H-08, H-10, H-12, H-14.
Quyết định mới nhất: DECISIONS 29/12 01:3x (nghiệm thu 118, 119), 01:15 (bài Oxyz), 01:11 (PO-114).
Rủi ro: repo công khai chứa đề thật + video demo; tag lớp có 252 bài chưa chắc mà lớp là lọc cứng; 50 bài AI của lô bosung2 chưa ai đọc từng bước; hình bs2-57 / bs2-63 nằm ở input-raw ngoài git; cụm dev có thể đang bật (agent bật) → phiên chính `make down` sau lượt kiểm cuối.
