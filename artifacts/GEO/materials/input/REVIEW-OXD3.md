# Rà đề lô oxyzd3 so với bản in (K-GEOSOL21)
Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Tổng
- Đã rà 81/81 bài (ảnh trang nguồn). Tệp vá `solfix/REVIEW-OXD3.jsonl` (36 dòng, 18 bài), CHƯA áp.

| Verdict | Số bài |
|---|---|
| đúng | 63 |
| nhẹ | 2 |
| vừa | 2 |
| nặng | 14 |

| Loại lỗi (một bài có thể nhiều loại) | Số bài | id (oxd3-) |
|---|---|---|
| mất ý (mất hẳn a/b/c/d; 10 ý) | 9 | 6, 8, 13, 45, 52, 55, 57, 64, 79 |
| sai dạng (đúng/sai ghi TL) | 9 | 6, 8, 13, 45, 52, 55, 57, 64, 79 |
| mất dữ kiện trong thân đề / trong ý | 5 | 8, 28, 31, 43, 51 |
| sai dữ kiện (đảo nghĩa) | 1 | 84 |
| thiếu cờ `has_figure` | 3 | 17, 84, 87 |
| chữ thừa của người gõ | 2 | 19, 89 |
| sai đáp án so với khoá in | 0 | - |
| sai trang | 0 | - |

- `answer` thiếu ý ở 6 bài mất ý có khoá (6, 8, 13, 45, 52, 55): đã có dòng vá theo khoá in. 64, 79 nguồn không có đáp án (giữ `null`).
- Hai bài TL đúng là tự luận: oxd3-22, oxd3-36.
- 4 bài đã biết bị cắt (28, 31, 51, 8): xác nhận cả 4, bản in đủ.

## Tệp nguồn lỗi nhiều nhất
- `bo-de-on-thi-cuoi-hoc-ki-2-mon-toan-12-ngo-duc-tai.pdf`: 2 bài nặng (6, 8) trên 10 bài của tệp.
- Lỗi nặng còn lại rải mỗi tệp 1 bài: lỗi theo cách gõ, không theo tệp nguồn.

## Nguyên nhân lặp lại
- `check_input.py` (dòng 62) bắt DS phải đủ 4 parts. Cả 9 bài mất ý đều bị đổi sang `TL` nên qua được kiểm (đã xác nhận trên mã; việc người gõ cố ý hạ dạng là suy đoán, độ tin cậy cao vì `answer` vẫn dạng "a) Đúng b) ...").
- Ý / dòng có căn, phân số, độ, hệ phương trình bị rơi hoặc để "(bị cắt ...)": giống đầu ra của lớp chữ PDF, trong khi `note` ghi "gõ lại từ ảnh trang". Suy đoán, độ tin cậy trung bình.
- Đề xuất: rà tiếp các lô cùng người gõ. Dò nhanh bằng chuỗi (chưa đối bản in): thithu3 2 bài TL có đáp án Đ/S (thithu3-26 còn ghi "bị cắt", thithu3-74), lop11d3 1 bài (l11d3-122), lop11d14 1 bài ghi "bị cắt" (l11d14-13).
- Đề xuất thêm vào `check_input.py`: báo lỗi khi `TL` mà `answer` bắt đầu "a) Đúng/Sai", hoặc đề chứa "bị cắt".

## Lời giải AI phải giải lại sau khi vá
- Trong `solutions/ai/b3.jsonl` (8 bài): oxd3-6, oxd3-8, oxd3-13, oxd3-28, oxd3-31, oxd3-51, oxd3-55, oxd3-57.
- b1, b2, b4: không có bài nào trong số bài lỗi. Bài nặng chưa có trong b1-b4 (43, 45, 52, 64, 79, 84): giải từ đề đã vá.

## Nghi nguồn sai (không vá)
- oxd3-55 (khoá in ĐĐĐĐ): ý a lấy tâm mặt cầu là vị trí máy bay thay vì đài O; ý d điểm xuất hiện sớm nhất tính ra (-415;40;8). Kho chép đúng khoá.

## Ngoài phạm vi, chỉ ghi nhận
- `source_label` "Câu N" lệch số câu in ở nhiều bài (hay lấy số "Câu" đầu trang), ví dụ oxd3-2, 3, 7, 28, 31, 42, 51, 70-89. Không ảnh hưởng đề; chưa đếm đủ, chưa vá, không tính vào verdict.
- oxd3-55, 57: sau khi áp `format`, trường `note` cũ ("kho gõ 2 ý ...") nên được dọn khi áp.

## Cách đối
- Đáp án: đối khoá in của tệp đúng mã đề. oxd3-0 đối mã 002 cho đề in "102" (khớp, giả định cùng đề); oxd3-27 đề không in mã, khớp cột 123 và tự tính lại.
- Hình trang trí hoặc dữ kiện đã đủ trong chữ thì không tính lỗi `has_figure`.

