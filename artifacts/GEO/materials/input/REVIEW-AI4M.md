# REVIEW-AI4M — soát độc lập bước lời giải AI đợt b5, mẫu 30 bài (K-GEOSOL34)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 30/30 bài (25 TN, 4 trả lời ngắn, 1 đúng/sai). Chỉ báo lỗi; không sửa dữ liệu, không áp tệp vá.
- Nặng 0 (0,0%) · vừa 0 (0,0%) · nhẹ 3 (10,0%) · đạt 27 (90,0%). Không thấy bước sai toán hay kết quả sai; 30/30 `final` khớp đáp án đề.
- 16 bài tính lại bằng máy (python/sympy), 14 bài soát bằng đọc.
- Tệp vá (chưa áp): `solutions/fix/REVIEW-AI4M.jsonl`, 3 dòng, đều mức nhẹ.

## Bảng 30 bài
| # | id | dạng | verdict | bước lỗi | cách kiểm và mô tả |
|---|---|---|---|---|---|
| 1 | `l11d7-0` | TN | đạt | — | máy: 1/3·5·6=10 |
| 2 | `l11d7-5` | TN | nhẹ | `l11d7-5#/s3` | máy: pháp tuyến 4 mặt, tích vô hướng với (0;0;1): chỉ (ACC'A') bằng 0 |
| 3 | `l11d5-111` | TN | đạt | — | đọc: giao tuyến song song, hai cặp cạnh đối |
| 4 | `l11d8-23` | TN | đạt | — | máy: 3·6/3=6 |
| 5 | `l11d7-1` | TN | đạt | — | đọc: công thức V=Bh |
| 6 | `l11d7-20` | TN | đạt | — | đọc: B'C'∥(ABC), d=BB'=2a |
| 7 | `l11d8-54` | TLN | đạt | — | máy: √(85²−36²)=77 |
| 8 | `official-2018-tn18-101-tn10` | TN | đạt | — | đọc: công thức 4πR² |
| 9 | `l11d8-25` | TN | đạt | — | đọc: MM'∥SA nên M'∈AB |
| 10 | `l11d7-41` | TN | đạt | — | máy: toạ độ chóp mọi cạnh 1: cos=±1/2 |
| 11 | `l11d4-216` | TN | nhẹ | `l11d4-216#/s3` | máy: sympy: mặt phẳng (MLQ) cắt đúng 5 cạnh, AN=AC/6, B'R=B'C'/4. s3 nêu vị trí N, R mà không nói cách xác định |
| 12 | `l11d4-231` | TN | đạt | — | đọc: định nghĩa + phản ví dụ hình thang vuông |
| 13 | `l11d8-41` | TN | đạt | — | đọc: BC⊥AB, BC⊥SA; loại B, C, D đúng |
| 14 | `l11d8-45` | TN | đạt | — | máy: giải cos 30° ra chiều cao 2√3 |
| 15 | `l11d5-33` | TN | đạt | — | đọc: BB'⊥(A'B'C'D'), đường chéo mặt bên tạo 45° |
| 16 | `l11d7-30` | TLN | đạt | — | máy: sympy tách tứ diện: 11/18, 264 |
| 17 | `l11d8-27` | TN | đạt | — | đọc: AD∥BC, góc BCB' nhọn |
| 18 | `l11d5-113` | TN | đạt | — | máy: sympy: ảnh của P trùng trung điểm AN |
| 19 | `official-2019-tn19-101-tn7` | TN | đạt | — | đọc: mẫu số phương trình chính tắc |
| 20 | `l11d8-36` | TN | đạt | — | máy: 27/3=9 |
| 21 | `l11d8-38` | TN | nhẹ | `l11d8-38#/s4` | máy: sympy: (SBO)⊥(SAC), ba cặp còn lại khác 0. s4 dùng pháp tuyến Oxyz (lớp 12), không nêu cách lấy |
| 22 | `l11d7-24` | TN | đạt | — | đọc: định nghĩa chóp đều; góc ACB=45° |
| 23 | `l11d7-21` | TN | đạt | — | đọc: định lí giao tuyến hai mặt cùng vuông góc đáy |
| 24 | `l11d9-17` | TN | đạt | — | đọc: SA⊥AB; phản ví dụ SB·SC=1 |
| 25 | `l11d7-7` | TN | đạt | — | máy: sympy: d=1/√6 |
| 26 | `l11d8-44` | TN | đạt | — | máy: sympy: d=√3/3 |
| 27 | `l11d7-43` | TLN | đạt | — | máy: sympy: cos²=1/5 |
| 28 | `l11d4-253` | TN | đạt | — | máy: sympy: vectơ SI=AB |
| 29 | `l11d7-60` | DS | đạt | — | đọc: bốn ý theo giả thiết; d: AB nằm trong (ABC) |
| 30 | `l11d7-59` | TLN | đạt | — | máy: đạo hàm: cực tiểu 6,5467, làm tròn 6,5 |

## Loại lỗi lặp lại
- Đoạn phụ (loại phương án sai, nêu ví dụ đạt cực đại) làm tắt: nêu số hoặc pháp tuyến đúng nhưng không nói cách ra (`l11d7-5`, `l11d4-216`, `l11d8-38`). Phần chứng minh đáp án chính của ba bài đầy đủ.
- Quan sát, không tính lỗi: `l11d9-17` s3 cũng dùng toạ độ cho phản ví dụ (tính đủ, đúng); `l11d7-1` s2 và mặt cầu `official-2018-tn18-101-tn10` s2 là câu phân biệt công thức viết sau khi đã chọn đáp án.

## Nghi đề gõ lệch
- Không có. Đã mở trang nguồn hai bài: `l11d5-33` (phương án C là chính BB', trang 108) và `l11d4-231` (chữ "mệnh đều", trang 33): bản in đúng như items.

## Ước lượng trên 88 bài không cờ không hình của b5 (ƯỚC LƯỢNG, không phải số đo)
- Nặng và vừa: mẫu 0/30; cận trên 95% theo quy tắc 3/n khoảng 10%, tức tối đa khoảng 9/88. Điểm ước lượng: 0.
- Nhẹ: khoảng 10%, tức khoảng 9/88.
- Giới hạn: chỉ mở trang nguồn 2 bài nên chưa loại trừ lỗi gõ đề mà đáp số vẫn khớp; bài có cờ và có hình do QC khác soát.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát mẫu 30 bài b5 | (QC) Tiara |
