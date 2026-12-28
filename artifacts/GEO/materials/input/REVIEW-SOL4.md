# REVIEW-SOL4: soát độc lập lời giải nguồn đợt 3 (K-GEOSOL14)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 113 mục: 83 dòng NOSOL thuộc danh sách `worklist/src-lot3.ids.json` và 30 bài đã chép (5 bài `official2`, 1 bài có cờ `nghi-dap-an-nguon-sai`, 24 bài ngẫu nhiên của `lop.jsonl`, `random.seed(20261228)`).
- NOSOL: xem ảnh trang theo tệp (lưới 30 đến 45 dpi), thêm tìm chữ trích ở các tệp lớn. Cột "Trang đã xem" ghi đúng phần đã nhìn; tệp Oxyz 157 trang chỉ xem trang đại diện và phần cuối, tệp 389 và 393 trang chỉ xem các trang liên quan.
- Bài chép: đối chiếu bằng mắt ở 65 dpi. Không so ký tự bằng máy, ký hiệu rất nhỏ có thể sót. Không tự giải toán.
- Mức theo REVIEW-SOL1: **nặng** lời giải bài khác, sai kết quả, câu tự viết, NOSOL sai; **vừa** thiếu hoặc thừa ý, tách sai, trang sai; **nhẹ** lỗi gõ, ký hiệu. Bài chép trung thành một lời giải nguồn bị sai được chấm theo độ trung thành và nêu riêng ở "Lỗi của nguồn".

## Tổng (không trộn nhóm)
| Nhóm | Mục | nosol-sai | nosol-đúng |
|---|---:|---:|---:|
| NOSOL | 83 | 1 (1,2 %) | 82 (98,8 %) |

| Nhóm | Mục | Nặng | Vừa | Nhẹ | Đạt |
|---|---:|---:|---:|---:|---:|
| official2 | 5 | 0 | 0 | 0 | 5 (100 %) |
| có cờ | 1 | 0 | 0 | 0 | 1 (100 %) |
| mẫu ngẫu nhiên | 24 | 0 | 1 (4,2 %) | 0 | 23 (95,8 %) |

## Kết luận lô
- **Tỉ lệ NOSOL cao (69 %) là do nguồn, không do BA bỏ sót:** phiếu trống, bảng đáp án không có bước, đề không đáp án. Chỉ 1 dòng sai một phần (`l11d4-15`).
- **Bài đã chép dùng được:** 30 bài, 0 nặng, 1 vừa (số trang, đã vá), 0 nhẹ.
- Không phát hiện lỗi đề hoặc đáp án trong `items` ở các mục đã soát, nên không tạo `solfix/REVIEW-SOL4.jsonl`.

## Lỗi của nguồn (bản chép trung thành, cần PO hoặc người giải quyết trước khi hiển thị)
| id | Dữ kiện |
|---|---|
| oxd5-28 | note của BA: nguồn ghi (0;−100;1000), tính đúng là (0;−800;1000), kéo theo phương trình mặt phẳng và kết quả −10 có thể sai. QC không tự giải để xác nhận. |
| l11d5-33, l11d5-34 | lời giải nguồn chứng minh A′D ⊥ BC′, không trả lời câu hỏi về BB′ / D′D. Đáp án B giữ nguyên, nhưng bước hiển thị không giúp học sinh. |

