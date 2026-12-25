-- BE-2 Lego (TECH-LEGO-UX §3(a), §3(g)). Chủ: content. Kho dùng chung, KHÔNG theo trường; dữ liệu do lệnh nạp
-- (make lego-import, LegoImportService) ghi, không nằm trong migration.
-- Lời giải và đáp số KHÔNG có SELECT cho geo_app: giáo viên đọc qua fn_lego_solution_teacher.

CREATE TABLE lego_pack (
  version      text PRIMARY KEY,              -- phiên bản taxonomy.json
  content_hash text NOT NULL,
  taxonomy     jsonb NOT NULL,
  vocab        jsonb NOT NULL,                -- cụm không dấu -> cụm có dấu hay gặp nhất trong kho (BE-3)
  report       jsonb NOT NULL,
  loaded_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE lego_node (
  code         text PRIMARY KEY,
  facet        text NOT NULL,
  name         text NOT NULL,
  parent       text,
  status       text NOT NULL DEFAULT 'chot' CHECK (status IN ('chot', 'moi-cho-soat')),
  proposed_org uuid
);

CREATE TABLE lego_form (
  id           uuid PRIMARY KEY,
  m            text,
  h            text,
  d            text,
  q            text,
  c            text,
  o            text,
  status       text NOT NULL DEFAULT 'chot' CHECK (status IN ('chot', 'moi-cho-soat')),
  proposed_org uuid,
  UNIQUE NULLS NOT DISTINCT (m, h, d, q, c, o)
);

CREATE TABLE lego_item (
  code            text PRIMARY KEY,
  grade           smallint NOT NULL,
  format          text NOT NULL,
  stem            text NOT NULL,
  parts           jsonb NOT NULL CHECK (jsonb_typeof(parts) = 'array'),
  choices         jsonb,
  figure_file     text,
  answer          text,
  solution        text,
  solution_source text NOT NULL CHECK (solution_source IN ('nguon', 'ai')),   -- §3(g)
  labels          jsonb NOT NULL,
  source_label    text NOT NULL,
  status          text NOT NULL CHECK (status IN ('chot', 'cho-soat')),       -- cho-soat: thiếu Miền, không gợi ý
  content_hash    text NOT NULL
);

CREATE TABLE lego_item_part (
  item_code text NOT NULL REFERENCES lego_item (code) ON DELETE CASCADE,
  part_id   text NOT NULL,
  ord       smallint NOT NULL,
  form_id   uuid REFERENCES lego_form (id),   -- NULL khi mục chờ soát
  a         text,
  c         text,
  o         text,
  p         jsonb NOT NULL,
  PRIMARY KEY (item_code, part_id)
);
CREATE INDEX lego_item_part_form_idx ON lego_item_part (form_id);

CREATE FUNCTION fn_lego_solution_teacher(p_org uuid, p_user uuid, p_code text)
RETURNS TABLE (solution text, answer text, solution_source text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT i.solution, i.answer, i.solution_source
  FROM lego_item i
  JOIN app_user u ON u.org_id = p_org AND u.id = p_user AND u.role = 'teacher' AND u.deactivated_at IS NULL
  WHERE i.code = p_code
$$;

GRANT SELECT ON lego_pack, lego_node, lego_form, lego_item_part TO geo_app;
GRANT SELECT (code, grade, format, stem, parts, choices, figure_file, solution_source, labels, source_label, status,
              content_hash) ON lego_item TO geo_app;
REVOKE ALL ON FUNCTION fn_lego_solution_teacher(uuid, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lego_solution_teacher(uuid, uuid, text) TO geo_app;
