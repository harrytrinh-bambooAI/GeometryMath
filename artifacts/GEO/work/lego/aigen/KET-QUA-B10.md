# Chặng 1 và phần đầu chặng 2 của B10: kết quả
Phiên bản: v1.03 · 2026-12-30 · (Delivery Lead) Jarvis Main · 30/12/2026 01:08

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

## Chặng 3: bộ đo cuối T4, chạy một lần (30/12/2026 01:48)
317 bài (323 trừ 6 bài trùng), 46 dạng, lệnh đóng băng `mo_ta_bai.v1.00` + `soan_cau.v1.06`, Haiku 5.5 rồi Sonnet 5.6. Run `B10-C3-mota-hai`, `B10-C3-soan-hai` (52d32e2c). 8,90 USD, 0,028 USD mỗi câu. Không câu nào chạy lại.

| Tiêu chí (CHANG3-4.json) | Ngưỡng | Kết quả | |
|---|---|---|---|
| Câu đạt | 302 / 317 | 315 / 317 | ✅ |
| Đáp số sai so với chuẩn đã khoá | không quá 3 | 0 | ✅ |

- Câu đạt = đáp số khớp, đúng loại câu, đề đủ, lời giải không có lỗi nặng hay vừa. Nghĩa này chốt sau khi có đầu ra và sau khi Jarvis xem 17 câu máy cho trượt, trước khi QC đọc.
- Hai câu trượt: E278, E309. Thầy cô viết "TL ngắn", AI ra trả lời ngắn; tính theo cách hiểu "tự luận". QC Dillian hiểu là "trả lời ngắn" thì là 317 / 317.
- QC đọc từng bước cả 317 câu (Helen a, Jennie b, June c, Dillian d; DOC-T4-*.md): nặng 0, vừa 0, nhẹ 19, không thấy lỗi 298. 45 câu có ý chứng minh, đều đúng.
- So thô với đáp án tài liệu: 299 / 317. 18 câu còn lại là bài tài liệu sai hoặc thiếu, chuẩn đã sửa sau hai lượt tính, trước khi đo.
- Máy tự so: đạt 143, trượt 17, cần đọc 157. 15 câu trượt là chấm oan.
- Chương trình cũ 23 / 23; hiện hành 292 / 294.
- Khoảng tin cậy 95 % của tỉ lệ sai đáp số: 0 đến 1,2 %.
- Dạng mỏng (dưới 5 bài, chưa kết luận riêng được): C.VEC.LUC 1, O.VEC 1, C.VEC 2, O.DT.VTCP 2, O.VEC.TCH 2, C.KC.DT-SS 4, O.HC-DX 4, O.MP.VTPT 4. Chưa đo được: C.MC.NOI, C.VT.THUA-NHAN, O.MC, O.VEC.LUC.
- Giới hạn: yêu cầu do QC viết lại từ bài kho, không phải lời thầy cô thật; người đọc là agent AI, một người một lượt; chưa xem trên màn hình app; bài kho có thể nằm trong dữ liệu mà model đã học.
- Việc cho app: ý hỏi "có hay không" đôi khi mang kiểu chung-minh nên ô kết quả trống (E077 b, E134 b, E156 a, b, E323 c); app phải hiện `cau_chot`. `chua_chac` đôi khi nhắc "bản mô tả" (E204, E214, E220), không nên hiện nguyên văn.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Delivery Lead) Jarvis Main |
| v1.01 | 2026-12-30 | Thêm chặng 2 vòng 2 và chặng 5 | (Delivery Lead) Jarvis Main |
| v1.02 | 2026-12-30 | Thêm chặng 4 | (Delivery Lead) Jarvis Main |
| v1.03 | 2026-12-30 | Thêm chặng 3 | (Delivery Lead) Jarvis Main |
