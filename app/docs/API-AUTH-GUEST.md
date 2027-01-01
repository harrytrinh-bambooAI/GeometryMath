# API định danh S2-E1 + chế độ khách
Phiên bản: v1.02 · 2027-01-01 · (Dev BE) Justin · K-GEOEX69

Nguồn: đặc tả chế độ khách K-GEOEX60-SPEC v1.01 (PO-153 TẠM, D1–D8, D4b). Trước bản này API S2-E1 chỉ được tả một dòng
trong `app/README.md` (mục "Chặng 2–3"); tài liệu này là bản API riêng đầu tiên cho phần định danh.
Mã nguồn: `server/.../iam/internal/web/CodeAuthController.java`, migration `V110`, `V415`, `V901`, `V902`.

## 1. Đăng ký · `POST /api/v1/auth/register`

Thân yêu cầu (chỉ nhận đúng các khóa này; khóa lạ → 400 `VALIDATION_FAILED`):

| Khóa | Kiểu | Ghi chú |
|---|---|---|
| `displayName` | chuỗi | Bắt buộc khi đăng ký thường (1–60 ký tự, không giống email / số điện thoại, không bắt đầu bằng `guest_` kể cả hoa thường hay có khoảng trắng trước `_`). **Không được gửi** khi `guest: true` |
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
- Đăng ký thường với tên bắt đầu bằng `guest_` → 400, trường `displayName`, câu "Tên hiển thị không được bắt đầu bằng guest_
  (dành cho tài khoản khách)." (v1.01, soát G9: giáo viên phân biệt được học sinh khách trong danh sách lớp).
- Vai, mật khẩu, thông báo riêng tư sai → 400 như đăng ký thường.
- Quá giới hạn đăng ký theo mạng → 429 `RATE_LIMITED` + `Retry-After`. Hai bộ đếm riêng, cửa sổ trượt 1 giờ, không ăn
  vào nhau (v1.02, PO-154 thay một phần D7):

  | Bộ đếm | Trần / giờ / mạng |
  |---|---|
  | Khách **Học sinh** | 60 (cấu hình `geo.s2e1.guest-student-per-hour`, từ 1 trở lên; đặt 5 để lui) |
  | Khách **Giáo viên** + đăng ký bằng tên (cả hai vai), tính chung | 5 (PO-63) |

  Khoá là HMAC của địa chỉ mạng, chỉ ở bộ nhớ (PO-71).
- Mã khách trùng 5 lần liền → 409 `CONFLICT` "Chưa tạo được mã người dùng, vui lòng thử lại." (không nêu mã nào đã có).

Mã khách (D1): `guest_` + 9 chữ số 100000000–999999999, SecureRandom; trùng mã đang có hoặc mã đã nghỉ (tài khoản đã xoá)
thì sinh lại, tối đa 5 lần. Chỉ mục duy nhất `app_user_user_code_uq` giữ ở CSDL.

## 2. Đăng nhập · `POST /api/v1/auth/code-login`

Thân: `{ "userCode", "password" }`. `userCode` nhận thêm dạng `guest_#########`: cắt mọi khoảng trắng, không phân biệt
hoa thường (`" GUEST_123456789 "` → `guest_123456789`). Lỗi dùng chung câu "Mã hoặc mật khẩu chưa đúng", khóa 10 lần sai /
15 phút như tài khoản thường. Khôi phục (`/auth/recover`) và đặt mật khẩu lần đầu cũng nhận mã khách.

Chặn dò (v1.01, soát G1/G2, áp cho **mọi** mã GV-/HS-/guest_, cả `code-login` lẫn `first-password`):

| Luật | Ngưỡng | Phản hồi |
|---|---|---|
| Đăng nhập sai theo mạng | 100 lần sai / 1 giờ trượt / địa chỉ mạng (cấu hình `geo.s2e1.login-ip-max-fails`) | 429 `RATE_LIMITED` + `Retry-After`, câu "Mạng này đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau." Chặn trước khi tra mã và băm mật khẩu, kể cả mã + mật khẩu đúng |
| Khoá theo tài khoản (có từ trước) | 10 lần sai liền | 429 "Tài khoản tạm khóa, thử lại sau 15 phút" |
| Khoá giả cho mã không có thật | 10 lần sai liền trên cùng mã | y hệt dòng trên (cùng mã lỗi, cùng câu, cùng thời gian chờ) |

- Lần sai nào cũng đếm vào trần của mạng (kể cả lúc tài khoản đang khoá); lần đúng không xoá bộ đếm. Mật khẩu tạm hết hạn
  (mật khẩu đúng) không đếm.
- Ngưỡng 100: lớp học dùng chung một mạng (NAT) vẫn đủ chỗ cho học sinh gõ nhầm; rải một mật khẩu qua 10.000 mã khách
  (cần ~90.000 lần thử cho một lần trúng) phải dùng ~900 mạng-giờ.
- Lưu trữ (PO-53, PO-71): chỉ trong bộ nhớ, khoá là HMAC (pepper máy chủ) của địa chỉ mạng và của mã, mục không đụng tới quá
  1 giờ bị dọn; không ghi bảng, không ghi nhật ký. Một nút; nhiều nút thì chuyển sang Redis có TTL 1 giờ (như giới hạn đăng ký).
