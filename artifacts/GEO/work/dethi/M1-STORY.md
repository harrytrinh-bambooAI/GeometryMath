# Bản mock 1: đề trắc nghiệm từ kho, giao, em làm trên app, máy chấm
Phiên bản: v1.15 · 2026-12-31 · (BA) Celine, (PO) Mia · thẻ K-GEOEX3, K-GEOEX4, K-GEOEX5, K-GEOEX7, K-GEOEX9, K-GEOEX18, K-GEOEX24, K-GEOEX26, K-GEOEX28, K-GEOEX30, K-GEOEX40, K-GEOEX42, K-GEOEX43 · nguồn: `KE-HOACH.md` v1.04, `UOC-LUONG-M1.md` v1.00 (Tech Lead Ben, soát mã), `HIEN-TRANG.md` v1.00, mục 9 (PO Mia), đọc mã (không chạy app) · PO nhận đủ 12 story, phạm vi bản 1 ở mục 9 · chưa được Harry duyệt, chưa viết mã

## 0. Đọc trước
- **Phạm vi bản 1 theo mục 9.** Mục 2 tả đủ story; chỗ nào khác mục 9 (tiêu chí "Để sau", nút, ô nhập đi kèm) thì mục 9 thắng, Dev không làm ở bản 1.
- Viết tắt: `S/` = `app/server/src/main/java/vn/geo/server/` · `W/` = `app/web/src/features/` · **thư viện** = 3.650 câu (`lego_item`) · **ngân hàng** = 1.774 câu máy sinh (`exam_bank_item`).
- Từ dùng: **đề** = bộ đề đã duyệt (`exam_set`) · **bài giao** = đề giao cho một lớp · **lượt làm** = một em làm một bài giao · **công bố** = giờ em được xem điểm, đáp án, lời giải · **chờ thầy cô** = máy không tự kết luận đúng / sai.
- M1 chỉ có ba loại câu: một đáp án (TN), đúng / sai 4 ý (ĐS), trả lời ngắn (TLN). Một mã đề. Không tự luận, ảnh, AI.
- Dạng "Dev xác nhận" là gợi ý kỹ thuật; kết quả người dùng thấy (G/W/T) mới là tiêu chí.
- Dữ liệu mẫu cho mọi G/W/T: lớp `11A-thử`, thầy `GV-1`, em `HS-1`, `HS-2`; đề `Đ-1` gồm 2 TN × 1,0 (đáp án B, C), 1 ĐS × 4,0 (đáp án Đ,S,Đ,S), 2 TLN × 2,0 (đáp án `0,5`; `1,41` làm tròn); tổng 10; thời gian 15 phút; mở 08:00, hạn 09:00, công bố 09:02 (= hạn nộp + 120 giây, BR-P1).

Mã tiêu chí: `US-DT-<story>` + đuôi, ví dụ `A01-SC1` (luồng đúng), `A01-FC1` (luồng lỗi).

## 1. Thông báo dùng chung
| Mã | Chữ hiện ra |
|---|---|
| MSG-DT-01 | Ô "{ô}" thiếu {n} câu. Thầy cô giảm số câu hoặc đổi bộ lọc. |
| MSG-DT-02 | Tổng điểm phải bằng 10. (đang có: `MSG_10`) |
| MSG-DT-03 | Bộ đề chưa duyệt, chưa giao được. (đang có) |
| MSG-DT-04 | Bài mở lúc {giờ, ngày}. |
| MSG-DT-05 | Em còn {n} câu chưa làm. Nộp bài? |
| MSG-DT-06 | Đang mất mạng. Bài làm được giữ trên máy này và sẽ gửi lại. |
| MSG-DT-07 | Đã hết giờ. Bài đã được nộp. |
| MSG-DT-08 | Đã nộp. Điểm hiện lúc {giờ, ngày}. |
| MSG-DT-09 | Bài đã nộp, không sửa được. |
| MSG-DT-10 | Hết hạn làm bài. |
| MSG-DT-11 | Câu này chờ thầy cô xem. |
| MSG-DT-12 | Điểm tạm tính: còn {n} câu chờ thầy cô. |
| MSG-DT-13 | Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được. |
| MSG-DT-14 | Đáp án này do AI giải, tài liệu gốc không ghi. Thầy cô kiểm trước khi duyệt đề. |
| MSG-DT-15 | Còn {n} câu đáp án do AI chưa kiểm. Đánh dấu "Tôi đã kiểm đáp án" rồi duyệt. |
| MSG-DT-16 | Đề này đang giao cho lớp {lớp}, hạn {giờ, ngày}. Công bố ở lớp này có thể để lộ đáp án cho lớp kia. |
| MSG-DT-17 | Giờ công bố sớm nhất là {giờ, ngày} (hạn nộp + 2 phút). |
| MSG-DT-18 | Bài đã công bố đáp án, không gia hạn được. |
| MSG-DT-19 | Thầy cô chưa công bố điểm. |
| MSG-DT-20 | Câu này chưa có lời giải. Em xem đáp án. |
| MSG-DT-21 | Mỗi đề lấy câu từ một kho. Bỏ hết câu đang có rồi mới đổi nguồn. |
| MSG-DT-22 | Bài vừa được lưu từ máy khác. Tải lại rồi nộp. |
| MSG-DT-23 | Bản này chỉ giao được câu một đáp án, đúng / sai, trả lời ngắn. Đề có câu tự luận: {các câu}. |
| MSG-DT-24 | Bản này chưa phát được hình. Đề có câu cần hình: {các câu}. |
| MSG-DT-25 | Đề không có câu nào. |
| MSG-DT-26 | Em chưa bắt đầu làm bài. |
| MSG-DT-27 | Chưa lưu được. Bài vẫn ở trên máy này, đang thử lại. |
| MSG-DT-28 | Bài chưa nộp. Máy đang chờ mạng để nộp. |
| MSG-DT-29 | Em đã làm đủ {m} câu. Nộp bài? (dòng dưới, cả MSG-DT-05: "Nộp rồi không sửa được.") |
| MSG-DT-30 | Hạn nộp là {giờ} nên em chỉ còn khoảng {n} phút. |
| MSG-DT-31 | Tính năng chưa bật |
| MSG-DT-32 | Ô số phút: "Nhập số phút từ 1 đến 300." (máy chủ: "Thời gian làm từ 1 đến 300 phút.") |
| MSG-DT-33 | Ô màn giao: "Chọn bộ đề đã duyệt." · "Chọn lớp." · "Giờ mở phải trước hạn nộp." · "Hạn nộp phải sau bây giờ." (máy chủ: "Hạn nộp phải sau thời điểm hiện tại.") |
| MSG-DT-34 | Kết quả: "Chưa em nào nộp bài." · "Không tìm thấy bài này." · "Em không làm bài này nên không có điểm." |
| MSG-DT-35 | Còn {n} câu chưa gửi được. Có mạng trước {hạn riêng + 120 giây} thì câu đó vẫn được tính. (Quá mốc: "{n} câu chọn lúc mất mạng không kịp gửi. Bài tính theo bản máy chủ đã nhận.") |
| MSG-DT-36 | Loại "{loại}" thừa {n} câu. Thầy cô bỏ bớt hoặc tăng số câu cần. |
| MSG-DT-37 | Nhập tên đề. |
| MSG-DT-38 | Không có câu nào khớp bộ lọc. |
| MSG-DT-39 | Câu này không còn dùng được, bỏ ra rồi chọn câu khác. |
| MSG-DT-40 | Nhập điểm mỗi câu lớn hơn 0, tối đa 10, nhiều nhất 2 chữ số thập phân. |
| MSG-DT-41 | Đề thư viện không thay câu tự động. Thầy cô bỏ câu rồi chọn câu khác. |
| MSG-DT-42 | Bộ đề đã duyệt, không sửa được. |
| MSG-DT-43 | Đề ngân hàng không sửa theo cách này. Thầy cô dùng "Thay câu". |
| MSG-DT-44 | Câu này có đáp án của tài liệu, không cần đánh dấu. |
| MSG-DT-45 | Đề có một câu bị chọn hai lần: {mã}. |
| MSG-DT-46 | Tên đề tối đa 120 ký tự. |
| MSG-DT-47 | Đề tối đa 50 câu. Thầy cô bỏ bớt {n} câu. |
| MSG-DT-48 | Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng. (Máy chủ trả cùng chữ này khi lưu lệch `version`, PO-141.) |
| MSG-DT-49 | Giỏ trên máy: {n} câu · Bản trên máy chủ: {m} câu |
| MSG-DT-50 | Hai nút: "Dùng bản trên máy chủ" · "Giữ giỏ trên máy" |
| MSG-DT-51 | Đề này vừa được sửa ở nơi khác nên chưa bỏ được câu. Thầy cô xem lại đề (tải lại trang nếu chưa thấy bản mới) rồi bỏ câu nếu vẫn cần. (Chỉ web, ở màn duyệt đề thư viện khi "Bỏ câu" bị 409 `version` / `STALE`; web đọc lại đề, không tự gửi lại; máy chủ vẫn trả MSG-DT-48, PO-148.) |
| MSG-03 | Bạn không có quyền thực hiện thao tác này. (đang có, mã chung; khác MSG-DT-03; không đặt mã MSG-DT mới, PO-143) |

## 2. Story
### US-DT-A01 · Lấy câu từ hai kho vào đề
**Luồng chính:** thầy mở `/gv/ra-de` → chọn nguồn "Thư viện" (bản 1: có khi công tắc làm đề bật, PO-93; bản 2: theo công tắc thư viện, F04) (lọc chuyên đề, loại câu, chữ trong đề) hoặc "Ngân hàng" (theo ma trận đang có) → chọn câu → câu được chép nguyên vào mã đề. **Bản 1: mỗi đề lấy câu từ một kho** (DT-8); đề đã có câu thì nguồn kia khoá.
**Luồng lỗi:** lọc không ra câu → danh sách trống, giữ bộ lọc; thiếu câu → MSG-DT-01; kho chưa nạp → nguồn đó mờ, ghi "Kho chưa nạp".
- **A01-SC1** Given công tắc làm đề bật (bản 1 chưa có công tắc thư viện riêng, PO-93), thư viện đã nạp; When GV-1 lọc "Oxyz" + "Trả lời ngắn"; Then chỉ thấy TLN Oxyz còn dùng được (luật A03), mỗi câu ghi tên nguồn, mức "chưa gắn".
- **A01-SC2** Given đề đã duyệt có câu thư viện X; When kho sửa chữ / đáp án của X rồi nạp lại; Then đề, màn em làm và điểm vẫn theo bản chép.
- **A01-SC3** Given ma trận `TN-THPT-764`; When chọn "Ngân hàng"; Then mỗi mã đề có 12 TN, 4 ĐS, 6 TLN; số mã giữ như màn `/gv/ra-de` (1–8), khi giao phải chọn đúng một mã.
- **A01-SC4** Given câu TN thư viện có phương án A–D; When thêm vào đề; Then đề, màn duyệt và màn em làm giữ đúng thứ tự A–D của kho (M1 không đảo).
- **A01-FC1** Given câu X đã trong đề; When thêm X lần nữa; Then không thêm, nút ghi "Đã có trong đề".
- **A01-FC2** Given đề đã có câu ngân hàng; When thêm một câu thư viện (màn hoặc API), hoặc ngược lại; Then không thêm, MSG-DT-21.
- **A01-SC5** (liệt kê thư viện) Given công tắc làm đề bật, thư viện đã nạp; When GV-1 mở nguồn "Thư viện", không lọc; Then máy chủ trả tổng bằng số của lần nạp kho mới nhất (hiện 2.193, PO-145), 20 câu đầu và số loại theo lý do (A03-SC1); mỗi câu có mã, loại, chuyên đề, mức "chưa gắn", tên nguồn, chữ đề, 4 phương án A–D hoặc 4 ý a–d, cờ "Đáp án AI", cờ "Lời giải AI soạn"; phản hồi **không có** đáp án và lời giải ở bất kỳ trường nào.
- **A01-SC6** (lọc, trang) Given đang lọc "Trả lời ngắn" + một chuyên đề + một chữ có trong đề; When bấm "Xem thêm 20 câu"; Then mọi câu trả về khớp cả ba điều kiện, không câu nào trùng trang trước, tổng "Tìm thấy {n} câu" không đổi, không câu nào thuộc nhóm bị loại ở A03.
- **A01-FC3** Given bộ lọc không khớp câu nào; When lọc; Then 200, tổng 0, danh sách rỗng, màn hiện MSG-DT-38, giữ bộ lọc và câu đã chọn.
- **A01-FC4** Given HS-1 đăng nhập (hoặc không đăng nhập); When gọi API liệt kê thư viện; Then 403 (hoặc 401), không trả câu nào.
- **Dữ liệu:** `lego_item` (format, stem, parts, choices, answer, solution, source_label, has_figure), lời giải từng bước (đáp án AI khi nguồn không ghi), nhãn chuyên đề `M`; `exam_bank_item.body`.
- **Dùng lại:** `S/content/internal/lego/repo/LegoCatalogRepository.java`, `S/exam/internal/domain/Assembler.java`, `ExamSetService`, `exam_variant.body` (cùng hình dạng `cau[]`), `W/s5e2/ExamFormPage.tsx`.
- **Thêm:** API liệt kê / lọc thư viện cho đề (hiện chỉ tìm qua phiên soạn đề); hàm đổi câu thư viện sang `cau[]` (bỏ tiền tố "A. " trong `choices`, giữ thứ tự A–D; ĐS 4 ý a–d); đáp án chuẩn = đáp án nguồn, thiếu thì `final` của lời giải và gắn "đáp án AI".

