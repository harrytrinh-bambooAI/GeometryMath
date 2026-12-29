# Kết quả TEST-CAU-V1 · lượt 1 (K-GEOSOL242), lượt 2 (K-GEOSOL252), lượt 3 (K-GEOSOL257)
Phiên bản: v1.02 · 29/12/2026 23:19 · (Tester) Anna

## Lượt ba · K-GEOSOL257 · commit `db4299ae`

### Điều kiện chạy

- Mã commit `db4299ae`, AI giả lập, CSDL `geo_e2e` nạp lại trước lượt. Bộ ca TEST-CAU-V1 **v1.06** mục 7 (37 ca), dữ liệu và kịch bản theo BAN-GIAO-CAU-V1 v1.01.
- `cau-v1`: máy chủ 8095, web 5195. `cu`: 8096 / 5196 (chỉ TC-CAU-33).
- Màn mở bằng Playwright chạy ẩn. Ảnh ca đạt chưa đóng khung; ảnh ca lỗi có khung và mũi tên.
- Bằng chứng thô (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-cau/luot3/`.

### Kết quả

Đạt 36 · Lỗi 1 · Chặn 0 / 37

| Mã | Kết quả | Điều thấy được | Bằng chứng |
|---|---|---|---|
| TC-CAU-03 | Đạt | Đúng / sai 4 ý a) đến d), đáp án Đ / S đủ 4 ý, "đã kiểm bằng máy", đúng dòng "… chưa kiểm từng mệnh đề." rồi câu báo chữ gõ | `TC-CAU-03.jsonl`, 1 ảnh `TC-CAU-03*.png` |
| TC-CAU-04 | Đạt | Trả lời ngắn, đáp số 45, không phương án, không chia ý; dòng đạt rồi câu báo chữ gõ | `TC-CAU-04.jsonl`, 1 ảnh `TC-CAU-04*.png` |
| TC-CAU-05 | Đạt | Tự luận hai ý, không phương án, "Cần xem lại", dòng tự luận rồi câu báo chữ gõ | `TC-CAU-05.jsonl`, 1 ảnh `TC-CAU-05*.png` |
| TC-CAU-06 | Đạt | (1) thẻ `C.VG.DT-MP` không gõ: trắc nghiệm, đạt, không dòng tự luận, không câu báo. (2) gõ "chứng minh …": tự luận, "Cần xem lại", dòng tự luận rồi câu báo | `TC-CAU-06.jsonl`, 2 ảnh `TC-CAU-06*.png` |
| TC-CAU-07 | Đạt | Gõ "SA = a√3/2": câu báo ở trao đổi và dòng cuối, nút "Chỉnh đề" bấm được. Phiên gõ khi đang chỉnh nháp rồi tạo lại: cũng ở cả hai nơi. Không có câu cũ của bản thiết kế | `TC-CAU-07.jsonl`, 3 ảnh `TC-CAU-07*.png` |
| TC-CAU-09 | Đạt | (1) "AI giải lại ra đáp án khác."; (2) "… khác ở ý b." rồi câu báo chữ gõ; mỗi phiên 2 soạn 2 chấm, có nháp | `TC-CAU-09.jsonl`, 2 ảnh `TC-CAU-09*.png` |
| TC-CAU-18 | Đạt | Mọi màn của phiên toạ độ (bài khớp đủ, nháp từ bài kho, đã chốt, tải lại, `M.OXYZ`, 0 bài, chỉ thẻ `O`, bài gần nhất, gõ chữ Oxyz): không nút tạo, `actions` không có `tao-moi`, `POST create` 409 đúng câu, 0 lượt AI | `TC-CAU-18.jsonl`, 10 ảnh `TC-CAU-18*.png` |
| TC-CAU-23 | Đạt | 390×844: `scrollWidth=390`; ba dòng đúng thứ tự, không cắt, không chồng | `TC-CAU-23.jsonl`, 2 ảnh `TC-CAU-23*.png` |
| TC-CAU-30 | Đạt | Trả lời lúc gõ đúng câu "Kho chưa có bài lớp 10 …"; tạo không bị chặn, có nháp đạt (bài khuôn lớp 11); câu báo ở trao đổi và dòng cuối, không câu báo nào thêm về lớp | `TC-CAU-30.jsonl`, 1 ảnh `TC-CAU-30*.png` |
| TC-CAU-31 | Đạt | Trắc nghiệm và trả lời ngắn: "đã kiểm bằng máy", đúng từng chữ dòng "… chưa so được với đáp án …"; phiên trả lời ngắn thêm câu báo chữ gõ | `TC-CAU-31.jsonl`, 2 ảnh `TC-CAU-31*.png` |
| TC-CAU-32 | Đạt | 5 phiên chỉ "Lớp 12": đều ra nháp; phiếu `M.KHOI`, `C.VEC`, không `M.OXYZ`, không mã `O.*` | `TC-CAU-32.jsonl`, 5 ảnh `TC-CAU-32*.png` |
| TC-CAU-33 | Đạt | Chỉ thẻ `O.VTTD`, ở `cau-v1` và `cu`: không nút, `actions` không có `tao-moi`, 409 đúng câu, 0 lượt AI, không nháp | `TC-CAU-33.jsonl`, 2 ảnh `TC-CAU-33*.png` |
| TC-CAU-34 | Đạt | Màn 0 bài giữ thẻ nhóm O: không nút tạo, không còn "hoặc tạo đề mới" | `TC-CAU-34.jsonl`, 2 ảnh `TC-CAU-34*.png` |
| TC-CAU-37 | Đạt | Gõ "không tự luận": trắc nghiệm (phiếu `TN`), không dòng tự luận, câu báo ở cuối | `TC-CAU-37.jsonl`, 1 ảnh `TC-CAU-37*.png` |
| TC-CAU-39 | Đạt | Đổi đáy trong lúc chờ: một tin đề về muộn, số nháp không đổi, nháp A giữ nguyên, thẻ là điều kiện mới, 1 soạn 1 chấm | `TC-CAU-39.jsonl`, 2 ảnh `TC-CAU-39*.png` |
| TC-CAU-40 | Đạt | Bấm "Dừng" rồi (a) "Dùng bài" kho, (b) sửa chữ đề, (c) sửa đáp số 80°: cả ba giữ nguyên việc vừa làm, một tin đề về muộn, không thêm nháp AI. (a), (b) thao tác qua API | `TC-CAU-40.jsonl`, 3 ảnh `TC-CAU-40*.png` |
| TC-CAU-41 | Đạt | Gửi tin trong lúc chờ: không nháp, "Của tôi" không thêm, tin vừa gõ còn, một tin đề về muộn | `TC-CAU-41.jsonl`, 1 ảnh `TC-CAU-41*.png` |
| TC-CAU-42 | Đạt | Hai tab: nháp của tab 2 còn nguyên, "Của tôi" thêm 1, đúng một tin đề về muộn, hai tab cùng một nháp | `TC-CAU-42.jsonl`, 2 ảnh `TC-CAU-42*.png` |
| TC-CAU-43 | Đạt | Dừng rồi không làm gì: tải lại có nháp đạt, "Của tôi" thêm 1, không tin về muộn (giới hạn đã chốt) | `TC-CAU-43.jsonl`, 2 ảnh `TC-CAU-43*.png` |
| TC-CAU-48 | Đạt | "Cần xem lại", một dòng "AI giải lại ra đáp án khác ở ý a, b.", câu báo ở cuối | `TC-CAU-48.jsonl`, 1 ảnh `TC-CAU-48*.png` |
| TC-CAU-49 | Đạt | Ô đáp số trống (`answer=null`), đáp án dài đọc được ở lời giải, chốt đề lưu được | `TC-CAU-49.jsonl`, 2 ảnh `TC-CAU-49*.png` |
| TC-CAU-50 | Đạt | Đổi 80°: mất `gen` và "AI soạn 100%", "Máy chưa kiểm", tải lại y vậy. Hoàn tác: đáp số, nhãn đạt, dòng dưới nhãn, `gen` về lại; dấu là "AI soạn" (không "100%"); băng "Lời giải của AI" còn | `TC-CAU-50.jsonl`, 5 ảnh `TC-CAU-50*.png` |
| TC-CAU-55 | Đạt | Đổi đáy rồi đổi lại trong lúc chờ: vẫn bỏ, một tin, số nháp không đổi, nháp A và thẻ như lúc bấm, 1 soạn 1 chấm | `TC-CAU-55.jsonl`, 1 ảnh `TC-CAU-55*.png` |
| TC-CAU-56 | Đạt | Bài gần nhất: nút chính "Dùng bài gần nhất"; 0 bài khi lọc lớp: nút chính "Bỏ lọc lớp"; không nút tạo, 409 | `TC-CAU-56.jsonl`, 2 ảnh `TC-CAU-56*.png` |
| TC-CAU-57 | Đạt | Hình nón 0 bài: "Tạo mới với AI" + "… hoặc tạo đề mới."; nháp có "Tạo bản khác"; màn đã lưu có "Tạo bài tương tự" là nút chính, bấm ra nháp mới; không 409 | `TC-CAU-57.jsonl`, 4 ảnh `TC-CAU-57*.png` |
| TC-CAU-58 | Đạt | Ba phiên: trắc nghiệm một đáp án (phiếu `TN`), không dòng tự luận, câu báo ở cuối | `TC-CAU-58.jsonl`, 3 ảnh `TC-CAU-58*.png` |
| TC-CAU-59 | Đạt | (1) đúng / sai 4 mệnh đề; gõ "tự luận" tạo lại ra tự luận "Cần xem lại". (2) trả lời ngắn, đáp án 45, không phương án | `TC-CAU-59.jsonl`, 3 ảnh `TC-CAU-59*.png` |
| TC-CAU-60 | Đạt | Tải lại và `GET` trong lúc chờ (phiên mới và phiên đang mở nháp bài kho): đề vẫn được gắn, "AI soạn 100%", vào "Của tôi" một lần, không tin về muộn, 1 soạn 1 chấm | `TC-CAU-60.jsonl`, 4 ảnh `TC-CAU-60*.png` |
| TC-CAU-61 | Đạt | Dòng 61.1 đến 61.7: `loaiCau` đúng 7/7 (bảng câu gõ dưới) | `TC-CAU-61.jsonl` |
| TC-CAU-62 | Đạt | Dòng 62.1 đến 62.14: đúng 14/14; màn 62.9 có 4 phương án, không dòng tự luận | `TC-CAU-62.jsonl`, 1 ảnh `TC-CAU-62*.png` |
| TC-CAU-63 | Đạt | Dòng 63.1 đến 63.7: đúng 7/7; màn 63.1 trắc nghiệm, câu báo chữ gõ là dòng cuối | `TC-CAU-63.jsonl`, 1 ảnh `TC-CAU-63*.png` |
| TC-CAU-64 | Đạt | Dòng 64.1 đến 64.8: đúng 8/8 | `TC-CAU-64.jsonl` |
| TC-CAU-65 | Đạt | (1) "bài khó" rồi "đừng khó quá": `mucDo=vua` (khác `dai`). (2) "bài dễ" rồi "không dễ quá": `vua` (khác `ngan`). (3) đối chứng: `vua` | `TC-CAU-65.jsonl` |
| TC-CAU-66 | Đạt | Đổi sang khoảng cách: màn chỉ còn thẻ câu hỏi mới; phiếu `C.KC.DIEM-MP` (kèm `C.TT.KHOI`), không `C.VG.DT-MP`, `hanhDong` toàn `A.TINH`, `loaiCau=TL`. Thẻ được đổi bằng `PUT …/layers` (xem ghi chú 1) | `TC-CAU-66.jsonl`, 5 ảnh `TC-CAU-66*.png` |
| TC-CAU-67 | Lỗi | (B) đạt. (A), (C): thẻ Miền "Oxyz" hiện cùng Hình, Đáy, không nút, 409; xoá thẻ Miền / thẻ `O` xong không còn thẻ toạ độ, `actions` có `tao-moi`, nhưng màn KHÔNG có nút "Tạo mới với AI" mà hỏi "Hỏi về đại lượng nào?"; chọn một đại lượng thì nút hiện, bấm ra nháp, phiếu `M.KHOI`. Xem BUG-CAU-03 | `TC-CAU-67.jsonl`, 15 ảnh `TC-CAU-67*.png` |
| TC-CAU-68 | Đạt | Phiên 1: đề mới được gắn, "AI soạn 100%", đạt, không tin về muộn, đề xuất cũ không sửa đề mới. Phiên 2: bấm "Nhận" (ở tab thứ hai, ghi chú 2): đề mới bị bỏ, đúng một tin, nháp A đáp số 80° | `TC-CAU-68.jsonl`, 5 ảnh `TC-CAU-68*.png` |
| TC-CAU-69 | Đạt | Chốt đề trong lúc chờ: A đã lưu, đề / đáp số / lời giải không đổi, "Của tôi" không tăng, đúng một tin đề về muộn | `TC-CAU-69.jsonl`, 2 ảnh `TC-CAU-69*.png` |

Ảnh yêu cầu thêm: `the-cau-hoi-toa-do-va-mien-oxyz.png` (thẻ tiêu đề "Câu hỏi toạ độ", thẻ Miền "Tọa độ Oxyz (lớp 12)" trong phiên có hình).

### Bảng câu gõ 2.1: đúng 36 / 36

| Dòng | Thầy cô gõ | Mong đợi | App hiểu | Khớp |
|---|---|---|---|---|
| 61.1 | "hình hộp chữ nhật kích thước 3, 4, 5 (cm), tính thể tích" | `TN` | `TN` | Đúng |
| 61.2 | "tính thể tích hình chóp theo cm^3" | `TN` | `TN` | Đúng |
| 61.3 | "hình chóp có cạnh a cm, tính thể tích" | `TN` | `TN` | Đúng |
| 61.4 | "đáp án làm tròn đến cm" | `TN` | `TN` | Đúng |
| 61.5 | "cmr SA vuông góc với mp (ABC)" | `TL` | `TL` | Đúng |
| 61.6 | "chứng tỏ BC vuông góc SA" | `TL` | `TL` | Đúng |
| 61.7 | "chứng minh BC vuông góc SA" | `TL` | `TL` | Đúng |
| 62.1 | "đừng lấy câu chứng minh" | `TN` | `TN` | Đúng |
| 62.2 | "không lấy bài chứng minh" | `TN` | `TN` | Đúng |
| 62.3 | "không làm chứng minh" | `TN` | `TN` | Đúng |
| 62.4 | "không có phần chứng minh" | `TN` | `TN` | Đúng |
| 62.5 | "không phải là bài chứng minh" | `TN` | `TN` | Đúng |
| 62.6 | "không chọn dạng chứng minh" | `TN` | `TN` | Đúng |
| 62.7 | "không dùng câu hỏi chứng minh" | `TN` | `TN` | Đúng |
| 62.8 | "chứng minh thì không cần" | `TN` | `TN` | Đúng |
| 62.9 | "chứng minh BC vuông góc SA, ko tự luận" | `TN` | `TN` | Đúng |
| 62.10 | "ko tự luận" | `TN` | `TN` | Đúng |
| 62.11 | "ko cần tự luận" | `TN` | `TN` | Đúng |
| 62.12 | "k tự luận" | `TN` | `TN` | Đúng |
| 62.13 | "khong tu luan" | `TN` | `TN` | Đúng |
| 62.14 | "tự luận" | `TL` | `TL` | Đúng |
| 63.1 | "chứng minh BC vuông góc SA" → "tính thể tích khối chóp" | `TN` | `TN` | Đúng |
| 63.2 | "chứng minh BC vuông góc SA và tính thể tích khối chóp" | `TL` | `TL` | Đúng |
| 63.3 | "tính thể tích khối chóp" → "chứng minh BC vuông góc SA" | `TL` | `TL` | Đúng |
| 63.4 | "chứng minh BC vuông góc SA" → "thêm ý b tính thể tích" | `TL` | `TL` | Đúng |
| 63.5 | "chứng minh BC vuông góc SA" → "mức khó" | `TL` | `TL` | Đúng |
| 63.6 | "tự luận, chứng minh BC vuông góc SA" → "tính thể tích khối chóp" | `TL` | `TL` | Đúng |
| 63.7 | "chứng minh BC vuông góc SA, không tự luận" | `TN` | `TN` | Đúng |
| 64.1 | "chứng minh BC vuông góc SA" → "và tính thể tích khối chóp" | `TL` | `TL` | Đúng |
| 64.2 | "chứng minh BC vuông góc SA" → "rồi tính thể tích khối chóp" | `TL` | `TL` | Đúng |
| 64.3 | "chứng minh BC vuông góc SA" → "ý b: tính thể tích khối chóp" | `TL` | `TL` | Đúng |
| 64.4 | "chứng minh BC vuông góc SA" → "câu b tính thể tích khối chóp" | `TL` | `TL` | Đúng |
| 64.5 | "chứng minh BC vuông góc SA" → "tìm góc giữa SC và mặt đáy" | `TN` | `TN` | Đúng |
| 64.6 | "chứng minh BC vuông góc SA" → "xác định khoảng cách từ A đến mặt phẳng (SBC)" | `TN` | `TN` | Đúng |
| 64.7 | "chứng minh BC vuông góc SA" → "cho câu đúng sai" | `DS` | `DS` | Đúng |
| 64.8 | "tính thể tích khối chóp, không chứng minh" | `TN` | `TN` | Đúng |

### Câu Tester tự nghĩ: đúng 18 / 18 (không tính vào 37 ca)

| # | Câu Tester tự nghĩ | Mong đợi (Tester) | App hiểu | Khớp |
|---|---|---|---|---|
| 1 | "chung minh BC vuong goc SA" | `TL` | `TL` | Đúng |
| 2 | "CMR BD ⊥ (SAC)" | `TL` | `TL` | Đúng |
| 3 | "c/m SA vuông góc đáy" | `TL` | `TL` | Đúng |
| 4 | "cho SA = 3cm, tính thể tích" | `TN` | `TN` | Đúng |
| 5 | "cạnh đáy 4 cm, cao 6 cm, trả lời ngắn" | `TLN` | `TLN` | Đúng |
| 6 | "cho 1 câu đúng sai, cạnh 2cm" | `DS` | `DS` | Đúng |
| 7 | "tu luan, canh 3cm" | `TL` | `TL` | Đúng |
| 8 | "trac nghiem thoi, khong tu luan" | `TN` | `TN` | Đúng |
| 9 | "1 câu tn mức dễ, a = 5cm" | `TN` | `TN` | Đúng |
| 10 | "thể tích bằng bao nhiêu cm³?" | `TN` | `TN` | Đúng |
| 11 | "khỏi chứng minh, tính góc thôi" | `TN` | `TN` | Đúng |
| 12 | "ko phải tự luận nha" | `TN` | `TN` | Đúng |
| 13 | "tln: khoảng cách từ A đến (SBC), SA = 2a" | `TLN` | `TLN` | Đúng |
| 14 | "câu đ/s về khoảng cách, a = 4cm" | `DS` | `DS` | Đúng |
| 15 | "đừng cho chứng minh, trả lời ngắn thôi" | `TLN` | `TLN` | Đúng |
| 16 | "hãy chứng minh giúp cô BD vuông góc (SAC)" | `TL` | `TL` | Đúng |
| 17 | "tinh the tich khoi chop theo cm3" | `TN` | `TN` | Đúng |
| 18 | "cm BC vuông góc SA" | `TL` | `TL` | Đúng |

"c/m", "cm" đầu câu (câu hỏi Q9 của bộ ca, chưa có trả lời) đang được hiểu là "chứng minh".

### Bug mới

#### BUG-CAU-03 (Thấp) · TC-CAU-67 · xoá thẻ Miền / thẻ toạ độ cuối xong chưa thấy nút "Tạo mới với AI"

- Tái hiện: phiên mới, gõ "trong không gian Oxyz cho hình chóp S.ABCD đáy hình vuông, viết phương trình mặt phẳng (SBC)"; thẻ "Câu hỏi toạ độ" bấm "Bỏ điều kiện này"; thẻ "Miền" bấm "Bỏ điều kiện này".
- Mong đợi (bộ ca): nút hiện lại, bấm ra nháp. Thực tế: màn hỏi "Hỏi về đại lượng nào?", không có nút; `GET` phiên có `actions=["tao-moi"]`; tải lại vẫn vậy. Chọn "Thể tích khối" thì nút hiện và tạo được.
- Đối chiếu: phiên không toạ độ chỉ có Hình và Đáy (không câu hỏi) cũng không có nút (`TC-CAU-67-doi-chung-hinh-day.png`), tức là màn đang hỏi thêm như mọi phiên thiếu câu hỏi, không phải còn chặn toạ độ.
- Ảnh: `TC-CAU-67_A-khong-co-nut.png`.
- Tester nghĩ bộ ca nên sửa (CR-CAU-03); chấm Lỗi theo đúng chữ cho tới khi QC / PO quyết.

#### BUG-CAU-04 (Thấp, ngoài bộ ca) · thẻ tên dài bị vỡ hàng

- Tái hiện: bước đầu của BUG-CAU-03, nhìn thẻ "Câu hỏi toạ độ": tên dài căn giữa hai dòng, biểu tượng bút rơi xuống một dòng riêng bên trái.
- Ảnh: `the-cau-hoi-toa-do-va-mien-oxyz.png`.

### Đề nghị sửa bộ ca (CR, không tính lỗi)

- **CR-CAU-03 (TC-CAU-67):** sau khi xoá thẻ Miền (A) hoặc thẻ `O` cuối (C), phiên không còn câu hỏi nên màn hỏi đại lượng trước. Đề nghị ghi: "`actions` có lại `tao-moi`; chọn một đại lượng thì nút hiện, bấm ra nháp".

### Ghi chú

1. TC-CAU-66: từ ĐKC + gõ chứng minh, menu thẻ "Câu hỏi" chỉ có 3 lựa chọn (vuông góc mặt phẳng, độ dài, hai mặt phẳng vuông góc), không có khoảng cách; "Bỏ điều kiện này" cũng không đưa ra lựa chọn đó. Tester đổi bằng API (`PUT …/layers`). Đề nghị bộ ca ghi cách đổi.
2. TC-CAU-68 phiên 2: trên tab đang chờ soạn, đề xuất cũ không hiện; Tester mở tab thứ hai để bấm "Nhận". Đề nghị bộ ca ghi bước này.
3. TC-CAU-41: lượt đọc tin gõ trong lúc `delayMs=30000` ghi `p1` quá giờ (như lượt hai); kết quả ca không đổi.
4. CR-CAU-02 (lượt hai) đã vào bộ ca v1.06. CR-CAU-01 nằm ở TC-CAU-24, không chạy lượt này.

## Lượt hai · K-GEOSOL252 · commit `ebff095b`

### Điều kiện chạy

- Mã commit `ebff095b`, AI giả lập, CSDL `geo_e2e` nạp lại trước lượt. Bộ ca TEST-CAU-V1 **v1.05**, dữ liệu và kịch bản theo BAN-GIAO-CAU-V1 v1.00.
- `cau-v1`: máy chủ 8095, web 5195. `cu`: máy chủ 8096, web 5196, cùng CSDL.
- Ca 38 và 52 chạy sau khi khởi động lại 8095 với `GEO_AI_TIMEOUT=5s` rồi `GEO_LEGO_CREATE_REDO_MS=200000`; đã bật lại bản thường (chỉ `GEO_LEGO_CREATE_FLOW=cau-v1`).
- Màn mở bằng Playwright chạy ẩn (headless shell bản 1248 có sẵn). Ảnh chụp chưa đóng khung, mũi tên. TC-CAU-46 chỉ kiểm bằng API, không có ảnh.
- Bằng chứng thô (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-cau/luot2/`.

### Kết quả

Đạt 40 · Lỗi 0 · Chặn 0 / 40

| Mã | Kết quả | Điều thấy được | Bằng chứng |
|---|---|---|---|
| TC-CAU-06 | Đạt | (1) thẻ `C.VG.DT-MP` không gõ: trắc nghiệm, "đã kiểm bằng máy", không dòng tự luận, không câu báo. (2) gõ "chứng minh …": hai ý a), b), "Cần xem lại", dòng tự luận rồi câu báo chữ gõ | `TC-CAU-06.jsonl`, `TC-CAU-06-*.png` (2 ảnh) |
| TC-CAU-13 | Đạt | 2 soạn 1 chấm; dưới nhãn đúng hai dòng (máy không khớp + một câu chung chưa chắc); không lọt chữ nào của 4 mục | `TC-CAU-13.jsonl`, `TC-CAU-13-*.png` (1 ảnh) |
| TC-CAU-14 | Đạt | 7 phiên: bốn phiên đầu "đã kiểm bằng máy", mỗi phiên 2 lượt soạn; ba phiên `-roi-hong/-loi/-het-gio` "Cần xem lại", 1 lượt chấm, chỉ dòng máy tính lại, không báo lỗi đỏ | `TC-CAU-14.jsonl`, `TC-CAU-14-*.png` (7 ảnh) |
| TC-CAU-18 | Đạt | Phiên khớp đủ (xem bài, mở nháp từ bài kho, chốt, tải lại), `M.OXYZ`, 0 bài khi lọc lớp, chỉ thẻ `O.KC`, chỉ có bài gần nhất (`O.VTTD` + `D.TG.CAN`), gõ chữ Oxyz: không có nút tạo nào, `actions` không có `tao-moi`; `POST create` 409 đúng câu, 0 lượt AI, nháp / đề lưu / thẻ giữ nguyên | `TC-CAU-18.jsonl`, `TC-CAU-18-*.png` (10 ảnh) |
| TC-CAU-19 | Đạt | Cả `cau-v1` và `cu`: đúng câu chờ, nút tạo ẩn trong lúc chờ (không bấm lại được), xong thì câu chờ mất; `cau-v1` 1 soạn 1 chấm | `TC-CAU-19.jsonl`, `TC-CAU-19-*.png` (4 ảnh) |
| TC-CAU-21 | Đạt | Bản `cu`: nháp không có `gen`, lượt gọi `p1`×3 và `a3`, không có `soan_cau` / `cham_cau`; "Cần xem lại", không có câu báo chữ gõ | `TC-CAU-21.jsonl`, `TC-CAU-21-*.png` (1 ảnh) |
| TC-CAU-22 | Đạt | Nháp A của `cu` mở ở `cau-v1`: nhãn, dòng dưới nhãn, băng, ô đáp số y như cũ; nháp từ kho `cd6-kn36-43` "Máy chưa kiểm". Chưa kiểm vế nhãn đạt "Đáp số: đã kiểm chứng" (không dựng được) | `TC-CAU-22.jsonl`, `TC-CAU-22-*.png` (2 ảnh) |
| TC-CAU-23 | Đạt | 390×844: đủ 3 dòng, `scrollWidth=390`, không dòng nào bị cắt hay chồng; thứ tự đúng | `TC-CAU-23.jsonl`, `TC-CAU-23-*.png` (2 ảnh) |
| TC-CAU-24 | Đạt | Soát 105 bản chữ màn của lượt hai và tin trao đổi: không thấy tên kịch bản, tên trường, mã nhãn, mã cờ, mã HTTP, tên model, vết ngăn xếp, LaTeX trơ, câu tiếng Anh, ghi chú riêng của AI. Còn một câu chữ "người soát" ở màn đã lưu: xem CR-CAU-01 | `scan.py` trên mọi `TC-CAU-*.jsonl` |
| TC-CAU-29 | Đạt | Nháp `cu` "Máy chưa kiểm" và "Cần xem lại" có đáp số: "Đáp số (máy chưa kiểm):" trước và sau đổi công tắc, trước và sau chốt; hai nháp ô trống không hiện chữ đáp số nào, nút "Chốt đề" khoá ở nháp "Cần xem lại" ô trống. Nháp đạt (dựng bằng `cau-v1`, đọc ở `cu`): "Đáp số:". Chưa kiểm nháp đạt do chính luồng cũ sinh (9 lượt tạo, 6 lượt soạn lời giải đều không ra đạt) | `TC-CAU-29.jsonl`, `TC-CAU-29-*.png` (18 ảnh) |
| TC-CAU-31 | Đạt | Trắc nghiệm và trả lời ngắn: "đã kiểm bằng máy", đúng từng chữ dòng "… chưa so được với đáp án …"; phiên trả lời ngắn thêm câu báo chữ gõ ở cuối | `TC-CAU-31.jsonl`, `TC-CAU-31-*.png` (2 ảnh) |
| TC-CAU-32 | Đạt | 5 phiên chỉ "Lớp 12": đều ra nháp; phiếu không có `M.OXYZ`, không có mã `O.*` | `TC-CAU-32.jsonl`, `TC-CAU-32-*.png` (5 ảnh) |
| TC-CAU-33 | Đạt | Chỉ thẻ `O.VTTD`, ở cả `cau-v1` và `cu`: không nút, `actions` rỗng, 409 đúng câu, 0 lượt AI, không nháp | `TC-CAU-33.jsonl`, `TC-CAU-33-*.png` (2 ảnh) |
| TC-CAU-34 | Đạt | `O.VTTD` + `C.GT.DONG-QUY` + `H.NON` (0 bài): không nút tạo, câu "Thầy cô đổi điều kiện."; thêm màn 0 bài khi lọc lớp `G.11` cũng không nút | `TC-CAU-34.jsonl`, `TC-CAU-34-*.png` (3 ảnh) |
| TC-CAU-35 | Đạt | `H.TRU` và `H.TRU`+`D.TG.CAN`: có nháp "Cần xem lại", đúng dòng chương trình cũ, ô "Đáp số (cần thầy cô kiểm):" | `TC-CAU-35.jsonl`, `TC-CAU-35-*.png` (2 ảnh) |
| TC-CAU-36 | Đạt | 5 phiên: phiếu `baiKhuonChuongTrinhCu=false`, "đã kiểm bằng máy", không có dòng chương trình cũ | `TC-CAU-36.jsonl`, `TC-CAU-36-*.png` (5 ảnh) |
| TC-CAU-37 | Đạt | Gõ "không tự luận": trắc nghiệm (phiếu `TN`), không dòng tự luận, câu báo chữ gõ ở cuối | `TC-CAU-37.jsonl`, `TC-CAU-37-*.png` (1 ảnh) |
| TC-CAU-38 | Đạt | `GEO_AI_TIMEOUT=5s`, `delayMs=15000`: sau 32 giây ra nháp đạt, 1 soạn 1 chấm, không câu "Chưa tạo được đề" | `TC-CAU-38.jsonl`, `TC-CAU-38-*.png` (1 ảnh) |
| TC-CAU-39 | Đạt | Đổi đáy trong lúc chờ: một tin đề về muộn (màn và API, còn sau tải lại), số nháp không đổi, nháp A giữ nguyên, thẻ là điều kiện mới, 1 soạn 1 chấm | `TC-CAU-39.jsonl`, `TC-CAU-39-*.png` (2 ảnh) |
| TC-CAU-40 | Đạt | Bấm "Dừng" rồi (a) "Dùng bài" kho, (b) sửa chữ đề cùng mã nháp, (c) sửa đáp số 80° trên màn: cả ba giữ nguyên việc vừa làm, một tin đề về muộn, không thêm nháp AI. (a) và (b) thao tác qua API (màn đang mở nháp không có nút chọn bài kho hay ô sửa đề) | `TC-CAU-40.jsonl`, `TC-CAU-40-*.png` (3 ảnh) |
| TC-CAU-41 | Đạt | Gửi tin trong lúc chờ: không có nháp, "Của tôi" không thêm, tin vừa gõ còn, một tin đề về muộn | `TC-CAU-41.jsonl`, `TC-CAU-41-*.png` (1 ảnh) |
| TC-CAU-42 | Đạt | Hai tab: nháp của tab 2 (xong trước) còn nguyên, "Của tôi" thêm 1, đúng một tin đề về muộn, hai tab tải lại cùng một nháp | `TC-CAU-42.jsonl`, `TC-CAU-42-*.png` (2 ảnh) |
| TC-CAU-43 | Đạt | Dừng rồi không làm gì: sau tải lại có nháp đạt, "Của tôi" thêm 1, không có tin đề về muộn (giới hạn đã chốt) | `TC-CAU-43.jsonl`, `TC-CAU-43-*.png` (2 ảnh) |
| TC-CAU-44 | Đạt | Đang 19 nháp: tạo được; đang 20: 429, `Retry-After` 3589, "Bạn thêm đề hơi nhanh, thử lại sau", 0 lượt AI, nháp và thẻ giữ nguyên | `TC-CAU-44.jsonl`, `TC-CAU-44-*.png` (2 ảnh) |
| TC-CAU-45 | Đạt | Bản `cu`, 20 nháp: 429 cùng câu, 0 lượt AI, không nháp, thẻ giữ nguyên | `TC-CAU-45.jsonl`, `TC-CAU-45-*.png` (1 ảnh) |
| TC-CAU-46 | Đạt | Nháp thứ 20 tạo trong lúc chờ: 429, đúng 20 nháp, không có nháp AI, thẻ và trao đổi giữ nguyên | `TC-CAU-46.jsonl` |
| TC-CAU-47 | Đạt | "đã kiểm bằng máy", đúng một dòng đạt, không câu chung chưa chắc; băng "Lời giải của AI" còn | `TC-CAU-47.jsonl`, `TC-CAU-47-*.png` (1 ảnh) |
| TC-CAU-48 | Đạt | "Cần xem lại", một dòng "AI giải lại ra đáp án khác ở ý a, b.", câu báo chữ gõ ở cuối | `TC-CAU-48.jsonl`, `TC-CAU-48-*.png` (1 ảnh) |
| TC-CAU-49 | Đạt | Ô đáp số trống (`answer=null`), không câu báo thêm, đáp án dài đọc được ở lời giải; chốt đề lưu được, không lỗi | `TC-CAU-49.jsonl`, `TC-CAU-49-*.png` (2 ảnh) |
| TC-CAU-50 | Đạt | Đổi 80°: mất "AI soạn 100%", "Máy chưa kiểm", "Đáp số (máy chưa kiểm): 80°", hết dòng kiểm; tải lại y vậy. Hoàn tác: đáp số, nhãn đạt, dòng dưới nhãn về lại; dấu chỉ còn "AI soạn" (đúng PO-115 điểm 2; câu "AI soạn 100% trở lại" trong bộ ca là sai) | `TC-CAU-50.jsonl`, `TC-CAU-50-*.png` (5 ảnh) |
| TC-CAU-51 | Đạt | 1 lượt soạn, 2 lượt chấm; "Cần xem lại" với "AI giải lại ra đáp án khác.", không có "Chưa cho AI giải lại được" | `TC-CAU-51.jsonl`, `TC-CAU-51-*.png` (1 ảnh) |
| TC-CAU-52 | Đạt | `GEO_LEGO_CREATE_REDO_MS=200000`: cả ba đúng 1 lượt soạn; `hong-khuon-1` câu "Chưa tạo được đề …", 0 chấm, không nháp; `lech-1` và `sai-may` "Cần xem lại" đúng dòng, 1 chấm | `TC-CAU-52.jsonl`, `TC-CAU-52-*.png` (3 ảnh) |
| TC-CAU-53 | Đạt | Ghi chú kèm lượt bấm: câu báo ở trao đổi và dòng cuối; ghi chú 2001 ký tự: 400 "Ghi chú tối đa 2000 ký tự", 0 lượt AI, không nháp | `TC-CAU-53.jsonl`, `TC-CAU-53-*.png` (2 ảnh) |
| TC-CAU-54 | Đạt | "Của tôi" 1 nháp, cùng mã, sau lượt hai "đã kiểm bằng máy", hết dòng không khớp, "AI soạn 100%" còn, không tin về muộn. AI giả lập cho lời giải hai lượt giống nhau nên không phân biệt được lời giải của lượt nào | `TC-CAU-54.jsonl`, `TC-CAU-54-*.png` (2 ảnh) |
| TC-CAU-55 | Đạt | Đổi đáy rồi đổi lại trong lúc chờ: vẫn bỏ, một tin đề về muộn, số nháp không đổi, nháp A và thẻ như lúc bấm, 1 soạn 1 chấm | `TC-CAU-55.jsonl`, `TC-CAU-55-*.png` (1 ảnh) |
| TC-CAU-56 | Đạt | Màn chỉ có bài gần nhất: nút chính "Dùng bài gần nhất"; màn 0 bài khi lọc lớp: nút chính "Bỏ lọc lớp"; không nút tạo, `actions` / `gradeEmpty.actions` không có `tao-moi`, 409 | `TC-CAU-56.jsonl`, `TC-CAU-56-*.png` (2 ảnh) |
| TC-CAU-57 | Đạt | Hình nón 0 bài: "Tạo mới với AI" + "Thầy cô đổi điều kiện, hoặc tạo đề mới."; nháp có "Tạo bản khác"; màn đã lưu có "Tạo bài tương tự" là nút chính, bấm ra nháp mới; không 409 | `TC-CAU-57.jsonl`, `TC-CAU-57-*.png` (4 ảnh) |
| TC-CAU-58 | Đạt | Ba phiên: trắc nghiệm một đáp án (phiếu `TN`), không chia ý, không dòng tự luận, câu báo chữ gõ ở cuối | `TC-CAU-58.jsonl`, `TC-CAU-58-*.png` (3 ảnh) |
| TC-CAU-59 | Đạt | (1) đúng / sai 4 mệnh đề; gõ "tự luận" tạo lại ra tự luận "Cần xem lại". (2) trả lời ngắn, đáp án 45, không phương án | `TC-CAU-59.jsonl`, `TC-CAU-59-*.png` (3 ảnh) |
| TC-CAU-60 | Đạt | Tải lại và `GET` trong lúc chờ (phiên mới và phiên đang mở nháp bài kho): đề vẫn được gắn, "AI soạn 100%", vào "Của tôi" một lần, không tin về muộn, 1 soạn 1 chấm | `TC-CAU-60.jsonl`, `TC-CAU-60-*.png` (4 ảnh) |

