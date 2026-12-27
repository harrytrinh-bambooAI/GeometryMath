# Input đề thật đợt D9, phần Kane (K-GEODATA22 · DATA-10K)
Phiên bản: v1.00 · 2026-12-28 · (BA) Kane

## Kết quả
- `lop11d9`: **26 mục** (TN 12, DS 5, TLN 5, TL 4); **21 có đáp án**, **11 có lời giải** chép từ nguồn. 11 tệp có mục.
- Gõ 42 mục, loại sau khi gõ 16 = **38 %** (mục tiêu ≤ 10 %, chưa đạt).
  - 13 mục ở đầu lượt (chuyên đề song song), gõ trước khi có công cụ lọc: mọi ý thuộc dạng đã đủ hoặc ngoài danh mục.
  - 3 mục trùng kho: 1 trùng nguyên văn `l11d6-63`, 2 cùng bài với `official-2022-tn22-101-tn8` và `lop11c7-pnl-p155-trcnghimc22`.
  - Sau khi có lọc trước (chạy `tag_input` trên đề rút gọn): 25 mục gõ, loại 0 vì dạng đủ, loại 3 vì trùng.
- Dưới ngân sách ~150 mục: dừng vì đủ 12 tệp. Đề trường cho ít mục (0-4 mục/tệp) do phần lớn câu hình thuộc dạng đã ≥ 10.

## Độ phủ (coverage_dang.py v1.01)
| | dạng < 10 trước → sau | còn thiếu trước → sau |
|---|---:|---:|
| HHKG | 705 → 702 | 5.196 → 5.165 (bớt 31) |
| Oxyz | 2 → 2 | 14 → 14 |

"Trước" là kho hiện tại bỏ `lop11d9` (đã gồm `lop11d7`), nên khác mốc 5.270 trong brief.

## Tệp đã xử lý (12/12, ghi ở `work/lego/data10k/DONE-kane.txt`)
| tệp (rút gọn) | mục | tình trạng |
|---|---:|---|
| Chuyên đề quan hệ song song (219 tr) | 4 | một phần: thêm trang 152-167; chưa tách 168-204, 208-219 |
| Cuối HK2 Lê Quý Đôn (Quảng Ngãi) | 3 | xong |
| Giữa HK2 Lê Quý Đôn (Hải Phòng) | 2 | xong mã 101, 102 |
| Giữa HK2 An Hải | 3 | xong mã 111 |
| Giữa HK2 Nguyễn Trường Tộ | 2 | xong mã 119 |
| Giữa HK2 Nguyễn Gia Thiều | 1 | xong mã 1101 |
| Cuối HK2 Lê Hồng Phong (Đắk Lắk) | 2 | xong mã 111, nguồn không có đáp án |
| Cuối HK2 Tĩnh Gia 2 | 3 | xong, nguồn không có đáp án |
| Tham khảo cuối HK2 Si Ma Cai 1 | 2 | xong mã 101 |
| Tham khảo cuối HK2 Bảo Yên 2 | 0 | xong: 6 câu hình đều thuộc dạng đủ |
| Cuối HK2 chuyên Nguyễn Tất Thành 2024-2025 | 3 | xong mã 111 |
| Cuối HK2 Phạm Phú Thứ 2024-2025 | 1 | xong mã 951 |

**Còn: 23 tệp chưa mở** trong `BATCH1-kane.txt`, cộng phần chưa tách của các tệp tách dở ở D8.

## Lệnh kiểm
- `check_input.py`: exit 0, lỗi 0; trùng nội dung 36, bằng mốc (trùng mới 0). Đã thêm `lop11d9` vào `LOTS`, giữ `lop11d7`, `lop11d8`; thêm `manifest/lop11d9.csv`.
- `check_tags.py`: exit 0, số lỗi 0.
- `coverage_dang.py`: chạy được (bảng trên).

## Hạn chế
- Gõ từ ảnh trang 55-70 dpi, chưa soát độc lập: cần soát trước khi hiện cho học sinh.
- Đáp án lấy theo bảng đáp án hoặc đánh dấu trong tệp; không tự giải để kiểm.
- Nhãn máy (`tags/lop11d9.jsonl`) chưa soát tay; việc lọc dạng dựa trên nhãn này.
- Nguồn in sai, giữ nguyên và ghi `note`: lời giải tứ diện (chuyên đề, TN Câu 7); hướng dẫn chấm Si Ma Cai tự luận Câu 3 viết (ABM) ở chỗ (AMN).

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Kane · bản đầu.
