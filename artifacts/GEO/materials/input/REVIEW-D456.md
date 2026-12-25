# REVIEW-D456: soát độc lập 8 lô mới so với ảnh trang nguồn (K-GEODATA14)

Phiên bản: v1.00 · 2026-12-26 · (QC) Tiara

## Cách soát

- Mẫu: mỗi lô 20 mục có lời giải, lấy ngẫu nhiên, hạt giống `26122026` (`random.Random(26122026).sample` trên danh sách mã đã sắp xếp). `lop11d6` đã loại 30 mục soát ở REVIEW-D6. Tổng 160 mục.
- Mỗi mục: kết xuất trang PDF nguồn bằng `pdftoppm` và xem ảnh; lời giải ở trang khác hoặc tài liệu khác thì tìm trang rồi xem. Chỗ nghi ngờ được phóng to 200 dpi. `items/` không bị sửa.
- Nặng: sai số liệu / kết quả, mất ý, đổi nội dung. Nhẹ: bỏ bước trung gian, sửa lỗi in không ghi chú, lệch ký hiệu không đổi nghĩa.
- Quy ước: sửa lỗi chính tả thuần tuý (ví dụ "giải thiết", "theo theo") không tính; gộp dòng, bỏ câu dẫn tính là Đạt; mục không có đáp án ở cả nguồn lẫn bản gõ tính Đạt ở cột đáp án.
- Giới hạn: phần lớn so ở 90 dpi nên có thể sót lệch rất nhỏ trong công thức dài. Đây là mẫu: "Dùng được" không có nghĩa mọi mục ngoài mẫu đều đúng (0/20 lỗi vẫn để ngỏ tỉ lệ lỗi tới khoảng 14% ở độ tin 95%).

## Tổng theo lô

| Lô | Người gõ | Số soát | Mục sai nặng | Mục chỉ sai nhẹ | Đề (nặng / nhẹ) | Đáp án (nặng / nhẹ) | Lời giải (nặng / nhẹ) | Kết luận |
|---|---|---|---|---|---|---|---|---|
| lop11d5 | Kane | 20 | 0 (0%) | 3 (15%) | 0 (0%) / 1 (5%) | 0 (0%) / 0 (0%) | 0 (0%) / 2 (10%) | Dùng được |
| lop11d4 | Kane | 20 | 1 (5%) | 1 (5%) | 0 (0%) / 0 (0%) | 1 (5%) / 0 (0%) | 1 (5%) / 1 (5%) | Cần sửa các mục nêu tên |
| thithu4 | Celine | 20 | 1 (5%) | 3 (15%) | 0 (0%) / 3 (15%) | 0 (0%) / 0 (0%) | 1 (5%) / 0 (0%) | Cần sửa các mục nêu tên |
| cuoikyd5 | Celine | 20 | 0 (0%) | 0 (0%) | 0 (0%) / 0 (0%) | 0 (0%) / 0 (0%) | 0 (0%) / 0 (0%) | Dùng được |
| oxyzd5 | Kane | 20 | 1 (5%) | 2 (10%) | 0 (0%) / 0 (0%) | 0 (0%) / 0 (0%) | 1 (5%) / 2 (10%) | Cần sửa các mục nêu tên |
| lop12d4 | Kane | 20 | 2 (10%) | 1 (5%) | 1 (5%) / 0 (0%) | 1 (5%) / 0 (0%) | 1 (5%) / 1 (5%) | Cần sửa các mục nêu tên |
| lop12d5 | Kane | 20 | 1 (5%) | 0 (0%) | 1 (5%) / 0 (0%) | 0 (0%) / 0 (0%) | 0 (0%) / 1 (5%) | Cần sửa các mục nêu tên |
| lop11d6 | Kane | 20 | 1 (5%) | 0 (0%) | 0 (0%) / 0 (0%) | 1 (5%) / 0 (0%) | 0 (0%) / 0 (0%) | Cần sửa các mục nêu tên |
| **Tổng** | | 160 | 7 (4.4%) | 10 (6.2%) | 2 (1.2%) / 4 (2.5%) | 3 (1.9%) / 0 (0.0%) | 4 (2.5%) / 7 (4.4%) | |

