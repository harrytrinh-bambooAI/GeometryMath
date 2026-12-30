# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.06 · 2026-12-31
Người thử: (QC) Anna · thẻ K-GEOH3D67 (lượt bảy) · mã thử: `d8c6948b`, bản HEAD tách riêng. `T` = thư mục tạm của phiên, không commit.

## 1. Kết luận: CHƯA KÍN, một đề HKN-50, khi cờ `geo.h3d` BẬT (L13). L1–L12 đã kín; cờ TẮT không thấy đường lộ
Phạm vi: 15 đề đang khoá (HKG-01; HKN-01, 03, 05, 13, 14, 16, 21, 28, 36, 44, 47, 48, 50, 61): góc đường–mặt, góc đường–đường, khoảng cách điểm–mặt, khoảng cách hai đường, độ dài, thể tích, diện tích xung quanh. Mã thử: `d8c6948b` (app), ca màn sửa ở lượt này.

| Lỗ | Cờ | Mức | Em được gì |
|---|---|---|---|
| **L13** tiếp diện của mặt cầu | bật (tắt: không có nút mặt cầu) | Trung bình đến khó: cần biết tiếp diện vuông góc bán kính; 4 việc | màn báo "đó là C": mặt vuông góc AS tại S chứa SC, góc ASC = 90° |

## 2. L13 (mới)
Đề HKN-50 đang khoá, hình của đề:
1. Chạm A, S, "Mặt cầu", "Tâm A, qua S".
2. Bảng "Hình": chọn mặt cầu, chạm S, "Mặt tiếp xúc".
3. Công cụ "Đường" nối A, C.
4. Bảng "Hình": chọn mặt tiếp xúc, chạm đoạn AC, "Giao điểm". Màn ghi `Điểm này đã có trên hình, đó là C.`

Nguyên nhân: `perpendicular()` (`model.ts`) khoá hình chiếu, đường và mặt vuông góc, trực tâm, ngoại tiếp… nhưng không có `tangentPlane`. Cùng họ, đọc mã thấy cũng chưa nằm trong danh sách (chưa thử): `tangentLine`, `touchFrom`, `touchCircle`, `tangentThrough`.
Gợi ý (PO / Tech Lead chốt): đề góc đường–đường khoá cả năm phép tiếp xúc trên; không đề nào trong năm đề cần chúng.
Ca màn: `HKN-50: tiếp diện tại S không cho biết góc ASC vuông` (`lock-asked.ui.spec.ts`, `test.fail`). Ảnh: `T/anna-h67/hkn50-1-giao-diem.png`.

## 3. Thử lại L1–L12
| Lỗ | Cờ bật | Cờ tắt | Cách thử lượt này |
|---|---|---|---|
| L1 chia lệch tỉ lệ | Đã kín | Đã kín | ca mô hình; đo trên điểm dựng (chuỗi HKG-01, HKN-03); điểm chia / điểm tự do rồi đo (HKN-03, 14, 16, cờ tắt) |
| L2 đổi vai đỉnh | Đã kín | Không có Khám phá | Khám phá đổi đáy rồi đo đại lượng đề hỏi: vẫn khoá (HKG-01; HKN-01, 03, 14, 16, 50); ca mô hình (HKN-26 không nạp dữ liệu màn) |
| L3 thanh trượt mang giá trị thật | Đã kín | Không có thanh | ca mô hình; ca màn thanh trượt HKN-16, 28 |
| L4 điểm chạy đúng chỗ | Đã kín | Đã kín | thanh "Vị trí" không ghi số, không `output` khi khoá; MA khoá |
| L5 ổ khoá thành phép thử đoán | Đã kín | Không có thanh | ca màn HKN-16, 28 (10 lượt mỗi ca, hai trình duyệt) |
| L6 nháp sửa tay | Đã kín | Đã kín | sửa `u` trong nháp, tải lại, đo: khoá (HKN-03, 14, 16) |
| L7 chuỗi trung điểm | Đã kín | Đã kín | ca màn chuỗi dựng; ca mô hình |
| L8 ổ khoá trên đại lượng khác | Đã kín | Đã kín | ca màn HKG-01, HKN-14 |
| L9 nửa đường sinh | Đã kín | Đã kín | ca màn + thử cờ tắt HKN-61 |
| L10 hình chiếu A lên SC | Đã kín | Đã kín | ca màn; cờ tắt đo A tới SC bị từ chối |
| L11 mặt chứa SC | Đã kín | Không có nút đối xứng | ca màn (10 lượt mỗi trình duyệt) |
| L12 cặp SB, SD | Đã kín | Đã kín | hai ca màn; thử tay cờ tắt B tới SD |

