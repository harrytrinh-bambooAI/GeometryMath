# SOL-ALL · Nhãn nguồn và báo sai từng phần của lời giải (quyết định PO)
Phiên bản: v1.27 · 2026-12-29 · (PO) Mia · thẻ K-GEOSOL4, K-GEOSOL69, K-GEOSOL89, K-GEOSOL102, K-GEOSOL109, K-GEOSOL117, K-GEOSOL122, K-GEOSOL124, K-GEOSOL128, K-GEOSOL130, K-GEOSOL135, K-GEOSOL139, K-GEOSOL142, K-GEOSOL146, K-GEOSOL152, K-GEOSOL155, K-GEOSOL162, K-GEOSOL166, K-GEOSOL174, K-GEOSOL221, K-GEOSOL230, K-GEOSOL237, K-GEOSOL240, K-GEOSOL244, K-GEOSOL248, K-GEOSOL253 · mọi quyết định của PO là TẠM, trừ phần ghi "Harry quyết"

> **Trùng số (Jarvis 31/12/2026 19:3x):** PO-86…91 và PO-99…103 có ở CẢ `PO-DECISIONS.md` (đề thi, hình 3D, tự học AI: 30–31/12) và `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` (lời giải Lego: 28–29/12). Hai nội dung khác nhau, giữ nguyên số. Khi trích các số này ghi kèm sổ: `PO-DEC/PO-99` hoặc `PO-SOL/PO-99`. Mã PO MỚI cho cả hai sổ bắt đầu từ **PO-135** (vượt dải 86–134 của sổ SOL).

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
### PO-110 · Lớp 10 / 11 / 12: thẻ trên bài và LỚP LỌC khi tìm bài — Harry quyết 29/12 (cách lọc); chi tiết TẠM
- Harry 29/12: "Cách gắn tag lớp như các filter category khác, dạng chuyên đề toán hay dạng input, có thể filter những chủ đề kiến thức đấy thuộc lớp 11 hoặc 12 để khi filter sẽ tốt hơn." Lọc làm NGAY, thay ý "để sau" của bản v1.05.

**Gắn lớp (giữ v1.05; ngoại lệ ở PO-113; tin cậy vừa)**
- Gắn theo **nội dung câu đang hỏi, chương trình 2018**, không theo tên nguồn, tên lô hay loại đề. Kiến thức dùng kèm của lớp dưới không tính.

| Nội dung đang hỏi | Lớp | Thẻ trên màn |
|---|---|---|
| Quan hệ song song, vuông góc; góc; khoảng cách; thể tích chóp, lăng trụ, chóp cụt | 11 | "Lớp 11" |
| Vectơ trong không gian; toạ độ Oxyz (kể cả phương trình mặt cầu) | 12 | "Lớp 12" |
| Khối nón, trụ, cầu; mặt cầu ngoại tiếp / nội tiếp (không dùng toạ độ) | 12 | "Lớp 12 · chương trình cũ" |
| Bài có cả hai phần thuộc hai lớp | 11 và 12 | "Lớp 11, 12" |
| Chưa xác định được | (rỗng) | không có thẻ, không đoán |

- Trường: `grades` = mảng số mức bài (`[11]`, `[11,12]`, `[]`), `gradesLegacy` = true/false. Cột `grade` cũ (lấy từ tệp nguồn) không dùng. Đo v1.00 (GRADE-REPORT): 2.362 bài lớp 11, 1.104 bài lớp 12, lớp 10 là 0.
- Bài thầy cô chốt mới và bài AI tạo: máy chủ tính `grades` từ nhãn của chính bài đó theo cùng bảng `GRADE-MAP.json` (cả chủ đề lẫn quy tắc khối tròn xoay), không hỏi thầy cô, không lấy lớp đang lọc để gán. Không tính được thì `[]`. Riêng bản lấy nguyên đề của một bài kho thì giữ lớp của bài gốc (PO-116 điểm 4; sửa bởi PO-116).
- Thẻ lớp hiện như v1.05: đầu khối đề và mỗi dòng gợi ý, màu trung tính; màn 390 px thẻ xuống dòng.

**Lọc theo lớp ở màn soạn đề `/gv/soan-de` (tin cậy vừa)**

| Chỗ | Luật |
|---|---|
| Gõ trong ô trao đổi | "lớp 11", "toán 11", "khối 11" (tương tự 12; không phân biệt hoa thường, có hoặc không dấu) thành thẻ lọc "Lớp 11" trong "Tôi hiểu là". Gõ chung với điều kiện khác thì nhận cả hai. Số 11 / 12 đứng một mình hay trong số đo không phải lớp. Câu bỏ lọc hoặc phủ định lớp đọc theo PO-116 điểm 1 (sửa bởi PO-116) |
| Đổi, bỏ | Một lần một lớp: gõ lớp khác thì thay. Bấm thẻ: chọn "Lớp 11" / "Lớp 12" / bỏ, như các thẻ nhãn khác. Gõ cả hai ("lớp 11 và 12") thì không lọc lớp; câu trả lời theo PO-116 điểm 2 (sửa bởi PO-116) |
| Lựa chọn bước tiếp | Chưa có thẻ lớp thì có thêm hai nút "Lớp 11", "Lớp 12" cạnh các lựa chọn, ở một hàng riêng, chỉ ở bước 1 "Tìm đề" (sửa bởi PO-115). Không thay câu hỏi đang hỏi, không tính vào giới hạn 4 câu |
| Gợi ý bài | **LỌC CỨNG**: chỉ còn bài có lớp đã chọn trong `grades`. Khi nới điều kiện (khác đáy, khác quan hệ) vẫn KHÔNG nới lớp. Bài `[]` bị loại khi đang lọc. Bài "chương trình cũ" vẫn nằm trong lớp 12 |
| Lựa chọn chủ đề và các nhãn khác | Tính trên các bài còn lại sau lọc lớp, nên chọn lớp thì chỉ còn chủ đề của lớp đó; không hiện lựa chọn 0 bài. `grades` của bài đã gắn theo `GRADE-MAP.json` nên không cần bảng thứ hai ở FE |
| 0 bài | Giữ thẻ, không tự bỏ lọc: "Chưa có bài lớp N khớp các điều kiện này." Nút: "Bỏ lọc lớp", "Đổi điều kiện", "Tạo mới với AI" (đề tạo ra theo các điều kiện kèm lớp đã chọn). Bài toạ độ Oxyz chỉ có hai nút đầu (sửa bởi PO-115) |
| Lớp 10 | KHÔNG có nút "Lớp 10", không tạo thẻ. Gõ "lớp 10" thì trả lời một dòng "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.", các điều kiện khác giữ nguyên |

- Lý do lọc cứng: thầy cô chọn lớp để không thấy bài của lớp khác; xếp hạng vẫn để lọt bài lớp 12 vào đề lớp 11. Phương án đã cân: chỉ xếp hạng (ít khi trống, nhưng không đúng nghĩa "filter").
- Tên nhãn tạm cho Dev: thêm lớp lọc `G` = `G.11` / `G.12`, đi cùng đường với các thẻ nhãn khác.

**Ví dụ nghiệm thu (Dev BE, Dev FE, Tester dùng thẳng)**
1. Gõ "lớp 11" (chưa có gì khác) → thấy thẻ "Lớp 11" và câu hỏi tiếp; không thấy "Tôi chưa nhận ra hình nào"; các lựa chọn đều có bài lớp 11.
2. Gõ "thể tích khối chóp lớp 11" → thấy thẻ "Lớp 11" cùng thẻ chủ đề; mọi dòng gợi ý có "Lớp 11".
3. Gõ "toán 12" → thấy thẻ "Lớp 12"; lựa chọn chủ đề không còn chủ đề chỉ của lớp 11 (ví dụ góc giữa hai mặt phẳng trên hình chóp).
4. Gõ "mặt cầu ngoại tiếp hình chóp, khối 11" → thấy "Chưa có bài lớp 11 khớp các điều kiện này." và ba nút; không thấy bài lớp 12 nào.
5. Ở ví dụ 4 bấm "Bỏ lọc lớp" → thẻ lớp mất, thấy bài gợi ý "Lớp 12 · chương trình cũ", các thẻ khác giữ nguyên.
6. Đang có thẻ "Lớp 11", gõ "lớp 12" → chỉ còn thẻ "Lớp 12", danh sách đổi theo.
7. Gõ "lớp 10" → thấy câu "Kho chưa có bài lớp 10…", không có thẻ "Lớp 10", danh sách không đổi.
8. Gõ "hình chóp đáy hình vuông cạnh 12" → không có thẻ lớp.
9. Bấm "Tạo mới với AI" khi đang lọc "Lớp 11", chốt bài → bài lưu có lớp tính từ nhãn của nó; tìm lại với "lớp 12" không ra bài đó nếu nó là `[11]`.

- Để sau (OUT): lọc lớp ở "Kho của tôi", "Soát lời giải" và màn học sinh (các màn đó chưa có thẻ lớp); chọn nhiều lớp cùng lúc; thầy cô tự sửa lớp; lớp 10.
- Hoàn tác: tắt lớp lọc `G` và ẩn nút; `grades` là trường thêm, không đổi dữ liệu cũ.

### PO-111 · Dấu "AI soạn 100%" — Harry quyết 29/12 (định nghĩa); câu chữ, vị trí, tên trường TẠM (tin cậy vừa)
- Harry 29/12: "Có nghĩa là AI soạn từ đầu đến cuối, cả đề bài lẫn lời giải và đáp án. Có những bài tập AI chỉ bổ sung thêm lời giải ở giữa và có sẵn đề bài và đáp án rồi, thì nó không được gọi là AI soạn 100%."
- Vậy "100%" chỉ khi ĐỀ, ĐÁP ÁN và LỜI GIẢI đều do AI soạn. Hôm nay chỉ có: bài sinh từ nút "Tạo mới với AI" ở `/gv/soan-de` và bản đã chốt của nó. Kho chung chưa có bài nào như vậy. Thay bản v1.05 (1.076 bài lời giải toàn AI): các bài đó có đề thật nên đầu khối trở về "AI soạn", KHÔNG có "100%".

**Ba nguồn của một bài và màn hiện gì (đầu khối lời giải; icon từng bước theo PO-112)**

| Đề | Đáp án | Lời giải | Đầu khối | Ghi thêm |
|---|---|---|---|---|
| tài liệu | tài liệu | tài liệu | "Từ tài liệu: <tên>, trang N" | |
| tài liệu | tài liệu | trộn | "Từ tài liệu: <tên>, trang N · có bước AI bổ sung" | băng PO-100 |
| tài liệu | tài liệu | AI | "AI soạn" | đáp án vẫn gọi "đáp án của đề", so khớp như PO-87 |
| tài liệu | không có (AI giải ra) | AI | "AI soạn" | kết quả mang icon AI; không dòng nào gọi là "đáp án của đề", không báo "khớp" |
| tài liệu | không có (AI giải ra) | trộn | như dòng trộn | kết quả mang icon theo nguồn thật |
| AI | AI | AI | "AI soạn 100%" | chỉ dòng này |
| AI, thầy cô đã sửa tay đề, đáp án hoặc lời giải | | | "AI soạn" | không còn "từ đầu đến cuối" (TẠM) |

- Đề có đáp án thì GIỮ đáp án đó, AI chỉ giải (Harry 29/12, bài nguồn không có lời giải: tài liệu có lời giải thì chép và chia bước; không có thì AI giải).
- Vị trí: đúng chỗ dòng "AI soạn" ở đầu khối lời giải, thay dòng đó, không thêm dòng thứ hai; không đặt thêm cạnh đề. Màu: chip vàng cảnh báo (`chip yel`) kèm icon AI. Câu chữ đúng: "AI soạn 100%".
- Băng trạng thái ("Lời giải của AI — cần thầy cô kiểm lại", "Có thầy cô báo sai…", "đã được N thầy cô kiểm") và bộ đếm x/3 giữ nguyên, đứng dưới dấu. Thầy cô kiểm xong dấu vẫn còn.
- **Trường cho Dev (tên tạm): `aiComposed`** = true / false, mức bài (bản nháp và bản đã chốt), do máy chủ quyết; FE không tự suy.
  - true khi ĐỦ: đề do "Tạo mới với AI" sinh ra, đáp án và lời giải do AI sinh, chưa ai sửa tay phần nào. Nhận đề xuất chat: xem PO-114 điểm 1.
  - false cho mọi bài kho chung và mọi bài có đề từ tài liệu, ảnh hay do thầy cô gõ; không xác định được thì false.
  - Lưu cùng bản đã chốt. Bản chốt cũ không chứng minh được đề do AI sinh thì false.
  - FE: `aiComposed` true thì đầu khối ghi "AI soạn 100%"; false thì theo các dòng trên.
- Không có phần trăm cho bất kỳ bài nào khác ("0%", "20%" đều không).
- Để sau (OUT): dấu ở thẻ gợi ý, hai màn thư viện, màn học sinh.
- Hoàn tác: đổi lại chữ "AI soạn" ở một chỗ FE; `aiComposed` là trường thêm.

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

### PO-113 · Chốt 5 điểm BA / QC nêu (29/12; tất cả TẠM)
1. 8 bài công / độ lớn lực trong một mặt phẳng (ck5-w16, oxd5-38, 48, 50, 54, 59, 81, 82): **giữ lớp 12**. Lý do: tài liệu xếp ở phần vectơ lớp 12, và Harry 29/12 chỉ nói lớp 11 hoặc 12; gắn 10 thì không lọc nào ra được. Tin cậy thấp.
2. 2 bài đề tốt nghiệp 2025 (official-2025-tn25-101-tln6, 102-tln1) và nhóm cắt khối cầu (chỏm cầu, TT.CAT của khối cầu): **bỏ chữ "chương trình cũ"**, vẫn lớp 12 (`gradesLegacy` = false). Lý do: đang ra trong đề thi hiện hành, lớp 12 có thể tích khối tròn xoay bằng tích phân. Nón, trụ, mặt cầu ngoại tiếp khác giữ chữ này. Tin cậy vừa.
3. 80 bài lớp 11 có ý cực trị: **không thêm lớp 12**. Lý do: nội dung hỏi là hình khối lớp 11; thêm 12 sẽ trộn bài hình chóp vào danh sách lớp 12. Tin cậy vừa.
4. 20 bài hình khối nằm trong chương toạ độ (đề không có toạ độ, vectơ): **lớp 11**. Lý do: gắn theo nội dung câu hỏi, không theo chương của tài liệu. Tin cậy vừa.
5. Bài bs1-40 (tài liệu ghi lời giải do "AI & TOANMATH" làm): các bước và kết quả lấy từ lời giải đó mang icon AI (`origin` = ai); đầu khối ghi **"AI soạn · in trong tài liệu: <tên>, trang N"**; trạng thái như lời giải AI, cần thầy cô kiểm; `aiComposed` = false. Lý do: người dùng phải biết là AI viết, và vẫn tra được trang. Tin cậy vừa. *(Câu đầu khối được thay ở PO-114 điểm 7.)*

### PO-114 · Chốt 7 điểm Dev / QC / BA nêu sau khi làm (29/12; K-GEOSOL117; lời Harry 29/12 thắng)
1. **Nhận đề xuất chat và `aiComposed` — ĐỔI một phần (TẠM).** Nhận NGUYÊN VĂN đề xuất chỉnh ĐỀ do AI viết thì cờ giữ giá trị trước đó (đang true vẫn true, đang false không thành true). Đổi đáp số, hoặc thầy cô sửa chữ đề xuất rồi mới nhận, thì false; hoàn tác theo PO-115 điểm 2 (sửa bởi PO-115).
   - Lý do: Harry định nghĩa theo ai SOẠN, bấm nhận không phải soạn; dấu vàng còn thì thầy cô vẫn được nhắc kiểm. Đổi đáp số giữ false vì máy chủ không biết con số do thầy cô đọc hay AI tự ra.
   - Làm tiếp: Dev BE (chuyển dấu "đề AI sinh" sang chữ đề mới, sửa câu §14.2 của hợp đồng, thêm ca kiểm). Dev FE: không.
2. **Câu có nói lớp, không có động từ hỏi — GIỮ cách của Justin (TẠM).** "Mặt cầu ngoại / nội tiếp" là điều kiện, nên ví dụ 4 của PO-110 ra 0 bài; lớp nói ở tin trước thì vẫn hỏi tiếp.
   - Lý do: đúng ví dụ nghiệm thu đã chốt; trạng thái 0 bài có ba nút nên không kẹt. Làm tiếp: không ai.
3. **`bs2-75` — GIỮ như hiện tại (TẠM): đáp án đề 8 và cờ nghi đáp án nguồn sai; lời giải AI vẫn ra 24.** Không dùng đường "đáp án in" của PO-107, không rút bài; đề nghị vá `answer` = 24 của QC không áp.
   - Lý do: Harry 29/12 "giữ nguyên đáp án của đề bài đưa ra nếu có", lời này mới hơn và thắng PO-92 cho bài AI giải vì tài liệu không có lời giải (PO-92, PO-107 vẫn áp cho các bài đã đổi trước đó). Màn đã cảnh báo như 42 bài cùng cờ. Làm tiếp: không ai.
   - **Cần Harry:** bài tính thể tích lăng trụ này, tài liệu in đáp án 8 nhưng đúng là 24 (AI và QC cùng tính). Anh trả lời "giữ 8 kèm cảnh báo" hay "sửa thành 24, ghi rõ tài liệu in 8". Không trả lời thì giữ 8 kèm cảnh báo.
4. **`bs2-74` — NHẬN đề nghị của QC (TẠM).** Kết quả lời giải ghi 0,21, `first_final` 0,2, thay cờ nghi đáp án sai bằng `phu-thuoc-lam-tron`, thêm câu của QC: đáp án đề 0,21 là hai chữ số thập phân, làm tròn đúng một chữ số như câu hỏi thì được 0,2.
   - Lý do: giá trị 0,21 không sai, đáp án đề giữ nguyên; câu giải thích và dòng của PO-102 (AI đổi đáp án sau khi xem) vẫn cho thầy cô thấy chỗ lệch. Làm tiếp: BA áp tệp vá.
5. **`bs2-118` — GIỮ bài kèm cờ nhiều đáp án (TẠM).** Không sửa đề, không rút; `final` và `result.value` để null, giữ cả hai đáp số trong `result.text` và ghi chú.
   - Lý do: đề không có đáp án nên Harry yêu cầu AI giải cả đáp án; hai trường hợp đều đúng, tự thêm "góc nhọn" là đổi đề của tài liệu. Làm tiếp: BA áp tệp vá.
6. **Ba bài chưa chắc lớp (TẠM, tin cậy thấp).**
   - `c17choh`: giữ **11** (hỏi góc và thể tích tứ diện; hình trụ chỉ là bối cảnh).
   - `l11d14-40`: đổi sang **12, chương trình cũ** (xếp viên phấn hình trụ; không dùng kiến thức nào của lớp 11, theo bảng PO-110 là khối trụ).
   - `ck5-w19`: giữ **12** (bài vị trí theo hướng và độ cao trong chương toạ độ).
   - Làm tiếp: BA sửa `l11d14-40` rồi chạy lại `check_grade.py`. Dev BE: không.
7. **`bs1-40` — chỉ đổi `origin` của các bước và kết quả sang `ai` (TẠM); thay câu đầu khối ở PO-113 điểm 5.** Đầu khối dùng câu sẵn có "AI soạn"; không thêm câu "in trong tài liệu". Tên tài liệu và trang vẫn ở nguồn của đề; `aiComposed` = false.
   - Lý do: trường và màn đã có đủ, một bài không đáng thêm kiểu nhãn. Làm tiếp: BA (dữ liệu, chạy lại `check_solutions.py`). Dev: không.

