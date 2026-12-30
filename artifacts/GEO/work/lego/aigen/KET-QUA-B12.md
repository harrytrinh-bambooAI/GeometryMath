# Kết quả đợt B12: dạng còn thiếu và đề AI soạn 100 %
Phiên bản: v0.11 · 2026-12-30 · (Delivery Lead) Jarvis Main · bản đang làm, vòng 3 chưa có số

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v0.10 | 2026-12-30 | 30/12/2026 17:12: vòng 1, vòng 2, hai lượt dượt | (Delivery Lead) Jarvis Main |
| v0.11 | 2026-12-30 | 30/12/2026 17:17: người thứ hai soát vòng 1, 2; đủ 6 bài kho | (Delivery Lead) Jarvis Main |