## NOSOL theo tệp
| Tệp | Có lời giải từng bước không | Trang đã xem | nosol-đúng | nosol-sai |
|---|---|---|---:|---:|
| lop11/de-on-tap-cuoi-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-thu-duc-tp-hcm.pdf | Không (6 đề, không đáp án) | 1-21 | 5 | 0 |
| lop11/de-tham-khao-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-ngo-quyen-da-nang.pdf | Không (ma trận và đề) | 1-14 | 1 | 0 |
| lop11/10-de-on-tap-cuoi-hoc-ky-2-toan-11-nam-2025-2026-cau-truc-3-2-2-3.pdf | Có cho Đề 01, 03, 05, 07, 09 | mục lục chữ; 15-17, 29, 40, 42, 53, 63, 74, 76-80 | 1 | 0 |
| lop11c7/ti-so-the-tich-nguyen-ngoc-dung.pdf | Chỉ các ví dụ mẫu; bài tập có bảng đáp án | 1-23 | 6 | 0 |
| lop11c7/toan-tap-qhvg-the-tich.pdf | Không (phiếu trống; cùng md5 với tệp lop11 bên dưới) | 1-72 | 6 | 0 |
| oxyz/tai-lieu-vecto-va-he-truc-toa-do-trong-khong-gian-cau-truc-moi.pdf | Không (phiếu học để trống) | 5, 12, 20, 29, 38, 44, 55, 70, 78, 85, 95, 107, 120, 132, 140-157 | 6 | 0 |
| oxyz/vecto-va-he-toa-do-trong-khong-gian-toan-12-vo-cong-truong.pdf | Có cho Bài tập bổ sung tr.78-91 | 68-91 + tìm chữ | 1 | 0 |
| lop11/toan-tap-quan-he-vuong-goc-trong-khong-gian-the-tich-hinh-khoi.pdf | Không (phiếu trống) | 1-72 | 23 | 0 |
| lop11/chuyen-de-toan-11-chuong-quan-he-song-song-trong-khong-gian.pdf | Chỉ ví dụ có "Hướng dẫn giải" / "Lời giải" | 1-75; phóng 33-34, 39, 73-75 | 4 | 1 |
| lop11/bai-tap-quan-he-song-song-trong-khong-gian-vo-cong-truong.pdf | Ví dụ, bài SGK, tự luận; trắc nghiệm chỉ bảng đáp án tr.45 | 1-73 (lưới 30 dpi) | 10 | 0 |
| lop11/de-cuoi-ky-2-toan-11-nam-2025-2026-truong-thpt-le-quy-don-hai-phong.pdf | Chỉ tự luận | 9-13 | 2 | 0 |
| lop11/de-kiem-tra-cuoi-hoc-ki-2-toan-11-nam-2024-2025-so-gddt-bac-ninh.pdf | Chỉ tự luận | 2-7 | 1 | 0 |
| lop11/de-on-tap-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-nguyen-trai-da-nang.pdf | Chỉ hướng dẫn chấm của đề đầu | 1-13 | 1 | 0 |
| lop11/de-cuoi-ky-2-toan-11-nam-2025-2026-truong-thpt-ngo-gia-tu-dak-lak.pdf | Chỉ tự luận | 17-22 | 3 | 0 |
| lop11/de-giua-ki-2-toan-11-nam-2025-2026-truong-thpt-le-quy-don-hai-phong.pdf | Chỉ tự luận | 9-13 | 2 | 0 |
| lop11/de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-an-hai-hai-phong.pdf | Chỉ tự luận | 9-12, 20-22 | 2 | 0 |
| lop11/de-cuoi-hoc-ki-2-toan-11-nam-2024-2025-truong-thpt-hung-thang-hai-phong.pdf | Chỉ tự luận | 5-13 | 2 | 0 |
| lop11/de-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-che-lan-vien-quang-tri.pdf | Chỉ tự luận | 5-13 | 1 | 0 |
| lop11/de-cuoi-ky-2-toan-11-nam-2024-2025-truong-thpt-pham-phu-thu-da-nang.pdf | Chỉ tự luận | 5-8 | 2 | 0 |
| lop11/chuyen-de-quan-he-song-song-trong-khong-gian-toan-11-knttvcs.pdf | Có; câu cuối tệp trống | 388-389 + tìm chữ (đề tr.380) | 1 | 0 |
| lop11/quan-he-song-song-trong-khong-gian-toan-11-knttvcs-phan-nhat-linh.pdf | Có cho Dạng 1-3; không thấy lời giải Dạng 4 | 77, 82-87, 368-370, 376-393 | 2 | 0 |

## Lỗi lặp lại để nhắc BA
1. Bài tập trùng giả thiết với một ví dụ đã giải ở trang trước, chỉ khác tên điểm (P và E): so với các ví dụ cùng chương trước khi ghi NOSOL, kể cả khi chỉ giải được một số ý (`l11d4-15`).
2. Tiêu đề "Lời giải" ở cuối trang, bước giải sang trang sau: `by.page` là trang có tiêu đề (`l11d5-34`; `l11d5-33` ghi đúng).