### PO-115 · Chốt 6 điểm còn mở sau màn lọc lớp (29/12; K-GEOSOL122; tất cả TẠM; lời Harry thắng)
| # · điểm | Quyết định (TẠM) | Lí do | Ai phải đổi gì |
|---|---|---|---|
| 1 · 0 bài khi lọc lớp, bài toạ độ Oxyz | Hai nút "Bỏ lọc lớp", "Đổi điều kiện"; KHÔNG có "Tạo mới với AI". Bài khác vẫn ba nút. Tin cậy cao | App chưa tạo được bài Oxyz bằng AI; hiện nút là hứa việc không làm được; Harry: chưa soạn thêm. Trùng hợp đồng §14.1 | Không ai (PO-110 đã sửa câu) |
| 2 · `aiComposed` khi hoàn tác | Cờ đi theo bản đang hiện: true chỉ khi máy chủ chứng minh được đề, đáp án, lời giải của bản đó đều là nguyên bản AI; không chứng minh được thì false. Tin cậy vừa | Harry: 100% là AI soạn cả ba. Hoàn tác không phải soạn; khi không chắc thì không gắn "100%" (PO-111: không xác định được thì false) | Dev BE: khi làm PO-114 điểm 1 phải giữ được dấu "đề AI sinh" của cả bản trước, để hoàn tác về bản AI gốc vẫn true; thêm ca kiểm; hợp đồng §14.2 ghi luật này. Hoàn tác đổi đáp số giữ như hiện nay (false). Dev FE: không |
| 3 · "lớp 10" là câu đầu tiên | ĐỔI: hiện "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.", KHÔNG hiện "Tôi chưa nhận ra hình nào"; được hỏi tiếp hình như bình thường; không tạo thẻ lớp. Tin cậy cao | PO-110 ví dụ 7: người gõ đã nói rõ điều họ cần, phải được trả lời đúng điều đó | Dev FE: thẻ "chưa nhận ra" không hiện trong trường hợp này (máy chủ đã trả đúng câu; FE cần thêm trường thì báo Dev BE) |
| 4 · ba điểm Dev FE tự quyết | GIỮ cả ba: (a) 390 px hiện câu trả lời lớp 10 ngoài khối đang gấp; (b) 0 bài thay chỗ câu hỏi kế; (c) hai nút lớp chỉ ở bước 1 "Tìm đề". Tin cậy vừa | (a) câu trả lời không được bị giấu; (b) hỏi tiếp khi đã 0 bài là vô ích, "Đổi điều kiện" vẫn còn; (c) Harry: lớp là bộ lọc khi tìm bài, ở bước sau không còn gì để lọc | Không ai (PO-110 đã sửa câu) |
| 5 · nháp "Tạo mới với AI" chưa chia bước | GIỮ: chỉ dấu đầu khối ("AI soạn 100%" hoặc "AI soạn" theo `aiComposed`), không icon từng bước, không tự cắt đoạn văn thành bước. Tin cậy vừa | PO-112 đã để icon ở bản nháp và đề đã chốt là "Để sau (OUT)"; cả khối do AI viết nên dấu đầu khối nói đủ nguồn; không mở tính năng mới | Không ai |
| 6 · nhãn nguồn mức bài lệch nguồn thật của các bước | NGUỒN CỦA CÁC BƯỚC đang hiện thắng. Có bước: toàn tài liệu = nguồn; toàn AI hoặc trộn = AI, cần kiểm (trộn giữ câu "có bước AI bổ sung" và băng PO-100). Chỉ khi chưa có bước mới dùng `solution_source`. Áp cho đầu khối, dấu, băng, thẻ gợi ý, nhãn khi lưu vào kho thầy cô, sắp xếp và lọc. Tin cậy cao | Harry: từng bước ghi rõ nguồn tài liệu hay AI. `solution_source` chỉ nói tài liệu có lời giải đầy đủ hay không, không nói chữ đang hiện do ai viết. Nối BR-S1-04 | Dev BE: mọi chỗ đọc `solution_source` (nạp chỉ mục, xếp hạng gợi ý, lưu bài) lấy nguồn các bước trước, rà và thêm ca kiểm. BA: không sửa tệp nhãn. Dev FE: không |

Lý do không sửa dữ liệu ở điểm 6 (đính chính v1.10): đếm lại 29/12 trên 3.650 bài theo `origin` của TỪNG BƯỚC, không theo thư mục tệp lời giải (một dòng trong `solutions/source/` vẫn có thể chứa bước của AI).
- Nhãn mức bài `solution_source` khớp: 3.210 bài (nhãn `nguon`, mọi bước tài liệu: 2.038; nhãn `ai`, mọi bước AI: 1.172).
- Nhãn trái với mọi bước: 362 bài = 358 bài nhãn `ai` mà mọi bước là tài liệu (ví dụ `lop11-011`, `lop11-014`, `lop11-020`, `lop11-021`) + 4 bài nhãn `nguon` mà mọi bước là AI (`lop11-278`, `bs1-40`, `oxyz-119`, `ck5-o33`).
- Bài trộn (có cả bước tài liệu lẫn bước AI), nhãn hai giá trị không tả được: 78 bài (40 nhãn `ai`, ví dụ `lop11-008`, `lop11-009`; 38 nhãn `nguon`, ví dụ `lop11-056`, `thithu3-27`).

Một luật ở máy chủ đúng cho cả ba nhóm và cả bài nạp sau này.

**Ví dụ nghiệm thu**
- Điểm 2a: "Tạo mới với AI" → nhận nguyên văn một đề xuất sửa đề → bấm hoàn tác → thấy "AI soạn 100%" trước và sau hoàn tác.
- Điểm 2b: "Tạo mới với AI" → đổi đáp số → bấm hoàn tác → thấy "AI soạn", không có "100%".
- Điểm 3: mở `/gv/soan-de` mới, gõ "lớp 10" → thấy câu "Kho chưa có bài lớp 10…", không thấy "Tôi chưa nhận ra hình nào", không có thẻ lớp; gõ tiếp "hình chóp" → tìm bài như thường.
- Điểm 6a (đính chính v1.10): mở `lop11c7-ttsv-p15-vd16` (nhãn `ai`, cả 9 bước từ tài liệu) → thấy "Từ tài liệu…", không có băng "cần thầy cô kiểm"; lưu vào kho của tôi → nhãn vẫn là tài liệu.
- Điểm 6b: mở `lop11-278` (nhãn `nguon`, bước do AI) → thấy "AI soạn" và băng cần kiểm; lưu vào kho của tôi → nhãn vẫn là AI.
- Điểm 6c (thêm ở v1.10, bài trộn): mở `lop11-056` (nhãn `nguon`, 9 bước tài liệu và 5 bước AI) → thấy câu "có bước AI bổ sung" và băng cần kiểm (PO-100); lưu vào kho của tôi → nhãn là AI.

### PO-116 · Chốt 6 chỗ đặc tả chưa nói mà bản soát mã nêu (29/12; K-GEOSOL124; REVIEW-CODE-S4 v1.00; tất cả TẠM; lời Harry thắng)
| # · điểm | Quyết định (TẠM) | Lí do | Ai phải đổi gì |
|---|---|---|---|
| 1 · câu bỏ lọc / phủ định lớp (CR-S4-02) | Nhóm (a) bỏ lọc: gỡ thẻ lớp, không lọc, dù câu nêu số lớp nào hay không nêu. Nhóm (b) loại một lớp: lọc lớp CÒN LẠI, hiện thẻ của lớp đó (kho chỉ có 11 và 12). Loại cả 11 và 12 thì không lọc; loại lớp 10 thì không đổi gì. Cụm từ ở dưới bảng. Tin cậy vừa | Harry: lớp là bộ lọc để "khi filter sẽ tốt hơn". Nói không lấy lớp 12 mà vẫn thấy bài lớp 12 là sai ý; thẻ hiện trên "Tôi hiểu là" nên thầy cô thấy và tự bỏ được | Dev BE: đọc lời bỏ / phủ định TRƯỚC khi đọc và cắt lớp; thêm ca kiểm; `parse_query.py` khớp cùng luật nếu có đọc lớp. Dev FE: không |
| 2 · "lớp 11 và 12" (CR-S4-11) | Trả lời "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." rồi hỏi tiếp hình như bình thường; KHÔNG hiện "Tôi chưa nhận ra hình nào"; không có thẻ lớp; đang lọc một lớp thì gỡ thẻ. Tin cậy cao | PO-110: nêu cả hai thì không lọc. Cùng cách với "lớp 10" ở PO-115 điểm 3: trả lời đúng điều người gõ vừa nói | Dev BE: câu trả lời. Dev FE: không hiện thẻ "chưa nhận ra" trong trường hợp này (như "lớp 10"; cần thêm trường thì báo Dev BE) |
| 3 · đề AI tạo khác lớp đang lọc (NG-4) | Vẫn nhận đề và thêm một dòng trong ô trao đổi: "Đề vừa tạo được xếp lớp M, không phải lớp N đang lọc. Thầy cô kiểm lại trước khi dùng." Chỉ khi máy tính được lớp của đề và không có N; đề không tính được lớp hoặc "Lớp 11, 12" thì không báo. Không tự tạo lại, không chặn. Tin cậy vừa | PO-110: lớp của đề tính từ nhãn của chính đề, không lấy lớp đang lọc. Bảng gắn lớp là luật máy nên chỉ báo, để thầy cô quyết; chặn hay tạo lại là thêm lượt gọi AI | Dev BE: so `grades` sau khi tạo, thêm dòng trả lời, ca kiểm với AI giả lập. Dev FE: không (dòng trao đổi thường) |
| 4 · lấy NGUYÊN bài kho rồi lưu (CR-S4-08) | Bản lưu giữ đúng `grades` và `gradesLegacy` của bài gốc. "Nguyên" = chữ đề trùng bài kho (bỏ khác biệt khoảng trắng); đã sửa chữ đề thì tính lại theo nhãn như PO-110. Áp cả cho bản đã lưu trước đây. Tin cậy cao | Cùng một đề thì cùng một lớp; Harry: lớp dùng để lọc, lệch thì lọc mất bài. Lớp PO chốt tay (PO-114 điểm 6) không được mất khi lưu | Dev BE: bài tự lưu có đề trùng bài kho thì dùng lớp bài kho (cả lọc, dòng gợi ý và thẻ lớp của bản lưu); thêm ca cho đường chữ đề. Dev FE: không |
| 5 · thầy cô dán đề, AI trả lại đúng chữ đó (NG-2) | `aiComposed` = false, đầu khối ghi "AI soạn", cả ở bản nháp lẫn bản chốt. "Đúng chữ đó" = đề trả về trùng một đoạn chữ thầy cô đã gõ hoặc dán trong phiên (bỏ khác biệt khoảng trắng, hoa thường, dấu chấm cuối). Tin cậy vừa | Harry: "100%" là AI soạn cả đề, đáp án, lời giải; PO-111: đề do thầy cô gõ thì false. AI đổi lời trong đề thì vẫn tính là AI soạn đề (chưa đo được mức chép) | Dev BE: so đề AI trả với chữ thầy cô trước khi đặt dấu "đề AI sinh"; thêm ca kiểm. Dev FE: không |
| 6 · tập đếm của hai nút "Lớp 11" / "Lớp 12" (CR-S4-13) | Đếm trên đúng tập của danh sách gợi ý: bài kho VÀ bài thầy cô tự lưu, cùng điều kiện đang chọn. Nút hiện khi bấm vào sẽ ra ít nhất 1 bài; số đếm (nếu hiện) gồm cả hai nguồn. Tin cậy cao | PO-110: không hiện lựa chọn 0 bài, và gõ "lớp 11" ra bài thì nút cũng phải có | Dev BE: `gradeOptions` đếm thêm bài tự lưu (lớp theo điểm 4); thêm ca kiểm. Dev FE: không |

**Cụm từ của điểm 1** (lớp / toán / khối; 11 / 12; không phân biệt hoa thường, có hoặc không dấu)
- Nhóm (a), bỏ lọc: "bỏ lọc lớp", "bỏ lọc lớp N", "bỏ lớp", "bỏ lớp N", "thôi lọc lớp (N)", "không lọc lớp (N)", "đừng lọc lớp (N)", "không cần lọc lớp (N)".
- Nhóm (b), loại lớp N: "không lấy (bài) lớp N", "đừng lấy (bài) lớp N", "không cần (bài) lớp N", "không phải (bài) lớp N", "bỏ bài lớp N", "tránh (bài) lớp N", "trừ (bài) lớp N", "ngoại trừ (bài) lớp N".
- Câu vừa chọn vừa loại thì theo lớp được chọn: "không phải lớp 11 mà lớp 12" → "Lớp 12". Điều kiện khác trong câu vẫn đọc như thường. Câu chỉ có cụm từ này không bao giờ trả "Tôi chưa nhận ra hình nào".

**Ví dụ nghiệm thu**
- Điểm 1a: đang có thẻ "Lớp 11", gõ "bỏ lọc lớp 11" → thấy thẻ lớp mất, các thẻ khác giữ nguyên, gợi ý có lại bài lớp 12.
- Điểm 1b: phiên mới, gõ "thể tích khối chóp, không lấy bài lớp 12" → thấy thẻ "Lớp 11" và thẻ chủ đề; không dòng gợi ý nào chỉ "Lớp 12". Gõ "trừ lớp 11" → thẻ đổi thành "Lớp 12".
- Điểm 2: phiên mới, gõ "lớp 11 và 12" → thấy "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." và câu hỏi về hình; không thấy "Tôi chưa nhận ra hình nào", không có thẻ lớp.
- Điểm 3: chọn "hình chóp" và "Lớp 11", bấm "Tạo mới với AI" (AI giả lập trả đề mặt cầu ngoại tiếp hình chóp) → thấy ngay trên chữ đề của bản nháp (và trong ô trao đổi) dòng "Đề vừa tạo được xếp lớp 12, không phải lớp 11 đang lọc. Thầy cô kiểm lại trước khi dùng." (đính chính v1.13: bản nháp không có thẻ lớp; chỗ hiện theo PO-118 điểm 13)
- Điểm 4: lấy nguyên bài `cd6-tl126-85` (lớp 11) rồi lưu vào kho của tôi → ở `/gv/soan-de`, dòng gợi ý của bản lưu có thẻ "Lớp 11"; lọc "Lớp 11" vẫn thấy bản lưu. Làm tương tự với `l11d14-40` → "Lớp 12 · chương trình cũ".
- Điểm 5: dán nguyên một đề vào ô trao đổi, bấm "Tạo mới với AI" (AI giả lập trả lại đúng đề đó) → thấy "AI soạn", không có "100%".
- Điểm 6: điều kiện chỉ còn bài lớp 11 do thầy cô tự lưu (không còn bài kho lớp 11) → thấy nút "Lớp 11"; bấm vào → thấy bài tự lưu đó.

### PO-117 · Nhận hay đổi các điểm đội đã quyết TẠM ở đợt sửa lọc lớp (29/12; K-GEOSOL128; story v1.02, hợp đồng v1.14; tất cả TẠM; lời Harry thắng)
| # · điểm | Quyết định (TẠM) | Lí do | Ai phải đổi gì |
|---|---|---|---|
| 1 · "lớp 11 với 12" (AC-S4-65) | NHẬN: nêu cả hai lớp, không lọc, trả lời như "lớp 11 và 12". Tin cậy cao | "Với" ở đây cùng nghĩa với "và"; PO-110: nêu cả hai thì không lọc | Không ai |
| 2 · "khối 12 mặt / cạnh" (AC-S4-66; hợp đồng thêm "đỉnh", "lít") | NHẬN: số đếm sau "khối" không phải lớp. Tin cậy cao | PO-110: số đo, số đếm không phải lớp | Không ai |
| 3 · câu chỉ bỏ / loại lớp mà không còn thẻ nào | NHẬN: `gradeNotice` mang câu hỏi về hình, màn không hiện "Tôi chưa nhận ra hình nào". Tin cậy cao | PO-116 điểm 1: câu loại này không bao giờ trả câu "chưa nhận ra" | Không ai |
| 4 · "bỏ lớp" không kèm số | NHẬN: chỉ tính là bỏ lọc khi đứng cuối câu hoặc trước dấu câu. Tin cậy vừa | Tránh bỏ lọc nhầm ở câu như "bỏ lớp sơn". Câu như "bỏ lớp đi" không được hiểu, nhưng thẻ lớp vẫn trên màn, thầy cô bấm bỏ được | Dev BE: ghi điều kiện này vào hợp đồng §14.1 ở lần sửa kế. Mã: không |
| 5 · "khối 12 mặt cầu / nón / trụ / phẳng" | NHẬN: "khối 12" vẫn là lớp 12. Tin cậy vừa | Thầy cô nói "khối 12" để chỉ lớp, rồi nêu hình; nếu hiểu sai thì thẻ "Lớp 12" hiện ra, bấm bỏ được | Dev BE: ghi ngoại lệ này vào hợp đồng §14.1 ở lần sửa kế. Mã: không |
| 6 · câu chỉ nói lớp là câu đầu tiên, rồi TẢI LẠI TRANG thì thẻ "Tôi chưa nhận ra hình nào" hiện lại | NHẬN là hạn chế đã biết, không bắt buộc sửa, không chặn nghiệm thu; Dev BE đã sửa gọn được thì giữ. Áp cho mọi câu dùng `gradeNotice` ("lớp 10", "lớp 11 và 12", "bỏ lọc lớp"). PO-115 điểm 3 và PO-116 điểm 2 được hiểu là đúng ở lượt vừa gửi. Tin cậy vừa | Lúc gõ, thầy cô đã được trả lời đúng và câu đó còn trong ô trao đổi; chỉ xảy ra khi tải lại ngay sau câu đầu; gõ một hình là đi tiếp. Sửa triệt để phải lưu thêm trạng thái, không đáng ở đợt này | Không ai phải làm thêm. QC / Tester: ghi là hạn chế đã biết, không mở lỗi |

**Ví dụ nghiệm thu**
- Điểm 1: phiên mới, gõ "lớp 11 với 12" → thấy "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.", không có thẻ lớp.
- Điểm 2: phiên mới, gõ "khối 12 mặt đều" → không thấy thẻ lớp.
- Điểm 3: phiên mới, gõ "bỏ lọc lớp" → thấy câu hỏi về hình, không thấy "Tôi chưa nhận ra hình nào".
- Điểm 4: đang có thẻ "Lớp 11", gõ "hình trụ, bỏ lớp" → thẻ lớp mất; làm lại từ đầu, gõ "bỏ lớp sơn trên hình trụ" → thẻ "Lớp 11" còn nguyên.
- Điểm 5: phiên mới, gõ "khối 12 mặt cầu" → thấy thẻ "Lớp 12".
- Điểm 6: phiên mới, gõ "lớp 10" rồi tải lại trang → câu "Kho chưa có bài lớp 10…" còn trong ô trao đổi; thẻ "chưa nhận ra" có thể hiện lại (chấp nhận); gõ "hình chóp" → tìm bài như thường.

### PO-118 · Chốt 15 điểm từ bản soát lại phần sửa (29/12; K-GEOSOL130; REVIEW-CODE-S4 v1.01; tất cả TẠM; lời Harry thắng)
"NHẬN" = đúng mặc định Delivery Lead đã giao Dev; "ĐỔI" = Dev phải làm khác mặc định đó (điểm 1, 11, 13).

