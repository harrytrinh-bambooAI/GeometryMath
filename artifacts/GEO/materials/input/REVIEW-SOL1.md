# REVIEW-SOL1: soát độc lập lời giải nguồn lô official (K-GEOSOL7)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 63 mục: 16 bài bắt buộc (mọi bài có `note`; bài lệch `tn18-101-tn33` nằm sẵn trong 16 bài này nên nhóm là 16, không phải 17), 30 bài ngẫu nhiên (`random.seed(20261228)` trên 114 bài còn lại), 14 dòng NOSOL official, 3 lỗi items.
- Đối chiếu bằng mắt trên ảnh trang PDF 50 đến 90 dpi, gồm trang nối khi lời giải sang trang. Không so ký tự bằng máy, ký hiệu rất nhỏ (dấu phẩy trên, mũi tên) có thể sót. Không tự giải lại toán.
- NOSOL: xem ảnh mọi bản in cùng câu tìm được theo lời văn (chữ trích từ PDF không giữ công thức nên không tìm theo công thức được).
- Mức: **nặng** lời giải bài khác, sai kết quả, câu tự viết, NOSOL sai; **vừa** thiếu hoặc thừa ý, tách sai, trang ghi sai (trang không chứa lời giải); **nhẹ** lỗi gõ, ký hiệu, câu kết lặp đáp số. Trang ghi là trang mở lời giải (có "Lời giải/Chọn") mà bước ở trang sau: tính đạt.
- Không sửa `items/`, `solutions/source/`. Vá chưa áp.

## Tổng (không trộn nhóm)
| Nhóm | Mục | Nặng | Vừa | Nhẹ | Đạt |
|---|---:|---:|---:|---:|---:|
| bắt buộc | 16 | 0 (0,0 %) | 0 (0,0 %) | 4 (25,0 %) | 12 (75,0 %) |
| mẫu | 30 | 0 (0,0 %) | 4 (13,3 %) | 1 (3,3 %) | 25 (83,3 %) |
| NOSOL | 14 | 5 (35,7 %) | 0 (0,0 %) | 0 (0,0 %) | 9 (64,3 %) |
| items | 3 | 1 (33,3 %) | 0 (0,0 %) | 0 (0,0 %) | 2 (66,7 %) |

## Kết luận lô
- **Lời giải đã chép (`official.jsonl`): dùng được.** 46 bài soát: 0 bài lời giải của bài khác, 0 sai kết quả, 0 đoạn lập luận tự viết. Nhãn "từ tài liệu" đáng tin ở mức nội dung; cần áp vá `by.page` trước khi cho người dùng mở trang nguồn.
- **`NOSOL.jsonl` phần official: KHÔNG dùng được.** 5/14 = 35,7 % sai (nguồn có lời giải). Đợt AI sẽ tự giải 5 bài này và gắn nhãn `ai` dù nguồn có sẵn. Cần chép 5 bài (nội dung đề xuất trong tệp vá) và BA rà lại mọi dòng NOSOL các lô.
- Items: `tn18-101-tn33` đáp án sai (B, đúng nguồn là A), đang ảnh hưởng chấm bài. `tn23-101-tn16` vá được D. 12. `tn21-101-tn42` trùng phương án ngay ở đề nguồn, chờ PO/giáo viên.

## Ngoài mẫu (phát hiện khi soát, không tính vào tỉ lệ)
- Tệp đề tham khảo 2025: BA ghi số trang in thay cho trang PDF ở `mh25-tn4` (1, đúng 7), `tn7` và `tn8` (2, đúng 8), cùng lỗi với `tn11` trong mẫu. Đã có vá.
- Tỉ lệ trang sai trong mẫu là 4/30 = 13,3 %: 84 bài chưa soát có thể còn lỗi cùng loại. Đề nghị thêm kiểm máy/soát riêng cho `by.page`.

