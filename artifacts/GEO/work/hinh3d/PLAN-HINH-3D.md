# Hình không gian: review và kế hoạch mở rộng tương tác
Phiên bản: v1.04 · 2026-12-30 · (Delivery Lead) Jarvis Main

## 1. Mục tiêu (lời Harry, 30/12/2026)
"Hãy review phần hình học không gian, và giúp tăng khả năng tương tác và thay đổi hình đa dạng nhất có thể, mở rộng hình dễ dàng và UI UX dễ dùng cho học sinh"; "học sinh có thể phóng to, thu nhỏ, di chuyển điểm, đổi điểm, lật hình, mặt phẳng cắt, nối điểm, mở rộng mặt phẳng, mở rộng hình, mở rộng hai mặt phẳng cắt nhau, tìm góc, hình dung đường, vẽ thêm, hình dung đường tiếp tuyến, mặt phẳng tiếp tuyến, song song, vuông góc, trung điểm, giao điểm, vân vân. Gần như là mọi thứ giống như điều khiển trong không gian vậy."

Bổ sung cùng ngày: "hãy lưu ý sẽ tương tác với cả hình nón, hình cầu, hình trụ, hình lăng trụ, đa giác, tứ giác, vân vân, và cả bài toán về thể tích, về không gian và độ điểm." (Jarvis hiểu "độ điểm" là toạ độ điểm và đo đạc giữa các điểm.)

Bổ sung lần hai: "hãy rà soát những cái kiến thức trên đề về hình học để không bị bỏ sót, như kiểu là tia phân giác, đường cao, trung tuyến, giao tuyến, trọng tâm, vòng tròn, nội tuyến, vòng tròn, ngoại tuyến, mặt phẳng, phân giác, rồi hình cầu gì đó […] để đảm bảo vẽ đáp ứng được cho các cái chương trình học của học sinh." Bảng rà: `KIEN-THUC-HINH.md` (K-GEOH3D5): mỗi khái niệm trong sách giáo khoa và kho bài phải có công cụ vẽ, hoặc ghi rõ lí do không làm.

Lời này thắng hai dòng cũ của `STAGES-AFTER-MVP.md`: "Thiết diện động: Sau" và "Dựng hình tự do: Bỏ".

## 2. Hiện trạng (đọc mã `app/web/src/shared/viewer`, bấm thử bản dựng 29/12 trên máy tính 1366 và điện thoại 390)
| Harry muốn | Hiện nay | Thiếu gì |
|---|---|---|
| Phóng to, thu nhỏ | CÓ (0,4–4 lần) | nút bấm + / − ; dời khung bằng hai ngón / chuột phải |
| Lật hình | MỘT PHẦN: xoay, nhìn từ trước, từ trên | nhìn từ dưới, sau, trái, phải; nhìn thẳng vào một mặt; lật úp |
| Nối điểm, vẽ thêm | CÓ: đoạn qua hai điểm | xoá một vật, đổi tên, hoàn tác (nay chỉ có "Xóa hết") |
| Trung điểm | CÓ: trung điểm, chia tỉ lệ, điểm tự do trên cạnh | trọng tâm, tâm đường tròn, chân đường vuông góc |
| Giao điểm | MỘT PHẦN: hai đường | đường với mặt phẳng |
| Mặt phẳng cắt | MỘT PHẦN: qua ba điểm, có thiết diện | kéo mặt phẳng, qua điểm và song song / vuông góc, tách khối |
| Mở rộng mặt phẳng, cạnh | CÓ | chọn độ rộng |
| Hai mặt phẳng cắt nhau | THIẾU | giao tuyến của hai mặt mở rộng |
| Tìm góc | MỘT PHẦN: ba điểm | đường–đường, đường–mặt, mặt–mặt |
| Di chuyển điểm, đổi điểm | THIẾU | kéo điểm trên cạnh, kéo đỉnh, hình cập nhật theo |
| Mở rộng, đổi hình | MỘT PHẦN: ô số ở màn Tự học, 7 loại hình mẫu với kiểu đáy cố định | thanh trượt tại chỗ, đáy n cạnh, hình xiên, hình cụt |
| Song song, vuông góc | THIẾU | dựng đường và mặt phẳng song song, vuông góc |
| Tiếp tuyến, mặt phẳng tiếp xúc | THIẾU; nón, trụ, cầu vẽ bằng vài đường tròn, chưa cắt được | mặt cong thật, tiếp tuyến, tiếp diện, thiết diện tròn |

Điểm khó dùng: chọn công cụ rồi không có câu hướng dẫn bước kế; điện thoại chỉ có biểu tượng, không chữ; sáu thẻ hình mẫu không có hình minh hoạ; ba nút góc nhìn che góc phải khung hình; bài đang làm không lưu phần vẽ thêm (Ben đã xác nhận trong mã).