| # · điểm | Quyết định (TẠM) · tin cậy | Lí do | Ai phải đổi gì |
|---|---|---|---|
| 1 · câu loại một lớp (CR-S4-20) | **ĐỔI** (hai ngoại lệ). Từ phủ định (không lấy, không cần, không muốn, không phải, đừng lấy, loại, bỏ, tránh, trừ, ngoại trừ) + tối đa ba cụm đệm (lấy, chọn, các, những, bài, bài tập, đề, đề thi, câu, câu hỏi, là) + "lớp / toán / khối N" thì LOẠI lớp N, có dấu hay không dấu như nhau. Vừa loại lớp này vừa nêu lớp kia thì lọc lớp được nêu. Ngoại lệ (a): "bỏ lớp N" không có từ đệm vẫn là BỎ LỌC (PO-116 nhóm a). Ngoại lệ (b): "loại" đứng sau "các, những, mấy, một, phân, thể, dạng" là danh từ ("các loại bài lớp 12"), không phải phủ định. Ngoại lệ (c) cho bản không dấu: xem PO-120 điểm 1 (bổ sung bởi PO-120). Vừa | Nói không lấy lớp 12 mà ra lớp 12 là ngược ý; hai ngoại lệ tránh đảo PO-116 và tránh lọc ngược câu hỏi về "loại bài" | Dev BE: danh sách từ, hai ngoại lệ, `parse_query.py` cùng luật, ca kiểm. Dev FE: không |
| 2 · "… lọc lớp" giữa câu (CR-S4-19) | NHẬN. Có chữ "lọc" (bỏ / thôi / không / đừng / không cần lọc lớp) thì gỡ thẻ lớp ở mọi vị trí, phần còn lại của câu hiểu như thường; điều kiện "cuối câu hoặc trước dấu câu" (PO-117 điểm 4) chỉ áp cho cụm trần "bỏ lớp". Cao | Chữ "lọc" đã nói rõ ý, không nhầm với "bỏ lớp sơn" | Dev BE: mã, hợp đồng §14.1, ca kiểm. Dev FE: không |
| 3 · chữ "tru" không dấu (CR-S4-15) | NHẬN. "tru" đứng sau "lang, khoi, hinh, mat" là trụ, chỗ khác là "trừ". Ngoại lệ chấp nhận: "tru lop 12" đứng đầu câu hiểu là "trừ lớp 12" (không dấu thì không phân biệt được với "trụ"; thẻ lớp hiện trên màn, bấm bỏ được). Cao với "lăng trụ", vừa với đầu câu | Gõ không dấu phải ra như gõ có dấu; hiện mất cả thẻ hình | Dev BE: mã, `parse_query.py`, ca kiểm theo ví dụ. Dev FE: không |
| 4 · câu chỉ nói lớp 10 kèm chữ đệm (CR-S4-18, NG-1) | NHẬN. Bỏ cụm lớp đi mà chỉ còn chữ đệm (tìm, cho tôi, lấy, bài, bài tập, đề, đề thi, câu hỏi, hình học, toán; kể cả cụm loại "không lấy … lớp 10") thì giữ nguyên thẻ, hành động, danh sách, thứ tự, trang; chỉ hiện "Kho chưa có bài lớp 10…"; không hỏi AI. Cao | PO-115 điểm 3: trả lời đúng điều người gõ nói, không đụng thứ đang xem | Dev BE: mã; ca kiểm dùng câu nền CHƯA có hành động "tính". Dev FE: không |
| 5 · đổi thẻ khi đang ở trang sau (CR-S4-12 a) | NHẬN. Thẻ nào đổi thật (bấm nút hay gõ) thì danh sách mới bắt đầu từ trang đầu; câu không đổi thẻ nào thì giữ trang. Cao | Danh sách mới mà mở trang 2 thì thầy cô mất các bài khớp nhất | Dev BE: số trang tính lại sau mỗi lần đổi thẻ, ca kiểm đường bấm nút. Dev FE: không |
| 6 · "AI soạn 100%" khi tạo lại đúng đề đã đổi đáp số (NG-5; thẻ 127) | NHẬN. Luật: **"AI soạn 100%" khi chữ đề đang hiện do AI viết VÀ đáp số, lời giải đang hiện là của lượt AI giải, không phải số thầy cô đổi.** Tạo lại đúng đề cũ mà lượt giải mới chạy được: true (ngay hay qua đề khác); lượt giải hỏng còn giữ số thầy cô: false. Hai chỗ giữ false vì an toàn: hoàn tác đổi đáp số (PO-115 điểm 2), điểm 7 dưới. Vừa | Dấu mô tả cái thầy cô đang nhìn, không mô tả lịch sử phiên | Dev BE: bỏ điều kiện "đã mất dấu thì không dựng lại" khi lượt giải mới chạy được; sửa ca `changedAnswerNeverComposedAgain`; thay câu cuối gạch "Hoàn tác" ở hợp đồng §14.2. Dev FE: không |
| 7 · hoàn tác hai lần về đề A (CR-S4-21) | NHẬN là hạn chế đã biết: hiện "AI soạn", không bắt buộc sửa. Cao | Sai về phía an toàn, chuỗi thao tác hiếm | Không ai. QC / Tester: không mở lỗi |
| 8 · AI đề xuất lại đúng đề thầy cô gõ (CR-S4-16, NG-6) | NHẬN. Đề mới nằm trọn trong chữ thầy cô đã gõ ở phiên (tin nhắn, ghi chú, chữ sửa tay lúc nhận; so như PO-116 điểm 5) thì "AI soạn", kể cả nhận nguyên văn (hẹp lại PO-114 điểm 1). **NỢ-SOL-S4-01:** chữ gõ ở màn "Chỉnh nháp" và đề từ ảnh đã bỏ, chưa xử lý. Vừa | Harry: 100% là AI soạn cả đề; đề của thầy cô thì không phải | Dev BE: áp phép so ở đường nhận đề xuất, ca kiểm. Dev FE: không |
| 9 · đổi đáp số ở "Chỉnh nháp" / "Soát lời giải" (CR-S4-26) | NHẬN NỢ, không sửa đợt này. **NỢ-SOL-S4-02:** hai màn giữ hai bản đáp số; "Soạn đề" hiện và chốt đáp số của nó, dấu đúng với cái nó hiện. Vừa | Đồng bộ hai màn là việc thiết kế; thầy cô vẫn thấy đáp số sẽ lưu trước khi chốt | Không ai đợt này. Delivery Lead: ghi vào danh sách nợ |
| 10 · hoàn tác đổi đáp số (CR-S4-17) | NHẬN: là LỖI, phải sửa. Một lần hoàn tác trả đáp số, lời giải về đúng bản trước; màn và đề chốt dùng số đó. Cao | PO-115 điểm 2: hoàn tác là về bản trước; chốt sai đáp số là lỗi nội dung | Dev BE: trả cả đáp số của phiên, ca kiểm đáp số (không chỉ cờ). Dev FE: không |
| 11 · đầu khối bản nháp từ bài kho (CR-S4-23) | **ĐỔI** (chốt đúng chữ; thêm trường). Mọi bước tài liệu: **"Từ tài liệu"**. Trộn: **"Từ tài liệu · có bước AI bổ sung"**. Mọi bước AI: **"AI soạn"**. Bản nháp KHÔNG ghi tên tài liệu và trang (bài gốc vẫn ghi đủ như PO-99). Cao | Đúng nhóm chữ của bài gốc; thầy cô nhìn là biết phần lớn lời giải từ tài liệu; tên và trang xem ở bài gốc | Dev BE: bản nháp trả nguồn theo bước (`source` / `mixed` / `ai`) nếu chưa có. Dev FE: `draftHead` hiện đúng ba chữ (hiện không có đầu khối khi toàn tài liệu); ca kiểm |
| 12 · câu hỏi về hình hiện hai lần (CR-S4-25) | NHẬN: chỉ hiện một lần, trong thẻ câu hỏi. Cao | Hai câu giống nhau đọc như lỗi | Dev FE: ẩn dòng báo khi trùng câu hỏi trong thẻ. Dev BE: không |
| 13 · tin "đề xếp lớp M" bị gấp ở màn hẹp (Dev FE) | **ĐỔI**: thêm một dòng ngay trên bản nháp, dưới tiêu đề thẻ bản nháp và TRÊN chữ đề, màu cảnh báo, ở mọi cỡ màn. Đúng chữ: **"Đề vừa tạo được xếp lớp M, không phải lớp N đang lọc. Thầy cô kiểm lại trước khi dùng."** Còn sau khi tải lại trang; mất khi bỏ thẻ lớp, lớp đề khớp lớp lọc hoặc bỏ bản nháp. Tin trong trao đổi giữ nguyên. Vừa | Harry: nhìn màn là hiểu; bản nháp không có thẻ lớp nên ở màn hẹp thầy cô không biết đề lệch lớp | Dev BE: trường cảnh báo lớp trên bản nháp (tính mỗi lần xem theo thẻ đang lọc). Dev FE: hiện dòng đó; ca kiểm 390 px |
| 14 · tệp lớp bị cắt cụt (CR-S4-22; thẻ 127) | NHẬN. Nạp kho không bao giờ gỡ lớp chỉ vì tệp lớp thiếu dòng: bài không có dòng thì giữ lớp cũ, báo số bài, thoát mã 1; bài có dòng thì cập nhật theo dòng (kể cả dòng ghi không có lớp). Tệp vắng / rỗng như đang làm. "Bài không có dòng" được đếm theo PO-120 điểm 3 (làm rõ bởi PO-120). Cao | Mất lớp của 3.640 bài mà thoát 0 là hỏng bộ lọc không ai biết | Dev BE: mã, ca kiểm tệp 10 dòng. Dev FE: không |
| 15 · hai điểm Dev BE tự quyết (thẻ 127) | NHẬN cả hai: (c) đề đang mở không do AI tạo cũng tính là chữ thầy cô (nghĩa: không phải AI soạn); (d) lớp của đề AI tạo tính như lúc lưu, thiếu hình thì đọc từ chữ đề. Cao (c), vừa (d) | (c) AI trả lại đề có sẵn thì AI không soạn đề; (d) báo trên nháp và lớp sau khi lưu phải giống nhau | Không ai phải làm thêm |

**Ví dụ nghiệm thu**
- 1: phiên mới, gõ "thể tích khối chóp, không lấy các bài lớp 12" (hoặc "the tich khoi chop, khong lay cac bai lop 12") → thẻ "Lớp 11". Gõ "không phải là lớp 12" → "Lớp 11". Gõ "không lấy lớp 12, lớp 11 thôi" → "Lớp 11". Đang có thẻ "Lớp 12", gõ "bỏ lớp 12" → mất thẻ lớp; gõ "bỏ các bài lớp 12" → "Lớp 11". Gõ "các loại bài lớp 12" (hoặc "cac loai bai lop 12") → "Lớp 12".
- 2: đang có thẻ "Lớp 11", gõ "bỏ lọc lớp và tìm hình trụ" (hoặc "bo loc lop va tim hinh tru") → mất thẻ lớp, có thẻ hình trụ. Gõ "không lọc lớp nữa" / "bo loc lop di" → mất thẻ lớp.
- 3 (mỗi câu một phiên mới): "lang tru lop 11" → "Lớp 11" + "Hình lăng trụ"; "the tich khoi lang tru lop 12" → "Lớp 12" + lăng trụ; "hinh tru lop 12" → "Lớp 12" + hình trụ; "tru lop 12" → "Lớp 11"; "tim bai tru lop 12" → "Lớp 11"; "lang tru, tru lop 12" → "Lớp 11" + lăng trụ.
- 4: đang ở trang 2 sau "chứng minh đường thẳng vuông góc với mặt phẳng hình chóp", gõ "tìm bài lớp 10" (hoặc "tim bai lop 10", "không lấy bài lớp 10") → thẻ, 12 bài, trang giữ nguyên; thấy "Kho chưa có bài lớp 10…".
- 5: bấm "bài khác" rồi bấm nút "Lớp 11" (hoặc gõ "lớp 11" / "lop 11") → danh sách ở trang đầu.
- 6: tạo đề A → gõ "sửa đáp số thành 80°", nhận → "Tạo mới" ra lại đề A, giải được → đáp số của AI và "AI soạn 100%"; lượt giải hỏng → vẫn 80° và "AI soạn".
- 7: đề A → nhận nguyên văn đề B → đổi đáp số → hoàn tác hai lần → đề A ghi "AI soạn" (chấp nhận).
- 8: "Tạo mới với AI" → gõ "thay đề bằng: Cho hình chóp S.ABC có SA vuông góc với đáy" (hoặc bản không dấu "thay de bang: Cho hinh chop S.ABC co SA vuong goc voi day") → AI đề xuất đúng chữ gõ → nhận → "AI soạn", không có "100%".
- 9: mở nháp AI ở "Chỉnh nháp", đổi đáp số → về "Soạn đề" vẫn thấy đáp số cũ và "AI soạn 100%" (nợ đã biết, không mở lỗi).
- 10: đáp số 60°, gõ "sửa đáp số thành 80°" (hoặc "sua dap so thanh 80°"), nhận, bấm hoàn tác → màn ghi 60°, chốt đề lưu 60°, "AI soạn".
- 11: "Dùng bài" `lop11-056` → đầu khối bản nháp "Từ tài liệu · có bước AI bổ sung".
- 12: màn 390 px, phiên mới, gõ "bỏ lọc lớp" (hoặc "bo loc lop") → câu hỏi về hình hiện đúng một lần.
- 13: màn 390 px, đang lọc "Lớp 11", "Tạo mới với AI" ra đề lớp 12 → không mở "Xem trao đổi" vẫn thấy "Đề vừa tạo được xếp lớp 12, không phải lớp 11 đang lọc. Thầy cô kiểm lại trước khi dùng." trên chữ đề.
- 14: nạp kho với tệp lớp còn 10 dòng → báo số bài giữ lớp cũ, thoát mã 1; lọc "Lớp 11" vẫn ra bài như trước.
- 15: đang mở bài kho lớp 11, AI tạo trả lại đúng chữ đề đó → "AI soạn", không có "100%".

### PO-119 · Chốt 5 điểm còn lại sau lượt bấm thử đầu SOL-S4 (29/12; K-GEOSOL135; TEST-SOL-S4 v1.00; tất cả TẠM; lời Harry thắng)
Đếm lại 29/12 trên `materials/input/items/*.jsonl`: 3.650 bài; `has_figure` 597; có `figure_file` 128.

| # · điểm | Quyết định (TẠM) · tin cậy | Lí do | Ai làm gì |
|---|---|---|---|
| 1 · bài có hình của tài liệu mà app không hiện (BUG-S4-04) | **Hướng B**, làm ngay trong giai đoạn 4 (khác mặc định A của Delivery Lead). Mọi bài kho `has_figure` = true hiện đúng chữ **"Đề gốc có hình vẽ; app chưa hiện hình của tài liệu."** ngay trên chữ đề, khi mở bài và trên bản nháp "Dùng bài" còn giữ nguyên chữ đề đó. Không phân loại bài "dựa vào hình" / "tham khảo"; không thêm vào thẻ danh sách; không hiện ảnh. Quá 60 phút thì dừng, chuyển về A và ghi nợ. Không rút bài (bỏ hướng C). **NỢ-SOL-S4-03:** hiện hình của tài liệu, chờ Harry. **NỢ-SOL-S4-04:** bản thầy cô tự lưu từ bài có hình chưa mang dòng báo. Vừa | Thầy cô đang thấy đề hỏi "trong hình vẽ" kèm lời giải và đáp án "khớp" mà không có hình, không có lời nào báo. Dòng này đúng với cả bài chỉ "tham khảo", và còn đúng dù Harry trả lời thế nào cho tới khi hình được hiện. A để nguyên chỗ gây hiểu sai; C bắt đọc tay và mất bài | Dev BE: trả cờ "đề gốc có hình" (kho hiện chỉ lưu `figure_file`, phải lưu thêm từ `has_figure` và nạp lại), hợp đồng, ca kiểm. Dev FE: hiện dòng, ca kiểm 390 px. BA: thêm tiêu chí. Tester: thử lại |
| 2 · đổi đáp số ở "Chỉnh nháp" không sang "Soạn đề" (BUG-S4-02 = CR-S4-26) | **Vẫn là nợ NỢ-SOL-S4-02**, không sửa trong giai đoạn 4. Ưu tiên **High**: việc đầu của đợt kế; nêu rõ trong danh sách hạn chế khi demo. Vừa | Đã tái hiện: thay đổi đã nhận không vào đề chốt. "Soạn đề" vẫn hiện đúng đáp số sẽ lưu trước khi chốt (khác CR-S4-17, hoàn tác là lỗi phải sửa). Đồng bộ hai màn cần thiết kế, không vá nhanh được | Delivery Lead: ghi danh sách nợ, mức High. BA: ghi vào bảng hạn chế |
| 3 · bs2-118: AC-S4-44 lệch BR-S2-01 (NX-02) | **Màn đúng.** Bài tự luận ghi "Chưa so bằng máy"; sửa tiêu chí. Vẫn giữ "Đề có thể có nhiều đáp án", nêu cả hai đáp số, không "Khớp". Cao | BR-S2-01 xét tự luận trước "không có đáp án"; một luật cho mọi bài | BA: sửa AC-S4-44. Tester: không mở lỗi |
| 4 · tin "Chưa có bài lớp 11 …" còn sau "Bỏ lọc lớp" (NX-04) | **Nhận như hiện tại**, không thêm tin. Vừa | Phần trao đổi là lịch sử; thẻ lớp đã mất và danh sách có bài nên trạng thái hiện tại đọc được | Không ai |
| 5 · AC-S4-21, 68, 71, 72 chưa thử trên màn | **Nhận "đã kiểm ở tầng API, chưa kiểm trên màn"**; không chặn đóng giai đoạn 4; không dựng dữ liệu riêng. Trạng thái trong bảng giữ TBD. Cao | Kho thật và AI giả lập không dựng được; đã có ca tự động tầng API cho cả bốn | Tester: ghi vào mục "Chưa kiểm", kèm tên ca API. BA: không |

**Ví dụ nghiệm thu**
- 1: mở `bs2-63` (hoặc `bs2-57`) → thấy "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." trên chữ đề; "Dùng bài" → bản nháp cũng có dòng đó. Mở `lop11-056` → không có dòng.
- 3: mở `bs2-118` → "Chưa so bằng máy", không có "Đề không có đáp án để so", không có "Khớp".
- 4: đang lọc "Lớp 11" còn 0 bài, bấm "Bỏ lọc lớp" → danh sách có bài, mất thẻ lớp; tin cũ vẫn nằm trong trao đổi.

**Câu cho Harry (Delivery Lead đưa lên bảng):** "Kho có 597 bài mà đề gốc có hình vẽ; app chưa hiện hình nào, trước mắt chỉ ghi một dòng báo. Anh có cho app hiện hình chụp từ tài liệu không? Tốn gì: mới có tệp hình cho 128 bài (469 bài phải cắt thêm), ảnh phải để ngoài kho mã công khai, và anh chịu phần quyền dùng ảnh. Anh được gì: thầy cô làm và kiểm được những bài đề dựa vào hình. Cần anh trả lời: Cho hiện / Chưa. Không trả lời thì mặc định: chưa hiện, giữ dòng báo."

### PO-120 · Chốt 6 điểm sau đợt sửa máy chủ theo PO-118 và story v1.04 (29/12; K-GEOSOL139; tất cả TẠM; lời Harry thắng)
Cả 5 điểm 1–5 NHẬN đúng mặc định Delivery Lead; điểm 6 là đính chính ví dụ. Không điểm nào bắt Dev đổi so với mặc định.

| # · điểm | Quyết định (TẠM) · tin cậy | Lí do | Ai làm gì |
|---|---|---|---|
| 1 · "bo de / bo cau hoi / bo bai tap lop N" gõ không dấu | NHẬN: hiểu là "bộ đề / bộ câu hỏi / bộ bài tập", tức LỌC lớp N. Là ngoại lệ (c) của PO-118 điểm 1: riêng ba cụm này bản không dấu không giống bản "bỏ …" có dấu. "bỏ đề lớp N" có dấu vẫn LOẠI; "bộ đề lớp N" vẫn lọc N. Vừa | Không dấu thì không phân biệt được "bộ" và "bỏ"; "bộ đề lớp 12" là cách nói quen, "bỏ đề lớp 12" hiếm. Hiểu sai thì thẻ "Lớp N" hiện trên màn, bấm đổi hoặc bỏ được | Không ai (mã và ca kiểm đã có). Dev BE: ghi ngoại lệ này vào hợp đồng §14.1 ở lần sửa kế. Tester: không mở lỗi |
| 2 · "loại bỏ lớp N" | NHẬN: LOẠI lớp N, không phải bỏ lọc. Ngoại lệ (a) của PO-118 điểm 1 chỉ áp cho "bỏ lớp N" đứng không. Vừa | Chữ "loại" nói rõ ý bỏ bài của lớp đó, cùng nghĩa "loại lớp N" | Không ai |
| 3 · nạp kho, tệp lớp thiếu dòng | NHẬN: chỉ đếm và báo (thoát mã 1) những bài ĐANG có lớp mà tệp thiếu dòng; bài chưa từng có lớp không tính. Cao | PO-118 điểm 14 nhằm chặn mất lớp; bài chưa có lớp thì không mất gì, đếm vào chỉ làm số báo nhiễu | Không ai |
| 4 · nguồn lời giải của đề thầy cô tự lưu từ bài kho | NHẬN: lời giải còn đúng của bài kho (bỏ khác biệt khoảng trắng) thì theo nguồn bài kho, bài trộn hiện "Từ tài liệu · có bước AI bổ sung"; đã sửa lời giải thì hiện theo "ai" hoặc "source" của chính bản đó, không còn "trộn". Vừa | Cùng một lời giải thì cùng một nguồn; đã sửa thì không biết bước nào còn của bài kho nên không gắn nhãn trộn theo bài cũ | Không ai |
| 5 · hoàn tác về đúng chữ đề gốc (AC-S4-100) | NHẬN: dòng "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." HIỆN LẠI. Máy chủ tính mỗi lần xem: bản nháp từ bài kho có hình và chữ đề đang hiện trùng chữ đề bài đó (bỏ khác biệt khoảng trắng) thì có dòng. Cao | PO-119 điểm 1: "còn giữ nguyên chữ đề đó" nói về chữ đang hiện, không nói lịch sử sửa | Dev BE: tính theo chữ đề đang hiện, ca kiểm sửa rồi hoàn tác (K-GEOSOL137). Dev FE: không lưu trạng thái "đã ẩn". BA: bỏ chữ "chờ PO xác nhận" ở AC-S4-100 ở lần sửa kế |
| 6 · ví dụ PO-116 điểm 3 | Đính chính tại chỗ: bỏ "thấy đề có thẻ Lớp 12 · chương trình cũ", thay bằng dòng cảnh báo ngay trên chữ đề. Cao | Bản nháp không có thẻ lớp (PO-118 điểm 13) | Tester: thử theo ví dụ đã sửa |