## Bảng 81 bài
| Ký hiệu | Tệp (trong `input-raw/oxyz/`) |
|---|---|
| T1 | 05-de-thi-thu-cuoi-hoc-ki-2-mon-toan-12-nam-hoc-2024-2025-co-dap-an.pdf |
| T2 | bo-de-on-thi-cuoi-hoc-ki-2-mon-toan-12-ngo-duc-tai.pdf |
| T3 | de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-so-gddt-kien-giang.pdf |
| T4 | de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-ho-nghinh-quang-nam.pdf |
| T5 | de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-gia-tu-dak-lak.pdf |
| T6 | de-cuoi-hoc-ky-2-toan-12-nam-2025-2026-truong-thpt-ngo-gia-tu-1-dak-lak.pdf |
| T7 | de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-binh-chieu-tp-hcm.pdf |
| T8 | de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-che-lan-vien-quang-tri.pdf |
| T9 | de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-hoang-quoc-viet-quang-ninh.pdf |
| T10 | de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-pham-thanh-trung-tien-giang.pdf |
| T11 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-do-dang-tuyen-da-nang.pdf |
| T12 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-le-quy-don-quang-tri.pdf |
| T13 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-nguyen-thien-thuat-khanh-hoa.pdf |
| T14 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-phan-chau-trinh-da-nang.pdf |
| T15 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-chuyen-nguyen-tat-thanh-kon-tum.pdf |
| T16 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-huong-hoa-quang-tri.pdf |
| T17 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-le-hong-phong-dak-lak.pdf |
| T18 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-gia-tu-phu-yen.pdf |
| T19 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-quyen-tp-hcm.pdf |
| T20 | de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-nguyen-hue-tp-hcm.pdf |
| T21 | de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-thanh-mien-2-hai-phong.pdf |
| T22 | de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-thieu-hoa-thanh-hoa.pdf |
| T23 | de-hoc-ki-2-toan-12-nam-2025-2026-truong-thpt-quang-trung-hai-phong.pdf |
| T24 | de-on-tap-hk2-toan-12-nam-2025-2026-truong-thpt-nguyen-thi-minh-khai-tp-hcm.pdf |
| T25 | de-cuoi-hoc-ki-2-toan-12-nam-2024-2025-truong-thpt-hung-thang-hai-phong.pdf |
| T26 | de-cuoi-hoc-ki-2-toan-12-nam-2025-2026-truong-thpt-dong-ha-quang-tri.pdf |
| T27 | de-cuoi-hoc-ki-2-toan-12-nam-2025-2026-truong-thpt-xuyen-moc-tp-hcm.pdf |
| T28 | de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-nguyen-an-ninh-tp-hcm.pdf |
| T29 | de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-phu-nhuan-tp-hcm.pdf |
| T30 | de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-xuyen-moc-br-vt.pdf |
| T31 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-chuyen-nguyen-tat-thanh-quang-ngai.pdf |
| T32 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-tran-cao-van-khanh-hoa.pdf |
| T33 | de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-vinh-linh-quang-tri.pdf |
| T34 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngu-hanh-son-da-nang.pdf |
| T35 | de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-thi-xa-quang-tri.pdf |
| T36 | de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thcsthpt-hieu-nhon-vinh-long.pdf |
| T37 | de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-le-hong-phong-thai-nguyen.pdf |
| T38 | de-hoc-ky-2-toan-12-nam-2025-2026-truong-thpt-le-trong-tan-tp-hcm.pdf |
| T39 | de-on-tap-ck2-toan-12-nam-2024-2025-truong-chuyen-luong-van-chanh-phu-yen.pdf |
| T40 | luyen-ky-nang-trac-nghiem-dung-sai-vector-va-he-truc-toa-do-trong-khong-gian.pdf |
| T41 | luyen-tap-chung-toan-12-vector-va-he-truc-toa-do-trong-khong-gian.pdf |
| T42 | toan-ung-dung-thuc-te-vecto-va-he-truc-toa-do-trong-khong-gian.pdf |
| T43 | vecto-va-he-toa-do-trong-khong-gian-toan-12-vo-cong-truong.pdf |

