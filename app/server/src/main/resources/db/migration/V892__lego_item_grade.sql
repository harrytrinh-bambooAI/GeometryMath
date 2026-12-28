-- K-GEOSOL106 (PO-110): tag lớp mức bài. Lệnh nạp ghi từ grade/GRADE.jsonl (basis, sure là sổ nội bộ, không lưu).
-- Không chứa đáp án nên geo_app đọc thẳng. Chỉ cộng thêm: đường lùi = bỏ bảng. Cột lego_item.grade giữ nguyên.

CREATE TABLE lego_item_grade (
  item_code text PRIMARY KEY REFERENCES lego_item (code) ON DELETE CASCADE,
  grades    smallint[] NOT NULL CHECK (grades <@ ARRAY[10, 11, 12]::smallint[]),  -- tăng dần, không lặp
  legacy    boolean NOT NULL                                                      -- "chương trình cũ"
);

GRANT SELECT ON lego_item_grade TO geo_app;
