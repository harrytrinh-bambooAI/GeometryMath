# REVIEW-AI2 — soát độc lập lời giải AI đợt b3 (K-GEOSOL20)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 43/43 bài (13 bắt buộc + 30 mẫu). Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.
- Nhóm mẫu 30: nặng 0/30 (0,0%) · vừa 0/30 (0,0%) · nhẹ 1/30 (3,3%) · đạt 29/30 (96,7%).
- Nhóm bắt buộc 13: nặng 1/13 (7,7%) · vừa 0/13 · nhẹ 0/13 · đạt 12/13 (92,3%).
- Bài nặng duy nhất (`thithu3-101`) do items gõ sai đề; tính riêng lỗi do AI thì nặng 0/43.
- Tệp vá (chưa áp): `solutions/fix/REVIEW-AI2.jsonl`, 4 dòng.

## Nhóm bắt buộc
| id | AI ra | đề (items) ghi | QC tính | đề gõ đúng bản in? | kết luận |
|---|---|---|---|---|---|
| `thithu3-83` | D | C | D | đúng (xem ảnh) | AI đúng, đáp án đề sai |
| `thithu3-101` | D | C | C | SAI: in x=1+t, gõ x=1−t | đáp án đề đúng; đề gõ lệch bản in |
| `l11d4-58` | D (2a) | B (3a/2) | D | đúng (xem ảnh) | AI đúng, đáp án đề sai |
| `oxd3-3` | SĐĐĐ | ĐĐĐĐ | SĐĐĐ | đúng (xem ảnh) | AI đúng, đáp án ý a sai |
| `thithu3-84` | ĐSSĐ (lần đầu ĐSSS) | ĐSSĐ | a, b, c khớp; d tuỳ cách hiểu | đúng (xem ảnh trang 2) | đề mơ hồ; xem dưới |
| `oxd3-8` | c không xét được | ĐĐĐ | a Đ, b Đ | không đối chiếu (ngoài phạm vi) | cờ đúng theo items |
| `oxd3-28` | a không xét được; b Đ, c S, d S | ĐĐSS | b, c, d khớp | không đối chiếu | cờ đúng theo items |
| `oxd3-31` | d không xét được | ĐSĐS | a, b, c khớp | không đối chiếu | cờ đúng theo items |
| `oxd3-51` | d không xét được | SĐĐS | a, b, c khớp | không đối chiếu | cờ đúng theo items |
| `oxd3-57` | SSS | SSĐS (4 đáp án, 3 ý) | SSS theo chữ của items | thiếu ý c bản in | AI đúng; đáp án items bị lệch ý |
| `oxd3-55` | a S, b Đ | a Đ, b Đ | a S, b Đ | a, b đúng; thiếu c, d | AI đúng, đáp án ý a sai |
| `oxd3-6` | SĐĐ | SĐĐ | SĐĐ | không đối chiếu | AI đúng |
| `oxd3-13` | ĐSĐ | ĐSĐĐ | ĐSĐ | thiếu ý d bản in | AI đúng; items thiếu ý |

- `thithu3-84` ý d: câu dẫn cho anh Sơn đi thẳng từ A đến B, đọc sát câu dẫn thì 90,8 s (lần đầu, S). Ý d hỏi "thời gian ngắn nhất" và con số 83 khớp đúng (AI−50)/1,2, nên lần sau (Đ) hợp ý người ra đề hơn. Giữ cờ `nhieu-dap-an`, giáo viên nên xác nhận.
- `oxd3-57` ý b: N nằm đúng trên mặt cầu. Đề không nói "≤" tường minh; "bán kính phủ sóng" và "mặt cầu ... ranh giới" (ý a) đủ làm căn cứ cho quy ước tính cả ranh giới.

## Bảng 43 bài
Địa chỉ lỗi: `<id>#<part>/<sid>` (bài một ý: `<id>#/<sid>`).

