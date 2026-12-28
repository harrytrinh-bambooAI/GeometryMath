# QC soát độc lập lô bosung1 (67 bài): đề, đáp án, lời giải với trang PDF nguồn
Phiên bản: v1.00 · 2026-12-29 · (QC) Helen · K-GEOSOL107

## Tổng
| Đạt | Lỗi nhẹ | Lỗi nặng | TBD | Tổng |
|---|---|---|---|---|
| 52 | 9 | 6 | 0 | 67 |

- **Đề nghị RÚT khỏi lô (3):** bs1-1 (trùng bs1-2a), bs1-10 (B = C), bs1-64 (trùng kho cũ).
- **Vá trước khi chốt (3 bài nặng còn lại):** bs1-28, bs1-35, bs1-66. Tệp vá: `solutions/fix/REVIEW-BOSUNG1.jsonl` (15 dòng), **chưa áp**; không sửa `items/`, `solutions/source/`.
- **Nhãn "nguồn là tài liệu":** đúng về xuất xứ chép, không có dấu hiệu lời giải do đội soạn. Riêng bs1-40, chính tài liệu ghi lời giải do "AI & TOANMATH" làm, nên không được coi là lời giải chính thức; PO quyết dấu hiển thị (PO-111 / PO-112).
- bs1-66 không có đáp án trong `items` dù lời giải nguồn kết luận 7/8.

## Nhãn người đọc lần hai
`read/batch14.txt`, `read/read14.jsonl`: 67/67 bài, 84/84 câu. `check_read.py 14`: `lô 14: 67 mục · lỗi 0` (exit 0). `check_tags.py`: `số lỗi: 0` (exit 0).
So với nhãn máy `tags/bosung1.jsonl`: Câu hỏi (C) trùng 65/84, Liên quan đáy (P) 82/84, Dữ kiện thêm (E) 56/67. Lệch C tập trung ở quan hệ song song (máy để node cha `C.SS`) và thể tích phần cắt (`C.TT.CAT`); bs1-38 máy gắn góc, đúng ra là thể tích. Theo CATEGORY-TREE §12.7 nhãn chốt lấy người đọc cho C, P, O, E.
Giới hạn độc lập: đã thấy 2 dòng đầu `tags/bosung1.jsonl` (bs1-0, bs1-1) khi tìm định dạng.

## Cách soát
Ảnh trang PDF (`pdftoppm`, 60-120 dpi) của `input-raw/`; đối chiếu bằng mắt đề, phương án, đáp án, lời giải; tính lại đáp số ở các bài tính toán. Trùng: so 5-gram đề + ý và tập phương án với toàn bộ `items/`, đọc tay cặp nghi; bài viết lại câu chữ nhiều vẫn có thể lọt.

