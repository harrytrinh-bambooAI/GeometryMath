# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.07 · 2026-12-31
Người thử: (QC) Anna · thẻ K-GEOH3D70 (lượt tám) · mã thử: `b46b8394` (chứa `3c89c449`), bản HEAD chép riêng. `T` = thư mục tạm của phiên, không commit.

## 1. Kết luận: CHƯA KÍN, đề góc đường–đường, khi cờ `geo.h3d` BẬT (L14). L1–L13 đã kín; cờ TẮT không thấy đường lộ
Phạm vi: các đề góc đường–đường HKN-19, 47, 48, 49, 50 (L14 lộ ở HKN-50; HKN-19, 49 cùng nút nhưng chân chiếu chỉ nói điều đã biết về hình lập phương; 47, 48 là nón, không có mặt để chọn), ba đề đường–mặt HKG-01, HKN-01, 26, và các ca đã có.

| Lỗ | Cờ | Mức | Em được gì |
|---|---|---|---|
| **L14** nút "Hình chiếu lên mặt" (chọn một đoạn và một mặt) | bật (tắt: không có bảng "Hình") | Khó: cần biết hình chiếu của một đoạn nói gì về đường vuông góc; 5 thao tác | hai phép hạ chân bị khoá nhưng màn vẫn vẽ đoạn nối hai chân, không báo gì; lộ góc đề hỏi |

## 2. L14 (mới)
Đề HKN-50 đang khoá:
1. Công cụ "Điểm" chạm AD, "Trung điểm" (M).
2. Chọn B, M, "Đối xứng" B qua M (B′).
3. Công cụ "Mặt phẳng": S, A, B′.
4. Công cụ "Đường": C, B′.
5. Chọn mặt vừa dựng và đoạn CB′, bấm "Hình chiếu lên mặt". Màn vẽ thêm đoạn SB′.

Nguyên nhân: `shadow` (`stage2Tools.ts`) gọi hai phép `foot` qua `chain`; cả hai bị khoá, nhưng hàm vẫn tự tính toạ độ hai chân, tìm điểm có sẵn trùng chỗ rồi `addBuild` một đoạn `seg`. Đoạn là liên thuộc nên qua luật khoá, và kết quả của nó đè mất câu báo khoá.
Gợi ý (Dev FE): phép hạ chân không thành (khoá hoặc lỗi) thì trả luôn kết quả đó, không nối. Lúc soạn mục này đã có bản vá đang làm dở trong cùng worktree (chưa commit): QC **chưa thử** bản đó.
Ca đỏ: `lockKinds.test.ts` "L14: …" (`todo`), `lock-asked.ui.spec.ts` "HKN-50: hình chiếu đoạn lên mặt không vẽ gì khi phép vuông góc đang khoá" (`test.fail`). Ảnh: `T/anna-h70/l14-*.png`.

Cùng hàm, không thuộc luật khoá (cho Dev FE): mặt chọn là mặt dựng thêm không có tên đỉnh (mặt cắt, mặt trung trực, mặt song song, mặt mở rộng) thì bấm nút này ném `TypeError` (`at(names[0])` không có). Thấy ở mức mô hình, kể cả bài không khoá.

## 3. Bảng loại phép × kết quả thử (theo TECH 5.5b v1.13)
Cách thử: (a) bảng ca `lockKinds.test.ts` (mọi loại `Def`, năm đề góc đường–đường); (b) đi ngẫu nhiên đúng các nút của màn, mỗi chuỗi tới 6 thao tác, chạy song song trên đề thật và một hình bị đổi kích thước để góc đề hỏi khác đi, so câu báo, điểm "đó là…", vật thêm, đường, mặt, ô vuông, số ẩn hay hiện. Khoảng 74 nghìn bước; nón đi cùng.

| Loại phép được cho | Kết quả |
|---|---|
| `onLine`, `meetLL`, `seg`, `by3`, `extend`, `meetLP`, `meetPP`, song song | Khác nhau giữa hai hình chỉ ở trùng điểm do tỉ lệ độ dài: chấp nhận |
| `centroid`, trọng tâm, nội tiếp, trung tuyến, phân giác | trùng điểm chỉ khi tam giác cân, đều: đọc được bằng đo độ dài, chấp nhận |
| **Đường tròn nội tiếp**, **tâm** của nó, tâm mặt | dựng được hay không, trùng điểm: chỉ theo độ dài cạnh. Không thấy đường lộ |
| **Mặt cầu nội tiếp** (của khối), tâm của nó | như trên. Không thấy đường lộ |
| **Điểm trên mặt**, điểm trên đường tròn đáy | đặt theo tham số, không thử được điểm có thuộc mặt. Không thấy đường lộ |
| Thiết diện (ngang, qua ba điểm, qua cạnh, song song mặt) của khối, nón | diện tích thiết diện hiện (khác loại, đúng luật; em tự suy). Trụ, cầu: kho không có đề góc đường–đường, chỉ có ca mô hình |
| Mặt cầu theo bán kính, qua một điểm | không có phép cắt mặt cầu dựng thêm (cắt chỉ cắt khối). Không thấy đường lộ |
| Mặt cầu qua các điểm (ngoại tiếp) | khoá, đúng bảng |
| Đối xứng qua điểm, chiếu song song | không tự nói vuông góc; đối xứng qua điểm là bước 2 của L14 |
| Đo độ dài, góc ba điểm, góc hai đường, bán kính, cung | số ẩn theo loại; góc ẩn không vẽ ô vuông |
| Câu "Điểm này đã có trên hình, đó là …" | chỉ từ phép đã cho; không mang tin ngoài độ dài |
| Nút ghép "Hình chiếu lên mặt" | **L14** (nút không phải một loại `Def` nên bảng ca không thấy) |

