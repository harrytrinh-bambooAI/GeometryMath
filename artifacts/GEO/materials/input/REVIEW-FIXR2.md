# Soát 33 dòng sửa bước đã áp (stepfix-r2) — K-GEOSOL54 · (QC) Tiara

Phiên bản: v1.00 · 2026-12-28

- Nguồn: `worklist/stepfix-r2.jsonl`, `fix/APPLIED-r2.jsonl`, `ai/b5–b8, redo1` (trước: `8ba96f7~1`), README v1.04.
- Tổng: **30 đạt · 2 chưa đủ · 0 sửa sai · 1 từ chối hợp lí** (33/33); 28 bài đổi.
- Tệp vá: `solutions/fix/REVIEW-FIXR2.jsonl`, 5 dòng, đều mức nhẹ, chưa áp.

## Bảng 33 dòng

| # | id | target | yêu cầu | đã làm | kết luận | phép kiểm |
|---|---|---|---|---|---|---|
| 1 | l11d7-5 | /s3 | loại B, C, D bằng hình học lớp 11 | s3 dùng góc 45°, 54,7°, mặt song song | đạt | tan COC′ = √2; khớp 4 phương án |
| 2 | l11d4-216 | /s3 | dựng R, không nêu suông tỉ số | s3 dựng E, F; s4 mới, Ta-lét | đạt | tính lại: AN = AC/6, B′R = B′C′/4 |
| 3 | l11d8-38 | /s4 | loại A, B, D không dùng pháp tuyến | s4 dùng góc BAD, SKA, ASK | đạt | hình thoi 60°, SA = 3: SKA = 60°, ASK = 30° |
| 4 | l11d7-12 | /s3 | không suy "không vuông" từ việc không cho | s3 "không khẳng định được", có ví dụ SAB đều | đạt | logic; đáp số 2 |
| 5 | oxd3-6 | d/s4 | bỏ chuyện "kho" ở d/s4 và note | d/s4 viết lại; bỏ cụm ở note | đạt | đọc đề; note còn câu nội bộ khác (xem mục riêng) |
| 6 | oxd3-8 | d/s1 | giải thích vì sao bỏ vị trí (3;0;0) | thêm đầu d/s1 | đạt | (P)∩Ox = (3;0;0), d = √66/2 > R = 1 |
| 7 | oxd5-132 | /s4 | giữ đề ABDC, không tự đổi đề | s3 kiểm trung điểm, s4 thử 4 phương án | đạt | D = (3;−1;3); 4 vectơ CD đúng |
| 8 | oxd5-151 | /result | bỏ "gần nhất là √3" | result.text và s4 nêu C = 3 gần nhất | đạt | ∣3,46−3∣ = 0,46 nhỏ nhất |
| 9 | l11d3-18 | a/s4 | thay Menelaus, nêu I ngoài đoạn BN | a/s4 dùng NT ∥ SB, đường trung bình | chưa đủ | NT = MB/2 đúng; câu lập luận lấy "N thuộc IB" làm tiền đề |
| 10 | l11d3-18 | c/s4 | thay Menelaus, nêu P thuộc SC | c/s4 dùng OQ ∥ AP | đạt | S, P, Q, C: SP = PQ = QC |
| 11 | l11d3-20 | d/s3 | bỏ bước kiểm toạ độ | d/s3 thành kết luận; ví dụ sang check.note | đạt | đọc lại lập luận s1, s2 |
| 12 | l11d3-21 | c/s2 | bỏ toạ vị tâm, lập luận hình học | c/s2 và d/s2 viết lại | đạt | E ngoài đoạn BC nên Q ≠ D, R ≠ C |
| 13 | l11d4-45 | /s1 | ghi đúng đề in, nêu cách hiểu | s1 và note | đạt | đối chiếu stem trong items |
| 14 | l11d4-45 | /s3 | bỏ công thức hình chiếu | s3 dựng góc ATN, s4 tính | đạt | AN² = 8NT² ra h² = 3x²/5 |
| 15 | l11d4-44 | flag | gắn cờ, nêu cách hiểu 2a² | cờ de-mau-thuan, note, s1 | đạt | đọc đề, flag |
| 16 | oxd5-95 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | M(7/3;1;8/3); gần nhất A |
| 17 | oxd5-96 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | G(7/2;−2;7/2); gần nhất A |
| 18 | oxd5-51 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 11,017; gần nhất B |
| 19 | oxd5-65 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 6√3; gần nhất A |
| 20 | oxd5-53 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 152,75; gần nhất C (về dạng) |
| 21 | oxd5-32 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 144; gần nhất B |
| 22 | oxd5-132 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | D(3;−1;3); gần nhất B |
| 23 | oxd5-151 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 2√3; gần nhất C |
| 24 | oxd5-134 | note | bỏ note ngoặc nhọn | bỏ trường note | đạt | grep bước và note |
| 25 | l11d7-55 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | a√6/3; gần nhất D |
| 26 | oxd5-68 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | √3; gần nhất C |
| 27 | oxd5-71 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 23; gần nhất C và D |
| 28 | oxd5-72 | final | final/result.value null theo README v1.04 | null, bước cuối + note nói rõ | đạt | 5,22 (A ≡ B); gần nhất không áp dụng |
| 29 | l11d5-37 | final | final ghi "8; 4" | không sửa, giữ 8; 8 và 4 có ở result.text, note | từ chối hợp lí | check_final báo lỗi với "8; 4" và "8 và 4" |
| 30 | oxd5-69 | /s4 | nêu đủ điểm thấp nhất theo hai đường chéo | s4 nêu 4 điểm | chưa đủ | 4 điểm đúng; s3 vẫn chỉ nêu một đường chéo |
| 31 | oxd5-74 | /s1 | đổi tên chim C, cá A | s1, s2 | đạt | render PDF trang 17: chim C, cá A |
| 32 | l11d4-9 | flag | cờ nhieu-dap-an, cách hiểu thành bước | cờ, s5, note | đạt | đúng thứ tự: 1 phương; tuỳ thứ tự: 3 |
| 33 | oxd5-0 | flag | cờ nhieu-dap-an, 71°/109° | cờ, s6, note | đạt | 180° − 70,53° = 109,47° |

