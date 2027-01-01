# Soát độc lập máy chủ chế độ khách (K-GEOEX63)
Phiên bản: v1.01 · 01/01/2027 · (Tech Lead) Ben; cột "Đã sửa ở commit" do (Dev BE) Justin thêm (K-GEOEX64)

Phạm vi: `git diff 944e53b1 0513d256` (K-GEOEX61, Justin) so với đặc tả `K-GEOEX60-SPEC.md` v1.01 (PO-153 D1–D7, D4b).
Cách soát: đọc mã và migration, đối chiếu với đường sẵn có (`ClassService.archive`, `fn_account_delete`, `authenticate`). Chỉ báo lỗi, không sửa mã.
**Chưa chạy test** (máy đang tải nặng; các lỗi dưới đây đọc ra từ mã, không cần chạy để thấy). Số dòng tính theo commit 0513d256.

Mức: **Chặn** = phải sửa trước khi bật cho người dùng · **Nên sửa** = sửa trong lượt này · **Nhỏ** = ghi nợ được.

## Kết luận
Đúng đặc tả ở phần lớn: D1 (SecureRandom, 9 chữ số, ON CONFLICT + mã đã nghỉ, thử 5 lần, lỗi chung), D2, D3 (chuẩn hoá hoa thường, khoảng trắng), D4 (cờ, nhịp 1 giờ, dọn hằng ngày), D4b (đường dọn riêng, lưu trữ lớp, học sinh giữ nguyên), D6, D7 (dùng chung RegistrationLimiter). Quyền hàm mới trong V901 đúng mẫu V418 (REVOKE PUBLIC, `SET search_path`, chỉ `geo_app`).
Không có lỗi mức Chặn. Có 4 lỗi Nên sửa (2 về dò mã khách, 2 về việc dọn) và 7 lỗi Nhỏ; test thiếu 8 ca.

## Lỗi

