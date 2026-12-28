-- SOL-S1 (K-GEOSOL57): lời giải chia bước có nhãn nguồn từng bước. Chủ: content. Dữ liệu do lệnh nạp (make lego-import) ghi.
-- Cùng cơ chế V883: geo_app KHÔNG SELECT được bảng; giáo viên đọc qua fn_lego_item_solution_teacher, hàm không trả
-- final / first_final / confidence / provenance (sổ nội bộ).
-- Chỉ cộng thêm: đường lùi = bỏ bảng, hàm và cột step_source.

CREATE TABLE lego_item_solution (
  item_code    text PRIMARY KEY REFERENCES lego_item (code) ON DELETE CASCADE,
  origin       text NOT NULL CHECK (origin IN ('source', 'ai', 'mixed')),
  source_page  integer,
  parts        jsonb NOT NULL CHECK (jsonb_typeof(parts) = 'array'),
  final        text,
  first_final  text,
  flag         text,
  confidence   numeric,
  provenance   jsonb NOT NULL,
  version_key  text NOT NULL,                  -- băm chữ đề + mọi (ý, sid, origin, text, kết quả); lượt kiểm gắn vào khoá này
  text_key     text NOT NULL,                  -- băm chữ đề + chuỗi ghép các bước: bản nháp chỉ giữ chuỗi vẫn là CÙNG bản
  content_hash text NOT NULL,                  -- băm cả dòng: nạp lại cùng nội dung thì không ghi
  loaded_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX lego_item_solution_text_idx ON lego_item_solution (text_key);

ALTER TABLE lego_item ADD COLUMN step_source text CHECK (step_source IN ('nguon', 'ai'));  -- thẻ gợi ý, không chứa lời giải

CREATE FUNCTION fn_lego_item_solution_teacher(p_org uuid, p_user uuid, p_code text)
RETURNS TABLE (origin text, source_page integer, parts jsonb, flag text, version_key text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT s.origin, s.source_page, s.parts, s.flag, s.version_key
  FROM lego_item_solution s
  JOIN app_user u ON u.org_id = p_org AND u.id = p_user AND u.role = 'teacher' AND u.deactivated_at IS NULL
  WHERE s.item_code = p_code
$$;

GRANT SELECT (step_source) ON lego_item TO geo_app;
REVOKE ALL ON FUNCTION fn_lego_item_solution_teacher(uuid, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lego_item_solution_teacher(uuid, uuid, text) TO geo_app;

-- chỉ đổi một mã băm sang một mã băm: không lộ nội dung nào
CREATE FUNCTION fn_lego_solution_version(p_text_key text)
RETURNS TABLE (version_key text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT s.version_key FROM lego_item_solution s WHERE s.text_key = p_text_key ORDER BY s.item_code LIMIT 1
$$;

REVOKE ALL ON FUNCTION fn_lego_solution_version(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lego_solution_version(text) TO geo_app;