## 4. Đường mới đã thử trên 15 đề
| Phép | Kết quả |
|---|---|
| Ô tỉ số, thanh "Vị trí", hoàn tác và làm lại, tải lại trang (nháp bài) | không thấy chuỗi đáp số, số đo không tự mở |
| "Cắt khối" | có đề góc in diện tích thiết diện (đại lượng khác loại, đúng luật); đề thể tích, diện tích, độ dài không in |
| Khám phá trên bài đang khoá, đổi đáy, kéo đỉnh S, "Hình của đề", hoàn tác, tải lại | đại lượng cùng loại vẫn khoá khi hình đã đổi; số chỉ hiện ở dữ kiện thẻ hoặc loại khác |
| Nháp Khám phá và nháp bài | khoá riêng (`~kp:<thẻ>` và theo bài), đọc mã; Khám phá ở trang riêng không mang số của đề |
| Oxyz | bài đang khoá không có đường mở sang; vào `/hs/kham-pha/oxyz` sau đó: nháp máy không có gì của đề. Em tự gõ toạ độ từ đề rồi tính trong Oxyz là **chấp nhận** |
| Tiếp tuyến, mặt tiếp xúc | L13 |

Đã chấp nhận, không tính: tự suy từ độ dài đã biết (DECISIONS 31/12 01:42), ví dụ dựng mặt cầu rồi thử S có nằm trên nó; tự dựng lại đề ở hình tự do; so bằng mắt.

## 5. Ca tự động
| Ca đỏ ở THU-DOT-1 và lượt này | Nguyên nhân | Sửa |
|---|---|---|
| `drag.iphone` | kỳ vọng cũ, kéo đỉnh đã về sau cờ | hai ca: cờ bật kéo đổi đường cao; cờ tắt chỉ xoay |
| `h3d-kept` chập chờn (WebKit, lượt này 1/6) | ca chạm khi khung vẽ còn đang đổi cỡ (626 → 936), toạ độ đọc trước bị cũ | chờ hình đứng yên (`settled`) |
| `lock-asked` HKN-50 mặt chứa SC (WebKit) | cùng nguyên nhân sau bước "Đối xứng" | như trên |
| `lock-asked` HKN-16 thanh trượt (WebKit, lần đầu thấy lượt này) | cùng nguyên nhân sau khi đóng bảng | như trên |

Không nới kỳ vọng nào. Chạy lặp 10 lượt mỗi ca trên từng trình duyệt của ca: 100/100. Ca mô hình viewer (`npm test`): 683/683.
Lượt cuối: `lock-asked`, `measure`, `h3d-kept`, `drag.iphone` 90/90 đúng kỳ vọng (gồm L13 đỏ có đánh dấu trên Chromium và WebKit).

Thấy thêm, không thuộc luật khoá (cho Dev FE): 1280 × 720, Khám phá HKN-50, kéo đỉnh S lên thì đỉnh C ra ngoài khung vẽ, chạm không được cho tới khi thu nhỏ. Ảnh: `T/anna-h67/keo-dinh-C-bi-cat.png`.

## 6. Khoá quá tay: 17 đề góc đủ công cụ
Mức mô hình, 17 đề (HKG-01; HKN-01, 02, 04, 07, 10, 12, 18, 19, 26, 29, 30, 35, 47, 48, 49, 50): mọi độ dài giữa các đỉnh sẵn có đều hiện; 12 đề đường–mặt đều hạ được chân hai đầu mút xuống mặt của đề. Đối chiếu lời giải kho (không đọc được lời giải HKG-01 trong tệp kho MVP): các bước là chỉ ra hình chiếu lên mặt, rồi tính cạnh.
**Không đề nào thiếu công cụ cho bước chuẩn.**

## 7. Chưa thử
Bài tự học do AI mô tả (`unknown`, cần gọi API AI); đề hỏi tỉ số, góc hai mặt, thiết diện (bộ dữ liệu màn không có đề loại này; luật `unknown` / `alp` chỉ kiểm ở ca mô hình); bốn phép tiếp xúc còn lại của L13; mặt cầu tâm O rồi dùng tiếp diện; bản `2e56d107` của Hank (chỉ đụng Oxyz) và phần Hank chưa commit; iPad, điện thoại thật, trình đọc màn hình.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.06 | 2026-12-31 | K-GEOH3D67: L1–L12 kín; thêm L13 (tiếp diện, HKN-50, cờ bật); 15 đề qua ô tỉ số, Vị trí, cắt, Khám phá, Oxyz; sửa ba ca đỏ | (QC) Anna |
| v1.05 | 2026-12-31 | K-GEOH3D57: L9, L10 đóng; thêm L11, L12 (HKN-50, L12 cả cờ tắt); HKG-02…06; 17 đề góc đủ công cụ; TC-GEO-0332; tách dữ liệu HKN-61 | (QC) Anna |
| v1.04 | 2026-12-31 | K-GEOH3D53: L8 đóng (ẩn theo loại); thêm L9 (nhẹ), L10 (HKN-50); cờ tắt; ẩn quá tay | (QC) Anna |
| v1.03 | 2026-12-31 | K-GEOH3D50: L7 đóng; thêm L8 (git `e4fa005a`) | (QC) Anna |
| v1.02 | 2026-12-30 | K-GEOH3D43: L5, L6 đóng; thêm L7 | (QC) Anna |
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đóng; L5, L6 (git `ecccb714`) | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu, K-GEOH3D22: L1–L4 (git `6fcac9b1`) | (QC) Anna |
