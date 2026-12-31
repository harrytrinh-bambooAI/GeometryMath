# Soát UI/UX video "Hình 3D đầy đủ" (draft-v0 · K-GEOEX58; bản cuối v1.00 · K-GEOEX59)
Phiên bản: v1.01 · 2027-01-01

Người soát: (Designer) Dom. Bản soát: `draft-v0.mp4` + `draft-v0.srt` (15:40, 1440×1192, 25 fps, tiếng −17,9 LUFS).
Đối chiếu: kịch bản `artifacts/GEO/work/hinh3d/DEMO-3D-KICH-BAN.md` v1.00.
Ảnh bằng chứng (không vào git): `E = /Users/harry/.claude/jobs/74cc88b7/tmp/dom-ex58/`
- `E/sheet/s01..s12.jpg`: tờ khung 5 giây một ảnh (16 ảnh / tờ, tờ k bắt đầu ở giây 80·(k−1)).
- `E/ev/tNNN.jpg`: khung đầy đủ ở giây NNN; `E/ev/q1..q4.jpg`: ghép 4 khung; `E/ev/r662.jpg`, `E/ev/r762.jpg`: khung từng giây quanh 11:02 và 12:42.
- `E/sil.txt`: kết quả dò lặng (`silencedetect n=-35dB d=0.4`), đã đối chiếu với giờ từng câu trong .srt.

## Soát bản cuối (K-GEOEX59)

Bản soát: `Video/GEO-demo/GEO-demo-4-hinh-3D-day-du-v1.00.mp4` + `.srt` (13:59,7 · 1920×1080 · 25 fps · tiếng −17,9 LUFS · 93 câu).
Ảnh bằng chứng (không vào git): `E2 = /Users/harry/.claude/jobs/74cc88b7/tmp/dom-ex59/`
- `E2/sheet/s01..s11.jpg`: tờ khung 4 giây một ảnh (20 ảnh / tờ, 4 cột × 5 hàng, tờ k bắt đầu ở giây 80·(k−1)).
- `E2/ev/rNNN.jpg`: khung từng giây bắt đầu từ giây NNN (r124: 02:04–02:35 · r309: 05:09–05:16 · r362: 06:02–06:25 · r435: 07:15–07:24 · r603: 10:03–10:22 · r668: 11:08–11:23); `E2/ev/q543.jpg`, `E2/ev/f547.jpg`: mặt cắt nghiêng 09:03–09:07; `E2/ev/t376.jpg`: phóng đường cao SH 06:16.
- `E2/sil.txt`: dò lặng (`silencedetect n=-35dB d=0.4`), đã so với giờ từng câu trong .srt bằng script.

### Kết luận: CHƯA ĐẠT (chỉ còn hậu kỳ, không cần quay lại)

Cả **6 lỗi chặn đã hết**: giao điểm AD, BC hiện ngoài đáy (07:52); nghiêng mặt cắt có lời mới khớp hình (09:00–09:07); góc hai mặt 63,4° (09:56); nhị diện [A, BC, S] = 63,4° giữ 3 s (10:12–10:14); cầu nội tiếp có hình + khung đỏ (11:19–11:21); giao tuyến Oxyz với (P) x = 1 ra đường thẳng d (13:08). Khung 1920×1080, cột chữ bên phải, thẻ mục, đuôi video đều tốt.
Chưa đạt vì tiêu chí trọng tâm **hình khớp lời** còn sai ở 4 chỗ: câu đọc chạy trước hình 2–7 s, nên lúc nghe "Hình nón…" người xem vẫn thấy hình lập phương (02:07–02:10), lúc nghe "mặt cầu nội tiếp" lại thấy cầu ngoại tiếp (11:12–11:16). Thêm 2 bước (trung tuyến, đường cao) lời nói có kết quả mà hình không chỉ ra. Sửa được ở hậu kỳ (dời câu / giữ khung / thêm khung đỏ), ước ~30 phút. Sửa xong thì gửi Harry được, không cần soát lại toàn bộ, chỉ xem lại 6 chỗ ở bảng dưới.

### Đối chiếu 25 lỗi của draft-v0

