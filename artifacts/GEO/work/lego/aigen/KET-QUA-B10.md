# Chặng 1 và phần đầu chặng 2 của B10: kết quả
Phiên bản: v1.05 · 2026-12-30 · (Delivery Lead) Jarvis Main · 30/12/2026 01:08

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

## Chặng 6: dạng ít bài (30/12/2026 02:15)
- T6: 120 bài kho có đáp án tài liệu (CHANG6.json). Lệnh mô tả v1.00 soạn được 114; QC Helen đọc cả 114: đáp số khớp 114, nặng 0, vừa 0, nhẹ 2. 6 bài lực, công bị bước 3 từ chối oan vì tưởng là vật lí.
- Sửa `mo_ta_bai.v1.01`, chỉ câu phạm vi. Bộ thử mới PV (50 yêu cầu, khoá trước): từ chối oan 0 / 30, nhận nhầm 0 / 20, đáp số 30 / 30.
- Soát lùi bước 3 bằng v1.01 trên 563 yêu cầu cũ: không bài nào đang nhận bị từ chối. G092 (F = m.a, 0,5 × 50, không có vectơ) vẫn bị từ chối, giữ nguyên. E193 gõ "tu luan ngan" nay đọc thành trả lời ngắn: app nên cho thầy cô chọn loại câu.
- 5 bài lực còn lại soạn được, khớp cả 5. QC June đọc 30 câu PV và 5 câu này: khớp 35, nặng 0, vừa 0, nhẹ 1.
- Chưa làm: chạy lại cả hai bước của T4 với v1.01.

## Bộ lệnh chốt
`mo_ta_bai.v1.01` (Haiku 5.5) → `soan_cau.v1.06` + các gói ở `prompts/goi/` (Sonnet 5.6). Khoảng 0,02–0,03 USD mỗi câu.

## Từng dạng (T4 + T6)
Tổng 434 / 437 câu đạt, 0 đáp số sai. Hai câu "TL ngắn" và G092 tính trượt. O.VEC.LUC tính lượt soạn lại bằng v1.01 (lần đầu 5 / 11).

### Đủ căn cứ riêng: từ 11 bài, từ 90 % (8 dạng)
| Dạng | Nghĩa | Đạt |
|---|---|---|
| C.VEC | Vectơ trong hình khối (tổng, tích vô hướng, độ dài) | 18 / 18 |
| O.DT.VTCP | Đọc vectơ chỉ phương / điểm thuộc đường thẳng | 19 / 19 |
| O.HC-DX | Hình chiếu vuông góc, điểm đối xứng | 20 / 20 |
| O.MC.PT | Viết phương trình mặt cầu (tâm + bán kính, đường kính, tiếp xúc) | 19 / 20 |
| O.MP.VTPT | Đọc vectơ pháp tuyến / điểm thuộc mặt phẳng | 20 / 20 |
| O.VEC.LUC | Ứng dụng vectơ Oxyz: hợp lực, cân bằng, công | 10 / 11 |
| O.VEC.TCH | Tích có hướng, diện tích, thể tích bằng tọa độ | 16 / 16 |
| O.VEC.TVH | Tích vô hướng, độ dài, góc hai vectơ | 18 / 19 |

