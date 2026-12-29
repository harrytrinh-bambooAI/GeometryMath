# Yêu cầu bằng lời cho G001–G061 của bộ T6 (K-GEOSOL283)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T6-a.jsonl` (61 dòng, lập từ `BENCH-T6.jsonl`, luật viết theo `YEU-CAU.md` v1.01). Kiểu gõ: 37 đủ dấu, 15 viết tắt, 9 không dấu.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T6.jsonl YEU-CAU-T6-a.jsonl G001 G061`

Kết quả: `số yêu cầu 61 · trùng liền dài nhất 7 chữ · lỗi 0` (thoát 0).

Đáp án tài liệu đã tính lại (bằng máy với các bài có số; bài đọc hệ số / chiếu toạ độ kiểm bằng điều kiện cùng phương hoặc công thức).

## Bài tài liệu sai / có vấn đề (không sửa bộ bài)
| Mã | Vấn đề | Phép tính | Trong yêu cầu |
|---|---|---|---|
| G001 | **Đáp án thiếu**: ý b hỏi hai khoảng cách, tài liệu chỉ cho 6√13·a/13 (A'B' đến (C'D'AB)); thiếu BB' đến (ACC'A') = 3√10·a/10 | d(B, AC) = AB·AD/AC = 3a/√10 | Giữ đủ hai câu hỏi; chấm phải cộng 3√10·a/10 |
| G004 | Hai phương án A (a/√2) và B (√2a/2) bằng nhau: hai đáp án đúng (tài liệu ghi B) | a/√2 = √2a/2 | Chỉ hỏi bán kính; chấm theo giá trị √2a/2 |

## Đáp số không duy nhất (chấp nhận mọi đáp án tương đương)
- Một vectơ chỉ phương (mọi vectơ cùng phương, khác 0): G023 G025 G026 G027 G029 G030 G031 G032 G036 G037 G038 G039 G040. Riêng G039 tài liệu chọn (−1; 0; −2), (1; 0; 2) cũng đúng.
- Một điểm thuộc đường thẳng (mọi điểm thoả phương trình): G033 G035.
- G015 (vectơ cùng hướng với u = AD): AD, BC, A'D', B'C' đều đúng; tài liệu chọn A'D'.

## Chỗ phải bổ sung hoặc bớt
| Mã | Thay đổi |
|---|---|
| G008 | Nói rõ E, F, G, H nằm trên A, B, C, D (quy ước tên hình hộp) |
| G012 G016 G019 G020 | Nêu đủ bốn đẳng thức / mệnh đề, đảo thứ tự, không chữ cái |
| G024 G028 G043 G050 G054 | Đúng sai: đủ bốn ý, đảo thứ tự nên chữ a–d **không khớp** thứ tự đáp án tài liệu; chấm theo nội dung ý |
| G043 | Ý gặp nhau của xe máy và ô tô: giữ nguyên, chỉ diễn đạt lại |

## Bài gần trùng trong lô
| Nhóm | Mức |
|---|---|
| G036 – G040 | **Trùng hoàn toàn** dữ kiện và đáp số (x = 2 − t, y = 1 + 2t, z = 3 + t) |
| G016 – G020 | Cùng hình, cùng đẳng thức đúng SA + SC = SB + SD |
| G025 – G035 | Cùng đường thẳng, chỉ khác z + 1 / z + 5 (một bài hỏi VTCP, một bài hỏi điểm) |
| G042 – G047 – G055; G041 – G053 – G056; G048 | Cùng dạng chiếu điểm lên trục / mặt toạ độ, chỉ khác số |
| G023 – G032 | Cùng dạng VTCP của đường vuông góc mặt phẳng |

## Giới hạn
Giải thử không phải soát mù: người viết đã đọc đáp án.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 61 yêu cầu G001–G061, kiểm lại đáp án | (QC) Tiara |
