-- K-GEOEX10 · đề thi bản 1, lát B7 (US-DT-B01; sau cờ geo.dethi.quiz.enabled): bài giao trắc nghiệm.
-- Bảng riêng, không nới graded_assignment (UOC-LUONG-M1 §1). paper = bản chụp đề đã duyệt lúc giao, có đáp án:
-- chỉ máy chủ đọc, không bao giờ trả nguyên cho học sinh.

CREATE TABLE quiz_assignment (
  id                uuid PRIMARY KEY,
  org_id            uuid NOT NULL,
  teacher_id        uuid NOT NULL,
  class_id          uuid NOT NULL,
  exam_set_id       uuid NOT NULL,
  exam_code         text NOT NULL CHECK (length(exam_code) BETWEEN 1 AND 10),
  title             text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
  paper             jsonb NOT NULL,
  question_count    smallint NOT NULL CHECK (question_count > 0),
  total_points      numeric(6,3) NOT NULL CHECK (total_points > 0),
  open_at           timestamptz NOT NULL,
  due_at            timestamptz NOT NULL,
  duration_min      int NOT NULL CHECK (duration_min BETWEEN 1 AND 300),
  release_at        timestamptz NOT NULL,
  release_chosen_at timestamptz,
  first_released_at timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, id),
  CHECK (open_at < due_at),
  CHECK (release_at >= due_at + interval '120 seconds'),
  FOREIGN KEY (org_id, teacher_id) REFERENCES app_user (org_id, id) ON DELETE CASCADE,
  FOREIGN KEY (org_id, class_id) REFERENCES class (org_id, id) ON DELETE CASCADE
);
CREATE INDEX quiz_assignment_class_idx ON quiz_assignment (org_id, class_id, due_at DESC);
CREATE INDEX quiz_assignment_teacher_idx ON quiz_assignment (org_id, teacher_id, due_at DESC);
CREATE INDEX quiz_assignment_set_idx ON quiz_assignment (org_id, exam_set_id);
COMMENT ON TABLE quiz_assignment IS 'Bài giao trắc nghiệm (US-DT-B01). release_at = giờ công bố hiệu lực, sớm nhất due_at + 120 giây (BR-P1); release_chosen_at = giờ thầy cô tự đặt (rỗng = theo mặc định); first_released_at = lần công bố đầu (BR-P3).';

GRANT SELECT, INSERT, UPDATE, DELETE ON quiz_assignment TO geo_app;
