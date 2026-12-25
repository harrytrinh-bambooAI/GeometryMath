# Review UI "Soạn đề bằng chat" (mock của Will)
Phiên bản: v1.00 · 2026-12-25 · (Designer) Dom · thẻ K-GEOUX7

Nguồn: `mock/README.md` v1.00, `mock/index.html`, `mock/shots/` (đã đọc đủ 8 ảnh: s1…s7, s2-mobile) · `FEATURE-CHAT-RA-DE.md` v1.00 · `../BAI-TOAN-PHAN-LOAI.md` §10 · `app/web/src/styles/`, `shared/ui/`, `features/s2e3`, `features/s2e4`. Đo thêm: mở mock headless ở 390, 1024, 1440 px cho cả 7 trạng thái.

## 1. Kết luận
**Duyệt có điều kiện.** Hướng bố cục (trao đổi bên trái, kết quả và nút bên phải, ba bước, nói lại rồi mới tìm) đúng và nên giữ. Chưa code được ngay vì không màn nào có nút "Chốt đề", màn chỉnh đề cho xác nhận "đã kiểm" một lời giải chưa được nhận, và ba trạng thái vỡ trên điện thoại.

## 2. Phát hiện

| Mã | Mức | Trạng thái | Điều thấy | Cách sửa | Ảnh |
|---|---|---|---|---|---|
| DQ-LEGO-01 | Chặn | s5, s7 | Không màn nào có nút "Chốt đề". Bấm "Nhận" nhảy thẳng sang s7 "Đã lưu", tức nhận một đề xuất bị hiểu là chốt đề. Bản nháp AI chưa chỉnh (kịch bản C) cũng không được vẽ. | Thêm trạng thái s5b (bản nháp, không còn đề xuất chờ): đề + lời giải + [Chốt đề] tô đậm, [Chỉnh đề] [Tạo bản khác] [Bỏ] viền; "Hoàn tác" sáng sau khi đã Nhận. "Nhận" về s5b, "Chốt đề" mới sang s7. "Dùng bài này" ở s3 cũng về s5b, bước "3 · Chốt đề" là đích rõ ràng. | s5, s7 |
| DQ-LEGO-02 | Chặn | s5 | Thẻ bản nháp ghi SA = a√3/2, đáp số 60°; thẻ lời giải bên dưới đã viết theo đề xuất chưa nhận (45°) và có "Tôi đã kiểm, đúng". Thầy cô có thể xác nhận nhầm bản. Màn có 7 nút trong vùng kết quả. | Khi còn đề xuất chờ: đưa lời giải mới vào trong thẻ đề xuất (nhãn "Lời giải sau đổi", thu gọn được), ẩn ba nút kiểm lời giải. Ba nút chỉ hiện ở s5b/s7, gắn với bản đã nhận. Ảnh sẽ còn Nhận, Sửa tay, Bác, Hoàn tác. | s5 |
| DQ-LEGO-03 | Nặng | s7 | Có cảnh báo lời giải AI, "0/3" và "Tôi đã kiểm, đúng" nhưng không hiện lời giải nào. Mời kiểm thứ không thấy. | Hiện lời giải (khối `.lg-sol` như s3) giữa câu cảnh báo và ba nút; dài thì thu gọn kèm "Xem lời giải từng bước", nút "Tôi đã kiểm, đúng" chỉ bật sau khi đã mở. | s7 |
| DQ-LEGO-04 | Nặng | s6 | "Đúng, tìm bài" bấm được khi còn "1 chỗ chưa chắc". Ô vàng trông bấm được (có bút chì) nhưng không có ô sửa, không có cách xác nhận riêng; cao 22 px. Màn Thêm đề đang chạy đã bắt xác nhận từng ô. | Dùng lại `ImageCells` của s2e3: ô chưa chắc là ô nhập + nút "đúng" / "Lưu sửa" cao 44 px; chip đếm giảm dần; "Đúng, tìm bài" mờ tới khi về 0, kèm chữ "Còn 1 chỗ cần soát". | s6 |
| DQ-LEGO-05 | Nặng | mobile, s1, s3, s6 | Ở 390 px: s1 ba thẻ vẫn ba cột (chữ một từ một dòng, nút vỡ); s3 rộng 473 px và s6 rộng 477 px, cột phải bị cắt. Ở 1024 px: s1 ba cột hẹp, s3 cột "Đề bài" còn khoảng 150 px. | `.lg-starts`, `.lg-split`, `.lg-photo` về một cột khi vùng phải < 640 px (dùng container query, hoặc `@media (max-width:1200px)`); `shoot.mjs` thêm 7 ảnh 390 px và kiểm `scrollWidth <= 390`. | ảnh 390/1024 do tôi chụp thêm; s1, s3, s6 |
| DQ-LEGO-06 | Nặng | s1 | Nút tô đậm của màn đầu là "Dùng câu ví dụ" (nút để demo), cạnh tranh với "Gửi". Đường chính (gõ vào ô) nằm góc dưới trái; thẻ "Gõ điều kiện" không có ô gõ. | "Dùng câu ví dụ" thành nút viền, chỉ điền câu vào ô chat rồi focus ô, không tự gửi. Đường chính duy nhất là ô gõ + "Gửi". | s1 |
| DQ-LEGO-07 | Nặng | chung | "Gửi" tô đậm ngay cả khi ô trống, nên mọi màn có hai nút chính (Gửi và nút khuyên dùng bên phải). | Như `ChatPage` của app: "Gửi" `disabled` khi ô trống (mờ 0.55); chỉ đậm khi đang gõ. | s2…s7 |
| DQ-LEGO-08 | Nặng | chung | Chữ viết tay Bad Script 14 px ở nhãn tầng (Hình, Đáy…), chip tin cậy ("0/3 thầy cô đã kiểm", "AI giả lập", "Lời giải theo đề gốc", "Mới, chờ soát"), thanh bước, "TRƯỚC / SAU": đọc khó, đúng ở chỗ cần tin. | Trong màn này đặt `font-family: var(--font-math)` cho `.chip`, `.lg-layer>span`, `.lg-steps li`, `.s2e4-cap`, `.s2e4-sub`. Nút, tiêu đề, rail giữ phông theme (lệnh owner 26/11); không sửa token chung. | s2, s5, s7 |
| DQ-LEGO-09 | Nặng | s2…s4, s6 | Thẻ category cao 36 px; ô chưa chắc 22 px; mục trong menu thẻ khoảng 36 px. `base.css` không nâng `.lg-tag` lên 44 px khi cảm ứng. | `.lg-tag`, `.lg-menu button`, `.lg-unsure` đặt `min-height: var(--touch)` (ít nhất trong `@media (pointer:coarse)`). | s2, s6, s2-mobile |
| DQ-LEGO-10 | Vừa | chung | Rail có cả "Soạn đề", "Đề mới", "Chỉnh nháp": ba lối gần nghĩa. PO-LEGO-10 nói màn mới là cửa chính của "Thêm đề". | Một mục rail: "Soạn đề" thay chỗ "Đề mới"; màn cũ `/gv/them-de` vào bằng liên kết "Dán chữ / nạp tệp" ở s1; "Chỉnh nháp" giữ. Mia xác nhận. | s1 |
| DQ-LEGO-11 | Vừa | chung | Cột chat cố định 400 px, khoảng 60 % để trống; bong bóng hệ thống lặp lại câu bên phải (s1, s2, s4). | Cột chat `minmax(300px, 340px)`; lịch sử neo đáy (gần ô gõ); bong bóng chỉ nói điều vừa thay đổi, một câu, không nhắc lại nội dung thẻ. | s1, s2, s4 |
| DQ-LEGO-12 | Vừa | chung | KaTeX dựng 18 px cạnh chữ 14–16 px nên công thức to hơn câu; `\dfrac` trong dòng đẩy giãn dòng (s5, s7); đề bị ngắt giữa "SA ⊥ / (ABCD)". Ký hiệu toán dựng đúng, phân số khối TRƯỚC / SAU rõ. | `.katex{font-size:1.05em}`; trong dòng dùng `\tfrac`, giữ `\dfrac` ở khối TRƯỚC / SAU và lời giải đứng riêng dòng; khi code dùng `MathText` của app. | s3, s5, s7 |
| DQ-LEGO-13 | Vừa | s7 | "Ra đề mới" ở đầu trang và "Soạn bài khác" ở đáy làm cùng một việc; app đã dùng "Soạn bài" cho nghĩa khác ("Soạn bài giao", "Soạn bài luyện"). Thiếu "Tạo bài tương tự" của PO. Nút đậm "Xem trong Đề của tôi" không có trong danh sách PO §3. | **Chốt tên: "Ra đề mới".** Đáy s7: [Giao bài] (đậm) [Đề xuất vào Kho chung] [Tạo bài tương tự] [Ra đề mới]; ẩn nút đầu trang ở s7; "Xem trong Kho của tôi" là liên kết trong thẻ "Đã lưu" (tên khớp rail; Mia chốt "Kho" hay "Đề của tôi" một tên). | s7 |
| DQ-LEGO-14 | Vừa | s5 | Thẻ đề xuất bỏ hai dòng "Nguồn:" và "Chưa chắc:" mà `ProposalPanel` của app đang có. Chip "Máy đã tính lại: khớp" trong khi component gốc ghi cứng "Máy chưa kiểm". | Dùng lại `ProposalPanel`, thêm tham số cho chip máy kiểm và ẩn gạch ngang; giữ hai dòng Nguồn / Chưa chắc. | s5 |
| DQ-LEGO-15 | Vừa | chung | "AI giả lập" là chip viền đứt nhỏ, xa nội dung AI, dễ bị bỏ qua khi quay demo. | Chip `.yel` (nền `--yel-s`, chữ `--yel-t`) ở đầu trang, và thêm chữ "giả lập" cạnh "AI soạn" / "Đề tôi đọc được". Không dùng màu đỏ. | s5, s6 |
| DQ-LEGO-16 | Vừa | mobile | Cột phải lên trên bằng `order:-1` nên thứ tự nhìn khác thứ tự đọc màn hình / Tab; ô gõ và câu trả lời mới nhất nằm cách đầu trang hơn 1.100 px. | Đổi thứ tự trong DOM theo bề rộng (không dùng `order`); ở ≤720 px ghim ô gõ + "Gửi" trên thanh dưới, lịch sử chat thu vào "Xem trao đổi". | s2-mobile |
| DQ-LEGO-17 | Vừa | chung | Menu thẻ không có `aria-expanded`, không đóng bằng Esc; chỉ thẻ "Đáy" có menu dù mọi thẻ có bút chì; tên nút thẻ không kèm tên tầng; lịch sử chat không `role="log"`. | Mọi thẻ có menu; `aria-label="Sửa Đáy: Tam giác cân"`, `aria-haspopup`, `aria-expanded`, Esc trả focus; thread `role="log" aria-live="polite"`. | s2 |
| DQ-LEGO-18 | Vừa | s6 | Ảnh cột 290 px, chữ trong ảnh khoảng 13 px; ảnh chụp thật sẽ khó soát, không phóng to được. | Ảnh và chữ chia 1:1; bấm ảnh mở lớn (Esc đóng), ảnh dọc cao tối đa 60vh. | s6 |
| DQ-LEGO-19 | Nhẹ | s4 | Dải cam "Thiếu…" chữ `--org` trên `--org-s` đạt 4,39:1 (cần 4,5). Viền vàng ô chưa chắc gần như không thấy (1,14:1). | Chữ dải dùng `--text`, giữ icon + viền trái `--org`; ô chưa chắc `border-bottom: 2px dashed var(--yel-t)`. | s4, s6 |
| DQ-LEGO-20 | Nhẹ | s4, s5, s7 | Bài gần nhất không xem được lời giải dù có chip nguồn; s7 đáp số chỉ có "b)", thiếu "a) chứng minh"; "Đã kiểm chứng" cạnh "Lời giải cần kiểm lại" dễ đọc là mâu thuẫn. | Thêm "Xem lời giải từng bước" ở s4; ghi đủ a), b); chip đổi thành "Đáp số: đã kiểm chứng" (Mia xác nhận vì là nhãn PO-02). | s4, s5, s7 |