| # cũ | Mức cũ | Bản cuối | Ghi chú / bằng chứng |
|---|---|---|---|
| 1 Giao điểm | chặn | Hết | Điểm cắt nằm ngoài đáy, khung đỏ "Giao điểm của AD và BC" (07:52, `s06` hàng 5) |
| 2 Nghiêng mặt cắt | chặn | Hết | Lời đổi thành "hình thiết diện và tỉ lệ hai phần đổi theo", khớp hình; phụ đề tắt khi lời hết. Còn nhỏ: xem M5 |
| 3 Góc hai mặt | chặn | Hết | "góc ((ABCD), (SBC)) = 63,4°" + khung đỏ (09:56, `s08` hàng 3) |
| 4 Nhị diện | chặn | Hết | "góc [A, BC, S] = 63,4°" giữ 10:12–10:14 (`r603`) |
| 5 Cầu nội tiếp | chặn | Hết, nhưng lệch lời | Cầu nội tiếp hiện 11:19–11:21 có khung đỏ; lời thì đọc từ 11:12 trên cầu ngoại tiếp: xem M2 |
| 6 Giao tuyến Oxyz | chặn | Hết | (P) x = 1 cắt (ABC), hiện đường d (13:08, `s10` hàng 5). Còn nhỏ: xem M7 |
| 7 Tứ diện mất đỉnh | nên sửa | Hết | Đủ 4 đỉnh, khung "Tứ diện: 4 mặt tam giác" (01:24) |
| 8 SA dạng căn | nên sửa | Hết | Lời đổi "Độ dài hiện ngay dưới hình", khung đỏ "SA = 2,45" |
| 9 Đường tròn ngoại tiếp | nên sửa | Hết | Hiện 06:19–06:24 (~5 s) |
| 10 Vuông góc chung | nên sửa | Hết | Khung "Đoạn vuông góc chung" giữ 07:20–07:24 (`r435`) |
| 11 Nhìn thẳng | nên sửa | Hết | Khung nút + "Mặt hiện đúng hình dạng thật" 05:14–05:16 (`r309`) |
| 12 Hoàn tác / Làm lại | nên sửa | Hết | Khung "Hoàn tác: lùi 2 bước", "Làm lại: hiện trở lại" (`s09` hàng 4) |
| 13 Đổi tên | nên sửa | Hết | "Tên mới: I" (12:00) |
| 14 Khung 1440×1192 | nên sửa | Hết | 1920×1080 |
| 15 Đáy app bị che | nên sửa | Hết | Không còn dải phụ đề đè app; thanh công cụ dưới đọc đủ |
| 16 Kết quả Oxyz nhỏ | nên sửa | Phần lớn hết | Khung đỏ "d(D, (ABC)) = 4", ô phóng to "Mặt cầu (S)"; còn giao tuyến, mặt tiếp xúc không khung: M7 |
| 17 Bán kính / mặt (SAC) | nên sửa | Hết | Lời bỏ "bán kính"; khung "Mặt cầu ngoại tiếp, có tâm", "Mặt phẳng (SAC)" |
| 18 Trang cuộn | nhỏ | Hết | |
| 19 Lục giác | nhỏ | Hết | Nhưng câu "Đổi đáy thành hình thoi" lại chạy trước: M1 |
| 20 Nhìn từ trước | nhỏ | Hết | |
| 21 Chia tỉ lệ | nhỏ | Còn | Không khung đỏ vào điểm N chia SC 1:2 (05:39–05:44) |
| 22 Trung tuyến | nhỏ | Lời đã sửa, hình chưa | Xem M3 |
| 23 Nhãn demo đè "Đăng xuất" | nhỏ | Còn | Lỗi giao diện chế độ demo, ngoài phạm vi video |
| 24 Đuôi cụt | nhỏ | Hết | Thẻ tổng kết giữ 4,3 s sau câu cuối |
| 25 Lặng dài | nhỏ | Hết | Còn 12 khoảng ≥ 7 s (cũ 18), dài nhất 11,8 s lúc gõ toạ độ 12:23: chấp nhận vì đang có thao tác gõ |

### Lỗi còn lại

