# SOL-ALL · Nhãn nguồn và báo sai từng phần của lời giải (quyết định PO)
Phiên bản: v1.05 · 2026-12-28 · (PO) Mia · thẻ K-GEOSOL4, K-GEOSOL69, K-GEOSOL89, K-GEOSOL102 · mọi quyết định của PO là TẠM, trừ phần ghi "Harry quyết"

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

### PO-101 · Lượt kiểm và cảnh báo CHUYỂN sang bản chia bước khi chữ trùng — Harry quyết 28/12 22:29 ("có chia bước"; thẻ H-13) · thay bản TẠM "không chuyển"
- Câu hiện trên màn: không có câu mới. Bản chia bước hiện đúng các câu đang có theo lượt đã chuyển: "x/3 thầy cô đã kiểm", "đã được N thầy cô kiểm", "Có thầy cô báo sai".
- **"Chữ trùng" (tin cậy vừa):** cùng chữ đề, và chữ mọi bước của bản chia bước ghép theo thứ tự (đúng hàm ghép đang dùng: tiền tố "a) " ở bước đầu mỗi ý) bằng chữ của bản một khối mà thầy cô đã kiểm, sau khi gộp mọi khoảng trắng và xuống dòng thành một dấu cách. Bước mang thẻ nào cũng được ghép. Thẻ nguồn, mã bước, tên nguồn, trang và cờ không tính. Dòng kết quả không nằm trong chữ ghép; nhưng nếu có kết quả "AI soạn" thì đó là chữ mới thầy cô chưa thấy, tính là KHÔNG trùng.
- **Trùng thì chuyển tất cả:** lượt đúng, lượt sai, cảnh báo "Có thầy cô báo sai", bộ đếm x/3 và lựa chọn đúng / sai đã bấm của từng người. Giữ nguyên thời điểm bấm, để luật 26/12 07:45 (3 lượt đúng SAU lần báo sai mới gỡ) vẫn đúng.
- **Không trùng (chèn bước AI, sửa chữ, thêm kết quả AI) (tin cậy vừa; PO quyết, ngoài câu trả lời của Harry):**
  - Lượt đúng KHÔNG chuyển, bộ đếm về 0/3.
  - Cảnh báo đang bật trên bản một khối CỦA TÀI LIỆU thì VẪN chuyển, chỉ ở lần chia bước đầu tiên của bài. Gỡ bằng 3 lượt đúng như thường. Cảnh báo đã gỡ thì không chuyển.
  - Bản cũ là lời giải AI sinh lúc bấm: bản chia bước là lời giải soạn lại, đếm từ 0, không mang cảnh báo (luật 26/12).
- Lý do: tách bước hoặc chèn bước AI không phải là sửa chỗ bị báo sai. Giữ nhầm cảnh báo chỉ tốn 3 lượt kiểm; mất nhầm cảnh báo thì thầy cô có thể dạy lời giải sai.
- Dev BE:
  - Chuyển trong lúc nạp kho (`make lego-import`), trên MỌI bài có lời giải chia bước, không chỉ dòng vừa đổi (môi trường dev đã nạp bản chia bước mà chưa chuyển).
  - Chép sang `versionKey` mới, không xoá lượt cũ. Chạy lại không nhân đôi, không ghi đè lượt người đó đã bấm trên bản mới. Lượt chỉ mang cảnh báo không được tính vào "đã kiểm, đúng".
  - "Lần chia bước đầu tiên" chỉ xảy ra một lần cho mỗi bài; lần nạp sau theo PO-104.
  - Báo cáo nạp in ba số: bài chuyển trọn, bài chỉ chuyển cảnh báo, bài có lượt cũ không chuyển (kèm mã bài). Thay việc chạy truy vấn liệt kê lượt "sai" của bản TẠM cũ.
- Dev FE: không đổi.
- Chưa đo: bao nhiêu bài có chữ ghép trùng chuỗi cũ. Số đó lấy từ báo cáo nạp.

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

