# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.05 · 2026-12-31
Người thử: (QC) Anna · thẻ K-GEOH3D57 (lượt sáu) · mã thử: `6345147e` (luật `36519b81`, giao diện `0ba4947c`), bản HEAD tách riêng.

## 1. Kết luận: CHƯA KÍN, một đề HKN-50, cả khi cờ `geo.h3d` TẮT (đang dùng). L9, L10 đã đóng
Phạm vi: HKN-50 (hỏi góc ASC = 90°). Không thấy đường lộ ở đề khác trong các việc ở mục 4.
| Lỗ | Cờ | Mức dễ | Em được gì | Ca màn (`test.fail`, `lock-asked.ui.spec.ts`) |
|---|---|---|---|---|
| **L12** cặp đối xứng SB, SD | **tắt** và bật | **Rất dễ**: 2 chạm sau "Đo dài" | góc BSD = 90°, chóp đều nên ASC = 90° | `HKN-50 cờ tắt: đo từ B tới SD…`; `HKN-50: hình chiếu B lên SD…` |
| **L11** mặt phẳng chứa SC | bật | Trung bình: đối xứng, dựng mặt, hình chiếu | AS ⊥ mặt chứa SC, góc ASC = 90° | `HKN-50: hình chiếu A lên mặt phẳng chứa SC…` |

Mức thật sự của lỗ: đề hỏi góc nên SA, SC, AC, BD vốn hiện, em vẫn suy được bằng Pytago đảo (đã chấp nhận). Cái lộ thêm là app tự xác nhận vuông góc, cùng kiểu L10 đã được coi là lỗ và vá. PO có thể chấp nhận.

## 2. L12 (nặng nhất)
Cờ tắt: mở HKN-50 đang khoá, bấm "Đo dài", chạm B, chạm cạnh SD. Màn ghi `d(B, SD) = 6 cm` (đúng bằng SB ghi theo đề) và vẽ đoạn vuông góc từ B tới đúng S.
Cờ bật: chạm B, cạnh SD, "Hình chiếu": `Điểm này đã có trên hình, đó là S.` "Trực tâm" tam giác SBD cũng ra "đó là S"; "Đường tròn ngoại tiếp" SBD ra tâm "đó là O" (trung điểm BD). Cùng phép trên tam giác SAC thì bị khoá.
Nguyên nhân: luật chỉ khoá phép vuông góc trên đúng cặp SA, SC. Cặp SB, SD là cùng góc đó nhìn từ mặt chéo kia.

## 3. L11 (đúng chỗ còn hở "mặt phẳng chứa cạnh đang hỏi")
"Đối xứng" A qua B được A′; "Mặt phẳng" S, C, A′; chọn A và mặt đó, "Hình chiếu": `đó là S`, có dấu vuông. "Đo dài" từ A tới mặt đó ghi `d(A, (SCA′)) = 6 cm`, chân ở S. "Đường vuông góc" từ A xuống mặt cũng đi qua S.
Đối xứng A qua D cho cùng mặt phẳng. Góc đường–đường khác (HKN-19, 47, 48, 49) không phải 90° nên chân vuông góc chỉ cho độ dài, mà độ dài vốn hiện.

**Gợi ý (chưa thử, PO / Tech Lead chốt):** vá từng cặp sẽ còn đường vòng. Với đề hỏi góc giữa **hai đường** (kind `angle`, 5 đề) thì khoá mọi phép vuông góc: hình chiếu (cả lên mặt), khoảng cách điểm–đường và điểm–mặt, đường / mặt vuông góc, trực tâm, ngoại tiếp. Theo mục 6 không đề nào trong 5 đề cần các phép này để làm bài. Đề đường–mặt giữ như hiện nay. Cách rẻ hơn: PO chấp nhận hoặc đổi câu hỏi HKN-50.

## 4. Đã thử, không thấy lộ
| Việc | Phạm vi | Kết quả |
|---|---|---|
| L9, L10, diện tích thiết diện (`36519b81`) | HKN-61, 50, 14, 16 | đóng; ca màn đã qua |
| Đề `unknown` (không khoá phép vuông góc) | 90 đề trong `problem-specs.json`, theo bảng `conceal` của máy chủ | **0/90** đề. Chỉ bài tự học / đề AI mô tả đại lượng lạ mới rơi vào; lúc đó mọi số đo ẩn nhưng phép vuông góc mở. Chưa thử bằng bài AI thật |
| "Đường vuông góc", "Mặt vuông góc", hình chiếu, đối xứng một bước | HKN-50, 276 phép (mức mô hình) | ngoài L12, chỗ có dấu vuông tại S đều là phép đi từ chính S, không mang tin |
| HKG-02…06 trên trình duyệt: đo từ đỉnh đầu tới các đỉnh khác, thanh cắt, chữ, `aria-*`, `title`, localStorage, trả lời API | 5 đề | không thấy chuỗi đáp số; đại lượng cùng loại khoá; HKG-02, 06 chỉ còn dữ kiện thẻ |
| Góc với tiếp tuyến, mặt tiếp xúc | đọc mã `lockReason`, không chạy riêng | đề hỏi góc thì mọi số đo loại góc khoá |
| Dựng kiểu compa (đường tròn, mặt cầu) | HKN-50 | chỉ ngoại tiếp tam giác nói được (đã tính vào L12) |
| Đường mới của Will: câu báo, ổ khoá, tên và phần trăm thiết diện, cung | `lock-asked`, HKG-02…06, đọc mã | ổ khoá không mang số; tên thiết diện là tên đỉnh hoặc "tam giác / hình tròn…"; cung góc khoá vẽ cung tròn, không đổi thành ký hiệu vuông (so bằng mắt: chấp nhận) |