Không lô nào phải chép lại toàn bộ. Chưa soát: không có (đủ 8/8 lô).

## Kết luận từng lô

- **lop11d5**: Dùng được. nên sửa 3 lỗi nhẹ: l11d5-80, -61, -109.
- **lop11d4**: Cần sửa các mục nêu tên. l11d4-264 (chép lại ý b, c, d và điền đáp án), l11d4-103.
- **thithu4**: Cần sửa các mục nêu tên. t4-on8-ds2; dấu mũ góc ở t4-cd3-c10, t4-cd3-c18, t4-cd9-c18.
- **cuoikyd5**: Dùng được. không thấy lỗi ở 3 cột.
- **oxyzd5**: Cần sửa các mục nêu tên. oxd5-29 (trả "= 2027" về đúng nguồn "= 2028", ghi note lỗi in), oxd5-15, oxd5-11.
- **lop12d4**: Cần sửa các mục nêu tên. l12d4-16, l12d4-24, l12d4-55; thêm l12d4-65 (ngoài mẫu, cùng kiểu mất phương án).
- **lop12d5**: Cần sửa các mục nêu tên. l12d5-8.
- **lop11d6**: Cần sửa các mục nêu tên. l11d6-35 (bổ sung đáp án ý c).

## Ghi nhận ngoài 3 cột và ngoài mẫu

- Quét script cả 8 lô tìm chữ giữ chỗ ("chưa chép", "xem nguồn"...): chỉ thấy ở l11d4-264.
- Quét script cả 8 lô tìm mục có đáp án là chữ A-D nhưng `choices` rỗng: chỉ l12d4-16 (trong mẫu) và l12d4-65 (ngoài mẫu). l12d4-65: nguồn tr.155-156 Câu 185 có A. V=486, B. 486π, C. 1458π, D. 1458.
- ck5-t2b: trường `page` ghi 14 nhưng nội dung ở trang 15.
- l12d4-71: `note` dẫn nguồn lời giải là tài liệu official tr.115 nhưng không thấy ở trang đó; lời giải thật ở nam-tron tr.372 và khớp.
- l11d6-128: `note` còn câu "đáp số ở trang sau, chưa chép" trong khi đáp án đã điền đúng.

## Lô lop11d5 (Kane)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | l11d5-91 | 130 | Đạt | Đạt | Đạt |  |
| 2 | l11d5-29 | 170 | Đạt | Đạt | Đạt |  |
| 3 | l11d5-80 | 203 | Nhẹ | Đạt | Đạt | đề còn mảnh thừa "$B'C'$," vô nghĩa trong ngoặc số liệu (số liệu thêm từ hình, có ghi note) |
| 4 | l11d5-106 | 246 | Đạt | Đạt | Đạt |  |
| 5 | l11d5-96 | 273 | Đạt | Đạt | Đạt |  |
| 6 | l11d5-47 | 278 | Đạt | Đạt | Đạt |  |
| 7 | l11d5-109 | 219 | Đạt | Đạt | Nhẹ | nguồn in "$AH\perp(ABC)$", bản gõ tự đổi thành $A'H\perp(ABC)$, note không nhắc chỗ đổi này |
| 8 | l11d5-9 | 45 | Đạt | Đạt | Đạt |  |
| 9 | l11d5-61 | 94 | Đạt | Đạt | Nhẹ | bỏ bước thế số trung gian khi tính $A'H$ và $V$ |
| 10 | l11d5-115 | 386 | Đạt | Đạt | Đạt |  |
| 11 | l11d5-18 | 224 | Đạt | Đạt | Đạt |  |
| 12 | l11d5-11 | 237 | Đạt | Đạt | Đạt |  |
| 13 | l11d5-94 | 589 | Đạt | Đạt | Đạt |  |
| 14 | l11d5-82 | 597 | Đạt | Đạt | Đạt |  |
| 15 | l11d5-116 | 115 | Đạt | Đạt | Đạt |  |
| 16 | l11d5-89 | 35 | Đạt | Đạt | Đạt |  |
| 17 | l11d5-102 | 221 | Đạt | Đạt | Đạt |  |
| 18 | l11d5-105 | 604 | Đạt | Đạt | Đạt |  |
| 19 | l11d5-13 | 57 | Đạt | Đạt | Đạt |  |
| 20 | l11d5-10 | 61 | Đạt | Đạt | Đạt |  |

