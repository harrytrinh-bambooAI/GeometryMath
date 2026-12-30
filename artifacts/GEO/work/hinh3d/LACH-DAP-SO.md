# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.04 · 2026-12-31
Người thử: (QC) Anna · thẻ K-GEOH3D53 (lượt năm) · mã thử: `ab31b67d` (luật `9d1f0189`), bản HEAD tách riêng, Chromium; ca màn thêm WebKit.

## 1. Kết luận: CHƯA KÍN (một đề: HKN-50, cờ `geo.h3d` bật). Cờ tắt: KÍN. L1–L8 đã đóng
| Lỗ | Mức dễ | Số đề | Em được gì | Ca màn (`test.fail`) |
|---|---|---|---|---|
| **L10** "Hình chiếu" A lên SC trùng S | **Rất dễ**: 3 lần chạm | 1 (HKN-50, hỏi góc ASC) | đáp số 90° | `HKN-50: hình chiếu A lên SC…` |
| L9 trung điểm đường sinh đang giấu (nhẹ, **không lộ đáp số**) | Dễ: trung điểm rồi đo | 2 (HKN-41, 61, hỏi Sxq) | đường sinh = 2 × số đo | `HKN-61: nửa đường sinh…` |

## 2. L10
Tái hiện: HKN-50, cờ bật. Chạm A, chạm cạnh SC, bấm "Hình chiếu". Màn báo "Điểm này đã có trên hình, đó là S." và vẽ dấu góc vuông. Vậy AS ⊥ SC, góc ASC = 90°.
- Không phải lỗ của luật số đo: phép dựng tự nói ra quan hệ vuông góc. Có từ trước `9d1f0189`, các lượt trước tôi chưa thử.
- Chỉ đề đáp số 90° (kho có một). Cờ tắt không có nút "Hình chiếu".
- Gợi ý (chưa thử, PO / Tech Lead chốt): bỏ tên điểm và dấu vuông chưa đủ, vì hình chiếu rơi đúng đỉnh vẫn nhìn thấy. Hoặc khoá "Hình chiếu" từ đầu mút của góc đang hỏi xuống cạnh kia, hoặc PO chấp nhận và ghi quyết định.

## 3. L9
Tái hiện: HKN-61 (OM = 3 cm, SO = 4 cm). Đo SM: 🔒. Chạm đoạn SM, "Trung điểm" I, đo SI: `2,5 cm`. HKN-41: `a`.
Đáp số không hiện (còn phải nhân π·r), và đường sinh tính được bằng Pytago từ thẻ. Lỗi là ổ khoá phụ máy chủ ghi (`len:S-M`) không có tác dụng.

## 4. Đã thử, không thấy lộ
| Việc | Phạm vi | Kết quả |
|---|---|---|
| Ổ khoá đại lượng khác (L8) | HKG-01, HKN-14 | cả đại lượng trùng đáp số lẫn khác đều khoá, cùng một câu "loại nào chưa đo được" |
| Chuỗi đáp số trong thuộc tính (`title`, `aria-*`, `data-*`), chữ, localStorage | 85 đề (HKN-01…84, HKG-01), sau khi đo dữ kiện, dựng phép mặt cong, cắt, mở bảng Hình | không thấy (HKN-79 đáp số `R = a`: chữ `a` trùng ngẫu nhiên, không tính) |
| Trả lời API lúc còn khoá | 85 đề | không trường nào chứa đáp số; `help.solution` chỉ có trạng thái và giờ mở, `hints` rỗng; `/solution` 403 (HKN-16, 79) |
| Giao điểm trong mặt chéo | HKN-16, 57 | HKN-16 (hỏi độ dài): SN, NO, NA khoá; góc hiện |
| Điểm trên mặt, đường sinh, tiếp tuyến, mặt tiếp xúc, đường tròn song song, bán kính, cung lớn | đề nón, trụ, cầu | số hiện ra đều khác loại đề hỏi hoặc là dữ kiện thẻ; không có đáp số (trừ L9 ở trên) |
| Thanh cắt: diện tích, phần trăm, tên thiết diện | 85 đề, 2 vị trí, có nghiêng | không chứa đáp số; đề Sxq, mặt cầu chưa biết R: diện tích ẩn |

