Phiên bản: v1.00 · 2026-12-30

# Vai trò của hình trong 489 bài mang dấu "có hình" (K-GEOSOL292)

Kết quả chi tiết: `LOAI-HINH.jsonl` (mỗi bài một dòng). Người làm: (QC) Tiara. Không gọi API.

## Kết luận chính
- Chỉ **28 / 489** bài thật sự cần hình; trong đó **4 bài yếu** (chỉ thiếu dấu toạ độ hoặc suy được: ck5-w27, ck5-w28, l11d8-15, lop11-122). Không đủ 200 bài `bat-buoc` cho mục B11.
- Đề xuất cho 200 bài: lấy đủ 28 bài `bat-buoc` (24 bài mạnh), phần còn lại lấy từ `ho-tro`, ưu tiên bài đã có `figure_file` và bài `thuc-te` / `oxyz`. Số đo "đọc đúng dữ kiện trên hình" chỉ tính trên 28 bài này và phải báo kèm mẫu số nhỏ.
- Loại khỏi bộ chấm đáp số: 4 bài `khong-ro` và các bài đáp án sai dưới đây.

## Theo lớp
| Lớp | bat-buoc | ho-tro | khong-ro | Tổng |
|---|---|---|---|---|
| 11 | 8 | 231 | 0 | 239 |
| 12 | 20 | 226 | 4 | 250 |
| Tổng | 28 | 457 | 4 | 489 |

## Theo loại câu
| Loại câu | bat-buoc | ho-tro | khong-ro | Tổng |
|---|---|---|---|---|
| TN | 7 | 301 | 1 | 309 |
| DS | 5 | 54 | 0 | 59 |
| TLN | 6 | 68 | 2 | 76 |
| TL | 10 | 34 | 1 | 45 |
| Tổng | 28 | 457 | 4 | 489 |

## Theo loại hình
| Loại hình | bat-buoc | ho-tro | khong-ro | Tổng |
|---|---|---|---|---|
| khoi | 2 | 330 | 1 | 333 |
| oxyz | 3 | 8 | 0 | 11 |
| thuc-te | 19 | 119 | 3 | 141 |
| bang-bien | 0 | 0 | 0 | 0 |
| khac | 4 | 0 | 0 | 4 |
| Tổng | 28 | 457 | 4 | 489 |

## Danh sách bat-buoc (đã mở trang gốc xem hình 28 / 28)
`bs2-63`, `ck5-o2`, `ck5-o47`, `ck5-t3`, `ck5-w18`, `ck5-w20`, `ck5-w25`, `ck5-w26b`, `ck5-w27`, `ck5-w28`, `ck5-w30`, `ck5-w38`, `l11d12-38`, `l11d4-14`, `l11d7-63`, `l11d8-15`, `lop11-122`, `lop11-256`, `lop11-257`, `lop11-290`, `oxd3-87`, `oxd5-47`, `oxd5-56`, `thithu-2025-binhphuoc1-ds4`, `thithu-2025-binhphuoc2-p3-phaniicau4`, `thithu-2025-namdinhhk2-tln6`, `thithu-2025-pbcht-tln3`, `thithu3-26`

## Đáp án nghi sai hoặc đề không xác định
QC đợt này tự kiểm:

| Mã | Vấn đề |
|---|---|
| ck5-w27 | ghi 114,9; đúng 126,6 |
| l11d12-38 | ghi 0,87; đúng khoảng 0,88 |
| oxd5-29 (ho-tro) | ghi 2028; đúng 2027 |
| lop11-290 | tài liệu chọn D, phương án C cũng không phải hình biểu diễn |
| ck5-w10 | 25 N sai vật lý, đề thiếu góc dây |
| ck5-w39 | đề và hình đều không cho độ lớn lực |
| ck5-o6 | a+b+c không duy nhất (phương trình sai khác hằng số) |

Theo ghi chú kho, chưa kiểm lại: l11d11-14, l11d11-19, l11d13-12, l11d13-19, l11d14-10, l11d14-27, l11d14-42, l11d6-42, l11d7-53, thithu-2025-danang-p3-phaniicau4 (ý b), thithu-2025-nghean1-p3-phaniicau4 (ý d).

## Lưu ý khi cắt ảnh
- Hình nằm lệch trang so với `page` của kho: ck5-t3 (trang 16), ck5-w26b (55), ck5-w27 (56), ck5-w38 (81), l11d8-15 (28), lop11-256 (225), thithu3-26 (13).
- ck5-w18, l11d8-15, ck5-w38: hình nằm cạnh hoặc ngay dưới chữ "Lời giải", phải tách để ảnh không lẫn lời giải.

## Giới hạn
- 461 bài `ho-tro` / `khong-ro` được phân loại bằng đọc chữ đề; chỉ mở trang gốc cho một số bài ngờ. Với bài `ho-tro`, chấp nhận quy ước thông thường (toạ độ dương, S nằm ngoài khối ghép, đỉnh đặt theo thứ tự tên).
- Đáp án của bài `ho-tro` không được kiểm trong đợt này (trừ các bài nêu trên).
- `loai_hinh` của bài `ho-tro` gán tự động theo từ khoá, có thể lệch giữa `khoi`, `oxyz`, `thuc-te`. Không có bài nào thuộc `bang-bien`.
- Xem hình ở độ phân giải 80 dpi, phóng to khi cần.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Phân loại 489 bài | (QC) Tiara |