## Lỗi lặp lại để nhắc BA đợt sau
1. NOSOL kết luận vội: tìm bằng chữ trích (công thức MathType không trích được) nên bỏ sót bản giải đúng đề. Luật: với đề mã 101, mở đúng câu cùng số trong phần lời giải của mã 101 bằng ảnh trước khi ghi NOSOL.
2. `by.page` là trang câu hỏi hoặc số trang in, không phải trang PDF có lời giải.
3. Tự sửa lỗi in của nguồn không nhất quán (tn22, tn27, tn29 (2018), mh25-ds4 sửa; tn33, tn49 giữ). Luật README: giữ nguyên văn, ghi lỗi ở `note`.

## Bảng 63 mục
| # | id | Nhóm | Verdict | Bằng chứng |
|---:|---|---|---|---|
| 1 | 2024-tn24-101-tn45 | bắt buộc | đạt | tr.116-117 khớp 11/11 bước, kể cả chỗ nguồn gọi mặt cầu là "đường tròn" |
| 2 | 2024-tn24-101-tn48 | bắt buộc | đạt | tr.114-115 khớp; giữ đúng "28a²/3" nguồn in thiếu π (đã ghi note) |
| 3 | 2023-tn23-101-tn16 | bắt buộc | đạt | tr.11 khớp 1/1 |
| 4 | 2023-tn23-101-tn34 | bắt buộc | đạt | tr.91 Cách 1 khớp; Cách 2 không chép (đã ghi note) |
| 5 | 2022-tn22-101-tn33 | bắt buộc | đạt | tr.37-38 khớp, giữ lỗi "BC = AC² − AB²" |
| 6 | 2022-tn22-101-tn49 | bắt buộc | đạt | tr.20-21 khớp 13/13, giữ "= 39" của nguồn |
| 7 | 2021-tn21-101-tn42 | bắt buộc | đạt | tr.71-72 (mã 103) khớp; góc 30° đúng đề |
| 8 | 2019-tn19-101-tn22 | bắt buộc | nhẹ | tr.31 nguồn in a√3/4, bản chép tự sửa a²√3/4 |
| 9 | 2019-tn19-101-tn27 | bắt buộc | nhẹ | tr.32 nguồn "V=V1+V2=V1=πh+…", bản chép bỏ "=V1" |
| 10 | 2019-tn19-101-tn42 | bắt buộc | đạt | tr.38-39 Cách 1 khớp |
| 11 | 2019-tn19-101-tn47 | bắt buộc | đạt | tr.44 Cách 1 khớp; by.page 43 là trang mở lời giải (Chọn A) |
| 12 | 2018-tn18-101-tn29 | bắt buộc | nhẹ | tr.22 nguồn mất chữ "A nên", bản chép tự điền |
| 13 | 2018-tn18-101-tn33 | bắt buộc | đạt | tr.24 khớp, nguồn Chọn A; lệch là do items (mục lỗi items) |
| 14 | 2018-tn18-101-tn49 | bắt buộc | đạt | tr.32-33 khớp 5/5 |
| 15 | 2025-mh25-ds4 | bắt buộc | nhẹ | tr.11: ⇔ thành ⇒ (b/s3), "xu hương" bị sửa (b/s5); note "lời giải bắt đầu trang 10" sai (trang 10 chỉ có đề) |
| 16 | 2026-tn26-0101-ds4 | bắt buộc | đạt | tr.10-11 khớp đủ 4 ý |
| 17 | 2021-tn21-101-tn48 | mẫu | đạt | tr.21: lời giải đúng bài, các bước khớp nguồn |
| 18 | 2021-tn21-101-tn32 | mẫu | đạt | tr.14: lời giải đúng bài, các bước khớp nguồn |
| 19 | 2020-tn20-101-tn47 | mẫu | đạt | tr.23: lời giải đúng bài, các bước khớp nguồn |
| 20 | 2018-tn18-101-tn37 | mẫu | đạt | tr.26: lời giải đúng bài, các bước khớp nguồn |
| 21 | 2024-tn24-101-tn44 | mẫu | đạt | tr.115-116: lời giải đúng bài, các bước khớp nguồn |
| 22 | 2018-tn18-101-tn47 | mẫu | đạt | tr.32: lời giải đúng bài, các bước khớp nguồn |
| 23 | 2020-tn20-101-tn32 | mẫu | đạt | tr.16: lời giải đúng bài, các bước khớp nguồn |
| 24 | 2020-tn20-101-tn42 | mẫu | đạt | tr.19-20: lời giải đúng bài, các bước khớp nguồn |
| 25 | 2020-tn20-101-tn30 | mẫu | đạt | tr.16: lời giải đúng bài, các bước khớp nguồn |
| 26 | 2021-tn21-101-tn49 | mẫu | đạt | tr.21-22: lời giải đúng bài, các bước khớp nguồn |
| 27 | 2023-tn23-101-tn20 | mẫu | đạt | tr.12: lời giải đúng bài, các bước khớp nguồn |
| 28 | 2023-tn23-101-tn25 | mẫu | vừa | by.page 85, lời giải ở tr.86; nội dung khớp |
| 29 | 2022-tn22-101-tn20 | mẫu | đạt | tr.10: lời giải đúng bài, các bước khớp nguồn |
| 30 | 2026-tn26-0102-tn1 | mẫu | đạt | tr.20: lời giải đúng bài, các bước khớp nguồn |
| 31 | 2025-mh25-tln1 | mẫu | đạt | tr.12: lời giải đúng bài, các bước khớp nguồn |
| 32 | 2022-tn22-101-tn7 | mẫu | đạt | tr.33: lời giải đúng bài, các bước khớp nguồn |
| 33 | 2026-tn26-0102-tln1 | mẫu | đạt | tr.26: lời giải đúng bài, các bước khớp nguồn |
| 34 | 2020-tn20-101-tn5 | mẫu | đạt | tr.11: lời giải đúng bài, các bước khớp nguồn |
| 35 | 2022-tn22-101-tn6 | mẫu | vừa | by.page 33, lời giải ở tr.34; nội dung khớp |
| 36 | 2024-tn24-101-tn25 | mẫu | đạt | tr.32: lời giải đúng bài, các bước khớp nguồn |
| 37 | 2018-tn18-101-tn39 | mẫu | vừa | by.page 26, lời giải ở tr.27; nội dung khớp |
| 38 | 2024-tn24-101-tn22 | mẫu | đạt | tr.32: lời giải đúng bài, các bước khớp nguồn |
| 39 | 2022-tn22-101-tn29 | mẫu | đạt | tr.12: lời giải đúng bài, các bước khớp nguồn |
| 40 | 2025-mh25-tn11 | mẫu | vừa | by.page 3 là số trang in, trang PDF là 8; nội dung khớp |
| 41 | 2021-tn21-101-tn24 | mẫu | đạt | tr.12: lời giải đúng bài, các bước khớp nguồn |
| 42 | 2022-tn22-101-tn10 | mẫu | đạt | tr.31: lời giải đúng bài, các bước khớp nguồn |
| 43 | 2019-tn19-101-tn30 | mẫu | đạt | tr.33: lời giải đúng bài, các bước khớp nguồn |
| 44 | 2023-tn23-101-tn19 | mẫu | đạt | tr.12: lời giải đúng bài, các bước khớp nguồn |
| 45 | 2026-tn26-0101-tln3 | mẫu | nhẹ | tr.13 thiếu câu kết "Vậy thể tích… 5,91 cm³" |
| 46 | 2026-tn26-0101-tn7 | mẫu | đạt | tr.6: lời giải đúng bài, các bước khớp nguồn |
| 47 | 2024-tn24-101-tn3 | NOSOL | đạt | chỉ "Chọn C" (tr.28, 80) |
| 48 | 2023-tn23-101-tn48 | NOSOL | nặng | SAI: tr.26-27 (mã 101) giải đúng bán kính 2, sinh 2√3 |
| 49 | 2021-tn21-101-tn36 | NOSOL | nặng | SAI: tr.15-16 (mã 101) giải đúng cặp AA′, BC′ |
| 50 | 2020-tn20-101-tn10 | NOSOL | đạt | đúng đề chỉ "Chọn D" (tr.12) |
| 51 | 2020-tn20-101-tn17 | NOSOL | đạt | đúng đề chỉ "Chọn B" (tr.13) |
| 52 | 2020-tn20-101-tn19 | NOSOL | đạt | đúng đề chỉ "Chọn B" (tr.13); bản khác là đường thẳng khác |
| 53 | 2019-tn19-101-tn1 | NOSOL | nặng | SAI: tr.27 có bước giải đúng đề |
| 54 | 2019-tn19-101-tn7 | NOSOL | đạt | Đề 1 tr.28 chỉ "Chọn C" |
| 55 | 2019-tn19-101-tn8 | NOSOL | đạt | chỉ "Chọn" (tr.28, 49, 91) |
| 56 | 2019-tn19-101-tn12 | NOSOL | đạt | chỉ "Chọn" (tr.28, 50, 72; tr.90 thêm "Công thức cơ bản", không tính là bước) |
| 57 | 2019-tn19-101-tn21 | NOSOL | nặng | SAI: tr.31 giải đầy đủ đúng mặt cầu; lý do BA ghi ("đề 2x−2z−7=0 không có lời giải") không đúng |
| 58 | 2019-tn19-101-tn33 | NOSOL | nặng | SAI: tr.34 giải đúng bộ điểm |
| 59 | 2018-tn18-101-tn8 | NOSOL | đạt | tr.15 chỉ "Chọn B" |
| 60 | 2018-tn18-101-tn10 | NOSOL | đạt | tr.15 chỉ "Chọn C" |
| 61 | 2023-tn23-101-tn16 | items | đạt | BA nêu đúng: đề tr.3 in C và D cùng 4; tr.11 in D. 12; có vá |
| 62 | 2021-tn21-101-tn42 | items | đạt | BA nêu đúng: đề gốc tr.5 in B và D trùng; không đủ nguồn để vá |
| 63 | 2018-tn18-101-tn33 | items | nặng | đáp án items B sai, nguồn A (bảng khoá tr.14, lời giải tr.24); có vá |