## 7. Quyết định theo soát code và câu trả lời của Harry (K-GEOSOL89, 28/12; TẠM)
### PO-104 · Kho nạp lời giải mới: bản đã lưu và bản nháp giữ nguyên cảnh báo và lượt kiểm (lỗi soát code CR-S1-01; tin cậy cao)
- Câu hiện: không đổi. Bản đã lưu / nháp hiện y như trước lần nạp.
- Luật: **lượt kiểm đi theo chữ lời giải thầy cô đang xem, không đi theo dòng đang nằm trong kho.**
  - Bản đã lưu / nháp còn giữ chữ cũ: cảnh báo "Có thầy cô báo sai", x/3, "đã được N thầy cô kiểm" và lựa chọn của từng người giữ nguyên qua mọi lần nạp. Bấm đúng / sai sau đó vẫn ghi vào đúng bản chữ cũ ấy.
  - Bài trong kho, chữ mới TRÙNG (chữ ghép các bước theo PO-101 và từng kết quả cùng giá trị, chữ, nhãn): kho và bản đã lưu dùng chung lượt kiểm và cảnh báo, kể cả khi mã bước, trang hay nhãn bước đổi.
  - Bài trong kho, chữ mới KHÔNG trùng (kể cả chỉ đổi kết quả): đây là bản mới, đếm từ 0, không mang cảnh báo cũ (luật 26/12 07:45, không đảo). Ngoại lệ duy nhất là lần chia bước đầu tiên ở PO-101. Lượt bấm trên bản cũ sau đó không lan sang bản mới.
- Lý do: thầy cô đang dùng đúng chữ bị báo sai thì không được mất cảnh báo chỉ vì người khác sửa kho.
- Dev BE: không tra khoá lượt kiểm của một bản đã lưu / nháp qua `text_key` của dòng đang lưu (dòng này bị ghi đè khi nạp); giữ khoá theo bản hoặc giữ lịch sử khoá, cách làm do Dev BE chọn. Thêm ca kiểm: báo sai → nạp bản đổi một bước → bản nháp vẫn còn cảnh báo, bài kho đếm từ 0.
- Dev FE: không đổi.
- OUT: báo cho bản đã lưu biết kho đã có lời giải mới. Người dùng thấy: bản đã lưu giữ chữ cũ.

### PO-105 · "Dùng bài" không tạo phiên bản trùng (lỗi soát code CR-S1-05; tin cậy cao)
- Câu hiện: không đổi.
- Luật: chữ lời giải hiện hành của bài (bỏ khác biệt khoảng trắng) đã có ở một phiên bản trong sổ thì trỏ lại phiên bản mới nhất có chữ đó; chưa có mới thêm một phiên bản. Bấm nhiều lần liên tiếp chỉ thêm tối đa một. Phiên bản thầy cô đã sửa không bị ghi đè; phiên bản trùng đã lỡ tạo thì để nguyên.
- Lý do: sổ chỉ nên ghi thay đổi thật; lượt kiểm gắn theo chữ nên dùng lại không sai nhãn.
- Dev BE: sửa phép so ở `LegoSessionService.use` (hiện chỉ so với phiên bản 1). Ca kiểm: nạp lời giải mới rồi "Dùng bài" ba lần thì sổ có đúng v1, v2. Dev FE: không đổi.

### PO-106 · S2 (so khớp đáp án và dòng cảnh báo) — Harry duyệt 28/12 22:29 ("làm cảnh báo"; thẻ H-11); S3 chưa duyệt
- Câu chữ: S2 làm đúng SOL-STORIES v1.00 (bảng trạng thái, BR-S2-01…05), không đổi câu nào.
- Bổ sung vì SOL-STORIES v1.00 viết trước PO-102 (mục G6 và Q2 của tệp đó đang ghi "không hiện"): **PO-102 thắng**. Bài có `first_final` khác `final` mà so ra "khớp" thì hiện "AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem". Bài nhiều ý: chỉ ở ý đã đổi; không tách được theo ý thì ở mọi ý "khớp" của bài. Giá trị `first_final` vẫn không hiện.
- Dòng cờ ở BR-S2-04 dùng màu cảnh báo, hiện một lần cho cả bài, đứng cạnh trạng thái so khớp và không thay nó (bài "Khớp" vẫn có thể kèm "Nghi đáp án của đề sai"). Số bài mang cờ hiện nay: 42 nghi đáp án của đề sai, 21 đề tự mâu thuẫn, 15 nhiều đáp án, 7 thiếu dữ kiện, 3 tuỳ làm tròn (cờ thiếu dữ kiện theo BR-S2-03).
- Lý do: câu đã duyệt đủ dùng; chỉ lấp chỗ story còn thiếu để Dev không phải hỏi.
- Dev BE: như story, thêm cờ có / không của PO-102. Dev FE: như story, thêm câu PO-102 và màu dòng cờ. Tin cậy vừa.

