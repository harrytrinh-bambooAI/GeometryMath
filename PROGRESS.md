# PROGRESS · GeometryMath (GEO) · cập nhật 29/12/2026 07:57
Mục tiêu hiện tại: SOL-ALL GIAI ĐOẠN 4 (lời Harry 28/12 23:5x + trả lời 29/12 00:1x), 8 yêu cầu: (1) bài đã soạn vào kho; (2) lớp 11 / 12 là BỘ LỌC; (3) "AI soạn 100%" CHỈ cho bài AI soạn cả đề + đáp án + lời giải; (4) icon AI ở từng bước; (5) 128 bài chờ lời giải; (6) đẩy nhánh; (7) thử khoá API; (8) giải thích H-18 + kế hoạch `artifacts/GEO/work/lego/PLAN-AI-SOAN-DE.md` v1.00. CÒN LẠI: lượt bấm 4 đang chạy → lượt kiểm cuối trên HEAD cuối → story v1.10 → dọn → báo cáo + dòng result.

QUY ƯỚC SỐ (L-10, L-12, L-16): "N câu hỏi (M bài)". Số tra CSDL 07:57 (dev và bản thử vừa nạp từ bản cuối giống nhau): kho 5.656 câu hỏi (3.650 bài); lớp 11: 2.539 bài (3.931 câu hỏi), lớp 12: 1.111 bài (1.725 câu hỏi), lớp 10: 0. LƯU Ý: lớp đọc ở bảng `lego_item_grade` (bảng bộ lọc dùng); cột `lego_item.grade` là lớp thô cũ của dữ liệu đầu vào (2.219 / 1.431), KHÔNG dùng để báo cáo. Lời giải: 3.650 / 3.650 bài (từ tài liệu 2.396, AI 1.176, trộn 78); 95 bài lời giải mang cờ; 491 bài đáp số chung rỗng; 597 bài có cờ hình; lô bosung1 64 bài, bosung2 120 bài.

ĐÃ XONG + NGHIỆM THU từ 07:25 (chi tiết `.claude/DECISIONS.md` các dòng 29/12 07:31 → 07:55):
- 167 (Dev BE Justin, d7d9587): câu 409 của "Chốt đề" theo PO-126 điểm 1, hợp đồng v1.22; chuỗi khớp từng ký tự với tệp PO (script).
- 168 (Dev FE Will, b3f70f6), 169 (BA Celine, 9b7f6c4: story v1.09, SOL-S4 183 tiêu chí, đủ NỢ-SOL-S4-18…23).

LƯỢT KIỂM phiên chính TỰ CHẠY (AI giả lập):
- `make verify` trên 73bc4bf (07:16–07:29): VERIFY OK, 436 ca đơn vị (1 bỏ qua) + 458 ca tích hợp, 0 lỗi.
- `make web-build` trên e7ec3ba (07:30): 247/247, dựng sạch.
- `scripts/e2e.sh tests/s2e4` trên d7d9587 (07:38–07:47): 182/184, hỏng MỘT ca mới ở hai trình duyệt (`lego-sol.ui.spec.ts:500`, ca của PO-125 điểm 2) → thẻ 173. Bằng chứng `app/e2e/evidence/20261229-073854/`.
- CHƯA CÓ: verify và trọn bộ ca màn trên HEAD cuối (chờ thẻ 170, 173).

ĐANG CHẠY (07:53, bốn suất Sonnet):
- 170 (Dev BE Justin): viết ca cho hai tiêu chí mở lại AC-S4-68, 71 (story ghi "đã kiểm ở tầng API" mà không có ca).
- 171 (Tester Anna): lượt bấm 4, J-01…J-17 (chốt đề và bản lưu) → TEST-SOL-S4.md v1.04.
- 172 (Tester Helen): lượt bấm 4, L4-01…L4-17 (dòng cờ và trao đổi, có 390 px) → TEST-SOL-S4-SO-CHUOI.md v1.02.
- 173 (Dev FE Will): sửa ca màn hỏng; chạy riêng ca trên app thử với `GEO_E2E_RESET=0`.
- APP THỬ ĐANG BẬT từ bản cuối d7d9587 (07:52): web 5195, API 8095, pid trong `~/.claude/jobs/74cc88b7/tmp/anna-app/{server,web}.pid`; tắt bằng `anna-app/stop.sh`.

KẾ TIẾP (tự làm, không hỏi):
1. 170 về → `cd app && env -u GEO_AI_API_KEY make verify` (xem maven rảnh trước; chạy song song với người bấm được vì khác CSDL).
2. 171 + 172 về → nghiệm thu hai báo cáo; lỗi mới → PO phân loại (PO-127) → sửa hoặc ghi nợ.
3. `anna-app/stop.sh` → sau commit của 173: `env -u GEO_AI_API_KEY scripts/e2e.sh tests/s2e4` (KHÔNG chạy khi còn người bấm: chung CSDL geo_e2e).
4. BA story v1.10: kết quả lượt 4, tên ca của AC-S4-68 / 71, hiện tượng ở mục J-10 vào NỢ-SOL-S4-22.
5. Dọn (chuyển `artifacts/GEO/evidence/MVP-METRICS-20261229-0134/` sang thư mục tạm của job; `make down` chỉ khi không phiên khác dùng cụm dev) → PROGRESS, inbox → báo Harry bảng 8 yêu cầu + nợ + thẻ chờ → dòng result.

NỢ có tên: NỢ-SOL-S4-01…23. High: 02 (đáp số "Chỉnh nháp" không sang "Soạn đề"), 06 (bản nháp / bản lưu chưa có icon AI từng bước), 22 (sổ lời giải của bản lưu bị bản nháp cùng chữ đề ghi đè; làm cùng 02), 23 ("Kho của tôi" / "Soát lời giải" gắn "AI soạn" cho bản từ tài liệu). Hạn chế khác: CR-S4-21, 26; ItemPanel.tsx 505 dòng (trần 500); 252 bài lớp "chưa chắc"; AI thật chưa thử; AC-S4-87 gõ không dấu (NỢ-20).

MẪU GIAO VIỆC: `subagent_type` = "(Vai) Tên", Sonnet; description "(Vai) Tên XX% Task" (người bấm "n/Tổng"); Bước 0 whoami; lệnh hàng đợi chạy RIÊNG `ps -axo command | grep '[P]ython.*queue\.py'`; mã bài trong brief phải vừa tra (L-16). Thẻ kế: K-GEOSOL174.

Inbox còn: việc con 225–228 (gđ 4) + nợ cũ (.claude/inbox.md).
Quyết định đã chốt: `.claude/DECISIONS.md` (mới nhất 29/12 07:55); PO-110…126 đều TẠM.
Chờ Harry (boards/OWNER.md v1.29, 11 thẻ): H-18 (chạy thử AI soạn đề chặng 1, 10–15 USD; mặc định CHƯA chạy), H-21, H-19, H-20, H-03, 06, 07, 08, 10, 12, 14.
Rủi ro / chặn: khoá API chỉ dùng cho việc Harry duyệt; bộ ca màn dùng chung geo_e2e với app thử; maven không chạy chồng.
