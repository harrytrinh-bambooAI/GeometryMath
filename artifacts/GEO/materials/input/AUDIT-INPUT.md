Phiên bản: v1.00 · 2026-12-25

# AUDIT-INPUT — soát độc lập input đề thật (K-GEOIN6)

Người soát: (QC) Helen (QT-1). Dữ liệu: bản đã commit `ac79d27` (`git show HEAD:…items/<lô>.jsonl`). Đối chiếu với tệp gốc trong `input-raw/` bằng ảnh trang (pdftoppm) hoặc HTML. Không sửa dữ liệu.

## 1. Mẫu và cách chấm

- `random.seed(20261225)`, official 15, thithu 20, lop11 25, oxyz 20, lop11c7 20.
- OCR hoặc tệp không có lớp chữ: 55 mục (yêu cầu ≥ 10). TN ở lop11/oxyz: ban đầu 7, đã thay lop11-235, lop11-140, lop11-021 bằng lop11-214, lop11-217, lop11-240 (cùng seed) để đủ ≥ 10.
- Lỗi Nặng: đổi nghĩa đề, sai đáp án, sai số/dấu/ký hiệu. Lỗi Nhẹ: định dạng, ghi chú chèn vào đề, thiếu/sai ảnh, nhãn grade/topic, bỏ trống đáp án mà nguồn có (hoặc ghi "không có đáp số" sai).
- Tiêu chí 3 ở official/thithu (mục có đáp án): kiểm bằng ký hiệu trên trang hoặc tự giải lại, chưa mở mọi bảng đáp án nguồn (độ tin cậy cao nhưng không phải đối chiếu 1–1).
- Tiêu chí 5 "Không áp dụng": không có `figure_file` và nguồn không có hình đề bắt buộc.

### Danh sách 100 id

- **official** (15): official-2020-tn20-101-tn10, official-2025-tn25-102-tln6, official-2022-tn22-101-tn6, official-2024-tn24-101-tn34, official-2022-tn22-101-tn43, official-2025-tn25-102-ds4, official-2021-tn21-101-tn32, official-2017-tn17-101-tn20, official-2022-tn22-101-tn2, official-2025-mh25-tn4, official-2020-tn20-101-tn30, official-2019-tn19-101-tn8, official-2020-tn20-101-tn19, official-2026-tn26-0101-tn5, official-2023-tn23-101-tn45
- **thithu** (20): thithu-dhvinhlan1-p2-phnic9, thithu-2025-ams2-tn8, thithu-kontum-p3-phniiic1, thithu-2025-ams2-tn9, thithu-2025-pbcht-tn2, thithu-2025-hue-tn9, thithu-2025-hungyen-tn12, thithu-2025-hatinh-tln2, thithu-2025-ams2-tn6, thithu-2025-lamson-tn8, thithu-2025-hanoi-tn12, thithu-dhvinhlan1-p2-phnic10, thithu-2025-ninhbinh2-tln4, thithu-2025-lamson-tn5, thithu-2025-binhphuoc1-tln2, thithu-vinhphuclan2-p8-phniiic1, thithu-2025-pbcht-tn6, thithu-2025-haiphong-ds2, thithu-2025-namdinhhk2-tn11, thithu-2025-vinhphuc1-tn8
- **lop11** (25): lop11-152, lop11-092, lop11-002, lop11-255, lop11-036, lop11-028, lop11-170, lop11-159, lop11-120, lop11-279, lop11-060, lop11-176, lop11-153, lop11-067, lop11-177, lop11-262, lop11-135, lop11-087, lop11-078, lop11-033, lop11-158, lop11-267, lop11-240, lop11-217, lop11-214
- **oxyz** (20): oxyz-072, oxyz-071, oxyz-096, oxyz-095, oxyz-113, oxyz-087, oxyz-109, oxyz-100, oxyz-047, oxyz-121, oxyz-028, oxyz-054, oxyz-033, oxyz-093, oxyz-107, oxyz-097, oxyz-067, oxyz-023, oxyz-090, oxyz-073
- **lop11c7** (20): lop11c7-pnl-p148-vd21, lop11c7-lvd-p69-rnluync11, lop11c7-pnl-p14-trcnghimc1, lop11c7-kda-p55-dng5loi2c7, lop11c7-pnl-p65-c11, lop11c7-kda-p53-phn1c1, lop11c7-pnl-p155-trcnghimc19, lop11c7-pnl-p179-vd25, lop11c7-pnl-p163-trlingnc3, lop11c7-tt-p9-vd21, lop11c7-tt-p15-c30, lop11c7-lvd-p52-dng4b7, lop11c7-lvd-p59-rnluynln2c16, lop11c7-lvd-p59-rnluynln2c12, lop11c7-tt-p96-c7, lop11c7-kda-p364-c70, lop11c7-tt-p102-c41, lop11c7-pnl-p154-trcnghimc9, lop11c7-nnd-p7-btptrcnghimc10, lop11c7-pnl-p160-ngsaic14