### PO-107 · Bài đã đổi đáp án theo tính lại: nói rõ đáp án in, không gọi là "đáp án của đề" (tin cậy vừa; theo mặc định (a) của thẻ H-12 mục 1, chủ sản phẩm chưa trả lời; sửa PO-106 cho các bài này)
- Bài thuộc diện này: bài trong kho mà đáp án đang dùng khác đáp án in trong tài liệu do tính lại (PO-92, PO-95). Xét theo bản ghi đáp án in dưới đây, KHÔNG theo cờ `nghi-dap-an-nguon-sai` (có bài đã đổi mà không mang cờ).
| Chỗ | Câu hiện |
|---|---|
| Ý đã đổi đáp án, so ra khớp | "Khớp đáp án tính lại" (trung tính) thay "Khớp đáp án của đề" |
| Ý đã đổi đáp án, so ra lệch | câu lệch giữ nguyên, nhãn "Đề:" đổi thành "Tính lại:" (hiện nay không có ca nào) |
| Ý không đổi trong cùng bài | như cũ |
| Dòng cảnh báo của bài | "Đáp án in trong tài liệu: <đáp án in>. Đang dùng đáp án tính lại — thầy cô kiểm lại." thay dòng "Nghi đáp án của đề sai" |
- Dòng cảnh báo hiện một lần, màu cảnh báo, kể cả khi ý đó "Chưa so bằng máy". Câu PO-102 (AI đổi đáp án sau khi xem) vẫn thắng ở dòng trạng thái.
- Bài mang cờ nghi mà vẫn giữ đáp án in: giữ nguyên "Nghi đáp án của đề sai", vì đáp án đang hiện đúng là đáp án bị nghi.
- Nguồn "đáp án in" (việc dữ liệu cho BA, giao cùng đợt S2): tệp mới `artifacts/GEO/materials/input/solfix/ANSWER-PRINTED.jsonl`, mỗi bài một dòng `{"id": "...", "printed": "a) Đúng, b) Sai, ...", "parts": ["b"]}`. `printed` là đáp án in viết đọc được (không viết tắt ĐSSĐ); `parts` là các ý đã đổi, bài một ý để `[""]`. BA lấy từ dòng `field: note` của `solfix/REVIEW-PO92.jsonl` (29 bài), đọc tay từng dòng; bài nguồn không in đáp án thì không ghi. BA soát thêm các bài mang cờ còn lại xem có bài nào đã đổi đáp án ở sổ soát khác.
- Dev BE: nạp tệp này trong `make lego-import`, trả đáp án in (cả bài) và cờ "đã đổi" theo từng ý. Không tự đọc chữ tự do ở dòng `note`. Dòng sai định dạng hoặc `id` lạ thì báo trong báo cáo nạp. Ca kiểm: `lop11-056` chỉ ý b đổi câu; một bài mang cờ không có bản ghi giữ câu cũ.
- Dev FE: thêm câu "Khớp đáp án tính lại", dòng đáp án in và nhãn "Tính lại:"; chữ công thức trong đáp án in dựng như đáp án.
- Lý do: "khớp đáp án của đề" với đáp án đã sửa không phải so độc lập, và dòng "nghi sai" khiến thầy cô tưởng đáp án đang hiện bị nghi.
- OUT: bản đã lưu, bản nháp và màn học sinh không có dòng này; người dùng thấy đáp án như hiện nay.

### PO-108 · Bài mang cờ chặn đáp số mà đề có đáp án: giữ ô, đổi nhãn (lỗi Tester BUG-S2-01; tin cậy vừa)
- Ba cờ chặn: đề thiếu dữ kiện, đề cần hình vẽ, chưa giải được.
- Câu hiện ở ô trên khối lời giải: "Đáp án in của đề (chưa có lời giải xác nhận): <đáp án>". Thay "Đáp số:" và "Đáp số (máy chưa kiểm):". Màu cảnh báo, không thêm câu nào khác.
- Luật: áp cho mọi bài trong kho có một trong ba cờ và có đáp án đề. Nếu bài có bản ghi đáp án in của PO-107 (đáp án đã đổi) thì nhãn là "Đáp án tính lại (chưa có lời giải xác nhận):". Dòng lý do ở từng ý giữ nguyên; BR-S2-03 và AC-SOL-S2-05 nói về kết quả của lời giải, không phải đáp án của đề.
- Lý do: đề thật có in đáp án, và thiếu dữ kiện có thể do bản gõ thiếu; thầy cô cần đáp án để đối chiếu, nhưng không được tưởng đó là đáp số đã giải ra.
- Dev FE: đổi nhãn ở `ItemPanel.tsx` theo cờ đang có trong dữ liệu bài; thêm ca kiểm `oxd3-6`. Dev BE: không đổi. Việc dữ liệu (BA): đối chiếu đề `oxd3-6` với ảnh trang in xem có gõ thiếu không.
- OUT: màn lưu đề và bản nháp giữ nhãn cũ.

