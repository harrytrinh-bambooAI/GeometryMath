-- K-GEOEX10 · đề thi bản 1, lát B8 (US-DT-B02, B04): lượt làm và đáp án đã lưu.
-- quiz_answer chưa được ghi ở lát này (lát lưu, nộp: B9); save_seq = số thứ tự bản lưu (bản cũ không đè bản mới),
-- grading_rules_version = phiên bản luật chấm đã dùng (để chấm lại, UOC-LUONG-M1 §3).

CREATE TABLE quiz_attempt (
  id                    uuid PRIMARY KEY,
  org_id                uuid NOT NULL,
  assignment_id         uuid NOT NULL,
  student_id            uuid NOT NULL,
  started_at            timestamptz NOT NULL,
  deadline_at           timestamptz NOT NULL,
  submitted_at          timestamptz,
  grading_rules_version int CHECK (grading_rules_version >= 1),
  UNIQUE (org_id, id),
  UNIQUE (org_id, assignment_id, student_id),
  FOREIGN KEY (org_id, assignment_id) REFERENCES quiz_assignment (org_id, id) ON DELETE CASCADE,
  FOREIGN KEY (org_id, student_id) REFERENCES app_user (org_id, id) ON DELETE CASCADE
);
CREATE INDEX quiz_attempt_student_idx ON quiz_attempt (org_id, student_id);
COMMENT ON TABLE quiz_attempt IS 'Lượt làm (US-DT-B02): một em một bài một lượt. deadline_at = sớm hơn của (started_at + số phút) và hạn nộp.';

CREATE TABLE quiz_answer (
  org_id      uuid NOT NULL,
  attempt_id  uuid NOT NULL,
  question_id uuid NOT NULL,
  value       jsonb NOT NULL CHECK (length(value::text) <= 200),
  save_seq    bigint NOT NULL DEFAULT 0 CHECK (save_seq >= 0),
  saved_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (org_id, attempt_id, question_id),
  FOREIGN KEY (org_id, attempt_id) REFERENCES quiz_attempt (org_id, id) ON DELETE CASCADE
);
COMMENT ON TABLE quiz_answer IS 'Đáp án em đã lưu, một hàng một câu (question_id = mã mờ trong bản chụp đề của bài giao).';

GRANT SELECT, INSERT, UPDATE, DELETE ON quiz_attempt, quiz_answer TO geo_app;
