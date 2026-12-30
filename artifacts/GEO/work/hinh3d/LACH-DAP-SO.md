# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.02 · 2026-12-30
Người thử: (QC) Anna · thẻ K-GEOH3D43 (lượt ba) · mã thử: `6dc4611b` (máy chủ và bộ xem), cảnh thật của 90 đề.

## 1. Kết luận: CHƯA KÍN
L5, L6 đã đóng. Còn một đường: **L7, chuỗi trung điểm**, thuộc đề hỏi độ dài / khoảng cách, chỉ dùng nút trên màn.

| Đường | Mức dễ | Phạm vi đã đếm | Em được gì | Ca màn |
|---|---|---|---|---|
| L7 chuỗi trung điểm thành phép thử đoán | Khó: 8–9 lần "Trung điểm", phải hiểu cách chia đôi và có số để đoán | 12/26 đề độ dài chỉ với cạnh có sẵn: HKN-03, 08, 09, 11, 13, 14, 16, 20, 23, 27, 28, 45 | biết số đang đoán có đúng đáp số không | `HKN-16: chuỗi trung điểm…` (`test.fail`, K-GEOH3D43) |

Kín với những gì đã thử (mục 3, 4): công cụ đợt 1 và đợt 2 trên hình của đề dùng một phép, thanh trượt và mọi đổi hình, điểm tự đặt, nháp, hai tài khoản.

## 2. Đường còn mở: L7 · HKN-16, d(O, (SBC)) = 2,4 cm
1. Bài khoá, hình của đề. Chạm S, O, "Trung điểm" được M.
2. Lấy tiếp trung điểm của điểm vừa dựng với O hoặc S, theo thứ tự O, S, S, O, O, S, S, O (tám lần).
3. Đo từ S tới điểm cuối (cách S 307/512 · 4 cm = 2,40 cm): 🔒. Câu báo "Đây là đại lượng đề hỏi".
4. Làm tương tự để đoán 2,5 (hai lần sau bước 1): hiện `2,5 cm`.

Vì sao: luật 5.5b coi trung điểm là chỗ xác định nên vẫn so GIÁ TRỊ; nhưng trung điểm của trung điểm cho em chọn gần như mọi vị trí k/2ⁿ.
Góc nhiều khả năng cũng dò được theo cách này; chưa đếm. Cạnh ngắn hơn đáp số thì thêm "Đối xứng" để nối dài; chưa thử.
Gợi ý (chưa thử): trong `byHand`, trung điểm hay đối xứng dựng từ một điểm cũng do trung điểm hay đối xứng tạo ra thì tính là tự đặt (ẩn theo loại).
Chạm trên màn: điểm cuối có thể sát điểm cũ 2 px; vẫn đo được vì nó đang được chọn sẵn.

## 3. Kiểm lại L5, L6 và thử trên trình duyệt
| Việc | Cách thử | Kết quả |
|---|---|---|
| L5 nhánh bảng "Đặt theo đề" | ca màn, đọc mã (`5629aed0`) | bài khoá không còn bảng. Đóng |
| L5 nhánh thanh trượt, trên màn | HKN-01, 02, 26 (góc); 16, 45, HKG-06 (độ dài, khoảng cách): kéo tới vạch từng làm ổ khoá bật và một vạch khác, so toàn trang đã bỏ chữ số (chữ, mã thử, `aria-label`, `title`, nút, thứ tự DOM) | khoá ở cả hai vạch, trang giống hệt nhau. Đóng |
| Đề thể tích HKG-03 | cùng cách, đo AB | hiện ở cả hai vạch (khác loại), trang giống hệt. HKN-21 không chạy được vì thanh đã chọn không có, không tính |
| L6 nháp sửa tay | ca màn | `u` bị ép về 0,5, MA vẫn khoá. Đóng |
| Kéo đỉnh S trên màn rồi "Hình của đề" | HKN-03, 16 | về đúng hình: `AB = a`, `SO = 4 cm` |
| Hai tài khoản chung một trình duyệt | em 1 đặt trung điểm M, em 2 mở cùng bài | em 2 không thấy M; nháp em 1 còn trên máy, chỉ chứa phép dựng (đăng nhập qua màn thật thì có bước xoá, ở đây bơm phiên nên không qua) |

