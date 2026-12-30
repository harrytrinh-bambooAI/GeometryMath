# Độ mượt khi kéo trên màn dựng hình 3D
Phiên bản: v1.00 · 2026-12-31 · (Dev FE) Will · thẻ K-GEOH3D51

## Kết luận
Ở tốc độ máy thật, mọi ca có p95 dưới 7 ms mỗi khung, đạt đích 16 ms. Không sửa mã vì độ mượt, không đổi kiến trúc.
Khi bóp CPU chậm 4 lần (giả điện thoại yếu), trung vị 7,5–13 ms, p95 12–22 ms (một lượt 29 ms): **vượt 16 ms ở nhiều ca**.

## Cách đo
- Chromium không giao diện (Playwright), 1366×768, bản build React production, giữ tên hàm + sourcemap, cờ `geo.h3d`.
- Hình chóp, nón, cầu ở "Khám phá hình", mỗi hình dựng thêm ít nhất 10 vật (17–27 thao tác), có một mặt cắt.
- Ba động tác: kéo mặt cắt, kéo đỉnh (chóp, nón: S; cầu: M), xoay. Mỗi lượt 120 lần di chuột, cách 20 ms; 3 lượt mỗi ca.
- Thời gian khung = tổng thời gian luồng chính bận (performance trace, `RunTask`) giữa hai `pointermove`.
- Tính, React: mẫu CPU 200 µs chia theo sourcemap (`.ts` là tính; `react*` và `.tsx` là React). Vẽ: style, layout, paint.
- Chưa tính: luồng raster / GPU, thiết bị thật, Safari.

## Tải máy lúc đo (10 lõi, máy dùng chung)
- Bản gốc 6a16d8dd: tải 12–19. Bản sau a–g: 17–20. Bóp CPU 4 lần: 13–20.
- Lần đo trước (34–49 ms, tải 50) dùng cách khác nên không so trực tiếp được.

## Số đo (ms; trung vị của 3 lượt)
| Hình | Động tác | Trước: trung vị / p95 | Sau: trung vị / p95 | Sau: tính / React / vẽ (trung bình) | CPU chậm 4×: trung vị / p95 (p95 3 lượt) |
|---|---|---|---|---|---|
| Chóp | Kéo mặt cắt | 3.7 / 5.3 | 3.4 / 4.4 | 0.5 / 0.6 / 1.0 | 12.5 / 17.6 (16.7–17.9) |
| Chóp | Kéo đỉnh | 3.1 / 4.3 | 3.0 / 4.4 | 0.4 / 0.3 / 0.8 | 10.7 / 17.6 (13.9–17.8) |
| Chóp | Xoay | 2.8 / 4.1 | 2.0 / 2.9 | 0.3 / 0.1 / 0.6 | 11.4 / 17.3 (15.6–19.2) |
| Nón | Kéo mặt cắt | 2.0 / 4.3 | 3.1 / 4.2 | 0.4 / 0.4 / 0.8 | 13.1 / 17.1 (16.3–20.0) |
| Nón | Kéo đỉnh | 3.3 / 6.4 | 3.0 / 5.3 | 0.5 / 0.1 / 0.7 | 11.2 / 18.0 (15.4–18.3) |
| Nón | Xoay | 2.9 / 5.2 | 3.0 / 5.0 | 0.5 / 0.3 / 0.8 | 12.3 / 22.1 (21.0–29.5) |
| Cầu | Kéo mặt cắt | 3.3 / 5.0 | 3.4 / 4.2 | 0.6 / 0.5 / 0.9 | 12.2 / 16.6 (15.7–21.2) |
| Cầu | Kéo đỉnh | 3.2 / 5.5 | 2.9 / 3.8 | 0.4 / 0.2 / 0.7 | 9.8 / 13.2 (10.3–17.3) |
| Cầu | Xoay | 2.8 / 4.1 | 2.7 / 3.7 | 0.5 / 0.2 / 0.7 | 7.5 / 11.6 (9.5–23.8) |

## Chỗ tốn nhất nếu cần làm tiếp
- Máy yếu: phần vẽ của trình duyệt và phần tính (`buildRender`: nét khuất bằng `pointInPolygon2D`, `norm`) chia nhau gần đều với React.
- Hướng nhỏ: tính lại hình tối đa một lần mỗi `requestAnimationFrame`; bỏ tính nét khuất cho vật không đổi. Chưa làm.
- Nên đo thêm trên một điện thoại thật trước khi quyết.

## Lịch sử
- v1.00 · 2026-12-31 · đo lần đầu theo từng khung, tách tính / React / vẽ · (Dev FE) Will