**Tổng:** Chặn 2 · Nặng 7 · Vừa 9 · Nhẹ 2.

### Đối chiếu 9 mục soát
| # | Mục | Kết quả |
|---|---|---|
| 1 | Luồng, 8 ý của Harry | Đạt một phần: ý 2, 4, 5, 6 có màn; ý 3 thiếu ca thêm câu hỏi / ghép ý; ý 7 chỉ vẽ ca dạng mới, thiếu "Chốt đề" (01) và ca dạng đã có; ý 1 là chính mock này; ý 8 làm sau khi code. Bước hiện tại rõ nhờ thanh ba bước. Một hành động chính: chưa (06, 07). Nút bước tiếp mỗi lượt không quá 4, trừ s5, s7 (02). |
| 2 | Hai cột | Phân vai đúng, thẻ và nút không lặp trong chat. Cột chat phí chỗ (11). |
| 3 | Nhất quán với app | Đạt phần token, rail, thẻ, nút, chat và khối trước / sau. Cần sửa: phông nhãn (08), rail (10), dùng lại `ImageCells` và `ProposalPanel` đủ (04, 14). |
| 4 | Công thức | Dựng đúng, không lộ LaTeX trần; cỡ và canh dòng cần chỉnh (12). |
| 5 | Niềm tin | Câu cảnh báo AI nổi vừa đủ, không gây hoảng: đạt. Sai ở chỗ gắn bản nào và có thấy lời giải không (02, 03, 15, 20). |
| 6 | Ảnh đề | Đặt cạnh nhau soát được, chỗ chưa chắc dễ thấy; chưa sửa được (04, 18). |
| 7 | Tiếp cận, mobile | Chữ nhỏ nhất 14 px (rail 12 px theo token app): đạt. Tương phản đa số đạt (trừ 19). Vùng bấm và 390 px chưa đạt (05, 09, 16, 17). |
| 8 | Trạng thái thiếu | Xem mục 4. |
| 9 | Tên nút | "Ra đề mới" (13). |