## Mẫu ngẫu nhiên (30 id, seed 20261228)
2021-tn21-101-tn48, 2021-tn21-101-tn32, 2020-tn20-101-tn47, 2018-tn18-101-tn37, 2024-tn24-101-tn44, 2018-tn18-101-tn47, 2020-tn20-101-tn32, 2020-tn20-101-tn42, 2020-tn20-101-tn30, 2021-tn21-101-tn49, 2023-tn23-101-tn20, 2023-tn23-101-tn25, 2022-tn22-101-tn20, 2026-tn26-0102-tn1, 2025-mh25-tln1, 2022-tn22-101-tn7, 2026-tn26-0102-tln1, 2020-tn20-101-tn5, 2022-tn22-101-tn6, 2024-tn24-101-tn25, 2018-tn18-101-tn39, 2024-tn24-101-tn22, 2022-tn22-101-tn29, 2025-mh25-tn11, 2021-tn21-101-tn24, 2022-tn22-101-tn10, 2019-tn19-101-tn30, 2023-tn23-101-tn19, 2026-tn26-0101-tln3, 2026-tn26-0101-tn7

## Tệp vá
- `solutions/fix/REVIEW-SOL1.jsonl`: 18 dòng. `target` = `<part>/<sid>` (bài một ý: `/sN`), `by.page`, hoặc `nosol` (value là khối lời giải đề xuất; bỏ dòng NOSOL tương ứng khi áp).
- `solfix/REVIEW-SOL1.jsonl`: 3 dòng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 63 mục, hai tệp vá | (QC) Tiara |
