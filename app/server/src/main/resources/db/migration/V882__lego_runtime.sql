-- BE-4 Lego (TECH-LEGO-UX §3(b)-(d)). Chủ: content. Phiên chat ra đề của MỘT giáo viên, theo trường (org_id).
-- Lời giải KHÔNG lưu ở đây: solutions chỉ giữ con trỏ tới sổ lời giải (solution_doc / solution_version) theo băm
-- của chữ đề. Đóng góp vào dạng và lượt kiểm lời giải thuộc BE-5.

CREATE TABLE lego_session (
  id             uuid PRIMARY KEY,
  org_id         uuid NOT NULL REFERENCES org (id),
  owner_user_id  uuid NOT NULL,
  layers         jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(layers) = 'object'),     -- nhãn đang giữ
  layer_sources  jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(layer_sources) = 'object'), -- lớp -> luat | ai | gv
  asked          jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(asked) = 'array'),       -- lớp đã hỏi và được trả lời
  draft_id       uuid,
  base_item_code text,                                                                   -- bài kho đã "Dùng bài này"
  solutions      jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(solutions) = 'object'),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, id),
  FOREIGN KEY (org_id, owner_user_id) REFERENCES app_user (org_id, id),
  FOREIGN KEY (org_id, draft_id) REFERENCES problem_draft (org_id, id)
);

CREATE TABLE lego_message (
  id         uuid PRIMARY KEY,
  org_id     uuid NOT NULL,
  session_id uuid NOT NULL,
  seq        integer NOT NULL CHECK (seq >= 1),
  role       text NOT NULL CHECK (role IN ('teacher', 'assistant')),
  text       text NOT NULL CHECK (length(text) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, session_id, seq),
  FOREIGN KEY (org_id, session_id) REFERENCES lego_session (org_id, id)
);

GRANT SELECT, INSERT, UPDATE ON lego_session TO geo_app;
GRANT SELECT, INSERT ON lego_message TO geo_app;
