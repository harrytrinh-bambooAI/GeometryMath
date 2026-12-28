# REVIEW-D12: soát độc lập lô lop11d12 (K-GEODATA31)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 83/83 mục đối chiếu ảnh trang PDF nguồn (80 đến 90 dpi), gồm trang lời giải tiếp theo khi lời giải sang trang. Ký hiệu rất nhỏ (dấu phẩy trên, chỉ số) có thể sót ở độ phân giải này.
- Bản items soát là bản chụp đầu phiên. BA Kane đã đổi trường `solution` của 10 mục "chưa chép" trong lúc soát (48, 60, 62, 63, 65, 67, 74, 76, 78, 82); phần lời giải mới đó CHƯA được soát.
- Mức: **Nặng** mất hoặc sai đáp án, mất (một phần) lời giải mà nguồn có; **Vừa** nguồn sai đáp án, mục chưa dùng để chấm được; **Nhẹ** không đổi đáp số.
- Nhãn lần hai: gắn H, D, Q, C từ đề rồi mới đối chiếu `tags/`. Ngoại lệ: đã thấy nhãn máy l11d12-0, -1 khi xem cấu trúc tệp.
- Không sửa `items/`, `tags/`.

## Tổng
| Mục | Nặng | Vừa | Nhẹ | Đạt |
|---:|---:|---:|---:|---:|
| 83 | 3 | 6 | 10 | 64 |

- Tỉ lệ lỗi nặng: **3/83 = 3.6 %**, cả ba đều là lời giải bị cắt ở chỗ sang trang, note vẫn ghi "lời giải chép từ nguồn".
- Không thấy phương án hay đáp án gõ lệch nguồn. Số ý khớp; trang là trang đề (lời giải có thể ở trang khác).
- 10 mục "chưa chép" không tính vào lỗi nặng.

## 12 mục có note nguồn sai (tính lại)
| Mã | Kết luận |
|---|---|
| l11d12-9 | BA đúng: Nx∩SD. Chứng minh không đổi |
| l11d12-12 | BA đúng: song song AB và AD; diện tích 400/9 |
| l11d12-25 | BA đúng: góc 60° |
| l11d12-35 | BA đúng: CN = a√3/2 nên b Đúng. Khoá đúng: a Sai, b Đúng, c Sai, d Đúng |
| l11d12-38 | BA đúng: V = 6000 − 705 = 5295, tỉ số 0,8825 |
| l11d12-45 | BA đúng: S_SAD = √3, x = 1/2; d vẫn Sai |
| l11d12-56 | BA đúng: tỉ số 1/2 (C) |
| l11d12-58 | BA đúng: khối chóp; 11V/12 đúng |
| l11d12-59 | BA đúng: khối hộp; 16a³ đúng |
| l11d12-62 | BA đúng: 24√3 (C), công thức hình lăng trụ cụt h(S1 + 4S_giữa + S2)/6 |
| l11d12-72 | BA đúng: lời giải nguồn sai, hướng sửa trong note đúng |
| l11d12-78 | BA đúng: S.ABCD. Kết quả 1/16 của nguồn đúng |

Ở 35, 38, 56, 62 trường `answer` vẫn giữ giá trị sai của nguồn và chưa có cờ máy: cần loại khỏi bộ chấm hoặc PO quyết có ghi đè hay không.

## Độ khớp nhãn (máy so với người soát)
| Lớp | Khớp | Đơn vị |
|---|---|---|
| H | 82/83 = 98.8 % | mục |
| D | 82/83 = 98.8 % | mục |
| Q | 68/83 = 81.9 % | mục |
| C | 117/133 = 88.0 % | ý |

Số trên là số thô, chưa chỉnh sau khi đối chiếu. Phân xử các chỗ lệch theo `taxonomy.json`:
- **C:** 5 chỗ người soát sai quy ước ("thiết diện là hình gì" phải là C.GT.HINH-GI: mục 5, 13, 14, 16, 30). Tính lại máy đúng thì C = 122/133 = 91.7 %. Máy thiếu (null): 17c, 41b, 42b, 42d, 43b. Máy sai: 23a, 45c, 45d, 49, 62. Mục 74b hai đáp án đều chấp nhận được.
- **Q:** lỗi máy rõ: 42, 43 (ghi CHAN.CANH dù đề không cho vuông góc), 48 (SA⊥AD không phải SA⊥đáy), 63 (các cạnh bằng nhau phải là Q.DEU), 72 (null). Còn lại phần lớn là khác quy ước KHAC, XIEN, KHONG.
- **H, D:** 38 (vật thể ghép), 69 (AB=AC, đáy cân): khác quy ước.