**Ví dụ nghiệm thu**
- 1: mỗi câu một phiên mới, gõ "bo de lop 12" → thẻ "Lớp 12"; gõ "bỏ đề lớp 12" → "Lớp 11"; gõ "bo cac de lop 12" → "Lớp 11".
- 2: đang có thẻ "Lớp 12", gõ "loại bỏ lớp 12" (hoặc "loai bo lop 12") → thẻ "Lớp 11".
- 3: nạp kho với tệp thiếu dòng của 2 bài đang có lớp và 1 bài chưa từng có lớp → báo 2 bài, thoát mã 1; chỉ thiếu dòng của bài chưa có lớp → không báo bài đó.
- 4: "Dùng bài" `lop11-056` rồi lưu → mở bản lưu thấy "Từ tài liệu · có bước AI bổ sung"; sửa lời giải rồi lưu → không còn chữ "có bước AI bổ sung".
- 5: "Dùng bài" `bs2-63` → có dòng báo; sửa một chữ trong đề → mất dòng; bấm hoàn tác → dòng hiện lại.
- 6: chọn "hình chóp" và "Lớp 11", "Tạo mới với AI" ra đề mặt cầu ngoại tiếp → thấy dòng "Đề vừa tạo được xếp lớp 12, không phải lớp 11 đang lọc. Thầy cô kiểm lại trước khi dùng." trên chữ đề.

### PO-121 · Băng cảnh báo của lời giải trên BẢN NHÁP đi cùng chiều với đầu khối (29/12; K-GEOSOL142; TẠM, tin cậy vừa; lời Harry thắng)
Lỗi: "Dùng bài" `lop11-056` cho đầu khối "Từ tài liệu · có bước AI bổ sung" mà băng ghi "Lời giải của AI — cần thầy cô kiểm lại" (ảnh `ux/sol-s4/that-nhap-tu-bai-tron.png`). Harry giai đoạn 1: rõ cái nào từ tài liệu, cái nào do AI.

**1 · Chữ băng trên bản nháp** (nguyên văn; bản nháp = khối lời giải không mở từ bài kho)

| Đầu khối (PO-118 điểm 11, không đổi) | Băng khi chưa đủ lượt kiểm, chưa bị báo sai | Màu |
|---|---|---|
| "Từ tài liệu" | "Lời giải theo đề gốc" (giữ) | xanh như hiện nay |
| "Từ tài liệu · có bước AI bổ sung" | **"Có bước AI soạn — thầy cô kiểm lại cả lời giải"** (mới) | vàng |
| "AI soạn" | "Lời giải của AI — cần thầy cô kiểm lại" (giữ) | vàng |
| "AI soạn 100%" | "Lời giải của AI — cần thầy cô kiểm lại" (giữ) | vàng |

- Thứ tự thắng, với mọi loại đầu khối: (1) bị báo sai: "Có thầy cô báo sai, cần kiểm lại"; (2) đủ lượt kiểm: "Lời giải đã được N thầy cô kiểm"; (3) bảng trên. Đầu khối KHÔNG đổi theo (1), (2).
- Câu mới không nhắc biểu tượng AI và không kê "(ý …)" vì bản nháp hiện chữ liền, không chỉ được bước nào; nên ghi "cả lời giải". Màn 390 px được xuống dòng.
- Bộ đếm "x/3 thầy cô đã kiểm", "Tôi đã kiểm, đúng", "Báo sai" giữ cách tính hiện nay. Không đổi máy chủ, không đổi hợp đồng: web đọc `solutionOrigin` = "mixed".
- Bác: (a) giữ câu cũ: nói ngược đầu khối; (b) dùng câu PO-100: chỉ tới biểu tượng không có trên màn; (c) bỏ băng ở bản nháp trộn: mất cảnh báo cho các bước AI.

**2 · Băng của BÀI KHO** (bước "Tìm đề"): KHÔNG đổi, giữ PO-100 (câu theo PO-112, "… kiểm lại các bước có biểu tượng AI").

**3 · Icon AI ở từng bước trên bản nháp:** KHÔNG làm đợt này, ghi nợ **NỢ-SOL-S4-06**, ưu tiên **High**, PIC PO xếp vào đợt kế. Người dùng thấy gì khi còn nợ: bản nháp là chữ liền, không biết bước nào của AI; muốn xem icon từng bước thì mở bài gốc ở "Tìm đề". Lý do: đợt này chỉ còn vòng sửa cuối; giữ OUT của PO-112 và PO-115 điểm 5.

**Mục cũ bị thay (chỉ cho bản nháp; bài kho giữ nguyên):**
- PO-100: câu băng bài trộn và câu "Bài toàn AI giữ…" nay chỉ quyết bản trộn của BÀI KHO; bản nháp trộn theo bảng trên.
- PO-111, gạch "Băng trạng thái … giữ nguyên", và PO-115 điểm 6 "trộn giữ … băng PO-100": bản nháp trộn dùng câu mới. Phần còn lại giữ.
- PO-118 điểm 11 (đầu khối) không đổi.

**Ví dụ nghiệm thu** (mỗi ví dụ: bấm "Dùng bài" ở "Tìm đề", đọc hai dòng đầu khối lời giải dưới "Bản nháp")
1. `lop11-056` (trộn): "Từ tài liệu · có bước AI bổ sung" / "Có bước AI soạn — thầy cô kiểm lại cả lời giải". Không còn chữ "Lời giải của AI".
2. `lop11c7-ttsv-p15-vd16` (mọi bước từ tài liệu): "Từ tài liệu" / "Lời giải theo đề gốc".
3. `thithu-2025-haugiang1-tn4` (AI): "AI soạn" / "Lời giải của AI — cần thầy cô kiểm lại".
4. Bản nháp ở ví dụ 1, bấm "Báo sai" và gửi: đầu khối giữ nguyên / "Có thầy cô báo sai, cần kiểm lại".
5. Đối chứng bài kho: mở `lop11-056` ở "Tìm đề": băng vẫn là "Có phần AI soạn … thầy cô kiểm lại các bước có biểu tượng AI".

**Ai làm gì**

| Ai | Việc |
|---|---|
| Dev FE | Sửa chữ băng cho bản nháp `solutionOrigin` = "mixed" (`logic.ts` / `ItemPanel.tsx`), sau hai nhánh báo sai và đủ lượt kiểm; thêm ca kiểm ví dụ 1, 4, 5 |
| BA | Thêm tiêu chí theo bảng và ví dụ 1–5 vào story; ghi NỢ-SOL-S4-06 vào phần nợ |
| Người bấm thử | Lượt 2: thử ví dụ 1–5, ví dụ 1 thêm ở màn 390 px |

### PO-122 · Lớp cho 5 mã cha và phân xử bản soát lần 3 (29/12; K-GEOSOL146; REVIEW-CODE-S4 v1.02; tất cả TẠM; lời Harry thắng)

**1 · Lớp cho 5 mã câu hỏi "cha trần"** (tin cậy cao; `C.MC` vừa)

| Mã | Lớp | Ghi chú cho bảng |
|---|---|---|
| `C.GT` | 11 | chắc (6 mã con đều 11) |
| `C.TT` | 11 | chắc (3 mã con đều 11); đề khối tròn vẫn theo luật khối tròn: 12, chương trình cũ |
| `C.MC` | 12, chương trình cũ | chưa chắc (`sure` = false, như 2 mã con) |
| `O.DT` | 12 | chắc (2 mã con đều 12) |
| `O.MP` | 12 | chắc (2 mã con đều 12) |

- Nhận đúng đề nghị của Tech Lead: chỉ thêm 5 dòng vào `GRADE-MAP.json` (chép `grades`, `sure`, căn cứ từ mã con), không đổi mã Java. Lý do: mọi mã con cùng lớp nên không phải đoán; kho có 0 câu mang 5 mã này.
- **Luật chung cho mã thêm sau này:** (a) mọi mã `C.*`, `O.*` trong `taxonomy.json` phải có một dòng trong bảng (có ca kiểm, thiếu thì đỏ); (b) mã cha lấy lớp chung của MỌI mã con, một con "chưa chắc" hoặc các con khác `sure` thì cha "chưa chắc"; (c) các con khác lớp thì cha để rỗng (`grades` = []) và ghi nợ có tên chờ PO chốt, không lấy gộp, không đoán; (d) thêm mã con khác lớp vào một cha đang có lớp thì xét lại dòng của cha.
- Bác: để cả năm rỗng (một ý mang mã cha làm cả bài biến mất khi lọc lớp).

**Ví dụ nghiệm thu**
1. Đề hình chóp, một ý chỉ có mã `C.GT` → bài có thẻ "Lớp 11"; lọc "Lớp 11" thấy, lọc "Lớp 12" không thấy.
2. Hình chóp, ý "Tính bán kính mặt cầu" (chỉ `C.MC`) → "Lớp 12 · chương trình cũ"; bài có thêm ý lớp 11 thì "Lớp 11, 12", không còn rỗng.
3. Đề trong Oxyz chỉ có mã `O.MP` hoặc `O.DT` → "Lớp 12".
4. Đề hình trụ chỉ có mã `C.TT` → "Lớp 12 · chương trình cũ".

**2 · Phân xử bản soát lần 3** (mức: theo bản soát; "nợ" = không sửa đợt này)

| Mục | Phân xử · tên nợ · mức nợ | Người dùng thấy gì khi còn nợ / hành vi đúng | Phụ trách |
|---|---|---|---|
| CR-S4-27 (vừa) | **Sửa ngay** (K-GEOSOL147) | Đúng: bài gốc không còn trong kho thì phiên vẫn mở, nhắn / nhận / hoàn tác được, KHÔNG có dòng báo hình | Dev BE |
| CR-S4-28 (vừa) | **Sửa ngay** (K-GEOSOL147) | Đúng theo AC-S4-107: bản thầy cô lưu từ bài trộn `lop11-056`, mở ở "Tìm đề", đầu khối "Từ tài liệu · có bước AI bổ sung" | Dev BE |
| CR-S4-29 | Nợ NỢ-SOL-S4-07 · Low | Phiên dài (khoảng 50 lượt), sau khi bấm nút lớp thì "bài khác" đứng ở trang 1; mở phiên mới là hết | Dev BE, đợt kế |
| CR-S4-30 | Nợ NỢ-SOL-S4-08 · Low | Gõ lại điều kiện đang có thì danh sách về trang 1; bấm "bài khác" để xem tiếp | Dev BE, đợt kế |
| CR-S4-31 | Nợ NỢ-SOL-S4-09 · Medium | Bấm tạo hai lần và AI trả nguyên chữ bài kho cả hai lần thì lần hai ghi nhầm "AI soạn 100%" (nói quá phần AI, cảnh báo vẫn còn) | Dev BE, đợt kế |
| CR-S4-32 | Nợ NỢ-SOL-S4-10 · Medium | Hai thẻ trình duyệt cùng hoàn tác / nhận một lúc trên một nháp: đáp số trong lời giải có thể lệch đáp số ở màn và bản chốt; một người dùng một thẻ không gặp | Dev BE, đợt kế |
| NG-7 | Nợ NỢ-SOL-S4-11 · Low | Vài câu loại lớp ngoài danh sách PO-118 bị hiểu ngược; thẻ lớp hiện trên màn, thầy cô bấm sửa | PO thêm cụm khi gặp thật |
| NG-8 | Nợ NỢ-SOL-S4-12 · Low | Gõ không dấu "khoi non tru cau lop 12" ra thẻ "Lớp 11"; bấm thẻ đổi lại | Dev BE, đợt kế |
| NG-9 | Nợ NỢ-SOL-S4-13 · Medium | Nếu AI thật viết lại đề thầy cô dán (thêm dấu, `$`) thì đề đó ghi "AI soạn 100%"; chưa chứng minh xảy ra | Người bấm thử thử với AI thật khi có |
| NG-10 (a) | **Không phải nợ, bắt buộc khi triển khai**: sau V894 chạy nạp kho và kiểm `itemsWithFigure` = 597 | Quên nạp thì không bài nào có dòng báo hình | Người triển khai |
| NG-10 (b) | Nợ NỢ-SOL-S4-14 · Low | Phiên mở từ bài trộn trước bản này ghi "AI soạn" tới khi "Dùng bài" lại | Không ai làm thêm |
| NG-11 | Gộp vào NỢ-SOL-S4-05 (thêm 7 mã bài ở bản soát để soát tay) | Bài đó không có dòng báo "đề gốc có hình" | BA, đợt kế |

- Không kéo mục nhẹ hay nghi ngờ nào lên "sửa ngay" (tin cậy vừa): hiếm hoặc thầy cô tự gỡ được; thêm thay đổi trước bản dựng cuối là thêm rủi ro. CR-S4-31, 32, NG-9 để Medium vì làm sai nhãn hoặc đáp số, làm đầu đợt kế.

**3 · "Báo sai" hiện ở mọi nơi có cùng bản lời giải: CHỦ Ý, không đổi, không ghi nợ** (tin cậy vừa)
- Khoá lượt kiểm băm CẢ chữ đề VÀ chữ lời giải (`LegoSolutionService.hash`), nên chỉ lan sang bài cùng đề cùng lời giải, không phải mọi bài trùng lời giải. Đếm gộp mọi trường, chỉ trả con số, không trả người (TECH-LEGO-UX §3(g); giữ tiếp ở PO-101, PO-104).
- Người dùng thấy: một thầy cô ở trường bất kỳ bấm "Báo sai" thì bản đó, kể cả bài kho gốc, hiện "Có thầy cô báo sai, cần kiểm lại" cho mọi người, tới khi đủ 3 lượt "đúng" sau lần báo (luật 26/12).
- Lý do: cùng đề cùng lời giải thì cùng chỗ sai; cảnh báo thừa chỉ tốn 3 lượt kiểm, thiếu cảnh báo thì có thể dạy sai. Không cần câu hỏi cho Harry.

**4 · Ai làm gì**

| Ai | Việc |
|---|---|
| Dev BE | Thêm 5 dòng vào `GRADE-MAP.json` theo điểm 1 và ca "mọi mã của cây có trong bảng"; sửa CR-S4-27, 28 (K-GEOSOL147) |
| BA | Thêm tiêu chí cho ví dụ 1–4 ở điểm 1 và hành vi CR-S4-27; ghi NỢ-SOL-S4-07…14 và 7 mã NG-11 vào phần nợ của story |
| Người bấm thử | Lọc lớp một đề tạo trong app có ý "Tính bán kính mặt cầu"; CR-S4-28 với `lop11-056`; NG-9 nếu có AI thật |
| Người triển khai | NG-10 (a) |

### PO-123 · Bản thầy cô lưu từ bài kho: ba điểm đội tự quyết khi sửa CR-S4-27, 28 (29/12; K-GEOSOL152; tất cả TẠM; lời Harry thắng)

Cả 3 điểm NHẬN hành vi đang có (máy chủ bc8a71b, web 7cd5230). Không ai phải sửa mã.

| # · điểm | Quyết định (TẠM) · tin cậy | Lý do | Người dùng thấy gì | Ai làm gì |
|---|---|---|---|---|
| 1 · bài gốc bị gỡ khỏi kho rồi thầy cô mới chốt (CR-S4-27) | NHẬN: lưu như "đề thầy cô đã chỉnh" (`chinh-sua`), giữ mã bài gốc. Mở bản lưu thì đầu khối và băng theo nguồn đã ghi lúc lưu, không tra từng bước: bài gốc toàn tài liệu là "Từ tài liệu" / "Lời giải theo đề gốc"; bài gốc trộn hoặc AI là "AI soạn" / "Lời giải của AI — cần thầy cô kiểm lại". Vừa | Không còn bài gốc để đối chiếu thì không nói "có bước AI bổ sung"; bài trộn nghiêng về phía phải kiểm | Đầu khối và băng như cột trước, không kèm tên tài liệu, số trang; cuối khối "Nguồn: Đề thầy cô đã lưu"; không có dòng báo hình. Báo sai và đủ lượt kiểm vẫn thắng như PO-121 | Dev BE, Dev FE: không. BA: thêm tiêu chí (kiểm ở tầng API) |
| 2 · thầy cô đổi đáp số, chữ lời giải không đổi (CR-S4-28) | NHẬN: nguồn lời giải vẫn theo bài kho. Vừa | Đầu khối nói nguồn của CHỮ LỜI GIẢI, chữ không đổi thì nguồn không đổi (PO-120 điểm 4); đáp số mới đã mang nhãn "máy chưa kiểm", không được gọi là đáp án của đề. PO-114 điểm 1 chỉ quyết dấu "AI soạn 100%" | Đáp số mới ở dòng "Đáp số (máy chưa kiểm)", đầu khối "Từ tài liệu" hoặc "Từ tài liệu · có bước AI bổ sung" như cũ. Chưa có lời nhắc khi đáp số mới lệch kết quả cuối trong lời giải: **NỢ-SOL-S4-15**, Low | Dev BE, Dev FE: không. BA: thêm tiêu chí, ghi NỢ-SOL-S4-15. NỢ-SOL-S4-02 giữ nguyên |
| 3 · băng và đầu khối của bản lưu `gv-…` ở "Tìm đề" | NHẬN: dùng bảng băng và đầu khối của PO-121, không dùng câu PO-100; giữ dòng "Nguồn: Đề thầy cô đã lưu". Vừa | Bản lưu là chữ liền, không có biểu tượng AI để chỉ; PO-121 đã định nghĩa bản nháp là khối lời giải không mở từ bài kho nên bản lưu thuộc loại đó | Bản trộn: "Từ tài liệu · có bước AI bổ sung" / "Có bước AI soạn — thầy cô kiểm lại cả lời giải", không kèm tên nguồn ở đầu khối | Dev FE: không. BA: thêm tiêu chí; ghi NỢ-SOL-S4-06 gồm cả bản lưu `gv-…` |

**Ví dụ nghiệm thu**
- 1: "Dùng bài" `lop11-056`, nạp kho không còn `lop11-056`, rồi chốt → mở bản lưu thấy "AI soạn" / "Lời giải của AI — cần thầy cô kiểm lại". Cùng cách với `lop11c7-ttsv-p15-vd16` → "Từ tài liệu" / "Lời giải theo đề gốc". (Suy từ mã, chưa chạy.)
- 2: "Dùng bài" `lop11-056`, chỉ đổi đáp số ý b ở "Soạn đề", chốt → bản lưu hiện đáp số mới "(máy chưa kiểm)", đầu khối vẫn "Từ tài liệu · có bước AI bổ sung".
- 3: "Dùng bài" `lop11-056`, chốt nguyên văn, mở bản lưu ở "Tìm đề" → hai dòng như ảnh `ux/sol-s4/that-ban-luu-tu-bai-tron.png`, không có chữ "biểu tượng AI".

### PO-124 · Phân loại các điểm của lượt bấm thử 2 trên bản cuối (29/12; K-GEOSOL155; TEST-SOL-S4 v1.02, SO-CHUOI v1.00; tất cả TẠM; lời Harry thắng)