### US-DT-A02 · Lập, xem, đổi câu, duyệt đề
**Luồng chính:** đặt tên, số câu và điểm mỗi câu từng phần, thời gian (phút; khi giao bài nhận số nguyên 1–300, PO-92) → máy lắp (ngân hàng) hoặc thầy chọn tay (thư viện, bản 1, PO-98) → **Xem trước** (như em thấy) hoặc **Màn duyệt** (từng câu kèm đáp án) → đổi câu (sửa yêu cầu làm tròn: bản 2) → đánh dấu đã kiểm đáp án AI (đề còn nháp thì bỏ dấu được, PO-100) → duyệt. Đề thư viện còn nháp sửa được tên, phút, câu, điểm (PO-99).
**Luồng lỗi:** tổng ≠ 10 → MSG-DT-02; thiếu câu → MSG-DT-01, không lấy câu ngoài kho / bộ lọc; đổi câu khi không còn câu thay → MSG-DT-01, giữ câu cũ; còn câu đáp án AI chưa kiểm → MSG-DT-15; đề đã được lưu ở nơi khác → MSG-DT-48 (PO-141).
"Đáp án AI" = đáp án (hoặc ít nhất một ý của câu ĐS) do AI giải vì tài liệu gốc không ghi.
- **A02-SC1** Given đề nháp Đ-1; When xem trước; Then thấy đúng chữ, công thức, thứ tự phương án như màn em làm; đáp án chỉ hiện khi thầy bật "Xem đáp án".
- **A02-SC2** Given đề nháp; When đổi câu 2; Then câu 2 thành câu khác cùng loại, điểm giữ nguyên, câu khác không đổi.
- **A02-SC3** Given đề tổng 10, mọi câu đáp án AI đã đánh dấu; When duyệt; Then nhãn "Giáo viên đã duyệt", không đổi câu, đáp án, yêu cầu làm tròn được nữa.
- **A02-SC4** Given đề nháp; When mở Màn duyệt; Then mỗi câu hiện đáp án đúng (ĐS: từng ý); câu TLN hiện thêm "Làm tròn: Có / Không" và "Số chữ số thập phân" (điền sẵn theo đề), **bản 1 chỉ hiện**, máy chấm theo giá trị của đề; sửa được và máy chấm theo giá trị đã sửa: bản 2.
- **A02-SC5** Given câu 1 đáp án AI; When mở Màn duyệt; Then tại câu có MSG-DT-14 và ô "Tôi đã kiểm đáp án" chưa đánh dấu; When đánh dấu; Then lưu người và giờ, mở lại đề vẫn còn dấu. Câu có đáp án của tài liệu không có ô này.
- **A02-FC1** Given tổng 9,5; When duyệt; Then MSG-DT-02, đề vẫn nháp.
- **A02-FC2** Given còn 1 câu đáp án AI chưa đánh dấu; When duyệt (nút hoặc API); Then từ chối, MSG-DT-15 với n = 1, đề vẫn nháp.
- **A02-FC3** Given đã đánh dấu câu 2; When đổi câu 2 sang một câu đáp án AI; Then ô của câu mới chưa đánh dấu, duyệt bị chặn như FC2.
- **A02-FC4** Given câu TLN chọn "Làm tròn: Có"; When để trống số chữ số hoặc gõ số âm / không nguyên rồi duyệt; Then báo tại ô, đề vẫn nháp.
Tiêu chí đề nháp thư viện (PO-98…PO-100). Đề mẫu `Đ-TV`: cùng cơ cấu `Đ-1` nhưng câu lấy từ thư viện (2 TN × 1,0; 1 ĐS × 4,0; 2 TLN × 2,0; 15 phút), trong đó đúng hai câu X, Y có đáp án AI. Mã lỗi theo `API-M1.md` mục 1 (400 sai ô, 409 sai trạng thái, 404, 403).
- **A02-SC6** (tạo) Given GV-1 chọn đủ 5 câu của `Đ-TV`, nhập tên và 15 phút; When "Tạo đề nháp"; Then 201, đề ở trạng thái nháp có đúng 5 câu đó, mỗi câu mang "điểm mỗi câu" của loại nó, câu X và Y chưa có dấu đã kiểm; thứ tự câu: một đáp án → đúng / sai → trả lời ngắn, trong loại theo thứ tự thầy thêm (PO-101); máy chủ không nhận và không lưu "Số câu cần".
- **A02-SC7** (tổng ≠ 10) Given như SC6 nhưng tổng 9,5; When tạo hoặc lưu nháp; Then vẫn lưu nháp, ô tổng ghi "chưa bằng 10"; duyệt thì theo A02-FC1.
- **A02-SC8** (sửa) Given `Đ-TV` còn nháp; When đổi tên, phút 15 → 20, bỏ một câu, thêm một câu khác, đổi điểm rồi "Lưu đề nháp"; Then cùng mã đề (không sinh đề mới), vẫn nháp, đọc lại thấy đúng cả năm thay đổi; câu giữ lại dùng bản chép cũ dù kho đã sửa hoặc đã loại câu đó, câu mới thêm chép từ kho (PO-102); web gửi câu mới ở cuối danh sách nên nó đứng cuối loại, máy chủ chỉ nhóm theo loại và giữ thứ tự gửi lên (PO-135); mở lại để sửa thì ô "Số câu cần" mỗi loại bằng số câu đang có.
- **A02-SC9** (giữ dấu) Given X và Y đã đánh dấu đã kiểm; When bỏ Y, lưu, rồi thêm lại Y và lưu; Then X còn dấu với đúng người và giờ cũ, Y chưa đánh dấu; duyệt bị chặn bởi MSG-DT-15 với n = 1. Bỏ Y rồi thêm lại trên màn mà chưa lưu ở giữa: Y là câu giữ lại, còn dấu (PO-136).
- **A02-SC10** (đọc đề) Given `Đ-TV` nháp; When GV-1 đọc đề; Then mỗi câu có đáp án (TN: chữ phương án; ĐS: từng ý kèm cờ AI từng ý; TLN: đáp số, "Làm tròn: Có / Không", số chữ số), cờ "đáp án AI" theo câu, cờ "lời giải AI soạn", tên nguồn, người và giờ đã kiểm (nếu có), số câu AI chưa kiểm = 2.
- **A02-SC11** (đánh dấu / bỏ dấu) Given `Đ-TV` nháp, công tắc bật; When đánh dấu câu X; Then lưu người và giờ, số câu chưa kiểm còn 1; When bỏ dấu X (đề còn nháp); Then người và giờ bị xoá, số chưa kiểm lại là 2, duyệt bị chặn bởi MSG-DT-15 với n = 2.
- **A02-SC12** (ngân hàng không đổi) Given đề ngân hàng còn nháp, công tắc bật hoặc tắt; When "Thay câu"; Then chạy như hiện tại, ca cũ vẫn xanh.
- **A02-FC5** (ô sai) Given đang tạo hoặc sửa đề nháp thư viện; When gửi không có câu / tên trống / phút 0, 301 hoặc 1,5; Then 400 lần lượt MSG-DT-25 / MSG-DT-37 / MSG-DT-32 (API trả chữ máy chủ "Thời gian làm từ 1 đến 300 phút.", ô trên màn ghi "Nhập số phút từ 1 đến 300."), lỗi tại ô; tên quá 120 ký tự: MSG-DT-46 (đếm theo PO-146: chuẩn hoá NFC, cắt khoảng trắng Unicode gồm U+00A0 ở hai đầu, rồi đếm code point; chỉ toàn khoảng trắng là trống, MSG-DT-37; web, API đề và giao bài như nhau; riêng giao bài quá 120 trả `field` = `title`, "Tên bài từ 1 đến 120 ký tự.", không phải MSG-DT-46, PO-149); phút `15.0` gửi qua API được nhận là 15, ô trên màn chỉ nhận chữ số (PO-147); quá 50 câu: MSG-DT-47 (PO-140); điểm hoặc phút gửi kiểu chuỗi cũng 400 tại ô, điểm xét theo giá trị (`0,250` hợp lệ) (PO-139); điểm mỗi câu của loại có câu ≤ 0, > 10 hoặc quá 2 chữ số thập phân: 400 MSG-DT-40 tại ô điểm của loại đó, máy chủ không tự làm tròn (PO-103); không tạo đề, đề đang sửa giữ nguyên.
- **A02-FC6** (số câu cần) Given "Số câu cần" TN = 3, đã chọn 2 (hoặc đã chọn 4); When bấm "Tạo đề nháp" hoặc "Lưu đề nháp"; Then web không gửi yêu cầu, hiện MSG-DT-01 (thiếu 1) hoặc MSG-DT-36 (thừa 1), mỗi loại lệch một dòng, giữ câu đã chọn.
- **A02-FC7** (câu không dùng được) Given gói tạo / sửa có câu **thêm mới** thuộc nhóm loại A03 hoặc mã không có trong kho; When gửi bằng API; Then từ chối, 400 MSG-DT-39 nêu đúng câu đó (`details[].field` = mã câu, liệt kê hết; câu tự luận của thư viện cũng vậy, PO-137); không tạo đề, đề đang sửa giữ nguyên. Một mã câu gửi hai lần cũng bị từ chối: 400 MSG-DT-45 (A01-FC1). Câu giữ lại từ bản nháp đã lưu không kiểm lại (PO-102).
- **A02-FC8** (đề không sửa được) Given đề thư viện đã duyệt; When gọi API sửa (đổi tên, phút, câu hoặc điểm); Then 409 MSG-DT-42, đề không đổi gì. Đề ngân hàng còn nháp gọi API sửa thư viện: 409 MSG-DT-43, không đổi; đề đã duyệt (kể cả đề ngân hàng): 409 MSG-DT-42 (PO-138). Lưu và duyệt gửi cùng lúc: nội dung đề đã duyệt không đổi sau giờ duyệt.
- **A02-FC9** (công tắc tắt, còn câu AI chưa kiểm) Given `Đ-TV` nháp còn X chưa kiểm, công tắc làm đề tắt; When duyệt bằng API đang có; Then 409, MSG-DT-15 với n = số câu chưa kiểm, đề vẫn nháp.
- **A02-FC10** ("Thay câu" trên đề thư viện) Given đề thư viện (nháp), công tắc bật, rồi lặp lại với công tắc tắt; When gọi `POST /api/exams/{id}/replace`; Then 409 MSG-DT-41 cả hai lần, không câu nào đổi, không câu ngân hàng nào vào đề; màn duyệt không có nút "Thay câu".
- **A02-FC11** (dấu không được đổi) Given đề đã duyệt; When bỏ dấu hoặc đánh dấu; Then 409 MSG-DT-42, người và giờ đã lưu giữ nguyên. Given câu đáp án của tài liệu; When gọi API đánh dấu; Then 400 MSG-DT-44, không lưu dấu.
- **A02-FC12** (quyền) Given đề của GV-1; When giáo viên khác đọc, sửa, đánh dấu, bỏ dấu hoặc duyệt (thứ tự kiểm lỗi theo PO-138); Then 404 ("Không tìm thấy bộ đề."). HS-1 gọi các đường đó: 403, không trả đáp án.
Tiêu chí khoá phiên bản đề nháp thư viện (PO-141) và giỏ giữ trên máy, chặn vai (PO-143). `version` = số phiên bản của đề nháp; "máy A", "máy B" = hai trình duyệt cùng đăng nhập GV-1. "T2…T7" = đường ở `API-M1.md` mục 3f (T2 tạo, T3 lưu, T4 / T5 đánh dấu / bỏ dấu, T6 đọc, T7 duyệt).
- **A02-SC13** (số phiên bản; PO-141) Given GV-1 vừa tạo `Đ-TV` (T2 trả `version` = 1); When lưu bằng T3 gửi `version` = 1, kể cả khi không đổi gì; Then 200, trả `version` = 2 và đọc đề (T6) cũng thấy 2.
- **A02-SC14** (đánh dấu không đổi số; PO-141) Given `Đ-TV` nháp có `version` = 2; When đánh dấu rồi bỏ dấu câu X; Then cả hai phản hồi và lần đọc đề sau trả `version` = 2, lưu tiếp với `version` = 2 được 200.
- **A02-SC15** (duyệt không gửi số; PO-141) Given máy A mở màn duyệt `Đ-TV`, sau đó máy B lưu đổi tên; đề đủ điều kiện duyệt; When máy A bấm "Duyệt" (không gửi `version`); Then duyệt được, đề đã duyệt mang nội dung đang có trên máy chủ (tên của máy B). Câu đáp án AI máy B mới thêm mà chưa kiểm thì vẫn bị MSG-DT-15 (A02-FC2).
- **A02-FC13** (lệch số; PO-141, MSG-DT-48) Given máy A và máy B cùng đọc `version` = 1, máy B đã lưu (đề thành 2); When máy A lưu bằng API với `version` = 1; Then 409 `CONFLICT`, `details[0]` = `version` / `STALE`, câu MSG-DT-48; không ghi gì: tên, phút, câu, điểm, dấu đã kiểm vẫn là bản của máy B, `version` vẫn 2.
- **A02-FC14** (thiếu hoặc sai số; PO-141, MSG-DT-48) Given `Đ-TV` nháp có `version` = 2; When T3 không gửi `version`, hoặc gửi `null`, `"2"`, `2.5`, `1`, `3`; Then mỗi trường hợp đều 409 như FC13 (không phải 400), đề không đổi.
- **A02-FC15** (thứ tự kiểm; PO-141 thêm vào PO-138; MSG-DT-31, 42, 43, 48) Given một lệnh T3 gửi `version` cũ; When đồng thời phạm thêm lỗi khác; Then lỗi trả về theo thứ tự: chưa đăng nhập 401 → công tắc tắt 404 → sai vai 403 → đề không có / của người khác 404 → đề đã duyệt 409 MSG-DT-42 → đề ngân hàng 409 MSG-DT-43 → lệch `version` 409 MSG-DT-48 → thân gói sai (tên trống…) 400. `version` đúng mà thân sai thì 400 và số không tăng.
- **A02-FC16** (hai lệnh cùng lúc; PO-141, MSG-DT-48) Given đề có `version` = 1; When hai lệnh T3 cùng gửi `version` = 1 tới đồng thời; Then đúng một lệnh 200, lệnh kia 409 MSG-DT-48; `version` = 2 và nội dung đúng bằng gói của lệnh được nhận.
- **A02-SC16** (web hỏi khi lưu lệch; PO-141; MSG-DT-48, 49, 50) Given máy A đang sửa giỏ của `Đ-TV`, máy B đã lưu nội dung khác; When máy A bấm "Lưu đề nháp"; Then không ghi đè, web đọc lại đề và hiện MSG-DT-48, MSG-DT-49 (số câu giỏ trên máy và số câu bản máy chủ), hai nút MSG-DT-50; giỏ của máy A chưa mất. Nếu đọc lại thấy tên, phút, điểm, câu trùng giỏ thì không hỏi, lấy `version` mới, không gửi lại, báo đã lưu như khi lưu thành công (PO-144).
- **A02-SC17** (chọn bản máy chủ; PO-141; MSG-DT-50) Given đang hỏi như SC16; When bấm "Dùng bản trên máy chủ"; Then giỏ thành đúng bản máy chủ và lấy `version` của bản đó.
- **A02-SC18** (giữ giỏ; PO-141; MSG-DT-50) Given đang hỏi như SC16; When bấm "Giữ giỏ trên máy"; Then giỏ giữ nguyên, lấy `version` mới, web chưa tự gửi gì; When thầy bấm "Lưu đề nháp" lần nữa; Then 200, giỏ đè bản máy chủ. Nếu lúc đó đề lại vừa được lưu nơi khác thì hỏi lại như SC16.
- **A02-SC19** (mở lại, máy chủ chưa đổi; PO-143) Given máy A sửa giỏ (chưa lưu), giỏ ghi `version` = 1, đề trên máy chủ vẫn 1; When mở lại đề để sửa; Then hiện giỏ đang sửa, không hỏi.
- **A02-SC20** (số khác, nội dung trùng; PO-143) Given giỏ giữ ghi `version` = 1, đề trên máy chủ đã 2 nhưng tên, phút, điểm, câu trùng giỏ; When mở lại; Then không hỏi, lấy `version` = 2, lưu được.
- **A02-SC21** (số khác, nội dung khác; PO-141, PO-143; MSG-DT-48, 49, 50) Given giỏ giữ ghi `version` = 1, máy B đã thêm câu và lưu; When máy A mở lại đề; Then hiện MSG-DT-48, 49, 50 như SC16, chưa ghi gì lên máy chủ.
- **A02-SC22** (giỏ chưa ghi số; PO-143; MSG-DT-48) Given giỏ giữ trên máy từ trước, không ghi `version`; When mở lại đề; Then so nội dung (tên, phút, điểm, câu): trùng thì không hỏi, khác thì hỏi như SC16.
- **A02-FC17** (học sinh vào đường thầy cô; PO-143; MSG-03) Given HS-1 đã đăng nhập, app biết chắc vai học sinh; When mở `/gv/ra-de` hoặc một đường `/gv/*` cần đăng nhập thầy cô; Then chuyển sang trang của em (`/hs/bai-cua-em`) kèm MSG-03.
- **A02-SC23** (chưa rõ vai; PO-143; MSG-03) Given đã đăng nhập nhưng app chưa biết vai; When mở `/gv/ra-de`; Then không bị chuyển trang; máy chủ quyết: người không phải thầy cô gọi API vẫn 403 (MSG-03), không thấy dữ liệu đề.
- **Dữ liệu:** như A01; `exam_set` (status, params), `exam_variant`; theo câu: đáp án AI, người / giờ đã kiểm, làm tròn, số chữ số; theo đề nháp thư viện: `version` (số nguyên, PO-141).
- **Dùng lại:** `ExamFormService` (ràng buộc), `Replacer`, `/api/exams`, `/preview`, `/{id}/replace`, `/{id}/approve`, `W/s5e2/ExamSetPage.tsx`.
- **Thêm:** lập đề không ma trận (thư viện; `matrix_code` đặt giá trị riêng, Dev xác nhận); đề làm bài trên app có một mã: không khoá ở API tạo đề (màn `/gv/ra-de` đang cho 1–8 mã, giữ nguyên), chỉ buộc chọn một mã lúc giao; duyệt phải khoá dòng đề để "Thay câu" và "Duyệt" bấm cùng lúc không đổi được đề đã duyệt (ca thử của A02-SC3); loại ma trận `CK2-L11` khỏi M1 (có 2 câu tự luận).

