# SOL-ALL · Nhãn nguồn và báo sai từng phần của lời giải (quyết định PO)
Phiên bản: v1.00 · 2026-12-28 · (PO) Mia · thẻ K-GEOSOL4 · mọi quyết định của PO là TẠM

Yêu cầu gốc (Harry 28/12 09:43): người dùng nhận ra từng bước và kết quả là từ tài liệu hay do AI, và báo sai được từng phần; áp cho mọi nguồn bài tập.

## 1. Hiện trạng app
Đường dẫn gốc: `S` = `app/server/src/main/java/vn/geo/server/content/internal/lego/service`, `W` = `app/web/src/features/s2e4/lego`.

**(a) Nạp kho**
- Lệnh `make lego-import` (`app/Makefile:66`) đọc `materials/input`, chỉ các lô có `final/` (`S/LegoImportService.java:67`, `:119`).
- Lời giải là MỘT chuỗi: `items.solution`, ghi đè bằng `solfix/` (`S/LegoImportService.java:131`, `:190`). Thư mục `solutions/` chưa được đọc.
- Nhãn nguồn là một giá trị cho cả bài, lấy từ `final`, không từ lời giải (`S/LegoImportService.java:205`).
- Đối chiếu 28/12 10:00: 104 bài có lời giải chép ở `solutions/source/` đang được `final` ghi là `ai`. Giữ cách cũ thì nhãn sai.
- `final` có 3.057 bài, kho đề có 3.466: bài chưa chốt nhãn không vào app.

**(b) Lưu và hiện lời giải**
- Bài `nguon` hiện chuỗi trong kho; bài `ai` bỏ qua chuỗi đó, dùng bản AI sinh lúc giáo viên bấm tạo (`S/LegoSolutionService.java:198`, `:297`).
- Màn hiện một khối, một nhãn: "Lời giải theo đề gốc" / "Lời giải của AI — cần thầy cô kiểm lại" / "đã được N thầy cô kiểm" / "Có thầy cô báo sai" (`W/logic.ts:139-145`, `W/ItemPanel.tsx:116`).
- Kho bài chỉ giáo viên xem được (`S/LegoSolutionService.java:166`). Học sinh xem lời giải đã giao ở tab "Lời giải" (`app/web/src/features/e4/SolutionTab.tsx:22-27`).

**(c) Báo sai**
- Chỉ cả bài, chỉ hai giá trị đúng / sai, mỗi người một lượt mỗi bản (`app/server/src/main/resources/db/migration/V883__lego_save_check.sql:37`). Không có bước, loại lỗi, ghi chú.
- Lời giải theo đề gốc KHÔNG có nút báo sai (`W/logic.ts:163-167`, `W/ItemPanel.tsx:131`).
- Chỉ giáo viên (`S/LegoSolutionService.java:320`). "Sửa lời giải" còn là "Sắp có" (`W/ItemPanel.tsx:145`).
- Độ phủ (REPORT.md 28/12 09:59, đang tăng): 74 bài có bước nguồn · 20 bước AI · 2.168 chỉ có chuỗi cũ · 1.204 chưa có gì.

## 2. Quyết định PO
### PO-86 · Nhãn nguồn (tin cậy cao)
| Chỗ | Chữ hiển thị |
|---|---|
| Mỗi bước | thẻ chữ "Từ tài liệu" hoặc "AI soạn" (không chỉ dùng màu) |
| Kết quả từng ý | thẻ cùng hai giá trị trên |
| Đầu khối, toàn bước nguồn | "Từ tài liệu: <tên nguồn của đề>, trang N" |
| Đầu khối, toàn bước AI | "AI soạn" |
| Đầu khối, trộn | "Từ tài liệu: <tên>, trang N · có bước AI bổ sung" |
- Tên nguồn là `source_label`, không hiện đường dẫn tệp; trang là `by.page`.
- Nhãn nguồn và trạng thái kiểm là HAI thứ: bước AI đã được thầy cô kiểm vẫn ghi "AI soạn". Các câu trạng thái hiện có giữ nguyên.
- `origin` trong lời giải có cấu trúc thắng `solution_source` của `final`.
- Bài chỉ có chuỗi cũ: một khối không chia bước, nhãn theo giá trị hiện có, báo sai được cả khối, kết quả, đề. Không tự tách bước.
- Lý do: Harry cần "nhận diện được từng phần"; nguồn là sự thật về xuất xứ, không đổi theo số người kiểm.

