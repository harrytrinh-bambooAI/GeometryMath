# Kết quả đợt B12: dạng còn thiếu và đề AI soạn 100 %
Phiên bản: v1.01 · 2026-12-30 · (Delivery Lead) Jarvis Main · đủ ba vòng

Luật và danh sách bài khoá trước khi chạy: `../PLAN-AI-SOAN-DE.md` v1.24 mục B12. Chuẩn vòng 1, 2 là đáp án tài liệu đã soát, không phải đáp án của AI soạn.

## 1. Lệnh mới không làm hỏng phần cũ
| Bộ | Kết quả |
|---|---|
| 50 đề phạm vi (PV) | 50/50 nhận hoặc từ chối đúng |
| 50 đề bẫy (BAY) | kết luận đúng 50/50; không đề thiếu dữ kiện nào bị đổi sang "AI tự chọn số" |
| 50 bài thật CHANG1 | 50/50 khớp đáp án: máy so 25, Jarvis đọc tay 25 (D012, D016, D021, D022 chỉ khác tên điểm) |

Số 707/710 của đợt B11 đo bằng bản lệnh trước; bản mới chưa chạy lại cả bộ đó.

## 2. Vòng 1: giấu dạng
40 bài của 8 dạng, không gửi bài mẫu cùng dạng: **40/40 khớp đáp án**; máy so 15, Jarvis đọc tay 25. Yêu cầu vẫn có đủ số liệu của thầy cô.

## 3. Vòng 2: bài thật của dạng thiếu
| Dạng | Bài mới khớp | Bài kho chạy lại khớp | Kết luận theo luật (từ 11 bài, từ 90 %) |
|---|---|---|---|
| C.MC.NOI | 14/14 | – | ĐẠT |
| C.SS.DT-DT | 14/14 | – | ĐẠT |
| O.MC | 15/15 | – | ĐẠT |
| O.VEC | 11/11 | – | ĐẠT |
| C.VEC.LUC | 8/9 | 1/1 | chưa đủ bài để kết luận |
| C.VT.THUA-NHAN | 5/5 | – | chưa đủ bài để kết luận |
| C.KC.DT-SS | 2/2 | 5/5 | chưa đủ bài để kết luận |

- Bài không khớp: S035, trọng lực của vật 102 gam, bị coi là ngoài phạm vi nên không ra câu.
- E131 ý c: AI ra 7√327/36 a², tài liệu ghi 7√5/8 a²; chuẩn đã sửa từ đợt trước vì tài liệu tính sai.
- Người thứ hai, (QC) Tiara, soát độc lập cả hai vòng (`QC-V12-B12.md`): trong 113 bài ra câu (40 vòng 1, 69 vòng 2, 4 trùng kho), đáp án khớp 113, giữ đủ yêu cầu 113, lời giải đúng từng bước 113. 6 bài kho chạy lại chỉ Jarvis so đáp án. Tiara soát bằng tay, là agent AI. S035: Tiara cho là nên thuộc phạm vi, nên vẫn tính là không đạt.
- 4 bài trùng kho (S022, S039–S041) có chạy, không tính.

## 4. Lượt dượt (42 yêu cầu)
| | Lượt 1 | Lượt 2 |
|---|---|---|
| Ra câu | 38/42 | 42/42 |
| Đáp án khớp QC giải mù | 38/38 | 42/42 |
| Lời giải đúng từng bước | 38/38 | 41/42 (TD18 thiếu giả thiết) |
| Dùng ngay | 32/38 | 38/42 |

## 5. Vòng 3: AI soạn 100 %, 210 yêu cầu
206/210 yêu cầu ra câu. Không ra: TS022 (bước mô tả coi là hình phẳng), TS053, TS137, TS204 (AI báo thiếu dữ kiện dù được tự chọn số).

QC chỉ nhận chữ đề, tự giải và nộp, rồi mới mở đáp án và đọc từng bước. Trong phiếu có 21 câu cố ý làm sai, không báo trước; QC loại đủ 21/21, nên kết quả soát dùng được (ngưỡng 90 %). Bảng chấm từng câu: `QC-V3-B12.jsonl`.