### Chỉ có căn cứ chung của cả bộ: 6 đến 10 bài (36 dạng)
| Dạng | Nghĩa | Đạt |
|---|---|---|
| C.DAI | Độ dài đoạn / tỉ số độ dài | 8 / 8 |
| C.DT.TG | Diện tích tam giác / tứ giác trong hình | 8 / 8 |
| C.DT.THIET-DIEN | Diện tích thiết diện | 8 / 8 |
| C.DT.XQ-TP | Diện tích xung quanh / toàn phần | 8 / 8 |
| C.GOC.DT-DT | Góc đường thẳng – đường thẳng | 7 / 7 |
| C.GOC.DT-MP | Góc đường thẳng – mặt phẳng | 8 / 8 |
| C.GOC.MP-MP | Góc hai mặt phẳng / góc nhị diện | 8 / 8 |
| C.GT.DIEM | Giao điểm đường thẳng – mặt phẳng | 8 / 8 |
| C.GT.DONG-QUY | Đồng quy / thẳng hàng / cố định | 7 / 7 |
| C.GT.HINH-CHIEU | Hình chiếu / ảnh qua phép chiếu song song; quỹ tích | 8 / 8 |
| C.GT.HINH-GI | Một tứ giác / thiết diện là hình gì (hỏi hoặc chứng minh là hình bình hành, hình thang…) | 8 / 8 |
| C.GT.THIET-DIEN | Thiết diện (dựng, hình dạng) | 8 / 8 |
| C.GT.TUYEN | Giao tuyến hai mặt phẳng | 7 / 7 |
| C.KC.CHEO | Khoảng cách hai đường thẳng chéo nhau | 8 / 8 |
| C.KC.DIEM-DT | Khoảng cách điểm – đường thẳng | 8 / 8 |
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng | 8 / 8 |
| C.KC.SS | Khoảng cách đường ∥ mặt, hai mặt song song | 8 / 8 |
| C.MC.NGOAI | Mặt cầu ngoại tiếp (bán kính, diện tích, thể tích) | 8 / 8 |
| C.SS.DT-DT | Hai đường thẳng song song | 6 / 6 |
| C.SS.DT-MP | Đường thẳng song song mặt phẳng | 8 / 8 |
| C.SS.MP-MP | Hai mặt phẳng song song | 8 / 8 |
| C.TT.CAT | Thể tích phần khối bị mặt phẳng chia | 8 / 8 |
| C.TT.KHOI | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | 8 / 8 |
| C.TT.TI-SO | Tỉ số thể tích | 8 / 8 |
| C.VG.DT-DT | Hai đường thẳng vuông góc | 8 / 8 |
| C.VG.DT-MP | Đường thẳng vuông góc mặt phẳng | 8 / 8 |
| C.VG.MP-MP | Hai mặt phẳng vuông góc | 7 / 7 |
| C.VT | Vị trí tương đối / hình biểu diễn / đếm (lý thuyết) | 8 / 8 |
| O.CUC-TRI | Cực trị hình học Oxyz | 8 / 8 |
| O.DT.PT | Viết phương trình đường thẳng (tham số, chính tắc, giao tuyến, vuông góc mặt) | 8 / 8 |
| O.GOC | Góc (đường–đường, đường–mặt, mặt–mặt) bằng tọa độ | 8 / 8 |
| O.KC | Khoảng cách (điểm–mặt, điểm–đường, hai mặt song song, chéo nhau) | 8 / 8 |
| O.MC.DOC | Đọc tâm, bán kính; điều kiện là mặt cầu | 8 / 8 |
| O.MP.PT | Viết phương trình mặt phẳng (qua điểm + VTPT, 3 điểm, song song / vuông góc, trung trực, đoạn chắn) | 8 / 8 |
| O.VEC.TOADO | Tọa độ điểm / vectơ, trung điểm, trọng tâm, hình bình hành | 8 / 8 |
| O.VTTD | Vị trí tương đối, giao điểm, tiếp xúc | 8 / 8 |

### Chưa kiểm chứng: dưới 6 bài (6 dạng)
| Dạng | Nghĩa | Đạt |
|---|---|---|
| C.KC.DT-SS | Khoảng cách hai đường thẳng song song | 5 / 5 |
| C.MC.NOI | Mặt cầu nội tiếp / tiếp xúc cạnh, mặt | 4 / 4 |
| C.VEC.LUC | Ứng dụng vectơ: hợp lực, cân bằng, công | 1 / 1 |
| C.VT.THUA-NHAN | Tính chất thừa nhận, cách xác định mặt phẳng | 0 / 0 |
| O.MC | Mặt cầu | 0 / 0 |
| O.VEC | Điểm – vectơ | 2 / 2 |

Bài ứng dụng vectơ có thêm 24 bài mới do QC viết, đúng cả 24 (bộ PV, chưa phân theo mã dạng). Các dạng O.DT.VTCP, O.MP.VTPT, O.HC-DX, O.MC.PT phần lớn là câu nhận biết, chưa nói gì về câu vận dụng cao.

