# REVIEW-AI11 · soát độc lập đợt AI cu2

Phiên bản: v1.00 · 2026-12-28

- Thẻ: K-GEOSOL76 · (QC) Helen. Đối tượng: commit 91b375e (`solutions/ai/cu-lop11.jsonl`, `solutions/source/cu-*.jsonl`, `solutions/worklist/ai-cu2*.jsonl`).
- 45 đơn vị: A = 3 bài AI soạn cả; B = 14 ý tài liệu bỏ trống; skip = 6 dòng `kind: skip` (brief ghi 5 bài; oxyz-042 a và lop11-110 b nằm trong bài có ý khác được chèn); mục 3 = 5 bài cần soát còn lại (l11d3-7 c và t4-on3-ds2 c đã nằm trong B); mẫu = 17 bài trong 26 bài `bo-sung` còn lại, `random.Random(76).sample` trên danh sách id xếp tăng.
- Cách làm: đọc đề (ẩn trường đáp án), tự giải, rồi mới mở lời giải; sympy cho bài viên bi và cực trị thể tích, còn lại giải tay; xem hình / trang gốc của lop11-257, l11d6-89, binhphuoc2.
- Không mù hoàn toàn: khi đọc danh sách đợt đã thấy cột `src` (khop / lech) và `note`; brief đã nói AI ra C ở l11d6-89; đã thấy đáp án items của lop11-119.
- Cột "bước": đạt / nhẹ (đọc được, có vết gợn) / nặng (học sinh nhận kết quả sai, hoặc ý đó không còn lập luận đúng nào). Chấm theo cái học sinh thấy, gồm cả bước tài liệu.

## Tóm tắt

| nhóm | đơn vị | khớp | lệch | đạt | nhẹ | nặng |
|---|---|---|---|---|---|---|
| A | 3 | 3 | 0 | 3 | 0 | 0 |
| B | 14 | 14 | 0 | 14 | 0 | 0 |
| skip | 6 | 4 | 2 | 2 | 0 | 4 |
| mục 3 | 5 | 5 | 0 | 4 | 1 | 0 |
| mẫu | 17 | 17 | 0 | 15 | 2 | 0 |
| Tổng | 45 | 43 | 2 | 38 | 3 | 4 |

- Bước do AI viết: không thấy bước sai toán, nhảy cóc, hay kiến thức ngoài sách giáo khoa trong 45 đơn vị. Cả 4 đơn vị nặng đều do chữ / đáp án của tài liệu, ở những chỗ AI chủ ý không chèn.
- Quét chữ 190 bước AI của các bài trong đợt: không có câu nhắc "kho", "bản đề", "QC", "tài liệu", "nguồn", "đáp án" (các lần khớp đều là chữ "khoảng").
- Tệp vá `solutions/fix/REVIEW-AI11.jsonl`: 9 dòng (nang 1, vua 3, nhe 5). Chưa áp.
- `check_solutions.py` sau khi soát (cây làm việc lúc đó): 3.465 dòng, lỗi 0, lệch 0.
- Trong lúc soát, commit c1e2765 (K-GEOSOL75) đã rút oxyz-042 và sửa mảnh lặp ở l11d3-11; bảng chấm theo 91b375e.

## Bảng 45 đơn vị