## 2. Bảng theo lô × tiêu chí

| Lô | Tiêu chí | Đạt | Lỗi nặng | Lỗi nhẹ | Không kiểm được | Không áp dụng |
|---|---|---|---|---|---|---|
| official | 1 Đề nguyên văn | 13 | 0 | 2 | 0 | 0 |
| official | 2 Công thức | 15 | 0 | 0 | 0 | 0 |
| official | 3 Đáp án | 15 | 0 | 0 | 0 | 0 |
| official | 4 Phạm vi/nhãn | 15 | 0 | 0 | 0 | 0 |
| official | 5 Hình | 0 | 0 | 0 | 0 | 15 |
| thithu | 1 Đề nguyên văn | 19 | 0 | 1 | 0 | 0 |
| thithu | 2 Công thức | 20 | 0 | 0 | 0 | 0 |
| thithu | 3 Đáp án | 14 | 0 | 4 | 2 | 0 |
| thithu | 4 Phạm vi/nhãn | 14 | 0 | 6 | 0 | 0 |
| thithu | 5 Hình | 0 | 0 | 3 | 0 | 17 |
| lop11 | 1 Đề nguyên văn | 25 | 0 | 0 | 0 | 0 |
| lop11 | 2 Công thức | 24 | 1 | 0 | 0 | 0 |
| lop11 | 3 Đáp án | 15 | 1 | 5 | 4 | 0 |
| lop11 | 4 Phạm vi/nhãn | 25 | 0 | 0 | 0 | 0 |
| lop11 | 5 Hình | 2 | 0 | 2 | 0 | 21 |
| oxyz | 1 Đề nguyên văn | 11 | 1 | 8 | 0 | 0 |
| oxyz | 2 Công thức | 14 | 6 | 0 | 0 | 0 |
| oxyz | 3 Đáp án | 10 | 0 | 10 | 0 | 0 |
| oxyz | 4 Phạm vi/nhãn | 17 | 0 | 3 | 0 | 0 |
| oxyz | 5 Hình | 0 | 0 | 1 | 0 | 19 |
| lop11c7 | 1 Đề nguyên văn | 20 | 0 | 0 | 0 | 0 |
| lop11c7 | 2 Công thức | 20 | 0 | 0 | 0 | 0 |
| lop11c7 | 3 Đáp án | 3 | 0 | 2 | 15 | 0 |
| lop11c7 | 4 Phạm vi/nhãn | 20 | 0 | 0 | 0 | 0 |
| lop11c7 | 5 Hình | 1 | 0 | 1 | 0 | 18 |
| TỔNG | 1 Đề nguyên văn | 88 | 1 | 11 | 0 | 0 |
| TỔNG | 2 Công thức | 93 | 7 | 0 | 0 | 0 |
| TỔNG | 3 Đáp án | 57 | 1 | 21 | 21 | 0 |
| TỔNG | 4 Phạm vi/nhãn | 91 | 0 | 9 | 0 | 0 |
| TỔNG | 5 Hình | 3 | 0 | 7 | 0 | 90 |

## 3. Tỉ lệ mục có ít nhất 1 lỗi nặng (Wilson 95 %)

| Lô | Mục lỗi nặng / mẫu | Tỉ lệ | Khoảng tin cậy 95 % | Mục có lỗi bất kỳ |
|---|---|---|---|---|
| official | 0/15 | 0 % | 0.0 – 20.4 % | 2/15 |
| thithu | 0/20 | 0 % | 0.0 – 16.1 % | 9/20 |
| lop11 | 1/25 | 4 % | 0.7 – 19.5 % | 8/25 |
| oxyz | 6/20 | 30 % | 14.5 – 51.9 % | 15/20 |
| lop11c7 | 0/20 | 0 % | 0.0 – 16.1 % | 3/20 |
| TỔNG | 7/100 | 7 % | 3.4 – 13.7 % | 37/100 |

Mẫu TỔNG không lấy theo tỉ trọng lô, nên tỉ lệ TỔNG chỉ để tham khảo.

