# REVIEW-SOL3: soát độc lập lời giải nguồn lô đề thi thử (K-GEOSOL11)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 77 mục: 52 dòng NOSOL của đề thi thử (id `thithu*` 43 dòng và `t4-*` 9 dòng, 19 tệp) và 25 bài đã chép (5 bài BA nêu nghi, 20 bài ngẫu nhiên trong 57 bài còn lại, `random.seed(20261228)` trên thứ tự tệp).
- NOSOL: xem ảnh phần đáp án, hướng dẫn giải của từng tệp (45 đến 60 dpi), cột "Trang đã xem". Ba bộ đề lớp 11 (hơn 120 trang) chỉ xem trang lời giải của đúng đề, tìm bằng chữ trích.
- Bài chép: đối chiếu bằng mắt trang `by.page` (65 đến 110 dpi). Không so ký tự bằng máy, ký hiệu rất nhỏ có thể sót. Không tự giải toán.
- Mức theo REVIEW-SOL1: **nặng** lời giải bài khác, sai kết quả, câu tự viết, NOSOL sai; **vừa** thiếu hoặc thừa ý, tách sai, trang sai; **nhẹ** lỗi gõ, ký hiệu, tự sửa chữ của nguồn.

## Tổng (không trộn nhóm)
| Nhóm | Mục | nosol-sai | nosol-đúng |
|---|---:|---:|---:|
| NOSOL | 52 | 1 (1,9 %) | 51 (98,1 %) |

| Nhóm | Mục | Nặng | Vừa | Nhẹ | Đạt |
|---|---:|---:|---:|---:|---:|
| bài nghi | 5 | 1 (20,0 %) | 0 (0,0 %) | 1 (20,0 %) | 3 (60,0 %) |
| bài mẫu | 20 | 0 (0,0 %) | 0 (0,0 %) | 1 (5,0 %) | 19 (95,0 %) |

## Kết luận lô
- **NOSOL đề thi thử: dùng được sau khi gỡ 1 dòng** `thithu-2025-thanhhoa2-p7-phanicau11` (bước giải nằm ở trang sau trang "Chọn A"). Tỉ lệ sai 1/52, thấp hơn hẳn lô official (5/14).
- **Bài đã chép: dùng được.** 20 bài mẫu: 0 nặng, 0 vừa, 1 nhẹ. Một bài nghi (`hungyen-tln5`) là lời giải của bản khác số liệu, cần BA hoặc PO quyết trước khi hiển thị.
- Không phát hiện lỗi `by.page` trong 25 bài soát.

## NOSOL theo tệp
| Tệp | Có lời giải từng bước không | Trang đã xem | nosol-đúng | nosol-sai |
|---|---|---|---:|---:|
| de-khao-sat-tn-thpt-2025-mon-toan-lan-2-truong-chuyen-ha-noi-amsterdam.pdf | Có cho Phần II, III; Phần I chỉ tô đáp án | 5-12 | 4 | 0 |
| de-thi-thu-tn-thpt-2025-mon-toan-truong-thpt-chuyen-phan-boi-chau-nghe-an.pdf | Có cho Phần II, III mã 101 | 7-14 | 4 | 0 |
| de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-hung-yen.pdf | Có, cả Phần I (nhiều câu chỉ "Chọn") | 9-22 | 1 | 0 |
| de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-ha-tinh.pdf | Một số câu vận dụng Phần II, III | 5-16 | 7 | 0 |
| de-khao-sat-tot-nghiep-thpt-2025-mon-toan-lan-2-so-gddt-hai-phong.pdf | Có cho Phần II, III | 9-21 | 1 | 0 |
| de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-ben-tre.pdf | Có cho Phần II, III mã 0101, 0102 | 8-23 | 1 | 0 |
| de-thi-thu-tot-nghiep-thpt-2025-mon-toan-lan-2-so-gddt-hoa-binh.pdf | Có, mã 0103 cả ba phần | 9-24 | 1 | 0 |
| de-khao-sat-toan-12-lan-2-nam-2024-2025-truong-chuyen-le-quy-don-binh-dinh.pdf | Có cho Phần 2, 3 (đề gốc) | 7-22 | 4 | 0 |
| de-thi-thu-tot-nghiep-thpt-2025-mon-toan-cum-chuyen-mon-so-10-gia-lai.pdf | Có, cả ba phần | 12-27 | 2 | 0 |
| de-khao-sat-lan-1-toan-12-nam-2024-2025-truong-thpt-chuyen-thai-binh.pdf | Có, cả ba phần | 12-27 | 1 | 0 |
| de-khao-sat-chat-luong-toan-12-lan-2-nam-2024-2025-so-gddt-thanh-hoa.pdf | Có, cả ba phần | 9-24 | 0 | 1 |
| de-khao-sat-chat-luong-toan-12-lan-3-nam-2024-2025-so-gddt-ninh-binh.pdf | Có, mã 0121 cả ba phần | 12-35 | 2 | 0 |
| de-khao-sat-toan-12-nam-2024-2025-dot-1-so-gddt-nghe-an.pdf | Có, cả ba phần | 12-29 | 1 | 0 |
| de-khao-sat-toan-12-nam-2024-2025-dot-2-so-gddt-nghe-an.pdf | Có, mã 0119 cả ba phần | 1-27 | 7 | 0 |
| de-thi-thu-tot-nghiep-thpt-2025-mon-toan-so-gddt-ha-tinh.pdf | Đề lẻ, đề chẵn: chỉ Phần II, III | 9-23 | 6 | 0 |
| bo-de-kiem-tra-cuoi-ky-2-toan-11-canh-dieu-nam-hoc-2024-2025.pdf | Có, từng câu | 102-103 | 1 | 0 |
| bo-de-kiem-tra-cuoi-ky-2-toan-11-ctst-nam-hoc-2024-2025.pdf | Có, từng câu | 35-36 | 1 | 0 |
| bo-de-kiem-tra-cuoi-ky-2-toan-11-knttvcs-nam-hoc-2024-2025.pdf | Có, từng câu | 62-63 | 1 | 0 |
| de-on-tap-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-nguyen-trai-da-nang.pdf | Chỉ Phần III, IV của một đề | 3-14 | 6 | 0 |