### PO-87 · So khớp đáp án, hiện theo từng ý (tin cậy vừa)
| Tình huống | Chữ | Màu / hành vi |
|---|---|---|
| Khớp | "Khớp đáp án của đề" | trung tính, KHÔNG phải "đã kiểm" |
| Lệch, bước AI | "AI ra khác đáp án của đề — cần thầy cô xem" | cảnh báo; hiện cả hai đáp án; không tô xanh |
| Lệch, lời giải nguồn | "Lời giải và đáp án trong tài liệu không khớp nhau" | như trên |
| Đề không có đáp án | "Đề không có đáp án để so" | trung tính |
| Tự luận, không so được, lời giải sinh lúc bấm | "Chưa so bằng máy" | trung tính |
| `de-thieu-du-kien`, `can-hinh`, `khong-giai-duoc` | nêu lý do bằng lời thường | không hiện kết quả như đáp số |
- Hệ thống tự tính trạng thái (cùng luật với `check_solutions.py`), không lấy lời AI tự khai.
- "Lệch" không chặn thầy cô chốt đề.
- Lý do: máy khớp không chứng minh các bước đúng.

### PO-88 · Chọn lời giải khi có nhiều bản (tin cậy cao)
- Thứ tự: (1) bản thầy cô đã sửa · (2) tài liệu · (3) AI soạn sẵn · (4) chuỗi cũ theo luật hiện tại · (5) AI sinh lúc bấm.
- Mỗi bài hiện MỘT lời giải. Đã có lời giải tài liệu đầy đủ thì bản AI không hiện (đợt 1 không có "xem cách khác").
- Nguồn chỉ giải một phần: ghép theo ý, ý / bước AI bổ sung mang thẻ "AI soạn".
- Lý do: tài liệu gốc đáng tin hơn; hai bản cạnh nhau làm loãng việc kiểm và đếm 3 lượt.

### PO-89 · Ai báo, báo gì, địa chỉ (tin cậy vừa)
- Giáo viên: báo được trên MỌI lời giải, kể cả lời giải theo đề gốc (bỏ việc ẩn nút ở `W/logic.ts:167`).
- Học sinh: báo được ở lời giải mình đã được mở; báo chỉ đến thầy cô của lớp, không tự bật cảnh báo chung. Thầy cô xác nhận thì thành một lượt báo của thầy cô.
| Loại | Gắn vào | Địa chỉ | Tính là "báo sai" |
|---|---|---|---|
| Bước sai | một bước | `<id>#<ý>/<sid>` | có |
| Bước thừa hoặc dài | một bước | `<id>#<ý>/<sid>` | không, là góp ý |
| Thiếu bước | sau một bước | `<id>#<ý>/<sid>` | không, là góp ý |
| Kết quả sai | kết quả của ý | `<id>#<ý>/result` | có |
| Đề sai | cả bài | `<id>` | có (cảnh báo đề) |
- Bài một ý: `<ý>` để trống (`<id>#/s2`), đúng README v1.01.
- Mỗi báo lưu kèm bản lời giải đang xem (sửa chữ là bản mới, `sid` cũ không được hiểu nhầm sang bản mới).
- Ghi chú tự do không bắt buộc, tối đa 500 ký tự. Một người một báo cho mỗi địa chỉ và bản, bấm lại là sửa hoặc rút.
- Không hiện tên người báo cho người khác.