### PO-109 · "Kho của tôi" và "Soát lời giải" chưa hiện cảnh báo báo sai: NGOÀI phạm vi đợt này, ghi nợ (lỗi Tester BUG-S2-02; tin cậy vừa)
- Quyết định: chọn (b). Đợt này không đổi hai màn đó, kể cả nút "Duyệt lời giải này". Dev FE, Dev BE: không làm gì.
- Căn cứ: hai màn này chưa từng hiện cảnh báo (trong mã web chỉ màn Soạn đề có chữ "báo sai"), nên đây không phải lỗi do S2 hay do chuyển lượt kiểm. Câu "bản đã lưu giữ nguyên cảnh báo" ở PO-104 được hiểu là: nơi nào trước đây hiện cảnh báo thì vẫn hiện.
- Người dùng thấy: ở hai màn đó vẫn chỉ có "Cần xem lại", "AI soạn"; thầy cô vẫn duyệt được lời giải đang bị báo sai.
- Nợ, ưu tiên High, cho story thư viện: hai màn hiện "Có thầy cô báo sai"; trước khi duyệt thì nhắc, không khoá nút. Đây là rủi ro an toàn còn mở, cần làm trước khi mở cho người ngoài đội.

## 8. Quyết định cho yêu cầu mới của Harry (K-GEOSOL102, 28/12; TẠM)
### PO-110 · Tag lớp 10 / 11 / 12 cho từng bài (tin cậy vừa)
- Gắn theo **nội dung câu đang hỏi, chương trình 2018**, không theo tên nguồn, tên lô hay loại đề. Kiến thức dùng kèm của lớp dưới không tính (bài toạ độ Oxyz có dùng khoảng cách vẫn chỉ là lớp 12).
| Nội dung đang hỏi | Lớp | Thẻ trên màn |
|---|---|---|
| Quan hệ song song, vuông góc; góc; khoảng cách; thể tích chóp, lăng trụ, chóp cụt | 11 | "Lớp 11" |
| Vectơ trong không gian; toạ độ Oxyz (kể cả phương trình mặt cầu) | 12 | "Lớp 12" |
| Khối nón, trụ, cầu; mặt cầu ngoại tiếp / nội tiếp (không dùng toạ độ) | 12 | "Lớp 12 · chương trình cũ" |
| Bài có cả hai phần thuộc hai lớp | 11 và 12 | "Lớp 11, 12" |
| Chưa xác định được | (rỗng) | không có thẻ, không đoán |
- Bài nhiều câu hỏi: ghi mọi lớp của các ý, không lấy riêng lớp cao nhất. Đề tốt nghiệp / thi thử: gắn từng bài theo nội dung, không gắn cả đề là lớp 12.
- Lớp 10 không học hình học không gian: dự kiến 0 bài, không gắn gượng. Đợt này không có ô hay câu nào nhắc lớp 10 trên màn.
- Trường cho Dev (tên tạm): `grades` = mảng số mức bài, tăng dần, không lặp, ví dụ `[11]`, `[11,12]`, `[]`; kèm `gradesLegacy` = true/false cho chữ "chương trình cũ" (bật khi bài chỉ có lớp 12 nhờ nội dung chương trình cũ). Cột `grade` đang có (một số 11 / 12, lấy từ tệp nguồn, màn chưa dùng) giữ nguyên, KHÔNG dùng để hiện thẻ.
- Bảng dạng → lớp do BA lập (K-GEOSOL104) theo bảng trên. Ô nào BA thấy chương trình nói khác thì ghi vào sổ của BA và PO chốt lại.
- Phạm vi đợt này (nhỏ nhất): lưu `grades`; hiện thẻ trung tính (không phải màu cảnh báo) ở màn `/gv/soan-de`, hai chỗ: đầu khối đề cạnh nhãn khớp, và mỗi dòng danh sách gợi ý. Màn 390 px thẻ xuống dòng, không đẩy tràn ngang.
- Để sau (OUT): lọc theo lớp bằng câu gõ trong chat (người dùng thấy: gõ "lớp 11" vẫn tìm như hiện nay, có thể ra bài lớp 12); câu "Kho chưa có bài lớp 10 vì lớp 10 không học hình học không gian" (làm cùng lọc); thẻ ở "Kho của tôi", "Soát lời giải", màn học sinh; thầy cô tự sửa lớp.
- Lý do: thầy cô soạn đề theo lớp đang dạy và chương trình đang dạy; tên nguồn hay trộn lớp. Chỉ hiện thẻ đã đủ giá trị và không đụng tìm kiếm.
- Hoàn tác: ẩn thẻ ở FE; `grades` là trường thêm, không đổi dữ liệu cũ.
- Cần Harry: anh nêu lớp 10 / 11 / 12 nhưng kho hình không gian không có nội dung lớp 10 — mặc định: lớp 10 là 0 bài; khối nón, trụ, cầu gắn "Lớp 12 · chương trình cũ" (chương trình 2018 chỉ giới thiệu cơ bản ở lớp 9).