| # | nhóm | id | ý | QC tự giải | trong lời giải | khớp? | bước | ghi chú |
|---|---|---|---|---|---|---|---|---|
| 1 | A | lop11-119 | a, b | a) HA, HB, HC; b) chứng minh được | HA, HB, HC; chứng minh | khớp | đạt | có xét H trùng đỉnh. Đáp án trong items vẫn ghi AD, BE, CF (vá) |
| 2 | A | lop11-125 | a, b | chứng minh được | chứng minh | khớp | đạt |  |
| 3 | A | lop11-235 | - | chứng minh được | chứng minh | khớp | đạt |  |
| 4 | B | cd6-bgss52-213 | b | đồng quy hoặc song song | như cột trái | khớp | đạt | đủ hai trường hợp |
| 5 | B | l11d3-11 | c | Đ | Đ | khớp | đạt | ý b, d của tài liệu có lỗi gõ (vá mức nhẹ) |
| 6 | B | t4-on8-ds2 | c | Đ | Đ | khớp | đạt | ý b của tài liệu ghi AD=CO=SO (vá mức nhẹ) |
| 7 | B | l11d3-63 | a | Đ | Đ | khớp | đạt | ý b, c, d của tài liệu kiểm lại: đúng |
| 8 | B | l11d3-7 | c | S (a=6, b=2) | S | khớp | đạt | cần soát: xem phân xử |
| 9 | B | l11d3-7 | d | S (2a−3b²=0) | S | khớp | đạt |  |
| 10 | B | t4-on3-ds2 | c | S (a=6, b=2) | S | khớp | đạt | cần soát: xem phân xử |
| 11 | B | t4-on3-ds2 | d | S | S | khớp | đạt |  |
| 12 | B | l11d6-58 | d | Đ (V=a³√3) | Đ | khớp | đạt | HI = a/2 khớp bước tài liệu ở ý b |
| 13 | B | oxyz-042 | b | 2/3 | 2/3 | khớp | đạt | tại 91b375e đứng cạnh ý a sai; bài đã rút ở c1e2765 |
| 14 | B | t4-on2-ds2 | d | Đ | Đ | khớp | đạt | lặp một ý tài liệu đã nói ở ý b, chấp nhận |
| 15 | B | t4-on9-ds2 | a | Đ | Đ | khớp | đạt |  |
| 16 | B | t4-on9-ds2 | b | Đ | Đ | khớp | đạt |  |
| 17 | B | t4-on9-ds2 | c | Đ | Đ | khớp | đạt |  |
| 18 | skip | oxyz-042 | a | IG = √26/6; G(0;2/3;1/3) | G(1/6;0;1/2), không có IG | lệch | nặng | lỗi của tài liệu; AI không chèn. Đã rút ở c1e2765, không vá thêm |
| 19 | skip | l11d14-5 | - | C (tỉ số 4) | C | khớp | nặng | bước duy nhất dùng công thức thể tích cho diện tích (vá) |
| 20 | skip | l11d6-89 | - | C (2 khẳng định: b, c) | B (3) | lệch | nặng | AI đúng, tài liệu và đáp án kho sai (vá) |
| 21 | skip | lop11-080 | a, b | chứng minh được | chứng minh | khớp | đạt | không chèn là đúng |
| 22 | skip | lop11-110 | b | chứng minh được | kết luận đúng, lập luận vô nghĩa | khớp | nặng | không còn lập luận đúng nào cho ý b (vá) |
| 23 | skip | lop11-276 | - | D | D | khớp | đạt | không chèn là đúng |
| 24 | mục 3 | lop11-257 | - | cả ba hình | cả ba hình | khớp | đạt | đã xem hình; ba bước AI khớp nét liền / đứt |
| 25 | mục 3 | l11d5-98 | - | A | A | khớp | đạt |  |
| 26 | mục 3 | thithu-2025-gialai10-p5-phaniiicau6 | - | 1,84 (r≈0,76) | 1,84 | khớp | đạt | xem phân xử |
| 27 | mục 3 | l11d12-14 | - | A (tam giác EFK) | A | khớp | đạt | s5 nhắc lại s4, không sai |
| 28 | mục 3 | ck5-t2 | - | D (V/4) | D | khớp | nhẹ | đề còn chữ x thừa sau 1/2, học sinh vẫn thấy (vá) |
| 29 | mẫu | lop11-135 | a, b, c | song song; cắt; chéo | như cột trái | khớp | đạt |  |
| 30 | mẫu | lop11c7-knttvcs-p112-cau2 | - | 45° | 45° | khớp | đạt | s3 nói lại lí do sau bước tài liệu, chấp nhận |
| 31 | mẫu | lop11-138 | a, b | đường qua S ∥ AB; hình thang | như cột trái | khớp | đạt |  |
| 32 | mẫu | lop11-008 | a, b | a³√14/2; chứng minh được | a³√14/2; chứng minh | khớp | nhẹ | bước tài liệu ghi AI ⊥ đáy, ngược với bước AI A'I ngay trên (vá) |
| 33 | mẫu | lop11-024 | a, b | chứng minh được; 2a√5/5 | 2a√5/5 | khớp | đạt |  |
| 34 | mẫu | ck5-t1 | - | C (V/4) | C | khớp | đạt |  |
| 35 | mẫu | lop11-149 | a, b | đường qua S ∥ AB; hình thang | như cột trái | khớp | đạt |  |
| 36 | mẫu | lop11-009 | a, b | a³√34/2; chứng minh được | a³√34/2; chứng minh | khớp | nhẹ | bước tài liệu ghi h=√34/2 (thiếu a) ngay sau bước AI (vá) |
| 37 | mẫu | thithu-2025-binhphuoc2-p3-phaniicau4 | a, b | Đ, S (c Đ, d Đ theo hình) | Đ, S, Đ, Đ | khớp | đạt | đã xem hình; ý d đề thiếu đoạn H đến M, bước AI tự nối |
| 38 | mẫu | t4-ct2-c5 | - | D | D | khớp | đạt |  |
| 39 | mẫu | thithu-2025-haiduong-p1-phanicau1 | - | C | C | khớp | đạt |  |
| 40 | mẫu | t4-on10-ds2 | b, c, d | Đ, Đ, Đ (a: S) | S, Đ, Đ, Đ | khớp | đạt |  |
| 41 | mẫu | l11d6-90 | - | D | D | khớp | đạt | bước AI lấp đúng chỗ tài liệu bỏ qua |
| 42 | mẫu | t4-on9-ds2 | d | S (d=cạnh đáy) | S | khớp | đạt |  |
| 43 | mẫu | l12d4-59 | - | C (60) | C | khớp | đạt |  |
| 44 | mẫu | l11d8-63 | - | A | A | khớp | đạt |  |
| 45 | mẫu | t4-on3-tn3 | - | B | B | khớp | đạt |  |