| # | Thời điểm | Mục | Mức | Mô tả | Cách sửa | Ảnh |
|---|---|---|---|---|---|---|
| M1 | 02:07–02:10 · 02:20–02:22 · 02:32–02:36 · 03:03–03:07 | 1, 2 | nên sửa (hình khớp lời) | Câu đọc chạy trước hình: "Hình nón…" đi với hình lập phương 3 s; "Hình trụ…" với hình nón ~2 s; "Và hình cầu…" với hình trụ ~4 s; "Đổi đáy thành hình thoi" với đáy vuông ~3 s. Khi hình mới hiện ra thì câu đã gần hết. | Hậu kỳ: dời 4 câu (12, 13, 14, 17) chậm lại đến lúc hình mới hiện (~+3 s), hoặc cắt bớt đoạn mở bảng chọn hình trước câu. | `E2/ev/r124.jpg` (hàng 1–2: 02:07–02:09 chữ "Hình nón" + lập phương), `E2/sheet/s02.jpg`, `E2/sheet/s03.jpg` (hàng 2) |
| M2 | 11:12–11:21 | 9 · Cầu nội tiếp | nên sửa (hình khớp lời) | Câu "Hoặc mặt cầu nội tiếp…" đọc 11:12–11:16 trong khi màn hình vẫn là cầu ngoại tiếp, rồi Làm lại; cầu nội tiếp hiện 11:19 khi không còn lời. | Hậu kỳ: dời câu 73 sang ~11:18, hoặc cắt 11:12–11:18 (đoạn Làm lại + chọn) để câu rơi đúng lúc cầu nội tiếp hiện; giữ hình đến thẻ mục 10. | `E2/ev/r668.jpg` |
| M3 | 05:56–06:06 | 4 · Trung tuyến | nên sửa (hình khớp lời) | Lời nói "chân trung tuyến là trung điểm AC, cũng chính là tâm O" nhưng trung tuyến SO trùng đường cao SO có sẵn nên hình không đổi gì; không có khung đỏ. | Hậu kỳ: khung đỏ + chữ đỏ "Trung tuyến SO, chân là O" ở 06:03–06:06. | `E2/ev/r362.jpg` (hàng 1) |
| M4 | 06:07–06:16 | 4 · Đường cao SAB | nên sửa (hình khớp lời) | Lời "Hình vẽ thêm ô vuông ở chân" đọc lúc chưa có kết quả; đường cao SH + ô vuông chỉ hiện ~06:16, nhỏ, không khung đỏ, và câu kế đã bắt đầu. | Hậu kỳ: dời câu 37 ~+3 s hoặc giữ khung 06:16 thêm 2 s, khung đỏ vào H và ô vuông. | `E2/ev/r362.jpg` (hàng 2–3), `E2/ev/t376.jpg` |
| M5 | 09:00–09:07 | 7 · Nghiêng | nhỏ | Nghiêng dọc làm thiết diện MNPQ co thành vệt mỏng sát đỉnh (S ≈ 0,39), khó thấy hình "đổi theo". | Nếu quay lại thì nghiêng ít hơn; không bắt buộc. | `E2/ev/q543.jpg` |
| M6 | 09:04 | 7 · Nghiêng | nhỏ | App hiện "S = = 0,39" (hai dấu bằng). | Lỗi giao diện, báo Dev FE; ngoài phạm vi video. | `E2/ev/f547.jpg` |
| M7 | 13:08 · 13:19–13:22 | 11 · Oxyz | nhỏ | Giao tuyến d và mặt tiếp xúc tại A không có khung đỏ / chữ đỏ; phương trình chỉ nằm ở bảng chữ nhỏ bên phải. Khung vẽ Oxyz cắt nửa dưới mặt cầu. | Hậu kỳ: ô phóng to như "Mặt cầu (S)" cho phương trình d. | `E2/sheet/s10.jpg` (hàng 5), `E2/sheet/s11.jpg` |
| M8 | 05:39–05:44 | 4 · Chia tỉ lệ | nhỏ | Là #21 cũ: không khung đỏ vào điểm N. | Hậu kỳ: chữ đỏ "N chia SC theo 1:2". | `E2/sheet/s05.jpg` (hàng 2) |

