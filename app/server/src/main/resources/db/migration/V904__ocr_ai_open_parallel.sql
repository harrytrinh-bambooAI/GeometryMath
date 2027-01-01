-- K-GEOEX93 · hàng chờ của job nền "Chạy song song" (US-S5E6-05). ShadowRepository.pending cũng duyệt toàn bộ lịch sử
-- mỗi 2 giây; nay dùng chung cờ ai_open của V903: cờ bật cho cả chế độ 'parallel', mỗi câu đọc tự lọc chế độ của mình.
COMMENT ON COLUMN ocr_artifact.ai_open IS 'Có thể đang chờ AI chấm nền (đọc được, mới nhất, bài chế độ ai_proposal hoặc parallel, chưa có đề xuất). Do trigger V903/V904 giữ.';

CREATE OR REPLACE FUNCTION tg_ocr_ai_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE ocr_artifact SET ai_open = false WHERE org_id = NEW.org_id AND version_id = NEW.version_id AND ai_open;
  NEW.ai_open := NEW.status = 'done' AND EXISTS (
    SELECT 1 FROM submission s JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
    WHERE s.org_id = NEW.org_id AND s.id = NEW.submission_id AND g.grading_mode IN ('parallel', 'ai_proposal'));
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION fn_ocr_ai_reopen(p_org uuid, p_assignment uuid) RETURNS void LANGUAGE sql AS $$
  UPDATE ocr_artifact o SET ai_open = true
  FROM submission s
  JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
  JOIN submission_version v ON v.org_id = s.org_id AND v.submission_id = s.id AND v.version = s.current_version
  WHERE o.org_id = v.org_id AND o.version_id = v.id AND o.status = 'done' AND NOT o.ai_open
    AND g.grading_mode IN ('parallel', 'ai_proposal')
    AND (p_assignment IS NULL OR (g.org_id = p_org AND g.id = p_assignment))
    AND NOT EXISTS (SELECT 1 FROM ocr_artifact n
                    WHERE n.org_id = o.org_id AND n.version_id = o.version_id AND n.version > o.version)
    AND NOT EXISTS (SELECT 1 FROM ai_grade_proposal p
                    WHERE p.org_id = o.org_id AND p.version_id = o.version_id AND p.ocr_version = o.version)
$$;

DROP TRIGGER graded_assignment_ai_open ON graded_assignment;
CREATE TRIGGER graded_assignment_ai_open AFTER UPDATE OF grading_mode ON graded_assignment
  FOR EACH ROW WHEN (NEW.grading_mode IN ('parallel', 'ai_proposal') AND OLD.grading_mode <> NEW.grading_mode)
  EXECUTE FUNCTION tg_assignment_ai_open();

SELECT fn_ocr_ai_reopen(NULL, NULL);