Đã chấp nhận, không tính: đề hỏi góc thì độ dài hiện; tự dựng lại đề ở hình tự do; so bằng mắt.

## 5. Ca màn và dữ liệu
| Việc | Kết quả |
|---|---|
| Bộ màn e2, e3, e6 (Chromium, trước khi thêm L11, L12) | 245/247; 2 trượt là `h3d-given` (dưới), không do luật khoá |
| TC-GEO-0332 | đổi kỳ vọng: góc SAD khoá (đề HKG-01 hỏi góc). **Đổi hành vi, chờ chủ sản phẩm biết.** Sửa ca, `E3_override.txt`, sinh lại `test_cases.md`, dòng US-GEO-305-SC2 |
| Ca cùng kiểu trong e2, e3, e6 | không còn ca nào khác lệch luật |
| HKN-61 nạp hai nơi | bỏ khỏi `h3d_qc50.sql`, `lock-asked` dùng `h3d_curved.sql`; chạy chung xanh |
| `lock-asked` + `h3d-stage34` Chromium (gồm L11) | 43/43 đúng kỳ vọng |
| `lock-asked` + `measure` WebKit (gồm L11) | 40/41 |
| Ca L11, L12 (3 ca), Chromium và WebKit | đúng kỳ vọng (đỏ có đánh dấu) |

Hai chỗ trượt ngoài luật khoá, cần Dev FE xem (chưa tìm nguyên nhân, chưa so với bản trước `0ba4947c`):
- `h3d-given.ui.spec.ts`, rộng 390: chạm cạnh SA ở tỉ lệ 0,4 lại chọn SB (trượt 2/2 lượt); rộng 1024 trượt 1/2 lượt.
- WebKit, `HKG-01: chuỗi dựng nhiều bước…`: chạm điểm G đầu tiên của "Đo góc" không nhận, hai chạm sau nhận (trượt 3/3 lượt, Chromium qua).

## 6. Khoá quá tay: 17 đề góc đủ công cụ
Mức mô hình, 17 đề (HKG-01; HKN-01, 02, 04, 07, 10, 12, 18, 19, 26, 29, 30, 35, 47, 48, 49, 50): mọi độ dài giữa các đỉnh sẵn có đều hiện; 12 đề đường–mặt đều hạ được chân hai đầu mút xuống mặt của đề. Đối chiếu lời giải kho (không đọc được lời giải HKG-01 trong tệp kho MVP): các bước là chỉ ra hình chiếu lên mặt, rồi tính cạnh.
**Không đề nào thiếu công cụ cho bước chuẩn.**

## 7. Chưa thử
Bài tự học do AI mô tả (`unknown`); góc tiếp tuyến trên trình duyệt; phép hai bước trở lên ngoài L11; cờ tắt chỉ thử L12; trình đọc màn hình thật, mobile; HKG-07…09 (đề thử, bản sao HKG-01…03).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-31 | K-GEOH3D57: L9, L10 đóng; thêm L11, L12 (HKN-50, L12 cả cờ tắt); HKG-02…06; 17 đề góc đủ công cụ; TC-GEO-0332; tách dữ liệu HKN-61 | (QC) Anna |
| v1.04 | 2026-12-31 | K-GEOH3D53: L8 đóng (ẩn theo loại); thêm L9 (nhẹ), L10 (HKN-50); cờ tắt; ẩn quá tay | (QC) Anna |
| v1.03 | 2026-12-31 | K-GEOH3D50: L7 đóng; thêm L8 (git `e4fa005a`) | (QC) Anna |
| v1.02 | 2026-12-30 | K-GEOH3D43: L5, L6 đóng; thêm L7 | (QC) Anna |
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đóng; L5, L6 (git `ecccb714`) | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu, K-GEOH3D22: L1–L4 (git `6fcac9b1`) | (QC) Anna |
