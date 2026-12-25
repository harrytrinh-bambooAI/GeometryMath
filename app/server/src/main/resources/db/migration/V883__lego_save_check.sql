-- BE-5 Lego (TECH-LEGO-UX §3(f), §3(g)). Chủ: content.
-- lego_contribution: đề giáo viên đã chốt. TÁCH khỏi lego_item (bảng của gói nạp) nên nạp kho lại không đụng tới.
-- lego_solution_check: lượt "đúng / sai" trên MỘT bản lời giải (băm đề + lời giải), mỗi người một lượt.
-- lego_ai_solution: lời giải AI sinh khi giáo viên mở bài chưa có lời giải; giữ lại để nhiều người kiểm CÙNG một bản.

CREATE TABLE lego_contribution (
  id               uuid PRIMARY KEY,
  org_id           uuid NOT NULL REFERENCES org (id),
  owner_user_id    uuid NOT NULL,
  draft_id         uuid NOT NULL,
  doc_id           uuid,                       -- NULL khi đề chưa dựng, chưa có sổ lời giải
  form_id          uuid NOT NULL REFERENCES lego_form (id),
  origin           text NOT NULL CHECK (origin IN ('co-san', 'chinh-sua', 'ai-tao', 'tu-anh')),
  base_item_code   text,                       -- KHÔNG khoá ngoại: gói nạp có thể bỏ mục này
  labels           jsonb NOT NULL CHECK (jsonb_typeof(labels) = 'object'),   -- cùng hình dạng lego_item.labels
  statement        text NOT NULL,
  statement_key    text NOT NULL,              -- băm chữ đề: lưu hai lần chỉ một bản ghi
  answer           text,
  solution_version integer,                    -- phiên bản trong sổ doc_id; NULL = chưa có lời giải
  solution_source  text CHECK (solution_source IN ('nguon', 'ai')),
  status           text NOT NULL DEFAULT 'moi-cho-soat' CHECK (status IN ('moi-cho-soat', 'da-soat')),
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, owner_user_id, statement_key),
  FOREIGN KEY (org_id, owner_user_id) REFERENCES app_user (org_id, id),
  FOREIGN KEY (org_id, draft_id) REFERENCES problem_draft (org_id, id),
  FOREIGN KEY (org_id, doc_id) REFERENCES solution_doc (org_id, id)
);

CREATE TABLE lego_solution_check (
  id            uuid PRIMARY KEY,
  org_id        uuid NOT NULL REFERENCES org (id),
  user_id       uuid NOT NULL,
  solution_hash text NOT NULL,
  item_ref      text NOT NULL,                 -- mã bài hoặc id mà người kiểm đã bấm
  verdict       text NOT NULL CHECK (verdict IN ('dung', 'sai')),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, user_id, solution_hash),
  FOREIGN KEY (org_id, user_id) REFERENCES app_user (org_id, id)
);
CREATE INDEX lego_solution_check_hash_idx ON lego_solution_check (solution_hash);

CREATE TABLE lego_ai_solution (
  item_code     text NOT NULL,
  statement_key text NOT NULL,                 -- đề của bài đổi thì lời giải cũ không còn được trình
  solution      text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_code, statement_key)
);

ALTER TABLE lego_session ADD COLUMN saved jsonb;  -- kết quả "Chốt đề" của phiên, để tải lại trang vẫn thấy

-- lời giải: cùng luật với lego_item, không SELECT cho geo_app
CREATE FUNCTION fn_lego_ai_solution_teacher(p_org uuid, p_user uuid, p_code text, p_key text)
RETURNS TABLE (solution text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT s.solution
  FROM lego_ai_solution s
  JOIN app_user u ON u.org_id = p_org AND u.id = p_user AND u.role = 'teacher' AND u.deactivated_at IS NULL
  WHERE s.item_code = p_code AND s.statement_key = p_key
$$;

REVOKE ALL ON FUNCTION fn_lego_ai_solution_teacher(uuid, uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lego_ai_solution_teacher(uuid, uuid, text, text) TO geo_app;
GRANT INSERT ON lego_ai_solution TO geo_app;
GRANT SELECT (item_code, statement_key) ON lego_ai_solution TO geo_app;  -- ON CONFLICT DO NOTHING
GRANT SELECT, INSERT ON lego_contribution TO geo_app;
GRANT SELECT, INSERT ON lego_solution_check TO geo_app;
GRANT UPDATE (verdict, item_ref, updated_at) ON lego_solution_check TO geo_app;
-- dạng / nút do giáo viên đề xuất: chỉ thêm, không sửa, không xoá
GRANT INSERT (id, m, h, d, q, c, o, status, proposed_org) ON lego_form TO geo_app;
GRANT INSERT (code, facet, name, status, proposed_org) ON lego_node TO geo_app;
