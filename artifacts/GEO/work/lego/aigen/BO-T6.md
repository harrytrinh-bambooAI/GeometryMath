# Bộ T6: thêm bài thật cho 14 dạng mà T4 quá ít bài
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL282 · không gọi AI

## 1. Tóm tắt
- **T6: 122 bài** (G001–G122). Mục tiêu mỗi dạng T4 + T6 = 20 bài.
- **Đủ 20 bài: 5 dạng** (O.DT.VTCP, O.HC-DX, O.MP.VTPT, O.MC.PT, O.VEC.TVH). **Chưa đủ, đã lấy hết bài kho đạt luật: 9 dạng** (mục 3).
- **Cả 122 bài có lời giải do AI viết** (`loi_giai_tu` = ai; 0 bài lời giải tài liệu). Bài lời giải tài liệu của 14 dạng này đã nằm ở bộ khác hoặc không đạt điều kiện khác.
- Đáp án là của tài liệu, không bị sửa, không mang cờ, lời giải kho khớp đáp án ở mọi ý (theo `answerMatch` kho đã ghi). **Chưa ai đọc từng bước lời giải AI**; không dùng các bước ấy làm chuẩn khi chưa đọc.
- Loại câu: TN 97, TLN 15, DS 9, TL 1. Đúng / sai và tự luận quá ít để báo số riêng.
- Nhãn còn ngờ (`nhan_ngo`): G097, G098, G099, G100, G101, G104, G106. Chương trình lớp 12 cũ: 4 bài.

## 2. Luật và cách lập
- Theo `lap_t4.py`, nới đúng một điều: lời giải trong kho được do AI viết (hoàn toàn hay một phần). Loại thêm bài có `aiChangedAnswer` (đáp án bị AI đổi).
- Tự luận: máy không so được lời giải AI với tài liệu, nên vẫn đòi kết quả từng ý là của tài liệu như T4.
- Không lấy bài đã ở BENCH-100, BENCH-T3, T4C, T4, bốn câu mẫu.
- **Bài gần trùng** (với các bộ trên hoặc nhau trong T6) bị bỏ khi có một trong: cùng khoá chữ; cụm 5 từ giống từ 0,8 (luật T4); cụm 3 từ giữ số giống từ 0,5; chung từ 3 điểm cùng toạ độ; chung một phương trình.
- Câu cùng khuôn nhưng khác số (ví dụ "mặt cầu tâm I bán kính R") không tính là trùng: dữ kiện và đáp án khác.
- Thứ tự: dạng khan chọn trước; trong dạng như `lap_t4.py`, hạt giống `geo-bench-t6-v1`, vân tay kho `e4061557dfbfe194`.
- Tệp: `lap_t6.py` (`--check`, `--do`, `selftest`), `BENCH-T6.jsonl` (cột như T4 thêm `loi_giai_tu`), `PHIEU-T6.jsonl`. `YEU-CAU-T6.jsonl`, `CHUAN-T6.jsonl` chưa có.

## 3. Từng dạng
"T4", "T6" đếm bài được chọn cho dạng; "có mặt" tính cả bài chọn cho dạng khác nhưng có ý thuộc dạng này. "Trong kho" = "đã ở bộ khác" + "không đạt" + "gần trùng" + "lấy cho dạng khác" + T6 + số còn dư khi dạng đã đủ 20.

| Dạng | Trong kho | Đã ở bộ khác | Không đạt điều kiện | Gần trùng | Đã lấy cho dạng khác | T4 | T6 | Tổng | Có mặt T4+T6 | Loại câu T6 | Lời giải T6 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C.VEC.LUC | 19 | 4 | 15 | 0 | 0 | 1 | 0 | 1 | 1 | — | — |
| O.VEC | 3 | 2 | 0 | 0 | 0 | 1 | 1 | 2 | 2 | TN 1 | ai 1 |
| C.VEC | 45 | 4 | 19 | 5 | 0 | 2 | 17 | 19 | 19 | TLN 1, TN 16 | ai 17 |
| O.DT.VTCP | 67 | 4 | 10 | 2 | 2 | 2 | 18 | 20 | 22 | DS 2, TLN 1, TN 15 | ai 18 |
| O.VEC.TCH | 27 | 2 | 10 | 1 | 0 | 2 | 14 | 16 | 16 | DS 2, TN 12 | ai 14 |
| C.KC.DT-SS | 7 | 5 | 1 | 0 | 0 | 4 | 1 | 5 | 5 | TL 1 | ai 1 |
| O.HC-DX | 52 | 8 | 21 | 1 | 1 | 4 | 16 | 20 | 22 | DS 3, TLN 3, TN 10 | ai 16 |
| O.MP.VTPT | 63 | 7 | 11 | 4 | 2 | 4 | 16 | 20 | 23 | DS 1, TN 15 | ai 16 |
| C.MC.NOI | 5 | 0 | 1 | 0 | 0 | 0 | 4 | 4 | 4 | TLN 1, TN 3 | ai 4 |
| C.VT.THUA-NHAN | 4 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| O.MC | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | — | — |
| O.VEC.LUC | 24 | 0 | 12 | 1 | 0 | 0 | 11 | 11 | 11 | TLN 1, TN 10 | ai 11 |
| O.MC.PT | 85 | 16 | 15 | 1 | 1 | 8 | 12 | 20 | 23 | DS 1, TLN 2, TN 9 | ai 12 |
| O.VEC.TVH | 87 | 15 | 30 | 2 | 1 | 8 | 12 | 20 | 24 | TLN 6, TN 6 | ai 12 |