## 3. Nguyên tắc
1. **Vật dựng nhớ cách dựng.** Kéo một điểm thì trung điểm, đường vuông góc, thiết diện, số đo tính lại ngay.
2. **Bài được giao giữ nguyên hình của đề.** Đổi hình chỉ ở chế độ "Khám phá", có nhãn rõ và nút "Về hình của đề". Màn hình mẫu đổi thẳng; bài tự học cũng có khoá lời giải nên theo luật như bài được giao.
3. **Không lộ đáp số.** Đại lượng đề hỏi vẫn ẩn khi lời giải còn khoá, kể cả với công cụ góc mới và khi hình đã bị kéo.
4. **Chọn vật trước, công cụ hợp với vật hiện ra sau**; mỗi bước có một câu hướng dẫn; mọi thao tác hoàn tác được; làm được bằng ngón tay trên màn 390.
5. **Mọi loại hình dùng chung một bộ thao tác:** chóp, lăng trụ, hộp, nón, trụ, cầu, đáy tam giác, tứ giác (vuông, chữ nhật, thoi, bình hành, thang, thường), đa giác n cạnh. Công cụ không áp dụng được cho một loại hình thì không hiện, không báo lỗi.
6. **Thể tích, diện tích, toạ độ là số đo sống:** kéo hình thì đổi theo, và chịu luật ẩn đáp số như độ dài, góc.
7. Mở rộng bộ xem đang có, không nhúng phần mềm ngoài: cần khoá đáp số, nhật ký thao tác, hình do AI dựng và đồng bộ lời giải.

## 4. Năm đợt, mỗi đợt dùng được ngay
| Đợt | Học sinh có thêm |
|---|---|
| 1. Nền và kéo hình, cho CẢ khối đa diện lẫn nón, trụ, cầu | nón, trụ, cầu vẽ đúng khối, chạm và chọn được; hoàn tác / làm lại, xoá từng vật, dời khung, nhìn sáu phía và lật úp, kéo điểm trên cạnh, kéo đỉnh, thanh trượt kích thước (bán kính, đường cao, cạnh đáy), chọn kiểu đáy tam giác / tứ giác / đa giác, đọc thể tích và diện tích, câu hướng dẫn từng bước |
| 2. Dựng quan hệ | trên một mặt hoặc tam giác bất kì: đường cao, trung tuyến, phân giác, trung trực, trọng tâm, trực tâm, đường tròn nội tiếp và ngoại tiếp; song song, vuông góc, hình chiếu, trọng tâm, giao điểm đường–mặt, giao tuyến hai mặt phẳng mở rộng, góc đường–mặt, mặt–mặt; góc đường–đường, góc nhị diện, đoạn vuông góc chung, điểm đối xứng, mặt phẳng trung trực; **"Đặt theo đề"**: nhập cạnh bên, góc, chân đường cao thì hình tự ra kích thước; cầu ngoại tiếp, nội tiếp của khối |
| 2b. Không gian toạ độ | cảnh Oxyz trống, không giới hạn −3…3 (tự co khung theo số); đặt điểm, vectơ, đường thẳng, mặt phẳng, mặt cầu bằng toạ độ hoặc phương trình; kéo điểm theo trục; đọc phương trình của vật đang chọn |
| 3. Mặt cắt và đa dạng hình | kéo mặt phẳng cắt, thiết diện đổi theo, tách hai khối và thể tích từng phần, tỉ số thể tích, trải hình; hình xiên, hình cụt, tứ diện; khối ghép và khối nội tiếp, ngoại tiếp |
| 4. Dựng trên mặt cong | điểm trên mặt cong, đường sinh, đường tròn lớn; tiếp tuyến, mặt phẳng tiếp xúc, thiết diện của mặt cong |

Xong mỗi đợt khi: kiểm thử đơn vị của phần toán xanh; `make verify` và bộ thử màn của phần bị đụng xanh; Tester làm đủ thao tác trên máy tính và màn 390; không số đo ẩn nào bị lộ.

**Thước đo phủ chương trình** (`KIEN-THUC-HINH.md` v1.00): kế hoạch v1.03 vẽ trọn 36/60 bài rút ngẫu nhiên, chấm trên giấy. Bản v1.04 thêm đợt 2b và các mục trên để chữa đúng các lí do trượt; ước tối đa khoảng 53/60 trên chính 60 bài đó. Lần đo sau rút 60 bài MỚI (hạt giống khác) và làm trên app thật. Mục tiêu: từ 54/60, không tính bài không có gì để dựng.

## 5. Ngoài phạm vi
Bật cho người dùng thật; thực tế ảo; nhiều người cùng dựng một hình; dựng hình phẳng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | 30/12/2026 18:05: review hiện trạng, chia bốn đợt | (Delivery Lead) Jarvis Main |
| v1.01 | 2026-12-30 | 30/12/2026 18:09: nón, trụ, cầu, đa giác vào đợt 1; thêm thể tích, diện tích, toạ độ | (Delivery Lead) Jarvis Main |
| v1.02 | 2026-12-30 | 30/12/2026 18:17: sửa theo TECH-HINH-3D v1.00: bài tự học theo luật Khám phá. Đợt 1 = 13 thẻ H1-01…13 ở TECH mục 8 | (Delivery Lead) Jarvis Main |
| v1.03 | 2026-12-30 | 30/12/2026 18:20: thêm nhóm đường và điểm đặc biệt của tam giác vào đợt 2; thêm bảng rà kiến thức | (Delivery Lead) Jarvis Main |
| v1.04 | 2026-12-30 | 30/12/2026 18:59: thêm đợt 2b Không gian toạ độ, "Đặt theo đề", cầu ngoại tiếp lên đợt 2, thước đo 60 bài, theo KIEN-THUC-HINH v1.00 | (Delivery Lead) Jarvis Main |