### PO-111 · Dấu "AI soạn 100%" (tin cậy vừa; thay câu "AI soạn" ở đầu khối của PO-86, PO-99, BR-S1-02, BR-S1-06)
- Harry 28/12: "Mark AI soạn 100%". PO hiểu tạm: đánh dấu riêng lời giải mà mọi bước và mọi kết quả đều do AI soạn.
| Loại lời giải | Đầu khối lời giải |
|---|---|
| Toàn AI (chia bước mà mọi bước và kết quả là `ai`; chuỗi AI không chia bước; AI sinh lúc bấm). Kho đo được 1.076 bài lời giải toàn AI | MỘT dấu "AI soạn 100%" |
| Trộn (75 bài) | như cũ: "Từ tài liệu: … · có bước AI bổ sung" và băng PO-100; KHÔNG ghi phần trăm |
| Toàn tài liệu (2.315 bài) | như cũ: "Từ tài liệu: …"; không ghi "0% AI" |
- Câu chữ đúng: "AI soạn 100%". Vị trí: đầu khối lời giải, đúng chỗ dòng "AI soạn" hiện nay (thay dòng đó, không thêm dòng thứ hai). Màu: chip vàng cảnh báo đang dùng cho "AI soạn" (`chip yel`), kèm icon AI của PO-112.
- Băng trạng thái ("Lời giải của AI — cần thầy cô kiểm lại", "Có thầy cô báo sai…", "đã được N thầy cô kiểm") và bộ đếm x/3 giữ nguyên, đứng dưới dấu: dấu nói ai viết, băng nói đã kiểm hay chưa. Thầy cô kiểm xong dấu vẫn còn.
- Đề do AI tạo (hiện chưa có bài nào): sau này dùng cùng dấu, đặt cạnh tiêu đề "Đề bài". Đợt này không làm gì cho đề.
- Lý do: chỉ "toàn AI" là nói được chắc. Phần trăm của bài trộn phụ thuộc cách đếm (theo bước, theo ý hay theo chữ), dễ bị hiểu là độ đúng.
- Để sau (OUT): phần trăm AI cho bài trộn (người dùng thấy: bài trộn chỉ biết có phần AI và ý nào); dấu ở thẻ gợi ý, bản nháp, đề đã chốt, hai màn thư viện, màn học sinh.
- Hoàn tác: đổi lại chữ "AI soạn" ở một chỗ FE; không đụng dữ liệu.
- Cần Harry: "Mark AI soạn 100%" là chỉ đánh dấu bài toàn AI (mặc định), hay bài nào cũng ghi tỉ lệ AI (bài trộn "AI soạn 20%", toàn tài liệu "0%") — phương án sau cần chốt thêm cách đếm (PO đề xuất theo số bước).