## 4. Đợt 2 (nút mới) trên hình của đề
Phép vét riêng ở mức mô hình: 43 đề, mọi nút × mọi cách chọn đỉnh, đoạn, mặt rồi đo vật vừa dựng: 34.463 phép dựng, 373.209 số đo, 3.027 lần đo bán kính. **0 số trùng đúng đáp số được hiện.**
Nút đã đi qua: xem danh sách trong `stage2Tools.ts` (hình chiếu, đối xứng, trung trực, đường tròn, mặt cầu, bán kính, góc, nhị diện, trọng tâm, giao điểm…).
Ổ khoá, câu báo, hàng nút: `stage2Tools.ts`, `ToolDock.tsx`, `ObjectList.tsx` không đọc danh sách ẩn (đọc mã), nên nút và danh sách vật không đổi theo đáp số.
Đổi tên, ẩn / hiện vật rồi đo: luật tính theo mã vật, không theo tên (đọc mã, chưa thử trên màn).
Giới hạn: phép vét chỉ đi một bước dựng; chuỗi hai bước trở lên chưa vét (L7 là một ví dụ). Các nút đợt 2 chưa bấm lại từng cái trên trình duyệt trong lượt này.

Một điều cần biết: trên hình của đề, khi một đại lượng KHÁC trùng đúng đáp số, nó bị khoá kèm câu "Đây là đại lượng đề hỏi". Em biết đại lượng đó bằng đáp số nhưng vẫn phải tự tính nó; chấp nhận được, trừ khi em tự chọn được vị trí (L7).

## 5. Ẩn quá tay
| Chỗ | Chi tiết |
|---|---|
| HKN-74, 75 | đề hỏi thể tích cầu; `OM = 4 cm` / `5 cm` có ngay trên thẻ dữ kiện nhưng đo OM trên hình của đề bị khoá (máy chủ gửi `len:O-M` trong danh sách ẩn). 2 trong 177 dữ kiện đo được |
| Số đo tạo trong Khám phá | vẫn khoá khi về "Hình của đề" (đã biết); đo mới thì hiện |
| Khám phá, điểm tự đặt | khoá cả dữ kiện đề cho: đúng theo 5.5b |

## 6. Ca màn
`lock-asked.ui.spec.ts`, Chromium và WebKit: 42/42 đúng kỳ vọng (40 đạt, 2 đỏ đã đánh dấu L7). Commit `6f415639`.
| Ca sửa | Lý do |
|---|---|
| HKG-01, HKN-03 (điểm tự do) | câu báo nay là "Lời giải còn khoá nên số này chưa hiện." vì khoá theo loại (5.5b), không được nói đó là đại lượng đề hỏi |
| HKN-16 "Đặt theo đề" | bảng đã bỏ khỏi bài khoá; thay bằng hai ca thanh trượt HKN-16, HKN-28 |
| HKN-03 nháp sửa tay | đã sửa ở `54208890`, bỏ `test.fail` |

Kịch bản vét: `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-lach3/` (`v11` đợt 2, `v12`, `v13` chuỗi trung điểm, `v14` ẩn quá tay); ca dò trình duyệt (không commit) trong bản sao `anna-h3d`.
**Chưa thử:** mặt cắt, mặt cong, Oxyz (ngoài phạm vi); trình đọc màn hình thật; bài AI tự học; chuỗi dựng nhiều bước ngoài trung điểm.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-30 | K-GEOH3D43: L5, L6 đóng; thêm L7; vét đợt 2; ẩn quá tay | (QC) Anna |
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đóng; L5, L6 (chi tiết trong git `ecccb714`) | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu, K-GEOH3D22: L1–L4 (git `6fcac9b1`) | (QC) Anna |
