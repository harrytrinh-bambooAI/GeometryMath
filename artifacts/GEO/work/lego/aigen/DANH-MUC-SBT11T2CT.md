# Danh mục bài hình học Sách bài tập Toán 11 tập 2 (Chân trời sáng tạo) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Dillian · thẻ K-GEOSOL324 · chưa gọi AI

## 1. Tóm tắt
- 76 bài chương VIII (đề trang in 49-76, lời giải trang in 77-91): 52 bài tập và 24 bài tập mẫu (loại `vi-du`).
- Mọi bài đều có lời giải hoặc đáp số: 62 có lời giải, 61 có đáp số ngắn; 14 câu trắc nghiệm chỉ có chữ cái đáp án.
- Kiểu câu: tự luận 47, chứng minh 15, trắc nghiệm 14.
- Không có bài nào cho C.KC.DT-SS và C.MC.NOI.

Đánh số theo từng bài học, đủ từ số đầu đến số cuối:

| Phần | Bài tập mẫu | Bài tập |
|---|---|---|
| Bài 1 | 1-mau1 đến 1-mau3 | 1-1 đến 1-5 |
| Bài 2 | 2-mau1 đến 2-mau4 | 2-1 đến 2-4 |
| Bài 3 | 3-mau1 đến 3-mau6 | 3-1 đến 3-7 |
| Bài 4 | 4-mau1 đến 4-mau7 | 4-1 đến 4-10 |
| Bài 5 | 5-mau1 đến 5-mau4 | 5-1 đến 5-4 |
| Cuối chương | không có | cc-tn1 đến cc-tn14, cc-tl1 đến cc-tl8 |

Mã đầy đủ có tiền tố `sbt11ct-`. Bài cuối chương dùng `cc` thay số bài học, `tn` và `tl` vì sách đánh số lại hai phần.
Chữ đề và lời giải ở `materials/input-raw/sgk/BAI-SBT11T2CT.jsonl` (ngoài git). Lời giải được chép rút gọn: giữ các bước và số, bỏ lời dẫn, không nguyên văn. Tệp trong git không có chữ của sách.
`co_hinh` là true khi đề dẫn tới hình hoặc ảnh (3 bài); hình chỉ kèm lời giải không tính. Cả 3 bài này đọc chữ vẫn đủ dữ kiện.

## 2. Theo dạng
Một bài có thể mang nhiều mã, nên tổng cột lớn hơn số bài.

| Dạng | Số bài | trong đó bài tập | có đáp số hoặc lời giải sách |
|---|---|---|---|
| C.DAI | 5 | 3 | 5 |
| C.DT.THIET-DIEN | 1 | 1 | 1 |
| C.DT.XQ-TP | 4 | 2 | 4 |
| C.GOC.DT-DT | 5 | 3 | 5 |
| C.GOC.DT-MP | 6 | 5 | 6 |
| C.GOC.MP-MP | 11 | 6 | 11 |
| C.GT.HINH-GI | 1 | 1 | 1 |
| C.GT.THIET-DIEN | 1 | 1 | 1 |
| C.GT.TUYEN | 1 | 1 | 1 |
| C.KC.CHEO | 5 | 4 | 5 |
| C.KC.DIEM-DT | 3 | 1 | 3 |
| C.KC.DIEM-MP | 5 | 5 | 5 |
| C.TT.KHOI | 18 | 14 | 18 |
| C.TT.TI-SO | 1 | 1 | 1 |
| C.VG.DT-DT | 12 | 7 | 12 |
| C.VG.DT-MP | 13 | 8 | 13 |
| C.VG.MP-MP | 5 | 4 | 5 |
| C.VT | 1 | 1 | 1 |
| MOI: chứng minh đồng phẳng | 1 | 0 | 1 |

## 3. Bù cho bảy dạng thiếu
Sách này không bù được dạng nào.

| Dạng | Kết quả soát |
|---|---|
| C.KC.DT-SS | 0. Phần kiến thức có định nghĩa, nhưng không bài mẫu, bài tập hay ý nhỏ nào hỏi khoảng cách giữa hai đường thẳng song song. 4-mau3, 4-3, 4-4, cc-tn10, cc-tl3 đều là hai đường chéo nhau |
| C.MC.NOI | 0. Không có bài mặt cầu |
| C.SS.DT-DT, C.VT.THUA-NHAN | 0. Không câu hỏi nào đòi chứng minh song song hay dùng tính chất thừa nhận |
| C.VEC.LUC, O.MC, O.VEC | 0. Chương không có vectơ, lực, toạ độ |

## 4. Dạng MOI
| Tên dạng | Bài | Ghi chú |
|---|---|---|
| Chứng minh đồng phẳng | 2-mau2 (ý b) | Cùng tên với dạng MOI ở danh mục SGK và SBT tập 1 |

## 5. Chỗ sách in sai hoặc cần lưu ý
| Bài | Vấn đề |
|---|---|
| 3-2 | Nghi đề sai: dữ kiện mâu thuẫn, không có điểm I trên đoạn BC thoả giả thiết. Đáp số sách không dùng làm chuẩn |
| 3-6 | Dạng căn của đáp số in nhầm số trong căn; số thập phân đúng |
| 4-4 | Lời giải in nhầm một độ dài trung gian; đáp số đúng |
| 5-1 | Đề ghi nhầm tên hình chóp (ba đỉnh đáy thay vì bốn) |
| 1-2, cc-tl7 | Lời giải gõ nhầm tên đoạn hoặc đường; đáp số đúng |
| cc-tn13 | Tên lăng trụ thiếu dấu phẩy; đáp án đúng |

Đã đọc từng cặp đề và lời giải khi chép; không thấy lời giải nào nói về đề khác. Đã nhẩm lại phần lớn đáp số tính toán (4-4 tính bằng máy); các bài chứng minh chỉ đọc qua.

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai. Hình không được chép.
- Gắn dạng là phán đoán của một người. Bài hỏi trực tâm xếp vào quan hệ vuông góc vì bộ mã không có dạng riêng.
- Không tìm bài gần giống trong kho (`gan_giong_kho` để rỗng), chưa so trùng với SBT bộ Kết nối tri thức.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Dillian |
