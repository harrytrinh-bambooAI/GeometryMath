# SOL-ALL · Nhãn nguồn và báo sai từng phần của lời giải (quyết định PO)
Phiên bản: v1.01 · 2026-12-28 · (PO) Mia · thẻ K-GEOSOL4, K-GEOSOL69 · mọi quyết định của PO là TẠM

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

## 6. Quyết định bổ sung sau khi chạy trên dữ liệu thật (K-GEOSOL69, 28/12; mọi quyết định TẠM)
Số đo 28/12 19:1x trên `materials/input`: 3.466 bài = 2.356 toàn tài liệu + 38 trộn (cả 38 là AI làm trọn một số ý) + 1.072 toàn AI. Trong 2.394 bài có trang lời giải: 2.015 nhãn đã ghi đúng trang đó, 63 nhãn ghi trang khác, 316 nhãn không có trang. 4 bài có `first_final`.

### PO-99 · Dòng đầu khối: chỉ ghi trang lời giải khi nhãn chưa nói (tin cậy cao; thay câu chữ ở PO-86 và BR-S1-02)
| Trường hợp | Câu hiện |
|---|---|
| Nhãn đã có "trang N" trùng trang lời giải | "Từ tài liệu: <source_label>" |
| Nhãn chưa có trang | "Từ tài liệu: <source_label> · lời giải ở trang N" |
| Nhãn có trang khác trang lời giải | "Từ tài liệu: <source_label> · lời giải ở trang N" |
- Bài trộn thêm đuôi như cũ: " · có bước AI bổ sung". Toàn AI vẫn là "AI soạn". Chuỗi cũ giữ nguyên (không có trang).
- Lý do: hết lặp trang, và hai số khác nhau được nói rõ số nào là của lời giải.
- Dev FE: chỉ đổi hàm ghép dòng đầu khối (`app/web/src/features/s2e4/lego`): bỏ đuôi khi `source_label` khớp `trang\s*N(?!\d)` (không phân biệt hoa thường), còn lại nối " · lời giải ở trang N"; sửa spec e2e S1. Dev BE: không đổi.
- Ghi nhận, ngoài lượt này: nhãn nguồn là tên tệp không dấu cần đội dữ liệu viết lại (trái ý "không hiện tên tệp").

### PO-100 · Băng cảnh báo của bài trộn nêu đúng phần AI (tin cậy vừa; thay câu chữ của G1 cho bài trộn, giữ cách tính của G1)
- Câu hiện, bài nhiều ý: "Có phần AI soạn (ý d) — thầy cô kiểm lại các bước gắn thẻ \"AI soạn\"". Nhiều ý thì liệt kê "(ý b, d)".
- Câu hiện, bài một ý: "Có phần AI soạn — thầy cô kiểm lại các bước gắn thẻ \"AI soạn\"".
- Bài toàn AI giữ "Lời giải của AI — cần thầy cô kiểm lại". Vẫn màu cảnh báo.
- "x/3 thầy cô đã kiểm" và "Tôi đã kiểm, đúng" giữ như G1: tính cho cả lời giải. Các câu "đã được N thầy cô kiểm" và "Có thầy cô báo sai" không đổi và vẫn thay băng này như hiện nay.
- Lý do: câu cũ làm thầy cô tưởng các ý lấy từ tài liệu cũng do AI viết.
- Dev FE: tại `logic.ts` (nhánh `source === 'ai'`), khi lời giải chia bước có cả `source` và `ai` thì dùng câu mới, lấy tên ý có bước hoặc kết quả `ai` từ `parts`; thêm spec e2e bài trộn. Dev BE: không đổi (`solutionSource` vẫn là `ai`).

### PO-101 · Lượt kiểm trên bản một khối không chuyển sang bản chia bước (tin cậy vừa; cần chủ sản phẩm xem)
- Câu hiện trên bản mới: "0/3 thầy cô đã kiểm" (bài toàn tài liệu: "Lời giải theo đề gốc"). Không thêm thông báo.
- Áp đúng luật 26/12 07:45: bản mới đếm lại từ 0, không mang cảnh báo cũ. Lịch sử lượt kiểm giữ trong kho.
- Lý do: chưa có người dùng ngoài đội, và viết việc chuyển lượt kiểm tốn hơn giá trị giữ được.
- Dev BE: không viết chuyển đổi. Trước khi nạp bản chia bước lên môi trường có lượt kiểm, chạy một truy vấn chỉ đọc liệt kê các lượt `sai` (mã bài) trong `lego_solution_check` và giao đội dữ liệu, vì tách bước không sửa được chỗ sai và cảnh báo cũ sẽ tắt. Dev FE: không đổi.
- Phương án còn lại nếu chủ sản phẩm muốn giữ: chuyển lượt kiểm sang `versionKey` mới khi chữ ghép lại trùng khớp (bỏ khác biệt khoảng trắng).

### PO-102 · `first_final`: không được báo "khớp" như thể AI tự làm ra (tin cậy vừa; trả lời Q2, thay phần `first_final` của G6)
- Câu hiện ở dòng so khớp (S2): "AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem". Thay cho "Khớp đáp án của đề", màu cảnh báo. Nếu vẫn lệch thì dùng câu lệch của PO-87.
- Không hiện giá trị `first_final` (AC-SOL-S1-05 giữ nguyên). S1 không đổi.
- Lý do: khớp sau khi đã xem đáp án không phải là bằng chứng đúng, mà thầy cô là người quyết cuối.
- Dev BE (S2): trả một cờ có/không cho FE, không trả giá trị. Dev FE (S2): thêm câu này. Hiện 4 bài.

### PO-103 · Duyệt G2 và G3 (tin cậy vừa; trả lời Q3, cho story S3)
- G2 duyệt: đích `all` chỉ cho bài còn chuỗi cũ, chữ hiện "Lời giải sai"; `s0` cho thiếu bước đầu, chữ hiện "Thiếu bước".
- G3 duyệt: rút báo không gỡ cảnh báo cả bài. Khi cảnh báo còn, hiện "Đã rút báo. Cảnh báo của bài vẫn giữ đến khi đủ 3 lượt thầy cô kiểm đúng."
- Lý do: giữ luật 26/12 07:45 và không để người rút tưởng nút bị lỗi.
- Dev BE: theo BR-S3-08 như BA viết. Dev FE (S3): thêm câu sau khi rút.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-28 | Thêm PO-99…PO-103: dòng đầu khối, băng bài trộn, lượt kiểm cũ, `first_final`, duyệt G2 / G3 (K-GEOSOL69) | (PO) Mia |
| v1.00 | 2026-12-28 | Tạo: hiện trạng app, PO-86…PO-91, 6 story sơ bộ, 1 câu cho Harry | (PO) Mia |
