# Danh mục bài toạ độ và hình học SGK Toán 12 tập 2 (Kết nối tri thức) theo mã dạng
Phiên bản: v1.00 · 2026-12-30 · (QC) Alice · thẻ K-GEOSOL317 · chưa gọi AI

## 1. Tóm tắt
- 130 bài: Chương V (Bài 14-17 và cuối chương, trang in 29-63) và các bài hình trong ôn tập cuối năm (trang in 91-93).
- 62 bài tập: `sgk12-5.1` đến `sgk12-5.52` (đủ 52) và `sgk12-on-9, 10, 11, 12, 23, 24, 25, 26, 27, 28`. 30 ví dụ, 29 luyện tập, 9 vận dụng.
- 30 bài có lời giải trong sách, đều là ví dụ (26 bài ghi được đáp số, còn lại là chứng minh). Không bài tập nào có đáp số.
- Kiểu câu: tự luận 104, trắc nghiệm 13, chứng minh 9, giải thích 3, đúng / sai 1.

Chữ đề và lời giải ở `materials/input-raw/sgk/BAI-SGK12T2.jsonl` (ngoài git). Tệp `DANH-MUC-SGK12T2.jsonl` không có chữ của sách.

Mã: `sgk12-5.x` bài tập chương V; `sgk12-on-<số>` ôn tập cuối năm; `sgk12-b<bài>-vd<n>` ví dụ, `-lt<n>` luyện tập, `-vdg<n>` vận dụng.

## 2. Theo dạng
Một bài có thể mang nhiều mã nên tổng cột lớn hơn số bài.

| Dạng | Số bài | trong đó bài tập | có đáp số hoặc lời giải |
|---|---|---|---|
| O.MP.PT | 27 | 17 | 4 |
| O.VTTD | 27 | 11 | 5 |
| O.DT.PT | 22 | 13 | 4 |
| O.GOC | 17 | 9 | 4 |
| O.MC.DOC | 11 | 5 | 3 |
| O.MP.VTPT | 10 | 1 | 4 |
| O.DT.VTCP | 8 | 2 | 3 |
| O.KC | 8 | 5 | 1 |
| O.VEC.TCH | 6 | 1 | 2 |
| O.MC.PT | 5 | 3 | 1 |
| O.VEC.TOADO | 5 | 4 | 1 |
| O.MC | 4 | 2 | 1 |
| C.VEC | 4 | 4 | 0 |
| C.DAI | 2 | 2 | 0 |
| C.GOC.MP-MP | 2 | 2 | 0 |
| O.VEC.TVH | 2 | 0 | 1 |
| C.KC.DIEM-MP, C.VG.DT-DT, C.VG.MP-MP, O.CUC-TRI, O.HC-DX | mỗi dạng 1 | 1 | 0 |

## 3. Bù cho bảy dạng thiếu
| Dạng | Còn thiếu (B10) | Sách này bù | Bài |
|---|---|---|---|
| O.MC | 11 | 4 bài, 1 có lời giải sách | b17-vd5 (lời giải), b17-lt5, 5.30, 5.52 |
| O.VEC | 9 | 0 | |
| C.KC.DT-SS, C.MC.NOI, C.SS.DT-DT, C.VEC.LUC, C.VT.THUA-NHAN | | 0 | |

- O.MC ở đây là khoảng cách trên mặt cầu (b17-vd5, lt5), điểm so với vùng phủ sóng (5.30), tiếp tuyến từ một điểm (5.52). Bài đọc và viết phương trình mặt cầu vào O.MC.DOC (11) và O.MC.PT (5).
- b17-lt5 cần mô hình Trái Đất ở trang 57 (chọn hệ trục, đơn vị 6371 km) mới giải được.
- Chương V không có bài vectơ tổng quát không thuộc mã con, không có bài lực hay công.

## 4. Dạng MOI
Không có. Xếp tạm: hai đường thẳng hoặc hai mặt phẳng vuông góc, song song trong Oxyz vào O.VTTD; moment lực (b14-vdg1, 5.10) vào O.VEC.TCH vì câu hỏi đòi tích có hướng.

## 5. Bài nghi sách in sai
| Bài | Trang | Chỗ nghi |
|---|---|---|
| 5.15 | 48 | Phương trình chính tắc của đường thứ hai có hai tỉ số cùng ẩn x; tỉ số giữa đúng ra theo y |
| 5.20 | 53 | Cùng lỗi ở đường thứ hai |

Cần lưu ý thêm: 5.18 cả hai mục tiêu đều ra đáp "không trúng" theo số đọc được; chưa rõ sách cố ý hay in sai toạ độ ý a.

## 6. Giới hạn
- Chép từ ảnh quét bằng mắt, chưa đối chiếu lần hai. Gắn dạng chưa có người thứ hai soát.
- Đáp số và lời giải ví dụ được chép rút gọn câu chữ, công thức giữ đủ.
- Không chép hoạt động (HĐ), mục "Trải nghiệm" trang 58, "Em có biết" trang 59-60.
- Ôn tập cuối năm: bỏ câu 8 và 22 (thể tích tròn xoay bằng tích phân), coi là giải tích.
- Không tìm bài gần giống trong kho.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Alice |
