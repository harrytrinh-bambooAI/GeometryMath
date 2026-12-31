# Kịch bản video trình bày tính năng hình 3D (K-GEOEX57)
Phiên bản: v1.02 · 2027-01-01

Video: `Video/GEO-demo/GEO-demo-4-hinh-3D-day-du-v1.00.mp4` (kèm .srt), không đưa vào git.
Cách làm (mỗi mục là một cảnh độc lập, chỉ quay lại cảnh lỗi; thư mục `app/e2e/demo-vi/`):
1. `v6-3d.tts.py`: lời đọc từng câu (Google TTS vi-VN-Chirp3-HD-Achernar, tốc độ 0,9), chỉ tạo lại câu đổi chữ; lời ở `v6-3d.lines.tsv`.
2. `v6-3d.demo.ts`: quay cảnh, thao tác thật; `npx playwright test -c demo-vi/demo.config.ts --grep scene-NN v6-3d` (`--workers=2` để song song). Toạ độ chú thích ghi nhật ký, không vẽ lên trang.
3. `v6-3d.shots.py`: cắt thành cảnh câm `shots/scene-NN.mp4` + `shots/log.json`.
4. `v6-3d.post.py`, `v6-3d.subs.mjs`, `v6-3d.assemble.py`: giữ hình, dời lời, phóng to kết quả, vẽ khung đỏ / chữ đỏ / phụ đề, ghép ra 1920×1080 (app bên trái, phụ đề cột phải). Sửa lời hay chú thích không cần quay lại.

Bảy cảnh 00, 02–05, 10, 12 của lượt đầu có chú thích nằm sẵn trong hình; sau đó 02, 03, 10 đã quay lại theo cách mới, còn 00, 04, 05, 12 giữ clip lượt đầu (muốn sửa chú thích ở bốn cảnh này phải quay lại).

## 1. Kiểm kê tính năng (đọc từ mã ở HEAD)
| Tính năng | Có? | Nút / thao tác | Mục |
|---|---|---|---|
| Hình chóp, tứ diện, lăng trụ, hình hộp, nón, trụ, cầu | Có | Thẻ hình mẫu ở Tự học; bảng Hình → Đổi hình | 1 |
| Lập phương | Có, gián tiếp | Hộp → đáy Vuông → "Mọi cạnh bằng nhau" (không có thẻ riêng trong Đổi hình) | 1 |
| 9 kiểu đáy (tam giác đều, tam giác vuông, vuông, chữ nhật, thoi, bình hành, thang, ngũ giác, lục giác) | Có | Bảng Hình → Đáy | 2 |
| Đổi kích thước, kéo đỉnh, đặt theo đề, số đo khối | Có | Thanh trượt; "Kéo tự do"; "Đặt theo đề" | 2 |
| Xoay, phóng, Vừa khung, 6 hướng, lật úp, góc ban đầu, Nhìn thẳng mặt | Có | Kéo chuột; bảng Góc nhìn | 3 |
| Chọn vật phía sau | Có | Nút "Chọn vật phía sau" | 3 |
| Trung điểm, chia tỉ lệ, điểm chạy, đoạn thẳng | Có | Chọn cạnh / điểm → nút | 4 |
| Trung tuyến, đường cao, phân giác, tâm tam giác, đường tròn ngoại/nội tiếp | Có | Chọn 3 điểm hoặc mặt → nút | 4 |
| Hình chiếu, đường vuông góc, song song, mặt song song / vuông góc, đối xứng, vuông góc chung, trung trực | Có | Chọn vật → nút | 5 |
| Mở rộng cạnh / mặt, giao điểm, giao tuyến hai mặt, mặt phẳng qua 3 điểm | Có | "Mở rộng", "Giao điểm", "Giao tuyến", "Mặt phẳng" | 6 |
| Cắt khối (thiết diện), dời, nghiêng, qua 3 điểm, song song mặt, qua điểm, vuông góc đường | Có | "Cắt khối", "Mặt cắt", "Cắt song song"… | 7 |
| Đo độ dài, khoảng cách, góc, góc đường-mặt, góc hai mặt, nhị diện, thể tích / diện tích | Có | "Đo dài", "Đo góc", "Nhị diện"; bảng Hình → Số đo | 8 |
| Điểm trên mặt cong, đường sinh, đường tròn song song đáy, tiếp tuyến, mặt tiếp xúc, cầu ngoại/nội tiếp khối | Có | Nút theo vật đang chọn; "Cầu của khối" | 9 |
| Hoàn tác, làm lại, vật đã vẽ, ẩn / hiện, đổi tên, xóa, xóa hết, Làm lại từ đầu | Có | Thanh trên; bảng Hình → Vật | 1, 10 |
| Không gian Oxyz: nhập toạ độ / phương trình, mặt qua 3 điểm, khoảng cách, hình chiếu, giao tuyến, mặt cầu đường kính, mặt tiếp xúc | Có | `/hs/kham-pha/oxyz` | 11 |
| Chóp cụt, nón cụt | Chưa có trên giao diện | Mã dựng khối có (`solids.ts`) nhưng không có thẻ để chọn; không nói trong lời đọc | — |