## Đợt B11: 718 bài thật thêm (30/12/2026 14:58)
Luật khoá trước ở `CHANG-T7.json`; lệnh mo_ta_bai.v1.01 + soan_cau.v1.06, chạy một lần, 19,68 USD (0,027 USD mỗi câu).
- 7 bài đề hỏng để riêng: AI kết luận thiếu dữ kiện hoặc không có đáp án ở 6 bài; H261 đổi thành tính hệ số k và báo rõ.
- H313: chuẩn đã khoá ghi "giữ" là SAI, tứ diện có các cặp cạnh đối 3, 5, 6 không tồn tại; AI kết luận đúng. Theo chuẩn đã khoá: 707 / 711 đạt, 1 câu lệch đáp án. Sau khi bỏ H313: 707 / 710 đạt, 0 câu sai đáp số.
- QC đọc từng bước 553 câu (mọi câu tự luận, mọi câu máy không cho đạt, 60 câu ngẫu nhiên): đáp số khớp 553, nặng 0, vừa 3, nhẹ 15. 157 câu máy cho đạt chưa có người đọc lời giải.
- 3 câu trượt vì một bước lời giải: H254 (sai dấu ở đẳng thức vectơ), H570 (viết −2, đúng là −1), H244 (xét hai trường hợp không thể xảy ra). Đáp số cả ba đúng.
- 19 đáp án tài liệu sai hoặc thiếu đã sửa trong chuẩn; kho chưa sửa (chờ H-19).
- Người đọc và người lập chuẩn đều là agent AI; mỗi lô một người đọc.