**1 · BUG-S4-06, bài không có đáp số chung không chốt được: SỬA NGAY** (mức High; tin cậy vừa)
- Lý do: 491 / 3.650 bài (đếm của phiên điều phối 29/12 05:55: tự luận 254, trắc nghiệm 107, đúng sai 90, trả lời ngắn 40) có lời giải từng bước mà thầy cô không dùng được; nhiều bài (chứng minh, đáp số theo ý) vốn không có một đáp số chung. Thay điều kiện "đủ đáp số" (ghi chú "PO §3" trong mã) của nút "Chốt đề".
- Hành vi mới: "Chốt đề" bật khi bản nháp CÓ lời giải và KHÔNG còn đề xuất chờ; không đòi đáp số chung. Áp cho mọi bản nháp. Chưa có lời giải hoặc còn đề xuất chờ thì vẫn mờ.
- Người dùng thấy gì: bản nháp có lời giải mà không có đáp số chung, ở đúng chỗ ô đáp số (màu vàng như "máy chưa kiểm"), trên màn bản nháp và màn sau khi chốt, hiện nguyên văn: **"Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."** Có đáp số thì như hiện nay, không có câu này. Không ghép đáp số từng ý thành đáp số chung, không nhờ AI sinh thêm. Màn "Tìm đề" không đổi.
- Ai làm gì: Dev FE: điều kiện nút và câu trên. Dev BE: ca API chốt một bài đáp số rỗng (mã hiện không đòi đáp số, đọc mã, chưa chạy); nếu đỏ thì sửa. BA: thêm tiêu chí. Người bấm thử: chốt `bs1-0`, rồi mở bản lưu ở "Tìm đề" và "Kho của tôi" (hai nơi này chưa ai thử với bài không đáp số).
- Ví dụ: "Dùng bài này" `bs1-0` → thấy câu trên, "Chốt đề" bấm được và lưu được. `lop11-056` → vẫn hiện đáp số, không có câu trên. Một bài đáp số rỗng đang có đề xuất chờ → nút mờ.

**2 · Bản lưu đã đổi đáp số vẫn ghi "Đáp số:": SỬA NGAY** (tin cậy vừa; chưa ai thấy trên màn, suy từ mã)
- Lý do: yêu cầu gốc của Harry là nhận ra kết quả nào từ tài liệu; số thầy cô tự gõ không được đứng như đáp số của tài liệu. PO-123 điểm 2 tin màn đã ghi "máy chưa kiểm" là SAI với bài toàn tài liệu hoặc đã đủ lượt kiểm.
- Hành vi mới (thay phần "Người dùng thấy gì" và lý do về nhãn ở PO-123 điểm 2): mở bản lưu `gv-…` ở "Tìm đề" thì ô đáp số LUÔN ghi **"Đáp số (máy chưa kiểm):"** (màu vàng), kể cả bản lưu nguyên văn và bản đã đủ lượt kiểm. Đầu khối, băng, bài kho: không đổi. Không thêm trường máy chủ, không so đáp số với bài gốc.
- Chấp nhận: bản lưu nguyên văn của bài tài liệu cũng ghi "máy chưa kiểm" (nhắc thừa, rẻ hơn thiếu); bản lưu chỉ chủ nhân thấy.
- Ai làm gì: Dev FE: sửa nhãn cho mã `gv-`, ca kiểm. Dev BE: không. BA: thêm tiêu chí, rà tiêu chí nào đang đòi "Đáp số:" ở bản lưu. Người bấm thử: ví dụ dưới, rồi "Dùng bài" bản lưu đó và đọc nhãn trên bản nháp.
- Ví dụ: "Dùng bài" `lop11-021`, chỉ đổi đáp số, chốt, mở bản lưu ở "Tìm đề" → "Đáp số (máy chưa kiểm):" + số mới; đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc". Mở chính `lop11-021` → nhãn như trước.
- Không gộp: NỢ-SOL-S4-02 (đáp số ở "Chỉnh nháp" không sang "Soạn đề") và NỢ-SOL-S4-15 (đáp số lệch kết luận trong lời giải) giữ nguyên.

**3 · Mục không dựng được trên màn với AI giả lập: NHẬN** (tin cậy vừa)
- Lý do: như PO-118 điểm 5 và PO-119 điểm 5, mỗi mục đã có ca tự động tầng API.
- Phạm vi: AC-S4-85 nhánh "lượt giải hỏng", AC-S4-87 gõ không dấu, AC-S4-93, 94, 108, 120, 121. Người dùng: không đổi gì.
- Điều kiện: các ca tự động nêu tên trong hai báo cáo phải chạy xanh ở lượt kiểm cuối (lượt bấm thử chưa chạy chúng); trạng thái trong bảng giữ TBD, ghi "đã kiểm ở tầng API, chưa kiểm trên màn". Ca nào đỏ hoặc không có thì mở lại.
- Ai làm gì: phiên điều phối chạy các ca đó (ví dụ `LegoGradeSaidTest.bareParentCodes`, `LegoStepSolutionIT.differentSavedSolutionHasOwnOrigin`). Ví dụ: AC-S4-121 qua ca đầu; AC-S4-108 qua ca sau, trên bản lưu từ `lop11-056`.

**4 · Ba nhận xét**

| Mục | Phân loại | Lý do | Người dùng thấy gì | Ai làm gì | Ví dụ |
|---|---|---|---|---|---|
| NX-06 · 390 px, cả khối lời giải cuộn ngang chung | GHI NỢ **NỢ-SOL-S4-16**, Low | Đọc được hết (mục 26 Đạt); sửa cách cuộn là việc thiết kế | Công thức dài phải vuốt ngang, không có dấu hiệu còn cuộn | Dev FE, đợt kế | bản nháp `lop11-056` ở 390 px |
| NX-07 · không có nút "Bỏ lọc lớp" khi danh sách có bài | NHẬN | PO-110 chỉ đặt nút đó ở trạng thái 0 bài; còn lại bỏ lọc bằng thẻ, như mọi nhãn khác | Bấm thẻ "Lớp …" → "Bỏ điều kiện này"; 0 bài thì có nút "Bỏ lọc lớp" | Không ai | `bs1-0` đang lọc "Lớp 11": bỏ bằng thẻ |
| NX-08 · bài không có nhãn hình không lên gợi ý | GHI NỢ **NỢ-SOL-S4-17**, Medium | Bài đã vào kho mà tìm không ra; chưa đếm số bài, gắn nhãn là việc dữ liệu | Không thấy bài đó trong "Bài gợi ý" | BA đếm và đề nghị nhãn, đợt kế | `bs2-63` |

**5 · Để biết: NHẬN.** BUG-S4-11 đã sửa theo PO-118 điểm 12 (commit 71fce67) và đồng ý áp cả màn hẹp khi mở khung trao đổi: câu hỏi của thẻ hiện đúng một lần (ví dụ phiên mới, "lớp 11 và 12"). AC-S4-67, 90: chiều "xếp lớp 12, không phải lớp 11" nhận ca tự động, BA sửa câu tiêu chí.

Không có điểm nào cần chủ sản phẩm.

### PO-125 · Phân loại các điểm sau PO-124: bản soát mã lần 4 và câu hỏi của phiên điều phối (29/12; K-GEOSOL162; REVIEW-CODE-S4 v1.03, story v1.08; tất cả TẠM; lời Harry thắng)

Số liệu điểm 1: phiên điều phối đếm từ CSDL dev 29/12 06:25. Chưa điểm nào dưới đây PO thấy trên màn; người bấm đang thử.

**1 · CR-S4-34, bài có cờ chốt được mà bản nháp mất dòng cảnh báo: SỬA NGAY** (Medium; tin cậy vừa)
- Lý do: Harry 28/12 bài nghi sai thì "làm cảnh báo", không chặn; vậy giữ cho chốt và cảnh báo phải đi theo bài.
- Hành vi mới: áp cho CẢ 95 bài có cờ (18 bài không đáp số và 77 bài có đáp số). Bản nháp "Dùng bài này" còn đúng chữ đề bài kho (bỏ khác biệt khoảng trắng), và màn sau khi chốt, hiện các dòng cảnh báo của cờ NGUYÊN VĂN như bài kho đang hiện: "Đề thiếu dữ kiện, chưa ra được đáp số" · "Nghi đáp án của đề sai" · "Đề có thể có nhiều đáp án" · "Đề tự mâu thuẫn" · "Đáp án tuỳ cách làm tròn" (cờ chặn khác dùng câu sẵn có của nó; bài có đáp án tính lại thì dùng dòng "Đáp án in trong tài liệu: …" của PO-107 như bài kho). Màu vàng, gần ô đáp số. Đề đã sửa thì mất dòng, như dòng báo hình. Khi đã hiện câu của cờ chặn (ví dụ "Đề thiếu dữ kiện…") thì KHÔNG hiện "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (thay phần đó ở PO-124 điểm 1); các cờ còn lại vẫn hiện cả hai.
- Ai làm gì: Dev BE: bản nháp trả cờ của bài gốc theo cách của `figureNotice`. Dev FE: hiện bằng bảng câu sẵn có. BA: thêm tiêu chí. Người bấm: ví dụ dưới; nếu bản nháp của bài có đáp số đã hiện sẵn dòng cờ thì không làm trùng. Quá 60 phút thì dừng, chuyển thành nợ cùng NỢ-SOL-S4-18 và nêu trong hạn chế khi demo.
- Đợt kế: **NỢ-SOL-S4-18** (Medium): bản lưu `gv-…` mở ở "Tìm đề" chưa mang dòng cờ.
- Ví dụ: "Dùng bài" `oxd5-116` → thấy "Đề thiếu dữ kiện, chưa ra được đáp số", không có câu "không có đáp số chung", chốt được, màn sau chốt vẫn có dòng. `l11d4-108` → "Đề tự mâu thuẫn" cùng câu "không có đáp số chung". `bs2-118` → "Đề có thể có nhiều đáp án".

**2 · BUG-S4-12, chốt lại từ bản lưu của mình thì đáp số / lời giải mới bị bỏ không báo: SỬA NGAY, hướng B** (High; tin cậy vừa)
- Lý do: màn báo đã chốt với số mới mà bản lưu giữ số cũ là làm thầy cô tin sai; báo rõ là cách sửa nhỏ nhất, ghi đè kéo theo lượt kiểm, nhãn nguồn, phiên bản lời giải, chưa làm an toàn được ở giai đoạn chốt.
- Hành vi mới: mọi trường hợp máy định trả bản lưu cũ mà không ghi gì, nếu đáp số hoặc chữ lời giải (bỏ khác biệt khoảng trắng) KHÁC bản cũ thì không chốt, hiện nguyên văn: **"Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này và app chưa ghi đè được đáp số hay lời giải. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt."** Bản nháp giữ nguyên, không hiện màn "đã chốt". Không khác gì thì chốt như hiện nay. Đường "Dùng bài này" lại bài kho không đổi.
- Ai làm gì: Dev BE: trả lỗi xung đột kèm câu trên, ca kiểm. Dev FE: chỉ sửa nếu câu không hiện nguyên văn. BA: thêm tiêu chí. Người bấm: ví dụ dưới.
- Đợt kế: **NỢ-SOL-S4-19** (Medium): ghi đè bản lưu (phương án A), phải quyết cùng lúc lượt "đã kiểm" và nhãn nguồn.
- Ví dụ: chốt `lop11-021` thành bản lưu; mở bản lưu → "Dùng bài" → chỉ đổi đáp số → "Chốt đề" → thấy câu trên, mở lại bản lưu vẫn số cũ. Không đổi gì → chốt như cũ.

**3 · CR-S4-33, thẻ "AI soạn (giả lập)": NHẬN** (Low; tin cậy vừa)
- Lý do: thẻ là dạng giả lập của dấu "AI soạn 100%", khớp định nghĩa Harry 29/12; chỉ có khi chạy AI giả lập.
- Người dùng: bản nháp từ bản lưu của đề AI soạn có thẻ; đề AI đã đổi đáp số thì mất thẻ (dòng "AI giả lập" đầu màn vẫn còn). AI thật: không có thẻ.
- Ai làm gì: BA sửa AC-S4-160 thành "thẻ hiện khi và chỉ khi bản nháp đang là 'AI soạn 100%'". Không sửa mã. Ví dụ: "Dùng bài" `lop11-056` → không có thẻ.

**4 · Bản lưu không có đáp số chung ở "Tìm đề": NHẬN** (Low; tin cậy vừa)
- Lý do: giống bài kho không đáp số, không thêm câu mới ở giai đoạn chốt.
- Người dùng: không có ô đáp số; "Đáp số (máy chưa kiểm):" chỉ khi có đáp số; câu "Bài không có đáp số chung …" chỉ ở bản nháp và màn sau chốt.
- Ai làm gì: không ai. Ví dụ: bản lưu từ `bs1-0` mở ở "Tìm đề" → không có ô đáp số.

**5 · AC-S4-87 gõ không dấu "sua dap so thanh 80°": GHI NỢ NỢ-SOL-S4-20** (Low; tin cậy cao)
- Lý do: AI giả lập chỉ đọc câu có dấu, AI thật chưa được chủ sản phẩm cho chạy.
- Người dùng: chưa biết với AI thật; bản có dấu đã đúng. Giữ TBD "cần AI thật". Đây là cách xử lý chữ "không có ca thì mở lại" ở PO-124 điểm 3.
- Ai làm gì: người bấm thử cùng lượt AI thật đầu tiên. Ví dụ: đề AI mới, gõ "sua dap so thanh 80°".

**6 · Ba nghi ngờ (quyết trước, áp khi người bấm xác nhận đúng như mô tả)**

| Mục | Phân loại (mức) | Lý do | Hành vi | Ai làm gì | Ví dụ |
|---|---|---|---|---|---|
| NG-12 · câu trả lời chỉ là câu hỏi hiện ở cả bong bóng và thẻ | NHẬN (Low) | Cắt đi thì bong bóng rỗng, mất lượt trả lời | Hiện cả hai; "đúng một lần" chỉ áp khi câu trả lời có câu báo đứng trước (thay phần đó ở PO-124 điểm 5) | BA sửa BR-S4-14 | phiên mới, gõ "hình chóp" khi máy chỉ hỏi lại: câu hỏi ở bong bóng và thẻ |
| NG-13 · bong bóng cũ bị cắt câu hỏi rồi hiện lại | SỬA NGAY (Low) | Lịch sử trao đổi không được đổi theo thẻ; sửa một chỗ | Chỉ cắt ở bong bóng trả lời CUỐI CÙNG; bong bóng cũ luôn hiện nguyên chữ. Không câu mới | Dev FE | hai phiên lượt "lớp 11 và 12": bong bóng lượt đầu giữ nguyên câu hỏi |
| NG-14 · bản nháp ghi "Đáp số:" cho số thầy cô tự gõ | SỬA NGAY (Medium) | Cùng lý do PO-124 điểm 2: số tự gõ không đứng như số của tài liệu | Bản nháp mở từ bản lưu `gv-…`, và màn sau chốt của nó, LUÔN "Đáp số (máy chưa kiểm):". Đề "Tạo mới với AI" đã đổi đáp số mà máy chưa kiểm số mới: cũng câu đó | Dev BE (trạng thái kiểm của bản nháp); BA thêm tiêu chí | "Dùng bài" bản lưu từ `lop11-021` → "Đáp số (máy chưa kiểm):" |

**7 · Gõ lại nguyên chữ đề mà bản lưu không lên gợi ý: GHI NỢ NỢ-SOL-S4-21** (Medium; tin cậy thấp, chưa điều tra)
- Lý do: tách khỏi NỢ-SOL-S4-17 vì chưa biết cùng nguyên nhân; bản lưu vẫn mở được bằng thẻ nên không chặn.
- Người dùng: gõ lại đề của mình mà có lúc không thấy bản lưu trong "Bài gợi ý"; chọn thẻ thì thấy.
- Ai làm gì: người bấm ghi mã bản lưu và chữ đã gõ; Dev BE tìm nguyên nhân đợt kế, nếu đúng là thiếu nhãn hình thì gộp vào NỢ-SOL-S4-17. Ví dụ: bản lưu từ `lop11-056`, gõ lại nguyên đề.

Không có điểm nào cần chủ sản phẩm.

### PO-126 · Phân loại các điểm của lượt bấm thử 3; lượt PO cuối của giai đoạn 4 (29/12; K-GEOSOL166; TEST-SOL-S4 v1.03, SO-CHUOI v1.01; tất cả TẠM; lời Harry thắng)

**1 · BUG-S4-13, "Đề ghi" ở "Soát lời giải" của bản lưu cũ bị đổi theo bản nháp mới: GHI NỢ NỢ-SOL-S4-22** (High; tin cậy vừa). Riêng câu báo: **SỬA NGAY**
- Lý do: lỗi có từ trước; sửa gốc đổi cách cấp bản nháp (1–2 giờ, đụng số thẻ ở "Kho của tôi", màn này giai đoạn này không có lượt bấm) nên rủi ro hồi quy lớn hơn cái được. Nhưng câu báo của PO-125 không được nói thiếu.
- Câu mới, thay nguyên câu ở PO-125 điểm 2: **"Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở "Tìm đề" vẫn giữ đáp số và lời giải cũ; dòng "Đề ghi" ở "Soát lời giải" có thể đã đổi, thầy cô kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt."**
- Người dùng khi còn nợ: "Dùng bài" lại rồi đổi đáp số và nhận thì "Đề ghi" của bản lưu cũ đổi theo, kể cả khi app báo không lưu; đường bài kho vẫn chỉ báo "Đề này đã lưu rồi nên không lưu thêm.". "Tìm đề" giữ số cũ. Đưa vào hạn chế khi demo.
- Ai làm gì: Dev BE: đổi một chuỗi và ca so chuỗi. BA: sửa câu trong tiêu chí, ghi nợ. Người bấm / lượt kiểm cuối: so đúng câu. Đợt kế: sổ riêng cho bản nháp, làm cùng NỢ-SOL-S4-02, việc đầu đợt.
- Ví dụ: bản lưu `lop11-056`, "Dùng bài" bản lưu, đổi đáp số, "Chốt đề" → thấy câu mới.

**2 · BUG-S4-14, đang chờ đề xuất thì không có nút "Chốt đề": NHẬN** (Low; tin cậy cao)
- Lý do: vẫn không chốt được, hành vi có từ trước cho mọi bản nháp.
- Người dùng: hàng nút được thay bằng "Nhận / Sửa tay / Bác / Hoàn tác". Chữ "nút mờ" khi chờ đề xuất ở PO-124 điểm 1 được thay bằng "không có nút".
- Ai làm gì: BA sửa AC-S4-142. Ví dụ: `bs1-0` "Dùng bài này", nhắn "đổi AB thành 3a" → không có nút "Chốt đề".

**3 · BUG-S4-15 (= NG-12), lượt máy chỉ hỏi thì câu hỏi hiện hai lần: NHẬN** (Low; tin cậy vừa)
- Lý do: xác nhận PO-125 điểm 6; cắt đi thì bong bóng rỗng.
- Người dùng: câu hỏi ở bong bóng và ở thẻ, cả 1280 và 390 px; lịch sử trao đổi có thể đọc thấy một câu nhiều lần vì bong bóng cũ giữ nguyên chữ.
- Ai làm gì: BA sửa BR-S4-14; người bấm không tính là lỗi. Ví dụ: phiên mới gõ "hình chóp".

**4 · NX-09, cùng một bản lưu mà "Tìm đề" ghi "Từ tài liệu", "Kho của tôi" và "Soát lời giải" gắn "AI soạn": GHI NỢ NỢ-SOL-S4-23** (High; tin cậy vừa)
- Lý do: trái yêu cầu gốc của Harry về nhãn nguồn, nhưng lệch về phía phải kiểm (nói quá phần AI), và hai màn thư viện đã ngoài phạm vi (PO-109, PO-112).
- Người dùng: ở hai màn đó bản lấy từ tài liệu vẫn mang "AI soạn"; trang chi tiết "Kho của tôi" chỉ có đề, lời giải xem qua "Soát lời giải"; không có câu "Bài không có đáp số chung …". Muốn biết nguồn thì mở ở "Tìm đề". Đưa vào hạn chế khi demo.
- Ai làm gì: BA sửa AC-S4-145 ("có đề; lời giải xem qua Soát lời giải"), ghi nợ; đợt kế làm cùng nợ cảnh báo của PO-109. Ví dụ: bản lưu `bs1-0`.

**5 · AC-S4-149, bản lưu đủ lượt kiểm vẫn ghi "máy chưa kiểm": NHẬN** (Low; tin cậy cao)
- Lý do: trên màn không dựng được (chỉ chủ nhân kiểm, 1/3); có ca đơn vị phủ.
- Người dùng: không đổi gì. Trạng thái "đã kiểm ở tầng đơn vị, chưa kiểm trên màn", ca phải xanh ở lượt kiểm cuối.
- Ai làm gì: BA ghi vào bảng kiểm tầng dưới. Ví dụ: bản lưu `thithu-2025-haugiang1-tn4` ở 1/3 → "Đáp số (máy chưa kiểm): C".

