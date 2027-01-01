# E2E chế độ khách trên máy chủ thật · (Tester) Anna · K-GEOEX67
Phiên bản: v1.00 · 2027-01-01

## Kết quả
**16/16 Pass** (8 ca × 2 vai HS, GV). Playwright: **18/18 đạt**, 0 chập chờn (16 ca của brief + ca phụ 5b cho mỗi vai). Không có bug.

## Môi trường
- Mã: bản sạch `git archive f486a20b`; PostgreSQL 55489, Redis 6549, máy chủ 18489 (profile `dev,e2e`, CSDL mới `geo_e2e`), web `vite preview` 15489. Không mock, không gọi AI.
- Spec: `app/e2e/tests/s2e1/guest-real.api.spec.ts`, `guest-real.ui.spec.ts`.
- Lệnh (trong `app/e2e`, máy chủ và web đã bật):
```
GEO_E2E_RESET=0 GEO_E2E_BASE_URL=http://127.0.0.1:18489 GEO_E2E_WEB_URL=http://127.0.0.1:15489 \
GEO_E2E_WEBKIT=0 GEO_E2E_RETRIES=0 npx playwright test tests/s2e1/guest-real --project=api --project=ui-chromium --workers=2
```
Thêm `GEO_GUEST_SHOTS=<thư mục>` để chụp ảnh màn (mã khôi phục được che).

## Ca × vai
| Ca | Kiểm gì | Yêu cầu → mã trạng thái (bằng chứng) | HS | GV |
|---|---|---|---|---|
| 1 | Đăng ký khách không tên | `POST /auth/register {guest:true}` → 200; `userCode` = `guest_` + 9 chữ số, `displayName` = `userCode`, `guest:true`, `inactiveDeleteDays:30`, có mã khôi phục (`RC-***`) | Pass | Pass |
| 2 | Khách kèm `displayName` | register, `displayName` có chữ và chuỗi rỗng → 400, 400 (trường `displayName`) | Pass | Pass |
| 3 | `deleteAfter` | `GET /account/me` → 200; `guest:true`; `deleteAfter` còn 30,000 ngày (31/01/2027) | Pass | Pass |
| 4 | Đăng xuất, đăng nhập mã | `logout` → 204; `me` bằng thẻ cũ → 401; `code-login` sai mật khẩu → 400 "Mã hoặc mật khẩu chưa đúng", không có thẻ; đúng → 200; mã viết hoa có khoảng trắng → 200; `me` → `guest:true` | Pass | Pass |
| 5 | 20 lần đăng ký liên tiếp | 20 × 200, 20 mã khác nhau. Mỗi lần một IP giả (`X-Forwarded-For`, profile dev tin tiêu đề này), không đổi cấu hình | Pass | Pass |
| 6 | Tên thường bắt đầu `guest_` | `guest_123456789`, `Guest_abc`, `GUEST _1`, `  guest_x` → 400 × 4, "Tên hiển thị không được bắt đầu bằng guest_ (dành cho tài khoản khách)." | Pass | Pass |
| 7 | Màn `/hs/khach`, `/gv/khach` (chromium) | Lời (a) đúng chữ (GV thêm câu về lớp, HS không có), không có ô tên; sau khi tạo có mã và lời (b); vào khu vực có dải (c) ngày 31/01/2027 | Pass | Pass |
| 8 | Người dùng thường | register có tên → 200, `guest:false`, mã `HS-`/`GV-`; `me` → 200, không có `deleteAfter` | Pass | Pass |

## Ghi nhận (không phải lỗi)
- **Brief ghi "hạn mức đăng ký dev/test nới sẵn": không đúng.** Hạn mức vẫn là 5 tài khoản / giờ / địa chỉ mạng (PO-63, D7 dùng chung). Ca phụ 5b: cùng một IP, lần 1–5 → 200, lần 6 → 429 (cả hai vai). Đúng đặc tả.
- Hệ quả cần PO biết: một lớp dùng chung mạng chỉ tạo được 5 tài khoản (khách hoặc thường) mỗi giờ.
- `app/e2e/support/redact.ts` chỉ che thẻ, không che mật khẩu / mã khôi phục trong `http.json`. Vì vậy spec API này không dùng fixture `request`, chỉ in phương thức, đường dẫn, mã trạng thái.

## Chưa kiểm
- WebKit (iPad) và điện thoại: brief chỉ yêu cầu chromium.
- Việc dọn tài khoản sau 30 ngày (D4, D4b): ngoài 8 ca này.

## Bằng chứng
Ảnh 6 màn: `~/.claude/jobs/74cc88b7/tmp/anna66-shots/` (không commit). Log lượt chạy: `~/.claude/jobs/74cc88b7/tmp/anna66-run.log` (không chứa mật khẩu, mã khôi phục, thẻ).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-01 | Chạy lần đầu trên f486a20b: 16/16 Pass | (Tester) Anna |