## Bảng 113 mục
| # | id | Nhóm | Verdict | Bằng chứng |
|---:|---|---|---|---|
| 1 | lop11-015 | NOSOL | nosol-đúng | cả tệp chỉ có đề (tr.1-21) |
| 2 | lop11-016 | NOSOL | nosol-đúng | cả tệp chỉ có đề (tr.1-21) |
| 3 | lop11-017 | NOSOL | nosol-đúng | cả tệp chỉ có đề (tr.1-21) |
| 4 | lop11-018 | NOSOL | nosol-đúng | cả tệp chỉ có đề (tr.1-21) |
| 5 | lop11-019 | NOSOL | nosol-đúng | cả tệp chỉ có đề (tr.1-21) |
| 6 | lop11-038 | NOSOL | nosol-đúng | cả tệp chỉ có ma trận, đặc tả, đề (tr.1-14) |
| 7 | lop11-187 | NOSOL | nosol-đúng | Đề 06 hết ở tr.17, không có hướng dẫn giải |
| 8 | lop11c7-nnd-p7-btptrcnghimc2 | NOSOL | nosol-đúng | không trùng ví dụ nào; bảng đáp án tr.9, 14, 18, 23 |
| 9 | lop11c7-nnd-p7-btptrcnghimc10 | NOSOL | nosol-đúng | không trùng ví dụ nào; bảng đáp án tr.9, 14, 18, 23 |
| 10 | lop11c7-nnd-p7-btptrcnghimc13 | NOSOL | nosol-đúng | không trùng ví dụ nào; bảng đáp án tr.9, 14, 18, 23 |
| 11 | lop11c7-nnd-p7-btptrcnghimc14 | NOSOL | nosol-đúng | không trùng ví dụ nào; bảng đáp án tr.9, 14, 18, 23 |
| 12 | lop11c7-nnd-p8-btptrcnghimc15 | NOSOL | nosol-đúng | không trùng ví dụ nào; bảng đáp án tr.9, 14, 18, 23 |
| 13 | lop11c7-nnd-p8-btptrcnghimc17 | NOSOL | nosol-đúng | không trùng ví dụ nào; bảng đáp án tr.9, 14, 18, 23 |
| 14 | lop11c7-ttqhvg-p23-c1 | NOSOL | nosol-đúng | chỗ "Lời giải" để trống |
| 15 | lop11c7-ttqhvg-p23-c4 | NOSOL | nosol-đúng | chỗ "Lời giải" để trống |
| 16 | lop11c7-ttqhvg-p23-c7 | NOSOL | nosol-đúng | chỗ "Lời giải" để trống |
| 17 | lop11c7-ttqhvg-p23-c10 | NOSOL | nosol-đúng | chỗ "Lời giải" để trống |
| 18 | lop11c7-ttqhvg-p23-c11 | NOSOL | nosol-đúng | chỗ "Lời giải" để trống |
| 19 | lop11c7-ttqhvg-p12-cau19 | NOSOL | nosol-đúng | chỗ "Lời giải" để trống |
| 20 | oxd5-0 | NOSOL | nosol-đúng | sau "Lời giải" chỉ có dòng chấm |
| 21 | oxd5-6 | NOSOL | nosol-đúng | sau "Lời giải" chỉ có dòng chấm |
| 22 | oxd5-7 | NOSOL | nosol-đúng | sau "Lời giải" chỉ có dòng chấm |
| 23 | oxd5-13 | NOSOL | nosol-đúng | sau "Lời giải" chỉ có dòng chấm |
| 24 | oxd5-19 | NOSOL | nosol-đúng | sau "Lời giải" chỉ có dòng chấm |
| 25 | oxd5-23 | NOSOL | nosol-đúng | sau "Lời giải" chỉ có dòng chấm |
| 26 | oxd3-88 | NOSOL | nosol-đúng | câu 5 Đề 4 (tr.71) không xuất hiện lại trong phần có lời giải |
| 27 | l11d3-131 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 28 | l11d3-132 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 29 | l11d3-133 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 30 | l11d3-134 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 31 | l11d3-135 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 32 | l11d3-136 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 33 | l11d3-137 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 34 | l11d3-138 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 35 | l11d3-139 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 36 | l11d3-140 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 37 | l11d3-130 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 38 | l11d3-141 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 39 | l11d3-142 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 40 | l11d4-277 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 41 | l11d4-278 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 42 | l11d4-279 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 43 | l11d4-280 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 44 | l11d4-281 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 45 | l11d5-37 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 46 | l11d5-65 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 47 | l11d5-67 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 48 | l11d5-68 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 49 | l11d5-69 | NOSOL | nosol-đúng | chỗ "Lời giải" / "Trả lời" để trống, không có trang đáp án |
| 50 | l11d4-15 | NOSOL | nosol-sai (ý a, b, c) | Ví dụ 2 tr.33-34 cùng giả thiết, có lời giải; ý d không có |
| 51 | l11d4-18 | NOSOL | nosol-đúng | bài tập không có lời giải, không trùng ví dụ |
| 52 | l11d4-19 | NOSOL | nosol-đúng | bài tập không có lời giải, không trùng ví dụ |
| 53 | l11d4-208 | NOSOL | nosol-đúng | bài tập không có lời giải, không trùng ví dụ |
| 54 | l11d4-209 | NOSOL | nosol-đúng | bài tập không có lời giải, không trùng ví dụ; ví dụ tr.32-33 cùng ý tưởng nhưng khác tên đỉnh, không tính |
| 55 | l11d4-214 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 56 | l11d4-215 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 57 | l11d4-216 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 58 | l11d4-217 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 59 | l11d4-218 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 60 | l11d4-220 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 61 | l11d4-231 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 62 | l11d4-232 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 63 | l11d4-252 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 64 | l11d4-253 | NOSOL | nosol-đúng | trắc nghiệm chỉ có bảng đáp án (tr.45); tr.49-73 là phiếu trống |
| 65 | l11d3-70 | NOSOL | nosol-đúng | đúng sai chỉ có bảng Đ/S (tr.9) |
| 66 | l11d3-71 | NOSOL | nosol-đúng | đúng sai chỉ có bảng Đ/S (tr.9) |
| 67 | l11d3-94 | NOSOL | nosol-đúng | đúng sai chỉ khoanh Đ/S (tr.3) |
| 68 | l11d3-100 | NOSOL | nosol-đúng | đề tr.6-8 không có lời giải |
| 69 | l11d7-14 | NOSOL | nosol-đúng | trắc nghiệm, đúng sai chỉ có bảng đáp án (tr.17) |
| 70 | l11d7-15 | NOSOL | nosol-đúng | trắc nghiệm, đúng sai chỉ có bảng đáp án (tr.17) |
| 71 | l11d7-16 | NOSOL | nosol-đúng | trắc nghiệm, đúng sai chỉ có bảng đáp án (tr.17) |
| 72 | l11d9-7 | NOSOL | nosol-đúng | đúng sai, trả lời ngắn chỉ bảng đáp án (tr.9) |
| 73 | l11d9-8 | NOSOL | nosol-đúng | đúng sai, trả lời ngắn chỉ bảng đáp án (tr.9) |
| 74 | l11d9-9 | NOSOL | nosol-đúng | trắc nghiệm, đúng sai chỉ bảng đáp án (tr.9) |
| 75 | l11d9-10 | NOSOL | nosol-đúng | trắc nghiệm, đúng sai chỉ bảng đáp án (tr.9) |
| 76 | l11d3-33 | NOSOL | nosol-đúng | đúng sai chỉ bảng Đ/S (tr.5) |
| 77 | l11d3-34 | NOSOL | nosol-đúng | đúng sai chỉ bảng Đ/S (tr.5) |
| 78 | l11d3-47 | NOSOL | nosol-đúng | đúng sai chỉ bảng Đ/S (tr.7) |
| 79 | l11d3-66 | NOSOL | nosol-đúng | đúng sai chỉ bảng Đ/S (tr.7) |
| 80 | l11d9-25 | NOSOL | nosol-đúng | đúng sai chỉ bảng Đ/S (tr.7) |
| 81 | l11d5-113 | NOSOL | nosol-đúng | Câu 23: tr.389 có tiêu đề "Lời giải" rồi hết tệp |
| 82 | l11d4-283 | NOSOL | nosol-đúng | câu hình hộp tr.86 không có lời giải cho đúng đề |
| 83 | l11d4-284 | NOSOL | nosol-đúng | câu hình hộp tr.86 không có lời giải cho đúng đề; tr.369 Bài tập 3 giải bài tổng quát AM/MD=CN/NC′ (câu này là trường hợp tỉ số 1), hỏi khác nên không tính |
| 84 | official-2019-tn19-101-tn1 | official2 | đạt | tr.27: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 85 | official-2019-tn19-101-tn21 | official2 | đạt | tr.31: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 86 | official-2019-tn19-101-tn33 | official2 | đạt | tr.34: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 87 | official-2021-tn21-101-tn36 | official2 | đạt | tr.15-16: tiêu đề cuối tr.15, bước giải tr.16, khớp |
| 88 | official-2023-tn23-101-tn48 | official2 | đạt | tr.26-27: hai trường hợp TH1, TH2 khớp |
| 89 | oxd5-28 | cờ | đạt | tr.158: chép khớp; nguồn tính sai tích có hướng (cờ nghi-dap-an-nguon-sai), xem mục Lỗi của nguồn |
| 90 | l11d12-32 | mẫu | đạt | tr.450: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 91 | l11d5-45 | mẫu | đạt | tr.148: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 92 | l11d4-79 | mẫu | đạt | tr.314: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 93 | lop11c7-ttsv-p15-vd16 | mẫu | đạt | tr.15: khớp; nguồn viết SM/SD (note đã ghi) |
| 94 | l11d4-133 | mẫu | đạt | tr.559: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 95 | l11d4-240 | mẫu | đạt | tr.87: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 96 | l11d4-239 | mẫu | đạt | tr.85: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 97 | l11d4-237 | mẫu | đạt | tr.82: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 98 | l11d5-99 | mẫu | đạt | tr.69: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 99 | l11d12-34 | mẫu | đạt | tr.526: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 100 | lop11c7-tt-p121-c24 | mẫu | đạt | tr.340: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 101 | l11d5-34 | mẫu | vừa | bước khớp; by.page ghi 79, tiêu đề "Lời giải" ở tr.78 (đã vá); lời giải nguồn không khớp câu |
| 102 | l11d4-251 | mẫu | đạt | tr.99: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 103 | l11d5-72 | mẫu | đạt | tr.254: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 104 | l11d4-14 | mẫu | đạt | tr.609: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 105 | lop11c7-gnd-p4-c13 | mẫu | đạt | tr.12: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 106 | lop11-021 | mẫu | đạt | tr.81: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 107 | lop11-020 | mẫu | đạt | tr.73: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 108 | lop11c7-tt-p121-c25 | mẫu | đạt | tr.340: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 109 | l12d5-21 | mẫu | đạt | tr.348: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 110 | l11d5-33 | mẫu | đạt | tr.109: chép khớp; lời giải nguồn không khớp câu (xem mục Lỗi của nguồn) |
| 111 | l11d4-241 | mẫu | đạt | tr.87: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 112 | lop11-061 | mẫu | đạt | tr.53: đúng bài, đủ ý, bước và kết quả khớp nguồn |
| 113 | l11d4-248 | mẫu | đạt | tr.88: đúng bài, đủ ý, bước và kết quả khớp nguồn |

## Mẫu ngẫu nhiên (24 id, seed 20261228, trên thứ tự tệp `lop.jsonl` đã bỏ bài có cờ)
l11d12-32, l11d5-45, l11d4-79, lop11c7-ttsv-p15-vd16, l11d4-133, l11d4-240, l11d4-239, l11d4-237, l11d5-99, l11d12-34, lop11c7-tt-p121-c24, l11d5-34, l11d4-251, l11d5-72, l11d4-14, lop11c7-gnd-p4-c13, lop11-021, lop11-020, lop11c7-tt-p121-c25, l12d5-21, l11d5-33, l11d4-241, lop11-061, l11d4-248

## Tệp vá
- `solutions/fix/REVIEW-SOL4.jsonl`: 2 dòng. 1 dòng mức vừa đã áp vào `source/lop.jsonl` (`l11d5-34`, by.page 79 thành 78); 1 dòng mức nặng chưa áp (`nosol` của `l11d4-15`).
- `source/official2.jsonl` không đổi.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 113 mục, tệp vá, áp 1 vá số trang | (QC) Tiara |
