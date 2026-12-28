# REVIEW-AI5M — soát độc lập bước lời giải AI: mẫu 30 bài đợt b6 và 9 bài giải lại (K-GEOSOL39)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 39/39 bài. Chỉ báo lỗi; không sửa dữ liệu, không áp tệp vá.
- 38 bài tính lại bằng máy (python/sympy), 1 bài soát bằng đọc (`oxd5-48`). Phần lập luận bằng lời soát bằng đọc.
- Không thấy bước sai toán hay kết quả sai. `final` khớp đáp án trong kho ở 38 bài; `oxd3-6` để `final: null` (ý d thiếu dữ kiện).
- Tệp vá (chưa áp): `solutions/fix/REVIEW-AI5M.jsonl`, 2 dòng, đều mức nhẹ.

| Nhóm | nặng | vừa | nhẹ | đạt |
|---|---|---|---|---|
| Mẫu 30 bài b6 | 0 (0,0%) | 0 (0,0%) | 0 (0,0%) | 30 (100%) |
| 9 bài giải lại | 0 (0,0%) | 0 (0,0%) | 2 (22,2%) | 7 (77,8%) |

## Bảng 39 bài
| # | id | nhóm | dạng | verdict | bước lỗi | cách kiểm và mô tả |
|---|---|---|---|---|---|---|
| 1 | `oxd3-6` | giải lại | DS | nhẹ | `oxd3-6#d/s4` | máy: OD=√481, t=1/5, d(O,DE)=16,486; mở trang 57. s4 gợi ý R có thể ở hình, hình không có R |
| 2 | `oxd3-8` | giải lại | DS | nhẹ | `oxd3-8#d/s1` | máy: d(I,P)=2, d(I,Δ)=√66/2, max MT=3√2; mở trang 98. Đổi vị trí người bắn so với ý c mà bước không nêu lý do |
| 3 | `oxd3-13` | giải lại | DS | đạt | — | máy: phương, BA²=6, góc 28,13° |
| 4 | `oxd3-28` | giải lại | DS | đạt | — | máy: MN²=29, cos=5√29/29 |
| 5 | `oxd3-31` | giải lại | DS | đạt | — | máy: u·n=−1; nghiệm thực duy nhất t=5; tổng 47 |
| 6 | `oxd3-51` | giải lại | DS | đạt | — | máy: d=2; sin=1/(3√10) |
| 7 | `oxd3-55` | giải lại | DS | đạt | — | máy: t=11/2; t=3 và t=8; mở trang 2–3 |
| 8 | `oxd3-57` | giải lại | DS | đạt | — | máy: hệ số −1146; IN=34, IP=35, IM=50; mở trang 6–7 |
| 9 | `thithu3-101` | giải lại | TN | đạt | — | máy: tích có hướng, chỉ C cùng phương |
| 10 | `oxd3-0` | mẫu 30 | DS | đạt | — | máy: vectơ pháp tuyến (−8;8;−4), r=4√2/3, D lớn nhất |
| 11 | `oxd3-59` | mẫu 30 | DS | đạt | — | máy: IK=√10, cực tiểu tại x=2√10 |
| 12 | `oxd5-46` | mẫu 30 | TN | đạt | — | máy: √322=17,9 |
| 13 | `oxd5-114` | mẫu 30 | TN | đạt | — | máy: x=5; 11 |
| 14 | `oxd5-106` | mẫu 30 | TN | đạt | — | máy: (A+2B)/3 |
| 15 | `oxd5-33` | mẫu 30 | TN | đạt | — | máy: √7400/270=0,32 s |
| 16 | `oxd5-64` | mẫu 30 | TN | đạt | — | máy: C=2B−A |
| 17 | `oxd5-117` | mẫu 30 | TN | đạt | — | máy: P cách đều A, B, C |
| 18 | `oxd5-155` | mẫu 30 | TN | đạt | — | máy: vuông tại B, tổng 3 |
| 19 | `oxd5-91` | mẫu 30 | TN | đạt | — | máy: V=4 |
| 20 | `oxd5-123` | mẫu 30 | TN | đạt | — | máy: M(0;0;3) |
| 21 | `oxd5-48` | mẫu 30 | TN | đạt | — | đọc: định luật III Newton; loại A, B, C đúng |
| 22 | `oxd5-136` | mẫu 30 | TN | đạt | — | máy: 3[m,n]=(9;−12;0); mở trang 30 |
| 23 | `oxd5-110` | mẫu 30 | TN | đạt | — | máy: t=−1, AM/BM=1/2 |
| 24 | `oxd5-66` | mẫu 30 | TN | đạt | — | máy: 5+3+4=12 |
| 25 | `oxd5-92` | mẫu 30 | TN | đạt | — | máy: V=7/3 |
| 26 | `oxd5-120` | mẫu 30 | TN | đạt | — | máy: √19 |
| 27 | `oxd5-158` | mẫu 30 | TN | đạt | — | máy: giải hệ: 2 nghiệm |
| 28 | `oxd3-45` | mẫu 30 | DS | đạt | — | máy: cos=√30/15, tâm cầu (1;2;−1) |
| 29 | `oxd5-127` | mẫu 30 | TN | đạt | — | máy: tổng 3 |
| 30 | `oxd5-97` | mẫu 30 | TN | đạt | — | máy: M(4;−5;0) |
| 31 | `oxd5-148` | mẫu 30 | TN | đạt | — | máy: tích hỗn tạp 12a+4b−28 |
| 32 | `oxd5-140` | mẫu 30 | TN | đạt | — | máy: m=2 |
| 33 | `oxd5-124` | mẫu 30 | TN | đạt | — | máy: D=A+2BC, diện tích gấp 3 |
| 34 | `oxd5-45` | mẫu 30 | TN | đạt | — | máy: 5,3 phút |
| 35 | `oxd5-50` | mẫu 30 | TN | đạt | — | máy: 25 N |
| 36 | `oxd5-129` | mẫu 30 | TN | đạt | — | máy: V=8 khi m=±6 |
| 37 | `oxd5-133` | mẫu 30 | TN | đạt | — | máy: (9;−12;0) |
| 38 | `oxd5-128` | mẫu 30 | TN | đạt | — | máy: M(7;6;7); mở trang 30 |
| 39 | `oxd3-16` | mẫu 30 | DS | đạt | — | máy: DE²=24, TF²=44, 2√6<5 |

