-- T-261128-79 · UAT-13 (owner UAT 28/11): giáo viên "Soát ngay" bài giảng mở từ từ khóa ngay trong hộp bài giảng.
-- Bài giảng là nội dung nền tảng (org nền tảng, geo_app chỉ đọc): ghi duyệt / trả lại qua hàm SECURITY DEFINER,
-- hàm tự kiểm người gọi là giáo viên đang hoạt động của tổ chức mình (phòng thủ hai lớp; tầng dịch vụ đã kiểm vai).
-- Quy tắc ai được duyệt KHÔNG đổi (PO): MVP mọi giáo viên đang hoạt động; nhật ký ghi người duyệt + giờ.
-- Khoảng migration TẠM V865–V874 (PLAN chưa cấp cho T-261128-79; T-261128-78 chạy song song).

ALTER TABLE lecture
  ADD COLUMN review_status text NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'returned')),
  ADD COLUMN reviewed_by uuid,
  ADD COLUMN reviewed_org uuid,
  ADD COLUMN reviewed_at timestamptz,
  ADD COLUMN return_reason text CHECK (return_reason IS NULL OR length(return_reason) BETWEEN 5 AND 500);
COMMENT ON COLUMN lecture.review_status IS 'UAT-13: pending | approved | returned (giáo viên soát tại hộp bài giảng).';

CREATE TABLE lecture_review_log (
  id          uuid PRIMARY KEY,
  org_id      uuid NOT NULL,
  lecture_id  uuid NOT NULL,
  user_id     uuid NOT NULL,
  action      text NOT NULL CHECK (action IN ('approve', 'return')),
  reason      text CHECK (reason IS NULL OR length(reason) BETWEEN 5 AND 500),
  body_edited boolean NOT NULL DEFAULT false,
  at          timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (org_id, user_id) REFERENCES app_user (org_id, id)
);
CREATE INDEX lecture_review_log_lecture_idx ON lecture_review_log (lecture_id, at DESC);
COMMENT ON TABLE lecture_review_log IS 'UAT-13: nhật ký duyệt / trả lại bài giảng (người duyệt + giờ). Ghi qua fn_lecture_review.';

-- Trả: 1 = đã ghi; 0 = không phải giáo viên đang hoạt động / không thấy bài giảng.
CREATE FUNCTION fn_lecture_review(p_org uuid, p_user uuid, p_slug text, p_action text, p_reason text, p_body text,
                                  p_log uuid, p_at timestamptz)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp
AS $$
DECLARE l_id uuid;
BEGIN
  IF p_action NOT IN ('approve', 'return') THEN
    RETURN 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM app_user u WHERE u.org_id = p_org AND u.id = p_user AND u.role = 'teacher'
                 AND u.deactivated_at IS NULL) THEN
    RETURN 0;
  END IF;
  SELECT l.id INTO l_id FROM lecture l WHERE l.org_id = platform_org_id() AND l.slug = p_slug FOR UPDATE;
  IF l_id IS NULL THEN
    RETURN 0;
  END IF;
  UPDATE lecture l
     SET body            = COALESCE(NULLIF(btrim(p_body), ''), l.body),
         review_status   = CASE WHEN p_action = 'approve' THEN 'approved' ELSE 'returned' END,
         human_reviewed  = (p_action = 'approve'),
         approval_status = CASE WHEN p_action = 'approve' THEN 'teacher_approved'::approval_status
                                ELSE 'ai_drafted'::approval_status END,
         reviewed_by     = p_user,
         reviewed_org    = p_org,
         reviewed_at     = p_at,
         return_reason   = CASE WHEN p_action = 'return' THEN p_reason END
   WHERE l.org_id = platform_org_id() AND l.id = l_id;
  INSERT INTO lecture_review_log (id, org_id, lecture_id, user_id, action, reason, body_edited, at)
  VALUES (p_log, p_org, l_id, p_user, p_action, CASE WHEN p_action = 'return' THEN p_reason END,
          NULLIF(btrim(p_body), '') IS NOT NULL, p_at);
  RETURN 1;
END
$$;

REVOKE ALL ON FUNCTION fn_lecture_review(uuid, uuid, text, text, text, text, uuid, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lecture_review(uuid, uuid, text, text, text, text, uuid, timestamptz) TO geo_app;
GRANT SELECT ON lecture_review_log TO geo_app;