| # | id | nhóm | verdict | bước lỗi | mô tả / phép kiểm |
|---|---|---|---|---|---|
| 1 | `thithu3-83` | bắt buộc | đạt | — | Khớp ảnh trang 2: SA vuông góc BD (SA⊥đáy). Cờ đúng. |
| 2 | `thithu3-84` | bắt buộc | đạt | — | IB²=1450; AI=149,83; (AI−50)/1,2=83,19 s; theo AB: 108,97 m, 90,81 s. Cờ nhieu-dap-an hợp lý. |
| 3 | `thithu3-101` | bắt buộc | nặng (do đề gõ) | `thithu3-101#/s1`, `#/result`, `flag` | `thithu3-101#/s1`, `thithu3-101#/result`, `flag`: đề items gõ x=1−t, bản in x=1+t; đáp án đúng C. |
| 4 | `l11d4-58` | bắt buộc | đạt | — | Dựng toạ độ a=1: khoảng cách = 2 (tức 2a). Ảnh trang 32 đúng đề gõ. Cờ đúng. |
| 5 | `oxd3-3` | bắt buộc | đạt | — | a) u=(1;−1;1) nên mệnh đề (1;1;−1) sai; H(1;1;1), AH=(−1;2;3). Cờ đúng. |
| 6 | `oxd3-8` | bắt buộc | đạt | — | d(I,(P))=2>1; c bị cắt trong items. Cờ đúng theo items. |
| 7 | `oxd3-28` | bắt buộc | đạt | — | MN²=29; 5√21/7>1; a thiếu phương trình x. Cờ đúng theo items. |
| 8 | `oxd3-57` | bắt buộc | đạt | — | IN=34, IM=50, −1146≠−1215. Quy ước IN≤R có căn cứ ("bán kính phủ sóng", "ranh giới"). items thiếu ý c gốc (xem mục lỗi đầu vào). |
| 9 | `oxd3-31` | bắt buộc | đạt | — | u·n=−1; V=a·|1−a|·(1+a); d bị cắt. Cờ đúng theo items. |
| 10 | `oxd3-51` | bắt buộc | đạt | — | R=2; sin=√10/30; d bị cắt. Cờ đúng theo items. |
| 11 | `oxd3-55` | bắt buộc | đạt | — | a) tâm phải là O (đài) nên S; b) Đ. items ghi a) Đúng: đáp án items sai. |
| 12 | `oxd3-6` | bắt buộc | đạt | — | OD=√481≈21,93; z_I=10,5; s=0,2 cho P. |
| 13 | `oxd3-13` | bắt buộc | đạt | — | AB=(−2;1;1), BA²=6. items thiếu ý d (góc ≈28,1°). |
| 14 | `thithu3-90` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 15 | `oxd3-25` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 16 | `oxd3-20` | mẫu | nhẹ | `oxd3-20#c/s1` | `oxd3-20#c/s1`: ký hiệu a, b, c không định nghĩa. Kết quả đúng. |
| 17 | `oxd3-10` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 18 | `l11d4-41` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 19 | `l11d4-224` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 20 | `l11d4-21` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 21 | `thithu3-97` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 22 | `oxd3-4` | mẫu | đạt | — | s=5/9, N'(14/9;1/9;17/9). |
| 23 | `l11d4-20` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 24 | `l11d4-24` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 25 | `thithu3-81` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 26 | `official-2017-tn17-101-tn19` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 27 | `l11d4-156` | mẫu | đạt | — | (x+y)/4 với 1/x+1/y=3: min 1/3, biên 3/8. |
| 28 | `thithu3-85` | mẫu | đạt | — | arctan(3√3/√73)=31,31°. |
| 29 | `l11d4-48` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 30 | `thithu3-11` | mẫu | đạt | — | 32√6/3=26,13. |
| 31 | `oxd3-29` | mẫu | đạt | — | d=2/√3, r=√(44/3). Ý c: lập luận theo cách hiểu (P) cắt khối cầu, chấp nhận được. |
| 32 | `l11d4-33` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 33 | `thithu3-10` | mẫu | đạt | — | 550−√240000=60,10; d(A,d)=553,26. |
| 34 | `thithu3-8` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 35 | `l11d4-28` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 36 | `oxd3-11` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 37 | `l11d4-35` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 38 | `official-2017-tn17-101-tn37` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 39 | `t4-bc1001-tln6` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 40 | `oxd3-37` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 41 | `official-2017-tn17-101-tn26` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 42 | `official-2017-tn17-101-tn43` | mẫu | đạt | — | tính lại từng bước, không thấy lỗi |
| 43 | `thithu3-92` | mẫu | đạt | — | d(AB,SC)=12/5. |

## Lỗi đầu vào (items), không tính cho AI
- `thithu3-101`: stem gõ x=1−t, bản in x=1+t. Cần sửa items.
- `oxd3-57`: items thiếu ý c bản in (điểm P, quãng đường ngắn nhất 1 m; IP=35 nên Đ). Ý c của items là ý d bản in, nhưng đáp án items vẫn đánh 4 ý nên ý c đang hiện "Đúng" trong khi phải "Sai".
- `oxd3-55`: thiếu ý c, d bản in; đáp án ý a ghi Đúng trong khi phải Sai.
- `oxd3-13`: thiếu ý d bản in (góc giữa d và (P) ≈ 28°).
- `oxd3-3`: đáp án ý a ghi Đúng trong khi phải Sai.
- `thithu3-83`, `l11d4-58`: đáp án items sai (C phải là D; B phải là D).
- Ba bài thiếu ý (`oxd3-57`, `oxd3-55`, `oxd3-13`) không có cờ nào: giáo viên sẽ không biết lời giải thiếu ý.

## Loại lỗi lặp lại
- Trong các bước AI: không có loại nào lặp (chỉ 1 lỗi ký hiệu nhẹ).
- Ở đầu vào: tự luận nhiều ý bị rụng ý khi trích (3 bài), và `check_solutions.py` xếp `tl-khong-so-may` dù đáp án dạng "a) Đúng b) Sai" so được bằng máy. Quét 120 bài b3 theo dạng này: lệch hoặc thừa ý ở đúng 4 bài (`oxd3-3`, `oxd3-55`, `oxd3-57`, `oxd3-13`). Đề xuất: so từng ý với đáp án dạng này và cảnh báo khi số đáp án khác số ý.

## Ước lượng trên 120 bài (ƯỚC LƯỢNG, không phải số đếm)
- Nặng do AI: ước lượng điểm 0%. Mẫu 0/30 nên cận trên 95% khoảng 10% (quy tắc 3/n).
- Vừa: ước lượng điểm 0%, cận trên khoảng 10%.
- Nhẹ: 1/30 = 3,3%, khoảng 4 bài trên 120.
- Nặng do đề gõ sai: biết chắc ít nhất 1/120 (0,8%); mẫu không đối chiếu trang nguồn nên chưa ước lượng được.
- Giới hạn: bài mẫu phần nhiều ngắn; chỉ xem trang nguồn cho một số bài bắt buộc và `oxd3-29`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 43 bài b3 | (QC) Helen |