- Khoá giả không đếm về 0 khi đăng nhập đúng (mã không có thật không bao giờ đúng); bộ đếm khoá giả tự về 0 sau 1 giờ không
  thử (tài khoản thật giữ bộ đếm tới lần đúng): khác biệt này không lộ gì trong vòng 10 lần thử liên tiếp.

## 3. Tài khoản của tôi · `GET /api/v1/account/me`

Thêm hai khóa:

| Khóa | Kiểu | Ghi chú |
|---|---|---|
| `guest` | bool | Luôn có |
| `deleteAfter` | chuỗi ISO-8601 UTC | Chỉ có với tài khoản khách: `last_active_at` + 30 ngày |

## 4. Hoạt động và dọn tài khoản khách (D4, D4b)

- `last_active_at` ghi khi đăng nhập và khi gọi API đã đăng nhập, tối đa 1 lần/giờ (bộ đệm trong tiến trình + điều kiện
  trong câu UPDATE). Tài khoản thường không có cột này được ghi. Lúc gọi API, câu ghi chờ khoá hàng tối đa 200 ms (cả câu
  tối đa 1 giây); hàng đang bị khoá lâu thì bỏ lượt ghi, yêu cầu API không phải chờ (v1.01, soát G8).
- Việc dọn chạy cùng lịch `AccountPurgeJob` (mặc định 03:00 giờ VN, `geo.s3e5.account-purge-cron`): khách có
  `last_active_at` **cũ hơn hẳn** 30 ngày (`last_active_at < giờ chạy − 30 ngày`; đúng bằng 30 ngày thì chưa xoá, khớp
  `deleteAfter`) bị xoá bằng đường riêng của hệ thống (không đòi mật khẩu):
  - mỗi khách một giao dịch riêng (`fn_guest_purge_one`); một khách lỗi chỉ ghi nhật ký cảnh báo (mã nội bộ, không mã người
    dùng) rồi đi tiếp, không chặn các khách sau; danh sách đi theo trang (`fn_guest_purge_candidates`, con trỏ
    `last_active_at, id`);
  - hàm khoá hàng (`FOR UPDATE SKIP LOCKED`) rồi kiểm lại mốc: khách vừa đăng nhập đúng lúc dọn không bị xoá;
  - hai hàm tự kẹp mốc về tối đa `now() − 30 ngày` và giới hạn 1–1000 hàng mỗi trang (người gọi đưa mốc sai cũng không xoá
    được khách mới dùng);
  - giáo viên khách còn lớp Đang dạy: các lớp được lưu trữ (`archived_at`) và học sinh Chờ duyệt trong các lớp đó thành Bị
    từ chối, như khi giáo viên tự lưu trữ lớp (BR-S3E6-14); lớp đã lưu trữ từ trước giữ nguyên mốc; rồi xoá tài khoản;
  - xoá theo `fn_account_delete`: bia mộ ẩn danh, xoá ngay dữ liệu riêng, mã không cấp lại, mọi phiên bị hủy; dọn vật lý
    sau 30 ngày nữa ở `fn_account_purge`;
  - học sinh trong lớp của giáo viên khách **không** bị xoá; tài khoản thường không bao giờ bị dọn.

## 5. CSDL (V901)

`app_user.is_guest boolean NOT NULL DEFAULT false`, `app_user.last_active_at timestamptz`; ràng buộc mã nhận thêm
`^guest_[1-9][0-9]{8}$` cho cả hai vai; cờ khách khớp dạng mã; chỉ mục một phần cho việc dọn; hàm
`fn_register_guest_user`, `fn_guest_purge` (SECURITY DEFINER, chỉ `geo_app` được gọi).

V902 (v1.01): bỏ `fn_guest_purge`, thay bằng `fn_guest_purge_candidates(cutoff, after_at, after_id, limit)` và
`fn_guest_purge_one(org, id, cutoff, at)` (SECURITY DEFINER, chỉ `geo_app`); ràng buộc `app_user_guest_active_ck`: khách
chưa xoá luôn có `last_active_at` (hàng cũ thiếu mốc được điền bằng `created_at` trước khi thêm ràng buộc).

## Lịch sử
- v1.02 · 2027-01-01 · PO-154: khách học sinh có bộ đếm đăng ký riêng 60/giờ/mạng, các đăng ký khác giữ 5 · (Dev BE) Justin, K-GEOEX69
- v1.01 · 2027-01-01 · sửa theo soát K-GEOEX63: chặn đăng nhập sai theo mạng + khoá giả cho mã không có thật (G1, G2),
  dọn từng khách một giao dịch, Chờ duyệt → Bị từ chối, kẹp mốc, khoá hàng, ranh `<` (G3–G7, G10, V902), touch có hạn chờ
  khoá (G8), cấm tên `guest_` (G9) · (Dev BE) Justin, K-GEOEX64
- v1.00 · 2027-01-01 · tạo mới: API đăng ký / đăng nhập / me cho chế độ khách, việc dọn 30 ngày · (Dev BE) Justin, K-GEOEX61