## Lô lop11d4 (Kane)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | l11d4-254 | 20 | Đạt | Đạt | Đạt |  |
| 2 | l11d4-65 | 37 | Đạt | Đạt | Đạt |  |
| 3 | l11d4-66 | 37 | Đạt | Đạt | Đạt |  |
| 4 | l11d4-187 | 44 | Đạt | Đạt | Đạt |  |
| 5 | l11d4-185 | 44 | Đạt | Đạt | Đạt |  |
| 6 | l11d4-78 | 130 | Đạt | Đạt | Đạt |  |
| 7 | l11d4-77 | 130 | Đạt | Đạt | Đạt |  |
| 8 | l11d4-75 | 130 | Đạt | Đạt | Đạt |  |
| 9 | l11d4-99 | 131 | Đạt | Đạt | Đạt |  |
| 10 | l11d4-103 | 131 | Đạt | Đạt | Nhẹ | gộp chuỗi đẳng thức diện tích của $OB'/SB$, $OC'/SC$ thành chữ "Tương tự" do người gõ thêm (lời giải lấy từ tr.210 sách phan-nhat-linh) |
| 11 | l11d4-104 | 219 | Đạt | Đạt | Đạt |  |
| 12 | l11d4-84 | 330 | Đạt | Đạt | Đạt |  |
| 13 | l11d4-86 | 330 | Đạt | Đạt | Đạt |  |
| 14 | l11d4-16 | 39 | Đạt | Đạt | Đạt |  |
| 15 | l11d4-116 | 231 | Đạt | Đạt | Đạt |  |
| 16 | l11d4-207 | 254 | Đạt | Đạt | Đạt |  |
| 17 | l11d4-263 | 16 | Đạt | Đạt | Đạt |  |
| 18 | l11d4-264 | 18 | Đạt | Nặng | Nặng | lời giải chỉ còn ý a); ý b) thay bằng câu do người gõ viết "xem nguồn... chưa chép", mất hẳn ý c), d); đáp án để trống dù nguồn (tr.156-157) kết luận a) Sai, b) Đúng, c) Đúng, d) Sai; ở ý a) đổi "N là trung điểm BE" thành "BI" và bỏ dấu khác nhau trong tỉ số |
| 19 | l11d4-227 | 78 | Đạt | Đạt | Đạt |  |
| 20 | l11d4-12 | 579 | Đạt | Đạt | Đạt |  |