**6 · Gõ nguyên chữ đề không tìm ra bài: GHI NỢ, giữ hai nợ riêng** (Medium; tin cậy vừa)
- Lý do: hai đường khác nhau. NỢ-SOL-S4-17 là đường thẻ (bài không có nhãn hình); NỢ-SOL-S4-21 nay mở rộng thành "gõ nguyên đề không phải đường tìm bài tin được", cho cả bài kho lẫn bản lưu (thay phạm vi ở PO-125 điểm 7).
- Người dùng (nói trong hạn chế khi demo, không thêm chữ trên màn): tìm bằng tên hình, đại lượng cần hỏi và thẻ, không gõ nguyên đề; bài không có nhãn hình có thể không tìm ra bằng đường nào.
- Ai làm gì: BA ghi nợ và đếm; Dev BE đợt kế. Ví dụ: kho `bs2-57` gõ nguyên đề không ra; bản lưu `bs2-60` gõ nguyên đề không lên, chọn thẻ thì lên.

Không có điểm nào cần chủ sản phẩm trả lời; NỢ-SOL-S4-22, 23 phải được nêu khi demo.

### PO-127 · Phân loại các điểm của lượt bấm thử 4 trên bản cuối (29/12; K-GEOSOL174; TEST-SOL-S4 v1.04, SO-CHUOI v1.02; bản d7d9587; tất cả TẠM; lời Harry thắng)

Không điểm nào SỬA NGAY, không đổi mã chạy.

**1 · BUG-S4-16, xin đổi sang đúng số sổ đang ghi ngầm thì máy trả "Tôi chưa rõ ý": GHI NỢ, vào NỢ-SOL-S4-22** (High như nợ gốc; lỗi Vừa; tin cậy vừa, nguyên nhân suy từ mã)
- Lý do: biểu hiện của NỢ-SOL-S4-22 và 02, không mất dữ liệu, có đường vòng; so với số trên màn (phương án b) vẫn để hai nguồn đáp số lệch nhau mà tốn thêm một vòng kiểm trọn trên bản đã qua bốn lượt bấm.
- Người dùng: sau khi đã đổi đáp số một lần (kể cả lần bị từ chối lưu), "Dùng bài" lại rồi xin đúng số đó thì nhận "Tôi chưa rõ ý. …", không có đề xuất; bản nháp có thể ghi số khác hoặc không ghi số. Đường vòng: đổi chữ đề rồi chốt, hoặc mở việc khác; xin một số khác thì được nhưng không ra đúng số muốn.
- Ai làm gì: BA ghi BUG-S4-16 vào NỢ-SOL-S4-22. Đợt kế: Dev BE sửa gốc (sổ riêng cho bản nháp), so với số đang hiện; xét lại câu "Tôi chưa rõ ý…" khi số xin trùng số đang hiện. Đợt này không đổi câu.
- Ví dụ: bản lưu `lop11-021` 80°, "Dùng bài", đổi 70° bị từ chối, "Dùng bài" lại bản lưu, nhắn "sửa đáp số thành 70°".

**2 · BUG-S4-18, dòng cờ không vàng: NHẬN** (Low; tin cậy cao)
- Lý do: cùng kiểu với dòng cờ ở thẻ bài kho; chữ "màu vàng" là chữ trong story, không phải thiết kế (thay chữ "Màu vàng" ở PO-125 điểm 1).
- Người dùng: chữ đậm, vạch trái cam đỏ, không nền. Ai làm gì: BA sửa AC-S4-161 và BR-S4-21 thành "cùng kiểu cảnh báo với dòng cờ ở thẻ bài kho". Ví dụ: `oxd5-116`.

**3 · NX-12, "giống hệt bài kho" ở AC-S4-168: NHẬN cách hiểu là các dòng của CỜ** (Low; tin cậy cao)
- Lý do: băng nguồn AI đã có luật riêng (PO-121: bản nháp chữ liền, chưa có icon từng bước).
- Người dùng: `lop11-056` ở thẻ kho "Có phần AI soạn (ý a, b) — … các bước có biểu tượng AI", ở bản nháp "Có bước AI soạn — thầy cô kiểm lại cả lời giải". Ai làm gì: BA sửa câu AC-S4-168.

**4 · NX-10, LaTeX thô màu đỏ ở "Soát lời giải" và đáp số thừa dấu `$`: GHI NỢ NỢ-SOL-S4-24** (Low; tin cậy thấp, chưa rõ nguyên nhân)
- Lý do: màn ngoài phạm vi, đề ở J-07 do AI giả lập soạn; tách khỏi NỢ-SOL-S4-23 vì là lỗi hiển thị công thức, không phải nhãn nguồn.
- Người dùng: dòng "AI giải" có thể hiện mã công thức thô; đáp số có thể lẫn dấu `$`. Ai làm gì: BA ghi nợ; đợt kế Dev FE (hiển thị) và Dev BE (dấu `$`), thử lại với AI thật. Ví dụ: `lop11-021`, "Soát lời giải" của bản lưu.

**5 · NX-11, "Thầy cô chọn hình trước khi chốt đề" mà không có chỗ chọn: NHẬN, ghi nhận, không phải lỗi** (Low; tin cậy vừa)
- Lý do: chỉ tới được bằng lối tắt của script (phiên không có nhãn lọc); đường thầy cô lưu được.
- Người dùng: không gặp. Ai làm gì: không ai; thấy đường thầy cô dẫn tới thì mở lỗi. Ví dụ: tìm bản lưu bằng chữ ở "Tìm đề", đổi đề, chốt → lưu được.

**6 · NX-13, người dùng không có trong CSDL thì mở phiên trả 500: GHI NỢ NỢ-SOL-S4-25** (Low; tin cậy vừa)
- Lý do: mới thấy với đường đăng nhập thử của chế độ dev; ca người dùng thật bị xoá khi phiên còn hạn chưa kiểm.
- Người dùng: "Hệ thống gặp lỗi, vui lòng thử lại sau.". Ai làm gì: BA ghi nợ kỹ thuật; Dev BE đợt kế kiểm ca người dùng bị xoá. Ví dụ: thẻ `/dev/token` cho người dùng chưa gieo.

**7 · AC-S4-68 và AC-S4-71 bị mở lại vì thiếu ca: NHẬN ở tầng API** (Low; tin cậy vừa)
- Lý do: Dev BE đã viết `LegoGradeIT.noWarningWhenMadeGradeCoversFilterOrIsUnknown` và `LegoGradeIT.oldSavedCopyShowsCatalogGradeInSuggestions`.
- Điều kiện: hai ca xanh trong lượt kiểm trọn (Dev báo xanh, PO chưa thấy lượt trọn). Giới hạn ghi vào bảng kiểm tầng dưới: AC-S4-68 nhánh "không tính được lớp" chỉ dựng bằng bài kho lớp rỗng, chưa dựng đường máy tự tính ra rỗng; chữ trên màn chưa kiểm.
- Ai làm gì: BA ghi bảng. Ví dụ: AC-S4-71, bản lưu chữ đề trùng bài kho hiện thẻ lớp như bài kho.

Sự thật đã biết, không phân loại lại: bản lưu `oxd5-116`, `bs2-118` không có dòng cờ (NỢ-SOL-S4-18); AI giả lập không soạn lại được mọi ý thêm (J-07), AI thật chưa thử.

**Những điều phải nói khi demo (PO-125, 126, 127):** (1) bản lưu mở ở "Tìm đề" chưa mang dòng cờ; (2) chưa ghi đè được bản lưu, muốn lưu bản mới thì đổi chữ đề; (3) "Đề ghi" ở "Soát lời giải" có thể đổi theo số chưa lưu, và xin lại đúng số đó có thể bị "Tôi chưa rõ ý"; đổi đáp số ở "Chỉnh nháp" không sang "Soạn đề" (NỢ-SOL-S4-02); (4) "Kho của tôi" và "Soát lời giải" còn gắn "AI soạn" cho bản từ tài liệu, công thức có thể hiện thô; (5) tìm bài bằng tên hình, đại lượng và thẻ, đừng gõ nguyên đề; (6) mới thử với AI giả lập.

Không có điểm nào cần chủ sản phẩm trả lời.

### PO-128 · "Tạo mới với AI" bản mới: loại câu mặc định, chữ gõ tự do, Oxyz, chữ cho thầy cô (29/12; K-GEOSOL221; DESIGN-CHANG-2 v1.00, PLAN-AI-SOAN-DE v1.08, REPORT-AI-GEN v1.01; tất cả TẠM; lời Harry thắng)

Áp cho luồng mới (công tắc `cau-v1`). Chữ lệnh đã đo không đổi; app thích nghi theo lệnh.

Bảy điểm còn mở sau mục này: xem PO-129.

| Điểm | Quyết định (TẠM) | Lý do | Cách đổi lại | Mức chắc |
|---|---|---|---|---|
| 1 · Loại câu khi thầy cô không nói | **Trắc nghiệm.** Gõ "tự luận" hoặc chọn câu hỏi chứng minh thì ra tự luận bằng luồng mới, luôn "Cần xem lại" | Bộ đo có 57 trắc nghiệm, 27 trả lời ngắn, 16 đúng / sai, 0 tự luận: mặc định phải là loại đã đo. Giữ luồng cũ cho tự luận thì phải nuôi hai luồng và câu ra không qua cổng kiểm nào của luồng mới (bác) | Đổi một mặc định ở chỗ lập phiếu; hoặc công tắc `cu` để về hẳn luồng cũ (chỉ ra tự luận) | Vừa |
| 2 · Chữ gõ tự do có số liệu | **Không đưa vào phiếu, báo rõ** (câu ở dưới) khi phiên có chữ gõ. Câu báo hiện ở ô trao đổi VÀ là dòng cuối dưới nhãn kiểm của bản nháp (màn 390 px không mở trao đổi vẫn thấy) | Luồng cũ chỉ ra tự luận và không qua cổng; chuyển qua lại theo chữ gõ thì cùng một nút cho hai kiểu kết quả, thầy cô không đoán được (bác). Máy không tách chắc được chữ nào đã thành điều kiện, nên câu báo viết dạng "Nếu …" | Công tắc `cu`; hoặc chặng sau mở bản lệnh mới có chỗ đọc chữ gõ rồi đo lại | Vừa; mất số liệu gõ là rủi ro High, phải nhìn lại sau lượt thầy cô dùng thử |
| 3 · Bài toạ độ Oxyz | **Giữ chặn** như PO-115 điểm 1 | Mở là đổi quyết định cũ và thêm việc ngoài chặng 2. Lý do cũ "app chưa tạo được" nay yếu đi (60 phiếu thử: nhóm G09 đạt 5 / 6, G10 đạt 6 / 6), nhưng chưa thử Oxyz qua app | Bỏ chặn ở máy chủ, trả lại nút ở màn, thử khói Oxyz; cần PO mới thay PO-115 điểm 1 | Cao |
| 4 · Chữ cho thầy cô | Chữ ở danh sách dưới | "Đã kiểm bằng máy" chỉ nói về đáp số; dòng ngay dưới nói kiểm bằng gì. Cổng không kiểm từng bước lời giải; 27 / 60 câu thử không có phép tính để máy tính lại | Đổi chuỗi ở máy chủ và web | Vừa |

**Chữ đã chốt** (điểm 4 và câu báo của điểm 2)

Nhãn:
- Đạt: **"Đáp số: đã kiểm bằng máy"** (xanh). Chỉ cho nháp của luồng mới; nháp khác giữ "Đáp số: đã kiểm chứng" và "Máy chưa kiểm".
- Trượt: **"Cần xem lại"** (vàng). Các dòng dưới nhãn không lặp lại chữ "Cần xem lại".
- Băng "Lời giải của AI — cần thầy cô kiểm lại" và dấu "AI soạn 100%" giữ nguyên (PO-111, PO-121), kể cả khi nhãn đạt.

Dòng dưới nhãn đạt (chọn một):
- Máy tính lại được, không phải câu đúng / sai: "Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy."
- Không có phép tính để máy tính lại: "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ."
- Câu đúng / sai có máy tính lại: "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề." (máy không so được số với chữ mệnh đề, nên không được ghi "máy tính lại đúng đáp số").

Dòng dưới nhãn "Cần xem lại" (nhiều lý do thì nối):
- "Máy tính lại không khớp đáp số."
- "AI giải lại ra đáp án khác." hoặc "AI giải lại ra đáp án khác ở ý b."
- "AI giải lại thấy đề có thể thiếu dữ kiện."
- "AI giải lại thấy các dữ kiện của đề mâu thuẫn nhau."
- "AI giải lại thấy có thể có nhiều đáp án đúng."
- "AI giải lại thấy đáp án có thể đổi theo cách làm tròn."
- "Chưa cho AI giải lại được để đối chiếu."
- "Đề gần giống bài <mã bài> đã có trong kho."
- "Câu tự luận: máy chưa kiểm được phần lập luận."
- Điều AI soạn tự ghi là chưa chắc (tối đa 3 mục): "AI còn chưa chắc: …"

Câu báo chữ gõ (điểm 2):
- "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa."

Chữ chờ:
- "AI đang soạn và kiểm đề, thường khoảng nửa phút, có khi lâu hơn…"

Câu báo khi không ra được đề (không tạo nháp, giữ nguyên điều kiện đã chọn):
- AI hỏng hai lần, hết giờ hoặc lỗi gọi: "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại."
- Hai lần vẫn sai hình hoặc đáy đã chọn: giữ câu đang dùng "AI đã ra đề hai lần vẫn sai điều kiện (…)".
- AI từ chối hai lần: "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại."

Ai phải đổi gì: Dev BE (BE-3) dùng đúng các chuỗi trên, thay các chuỗi ở DESIGN-CHANG-2 mục 3.5, 5.5, 6.3; thêm ca so chuỗi, gồm ca câu đúng / sai. Dev FE: nhãn đạt, hiện dòng dưới nhãn cả khi đạt, chữ chờ; việc này phải xong trước khi bật cho thầy cô (thiếu thì thầy cô không thấy kiểm bằng gì và câu báo chữ gõ).

**Điều phải nói với Harry:**
1. Không nói loại câu thì nay ra trắc nghiệm, không còn ra tự luận; muốn tự luận thì gõ "tự luận", câu đó luôn "Cần xem lại".
2. Số liệu gõ tay (ví dụ "SA = a√3/2") chưa được dùng khi tạo mới; app báo và để thầy cô sửa đề. Oxyz vẫn chưa tạo mới được.
3. "Đã kiểm bằng máy" là kiểm đáp số, không kiểm từng bước; có câu chỉ dựa vào một lượt AI giải lại.

### PO-129 · Bảy điểm còn mở của "Tạo mới với AI" bản mới (29/12; K-GEOSOL230; TEST-CAU-V1 v1.00 mục 5, DESIGN-CHANG-2 v1.00; bổ sung PO-128, không thay; tất cả TẠM; lời Harry thắng)

Chữ lệnh đã đo không đổi. Mọi chuỗi của PO-128 giữ nguyên.

Năm điểm sau bản soát mã (gồm nghĩa của câu "Nháp luồng cũ" ở điểm 5): xem PO-130.

| Điểm | Quyết định (TẠM) | Lý do | Cách đổi lại | Mức chắc |
|---|---|---|---|---|
| 1 · "Phiên có chữ gõ" (QC Q1) | Tính **mọi** tin thầy cô đã gửi trong phiên, kể cả tin chỉ gõ "tự luận" hay tin máy đã đọc hết thành điều kiện, và tin gõ khi đang chỉnh bản nháp. Chỉ bấm nút, chọn thẻ thì không tính | Máy không có luật tách chắc phần chữ chưa đọc. Báo thừa chỉ tốn một dòng viết dạng "có thể"; báo thiếu thì số liệu thầy cô gõ mất mà không ai biết (rủi ro High ở PO-128) | Chặng sau thêm luật bỏ cụm đã đọc rồi mới xét phần chữ còn lại | Vừa |
| 2 · Hai lần hỏng khác kiểu (QC Q2) | Chỉ dùng câu riêng khi **cả hai lần** hỏng cùng một lý do: hai lần sai hình / đáy, hoặc hai lần AI từ chối. Mọi trường hợp trộn: "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại." Câu sai hình / đáy không bao giờ thành bản nháp, kể cả khi lần kia hỏng | Câu riêng bảo thầy cô đổi điều kiện; khi chỉ một lần như vậy thì chưa đủ cơ sở, bấm tạo lại là việc đúng | Đổi chỗ chọn câu báo ở máy chủ | Cao |
| 3 · Lượt soạn lại hết giờ hoặc lỗi (QC Q3) | Không thêm gì về lượt hỏng. Thầy cô thấy các lý do của câu lần 1 (đã qua bước giải lại như điểm 4) | Lượt hỏng không nói gì về đề đang xem; thầy cô không làm được gì khác với thông tin đó | Thêm một dòng ở máy chủ | Cao |
| 4 · Máy tính lại trượt ở câu được giữ (QC Q4) | **Vẫn cho AI giải lại** mọi câu đem đưa cho thầy cô mà chưa được giải lại, kể cả câu lần 1 được dùng làm dự phòng, khi còn giờ và chưa quá 2 lượt chấm. AI ra khác thì thêm dòng lý do; ra cùng thì chỉ còn "Máy tính lại không khớp đáp số." (không thêm dòng khen). Không còn giờ hoặc lỗi gọi: thêm "Chưa cho AI giải lại được để đối chiếu." Câu lần 1 sắp bị soạn lại thì chưa cần giải | Khi đáp số có vấn đề, ý kiến thứ hai giúp thầy cô biết sai ở đâu; câu gần trùng kho mà chưa giải lại thì không được để thầy cô tưởng đáp số đã đối chiếu. Giá khoảng 0,7 xu và 7 giây, chỉ ở ca trượt (60 phiếu thử: 27 / 27 câu có phép tính đều khớp) | Bỏ lượt chấm ở nhánh trượt cổng 2 | Vừa |
| 5 · Ô đáp số của nháp luồng mới (Dev FE) | Đạt: **"Đáp số:"**. Cần xem lại: **"Đáp số (cần thầy cô kiểm):"**, giữ kiểu ô chưa kiểm. Nháp luồng cũ và trạng thái "Máy chưa kiểm" giữ "Đáp số (máy chưa kiểm):" | "Máy chưa kiểm" sai khi dòng dưới nhãn nói máy đã tính lại và thấy lệch. Chữ mới đúng với mọi lý do, kể cả tự luận và gần trùng | Đổi một chuỗi ở web | Cao |
| 6 · Chữ chờ khi công tắc về luồng cũ (Dev FE) | **Giữ** "AI đang soạn và kiểm đề, thường khoảng nửa phút, có khi lâu hơn…" cho cả hai luồng | Luồng cũ cũng có bước giải và kiểm (DESIGN-CHANG-2 mục 1, bước 8) nên câu không nói sai; không hứa bốn cổng. Web không phải biết công tắc | Web nhận thêm cờ luồng rồi chọn chữ | Vừa; chưa đo thời gian luồng cũ |
| 7 · Thầy cô nói "lớp 10" rồi bấm tạo | **Không chặn, không thêm dòng mới.** Tạo theo phiếu như thường (lớp của bài khuôn, không có thì 11); câu báo chữ gõ hiện như điểm 1 | Tra PO-110 và PO-115 điểm 3: không có thẻ "Lớp 10", nên phiên không bao giờ "đang lọc lớp 10"; lúc gõ, thầy cô đã được trả lời "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11." PO-116 điểm 3: lệch lớp thì không chặn. Câu "không phải lớp N đang lọc" không áp vì không có N. Không trái PO-110, 113, 116, 118 | Thêm một câu báo ở máy chủ khi phiên có "lớp 10" | Vừa |

**Chữ đã chốt**

Mới (1 chuỗi, ô đáp số của nháp luồng mới "Cần xem lại"):
- "Đáp số (cần thầy cô kiểm):"

Đổi: không chuỗi nào. Chuỗi dùng lại, giữ nguyên văn:
- "Đáp số:"
- "Đáp số (máy chưa kiểm):"
- "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại."
- "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại."
- "Máy tính lại không khớp đáp số."
- "Chưa cho AI giải lại được để đối chiếu."
- "AI đang soạn và kiểm đề, thường khoảng nửa phút, có khi lâu hơn…"

**Ai phải đổi gì**

