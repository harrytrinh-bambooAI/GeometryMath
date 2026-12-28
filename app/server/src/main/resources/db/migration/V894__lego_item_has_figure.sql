-- PO-119 điểm 1: đề gốc có hình vẽ (items.has_figure). Bài đã nạp nhận false cho tới lần nạp kho kế.
ALTER TABLE lego_item ADD COLUMN has_figure boolean NOT NULL DEFAULT false;
GRANT SELECT (has_figure) ON lego_item TO geo_app;