| # | Mức | Tệp:dòng | Tình huống hỏng cụ thể | Cách sửa gợi ý | Đã sửa ở commit |
|---|---|---|---|---|---|
| G1 | Nên sửa | `CodeAuthService.java:345-380` (`authenticate`) | Đăng nhập không có giới hạn theo mạng, chỉ khoá theo tài khoản sau 10 lần sai. Không gian mã khách chỉ 9×10⁸ (dày hơn mã GV-/HS- 32⁸ ≈ 10¹² khoảng 1.000 lần), mật khẩu chỉ cần 8 ký tự; người "dùng thử không lo" hay đặt `12345678`. Kẻ xấu rải một mật khẩu phổ biến lên mã `guest_` ngẫu nhiên (password spraying): mỗi mã chỉ thử 1 lần nên không bao giờ chạm khoá 10 lần. Có 10.000 khách thì cứ ~90.000 lần thử trúng một mã có thật; mỗi lần thử tốn một lần băm mật khẩu của máy chủ (vừa chiếm tài khoản, vừa làm nặng CPU). | Thêm giới hạn đăng nhập sai theo mạng (dùng khung của `RegistrationLimiter`, khoá theo `ipKey`), áp cho mọi mã, ít nhất cho mã `guest_`. Cân nhắc cấm vài mật khẩu quá phổ biến khi tạo khách. Việc này là đổi luật đăng nhập chung: cần PO chốt (đề xuất ghi PO-DECISIONS). | 050a686d · `LoginThrottle`: 100 lần sai/giờ/mạng (HMAC, ≤ 1 giờ), chặn trước khi tra mã và băm; mọi mã |
| G2 | Nên sửa | `CodeAuthService.java:354-380` | Lộ việc mã đã tồn tại: mã không có thật luôn trả `MSG_LOGIN`; mã có thật sau 10 lần sai trả "Tài khoản tạm khóa, thử lại sau 15 phút" (429). Với 11 lần gọi/mã, kẻ xấu biết chắc `guest_#########` nào là tài khoản thật, trái câu "không lộ ID nào đã tồn tại" của đặc tả. (Lỗi có từ trước cho mã GV-/HS-, nhưng với mã khách dày hơn thì dò được.) Kèm theo: ai cũng khoá được tài khoản khách của người khác 15 phút. | Cùng cách với G1 (giới hạn theo mạng chặn trước khi dò được); hoặc với mã không tồn tại cũng trả 429 giả sau 10 lần sai trong cửa sổ theo mạng. Thêm ca test. | 050a686d · mã không có thật bị khoá giả 10 lần / 15 phút, cùng 429 và câu như tài khoản thật |
| G3 | Nên sửa | `V901__guest_account.sql:69-72` (`fn_guest_purge`) | Lưu trữ lớp của giáo viên khách chỉ đặt `archived_at`, bỏ bước `rejectPending` mà đường lưu trữ chuẩn `ClassService.archive` (`ClassService.java:219-229`, BR-S3E6-14) luôn làm cùng giao dịch. Học sinh đang "Chờ duyệt" trong lớp đó kẹt mãi ở `pending` trong lớp đã đóng, không có giáo viên nào duyệt được nữa. | Trong vòng lặp, sau `UPDATE class ... archived_at` thêm `UPDATE class_member SET status = 'rejected' WHERE org_id = r.org_id AND class_id IN (lớp vừa lưu trữ) AND status = 'pending'`. Thêm ca test có học sinh pending. | 050a686d · V902 `fn_guest_purge_one`: lưu trữ lớp kèm Chờ duyệt → Bị từ chối |
| G4 | Nên sửa | `V901__guest_account.sql:65-77`, `GuestPurge.java:46` | Một hàng lỗi chặn cả việc dọn mãi mãi: cả lô 200 chạy trong một giao dịch; nếu `fn_account_delete` (hay `fn_account_purge_rows`, trigger `app_user_kb_qa_erase`…) ném lỗi cho một khách, cả lô rollback. Vì `ORDER BY last_active_at` nên hàng đó luôn đứng đầu, ngày nào cũng hỏng lại, không khách nào được dọn nữa; nhật ký chỉ có một dòng cảnh báo. | Bọc từng khách trong `BEGIN … EXCEPTION WHEN OTHERS THEN … END` (giao dịch con) trong `fn_guest_purge`, bỏ qua hàng lỗi và trả số hàng lỗi để ứng dụng ghi nhật ký; hoặc `ORDER BY` kèm bỏ qua hàng đã lỗi. | 050a686d · mỗi khách một giao dịch, lỗi ghi nhật ký rồi đi tiếp, con trỏ (last_active_at, id) |
| G5 | Nhỏ | `V901__guest_account.sql:60-67` | `fn_guest_purge` là SECURITY DEFINER và tin `p_cutoff`, `p_limit` do người gọi đưa: một chỗ lỗi ở ứng dụng (hoặc chèn SQL) gọi `fn_guest_purge(now(), now(), NULL)` là xoá mọi khách, kể cả khách vừa dùng (`LIMIT NULL` = không giới hạn). | Trong hàm tự chặn: `p_cutoff := least(p_cutoff, now() - interval '30 days')`, `p_limit` bắt buộc 1–1000. | 050a686d · hai hàm mới kẹp mốc `least(p_cutoff, now() − 30 ngày)`, `p_limit` 1–1000 |
| G6 | Nhỏ | `V901__guest_account.sql:65-73` | Đua giữa dọn và dùng lại: vòng `FOR r IN SELECT` không khoá hàng; khách đăng nhập đúng lúc (touch đã ghi `last_active_at` mới) vẫn bị `fn_account_delete` xoá, vì hàm này không kiểm lại mốc. Cửa sổ nhỏ (03:00 giờ VN), nhưng là xoá nhầm người đang dùng. | `SELECT … FOR UPDATE SKIP LOCKED` trong vòng lặp, hoặc kiểm lại `last_active_at <= p_cutoff` sau khi khoá hàng rồi mới lưu trữ lớp và xoá. | 050a686d · `FOR UPDATE SKIP LOCKED` + kiểm lại mốc trong cùng câu |
| G7 | Nhỏ | `V901__guest_account.sql:5-7, 23` | Không có ràng buộc "khách còn sống thì `last_active_at` khác NULL". Khách nào có `last_active_at` NULL (sửa tay, nhập dữ liệu, lỗi sau này) thì `<= p_cutoff` luôn sai, tài khoản sống mãi, trái D4. | `CHECK (NOT is_guest OR deleted_at IS NOT NULL OR last_active_at IS NOT NULL)`; hoặc trong dọn dùng `coalesce(last_active_at, created_at)`. | 050a686d · ràng buộc `app_user_guest_active_ck` (điền `created_at` cho hàng thiếu trước) |
| G8 | Nhỏ | `SessionGuardFilter.java:65`, `GuestActivity.java:38-55` | Lần đầu mỗi giờ của mỗi người dùng (mọi người, không chỉ khách) chạy một câu UPDATE đồng bộ trên luồng yêu cầu, ngoài giao dịch, không có giới hạn thời gian. Nếu hàng `app_user` đang bị khoá lâu (ví dụ `lockByCode … FOR UPDATE` khi băm mật khẩu, hoặc việc dọn) yêu cầu API chờ theo. Song song thì an toàn (câu UPDATE có điều kiện, nhiều yêu cầu cùng lúc chỉ ghi 1 lần, không khoá chết), chỉ là độ trễ. Tài khoản thường tốn một UPDATE vô ích mỗi giờ. | Đặt `SET LOCAL lock_timeout`/`statement_timeout` ngắn cho câu touch, hoặc chỉ touch khi biết là khách (đưa cờ khách vào thẻ hay đệm), hoặc chạy nền không chặn yêu cầu. | 050a686d · câu touch lúc gọi API chạy trong giao dịch có `lock_timeout` 200 ms, `statement_timeout` 1 s |
| G9 | Nhỏ | `CodeAuthService.java:277-298` (`cleanName`) | Tài khoản thường đặt được tên hiển thị `guest_123456789` (không bị luật email / số điện thoại chặn vì có chữ). Trong danh sách lớp, giáo viên không phân biệt được với học sinh khách thật, và khi khách đó bị dọn thì một người mang tên giống vẫn còn. | Chặn tên hiển thị bắt đầu bằng `guest_` (không phân biệt hoa thường) ở đăng ký thường và đổi tên. | 050a686d · `cleanName` chặn tên bắt đầu bằng `guest_` (hoa thường, khoảng trắng trước `_`); chưa có đường đổi tên |
| G10 | Nhỏ | `V901__guest_account.sql:66`, `GuestPurge.java:43` | Ranh 30 ngày dùng `<=`: khách có `last_active_at` đúng bằng now − 30 ngày bị xoá, trong khi đặc tả nói "cũ hơn 30 ngày". Không thấy hại thực tế (lịch chạy 03:00 nên thường trễ hơn), chỉ là lệch chữ với đặc tả và `deleteAfter` ở `/me`. | Dùng `<` cho khớp đặc tả, hoặc ghi rõ trong tài liệu API. Múi giờ: không có lỗi (so sánh `timestamptz`, lịch chạy theo giờ VN chỉ ảnh hưởng giờ chạy). | 050a686d · dùng `<` (đúng 30 ngày chưa xoá, khớp `deleteAfter`) |
| G11 | Nhỏ | `GuestModeIT.java:359, 385` | Test dọn khẳng định `purgeInactive(...) == 2` và lượt sau `== 0` trên CSDL dùng chung: cụm có sẵn khách cũ hơn 30 ngày (do test khác hay dữ liệu dev) thì test đỏ; tệ hơn, chạy test này trên cụm dev chung sẽ **xoá thật** mọi khách cũ của người khác. | Khẳng định theo từng mã (đã có `userRow`), không theo tổng; chỉ chạy trên cụm riêng của test. | 050a686d · test dọn chỉ đụng khách do ca tạo (`purge(now, created::contains)`), khẳng định theo từng mã |

