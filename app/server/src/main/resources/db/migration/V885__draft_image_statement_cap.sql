-- K-GEOUX30: chữ đọc từ ảnh cả trang dài hơn 2000 ký tự. Trần gõ tay vẫn 2000 (kiểm ở ứng dụng);
-- cột chỉ nới cho nguồn ảnh. Đường lui: đặt lại CHECK (length(statement) <= 2000) khi không còn
-- dòng dài hơn.
ALTER TABLE problem_draft DROP CONSTRAINT problem_draft_statement_check;
ALTER TABLE problem_draft ADD CONSTRAINT problem_draft_statement_check
  CHECK (length(statement) <= CASE WHEN source = 'image' THEN 4000 ELSE 2000 END);
