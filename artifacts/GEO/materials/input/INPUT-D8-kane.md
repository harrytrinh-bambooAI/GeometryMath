# Input đề thật đợt D8, phần Kane (K-GEODATA21 · DATA-10K)
Phiên bản: v1.00 · 2026-12-28 · (BA) Kane

## Kết quả
- `lop11d8`: **64 mục mới** (TN 55, TL 4, TLN 3, DS 2); **54 có đáp án**, **33 có lời giải** chép từ nguồn. 10 mục không có đáp án (đề Ngô Quyền).
- Đã gõ 133 mục: bỏ 23 trùng kho, bỏ 46 vì mọi ý thuộc dạng đã ≥ 10, giữ 64. Chưa đạt ngân sách 200 mục: dừng vì dung lượng ngữ cảnh.
- Gắn nhãn máy `tags/lop11d8.jsonl` (chỉ lô này, không ghi lại nhãn lô khác). Không soát tay nhãn.

## Độ phủ (coverage_dang.py; "sau" chưa gồm lop11d7)
| | số dạng | dạng < 10 | còn thiếu |
|---|---:|---:|---:|
| HHKG trước | 796 | 711 | 5312 |
| HHKG sau | 821 | 732 | 5494 |
| OXYZ trước = sau | 18 | 2 | 14 |

- 61 dạng đang < 10 được tăng: 36 dạng có trong `GAP-DANG.jsonl` (bớt 42 câu thiếu), 25 dạng mới xuất hiện; 4 dạng cũ đạt 10.
- "Dạng < 10" và "còn thiếu" **tăng** vì 25 dạng mới (trước đó 0 câu, không nằm trong phép đếm) mỗi dạng thiếu khoảng 9. Với mục tiêu "mọi dạng ≥ 10", mẫu số dạng còn nở ra khi thêm đề: PO cần chốt danh sách dạng cố định (đề xuất TẠM).

## Tệp đã tách (43 tệp trong BATCH1-kane.txt)
| tệp (rút gọn) | mục giữ | tình trạng |
|---|---:|---|
| tong-hop-ly-thuyet-khoi-da-dien... le-minh-tam | 19 | xong |
| de-cuoi-hoc-ky-2 2023-2024 Trần Cao Vân | 12 | xong mã đề 111 (mã khác là đề đảo, chưa tách) |
| de-cuoi-hoc-ki-2 2023-2024 Ngô Quyền | 9 | một phần (mã 101 trang 3-4, mã 102 trang 7-8) |
| chuyen-de-quan-he-song-song-toan-11 (219 trang) | 9 | một phần: trang PDF 97-101, 124-126, 205-207; còn nhiều trang có lời giải (152-218) |
| de-cuoi-hoc-ky-2 2023-2024 Thị xã Quảng Trị | 8 | một phần (mã 104, trang 2-3; tự luận 1 câu) |
| de-cuoi-ki-2 2025-2026 Đỗ Đăng Tuyển | 3 | một phần (trang 2-3) |
| de-cuoi-hoc-ky-2 2024-2025 Xuyên Mộc | 2 | một phần (đề 711, chưa lấy tự luận) |
| de-cuoi-hoc-ky-2 2024-2025 Nguyễn An Ninh | 2 | một phần (trang 3-4) |
| 10-de-on-thi ... ctst-cau-truc-trac-nghiem-moi (140 trang) | 0 | đề 1, 2: 16/16 mục gõ đều trùng kho; đề 3, 4 thử vài câu thấy đã có; đề 5-10 chưa kiểm |

**Chưa mở: 34 tệp còn lại.** Ưu tiên lượt sau: chuyên đề song song (trang có lời giải), rồi các đề cuối kỳ. Dò trùng bằng lớp chữ (ước lượng thô) cho thấy còn câu mới ở: Lê Quý Đôn Quảng Ngãi, Kiến An, An Hải, Lê Hồng Phong Đắk Lắk, Tĩnh Gia 2, Nguyễn Gia Thiều, Nguyễn Trường Tộ. Vài tệp không có lớp chữ (dò ra 0), phải đọc ảnh.

## Mục nghi ngờ (giữ nguyên nguồn, có `note`)
- **Nguồn sai đáp án, chưa đưa vào bộ có chấm:** `l11d8-6` (khối đa diện Ví dụ 1.4.4: in C, lời giải ra phương án B), `l11d8-13` (Ví dụ 2.5.2: in C, lời giải ra phương án A).
- Nguồn in sai trong đề hoặc lời giải: `l11d8-2`, `-4`, `-7`, `-18`, `-30`, `-58`.

## Lệnh kiểm
- `check_input.py`: lỗi 0; trùng nội dung 36, bằng trước đợt này (trùng mới 0). Đã thêm `lop11d8` vào `LOTS` (một dòng; khi gộp với `lop11d7` giữ cả hai).
- `check_tags.py`: exit 0, số lỗi 0.
- `coverage_dang.py`: chạy được (số ở bảng trên).

## Hạn chế
- Gõ từ ảnh trang 62-70 dpi, chưa soát lại, kể cả tự soát: cần soát độc lập trước khi hiện cho học sinh.
- Đáp án trắc nghiệm của đề trường lấy theo bảng đáp án trong tệp; không tự giải để kiểm.
- `has_figure` chỉ đúng khi đề nhắc "hình vẽ" hoặc đánh dấu tay; chưa cắt ảnh hình.

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Kane · bản đầu.