## Ràng buộc mã trong V901 (mục 5 của brief)
Không để lọt mã sai: `app_user_code_ck` thêm đúng nhánh `^guest_[1-9][0-9]{8}$` (neo đầu cuối), hai nhánh GV-/HS- giữ nguyên; `app_user_code_role_ck` dựa vào `code_ck` nên vẫn chặt; `app_user_guest_code_ck` buộc cờ khớp dạng mã. Dữ liệu có sẵn: cột mới có mặc định hằng (PostgreSQL thêm nhanh, không viết lại bảng), các ràng buộc mới đều đúng với hàng cũ (mã GV-/HS-, `is_guest = false`). Việc thêm CHECK có quét cả bảng dưới khoá độc quyền, chấp nhận được với cỡ bảng hiện nay. Bia mộ của khách (`user_code` NULL, `is_guest` vẫn true) qua được ràng buộc; chỉ mục dọn loại hàng đã xoá.

## Test còn thiếu
1. Đăng nhập sai nhiều lần trên mã khách: lộ tồn tại (G2) và rải mật khẩu qua nhiều mã (G1).
2. Dọn giáo viên khách có học sinh Chờ duyệt (G3); có lớp đã lưu trữ từ trước; có đề / bài giao (bia mộ được giữ ở lượt dọn vật lý).
3. Một hàng lỗi trong lô dọn không chặn các hàng khác (G4).
4. Ranh đúng 30 ngày và 30 ngày − 1 giây (G10).
5. D7: đăng ký khách chạm trần RegistrationLimiter → 429, và dùng chung bộ đếm với đăng ký thường.
6. `guest: true` kèm `displayName: ""` hoặc chỉ khoảng trắng (mã hiện trả 400, đúng, nhưng chưa có ca giữ hành vi này).
7. Khôi phục mật khẩu bằng mã khôi phục với mã khách (`/auth/recover`, dạng `GUEST_ 123…`).
8. Đăng nhập khi `last_active_at` mới 30 phút không ghi lại (kiểm điều kiện của câu SQL, không chỉ bộ đệm trong tiến trình); ca cadence hiện tại chỉ chứng minh bộ đệm.

