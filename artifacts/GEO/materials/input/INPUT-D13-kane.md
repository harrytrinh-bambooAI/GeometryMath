# Input đề thật đợt D13, từ nguồn chuyên đề (K-GEODATA30 · DATA-10K)
Phiên bản: v1.00 · 2026-12-28 · (BA) Kane

## Kết quả
- `lop11d13`: **30 mục** (28 TN, 2 TL), **28 có đáp án**, **30 có lời giải**. 2 mục TL không có trường đáp án, đáp số nằm trong lời giải.
- Nguồn: tỉ số thể tích (trắc nghiệm) 20 mục, mặt nón - trụ - cầu (Đặng Việt Đông) 10 mục.
- Dừng ở 30 mục (mục tiêu ~150 không đạt) để giữ ngữ cảnh sau phần trả nợ 24 lời giải.

## Lọc trùng trước khi gõ
- Gõ câu dẫn trước, so với kho (độ giống chuỗi + dãy số) và dạng còn thiếu; `data10k/CANDIDATES-d13.csv`: 113 câu dẫn, giữ 30, loại 46 trùng kho, 33 dạng đã đủ, 4 không gõ.
- **Loại sau khi gõ đầy đủ: 0/30** (mục tiêu ≤ 15 %; lượt d12: 36 %).
- Trang lăng trụ của `khoi-da-dien-the-tich-443`, CTST chuyên đề VIII (trang 470-490) và PNL QHVG (trang 228-287) phần lớn đã có trong kho.

## Độ phủ (coverage_dang.py)
| | còn thiếu trước → sau |
|---|---:|
| HHKG | 4.987 → 4.961 (bớt 26) |
| Oxyz | 14 → 14 |

## Nguồn sai / lỗi in (giữ, ghi `note`)
`l11d13-3` (phương án A, D trùng), `-8`, `-10`, `-11`, `-16`, `-18`, `-19`, `-20`, `-28`: xem `note` từng mục. Riêng `l11d13` câu "Ví dụ 18" đã sửa chữ "hình hộp S.ABC" thành "hình chóp"; câu "Ví dụ 20" nguồn in "Chọn D" nhưng lời giải ra phương án A.

## Nguồn còn lại (ước thô)
- Tỉ số thể tích: tr31-56 (bài tự luyện có lời giải, ~25 câu chưa xét xong).
- Đặng Việt Đông: tr244-570 và phần nón, trụ; mỗi trang mặt cầu giữ được khoảng 0-1 câu.
- Tài liệu khối đa diện 444 trang: trùng nhiều với `443` và đề chính thức.

## Lệnh kiểm
- `check_input.py`: lỗi 0; trùng nội dung 36 (bằng trước đợt, trùng mới 0).
- `check_tags.py`: exit 0.
- `lint_noans.py --lot lop11d13`: 0 bài nghi.
- `coverage_dang.py`: bảng trên.

## Hạn chế
- Gõ từ ảnh trang 72 dpi (lời giải nợ: 80 dpi), chưa soát độc lập; nhãn máy chưa soát tay.
- `tag_input.py` gắn lại mọi lô làm đổi nhãn 8 lô khác; đã khôi phục các tệp đó, chỉ giữ `tags/lop11d13.jsonl` và `tags/lop11d11.jsonl`.

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Kane · bản đầu.
