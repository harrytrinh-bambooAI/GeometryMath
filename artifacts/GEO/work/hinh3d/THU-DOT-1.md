# Thử đợt 1 màn dựng hình không gian
Phiên bản: v1.02 · 2026-12-31 · (Tester) Helen · thẻ K-GEOH3D71 (lượt trước K-GEOH3D65, K-GEOH3D58)

**NÊN xin duyệt bật trên commit `b46b8394`** (mã app như `3c89c449`). Không có lỗi mức cao hay vừa mới. N1–N5 đã hết. Ca tự động 544/546; 2 ca đỏ không phải lỗi mất bài (1 kỳ vọng cũ, 1 chập chờn). Còn 2 lỗi mức thấp N6, N7 (mục 0b).
Kết luận này không gồm việc lách đáp số ((QC) Anna giữ, `LACH-DAP-SO.md`).

Ô của bảng (248), giữ theo v1.01, lượt này không bấm lại từng ô: **Đạt** 185 · **Lỗi** 0 · **Chưa có** 24 · không áp dụng (–) 39.

## 0a. Lượt v1.02 (bản `b46b83942fba`, giữ nguyên cả lượt)
Cụm riêng 54375 / 6435 / 8535 / 5535, không gọi AI. Chromium, WebKit, điện thoại giả lập.

| Nhóm ca | Đạt / chạy |
|---|---|
| `e2` api + Chromium | 21/21 |
| `e3` api + Chromium (gồm `h3d-*`) | 218/219 |
| `e6` + `logout.ui` api + Chromium | 102/102 |
| `h3d-*`, `lock-asked` WebKit | 162/163 |
| `e2`, `e3`, `e6` điện thoại (gồm `phone.iphone`, `drag.iphone`) | 41/41 |
| **Tổng** | **544/546** |

| Ca đỏ | Chạy lại 5 lượt | Phân loại |
|---|---|---|
| `points.ui` TC-GEO-0330 (Chromium) | 0/5 đạt | Kỳ vọng cũ: app nay nói "Điểm này đã có trên hình, đó là M." (`33f5b462`), ca chờ đúng câu ngắn. QC sửa ca (hoặc chốt lại MSG-GEO-26) |
| `h3d-soat` U-06 (WebKit) | 1/5 đạt | Chập chờn: chạm cạnh AB ngay khi bảng "Hình" mở, hình đang căn lại. Bấm lại có chờ hình đứng yên: chọn đúng AB, SA, SB trên WebKit và Chromium. QC thêm chờ |

| Lỗi cũ | Nay | Thấy gì (390) |
|---|---|---|
| N1 giao tuyến viết số lạ | **Đã hết** | `x = 0; y = 0; z = t`, (0; 0; 1); hai mặt kia ra `x = 2 + 3t; y = −1 − t; z = −2t` |
| N2 "đối xứng qua" không hiểu | **Đã hết** | `D đối xứng qua (ABC)` ra D′(72/49; 36/49; 24/49); `A đối xứng qua (P)` ra (1; 0; 2) |
| N3 câu báo bị cắt nửa dòng (Oxyz) | **Đã hết** | Đọc trọn |
| N4 điểm mới đè đỉnh | **Đã hết** | 1000000 : 1 báo "đó là B"; kéo "Vị trí" hết cỡ: M dừng cạnh C, có câu giải thích |
| N5 tứ diện ra đáy lục giác | **Đã hết** | Trang tứ diện không còn chọn kiểu đáy |

Bấm tay:
- Khổ thấp 390×664, 360×640, cờ bật: hình trọn trong khung, không vật nào đè đỉnh, ba tab nằm trên thanh dưới, mở lời giải vẫn thấy hình. Cờ tắt: xem N7.
- Kéo đỉnh lên quá mép rồi thả (chóp, nón, lăng trụ, trụ; 390×844, 390×664, 1280×720): mọi điểm còn trong khung.
- Phép bị khoá (HKN-50, hạ hình chiếu): "Phép vuông góc đang khoá để em tự tính. Em vẫn đo được độ dài giữa hai điểm và dựng được đường song song." Dễ hiểu; bị cắt ở khổ hẹp (N6).
- Bài đã mở lời giải (HKN-50): đo góc (90°), đo cạnh, khoảng cách tới (SBC) kèm chân H, mặt cầu ngoại tiếp đều dùng được.
- 3 đề khoá thêm phép, **đều còn dựng được hình để giải**: HKN-01 (nối AC, BD, có giao điểm M, đo AB, SA, AC; góc SCA khoá); HKN-47 (nón có sẵn SO, OM, SM; đo OM = 3, SM = 6; góc OSM khoá); HKN-50 (nối AC, có sẵn O, đo SA = SC = 6, AC = 8,49; góc ASC khoá). 14 đề còn lại chưa bấm tay.

