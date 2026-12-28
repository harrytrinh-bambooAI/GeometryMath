# REVIEW-AI10 · soát độc lập phần AI của đợt cu1

Phiên bản: v1.00 · 2026-12-28

- Thẻ: K-GEOSOL68 · (QC) Tiara. Đối tượng: `solutions/worklist/ai-cu1.out.jsonl` và `solutions/ai/cu-*.jsonl` tại commit e9331b0.
- Phạm vi: 25 đơn vị = 13 bắt buộc (BB) + 12 mẫu (M). Mẫu: 6 bài/ý Oxyz lấy hết (oxyz-003 d, 024 b, 026 a, 061 a, 017, 112) + 6 đơn vị `random.Random(68).sample` trong 28 ý đúng/sai và 2 bài cả bài còn lại.
- Cách làm: giải từ đề trước (sympy cho phần có số), rồi mới mở các bước AI. Hạn chế: khi lọc danh sách ý, tôi đã thấy nhãn Đ/S và đáp số của AI, nên bước tự giải không mù hoàn toàn.

## Tóm tắt

- Kết quả: khớp 25/25, lệch 0.
- Bước giải: đạt 24, nhẹ 1, nặng 0.
- Không thấy bước sai, nhảy cóc hay kiến thức ngoài sách giáo khoa trong 25 đơn vị. Không thấy AI dựa vào kết quả trung gian sai của tài liệu.
- Quét chữ trên toàn bộ 184 bước AI của đợt: không có câu nhắc "kho", "QC", "nguồn", "đáp án". Chỉ có 2 bước nói về cách gọi của đề (l11d3-10 a, t4-on6-ds2 a), chấp nhận được.
- Tệp vá `solutions/fix/REVIEW-AI10.jsonl`: 3 dòng (2 nặng thuộc đáp án của tài liệu / đề, 1 nhẹ thuộc AI). Chưa áp.

## Bảng 25 đơn vị

| # | nhóm | id | ý | QC tự giải | AI | khớp? | bước | ghi chú |
|---|---|---|---|---|---|---|---|---|
| 1 | BB | thithu-2025-thanhhoa2-p7-phaniicau2 | d | Đ (MA=6√10) | Đ | khớp | đạt | đáp án đề (Sai) sai; xem mục phân xử |
| 2 | BB | ck5-o33 | - | Có (IM=3=R, nằm trên biên) | Có, vì IM=3 | khớp | nhẹ | final nên gọn hoặc đủ vế IM≤R; s1 có nêu giả định đơn vị km |
| 3 | BB | oxyz-119 | - | m=2 | m=2 | khớp | đạt | đã kiểm hai mặt phẳng không trùng |
| 4 | BB | cd6-cd66-224 | b | √95/10 | √95/10 | khớp | đạt | ý a của tài liệu (√13/4, √15/4) đúng, AI không dựa vào |
| 5 | BB | lop11-165 | b | √95/10 | √95/10 | khớp | đạt | lời giải trùng từng chữ với cd6-cd66-224 b (cùng đề) |
| 6 | BB | lop11-056 | a | chứng minh được | chứng minh | khớp | đạt | ý b của tài liệu sai đáp số; AI ý a không dựa vào |
| 7 | BB | lop11-110 | c | 54,7°; 125,3° | 54,7°; 125,3° | khớp | đạt |  |
| 8 | BB | lop11-130 | c | chứng minh được | chứng minh | khớp | đạt | có nêu H≠B, K≠A nhờ tam giác nhọn |
| 9 | BB | l11d3-10 | a | Đ theo nghĩa đồng quy (đề dùng sai chữ "đường cao") | Đ | khớp | đạt | s4 nói rõ cách gọi chưa chuẩn; xem mục đề |
| 10 | BB | t4-on6-ds2 | a | Đ theo nghĩa đồng quy (đề dùng sai chữ "đường cao") | Đ | khớp | đạt | như l11d3-10 a |
| 11 | BB | lop11-290 | - | D (hình C suy biến, xem ghi chú) | D | khớp | đạt | s4 đúng theo định nghĩa phép chiếu song song; hình C dễ gây tranh cãi |
| 12 | BB | thithu-2025-quangninh-p2-phaniicau2 | c | Đ (min KB=2√2 > 1) | Đ | khớp | đạt | xét đoạn AB đúng với chữ "hành trình" |
| 13 | BB | thithu-2025-quangninh-p2-phaniicau2 | d | Đ | Đ | khớp | đạt | s4 nêu đúng: đường thẳng kéo quá B cắt cầu |
| 14 | M | oxyz-003 | d | Đ | Đ | khớp | đạt |  |
| 15 | M | oxyz-024 | b | Đ | Đ | khớp | đạt |  |
| 16 | M | oxyz-026 | a | Đ | Đ | khớp | đạt |  |
| 17 | M | oxyz-061 | a | Đ | Đ | khớp | đạt |  |
| 18 | M | oxyz-017 | - | D | D | khớp | đạt |  |
| 19 | M | oxyz-112 | - | C | C | khớp | đạt |  |
| 20 | M | thithu-2025-chuyenthaibinh-p4-phaniicau4 | c | S (A(940;420;12)) | S | khớp | đạt |  |
| 21 | M | thithu-2025-chuyenthaibinh-p4-phaniicau4 | d | S (≈22,1 phút) | S | khớp | đạt |  |
| 22 | M | lop11-278 | - | A (đúng 1 mặt phẳng) | A | khớp | đạt | có cả tồn tại và duy nhất |
| 23 | M | thithu3-74 | a | Đ | Đ | khớp | đạt | ý c, d của tài liệu kiểm lại: đúng |
| 24 | M | lop11c7-tt-p15-c30 | c | Đ | Đ | khớp | đạt |  |
| 25 | M | l11d12-41 | d | Đ | Đ | khớp | đạt |  |

