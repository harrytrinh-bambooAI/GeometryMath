Phiên bản: v1.00 · 2026-12-26

# Video 2 · Học sinh làm được gì với hình không gian (khoảng 4 phút)

## Chuẩn bị (hệ thống thật, dữ liệu seed)

- Máy chủ profile `dev`, CSDL `geo_dev`; chạy `app/scripts/seed-reset.sh geo_dev` ngay trước khi quay (giờ mở bài tính từ lúc nạp).
- Bật AI thật (`GEO_AI_PROVIDER=anthropic`, khoá lấy từ biến môi trường, không để lộ trên màn).
- Màn máy tính 1440 × 900.
- Tài khoản: học sinh **Hà**, lớp **11A1** trường THPT Mẫu A, mã lớp `HK7M2A` (`app/db/seed/e2e/100_e1_core.sql`). Hà chưa mở bài nào.
- Bài có sẵn của lớp: HKG-01 (chóp đáy vuông, đang khoá), HKG-02 (lập phương, chưa đặt giờ), HKG-03 (lăng trụ, đã mở).

## Cảnh

| # | Giờ | Màn · tài khoản | Thao tác | Dữ liệu, con số hiện trên màn | Lời đọc |
|---|---|---|---|---|---|
| 1 | 0:00 | `/hs/vao-lop` · Hà | Gõ "Hà", `HK7M2A`, bấm vào lớp | Bài của em: 3 bài, ba trạng thái khác nhau | Chỉ cần tên và mã lớp, em đã thấy bài thầy cô giao. |
| 2 | 0:20 | Bài của em → Tự khám phá → Hình chóp (`/hs/kham-pha/pyramid`) | Xem hình | Cạnh đáy 2, chiều cao 3 | Đây là hình chóp, em xem trực tiếp như một mô hình. |
| 3 | 0:35 | Cùng màn | Đổi Chiều cao 3 → 5, rồi Cạnh đáy 2 → 4 | Hình vẽ lại ngay theo số mới | Đổi số đo, hình vẽ lại ngay. Đây là nhập số, chưa phải kéo tay. |
| 4 | 1:00 | Bài của em → HKG-01 → làm bài (`/hs/lam-bai/…`) | Đọc đề, nhìn hình | "cạnh a, SA = a"; năm đỉnh S, A, B, C, D | Vào bài được giao: đề bên trên, hình ở giữa. |
| 5 | 1:15 | Cùng màn | Kéo chuột xoay; "Nhìn từ trên"; "Nhìn từ trước"; "Đặt lại"; lăn chuột phóng to rồi thu | Cạnh khuất đổi nét đứt khi xoay | Xoay đủ mọi phía, cạnh khuất tự chuyển thành nét đứt. |
| 6 | 1:45 | Cùng màn | **Điểm** → chạm cạnh SC → "Trung điểm" | Điểm M | Chạm một cạnh, chọn trung điểm, điểm M xuất hiện. |
| 7 | 2:05 | Cùng màn | **Mặt phẳng** → chạm B, D, M | Mặt (MBD) và giao tuyến với các mặt hình chóp | Chọn ba điểm, em có ngay mặt phẳng và giao tuyến. |
| 8 | 2:30 | Cùng màn | **Đường** → nối A–C, B–D; chạm hai đoạn đó | Giao điểm N | Chạm hai đường cắt nhau, máy đặt luôn giao điểm. |
| 9 | 2:50 | Cùng màn | **Đường** → nối A–M, S–N; chạm hai đoạn | Giao điểm P: nơi AM cắt mặt (SBD) | Muốn biết AM cắt mặt SBD ở đâu, em tìm trong mặt SAC. |
| 10 | 3:15 | Cùng màn | **Đo dài** S–D; **Đo góc** S, D, A | SD = a√2; góc hỏi hiện câu báo bị ẩn | Đo được cạnh phụ, còn đáp số đề hỏi vẫn được giữ kín. |
| 11 | 3:35 | Tab Gợi ý, rồi tab Hỏi | Mở gợi ý 1; gõ "Góc giữa đường thẳng và mặt phẳng là gì?" (**dùng AI thật**) | Gợi ý 1; câu trả lời của trợ lý | Bí thì xin gợi ý hoặc hỏi trợ lý, không lộ đáp số. |
| 12 | 4:00 | Bài của em → HKG-03 → tab Lời giải | Bấm lần lượt 2 bước | 2 bước; 24√3 cm³ | Khi lời giải đã mở, bấm từng bước, hình tô đúng chỗ. |

## Diễn tập trước khi quay

- Tên điểm M, N, P do máy đặt theo thứ tự; nếu khác thì sửa lời đọc.
- Đường A–C, B–D, A–M, S–N: xác nhận chạm trúng đoạn chứ không trúng đỉnh.
- SD = a√2 là giá trị tính từ đề; đối chiếu chữ máy hiện.
- Câu AI trả lời mỗi lần một khác: không đọc nguyên văn.

## Chưa quay được vì chưa có

| Yêu cầu | Tình trạng | Cảnh thay |
|---|---|---|
| Xem trước sửa đổi hình (thấy hình mới rồi mới nhận) | CHƯA có cho học sinh; thầy cô chỉ so được bằng chữ | Cảnh 3 (hình đổi ngay, không có bước nhận) |
| Kéo tay để co giãn hình | CHƯA có; kéo chuột chỉ xoay | Cảnh 3 (đổi bằng ô số) |
| Giao điểm đường thẳng với mặt phẳng bằng một thao tác | CHƯA có | Cảnh 9 (dựng qua hai đường) |
| Thêm điểm tự do trong không gian, trên mặt | CHƯA có; chỉ trên cạnh, đoạn | Cảnh 6 |
| Lưu hình đã vẽ, hoàn tác từng bước | CHƯA có | Không quay |

## Bằng chứng từng thao tác

| Thao tác | Có? | Mã (`app/web/src/`) | Ca kiểm (`app/e2e/tests/e3/`) |
|---|---|---|---|
| Xem hình, xoay | Có | `shared/viewer/Figure3DViewer.tsx` onPointerMove | TC-GEO-0300 |
| Phóng to, thu nhỏ (0,4 đến 4 lần) | Có | `shared/viewer/camera.ts:25` | TC-GEO-0302, 0308 |
| Đổi số đo hình mẫu | Có | `features/e4/Explore.tsx` ExplorePage | `tests/e2/templates.ui.spec.ts` TC-GEO-0209 (màn Tự học) |
| Thêm điểm | Có | `shared/viewer/model.ts:340` | TC-GEO-0325 đến 0330 |
| Thêm đoạn, giao điểm hai đường | Có | `shared/viewer/model.ts:406` | TC-GEO-0316, 0317 |
| Thêm mặt phẳng, giao tuyến | Có | `shared/viewer/model.ts:476` | TC-GEO-0318, 0319 |
| Mở rộng mặt, kéo dài cạnh | Có | `shared/viewer/model.ts:502` | TC-GEO-0320, 0321 |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Bản đầu | (BA) Celine |