### PO-112 · Icon AI ở từng bước thay chữ (tin cậy cao phần icon AI, vừa phần icon tài liệu; thay "thẻ chữ" ở PO-86 và BR-S1-01)
- Harry 28/12: "Ở các steps, hãy dùng icon AI thay vì dòng nào step nào cũng ghi text ai soạn". Giữ yêu cầu gốc: nhìn là phân biệt được bước của tài liệu và bước của AI.
| Chỗ | Hiện |
|---|---|
| Bước AI | chỉ icon AI: ngôi sao lấp lánh SVG (icon `spark` đang có), màu theo token của `chip yel`, không emoji, không chữ |
| Bước từ tài liệu | chỉ icon tài liệu (icon `file` đang có), màu theo token của `chip grn`, không chữ |
| Kết quả từng ý | cùng hai icon, đứng sau giá trị kết quả |
| Đầu khối lời giải chia bước | một dòng chú giải "[icon AI] AI soạn · [icon tài liệu] Từ tài liệu", chỉ liệt kê icon có trong khối |
- Icon đứng cùng hàng với số bước, không chiếm một dòng riêng. Màn 390 px: chú giải được xuống dòng, công thức dài vẫn cuộn trong khung như hiện nay.
- Mỗi icon có nhãn trợ năng và chú thích khi rê chuột: "AI soạn" / "Từ tài liệu". Màn chạm không rê được thì dòng chú giải là đủ; không làm bật tắt khi chạm.
- Hai icon phải khác nhau cả hình, không chỉ khác màu.
- Lý do chọn icon tài liệu, không bỏ trống: nếu bỏ trống thì một icon AI bị sót hay lỗi vẽ sẽ khiến bước AI trông như của tài liệu. Phương án còn lại: bước tài liệu để trống (gọn hơn); đổi được nếu Harry thấy còn rối.
- Băng PO-100 đổi câu: "Có phần AI soạn (ý d) — thầy cô kiểm lại các bước có biểu tượng AI" (bài một ý bỏ "(ý d)").
- Luật và AC bị thay (BA sửa SOL-STORIES ở lần kế tiếp):
  - PO-86 dòng "Mỗi bước", "Kết quả từng ý" và BR-S1-01 ("thẻ chữ"): thành icon có nhãn trợ năng.
  - AC-SOL-S1-01…04, AC-SOL-S1-08 và các AC của S2, S3 nhắc "thẻ Từ tài liệu / AI soạn": đọc là icon mang tên đó; `data-origin` và testid giữ nguyên.
  - PO-100 và `solutionLabel` (câu "gắn thẻ \"AI soạn\""): câu mới ở trên.
  - BR-S1-02 và BR-S1-06 (đầu khối toàn AI "AI soạn"): theo PO-111.
- Để sau (OUT): icon ở bản nháp, đề đã chốt, hai màn thư viện, màn học sinh (các chỗ đó giữ như hiện nay).
- Hoàn tác: chỉ đổi `OriginTag` trong `SolutionSteps.tsx`, dòng chú giải và một câu; không đụng dữ liệu, máy chủ.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-28 | Thêm PO-110 (tag lớp cho từng bài), PO-111 (dấu "AI soạn 100%"), PO-112 (icon nguồn ở từng bước thay chữ) theo yêu cầu Harry (K-GEOSOL102) | (PO) Mia |
| v1.04 | 2026-12-28 | Thêm PO-108 (nhãn đáp án đề ở bài cờ chặn), PO-109 (hai màn thư viện: ngoài phạm vi, ghi nợ) theo TEST-SOL-S2 v1.00 (K-GEOSOL89) | (PO) Mia |
| v1.03 | 2026-12-28 | Thêm PO-107: bài đã đổi đáp án theo tính lại hiện đáp án in, không gọi là "đáp án của đề" (K-GEOSOL89) | (PO) Mia |
| v1.02 | 2026-12-28 | PO-101 viết lại theo Harry 28/12 22:29 (chuyển lượt kiểm khi chữ trùng); thêm PO-104 (lỗi CR-S1-01), PO-105 (lỗi CR-S1-05), PO-106 (câu chữ S2) (K-GEOSOL89) | (PO) Mia |
| v1.01 | 2026-12-28 | Thêm PO-99…PO-103: dòng đầu khối, băng bài trộn, lượt kiểm cũ, `first_final`, duyệt G2 / G3 (K-GEOSOL69) | (PO) Mia |
| v1.00 | 2026-12-28 | Tạo: hiện trạng app, PO-86…PO-91, 6 story sơ bộ, 1 câu cho Harry | (PO) Mia |
