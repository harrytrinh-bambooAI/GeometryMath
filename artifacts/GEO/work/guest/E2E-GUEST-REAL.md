# E2E chế độ khách trên máy chủ thật · (Tester) Anna · K-GEOEX67, K-GEOEX72
Phiên bản: v1.01 · 2027-01-01

## Kết quả
**16/16 Pass** (8 ca × 2 vai HS, GV). Playwright: **18/18 đạt**, 0 chập chờn (16 ca của brief + ca phụ 5b cho mỗi vai). Không có bug.

## Bằng chứng không lộ mật khẩu / mã khôi phục (v1.01, K-GEOEX72)
Chạy lại trên `6fea49f4` + spec mới, `GEO_E2E_EVIDENCE=full`: **18/18 đạt**. Quét mọi tệp bằng chứng và 6 ảnh: 0 dòng chứa mật khẩu mẫu (`Kh-…`), mã khôi phục (`RC-…`), mã khách.

| Lượt | Đạt | trace.zip | Dòng lộ mật khẩu | Dòng lộ mã khôi phục |
|---|---|---|---|---|
| Spec cũ (`6fea49f4`) | 17/18 | 36 | 20 (trong `*.trace`) | 0 dạng chữ; ảnh khung hình trong trace không quét được bằng grep |
| Spec mới, đạt | 18/18 | 0 | 0 | 0 |
| Spec mới, cố ý làm trượt ở màn mã (3 kiểu, mỗi kiểu 2 ca) | 16/18 | 0 | 0 | 0 |

- `trace.zip = 0` nghĩa là trace đã tắt cho hai spec khách, không phải trace đã được lọc.
- Spec màn: tắt trace, video, ảnh tự động, ảnh cây trang; ảnh chụp tay che ô mật khẩu, mã người dùng, mã khôi phục, mọi chữ `guest_…`; ca trượt thì xoá cây trang khỏi lời lỗi và che giá trị trong lời lỗi trước khi ghi.
- Spec API: tắt trace. `http.json` đã được `redact.ts` che (K-GEOEX71).
- Ca 5b **đổi kỳ vọng vì yêu cầu đổi** (PO-154, `06b7b870`): khách học sinh 60 lần / giờ / mạng, lần 61 → 429 (trước: lần 6). Khách giáo viên giữ lần 6 → 429.
- Còn ngoài phạm vi: spec khác có gõ mật khẩu vẫn ghi giá trị vào trace khi bật bằng chứng; `redactTraceZip` không lọc giá trị `fill`.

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
- Hạn mức đăng ký theo địa chỉ mạng (PO-63, PO-154): khách học sinh 60 / giờ; khách giáo viên và đăng ký tên 5 / giờ. Ở v1.00 (trước PO-154) mọi loại là 5.

## Chưa kiểm
- WebKit (iPad) và điện thoại: brief chỉ yêu cầu chromium.
- Việc dọn tài khoản sau 30 ngày (D4, D4b): ngoài 8 ca này.

## Bằng chứng
Ảnh 6 màn: `~/.claude/jobs/74cc88b7/tmp/anna72-shots/` (6 ảnh có vùng che, không commit). Log lượt chạy: `~/.claude/jobs/74cc88b7/tmp/anna72-run.log` (không chứa mật khẩu, mã khôi phục, thẻ).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-01 | Bằng chứng không lộ mật khẩu / mã khôi phục; ca 5b theo PO-154; 18/18 trên 6fea49f4 | (Tester) Anna |
| v1.00 | 2027-01-01 | Chạy lần đầu trên f486a20b: 16/16 Pass | (Tester) Anna |