## Bảng từng bài
| Bài | Dạng | Trang PDF đã xem | Kết quả | Lý do / ghi chú |
|---|---|---|---|---|
| bs1-0 | TL | 3, 14, 15 | Đạt |  |
| bs1-1 | TL | 4, 12 | Lỗi nặng | RÚT: trùng ý a của bs1-2 |
| bs1-2 | TL | 3, 8, 12 | Đạt |  |
| bs1-3 | TL | 6, 10 | Đạt |  |
| bs1-4 | TL | 6, 11, 12 | Đạt |  |
| bs1-5 | TL | 2, 3, 4 | Đạt |  |
| bs1-6 | TN | 10 | Đạt |  |
| bs1-7 | TN | 10 | Lỗi nhẹ | "canh" (nguồn in) |
| bs1-8 | TN | 13 | Lỗi nhẹ | lời giải ghi SH thay SO (nguồn in) |
| bs1-9 | TN | 18 | Đạt |  |
| bs1-10 | TN | 20, 21 | Lỗi nặng | RÚT: nguồn in hai phương án trùng (B = C), lời giải cụt |
| bs1-11 | TN | 22 | Đạt |  |
| bs1-12 | TN | 22 | Đạt | cùng khuôn lop11c7-tt-p96-c6, khác số: không trùng |
| bs1-13 | TN | 24 | Đạt |  |
| bs1-14 | TN | 24 | Đạt |  |
| bs1-15 | TN | 25 | Đạt |  |
| bs1-16 | TN | 97 | Đạt |  |
| bs1-17 | TN | 98 | Đạt |  |
| bs1-18 | TN | 98 | Đạt | trùng ý a của bs1-40 nhưng khác dạng (TN / TL): giữ |
| bs1-19 | TN | 99 | Đạt |  |
| bs1-20 | TN | 99 | Đạt |  |
| bs1-21 | TN | 124 | Đạt |  |
| bs1-22 | TN | 100 | Đạt |  |
| bs1-23 | TN | 126 | Đạt |  |
| bs1-24 | TN | 152 | Đạt |  |
| bs1-25 | TN | 153, 154 | Đạt |  |
| bs1-26 | TN | 155 | Đạt |  |
| bs1-27 | TN | 158 | Đạt |  |
| bs1-28 | TN | 159, 160 | Lỗi nặng | lời giải cụt, thiếu phần ở trang 160 (vá được) |
| bs1-29 | DS | 160 | Đạt |  |
| bs1-30 | DS | 161, 162 | Đạt |  |
| bs1-31 | DS | 163-165 | Đạt |  |
| bs1-32 | TLN | 165 | Đạt |  |
| bs1-33 | TLN | 166 | Đạt |  |
| bs1-34 | TLN | 167 | Đạt |  |
| bs1-35 | TLN | 134, 135 | Lỗi nặng | lời giải mất hai dấu căn (√2 thành 2) |
| bs1-36 | TN | 153 | Đạt |  |
| bs1-37 | TL | 4, 12 | Lỗi nhẹ | page = 13 nhưng PDF có 12 trang (đúng: 4) |
| bs1-38 | TL | 3, 9, 10 | Đạt |  |
| bs1-39 | TL | 3 (lớp chữ), 18 | Đạt | bản chép sửa d(D,(DBC)) thành (SBC): đúng |
| bs1-40 | TL | 4, 6, 11-13 | Lỗi nhẹ | lời giải do AI & TOANMATH (nguồn ghi); toán đúng |
| bs1-41 | TLN | 23 | Lỗi nhẹ | sửa đề nguồn in S.ABCD mà không ghi chú |
| bs1-42 | TN | 66 | Đạt |  |
| bs1-43 | TN | 66 | Đạt |  |
| bs1-44 | TN | 66 | Đạt |  |
| bs1-45 | TN | 67 | Đạt |  |
| bs1-46 | TN | 67 | Đạt |  |
| bs1-47 | TN | 71 | Đạt |  |
| bs1-48 | TN | 81 | Đạt |  |
| bs1-49 | TN | 85 | Đạt |  |
| bs1-50 | TN | 98, 99 | Đạt | lời giải ở trang 99 |
| bs1-51 | TN | 101 | Đạt |  |
| bs1-52 | TN | 108 | Đạt |  |
| bs1-53 | TN | 128 | Đạt |  |
| bs1-54 | TN | 130 | Đạt |  |
| bs1-55 | TN | 140 | Đạt |  |
| bs1-56 | TN | 432 | Lỗi nhẹ | SK/SC, đúng SK/SD (nguồn in) |
| bs1-57 | TN | 433, 434 | Lỗi nhẹ | A'H = 4a/3, đúng a√2/3 (nguồn in) |
| bs1-58 | TN | 559 | Đạt |  |
| bs1-59 | TN | 104 | Đạt |  |
| bs1-60 | TL | 143 | Đạt |  |
| bs1-61 | TLN | 502 | Lỗi nhẹ | d(A;(ABC)), đúng (SBC) (nguồn in) |
| bs1-62 | TN | 46, 231, 232 | Lỗi nhẹ | S = 26a/3 thiếu bình phương (nguồn in); lời giải ở trang 231-232 |
| bs1-63 | TN | 145 | Đạt |  |
| bs1-64 | TN | 82 | Lỗi nặng | RÚT: trùng thithu-2025-daklak-p1-phanicau6 |
| bs1-65 | TN | 401 | Đạt |  |
| bs1-66 | TL | 146 | Lỗi nặng | đề ghi MNPBCD (nguồn in sai), thiếu answer 7/8 |

## Lịch sử
- v1.00 · 2026-12-29 · (QC) Helen · bản đầu: soát 67/67, gắn nhãn người đọc, tệp vá.
