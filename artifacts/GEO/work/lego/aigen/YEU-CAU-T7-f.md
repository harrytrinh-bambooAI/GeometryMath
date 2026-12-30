# Yêu cầu và đáp án chuẩn lô T7 f, H515–H616 (K-GEOSOL298)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-f.jsonl` (102 dòng), `CHUAN-T7-f.jsonl` (102 dòng). Luật viết: `YEU-CAU.md` v1.01.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-f.jsonl H515 H616`

`số yêu cầu 102 · kiểu gõ {'du_dau': 60, 'viet_tat': 27, 'khong_dau': 15} · trùng liền dài nhất 11 chữ · lỗi 0`

## Đáp án chuẩn: giữ 102 · sửa 0 · bỏ 0
- Cả 102 bài giải lại từ đề trước, rồi mới mở đáp án tài liệu. Đáp số (Đ/S: từng ý) trùng 101 bài ngay lần đầu; H589 ý d lúc đầu ra khác (xem dưới).
- 42 bài có số được tính lại thêm bằng script (khoảng cách, góc, giao điểm, cực trị quét số): lệch 0. Script để ngoài repo, không commit. Các bài còn lại là thay số trực tiếp, tính tay.
- Không phải soát mù.

| Mã | Trạng thái | Chỗ người soát nên xem |
|---|---|---|
| H589 | giữ (ý d Đúng) | Đề không nói rõ "khoảng cách lớn nhất" đo theo phương nào. Theo phương u = (1;0;1) từ một điểm của (P): (d(I,P) + R)/sin 45° = 3√2, khớp tài liệu. Nếu hiểu người bắn đứng ở điểm của ý c, (3;0;0): √21 + 1, ý d thành Sai. Yêu cầu đã ghi rõ theo phương u |

## Bổ sung hoặc bớt trong yêu cầu
| Mã | Vấn đề đề gốc | Đã làm |
|---|---|---|
| H550 | Ý d gọi "M" mà ý c đặt M(3;−2;1) là khẳng định sai (M thật (3;−2;0)) | Ý d ghi "đi qua giao điểm của d với (Oxy)" |
| H580 | Không nói mặt đất song song mặt bàn | Thêm "mặt đất song song mặt bàn" |
| H584 | Không nói chiều chuyển động | Thêm "hướng về phía mặt phẳng" |
| H589 | Ý d thiếu phương đo | Thêm "theo phương u, từ một chỗ đứng trên (P)" (có gợi ý nhẹ cách tính) |
| H593 | "Cường độ âm chuẩn tại điểm I ... là tâm" viết hỏng | Viết lại: nguồn phát tại tâm I, bán kính 10 m |

## Bài gần trùng trong lô (vẫn giữ)
Cùng dạng, khác số liệu; không thấy cặp nào trùng cả số lẫn câu hỏi.
- Viết phương trình đường thẳng qua điểm, biết chỉ phương: H525, H529, H530, H534, H539.
- Đường thẳng qua điểm, vuông góc mặt phẳng: H522, H536, H540, H541.
- Điểm thuộc đường thẳng: H544, H545, H548, H549, H552. Vectơ chỉ phương: H546, H551, H553.
- Khoảng cách tới mặt phẳng toạ độ: H590, H594.
- Đường kính / tâm / bán kính mặt cầu: H603, H604, H606; H608, H612, H614; H615, H616.
- Hai vật bay, cùng cách đặt trục nam / đông / cao: H561, H598.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 102 yêu cầu, 102 đáp án chuẩn | (QC) Dillian |