## 3. Điều kiện để code (sửa trong mock trước khi Dev FE code)
1. DQ-LEGO-01: thêm s5b có "Chốt đề"; "Nhận" không tự chốt.
2. DQ-LEGO-02: đề xuất còn chờ thì không cho kiểm lời giải; lời giải mới nằm trong thẻ đề xuất.
3. DQ-LEGO-03: s7 hiện lời giải trước khi mời kiểm.
4. DQ-LEGO-04: ô chưa chắc sửa / xác nhận được, chặn "Đúng, tìm bài" khi còn ô vàng.
5. DQ-LEGO-05: cả 7 trạng thái không tràn, không vỡ ở 390 và 1024 px.
6. DQ-LEGO-06, 07: mỗi màn đúng một nút tô đậm.
7. DQ-LEGO-08, 09: nhãn nhỏ dùng phông đọc được; vùng bấm ≥ 44 px.
8. Vẽ thêm các trạng thái "có" ở mục 4.

Kiểm lại: `node mock/shoot.mjs` đạt cho 390 và 1440 px; Dom xem lại ảnh.

## 4. Trạng thái còn thiếu
| Trạng thái | Bắt buộc trước code? | Nên trông thế nào |
|---|---|---|
| Bản nháp chờ chốt (s5b) | Có | Xem DQ-LEGO-01. |
| Đang xử lý (tìm bài, AI soạn, đọc ảnh) | Có | Thẻ chờ ở cột phải theo mẫu các bước của Thêm đề ("Đang đọc ảnh…"), `aria-busy`, giữ thẻ "Tôi hiểu là", nút gửi mờ; quá 20 giây có "Dừng". |
| AI lỗi / quá giờ / mất mạng / lưu lỗi | Có | `ErrorNotice` tại chỗ: "Chưa tạo được bài, thử lại" + [Thử lại]; giữ điều kiện, chữ đang gõ và bản nháp. Một mẫu dùng chung. |
| Không nhận ra hình nào | Có | "Tôi chưa nhận ra hình nào" + 4 nút chọn hình; không hiện thẻ đoán. |
| Ảnh mờ, không phải đề, quá 5 MB, sai định dạng | Có | `.alert` ngay ở thẻ tải ảnh + [Tải ảnh khác] [Tự gõ đề]; lỗi cỡ / định dạng báo trước khi gửi. |
| Máy không kiểm được ("Cần xem lại") | Có | Chip `.yel` + một dòng nói chỗ chưa chắc; "Chốt đề" vẫn bấm được, giữ nhãn. |
| Đề xuất bị từ chối (ghép mâu thuẫn, phá thứ tự tiền đề), "Vẫn bỏ / Giữ lại" | Có | Bong bóng hệ thống nêu lý do; khi cần chọn thì thẻ ở cột phải với hai nút, đề giữ nguyên. |
| Sửa tay, Bác | Có (dùng component sẵn) | Như `ProposalPanel`: ô nhập ở phần SAU; "Bác" bỏ thẻ, ghi chip "Đã bác" trong chat. |
| Sửa chữ đề đọc từ ảnh | Có | Đề thành `textarea` + [Lưu sửa] [Huỷ], đọc lại thẻ category. |
| Dạng đã có khi chốt | Có | s7 bỏ "Mới, chờ soát", ghi "Đã vào dạng: …" + bốn thẻ. |
| Trùng bài đã có khi chốt | Có | Thẻ so hai đề + [Dùng bài đã có] [Vẫn lưu bài mới]. |
| Bài kho thiếu lời giải | Có | "Chưa có lời giải" + [Tạo lời giải với AI] (US-LEGO-02). |
| Rỗng cả ba bậc lùi | Không (cùng khung s4) | Dải cam, không có thẻ bài, [Tạo mới với AI] [Đổi điều kiện]. |
| Sửa lời giải, Báo sai, đủ 3 người kiểm | Không (US-LEGO-08 mức Should) | Màn đầu giữ nút ở dạng "sắp có" hoặc ẩn; không để nút bấm không phản hồi. |
| Chat ngoài chủ đề, hết lượt, quá 2.000 ký tự | Không | Dùng dòng báo dưới ô gõ như `ChatPage`. |
| "Bỏ" bản nháp, rời trang khi còn nháp | Không | Hộp xác nhận một câu; quay lại thấy nháp. |

