-- K-GEOEX35 · đề thi bản 1, lát B12 (US-DT-D02): thầy cô chốt Đúng / Sai câu trả lời ngắn.
-- Chỉ thêm dòng (không cấp UPDATE, DELETE); dòng mới nhất (seq) của một câu là quyết định đang có, chỉ còn
-- hiệu lực khi chữ em đang lưu trùng value. Đường lui: bỏ mã rồi DROP TABLE, chấm lại từ quiz_answer.

CREATE TABLE quiz_grade_decision (
  seq           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  org_id        uuid NOT NULL,
  attempt_id    uuid NOT NULL,
  question_id   uuid NOT NULL,
  value         jsonb NOT NULL,
  auto_result   text NOT NULL CHECK (auto_result IN ('sai', 'cho')),
  result_before text NOT NULL CHECK (result_before IN ('dung', 'sai', 'cho')),
  correct       boolean NOT NULL,
  decided_by    uuid NOT NULL,
  decided_at    timestamptz NOT NULL,
  FOREIGN KEY (org_id, attempt_id) REFERENCES quiz_attempt (org_id, id) ON DELETE CASCADE
);
CREATE INDEX quiz_grade_decision_attempt_idx ON quiz_grade_decision (org_id, attempt_id, question_id, seq DESC);
COMMENT ON TABLE quiz_grade_decision IS 'Sổ quyết định chấm tay (US-DT-D02): value = chữ em gõ lúc chấm; auto_result = máy chấm; result_before = kết quả trước quyết định; correct = kết quả sau.';

GRANT SELECT, INSERT ON quiz_grade_decision TO geo_app;
