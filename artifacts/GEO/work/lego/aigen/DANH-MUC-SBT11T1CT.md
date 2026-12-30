# Danh mục bài hình học Sách bài tập Toán 11 tập 1 (Chân trời sáng tạo) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Jenny · thẻ K-GEOSOL326 · chưa gọi AI

## 1. Tóm tắt
- 57 bài chương IV (đề trang in 108-134, lời giải trang in 134-143; trang PDF = trang in + 1): 37 bài tập và 20 bài tập mẫu (loại `vi-du`).
- Đề bài tự luận số 6 cuối chương nằm ở trang in 134, ngay trên đầu phần lời giải.
- Cả 57 bài có lời giải hoặc đáp số: 46 có lời giải, 36 có đáp số ngắn. 11 bài còn lại (10 câu trắc nghiệm, bài 5-4 vẽ hình) chỉ có kết quả, không có lập luận.
- Kiểu câu: tự luận 23, chứng minh 23, giải thích 1, trắc nghiệm 10.
- 6 bài cần hình: 5-mau3, 5-mau4, 5-2, 5-3, 5-4, cc-tn2.

Đánh số theo từng bài học, đủ từ số đầu đến số cuối:

| Phần | Bài tập mẫu | Bài tập |
|---|---|---|
| Bài 1 | 1-mau1 đến 1-mau3 | 1-1 đến 1-4 |
| Bài 2 | 2-mau1 đến 2-mau4 | 2-1 đến 2-4 |
| Bài 3 | 3-mau1 đến 3-mau5 | 3-1 đến 3-5 |
| Bài 4 | 4-mau1 đến 4-mau4 | 4-1 đến 4-4 |
| Bài 5 | 5-mau1 đến 5-mau4 | 5-1 đến 5-4 |
| Cuối chương | không có | cc-tn1 đến cc-tn10, cc-tl1 đến cc-tl6 |

Mã đầy đủ có tiền tố `sbt11ct1-`. Bài cuối chương dùng `cc` thay số bài học, `tn` và `tl` vì sách đánh số lại hai phần (cùng quy ước với tập 2).
Chữ đề và lời giải ở `materials/input-raw/sgk/BAI-SBT11T1CT.jsonl` (ngoài git). Lời giải chép rút gọn: giữ các bước và kết quả, bỏ lời dẫn, không nguyên văn. Tệp trong git không có chữ của sách.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng cột lớn hơn số bài.

| Dạng | Số bài | trong đó bài tập | có đáp số hoặc lời giải sách | không cần hình |
|---|---|---|---|---|
| C.DAI | 2 | 2 | 2 | 2 |
| C.DT.THIET-DIEN | 2 | 2 | 2 | 2 |
| C.GT.DIEM | 5 | 3 | 5 | 5 |
| C.GT.DONG-QUY | 3 | 3 | 3 | 3 |
| C.GT.HINH-CHIEU | 9 | 5 | 9 | 3 |
| C.GT.HINH-GI | 4 | 2 | 4 | 4 |
| C.GT.THIET-DIEN | 9 | 6 | 9 | 9 |
| C.GT.TUYEN | 17 | 11 | 17 | 17 |
| C.SS.DT-DT | 12 | 7 | 12 | 12 |
| C.SS.DT-MP | 12 | 8 | 12 | 12 |
| C.SS.MP-MP | 7 | 5 | 7 | 7 |
| C.VT | 9 | 7 | 9 | 3 |
| C.VT.THUA-NHAN | 1 | 1 | 1 | 1 |

Câu "tìm giao tuyến của mặt phẳng với các mặt của hình" mang cả C.GT.THIET-DIEN và C.GT.TUYEN.

## 3. Bù cho bảy dạng thiếu
| Dạng | Số bài | Bài |
|---|---|---|
| C.SS.DT-DT | 12 | 2-mau1, 2-mau2, 2-mau3, 2-mau4, 2-1, 2-2, 2-3, 2-4, 4-mau4, cc-tn5, cc-tn10, cc-tl6. Chỉ mang một mã này: 2-mau1, 2-1 |
| C.VT.THUA-NHAN | 1 | cc-tn1 |
| C.KC.DT-SS, C.MC.NOI, C.VEC.LUC, O.MC, O.VEC | 0 | chương chỉ nói về quan hệ song song |

Đã tự làm nhanh lại 13 bài của hai dạng trên: kết luận của sách khớp cả 13, không bài nào nghi sai.

## 4. Dạng MOI
Không có.

## 5. Bài nghi sách in sai
| Bài | Chỗ sai |
|---|---|
| 4-2 câu b | Đề đòi chứng minh EF song song (SBD), nhưng E thuộc SD và F thuộc SB nên EF nằm trong (SBD). Kết luận đúng là EF song song BD, từ đó song song (ABCD). Dạng C.SS.DT-MP; không dùng làm đáp án chuẩn |
| 4-mau4 | Lời giải gọi nhầm tên hình lăng trụ tam giác thành lăng trụ tứ giác; kết luận không đổi |

Việc soát các dạng khác chỉ làm lướt khi chép, chưa phải soát đủ.

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai.
- Chưa tìm bài gần giống trong kho (`gan_giong_kho` để rỗng).
- `co_hinh` là true khi đề dẫn tới hình; hình chỉ kèm lời giải không tính.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Jenny |