### PO-90 · Báo một phần ảnh hưởng cả bài (tin cậy cao; nối luật 26/12 07:45, không đảo)
- Bước sai hoặc kết quả sai: bản lời giải của bài nhận cảnh báo "Có thầy cô báo sai" như hiện nay; bước / kết quả bị báo có thêm dấu "bị báo sai".
- Gỡ cảnh báo: đúng luật 26/12 (bản mới đếm lại từ 0; hoặc đủ ngưỡng tạm 3 lượt "đã kiểm, đúng" sau lần báo gần nhất). Gỡ thì dấu ở bước cũng gỡ; lịch sử giữ lại.
- "Đã kiểm, đúng" vẫn tính cho cả lời giải, không đếm theo từng bước.
- Góp ý (thừa, dài, thiếu): không bật cảnh báo, không xoá bộ đếm; chỉ vào danh sách sửa.
- Đề sai: cảnh báo "Đề đang bị báo sai" gắn với chữ đề, đổi lời giải không làm mất; đề được sửa thì bản đề mới sạch.

### PO-91 · Thầy cô sửa (tin cậy vừa)
- Bước được sửa hoặc thêm: nhãn "Thầy cô sửa". Bước không đụng giữ nhãn cũ. Kết quả đổi: "Thầy cô sửa", so khớp lại.
- Bản sửa là bản mới: đếm từ 0, không mang cảnh báo cũ. Không ghi đè tệp nguồn.
- Bản sửa thuộc đề đã lưu của thầy cô đó, không thay bản dùng chung của kho. Muốn sửa bản chung: người làm dữ liệu sửa từ danh sách báo sai.

## 3. Phạm vi
| IN đợt này | OUT | Người dùng thấy gì với mục OUT |
|---|---|---|
| Nhãn từng bước và kết quả, so khớp, báo sai từng phần, danh sách sửa | Hiện song song bản AI và bản tài liệu | chỉ một lời giải |
| Giáo viên sửa bước (sau cùng) | Tự sửa lời giải chung theo báo cáo | cảnh báo giữ đến khi có bản mới hoặc đủ lượt kiểm |
| Học sinh báo cho thầy cô | Thông báo tức thời / email khi có báo | thầy cô thấy khi mở bài hoặc danh sách |

Đo sau phát hành (đọc từ kho và bảng báo sai):
| Chỉ số | Hiện tại | Tối thiểu | Đích | Story đo |
|---|---|---|---|---|
| Bước có thẻ nguồn / tổng bước đã nạp | 0 % | 100 % | 100 % | S1 |
| Bài có lời giải chia bước trong app | 0 / 3.057 | toàn bộ tệp qua `check_solutions.py` của bài đã chốt nhãn | 3.057 | S1 |
| Báo sai có địa chỉ bước / kết quả / đề | 0 % | 100 % | 100 % | S3 |

## 4. Story sơ bộ (thứ tự ưu tiên; "refine in BA")
### SOL-S1 · Thấy nguồn của từng bước · High
- Ai / muốn / để: giáo viên · xem lời giải chia bước, thẻ nguồn ở từng bước và kết quả · biết phần nào cần kiểm kỹ.
- Thành công: mở bài có cả bước `source` và `ai` thì mỗi bước, mỗi kết quả hiện đúng thẻ theo dữ liệu, đầu khối nêu tên tài liệu và trang.
- Thất bại: tệp lời giải sai định dạng hoặc `id` không có trong kho thì dòng đó không nạp, lệnh nạp báo rõ; bài giữ lời giải cũ, không bao giờ hiện bước không nhãn như bước tài liệu.
- Phụ thuộc: `solutions/{source,ai}/*.jsonl`, `final/`, `source_label`.