### US-DT-A03 · Lọc câu không dùng được, ghi nguồn
**Luồng chính:** kho chỉ trả câu qua bốn luật loại; số loại theo lý do đếm mỗi câu một lần, theo lý do đầu tiên khớp theo thứ tự (cả L1 trước L2; bảng mục 6 tách L1 theo cách đo nên số từng lý do có thể khác, tổng không đổi): (L1) đề cần hình: `has_figure = true` (có hay không có tệp hình), hoặc `has_figure = false` mà chữ đề / ý / phương án có "hình vẽ", "hình bên" hay "hình minh hoạ sơ đồ" (chữ "hình minh hoạ" đơn thuần không tính; từ PO-142 nhận cả "minh hoạ" và "minh họa" ở cụm "hình (ảnh) minh hoạ sơ đồ", và cụm trong ngoặc "(hình minh hoạ)", "(hình ảnh minh hoạ)"; từ PO-151 thêm "(xem hình …)", "xem / như … hình minh hoạ" và chữ trỏ số hình "(Hình 77)", "trong Hình 9", "Hình 2.53 minh hoạ / mô tả / mô phỏng"); (L2) đáp án lệch, đề tự mâu thuẫn hoặc cờ `nghi-dap-an-nguon-sai`, `de-mau-thuan`, `nhieu-dap-an`, `de-thieu-du-kien`, `khong-giai-duoc`, `can-hinh`; (L3) TN ≠ 4 phương án, ĐS ≠ 4 ý; (L4) không có đáp án máy đọc được.
**Luồng lỗi:** tệp so đáp án / lời giải chưa nạp → không coi là "sạch": nguồn thư viện đóng.
- **A03-SC1** Given thư viện đã nạp; When mở nguồn "Thư viện"; Then đầu danh sách ghi số câu bị loại theo từng lý do, và số còn dùng được bằng số của lần nạp kho mới nhất từ tệp trong git (`LibrarySetIT`; hiện 2.193 = TN 1.523, ĐS 320, TLN 350); số dùng được + tổng số bị loại theo lý do = 2.759. Luật lọc đổi (PO-142) thì lấy số mới và nêu mã câu bị bớt / thêm (PO-145). Script mục 6 không phải số để đối chiếu.
- **A03-SC2** Given câu có lời giải hoặc đáp án AI; When duyệt đề hoặc xem lời giải sau công bố; Then có nhãn "AI soạn".
- **A03-SC3** Given máy sạch, chỉ có tệp trong git; When nạp kho; Then nguồn "Thư viện" mở được và số loại theo lý do khớp A03-SC1.
- **A03-FC1** Given câu `has_figure = true` (kể cả có `figure_file`); When lọc hoặc tìm theo mã; Then không hiện, không thêm được vào đề.
- **A03-FC2** Given câu `oxd5-61` (đề ghi "hình vẽ bên", không có hình); When lọc, tìm theo mã hoặc thêm bằng API; Then không hiện, không thêm được.
Tiêu chí cờ `can_hinh` (PO-142). Một nguồn luật duy nhất ở máy chủ (`FigureMention`), dùng cho lọc thư viện, cờ đọc đề và chặn lúc giao.
- **A03-SC4** (cờ khi đọc đề; PO-142) Given một đề ngân hàng và một đề thư viện; When GV-1 đọc đề (T6); Then mọi phần tử `cau[]` có `can_hinh` đúng / sai theo chữ đề, ý và phương án của câu; cờ tính lúc đọc, không lưu.
- **A03-SC5** (web theo cờ máy chủ; PO-142; MSG-DT-24) Given đề đã duyệt có câu 2 `can_hinh` = true; When mở màn duyệt đề; Then cảnh báo MSG-DT-24 nêu đúng câu 2, theo cờ máy chủ trả; web không còn bản chép luật riêng.
- **A03-SC6** (không chặn oan; PO-142) Given câu có chữ "Hình minh hoạ cho bài toán thực tế." và không có dấu hiệu cần hình nào khác; When nạp kho, đọc đề, giao; Then câu vẫn dùng được, `can_hinh` = false, giao được.
- **A03-FC3** (hai cách viết; PO-142; MSG-DT-24) Given câu có "hình minh họa sơ đồ", "hình ảnh minh hoạ sơ đồ" hoặc "hình ảnh minh họa sơ đồ"; When nạp kho; Then không vào số dùng được (lý do hình); câu như vậy đã nằm trong đề thì `can_hinh` = true và giao bị từ chối 409 MSG-DT-24.
- **A03-FC4** (cụm trong ngoặc; PO-142; MSG-DT-24) Given câu có "(hình minh hoạ)", "(hình minh họa)", "(hình ảnh minh hoạ)" hoặc "(hình ảnh minh họa)"; When nạp kho, đọc đề, giao; Then như FC3.
- **A03-FC5** (đổi luật, nạp lại; PO-142; MSG-DT-24, 39) Given kho đã nạp theo luật cũ, một đề nháp đang giữ câu nay bị coi là cần hình; When nạp lại kho; Then câu đó không còn trong danh sách lọc, thêm mới bị MSG-DT-39, số dùng được và số loại theo lý do khớp lần nạp mới (có thể giảm); đề nháp vẫn giữ câu (PO-102), `can_hinh` = true, giao bị 409 MSG-DT-24.
- **A03-FC6** (trỏ tới hình; PO-151; MSG-DT-24) Given câu có "(xem hình minh họa)", "(xem hình)", "(Hình 77)", "trong Hình 9" hoặc "Hình 2.53 minh họa …"; When nạp kho, đọc đề, giao; Then như FC3.
- **Dữ liệu:** `has_figure`, `figure_file`, cờ lời giải, `solutions/COMPARE.jsonl` (trạng thái `lech`), `choices`, `parts`.
- **Dùng lại:** `LegoStepSolutions.blocksAnswer`, `answerMatch` (`LegoAnswerMatch`), nhãn nguồn `origin`, `source_label`.
- **Thêm:** bộ lọc L1–L4 ở máy chủ (không lọc ở web). Kho không cho app đọc hàng loạt đáp án và cờ lời giải, nên ba cột "dùng được / lý do loại / đáp án do AI" **tính lúc nạp kho**: có đổi cơ sở dữ liệu (V897) và phải nạp lại kho. "Đáp án lệch" cũng tính lúc nạp, không dựa vào `solutions/COMPARE.jsonl` (chưa vào git). L2 cần đủ 6 cờ, `blocksAnswer` hiện chỉ chặn 3. phát tệp hình để M2 (KE-HOACH Q1).

### US-DT-B01 · Giao đề cho lớp
**Luồng chính:** `/gv/bai-co-cham` → chọn đề đã duyệt, lớp của mình, giờ mở, hạn nộp, thời gian làm (mặc định theo đề), giờ công bố (mặc định và sớm nhất = hạn nộp + 120 giây, BR-P1) → giao. Trắc nghiệm không hỏi rubric, không hỏi chế độ chấm.
**Luồng lỗi:** đề nháp → MSG-DT-03; lớp người khác → không thấy (NOT_FOUND); giờ mở ≥ hạn, hạn ≤ bây giờ → báo tại ô, không tạo bài; công bố < hạn + 120 giây → MSG-DT-17; lớp lưu trữ → không có trong danh sách chọn.
**Sửa bài đã giao:** chưa em nào bắt đầu → sửa được mọi trường, cùng luật kiểm như khi giao. Đã có em bắt đầu → chỉ hai việc: (1) gia hạn (hạn mới muộn hơn hạn cũ), chỉ khi bài **chưa từng công bố**; (2) đổi giờ công bố, không sớm hơn hạn + 120 giây. Đề và thời gian làm không đổi.
- **B01-SC1** Given Đ-1 đã duyệt; When giao cho 11A-thử như dữ liệu mẫu; Then HS-1 thấy bài trong "Bài cần làm"; trước 08:00 chỉ có tên, lớp, giờ mở, hạn (MSG-DT-04).
- **B01-SC2** Given đã có em bắt đầu, hạn 09:00, công bố 09:02, bây giờ 08:30; When đổi hạn thành 09:30; Then hạn = 09:30 và giờ công bố tự thành 09:32.
- **B01-SC3** Given hạn 09:00, thầy đặt công bố 10:00; When gia hạn tới 09:30; Then công bố vẫn 10:00; gia hạn tới 10:30 thì công bố thành 10:32.
- **B01-SC4** Given thầy không sửa ô giờ công bố, hạn 09:00; Then bài được tạo với công bố 09:02.
- **B01-SC5** Given Đ-1 đang giao cho lớp `11B-thử`, hạn 10:00; When giao Đ-1 cho 11A-thử công bố 09:02; Then hiện MSG-DT-16, thầy bấm "Vẫn giao" mới tạo bài (mặc định BA, mục 11 Q-BA1).
- **B01-FC1** Given đề nháp; When gọi API giao; Then 409 + MSG-DT-03, không có bài giao.
- **B01-FC2** Given đã có em bắt đầu; When đổi đề, đổi thời gian làm, đổi giờ mở hoặc rút ngắn hạn (kể cả bằng API); Then 409, bài giữ nguyên.
- **B01-FC3** Given hạn 09:00; When đặt công bố 09:01:59 (giao hoặc sửa); Then MSG-DT-17, không lưu.
- **B01-FC4** Given bài đã công bố lúc 09:02 (kể cả thầy đã rút); When gia hạn; Then 409 + MSG-DT-18.
- **Dữ liệu:** `graded_assignment` (class, exam_set_id, exam_code, due_at, release_mode, release_at) + cần thêm giờ mở, số phút, **lần công bố đầu** (để biết đã từng công bố).
- **Dùng lại:** `/api/v1/teacher/graded-assignments`, `ExamSetGuard.requireAssignable`, `ownedClass`, `W/s5e4/assign/GradedPage.tsx`.
- **Thêm:** chỗ chọn đề; bỏ bắt buộc rubric khi đề không có tự luận (chốt theo Tech Lead: **bảng và module riêng `quiz`**, không nới `graded_assignment`; đường cũ không thấy mã bài trắc nghiệm); giờ mở, số phút.