| Dạng | Ra câu | Đáp án đúng | Lời giải đúng | Đúng mức | Đạt trọn /30 | Số phụ /30 | Kết luận (≥ 27, 0 đáp án sai) |
|---|---|---|---|---|---|---|---|
| C.VEC.LUC hợp lực, cân bằng, công | 30 | 30 | 29 | 28 | 27 | 28 | ĐẠT |
| O.MC mặt cầu Oxyz | 30 | 30 | 30 | 28 | 27 | 28 | ĐẠT |
| C.SS.DT-DT hai đường thẳng song song | 30 | 30 | 30 | 25 | 25 | 29 | chưa đạt |
| C.KC.DT-SS khoảng cách hai đường song song | 29 | 29 | 29 | 24 | 24 | 27 | chưa đạt |
| C.VT.THUA-NHAN tính chất thừa nhận | 29 | 29 | 29 | 23 | 23 | 28 | chưa đạt |
| O.VEC vectơ Oxyz | 29 | 29 | 29 | 24 | 23 | 26 | chưa đạt |
| C.MC.NOI mặt cầu nội tiếp, tiếp xúc | 29 | 29 | 29 | 20 | 20 | 28 | chưa đạt |
| **Tổng** | **206/210** | **206/206** | **205/206** | **172/206** | **169/210** | **194/210** | 2/7 dạng |

- "Số phụ" bỏ qua câu lệch mức mà QC cho là do lời yêu cầu định sẵn bài; chỉ để đọc, không dùng kết luận.
- Đúng mức theo mức xin: NB-TH 60/69, VD 80/89, VDC 32/48. 34 câu lệch: 23 dễ hơn, 11 khó hơn; 26 do lời yêu cầu, 8 do bước soạn (QC xếp).
- QC xếp loại: 165 dùng ngay, 40 sửa nhỏ, 1 không dùng (TS104: ý b bước 3 viết sai chiều lực rồi tự sửa, đáp án vẫn đúng). Dò từ khoá cả 206 câu: không câu nào khác cùng kiểu. TS195 có câu chữ thừa, toán đúng.
- Trùng: máy gắn cờ 9 câu; Jarvis đọc từng cặp, chỉ giống phần dựng hình, câu hỏi khác, nên không trừ. Một người đọc.
- 0/206 đáp án sai: tỉ lệ sai thật (tin cậy 95 %) vẫn có thể tới 1,4 %; với từng dạng 30 câu là khoảng 10 %.

## 6. Giới hạn
- QC là agent AI, mỗi câu một người chấm; xếp mức là phán đoán, nhiều câu nằm ở ranh giới. Chưa có giáo viên đọc, nên hai dạng trên chỉ "đạt vòng máy và QC" (luật 6). C.VEC.LUC mang thêm nhãn "chưa có bài đối chiếu" (vòng 2 chỉ 8/9).
- Chưa đo trong app; app vẫn dùng lệnh cũ. Bộ lệnh mới chưa chạy lại trên cả 710 bài thật của đợt B11.
- Chi phí đợt B12: 23,07 đô (sổ 76,18 lên 99,25).

## 7. Vì sao lệch mức và không ra câu (đọc lại dữ liệu vòng 3, không gọi API)
- 23 câu dễ hơn mức xin: AI tự báo "có thể chưa tới mức" ở `chua_chac` cho 10 câu (TS037, 058, 088, 090, 124, 128, 143, 150, 189, 210); 13 câu không báo.
- 11 câu khó hơn mức xin: không câu nào được báo. Gói `ai_chon.v1.01` chỉ dặn báo khi "không tới mức", không nói chiều ngược lại.
- TS053, TS137, TS204: bước mô tả ghi `so_lieu` = "thieu" thay vì "ai-chon", nên bước soạn không nhận gói tự chọn số. TS022: bước mô tả coi là hình phẳng.
- Hướng sửa (chưa làm): (1) báo mức ở cả hai chiều; (2) mo_ta_bai: yêu cầu soạn bài chỉ nêu ý, không cho số thì là "ai-chon". Sửa xong phải đo bằng yêu cầu MỚI. Làm sau khi có mức do thầy cô chấm, để không chỉnh theo phán đoán của agent.

## 8. Phiếu cho thầy cô
70 câu (mỗi dạng 10: NB-TH 3, VD 4, VDC 3), rút ngẫu nhiên có hạt cố định trong 206 câu, không lọc theo kết quả QC. Dựng bằng `phieu_gv.py` v1.00; bảng nối mã `GV-B12-KHOA.json`. PDF và Excel ở `input-raw/b12-giao-vien/` (ngoài git). Phiếu không ghi dạng, mức xin hay kết quả QC.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v0.10 | 2026-12-30 | 30/12/2026 17:12: vòng 1, vòng 2, hai lượt dượt | (Delivery Lead) Jarvis Main |
| v0.11 | 2026-12-30 | 30/12/2026 17:17: người thứ hai soát vòng 1, 2; đủ 6 bài kho | (Delivery Lead) Jarvis Main |
| v1.00 | 2026-12-30 | 30/12/2026 17:37: vòng 3 đủ 7 lô QC, kết luận từng dạng | (Delivery Lead) Jarvis Main |
| v1.01 | 2026-12-30 | 30/12/2026 18:01: nguyên nhân lệch mức, phiếu 70 câu cho thầy cô | (Delivery Lead) Jarvis Main |