Số lỗi: chặn 0 · nên sửa 4 (M1–M4, đều là hình khớp lời) · nhỏ 4 (M5–M8) · ngoài phạm vi video 1 (#23).

### Bị cắt, nhịp, bố cục

- **Tiếng:** 195 đoạn có tiếng, chỉ 1 mẩu 0 s ở cuối tệp nằm ngoài giờ câu; khe ngắn nhất giữa hai câu 0,84 s; không câu nào bị cắt hay chồng. −17,9 LUFS.
- **Phụ đề / cột chữ:** không tràn mép, tắt khi lời hết (không còn câu cũ đứng 28 s). Không có câu cuối mục nào bị cắt sang thẻ mục kế: mọi câu hết ≥ 1 s trước thẻ.
- **Chú thích:** khung đỏ nằm trong vùng app, không tràn sang cột chữ (09:07 khung sát mép phải vùng app nhưng chưa tràn).
- **Nhịp:** thẻ mục giữ ≥ 5 s; kết quả sau thao tác giữ 2–5 s ở mọi bước đã đo (nhị diện 3 s, cầu nội tiếp 3 s, vuông góc chung 4 s, đường tròn 5 s, Số đo 3 s). Chỗ yếu là M1–M4 (lời đi trước hình), không phải thiếu thời gian giữ.
- **Bố cục 1920×1080:** app ~1370 px bên trái, cột chữ tối ~550 px bên phải, chữ trắng lớn: dễ theo dõi trên máy tính và máy chiếu. Trên điện thoại, chữ trong app (bảng Hình, kết quả Oxyz) vẫn nhỏ; khung đỏ + chữ đỏ đã bù được phần lớn. Khung vẽ có lúc phóng to / thu nhỏ khác nhau giữa các cảnh (cảnh quay ở hai cỡ cửa sổ) nhưng không gây khó theo dõi.

## Soát draft-v0 (v1.00)

## (a) Kết luận: CHƯA ĐẠT

Phần khung đã tốt: thẻ mục lục, thẻ tiêu đề cho cả 11 mục, khung đỏ + mũi tên + chữ đỏ ở hầu hết bước, phụ đề dễ đọc, tiếng không bị cắt hay chồng câu, có khoảng dừng sau mỗi câu.
Chưa đạt vì **6 cảnh lời đọc nói một kết quả mà hình không hiện ra, hoặc hiện ra kết quả trái với lời đọc** (mục 6, 7, 8, 9, 11). Học sinh xem sẽ thấy "Geo làm không được", tức là ngược với mục đích của video. Các cảnh này phải quay lại. Các lỗi còn lại sửa được ở hậu kỳ hoặc chỉnh nhẹ kịch bản quay.

Số lỗi: chặn 6 · nên sửa 11 · nhỏ 8.

## (b) Bảng lỗi

| # | Thời điểm | Mục | Mức | Mô tả | Cách sửa | Ảnh |
|---|---|---|---|---|---|---|
| 1 | 08:13–08:25 | 6 · Giao điểm | chặn | Bấm Giao điểm AD và BC thì hiện thông báo đen "Điểm này đã có trên hình." Không thấy điểm cắt nằm ngoài đáy; lời đọc nói "vẫn được tìm đúng". Đáy nhìn chưa ra hình thang (AD, BC không thấy hội tụ trong khung). | Quay lại cảnh: dựng đáy thang có hai cạnh bên rõ ràng hội tụ, mở rộng cả AD và BC, chọn đúng hai đường (không phải đường đã có điểm chung), giữ hình có điểm giao ≥ 2,4 s, khung đỏ vào điểm. | `E/ev/t497.jpg`, `E/ev/t503.jpg` |
| 2 | 09:32–10:05 | 7 · Nghiêng mặt cắt | chặn | Nghiêng làm thiết diện co về đỉnh, diện tích 0, "trên 0% dưới 100%": không có tứ giác đổi sang đa giác khác như lời đọc. Sau đó 28 s không lời, câu phụ đề cũ vẫn đứng trong khi màn hình đang Làm lại từ đầu, mở bảng Hình, lấy điểm M, N trên cạnh (việc của bước sau). | Quay lại: chọn góc nghiêng cho ra ngũ giác (hoặc tam giác) rõ ràng, khung đỏ vào tên thiết diện. Phần chuẩn bị cho bước "qua 3 điểm" cắt bỏ ở hậu kỳ hoặc thêm câu lời "Giờ ta lấy ba điểm trên ba cạnh". Phụ đề tắt khi lời đọc hết. | `E/sheet/s08.jpg` (hàng 1–3), `E/ev/t590.jpg`, `E/ev/t600.jpg` |
| 3 | 11:01–11:15 | 8 · Góc hai mặt | chặn | Chạm (SBC) rồi chạm đáy thì lần chạm sau thay cho lần trước (chỉ còn thẻ "Mặt ABCD"), không bao giờ hiện nút Đo góc hay số đo. Sau đó bấm Làm lại từ đầu. | Quay lại: chọn hai mặt đúng cách chọn nhiều (giữ thẻ của cả hai), bấm Đo góc, khung đỏ + chữ đỏ vào số đo, giữ ≥ 2,4 s. | `E/ev/r662.jpg`, `E/ev/t673.jpg` |
| 4 | 11:26–11:40 | 8 · Nhị diện | chặn | Cùng lỗi với #3: chỉ còn "Mặt ABCD", không có số đo nhị diện, rồi bấm Làm lại từ đầu. | Như #3. | `E/sheet/s09.jpg` (hàng 3), `E/ev/t699.jpg` |
| 5 | 12:48–12:54 | 9 · Cầu nội tiếp | chặn | Lời đọc "mặt cầu nội tiếp" nhưng hình vẫn là cầu ngoại tiếp, rồi bấm Làm lại, bấm "Cầu của khối" ở giây cuối và bị cắt sang thẻ Mục 10. Không thấy cầu nội tiếp. | Quay lại: Cầu của khối → Nội tiếp, giữ hình ≥ 2,4 s, khung đỏ vào cầu và tâm. | `E/ev/r762.jpg`, `E/ev/t773.jpg` |
| 6 | 14:49–14:58 | 11 · Giao tuyến Oxyz | chặn | Mặt (P) nhập vào là z − 1 = 0, song song với (ABC) z = 0. Màn hình báo chữ đỏ "(ABC) và (P) song song nên không có giao", khung đỏ lại ghi "Phương trình giao tuyến". Lời đọc nói "phương trình giao tuyến hiện ra". | Quay lại với mặt cắt (ABC), ví dụ x + y + z = 1 hoặc x = 1; khung đỏ vào phương trình giao tuyến. | `E/ev/t896.jpg` |
| 7 | 01:18–01:28 | 1 · Tứ diện | nên sửa | Tứ diện bị cắt mất đỉnh B dưới mép khung vẽ, nhìn chính diện nên giống một tam giác; chữ đỏ ghi "4 mặt tam giác" nhưng không thấy đủ. | Quay lại: bấm Vừa khung và xoay nhẹ sau khi đổi hình (áp dụng cho mọi lần đổi hình). | `E/ev/t88.jpg` |
| 8 | 10:37–10:44 | 8 · Đo SA | nên sửa | Lời đọc "kết quả hiện dạng chính xác, có căn bậc hai" nhưng màn hình hiện "SA = 2,45" (số thập phân), chữ nhỏ ở góc dưới trái. | Hoặc quay cảnh có kết quả √6 (nếu có chế độ hiện dạng căn), hoặc sửa lời đọc thành "≈ 2,45". Thêm chữ đỏ phóng to số đo. | `E/ev/t643.jpg` |
| 9 | 06:25–06:32 | 4 · Đường tròn ngoại tiếp | nên sửa | Đường tròn hiện ở khoảng 06:31, chỉ ~1 s rồi cắt sang thẻ Mục 5; không thấy tâm như lời đọc. | Giữ hình thêm ≥ 2,4 s (hậu kỳ: kéo dài khung cuối), chọn "Tâm" để hiện tâm. | `E/ev/q1.jpg` (trên) |
| 10 | 07:41–07:49 | 5 · Vuông góc chung | nên sửa | Đoạn vuông góc chung MN hiện khoảng 07:48, giữ ~1 s rồi sang thẻ Mục 6; không có khung đỏ vào đoạn kết quả. Tên M trùng với điểm M vừa dựng ở bước trước. | Giữ ≥ 2,4 s + khung đỏ "Đoạn vuông góc chung"; đổi tên điểm cho khỏi trùng. | `E/ev/q1.jpg` (dưới) |
| 11 | 04:57–05:05 | 3 · Nhìn thẳng | nên sửa | Đã chọn mặt SCD nhưng không thấy rõ mặt hiện thẳng (đúng hình dạng thật); không có khung đỏ vào nút Nhìn thẳng. | Quay lại: khung đỏ nút, giữ hình mặt đã nhìn thẳng ≥ 2,4 s. | `E/ev/t302.jpg`, `E/sheet/s04.jpg` (hàng 4) |
| 12 | 13:10–13:21 | 10 · Hoàn tác / Làm lại | nên sửa | Nút Hoàn tác, Làm lại rất nhỏ ở góc trên, không có khung đỏ / mũi tên; người xem không biết bấm ở đâu. | Hậu kỳ hoặc lớp phủ lúc quay: khung đỏ + chữ "Hoàn tác" / "Làm lại". | `E/ev/t792.jpg` |
| 13 | 13:40–13:44 | 10 · Đổi tên | nên sửa | Chữ đỏ "Điểm đã mang tên M": điểm vốn đã tên M, không thấy đổi gì. | Quay lại: đổi M thành tên khác (ví dụ I), khung đỏ vào nhãn mới. | `E/sheet/s11.jpg` (hàng 2) |
| 14 | cả video | Khung hình | nên sửa | Khung 1440×1192 (gần 6:5): lên YouTube / máy chiếu sẽ có hai dải đen lớn. | Xuất 1920×1080: vùng app 1440×1080 ở giữa hoặc phóng vừa, phụ đề nằm trên dải riêng. | — |
| 15 | cả video | Vùng app bị cắt đáy | nên sửa | Đáy cửa sổ app bị dải phụ đề che: thanh công cụ dưới khung vẽ cắt nửa chữ ("Cắt khối", "Cầu của khối"), bảng Hình mất hàng đáy cuối (Thang, Ngũ giác, Lục giác) và "Số đo của hình". | Quay với cửa sổ cao hơn (hoặc phóng 90%) để toàn bộ thanh công cụ nằm trên dải phụ đề. | `E/ev/t80.jpg`, `E/ev/t88.jpg` |
| 16 | 14:19–15:16 | 11 · Oxyz | nên sửa | Kết quả (diện tích, góc, phương trình, d(D,(ABC)) = 4, toạ độ H, tâm / bán kính cầu) nằm trong bảng bên phải, chữ rất nhỏ, đọc không được trên điện thoại. | Hậu kỳ: phóng to (zoom crop) vùng kết quả 2–3 s, hoặc thêm chữ đỏ lớn ghi giá trị. | `E/sheet/s11.jpg`, `E/sheet/s12.jpg` |
| 17 | 08:50–09:06 · 12:40–12:46 | 6, 9 | nên sửa | Cầu ngoại tiếp: lời đọc "kèm tâm và bán kính" nhưng không thấy bán kính. Mặt phẳng qua 3 điểm: không có khung đỏ vào mặt kết quả. | Thêm chữ đỏ "R = …" và khung đỏ mặt (SAC). | `E/sheet/s10.jpg` (hàng 3), `E/sheet/s07.jpg` (hàng 3) |
| 18 | 03:22–03:30 | 2 · Cạnh đáy | nhỏ | Cả trang cuộn lên, thanh trên của app và hàng "Kích thước" bị đẩy ra khỏi khung; chữ đỏ "Kéo 'Cạnh đáy'" đè lên ô trống. | Cuộn bảng Hình thay vì cuộn cả trang, hoặc đặt lại khung đỏ đúng thanh trượt. | `E/ev/t206.jpg` |
| 19 | 02:56–03:00 | 2 · Lục giác | nhỏ | Câu "Đổi đáy thành lục giác đều" chạy trước, hình vẫn là đáy thoi ~3 s mới đổi. | Hậu kỳ: dời câu chậm lại ~2 s. | `E/sheet/s03.jpg` (hàng 1) |
| 20 | 04:37–04:45 | 3 · Nhìn từ trên / trước | nhỏ | Khi câu "Nhìn từ trước" bắt đầu thì hình vẫn là nhìn từ trên; chữ đỏ "Góc nhìn → Từ trước" đi trước thao tác. Menu Góc nhìn mở ra không có khung đỏ vào mục được chọn. | Dời câu ~2 s; khung đỏ vào mục trong menu. | `E/sheet/s04.jpg` (hàng 2–3) |
| 21 | 05:34–05:46 | 4 · Chia tỉ lệ | nhỏ | Bước chia SC theo 1:2 không có khung đỏ / chữ đỏ vào nút hay điểm N. | Thêm chữ đỏ "N chia SC theo 1:2". | `E/sheet/s05.jpg` (hàng 1–2) |
| 22 | 05:57–06:02 | 4 · Trung tuyến | nhỏ | Hiện thông báo đen "Điểm này đã có trên hình, đó là O" khi kẻ trung tuyến từ S của tam giác SAC: đúng về toán nhưng người xem dễ tưởng lỗi. | Thêm 1 câu lời: "Trung điểm AC chính là tâm O", hoặc chọn tam giác SAB. | `E/sheet/s05.jpg` (hàng 3) |
| 23 | cả video | Góc trên phải | nhỏ | Nhãn "Bản demo · dữ liệu mẫu · AI giả lập" đè lên nút "Đăng xuất". Chấm cam con trỏ có lúc đè nút đóng bảng (×). | Lỗi giao diện chế độ demo: báo Dev FE (ngoài phạm vi video); khi quay có thể giấu nhãn đi. | `E/ev/t80.jpg` |
| 24 | 15:38–15:40 | Kết | nhỏ | Video dừng 1,6 s sau chữ cuối "theo dõi", cảm giác bị cụt. | Hậu kỳ: giữ thẻ tổng kết thêm 3 s, mờ dần. | `E/sheet/s12.jpg` |
| 25 | 18 khoảng | nhiều mục | nhỏ | 18 khoảng lặng dài 8–13 s (vd 07:28→07:41, 08:38→08:50, 12:59→13:10) trong lúc máy chuẩn bị (chọn, bấm, đóng bảng), không có lời. Khoảng dừng là đúng tiêu chí, nhưng 8–13 s im lặng trên thao tác phụ làm video dài (15:40). | Hậu kỳ: rút các đoạn chuẩn bị còn ~4 s (tua nhanh 2× hoặc cắt), giữ nguyên các đoạn dừng sau kết quả. | `E/sil.txt` |

## (c) Bị cắt

- **Tiếng:** không có câu nào bị cắt hay chồng nhau. Dò lặng cho 197 đoạn có tiếng, không có đoạn nào nằm ngoài giờ câu phụ đề, câu nào cũng hết tiếng trước khi câu sau bắt đầu (khe ngắn nhất ≥ 0,5 s). Âm lượng −17,9 LUFS: ổn, có thể nâng lên −16 cho điện thoại.
- **Phụ đề:** không bị cắt mép, tối đa 2 dòng, chữ trắng trên dải tối đọc tốt. Lỗi phụ đề là câu cũ đứng quá lâu sau khi lời đã hết (#2: 28 s). Câu dài nhất (182 ký tự, 16,8 s, câu 3 mục lục) vẫn đọc kịp.
- **Khung hình:** tứ diện mất đỉnh B dưới mép (#7); đáy cửa sổ app bị dải phụ đề che thanh công cụ và hàng cuối bảng Hình (#15); trang cuộn đẩy thanh trên ra ngoài (#18).
- **Chú thích:** khung đỏ / chữ đỏ không tràn mép. Có chỗ chữ đỏ đè nút khác ("Đổi hình: Tứ diện" đè nút "Mọi cạnh bằng nhau", 01:18) và nhãn demo đè "Đăng xuất" (#23).
- **Kết quả bị cắt sớm sang cảnh sau:** đường tròn ngoại tiếp (#9), vuông góc chung (#10), cầu nội tiếp (#5).

## (d) Thiếu nội dung so với tiêu chí

| Tiêu chí của Harry | Hiện trạng | Đạt? |
|---|---|---|
| Bắt đầu dựng hình mới rồi đổi hình, thao tác thật | Chọn thẻ Hình chóp ở Tự học, Làm lại từ đầu, đổi 7 loại khối + lập phương | Đạt (có thể thêm 1 cảnh gõ đề rồi bấm "Dựng hình" cho đúng hơn câu "dựng một hình mới") |
| Nhiều loại hình khối | Chóp, tứ diện, lăng trụ, hộp, lập phương, nón, trụ, cầu | Đạt (chóp cụt, nón cụt chưa có trên giao diện, đã ghi ở kịch bản) |
| Vẽ đường, mở rộng | Có | Đạt |
| Mặt phẳng | Có (qua 3 điểm, mở rộng mặt) | Đạt, thiếu khung đỏ kết quả (#17) |
| Giao điểm | Không ra kết quả | Chưa (#1) |
| Giao tuyến | Hình học: đạt. Oxyz: ra "song song" | Chưa (#6) |
| Cắt khối | Cắt, dời, qua 3 điểm, song song: đạt; nghiêng: không ra | Chưa (#2) |
| Tiếp tuyến | Tiếp tuyến tại điểm, mặt tiếp xúc trên cầu | Đạt |
| Đo | Độ dài (lời sai dạng), khoảng cách, góc đường-mặt, thể tích: đạt; góc hai mặt, nhị diện: không ra | Chưa (#3, #4, #8) |
| Góc nhìn | Xoay, phóng, Vừa khung, từ trên, từ trước, ban đầu, chọn vật phía sau: đạt; Nhìn thẳng chưa rõ | Gần đạt (#11) |
| Rõ lợi ích cho học sinh | Câu mở đầu, câu ở mục 5, mục 8, thẻ "Học sinh được gì" cuối | Đạt. Nên thêm 1 câu lợi ích ở đầu mục 6, 7, 9 (ví dụ "bài dựng thiết diện là dạng hay gặp trong đề thi") |
| Chú thích, phụ đề, khung chữ nhật, mũi tên, chữ đỏ | Có ở hầu hết bước | Gần đạt (thiếu ở #10, #12, #21, kết quả Oxyz #16) |
| Không nhanh, có khoảng dừng | Có dừng sau mỗi câu; vài kết quả giữ < 2 s | Gần đạt (#9, #10, #5) |
| Chia section dễ nắm | Mục lục + 11 thẻ mục (mỗi thẻ ≥ 5 s) + thẻ tổng kết | Đạt (thêm mốc chương YouTube theo giờ các thẻ) |
| Lời đọc Google TTS | Có, giọng đều, không vấp | Đạt |

Tính năng trong bảng kiểm kê của kịch bản nhưng video chưa có: đối xứng, trung trực, phân giác, tâm tam giác / đường tròn nội tiếp, "Đặt theo đề", lật úp, điểm chạy, xoá một vật. Không bắt buộc. Nếu muốn đủ "đầy đủ" thì thêm vào mục 4–5, mỗi tính năng ~6 s.

## Thứ tự sửa đề nghị cho (Dev FE) Mason
1. Quay lại 6 cảnh chặn (#1–#6), cùng lúc sửa #7, #11, #13 vì cũng phải quay.
2. Hậu kỳ: giữ hình kết quả (#9, #10), dời câu (#19, #20), chữ đỏ / khung bổ sung (#12, #16, #17, #21), tắt phụ đề cũ và rút đoạn chuẩn bị (#2, #25), đuôi video (#24).
3. Xuất lại 1920×1080 với cửa sổ app không bị dải phụ đề che (#14, #15).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2027-01-01 | +Mục "Soát bản cuối": soát GEO-demo-4-hinh-3D-day-du-v1.00.mp4, 6 lỗi chặn đã hết, còn 4 lỗi hình-lời lệch (hậu kỳ) + 4 nhỏ, kết luận CHƯA ĐẠT | (Designer) Dom |
| v1.00 | 2027-01-01 | Bản đầu: soát draft-v0, 25 lỗi (6 chặn, 11 nên sửa, 8 nhỏ), kết luận CHƯA ĐẠT | (Designer) Dom |
