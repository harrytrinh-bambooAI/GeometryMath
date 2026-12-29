# Đọc từng bước 35 câu AI soạn về ứng dụng vectơ và hình không gian thực tế
Phiên bản: v1.00 · 2026-12-30 · (QC) June · thẻ K-GEOSOL289

Đọc mọi câu trong gói, từng bước, kể cả chiều của lực, góc giữa lực và đường đi, đơn vị, giả thiết AI thêm. Tính lại bằng máy từ đề 34 câu có số, kể cả mọi phương án trắc nghiệm: 34/34 khớp. Câu còn lại (G094) là câu nhận biết, đọc bằng mắt. Dữ liệu từng câu ở `DOC-PV.jsonl`.

## 1. Kết quả
| Đáp số | nặng | vừa | nhẹ | không lỗi | Tổng |
|---|---|---|---|---|---|
| Khớp | 0 | 0 | 1 | 34 | 35 |
| Lệch | 0 | 0 | 0 | 0 | 0 |

Đề đạt 35/35, đúng loại câu 35/35 (17 trắc nghiệm, 14 trả lời ngắn, 4 tự luận). Không câu nào có ý chứng minh. Trắc nghiệm có hai phương án đúng: 0/17.

## 2. Theo nhóm
| Nhóm | Số câu đọc | Khớp | nặng + vừa | nhẹ | không lỗi |
|---|---|---|---|---|---|
| P, ứng dụng vectơ | 24 | 24 | 0 | 0 | 24 |
| P, hình không gian thực tế | 6 | 6 | 0 | 1 | 5 |
| G, ứng dụng vectơ (O.VEC.LUC) | 5 | 5 | 0 | 0 | 5 |

Hình không gian thực tế gồm: P002, P015, P020, P029, P034, P044.

## 3. Lỗi nặng, lỗi vừa
Không có.

## 4. Lỗi nhẹ
- **P034**, bước 1: "Vì đường nóc nằm chính giữa bề rộng nhà và cao hơn trần $2$ m nên $H$ là trung điểm của $AD$", chưa nêu vì sao $H$ nằm trên $AD$. Cần $AE\perp AB$, đến bước 2 mới nêu. Khẳng định đúng.

## 5. Điểm xem kỹ theo yêu cầu của thẻ
- **Chiều của lực và góc:** không thấy sai. Trọng lực khi kéo lên dốc lấy góc 120° (P040), khi trượt xuống lấy 60° (G090) và 85° (G095); công của lực ma sát mang dấu âm (P040).
- **Đơn vị:** không thấy sai. Có đổi m³ sang lít (P015), m sang km và giờ sang phút (P037), tấn sang kg và J sang kJ (G095).
- **Giả thiết AI thêm:** đều hợp lí và không làm đổi bài. Có báo ở P033, P034, P038, G090.
- **Tầm kiến thức:** các câu lực, công, vận tốc giải bằng tổng vectơ, tích vô hướng hoặc phân tích theo hai phương vuông góc, hợp Toán 12. P030 và P047 dùng $\vec F=m\vec a$, P035 dùng định luật III Newton, đều do thầy cô nêu hoặc yêu cầu cần đến.

## 6. Lặp lại từ hai lần
- Thêm giả thiết hoặc diễn giải lại mà không báo ở chưa chắc: P037 và P048 (bờ sông thẳng, song song), P033 (dây "không dãn"), G095 (đổi $A=F.d$ thành tích vô hướng, trong khi G090 cùng tình huống có báo). Không làm đổi bài nên không tính là lỗi.

## 7. Câu nghi chuẩn sai
Không có.

## 8. Giới hạn của kết luận
- Đa số là bài ngắn, 2 đến 5 bước; không có câu đúng sai, câu nhiều ý hay câu chứng minh. Kết quả không nói gì về các loại đó.
- 35 câu không lỗi nặng hay vừa chưa chứng tỏ tỉ lệ lỗi bằng 0: với cỡ mẫu này, tỉ lệ thật vẫn có thể tới khoảng 8% (mức tin cậy 95%).
- Nhóm hình không gian thực tế và nhóm G ít câu, bằng chứng yếu hơn.
- G092 (O.VEC.LUC, $F=ma$) thuộc bộ T6 nhưng không có trong gói nên không được đánh giá.

## Lịch sử
- v1.00 · 2026-12-30 · đọc đủ 35 câu · (QC) June
