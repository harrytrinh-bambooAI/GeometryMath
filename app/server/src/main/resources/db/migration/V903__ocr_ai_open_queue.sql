-- K-GEOEX86 · hàng chờ của job nền AI đề xuất điểm (US-S5E6-01). Câu cũ duyệt toàn bộ lịch sử bài nộp mỗi 2 giây
-- (100 nghìn bài: 0,7 giây). Cờ ai_open chỉ là BỘ LỌC TRƯỚC: phải bật cho mọi bản đọc chữ đang chờ; câu đọc vẫn
-- kiểm đủ điều kiện. Trigger giữ cờ, mã ứng dụng không ghi.
ALTER TABLE ocr_artifact ADD COLUMN ai_open boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN ocr_artifact.ai_open IS 'Có thể đang chờ AI đề xuất điểm (đọc được, mới nhất, bài chế độ ai_proposal, chưa có đề xuất). Do trigger V903 giữ.';

-- Bản đọc chữ mới: đóng các bản cũ cùng phiên bản bài nộp, mở bản này nếu cần chấm.
CREATE FUNCTION tg_ocr_ai_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE ocr_artifact SET ai_open = false WHERE org_id = NEW.org_id AND version_id = NEW.version_id AND ai_open;
  NEW.ai_open := NEW.status = 'done' AND EXISTS (
    SELECT 1 FROM submission s JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
    WHERE s.org_id = NEW.org_id AND s.id = NEW.submission_id AND g.grading_mode = 'ai_proposal');
  RETURN NEW;
END $$;
CREATE TRIGGER ocr_artifact_ai_open BEFORE INSERT ON ocr_artifact FOR EACH ROW EXECUTE FUNCTION tg_ocr_ai_open();

-- Có đề xuất thì đóng; đề xuất bị xoá ("Thử chấm lại") thì mở lại bản đọc chữ mới nhất.
CREATE FUNCTION tg_proposal_ai_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE ocr_artifact SET ai_open = false
    WHERE org_id = NEW.org_id AND version_id = NEW.version_id AND version = NEW.ocr_version;
  ELSE
    UPDATE ocr_artifact o SET ai_open = true
    WHERE o.org_id = OLD.org_id AND o.version_id = OLD.version_id AND o.version = OLD.ocr_version AND o.status = 'done'
      AND NOT EXISTS (SELECT 1 FROM ocr_artifact n
                      WHERE n.org_id = o.org_id AND n.version_id = o.version_id AND n.version > o.version);
  END IF;
  RETURN NULL;
END $$;
CREATE TRIGGER ai_grade_proposal_ai_open AFTER INSERT OR DELETE ON ai_grade_proposal
  FOR EACH ROW EXECUTE FUNCTION tg_proposal_ai_open();

-- Bài giao chuyển sang chế độ AI đề xuất: mở các bài đã đọc chữ mà chưa có đề xuất. Dùng chung cho bước lấp dữ liệu cũ.
CREATE FUNCTION fn_ocr_ai_reopen(p_org uuid, p_assignment uuid) RETURNS void LANGUAGE sql AS $$
  UPDATE ocr_artifact o SET ai_open = true
  FROM submission s
  JOIN graded_assignment g ON g.org_id = s.org_id AND g.id = s.assignment_id
  JOIN submission_version v ON v.org_id = s.org_id AND v.submission_id = s.id AND v.version = s.current_version
  WHERE o.org_id = v.org_id AND o.version_id = v.id AND o.status = 'done' AND g.grading_mode = 'ai_proposal'
    AND (p_assignment IS NULL OR (g.org_id = p_org AND g.id = p_assignment))
    AND NOT EXISTS (SELECT 1 FROM ocr_artifact n
                    WHERE n.org_id = o.org_id AND n.version_id = o.version_id AND n.version > o.version)
    AND NOT EXISTS (SELECT 1 FROM ai_grade_proposal p
                    WHERE p.org_id = o.org_id AND p.version_id = o.version_id AND p.ocr_version = o.version)
$$;

CREATE FUNCTION tg_assignment_ai_open() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM fn_ocr_ai_reopen(NEW.org_id, NEW.id);
  RETURN NULL;
END $$;
CREATE TRIGGER graded_assignment_ai_open AFTER UPDATE OF grading_mode ON graded_assignment
  FOR EACH ROW WHEN (NEW.grading_mode = 'ai_proposal' AND OLD.grading_mode <> NEW.grading_mode)
  EXECUTE FUNCTION tg_assignment_ai_open();

SELECT fn_ocr_ai_reopen(NULL, NULL);
CREATE INDEX ocr_artifact_ai_open_idx ON ocr_artifact (created_at) WHERE ai_open;