| Ai | Việc |
|---|---|
| Dev BE (BE-3) | Điểm 1: câu báo chữ gõ khi phiên có ít nhất một tin thầy cô. Điểm 2: chọn câu báo theo lý do của cả hai lần. Điểm 3, 4: giải lại câu được giữ nếu chưa giải; không giải được thì thêm dòng "Chưa cho AI giải lại được…". Điểm 7: không làm gì thêm |
| Dev FE | Điểm 5: nháp `gen` và `machine = review` hiện "Đáp số (cần thầy cô kiểm):", ở bản nháp và màn sau chốt. Điểm 6: không đổi |
| QC | TC-CAU-03, 04, 05: giữ. Thêm ca Q2 (trộn hai kiểu hỏng thì ra câu "Chưa tạo được đề…"). TC-CAU-14 phiên thứ năm: có lượt chấm cho câu lần 1, vẫn có "Máy tính lại không khớp đáp số.". Thêm ca máy tính lại trượt ở lần 2 (có gọi chấm) và ca chữ ô đáp số theo hai trạng thái |

**Điều phải nói với Harry:**
1. Nháp "Cần xem lại" của luồng mới ghi "Đáp số (cần thầy cô kiểm):" thay vì "máy chưa kiểm".
2. Đã gõ bất cứ tin nào (kể cả chỉ "tự luận") thì đề mới có dòng báo chữ gõ có thể chưa được dùng.
3. Gõ "lớp 10" rồi tạo mới vẫn ra đề theo chương trình lớp 11 / 12, không chặn.

### PO-130 · Năm điểm sau bản soát mã của "Tạo mới với AI" bản mới (29/12; K-GEOSOL237; bổ sung PO-128, PO-129; tất cả TẠM; lời Harry thắng)

Chữ của hai lệnh AI đã đo không đổi. Không thêm tính năng ngoài chặng 2. Mọi chuỗi cũ giữ nguyên văn.

| Điểm | Quyết định (TẠM) | Lý do | Cách đổi lại | Mức chắc |
|---|---|---|---|---|
| 1 · Máy tính lại được số AI khai nhưng không so được với đáp án cuối (trắc nghiệm, trả lời ngắn) | **Chữ riêng** (ở dưới), thay câu Dev đang dùng tạm. Điều kiện đạt: số khai khớp, AI giải lại ra cùng đáp án. Nhãn vẫn **"Đáp số: đã kiểm bằng máy"**, ô ghi "Đáp số:" | Câu tạm "máy không tính lại được" sai vì máy có tính lại số liệu; câu của ca đúng / sai nói tới mệnh đề nên cũng không hợp. Nhãn giữ như ca không có phép tính (PO-128); dòng dưới nhãn nói đúng mức đã kiểm và nhắc xem kỹ | Đổi một chuỗi ở máy chủ. Muốn chặt hơn thì chuyển ca này sang "Cần xem lại" | Vừa; chưa đếm ca này gặp bao nhiêu lần |
| 2 · Ô đáp số của nháp luồng cũ (PO-129 điểm 5) | **Xác nhận cách web đang làm, không đổi mã.** Nháp luồng cũ đạt: "Đáp số:". Nháp cũ chưa đạt hoặc chưa kiểm: "Đáp số (máy chưa kiểm):". Câu "Nháp luồng cũ … giữ" ở PO-129 đọc theo nghĩa này | Ý của PO-129 là giữ hành vi trước đây cho luồng cũ; câu viết gộp nên đọc được hai nghĩa | Đổi chuỗi ở web | Cao |
| 3 · Hai câu AI soạn trùng phần dẫn | **Chấp nhận ở chặng này, ghi là giới hạn.** Dò trùng chỉ so với kho, không so với các nháp đã soạn trước. So thêm với nháp của cùng thầy cô là việc **chặng sau** | 1 cặp trong 60 câu thử, bốn phương án và điều hỏi khác nhau; so phần dẫn sẽ còn gắn cờ nhầm hai câu hỏi khác nhau trên cùng một hình. Thêm so nháp là tính năng ngoài chặng 2 | Chặng sau thêm bước so với nháp | Vừa; chưa đo ca một thầy cô tạo nhiều lần cùng điều kiện, là ca dễ trùng hơn |
| 4 · Bài khuôn Oxyz, câu hỏi nhóm O | **Đúng hướng Dev** (PO-115 điểm 1, PO-128 điểm 3): không bao giờ bốc bài Oxyz làm khuôn; phiếu không bao giờ mang miền Oxyz hay câu hỏi nhóm O. Thầy cô đang giữ một thẻ câu hỏi nhóm O, dù không chọn miền, bấm tạo mới thì nhận **đúng câu chặn Oxyz đang có**, không tạo nháp. Màn 0 bài cũng coi là bài Oxyz (không có nút "Tạo mới với AI") | Cả 849 bài kho có nhãn nhóm O đều là Oxyz, nên chọn thẻ đó là xin bài Oxyz. Lặng lẽ bỏ thẻ rồi ra bài khối đa diện là làm khác điều thầy cô chọn (bác). Chỗ chặn hiện chỉ nhìn miền; thẻ nhóm O chọn lần đầu chưa kéo theo miền | Cùng PO-128 điểm 3: bỏ chặn cần PO mới | Cao |
| 5 · Bài khuôn "chương trình cũ" | **Có, nhưng chỉ khi không còn bài khớp nào khác.** Còn bài khớp không phải chương trình cũ thì bốc trong số đó. Điều kiện chỉ khớp bài chương trình cũ thì **vẫn tạo**, dùng bài đó làm khuôn, nháp "Cần xem lại" kèm dòng lý do mới. Dòng này cũng hiện khi nháp được tính là chương trình cũ (kể cả khi không có bài khuôn). Không báo "không tạo được" | PO-110, PO-113, PO-116: bài chương trình cũ vẫn nằm trong lớp 12, vẫn tìm và lấy được, có thẻ riêng; chặn tạo mới sẽ trái cách đó. Bộ đo không có bài chương trình cũ nào nên không hứa "đã kiểm bằng máy". Giữ bài khuôn vì nhãn của bài thật sát điều thầy cô chọn hơn nhãn mặc định | Đo đủ thì bỏ dòng lý do; không muốn soạn loại này thì loại hẳn khỏi bài khuôn | Thấp; cần soạn thử một lô phiếu chương trình cũ (hình trụ, nón, mặt cầu ngoại tiếp) rồi đọc lại |

**Chữ đã chốt**

Mới (2 chuỗi, máy chủ):
- Dòng dưới nhãn đạt, ca điểm 1: "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa so được với đáp án, thầy cô nên xem kỹ."
- Dòng dưới nhãn "Cần xem lại", ca điểm 5 (nối với các lý do khác nếu có): "Dạng bài này thuộc chương trình cũ và chưa được thử kỹ với AI soạn, thầy cô nên xem kỹ."

Đổi: không chuỗi nào.

Dùng lại, giữ nguyên văn:
- "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề"
- "Đáp số: đã kiểm bằng máy"
- "Cần xem lại"
- "Đáp số:"
- "Đáp số (cần thầy cô kiểm):"
- "Đáp số (máy chưa kiểm):"
- "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ." (chỉ cho ca không có phép tính để máy tính lại, như PO-128)

**Ai phải đổi gì** (một lượt sửa)

| Ai | Việc |
|---|---|
| Dev BE | Điểm 1: thêm chuỗi và dùng cho ca so không được. Điểm 4: loại bài Oxyz khỏi bài khuôn; phiếu không mang miền Oxyz, câu hỏi nhóm O; chặn khi miền là Oxyz **hoặc** đang giữ thẻ nhóm O, cho cả hai luồng và nút ở màn 0 bài. Điểm 5: ưu tiên bài khuôn không phải chương trình cũ; thêm dòng lý do. Điểm 2, 3: không làm |
| Dev FE | Không đổi mã. Chỉ kiểm: nút ở màn 0 bài đi theo máy chủ |
| QC | Ca điểm 1 (chuỗi đúng, nhãn đạt); ca "Lớp 12" không bao giờ ra phiếu Oxyz; ca chỉ chọn thẻ nhóm O rồi bấm tạo (câu chặn, không nháp); ca hình trụ (có nháp, "Cần xem lại", dòng chương trình cũ); ca điều kiện khớp cả hai loại thì không bốc bài cũ. Ghi giới hạn điểm 3 vào bản thử |

**Điều phải nói với Harry:**
1. Bài AI soạn thuộc chương trình cũ (nón, trụ, mặt cầu ngoại tiếp) vẫn tạo được nhưng luôn "Cần xem lại", vì chưa đo.
2. AI soạn chưa dò trùng giữa các câu nó vừa soạn; một thầy cô tạo nhiều lần có thể gặp hai câu cùng phần dẫn.
3. Chọn thẻ câu hỏi toạ độ thì không tạo mới được, như Oxyz.

### PO-131 · Bảy điểm sau BE-3 và bản soát mã BE-3 của "Tạo mới với AI" bản mới (29/12; K-GEOSOL240; REVIEW-CHANG-2 v1.01 phần 2; bổ sung PO-128, PO-129, PO-130; tất cả TẠM; lời Harry thắng)

Chữ của hai lệnh AI đã đo không đổi. Không quyết việc bật luồng mới hay hạn mức mỗi ngày (thẻ H-23). Riêng dòng "AI còn chưa chắc: …" của PO-128 được thay bằng điểm 1; các chuỗi khác giữ nguyên văn.

| Điểm | Quyết định (TẠM) | Chuỗi nguyên văn thầy cô thấy | Lý do | Mức chắc |
|---|---|---|---|---|
| 1 · Ghi chú `chua_chac` ở nháp "Cần xem lại" | **Thay bằng một câu chung**, đúng một dòng dù AI ghi bao nhiêu mục; không hiện nguyên văn. Không có mục nào có chữ thì không thêm dòng. Vị trí như cũ (sau các lý do, trước câu báo chữ gõ) | "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải." (mới) | Nguyên văn có chữ nội bộ ("phiếu", "người soát") và lệnh đã đóng băng nên không sửa được từ gốc; bỏ hẳn thì thầy cô mất tín hiệu phải xem kỹ | Vừa |
| 2 · Nháp ĐẠT mà AI có ghi `chua_chac` | **Cố ý không hiện.** Không đổi mã | Không | Câu đã qua các cổng, gồm lượt giải lại độc lập; dòng "chưa chắc" dưới nhãn xanh nói ngược nhãn; băng "Lời giải của AI — cần thầy cô kiểm lại" vẫn còn | Thấp: chưa đếm bao nhiêu câu đạt có ghi chú và ghi gì |
| 3 · Lệch ở nhiều ý; nhiều mục chưa chắc | **Giữ** cách nối tên ý trong một dòng. Phần "mỗi mục một dòng, tối đa 3 mục" không còn, theo điểm 1 | "AI giải lại ra đáp án khác ở ý a, b." (giữ) | Một dòng đủ chỉ chỗ phải xem | Cao |
| 4 · Đáp án dài quá 100 ký tự | **Giữ: ô đáp số để trống**, không cắt chữ, không thêm chuỗi, nhãn kiểm giữ theo kết quả các cổng. Đáp án đọc ở lời giải. Ghi là giới hạn | Không | Cắt giữa công thức cho ra đáp số sai; nới ô là việc ngoài chặng 2 | Vừa: chưa đếm tần suất, chưa xem trên màn ca nhãn xanh mà ô trống |
| 5 · Thầy cô tự đổi đáp số | **Xác nhận.** Nháp mất dấu `gen` và mất "AI soạn 100%" (PO-111, PO-114 điểm 1); ô và nhãn theo trạng thái chưa kiểm, các dòng kiểm của đáp số cũ không còn hiện. Hoàn tác và dựng lại dấu giữ luật đang có (PO-115, PO-116) | "Máy chưa kiểm" và "Đáp số (máy chưa kiểm):" (đang có) | Đáp số đó không phải của AI và chưa qua cổng nào; "100%" chỉ cho bài AI soạn cả đề, đáp án, lời giải (Harry 29/12) | Cao |
| 6 · R-11, lượt tạo về muộn | **Bỏ kết quả về muộn.** Chỉ gắn vào phiên khi từ lúc bấm đến lúc xong không có gì đổi: nháp đang mở (đề, lời giải, đáp số), điều kiện đã chọn, tin của thầy cô. Có đổi thì không tạo nháp, không lưu vào "Của tôi", phiên giữ nguyên, thêm một tin trợ lý. Bấm hai lần hoặc hai tab: lượt xong trước được gắn, lượt sau bị bỏ. Giới hạn còn lại: bấm "Dừng" rồi không làm gì thì máy chủ không biết, kết quả vẫn được gắn. Luồng cũ (`cu`) không đổi | "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." (mới) | Việc thầy cô đang làm quý hơn câu về muộn; giữ câu đó ở chỗ khác là tính năng mới. Tiền AI của lượt đó vẫn mất | Vừa |
| 7 · R-12, trần 20 nháp mỗi giờ | **Kiểm trước khi gọi AI**, cả hai luồng; chạm trần thì không gọi lượt nào, không tạo nháp, giữ điều kiện. Kiểm lúc lưu vẫn giữ. Trần vẫn là 20, không thêm hạn mức mới | "Bạn thêm đề hơi nhanh, thử lại sau" (đang có) | Trả tiền cho câu chắc chắn bị từ chối là phí; chữ không đổi, chỉ báo sớm hơn | Cao |

**Chữ đã chốt**

Mới (2 chuỗi, máy chủ):
- "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải."
- "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại."

Bỏ: "AI còn chưa chắc: …".

**Ai phải đổi gì**

| Ai | Việc |
|---|---|
| Dev BE | Điểm 1: thay dòng ghép ghi chú bằng câu chung. Điểm 6: so phiên với lúc bấm trước khi tạo nháp và khi ghi phiên (luồng mới). Điểm 7: kiểm trần trước `cau.soan` và trước lượt AI đầu của luồng cũ. Điểm 2 đến 5: không làm |
| Dev FE | Không đổi mã. Kiểm tin trợ lý mới hiện ở ô trao đổi |
| QC | TC-CAU-13: đổi sang câu chung, đúng một dòng, không lọt nội dung ghi chú. Thêm ca về muộn (đổi điều kiện; sửa đề; hai lượt cùng chạy) và ca chạm trần (0 lượt gọi AI). Ghi hai giới hạn: điểm 4, và "Dừng" ở điểm 6 |

**Điều phải nói với Harry:** Nháp "Cần xem lại" không còn đọc ghi chú riêng của AI, chỉ còn một câu chung nhắc xem kỹ; câu soạn xong muộn sau khi thầy cô đã làm việc khác thì bị bỏ (tiền AI lượt đó vẫn mất). Trần 20 nháp mỗi giờ không phải hạn mức chi AI: lượt soạn hỏng vẫn tốn tiền mà không bị đếm (hạn mức chờ anh ở thẻ H-23).

### PO-132 · Ba điểm sau lượt chạy 30 ca đầu của "Tạo mới với AI" bản mới (29/12; K-GEOSOL244; TEST-CAU-V1-KET-QUA v1.00, mã f6304cc7; bổ sung PO-128, PO-130; tất cả TẠM; lời Harry thắng)

Chữ của hai lệnh AI đã đo không đổi. Không quyết việc bật luồng mới hay hạn mức mỗi ngày (thẻ H-23).

| Điểm | Quyết định (TẠM) | Chuỗi nguyên văn | Ai phải làm gì | Lý do | Mức chắc |
|---|---|---|---|---|---|
| 1 · BUG-CAU-01, câu tự luận | **Phương án (a): giữ hành vi hiện tại, không phải lỗi mã.** Chọn thẻ câu hỏi (kể cả quan hệ vuông góc, song song) không làm đề thành tự luận. Câu chữ mới của PO-128 điểm 1 ở dưới bảng | Giữ: "Câu tự luận: máy chưa kiểm được phần lập luận." | Dev BE, Dev FE: không làm. QC: sửa TC-CAU-06 thành hai phiên: chỉ chọn thẻ `C.VG.DT-MP` thì ra trắc nghiệm; gõ "chứng minh đường thẳng vuông góc mặt phẳng" thì ra tự luận, `machine=review`, có dòng tự luận và câu báo chữ gõ (PO-129 điểm 1) | Không thẻ nào ghi "chứng minh": thẻ nêu quan hệ hoặc điều được hỏi, câu trắc nghiệm vẫn hỏi được. Bộ đo 0 câu tự luận và câu tự luận luôn "Cần xem lại", nên không mở thêm đường ra loại chưa đo | Vừa: chưa biết thầy cô có chờ thẻ quan hệ ra bài chứng minh không; nhìn lại sau lượt dùng thử |
| 2 · BUG-CAU-02, nút ở phiên toạ độ | **Ẩn nút "Tạo mới với AI" ở mọi màn** của phiên miền Oxyz hoặc phiên đang giữ thẻ câu hỏi nhóm O (có bài gợi ý khớp đủ, bài gần nhất, 0 bài, 0 bài khi lọc lớp). Câu chặn ở máy chủ giữ nguyên cho lời gọi thẳng. Ở màn 0 bài không còn nút, câu mời bỏ vế "hoặc tạo đề mới" | Giữ: "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề". Câu rút gọn ở phiên toạ độ, màn 0 bài: "Thầy cô đổi điều kiện." | Dev BE: `actions` của phiên và `gradeEmpty.actions` không có `tao-moi` khi miền Oxyz hoặc giữ thẻ nhóm O (cùng điều kiện với chỗ chặn của PO-130 điểm 4). Dev FE: nút chỉ theo `actions` (bỏ vế tự hiện khi không khớp đủ ở `Suggestions.tsx`), nút chính không trỏ vào nút đã ẩn, đổi câu màn 0 bài khi không có nút. QC: TC-CAU-18 soát không có nút ở cả màn có bài gợi ý và màn 0 bài, thêm phiên chỉ giữ thẻ nhóm O; API vẫn 409 | Mời bấm rồi từ chối là hứa việc app không làm (PO-115 điểm 1, PO-128 điểm 3). Sửa nhỏ, trong chặng 2; lỗi có từ trước luồng mới hay không cũng không đổi quyết định | Cao |
| 3 · Đuôi "(mã yêu cầu: …)" ở câu báo lỗi | **Giữ** ở màn soạn đề, không đổi mã. Được coi là ngoại lệ cho phép khi soát chữ kỹ thuật (TC-CAU-24) | "(mã yêu cầu: …)" (đang có) | Dev BE, Dev FE: không làm. QC: ghi ngoại lệ này vào TC-CAU-24; ca vẫn chờ soát nốt các màn còn lại | Là khuôn báo lỗi chung của cả app, chữ nhỏ mờ, để tra nhật ký khi thầy cô báo lỗi; bỏ riêng một màn thì mất đầu mối và lệch các màn khác | Cao |

**PO-128 điểm 1, câu chữ mới** (thay câu "Gõ "tự luận" hoặc chọn câu hỏi chứng minh thì ra tự luận…"):

"Thầy cô không nói loại câu thì ra **trắc nghiệm**. Ra **tự luận**, bằng luồng mới, luôn "Cần xem lại", khi thầy cô gõ "tự luận", hoặc gõ yêu cầu chứng minh (câu có "chứng minh") mà không nói loại khác, hoặc nói không muốn trắc nghiệm mà không nói loại khác. Chọn thẻ câu hỏi không đổi loại câu."

**Điều phải nói với Harry:**
1. Muốn câu tự luận thì phải gõ "tự luận" hoặc gõ yêu cầu "chứng minh …"; bấm thẻ quan hệ (ví dụ đường thẳng vuông góc mặt phẳng) vẫn ra trắc nghiệm.
2. Bài toạ độ sẽ không còn nút "Tạo mới với AI"; thầy cô tìm bài trong Kho đề.

### PO-133 · Xác nhận bốn điểm phiên điều phối chốt tạm sau PO-132 (29/12; K-GEOSOL248; REVIEW-CHANG-2 v1.01 R-06, R-11, R-13; TEST-CAU-V1 v1.04 Q6 đến Q8; web e5b1e3ef; bổ sung PO-128, PO-131, PO-132; tất cả TẠM; lời Harry thắng)

Đồng ý cả bốn; điểm 2 thêm một luật cho rõ. Không chuỗi mới, không đổi chữ lệnh AI.