Đi ngẫu nhiên không tự tìm ra L14 (cần đúng một mặt vuông góc dựng khéo); L14 tìm bằng đọc mã rồi dựng tay. Vì vậy "không thấy đường lộ" ở trên không phải chứng minh.

**Đề tỉ số, góc hai mặt, thiết diện** (kho không có; máy chủ gửi `ask:unknown`): dựng thử trên chóp đều tự đặt. Số đo, diện tích, thể tích, tỉ số trên thanh cắt đều ẩn. Còn một phép thử đoán: cắt khối ra đỉnh mới trên cạnh, rồi chia cạnh đó theo tỉ lệ đoán; đoán trúng thì màn báo "đó là P", lộ tỉ số. Mức trung bình, 2–3 thao tác, chỉ với đề tỉ số do AI mô tả. PO chốt trước khi có đề loại này. Phép vuông góc không khoá ở `unknown`: đã chấp nhận (5.5b).

## 4. Thử lại L1–L13
| Lỗ | Kết quả | Cách thử |
|---|---|---|
| L1–L4, L6–L12 | Đã kín, cờ bật và tắt như bảng v1.06 | chạy lại ca mô hình (`npm test`) và ca màn `lock-asked`, `measure`, `h3d-kept`, `drag.iphone` |
| L5 | Đã kín (cờ bật) | ca thanh trượt HKN-16, 28 |
| L13 tiếp diện | Đã kín | ca màn chạy đúng bước cũ (nay đạt, hết `test.fail`), ca mô hình năm phép tiếp xúc |

## 5. Ca tự động
| Bộ | Kết quả |
|---|---|
| `npm test` (web), tại `3c89c449` + ca L14 | 699 ca: 698 đạt, 1 `todo` (L14) |
| `lock-asked`, `measure`, `h3d-kept`, `drag.iphone` | 94/94 đúng kỳ vọng, hai trình duyệt (L14 đỏ có đánh dấu) |
| `h3d-given` 10 lượt mỗi ca, hai trình duyệt | 80/80 |

`h3d-given` 1024 "chạm SA trúng SB": **không tái hiện được** (20 lượt chưa sửa, 80 lượt sau sửa). Đo lúc hình đứng yên: chỗ chạm trên SA cách SB 18 px, bán kính bắt đường nhỏ hơn, nên app không chọn nhầm ở trạng thái đứng yên; ngay sau khi thêm dữ kiện khung vẽ không đổi cỡ trong lượt đo. Cùng họ "toạ độ đọc lúc khung còn đổi" là khả năng nhiều nhất, chưa chứng minh. Đã thêm `settled` trước mỗi lần chạm cạnh; không đổi kỳ vọng.

## 6. Khoá quá tay: 17 đề góc đủ công cụ
Mức mô hình, 17 đề (HKG-01; HKN-01, 02, 04, 07, 10, 12, 18, 19, 26, 29, 30, 35, 47, 48, 49, 50): mọi độ dài giữa các đỉnh sẵn có đều hiện; 12 đề đường–mặt đều hạ được chân hai đầu mút xuống mặt của đề. Đối chiếu lời giải kho (không đọc được lời giải HKG-01 trong tệp kho MVP): các bước là chỉ ra hình chiếu lên mặt, rồi tính cạnh.
**Không đề nào thiếu công cụ cho bước chuẩn.**

## 7. Chưa thử
Bài tự học do AI mô tả (`unknown`, cần gọi API AI, mới thử mô hình tự đặt); đề trụ, cầu hỏi góc (kho không có); chuỗi dài trên đề đường–mặt ngoài HKG-01, HKN-01, 26; iPad thật, điện thoại thật, trình đọc màn hình.
Ghi chú repo công khai: `TECH-HINH-3D.md` 5.5b và vài chú thích trong mã, ca cũ còn câu nói thẳng góc của HKN-50 (ngoài quyền sửa của lượt này).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.07 | 2026-12-31 | K-GEOH3D70: L1–L13 thử lại; thêm L14 (nút "Hình chiếu lên mặt"); bảng loại phép; đề tỉ số dựng thử; bỏ đáp số khỏi tên ca HKN-50 | (QC) Anna |
| v1.06 | 2026-12-31 | K-GEOH3D67: L1–L12 kín; thêm L13 (tiếp diện, HKN-50, cờ bật); 15 đề qua ô tỉ số, Vị trí, cắt, Khám phá, Oxyz; sửa ba ca đỏ | (QC) Anna |
| v1.05 | 2026-12-31 | K-GEOH3D57: L9, L10 đóng; thêm L11, L12 (HKN-50, L12 cả cờ tắt); HKG-02…06; 17 đề góc đủ công cụ; TC-GEO-0332; tách dữ liệu HKN-61 | (QC) Anna |
| v1.04 | 2026-12-31 | K-GEOH3D53: L8 đóng (ẩn theo loại); thêm L9 (nhẹ), L10 (HKN-50); cờ tắt; ẩn quá tay | (QC) Anna |
| v1.03 | 2026-12-31 | K-GEOH3D50: L7 đóng; thêm L8 (git `e4fa005a`) | (QC) Anna |
| v1.02 | 2026-12-30 | K-GEOH3D43: L5, L6 đóng; thêm L7 | (QC) Anna |
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đóng; L5, L6 (git `ecccb714`) | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu, K-GEOH3D22: L1–L4 (git `6fcac9b1`) | (QC) Anna |