## 12 bài về null (QC tự tính)

| id | QC tính ra | phương án đúng | note đủ | cờ · confidence |
|---|---|---|---|---|
| oxd5-95 | M(7/3;1;8/3) | không | đủ (gần A) | de-mau-thuan · 0,55 |
| oxd5-96 | G(7/2;−2;7/2) | không | đủ (gần A) | de-mau-thuan · 0,55 |
| oxd5-132 | D(3;−1;3) | không | đủ (gần B) | de-mau-thuan · 0,5 |
| oxd5-151 | 2√3 ≈ 3,46 | không | đủ (gần C) | de-mau-thuan · 0,45 |
| oxd5-51 | 11,017 (làm tròn 11) | không (10; 12; 9; 14) | đủ (gần B) | de-mau-thuan · 0,3 |
| oxd5-65 | 6√3 ≈ 10,39 | không | đủ (gần A) | de-mau-thuan · 0,4 |
| oxd5-53 | 100√(7/3) ≈ 152,75 | không | đủ (gần về dạng C; về giá trị mọi phương án đều xa) | de-mau-thuan · 0,55 |
| oxd5-32 | 144 J | không | đủ (gần B) | de-mau-thuan · 0,4 |
| oxd5-68 | √3 (đề tự mâu thuẫn) | không | đủ (gần C) | de-mau-thuan · 0,2 |
| oxd5-71 | m+n+p = 23 | không (20; 26; 21; 25) | đủ (C, D cùng lệch 2) | de-mau-thuan · 0,2 |
| oxd5-72 | 5,22 m | A và B trùng nhau, không phân định được | đủ | nhieu-dap-an · 0,8 |
| l11d7-55 | a√6/3 | không | đủ (gần D) | de-mau-thuan · 0,3 |

- Cả 12: `final` và `result.value` null, cờ đúng, bước cuối nói rõ; không còn câu tự đổi đề hay "chọn" một phương án.
- `confidence` giữ số cũ (0,2–0,8), đúng README (dưới 0,7 có cờ). Nhận xét: số này vốn đo độ tin vào chữ đã chọn, nay không còn chữ; README chưa định nghĩa cho bài null, nên không ghi thành lỗi.

## Thay đổi ngoài yêu cầu

| id | thay đổi | kết luận |
|---|---|---|
| l11d4-216 | thêm s4 | đúng, cần; sid liên tục |
| l11d3-21 | viết lại d/s2 | đúng, cần (bước cũ dựa vào ví dụ số đã bỏ) |
| l11d4-45 | thêm nội dung s4 đi kèm s3 | đúng; (1), (2), s5, s6 còn khớp |
| oxd5-132 | viết lại s3 | đúng, cần |
| oxd5-74 | đổi tên ở s2 | đúng, cần |
| l11d4-44 | câu đầu s1 | đúng |
| l11d7-5, l11d8-38, l11d3-20, oxd5-132, oxd5-68 | `check.note` | đúng số |

- Không bài nào mất bước, trùng hay nhảy sid.

## Chuyện nội bộ còn sót (3 chỗ, trong `note`; các bước không có)

| id | chỗ | nguyên văn |
|---|---|---|
| oxd3-6 | note | "(đã tự kiểm bằng máy)" · "final null" · "Tham khảo cho người soát:" · "Giải lại trên đề đã vá 28/12/2026" |
| oxd3-8 | note | "Giải lại trên đề đã vá 28/12/2026" |
| l11d7-12 | note | "Không có tệp hình. Đề chữ không cho góc SAB; nếu hình vẽ tam giác SAB vuông tại A …" |

## Dòng từ chối (l11d5-37)

- Hợp lí: `check_final` báo lỗi với "8; 4" và "8 và 4"; `result.text` và `note` nêu đủ 8 (BB′) và 4 (A′D).
- Cách ghi tốt hơn (cần PO / người giữ README quyết): `final` và `result.value` null, cờ `nhieu-dap-an`; script đã cho phép, README v1.04 mới nói cho trắc nghiệm. Tránh máy so hiểu 8 là đáp án đủ.
- Câu "Ô trả lời ngắn chỉ nhận một số" ở s5 và note là mô tả định dạng, chưa tính là chuyện nội bộ.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu: 33/33 kết luận | (QC) Tiara |