### US-DT-B02 · Em làm đề trên điện thoại / iPad
**Luồng chính:** mở bài → "Bắt đầu" (đồng hồ chạy) → đọc câu, chọn A–D / bấm Đúng–Sai từng ý / gõ đáp số (có phím `√ π a / - ,`) → nhảy giữa câu, thấy câu chưa làm → "Nộp bài" → xác nhận.
**Luồng lỗi:** chưa đến giờ → MSG-DT-04; quá hạn chưa bắt đầu → MSG-DT-10; đã nộp → MSG-DT-09; không thuộc lớp → NOT_FOUND.
- **B02-SC1** Given 08:10; When HS-1 bắt đầu Đ-1; Then thấy 5 câu đủ chữ và công thức, không câu nào cần hình (M1), chưa câu nào có đáp án chọn sẵn.
- **B02-SC2** Given câu 3 (ĐS) còn thiếu một ý và câu 5 trống; When bấm "Nộp bài"; Then MSG-DT-05 với n = 2 (câu ĐS thiếu ≥ 1 ý tính là chưa làm); "Huỷ" quay lại bài.
- **B02-SC3** Given đã nộp; When mở lại trên máy bất kỳ; Then thấy MSG-DT-08, không sửa được.
- **B02-SC4** Given HS-1 đang làm trên điện thoại; When mở bài trên iPad cùng tài khoản; Then cùng một lượt, cùng đồng hồ, cùng đáp án đã lưu; không có lượt thứ hai.
- **B02-SC5** Given HS-1 có ba bài giao: chưa mở, đang mở, đã nộp; When mở "Bài cần làm"; Then thấy cả ba, mỗi bài có tên, hạn, trạng thái; bấm vào ra đúng màn của trạng thái đó.
- **B02-SC6** Given HS-1 vừa chọn đáp án câu cuối, chưa kịp tự lưu; When bấm nộp ngay; Then đáp án đó được tính (lệnh nộp mang theo toàn bộ đáp án).
- **B02-SC7** Given máy chủ đã nhận lệnh nộp; When bấm nộp lần nữa, hoặc mạng rớt rồi máy gửi lại đúng bộ đáp án đó; Then nhận lại trạng thái "đã nộp", không báo lỗi, không đổi điểm.
- **B02-FC1** Given đã nộp; When gửi đáp án **khác** bằng API (dù chưa tới hạn riêng + 120 giây); Then 409 + MSG-DT-09, điểm không đổi.
- **Giới hạn ghi cho thầy cô:** "một em một lượt" tính theo tài khoản; vào lớp bằng tên không mật khẩu thì không chứng minh được ai đang cầm máy.
- **Dữ liệu:** bản em được nhận (mục 5); lượt làm (em, bài, bắt đầu, hạn riêng, nộp); đáp án theo câu / ý (chuỗi em gõ tối đa 40 ký tự).
- **Dùng lại:** `GradedAssignmentService.studentList()` (đang trả `statement = null` với bộ đề), ô đáp số và kiểu chọn của `S/assignment/internal/service/ChoiceService.java` (không dùng luật nhiều lượt thử của nó).
- **Thêm:** bảng lượt làm + đáp án (UNIQUE em + bài); API danh sách bài của em, bắt đầu / lưu / nộp; màn danh sách và màn làm bài; lưu và nộp tới cùng lúc phải khoá dòng lượt làm (ca thử hai luồng).

### US-DT-B03 · Giờ làm và mất mạng
**Luồng chính:** hạn riêng = sớm hơn của (bắt đầu + số phút) và hạn nộp, do máy chủ tính; mỗi lần đổi đáp án tự lưu trong ≤ 3 giây; hết giờ tự nộp bản đã lưu.
**Luồng lỗi:** mất mạng → MSG-DT-06, làm tiếp, có mạng thì gửi lại (lũy đẳng theo câu); bản tự lưu tới khi chưa đủ 120 giây sau hạn riêng được ghi và chấm lại (cả khi đã tự nộp), ghi "nộp muộn"; từ giây thứ 120 trở đi bị bỏ, giữ bản máy chủ đã có (BR-P2). Em đã **bấm** "Nộp bài" thì khoá ngay, không có cửa sổ 120 giây (B02-FC1). Tới hạn riêng màn khoá nhập và không còn nút "Nộp bài"; máy tự gửi phần còn giữ trong 120 giây, em không phải bấm (PO-96). Máy chủ vẫn nhận gói nộp đã bấm trước hạn mà tới trễ trong 120 giây.
- **B03-SC1** Given bắt đầu 08:10, 15 phút; When đóng app, mở lại 08:18; Then còn 7 phút, đáp án đã lưu còn nguyên.
- **B03-SC2** Given bắt đầu 08:55, hạn 09:00; Then đồng hồ còn 5 phút.
- **B03-SC3** Given mất mạng 08:12–08:20 có chọn 2 câu; When có mạng lại 08:20; Then 2 câu được lưu, MSG-DT-06 tắt.
- **B03-SC4** Given hạn riêng 08:25, em tắt máy; Then bài tự nộp với bản đã lưu; mở lại thấy MSG-DT-07.
- **B03-SC5** Given hạn riêng 08:25, bài đã tự nộp với câu 1 sai; When 08:26:30 bản lưu chọn đúng câu 1 tới; Then được ghi, điểm chấm lại, bài ghi "nộp muộn", thầy thấy điểm mới.
- **B03-FC1** Given hạn riêng 08:25; When bản lưu tới 08:27:00 hoặc muộn hơn; Then bị từ chối, điểm tính theo bản đã lưu.
- **B03-FC2** Given đổi giờ máy em lùi 1 giờ; Then thời gian còn lại không tăng.
- **Dữ liệu:** bắt đầu, hạn riêng, giờ máy chủ, số thứ tự bản lưu (bản cũ không đè bản mới), cờ nộp muộn.
- **Dùng lại:** cách gửi lại lũy đẳng `W/s5e4/submit/draft.ts`, `requestKey` của `ChoiceService`.
- **Thêm:** tự nộp khi hết giờ: chốt ở lần đọc đầu sau hạn, không dùng job (theo Tech Lead; kết quả như SC4); móc lùi giờ cho test; hàng đợi gửi trên máy em; mở máy thứ hai dùng chung một lượt, bản lưu sau cùng thắng.

### US-DT-B04 · Không lộ đáp án trước công bố, khoá AI khi đang làm
**Luồng chính:** API học sinh dựng dữ liệu theo **danh sách trường được phép** (mục 5), không lọc bớt từ `exam_variant.body`. Em có **lượt làm mở** thì máy chủ từ chối mọi đường ở bảng dưới, trước khi gọi AI, không trừ hạn mức AI.
**Luồng lỗi:** em gọi API giáo viên → 403 / NOT_FOUND; gọi đường bị khoá → 409 + MSG-DT-13 (màn hiện đúng chữ này, không hiện nội dung cũ).
**Lượt làm mở** (BR-K1) = em đã bấm "Bắt đầu", chưa bấm "Nộp bài", và giờ máy chủ < hạn riêng + 120 giây. **Mở khoá** (BR-K2): bấm nộp → ngay; hết giờ (tự nộp) → đúng mốc hạn riêng + 120 giây, vì tới lúc đó em còn gửi được bản muộn; **bỏ dở** (tắt máy, đóng app, đăng xuất, mất mạng) → không mở sớm, như hết giờ; chưa bấm "Bắt đầu" → không khoá. Nhiều bài: còn một lượt mở là còn khoá. Máy chủ tự tính từ giờ, không chờ job; tắt công tắc làm đề giữa chừng vẫn khoá tới mốc. Em bị gỡ khỏi lớp hoặc lớp bị lưu trữ khi đang có lượt mở: vẫn khoá tới mốc, dù em không còn xem hay nộp bài được (PO-95).
- **B04-SC1** Given Đ-1 đang mở; When soát mọi phản hồi mạng của HS-1 (danh sách, bắt đầu, lưu, nộp, trạng thái bài); Then không có trường nào trong danh sách cấm (mục 5), không có đúng / sai từng câu, không có điểm; phản hồi nộp chỉ có trạng thái, giờ nộp, giờ công bố, giờ máy chủ và câu báo cho em.
- **B04-SC2** Given đã nộp, trước 09:02; Then chỉ có MSG-DT-08 với giờ 09:02.
- **B04-SC3** Given công bố 09:02; When 09:01:59 gọi API kết quả; Then từ chối, dù đồng hồ máy em là 09:05.
- **B04-SC4** Given HS-1 vừa bấm "Nộp bài"; When mở tự học và gõ đề; Then chạy bình thường.
- **B04-SC5** Given hạn riêng 08:25, HS-1 không nộp; When hỏi đáp lúc 08:27:00; Then trả lời bình thường.
- **B04-SC6** Given HS-2 cùng lớp chưa bấm "Bắt đầu"; When hỏi đáp; Then trả lời bình thường.
- **B04-SC7** Given HS-1 đang làm; When soát đề đang nhận; Then không có tên nguồn, tên tệp, số trang, mã kho; thầy cô mở cùng đề thì thấy tên nguồn.
- **B04-FC1** Given token học sinh; When gọi `GET /api/exams/{id}`; Then không nhận được nội dung đề.
- **B04-FC2** Given HS-1 có lượt mở; When tự học bằng cách gõ đề; Then 409 + MSG-DT-13, không tạo bài tự học, không gọi AI.
- **B04-FC3** Given lượt mở; When chụp đề (đọc chữ từ ảnh) hoặc mở lại bài tự học cũ; Then 409 + MSG-DT-13.
- **B04-FC4** Given lượt mở; When hỏi về một bài đang được giao; Then 409 + MSG-DT-13.
- **B04-FC5** Given lượt mở; When xin gợi ý bất kỳ mức nào, hoặc mở lại gợi ý đã xem; Then 409 + MSG-DT-13.
- **B04-FC6** Given lượt mở; When mở / xem lời giải ở bài giao, bộ bài, bài đã chấm hoặc kết quả bài nộp; Then 409 + MSG-DT-13.
- **B04-FC7** Given lượt mở; When hỏi đáp kiến thức hoặc mở nguồn của câu trả lời; Then 409 + MSG-DT-13.
- **B04-FC8** Given lượt mở; When xem bài thư viện, gợi ý hoặc lời giải thư viện; Then 409 + MSG-DT-13.
- **B04-FC9** Given hạn 09:00, công bố 09:02; When trước 09:02:00 gọi API kết quả (em đã nộp, chưa nộp hay không làm); Then từ chối, không điểm, đáp án, lời giải.
- **B04-FC10** Given lượt mở; When đọc lại câu trả lời AI cũ (nhật ký hỏi đáp, "câu hỏi của em", một câu trả lời theo mã); Then 409 + MSG-DT-13.
- **B04-FC11** Given lượt mở; When mở bài luyện, bấm "Kiểm tra" hoặc xem kết quả bài luyện; Then 409 + MSG-DT-13 (mặc định BA, mục 11 Q-BA2).
- **B04-FC12** Given lượt mở; When mở khám phá hình / hình mẫu; Then 409 + MSG-DT-13 (mặc định BA, mục 11 Q-BA3).
- **B04-FC13** Given hạn riêng 08:25, HS-1 tắt máy lúc 08:12, 08:20 đăng nhập máy khác; When hỏi đáp; Then 409 + MSG-DT-13.
- **B04-FC14** Given bài trắc nghiệm chưa công bố và em không có lượt mở (có lượt mở: 409 + MSG-DT-13 theo FC6); When gọi đường lời giải bài có chấm hoặc kết quả bài nộp (đường cũ) với mã bài này; Then NOT_FOUND, không có nội dung đề.

**Mọi đường em gọi được AI hoặc xem lời giải / gợi ý** (`S/` như mục 0; đọc mã 31/12, chưa chạy):

