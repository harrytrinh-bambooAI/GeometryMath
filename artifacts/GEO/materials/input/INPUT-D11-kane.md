# Input đề thật đợt D11, từ nguồn chuyên đề (K-GEODATA27 · DATA-10K)
Phiên bản: v1.00 · 2026-12-28 · (BA) Kane

## Kết quả
- `lop11d11`: **55 mục** (đều TN), **55 có đáp án**, **40 có lời giải** chép từ nguồn. 15 mục còn lại: nguồn có lời giải hoặc trang đáp án nhưng chưa chép (ghi trong `note`).
- Gõ 94, loại sau khi gõ 39 = **41 %** (31 mọi ý thuộc dạng đã đủ, 8 trùng kho). **Không đạt mục tiêu ≤ 10 %.**
  - Lý do: gõ cả trang thay vì chỉ câu đã lọc; lọc trên lớp chữ PDF (chỉ đề) khác nhãn trên mục gõ đầy đủ.
  - Lượt sau: gõ riêng đề trước, chạy lọc, rồi mới gõ phương án và lời giải.
- Dưới ngân sách ~150 mục: dừng để giữ ngữ cảnh.

## Độ phủ (coverage_dang.py)
| | còn thiếu trước → sau |
|---|---:|
| HHKG | 5.162 → 5.107 (bớt 55) |
| Oxyz | 14 → 14 |

## Tệp / trang (chi tiết trang đã gõ: `work/lego/data10k/DONE-kane.txt`)
| tệp | mục giữ |
|---|---:|
| 500 bài tập chọn lọc thể tích (Lê Minh Tâm), trang 66-278 | 32 |
| QHVG 11 Kết nối (Phan Nhật Linh), trang 242-559 | 12 |
| Khối đa diện - thể tích 443 trang | 10 |
| Chuyên đề VIII vuông góc CTST | 1 |

## Đáp án nguồn sai (giữ nguyên, ghi `note`; chưa có cờ máy nên chưa tự loại khỏi chấm)
`l11d11-5`, `l11d11-19`, `l11d11-22`, `l11d11-51`.

## Nguồn chuyên đề còn lại (ước thô, chưa soát)
- Lọc lớp chữ trước đợt này cho ứng viên dạng thiếu: 500 bài 327, khối đa diện 443 257, Phan Nhật Linh 217, QHVG KNTT 342, QHVG CTST 356 (≈ 1.500, có đáp án hoặc lời giải ở phần nào đó của sách); Nắm trọn chuyên đề thể tích 377 và Toàn tập QHVG 96 (≈ 470, hầu như không có đáp án).
- Với tỉ lệ giữ đợt này (≈ 59 %) và trùng giữa các sách: ước **600-900 bài** còn gõ được có đáp án. Dạng sẽ bão hoà dần nên mức bớt thiếu thấp hơn số bài.

## Lệnh kiểm
- `check_input.py`: exit 0, lỗi 0; trùng nội dung 36 (trùng mới 0).
- `check_tags.py`: exit 0, số lỗi 0.
- `coverage_dang.py`: chạy được (bảng trên).

## Hạn chế
- Gõ từ ảnh trang 62-68 dpi, chưa soát độc lập; nhãn máy chưa soát tay.
- Đáp án lấy theo nhãn "Chọn" hoặc phương án đánh dấu trong sách; không giải lại toàn bộ.
- Sách 500 bài và khối đa diện ghi `grade` 12 (sách thể tích lớp 12).

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Kane · bản đầu.