## Hai bài lệch đáp án (chỉ nêu dữ kiện)
| id | Đề | Bảng đáp án của tệp (tr.4, mã 0101) | Lời giải chi tiết | items |
|---|---|---|---|---|
| thithu-2025-thaibinh-ds1 | tr.2, Phần II câu 1; ý d cùng phương trình (x−1)/2 = (y+2)/3 = (z−4)/5 | ĐĐSS (d Sai) | tr.14, d "Đúng", có đủ bước, N(1;−2;4), vectơ chỉ phương (2;3;5) | ĐĐSS |
| thithu-2025-thaibinh-tln1 | tr.3, Phần III câu 1, "làm tròn đến chữ số thập phân thứ hai" | 0,58 | tr.16-17, √3/3 ≈ "0,57" | 0,58 |

Chưa ghi `solfix`: hai chỗ này là nguồn tự mâu thuẫn, `items` khớp bảng khoá; QC không tự giải nên không kết luận bên nào đúng. Cần người giải kiểm (giáo viên hoặc BA) trước khi hiển thị lời giải kèm đáp án chấm trái nhau.

## Lỗi lặp lại để nhắc BA
1. Lời giải bắt đầu "Chọn X" cuối trang, bước giải sang trang sau: mở thêm trang kế trước khi ghi NOSOL (`thanhhoa2-p7-phanicau11`).
2. Tệp có bản gõ lại của nhóm giáo viên khác số liệu với đề gốc: so số liệu của đề in ngay trước lời giải với đề items (`hungyen-tln5` được chép, trong khi các biến thể khác được ghi NOSOL).
3. Tự sửa hoặc rút gọn ký hiệu của nguồn (`ams2-tln6`, `thaibinh-tn12`).
4. Ghi nhận nhỏ, không tính lỗi: `ams2-tln6` bước 2 nguồn in "S0", bản chép ghi "SO".