## Lô thithu4 (Celine)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | t4-on5-tn3 | 60 | Đạt | Đạt | Đạt |  |
| 2 | t4-on5-tn7 | 60 | Đạt | Đạt | Đạt |  |
| 3 | t4-on7-tn6 | 87 | Đạt | Đạt | Đạt |  |
| 4 | t4-on8-tn3 | 100 | Đạt | Đạt | Đạt |  |
| 5 | t4-on8-ds2 | 101 | Đạt | Đạt | Nặng | ý d): nguồn viết hệ {BD ⊥ SO; BD ⊥ AC}, bản gõ đổi thành {BD ⊥ SH; BD ⊥ AC} (thành lập luận vòng tròn), note không ghi |
| 6 | t4-on9-tn5 | 114 | Đạt | Đạt | Đạt |  |
| 7 | t4-on9-tln4 | 116 | Đạt | Đạt | Đạt |  |
| 8 | t4-on10-tn3 | 128 | Đạt | Đạt | Đạt |  |
| 9 | t4-cd1-c18 | 4 | Đạt | Đạt | Đạt |  |
| 10 | t4-cd2-c18 | 7 | Đạt | Đạt | Đạt |  |
| 11 | t4-cd3-c10 | 9 | Nhẹ | Đạt | Đạt | phương án A-D mất dấu mũ góc ($BAC$ thay vì $\widehat{BAC}$) |
| 12 | t4-cd3-c18 | 10 | Nhẹ | Đạt | Đạt | đề mất dấu mũ góc $\widehat{ABC}=60^\circ$ |
| 13 | t4-cd4-c11 | 12 | Đạt | Đạt | Đạt |  |
| 14 | t4-cd5-c3 | 14 | Đạt | Đạt | Đạt |  |
| 15 | t4-cd5-c13 | 15 | Đạt | Đạt | Đạt |  |
| 16 | t4-cd8-c13 | 25 | Đạt | Đạt | Đạt |  |
| 17 | t4-cd9-c18 | 29 | Nhẹ | Đạt | Đạt | đề mất dấu mũ góc $\widehat{SAB}=\widehat{SCB}=90^\circ$ |
| 18 | t4-cd10-c18 | 32 | Đạt | Đạt | Đạt |  |
| 19 | t4-ct3-c6 | 8 | Đạt | Đạt | Đạt |  |
| 20 | t4-kn4-c10 | 12 | Đạt | Đạt | Đạt |  |

## Lô cuoikyd5 (Celine)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | ck5-v1 | 18 | Đạt | Đạt | Đạt |  |
| 2 | ck5-v10 | 22 | Đạt | Đạt | Đạt |  |
| 3 | ck5-v53 | 43 | Đạt | Đạt | Đạt |  |
| 4 | ck5-s8 | 25 | Đạt | Đạt | Đạt |  |
| 5 | ck5-s10 | 25 | Đạt | Đạt | Đạt |  |
| 6 | ck5-g4 | 7 | Đạt | Đạt | Đạt |  |
| 7 | ck5-g9 | 10 | Đạt | Đạt | Đạt |  |
| 8 | ck5-g17 | 15 | Đạt | Đạt | Đạt |  |
| 9 | ck5-g30 | 23 | Đạt | Đạt | Đạt |  |
| 10 | ck5-g38 | 29 | Đạt | Đạt | Đạt |  |
| 11 | ck5-t2b | 14 | Đạt | Đạt | Đạt |  |
| 12 | ck5-t6 | 18 | Đạt | Đạt | Đạt |  |
| 13 | ck5-o17 | 33 | Đạt | Đạt | Đạt |  |
| 14 | ck5-o23 | 55 | Đạt | Đạt | Đạt |  |
| 15 | ck5-o26 | 57 | Đạt | Đạt | Đạt |  |
| 16 | ck5-o42 | 64 | Đạt | Đạt | Đạt |  |
| 17 | ck5-o46 | 68 | Đạt | Đạt | Đạt |  |
| 18 | ck5-o56 | 78 | Đạt | Đạt | Đạt |  |
| 19 | ck5-w28 | 57 | Đạt | Đạt | Đạt |  |
| 20 | ck5-w31 | 70 | Đạt | Đạt | Đạt |  |