| # | Đường API | Mã | Em thấy | Khi có lượt mở | Ca |
|---|---|---|---|---|---|
| K01 | `POST /api/v1/student/self-study` | `content/internal/web/GeometryController` → `SelfStudyService.create` (AI) | hình, lời giải cho đề em gõ | chặn | FC2 |
| K02 | `POST …/self-study/ocr` | `SelfStudyService.ocr` (AI) | chữ đề đọc từ ảnh | chặn | FC3 |
| K03 | `GET …/self-study/{assignmentId}` | `SelfStudyService.get` | bài tự học cũ | chặn | FC3 |
| K04 | `POST /api/v1/student/assignments/{id}/questions` | `TrackingService.ask` (AI) | trả lời câu hỏi em gõ tự do | chặn | FC4 |
| K05 | `GET /api/v1/questions/{id}/answer` | `TrackingService.answer` | câu trả lời cũ | chặn | FC10 |
| K06 | `GET /api/v1/student/qa-log` | `TrackingService.log` | nhật ký hỏi đáp | chặn | FC10 |
| K07 | `GET /api/v1/student/qa/mine` | `knowledge/internal/kb/history/web/QaHistoryController` | hỏi đáp kiến thức cũ | chặn | FC10 |
| K08 | `POST /api/v1/student/kb-qa` | `KbQaService.ask` (AI) | trả lời kiến thức | chặn | FC7 |
| K09 | `GET …/kb-qa/{interactionId}/source` | `KbQaService.source` | đoạn tài liệu nguồn | chặn | FC7 |
| K10 | `POST /api/v1/student/assignments/{id}/hints/{level}` | `tracking/internal/web/FigureEventController` → `learning/…/HintService` (AI) | gợi ý | chặn | FC5 |
| K11 | `GET …/assignments/{id}/help` | `learning/internal/web/HelpController` → `SolutionService.state` | gợi ý đã xem | chặn | FC5 |
| K12 | `POST …/assignments/{id}/solution/open` | `SolutionService.open` | lời giải | chặn | FC6 |
| K13 | `GET …/assignments/{id}/solution` | `AssignmentService.mySolution` | lời giải | chặn | FC6 |
| K14 | `GET …/assignment-sets/{id}/items/{position}/solution` | `AssignmentSetService.studentSolution` | lời giải | chặn | FC6 |
| K15 | `GET …/assignments/{id}/solution-labels` | `content/internal/solution/web/SolutionController` | lời giải ghim kèm nhãn | chặn | FC6 |
| K16 | `GET …/graded-assignments/{id}/solution` | `ReturnService.solution` | lời giải bài đã trả | chặn | FC6, FC14 |
| K17 | `GET /api/v1/submissions/{id}/result` | `ReturnService.result` | kết quả bài nộp ảnh | chặn | FC6, FC14 |
| K18 | `GET /api/v1/student/library/{id}`, `…/hint`, `…/solution` | `content/internal/library/web/LibraryController` | đề, gợi ý, lời giải thư viện | chặn | FC8 |
| K19 | `GET /api/v1/student/practice-sets/{id}`, `…/result`; `GET …/{id}/choices`; `POST …/practice-items/{id}/attempts`, `…/choice-attempts` | `PracticeService`, `ChoiceService` | gợi ý sau khi sai, đúng / sai, đáp số chuẩn, lời giải | chặn (Q-BA2) | FC11 |
| K20 | `GET /api/v1/geometry/templates`, `POST …/{code}/scene` (màn `/hs/kham-pha/:code`, `/hs/hinh-mau/:code`) | `SceneService.templateScene` (máy dựng hình, không AI) | hình theo số em nhập, đo được | chặn với học sinh, giáo viên không đổi (Q-BA3) | FC12 |

**Cách làm ở bản 1 (PO chốt tạm, v1.03):** một cổng chung ở máy chủ, chạy sau khi biết ai đăng nhập. Tài khoản học sinh có lượt mở thì **chỉ được gọi danh sách cho phép**: đăng nhập / đăng xuất / thông tin tài khoản, danh sách công tắc, cài đặt của em (`GET /api/v1/me/settings`), lớp và bài được giao của em, các API làm đề (bắt đầu, lưu, nộp, trạng thái). Đường khác trả 409 + MSG-DT-13 (thông báo bị chặn thì màn im lặng, không báo lỗi đỏ). Cổng đứng sau bước đăng nhập và trước công tắc AI lớp, hạn mức hỏi đáp (để không trừ lượt). K01–K20 vì vậy bị chặn mà không sửa từng chỗ; bảng trên dùng làm ca thử (một test chạy qua từng dòng). Đường mới sau này mặc định bị chặn. Hình của bài đã giao, bài giảng, nộp ảnh cũng tạm khoá trong lúc làm. **Chỉ giáo viên** (`/api/v1/subjects/*/solve|render`, `…/teacher/**`, `/api/exams/**`, `/api/copilot/**`) em vốn nhận 403.
**Còn hở, phải đóng trước khi dùng cho lớp thật (bản 5):** (1) đường không cần đăng nhập: em đăng xuất rồi gọi thì cổng không biết là ai (Dev liệt kê ở lát B10); (2) tài khoản thứ hai, kể cả vào lớp bằng tên; (3) nội dung đã tải sẵn ở tab khác vẫn đọc được; (4) cùng đề giao hai lớp chỉ cảnh báo. **Không chặn được bằng app:** AI ngoài app, em đã nộp đọc đề cho bạn.
- **Dữ liệu:** `release_at`, vai trò, thành viên lớp, lượt làm (bắt đầu, hạn riêng, nộp).
- **Dùng lại:** `Roles.require`; `@NoStore`; kiểu bộ lọc chặn đường của `aigateway/internal/web/ClassAiSwitchFilter` (hiện chỉ khớp đường K04).
- **Thêm:** DTO học sinh riêng; test quét khoá JSON; cổng chung "em có lượt mở" với danh sách cho phép; một test theo bảng K01–K20.

### US-DT-D01 · Máy chấm một đáp án và đúng / sai
**Luồng chính:** khi nộp (hoặc tự nộp) máy chủ chấm theo mục 3, lưu điểm từng câu, từng ý; không gọi AI.
**Luồng lỗi:** đề thiếu đáp án chuẩn ở một câu (không được xảy ra nhờ A03) → câu đó "chờ thầy cô", không cho 0.
- **D01-SC1** Given HS-1 chọn B, D; ĐS đúng cả 4 ý; TLN `1/2`, `1,41`; Then 1 + 0 + 4 + 2 + 2 = **9,00**.
- **D01-SC2** Given HS-2 bỏ trống 2 câu TN; ĐS đúng 3 ý; TLN đúng cả hai; Then 0 + 2,00 + 4,00 = **6,00**.
- **D01-SC3** Given câu ĐS 4,0 điểm, đúng 1 / 2 / 3 / 4 ý; Then 0,40 / 1,00 / 2,00 / 4,00; đúng 0 ý: 0.
- **D01-SC4** Given chấm lại cùng bài 2 lần; Then điểm giống hệt.
- **Dữ liệu:** đáp án chuẩn trong bản chép của đề; đáp án em.
- **Dùng lại:** `thang_diem_y` trong `ma-tran/TN-THPT-764.json`.
- **Thêm:** hàm chấm thuần (BigDecimal) + bảng ca; hiện chưa có hàm thang ĐS.

### US-DT-D02 · Chấm trả lời ngắn nhiều cách viết
**Luồng chính:** chuẩn hoá chữ em gõ và đáp án theo BR-C1–C4 → ra **đúng / sai / chờ thầy cô**. **Bản 1 (DT-10):** thầy cô của lớp bấm "Đúng" hoặc "Sai" cho từng câu trả lời ngắn của từng em (câu chờ hoặc câu máy chấm sai); ghi người, giờ, kết quả trước / sau; tổng tính lại; bản lưu muộn không đổi chữ thì giữ quyết định của thầy. **Bản 2:** thầy cô bấm "Chấp nhận cách viết này" trên một câu **chờ hoặc sai** (hoặc "Không chấp nhận" trên câu chờ) → áp cho mọi em cùng câu, cùng bài giao, cùng chữ sau chuẩn hoá; điểm tính lại; ghi người, giờ, kết quả trước / sau; bấm lại thì quyết định sau cùng thắng.
**Luồng lỗi:** không đọc được, nhập sai cú pháp → chờ (MSG-DT-11), không tự cho 0; bỏ trống → 0.
- **D02-SC1** Given đáp án `0,5`; When em gõ `1/2`, `0,5`, `0.5`; Then đều đúng.
- **D02-SC2** Given đáp án `a√2/2`; When em gõ `√2a/2`; Then đúng.
- **D02-SC3** Given đề làm tròn 2 chữ số, đáp án `1,41`; When `1,4142`; Then sai, thầy cô vẫn đổi được thành đúng (bản 1: D02-SC10; bản 2: nút "Chấp nhận cách viết này").
- **D02-SC4** Given 3 em gõ `50%`; When thầy chấp nhận một lần; Then cả 3 được điểm, tổng tính lại, ghi ai / lúc nào.
- **D02-SC5** Given 2 em gõ `1,4142` đang bị chấm sai (đề làm tròn, đáp án `1,41`); When thầy cô chấp nhận một lần; Then cả 2 được điểm câu, tổng tính lại, ghi ai / lúc nào / sai → đúng.
- **D02-SC6** Given đáp án `1/3`, đề không yêu cầu làm tròn; When em gõ `0,33`; Then chờ thầy cô (MSG-DT-11), không đúng, không sai.
- **D02-SC7** Given câu chờ; When thầy cô bấm "Không chấp nhận"; Then mọi em cùng chữ thành sai, 0 điểm câu, ghi ai / lúc nào.
- **D02-SC8** Given đáp án `12`; When em gõ `12 cm3` hoặc `12cm^3`; Then đúng (không đọc thành 123 hay 1.728).
- **D02-SC9** Given mọi đáp án trả lời ngắn của câu còn dùng được (ngân hàng 812, thư viện 351); When đem từng đáp án so với chính nó, ở dạng lưu trong kho và dạng gõ bằng phím (bỏ LaTeX, bỏ đơn vị); Then tất cả ra đúng. Câu nào không đạt mà không sửa được hàm thì câu đó bị loại khỏi nguồn chọn, ghi số; quá 1 % thì chưa nhận.
- **D02-SC10** Given HS-1 có câu chờ, HS-2 có câu bị chấm sai; When GV-1 bấm "Đúng" ở câu của từng em; Then điểm câu được cộng, tổng tính lại, câu của em kia không đổi theo, hết câu chờ thì bỏ chữ "tạm tính", ghi ai / lúc nào.
- **D02-FC4** Given giáo viên khác lớp hoặc học sinh; When gọi API chốt Đúng / Sai; Then từ chối, điểm không đổi.
- **D02-FC1** Given `1,2,3`; Then chờ, điểm câu chưa cộng, tổng "tạm tính".
- **D02-FC2** Given giáo viên khác; When gọi API chấp nhận; Then NOT_FOUND, điểm không đổi.
- **D02-FC3** Given ô trả lời bỏ trống; Then 0 điểm, không có nút chấp nhận.
- **Dữ liệu:** đáp án chuẩn, cờ "làm tròn" + số chữ số của từng câu (suy từ đề, thầy sửa được khi duyệt (A02-SC4)), danh sách cách viết đã chấp nhận.
- **Dùng lại:** `CauSoDapAn` (`S/content/internal/lego/service/`, biến a x y z, `sqrt`, `pi`) làm nền; `AnswerCompare` / `AnswerExpr` **không đạt** nếu dùng nguyên (mục 4).
- **Lỗi có thật, đã tái hiện 31/12** (chạy Java đúng biểu thức của `S/content/internal/service/AnswerExpr.stripUnits`, không chạy cả app): `12 cm3` → `123`; `12cm^3` → `12^3` = 1.728. Nguyên nhân: mẫu `cm[²³]?` chỉ ăn chữ "cm", để lại `3` / `^3`. Ca SA-54, SA-55.
- **Thêm:** so ba kết quả theo BR-C; bộ ca mục 4 (55 ca) và D02-SC9 là điều kiện nhận. `CauSoDapAn` không gọi được từ ngoài module `content`: đưa ra `content.api` hoặc viết lại phần đọc số; bỏ đơn vị có thể dựa `S/geometry/api/AnswerMatch.java` (lỗi `12 cm3` thành 123 trong `AnswerExpr` đã sửa ở K-GEOEX6). Đo của Tech Lead bằng bản Python: 106 / 812 đáp án ngân hàng có `\text{ cm}` chưa đọc được. API chốt Đúng / Sai từng câu.

### US-DT-E01 · Thầy cô xem kết quả đề
**Luồng chính:** mở bài giao → bảng em × câu; trạng thái chưa bắt đầu / đang làm / đã nộp (nộp muộn); tỉ lệ đúng từng câu, từng ý; danh sách câu chờ.
**Luồng lỗi:** giáo viên khác → NOT_FOUND; chưa ai nộp → bảng trống, tỉ lệ "—".
- **E01-SC1** Given HS-1 đã nộp, HS-2 chưa bắt đầu; Then HS-1 "9,00", HS-2 "Chưa bắt đầu", không có điểm 0.
- **E01-SC2** Given 2 em đã nộp; Then tỉ lệ câu = số bài đúng / số bài đã nộp; câu chờ không tính đúng cũng không tính sai, ghi số chờ.
- **E01-SC3** Then danh sách học sinh theo thứ tự danh sách lớp, không có thứ hạng, không nút xếp theo điểm (PO-04).
- **E01-FC1** Given GV khác; When gọi API kết quả; Then NOT_FOUND.
- **Dữ liệu:** lượt làm, đáp án, điểm, thành viên lớp.
- **Dùng lại:** bố cục Kết quả lớp (`W/s3e3/`), quyền chủ lớp của `GradedAssignmentService`.
- **Thêm:** API + màn kết quả theo đề (màn cũ đọc dữ liệu bài luyện, không đọc đề).