## 5. Điểm tốt nên giữ
1. Thẻ "Tôi hiểu là" theo tầng, sửa tại chỗ, "Chưa có" viền đứt: thầy cô thấy ngay máy hiểu gì và thiếu gì.
2. s4 đặt chỗ thiếu trước bài gần nhất, bài gắn "Khác: đáy tam giác vuông": không ai nhầm là bài khớp.
3. Nút hành động chỉ nằm bên phải, chat không lặp nút.
4. Khối TRƯỚC / SAU bỏ gạch ngang, kèm câu "Chưa lưu gì cho tới khi bấm Nhận".
5. Ảnh đặt cạnh chữ đọc được, kèm câu "không chụp bài làm hay tên học sinh".

## Ghi chú ngoài UI
README của mock báo lời giải `l11d3-69` ý b trong `materials/` ghi SCA, đúng là CAD; mock đã sửa. App lấy dữ liệu gốc sẽ hiện bản sai dưới nhãn "Lời giải theo đề gốc". Cần PO giao sửa dữ liệu (tôi chưa tự kiểm tệp nguồn).

## Căn cứ quyết định
Đã đọc: các nguồn ở đầu tệp. Phương án: "Chưa duyệt" hoặc "Duyệt có điều kiện"; chọn cái sau vì khung và component đúng hướng, lỗi sửa được trong mock mà không đổi bố cục. Giả định: điện thoại chỉ để xem nhanh (PO §1) nên lỗi mobile xếp Nặng, không xếp Chặn. Chưa kiểm: trình đọc màn hình, thiết bị thật, theme a / b / d. Độ tin cậy: cao với phần thấy trên ảnh và đo được; vừa với đề xuất rail (DQ-LEGO-10) và tên nhãn (13, 20) vì cần Mia chốt.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Review 7 trạng thái + mobile, 20 phát hiện, điều kiện để code | (Designer) Dom |