## Lô oxyzd5 (Kane)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | oxd5-27 | 261 | Đạt | Đạt | Đạt |  |
| 2 | oxd5-24 | 61 | Đạt | Đạt | Đạt |  |
| 3 | oxd5-16 | 262 | Đạt | Đạt | Đạt |  |
| 4 | oxd5-14 | 262 | Đạt | Đạt | Đạt |  |
| 5 | oxd5-15 | 262 | Đạt | Đạt | Nhẹ | ý b): nguồn in "AB'+CD' = 0", bản gõ tự đổi thành "A'D+CB' = 0", không ghi chú |
| 6 | oxd5-17 | 262 | Đạt | Đạt | Đạt |  |
| 7 | oxd5-5 | 26 | Đạt | Đạt | Đạt |  |
| 8 | oxd5-9 | 102 | Đạt | Đạt | Đạt |  |
| 9 | oxd5-8 | 296 | Đạt | Đạt | Đạt |  |
| 10 | oxd5-12 | 331 | Đạt | Đạt | Đạt |  |
| 11 | oxd5-11 | 7 | Đạt | Đạt | Nhẹ | nguồn in "góc D'B'C'" và "B'C' = CD' = D'B'", bản gõ tự sửa thành D'B'C, B'C, không ghi chú |
| 12 | oxd5-1 | 104 | Đạt | Đạt | Đạt |  |
| 13 | oxd5-3 | 16 | Đạt | Đạt | Đạt |  |
| 14 | oxd5-2 | 38 | Đạt | Đạt | Đạt |  |
| 15 | oxd5-21 | 156 | Đạt | Đạt | Đạt |  |
| 16 | oxd5-18 | 475 | Đạt | Đạt | Đạt |  |
| 17 | oxd5-26 | 482 | Đạt | Đạt | Đạt |  |
| 18 | oxd5-29 | 283 | Đạt | Đạt | Nặng | lời giải bị đổi kết quả: nguồn viết "⇒ 2026a−2027b+2c = 2028", bản gõ ghi "= 2027" (tự sửa phép tính của nguồn; note chỉ nói giữ đáp án 2028, không nói đã sửa trong lời giải) |
| 19 | oxd5-22 | 79 | Đạt | Đạt | Đạt |  |
| 20 | oxd5-4 | 90 | Đạt | Đạt | Đạt |  |

## Lô lop12d4 (Kane)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | l12d4-55 | 87 | Đạt | Đạt | Nhẹ | bỏ bước trung gian khi tính BC và BK (không còn √(25a²−9a²), 1/9a²+1/16a²) |
| 2 | l12d4-56 | 87 | Đạt | Đạt | Đạt |  |
| 3 | l12d4-57 | 87 | Đạt | Đạt | Đạt |  |
| 4 | l12d4-72 | 89 | Đạt | Đạt | Đạt |  |
| 5 | l12d4-71 | 89 | Đạt | Đạt | Đạt |  |
| 6 | l12d4-28 | 54 | Đạt | Đạt | Đạt |  |
| 7 | l12d4-17 | 64 | Đạt | Đạt | Đạt |  |
| 8 | l12d4-18 | 64 | Đạt | Đạt | Đạt |  |
| 9 | l12d4-42 | 9 | Đạt | Đạt | Đạt |  |
| 10 | l12d4-1 | 9 | Đạt | Đạt | Đạt |  |
| 11 | l12d4-5 | 9 | Đạt | Đạt | Đạt |  |
| 12 | l12d4-7 | 10 | Đạt | Đạt | Đạt |  |
| 13 | l12d4-10 | 10 | Đạt | Đạt | Đạt |  |
| 14 | l12d4-14 | 101 | Đạt | Đạt | Đạt |  |
| 15 | l12d4-16 | 101 | Nặng | Nặng | Đạt | mất cả 4 phương án A–D (nằm đầu tr.102); đáp án ghi "D" trong khi nguồn (tr.111) "Chọn A" |
| 16 | l12d4-60 | 155 | Đạt | Đạt | Đạt |  |
| 17 | l12d4-64 | 155 | Đạt | Đạt | Đạt |  |
| 18 | l12d4-21 | 31 | Đạt | Đạt | Đạt |  |
| 19 | l12d4-20 | 31 | Đạt | Đạt | Đạt |  |
| 20 | l12d4-24 | 33 | Đạt | Đạt | Nặng | nguồn có lời giải riêng (Câu 11, tr.41, R = AC²/2AH) nhưng bản gõ thay bằng lời giải của tài liệu khác, dùng điểm I không có trong đề (đề đặt tên O) |