### Từng dạng, gộp T4 + T6 + T7 (thay bảng ở mục trước)
1141 / 1147 câu đạt. 43 dạng đủ căn cứ riêng (từ 11 bài, từ 90 %).
| Dạng | Nghĩa | Đạt |
|---|---|---|
| C.DAI | Độ dài đoạn / tỉ số độ dài | 30 / 30 |
| C.DT.TG | Diện tích tam giác / tứ giác trong hình | 17 / 17 |
| C.DT.THIET-DIEN | Diện tích thiết diện | 27 / 27 |
| C.DT.XQ-TP | Diện tích xung quanh / toàn phần | 30 / 30 |
| C.GOC.DT-DT | Góc đường thẳng – đường thẳng | 29 / 29 |
| C.GOC.DT-MP | Góc đường thẳng – mặt phẳng | 30 / 30 |
| C.GOC.MP-MP | Góc hai mặt phẳng / góc nhị diện | 30 / 30 |
| C.GT.DIEM | Giao điểm đường thẳng – mặt phẳng | 24 / 24 |
| C.GT.DONG-QUY | Đồng quy / thẳng hàng / cố định | 16 / 16 |
| C.GT.HINH-CHIEU | Hình chiếu / ảnh qua phép chiếu song song; quỹ tích | 30 / 30 |
| C.GT.HINH-GI | Một tứ giác / thiết diện là hình gì (hỏi hoặc chứng minh là hình bình hành, hình thang…) | 30 / 30 |
| C.GT.THIET-DIEN | Thiết diện (dựng, hình dạng) | 27 / 27 |
| C.GT.TUYEN | Giao tuyến hai mặt phẳng | 28 / 29 |
| C.KC.CHEO | Khoảng cách hai đường thẳng chéo nhau | 27 / 28 |
| C.KC.DIEM-DT | Khoảng cách điểm – đường thẳng | 17 / 17 |
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng | 29 / 29 |
| C.KC.SS | Khoảng cách đường ∥ mặt, hai mặt song song | 12 / 12 |
| C.MC.NGOAI | Mặt cầu ngoại tiếp (bán kính, diện tích, thể tích) | 28 / 28 |
| C.SS.DT-MP | Đường thẳng song song mặt phẳng | 30 / 30 |
| C.SS.MP-MP | Hai mặt phẳng song song | 12 / 12 |
| C.TT.CAT | Thể tích phần khối bị mặt phẳng chia | 18 / 18 |
| C.TT.KHOI | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | 30 / 30 |
| C.TT.TI-SO | Tỉ số thể tích | 29 / 29 |
| C.VEC | Vectơ trong hình khối (tổng, tích vô hướng, độ dài) | 18 / 18 |
| C.VG.DT-DT | Hai đường thẳng vuông góc | 30 / 30 |
| C.VG.DT-MP | Đường thẳng vuông góc mặt phẳng | 30 / 30 |
| C.VG.MP-MP | Hai mặt phẳng vuông góc | 29 / 29 |
| C.VT | Vị trí tương đối / hình biểu diễn / đếm (lý thuyết) | 28 / 28 |
| O.CUC-TRI | Cực trị hình học Oxyz | 30 / 30 |
| O.DT.PT | Viết phương trình đường thẳng (tham số, chính tắc, giao tuyến, vuông góc mặt) | 30 / 30 |
| O.DT.VTCP | Đọc vectơ chỉ phương / điểm thuộc đường thẳng | 29 / 29 |
| O.GOC | Góc (đường–đường, đường–mặt, mặt–mặt) bằng tọa độ | 27 / 28 |
| O.HC-DX | Hình chiếu vuông góc, điểm đối xứng | 25 / 25 |
| O.KC | Khoảng cách (điểm–mặt, điểm–đường, hai mặt song song, chéo nhau) | 30 / 30 |
| O.MC.DOC | Đọc tâm, bán kính; điều kiện là mặt cầu | 30 / 30 |
| O.MC.PT | Viết phương trình mặt cầu (tâm + bán kính, đường kính, tiếp xúc) | 29 / 30 |
| O.MP.PT | Viết phương trình mặt phẳng (qua điểm + VTPT, 3 điểm, song song / vuông góc, trung trực, đoạn chắn) | 30 / 30 |
| O.MP.VTPT | Đọc vectơ pháp tuyến / điểm thuộc mặt phẳng | 30 / 30 |
| O.VEC.LUC | Ứng dụng vectơ Oxyz: hợp lực, cân bằng, công | 10 / 11 |
| O.VEC.TCH | Tích có hướng, diện tích, thể tích bằng tọa độ | 16 / 16 |
| O.VEC.TOADO | Tọa độ điểm / vectơ, trung điểm, trọng tâm, hình bình hành | 30 / 30 |
| O.VEC.TVH | Tích vô hướng, độ dài, góc hai vectơ | 28 / 29 |
| O.VTTD | Vị trí tương đối, giao điểm, tiếp xúc | 30 / 30 |

Chưa kiểm chứng, dưới 11 bài và kho đã hết bài:
| Dạng | Nghĩa | Đạt |
|---|---|---|
| C.KC.DT-SS | Khoảng cách hai đường thẳng song song | 5 / 5 |
| C.MC.NOI | Mặt cầu nội tiếp / tiếp xúc cạnh, mặt | 4 / 4 |
| C.SS.DT-DT | Hai đường thẳng song song | 10 / 10 |
| C.VEC.LUC | Ứng dụng vectơ: hợp lực, cân bằng, công | 1 / 1 |
| C.VT.THUA-NHAN | Tính chất thừa nhận, cách xác định mặt phẳng | 0 / 0 |
| O.MC | Mặt cầu | 0 / 0 |
| O.VEC | Điểm – vectơ | 2 / 2 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Delivery Lead) Jarvis Main |
| v1.01 | 2026-12-30 | Thêm chặng 2 vòng 2 và chặng 5 | (Delivery Lead) Jarvis Main |
| v1.02 | 2026-12-30 | Thêm chặng 4 | (Delivery Lead) Jarvis Main |
| v1.03 | 2026-12-30 | Thêm chặng 3 | (Delivery Lead) Jarvis Main |
| v1.04 | 2026-12-30 | Thêm chặng 6, bộ lệnh chốt, bảng từng dạng | (Delivery Lead) Jarvis Main |
| v1.05 | 2026-12-30 | Thêm đợt B11 phần chữ: 718 bài, bảng từng dạng gộp mới | (Delivery Lead) Jarvis Main |