| id | Tệp | Trang | Verdict | Lỗi (trường) |
|---|---|---|---|---|
| oxd3-0 | T1 | 7 | đúng | - |
| oxd3-1 | T2 | 17 | đúng | - |
| oxd3-2 | T2 | 21 | đúng | - |
| oxd3-3 | T2 | 27 | đúng | - |
| oxd3-7 | T2 | 77 | đúng | - |
| oxd3-8 | T2 | 98 | nặng | format TL thay DS; parts.c mất giá trị căn(66)/2; thiếu d; stem thiếu câu bán cầu khuất; answer thiếu d |
| oxd3-9 | T2 | 103 | đúng | - |
| oxd3-16 | T3 | 3 | đúng | - |
| oxd3-17 | T4 | 3 | vừa | has_figure=false nhưng đề cần hình |
| oxd3-18 | T5 | 2 | đúng | - |
| oxd3-25 | T6 | 7 | đúng | - |
| oxd3-27 | T7 | 9 | đúng | - |
| oxd3-28 | T8 | 3 | nặng | stem mất x=2+t |
| oxd3-29 | T9 | 7 | đúng | - |
| oxd3-30 | T10 | 2 | đúng | - |
| oxd3-35 | T11 | 3 | đúng | - |
| oxd3-36 | T11 | 4 | đúng | - |
| oxd3-37 | T12 | 3 | đúng | - |
| oxd3-38 | T13 | 3 | đúng | - |
| oxd3-39 | T14 | 2 | đúng | - |
| oxd3-44 | T15 | 2 | đúng | - |
| oxd3-45 | T16 | 4 | nặng | format TL thay DS; thiếu d; answer thiếu d |
| oxd3-46 | T17 | 2 | đúng | - |
| oxd3-47 | T17 | 3 | đúng | - |
| oxd3-48 | T18 | 2 | đúng | - |
| oxd3-49 | T19 | 3 | đúng | - |
| oxd3-55 | T20 | 2 | nặng | format TL thay DS; thiếu c, d (ở trang sau); answer thiếu c, d |
| oxd3-56 | T21 | 2 | đúng | - |
| oxd3-57 | T22 | 6 | nặng | format TL thay DS; mất ý c (điểm P), ý d in bị đẩy lên c |
| oxd3-58 | T23 | 3 | đúng | - |
| oxd3-63 | T24 | 4 | đúng | - |
| oxd3-64 | T24 | 9 | nặng | format TL thay DS; thiếu d |
| oxd3-65 | T24 | 13 | đúng | - |
| oxd3-66 | T24 | 26 | đúng | - |
| oxd3-4 | T2 | 42 | đúng | - |
| oxd3-5 | T2 | 46 | đúng | - |
| oxd3-6 | T2 | 57 | nặng | format TL thay DS; parts thiếu d; answer thiếu d |
| oxd3-10 | T2 | 108 | đúng | - |
| oxd3-11 | T25 | 3 | đúng | - |
| oxd3-12 | T25 | 7 | đúng | - |
| oxd3-13 | T26 | 3 | nặng | format TL thay DS; thiếu d; answer thiếu d |
| oxd3-15 | T27 | 3 | đúng | - |
| oxd3-19 | T28 | 3 | nhẹ | parts.b lọt ghi chú người gõ "(theo nguồn ...)" |
| oxd3-20 | T29 | 3 | đúng | - |
| oxd3-21 | T30 | 3 | đúng | - |
| oxd3-22 | T30 | 17 | đúng | - |
| oxd3-31 | T31 | 2 | nặng | parts.d cụt (mất thể tích 120 và a^2+b^2+c=57) |
| oxd3-32 | T31 | 3 | đúng | - |
| oxd3-40 | T14 | 2 | đúng | - |
| oxd3-41 | T32 | 2 | đúng | - |
| oxd3-42 | T33 | 2 | đúng | - |
| oxd3-43 | T33 | 6 | nặng | stem mất x=t |
| oxd3-50 | T34 | 2 | đúng | - |
| oxd3-51 | T35 | 3 | nặng | parts.d mất giá trị sin = 1/(2 căn 10) |
| oxd3-52 | T36 | 3 | nặng | format TL thay DS; thiếu d; answer thiếu d |
| oxd3-53 | T37 | 3 | đúng | - |
| oxd3-54 | T37 | 7 | đúng | - |
| oxd3-59 | T38 | 3 | đúng | - |
| oxd3-61 | T39 | 3 | đúng | - |
| oxd3-62 | T39 | 6 | đúng | - |
| oxd3-69 | T40 | 4 | đúng | - |
| oxd3-70 | T40 | 4 | đúng | - |
| oxd3-71 | T40 | 5 | đúng | - |
| oxd3-72 | T40 | 6 | đúng | - |
| oxd3-73 | T40 | 6 | đúng | - |
| oxd3-74 | T40 | 8 | đúng | - |
| oxd3-75 | T40 | 9 | đúng | - |
| oxd3-76 | T40 | 10 | đúng | - |
| oxd3-77 | T40 | 13 | đúng | - |
| oxd3-78 | T40 | 13 | đúng | - |
| oxd3-79 | T40 | 15 | nặng | format TL thay DS; mất ý a, các ý b,c,d bị đổi thành a,b,c |
| oxd3-80 | T40 | 15 | đúng | - |
| oxd3-81 | T40 | 16 | đúng | - |
| oxd3-82 | T40 | 31 | đúng | - |
| oxd3-83 | T41 | 5 | đúng | - |
| oxd3-84 | T41 | 13 | nặng | parts.c "gió đông" ngược nghĩa bản in "gió thổi theo hướng đông"; has_figure sai |
| oxd3-85 | T41 | 21 | đúng | - |
| oxd3-86 | T41 | 25 | đúng | - |
| oxd3-87 | T42 | 43 | vừa | has_figure=false nhưng cần hình để biết vị trí A, C, F, H |
| oxd3-88 | T43 | 71 | đúng | - |
| oxd3-89 | T43 | 83 | nhẹ | stem lọt "(bản hỏi khác)" |

## Lịch sử
- v1.00 · 2026-12-28 · (QC) Tiara · bản đầu, rà 81/81.
