# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.03 · 2026-12-31
Người thử: (QC) Anna · thẻ K-GEOH3D50 (lượt bốn) · mã thử: `d6a6de98`, bản HEAD tách riêng, cảnh thật của 90 đề.

## 1. Kết luận: CHƯA KÍN (còn L8). L1–L7 đã đóng
| Đường | Mức dễ | Phạm vi đã đếm | Em được gì | Ca màn |
|---|---|---|---|---|
| L8 ổ khoá trên đại lượng KHÁC bằng đáp số | **Rất dễ**: 1 lần đo, không dựng gì | 41 đề chóp, hộp, lăng trụ hỏi độ dài, góc, khoảng cách, bán kính: 25 đề chỉ với đỉnh sẵn có; 31 đề nếu thêm một lần "Trung điểm" | đọc được đáp số, hoặc thử được số đang đoán | `HKG-01`, `HKN-14: ổ khoá trên đại lượng khác…` (`test.fail`) |

Kín với những gì đã thử (mục 3–6): mọi chuỗi từ hai bước dựng, điểm tự đặt, Khám phá, thanh trượt, mặt cắt, điểm trên mặt nón, không gian Oxyz.

## 2. Đường còn mở: L8
Tái hiện 1, HKG-01 (hỏi góc SD với đáy, 45°): "Đo góc" B, A, C trên đáy vuông: 🔒 "Đây là đại lượng đề hỏi". Đo A, B, C: `90°`. Em biết đáp số là góc giữa đường chéo và cạnh hình vuông.
Tái hiện 2, HKN-14 (hỏi SO = a√2/2): đo AO: 🔒. Đo AC: `a√2`. Đáp số là nửa AC.
Thử đoán: đoán số nào thì đo một đại lượng em biết đúng bằng số đó. Khoá là trúng, ra số là trật.
Luật 90° − x và 180° − x làm góc phụ, góc bù của đáp số cũng khoá (HKN-07 hỏi 30°: khoá cả góc BSC).

| Số đo bị khoá dù không phải đại lượng hỏi, nằm trên MỘT mặt của khối (nhìn là tính được) | Số đề | Đề |
|---|---|---|
| chỉ đỉnh sẵn có | 16 | HKG-01, 02; HKN-02, 04, 07, 12, 14, 15, 18, 29, 30, 35, 50, 79, 80, 83 |
| thêm trung điểm cạnh, đường chéo | 25 | 16 đề trên và HKG-06; HKN-03, 05, 08, 20, 23, 26, 33, 45 |

HKN-15 chỉ khoá cạnh đối xứng với cạnh đề hỏi (SB, SC, SD), em không được thêm gì.
Bán kính (HKG-06, HKN-45, 79, 80, 83): độ dài bằng R bị khoá, nên em dò được R.
Đề khối tròn (HKN-47, 48) không nằm trong phép đếm.
Vì sao: tầng 0 và 1 vẫn so GIÁ TRỊ (`conceal.ts` R2), đúng TECH 5.5b v1.05; luật làm đúng nhưng mục tiêu không đạt.
**Gợi ý (chưa thử, PO / Tech Lead chốt):** hình của đề cũng theo luật "cùng loại", chỉ hiện dữ kiện trên thẻ đề. Đổi lại: đề hỏi góc thì mất mọi số góc; đề hỏi độ dài thì chỉ còn dữ kiện đề cho. Chấp nhận L8 cũng được, nhưng phải ghi quyết định: tiêu chí "không thử được số đang đoán" khi đó không đạt.

## 3. Chuỗi nhiều bước (trên trình duyệt)
HKG-01, HKN-01 (góc), HKN-03, 05, 08, 09 (độ dài, khoảng cách): trung điểm → trọng tâm → đối xứng → trung điểm, riêng HKN-03 thêm hình chiếu; ba số đo mỗi đề đều khoá, nhãn không có chữ số, trang không chứa đáp số. L7 (chuỗi trung điểm HKN-16): đoán 2,4 và 2,5 đều khoá.
Giao điểm và đề thể tích không bấm được ổn định trong ca tự động, chưa thử trên màn lượt này. Hình chiếu ở đề khác HKN-03 cũng vậy (vật đè nhau). Phép kiểm của Dev (`conceal.chain.test.ts`) tôi không chạy và không dựa vào.

## 4. Mặt cắt, mặt cong
| Việc | Kết quả |
|---|---|
| HKN-14, HKN-16: cắt, dời 30 / 50 / 70 %, nghiêng 15°, −20° | tên thiết diện, chữ phần trăm, chữ và thuộc tính trong thanh cắt (`aria-*`) không chứa đáp số; đo đỉnh thiết diện: khoá |
| HKN-47, 48 (nón, hỏi góc): "Điểm trên mặt" rồi đo ba góc | khoá cả ba; độ dài đường sinh hiện (khác loại) |

Cần biết: thanh cắt in **diện tích thiết diện và tỉ lệ thể tích** trên bài hỏi độ dài (ví dụ HKN-16 `S = 9 cm²`). Không phải ổ khoá, nhưng app tính sẵn số trung gian (d = 3V/S). PO cân nhắc.
Chưa thử: đường sinh, tiếp tuyến, mặt phẳng tiếp xúc, đo cung và bán kính trên màn (các điểm trên mặt cong là điểm tự đặt nên theo mã là khoá theo loại).

## 5. Dữ kiện trên thẻ
176 dữ kiện độ dài đo được trên 90 đề: 0 bị khoá (mức mô hình). HKN-74, 75 (`OM`) nay hiện đúng. Ẩn quá tay còn lại chính là L8 nhìn từ phía kia.

## 6. Oxyz
Màn làm bài chỉ có nút "Oxyz" bật ba trục, không có số. Không gian Oxyz (`/hs/kham-pha/oxyz`) là màn riêng, trống, nháp lưu riêng theo em; không có lối mang hình hay đại lượng của đề sang (đọc mã `Explore.tsx`, `oxyzDraft.ts`). Em tự gõ lại đề là đã chấp nhận.

## 7. Ca màn
`lock-asked.ui.spec.ts`, Chromium và WebKit: 66/66 đúng kỳ vọng (62 đạt, 4 đỏ đã đánh dấu L8). Dữ liệu thêm: `data/h3d_qc50.sql`.
| Ca sửa | Lý do |
|---|---|
| HKN-16 chuỗi trung điểm | bỏ `test.fail`; kỳ vọng mới: cả hai số đoán đều KHOÁ (luật tầng dựng), thay cho "hai lần giống nhau" |
| Thêm 6 ca chuỗi, 2 ca L8, 2 ca mặt cắt, 2 ca mặt nón | lượt này |

Đáp số trong ca lấy từ `catalog-mvp.json`; phép đếm L8 dùng hàm tính riêng, không dùng mã của Dev. Kịch bản: `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-h50/` (`v1` đếm L8, `v2` dữ kiện thẻ).
**Chưa thử:** trình đọc màn hình thật, bài AI tự học, mobile.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-31 | K-GEOH3D50: L7 đóng; thêm L8 (khoá theo giá trị ở tầng 0, 1); mặt cắt, mặt nón, Oxyz | (QC) Anna |
| v1.02 | 2026-12-30 | K-GEOH3D43: L5, L6 đóng; thêm L7; vét đợt 2; ẩn quá tay | (QC) Anna |
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đóng; L5, L6 (chi tiết trong git `ecccb714`) | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu, K-GEOH3D22: L1–L4 (git `6fcac9b1`) | (QC) Anna |
