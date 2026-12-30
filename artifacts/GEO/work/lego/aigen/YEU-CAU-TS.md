# Bộ đo TS: 210 yêu cầu soạn đề, AI tự chọn số
Phiên bản: v1.00 · 2026-12-30 · (BA) Celine · thẻ K-GEOSOL321 · chưa gọi AI

**Người sửa prompt không được mở `YEU-CAU-TS.jsonl`.** Tệp này không chép lời yêu cầu nào. Tập dượt là `YEU-CAU-TD.jsonl` (42 yêu cầu, 6 mỗi dạng).

## 1. Dạng × loại câu × mức
Mỗi ô ghi ba số: NB-TH / VD / VDC.

| Dạng | TN | DS | TLN | TL | Cộng theo mức | Số yêu cầu |
|---|---|---|---|---|---|---|
| C.KC.DT-SS | 4 / 3 / 2 | 2 / 3 / 2 | 2 / 5 / 1 | 2 / 2 / 2 | 10 / 13 / 7 | 30 |
| C.MC.NOI | 3 / 4 / 2 | 2 / 3 / 2 | 3 / 4 / 1 | 2 / 2 / 2 | 10 / 13 / 7 | 30 |
| C.SS.DT-DT | 4 / 4 / 1 | 2 / 3 / 2 | 2 / 4 / 2 | 2 / 2 / 2 | 10 / 13 / 7 | 30 |
| C.VEC.LUC | 4 / 3 / 2 | 2 / 3 / 2 | 2 / 4 / 2 | 2 / 3 / 1 | 10 / 13 / 7 | 30 |
| C.VT.THUA-NHAN | 4 / 3 / 2 | 2 / 3 / 2 | 2 / 5 / 1 | 2 / 2 / 2 | 10 / 13 / 7 | 30 |
| O.MC | 4 / 3 / 2 | 2 / 3 / 2 | 2 / 5 / 1 | 2 / 2 / 2 | 10 / 13 / 7 | 30 |
| O.VEC | 4 / 3 / 2 | 2 / 4 / 1 | 2 / 4 / 2 | 2 / 2 / 2 | 10 / 13 / 7 | 30 |
| Tổng | 27 / 23 / 13 | 14 / 22 / 13 | 15 / 31 / 10 | 14 / 15 / 13 | 70 / 91 / 49 | 210 |

Bảy dạng đều hợp cả bốn loại câu, nên không dạng nào phải bớt loại.

## 2. Cách bảo đảm khác nhau
- Viết tay từng câu, không ghép chữ từ khuôn.
- Trong một dạng, đổi ít nhất một trong bốn thứ: hình hoặc đối tượng, điều hỏi, bối cảnh, hướng khai thác (tính thuận, tìm ngược, cực trị, chứng minh, đếm, thực tế).
- Đã rà tay ý trùng giữa TS và TD rồi đổi câu bên TS. Hai bộ vẫn dùng chung một số hình quen thuộc; câu hỏi trên hình thì khác.
- Một phần lời viết tắt, thiếu dấu hoặc rất ngắn, giống cách thầy cô gõ.
- C.MC.NOI: đúng một nửa số lời ghi "chương trình cũ", nửa kia để trống.
- `python3 -B kiem_loi_ts.py` kiểm: số lượng, phân bố, lời nêu đúng loại câu, không mã dạng, không số đo viết bằng chữ số kèm đơn vị, không cặp nào giống nhau trên 80 % theo chữ (đã bỏ dấu), không 8 chữ liền nào trùng chữ sách. Script không kiểm được trùng về ý; phần đó do người rà.

## 3. Chỗ phân vân (BA đã tự chọn, PO Mia có thể đổi)
| Chỗ | Đã chọn | Độ tin cậy |
|---|---|---|
| O.VEC là phần còn lại sau bốn mã con, ranh giới mờ | Khái niệm vectơ và hệ trục, phân tích theo ba vectơ, đồng phẳng, hệ thức vectơ. Một số yêu cầu mức cao có thể bị người chấm xếp vào toạ độ vectơ hoặc tích có hướng | Vừa |
| O.MC so với hai mã con đọc tâm bán kính, viết phương trình | Không lấy hai việc đó làm điều hỏi chính; vài câu vẫn cần chúng làm bước trung gian | Khá |
| C.MC.NOI: tiếp xúc cạnh hay mặt, khối tròn xoay, nhiều quả cầu | Tính cả, miễn điều kiện chính là mặt cầu tiếp xúc | Vừa |
| Mức NB-TH, VD, VDC | Là mức thầy cô xin; không phải lời nào cũng nói ra, nên khi chấm lấy trường `muc` | Khá |
| Tự luận chứng minh | Không có đáp số, người chấm phải đọc từng bước | Chắc |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Lập 210 yêu cầu đo, khoá trước khi chạy | (BA) Celine |
