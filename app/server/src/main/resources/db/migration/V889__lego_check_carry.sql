-- K-GEOSOL92 (PO-101, PO-104, PO-105): lượt kiểm đi theo CHỮ lời giải thầy cô đang xem.
-- Chỉ cộng thêm bảng / cột; hàm đọc của giáo viên được tạo lại để trả thêm khoá lượt kiểm.
-- Đường lùi: bỏ ba bảng, cột check_key; tạo lại hai hàm như V888.

-- chữ (đề + chuỗi ghép các bước) + kết quả -> khoá gắn lượt kiểm. Chỉ giữ mã băm, không nội dung; không bao giờ
-- ghi đè nên bản đã lưu / nháp vẫn tra được khoá của chữ cũ sau khi kho đổi (PO-104).
CREATE TABLE lego_solution_key (
  text_key   text NOT NULL,
  result_key text NOT NULL,
  check_key  text NOT NULL,                    -- = version_key của bản đầu tiên mang chữ + kết quả này
  carried    boolean NOT NULL,                 -- false: có kết quả AI, lượt của bản một khối trùng chữ KHÔNG chuyển (PO-101)
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (text_key, result_key)
);

ALTER TABLE lego_item_solution ADD COLUMN check_key text;   -- NULL tới lượt nạp kế tiếp: dùng version_key

-- bài đã qua "lần chia bước đầu tiên" (PO-101 chỉ chuyển một lần cho mỗi bài)
CREATE TABLE lego_check_carried (
  item_code  text PRIMARY KEY,
  carried_at timestamptz NOT NULL DEFAULT now()
);

-- phiên bản trong sổ lời giải tạo từ "Dùng bài" giữ khoá lượt kiểm của đúng bản lúc đó
CREATE TABLE lego_doc_check (
  org_id    uuid NOT NULL REFERENCES org (id),
  doc_id    uuid NOT NULL,
  version   integer NOT NULL,
  check_key text NOT NULL,
  PRIMARY KEY (org_id, doc_id, version)
);

GRANT SELECT ON lego_solution_key TO geo_app;
GRANT SELECT, INSERT ON lego_doc_check TO geo_app;

DROP FUNCTION fn_lego_solution_version(text);
DROP FUNCTION fn_lego_item_solution_teacher(uuid, uuid, text);

CREATE FUNCTION fn_lego_item_solution_teacher(p_org uuid, p_user uuid, p_code text)
RETURNS TABLE (origin text, source_page integer, parts jsonb, flag text, version_key text, check_key text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT s.origin, s.source_page, s.parts, s.flag, s.version_key, COALESCE(s.check_key, s.version_key)
  FROM lego_item_solution s
  JOIN app_user u ON u.org_id = p_org AND u.id = p_user AND u.role = 'teacher' AND u.deactivated_at IS NULL
  WHERE s.item_code = p_code
$$;

REVOKE ALL ON FUNCTION fn_lego_item_solution_teacher(uuid, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lego_item_solution_teacher(uuid, uuid, text) TO geo_app;
