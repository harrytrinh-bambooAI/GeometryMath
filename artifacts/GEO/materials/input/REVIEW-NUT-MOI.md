Phiên bản: v1.00 · 2026-12-26

# Soát nhãn người đọc cho 5 nút mới (K-GEODATA25) · (QC) Tiara

Nút theo `work/lego/taxonomy.json` v1.06 và `CATEGORY-TREE.md` §12.9. Chỉ sửa `read/read*.jsonl`; chưa chạy `merge_labels.py`, `gen_java_golden.py`, `make lego-sync`.

## 1. 14 mục nhãn máy nhận là bài lực

Cả 14 mục đều có dòng trong tệp read (không mục nào thuộc lô không có read).

| Mã | Ý | Kết luận | Trước | Sau | Lý do |
|---|---|---|---|---|---|
| oxd5-30 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của lực đẩy thiết bị |
| oxd5-32 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của lực làm vật dịch chuyển |
| oxd5-44 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của lực drone |
| oxd5-48 | _ | lực | O.VEC | O.VEC.LUC | lực tác dụng và phản lực đối nhau (cân bằng) |
| oxd5-54 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của trọng lực |
| oxd5-59 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của lực tĩnh điện |
| oxd5-78 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của lực đẩy thiết bị |
| oxd5-81 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của trọng lực |
| oxd5-82 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của trọng lực |
| oxd5-87 | _ | lực | O.VEC.TVH | O.VEC.LUC | công của lực không đổi |
| ck5-w33 | _ | lực | O.VEC.TVH | O.VEC.LUC | phải phân tích trọng lực lên ba chân rồi mới tính F1·F2 |
| thithu-2025-thainguyen1-tln4 | _ | lực | O.VEC.TVH | O.VEC.LUC | lực căng ba dây cáp |
| thithu-2025-namdinhhk2-ds3 | a | không | C.VEC | C.VEC | đẳng thức vectơ thuần hình SA + SD = SB + SC |
| thithu-2025-namdinhhk2-ds3 | b | không | C.VEC | C.VEC | độ dài tổng vectơ cạnh bên, không nhắc lực |
| thithu-2025-namdinhhk2-ds3 | c | lực | C.VEC | C.VEC.LUC | độ lớn trọng lực |
| thithu-2025-namdinhhk2-ds3 | d | lực | C.VEC | C.VEC.LUC | độ lớn lực căng |
| thithu-2025-chuyenthaibinh-p5-phaniiicau4 | _ | lực | C.VEC | C.VEC.LUC | trọng lượng tối đa theo lực căng ba dây |

## 2. Rà toàn kho cho 3 nút còn lại

Quét từ khoá trên đề (stem, ý, phương án) của `items/*.jsonl`, rồi đọc đề. Số "khớp" là số mục (hoặc dòng) script trả về, gồm cả dương tính giả; lượt quét mở rộng được tính riêng.

| Nút | Khớp từ khoá | Xác nhận đúng dạng | Đã đúng sẵn | Đã sửa lượt này | Ở lô không có read |
|---|---|---|---|---|---|
| C.KC.DT-SS | lượt 1: 16 mục; lượt 2 (cặp cạnh $XY$, ghi chú người đọc): 120 mục | 7 ý (7 mục) | 3 (cd6-cd172-54 a, cd6-cd216-50 b, cd6-tl87-91 a) | 4 | 0 |
| C.VT.THUA-NHAN | lượt 1: 36 mục; soát thêm toàn bộ ý nhãn C.VT | 3 | 3 (ck5-s0, ck5-s2, ck5-s5b) | 0 | 0 |
| E.DINH-VE-THEM | lượt 1: 17 mục; lượt 2 (hình bình hành, kéo dài, tia đối): 16 mục | 2 | 1 (cd6-ct200-61) | 1 | 0 |

Mục đã sửa ở mục 2:

| Mã | Ý | Trước | Sau | Lý do |
|---|---|---|---|---|
| lop11-180 | a | C.KC.DIEM-DT (unsure C) | C.KC.DT-SS | CC′∥AA′, C′D′∥AB |
| lop11c7-pnl-p148-vd21 | a | C.KC.DIEM-DT | C.KC.DT-SS | hình lập phương, A′D′∥BC |
| lop11c7-pnl-p160-ngsaic16 | a | C.KC.DIEM-DT | C.KC.DT-SS | đáy hình vuông, AB∥CD |
| lop11c7-pnl-p162-ngsaic20 | a | C.KC.DIEM-DT | C.KC.DT-SS | lăng trụ, AB∥A′B′ |
| l11d3-27 | E (mức mục) | không có | +E.DINH-VE-THEM | ý c "vẽ hình bình hành A′C′MI′" |

## 3. Chỗ không chắc (đã giữ nhãn cũ)

- namdinhhk2-ds3 ý a, b giữ C.VEC; trong khi ck5-w15 ý a (đẳng thức vectơ trong bài lực) đang gắn C.VEC.LUC. Hai cách gắn lệch nhau.
- oxd3-72 ý b (lấy E để ABCE là hình bình hành rồi tính DE, bản Oxyz): không thêm E.DINH-VE-THEM, coi E là đối tượng của câu hỏi như oxd5-88/104/112.
- Điểm trên đường kéo dài (lop11-100, lop11-224, ck5-v55, ck5-v65): không thêm E.DINH-VE-THEM, dù định nghĩa "điểm dựng thêm ngoài hình đã cho" có thể hiểu là gồm cả chúng. Cần chốt định nghĩa nút.
- "Đường thẳng nằm trong mặt phẳng" (lop11-139 a, cd6-dt24-264 a, cd6-bgss23-168 a) và lop11-278 giữ C.VT, không chuyển sang C.VT.THUA-NHAN.
- Quét theo từ khoá và mẫu cặp cạnh; bài song song viết không theo mẫu (ví dụ cặp cạnh bằng lời) có thể còn sót.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Tạo: 14 mục lực; rà 3 nút; sửa read1, 3, 4, 6, 9, 10 | (QC) Tiara |