**Chưa đủ 20 (T4 + T6):** C.VEC 19, O.VEC.TCH 16, O.VEC.LUC 11, C.KC.DT-SS 5, C.MC.NOI 4, O.VEC 2, C.VEC.LUC 1, C.VT.THUA-NHAN 0, O.MC 0.
- C.VEC.LUC: 15 bài còn lại cần hình (6) hoặc thiếu nhãn (9).
- C.VT.THUA-NHAN: cả 4 bài không đạt, đầu tiên ở thiếu nhãn. O.MC: bài duy nhất cần hình. Hai dạng này vẫn không đo được.
- C.VEC thiếu 1: còn 5 bài gần trùng, không lấy cho đủ số.

## 4. Vì sao bài bị loại
Chỉ tính bài chưa ở bộ khác. Đề nghị không nới thêm; muốn nới thì "cần hình" và "thiếu nhãn" là hai chỗ mở được nhiều bài nhất.

| Dạng | Điều kiện loại (mỗi bài tính một lần, ở điều kiện đầu tiên không đạt) | Trong đó chỉ vướng đúng điều ấy |
|---|---|---|
| C.VEC.LUC | cần hình 6, thiếu nhãn 9 | cần hình 6, thiếu nhãn 6 |
| O.VEC | — | — |
| C.VEC | cần hình 17, không có đáp án của tài liệu 2 | cần hình 17, không có đáp án của tài liệu 2 |
| O.DT.VTCP | không có đáp án của tài liệu 3, mang cờ 1, đáp án bị sửa 6 | không có đáp án của tài liệu 3, mang cờ 1, đáp án bị sửa 1 |
| O.VEC.TCH | cần hình 3, không có đáp án của tài liệu 4, không qua check_cau 1, mang cờ 1, đáp án bị sửa 1 | cần hình 3, không có đáp án của tài liệu 3, không qua check_cau 1 |
| C.KC.DT-SS | cần hình 1 | cần hình 1 |
| O.HC-DX | không có đáp án của tài liệu 19, mang cờ 1, đáp án bị sửa 1 | không có đáp án của tài liệu 18, mang cờ 1, đáp án bị sửa 1 |
| O.MP.VTPT | cần hình 4, không có đáp án của tài liệu 4, mang cờ 1, đáp án bị sửa 2 | cần hình 4, không có đáp án của tài liệu 4, mang cờ 1, đáp án bị sửa 1 |
| C.MC.NOI | cần hình 1 | cần hình 1 |
| C.VT.THUA-NHAN | thiếu nhãn 4 | thiếu nhãn 2 |
| O.MC | cần hình 1 | cần hình 1 |
| O.VEC.LUC | cần hình 8, mang cờ 3, đáp án bị sửa 1 | cần hình 8 |
| O.MC.PT | cần hình 6, không có đáp án của tài liệu 3, không qua check_cau 2, đáp án bị sửa 4 | cần hình 6, không có đáp án của tài liệu 3, không qua check_cau 2 |
| O.VEC.TVH | cần hình 7, không có đáp án của tài liệu 19, mang cờ 2, thiếu nhãn 2 | cần hình 7, không có đáp án của tài liệu 15 |

## 5. Bài gần trùng đã bỏ

| Dạng chọn | Bài bỏ | Gần với | Độ giống |
|---|---|---|---|
| O.VEC.LUC | oxd5-38 | oxd5-50 | 0.64 |
| O.VEC.TCH | oxd5-91 | oxyz-069 | 0.30 |
| C.VEC | thithu3-96 | l11d6-97 | 0.79 |
| C.VEC | thithu3-87 | l11d6-97 | 0.79 |
| C.VEC | thithu-2025-vinhphuc1-tn5 | l11d6-97 | 0.56 |
| C.VEC | thithu-2025-hatinh-tn12 | l11d6-97 | 0.56 |
| C.VEC | thithu-2025-thanhhoa2-p6-phanicau3 | thithu-2025-namdinh1-tn3 | 0.58 |
| O.HC-DX | oxyz-055 | oxyz-114 | 1.00 |
| O.VEC.TVH | oxd5-137 | oxyz-105 | 0.70 |
| O.VEC.TVH | oxd5-10 | oxd5-5 | 0.88 |
| O.MP.VTPT | thithu-2025-namdinh1-tn8 | oxyz-012 | 0.55 |
| O.MP.VTPT | official-2019-tn19-101-tn1 | official-2021-tn21-101-tn23 | 0.60 |
| O.MP.VTPT | thithu-2025-hungyen-tn2 | thithu3-88 | 0.53 |
| O.MP.VTPT | official-2025-mh25-tn7 | oxyz-012 | 0.74 |
| O.DT.VTCP | official-2020-tn20-101-tn19 | t4-bc1001-tn8 | 1.00 |
| O.DT.VTCP | thithu-2025-hatinh-tn3 | official-2022-tn22-101-tn23 | 0.67 |
| O.MC.PT | thithu-2025-binhphuoc1-tn7 | official-2023-tn23-101-tn19 | 0.57 |

## 6. Lệnh kiểm đã chạy
| Lệnh | Kết quả |
|---|---|
| `python3 lap_t6.py selftest` | Đạt (gồm chọn lại ra đúng tệp) |
| `python3 check_cau.py --selftest`; `--bench --bo t6` | Đạt; 122 / 122 qua khuôn |
| `python3 so_t4.py --selftest` | Đạt |
| `python3 build_lenh.py selftest` | Đạt; 122 tin soạn, 122 tin giải của T6 |
| `python3 kiem_yeu_cau.py BENCH-T6.jsonl <yêu cầu giả chép từ đề> G001 G122` | Chạy được (báo trùng chữ, đúng như ý vì yêu cầu giả chép đề) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Tech Lead) Ben |
