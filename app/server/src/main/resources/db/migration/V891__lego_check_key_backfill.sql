-- K-GEOSOL99 (CR-S2-02) - đưa các bản chia bước đã nạp từ S1 (chưa có check_key) vào bảng khoá, để nháp và
-- bản đã lưu tra được lượt kiểm ngay sau V889 và khi lượt nạp kế tiếp đổi chữ. result_key 'V888' chỉ để tra
-- theo chữ; lệnh nạp ghi thêm dòng có result_key thật trước khi đè bản cũ. Chỉ thêm dòng.
INSERT INTO lego_solution_key (text_key, result_key, check_key, carried, created_at)
SELECT DISTINCT ON (s.text_key) s.text_key, 'V888', s.version_key,
  NOT EXISTS (SELECT 1 FROM jsonb_array_elements(s.parts) p WHERE p -> 'result' ->> 'origin' = 'ai'),
  s.loaded_at
FROM lego_item_solution s
WHERE s.check_key IS NULL
ORDER BY s.text_key, s.loaded_at
ON CONFLICT (text_key, result_key) DO NOTHING