Cần biết (PO cân nhắc, không tính lỗi theo luật): đề hỏi độ dài thì thanh cắt in diện tích thiết diện (HKN-16 `S = 9 cm²`), app tính sẵn số trung gian cho d = 3V/S.
Đã chấp nhận, không tính: đề hỏi góc thì độ dài hiện; tự dựng lại đề ở hình tự do; khoá hết mọi số cùng loại.

## 5. Màn cờ tắt (đang dùng)
So bản trước luật (`50b5caf7`) với `ab31b67d`: HKG-01, HKN-02, 16, 47, 57, 61, sáu phép đo mỗi đề. Nút, thẻ, chữ trên hình giống hệt.
Khác duy nhất: số cùng loại đề hỏi nay khoá (góc ở HKG-01, HKN-02, 47; AC, SA ở HKN-16), đúng luật. HKN-57, 61 giống hệt.

## 6. Ẩn quá tay
- Dữ kiện trên thẻ: 177 dữ kiện (176 độ dài, 1 góc) trên 90 đề đều đo được và hiện (mức mô hình); trên trình duyệt 168 dữ kiện độ dài của 85 đề đều hiện.
- **Không đề nào khoá hết đến mức không đo được gì** (đỉnh sẵn có): đề nào cũng còn ít nhất một độ dài.
- 32 đề chỉ còn độ dài ghi trên thẻ: HKG-02, 06; HKN-03, 05, 06, 08, 09, 11, 13, 14, 15, 16, 17, 20, 22, 23, 25, 27, 28, 32, 33, 36, 41, 45, 61, 78…84. Góc vẫn đo được ở những đề có đủ ba điểm.
- HKN-84: dài 2/10 (`AB`, `SA`), góc 30/30. Đề xuất: giữ nguyên, câu cạnh ổ khoá đã nói "Góc vẫn đo được".

## 7. Ca màn
`lock-asked.ui.spec.ts`: 29 ca, Chromium và WebKit 58/58 đúng kỳ vọng (4 đỏ đã đánh dấu L9, L10). Dữ liệu: `data/h3d_qc50.sql` thêm HKN-50, 61.
| Ca sửa | Lý do |
|---|---|
| Đối chứng HKN-03, 17, 28, 36 | đổi từ độ dài sang góc: độ dài khác nay cùng loại nên khoá (HKN-16 giữ `AB = 6 cm`, dữ kiện thẻ) |
| HKG-01 điểm tự do, HKN-03 MA | câu mới nói loại nào chưa đo được, loại nào còn |
| L8 (HKG-01, HKN-14) | bỏ `test.fail`; kỳ vọng mới: cả hai số đo cùng khoá |
| Xoá: HKN-16 chuỗi trung điểm | chỉ phục vụ luật tầng dựng đã bỏ |
| Xoá: HKN-03 nháp sửa tay `u = 0,49` | chỉ phục vụ phân biệt trung điểm với điểm trượt; luật mới không xét |
| Xoá: chuỗi dựng HKN-01, 05, 08, 09 | luật không còn phụ thuộc cách dựng; giữ HKG-01 (góc), HKN-03 (độ dài) |
| Giữ: thanh trượt HKN-16, 28; mặt cắt; mặt nón | vẫn đúng với luật mới |

## 8. Chưa thử
HKG-02…06 trên trình duyệt; đo góc với tiếp tuyến, mặt tiếp xúc; dựng kiểu compa (đường tròn, mặt cầu rồi đọc "đã có"); "Đường vuông góc", "Mặt vuông góc" cho kiểu lộ như L10; thứ tự nút so giữa các đề (đọc `conceal.ts`: luật không đọc giá trị); trình đọc màn hình thật, mobile, bài AI tự học.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2026-12-31 | K-GEOH3D53: L8 đóng (ẩn theo loại); thêm L9 (nhẹ), L10 (HKN-50); cờ tắt; ẩn quá tay | (QC) Anna |
| v1.03 | 2026-12-31 | K-GEOH3D50: L7 đóng; thêm L8 (git `e4fa005a`) | (QC) Anna |
| v1.02 | 2026-12-30 | K-GEOH3D43: L5, L6 đóng; thêm L7 | (QC) Anna |
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đóng; L5, L6 (git `ecccb714`) | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu, K-GEOH3D22: L1–L4 (git `6fcac9b1`) | (QC) Anna |
