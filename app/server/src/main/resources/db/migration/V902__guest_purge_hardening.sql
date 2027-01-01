-- K-GEOEX64 · Sửa việc dọn khách theo soát K-GEOEX63 (SOAT-GUEST-BE.md v1.00: G3, G4, G5, G6, G7, G10).
-- Thay fn_guest_purge (cả lô một giao dịch, tin tham số người gọi) bằng hai hàm:
--   fn_guest_purge_candidates: liệt kê khách quá hạn theo trang (keyset), chỉ đọc;
--   fn_guest_purge_one: dọn MỘT khách, ứng dụng gọi mỗi khách trong một giao dịch riêng (G4: một khách lỗi không
--   chặn cả lô, ứng dụng ghi nhật ký rồi đi tiếp).
-- Cả hai tự kẹp mốc về tối đa now() − 30 ngày và giới hạn số hàng (G5), ranh "cũ hơn 30 ngày" dùng < (G10).
-- fn_guest_purge_one khoá hàng (SKIP LOCKED) rồi kiểm lại mốc (G6: khách vừa đăng nhập không bị xoá nhầm); giáo viên
-- khách: lưu trữ lớp Đang dạy và chuyển học sinh Chờ duyệt thành Bị từ chối như ClassService.archive (G3, BR-S3E6-14).

DROP FUNCTION fn_guest_purge(timestamptz, timestamptz, integer);

-- G7: khách còn sống luôn có mốc dùng gần nhất (không thì không bao giờ bị dọn, trái D4).
UPDATE app_user SET last_active_at = created_at WHERE is_guest AND deleted_at IS NULL AND last_active_at IS NULL;
ALTER TABLE app_user ADD CONSTRAINT app_user_guest_active_ck
  CHECK (NOT is_guest OR deleted_at IS NOT NULL OR last_active_at IS NOT NULL);

CREATE FUNCTION fn_guest_purge_candidates(p_cutoff timestamptz, p_after_at timestamptz, p_after_id uuid,
                                          p_limit integer)
RETURNS TABLE (org_id uuid, user_id uuid, last_active_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE v_cutoff timestamptz := least(p_cutoff, now() - interval '30 days');
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 1000 THEN
    RAISE EXCEPTION 'p_limit phải từ 1 đến 1000' USING ERRCODE = '22023';
  END IF;
  IF v_cutoff IS NULL THEN
    RAISE EXCEPTION 'p_cutoff bắt buộc' USING ERRCODE = '22023';
  END IF;
  RETURN QUERY
    SELECT u.org_id, u.id, u.last_active_at FROM app_user u
     WHERE u.is_guest AND u.deleted_at IS NULL AND u.last_active_at < v_cutoff
       AND (p_after_at IS NULL OR (u.last_active_at, u.id) > (p_after_at, p_after_id))
     ORDER BY u.last_active_at, u.id
     LIMIT p_limit;
END $$;
COMMENT ON FUNCTION fn_guest_purge_candidates IS 'PO-153 D4: khách có last_active_at cũ hơn 30 ngày, theo trang (last_active_at, id).';

CREATE FUNCTION fn_guest_purge_one(p_org uuid, p_id uuid, p_cutoff timestamptz, p_at timestamptz)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE
  v_cutoff timestamptz := least(p_cutoff, now() - interval '30 days');
  v_role   user_role;
BEGIN
  IF v_cutoff IS NULL OR p_at IS NULL THEN
    RAISE EXCEPTION 'p_cutoff, p_at bắt buộc' USING ERRCODE = '22023';
  END IF;
  SELECT role INTO v_role FROM app_user
   WHERE org_id = p_org AND id = p_id AND is_guest AND deleted_at IS NULL AND last_active_at < v_cutoff
   FOR UPDATE SKIP LOCKED;
  IF NOT FOUND THEN
    RETURN false; -- không phải khách, đã xoá, vừa dùng lại, hoặc đang bận (đăng nhập): để lượt sau
  END IF;
  IF v_role = 'teacher' THEN
    WITH closed AS (
      UPDATE class SET archived_at = p_at
       WHERE org_id = p_org AND teacher_id = p_id AND archived_at IS NULL
      RETURNING id)
    UPDATE class_member m SET status = 'rejected'
      FROM closed c
     WHERE m.org_id = p_org AND m.class_id = c.id AND m.status = 'pending';
  END IF;
  RETURN fn_account_delete(p_org, p_id, p_at);
END $$;
COMMENT ON FUNCTION fn_guest_purge_one IS 'PO-153 D4/D4b: dọn một khách quá hạn (lưu trữ lớp, Chờ duyệt → Bị từ chối, xoá như fn_account_delete).';

REVOKE ALL ON FUNCTION fn_guest_purge_candidates(timestamptz, timestamptz, uuid, integer) FROM PUBLIC;
REVOKE ALL ON FUNCTION fn_guest_purge_one(uuid, uuid, timestamptz, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_guest_purge_candidates(timestamptz, timestamptz, uuid, integer) TO geo_app;
GRANT EXECUTE ON FUNCTION fn_guest_purge_one(uuid, uuid, timestamptz, timestamptz) TO geo_app;
