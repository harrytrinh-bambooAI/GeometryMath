# API định danh S2-E1 + chế độ khách
Phiên bản: v1.00 · 2027-01-01 · (Dev BE) Justin · K-GEOEX61

Nguồn: đặc tả chế độ khách K-GEOEX60-SPEC v1.01 (PO-153 TẠM, D1–D8, D4b). Trước bản này API S2-E1 chỉ được tả một dòng
trong `app/README.md` (mục "Chặng 2–3"); tài liệu này là bản API riêng đầu tiên cho phần định danh.
Mã nguồn: `server/.../iam/internal/web/CodeAuthController.java`, migration `V110`, `V415`, `V901`.

## 1. Đăng ký · `POST /api/v1/auth/register`

Thân yêu cầu (chỉ nhận đúng các khóa này; khóa lạ → 400 `VALIDATION_FAILED`):

| Khóa | Kiểu | Ghi chú |
|---|---|---|
| `displayName` | chuỗi | Bắt buộc khi đăng ký thường (1–60 ký tự, không giống email / số điện thoại). **Không được gửi** khi `guest: true` |
| `role` | `teacher` \| `student` | Bắt buộc |
| `password` | chuỗi | 8–64 ký tự |
| `privacyAck` | bool | Phải `true` |
| `privacyVersion` | chuỗi | Bằng phiên bản ở `GET /api/v1/auth/privacy-notice` |
| `guest` | bool | Mới (PO-153). `true` = tài khoản khách |

Phản hồi 200:

| Khóa | Đăng ký thường | Tài khoản khách |
|---|---|---|
| `token`, `role` (`TEACHER`/`STUDENT`), `userId`, `recoveryCode` | có | có |
| `userCode` | `GV-XXXX-XXXX` / `HS-XXXX-XXXX` | `guest_123456789` |
| `displayName` | tên đã nhập | = `userCode` |
| `guest` | `false` | `true` |
| `inactiveDeleteDays` | không có | `30` |

Lỗi:
- `guest: true` kèm `displayName` (kể cả chuỗi rỗng) → 400 `VALIDATION_FAILED`, trường `displayName`, câu "Tài khoản khách không nhận tên hiển thị."
- Vai, mật khẩu, thông báo riêng tư sai → 400 như đăng ký thường.
- Quá giới hạn đăng ký theo mạng (dùng chung `RegistrationLimiter`, D7) → 429 `RATE_LIMITED` + `Retry-After`.
- Mã khách trùng 5 lần liền → 409 `CONFLICT` "Chưa tạo được mã người dùng, vui lòng thử lại." (không nêu mã nào đã có).

Mã khách (D1): `guest_` + 9 chữ số 100000000–999999999, SecureRandom; trùng mã đang có hoặc mã đã nghỉ (tài khoản đã xoá)
thì sinh lại, tối đa 5 lần. Chỉ mục duy nhất `app_user_user_code_uq` giữ ở CSDL.

## 2. Đăng nhập · `POST /api/v1/auth/code-login`

Thân: `{ "userCode", "password" }`. `userCode` nhận thêm dạng `guest_#########`: cắt mọi khoảng trắng, không phân biệt
hoa thường (`" GUEST_123456789 "` → `guest_123456789`). Lỗi dùng chung câu "Mã hoặc mật khẩu chưa đúng", khóa 10 lần sai /
15 phút như tài khoản thường. Khôi phục (`/auth/recover`) và đặt mật khẩu lần đầu cũng nhận mã khách.

## 3. Tài khoản của tôi · `GET /api/v1/account/me`

Thêm hai khóa:

| Khóa | Kiểu | Ghi chú |
|---|---|---|
| `guest` | bool | Luôn có |
| `deleteAfter` | chuỗi ISO-8601 UTC | Chỉ có với tài khoản khách: `last_active_at` + 30 ngày |

## 4. Hoạt động và dọn tài khoản khách (D4, D4b)

- `last_active_at` ghi khi đăng nhập và khi gọi API đã đăng nhập, tối đa 1 lần/giờ (bộ đệm trong tiến trình + điều kiện
  trong câu UPDATE). Tài khoản thường không có cột này được ghi.
- Việc dọn chạy cùng lịch `AccountPurgeJob` (mặc định 03:00 giờ VN, `geo.s3e5.account-purge-cron`): khách có
  `last_active_at` cũ hơn 30 ngày bị xoá bằng đường riêng của hệ thống `fn_guest_purge` (không đòi mật khẩu):
  - giáo viên khách còn lớp Đang dạy: các lớp được lưu trữ (`archived_at`), rồi xoá tài khoản;
  - xoá theo `fn_account_delete`: bia mộ ẩn danh, xoá ngay dữ liệu riêng, mã không cấp lại, mọi phiên bị hủy; dọn vật lý
    sau 30 ngày nữa ở `fn_account_purge`;
  - học sinh trong lớp của giáo viên khách **không** bị xoá; tài khoản thường không bao giờ bị dọn.

## 5. CSDL (V901)

`app_user.is_guest boolean NOT NULL DEFAULT false`, `app_user.last_active_at timestamptz`; ràng buộc mã nhận thêm
`^guest_[1-9][0-9]{8}$` cho cả hai vai; cờ khách khớp dạng mã; chỉ mục một phần cho việc dọn; hàm
`fn_register_guest_user`, `fn_guest_purge` (SECURITY DEFINER, chỉ `geo_app` được gọi).

## Lịch sử
- v1.00 · 2027-01-01 · tạo mới: API đăng ký / đăng nhập / me cho chế độ khách, việc dọn 30 ngày · (Dev BE) Justin, K-GEOEX61