### US-DT-E02 · Công bố và em xem bài
**Luồng chính:** đến giờ công bố (BR-P1) em thấy điểm tổng, từng câu, đáp án em chọn, đáp án đúng, lời giải có nhãn nguồn. Thầy bấm "Rút công bố" → em thấy MSG-DT-19; công bố lại: đặt giờ mới ≥ bây giờ và ≥ hạn nộp + 120 giây. Đã từng công bố thì không gia hạn được nữa (BR-P3).
**Luồng lỗi:** chưa đến giờ → MSG-DT-08 (em đã nộp); giờ công bố lại sớm hơn mốc → MSG-DT-17; không làm bài → sau công bố thấy đề, đáp án, "Chưa làm", không điểm; câu chờ → MSG-DT-11 + MSG-DT-12.
- **E02-SC1** Given 09:02; When HS-1 mở; Then 9,00 và câu 2 ghi "Em chọn D · Đáp án C".
- **E02-SC2** Given còn 1 câu chờ; Then tổng ghi "tạm tính", câu đó không ghi đúng / sai.
- **E02-SC3** Given đã công bố; When thầy rút; Then lần tải kế tiếp của em không còn điểm, đáp án.
- **E02-SC4** Given đã rút; When thầy công bố lại "ngay" (sau 09:02); Then em thấy lại điểm, đáp án, lời giải.
- **E02-FC2** Given hạn 09:00; When đặt công bố lại 09:01; Then MSG-DT-17, trạng thái không đổi.
- **E02-SC5** Given đề ngân hàng (câu không có lời giải từng bước) đã công bố; When HS-1 mở; Then mỗi câu có đáp án đúng và MSG-DT-20, không có khung lời giải trống.
- **E02-FC1** Given chưa công bố; When gọi API kết quả; Then không trả điểm, đáp án, lời giải.
- **Dữ liệu:** `release_at`, điểm, bản chép đề (kèm lời giải lúc duyệt).
- **Dùng lại:** `W/s5e4/return/ResultPage.tsx`, lịch công bố (PO-22).
- **Thêm:** kết quả cho bài không có ảnh nộp; công bố theo cả bài (đường cũ trả từng bài nộp).

### US-DT-F04 · Công tắc riêng cho làm đề
**Bản 1 (PO-93):** chỉ có công tắc làm đề; nguồn "Thư viện" theo nó (tắt thì ẩn nguồn, API liệt kê / thêm câu thư viện trả 404). Công tắc thư viện riêng làm ở bản 2.
**Luồng chính:** hai công tắc, mặc định `false` mọi môi trường prod. `geo.dethi.quiz.enabled` (`GEO_DETHI_QUIZ_ENABLED`): giao trắc nghiệm, làm, chấm, kết quả. `geo.dethi.library.enabled` (`GEO_DETHI_LIBRARY_ENABLED`): nguồn "Thư viện" khi tạo đề (liệt kê, lọc, thêm, đổi câu); chỉ có tác dụng khi công tắc làm đề cũng bật.
**Luồng lỗi:** tắt giữa lúc em đang làm → API 404, máy em giữ bản đang gõ; bật lại trong hạn thì gửi được.
- **F04-SC1** Given tắt; Then menu ẩn, mọi API mới trả 404, không job nào chạy.
- **F04-SC2** Given bật `quiz`, tắt `geo.s5.grading.enabled`; Then làm đề chạy; `/nop-bai`, rubric, hàng chờ vẫn 404.
- **F04-SC3** Given có bài đã nộp; When tắt rồi bật; Then bài và điểm còn nguyên.
- **F04-SC4** Given quiz bật, library tắt; When GV-1 tạo đề; Then chỉ còn nguồn "Ngân hàng".
- **F04-SC5** Given đề đã duyệt có câu thư viện; When tắt library; Then đề giữ nguyên, vẫn giao, làm, chấm, công bố được.
- **F04-SC6** Given đề nháp đã có câu thư viện; When tắt library; Then câu giữ nguyên, không thêm / đổi thêm câu thư viện.
- **F04-FC1** Given tắt; When mở đường dẫn màn bằng tay; Then trang "Tính năng chưa bật" (MSG-DT-31).
- **F04-FC2** Given library tắt; When gọi API liệt kê hoặc thêm câu thư viện vào đề; Then 404, đề không đổi.
- **F04-SC7** (bản 1, PO-93, PO-100) Given có đề thư viện nháp mà mọi câu đáp án AI đã kiểm (hoặc không có câu AI), rồi tắt công tắc làm đề; When GV-1 mở đề ở `/gv/ra-de/{id}` và bấm duyệt; Then đọc được đề kèm đáp án, không có "Thêm / bỏ câu", duyệt được (tổng 10).
- **F04-FC3** (bản 1) Given công tắc làm đề tắt; When gọi API liệt kê thư viện, tạo đề thư viện, sửa đề thư viện, đánh dấu hoặc bỏ dấu đã kiểm; Then cả năm trả 404, đề và dấu không đổi.
- **Dữ liệu:** cấu hình; danh sách tính năng gửi cho web.
- **Dùng lại:** kiểu `@ConditionalOnProperty` + `FeatureGate` (`W/s5e4/index.tsx`), `application.yml` mục chặng 5.
- **Thêm:** khoá mới; tách đường giao / xem bài của học sinh khỏi điều kiện `geo.s5.grading.enabled` (hiện gắn cả `GradedAssignmentController`). `/gv/ra-de` hiện không sau cờ: phần ngân hàng giữ nguyên, phần thư viện theo `geo.dethi.library.enabled`. Công tắc theo cả môi trường, không theo lớp: DT-1 "ngoài đội chỉ dùng ngân hàng" thực hiện bằng cách tắt ở môi trường cho người ngoài đội.

## 3. Luật chấm
| Mã | Luật | Nguồn |
|---|---|---|
| BR-S1 | TN: đúng = điểm câu; sai = 0 | KE-HOACH D01(1); `materials/de-thi/README.md` dòng 41 |
| BR-S2 | ĐS theo số ý đúng 0 / 1 / 2 / 3 / 4: 0 / 0,1 / 0,25 / 0,5 / 1,0 × điểm câu | `ma-tran/TN-THPT-764.json` `thang_diem_y`; README dòng 41. Mức 0 ý = 0: suy ra |
| BR-S3 | TLN: đúng = điểm câu; sai = 0; không có điểm một phần | README dòng 41 (× 0,5); PO Q6 |
| BR-S4 | Bỏ trống câu / ý = 0 và ý đó không tính là đúng; không trừ điểm | KE-HOACH D01(1); PO Q6 |
| BR-S5 | Điểm chuẩn: TN 0,25 · ĐS 1,0 · TLN 0,5 (đề TN THPT); đề khác thầy đặt | `TN-THPT-764.json` |
| BR-S6 | Tổng điểm đề = 10 | `ExamFormService` (MSG_10); README `tong_diem` cố định |
| BR-S7 | Giữ đủ chữ số thập phân cho từng câu; chỉ làm tròn **tổng** tới 2 chữ số, nửa lên (6,125 → 6,13); hiện dấu phẩy | PO Q5 |
| BR-S8 | Câu chờ chưa cộng; tổng = phần đã chấm, ghi "tạm tính" | KE-HOACH E02(4) |
| BR-C1 | Chuẩn hoá: bỏ khoảng trắng đầu cuối và quanh phép tính; bỏ `$`, `{,}`; `,` = `.` = thập phân; `−`,`–` = `-`; `sqrt(` = `√`, `pi` = `π`; bỏ "X =" đầu chuỗi; bỏ đơn vị ở CUỐI: mm, cm, dm, m (kèm ², ³, ^2, ^3, 2, 3), `°`, "độ"; không đổi đơn vị. Đáp án không ghi đơn vị thì không bắt lỗi đơn vị (PO-90); đáp án ghi đơn vị mà em gõ đơn vị khác (`12 cm` / `12 m`, `120 mm`) → **chờ**, không quy đổi (PO-94) | KE-HOACH D02(1); BA đề xuất |
| BR-C2 | Đề không yêu cầu làm tròn: đúng khi bằng giá trị (sai số tương đối ≤ 1e-9; có `a` thì so tại nhiều giá trị a), ngược lại sai. Ngoại lệ: em gõ số thập phân mà đáp án là số thập phân vô hạn (1/3, √2/2, π) thì không tự cho đúng: lệch ≤ 0,01 → **chờ**, hơn → sai. Chiều ngược (PO-90): đáp án là số thập phân (`0,33`), em gõ phân số / biểu thức gần đó (`1/3`) → **chờ** | PO Q3 (mã đang dùng dung sai 0,01, PO-66 cho soát lời giải, không phải chấm em) |
| BR-C3 | Đề yêu cầu làm tròn d chữ số: đúng khi số em viết bằng đáp án (cho phép thêm số 0); số thập phân khác (kể cả thừa chữ số) → sai, thầy cô được chấp nhận; biểu thức chưa làm tròn → chờ | KE-HOACH D02(2); PO Q4. Phần "biểu thức → chờ": mặc định BA, không tự cho điểm, không tự cho 0 |
| BR-C4 | Chờ (không tự cho 0): không phân tích được, hai giá trị, hỗn số, hai số cách nhau bởi khoảng trắng, `1.000` khi đáp án ≥ 1000, `%`, chia cho 0, thiếu `a` | KE-HOACH D02(3) |

### 3b. Luật công bố
| Mã | Luật |
|---|---|
| BR-P1 | Giờ công bố ≥ hạn nộp + 120 giây; mặc định đúng mức này. Máy chủ chỉ trả điểm, đáp án, lời giải khi giờ máy chủ ≥ giờ công bố, giờ công bố ≥ hạn nộp + 120 giây, và chưa bị rút; kiểm ở mỗi lần đọc, mọi API |
| BR-P2 | Bản tự lưu tới khi giờ máy chủ < hạn riêng + 120 giây được nhận; từ mốc đó bị bỏ. Hạn riêng ≤ hạn nộp nên không bản nào được nhận sau giờ công bố sớm nhất |
| BR-P3 | Bài đã từng công bố: không gia hạn, không mở lượt mới, kể cả khi đã rút |
| BR-P4 | Đổi hạn hoặc đổi / đặt lại giờ công bố phải qua BR-P1 |

## 4. Bộ ca so đáp số trả lời ngắn (test chấp nhận của D02)
Chạy lại: `python3 artifacts/GEO/work/dethi/tools/so_dap_so_m1.py`. **A** = `AnswerCompare.value` + `same` (bản chép Python do đọc mã Java, chưa chạy Java). **B** = `compare()` của `check_solutions.py` (chạy thật; `CauSoDapAn.java` là bản viết lại, chưa đối chiếu từng ca trên Java). Chữ **đậm** = mã hiện chưa đáp ứng. Ca bỏ trống không qua hàm so.

| # | Em gõ | Đáp án | Tròn | Mong đợi | A | B | Lý do |
|---|---|---|---|---|---|---|---|
| SA-01 | `1/2` | `0,5` |  | đúng | đúng | đúng | phân số bằng đúng số thập phân |
| SA-02 | `0,5` | `0,5` |  | đúng | đúng | đúng | dấu phẩy thập phân |
| SA-03 | `0.5` | `0,5` |  | đúng | đúng | đúng | dấu chấm thập phân |
| SA-04 | `0,50` | `0,5` |  | đúng | đúng | đúng | số 0 thừa cuối |
| SA-05 | `00,5` | `0,5` |  | đúng | đúng | đúng | số 0 thừa đầu |
| SA-06 | `,5` | `0,5` |  | đúng | đúng | **chờ** | thiếu số 0 trước phẩy |
| SA-07 | `2/4` | `0,5` |  | đúng | đúng | đúng | phân số chưa rút gọn |
| SA-08 | ` 1 / 2 ` | `0,5` |  | đúng | đúng | đúng | khoảng trắng thừa |
| SA-09 | `$0{,}5$` | `0,5` |  | đúng | **chờ** | đúng | chữ dán có ký hiệu LaTeX |
| SA-10 | `0,33` | `1/3` |  | chờ | **đúng** | **đúng** | gần đúng, đề không cho làm tròn |
| SA-11 | `0,333333333` | `1/3` |  | chờ | **đúng** | **đúng** | rất gần nhưng vẫn là số làm tròn |
| SA-12 | `2/6` | `1/3` |  | đúng | đúng | đúng | phân số tương đương |
| SA-13 | `0,51` | `0,5` |  | sai | **đúng** | **đúng** | lệch 0,01 là số khác |
| SA-14 | `1,41` | `1,41` | có | đúng | đúng | đúng | đúng số làm tròn |
| SA-15 | `1,4142` | `1,41` | có | sai | **đúng** | **đúng** | thừa chữ số khi đề yêu cầu làm tròn |
| SA-16 | `1,42` | `1,41` | có | sai | **đúng** | sai | làm tròn sai |
| SA-17 | `1,40` | `1,41` | có | sai | **đúng** | sai | sai ở chữ số cuối |
| SA-18 | `2,50` | `2,5` | có | đúng | đúng | đúng | số 0 thêm không đổi giá trị |
| SA-19 | `√2` | `1,41` | có | chờ | **đúng** | **đúng** | biểu thức đúng nhưng chưa làm tròn |
| SA-20 | `1.41` | `1,41` | có | đúng | đúng | đúng | dấu chấm thập phân, có làm tròn |
| SA-21 | `√2/2` | `√2/2` |  | đúng | đúng | đúng | căn trên mẫu |
| SA-22 | `1/√2` | `√2/2` |  | đúng | đúng | đúng | khác dạng, cùng giá trị |
| SA-23 | `sqrt(2)/2` | `√2/2` |  | đúng | **chờ** | đúng | gõ bằng bàn phím thường |
| SA-24 | `0,707` | `√2/2` |  | chờ | **đúng** | **đúng** | xấp xỉ, đề không cho làm tròn |
| SA-25 | `2√3` | `√12` |  | đúng | đúng | **sai** | căn đã rút gọn |
| SA-26 | `a√2/2` | `a√2/2` |  | đúng | **chờ** | đúng | đáp án theo a |
| SA-27 | `√2a/2` | `a√2/2` |  | đúng | **chờ** | đúng | đổi thứ tự thừa số |
| SA-28 | `a*√2/2` | `a√2/2` |  | đúng | **chờ** | đúng | có dấu nhân |
| SA-29 | `a/√2` | `a√2/2` |  | đúng | **chờ** | đúng | khác dạng, cùng biểu thức theo a |
| SA-30 | `√2/2` | `a√2/2` |  | chờ | chờ | chờ | thiếu a: hỏi thầy cô, không tự cho 0 |
| SA-31 | `2a³/3` | `(2a^3)/3` |  | đúng | **chờ** | **chờ** | số mũ viết hai cách |
| SA-32 | `-3` | `-3` |  | đúng | đúng | đúng | số âm |
| SA-33 | `−3` | `-3` |  | đúng | đúng | đúng | dấu trừ dài (bàn phím iOS) |
| SA-34 | `3` | `-3` |  | sai | sai | sai | thiếu dấu âm |
| SA-35 | `-1/2` | `-0,5` |  | đúng | đúng | đúng | phân số âm |
| SA-36 | `12 cm` | `12` |  | đúng | đúng | đúng | đơn vị cm thừa |
| SA-37 | `12cm3` | `12` |  | đúng | **sai** | đúng | cm3 gõ số thường |
| SA-38 | `12 cm^3` | `12` |  | đúng | **sai** | đúng | cm mũ 3 |
| SA-39 | `12 m` | `12` |  | đúng | **chờ** | đúng | đơn vị mét |
| SA-40 | `45°` | `45` |  | đúng | đúng | đúng | ký hiệu độ |
| SA-41 | `45 độ` | `45` |  | đúng | đúng | **chờ** | chữ độ |
| SA-42 | `V = 12` | `12` |  | đúng | đúng | đúng | có vế trái |
| SA-43 | `12;5` | `12` |  | chờ | **đúng** | chờ | hai giá trị cho một ô |
| SA-44 | `1 1/2` | `1,5` |  | chờ | **sai** | **sai** | hỗn số: không đoán |
| SA-45 | `1 2` | `12` |  | chờ | **đúng** | **đúng** | hai số cách nhau: không dính lại |
| SA-46 | `1.000` | `1000` |  | chờ | **sai** | **sai** | chấm có thể là phân cách nghìn |
| SA-47 | `1,2,3` | `1,23` |  | chờ | chờ | chờ | sai cú pháp |
| SA-48 | `√(2` | `√2` |  | chờ | chờ | chờ | thiếu ngoặc |
| SA-49 | `1/0` | `0` |  | chờ | chờ | chờ | chia cho 0 |
| SA-50 | `hai` | `2` |  | chờ | chờ | chờ | viết bằng chữ |
| SA-51 | `50%` | `0,5` |  | chờ | chờ | chờ | phần trăm: thầy cô quyết |
| SA-52 | `2π` | `6,28` | có | chờ | **đúng** | chờ | biểu thức π chưa làm tròn |
| SA-53 | `` | `2` |  | sai | sai | sai | bỏ trống: 0 điểm |
| SA-54 | `12 cm3` | `12` |  | đúng | **sai** | đúng | cm3 có khoảng trắng: mã Java đọc thành 123 |
| SA-55 | `12cm^3` | `12` |  | đúng | **sai** | đúng | cm^3 viết liền: mã Java đọc thành 12^3 = 1.728 |