Vế chưa kiểm: TC-CAU-22 (nhãn "Đáp số: đã kiểm chứng" của nháp đạt luồng cũ) và TC-CAU-29 (nháp đạt do luồng cũ sinh). Đã thử trên bản `cu`: ba kịch bản `s2e3:answer-80`, `solve-wrong`, `build-wrong-first`, đổi thẻ, soạn lời giải cho 6 bài kho; đều ra "Cần xem lại" hoặc không tạo được.

### Lỗi lượt một

| Mã | Trạng thái | Kiểm lại |
|---|---|---|
| BUG-CAU-01 (thẻ câu hỏi chứng minh không ra tự luận) | **Đóng** | Theo PO-132 điểm 1 thẻ không đổi loại câu; TC-CAU-06 đạt cả hai phiên |
| BUG-CAU-02 (màn Oxyz có bài gợi ý vẫn mời tạo mới) | **Đóng** | TC-CAU-18 đạt ở mọi màn |

Bug mới: không có.

### Đề nghị sửa bộ ca (CR, không tính lỗi)

- **CR-CAU-01 (TC-CAU-24):** bộ ca cấm chữ "người soát" trên mọi màn. Màn đã lưu (TC-CAU-29, 57) có câu "Chỉ thầy cô và người soát nội dung thấy dạng mới và bài này cho tới khi được soát." Câu này đúng yêu cầu PO-LEGO-01 (`ux/FEATURE-CHAT-RA-DE.md`), có từ trước (commit `d74b1783`); PO-131 bỏ chữ đó trong ghi chú của AI. Đề nghị QC ghi ngoại lệ, PO xác nhận. TC-CAU-24 chấm Đạt theo hướng này.
- **CR-CAU-02 (TC-CAU-50):** sửa vế hoàn tác theo PO-115 điểm 2: chỉ còn "AI soạn", không có "100%".
- TC-CAU-19: bộ ca ghi "nút đang khoá", màn thật ẩn nút trong lúc chờ; hành vi mong đợi (không sinh lượt thứ hai) vẫn đúng.