## Test đã thêm (K-GEOEX64)
Cả 8 ca ở mục trên có trong `GuestModeIT` (ca 1: `loginLockDoesNotRevealWhichCodeExists`, `loginSprayingIsThrottledPerNetwork`,
`codeLoginHttpUsesClientIp`; ca 2: `purgeGuestTeacherRejectsPendingAndKeepsTombstone`, chưa có ca đề / bài giao riêng: bia mộ
được kiểm bằng khoá ngoại của lớp; ca 3: `GuestHardeningUnitTest.oneFailingGuestDoesNotBlockTheBatch`; ca 4:
`purgeBoundaryIsStrictlyOlderThan30Days`; ca 5: `guestRegistrationSharesNetworkLimit`; ca 6: `guestWithBlankNameRejected`;
ca 7: `recoverWithGuestCode`; ca 8: `loginWithin1HourDoesNotRewriteLastActive`), thêm `purgeFunctionClampsCutoff` (G5),
`normalNameCannotLookLikeGuestCode` (G9).

## Lịch sử
- v1.01 · 01/01/2027 · thêm cột "Đã sửa ở commit" và mục test đã thêm (K-GEOEX64) · (Dev BE) Justin
- v1.00 · 01/01/2027 · tạo mới: 11 lỗi (0 Chặn, 4 Nên sửa, 7 Nhỏ), 8 ca test thiếu · (Tech Lead) Ben
