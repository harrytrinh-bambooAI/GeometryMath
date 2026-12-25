-- K-GEOUX33: đề màn "Soạn đề" (dùng lại bài đọc từ ảnh, AI tạo) dài tới 4000 như đề đọc từ ảnh; trần
-- gõ tay 2000 kiểm ở ứng dụng. Đường lui: đặt lại CHECK của V885 khi không còn dòng chữ dài.
ALTER TABLE problem_draft DROP CONSTRAINT problem_draft_statement_check;
ALTER TABLE problem_draft ADD CONSTRAINT problem_draft_statement_check
  CHECK (length(statement) <= 4000);