## Phân xử nhóm không chèn và bài cần soát

- l11d6-89: **AI đúng (C)**, tài liệu và đáp án kho (B) sai. Đề nghị đổi đáp án kho.
- l11d14-5: đáp án C đúng, lập luận tài liệu sai. Không chèn vì sợ mâu thuẫn làm học sinh chỉ còn thấy dòng sai; đề nghị chèn bước đúng. Phiên chính đã gỡ cờ nghi đáp án: đồng ý.
- oxyz-042 a: AI đúng (√26/6), tài liệu sai trọng tâm. Đã rút, chờ soạn lại.
- lop11-110 b: kết luận đúng, lập luận tài liệu vô nghĩa; đề nghị chèn chứng minh đúng.
- lop11-080, lop11-276: không chèn là hợp lí.
- l11d3-7 c, t4-on3-ds2 c: giữ **Sai**. a=6, b=2 là dạng gọn nhất, khớp đáp án đề; bước s1 đã nói rõ quy ước. Đề không buộc dạng gọn nên còn mơ hồ (a=24, b=4 cho Đúng): nên ghi note, không đổi đáp án.
- lop11-257: giữ "cả ba hình"; đã đối hình.
- l11d5-98: giữ A.
- gialai10 câu 6: giữ **1,84**. Đề yêu cầu làm tròn bán kính đến hàng phần trăm; r=0,76 cho 1,8388. Không làm tròn r cho 1,83.
- l11d12-14: giữ A.
- ck5-t2: giữ D; x trong đề là chữ thừa.

## Phần chưa kiểm

- 9 bài `bo-sung` không rơi vào mẫu (trong 26 bài còn lại sau mục 3).
- Không chạy app để xem thứ tự hiển thị thật; "thứ tự hiển thị" lấy theo thứ tự bước trong tệp. Chưa xác định app có hiện đáp án trong items hay không (ảnh hưởng mức của dòng vá lop11-119).
- Không soát lại các ý của đợt trước nằm cùng bài, trừ khi cần đọc nối mạch.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu | (QC) Helen |