## 4. Chi tiết mọi lỗi (57 dòng = 9 nặng + 48 nhẹ)

| # | id | Trang | Tiêu chí | Mức | Nguồn ghi gì | Dữ liệu ghi gì |
|---|---|---|---|---|---|---|
| 1 | lop11-028 | 4 | 2 Công thức | Nặng | Ý c: khoảng cách từ A đến (SBD) (tr.4; lời giải tr.11 cũng SBD) | ý c ghi (SBC) |
| 2 | lop11-028 | 4 | 3 Đáp án | Nặng | Đáp án nguồn ý c: 2a√3/3 (cho (SBD)); tự tính: a√6/3 — nguồn cũng sai | "c) a" (đáp số của (SBC)), ghi chú "BA tính từ đề" |
| 3 | oxyz-072 | 305 | 2 Công thức | Nặng | OC = √2 (tr.305) | OC = 2 |
| 4 | oxyz-071 | 606 | 2 Công thức | Nặng | a) (α): x−2y+2z−7=0; b) x−2y+2z+3=0 | a) x+2y−2z−7=0; b) x+2y−2z+3=0 |
| 5 | oxyz-087 | 173 | 2 Công thức | Nặng | Hỏi a+b−c (đáp án 3) | hỏi a+b+c (đúng phải ra 1, mâu thuẫn đáp án 3) |
| 6 | oxyz-047 | 143 | 2 Công thức | Nặng | (P): x+2y+2z−10=0; (Q): x+2y+2z−4=0 | x−2y+2z−10=0; x−2y+2z−4=0 |
| 7 | oxyz-033 | 217 | 1 Đề nguyên văn | Nặng | Tr.217–218: có 3 ý a, b, c ("Tìm toạ độ điểm đối xứng của M qua gốc O") | chỉ có ý a, b; mất ý c ở trang sau |
| 8 | oxyz-033 | 217 | 2 Công thức | Nặng | A(−2;−4;3) | A(2;−4;3) |
| 9 | oxyz-073 | 482 | 2 Công thức | Nặng | Tính tan²α (tr.482–483, đáp số 6) | Tính tan 2φ |
| 10 | official-2025-tn25-102-tln6 | 13 | 1 Đề nguyên văn | Nhẹ | "không làm tròn kết quả các phép tính trung gian, chỉ làm tròn kết quả cuối cùng đến hàng phần trăm" | rút thành "(làm tròn đến hàng phần trăm)" |
| 11 | official-2025-tn25-102-ds4 | 11 | 1 Đề nguyên văn | Nhẹ | Đoạn dẫn "Mô hình toán học... i, j, k là vectơ đơn vị... thời gian t theo công thức" | đề diễn đạt lại, lược lời dẫn |
| 12 | thithu-dhvinhlan1-p2-phnic9 | 2 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: bảng đáp án mã 132: câu 9 = B | answer = null |
| 13 | thithu-dhvinhlan1-p2-phnic9 | 2 | 4 Phạm vi/nhãn | Nhẹ | Nội dung lớp 11 (khoảng cách/thể tích) theo CT 2018; cùng kiểu câu ở đề khác gắn 11 | grade = 12 |
| 14 | thithu-kontum-p3-phniiic1 | 3 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: bảng đáp án Kon Tum phần III câu 1 = 2 | answer = null |
| 15 | thithu-kontum-p3-phniiic1 | 3 | 4 Phạm vi/nhãn | Nhẹ | Nội dung lớp 11 (khoảng cách/thể tích) theo CT 2018; cùng kiểu câu ở đề khác gắn 11 | grade = 12 |
| 16 | thithu-2025-ams2-tn9 | 2 | 4 Phạm vi/nhãn | Nhẹ | Tích vô hướng vectơ trong không gian (CT 2018: lớp 12) | grade = 11 |
| 17 | thithu-2025-ams2-tn9 | 2 | 5 Hình | Nhẹ | Câu 9 in kèm hình lập phương | has_figure=false, không có ảnh |
| 18 | thithu-2025-hue-tn9 | 2 | 5 Hình | Nhẹ | Câu 9 in kèm hình chóp | has_figure=false, không có ảnh |
| 19 | thithu-2025-hanoi-tn12 | 1 | 4 Phạm vi/nhãn | Nhẹ | Nội dung lớp 11 (khoảng cách/thể tích) theo CT 2018; cùng kiểu câu ở đề khác gắn 11 | grade = 12 |
| 20 | thithu-dhvinhlan1-p2-phnic10 | 2 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: bảng đáp án mã 132: câu 10 = D | answer = null |
| 21 | thithu-dhvinhlan1-p2-phnic10 | 2 | 4 Phạm vi/nhãn | Nhẹ | Nội dung lớp 11 (khoảng cách/thể tích) theo CT 2018; cùng kiểu câu ở đề khác gắn 11 | grade = 12 |
| 22 | thithu-2025-ninhbinh2-tln4 | 4 | 5 Hình | Nhẹ | Hình chậu cây đủ đáy chậu | ảnh cắt mất phần dưới chậu, lẫn mảnh chữ |
| 23 | thithu-2025-binhphuoc1-tln2 | 4 | 1 Đề nguyên văn | Nhẹ | Đề đầy đủ "Để xác định vị trí của máy bay... quỹ đạo là một đường thẳng..." | đề viết gọn lại, không nguyên văn |
| 24 | thithu-vinhphuclan2-p8-phniiic1 | 8 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: đáp án mã 101 phần III câu 1 = 3,75 | answer = null |
| 25 | thithu-vinhphuclan2-p8-phniiic1 | 8 | 4 Phạm vi/nhãn | Nhẹ | Nội dung lớp 11 (khoảng cách/thể tích) theo CT 2018; cùng kiểu câu ở đề khác gắn 11 | grade = 12 |
| 26 | lop11-120 | 392 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải cùng trang: AC' = √(a²+b²+c²) | answer = null |
| 27 | lop11-067 | 3 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: có lời giải chấm điểm Câu 37 (60°, 2a√3, ...) | answer = null |
| 28 | lop11-135 | 58 | 3 Đáp án | Nhẹ | Nguồn có đáp số: a) song song, b) cắt, c) chéo | "Bài chứng minh / dựng hình, không có đáp số" |
| 29 | lop11-087 | 10 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: trang đáp án: góc = 60° | answer = null |
| 30 | lop11-078 | 11 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: có đáp án/thang điểm (tr.11–12) | answer = null |
| 31 | lop11-217 | 117 | 5 Hình | Nhẹ | Đề không có hình; hình nằm sau lời giải | figure_file là hình lời giải (có thêm điểm M) |
| 32 | lop11-214 | 231 | 5 Hình | Nhẹ | Đề không có hình; hình nằm trong "Lời giải" | figure_file là hình lời giải (có đường phụ H, K) — lộ cách giải |
| 33 | oxyz-072 | 305 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(căn thức theo nguồn)" vào giữa đề |
| 34 | oxyz-072 | 305 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải cùng trang: d = 1 | answer = null |
| 35 | oxyz-072 | 305 | 4 Phạm vi/nhãn | Nhẹ | Tứ diện không có Oxyz | topic = oxyz |
| 36 | oxyz-071 | 606 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(dấu theo nguồn)" vào giữa đề |
| 37 | oxyz-071 | 606 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải cùng trang: (x−2)²+(y−1)²+(z+4)²=25; bán kính 2 | answer = null |
| 38 | oxyz-087 | 173 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(dấu theo nguồn)" vào giữa đề |
| 39 | oxyz-109 | 105 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(dấu theo nguồn)" vào giữa đề |
| 40 | oxyz-109 | 105 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải cùng trang: x=2+t, y=−2t, z=−3 | answer = null |
| 41 | oxyz-100 | 124 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải ngay dưới đề | answer = null |
| 42 | oxyz-047 | 143 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(dấu theo nguồn)" vào giữa đề |
| 43 | oxyz-047 | 143 | 5 Hình | Nhẹ | Đề ghi "như hình vẽ dưới đây" (ngôi nhà hai mái) | không có ảnh |
| 44 | oxyz-028 | 20 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải cùng trang: hai phương trình mặt phẳng | answer = null |
| 45 | oxyz-033 | 217 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải tr.218: toạ độ A1…A6 | answer = null |
| 46 | oxyz-093 | 529 | 4 Phạm vi/nhãn | Nhẹ | Hình học không gian thuần (đề không có Oxyz, chỉ giải bằng toạ độ) | topic = oxyz |
| 47 | oxyz-107 | 2 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(dấu theo nguồn)" vào giữa đề |
| 48 | oxyz-107 | 2 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải: K(0;13;−4) | answer = null |
| 49 | oxyz-097 | 25 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải: 3x−z=0 hoặc 2x−y=0 | answer = null |
| 50 | oxyz-067 | 353 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: có lời giải ngay dưới đề (sang trang sau) | answer = null |
| 51 | oxyz-023 | 49 | 1 Đề nguyên văn | Nhẹ | Đề đầy đủ kèm lời dẫn, "(làm tròn đến hàng phần trăm)" | viết gọn, mất yêu cầu làm tròn, chèn "(dấu theo nguồn)" |
| 52 | oxyz-090 | 186 | 1 Đề nguyên văn | Nhẹ | Đề nguồn không có chú thích nào | chèn ghi chú xử lý "(dấu theo nguồn)" vào giữa đề |
| 53 | oxyz-073 | 482 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: lời giải tr.483: tan²α = 6 | answer = null |
| 54 | oxyz-073 | 482 | 4 Phạm vi/nhãn | Nhẹ | Hình học không gian thuần (đề không có Oxyz, chỉ giải bằng toạ độ) | topic = oxyz |
| 55 | lop11c7-lvd-p69-rnluync11 | 69 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: PDF tô đỏ đáp án C (25a/8) | answer = null |
| 56 | lop11c7-lvd-p52-dng4b7 | 52 | 3 Đáp án | Nhẹ | Nguồn CÓ đáp án: PDF tô đỏ đáp án C (a√2) | answer = null |
| 57 | lop11c7-tt-p96-c7 | 97 | 5 Hình | Nhẹ | Đề ghi "(tham khảo hình vẽ)" | không có ảnh (lời dẫn vẫn nhắc hình vẽ) |