## 2. Kịch bản theo mục
Mỗi mục mở bằng thẻ tiêu đề; mỗi bước: lời đọc, khung đỏ + chữ đỏ chỉ vào nút / vật, thao tác, giữ hình ít nhất 2,4 giây.

| Mục | Mã lời | Thao tác chính |
|---|---|---|
| Mở đầu, mục lục | a0–a2 | Thẻ tiêu đề, mục lục |
| 1. Dựng hình và đổi loại | b0–b10 | Chọn thẻ Hình chóp, Làm lại từ đầu, đổi lần lượt các khối, lập phương |
| 2. Đáy và kích thước | c0–c7 | Đổi đáy, kéo thanh trượt, kéo đỉnh S, xem số đo |
| 3. Góc nhìn | d0–d7 | Xoay, phóng, sáu hướng, Nhìn thẳng, Chọn vật phía sau |
| 4. Điểm và đường | e0–e6 | Trung điểm, chia 1:2, nối, trung tuyến, đường cao, đường tròn đáy |
| 5. Vuông góc, song song | f0–f5 | Hình chiếu A lên (SBC), song song BC, mặt song song đáy, vuông góc chung SA–BC |
| 6. Giao điểm, giao tuyến | g0–g7 | Đáy thang, mở rộng AD, AD ∩ BC, (SAD) ∩ (SBC), mặt (SAC), mở rộng mặt |
| 7. Cắt khối | h0–h5 | Cắt khối, dời, nghiêng, mặt cắt qua 3 điểm, cắt song song |
| 8. Đo | i0–i6 | SA, d(A,(SBC)), góc hai mặt, góc SB–đáy, nhị diện BC, thể tích |
| 9. Tròn xoay, mặt cầu | j0–j7 | Nón: điểm, đường sinh, đường tròn ngang; cầu: tiếp tuyến, mặt tiếp xúc; cầu ngoại/nội tiếp chóp |
| 10. Hoàn tác, quản lý | k0–k6 | Hoàn tác, làm lại, vật đã vẽ, ẩn, đổi tên, xóa hết |
| 11. Oxyz | l0–l9 | 4 điểm, (ABC), d(D,(ABC)), hình chiếu H, giao tuyến, mặt cầu, mặt tiếp xúc |
| Tổng kết | m0–m2 | Lợi ích cho học sinh |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2027-01-01 | Sửa ở bước ghép theo "Soát bản cuối" (M1–M5, M7, M8), không quay lại: dời lời tới lúc hình hiện, thêm khung đỏ ở N, SO, H; câu nghiêng mặt cắt bỏ "ngang rồi dọc" và dừng hình trước khi thiết diện co lại; ghi đè cùng tên mp4 (bản trước chưa giao) | (Dev FE) Mason |
| v1.01 | 2027-01-01 | Quay theo từng cảnh, ghép hậu kỳ; sửa theo SOAT-VIDEO-3D v1.00 | (Dev FE) Mason |
| v1.00 | 2027-01-01 | Bản đầu: kiểm kê và kịch bản | (Dev FE) Mason |
