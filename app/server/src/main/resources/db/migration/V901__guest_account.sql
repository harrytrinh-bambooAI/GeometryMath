-- K-GEOEX61 · Chế độ khách (PO-153 TẠM, D1–D7, D4b): tài khoản khách có mã guest_ + 9 chữ số (vừa là tên hiển thị vừa là
-- mã đăng nhập), cho cả học sinh và giáo viên; không thu thông tin cá nhân nào. 30 ngày liền không dùng thì bị dọn.
-- Cột mới: is_guest (cờ), last_active_at (lần dùng gần nhất, cập nhật khi đăng nhập / gọi API, tối đa 1 lần/giờ).

ALTER TABLE app_user
  ADD COLUMN is_guest       boolean NOT NULL DEFAULT false,
  ADD COLUMN last_active_at timestamptz;
COMMENT ON COLUMN app_user.is_guest IS 'PO-153: tài khoản khách (mã guest_#########, không tên riêng); bị dọn khi last_active_at cũ hơn 30 ngày.';
COMMENT ON COLUMN app_user.last_active_at IS 'PO-153 D4: lần dùng gần nhất (đăng nhập hoặc gọi API đã đăng nhập), ghi tối đa 1 lần/giờ. Việc dọn khách đọc cột này.';

-- Mã người dùng: thêm dạng guest_ + 9 chữ số (chữ số đầu khác 0); guest_ nhận cả hai vai; cờ khách khớp dạng mã.
ALTER TABLE app_user DROP CONSTRAINT app_user_code_ck;
ALTER TABLE app_user ADD CONSTRAINT app_user_code_ck CHECK (
  user_code IS NULL
  OR user_code ~ '^(GV|HS)-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$'
  OR user_code ~ '^guest_[1-9][0-9]{8}$');
ALTER TABLE app_user DROP CONSTRAINT app_user_code_role_ck;
ALTER TABLE app_user ADD CONSTRAINT app_user_code_role_ck CHECK (
     user_code IS NULL
  OR (user_code LIKE 'GV-%' AND role = 'teacher')
  OR (user_code LIKE 'HS-%' AND role = 'student')
  OR (user_code ~ '^guest_' AND role IN ('teacher', 'student')));
ALTER TABLE app_user ADD CONSTRAINT app_user_guest_code_ck CHECK (user_code IS NULL OR (user_code ~ '^guest_') = is_guest);

-- Việc dọn tìm khách quá hạn theo last_active_at.
CREATE INDEX app_user_guest_active_ix ON app_user (last_active_at) WHERE is_guest AND deleted_at IS NULL;

-- Đăng ký khách: như fn_register_code_user (kiểm mã đã nghỉ, ON CONFLICT mã trùng → false để ứng dụng sinh mã khác),
-- thêm is_guest = true và last_active_at = lúc tạo.
CREATE FUNCTION fn_register_guest_user(p_id uuid, p_org uuid, p_org_name text, p_teacher boolean, p_user_code text,
                                       p_password_hash text, p_recovery_hmac bytea, p_privacy_version text,
                                       p_at timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_user_code !~ '^guest_[1-9][0-9]{8}$' THEN
    RAISE EXCEPTION 'mã khách sai dạng' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM retired_user_code WHERE code_sha256 = fn_user_code_sha256(p_user_code)) THEN
    RETURN false;
  END IF;
  INSERT INTO org (id, parent_id, kind, name) VALUES (p_org, platform_org_id(), 'group', p_org_name)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO app_user (id, org_id, role, account_kind, display_name, user_code, password_hash, recovery_hmac,
                        privacy_ack_version, privacy_ack_at, is_guest, last_active_at)
  VALUES (p_id, p_org,
          CASE WHEN p_teacher THEN 'teacher'::user_role ELSE 'student'::user_role END,
          CASE WHEN p_teacher THEN 'verified'::account_kind ELSE 'light'::account_kind END,
          p_user_code, p_user_code, p_password_hash, p_recovery_hmac, p_privacy_version, p_at, true, p_at)
  ON CONFLICT (user_code) WHERE user_code IS NOT NULL DO NOTHING;
  RETURN FOUND;
END $$;
COMMENT ON FUNCTION fn_register_guest_user IS 'PO-153: tạo tài khoản khách guest_#########, tên hiển thị = mã. Không nhận thông tin cá nhân.';

-- Dọn khách (D4, D4b): đường riêng của hệ thống, không qua bước xác nhận mật khẩu của chủ tài khoản. Khách có
-- last_active_at <= p_cutoff (giờ máy chủ − 30 ngày): giáo viên khách còn lớp Đang dạy thì lưu trữ (đóng) các lớp đó,
-- rồi xoá tài khoản theo fn_account_delete (bia mộ ẩn danh, xoá ngay dữ liệu riêng, mã không cấp lại; dọn vật lý sau
-- 30 ngày ở fn_account_purge). Học sinh trong lớp của giáo viên khách KHÔNG bị xoá. Tài khoản thường không bao giờ
-- vào đây. Trả mã nội bộ các tài khoản đã xoá (ứng dụng hủy phiên trong bộ nhớ). Lũy đẳng.
CREATE FUNCTION fn_guest_purge(p_cutoff timestamptz, p_at timestamptz, p_limit integer)
RETURNS TABLE (user_id uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE r record;
BEGIN
  FOR r IN SELECT u.org_id, u.id, u.role FROM app_user u
            WHERE u.is_guest AND u.deleted_at IS NULL AND u.last_active_at <= p_cutoff
            ORDER BY u.last_active_at, u.id LIMIT p_limit
  LOOP
    IF r.role = 'teacher' THEN
      UPDATE class SET archived_at = p_at
       WHERE org_id = r.org_id AND teacher_id = r.id AND archived_at IS NULL;
    END IF;
    IF fn_account_delete(r.org_id, r.id, p_at) THEN
      user_id := r.id;
      RETURN NEXT;
    END IF;
  END LOOP;
END $$;
COMMENT ON FUNCTION fn_guest_purge IS 'PO-153 D4/D4b: dọn tài khoản khách 30 ngày không dùng; lớp của giáo viên khách được lưu trữ.';

-- quyền: hàm mới không để PUBLIC gọi (như V418), chỉ geo_app
REVOKE ALL ON FUNCTION fn_register_guest_user(uuid, uuid, text, boolean, text, text, bytea, text, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION fn_guest_purge(timestamptz, timestamptz, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_register_guest_user(uuid, uuid, text, boolean, text, text, bytea, text, timestamptz) TO geo_app;
GRANT EXECUTE ON FUNCTION fn_guest_purge(timestamptz, timestamptz, integer) TO geo_app;
GRANT UPDATE (last_active_at) ON app_user TO geo_app;