## Bảng 77 mục
| # | id | Nhóm | Verdict | Bằng chứng |
|---:|---|---|---|---|
| 1 | thithu-2025-ams2-tn4 | NOSOL | nosol-đúng | Phần I chỉ tô phương án đúng, không có bước (tr.5-6) |
| 2 | thithu-2025-ams2-tn6 | NOSOL | nosol-đúng | Phần I chỉ tô phương án đúng, không có bước (tr.5-6) |
| 3 | thithu-2025-ams2-tn8 | NOSOL | nosol-đúng | Phần I chỉ tô phương án đúng, không có bước (tr.5-6) |
| 4 | thithu-2025-ams2-tn9 | NOSOL | nosol-đúng | Phần I chỉ tô phương án đúng, không có bước (tr.5-6) |
| 5 | thithu-2025-pbcht-tn2 | NOSOL | nosol-đúng | "Hướng dẫn giải chi tiết phần II và III, mã đề 101" (tr.9); không có Phần I |
| 6 | thithu-2025-pbcht-tn3 | NOSOL | nosol-đúng | "Hướng dẫn giải chi tiết phần II và III, mã đề 101" (tr.9); không có Phần I |
| 7 | thithu-2025-pbcht-tn4 | NOSOL | nosol-đúng | "Hướng dẫn giải chi tiết phần II và III, mã đề 101" (tr.9); không có Phần I |
| 8 | thithu-2025-pbcht-tn6 | NOSOL | nosol-đúng | "Hướng dẫn giải chi tiết phần II và III, mã đề 101" (tr.9); không có Phần I |
| 9 | thithu-2025-hungyen-tn2 | NOSOL | nosol-đúng | câu 2 chỉ "Chọn A" (tr.10) |
| 10 | thithu-2025-hatinh-tn3 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.9); lời giải tr.10-15 là số liệu mã khác |
| 11 | thithu-2025-hatinh-tn7 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.9); lời giải tr.10-15 là số liệu mã khác |
| 12 | thithu-2025-hatinh-tn11 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.9); lời giải tr.10-15 là số liệu mã khác |
| 13 | thithu-2025-hatinh-tn12 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.9); lời giải tr.10-15 là số liệu mã khác |
| 14 | thithu-2025-hatinh-ds4 | NOSOL | nosol-đúng | tr.10-12: giải nhà kho mã khác, mệnh đề b, d khác số liệu; riêng phép tính K (ý a) và khoảng cách H (ý c) dùng cùng số liệu |
| 15 | thithu-2025-hatinh-tln2 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.9); lời giải tr.10-15 là số liệu mã khác |
| 16 | thithu-2025-hatinh-tln3 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.9); lời giải tr.10-15 là số liệu mã khác |
| 17 | thithu-haiphonglan2-p7-c8 | NOSOL | nosol-đúng | Phần I chỉ có bảng đáp án (tr.11-13) |
| 18 | thithu-bentre-p5-phnic1 | NOSOL | nosol-đúng | Phần I chỉ bảng đáp án (tr.9, 16) |
| 19 | thithu-2025-hoabinh2-p2-phanicau10 | NOSOL | nosol-đúng | câu cùng đề (mã 0103 câu 8) chỉ "Chọn D" (tr.15) |
| 20 | thithu-2025-lqdbinhdinh2-p5-phan1cau3 | NOSOL | nosol-đúng | đề gốc Phần 1 chỉ gạch chân đáp án (tr.12-13) |
| 21 | thithu-2025-lqdbinhdinh2-p5-phan1cau4 | NOSOL | nosol-đúng | đề gốc Phần 1 chỉ gạch chân đáp án (tr.12-13) |
| 22 | thithu-2025-lqdbinhdinh2-p5-phan1cau7 | NOSOL | nosol-đúng | đề gốc Phần 1 chỉ gạch chân đáp án (tr.12-13) |
| 23 | thithu-2025-lqdbinhdinh2-p6-phan1cau12 | NOSOL | nosol-đúng | đề gốc Phần 1 chỉ gạch chân đáp án (tr.12-13) |
| 24 | thithu-2025-gialai10-p1-phanicau1 | NOSOL | nosol-đúng | hai câu này chỉ "Đáp án" (tr.16) |
| 25 | thithu-2025-gialai10-p2-phanicau11 | NOSOL | nosol-đúng | hai câu này chỉ "Đáp án" (tr.16) |
| 26 | thithu-2025-chuyenthaibinh-p1-phanicau6 | NOSOL | nosol-đúng | tr.14: "Lời giải" để trống |
| 27 | thithu-2025-thanhhoa2-p7-phanicau11 | NOSOL | nosol-sai | tr.14-15: có bước SA⊥(ABC) ⇒ BC⊥(SAH) ⇒ BC⊥AH |
| 28 | thithu-2025-ninhbinh3-p1-phanicau3 | NOSOL | nosol-đúng | câu cùng đề chỉ "Chọn B" (tr.28); câu drone là bản số liệu khác (tr.29-30) |
| 29 | thithu-2025-ninhbinh3-p3-phaniicau2 | NOSOL | nosol-đúng | câu cùng đề chỉ "Chọn B" (tr.28); câu drone là bản số liệu khác (tr.29-30) |
| 30 | thithu-2025-nghean1-p2-phanicau9 | NOSOL | nosol-đúng | câu 9 là d có x+2, đề items x−2 (tr.19) |
| 31 | thithu3-14 | NOSOL | nosol-đúng | mã 0119 khác số liệu hoặc khác bộ phương án cả 7 câu (tr.16-27) |
| 32 | thithu3-22 | NOSOL | nosol-đúng | mã 0119 khác số liệu hoặc khác bộ phương án cả 7 câu (tr.16-27) |
| 33 | thithu3-15 | NOSOL | nosol-đúng | tr.17: mã 0119 cùng lời dẫn nhưng bộ phương án khác (đúng là AB.BB′=0, items AB.AA′=0) |
| 34 | thithu3-16 | NOSOL | nosol-đúng | mã 0119 khác số liệu hoặc khác bộ phương án cả 7 câu (tr.16-27) |
| 35 | thithu3-18 | NOSOL | nosol-đúng | mã 0119 khác số liệu hoặc khác bộ phương án cả 7 câu (tr.16-27) |
| 36 | thithu3-19 | NOSOL | nosol-đúng | mã 0119 khác số liệu hoặc khác bộ phương án cả 7 câu (tr.16-27) |
| 37 | thithu3-20 | NOSOL | nosol-đúng | mã 0119 khác số liệu hoặc khác bộ phương án cả 7 câu (tr.16-27) |
| 38 | thithu3-70 | NOSOL | nosol-đúng | "Hướng dẫn, đáp án đề lẻ / đề chẵn" bắt đầu từ Phần II (tr.9, 16) |
| 39 | thithu3-71 | NOSOL | nosol-đúng | "Hướng dẫn, đáp án đề lẻ / đề chẵn" bắt đầu từ Phần II (tr.9, 16) |
| 40 | thithu3-72 | NOSOL | nosol-đúng | "Hướng dẫn, đáp án đề lẻ / đề chẵn" bắt đầu từ Phần II (tr.9, 16) |
| 41 | thithu3-73 | NOSOL | nosol-đúng | "Hướng dẫn, đáp án đề lẻ / đề chẵn" bắt đầu từ Phần II (tr.9, 16) |
| 42 | thithu3-79 | NOSOL | nosol-đúng | "Hướng dẫn, đáp án đề lẻ / đề chẵn" bắt đầu từ Phần II (tr.9, 16) |
| 43 | thithu3-80 | NOSOL | nosol-đúng | "Hướng dẫn, đáp án đề lẻ / đề chẵn" bắt đầu từ Phần II (tr.9, 16) |
| 44 | t4-cd8-c6 | NOSOL | nosol-đúng | đề 8 câu 6 chỉ "Chọn D" (tr.102) |
| 45 | t4-ct1-c9 | NOSOL | nosol-đúng | đề 1 câu 9 chỉ "Chọn C" (tr.35) |
| 46 | t4-kn4-c1 | NOSOL | nosol-đúng | đề 4 câu 1 chỉ "Chọn C" (tr.62) |
| 47 | t4-nt1-tn5 | NOSOL | nosol-đúng | Phần I, II chỉ bảng đáp án (tr.4, 10); giải Phần III không có câu mái nhà (tr.4-5) |
| 48 | t4-nt1-tn6 | NOSOL | nosol-đúng | Phần I, II chỉ bảng đáp án (tr.4, 10); giải Phần III không có câu mái nhà (tr.4-5) |
| 49 | t4-nt1-tn7 | NOSOL | nosol-đúng | Phần I, II chỉ bảng đáp án (tr.4, 10); giải Phần III không có câu mái nhà (tr.4-5) |
| 50 | t4-nt1-tn8 | NOSOL | nosol-đúng | Phần I, II chỉ bảng đáp án (tr.4, 10); giải Phần III không có câu mái nhà (tr.4-5) |
| 51 | t4-nt1-ds1 | NOSOL | nosol-đúng | Phần I, II chỉ bảng đáp án (tr.4, 10); giải Phần III không có câu mái nhà (tr.4-5) |
| 52 | t4-nt1-tln3 | NOSOL | nosol-đúng | Phần I, II chỉ bảng đáp án (tr.4, 10); giải Phần III không có câu mái nhà (tr.4-5) |
| 53 | thithu-2025-thaibinh-ds1 | nghi | đạt | tr.14 khớp đủ bước, kết quả ĐĐSĐ đúng như lời giải in; bảng khoá tr.4 ghi ĐĐSS (mục lệch đáp án) |
| 54 | thithu-2025-thaibinh-tln1 | nghi | đạt | tr.16-17 khớp 7/7, giữ 0,57 của lời giải; bảng khoá tr.4 ghi 0,58 |
| 55 | thithu-2025-ams2-tln6 | nghi | nhẹ | tr.11: đơn vị m³ bị sửa thành m², căn bậc sáu bị rút gọn; đã vá |
| 56 | thithu-2025-thanhhoa2-p10-phaniiicau5 | nghi | đạt | tr.23 khớp 6/6, kể cả BD=3,2 và các căn mà lớp chữ làm mất |
| 57 | thithu-2025-hungyen-tln5 | nghi | nặng | tr.21 giải bản có N(800;100;10), đề là N(800;300;10); a không đổi, b trái đề |
| 58 | thithu-2025-laichau-tn10 | mẫu | đạt | tr.14: đúng bài, các bước và kết quả khớp nguồn |
| 59 | thithu-2025-laichau-tn3 | mẫu | đạt | tr.12: đúng bài, các bước và kết quả khớp nguồn |
| 60 | thithu-2025-hue-tn9 | mẫu | đạt | tr.14: đúng bài, các bước và kết quả khớp nguồn |
| 61 | thithu-2025-lamson-tn2 | mẫu | đạt | tr.9: đúng bài, các bước và kết quả khớp nguồn |
| 62 | thithu-2025-binhphuoc1-tn8 | mẫu | đạt | tr.9: đúng bài, các bước và kết quả khớp nguồn |
| 63 | thithu-2025-lamson-tn8 | mẫu | đạt | tr.11: đúng bài, các bước và kết quả khớp nguồn |
| 64 | thithu-2025-hue-tn4 | mẫu | đạt | tr.13: đúng bài, các bước và kết quả khớp nguồn |
| 65 | thithu-2025-hue-tn5 | mẫu | đạt | tr.13: đúng bài, các bước và kết quả khớp nguồn |
| 66 | thithu-2025-laichau-tln4 | mẫu | đạt | tr.21: đúng bài, các bước và kết quả khớp nguồn |
| 67 | thithu-2025-ninhbinh3-p2-phanicau11 | mẫu | đạt | tr.27: đúng bài, các bước và kết quả khớp nguồn |
| 68 | thithu-2025-binhphuoc1-tln1 | mẫu | đạt | tr.13: đúng bài, các bước và kết quả khớp nguồn |
| 69 | thithu-2025-binhphuoc1-tln2 | mẫu | đạt | tr.14: đúng bài, các bước và kết quả khớp nguồn |
| 70 | thithu-2025-thaibinh-tn3 | mẫu | đạt | tr.10: đúng bài, các bước và kết quả khớp nguồn |
| 71 | thithu-phutholan1-p3-phniiic1 | mẫu | đạt | tr.13: đúng bài, các bước và kết quả khớp nguồn |
| 72 | thithu-2025-thaibinh-tn1 | mẫu | đạt | tr.10: đúng bài, các bước và kết quả khớp nguồn |
| 73 | thithu-2025-laichau-tn12 | mẫu | đạt | tr.14: đúng bài, các bước và kết quả khớp nguồn |
| 74 | thithu-2025-pbcht-tln4 | mẫu | đạt | tr.13: đúng bài, các bước và kết quả khớp nguồn |
| 75 | thithu-2025-ams2-tln3 | mẫu | đạt | tr.9: đúng bài, các bước và kết quả khớp nguồn |
| 76 | thithu-2025-ams2-tln1 | mẫu | đạt | tr.8: đúng bài, các bước và kết quả khớp nguồn |
| 77 | thithu-2025-thaibinh-tn12 | mẫu | nhẹ | tr.12: mất dấu độ dài vectơ ở bước 1; đã vá |

## Mẫu ngẫu nhiên (20 id, seed 20261228)
laichau-tn10, laichau-tn3, hue-tn9, lamson-tn2, binhphuoc1-tn8, lamson-tn8, hue-tn4, hue-tn5, laichau-tln4, ninhbinh3-p2-phanicau11, binhphuoc1-tln1, binhphuoc1-tln2, thaibinh-tn3, thithu-phutholan1-p3-phniiic1, thaibinh-tn1, laichau-tn12, pbcht-tln4, ams2-tln3, ams2-tln1, thaibinh-tn12

## Tệp vá
- `solutions/fix/REVIEW-SOL3.jsonl`: 5 dòng. 3 dòng mức nhẹ đã áp vào `source/thithu.jsonl` (`applied: true`); 2 dòng mức nặng chưa áp (`hungyen-tln5`, `nosol` của `thanhhoa2-p7-phanicau11`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 77 mục, tệp vá, áp 3 vá nhẹ | (QC) Tiara |