## Vá
`solfix/REVIEW-D12.jsonl`: 7 dòng (3 `solution`, 4 `note`). Giá trị là cả trường sau khi vá, dựng trên bản chụp đầu phiên; trước khi áp cần kiểm các mục này chưa bị đổi. Không vá `answer` (giữ quy ước "giữ nguyên nguồn").

## Bảng 83 mục
| Mã | Trang | Mức | Ghi chú | Nhãn lệch | Vá |
|---|---:|---|---|---|---|
| l11d12-0 | 25 | Đạt | khớp nguồn | - | - |
| l11d12-1 | 47 | Nhẹ | nguồn gõ sai I=SO∩EF, BA chưa ghi note. Vá note | - | note |
| l11d12-2 | 70 | Đạt | khớp nguồn | - | - |
| l11d12-3 | 81 | Đạt | khớp nguồn | - | - |
| l11d12-4 | 81 | Đạt | khớp nguồn | - | - |
| l11d12-5 | 104 | Đạt | khớp nguồn | C(a) | - |
| l11d12-6 | 108 | Đạt | khớp nguồn | - | - |
| l11d12-7 | 108 | Đạt | khớp nguồn | - | - |
| l11d12-8 | 108 | Đạt | khớp nguồn | - | - |
| l11d12-9 | 109 | Nhẹ | nguồn gõ sai Dx∩SD (đã ghi) | - | - |
| l11d12-10 | 109 | Đạt | khớp nguồn | - | - |
| l11d12-11 | 143 | Đạt | khớp nguồn | - | - |
| l11d12-12 | 143 | Vừa | nguồn sai đáp số 400/3, đúng 400/9 | - | - |
| l11d12-13 | 146 | Đạt | khớp nguồn | C(a) | - |
| l11d12-14 | 146 | Đạt | khớp nguồn | C(a) | - |
| l11d12-15 | 147 | Đạt | khớp nguồn | - | - |
| l11d12-16 | 148 | Đạt | khớp nguồn | C(a) | - |
| l11d12-17 | 166 | Nặng | lời giải cắt cụt: thiếu kết luận câu c (trang 167). Đã vá | C(c) | solution |
| l11d12-18 | 178 | Đạt | khớp nguồn | - | - |
| l11d12-19 | 232 | Đạt | khớp nguồn | - | - |
| l11d12-20 | 257 | Đạt | khớp nguồn | - | - |
| l11d12-21 | 257 | Đạt | khớp nguồn | - | - |
| l11d12-22 | 154 | Đạt | khớp nguồn | - | - |
| l11d12-23 | 40 | Đạt | khớp nguồn | Q, C(a) | - |
| l11d12-24 | 11 | Đạt | khớp nguồn | - | - |
| l11d12-25 | 11 | Vừa | nguồn sai 120°, đúng 60°; kèm IM=1 (đúng là a) | - | - |
| l11d12-26 | 86 | Nhẹ | đề không nguyên văn: (SAC) thành (SBC), đúng toán nhưng không khai. Vá note | - | note |
| l11d12-27 | 111 | Đạt | khớp nguồn | - | - |
| l11d12-28 | 111 | Đạt | khớp nguồn | - | - |
| l11d12-29 | 212 | Đạt | khớp nguồn | - | - |
| l11d12-30 | 388 | Nhẹ | nguồn sai "H trung điểm AD", chưa ghi note. Vá note | C(a) | note |
| l11d12-31 | 447 | Đạt | khớp nguồn | - | - |
| l11d12-32 | 142 | Đạt | nguồn chỉ có đề (dòng chấm), null đúng | - | - |
| l11d12-33 | 525 | Đạt | khớp nguồn | - | - |
| l11d12-34 | 171 | Đạt | nguồn chỉ có đề (dòng chấm), null đúng | - | - |
| l11d12-35 | 480 | Vừa | nguồn sai khoá b; thêm: BA sửa thầm AH⊥AM thành AH⊥SM; nguồn ghi d(A,(SAB)), đúng (SBC) | - | - |
| l11d12-36 | 482 | Đạt | khớp nguồn | - | - |
| l11d12-37 | 502 | Đạt | khớp nguồn | - | - |
| l11d12-38 | 610 | Vừa | nguồn sai 0,87, đúng 0,88 | H | - |
| l11d12-39 | 610 | Đạt | khớp nguồn | - | - |
| l11d12-40 | 136 | Đạt | khớp nguồn | - | - |
| l11d12-41 | 205 | Đạt | khớp nguồn | C(b) | - |
| l11d12-42 | 282 | Đạt | khớp nguồn | Q, C(b), C(d) | - |
| l11d12-43 | 283 | Nhẹ | nguồn ghi △SAC, đúng △SBC, chưa ghi note. Vá note | Q, C(b) | note |
| l11d12-44 | 365 | Đạt | khớp nguồn | - | - |
| l11d12-45 | 384 | Nhẹ | nguồn sai diện tích SAD (đã ghi); khoá không đổi | C(c), C(d) | - |
| l11d12-46 | 25 | Nặng | lời giải thiếu 3 câu mở đầu (trang 164), điểm K không được định nghĩa. Đã vá | - | solution |
| l11d12-47 | 25 | Đạt | khớp nguồn | - | - |
| l11d12-48 | 46 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | Q | - |
| l11d12-49 | 91 | Đạt | khớp nguồn | Q, C(a) | - |
| l11d12-50 | 99 | Đạt | khớp nguồn | - | - |
| l11d12-51 | 351 | Đạt | khớp nguồn | Q | - |
| l11d12-52 | 351 | Đạt | khớp nguồn | Q | - |
| l11d12-53 | 183 | Đạt | khớp nguồn | Q | - |
| l11d12-54 | 238 | Đạt | khớp nguồn | - | - |
| l11d12-55 | 238 | Đạt | khớp nguồn | Q | - |
| l11d12-56 | 12 | Vừa | trường answer = D theo nguồn, đúng C | - | - |
| l11d12-57 | 46 | Đạt | khớp nguồn | - | - |
| l11d12-58 | 46 | Nhẹ | nguồn ghi khối nón (đã ghi) | Q | - |
| l11d12-59 | 63 | Nhẹ | đề ghi khối chóp, đúng khối hộp (đã ghi) | - | - |
| l11d12-60 | 63 | Nhẹ | đề ghi khối chóp, đúng khối hộp, chưa ghi note (không vá: BA đang sửa mục này); lời giải "chưa chép": chỉ soát đề, đáp án | - | - |
| l11d12-61 | 92 | Đạt | khớp nguồn | - | - |
| l11d12-62 | 92 | Vừa | trường answer = D theo nguồn, đúng C; lời giải "chưa chép": chỉ soát đề, đáp án | Q, C(a) | - |
| l11d12-63 | 82 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | Q | - |
| l11d12-64 | 433 | Đạt | khớp nguồn | - | - |
| l11d12-65 | 433 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | - | - |
| l11d12-66 | 445 | Đạt | khớp nguồn | - | - |
| l11d12-67 | 445 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | - | - |
| l11d12-68 | 481 | Đạt | khớp nguồn | - | - |
| l11d12-69 | 7 | Đạt | khớp nguồn | D, Q | - |
| l11d12-72 | 36 | Nặng | lời giải cắt cụt: thiếu kết luận câu b (trang 37); lời giải nguồn cũng sai. Đã vá phần thiếu | Q | solution |
| l11d12-73 | 139 | Đạt | khớp nguồn | - | - |
| l11d12-74 | 139 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | C(b) | - |
| l11d12-75 | 8 | Đạt | nguồn chỉ có đề (dòng chấm), null đúng | - | - |
| l11d12-76 | 26 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | - | - |
| l11d12-77 | 32 | Đạt | khớp nguồn | - | - |
| l11d12-78 | 155 | Nhẹ | đề ghi hình chóp ABCD, đúng S.ABCD (đã ghi); lời giải "chưa chép": chỉ soát đề, đáp án | - | - |
| l11d12-79 | 378 | Đạt | khớp nguồn | - | - |
| l11d12-80 | 378 | Đạt | khớp nguồn | Q | - |
| l11d12-81 | 13 | Đạt | khớp nguồn | - | - |
| l11d12-82 | 13 | Đạt | lời giải "chưa chép": chỉ soát đề, đáp án | - | - |
| l11d12-83 | 4 | Đạt | khớp nguồn | - | - |
| l11d12-84 | 4 | Đạt | khớp nguồn | - | - |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu | (QC) Tiara |
