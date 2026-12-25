Phiên bản: v1.01 · 2026-12-25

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

## Vòng 2 (K-GEOIN10)

Người soát: (QC) Helen (QT-1). Dữ liệu: bản đã commit `37b9eaa` (`git show HEAD:…items/<lô>.jsonl`). Đối chiếu bằng ảnh cắt trang từ tệp gốc (1 mục HTML đọc bằng chữ). Không sửa dữ liệu. Lô `thithu` không soát.

### V2.1 Mẫu và cách chấm

- `random.seed(20261226)`, thứ tự rút oxyz 40, lop11 25, lop11c7 15, loại các id đã soát ở vòng 1. lop11c7 chỉ rút từ mục mới (không có ở `ac79d27`, 90 mục).
- Cùng 5 tiêu chí và định nghĩa mức lỗi như vòng 1. Đáp án: so với đáp án / lời giải nguồn khi có, đồng thời tính lại.
- Rút gọn câu chữ giữ nguyên nghĩa bằng ký hiệu (ví dụ "mặt phẳng (MNP)" thành "(MNP)", bỏ "lần lượt") không tính lỗi, như vòng 1 (xem V2.7).
- Kiểm thêm, không tính vào tỉ lệ: 7 mục lỗi nặng vòng 1; 3 mục oxyz-064, 119, 122 (cùng oxyz-118 trong mẫu là đủ 6 câu nhóm "vị trí tương đối").

- **oxyz** (40): oxyz-021, oxyz-099, oxyz-108, oxyz-015, oxyz-061, oxyz-042, oxyz-076, oxyz-098, oxyz-057, oxyz-010, oxyz-029, oxyz-013, oxyz-053, oxyz-088, oxyz-006, oxyz-086, oxyz-065, oxyz-058, oxyz-062, oxyz-002, oxyz-059, oxyz-082, oxyz-014, oxyz-111, oxyz-081, oxyz-022, oxyz-012, oxyz-069, oxyz-080, oxyz-025, oxyz-078, oxyz-077, oxyz-105, oxyz-083, oxyz-079, oxyz-018, oxyz-118, oxyz-031, oxyz-020, oxyz-005
- **lop11** (25): lop11-161, lop11-123, lop11-007, lop11-008, lop11-003, lop11-126, lop11-081, lop11-145, lop11-068, lop11-205, lop11-189, lop11-012, lop11-228, lop11-122, lop11-190, lop11-077, lop11-180, lop11-167, lop11-212, lop11-059, lop11-230, lop11-166, lop11-037, lop11-141, lop11-290
- **lop11c7** (15): lop11c7-kddtt4-p274-c86choh, lop11c7-cdmnmtmc-p233-c21tnh, lop11c7-cdqhvgtk-p124-c21chot, lop11c7-ttqhvg-p12-cau19, lop11c7-kddtt4-p271-c83cho, lop11c7-kddtt4-p398-c46cho, lop11c7-knttvcs-p163-cau18, lop11c7-cdtnmchc-p8-vd5cho, lop11c7-cdqhvgtk-p528-c81choh, lop11c7-hoc247-87095-p1-cauhoi, lop11c7-cdqhvgtk-p12-c12choh, lop11c7-cdqhvgtk-p514-c53tht, lop11c7-dvdc-p253-cau65, lop11c7-kpnlq1-p216-vd10cho, lop11c7-cdmnmtmc-p352-c228chol

### V2.2 Bảng lô × tiêu chí

| Lô | Tiêu chí | Đạt | Lỗi nặng | Lỗi nhẹ | Không kiểm được | Không áp dụng |
|---|---|---|---|---|---|---|
| oxyz | 1 Đề nguyên văn | 40 | 0 | 0 | 0 | 0 |
| oxyz | 2 Công thức | 40 | 0 | 0 | 0 | 0 |
| oxyz | 3 Đáp án | 38 | 1 | 0 | 1 | 0 |
| oxyz | 4 Phạm vi/nhãn | 40 | 0 | 0 | 0 | 0 |
| oxyz | 5 Hình | 5 | 0 | 0 | 0 | 35 |
| lop11 | 1 Đề nguyên văn | 23 | 1 | 1 | 0 | 0 |
| lop11 | 2 Công thức | 25 | 0 | 0 | 0 | 0 |
| lop11 | 3 Đáp án | 23 | 0 | 1 | 1 | 0 |
| lop11 | 4 Phạm vi/nhãn | 25 | 0 | 0 | 0 | 0 |
| lop11 | 5 Hình | 1 | 0 | 1 | 0 | 23 |
| lop11c7 | 1 Đề nguyên văn | 15 | 0 | 0 | 0 | 0 |
| lop11c7 | 2 Công thức | 15 | 0 | 0 | 0 | 0 |
| lop11c7 | 3 Đáp án | 14 | 1 | 0 | 0 | 0 |
| lop11c7 | 4 Phạm vi/nhãn | 11 | 0 | 4 | 0 | 0 |
| lop11c7 | 5 Hình | 1 | 0 | 2 | 0 | 12 |
| TỔNG | 1 Đề nguyên văn | 78 | 1 | 1 | 0 | 0 |
| TỔNG | 2 Công thức | 80 | 0 | 0 | 0 | 0 |
| TỔNG | 3 Đáp án | 75 | 2 | 1 | 2 | 0 |
| TỔNG | 4 Phạm vi/nhãn | 76 | 0 | 4 | 0 | 0 |
| TỔNG | 5 Hình | 7 | 0 | 3 | 0 | 70 |

