# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 05:34
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x): (1) bài đã gõ vào kho; 128 bài chờ: tài liệu có lời giải thì chép + chia bước, không có thì AI giải, GIỮ đáp án đề nếu có; (2) lớp 11 / 12 là BỘ LỌC (PO-110); (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải (PO-111, 114.1, 118.6); (4) icon AI ở từng bước (PO-112); (5) kế hoạch AI soạn đề từ đầu `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00, CHỜ Harry duyệt chặng 1 (thẻ H-18). CÒN LẠI: người bấm thử lượt 2 trên bản cuối → lượt kiểm cuối → dọn → báo cáo.

QUY ƯỚC SỐ (L-10, L-12): "N câu hỏi (M bài)" từ `python3 artifacts/GEO/work/lego/tools/coverage_dang.py`. Kho: 5.656 câu hỏi (3.650 bài); lớp 11: 2.539 bài, lớp 12: 1.111 bài, chưa chắc 252; 597 bài có cờ hình.

ĐÃ XONG giai đoạn 4 (đã nghiệm thu, mới → cũ):
- 149 (Dev FE Will, 7cd5230): bản lưu gv- hiện đầu khối "Từ tài liệu · có bước AI bổ sung", không ghép tên nguồn; băng bản lưu theo bảng PO-121 (TẠM, chờ PO-123).
- 147 (Dev BE Justin, bc8a71b): CR-S4-27 (bài gốc bị gỡ thì phiên vẫn mở, chốt được), CR-S4-28 (bản lưu theo nguồn từng bước của bài kho), GRADE-MAP.json v1.03 (+5 mã cha theo PO-122), hợp đồng v1.20.
- 148 (BA Celine, fb9111b): SOL-STORIES v1.07, SOL-S4 136 tiêu chí, nợ NỢ-SOL-S4-01…14, bước triển khai bắt buộc sau V894.
- 146 (PO Mia, eae76e4): PO v1.15, PO-122. 145 (Tech Lead Ben, 5b77ce7): REVIEW-CODE-S4 v1.02 (soát lần 3). 143, 144, 142, 140, 141, 133, 138: xem git log và DECISIONS.
- Dữ liệu: lô bosung1 64 bài / 81 câu hỏi; lô bosung2 120 bài / 129 câu hỏi; 128 bài chờ đã xử lý hết (21 chép từ tài liệu, 100 AI giải, 7 loại vì trùng).

LƯỢT KIỂM phiên chính TỰ CHẠY trên bản cuối (máy chủ bc8a71b, web 7cd5230; AI giả lập):
- 05:04 `make lego-import`: items 3650 · parts 5656 · unchanged 3650 · itemsWithoutGrade 0 · itemsWithFigure 597.
- 05:05 bảy script dữ liệu 7/7 thoát 0 (check_input, check_solutions, split_legacy --check, lint_noans, check_tags, check_grade ĐẠT 3650/3650, coverage_dang).
- 05:10–05:15 `scripts/e2e.sh tests/s2e4`: 164/164 đạt, 0 chập chờn (`app/e2e/evidence/20261229-051048/`).
- 05:32 `make web-build`: thoát 0, 240/240 ca đơn vị web.
- `make verify`: chạy nền từ 05:32, CHƯA có kết quả lúc viết (lượt do lệnh đóng thẻ 147 chạy 04:57: 435 đơn vị + 445 tích hợp, 0 lỗi).

ĐANG CHẠY (giao 05:30, Sonnet):
- K-GEOSOL150 (Tester) Anna: 29 mục phần mới + phần vừa sửa → `artifacts/GEO/work/lego/ux/sol-s4/tester/TEST-SOL-S4.md` v1.02 mục H, ảnh `R2-*`.
- K-GEOSOL151 (Tester) Helen: so đúng chuỗi 26 tiêu chí đã Đạt → `tester/TEST-SOL-S4-SO-CHUOI.md` v1.00, ảnh `SC-*`.
- K-GEOSOL152 (PO) Mia: PO-123, phân xử 3 điểm đội tự quyết tạm → SOL-PROVENANCE-PO.md v1.16.
- App cho người bấm thử: `~/.claude/jobs/74cc88b7/tmp/anna-app/` (start.sh / stop.sh; máy chủ cổng 8095, web cổng 5195, CSDL geo_e2e đặt lại + nạp kho 05:23). Bộ ca màn `scripts/e2e.sh` dùng chung geo_e2e → KHÔNG chạy khi người bấm thử đang làm.

KẾ TIẾP:
1. Ba thẻ về → nghiệm thu (thẻ [done], đọc dòng tổng + từng lỗi, mở vài ảnh). Lỗi mới → Dev đúng vai sửa có ca đỏ trước → dựng lại bản thử → thử lại đúng mục đó. PO-123 có điểm ĐỔI → Dev sửa → BA story bản kế.
2. Mã có đổi sau 7cd5230 thì chạy lại: `cd app && make web-build`, `make verify`, `env -u GEO_AI_API_KEY scripts/e2e.sh tests/s2e4` (sau khi tắt app thử).
3. Dọn: `anna-app/stop.sh`; `make down` chỉ khi không phiên khác dùng cụm dev; chuyển `artifacts/GEO/evidence/MVP-METRICS-20261229-0134/` sang thư mục tạm của job.
4. Báo Harry: bảng 8 yêu cầu ✅/❌ + bằng chứng + ảnh + nợ + thẻ chờ + lỗi công cụ hàng đợi (L-13) → dòng result.

NỢ có tên (SOL-STORIES v1.07): NỢ-SOL-S4-01 … 14 (High: 02 hai màn giữ hai bản đáp số; 06 bản nháp chưa có icon AI từng bước). Hạn chế: CR-S4-21, CR-S4-26; 50 bài AI của lô bosung2 chưa ai đọc từng bước; 252 bài lớp "chưa chắc".

MẪU GIAO VIỆC: `subagent_type` = "(Vai) Tên"; description "(Vai) Tên XX% Task" (người bấm thử: "n/Tổng"); Bước 0 whoami; brief 7 phần; lệnh xem hàng đợi chạy RIÊNG `ps -axo command | grep '[P]ython.*queue\.py'` (L-13, L-15); thẻ kế: K-GEOSOL153.

Inbox còn: việc con 216–220 (gđ 4) + nợ cũ 104–126, 156–215 (.claude/inbox.md).
Quyết định đã chốt: `.claude/DECISIONS.md` (mới nhất 29/12 05:06: nghiệm thu 146 + 148 + 147, PO-122).
Chờ Harry (boards/OWNER.md v1.28): H-18 (chạy thử AI soạn đề chặng 1, 10–15 USD; mặc định CHƯA chạy), H-19, H-20, H-03, H-06, H-07, H-08, H-10, H-12, H-14.
Rủi ro / chặn: công cụ hàng đợi của kit ghi đè thẻ khi hai lệnh chồng nhau (L-13, 2 lần); mọi quyết định PO-110…123 là TẠM; khoá API chỉ dùng cho việc Harry duyệt.
