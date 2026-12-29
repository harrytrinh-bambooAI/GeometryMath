# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 07:25
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x), 8 yêu cầu: (1) bài đã soạn vào kho; (2) lớp 11 / 12 là BỘ LỌC; (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải; (4) icon AI ở từng bước; (5) 128 bài chờ lời giải; (6) đẩy nhánh; (7) thử khoá API; (8) giải thích H-18 + kế hoạch `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00. CÒN LẠI: lượt kiểm cuối trên HEAD cuối → lượt bấm 4 (thử lại mục vừa sửa) → dọn → báo cáo + dòng result.

QUY ƯỚC SỐ (L-10, L-12, L-16): "N câu hỏi (M bài)". Kho: 5.656 câu hỏi (3.650 bài); lớp 11: 2.539 bài, lớp 12: 1.111 bài, chưa chắc 252; 597 bài có cờ hình; 491 bài đáp số chung rỗng; 95 bài lời giải mang cờ (nghi đáp án nguồn sai 46, đề mâu thuẫn 22, nhiều đáp án 16, đề thiếu dữ kiện 7, phụ thuộc làm tròn 4), 18 bài trong đó không có đáp số chung. Dữ liệu kho + công cụ không đổi từ bc8a71b (04:57): bảy script dữ liệu 05:05 vẫn đúng (0 lỗi).

ĐÃ XONG + NGHIỆM THU từ 06:15 (mới → cũ; chi tiết `.claude/DECISIONS.md` các dòng 29/12 06:29 → 07:22):
- 168 (Dev FE Will, b3f70f6): hai tệp ca web so câu 409 mới của PO-126. 165 (21a5666): ca màn "không mang cờ" dùng bài không cờ thật. 164 (50619df): dòng cờ trên bản nháp + màn sau chốt (DraftAnswer.tsx, draftFlags), NG-13.
- 166 (PO Mia, e5506a8): PO v1.19, PO-126 (lượt PO cuối). 162 (34f537b): PO-125.
- 163 (Dev BE Justin, 73bc4bf, ĐỔI MÃ CHẠY): BUG-S4-12 chặn bằng 409; bản nháp trả flag / warnings / answerPrinted; NG-14; hợp đồng v1.21 §14.8.
- 160 (Tester Anna, 3bec6b3): TEST-SOL-S4.md v1.03 mục I: 22 mục, Đạt 19, Lỗi 2, TBD 1. 161 (Tester Helen, 5420cc1): TEST-SOL-S4-SO-CHUOI.md v1.01 "Lượt 3": 20 mục, Đạt 13, Lỗi 1, Ghi nhận 6. (Cả hai thử trên bản TRƯỚC lô sửa PO-125.)
- 159 (Tech Lead Ben, be8c37b): REVIEW-CODE-S4.md v1.03 (soát lần 4). 157 (Justin db5f138), 156 (Will fd14cf2), 158 (Celine c57cb2e story v1.08).

LƯỢT KIỂM phiên chính TỰ CHẠY (AI giả lập):
- Trên db5f138 / fd14cf2 (TRƯỚC lô PO-125): verify 436 đơn vị (1 bỏ qua) + 451 tích hợp, 0 lỗi (06:15–06:20); bộ ca màn 172/172 (06:20–06:23); 12/12 ca nêu tên của PO-124 điểm 3 xanh.
- web-build trên 50619df: 247/247 (06:38).
- verify trên 73bc4bf bắt đầu 07:16 (mốc + log: `~/.claude/jobs/74cc88b7/tmp/verify-final4.t0`, `verify-final4.log`); lúc ghi tệp này: maven còn chạy 2 tiến trình; dòng cuối: [INFO] Tests run: 436, Failures: 0, Errors: 0, Skipped: 1 
- CHƯA CÓ lượt kiểm nào trên HEAD cuối (chờ thẻ 167 đổi chuỗi ở máy chủ).

ĐANG CHẠY (07:22): 167 (Dev BE Justin, agent mới: chuỗi 409 ở LegoSaveService.java:54 + LegoStepSolutionIT.java:1489 + hợp đồng v1.22), 169 (BA Celine: story v1.09). App thử ĐÃ TẮT (06:42).

KẾ TIẾP (tự làm, không hỏi):
1. 167 + 169 về → nghiệm thu (thẻ [done], commit đúng tệp, `grep -rn 'chưa ghi đè được' app artifacts/GEO/work/lego/ux` = 0 ngoài dòng Lịch sử).
2. HEAD cuối: `cd app && env -u GEO_AI_API_KEY make web-build` → `make verify` (đếm XML theo giờ ghi ≥ mốc) → `env -u GEO_AI_API_KEY scripts/e2e.sh tests/s2e4`. Ca đỏ → giao Dev đúng vai.
3. Bật app thử: chép `app/server/target/geo-server-0.1.0-SNAPSHOT.jar` (jar MỚI, so tài nguyên với `target/classes`, L-14) + `app/web/dist-e2e` vào `~/.claude/jobs/74cc88b7/tmp/anna-app/`, `start.sh` (8095 / 5195), `cd app && scripts/seed-reset.sh geo_e2e`, `curl -X POST http://127.0.0.1:8095/test-hooks/lego/import` (3650 bài).
4. K-GEOSOL170 (Tester, agent mới, ~12 mục, theo story v1.09): BUG-S4-12 ba đường + câu mới của PO-126; "Đề ghi" sau khi bị từ chối (ghi nhận NỢ-22); dòng cờ: `oxd5-116`, `l11d4-108`, `bs2-118`, `bs2-73`, `lop11-056` (dòng đáp án in), bài không cờ `lop11c7-ttsv-p15-vd16`, đề đã sửa chữ; NG-13; NG-14; hồi quy 1–3 → TEST-SOL-S4.md v1.04 mục J.
5. Dọn: `anna-app/stop.sh`; `make down` chỉ khi không phiên khác dùng cụm dev; chuyển `artifacts/GEO/evidence/MVP-METRICS-20261229-0134/` sang thư mục tạm của job; inbox; báo Harry bảng 8 yêu cầu + nợ + thẻ chờ → dòng result (chỉ khi lượt kiểm cuối + lượt bấm 4 xanh).

NỢ có tên: NỢ-SOL-S4-01…23. High: 02 (đáp số "Chỉnh nháp" không sang "Soạn đề"), 06 (bản nháp / bản lưu chưa có icon AI từng bước), 22 (sổ lời giải của bản lưu bị bản nháp khác cùng chữ đề ghi đè; làm cùng 02), 23 ("Kho của tôi" / "Soát lời giải" gắn "AI soạn" cho bản từ tài liệu). Medium mới: 17, 18, 19, 21. Low: 20 (AC-S4-87 gõ không dấu cần AI thật). Hạn chế khác: CR-S4-21, 26; ItemPanel.tsx 505 dòng (trần 500); 252 bài lớp "chưa chắc"; AI thật chưa thử.

MẪU GIAO VIỆC: `subagent_type` = "(Vai) Tên", Sonnet; description "(Vai) Tên XX% Task" (người bấm "n/Tổng"); Bước 0 whoami; lệnh hàng đợi chạy RIÊNG `ps -axo command | grep '[P]ython.*queue\.py'`; thẻ có lệnh kiểm ngắn; mã bài trong brief phải vừa tra (L-16). Thẻ kế: K-GEOSOL170.

Inbox còn: việc con 225–228 (gđ 4) + nợ cũ (.claude/inbox.md).
Quyết định đã chốt: `.claude/DECISIONS.md` (mới nhất 29/12 07:22); PO-110…126 đều TẠM.
Chờ Harry (boards/OWNER.md v1.29, 11 thẻ): H-18 (chạy thử AI soạn đề chặng 1, 10–15 USD; mặc định CHƯA chạy), H-21, H-19, H-20, H-03, 06, 07, 08, 10, 12, 14.
Rủi ro / chặn: khoá API chỉ dùng cho việc Harry duyệt; bộ ca màn dùng chung geo_e2e với app thử (không chạy cùng lúc); maven không chạy chồng.