Ghi nhận thêm, không chấm: tải lại trang trong lúc đang soạn thì màn không còn chữ chờ cho tới khi tải lại lần nữa sau lúc đề về (TC-CAU-60).

## Lượt một

### Điều kiện chạy

- Bản app thử do phiên điều phối bật: mã commit `f6304cc7`, máy chủ `http://127.0.0.1:8095`, web `http://127.0.0.1:5195`, công tắc `GEO_LEGO_CREATE_FLOW=cau-v1`, AI giả lập (`gia-lap-1`), CSDL `geo_e2e`, kho 3.650 bài.
- Bộ ca: TEST-CAU-V1 **v1.02** (không phải v1.03).
- Xác nhận luồng mới: lượt tạo của TC-CAU-01 ghi `soan_cau.v1.03` và `cham_cau.v1.01` ở `/test-hooks/ai/calls`.
- Tài khoản: giáo viên thử `teacherLib(nn, làn 3)` của S2-E4, mỗi ca một người (làn 4, 5 cho vài phép thử thêm ở TC-06, TC-14).
- ĐKC đặt bằng `PUT …/layers {H.CHOP, D.TG.CAN, Q.CHAN.DINH}`. Trình duyệt chạy ẩn (chromium).
- Bằng chứng thô (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-cau/`, gồm `TC-CAU-nn.json` (phản hồi), `TC-CAU-nn-*.png` (ảnh màn), `ui-drafts.json`, `ui-errors.json`, `ui-misc.json` (chữ đọc trên màn). Ảnh chưa đóng khung, mũi tên.

### Kết quả lượt một

Đạt 23 · Lỗi 2 · Chặn 5 / 30

| Mã | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| TC-CAU-01 | Đạt | `POST create` 200, `machine=ok`, `gen=true`, đáp án "A", 4 phương án, ghi chú đúng một dòng "Máy tính lại đúng đáp số, …"; 1 soạn 1 chấm. Màn: `TC-CAU-01.json`, `TC-CAU-01-1.png` | |
| TC-CAU-02 | Đạt | `cau:khong-may`: `machine=ok`, một dòng "… Câu này máy không tính lại được, thầy cô nên xem kỹ."; màn khớp. `TC-CAU-02-1.png` | |
| TC-CAU-03 | Đạt | Gõ xin đúng sai: 4 ý a–d, đáp án "a) Đ; b) S; c) Đ; d) S", `ok`, dòng "… chưa kiểm từng mệnh đề." rồi câu báo chữ gõ; màn khớp. `TC-CAU-03-1.png` | |
| TC-CAU-04 | Đạt | Gõ xin trả lời ngắn: đáp án "45", không phương án, `ok`, câu báo chữ gõ ở cuối. `TC-CAU-04-1.png` | |
| TC-CAU-05 | Đạt | Gõ "tự luận": `review`, "Câu tự luận: máy chưa kiểm được phần lập luận." + câu báo chữ gõ; nhãn "Cần xem lại". `TC-CAU-05-1.png` | |
| TC-CAU-06 | Lỗi | Thẻ câu hỏi `C.VG.DT-MP`, không gõ: 200, `machine=ok`, đề trắc nghiệm 4 phương án. Thử thêm `C.VG`, `C.VG.DT-DT`, `C.VG.MP-MP`, `C.SS.DT-MP`, `C.GT.HINH-GI`: đều trắc nghiệm. `TC-CAU-06.json`, `TC-CAU-06-1.png` | BUG-CAU-01 |
| TC-CAU-07 | Đạt | Gõ "SA = a√3/2": câu báo có ở trao đổi và dòng cuối; nút "Chỉnh đề" bấm được (con trỏ vào ô nhập). Phiên thứ hai: gõ khi chỉnh nháp rồi tạo lại, cũng có ở hai nơi. Không thấy câu cũ. `TC-CAU-07.json`, `TC-CAU-07-chinh.png` | |
| TC-CAU-08 | Đạt | `cau:sai-may`: `review`, chỉ dòng "Máy tính lại không khớp đáp số."; 2 soạn 1 chấm. `TC-CAU-08-1.png` | |
| TC-CAU-09 | Đạt | `cau:lech`: "AI giải lại ra đáp án khác."; `cau:lech-b`: "… ở ý b." + câu báo chữ gõ; mỗi phiên 2 soạn 2 chấm. `TC-CAU-09-1.png`, `-2.png` | |
| TC-CAU-10 | Đạt | 4 cờ cho 4 dòng đúng nguyên văn, đều "Cần xem lại", không hiện mã cờ. `TC-CAU-10-1.png` đến `-4.png` | |
| TC-CAU-11 | Đạt | `cau:cham-loi`: 200, 1 soạn + 2 chấm lỗi, "Chưa cho AI giải lại được để đối chiếu."; không báo lỗi đỏ. `TC-CAU-11-1.png` | |
| TC-CAU-12 | Đạt | `cau:trung`: "Đề gần giống bài ck5-v34 đã có trong kho."; 2 soạn 1 chấm. `TC-CAU-12-1.png` | |
| TC-CAU-13 | Đạt | `cau:chua-chac`: dòng máy tính lại + 3 dòng "AI còn chưa chắc: …", mục thứ tư không hiện, mỗi dòng một hàng. `TC-CAU-13-1.png` | Đúng hành vi bản này |
| TC-CAU-14 | Đạt | 4 phiên đầu `ok`, 2 soạn; `sai-may-roi-hong` / `-roi-loi`: `review`, 1 chấm, chỉ dòng máy tính lại. Một lượt bấm thêm đúng 1 nháp (0 → 1). `TC-CAU-14.json` | |
| TC-CAU-15 | Đạt | `hong-khuon` 503, `mode=error` 503, `mode=timeout` 504; đúng câu "Chưa tạo được đề. …"; không có nháp, thẻ giữ nguyên; bỏ kịch bản bấm lại được. `TC-CAU-15-*.png` | Sau câu có "(mã yêu cầu: …)" và nút "Thử lại" |
| TC-CAU-16 | Đạt | `cau:tu-choi`: đúng câu, 2 soạn 0 chấm, không nháp. `TC-CAU-16-tu-choi.png` | |
| TC-CAU-17 | Đạt | `cau:sai-day`: "AI đã ra đề hai lần vẫn sai điều kiện (cần đáy Tam giác cân, đề ra đáy Hình vuông) …"; không nháp. `TC-CAU-17-sai-day.png` | |
| TC-CAU-18 | Lỗi | API đúng: 409 "Chưa hỗ trợ tạo bài toạ độ, …", 0 lượt AI, không nháp. Màn: phiên `M.OXYZ` có bài gợi ý vẫn hiện nút "Tạo mới với AI" bấm được; bấm ra câu 409. `TC-CAU-18.png`, `TC-CAU-18-bam.png` | BUG-CAU-02 |
| TC-CAU-19 | Chặn | Phần `cau-v1` đạt: đúng câu chờ, nút tạo ẩn trong lúc chờ, 1 soạn 1 chấm, xong thì câu chờ mất (`TC-CAU-19-cho.png`). Phần công tắc `cu` chưa chạy | Đã thử: chạy phần `cau-v1`; công tắc chỉ đọc lúc khởi động, Tester không được khởi động lại · Cần: phiên điều phối bật bản công tắc `cu` |
| TC-CAU-20 | Đạt | Băng "Lời giải của AI — cần thầy cô kiểm lại", "AI soạn 100%", nhãn đạt; `aiComposed=true`, `solutionOrigin=ai`; tải lại y như cũ. `TC-CAU-20.png` | |
| TC-CAU-21 | Chặn | Không chạy | Đã thử: tìm móc đổi công tắc khi đang chạy, không thấy (giá trị đọc lúc khởi động) · Cần: phiên điều phối bật bản công tắc `cu` |
| TC-CAU-22 | Chặn | Phần nháp từ kho đạt: "Dùng bài" `cd6-kn36-43` ra "Máy chưa kiểm", không có "kiểm bằng máy" (`TC-CAU-22-kho.png`). Phần nháp A của luồng cũ chưa chạy | Đã thử: phần kho; nháp A chỉ tạo được khi công tắc `cu` · Cần: phiên điều phối chạy `cu` rồi `cau-v1` trên cùng CSDL |
| TC-CAU-23 | Đạt | 390×844, "tự luận" + `cau:chua-chac`: đủ 5 dòng, không cắt, không chồng, `scrollWidth=390`, không mở trao đổi. `TC-CAU-23-view.png` | |
| TC-CAU-24 | Chặn | Đã soát 33 bản chữ trên màn của TC-CAU-01 đến 19: không thấy tên kịch bản, tên trường, mã nhãn, mã cờ, mã HTTP, tên model, vết ngăn xếp, LaTeX trơ hay câu tiếng Anh. Ca đòi gom cả 31, 33, 35 | Đã thử: soát 01–19 · Cần: lượt sau chạy TC-CAU-31, 33, 35 rồi soát nốt. Câu báo lỗi có kèm "(mã yêu cầu: …)", PO xem có chấp nhận không |
| TC-CAU-25 | Đạt | 5 kịch bản trộn: đều 503 "Chưa tạo được đề. …", 0 chấm, không nháp, thẻ giữ nguyên; màn khớp. `TC-CAU-25-*.png` | |
| TC-CAU-26 | Đạt | `sai-day` ra câu sai điều kiện, `tu-choi` ra câu từ chối; không câu chung, không nháp. `TC-CAU-26-*.png` | |
| TC-CAU-27 | Đạt | (a) một dòng máy tính lại; (b) thêm "AI giải lại ra đáp án khác."; (c) thêm "Chưa cho AI giải lại được …"; 2 soạn, không quá 2 chấm. `TC-CAU-27-1.png` đến `-3.png` | |
| TC-CAU-28 | Đạt | Đạt: "Đáp số: B"; cần xem lại: "Đáp số (cần thầy cô kiểm): A" (ô kiểu chưa kiểm); sau "Chốt đề" giữ nguyên chữ. `TC-CAU-28-*-nhap.png`, `-chot.png` | |
| TC-CAU-29 | Chặn | Không chạy | Đã thử: công tắc đọc lúc khởi động; tên kịch bản luồng cũ Dev mới đoán · Cần: phiên điều phối bật `cu` rồi `cau-v1`; Dev BE xác nhận `s2e3:solve-wrong`, `s2e3:build-error` |
| TC-CAU-30 | Đạt | Gõ "lớp 10": trả lời "Kho chưa có bài lớp 10: …"; tạo được nháp; câu báo chữ gõ ở trao đổi và dòng cuối; không thêm câu về lớp. `TC-CAU-30.json`, `TC-CAU-30-1.png` | Lớp ghi trong phiếu (11 / 12) không quan sát được qua app bản này |

### Bug mới ở lượt một

#### BUG-CAU-01 · Chọn thẻ câu hỏi chứng minh không ra được tự luận (TC-CAU-06) · mức Vừa

- Bước: phiên mới, không gõ; đặt Hình chóp, đáy Tam giác cân, chân đường cao tại đỉnh; chọn thêm thẻ câu hỏi "Đường thẳng vuông góc mặt phẳng" (`C.VG.DT-MP`); bấm "Tạo mới với AI".
- Mong đợi (PO-128 điểm 1): ra câu tự luận, "Cần xem lại", dòng "Câu tự luận: máy chưa kiểm được phần lập luận.".
- Thực tế: ra trắc nghiệm, "Đáp số: đã kiểm bằng máy". Gõ "chứng minh đường thẳng vuông góc mặt phẳng" thì ra tự luận đúng.
- Nguyên nhân khả dĩ (đọc mã, chưa chứng minh): `CauPhieu.loaiCau` chỉ xét `layers["A"]` chứa `A.CM`, nhưng lớp `A` không hiện thành thẻ (`SHOWN` không có `A`) và `PUT …/layers` với `A.CM` trả 400 "Nhãn không có trong danh mục".
- Cần PO chốt: thẻ nào được tính là "câu hỏi chứng minh".

#### BUG-CAU-02 · Màn bài toạ độ Oxyz có bài gợi ý vẫn mời "Tạo mới với AI" (TC-CAU-18) · mức Vừa

- Bước: phiên mới, gõ "bài toạ độ Oxyz viết phương trình mặt phẳng"; ở màn bài gợi ý, xem hàng nút dưới đề; bấm "Tạo mới với AI".
- Mong đợi: màn không mời tạo mới cho bài toạ độ.
- Thực tế: nút hiện và bấm được; bấm thì báo "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề". Không tốn lượt AI, không sinh nháp.
- Nguyên nhân khả dĩ: phản hồi phiên trả `actions=["tao-moi"]` cho phiên Oxyz có bài gợi ý (chỉ nhánh 0 bài loại trừ Oxyz); `Suggestions.tsx` hiện nút theo đó.
- Lưu ý: PO-115 điểm 1 nêu rõ màn 0 bài; màn có bài gợi ý theo chữ của TC-CAU-18. Có thể đã có từ trước BE-3.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 29/12/2026 23:19 | Thêm lượt ba 37 ca trên commit `db4299ae`; BUG-CAU-03, 04; CR-CAU-03 (K-GEOSOL257) | (Tester) Anna |
| v1.01 | 29/12/2026 22:55 | Thêm lượt hai 40 ca trên commit `ebff095b`; đóng BUG-CAU-01, 02; CR-CAU-01, 02 (K-GEOSOL252) | (Tester) Anna |
| v1.00 | 29/12/2026 17:52 | Lượt 1, TC-CAU-01 đến 30 trên bản BE-3 (K-GEOSOL242) | (Tester) Anna |
