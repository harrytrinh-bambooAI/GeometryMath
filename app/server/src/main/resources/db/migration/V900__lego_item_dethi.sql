-- K-GEOEX36 · đề thi bản 1, lát B2 (US-DT-A01, A03): ba cột "dùng được / lý do loại / đáp án do AI" tính lúc
-- nạp kho, vì geo_app không đọc được đáp án và cờ lời giải. Chỉ cộng thêm: đường lùi = bỏ mã rồi DROP ba cột.
-- dt_checked_at rỗng = kho chưa nạp lại sau migration này (hoặc thiếu tệp lời giải): thư viện đóng.
-- Phải nạp lại kho (make lego-import). Số V899 đã có nên lấy V900 (Flyway không chạy lùi số).

ALTER TABLE lego_item
  ADD COLUMN dt_reject     text CHECK (dt_reject IN ('figure', 'mismatch', 'structure', 'no_answer')),
  ADD COLUMN dt_ai_answer  boolean NOT NULL DEFAULT false,
  ADD COLUMN dt_checked_at timestamptz;

GRANT SELECT (dt_reject, dt_ai_answer, dt_checked_at) ON lego_item TO geo_app;
