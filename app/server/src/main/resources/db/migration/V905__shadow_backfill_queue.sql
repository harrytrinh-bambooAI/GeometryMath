-- K-GEOEX94 · hàng chờ của job ghi bù cặp AI/GV (US-S5E6-05, 60 giây một lượt). ShadowRepository.orphans đếm cặp của MỌI
-- bản duyệt đầu (100 nghìn bài đủ cặp: 2,7-5 giây, quá trần 2 giây), và bài AI đề xuất không lấy mẫu (không bao giờ có
-- cặp) chiếm đầu hàng nên bài lỗi thật phía sau không được ghi bù. Như V903/V904: cờ chỉ là BỘ LỌC TRƯỚC, câu đọc vẫn
-- kiểm đủ điều kiện. shadow_due: giờ xếp hàng (NULL = không còn gì để ghi); job lùi giờ khi chưa ghi được.
ALTER TABLE approved_grade ADD COLUMN shadow_due timestamptz;
COMMENT ON COLUMN approved_grade.shadow_due IS 'Hàng chờ job ghi bù cặp AI/GV (chỉ bản duyệt đầu): giờ xếp hàng; NULL = không còn gì để ghi. Do trigger V905 và job giữ.';

CREATE FUNCTION tg_grade_shadow_due() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.seq = 1 AND EXISTS (
    SELECT 1 FROM submission s JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
    WHERE s.org_id = NEW.org_id AND s.id = NEW.submission_id AND g.grading_mode IN ('parallel', 'ai_proposal')) THEN
    NEW.shadow_due := NEW.approved_at;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER approved_grade_shadow_due BEFORE INSERT ON approved_grade
  FOR EACH ROW EXECUTE FUNCTION tg_grade_shadow_due();

-- Đủ cặp thì rời hàng chờ.
CREATE FUNCTION tg_pair_shadow_due() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE approved_grade ag SET shadow_due = NULL
  FROM submission s
  JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
  WHERE ag.org_id = NEW.org_id AND ag.submission_id = NEW.submission_id AND ag.seq = 1 AND ag.shadow_due IS NOT NULL
    AND s.org_id = ag.org_id AND s.id = ag.submission_id
    AND (SELECT count(*) FROM ai_shadow_pair p WHERE p.org_id = s.org_id AND p.submission_id = s.id)
        >= (SELECT count(*) FROM rubric_criterion rc
            WHERE rc.org_id = s.org_id AND rc.rubric_version_id = g.rubric_version_id);
  RETURN NULL;
END $$;
CREATE TRIGGER ai_shadow_pair_shadow_due AFTER INSERT ON ai_shadow_pair
  FOR EACH ROW EXECUTE FUNCTION tg_pair_shadow_due();

-- Xếp các bản duyệt đầu còn thiếu cặp của những bài giao chọn trước (p_assignment NULL = mọi bài, lấp dữ liệu cũ).
CREATE FUNCTION fn_shadow_requeue(p_org uuid, p_assignment uuid) RETURNS void LANGUAGE sql AS $$
  UPDATE approved_grade ag SET shadow_due = ag.approved_at
  FROM submission s
  JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
  WHERE ag.org_id = s.org_id AND ag.submission_id = s.id AND ag.seq = 1 AND ag.shadow_due IS NULL
    AND g.grading_mode IN ('parallel', 'ai_proposal')
    AND (p_assignment IS NULL OR (g.org_id = p_org AND g.id = p_assignment))
    AND (SELECT count(*) FROM ai_shadow_pair p WHERE p.org_id = s.org_id AND p.submission_id = s.id)
        < (SELECT count(*) FROM rubric_criterion rc
           WHERE rc.org_id = s.org_id AND rc.rubric_version_id = g.rubric_version_id)
$$;

CREATE FUNCTION tg_assignment_shadow_due() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM fn_shadow_requeue(NEW.org_id, NEW.id);
  RETURN NULL;
END $$;
CREATE TRIGGER graded_assignment_shadow_due AFTER UPDATE OF grading_mode ON graded_assignment
  FOR EACH ROW WHEN (NEW.grading_mode IN ('parallel', 'ai_proposal') AND OLD.grading_mode <> NEW.grading_mode)
  EXECUTE FUNCTION tg_assignment_shadow_due();

SELECT fn_shadow_requeue(NULL, NULL);
CREATE INDEX approved_grade_shadow_due_idx ON approved_grade (shadow_due) WHERE shadow_due IS NOT NULL;