| Điểm | Quyết định (TẠM) | Chuỗi nguyên văn | Ai phải làm gì | Lý do | Mức chắc |
|---|---|---|---|---|---|
| 1 · Hai nút cùng gọi lệnh tạo | **Đồng ý, giữ.** Phiên toạ độ (miền Oxyz hoặc giữ thẻ nhóm O) ẩn cả "Tạo bản khác" và "Tạo bài tương tự", kể cả khi đang mở nháp từ bài kho. Màn đã lưu: nút chính là "Ra đề mới". PO-132 điểm 2 đọc là: mọi nút gọi lệnh tạo đề mới | Dùng lại: "Ra đề mới" | Dev FE: đã làm (`e5b1e3ef`), không đổi thêm. Dev BE: `actions` không có `tao-moi` ở phiên toạ độ **cả khi còn bài khớp đủ** (bản đang sửa mới bỏ ở ca 0 bài; web chỉ theo `actions` nên nút vẫn hiện). QC: TC-CAU-18 soát thêm hai nút này, ở nháp đang mở và màn đã lưu | Máy chủ từ chối cả ba nút như nhau; để lại là mời bấm rồi từ chối. Thầy cô vẫn sửa, lưu, chốt được nháp đang mở | Cao |
| 2 · "chứng minh" kèm "không tự luận" | **Đồng ý: trắc nghiệm.** Nói rõ "không tự luận" thì thắng mọi suy đoán ra tự luận, gõ trước hay sau chữ "chứng minh" đều vậy, kể cả khi cũng nói "không trắc nghiệm" mà không nói loại khác. Nói loại khác (đúng / sai, trả lời ngắn) thì theo loại đó; lần sau gõ lại "tự luận" thì ra tự luận | Không mới; câu báo chữ gõ hiện như PO-129 điểm 1 | Dev BE: sửa chỗ chọn loại câu (hiện còn ra tự luận, R-06). QC: thêm ca gõ "chứng minh đường thẳng vuông góc mặt phẳng, không tự luận" ra 4 phương án | Lời từ chối rõ ràng nặng hơn loại câu suy ra từ chữ "chứng minh". Câu PO-128 điểm 1 (chữ mới ở PO-132) đọc kèm luật này | Vừa; vế bị từ chối cả hai loại: thấp |
| 3 · Lượt giải lại hỏng ở lần soạn đầu (R-13) | **Đồng ý: không soạn lần hai** khi đã hết 2 lượt chấm; giữ câu lần đầu, "Cần xem lại", kèm lý do đang có | Đang có, ví dụ "AI giải lại ra đáp án khác." | Dev BE: đúng như bản đang sửa. QC: giữ TC-CAU-51 | Câu soạn lần hai không còn được giải lại nên chắc chắn "Cần xem lại"; đổi câu đã đối chiếu lấy câu chưa đối chiếu là thiệt, tốn thêm tiền và thời gian | Cao |
| 4 · Đổi điều kiện rồi đổi lại trong lúc chờ | **Đồng ý: vẫn tính là đã đổi**, bỏ kết quả | "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." | Dev BE: đúng hướng dấu thay đổi của phiên; chỉ mở màn hay tải lại thì dấu không được đổi. QC: giữ TC-CAU-55, thêm ca tải lại trang trong lúc chờ, đề vẫn được gắn | Câu báo vẫn đúng (đã có đổi); luật "có đụng là bỏ" dễ đoán, không đè lên việc thầy cô làm dở. So nội dung phải so cả nháp, lời giải, chat, dễ sót | Vừa: ca hiếm, chưa đếm; giá là tiền AI của một lượt |

**Điều phải nói với Harry:** Gõ "chứng minh …" kèm "không tự luận" thì ra trắc nghiệm. Trong lúc chờ mà thầy cô đụng vào điều kiện (kể cả đổi rồi trả lại như cũ) thì đề AI soạn xong bị bỏ, tiền lượt đó vẫn mất.

### PO-134 · Bốn điểm sau bản soát mã thẻ sửa B của "Tạo mới với AI" bản mới (29/12; K-GEOSOL253; REVIEW-CHANG-2 v1.03 mục 4.2 R-24, R-26, mục 3.4, 4.4; bổ sung PO-128, PO-131, PO-133; sửa PO-132 điểm 1; tất cả TẠM; lời Harry thắng)

Không chuỗi mới, không đổi chữ lệnh AI. Luật chặn bài toạ độ của PO-130 điểm 4 giữ nguyên.

| Điểm | Quyết định (TẠM) | Chuỗi nguyên văn | Ai phải làm gì | Lý do | Mức chắc |
|---|---|---|---|---|---|
| 1 · Bấm "Chốt đề" trong lúc chờ AI soạn đề khác | **Bỏ lượt soạn**, như mã hiện nay | Dùng lại: "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." | Dev BE, Dev FE: không làm. QC: thêm ca chốt đề trong lúc chờ: đề vẫn đang mở và đã chốt, không có nháp mới, có câu trên | Thầy cô vừa chốt đúng đề đang xem; tự thay đề trên màn ngay sau đó là bất ngờ. Cùng luật "có đụng là bỏ" (PO-133 điểm 4), không sửa mã. Tiền AI lượt đó mất | Vừa: ca hiếm, chưa đếm |
| 2 · Gõ "chứng minh …" rồi tin sau gõ "tính …" | **Yêu cầu mới nhất thắng: ra trắc nghiệm.** Một tin có cả "chứng minh" và "tính": **tự luận**. Luật đủ ở dưới bảng | Không mới; câu báo chữ gõ giữ như PO-129 điểm 1 | Dev BE: phần suy ra tự luận từ chữ "chứng minh" xét theo từng tin thầy cô, không xét chuỗi nối mọi tin. QC: ca theo bảy ví dụ dưới bảng | Thẻ điều kiện đã đổi sang việc tính; ra đề chứng minh là ngược điều thầy cô vừa gõ. Đề tự luận luôn "Cần xem lại" | Vừa: chưa biết thầy cô có hay gõ ý thứ hai thành tin riêng không kèm chữ "thêm" |
| 3 · Tin chỉnh đề gửi trước khi bấm tạo, AI trả lời sau khi bấm (R-26) | **Không bỏ** đề mới. Chỉ việc thầy cô làm sau khi bấm mới tính là đã đổi. Sau khi bấm mà thầy cô bấm "Nhận" đề xuất cũ thì vẫn bỏ | Không | Dev BE: tin trợ lý về muộn không làm đổi dấu của phiên (dấu chỉ đếm dòng chat của thầy cô); tin của thầy cô ghi vào phiên trước khi gọi AI. QC: ca gửi tin chỉnh đề, bấm "Dừng", bấm tạo, câu trả lời cũ về sau: đề mới vẫn được gắn | Từ lúc bấm thầy cô không làm gì thêm; bỏ đề rồi báo "đã đổi trong lúc chờ" là khó hiểu và phí tiền. Câu trả lời cũ chỉ là đề xuất, chưa sửa đề | Vừa: chưa tái hiện trên app |
| 4 · Phiên giữ miền toạ độ kèm hình khối (R-24) | **Hiện thẻ Miền** khi miền là Oxyz, kể cả khi đã có hình; thầy cô xoá được. **Xoá thẻ Miền đó** thì miền suy lại từ hình đang giữ, nút tạo hiện lại. **Xoá thẻ câu hỏi toạ độ** thì miền **không** tự đổi, thẻ Miền còn đó để thầy cô xoá tiếp | Không mới; chữ thẻ Miền đang có | Dev BE: hiện thẻ Miền ở ca này (hiện đang giấu khi có hình); xoá thẻ thì không chép miền Oxyz cũ lại vào phiên; suy miền từ hình như lúc chọn hình. Dev FE: không làm, kiểm thẻ hiện và xoá được. QC: hai đường của R-24; còn thẻ Miền Oxyz hoặc thẻ nhóm O thì vẫn không có nút và API vẫn 409 | Thẻ nào chặn thì thầy cô phải thấy. Không tự đổi miền khi xoá câu hỏi: Oxyz có thể do thầy cô gõ hoặc bấm; phiên không có hình cũng đang giữ thẻ Miền như vậy | Cao cho việc hiện thẻ; Vừa cho việc không tự về |

**Luật loại câu** (thay câu chữ của PO-128 điểm 1 ở PO-132; PO-133 điểm 2 giữ nguyên):

"Thầy cô không nói loại câu thì ra **trắc nghiệm**. Ra **tự luận**, bằng luồng mới, luôn "Cần xem lại", khi thầy cô gõ "tự luận", hoặc yêu cầu mới nhất là chứng minh mà không nói loại khác, hoặc nói không muốn trắc nghiệm mà không nói loại khác. Chọn thẻ câu hỏi không đổi loại câu."

"Yêu cầu mới nhất" là tin gõ sau cùng của thầy cô có lời yêu cầu: chứng minh (kể cả "chứng tỏ", "cmr") hoặc tính, tìm, xác định, viết phương trình.
- Tin đó có chữ chứng minh (không bị phủ định) thì là chứng minh, dù cùng tin có "tính".
- Tin đó chỉ tính, tìm, xác định, viết phương trình thì không còn là chứng minh.
- Tin nói thêm ý không thay yêu cầu trước: mở đầu bằng "thêm", "và", "rồi", hoặc có "ý b", "câu b".
- Tin không có lời yêu cầu (mức độ, số đo, hình) không thay gì.
- Nói rõ loại câu ở bất kỳ tin nào vẫn thắng phần suy đoán này.

| Thầy cô gõ (dấu "rồi tin sau" là hai tin) | Ra |
|---|---|
| "chứng minh BC vuông góc SA", rồi tin sau "tính thể tích khối chóp" | Trắc nghiệm |
| Một tin "chứng minh BC vuông góc SA và tính thể tích khối chóp" | Tự luận |
| "tính thể tích khối chóp", rồi tin sau "chứng minh BC vuông góc SA" | Tự luận |
| "chứng minh BC vuông góc SA", rồi tin sau "thêm ý b tính thể tích" | Tự luận |
| "chứng minh BC vuông góc SA", rồi tin sau "mức khó" | Tự luận |
| "tự luận, chứng minh BC vuông góc SA", rồi tin sau "tính thể tích khối chóp" | Tự luận |
| "chứng minh BC vuông góc SA, không tự luận" | Trắc nghiệm |

**Điều phải nói với Harry:**
1. Gõ "chứng minh …" rồi gõ tiếp "tính …" thì ra trắc nghiệm; muốn đề hai ý thì gõ cùng một tin, gõ "thêm ý …" hoặc gõ "tự luận".
2. Chốt đề trong lúc chờ AI soạn đề khác thì đề đang soạn bị bỏ, tiền lượt đó vẫn mất.
3. Phiên đang là bài toạ độ sẽ luôn thấy thẻ Miền "Oxyz"; xoá thẻ đó thì tạo mới được lại (khi không còn thẻ câu hỏi toạ độ).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.27 | 2026-12-29 | Thêm PO-134: chốt tạm bốn điểm sau soát mã thẻ sửa B (chốt đề trong lúc chờ thì bỏ lượt; yêu cầu mới nhất quyết định tự luận; trả lời chat cũ về sau không làm bỏ đề; hiện thẻ Miền Oxyz); sửa câu chữ PO-128 điểm 1 ở PO-132 (K-GEOSOL253) | (PO) Mia |
| v1.26 | 2026-12-29 | Thêm PO-133: xác nhận bốn điểm chốt tạm sau PO-132 (ẩn cả ba nút tạo ở phiên toạ độ; "không tự luận" thắng "chứng minh"; hết lượt chấm thì không soạn lần 2; đổi rồi đổi lại vẫn bỏ đề về muộn) (K-GEOSOL248) | (PO) Mia |
| v1.25 | 2026-12-29 | Thêm PO-132: chốt tạm ba điểm sau lượt chạy 30 ca đầu (tự luận chỉ theo chữ gõ, câu chữ mới của PO-128 điểm 1; ẩn nút tạo mới ở phiên toạ độ; giữ "(mã yêu cầu: …)") (K-GEOSOL244) | (PO) Mia |
| v1.24 | 2026-12-29 | Thêm PO-131: chốt tạm bảy điểm sau BE-3 và bản soát mã BE-3 (ghi chú chưa chắc, lượt tạo về muộn, trần nháp kiểm trước khi gọi AI, các xác nhận); hai chuỗi mới, bỏ một chuỗi (K-GEOSOL240) | (PO) Mia |
| v1.23 | 2026-12-29 | Thêm PO-130: chốt tạm năm điểm sau bản soát mã của luồng "Tạo mới với AI" bản mới (chữ khi không so được đáp án, ô đáp số luồng cũ, trùng phần dẫn, Oxyz, chương trình cũ); hai chuỗi mới; một dòng trỏ ở PO-129 (K-GEOSOL237) | (PO) Mia |
| v1.22 | 2026-12-29 | Thêm PO-129: chốt tạm bảy điểm còn mở của luồng "Tạo mới với AI" bản mới (chữ gõ, hai lần hỏng khác kiểu, giải lại câu được giữ, ô đáp số, chữ chờ, lớp 10); một chuỗi mới; một dòng trỏ ở PO-128 (K-GEOSOL230) | (PO) Mia |
| v1.21 | 2026-12-29 | Thêm PO-128: chốt tạm loại câu mặc định (trắc nghiệm), chữ gõ tự do (báo rõ, không đưa vào phiếu), giữ chặn Oxyz, chữ nhãn và câu báo của luồng "Tạo mới với AI" bản mới (K-GEOSOL221) | (PO) Mia |
| v1.20 | 2026-12-29 | Thêm PO-127: lượt bấm 4 không có điểm sửa ngay; BUG-S4-16 vào NỢ-SOL-S4-22; nhận BUG-S4-18, NX-11, NX-12, AC-S4-68, 71; ghi nợ NỢ-SOL-S4-24, 25; danh sách điều phải nói khi demo (K-GEOSOL174) | (PO) Mia |
| v1.19 | 2026-12-29 | Thêm PO-126: ghi nợ NỢ-SOL-S4-22 (sổ lời giải dùng chung) và 23 (nhãn nguồn ở hai màn thư viện), đổi câu báo "Chưa lưu thay đổi" (thay câu ở PO-125 điểm 2); nhận BUG-S4-14, 15, AC-S4-149; mở rộng NỢ-SOL-S4-21 (K-GEOSOL166) | (PO) Mia |
| v1.18 | 2026-12-29 | Thêm PO-125: sửa ngay cảnh báo cờ trên bản nháp, BUG-S4-12 (báo chưa lưu), NG-13, NG-14; nhận thẻ giả lập, bản lưu không đáp số, NG-12; ghi nợ NỢ-SOL-S4-18…21 (K-GEOSOL162) | (PO) Mia |
| v1.17 | 2026-12-29 | Thêm PO-124: sửa ngay BUG-S4-06 (chốt được bài không có đáp số chung) và nhãn đáp số của bản lưu (thay một phần PO-123 điểm 2); nhận mục chỉ kiểm tầng API; ghi nợ NỢ-SOL-S4-16, 17 (K-GEOSOL155) | (PO) Mia |
| v1.16 | 2026-12-29 | Thêm PO-123: nhận ba điểm đội tự quyết về bản lưu từ bài kho (bài gốc bị gỡ, đổi đáp số, băng của bản `gv-…`); ghi nợ NỢ-SOL-S4-15; không đổi mã (K-GEOSOL152) | (PO) Mia |
| v1.15 | 2026-12-29 | Thêm PO-122: lớp cho 5 mã câu hỏi cha và luật chung cho mã thêm sau; phân xử bản soát lần 3 (sửa ngay CR-S4-27, 28; ghi nợ NỢ-SOL-S4-07…14); "Báo sai" gộp theo đề + lời giải là chủ ý (K-GEOSOL146) | (PO) Mia |
| v1.14 | 2026-12-29 | Thêm PO-121: băng cảnh báo trên bản nháp đi cùng chiều đầu khối (câu mới cho bản trộn), bài kho giữ PO-100, icon từng bước trên bản nháp ghi nợ NỢ-SOL-S4-06; thay một phần PO-100, PO-111, PO-115 điểm 6 cho bản nháp (K-GEOSOL142) | (PO) Mia |
| v1.13 | 2026-12-29 | Thêm PO-120 chốt 6 điểm sau đợt sửa máy chủ và story v1.04 (K-GEOSOL139): nhận "bo de" là "bộ đề", "loại bỏ lớp N", cách đếm khi nạp kho, nguồn lời giải bản tự lưu, dòng báo hình hiện lại khi hoàn tác; đính chính ví dụ PO-116 điểm 3 | (PO) Mia |
| v1.12 | 2026-12-29 | Thêm PO-119 chốt 5 điểm sau lượt bấm thử đầu SOL-S4 (K-GEOSOL135): dòng báo cho bài có hình, CR-S4-26 vẫn là nợ mức High, sửa AC-S4-44, nhận tin cũ và 4 mục chỉ kiểm tầng API; ghi nợ NỢ-SOL-S4-03, 04 | (PO) Mia |
| v1.11 | 2026-12-29 | Thêm PO-118 chốt 15 điểm từ bản soát lại phần sửa (K-GEOSOL130): đổi mặc định ở câu loại lớp, đầu khối bản nháp từ bài kho, dòng báo lệch lớp trên bản nháp; ghi nợ NỢ-SOL-S4-01, 02 | (PO) Mia |
| v1.10 | 2026-12-29 | Đính chính số liệu và ví dụ 6a ở PO-115 điểm 6 (đếm theo nguồn từng bước), thêm ví dụ 6c cho bài trộn; thêm PO-117 chốt 6 điểm đội quyết TẠM ở đợt sửa lọc lớp (K-GEOSOL128) | (PO) Mia |
| v1.09 | 2026-12-29 | Thêm PO-116 chốt 6 chỗ bản soát mã nêu: câu bỏ lọc / phủ định lớp, "lớp 11 và 12", đề AI khác lớp đang lọc, bản lưu nguyên văn giữ lớp gốc, đề thầy cô dán, tập đếm hai nút lớp; sửa 3 câu ở PO-110 (K-GEOSOL124) | (PO) Mia |
| v1.08 | 2026-12-29 | Thêm PO-115 chốt 6 điểm: 0 bài Oxyz, `aiComposed` khi hoàn tác, "lớp 10" câu đầu, ba điểm Dev FE, nháp chưa chia bước, nhãn nguồn theo các bước; sửa 2 câu ở PO-110, 1 câu ở PO-114 (K-GEOSOL122) | (PO) Mia |
| v1.07 | 2026-12-29 | Thêm PO-114 chốt 7 điểm Dev / QC / BA nêu: `aiComposed` sau đề xuất chat, câu nói lớp, `bs2-74` / `75` / `118`, lớp 3 bài, `bs1-40` (K-GEOSOL117) | (PO) Mia |
| v1.06 | 2026-12-29 | Theo Harry 29/12: PO-111 viết lại ("AI soạn 100%" chỉ khi đề, đáp án, lời giải đều do AI; trường `aiComposed`); PO-110 viết lại (lớp là lớp lọc, lọc cứng, làm ngay); thêm PO-113 chốt 5 điểm BA / QC (K-GEOSOL109) | (PO) Mia |
| v1.05 | 2026-12-28 | Thêm PO-110 (tag lớp cho từng bài), PO-111 (dấu "AI soạn 100%"), PO-112 (icon nguồn ở từng bước thay chữ) theo yêu cầu Harry (K-GEOSOL102) | (PO) Mia |
| v1.04 | 2026-12-28 | Thêm PO-108 (nhãn đáp án đề ở bài cờ chặn), PO-109 (hai màn thư viện: ngoài phạm vi, ghi nợ) theo TEST-SOL-S2 v1.00 (K-GEOSOL89) | (PO) Mia |
| v1.03 | 2026-12-28 | Thêm PO-107: bài đã đổi đáp án theo tính lại hiện đáp án in, không gọi là "đáp án của đề" (K-GEOSOL89) | (PO) Mia |
| v1.02 | 2026-12-28 | PO-101 viết lại theo Harry 28/12 22:29 (chuyển lượt kiểm khi chữ trùng); thêm PO-104 (lỗi CR-S1-01), PO-105 (lỗi CR-S1-05), PO-106 (câu chữ S2) (K-GEOSOL89) | (PO) Mia |
| v1.01 | 2026-12-28 | Thêm PO-99…PO-103: dòng đầu khối, băng bài trộn, lượt kiểm cũ, `first_final`, duyệt G2 / G3 (K-GEOSOL69) | (PO) Mia |
| v1.00 | 2026-12-28 | Tạo: hiện trạng app, PO-86…PO-91, 6 story sơ bộ, 1 câu cho Harry | (PO) Mia |