Tổng 55 ca · A chưa đáp ứng 25 · B chưa đáp ứng 13

## 5. Trạng thái bài làm và ai thấy gì
| Trạng thái | Vào khi | Em thấy | Thầy của lớp thấy | Máy chủ nhận |
|---|---|---|---|---|
| Chưa mở | trước giờ mở | tên, lớp, giờ mở, hạn | đề, đáp án; 0 bài | không |
| Đã mở, chưa bắt đầu | tới giờ mở | thêm số phút, số câu, nút "Bắt đầu" | "Chưa bắt đầu" | bắt đầu |
| Đang làm | bấm "Bắt đầu" | đề, đáp án của mình, đồng hồ | "Đang làm" (chưa cho điểm) | lưu, nộp |
| Mất mạng | máy không gửi được | như đang làm + MSG-DT-06 | vẫn "Đang làm" (máy chủ không biết) | bản tới trước hạn riêng + 120 giây |
| Hết giờ | qua hạn riêng | MSG-DT-07 | "Đã nộp (hết giờ)" | chỉ bản tới trước hạn riêng + 120 giây; khoá AI tới mốc đó |
| Đã nộp | bấm nộp / tự nộp | MSG-DT-08 (đã rút công bố: MSG-DT-19) | điểm, từng câu, câu chờ | bấm nộp: không (MSG-DT-09); tự nộp: bản muộn theo BR-P2 |
| Đã công bố | tới giờ công bố, sớm nhất hạn nộp + 120 giây (BR-P1) | điểm, đáp án đúng, lời giải | như trên + nút rút | không |
| Không làm | quá hạn, chưa bắt đầu | MSG-DT-10; sau công bố (≥ hạn nộp + 120 giây) xem đề + đáp án | "Không làm" | không |

**Trường ĐƯỢC gửi về máy em trước công bố:** bài (id, tên, lớp, giờ mở, hạn, số phút, giờ công bố hiệu lực, giờ máy chủ, hạn riêng, trạng thái); câu (số thứ tự, mã câu mờ của bài giao, loại, điểm, chữ đề, phương án A–D, chữ 4 ý, yêu cầu làm tròn); đáp án em đã lưu. Trước "Bắt đầu" không gửi câu nào. Lưu chỉ trả trạng thái, giờ máy chủ, hạn riêng, giờ công bố, số bản lưu; nộp chỉ trả trạng thái, giờ máy chủ, giờ nộp, giờ công bố, câu báo.
**CẤM gửi trước công bố:** `dap_an`, `dap_so`, `dap_so_hien`, `dap_so_engine`, `answer`, `final`, `first_final`, `solution`, `parts[].steps`, `huong_dan_cham`, `y[].dung`, `y[].gia_tri_dung`, `y[].so`, `lua_chon[].dung`, `loi`, `nhieu`, `flag`, `check`, `note`, `confidence`, `answerMatch`; `id_cau` / mã kho, `mau_cau`, `bien_the`, `seed`; `source_label`, tên tệp, trang; `muc_do`, `do_kho`, `yccd`, `dang`; điểm đạt, đúng / sai, thống kê lớp.

## 6. Số câu còn dùng được cho bản 1
Bảng dưới là đếm ở tệp nguồn trước khi nạp (2.194), chỉ để tham khảo. Số đúng để nghiệm thu là số của lần nạp kho (PO-145): hiện 2.193, TLN 350, vì `ck5-o33` có đáp án là câu văn nên bị loại (PO-90).
Lệnh: `python3 artifacts/GEO/work/dethi/tools/dem_cau_m1.py` (chỉ đọc tệp kho trong repo, script v1.01 chạy 31/12; đếm ở tệp nguồn, chưa đối chiếu bảng đã nạp).

| Thư viện (không tính 891 tự luận) | TN | ĐS | TLN | Cộng |
|---|---|---|---|---|
| Tổng | 1.883 | 413 | 463 | 2.759 |
| Loại: cần hình, thiếu tệp hình (L1a) | 261 | 50 | 62 | 373 |
| Loại: đáp án lệch / mâu thuẫn / cờ chặn (L2, sau L1a) | 33 | 17 | 18 | 68 |
| Còn sau L1a, L2 | 1.589 | 346 | 383 | 2.318 |
| Loại nốt: có tệp hình nhưng app chưa hiện được (L1b) | 59 | 25 | 32 | 116 |
| Loại nốt: đề nhắc hình vẽ / hình bên / sơ đồ mà không có hình (L1c) | 7 | 1 | 0 | 8 |
| **Dùng được cho bản 1** | **1.523** | **320** | **351** | **2.194** |

- L3, L4 không loại thêm câu nào (7 câu không có đáp án đọc được đều đã rơi ở L1a / L2).
- Theo chuyên đề (2.194): khối đa diện 1.419 · Oxyz 647 · tròn xoay 67 · lý thuyết 52 · không nhãn 9.
- Trong 2.194: 933 câu lời giải do AI (cả bài hoặc một phần); 194 câu đáp án dựa vào AI (bỏ hết thì còn 2.000); 143 TLN đề có chữ "làm tròn"; 31 đáp án TLN `AnswerCompare` không đọc được nguyên văn.
- Lệch với PO (2.195): PO chỉ trừ 7 câu TN ghi "hình vẽ / hình bên"; script loại thêm 1 câu ĐS `ck5-w30` ("Hình minh hoạ sơ đồ một ngôi nhà", các ý hỏi điểm A, H, F, G chỉ có trên hình) theo đúng Q1 "loại mọi câu cần hình".

| Ngân hàng (còn dùng được theo chủ đề) | TN | ĐS | TLN |
|---|---|---|---|
| Cộng, không loại câu nào (78 tự luận để M2) | 804 | 80 | 812 |

Theo chủ đề (TN/ĐS/TLN): đạo hàm 61/12/72 · dãy số 57/0/57 · đồ thị 23/0/0 · mũ-log 91/12/139 · ứng dụng đạo hàm 14/6/23 · HHKG quan hệ 81/16/104 · HHKG thể tích 43/0/48 · tròn xoay 55/0/64 · lượng giác 3/0/0 · nguyên hàm-tích phân 59/0/72 · Oxyz đường thẳng 61/0/0 · mặt cầu 4/4/4 · mặt phẳng 52/0/0 · vectơ 32/0/32 · PT-BPT 9/0/28 · thống kê 102/0/108 · xác suất 24/6/25 · ứng dụng tích phân 13/12/14 · XS có điều kiện 20/12/22.

## 7. Điểm vênh giữa KE-HOACH và mã
| # | Vênh | Đã xử lý trong story |
|---|---|---|
| V1 | A01 / B02 đòi "đủ hình", A03 chỉ loại câu thiếu tệp. App không phát tệp hình (`LegoViews.FIGURE_NOTICE`), 128 tệp nằm ở `materials/input-raw/` bị `.gitignore`, không có trong nhánh làm việc | L1 loại mọi câu cần hình (PO Q1) |
| V2 | B01 "đã nhận `exam_set_id`" đúng, nhưng bắt buộc rubric, chế độ chấm, chỉ có hạn nộp: không có giờ mở, số phút | B01 "Thêm" |
| V3 | F04 "công tắc không kéo theo nộp ảnh": giao bài và danh sách bài của em đang nằm sau `geo.s5.grading.enabled` | F04 |
| V4 | D02 "có sẵn `AnswerCompare`": dung sai 0,01, không đọc biểu thức theo `a`, chỉ lấy giá trị đầu, `12 cm3` thành 123, `12cm^3` thành 1.728 (đã tái hiện); trượt 25 / 55 ca. Đường `check_solutions` trượt 13 / 55 | D02 |
| V5 | B04(2)(3) "tự học, hỏi đáp AI không trả đáp án câu đang trong bài": câu của đề không phải `problem_version`, không có cách khớp chữ em tự gõ với câu trong đề | không khớp chữ: khoá cả đường theo lượt làm mở (B04, PO Q7) |
| V6 | A02 "có sẵn ma trận": chỉ cho ngân hàng (cần mức độ); thư viện chưa có đường lập đề, chưa có API liệt kê | A01, A02 "Thêm" |
| V7 | E01 "màn Kết quả lớp", E02 `/ket-qua`: viết cho bài luyện và bài nộp ảnh | E01, E02 "Thêm" |
| V8 | Ma trận `CK2-L11` (KE-HOACH DT-4 7 + 3) có tự luận, M1 chưa có | ẩn ở M1 |

## 8. Q1–Q10
Đã trả lời: `KE-HOACH.md` v1.01 mục 8. Nội dung đã đưa vào story và bảng luật ở trên.

## 9. Nghiệm thu và phạm vi bản 1 (PO, K-GEOEX7)
**Nhận cả 12 story.** Năm story trả lại ở v1.01 đã sửa đủ: A02 có ô kiểm đáp án AI và FC; B01 hết hai nghĩa, công bố sau hạn + 120 giây; B04 có MSG-DT-13 và đủ ca lách; D02 có đường sửa cả câu chấm sai; F04 có công tắc thư viện. Nhận story không có nghĩa làm hết ở bản 1.

**123 tiêu chí (tính tới v1.09): 102 "Bản 1", 21 "Để sau" (đều về Bản 2).** v1.09: PO nhận cả 21 tiêu chí của PO-98…PO-100 (BA viết ở v1.08) vào "Bản 1"; bảng dưới đã gồm. v1.05 thêm 9 tiêu chí bản 1: A01-FC2, A03-SC3, B02-SC5, SC6, SC7, D02-SC9, SC10, FC4, E02-SC5.

**v1.12: thêm 22 tiêu chí theo PO-141…143 (A02 16, A03 6), tổng 145: 124 "Bản 1", 21 "Để sau". PO nhận cả 22 tiêu chí vào "Bản 1" (PO-144, v1.13).**

| Story | Nghiệm thu | Bản 1 | Để sau |
|---|---|---|---|
| A01 | Nhận | SC1, SC2, SC3, SC4, FC1, FC2, SC5, SC6, FC3, FC4 | - |
| A02 | Nhận | SC3, SC4, SC5, FC1, FC2, SC6, SC7, SC8, SC9, SC10, SC11, SC12, FC5, FC6, FC7, FC8, FC9, FC10, FC11, FC12; SC13…SC23, FC13…FC17 | SC1, SC2, FC3, FC4 |
| A03 | Nhận | SC1, SC2, SC3, FC1, FC2; SC4, SC5, SC6, FC3, FC4, FC5 | - |
| B01 | Nhận | SC1, SC4, SC5, FC1 | SC2, SC3, FC2, FC3, FC4 |
| B02 | Nhận | SC1, SC2, SC3, SC4, SC5, SC6, SC7, FC1 | - |
| B03 | Nhận | SC1, SC2, SC3, SC4, SC5, FC1, FC2 | - |
| B04 | Nhận | SC1, SC2, SC3, SC4, SC5, SC6, SC7, FC1, FC2, FC3, FC4, FC5, FC6, FC7, FC8, FC9, FC10, FC11, FC12, FC13, FC14 | - |
| D01 | Nhận | SC1, SC2, SC3, SC4 | - |
| D02 | Nhận | SC1, SC2, SC3, SC6, SC8, SC9, SC10, FC1, FC3, FC4 | SC4, SC5, SC7, FC2 |
| E01 | Nhận | SC1, SC3, FC1 | SC2 |
| E02 | Nhận | SC1, SC2, SC5, FC1 | SC3, SC4, FC2 |
| F04 | Nhận | SC1, SC2, SC3, FC1, SC7, FC3 | SC4, SC5, SC6, FC2 |