### Không kiểm được (lý do)

| id | Tiêu chí | Lý do |
|---|---|---|
| thithu-2025-pbcht-tn2 | 3 Đáp án | tệp chỉ có lời giải phần II, III; không có đáp án phần I |
| thithu-2025-pbcht-tn6 | 3 Đáp án | tệp chỉ có lời giải phần II, III; không có đáp án phần I |
| lop11-002 | 3 Đáp án | nguồn không thấy đáp án |
| lop11-036 | 3 Đáp án | nguồn không thấy đáp án |
| lop11-060 | 3 Đáp án | nguồn không thấy đáp án |
| lop11-033 | 3 Đáp án | nguồn không thấy đáp án |
| lop11c7-pnl-p148-vd21 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p14-trcnghimc1 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-kda-p55-dng5loi2c7 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p65-c11 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-kda-p53-phn1c1 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p155-trcnghimc19 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p179-vd25 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p163-trlingnc3 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-tt-p9-vd21 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-tt-p15-c30 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-tt-p96-c7 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-kda-p364-c70 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-tt-p102-c41 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p154-trcnghimc9 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |
| lop11c7-pnl-p160-ngsaic14 | 3 Đáp án | không thấy đáp án trong tệp ở trang đề |

## 5. Khuyến nghị (theo mẫu lỗi lặp)

