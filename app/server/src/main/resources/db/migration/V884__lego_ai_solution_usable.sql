-- BUG-LEGO-01: lời giải AI dùng chung cho mọi trường; một lượt AI hỏng từng bị lưu làm lời giải và
-- ON CONFLICT DO NOTHING khoá luôn bài đó. Xoá bản hỏng (lần bấm sau sinh lại) và chặn ở tầng bảng.
DELETE FROM lego_ai_solution
WHERE btrim(solution, E' \t\r\n') = '' OR solution ~ '^\s*(Chưa soạn được|Máy chưa có)';

ALTER TABLE lego_ai_solution ADD CONSTRAINT lego_ai_solution_usable_ck
  CHECK (btrim(solution, E' \t\r\n') <> '' AND solution !~ '^\s*(Chưa soạn được|Máy chưa có)');
