-- K-GEODEMO6: cảnh báo "có thầy cô báo sai" gỡ được khi đủ ngưỡng lượt "đúng" SAU lần báo sai gần nhất.
-- reported_at = lần gần nhất người này báo sai bản đó; GIỮ NGUYÊN khi họ đổi sang "đúng" (lịch sử).
ALTER TABLE lego_solution_check ADD COLUMN reported_at timestamptz;
UPDATE lego_solution_check SET reported_at = updated_at WHERE verdict = 'sai';
GRANT UPDATE (reported_at) ON lego_solution_check TO geo_app;
