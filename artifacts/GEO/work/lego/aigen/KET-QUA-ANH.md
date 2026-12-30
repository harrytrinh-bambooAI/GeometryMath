# Kết quả đọc đề từ ảnh (đợt B11)
Phiên bản: v1.01 · 2026-12-30 · (Delivery Lead) Jarvis Main

**Kết luận:** prompt mới `doc_anh` đạt cả bốn điều kiện đã khoá trên 140 ảnh rõ. Ảnh xấu: không số đo nào đạt ngưỡng 95 % đã khoá; chiều cao chữ là số hữu ích nhất và chỉ nên dùng để nhắc. Chưa sửa app.

## 1. Ảnh rõ: 140 ảnh cuối, prompt v1.00
| Điều kiện (khoá ở PLAN v1.21) | Kết quả | |
|---|---|---|
| Từ 95 % dữ kiện hình bắt buộc đúng | 68 / 69 | ✅ |
| Từ 95 % ảnh có chữ toán đúng hết hoặc có báo | 139 / 140; ảnh còn lại (I153) bị từ chối oan nên không có chữ | ✅ |
| Đáp số sai không quá 5 % | 2 / 140 (I128, I200 ý d; đều có hai cách hiểu) | ✅ |
| Ảnh rõ bị hỏi vô cớ không quá 10 % | 10 / 140 (7,1 %) | ✅ |

- So thẳng với đáp án tài liệu: 131 / 140 khớp. Chín câu lệch: 3 câu tài liệu tính sai, 1 câu đề in lệch đơn vị, 2 câu AI hỏi lại, 1 câu từ chối oan, 2 câu tính là AI sai.
- Hai ảnh có chi tiết hình sai hoặc thiếu mà không báo (I077, I161), không đổi đáp số.
- 25 bài bắt buộc nhìn hình: prompt trong app đúng 3, prompt mới đúng 21. Tám bài trong đó thuộc bộ chỉnh.
- 80 hình cắt riêng, không kèm chữ: 79 đọc được, 1 bị từ chối oan (cùng bài I153). Các chỗ máy không so được ở phép đo này chưa có người đọc.
- Chi phí: đọc ảnh khoảng 0,016 đô, 7,5 giây (trung vị); cả đọc và giải khoảng 0,05 đô một bài.

## 2. Prompt có cần sửa không
Có, một chỗ: v1.00 coi bài công của lực điện là "không phải đề Toán". Bản v1.01 thêm luật phạm vi.
- I153 đọc được; 3 / 3 ảnh mới được nhận; 5 / 5 ảnh không phải đề hình học bị từ chối đúng.
- 60 ảnh chỉnh: không thêm lỗi đổi nghĩa; I003 chép `BC'` thành `BC^{/}` (cùng nghĩa, nên chuẩn hoá bằng mã).
- Chạy lại v1.01 trên 140 ảnh cuối (`runs/B12-ANH-v101-cuoi`): 0 ảnh bị từ chối oan (v1.00: 1); ảnh phải hỏi lại 8 (v1.00: 16); máy so không thấy thêm chỗ sai chữ toán hay dữ kiện bắt buộc. Tám câu hỏi bị bỏ: năm câu vốn hỏi vô cớ, ba câu có lí do nhưng không liên quan dữ kiện (vết bẩn I061, nhãn thiếu I128, nét thừa I147).
- Bộ cuối đã được xem khi sửa v1.01, nên lượt này chỉ cho thấy không hỏng thêm, không phải phép đo mới. Chưa giải lại bài từ kết quả v1.01.

## 3. Ảnh xấu: 324 ảnh, 18 bài, 19 kiểu làm xấu
41 ảnh (12,7 %) có chỗ sai mà AI không báo; 11 ảnh có chỗ sai làm đổi đáp số.

| Chiều cao chữ (điểm ảnh, theo cỡ gửi AI) | Ảnh | Sai không báo | Trong đó đổi đáp số |
|---|---|---|---|
| Dưới 5 | 32 | 15 | 8 |
| 5 đến dưới 8 | 116 | 12 | 2 |
| 8 đến dưới 12 | 41 | 6 | 1 |
| Từ 12 | 117 | 8 | 0 |

Bảng gồm 306 ảnh, không tính kiểu che một phần (18 ảnh, 0 sai không báo).
- **Thu nhỏ là nguy hiểm nhất:** 10 trong 11 ảnh đổi đáp số là ảnh thu nhỏ. AI đoán số trông hợp lý: 124, 88, 66 cm thành 116, 80, 60 cm.
- **Mờ, nén, tối vừa, chụp lệch:** AI thường tự báo chỗ không đọc được. Rung vừa có 1 ảnh đổi đáp số.
- **Độ nét, tương phản, độ sáng:** không tách được ảnh đọc sai với ảnh đọc đúng, không dùng làm ngưỡng.
- **Chiều cao chữ:** từ 12 trở lên có 93,2 % ảnh không sai lặng lẽ, chưa tới 95 %. Lỗi còn lại là chi tiết hình, chủ yếu mất dấu vuông góc.
- **Tiêu cự và thông tin máy ảnh:** chưa trả lời được vì chưa có ảnh chụp thật.

## 4. Đề xuất cho app
1. Chữ dưới 5 điểm ảnh: yêu cầu chụp gần hơn hoặc gửi ảnh gốc (0 / 140 ảnh rõ bị chặn).
2. Từ 5 đến dưới 12: vẫn đọc, nhưng yêu cầu thầy cô đối lại các con số trước khi giải (6 / 140 ảnh rõ bị nhắc).
3. Từ 12: đọc bình thường. Luôn hiện số đo, toạ độ, dấu vuông góc AI đọc từ hình để thầy cô xem lại.
4. Chỗ AI ghi `[?]`: hỏi đúng chỗ đó, thầy cô gõ một ô, không phải nhập lại cả đề.
5. Gửi ảnh ở độ phân giải gốc trong giới hạn của API; không tự thu nhỏ ở app.

## 5. Giới hạn
- Các mức ở mục 4 chọn SAU khi xem số, trên 18 bài lặp lại nhiều kiểu; cần kiểm bằng ảnh mới.
- Ảnh xấu đo được 324 / 380: 56 ảnh của I180, I186, I194 chạy bù sau (đợt B12), Jarvis đọc tay các chỗ máy báo lệch: 1 ảnh nghi sai không báo rõ (I186 tối nặng, E thành F), chưa có người thứ hai. Gộp cả 380 ảnh: 42 ảnh (11,1 %). Bảng mục 3 giữ nguyên 324 ảnh đã soát.
- Ảnh cắt từ PDF rồi làm xấu bằng máy, không phải ảnh chụp thật. Chuẩn và soát do agent AI làm. (QC) Tiara tìm 38 ảnh sai; Jarvis đối lại thêm 3 (I168 hai ảnh, I112 một ảnh), nên con số 41 có thể còn thiếu.
- Chưa đo trong app. Chưa ai đọc từng bước lời giải của 140 bài.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Kết quả đợt B11 phần ảnh | (Delivery Lead) Jarvis Main |
| v1.01 | 2026-12-30 | v1.01 trên 140 ảnh cuối, bù 56 ảnh xấu | (Delivery Lead) Jarvis Main |
