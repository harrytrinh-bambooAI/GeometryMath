-- K-GEOEX14 · đề thi bản 1, lát B9 + B5 (US-DT-B02, B03, D01): nộp, tự chốt khi hết giờ, điểm từng câu.
-- submit_mode: 'student' = em bấm nộp (khoá ngay), 'timeout' = tự chốt khi hết giờ (còn nhận bản muộn 120 giây).
-- last_seq = số thứ tự bản lưu lớn nhất đã nhận. score = tổng làm tròn 2 chữ số (câu chờ chưa cộng).

ALTER TABLE quiz_attempt
  ADD COLUMN submit_mode   text CHECK (submit_mode IN ('student', 'timeout')),
  ADD COLUMN late          boolean NOT NULL DEFAULT false,
  ADD COLUMN last_seq      bigint NOT NULL DEFAULT 0 CHECK (last_seq >= 0),
  ADD COLUMN score         numeric(6,2) CHECK (score >= 0),
  ADD COLUMN pending_count smallint CHECK (pending_count >= 0),
  ADD COLUMN graded_at     timestamptz;

CREATE TABLE quiz_answer_grade (
  org_id      uuid NOT NULL,
  attempt_id  uuid NOT NULL,
  question_id uuid NOT NULL,
  result      text NOT NULL CHECK (result IN ('dung', 'sai', 'cho')),
  points      numeric NOT NULL CHECK (points >= 0),
  statements  jsonb,
  PRIMARY KEY (org_id, attempt_id, question_id),
  FOREIGN KEY (org_id, attempt_id) REFERENCES quiz_attempt (org_id, id) ON DELETE CASCADE
);
COMMENT ON TABLE quiz_answer_grade IS 'Điểm máy chấm từng câu (US-DT-D01), đủ chữ số (BR-S7). result cho = chờ thầy cô; statements = đúng / sai từng ý. Chấm lại được từ quiz_answer (chữ thô) và grading_rules_version.';

GRANT SELECT, INSERT, UPDATE, DELETE ON quiz_answer_grade TO geo_app;