1. **oxyz: đối chiếu lại bằng ảnh trang toàn bộ mục lấy từ lớp chữ.** 6/20 mục mẫu sai dấu, căn, mũ hoặc tên biểu thức. Cả lô có 27/122 mục mang chú thích "theo nguồn" / "có thể mất dấu": soát hết 27 mục này trước, rồi soát cả mục không có cờ (oxyz-033 sai dấu mà không có cờ). Bỏ chú thích xử lý khỏi `stem`/`parts`.
2. **Lấy lại đáp án bị bỏ trống.** Nguồn có đáp án ở bảng cuối tệp, lời giải dưới đề hoặc chữ tô đỏ nhưng `answer = null` (21 mục mẫu). Toàn bộ: thithu 15, lop11 87, oxyz 39, lop11c7 157 mục null; ghi chú "phần đề không ghi đáp án" không đáng tin.
3. **lop11: soát 41 mục "Đáp số do BA tính từ đề, chưa đối chiếu".** Mục lop11-028 sai cả đề lẫn đáp số (lời giải nguồn cũng không khớp tự tính): gắn cờ, không dùng làm mốc đo cho đến khi có người kiểm.
4. **Kiểm ngắt trang.** Ý hỏi nằm ở trang sau bị mất (oxyz-033). Sau khi trích, so số ý a/b/c/d với lời giải nguồn.
5. **Chốt quy ước nhãn và ảnh.** `grade` = lớp theo nội dung (hiện cùng kiểu câu gắn 11 lẫn 12); `topic` = hhkg khi đề không có Oxyz; chỉ gắn ảnh thuộc đề (không lấy hình lời giải), và đặt `has_figure=true` khi đề nguồn in hình.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Soát 100 mục mẫu trên commit ac79d27 | (QC) Helen |
