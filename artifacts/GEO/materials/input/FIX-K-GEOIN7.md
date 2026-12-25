Phiên bản: v1.00 · 2026-12-25

# K-GEOIN7: sửa lô oxyz và lop11 theo AUDIT-INPUT ((BA) Kane)

## oxyz (122 mục, chép lại từ ảnh trang gốc)
| Kiểu sửa | Số mục |
|---|---|
| Đề (`stem`): dấu trừ, căn, mũ, phân số, tên biểu thức, chú thích xử lý | 111 |
| Ý a/b/c/d (`parts`), gồm ý bị thiếu (oxyz-033) | 33 |
| Phương án (`choices`) | 8 |
| Đáp án: điền mới / sửa đáp án sai | 38 / 3 (oxyz-012, 046, 092) |
| Gắn hình thuộc đề | 15 |
| Đổi `topic` sang hhkg, lớp 11 (042, 072, 073, 093) | 4 |
| Gắn ghi chú cần lưu ý (033, 034, 035, 046, 092...) | theo `note` |

Lỗi nặng AUDIT §4 đã sửa: oxyz-072, 071, 087, 047, 033, 073. oxyz-042: nguồn không có đáp án.

## lop11 (288 mục)
| Kiểu sửa | Số mục |
|---|---|
| Lấy lại đáp án / lời giải từ nguồn | 162 |
| Thay đáp số "BA tính" bằng đáp số nguồn | 41 |
| Sửa đề theo nguồn (004, 028, 061, 065, 066, 181, 190) | 7 |
| Bổ sung `solution` cho bài chứng minh (chữ thô pdftotext trang lời giải) | 37 |
| Bỏ hình lấy từ lời giải | 50 |
| Cắt lại hình đủ 4 phương án (256, 290) | 2 |

Đáp án trống: trước 87 mục null (thêm 106 mục "xem lời giải"), sau 25/288 (8,7%), đều ghi `note: "nguồn không có đáp án"`:
002, 003, 015, 016, 017, 018, 019, 020, 021, 026, 031, 032, 033, 034, 035, 036, 038, 040, 041, 045, 046, 053, 054, 062, 187.

Lưu ý:
- lop11-028: lời giải nguồn mâu thuẫn, không dùng làm mốc.
- lop11-110 ý c: nguồn không có lời giải số. Đáp án chỉ gồm a, b.
- `solution` (cả hai lô) là chữ thô, có thể lẫn nội dung mã đề khác cùng trang và mất kí hiệu. Chỉ `stem`/`parts`/`choices`/`answer` đã đọc từ ảnh.
- Đáp án TN lấy theo bảng đáp án của nguồn (lop11-262..286) không đối chiếu lại bằng lời giải vì nguồn không kèm lời giải gắn được.
- Ghép đáp án đề nhiều mã đề đọc bằng mắt theo dữ kiện của đề: nên soát mẫu độc lập.

## Kiểm
`check_input.py`: exit 0, lỗi 0. oxyz còn "theo nguồn / mất dấu / đối chiếu" trong stem/parts/choices: 0 mục.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Bản đầu | (BA) Kane (BA-2) |