### SOL-S2 · Biết kết quả có khớp đáp án đề · High
- Ai / muốn / để: giáo viên · thấy trạng thái so khớp theo từng ý · không tin nhầm đáp số AI.
- Thành công: ý lệch hiện cả hai đáp án và chữ cảnh báo của PO-87; ý khớp hiện "Khớp đáp án của đề" mà không tô "đã kiểm".
- Thất bại: đề không có đáp án hoặc không chuẩn hoá được thì hiện đúng câu trung tính, không hiện "Khớp".
- Phụ thuộc: S1; `answer` trong items; quy tắc của `check_solutions.py`.

### SOL-S3 · Báo sai đúng chỗ · High
- Ai / muốn / để: giáo viên · báo bước sai, thừa, thiếu, kết quả sai hoặc đề sai · người sau được cảnh báo và người làm dữ liệu biết sửa đâu.
- Thành công: báo "bước sai" ở bước 3 thì bước 3 có dấu, bài có cảnh báo, tải lại vẫn còn; báo được cả trên lời giải theo đề gốc.
- Thất bại: gửi không được thì báo lỗi, giữ nguyên loại và ghi chú đã gõ; góp ý "bước dài" không bật cảnh báo và không xoá bộ đếm.
- Phụ thuộc: S1 (`sid` cố định, mã bản lời giải).

### SOL-S4 · Danh sách phần bị báo để sửa · Medium
- Ai / muốn / để: người làm dữ liệu (đội BA/QC, không phải màn mới cho giáo viên) · xuất danh sách địa chỉ, loại, ghi chú, số lượt, bản · sửa đúng chỗ.
- Thành công: một lệnh xuất ra mỗi báo một dòng với địa chỉ `<id>#<ý>/<sid>`, không có thông tin định danh người báo.
- Thất bại: chưa có báo nào thì ra danh sách rỗng, không lỗi; báo của bản cũ được đánh dấu "bản cũ", không trộn vào bản hiện hành.
- Phụ thuộc: S3.

### SOL-S5 · Học sinh thấy nguồn và báo cho thầy cô · Medium
- Ai / muốn / để: học sinh · thấy thẻ nguồn ở lời giải đã được mở và báo chỗ sai / khó hiểu · thầy cô xem lại.
- Thành công: học sinh báo bước 2 thì thầy cô của lớp thấy đúng bước đó và xác nhận hoặc bỏ qua.
- Thất bại: lời giải còn khoá thì không có bước, nhãn hay nút báo; báo của học sinh không tự làm người khác thấy cảnh báo.
- Phụ thuộc: S1, S3; lời giải giao cho lớp phải giữ được `origin` từng bước khi chốt đề.

### SOL-S6 · Thầy cô sửa bước · Low
- Ai / muốn / để: giáo viên · sửa hoặc thêm bước ngay trên lời giải · dùng được bản đúng cho lớp.
- Thành công: sửa một bước thì chỉ bước đó đổi nhãn "Thầy cô sửa", bộ đếm về 0.
- Thất bại: lưu lỗi thì giữ bản đang gõ, bản cũ và nhãn cũ không đổi.
- Phụ thuộc: S1; chức năng "Sửa lời giải" (hiện "Sắp có").

Thứ tự: S1 → S2 → S3 → S4 → S5 → S6. S2, S3 làm song song được sau S1.

## 5. Câu chỉ Harry trả lời được
1. Lời giải chép nguyên văn từ tài liệu của bên khác (kèm tên tài liệu, trang) có được cho người dùng ngoài đội xem khi phát hành không? Cần anh xem: nội dung và quyền sử dụng (liên quan H-07 về nguồn tải). Cần anh trả lời: "được" hoặc "chỉ dùng nội bộ". Mặc định đang dùng: hiện đầy đủ ở bản dev / nội bộ; rà lại trước khi mở cho người ngoài.

Ngưỡng số giáo viên kiểm: đã có thẻ H-03, đang dùng 3, không hỏi lại.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo: hiện trạng app, PO-86…PO-91, 6 story sơ bộ, 1 câu cho Harry | (PO) Mia |