Không kiểm được: oxyz-042 và lop11-003 (nguồn không có đáp án, `answer = null` là đúng).

### V2.3 Tỉ lệ mục có ít nhất 1 lỗi nặng (Wilson 95 %)

| Lô | Mục lỗi nặng / mẫu | Tỉ lệ | Khoảng tin cậy 95 % | Mục có lỗi bất kỳ |
|---|---|---|---|---|
| oxyz | 1/40 | 2.5 % | 0.4 – 12.9 % | 1/40 |
| lop11 | 1/25 | 4.0 % | 0.7 – 19.5 % | 3/25 |
| lop11c7 | 1/15 | 6.7 % | 1.2 – 29.8 % | 6/15 |
| TỔNG | 3/80 | 3.8 % | 1.3 – 10.5 % | 10/80 |

Lỗi nặng của lop11c7 là lỗi có sẵn trong nguồn (dữ liệu chép đúng). Nếu chỉ tính lỗi do trích xuất: lop11c7 0/15 (0.0 – 20.4 %).

### V2.4 So sánh vòng 1 → vòng 2

| Lô | Vòng 1: lỗi nặng (95 %) | Vòng 2: lỗi nặng (95 %) | Nhận xét |
|---|---|---|---|
| oxyz | 6/20 = 30 % (14.5 – 51.9 %) | 1/40 = 2.5 % (0.4 – 12.9 %) | giảm rõ; hết sai dấu, căn, chú thích chèn; đáp án trống 0 trong mẫu (trừ mục nguồn không có) |
| lop11 | 1/25 = 4 % (0.7 – 19.5 %) | 1/25 = 4 % (0.7 – 19.5 %) | không đổi; đáp án trống đã lấy lại; lỗi mới do gỡ hình của đề |
| lop11c7 | 0/20 = 0 % (0.0 – 16.1 %) | 1/15 = 6.7 % (1.2 – 29.8 %) | khác tập mục (mục mới); lỗi từ nguồn, khoảng tin cậy chồng nhau |

Hai vòng rút từ hai phiên bản dữ liệu và loại trừ id của nhau; chỉ oxyz đủ khác biệt để kết luận là đã tốt lên.

### V2.5 Trạng thái 7 mục lỗi nặng vòng 1

| id | Trạng thái | Kiểm lại |
|---|---|---|
| oxyz-072 | Đã sửa đúng | OC = √2, đáp án 1, bỏ chú thích, topic hhkg |
| oxyz-071 | Đã sửa đúng | dấu (α) đúng, đáp án a, b đúng |
| oxyz-087 | Đã sửa đúng | hỏi a+b−c, đáp án 3 |
| oxyz-047 | Đã sửa đúng | dấu (P), (Q) đúng, đã gắn hình ngôi nhà |
| oxyz-033 | Đã sửa đúng | A(−2;−4;3), đủ ý c, đáp án đúng (A5, A6 đúng dù lời giải nguồn sai, chưa ghi vào note). Còn lỗi gõ nhẹ ý b: "điêm" (nguồn "điểm") |
| oxyz-073 | Đã sửa đúng | tan²α, đáp án 6, topic hhkg |
| lop11-028 | Sửa một phần | ý c đã là (SBD); đáp án c vẫn 2a√3/3 (chép nguồn), đúng là a√6/3; note đã cảnh báo "không dùng làm mốc" |

Đúng hoàn toàn 6/7, một phần 1/7.

Nhóm "vị trí tương đối" (oxyz-064, 118, 119, 122): đề chép lại không đổi câu chữ so với nguồn. oxyz-064 (ngoài mẫu) có **đáp án sai từ nguồn**: Q''(0;5;0) nên PQ'' = 2√5, tổng = 2√5 + 2 ≈ 6,5; dữ liệu ghi 6,9 theo nguồn (nguồn tính PQ'' = √24), không gắn cờ.

### V2.6 Chi tiết mọi lỗi của mẫu vòng 2 (12 dòng = 3 nặng + 9 nhẹ)