## 0b. Lỗi mới (v1.02)
| # | Mức | Bước tái hiện | Mong đợi | Thực tế | Ảnh |
|---|---|---|---|---|---|
| N6 | Thấp | 390 hoặc 360, bài khoá HKN-48 hoặc HKN-50: chọn điểm và cạnh, bấm hình chiếu | Đọc trọn câu báo khoá | Ô báo cao 62 px, chữ cần 76 px: dòng thứ ba bị cắt nửa. Câu dài khi kéo "Vị trí" hết cỡ cũng bị cắt | `anh/T-khoa-390.png`, `anh/N4-truot.png` |
| N7 | Thấp | Cờ tắt, 390×664 hoặc 360×640, HKN-50: mở "Lời giải" | Hình đọc được, không bị che | Thẻ `AB = 6 cm`, `SA = 6 cm` đè đỉnh B; ở Khám phá thanh công cụ nằm dưới thanh điều hướng, phải cuộn. Chưa so với bản trước đợt hình 3D | `anh/L-360x640-tat-loigiai.png` |

Chưa thử: điện thoại thật, Safari thật, bàn phím ảo, trình đọc màn hình, máy yếu, AI dựng hình, lách đáp số.
Ảnh gửi chủ sản phẩm (8 khổ 390, 2 khổ máy tính): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h71/so.png`.

---

Các mục dưới đây là kết quả lượt v1.01 (bản `44eab961`), giữ để đối chiếu; phần mới ở mục 0a, 0b thắng.

## 0. Bản đã thử
- Bản HEAD tách riêng `44eab961` (có `4ec557fe` K-GEOH3D64), cổng 54375 / 6435 / 8535 / 5535, không gọi AI. Chromium 390×844 và 1366×768; WebKit và điện thoại giả lập trong ca tự động. L1–L9 và 33 ô "?" được bấm trên `44eab961`.
- Số so với số tự tính (công thức tay trên toạ độ), không lấy số của app làm chuẩn. "Đ" là đạt.
- Script bấm thử: `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h65/zz-scripts/`. Ảnh: `.../helen-h65/anh/`.

## 1. Thao tác × hình
| Thao tác | Chóp | Tứ diện | Lăng trụ | Hộp | Nón | Trụ | Cầu | Oxyz |
|---|---|---|---|---|---|---|---|---|
| Phóng to, thu nhỏ | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Xoay, lật, nhìn các phía | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Di chuyển điểm trên cạnh (kéo) | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Kéo đỉnh, đổi kích thước, hoàn tác | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Đổi loại hình, kiểu đáy | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Đổi tên, ẩn, xoá, hoàn tác | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Tải lại trang còn nguyên (Khám phá) | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Nối điểm, vẽ thêm đoạn | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Trung điểm | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Chia tỉ lệ | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Giao điểm, giao tuyến | Đ | Đ | Đ | Đ | – | – | – | Đ |
| Mở rộng cạnh, mặt | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Mở rộng hai mặt phẳng cắt nhau | Đ | Đ | Đ | Đ | – | – | – | Đ |
| Mặt phẳng qua ba điểm | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Cắt khối, kéo mặt cắt | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Tách khối, trải phẳng hình | C | C | C | C | C | C | C | – |
| Chạm chọn đúng mặt đang thấy | Đ | Đ | Đ | Đ | – | – | – | – |
| Chọn cạnh bên ở góc nhìn mở đầu | Đ | Đ | Đ | Đ | – | – | – | – |
| Đo độ dài, khoảng cách | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Góc ba điểm | Đ | Đ | Đ | Đ | Đ | Đ | – | Đ |
| Góc đường-đường, đường-mặt, mặt-mặt | Đ | Đ | Đ | Đ | – | – | – | Đ |
| Song song, vuông góc, hình chiếu | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Đường cao, trung tuyến, phân giác, trung trực | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Trọng tâm, trực tâm | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Đường tròn nội tiếp, ngoại tiếp | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Mặt cầu ngoại tiếp, nội tiếp | Đ | Đ | Đ | Đ | C | C | – | C |
| Đường sinh, đường tròn song song, cung | – | – | – | – | Đ | Đ | Đ | – |
| Tiếp tuyến, mặt phẳng tiếp xúc tại điểm | – | – | – | – | Đ | Đ | Đ | – |
| Tiếp tuyến từ điểm ngoài | – | – | – | – | C | C | Đ | – |
| Thể tích, diện tích | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Toạ độ điểm (nhập, đọc, khoảng cách) | C | C | C | C | C | C | C | Đ |

Ô "?" đã bấm, số khớp: mặt cong (nón S, O, M; trụ O, O′, M; cầu O, M, N trên mặt): chia 1:2, mặt phẳng qua ba điểm, song song, vuông góc, hình chiếu (nón H(1,2; 0; 0,6)), đường cao, trung tuyến, phân giác, trọng tâm, tâm ngoại tiếp. Đổi loại hình rồi đổi lại và đổi kiểu đáy: đúng đỉnh, đúng toạ độ.

Ô "C" còn lại:
- Tách khối, trải phẳng (7 ô): chưa có.
- Toạ độ điểm trên 7 hình: nút "Trục Oxyz" chỉ vẽ ba trục, không có bảng hay số toạ độ điểm (UX mục 10 xếp bảng toạ độ vào đợt 2).
- Tiếp tuyến từ điểm ngoài với nón, trụ: không có nút.
- Mặt cầu ngoại tiếp, nội tiếp của nón, trụ: không có. Oxyz: ngoại tiếp tứ diện có, nội tiếp chưa.
- Oxyz: chia tỉ lệ, điểm chạy trên đoạn (điểm tự do thì kéo được theo trục), đường cao / trung tuyến / phân giác, trực tâm (trọng tâm có), đường tròn nội / ngoại tiếp.

## 2. L1–L9 (thử lại đúng bước cũ, 390 và 1366)
| # | Lỗi cũ | Nay | Thấy gì |
|---|---|---|---|
| L1 | Hình và thanh công cụ đè lời giải | **Đã hết** | 390: không vật nào đè chữ, có nút đóng, chỗ đọc 255 px (cao 844), 166 px (cao 664), cuộn được tới cuối |
| L2 | Chạm mặt thấy, chọn mặt khuất | **Đã hết** | Lăng trụ 5/5 chỗ ra BCC′B′; chóp SAB (khuất) ra SBC hoặc cạnh SB, đều ở phía trước |
| L3 | Hộp: C′ đè lên AA′ | **Đã hết** | Góc mở đầu không còn chồng; giữa AA′ có B′C′ (cạnh phía trước) đi ngang là đúng |
| L4 | Khám phá tải lại mất hình | **Đã hết** | 7/7 hình còn nguyên điểm và số đo |
| L5 | Oxyz thiếu (ABC), trung điểm, thể tích, giao tuyến | **Đã hết** | Có cả; xem mục 4 |
| L6 | Cầu: tiếp tuyến không vẽ đoạn | **Đã hết** | Vẽ đoạn O′H, bán kính OH, kèm câu "vô số tiếp tuyến" |
| L7 | 390: nút "Đo góc", "Đo khoảng cách" bị khuất | **Hết phần chính** | Hai nút nằm trong tầm mắt. "Chọn vật phía sau" khi đang chọn một mặt vẫn phải bấm › ở 390 (mức thấp, ít cần hơn vì L2 đã hết) |
| L8 | "Chia tỉ lệ" phải bấm hai lần | **Đã hết** | Ra ngay ô m : n |
| L9 | Thiếu thanh "Vị trí" | **Đã hết** | Có thanh, phím mũi tên chạy điểm, hoàn tác từng nấc |

## 3. Lỗi mới
| # | Mức | Bước tái hiện | Mong đợi | Thực tế | Ảnh |
|---|---|---|---|---|---|
| N1 | Vừa | Oxyz: nhập `x = 0`, `y = 0`; chọn hai mặt; "giao tuyến"; đọc thẻ đường vừa dựng | `x = 0; y = 0; z = t`, vectơ (0; 0; 1) | Thẻ hai mặt ghi `z = −1/2 + t`, thẻ đường ghi `z = −10 + t`, vectơ (0; 0; 20). Với `x+y+z−1=0` và `x−y+2z−3=0`: `≈ x = −7,52 + 3t…`, vectơ (30√14/7; −10√14/7; −20√14/7) | `anh/N-giao-tuyen-xap-xi.png` |
| N2 | Thấp | Oxyz có D và (ABC): gõ `D đối xứng qua (ABC)`, hoặc `A đối xứng qua (P)` | Dựng điểm đối xứng (TECH 2.6b liệt kê cách gõ này) | "Chưa hiểu câu này"; câu báo cũng không nêu mẫu đối xứng. Gõ `E là đối xứng của D qua (ABC)` hoặc bấm nút thì được | `anh/N-doi-xung.png` |
| N3 | Thấp | 390, Oxyz: gõ câu sai dạng chữ | Đọc trọn câu báo | Dòng cuối (S(ABC), V(ABCD)) bị cắt nửa | `anh/N-doi-xung.png` |
| N4 | Thấp | Chóp, cạnh SB, "Chia tỉ lệ" 1000000 : 1; hoặc kéo thanh "Vị trí" hết cỡ | Báo điểm trùng đỉnh | Sinh điểm mới đè đúng lên đỉnh, không báo gì; hoàn tác gỡ được | `anh/n-end-390.png` |
| N5 | Thấp | Khám phá tứ diện, bảng "Hình", chọn đáy "Lục giác đều" | Tứ diện không có kiểu đáy này | Ra hình chóp lục giác ở trang tứ diện | `anh/t-tetra.png` |

Không thấy lỗi ở (mỗi mục đã bấm):
- Hình lưu ở Khám phá: đổi loại hình rồi đổi lại vẫn còn; tải lại đúng hình; "Làm lại từ đầu" hỏi lại rồi xoá hẳn; đăng xuất (390, 1366) hỏi xác nhận, xoá mọi nháp, người khác đăng nhập thấy hình sạch; 11 kiểu nháp hỏng đều mở hình mới, không lỗi trang.
- Lời giải 390: ngắn, dài (nhân nội dung), đang khoá đều đọc được, có nút đóng. Xoay ngang 844×390 chuyển sang bố cục cột, đọc được bằng cuộn cả trang (hình chỉ thấy một phần, phải cuộn).
- Thanh "Vị trí"; ô tỉ số (0, âm, trống, chữ đều báo "Giá trị phải là số lớn hơn 0.", `1,5` nhận).
- Vật nhỏ sát nhau: năm điểm cách nhau 8–9 px, chạm đâu chọn đó, "Chọn vật phía sau" đổi sang điểm kề.

## 4. Oxyz: phép trong bảng 2.6b (390 và 1366 cho số như nhau)
| Đang chọn | Đã thấy (khớp số tự tính) |
|---|---|
| Hai điểm | 2√2, trung điểm (2; 2; 2), vectơ (2; 0; −2), đoạn, đường, trung trực x − z = 0, cầu đường kính R² = 2, đối xứng (5; 2; −1) |
| Ba điểm | S = 7/2; góc 81,9°, 60,3°, 37,9°; G(1/3; 2/3; 1); 6x + 3y + 2z − 6 = 0; ba cạnh |
| Bốn điểm | V = 1, không đồng phẳng, tâm (1/2; 1; 3/2), R = √14/2, sáu cạnh |
| Điểm + đường | √5, H(3; 0; 0), đối xứng, song song, vuông góc, mặt x − 3 = 0, mặt chứa cả hai 2y − z = 0 |
| Điểm + mặt | 7/3, H(20/9; −5/9; 4/9), đối xứng, mặt song song x + 2y + 2z − 9 = 0, đường vuông góc |
| Đường + mặt | góc 70,5°, giao (3; 2; 4), mặt vuông góc x − y − 1 = 0 |
| Hai mặt | góc 54,7°, giao tuyến đúng phương và đi qua đúng đường (cách viết: N1) |
| Điểm + cầu; mặt + cầu; hai cầu | tiếp xúc x + 2y + 2z − 9 = 0; đường tròn tâm (0; 0; 3), r = 4; tâm (3; 0; 0), r = 4 |
| Hai đường | chéo (d = 2, 90°, vuông góc chung và hai chân, hai mặt z = 0, z = 2), cắt (1; 0; 0), song song (d = 3, mặt z = 0); trường hợp không dựng được thì báo bằng lời |
| Đường + cầu | hai giao điểm (±3; 0; 0), tiếp xúc (0; 3; 0) |
| Điểm + hai đường | đường cắt cả hai, mặt z − 1 = 0 |
| Gõ tắt | (ABC), mp(ABD), trung điểm, trọng tâm, hình chiếu, d = 6/7, S(ABC) = 7/2, V(ABCD) = 1 đạt; "đối xứng qua" trượt (N2) |
| Sửa, giữ | kéo theo trục, đổi tên, ẩn, xoá, hoàn tác, tải lại còn nguyên |

## 5. Cờ tắt so với trước đợt hình 3D (`fdef0175`)
So hai bản web trên cùng máy chủ, 390 và 1366: bài được giao, tự học, hình mẫu (nón, chóp), Khám phá (chóp, cầu), Oxyz, giáo viên "Xem như học sinh". Nút và chữ giống hệt, trừ:
1. Luật khoá: góc trung gian SAD của HKG-01 trước ra 90°, nay khoá (cả màn giáo viên xem trước); câu báo đổi theo.
2. Nút "Đăng xuất" (K-GEOH3D49). Ở 390 dòng đầu trang thành hai dòng, khung tụt xuống, hàng Gợi ý / Lời giải / Hỏi bị thanh dưới che một phần.

Ba khác biệt lượt trước (nút góc nhìn, khối tô bóng, vòng tím kéo đỉnh) đã hết: nay chỉ có khi bật cờ.

## 6. Ca tự động (`44eab961`, không cho chạy lại trong lượt)
| Nhóm | Đạt / chạy |
|---|---|
| `e2` api + Chromium | 21/21 |
| `e3` api + Chromium (gồm `h3d-*`) | 202/203 |
| `e6` + `logout.ui` api + Chromium | 102/102 |
| `h3d-*`, `lock-asked` WebKit | 146/147 |
| `e2`, `e3`, `e6` điện thoại (iPhone, Pixel; gồm TC-GEO-0345: đạt) | 39/40 |
| **Tổng** | **510/513, 3 đỏ** |

| Ca đỏ | Chạy lại 5 lượt | Phân loại |
|---|---|---|
| `h3d-kept` (Chromium): không thấy nút kéo tự do | 5/5 đạt | Chập chờn: chạm ngay sau khi đóng bảng, hình đang căn lại |
| `lock-asked` HKN-50 "hình chiếu A lên mặt phẳng chứa SC" (WebKit) | 3/5 đạt | Chập chờn: trượt ở bước dựng mặt phẳng, trước bước kiểm khoá; không lộ số. QC xem lại nhịp ca |
| `drag.iphone` kéo đỉnh S | 0/5; thêm bật cờ thì 5/5 đạt | Kỳ vọng cũ: ca chưa bật cờ, kéo đỉnh đã về sau cờ (`d469432f`). QC sửa ca |

## 7. Dễ dùng: số lần chạm (390)
Thay đổi so với lượt trước: chia tỉ lệ bớt một lần chạm (L8); đo góc, đo khoảng cách không còn phải bấm › (L7); chạm mặt trúng mặt đang thấy (L2). Các số còn lại như v1.00: nối hai điểm 3, trung điểm 2, giao tuyến 3, đường cao 5.

## 8. Chưa thử
Điện thoại thật, Safari thật, bàn phím ảo, trình đọc màn hình, độ mượt trên máy yếu (DO-MUOT ghi chưa đạt 16 ms); trình chiếu; AI dựng hình; lách đáp số; bài lời giải thật rất dài (chỉ thử bằng nội dung nhân bản).

Ghi chú lượt chạy:
- Một lệnh nạp `h3d_phone.sql` của tôi đã chạy nhầm vào `geo_e2e` cổng 54329 (ngoài phạm vi; nạp thêm hai lớp, hai học sinh, một bài thử; không xoá gì). Ca tự động của checkout đó tự đặt lại CSDL này khi chạy.
- Giữa lượt ổ đĩa đầy (còn 716 MB); tôi xoá bản sao tạm do mình tạo rồi chạy tiếp.

Ảnh chọn để gửi chủ sản phẩm: `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h65/so.png`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-31 | Lượt cuối trên `b46b8394`: nên xin duyệt; N1–N5 hết; 544/546 ca; lỗi thấp N6, N7; 3 đề khoá thêm vẫn giải được | (Tester) Helen |
| v1.01 | 2026-12-31 | Thử lại sau khi sửa L1–L9 và Oxyz: nên xin duyệt; 0 ô "?"; lỗi mới N1–N5; 510/513 ca | (Tester) Helen |
| v1.00 | 2026-12-31 | Bản đầu: thử trọn đợt, chưa nên xin duyệt | (Tester) Helen |