## Lô lop12d5 (Kane)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | l12d5-15 | 68 | Đạt | Đạt | Đạt |  |
| 2 | l12d5-9 | 96 | Đạt | Đạt | Đạt |  |
| 3 | l12d5-16 | 114 | Đạt | Đạt | Đạt |  |
| 4 | l12d5-17 | 125 | Đạt | Đạt | Đạt |  |
| 5 | l12d5-10 | 156 | Đạt | Đạt | Đạt |  |
| 6 | l12d5-8 | 240 | Nặng | Đạt | Nhẹ | đề đổi số liệu: nguồn (tr.240, Câu 394) in "$\frac{4a\sqrt3}{2}$", bản gõ ghi "$\frac{4a\sqrt3}{3}$" (phương án C "216a²" cũng đổi thành 216a³), không ghi chú; lời giải đổi "AI∥AC'" thành "AI∥A'C'" không ghi chú |
| 7 | l12d5-20 | 312 | Đạt | Đạt | Đạt |  |
| 8 | l12d5-18 | 314 | Đạt | Đạt | Đạt |  |
| 9 | l12d5-1 | 315 | Đạt | Đạt | Đạt |  |
| 10 | l12d5-2 | 315 | Đạt | Đạt | Đạt |  |
| 11 | l12d5-6 | 318 | Đạt | Đạt | Đạt |  |
| 12 | l12d5-24 | 322 | Đạt | Đạt | Đạt |  |
| 13 | l12d5-14 | 352 | Đạt | Đạt | Đạt |  |
| 14 | l12d5-11 | 353 | Đạt | Đạt | Đạt |  |
| 15 | l12d5-4 | 359 | Đạt | Đạt | Đạt |  |
| 16 | l12d5-13 | 417 | Đạt | Đạt | Đạt |  |
| 17 | l12d5-22 | 136 | Đạt | Đạt | Đạt |  |
| 18 | l12d5-25 | 199 | Đạt | Đạt | Đạt |  |
| 19 | l12d5-26 | 201 | Đạt | Đạt | Đạt |  |
| 20 | l12d5-19 | 54 | Đạt | Đạt | Đạt |  |

## Lô lop11d6 (Kane)

| # | Mã mục | Trang | Đề | Đáp án | Lời giải | Chỗ sai |
|---|---|---|---|---|---|---|
| 1 | l11d6-137 | 114 | Đạt | Đạt | Đạt |  |
| 2 | l11d6-128 | 129 | Đạt | Đạt | Đạt |  |
| 3 | l11d6-124 | 140 | Đạt | Đạt | Đạt |  |
| 4 | l11d6-127 | 142 | Đạt | Đạt | Đạt |  |
| 5 | l11d6-119 | 148 | Đạt | Đạt | Đạt |  |
| 6 | l11d6-114 | 151 | Đạt | Đạt | Đạt |  |
| 7 | l11d6-115 | 154 | Đạt | Đạt | Đạt |  |
| 8 | l11d6-110 | 156 | Đạt | Đạt | Đạt |  |
| 9 | l11d6-35 | 194 | Đạt | Nặng | Đạt | đề có 3 ý nhưng cột đáp án chỉ ghi a), b); mất kết quả ý c) d(G,(ACC'A')) = $\dfrac{a}{2\sqrt{19}}$ (nguồn tr.196; lời giải có đủ) |
| 10 | l11d6-7 | 157 | Đạt | Đạt | Đạt |  |
| 11 | l11d6-14 | 162 | Đạt | Đạt | Đạt |  |
| 12 | l11d6-71 | 181 | Đạt | Đạt | Đạt |  |
| 13 | l11d6-102 | 186 | Đạt | Đạt | Đạt |  |
| 14 | l11d6-156 | 231 | Đạt | Đạt | Đạt |  |
| 15 | l11d6-163 | 242 | Đạt | Đạt | Đạt |  |
| 16 | l11d6-165 | 243 | Đạt | Đạt | Đạt |  |
| 17 | l11d6-167 | 244 | Đạt | Đạt | Đạt |  |
| 18 | l11d6-168 | 245 | Đạt | Đạt | Đạt |  |
| 19 | l11d6-151 | 298 | Đạt | Đạt | Đạt |  |
| 20 | l11d6-144 | 312 | Đạt | Đạt | Đạt |  |

## Lịch sử

- v1.00 · 2026-12-26 · (QC) Tiara · bản đầu: soát 160 mục của 8 lô (thẻ K-GEODATA14).