| # | id | Trang | Tiêu chí | Mức | Nguồn ghi gì | Dữ liệu ghi gì |
|---|---|---|---|---|---|---|
| V2-1 | oxyz-081 | 112 | 3 Đáp án | Nặng | Dòng "Trả lời: 20" nhưng chính lời giải ra a² = 120; tự tính lại: a = 2√30, a² = 120 | answer = 20 (chép dòng nguồn gõ sai), note = null |
| V2-2 | lop11-122 | 28 | 1 Đề nguyên văn | Nặng | "…có các kích thước trên hình: AH…" (hình cho biết H là trung điểm BC) | đề viết lại, bỏ "trên hình"; không còn dữ kiện H trung điểm BC nên ý b không giải được từ dữ liệu |
| V2-3 | lop11-122 | 28 | 5 Hình | Nhẹ | Hình lều (BH = HC, AH = 1,2 m, BC = 3,2 m, CC' = 5 m) là hình của đề, in dưới dòng "Lời giải" | has_figure=false; ac79d27 có hình (lop11-pick159.png), K-GEOIN7 đã gỡ |
| V2-4 | lop11-059 | 6 | 1 Đề nguyên văn | Nhẹ | Hai ý đánh số 1 (a, b) và 2, câu chữ đầy đủ | chèn "Hai bài: (1)… (2)…", viết lại câu, đổi ý 2 thành c |
| V2-5 | lop11-180 | 85 | 3 Đáp án | Nhẹ | Lời giải không tính d(BB', (ACC'A')) | answer chèn chú thích "(lời giải nguồn chỉ tính A'B')", ý b thiếu nửa sau |
| V2-6 | lop11c7-cdtnmchc-p8-vd5cho | 8 | 3 Đáp án | Nặng | Đề hỏi khối cầu ngoại tiếp C.MNP; đáp án C (9π/2) là của S.MNP. Với C.MNP: đường kính AC = 4, V = 32π/3, không có trong phương án. Lỗi của nguồn | đề và answer = C chép đúng nguồn, không gắn cờ |
| V2-7 | lop11c7-cdtnmchc-p8-vd5cho | 8 | 4 Phạm vi/nhãn | Nhẹ | Chuyên đề mặt cầu (nội dung lớp 12) | grade = 11; lop11c7-dvdc-p253-cau65 cùng kiểu gắn 12 |
| V2-8 | lop11c7-ttqhvg-p12-cau19 | 12 | 4 Phạm vi/nhãn | Nhẹ | Khoảng cách từ điểm đến mặt phẳng (nội dung lớp 11) | grade = 12 |
| V2-9 | lop11c7-cdmnmtmc-p233-c21tnh | 233 | 4 Phạm vi/nhãn | Nhẹ | Chuyên đề mặt cầu (nội dung lớp 12) | grade = 11 |
| V2-10 | lop11c7-cdmnmtmc-p352-c228chol | 352 | 4 Phạm vi/nhãn | Nhẹ | Chuyên đề mặt cầu (nội dung lớp 12) | grade = 11 |
| V2-11 | lop11c7-cdqhvgtk-p12-c12choh | 12 | 5 Hình | Nhẹ | Đề không có hình; hình nằm trong lời giải | has_figure=true, figure_file=null |
| V2-12 | lop11c7-cdqhvgtk-p514-c53tht | 514 | 5 Hình | Nhẹ | Đề không có hình; hình nằm trong lời giải | has_figure=true, figure_file=null |

### V2.7 Mẫu lỗi còn lặp và khuyến nghị

1. **Đáp án sai từ nguồn không được gắn cờ** (oxyz-081, lop11c7 vd5, oxyz-064, lop11-028): trước khi dùng làm mốc đo AI, cho giải độc lập toàn bộ đáp án rồi ghi `note` hoặc `answer = null`.
2. **lop11: K-GEOIN7 gỡ 50 hình "lấy từ lời giải"**, ít nhất 1 hình là hình của đề (lop11-122). Soát lại 49 hình còn lại (trong mẫu: lop11-205, 212, 230 gỡ đúng), ưu tiên đề có chữ "hình".
3. **lop11c7: `has_figure=true` mà không có tệp** ở 12/284 mục; đặt lại cờ hoặc cắt hình.
4. **Nhãn grade cho mặt cầu** chưa thống nhất (11 và 12): PO/QC lead chốt quy ước (hai lỗi nhẹ vòng này phụ thuộc quy ước).
5. Quan sát, không tính lỗi: nhiều đề tự luận lop11 rút gọn câu chữ (ví dụ lop11-123, 141, 161, 167, 189). Nếu yêu cầu nguyên văn từng chữ thì tỉ lệ đạt tiêu chí 1 của lop11 thấp hơn bảng trên. lop11c7-cdmnmtmc-p233-c21tnh: nguồn in phương án A và B cùng giá trị (a/√2 = √2a/2).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Soát 100 mục mẫu trên commit ac79d27 | (QC) Helen |
| v1.01 | 2026-12-25 | Thêm "Vòng 2": 80 mục mẫu mới + 7 mục lỗi cũ trên commit 37b9eaa (K-GEOIN10) | (QC) Helen |
