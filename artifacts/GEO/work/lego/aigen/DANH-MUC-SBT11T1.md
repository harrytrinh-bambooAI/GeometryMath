# Danh mục bài hình học Sách bài tập Toán 11 tập 1 (Kết nối tri thức) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Jenny · thẻ K-GEOSOL313 · chưa gọi AI

## 1. Tóm tắt
- 75 bài chương IV (đề trang in 53-74, lời giải trang in 130-144): 63 bài tập 4.1-4.63 (đủ, không thiếu số nào) và 12 ví dụ.
- 74 bài có lời giải hoặc đáp số trong sách: 64 bài có lời giải (52 bài 4.x, 12 ví dụ), 17 bài có đáp số ghi riêng. Chỉ 4.45 (vẽ hình) không có.
- 9 câu trắc nghiệm 4.48-4.56 chỉ có chữ cái đáp án, không có lời giải.
- 67 bài đọc chữ là đủ (phán đoán của người lập). 8 bài còn lại phải xem hình hoặc vẽ: 4.12, 4.20, 4.27, 4.28, 4.45, 4.46, 4.63, b14-vd2.
- Kiểu câu: tự luận 33, chứng minh 22, giải thích 11, trắc nghiệm 9.

Chữ đề và lời giải ở `materials/input-raw/sgk/BAI-SBT11T1.jsonl` (ngoài git). Tệp `DANH-MUC-SBT11T1.jsonl` không có chữ của sách.
Mã: `sbt11-4.x` bài tập; `sbt11-b<bài>-vd<n>` ví dụ.
`loi_giai_sach` là lời giải phần cuối sách (bài tập) hoặc phần "Giải" (ví dụ). `dap_so_sach` chỉ điền khi sách nêu kết quả ngắn gọn; bài khác kết quả nằm trong lời giải.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng cột lớn hơn số bài.

| Dạng | Số bài | trong đó bài 4.x | có đáp số hoặc lời giải sách | đọc chữ là đủ | đọc chữ đủ và có đáp số / lời giải |
|---|---|---|---|---|---|
| C.DAI | 5 | 4 | 5 | 5 | 5 |
| C.GT.DIEM | 7 | 6 | 7 | 7 | 7 |
| C.GT.DONG-QUY | 7 | 6 | 7 | 7 | 7 |
| C.GT.HINH-CHIEU | 6 | 5 | 6 | 6 | 6 |
| C.GT.HINH-GI | 12 | 10 | 12 | 12 | 12 |
| C.GT.TUYEN | 27 | 23 | 27 | 27 | 27 |
| C.SS.DT-DT | 18 | 16 | 18 | 16 | 16 |
| C.SS.DT-MP | 8 | 7 | 8 | 5 | 5 |
| C.SS.MP-MP | 4 | 3 | 4 | 4 | 4 |
| C.VT | 7 | 6 | 6 | 4 | 4 |
| C.VT.THUA-NHAN | 4 | 4 | 4 | 3 | 3 |
| MOI: chứng minh đồng phẳng | 2 | 2 | 2 | 2 | 2 |

## 3. Bù cho bảy dạng thiếu
| Dạng | Còn thiếu (B10) | Sách này bù được |
|---|---|---|
| C.SS.DT-DT | 1 | Đủ. 16 bài đọc chữ đủ có lời giải; bài chỉ mang một mã này: b11-vd2, 4.17, 4.21, 4.39 |
| C.VT.THUA-NHAN | 11 | 3 bài đọc chữ đủ: 4.10, 4.11 (giải thích), 4.55 (trắc nghiệm), thêm 4.12 cần hình. SGK tập 1 có 10 bài đọc chữ đủ (DANH-MUC-SGK11T1.md), gộp hai sách là 13, đủ 11 về số bài; chưa lọc trùng |
| C.KC.DT-SS, C.MC.NOI, C.VEC.LUC, O.MC, O.VEC | 6, 7, 10, 11, 9 | 0. Chương IV chỉ nói về quan hệ song song |

## 4. Dạng MOI
| Tên dạng | Bài | Ghi chú |
|---|---|---|
| Chứng minh đồng phẳng | 4.61, 4.62 | Cùng tên với dạng MOI ở danh mục SGK. PO hoặc người giữ bộ mã quyết thêm mã hay gộp |

## 5. Chỗ sách in sai hoặc cần lưu ý
| Bài | Vấn đề |
|---|---|
| 4.13 | Lời giải câu b in sai: kết luận ghi R là giao điểm cần tìm, theo chính cách dựng phải là S. Không chấm theo câu kết luận này |
| 4.63 | Lời giải câu sau dùng AD song song BC; chữ đề không nói, chỉ suy từ hình |
| 4.45 | Sách không giải, chỉ nhắc điều kiện của hình biểu diễn |

Đã đọc từng cặp đề và lời giải khi chép: ngoài 4.13 không thấy lời giải nào nói về đề khác. Đây là soát bằng mắt của một người, không giải lại (trừ nhẩm 4.37, 4.51); đáp án trắc nghiệm không kiểm độc lập.

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai. Hình không được chép.
- Không tìm bài gần giống trong kho (`gan_giong_kho` để rỗng), cũng chưa so trùng với SGK tập 1.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Jenny |