## Phân xử thanhhoa2 ý d: AI đúng, đáp án đề sai

- d(I,(α)) = √2 nên đường tròn (C) có tâm H(−1;1;−3), bán kính √22. Hình chiếu của A là Q(8;−8;3), AQ = 2√2, HQ = 3√22.
- MA lớn nhất = √(8 + (4√22)²) = 6√10 ≈ 18,974. Lưới số trên đường tròn cho 18,97367.
- Lời giải in (trang 11–12 của PDF đề) viết QMmax = HQ + 2√6, tức lấy nhầm bán kính mặt cầu làm bán kính đường tròn, ra ≈ 19,18 và kết luận Sai. Bảng đáp án in ghi theo lỗi này.

## Phát hiện ngoài phần AI

- lop11-056 ý b: tài liệu và đáp án đề ghi 8a√2/33; đúng là 8a√22/33. Lúc soát, `solutions/source/cu-lop11.jsonl` trên đĩa vẫn ghi giá trị sai.

## Ghi chú về đề (chưa đưa vào tệp vá)

- l11d3-10 a và t4-on6-ds2 a: đề gọi các cạnh bên AA', BB', CC' là "đường cao" (cạnh bên = a/√3, chiều cao = a/2). Hiểu theo chữ thì mệnh đề không chuẩn; đáp án đề và AI chấm Đúng theo nội dung đồng quy. Có sửa chữ đề hay không là việc của PO.
- lop11-290: hình C (B, C, D thẳng hàng) là trường hợp suy biến. D sai rõ ràng hơn (hai cạnh cắt nhau đều nét đứt) và trùng đáp án đề.

## Chưa kiểm

- Các ý và bài AI của đợt cu1 nằm ngoài 25 đơn vị trên (máy đã so đáp án đề, người chưa soát bước).
- Lời giải của tài liệu trong các bài trộn: chỉ kiểm đáp số ở những chỗ ghi trong bảng và mục trên, không soát từng bước.
- Với lop11-056 ý b, chỉ đối chiếu chữ thô từ PDF, chưa xem ảnh trang.

## Lịch sử

- v1.00 · 2026-12-28 · (QC) Tiara · bản đầu (K-GEOSOL68).
