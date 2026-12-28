# Input đề thật đợt D12, từ nguồn chuyên đề (K-GEODATA28 · DATA-10K)
Phiên bản: v1.00 · 2026-12-28 · (BA) Kane

## Kết quả
- `lop11d12`: **83 mục** (39 TN, 33 TL, 8 đúng/sai, 3 trả lời ngắn). **50 có đáp án**, **71 có lời giải**, 78 có đáp án hoặc lời giải. 10 mục ghi "chưa chép" (đáp án / lời giải, có số trang trong `note`).
- Lọc ra danh sách 190 câu (`work/lego/data10k/CANDIDATES-d12.csv`, ghi trước khi gõ), gõ 129, giữ 83. **Loại sau khi gõ 46 = 36 %. Không đạt mục tiêu ≤ 15 %** (lượt d11: 41 %).
  - 31 mục trùng kho (29 lúc dựng lô, 2 theo `check_input.py`), 15 mục mọi ý thuộc dạng đã đủ.
  - Nguyên nhân chính: bước lọc bỏ trùng theo đề trên lớp chữ (công thức vỡ) nên không bắt được trùng; nhiều mục bài giảng KNTT/CTST/CD đã có trong lô `cd6`, `l11d4`-`l11d6`.
  - Lượt sau: loại trước theo (tệp, trang) đã có trong kho và so trùng bằng phần chữ tiếng Việt, không so công thức.
- Dừng ở 83 mục (ngân sách ~150) để giữ ngữ cảnh.

## Độ phủ (coverage_dang.py)
| | còn thiếu trước → sau |
|---|---:|
| HHKG | 5.107 → 4.987 (bớt 120) |
| Oxyz | 14 → 14 |

## Đáp án / lời giải nguồn sai (giữ nguyên, ghi `note`; chưa có cờ máy)
`l11d12-9, 12, 25, 35, 38, 45, 56, 58, 59, 62, 72, 78` (gồm cả lỗi gõ nhỏ của nguồn).

## Nguồn chuyên đề còn lại (ước thô)
- Quét lớp chữ còn khoảng 1.150 câu ở dạng thiếu, có dấu hiệu đáp án hoặc lời giải. Với tỉ lệ giữ 64 %, ước **550-750 bài** còn gõ được.
- Theo đại lượng hỏi: thể tích khối ~400, mặt cầu ngoại tiếp ~95, độ dài ~85, thiết diện ~85, "hình gì" ~55, góc / khoảng cách mỗi loại ~40-50.
- Theo sách: nắm trọn thể tích ~125, QHVG CTST ~125, 500 bài thể tích ~110, mặt nón trụ cầu (Đặng Việt Đông) ~85, song song GDPT 2018 ~85, Phan Nhật Linh ~140.

## Lệnh kiểm
- `check_input.py`: exit 0, lỗi 0; trùng nội dung 36 (bằng trước đợt, trùng mới 0).
- `check_tags.py`: exit 0, số lỗi 0.
- `coverage_dang.py`: chạy được (bảng trên).

## Hạn chế
- Gõ từ ảnh trang 72 dpi, chưa soát độc lập; nhãn máy chưa soát tay.
- Đáp án lấy theo nhãn "Chọn" / phương án đánh dấu / phần "Đúng, Sai" của sách; không giải lại toàn bộ.
- Lời giải chép sát nguồn, có gộp dòng và bỏ hình.

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Kane · bản đầu.