## Bốn điểm riêng của nhóm giải lại
| Điểm | Kết luận | Phép kiểm |
|---|---|---|
| (a) Dùng đúng đề mới | Đúng cả 9 bài: đủ 4 ý (bài đúng/sai), số liệu trùng kho hiện tại, không thấy sót chi tiết bản cũ (`thithu3-101` đã dùng x=1+t thay x=1−t) | So lịch sử git của kho với lời giải |
| (b) `oxd3-55` | AI đúng: SĐĐS. Khoá in ĐĐĐĐ sai ở ý a và ý d; kho đổi đáp án theo AI là đúng | Ý a: đài ở O nên mặt cầu ranh giới tâm O, mệnh đề lấy tâm A. Ý d: OM=417 tại t=3, điểm (−415;40;8), và t=8, điểm (40;415;8); máy bay đi theo t tăng nên (40;415;8) là điểm ra. Trang 2–3 in đúng như kho |
| (c) `oxd3-6` | Ý d không giải được: đề in không cho bán kính ra đa, cả chữ lẫn hình. a S, b Đ, c Đ đúng | Trang PDF 57. d(O,DE)=16,486 nên dây cung phụ thuộc R; R=20 cho 22 647 m |
| (d) `oxd3-8` ý d, `oxd3-57` ý b | Cả hai cách hiểu đều có căn cứ từ câu chữ | `oxd3-8`: người chơi di chuyển trên (P), bắn theo u, trúng được cả bán cầu khuất; tại (3;0;0) của ý c thì không trúng được mục tiêu nào. `oxd3-57`: IN=34=R; ý c (đường ngắn nhất 1 m) chỉ đạt được khi điểm trên ranh giới dùng được wifi |

## Loại lỗi lặp lại
- Không có lỗi vừa hay nặng. Hai lỗi nhẹ đều ở ý d của bài đúng/sai giải lại: lý lẽ cần cho người đọc nằm ở `note` hoặc lẫn chuyện nội bộ kho, chưa nằm đúng trong bước.

## Nghi đề gõ lệch
- `oxd5-128`: kho gõ "tọa độ của điểm M là hình chiếu của M", bản in (trang 30) là "điểm M′ là hình chiếu". Kho mất dấu phẩy trên; không đổi đáp số.
- `oxd5-136`: phương án B và D trùng nhau (0;9;−12). Bản in (trang 30) cũng trùng: lỗi nguồn, không phải kho gõ lệch.
- `oxd3-28` ý d: giá trị 5√21/7 lớn hơn 1. Bản in cũng vậy (đọc bằng pdftotext): mệnh đề sai có chủ ý hoặc lỗi nguồn.
- `oxd3-45`: trường `note` của kho còn lặp 4 lần câu "kho gõ 3 ý, bảng nguồn 4 ý" dù nay đã đủ 4 ý.

## Ước lượng trên 88 bài không cờ không hình của b6 (ƯỚC LƯỢNG, không phải số đo)
- Nặng và vừa: mẫu 0/30; cận trên 95% theo quy tắc 3/n khoảng 10%, tức tối đa khoảng 9/88. Điểm ước lượng: 0.
- Nhẹ: mẫu 0/30; cùng cận trên khoảng 9/88. Điểm ước lượng: 0.
- Giới hạn: trang nguồn chỉ mở cho vài bài nên chưa loại trừ lỗi gõ đề mà đáp số vẫn khớp; bài có cờ do QC khác soát.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát mẫu 30 bài b6 và 9 bài giải lại | (QC) Tiara |