| Tiêu chí để sau | Làm ở | Lý do |
|---|---|---|
| A02-SC1 | Bản 2 | Màn duyệt đã hiện đủ chữ, công thức, đáp án; màn "xem như em thấy" chưa cần để chạy vòng. |
| A02-SC2 | Bản 2 | Bỏ câu rồi chọn câu khác là đủ; nút đổi tự động cho câu thư viện là việc thêm. Nút "Thay câu" đang có cho ngân hàng (`/api/exams/{id}/replace`) giữ nguyên, ca cũ phải xanh. |
| A02-FC3 | Bản 2 | Đi cùng nút đổi câu; câu mới thêm tay vốn chưa đánh dấu nên A02-FC2 vẫn chặn. |
| A02-FC4 | Bản 2 | Bản 1 không cho sửa yêu cầu làm tròn (máy suy từ đề), nên không có ô để kiểm. |
| B01-SC2 | Bản 2 | Bản 1 không sửa bài đã giao; giao sai thì giao bài mới. |
| B01-SC3 | Bản 2 | Bản 1 không gia hạn, không chọn giờ công bố (luôn là hạn nộp + 2 phút). |
| B01-FC2 | Bản 2 | Bản 1 không có đường sửa bài đã giao nên chưa có gì để từ chối. |
| B01-FC3 | Bản 2 | Không có ô và không có tham số giờ công bố; máy chủ tự đặt. |
| B01-FC4 | Bản 2 | Đi cùng gia hạn. |
| D02-SC4 | Bản 2 | Nút "Chấp nhận cách viết" để bản 2, làm chung màn chấm tay. |
| D02-SC5 | Bản 2 | Như D02-SC4. |
| D02-SC7 | Bản 2 | Nút "Không chấp nhận" để bản 2 cùng D02-SC4. |
| D02-FC2 | Bản 2 | Chưa có API chấp nhận thì chưa có gì để chặn. |
| E01-SC2 | Bản 2 | Tỉ lệ đúng từng câu là thống kê, không cần để xem điểm. |
| E02-SC3 | Bản 2 | Rút công bố là đường sửa sai; bản mock chỉ chạy tài khoản thử. |
| E02-SC4 | Bản 2 | Đi cùng rút công bố. |
| E02-FC2 | Bản 2 | Đi cùng rút công bố. |
| F04-SC4 | Bản 2 | Bản 1 chỉ người trong đội dùng nên một công tắc là đủ; công tắc thư viện phải có trước khi người ngoài đội dùng. |
| F04-SC5 | Bản 2 | Như F04-SC4. |
| F04-SC6 | Bản 2 | Như F04-SC4. |
| F04-FC2 | Bản 2 | Như F04-SC4. |

**Thu hẹp (vẫn Bản 1):** A02-SC4 chỉ **hiện** đáp án, "Làm tròn", số chữ số; không sửa được (sửa: Bản 2). D02-SC3: máy chấm sai, thầy đổi bằng nút Đúng / Sai (D02-SC10); chấp nhận theo cách viết ở Bản 2.
**Thấy được ở bản 1 do cắt:** không sửa / gia hạn bài đã giao; không rút công bố; thầy cô chỉ chốt Đúng / Sai từng câu trả lời ngắn, từng em (không sửa điểm câu khác); đề ngân hàng chỉ có đáp án, không có lời giải; mỗi đề một kho; đáp án kho sai thì không chấm lại được; chỉ người trong đội dùng vì một công tắc bật cả thư viện. Tất cả phải đóng trước lớp thật.

## 10. Ai làm tiêu chí nào
Xem `KE-HOACH.md` mục 7 (v1.04): mỗi tiêu chí "Bản 1" nằm ở ít nhất một lát Dev; QC và Tester phủ mọi tiêu chí "Bản 1". Ma trận cũ của BA ở v1.02 (git).

## 11. Ba mặc định của BA: PO đã quyết (TẠM, anh ghi đè được)
| Mã | Điểm | Quyết | Lý do |
|---|---|---|---|
| Q-BA1 | Cùng đề giao hai lớp | Chỉ cảnh báo MSG-DT-16, vẫn giao được | chặn hẳn làm khó thầy cô dạy hai lớp; phải xem lại trước lớp thật |
| Q-BA2 | Bài luyện khi em đang làm | Khoá | cổng chung khoá sẵn, không tốn thêm; bài luyện cho gợi ý và lời giải |
| Q-BA3 | Khám phá hình / hình mẫu khi em đang làm | Khoá với học sinh | đo được độ dài, góc; chỉ khoá trong lúc làm bài, ngoài giờ đó phần dựng hình không đổi |

## 12. Truy vết PO → tiêu chí (v1.08)
| Ý | PO | Tiêu chí |
|---|---|---|
| Liệt kê, lọc thư viện; không trả đáp án | PO-93, PO-98 | A01-SC5, SC6, FC3, FC4 |
| Tạo đề nháp thư viện; "Số câu cần"; tổng ≠ 10 | PO-98 | A02-SC6, SC7, FC5, FC6, FC7 |
| Sửa đề nháp thư viện; giữ / mất dấu; đề đã duyệt từ chối | PO-99 | A02-SC8, SC9, FC5, FC6, FC7, FC8 |
| Đọc đề kèm đáp án, cờ AI, nguồn | PO-99, PO-100 | A02-SC10, FC12 |
| Đánh dấu / bỏ dấu đã kiểm | PO-100 | A02-SC11, FC11, FC12 |
| "Thay câu" bị từ chối trên đề thư viện | PO-100 | A02-FC10 (đề ngân hàng giữ nguyên: A02-SC12) |
| Công tắc tắt: chặn duyệt câu AI chưa kiểm; các đường mới trả 404 | PO-93, PO-100 | A02-FC9, F04-SC7, F04-FC3 |
| Khoá phiên bản đề nháp: số, thứ tự lỗi, không ghi đè | PO-141 | A02-SC13, SC14, SC15, FC13, FC14, FC15, FC16 |
| Web hỏi khi giỏ lệch bản máy chủ | PO-141, PO-143 | A02-SC16…SC22 |
| Chặn vai ở `/gv/*`, câu báo MSG-03 | PO-143 | A02-FC17, SC23 |
| Cờ `can_hinh`, một nguồn luật hình | PO-142 | A03-SC4, SC5, SC6, FC3, FC4, FC5 |
| Chữ trỏ tới hình | PO-151 | A03-FC6 |

Đếm mới ở v1.08: A01 4, A02 15, F04 2, tổng 21. Đếm mới ở v1.12: A02 16, A03 6, tổng 22.

## 13. Câu mở cho PO (v1.08), PO đã chốt (v1.09)
Giả định của PO, chủ đầu tư ghi đè được. DQ-12 chốt ở v1.13.
| DQ | Câu hỏi | Kết luận (PO) Mia | Ghi ở |
|---|---|---|---|
| DQ-8 | Chữ báo khi "Thay câu" trên đề thư viện, và khi sửa / đổi dấu đề đã duyệt | Theo mặc định: MSG-DT-41 (thay câu đề thư viện nháp), MSG-DT-42 (sửa / đổi dấu đề đã duyệt). Thêm MSG-DT-43 (đề ngân hàng gọi API sửa), 44 (đánh dấu câu đáp án tài liệu, 400), 45 (một câu gửi hai lần, 400). "Thay câu" trên đề đã duyệt giữ chữ đang có "Bộ đề đã duyệt, không thay câu được." | mục 1; chỉ là chữ, không có mã PO |
| DQ-9 | Thứ tự câu trong đề thư viện | Theo mặc định: một đáp án → đúng / sai → trả lời ngắn; trong loại theo thứ tự thầy thêm. Máy chủ xếp theo loại, giữ thứ tự danh sách gửi lên trong loại. Không có nút kéo đổi thứ tự ở bản 1. | PO-101 |
| DQ-10 | Sửa nháp: bản chép cũ hay chép lại | Theo mặc định: giữ bản chép cũ, vẫn lưu được; chỉ câu mới thêm kiểm "dùng được". Muốn lấy bản mới: bỏ câu, lưu, thêm lại (kiểm lại dấu). | PO-102 |
| DQ-11 | Giới hạn "điểm mỗi câu" | Theo mặc định: > 0, ≤ 10, tối đa 2 chữ số thập phân; sai thì 400 tại ô, MSG-DT-40. Chỉ kiểm loại có câu; web nhận dấu phẩy (`0,25`). | PO-103 |
| DQ-12 | Lưu bị 409 lệch số nhưng đọc lại thấy nội dung trùng giỏ: có tự gửi lại không | Không gửi lại, không hỏi; lấy `version` mới và báo đã lưu (máy chủ đã có đúng nội dung đó) | PO-144; A02-SC16 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.15 | 2026-12-31 | Mở rộng luật câu cần hình (PO-151): thêm vào L1 và tiêu chí A03-FC6 | (PO) Mia |
| v1.14 | 2026-12-31 | Thêm MSG-DT-51 ("Bỏ câu" bị lệch ở màn duyệt, PO-148); A02-FC5 ghi câu khi tên bài giao quá 120 (PO-149). "Bài có chấm" không áp PO-146 ở bản 1 (PO-150) | (PO) Mia |
| v1.13 | 2026-12-31 | Nhận 22 tiêu chí PO-141…143 vào Bản 1, chốt DQ-12 (PO-144, A02-SC16); số thư viện theo lần nạp kho (PO-145: A01-SC5, A03-SC1, mục 6); cách đếm tên (PO-146) và phút `15.0` (PO-147) ở A02-FC5 | (PO) Mia |
| v1.12 | 2026-12-31 | Tiêu chí cho PO-141…143: A02-SC13…SC23, FC13…FC17 (khoá `version`, giỏ lệch, chặn vai `/gv`); A03-SC4…SC6, FC3…FC5 (cờ `can_hinh`); thêm dòng MSG-03; sửa câu L1 ở A03; bảng phủ 145 tiêu chí; câu mở DQ-12 | (BA) Celine |
| v1.11 | 2026-12-31 | Thêm MSG-DT-48…50 (giỏ lệch bản máy chủ); lưu đề nháp kiểm `version` (PO-141), cờ `can_hinh` (PO-142), nhận 3 tự quyết của Hank (PO-143). Tiêu chí cho PO-141, PO-142 chưa viết (BA) | (PO) Mia |
| v1.10 | 2026-12-31 | Chốt V1…V9 của `TC-M1.md` mục 7 (PO-135…PO-140): MSG-DT-46, 47; bổ sung A02-SC8, SC9, FC5, FC7, FC8, FC12 | (PO) Mia |
| v1.09 | 2026-12-31 | PO nhận 21 tiêu chí v1.08 vào "Bản 1" (mục 9: 123 tiêu chí, 102 bản 1); chốt DQ-8…DQ-11 (PO-101…PO-103, MSG-DT-40…45); bổ sung chữ và mã lỗi vào A02-SC6, SC8, FC5, FC7, FC8, FC10, FC11 | (PO) Mia |
| v1.08 | 2026-12-31 | Tiêu chí cho API đề nháp thư viện (PO-93, PO-98…PO-100): A01-SC5, SC6, FC3, FC4; A02-SC6…SC12, FC5…FC12; F04-SC7, FC3; mục 12 truy vết, mục 13 câu mở DQ-8…DQ-11 | (BA) Celine |
| v1.07 | 2026-12-31 | Thêm MSG-DT-36…39; A02: thư viện chọn tay, đề nháp thư viện sửa được, bỏ dấu đã kiểm (PO-98…PO-100) | (PO) Mia |
| v1.06 | 2026-12-31 | Chốt chỗ vênh ca thử C1–C13 (PO-92…PO-96): số phút 1–300; bản 1 thư viện theo công tắc làm đề; A02-SC4 chỉ hiện; đơn vị; khoá AI khi bị gỡ lớp; hết giờ không còn nút Nộp; thêm MSG-DT-22…35; sửa chữ A01-SC3, B04-SC1, FC14, F04-FC1 | (PO) Mia |
| v1.05 | 2026-12-31 | Theo soát mã của Tech Lead: DT-8 (mỗi đề một kho), DT-9 (D02-SC9), DT-10 (chốt Đúng / Sai từng câu); danh sách bài của em, nộp kèm đáp án, đề ngân hàng không lời giải, lọc thư viện tính lúc nạp kho, bảng `quiz` riêng; 81 tiêu chí bản 1 | (PO) Mia |
| v1.04 | 2026-12-31 | Mục 9: nút "Thay câu" của ngân hàng giữ nguyên ở bản 1 | Jarvis |
| v1.03 | 2026-12-31 | Nhận 12 story; mục 9 cắt phạm vi bản 1 (72 làm, 21 để sau); B04 chuyển sang một cổng khoá chung; quyết Q-BA1–3; mục 10 trỏ về KE-HOACH | (PO) Mia |
| v1.02 | 2026-12-31 | Sửa A02, B01, B04, D02, F04 theo mục 9; đưa Q1–Q10 vào story và luật (BR-P1–P4, BR-K1–K2); bảng đường AI / lời giải; câu dùng được 2.194; SA-54, SA-55; ma trận việc | (BA) Celine |
| v1.01 | 2026-12-31 | Thêm mục 9 nghiệm thu PO: nhận 7, trả lại 5 | (PO) Mia |
| v1.00 | 2026-12-31 | Bản đầu: 12 story, luật chấm, 53 ca đáp số, trạng thái, đếm kho, 8 điểm vênh, 10 câu hỏi PO | (BA) Celine |
