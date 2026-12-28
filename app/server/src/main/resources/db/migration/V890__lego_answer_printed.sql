-- K-GEOSOL94 (PO-107): đáp án in trong tài liệu của bài đã đổi đáp án theo tính lại. Lệnh nạp ghi từ
-- solfix/ANSWER-PRINTED.jsonl. Chỉ cộng thêm: đường lùi = bỏ hàm và bảng.
-- Cùng cơ chế V883: geo_app KHÔNG SELECT được bảng (chứa đáp án); giáo viên đọc qua hàm.

CREATE TABLE lego_answer_printed (
  item_code text PRIMARY KEY REFERENCES lego_item (code) ON DELETE CASCADE,
  printed   text NOT NULL,
  parts     jsonb NOT NULL CHECK (jsonb_typeof(parts) = 'array')   -- mã các ý đã đổi; bài một ý: [""]
);

CREATE FUNCTION fn_lego_answer_printed_teacher(p_org uuid, p_user uuid, p_code text)
RETURNS TABLE (printed text, parts jsonb)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp
AS $$
  SELECT a.printed, a.parts
  FROM lego_answer_printed a
  JOIN app_user u ON u.org_id = p_org AND u.id = p_user AND u.role = 'teacher' AND u.deactivated_at IS NULL
  WHERE a.item_code = p_code
$$;

REVOKE ALL ON FUNCTION fn_lego_answer_printed_teacher(uuid, uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fn_lego_answer_printed_teacher(uuid, uuid, text) TO geo_app;
