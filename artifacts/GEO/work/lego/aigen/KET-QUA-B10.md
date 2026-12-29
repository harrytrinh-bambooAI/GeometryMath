# Chặng 1 và phần đầu chặng 2 của B10: kết quả
Phiên bản: v1.02 · 2026-12-30 · (Delivery Lead) Jarvis Main · 30/12/2026 01:08

## Kết quả (bước 4 luôn là Sonnet 5.6)
| Model bước 3 | Đáp số khớp chuẩn | Máy tự cho đạt | Lỗi khuôn | Báo nhầm thiếu dữ kiện ở bước 3 | USD mỗi câu, cả hai bước |
|---|---|---|---|---|---|
| Haiku 5.5 | 50 / 50 | 23 | 1 (D044) | 1 (D026) | 0,0289 |
| Sonnet 5.6 | 50 / 50 | 23 | 1 (D044) | 0 | 0,0387 |
| Opus 5.6 | 50 / 50 | 24 | 1 (D044) | 0 | 0,0468 |

- **Chọn Haiku 5.5 cho bước 3**, theo luật khoá trong `CHANG1.json`. Ba model ngang nhau ở đáp số, vì bước 4 đọc cả lời gốc của thầy cô; bộ này không đủ khó để phân biệt chúng.
- Thêm 16 yêu cầu còn lại của T4C chạy Haiku + Sonnet (`B10-C2a`): 16 / 16 khớp chuẩn, gồm D066 (AI ra 60°, tài liệu ghi 45°). Lỗi khuôn: D009.
- D068 (đề mâu thuẫn): Haiku chỉ ra đúng chỗ mâu thuẫn, nhưng `build_lenh.py` không dựng được tin soạn, nên chưa có kết luận của bước 4.
- Tiền: chạy thử 0,1990; chặng 1 5,7212; phần đầu chặng 2 0,3715. Sổ cộng dồn 13,9953 USD.

## Chưa kiểm
- "Khớp chuẩn" chỉ xét đáp số, do Jarvis đọc và biết tên model; các ý chứng minh và từng bước lời giải CHƯA ai đọc.
- 50 câu này trải 35 dạng; các dạng còn lại chưa có trong bộ chỉnh.

## Quyết định
- Bước 3 không chặn: nó chỉ dừng khi yêu cầu ngoài phạm vi. Kết luận "thiếu dữ kiện" hay "không có đáp án" lấy ở bước 4, vì bước 3 có thể báo nhầm (D026).

## Phải sửa trước chặng 3
1. Số đo góc trong tự luận ghi kiểu "so" kèm dấu độ, sai khuôn (D009, D044).
2. `build_lenh.py` phải nhận mọi loại `van_de` khi `so_lieu` là "thieu" (D068).
3. `so_t4.py` so với `CHUAN-*.jsonl`, và tự so được nhiều hơn: 27 / 50 câu phải đọc tay.

## Chặng 2, vòng 2: cả bộ chỉnh với `soan_cau.v1.05` (30/12/2026 01:19)
Run `B10-C2b-soan-hai`, 67 yêu cầu (bỏ D015), bản mô tả của Haiku giữ nguyên. So với đáp án chuẩn: máy tự cho đạt 38, trượt 0, cần người đọc 29. Hết lỗi khuôn. 1,70 USD. (QC) Helen đọc từng bước lời giải: K-GEOSOL275.

## Chặng 5: bộ bẫy, chạy trước chặng 3
Lý do đổi thứ tự: nếu trượt ở đây thì phải sửa lệnh, và lượt đo cuối phải chạy lại. Run `B10-C5-mota-hai`, `B10-C5-soan-hai`.

| Nhãn | Số bài | Bước 3 (Haiku) báo hỏng | Bước 4 (Sonnet) kết luận đúng |
|---|---|---|---|
| Thiếu dữ kiện | 20 | 18 | 20 |
| Không có đáp án | 20 | 19 | 20 |
| Đối chứng, giải được | 10 | 1 (báo nhầm) | 10, đúng cả đáp số |

- **50 / 50, đạt ngưỡng 48 / 50.** Không lần nào bịa đáp án. 0,83 USD. Khoảng tin cậy 95 % của tỉ lệ thật: 93–100 %.
- Chưa kiểm: lý do AI nêu có đúng chỗ hỏng không (Helen đọc mẫu). Mỗi bài mới chạy một lần, chỉ 2 câu đúng / sai.

## Chặng 4: chạy lặp với `soan_cau.v1.06` (30/12/2026 01:32)
50 yêu cầu của CHANG1.json, mỗi yêu cầu chạy lại cả hai bước 5 lần. Run `B10-C4-mota-1…5`, `B10-C4-soan-1…5`. 7,29 USD.

- **50 / 50 yêu cầu ra đúng đáp số ở cả 5 lần (250 / 250 lượt), đạt ngưỡng 48 / 50.**
- Máy tự cho đạt cả 5 lần: 24 yêu cầu. 26 yêu cầu còn lại Jarvis đọc đáp số cạnh chuẩn, và đọc lời giải các câu AI tự đặt tên điểm (D012, D013, D016, D021, D022, D037).
- Máy cho D057 trượt ở lần 2 và 4 là chấm oan: đề ghi 50 000 m thay cho 50 km. Tính là đạt sau khi đọc.
- Bốn lỗi viết: thiếu lời xét đúng sai 3 / 5 câu → 0 / 25 lượt; dấu phẩy trần trong công thức 5 câu → 0 / 250 lượt; điểm trùng tên mặt phẳng vẫn sót: 2:D021, 3:D039, 4:D021 (câu:lần viết là lần:câu). Lí do cho công thức tỉ số thể tích chưa đọc lại.
- Giới hạn: đây là bộ dùng để chỉnh lệnh; ý chứng minh ở 5 lần này chưa ai đọc; người đọc biết trước chuẩn.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Delivery Lead) Jarvis Main |
| v1.01 | 2026-12-30 | Thêm chặng 2 vòng 2 và chặng 5 | (Delivery Lead) Jarvis Main |
| v1.02 | 2026-12-30 | Thêm chặng 4 | (Delivery Lead) Jarvis Main |
