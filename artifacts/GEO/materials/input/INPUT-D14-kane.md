# Input đề thật đợt D14, từ nguồn chuyên đề (K-GEODATA32 · DATA-10K)
Phiên bản: v1.00 · 2026-12-28 · (BA) Kane

## Kết quả
- `lop11d14`: **47 mục TN**, **47 có đáp án**, **47 có lời giải**. 46 mục HHKG, 1 mục Oxyz (`l11d14` câu 172).
- Nguồn: Đặng Việt Đông (nón - trụ - cầu) tr248-491: 45 mục; tỉ số thể tích trắc nghiệm câu 24, 35: 2 mục.
- Mục tiêu ~150 không đạt: trong hai nguồn này chỉ còn khoảng 70 câu lấp được dạng thiếu (lọc máy), trong đó trùng nhau trong cùng tệp hoặc chưa thấy lời giải đã loại.
- Hai nguồn chỉ có câu trắc nghiệm ở phần đã gõ, không có bài tự luận / đúng-sai.

## Lọc trước khi gõ
- Lọc máy câu dẫn (lớp chữ PDF): so trùng kho + dạng còn thiếu; `data10k/CANDIDATES-d14.csv`: 958 câu, giữ 47, loại 324 nghi trùng (giống ≥ 0,6), 559 không lấp dạng thiếu, 22 trùng câu đã giữ, 6 không gõ (chưa thấy lời giải trong tr244-569).
- Loại sau khi gõ đầy đủ: 0/47.
- "Nghi trùng" là ngưỡng máy, chưa soát tay; một phần có thể bị loại oan.

## Độ phủ (coverage_dang.py)
| | còn thiếu trước → sau |
|---|---:|
| HHKG | 4.961 → 4.919 (bớt 42) |
| Oxyz | 14 → 14 |

## Nguồn sai / lỗi in (giữ nguyên, ghi `note`)
14 mục: `l11d14-0, 5, 6, 10, 16, 20, 23, 26, 27, 30, 32, 34, 39, 45`. Nặng nhất:
- `l11d14-0`: nguồn khoá B, đúng là D.
- `l11d14-6`: đề ghi "nửa chu vi" nhưng lời giải dùng chu vi.
- `l11d14-10`: ô khoá ghi D, lời giải ra B (ghi đáp án B).
- `l11d14-27`: đề in góc ở đỉnh và thể tích nón không khớp lời giải.

## Nguồn dạng thiếu còn lại trong toàn bộ input-raw (cho H-09)
- Quét 444/444 PDF (chuyên đề + đề): 14.570 câu dẫn khác kho (so 80 ký tự đầu); **tối đa khoảng 920 câu** lấp được dạng thiếu.
- Ước thực tế **khoảng 500-600 câu** sau khi trừ trùng gần giống và câu không có lời giải (hệ số 0,55-0,65 lấy từ lượt này: 47 giữ / khoảng 72 ứng viên). Độ tin cậy thấp đến trung bình: lớp chữ PDF hỏng công thức, tệp ảnh scan không được đếm.
- So với còn thiếu 4.919: nguồn hiện có lấp được nhiều nhất khoảng 10-20 %.

## Lệnh kiểm
- `check_input.py`: lỗi 0; trùng nội dung 36 (bằng trước đợt, trùng mới 0).
- `check_tags.py`: exit 0.
- `lint_noans.py --lot lop11d14`: 0 bài nghi.
- `coverage_dang.py`: bảng trên.

## Hạn chế
- Gõ từ ảnh trang 68-72 dpi, chưa soát độc lập; nhãn máy chưa soát tay.
- `tag_input.py` gắn lại mọi lô; đã khôi phục tệp nhãn các lô khác, chỉ giữ `tags/lop11d14.jsonl`.

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Kane · bản đầu.
