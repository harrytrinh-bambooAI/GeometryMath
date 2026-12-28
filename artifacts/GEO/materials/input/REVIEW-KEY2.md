# REVIEW-KEY2 — tính lại độc lập 4 bài vừa có đáp án ở bảng khoá (K-GEOSOL45)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Kết quả
- 4/4 bài đã kết luận: khoá đúng 2, khoá in sai 2; kho ghép sai câu 0; AI sai 0.
- Tệp vá, chưa áp: `solfix/REVIEW-KEY2.jsonl` 4 dòng; `solutions/fix/REVIEW-KEY2.jsonl` 0 dòng (không có lỗi bước AI).
- `solfix/REVIEW-KEY2.jsonl` phải áp sau `REVIEW-KEY1.jsonl`, nếu không giá trị cũ của `l11d3-105` ghi đè lại.

## Bảng 4 bài
| id | Khoá in | QC tính ra | AI ra | Kết luận | Bằng chứng |
|---|---|---|---|---|---|
| l11d3-105 | ĐĐSĐ (gạch chân) | SĐĐĐ | SĐĐĐ (b7) | khoá in sai (a, c) | trang 3, 4-7, 11; sympy a = 1 |
| thithu-thaibinhlan2-p4-phniiic5 | 6836 | 6√5/5 ≈ 2,7 | chưa có | khoá in sai (đảo dòng câu 5 / câu 6) | trang 4, 5; câu 6 tính ra 6836 |
| thithu-cantho-p15-phniiic1 | 4,9 | 2√6 ≈ 4,9 | chưa có | khoá đúng | trang 15, 18 (cột 1021); 1/d² = 1/36 + 1/144 + 1/144 |
| thithu-daklaklan2-p4-phniiic6 | 1,73 | √3 ≈ 1,73 | chưa có | khoá đúng | trang 4, 12 (mã 001); d = d(C, (ABB'A')) |

## l11d3-105 từng ý
| Ý | Nguyên văn bản in (trang 3) | Khoá gạch chân | QC | AI |
|---|---|---|---|---|
| a | Góc phẳng nhị diện [S,BC,A] = 60° | Đ | S: tan = SO/OM = 2, ≈ 63,43° | S |
| b | Khoảng cách từ A đến mặt phẳng (SBC) bằng 3a√15/5 | Đ | Đ | Đ |
| c | SO = a√3 | S | Đ: OA = a√3, SO² = 6a² − 3a² | Đ |
| d | Góc giữa cạnh bên SA và mặt đáy bằng 45° | Đ | Đ | Đ |

- Thứ tự a, b, c, d trong kho đúng bản in. Kho bỏ hai chữ "cạnh bên" ở ý d, không đổi nghĩa.
- Cách gạch chân: trang 4-6 in lại đề trang 1-3; phần I gạch chân chữ cái A-D của phương án đúng, phần II gạch chân chữ cái của ý Đúng. Gạch ở trang 6 đúng là thuộc Câu 4 này, không phải đáp án A-D phần trắc nghiệm.
- Bản gạch chân không đáng tin ở phần II: Câu 3 ý b được gạch (khẳng định |A∩B| = 42) trong khi đếm ra 60.
- Trang 7 chỉ có đáp án trả lời ngắn (ghi "ĐÁP ÁN TỰ LUẬN"); trang 11 là khoá của đề ôn mã 001, không phải đề này. Không có bảng Đúng/Sai nào cho đề tham khảo.
- AI không sai bước nào ở ý a và c.

## Thái Bình: xác nhận đảo dòng
- Cột mã 0106, phần III, câu 1-6: 6 · 9,6 · 86 · 0,4 · 6836 · 2,7.
- Câu 6: x = 900 + 10k, giá 8 − 0,1k; lợi nhuận lớn nhất tại k = 4, bằng 6836. Câu 5 = 2,7. Hai dòng 5 và 6 bị đảo trong cột này.

## Ghi nhận ngoài phạm vi
- `l11d3-101` (tệp Marie Curie khác): trường `note` lặp cùng một câu nhiều lần; chưa sửa.

## Lịch sử
- v1.00 · 2026-12-28 · tạo mới · (QC) Tiara
