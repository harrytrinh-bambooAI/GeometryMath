# Soát độc lập mã chặng 2: BE-1 (`82bbc81b`) và BE-2 (`94d6af38`)
Phiên bản: v1.04 · 29/12/2026 23:17 · (Tech Lead) Ben

Thẻ: K-GEOSOL235. Chỉ báo lỗi, không sửa mã. Soát bằng đọc mã ở đúng hai commit, chạy hàm Python để lấy kết quả mong đợi, và sinh lại bảng vàng ra thư mục tạm. Không build, không chạy ca kiểm Java.

Kết luận: lời gọi AI trùng với lời gọi đã đo. Bốn cổng Java trùng bản Python, trừ một ca biên rất hiếm (R-07). Có **một lỗi mức Chặn** ở chỗ lập phiếu (R-01).

Đường dẫn tắt: `LEGO/` = `app/server/src/main/java/vn/geo/server/content/internal/lego/service/`; `AI/` = `app/server/src/main/java/vn/geo/server/aigateway/internal/`; `T/` = `app/server/src/test/java/vn/geo/server/`.

## 1. Bảng lỗi

| Mã | Mức | Nhóm | Chỗ | Lỗi | Vì sao, đầu vào cụ thể | Gợi ý sửa |
|---|---|---|---|---|---|---|
| R-01 | **Chặn** | B | `LEGO/CauPhieu.java:77-86` (`chonBai`), `:114-117`, `:141-146` · `94d6af38` | Bài khuôn có thể là bài toạ độ Oxyz. Phiếu lấy mã câu hỏi `O.*` của bài đó nhưng ghi miền là `M.KHOI` | Thầy cô chỉ chọn "Lớp 12" (được phép: `empty()` coi `G` là đã chọn). Trong kho, bài khớp là Oxyz ở 420 / 561 bài TN, 175 / 186 TLN, 183 / 188 DS. Chỉ chọn hình hộp, TN: 7 / 295. Ví dụ bốc trúng `ck5-o39` thì phiếu có `M.KHOI`, `H` rỗng, `O.VTTD`. Việc này lách lệnh chặn Oxyz của PO-128 điểm 3 (chỗ chặn cũ chỉ nhìn miền thầy cô chọn). Cặp `M.KHOI` với `O.*` cũng chưa từng đo: cả 20 phiếu mốc có `O` đều là `M.OXYZ`. Không cổng nào bắt được | `chonBai` bỏ mọi bài có `M.OXYZ` trong `traits` (dữ liệu đã có sẵn); thêm ca kiểm |
| R-02 | Vừa | B | `LEGO/CauPhieu.java:111-117` · `94d6af38` | Miền của bài khuôn bị bỏ qua, luôn suy từ hình | Chọn câu hỏi `C.VT`, TN: 20 / 35 bài khớp là `M.LY-THUYET`, không có hình. Phiếu ra `M.KHOI` ("khối đa diện cụ thể") với `H` rỗng. Phiếu mốc của các bài này ghi `M.LY-THUYET`. Gốc một phần ở thiết kế mục 3.2, dòng `dang.M` không nêu bài khuôn | Khi thầy cô không chọn `M` và `H`, lấy `M` của bài khuôn rồi mới tới mặc định (làm sau R-01) |
| R-03 | Vừa | B | `LEGO/CauPhieu.java:183-191`, `LEGO/LegoBrief.java:241-248` · `94d6af38` | Đọc sai mức độ khi thầy cô đổi ý | (1) "bài dễ" rồi "mức trung bình": không nhánh nào nhận "trung bình", "thông hiểu", nên vẫn là `ngan`, đúng ra là `vua`. (2) "dễ", "khó", rồi lại "dễ": `LinkedHashSet` giữ thứ tự nhắc đầu, nên ra `dai` | Thêm nhánh trả về `vua`; duyệt theo lần nhắc sau cùng, như `loaiCauNoi` |
| R-04 | Vừa | A | `AI/InstrumentedAiGateway.java:126-129`, `AI/CauLenh.java:36` · `82bbc81b` | Hạn 90 giây một lần gọi không được bảo đảm, vì trần cả lượt ở cổng (`geo.ai.timeout`) cũng là 90 giây và tính luôn các lần thử lại | Lần đầu đứt mạng ở giây 60 thì lần thử lại chỉ còn 29 giây; hết giờ thì lỗi `TIMEOUT` mang cờ "không gọi lại". Đặt `GEO_AI_TIMEOUT=30s` thì mọi lượt soạn dài hơn 30 giây hỏng (đã đo tới 43,8 giây), trái câu chú thích "cấu hình `geo.ai.*` không đổi được" ở `CauLenh.java:24` | Với hai việc này, trần ở cổng lấy theo `maxWait` của người gọi (trần 150 giây), không lấy `geo.ai.timeout` |
| R-05 | Vừa | B | `LEGO/CauPhieu.java:128-146` · `94d6af38` | Tự luận nhiều ý: câu hỏi thầy cô chọn bị đặt vào ý a, còn hành động `A` của ý a lấy từ bài khuôn | Bài khuôn `lop11-001` (ý a chứng minh vuông góc, ý b tính khoảng cách), thầy cô chọn `C.KC.DIEM-MP` và gõ "tự luận": ý a thành `A.CM` + `C.KC.DIEM-MP` ("chứng minh khoảng cách"), ý b lại hỏi khoảng cách. 114 / 532 bài TL nhiều ý có ý a chứng minh và ý sau tính. Gốc ở thiết kế mục 3.2 ("đặt cho ý đầu") | Đặt lựa chọn vào ý của bài khuôn đang khớp nó; không có ý khớp mới dùng ý a |
| R-06 | Thấp | B | `LEGO/CauPhieu.java:69-71` · `94d6af38` | Đã nói "không tự luận" mà đang chọn câu hỏi chứng minh thì vẫn ra tự luận | `loaiCau({A:[A.CM]}, "không tự luận")` = `TL`. Chiều ngược lại ("không trắc nghiệm") thì đã được xử lý ở dòng 73 | Kiểm `kinds(read).get("TL")` trước khi trả `TL` |
| R-07 | Thấp | B | `LEGO/CauSoDapAn.java:574-577`, `LEGO/CauMay.java:116-120` · `94d6af38` | Cổng 2: Java cho đạt, Python cho trượt, khi đáp án là luỹ thừa phân số của số âm | Đáp án `(-8)^{1/3}`, AI khai 1, máy tính 1: `gate3` trả `False` (Python ra số phức); Java coi là "không so được đáp án" nên vẫn `DAT`. Rất hiếm trong đề hình. Hai dạng lạ khác thì Java chặt hơn Python (không đọc được, nên thành "cần xem lại"): chữ số toàn khổ `５` và `1_0` | Coi NaN là lệch, hoặc ghi rõ là khác biệt chấp nhận được |
| R-08 | Thấp | C | `artifacts/GEO/work/lego/aigen/gen_java_golden_cau.py`, ca `duoi-0.8` trong `rows_trung` · `94d6af38` | Ca "ngay dưới 0,8" thật ra là 0,667 | Thiết kế 7.2 đòi "ngay dưới 0,8". Độ giống cao nhất của các dòng đạt là 0,667, nên đổi `NGUONG` thành 0,7 thì mọi ca kiểm vẫn xanh | Thêm một ca 15 / 19 cụm (0,789) |
| R-09 | Thấp | C | `T/aigateway/internal/AnthropicAiProviderTest.java`, `cauTasksWaitNinetySecondsOtherTasksKeepTheConfiguredAttempt` · `82bbc81b` | Ca kiểm hạn 90 giây không chạm tới trần của cổng | Ca này đặt trần cổng 5 giây mà vẫn xanh, vì chỉ đọc `request(...).timeout()`. Do đó không thể đỏ vì R-04 | Thêm ca đi qua `InstrumentedAiGateway` với trần cấu hình ngắn hơn thời gian trả lời |
| R-10 | Thấp | A, E | `LEGO/CauMay.java:122-128` · `94d6af38` | `ghiChu` mang giá trị đáp án nhưng được ghi chú là "chỉ để ghi nhật ký" (`:26`) | Thiết kế 5.5 cấm nhật ký ghi đáp án. Hai commit này chưa ghi ra đâu, nhưng người nối luồng làm theo chú thích là lộ. Thiết kế 5.5 cũng tự mâu thuẫn: cho ghi "chi tiết số máy tính" | Bỏ số khỏi `ghiChu`, chỉ giữ tên ý, kiểu, loại lỗi |

Tổng: Chặn 1 · Cao 0 · Vừa 4 · Thấp 5.

## 2. Đã soát, không thấy lỗi

### A. Lời gọi AI
- So `lenhBody` với `params` của `run_api.py` và thân hàm `stream` của SDK 2.25.0 đã dùng: cùng model `claude-sonnet-5-6`, `max_tokens` 16000, một khối system có `cache_control`, tin người dùng là chuỗi, `effort: medium`, khuôn `json_schema` bỏ đúng ba khoá tầng ngoài. Khác biệt duy nhất trong thân: bộ đo có `stream: true`, app không, đúng thiết kế 6.2.
- Không gửi `thinking`, `temperature`, `fallbacks`, tiêu đề beta. Không thêm bớt chữ quanh lệnh. `anthropic-version` là `2023-06-01`.
- Mã băm: tính lại bằng `shasum`, cả bốn tệp khớp hằng số. App băm byte thô trước khi giải mã; lệch hoặc thiếu tệp thì không khởi động, kể cả khi dùng AI giả lập.
- `refusal`, `max_tokens`, lý do dừng lạ, đầu ra không phải JSON: ném lỗi "gọi lại được", mang token thật. 429, 5xx, lỗi mạng: thử lại trong lớp gọi. 400 đến 404: không gọi lại. Không có đường rơi sang model khác hay luồng cũ.
- `ai_call_log`: `prompt_version` theo việc, `purpose = lego_create`, model theo model thật trả lời, lượt hỏng có token thì tính tiền.
- Nhật ký của BE-1 chỉ có mã HTTP, loại lỗi, số token, `lenh_key`; không có khoá, chữ đề, đáp án.

### B. Năm lớp Java so với Python
- `CauSoDapAn` với `check_solutions.py` và `khop`, `gate4`: đọc từng dòng `nfc`, `norm_tn`, `norm_ds`, `norm_tln`, `_py`, `evaluate`, `close`, `cmp_tln`, `compare`. Đã xét khoảng trắng Unicode, dấu trừ U+2212, phẩy thập phân, `{,}`, phân số, căn, pi, `-2^2`, nhân viết liền, chia 0, điểm, phương trình, `≈`, làm tròn theo số chữ số.
- `CauMay` với `calc.py` và `gate3`: 11 kiểu, số điểm, ngưỡng suy biến, sai số 0,5 % và 0,01, góc bù, thay `a = 1`.
- `CauKhuon` với `check_cau.py`: bộ kiểm khuôn và R01 đến R08, gồm số nguyên với số thực, `null`, độ dài theo điểm mã, dấu `\$`, nhóm `S` không phải mã nhãn.
- `CauTrung` với `gate5`: tách `$…$`, `\w` với chữ có dấu tổ hợp, chữ thường, câu dưới 5 từ, câu rỗng, ngưỡng 0,8 tính vào trượt.
- `tinSoan`, `tinCham` với `user_soan`, `user_cham`: thứ tự khoá và mã, dấu cách JSON, ký tự thoát, xuống dòng, ý `_` có chữ.
- `vi_tri_dung`: `nextInt(4)` đều, bốc lại mỗi lần soạn, chỉ có ở TN.
- Loại câu mặc định đúng PO-128 điểm 1: không nói thì TN; gõ "tự luận" hoặc chọn chứng minh thì TL.

### C. Ca kiểm
- Chạy lại bộ sinh ra thư mục tạm: cả 5 tệp (152, 30, 166, 69, 4 dòng) trùng từng byte với bản trong git, nên tất định trên máy này (Python 3.14.7).
- Mọi dữ liệu bộ sinh cần (các run, kho `items` và `final`, công cụ, `taxonomy.json`) đều nằm trong git; không đọc CSDL.
- Bảng 7.2 có đủ ca, trừ R-08. Chưa có ca cho R-01 đến R-07.

### D. Chạy thật
- `CauTrung` bất biến, dùng chung giữa các luồng được. `BoNho.lay` có khoá, nạp một lần, nạp lại khi băm gói đổi; nạp hỏng thì lần sau nạp lại.
- Ước bộ nhớ: khoá chữ cộng cụm băm khoảng 2 KB mỗi bài, dưới 10 MB cho 3.650 bài (ước tính, chưa đo).
- Hai commit không mở giao dịch CSDL quanh lời gọi AI.
- Luồng cũ: `LegoBrief` chỉ thêm một hàm và nới quyền `levels`; `LegoIndex` thêm trường mới, `names` giữ nguyên; `LegoCatalogRepository` chỉ thêm truy vấn. Thân yêu cầu của việc cũ không đổi. Thay đổi có chủ ý: lượt hỏng của việc cũ nay ghi tiền thật.

### E. An toàn
- Chữ thầy cô gõ không vào tin AI. `said` và `read` chỉ dùng để suy loại câu, mức độ, bối cảnh; phiếu chỉ nhận mã có trong danh mục của gói kho. Mã do trường tự đề xuất cũng bị bỏ.
- Đầu ra AI: trường lạ bị R01 chặn; đề tối đa 2.000 ký tự, 40 bước, chữ ghép 4.000; biểu thức tối đa 200 ký tự và có trần độ sâu; cả lượt bị chặn bởi 16.000 token.

## 3. Còn ngờ và chưa soát

### Còn ngờ, chưa chứng minh được
- Danh mục mã trong app lấy từ gói kho ở CSDL, còn bộ đo lấy từ `taxonomy.json`. Hai bản lệch thì chữ `<giai_nghia>` khác cái đã đo. Ca kiểm dùng tệp nên không thấy.
- Lượt quá giờ ghi 0 đồng dù API có thể vẫn tính tiền. Có từ trước, nhưng lượt soạn dài làm nó đáng kể hơn.
- Không stream với lượt dài: chưa có lượt thật nào qua app. Thử khói sẽ trả lời.
- Nguồn ngẫu nhiên truyền vào `CauPhieu` phải an toàn luồng; việc chọn nguồn nằm ở BE-3.
- Phương án đúng lệch `vi_tri_dung` phải được ghi nhật ký (thiết kế 5.1). BE-2 chưa có chỗ này, cần xem ở BE-3.

### Chưa soát
- Mã BE-3 (ngoài phạm vi), gồm giao dịch CSDL quanh bước lưu và chỗ gọi `CauTrung.BoNho`.
- Chưa chạy ca kiểm Java nào, nên không xác nhận chúng xanh; các kết luận về Java là do đọc mã.
- Chưa đo thời gian nạp và bộ nhớ thật của `CauTrung`.
- Hàm `Parts.split` mà R10 dùng: chỉ xem cách gọi, không soát bên trong.

## Phần 2. Mã BE-3

Thẻ: K-GEOSOL239. Soát `git diff 8a70f835..f6304cc7 -- app` (14 tệp). Chỉ đọc mã; không build, không chạy ca kiểm, không gọi AI. Số dòng theo commit `f6304cc7`. R-01 đến R-10 và phần PO-130 chưa làm: không nhắc lại.

Kết luận: **không có lỗi mức Chặn**. Không tìm thấy nhánh nào gắn nhãn đạt cho nháp chưa qua đủ bốn cổng. Lời gọi AI nằm ngoài giao dịch. Chuỗi hiện cho thầy cô đúng nguyên văn PO. Hai lỗi mức Vừa đều ở phần nối phiên, không ở bốn cổng.

Tên tắt: `CauService` = `LEGO/LegoCauService.java`; `Session` = `LEGO/LegoSessionService.java`; `DRAFT/` = `app/server/src/main/java/vn/geo/server/content/internal/draft/service/`; `WEB/` = `app/web/src/features/s2e4/lego/`.

### 2.1 Bảng lỗi

| Mã | Mức | Chỗ (`f6304cc7`) | Hiện tượng, cách tái hiện hoặc lý do | Gợi ý sửa |
|---|---|---|---|---|
| R-11 | Vừa | `Session:914-962` (`createCau`, khối `change`) | Lượt tạo về muộn ghi đè việc thầy cô đang làm. Khối ghi gán `draftId` mới, xoá `baseItemCode` và sổ lời giải của nháp đang mở mà không so phiên với lúc bấm. Tái hiện: bấm tạo; sau 20 giây nút "Dừng" hiện (`WEB/LegoPage.tsx:24`, `:414`), bấm Dừng (chỉ dừng ở web, `:138`); mở "Dùng bài" và chỉnh đề; lượt cũ xong thì phiên nhảy sang nháp AI. Bấm lại hoặc mở hai tab: hai lượt cùng chạy, tối đa 8 lượt AI, lượt xong sau thắng. Đổi thẻ trong lúc chờ: đề theo thẻ cũ nằm dưới thẻ mới. Luồng cũ cũng ghi đè kiểu này; luồng mới có thể chờ tới 150 giây | Trong `change`, `cur.draftId()` hoặc `cur.layers()` khác lúc bấm thì không gắn vào phiên |
| R-12 | Vừa | `Session:912-913`; `DRAFT/DraftService.java:179-183` | Trần 20 nháp mỗi giờ chỉ được kiểm **sau** khi đã gọi AI. Tái hiện: tạo đủ 20 nháp trong một giờ rồi bấm tạo: chờ hết lượt soạn và chấm (2 đến 4 lượt trả tiền), nhận 429 "Bạn thêm đề hơi nhanh, thử lại sau", câu vừa soạn mất. Luồng cũ cùng thứ tự | Kiểm trần này trước khi gọi `cau.soan` |
| R-13 | Thấp | `CauService:187-193`, `:226-234`, `:279` | Vẫn soạn lại khi đã hết lượt chấm. Lần 1: lượt chấm đầu lỗi hoặc sai khuôn, lượt hai chấm ra lệch, nên `luotCham` = 2. Vòng lặp vẫn soạn lần 2, nhưng câu mới không thể được chấm nên chắc chắn "Cần xem lại" với dòng "Chưa cho AI giải lại được để đối chiếu.". Tốn một lượt soạn và thêm thời gian chờ; câu đã đối chiếu bị thay bằng câu chưa đối chiếu | Hết lượt chấm thì dừng, giữ câu lần 1 cùng lý do của nó |
| R-14 | Thấp | `Session:913`, `:914`, `:962` | Lưu nháp không nguyên tử: tạo nháp, ghi phiên và xoá dấu "đã lưu" là ba lần ghi riêng. Bước hai lỗi (ví dụ chờ khoá hàng phiên quá `statement_timeout` 2 giây) thì đề nằm lại ở "Của tôi", không lời giải, không dấu AI; thầy cô nhận câu lỗi chung và mất lượt AI. Đứt giữa bước hai và ba thì nháp mới còn dấu đã lưu của đề trước. Luồng cũ cùng kiểu; `use` (`:695`) đã đặt bước ba trong giao dịch | Gộp cả ba vào một giao dịch |

Tổng phần 2: Chặn 0 · Vừa 2 · Thấp 2.

### 2.2 Trả lời a đến k

| Điểm | Kết quả | Căn cứ |
|---|---|---|
| a. Thời gian, nhãn đạt | Đã soát, không thấy lỗi mới | Hạn 150 giây tính từ đầu `soan` (`CauService:175`); mỗi lượt gọi chỉ được chờ phần còn lại (`:266`); còn dưới 50 giây thì không soạn lại (`:189`, `:226`). Cả lượt khoảng 150 giây cộng thời gian ghi CSDL. Web không đặt hạn chờ (`app/web/src/shared/api/client.ts`); trong `app/` không có cấu hình proxy. Hết giờ khi chưa có câu: 504 kèm "Chưa tạo được đề…". Hết giờ khi đã có câu: nháp "Cần xem lại" kèm "Chưa cho AI giải lại được để đối chiếu.". Nhãn đạt chỉ có một chỗ đặt (`:346`), cần cổng 2, 3, 4 đạt và không phải tự luận; câu mới thì kết quả chấm cũ bị xoá (`:222-223`) |
| b. Giao dịch, nguyên tử, bấm hai lần | **R-11, R-14** | AI ngoài giao dịch: `Session:912` chạy trước `change`; hai lớp `Session`, `CauService` không có `@Transactional` |
| c. Ngẫu nhiên | Đã soát, không thấy lỗi | `SecureRandom` không đặt hạt giống (`CauService:132`), dùng chung giữa các luồng được. Hạt giống cố định chỉ có trong `LegoCauServiceTest:119` |
| d. Phương án đúng lệch phiếu | Đã soát, không thấy lỗi | Câu vẫn được nhận, đáp án theo chữ AI trả; ghi một dòng nhật ký không nêu chữ nào (`CauService:319-323`), đúng thiết kế 5.1 |
| e. Dò trùng | Đã soát, không thấy lỗi | Một `BoNho` cho cả dịch vụ (`CauService:108`), gọi ở `:179`. Nạp ở lần bấm đầu, có khoá, nạp lại khi băm gói đổi; băm được đọc từ CSDL mỗi lần bấm (`LegoIndex.java:51-67`) |
| f. Nhật ký | Đã soát, không thấy lỗi | Mọi dòng `log.` của `CauService` chỉ có mã lỗi, tên luật, kết quả, mã bài kho, mã cờ. Tên luật được ghi, chi tiết luật (có thể chứa giá trị) thì không (`:209-212`). `ghiChu` của R-10 không được ghi ra. `ai_call_log` chỉ có số token, tiền, giây, trạng thái (`InstrumentedAiGateway.java:257-271`). Không có khoá API |
| g. Công tắc | Đã soát, không thấy lỗi | Để `cu`: rẽ nhánh ở `Session:811`, phần sau giữ nguyên từng dòng. `newDoc` tách hàm nhưng cùng kết quả; nháp cũ không có `gen` nên `draft()` như trước, trường `gen` null không ra JSON. Giá trị lạ, kể cả chuỗi rỗng hoặc `CU`: không khởi động (`CauService:145-148`). Mặc định `cu` ở `application.yml` |
| h. Móc kiểm thử | Đã soát, không thấy lỗi | Kịch bản chỉ đặt được qua `AiTestHookController` (profile `dev`, `test`). `MockAiProvider` chỉ có khi `geo.ai.provider=mock`, và `ProfileGuard` chặn mock ở `prod`. Tiêu đề `X-Geo-Test-Lane` vẫn được đọc ở `prod` nhưng chỉ để tra bảng rỗng |
| i. Lỗi AI và câu chữ | Đã soát, không thấy lỗi | Xem 2.3 |
| j. Tiền | **R-12**; hiện trạng bên phải | Mỗi lần gọi cổng AI ghi một dòng `ai_call_log`, kể cả lượt hỏng (`InstrumentedAiGateway.java:195-205`). Bị từ chối, bị cắt: tính tiền thật. Quá giờ: 0 đồng, token ước từ chữ tin, không tính phần lệnh cố định. 429 / 5xx: tối đa 3 lần gọi HTTP chung một dòng. Hạn mức: chỉ có trần 20 nháp mỗi giờ; lượt không ra đề không bị đếm. Không có hạn mức AI nào áp cho nút này |
| k. Ca kiểm | Còn thiếu | Xem 2.4 |

### 2.3 Lỗi AI và câu thầy cô thấy

| Trường hợp ở lượt soạn | Gọi lại | Hỏng cả hai lần (hoặc không gọi lại) thì thầy cô thấy |
|---|---|---|
| JSON hỏng, sai khuôn | Một lần | "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại." |
| Bị cắt (`max_tokens`) | Một lần | Như trên |
| 429, 5xx, lỗi mạng | Trong lớp gọi 2 lần, rồi một lần ở `CauService` | Như trên |
| Quá giờ; 400 đến 404 | Không | Như trên (504 khi quá giờ, còn lại 503) |
| Từ chối (`refusal`) | Một lần | "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại." Một lần từ chối cộng một lần hỏng kiểu khác: "Chưa tạo được đề…" |
| Trái hình hoặc đáy | Một lần | "AI đã ra đề hai lần vẫn sai điều kiện (…) nên không nhận đề. Thầy cô bấm tạo lại, hoặc đổi điều kiện." |

- Mọi lỗi ở lượt chấm: không chặn nháp, thêm dòng "Chưa cho AI giải lại được để đối chiếu.".
- So chuỗi bằng script với nguyên văn PO-128, PO-129: 17 / 17 chuỗi khớp từng ký tự (chuỗi có `%s` so phần chữ quanh chỗ điền). Chuỗi thứ 18, câu sai điều kiện, PO chỉ ghi tắt bằng "…"; đã so bằng mắt với chuỗi luồng cũ (`Session:1025-1027`), trùng.

### 2.4 Nhánh chưa có ca kiểm

| Nhánh | Dòng |
|---|---|
| Phiên đổi trong lúc chờ, bấm hai lần (R-11) | `Session:914-961` |
| Chạm trần 20 nháp mỗi giờ (R-12) | `Session:913` |
| Hết lượt chấm ngay ở lần 1 rồi còn soạn lại (R-13) | `CauService:187-234`, `:279` |
| Lần 1 không ra câu và không đủ giờ soạn lại (`best` null, một lý do hỏng) | `CauService:189-191`, `:236`, `:330` |
| Dùng bài khuôn: ca đơn vị dùng kho rỗng; ca tích hợp không kiểm phiếu có theo bài khuôn không | `CauService:245-262` |
| Phương án đúng lệch phiếu | `CauService:319-323` |
| Người chấm trả khác bộ ý | `CauService:359` |
| Đáp số quá 100 ký tự thì bỏ; lời giải quá 30 bước hoặc bước quá 2.000 ký tự thì gộp và cắt | `CauService:400`, `:419-422` |
| Trùng chữ đề với nháp cũ đã có sổ lời giải | `Session:931-933` |
| Tạo có `note` | `Session:900-902`, `:920-922` |
| Nhật ký không chứa đề, đáp án: chưa có ca trong hai tệp ca kiểm mới | mọi `log.` của `CauService` |

### 2.5 Còn ngờ

- Lệch hình / đáy được đọc trên cả chữ mệnh đề và phương án (`CauService:215`). Mệnh đề nhắc hình khác có thể bị đọc thành trái đáy, tốn một lượt soạn lại oan hoặc báo sai điều kiện. Chưa chạy bộ đọc trên các câu đã đo để biết tần suất. Đây là điều ngờ nhất.
- Câu đạt mà `chua_chac` có nội dung thì các điều đó không hiện (`CauService:376` chỉ chạy ở nhánh "Cần xem lại"). Đúng chữ PO-128, nhưng câu mẫu B001 rơi vào trường hợp này; cần PO xác nhận là cố ý.
- Ngưỡng soạn lại là 50 giây ở mã, 45 giây ở thiết kế 2.1 và TEST-CAU-V1. `CONFIG.md` có ghi số đo; nên sửa tài liệu cho khớp.
- Ghi chú (`note`) của lần tạo trước không được tính là "phiên có chữ gõ" ở lần tạo sau (`Session:893-902`). Web hiện không gửi `note`, nên chỉ gặp khi gọi API.
- Không thấy cấu hình thời gian tắt máy chủ êm; nếu mặc định ngắn hơn 150 giây thì khởi động lại sẽ cắt lượt đang chạy.
- `application-test.yml` nhắc `LegoCauClockIT` nhưng không có tệp này; các ca đồng hồ nằm trong `LegoCauIT`.

### 2.6 Chưa soát

- Không chạy ca kiểm nào, nên không xác nhận chúng xanh. R-11 đến R-14 suy ra từ mã, chưa tái hiện trên app.
- Kịch bản trong `MockCauReplies.java`: đã đọc, chưa đối chiếu từng kịch bản với mục 4 của TEST-CAU-V1.
- Proxy của môi trường thật, và lượt gọi API thật.

## Phần 3. Mã thẻ sửa A

Thẻ: K-GEOSOL250. Soát `git diff f6304cc7..ba5802ff -- app/server app/docs` (13 tệp) cùng mã mà diff gọi tới. Số dòng theo commit `ba5802ff`. Chỉ đọc mã; không build, không chạy ca kiểm, không gọi AI. Phần đã xếp ở thẻ sửa B không nhắc lại.

Kết luận: **không có lỗi mức Chặn**. Sáu trong bảy yêu cầu đã đóng. R-11 **chưa đóng hẳn**: hai lỗi mới R-15 và R-16 đều nằm ở dấu thay đổi của phiên. R-15 nên sửa trước lượt thử khói.

Tên tắt thêm: `SessionRepo` = `app/server/src/main/java/vn/geo/server/content/internal/lego/repo/LegoSessionRepository.java`; `Cổng AI` = `AI/InstrumentedAiGateway.java`; `IT` = `T/it/s2e4/LegoCauIT.java`.

### 3.1 Từng yêu cầu

| Mã | Kết luận | Bằng chứng (`ba5802ff`) |
|---|---|---|
| R-01 | Đóng | Bài toạ độ bị loại khi bốc khuôn (`LEGO/CauPhieu.java:88`); miền Oxyz bị thay kể cả khi phiên gửi vào (`:128-130`); `O` luôn null (`:161`). Bài khuôn chỉ còn là bài không Oxyz, nên `K`, `X` cũng không kéo nhãn toạ độ theo. Ca kiểm: `CauPhieuTest`, `phieuKhongBaoGioMangMienOxyzHayMaNhomO` |
| R-04 | Đóng | Hai việc soạn, chấm lấy trần 150 giây rồi cắt theo phần giờ người gọi còn lại (`Cổng AI:130-134`); việc khác vẫn theo `geo.ai.timeout`. Mỗi lần gọi vẫn có hạn 90 giây; quá hạn đó thì không gọi lại (`AI/AnthropicAiProvider.java:107-108`) |
| R-09 | Đóng | `AiGatewayTest`, `cauTasksWaitAsLongAsTheCallerEvenPastTheConfiguredTimeout` đi qua cổng thật với trần cấu hình 50 ms, trả lời sau 400 ms: bản cũ sẽ đỏ |
| R-11 | **Chưa đóng hẳn** | Đúng ở các ca: đổi thẻ (kể cả đổi rồi trả lại), sửa đề, chat đang chờ AI khi đã có nháp (tin thầy cô được ghi trước khi gọi AI), hai lượt mà lượt bấm sau xong trước. So dấu nằm trong giao dịch đã khoá hàng phiên (`Session:934-941`). Còn hở: R-15, R-16; R-18 là ca hiếm |
| R-12 | Đóng | `Session:823` kiểm trần trước cả hai luồng, trước lượt AI đầu; lúc lưu vẫn kiểm lại (`DRAFT/DraftService.java:195`). Ca kiểm: `chamTranNhapThiKhongGoiAi` |
| R-13 | Đóng | `CauService:254` dừng khi đã dùng 2 lượt chấm, giữ câu và lý do của lần 1. Ca kiểm: `hetLuotChamOLanMot_khongSoanLai` |
| R-14 | Đóng ở luồng mới | Tạo nháp, lời giải, ghi phiên, xoá dấu đã lưu cùng một giao dịch (`Session:934-987`). Các lớp được gọi không mở giao dịch riêng. Ca kiểm: `luuNhapLaNguyenTu`. Luồng `cu` vẫn ghi rời (`:861-893`), đúng chủ ý "giữ nguyên" |

### 3.2 Lỗi mới

| Mã | Mức | Chỗ (`ba5802ff`) | Hiện tượng, cách tái hiện | Gợi ý sửa |
|---|---|---|---|---|
| R-15 | **Cao** | `SessionRepo:70`; `Session:938-940` | Lượt về muộn làm hỏng luôn lượt tạo hợp lệ bấm sau nó. Dấu lấy `max(seq)` của **mọi** tin, còn lượt bị bỏ lại ghi thêm tin trợ lý vào chính phiên đó. Tái hiện: bấm tạo (lượt 1); sau 20 giây bấm "Dừng"; đổi đáy; bấm tạo (lượt 2). Lượt 1 xong trước, bị bỏ đúng luật và ghi tin "Đề AI soạn xong muộn…". Lượt 2 xong thì dấu đã khác, nên cũng bị bỏ, dù từ lúc bấm lượt 2 thầy cô không đổi gì. Thầy cô nhận hai tin về muộn, không có đề, mất tiền cả hai lượt. Đây là đúng việc câu báo khuyên làm ("bấm tạo lại"). `IT` `bamHaiLan_…` chỉ thử chiều ngược lại (lượt bấm sau xong trước) nên vẫn xanh | Trong dấu chỉ tính tin của thầy cô: thêm `m.role = 'teacher'`. Lượt gắn thành công vẫn đổi dấu qua `updated_at`. Thêm ca: lượt 1 về giữa lúc lượt 2 chờ, lượt 2 phải được gắn |
| R-16 | Vừa | `Session:466-467` (`understand`), `:221-224` | Tin thầy cô gõ khi phiên **chưa có nháp** chỉ được ghi sau khi AI đọc xong, nên lượt tạo không thấy. Tái hiện: phiên ở pha tìm đề; bấm tạo; "Dừng"; gõ "đáy hình vuông"; lượt tạo xong trong lúc `lego_understand` còn chờ AI. Dấu chưa đổi nên đề theo điều kiện cũ được gắn, phiên sang pha chỉnh đề; sau đó thẻ mới và tin mới mới được ghi vào, đề không còn khớp thẻ. Trái PO-131 điểm 6. Khi đã có nháp thì đúng, vì `DraftChatService.send` ghi tin trước khi gọi AI. `IT` `thayCoGoTinTrongLucCho_boKetQua` chờ tin xử lý xong hẳn nên không chạm tới | Đánh dấu phiên đã đổi (cập nhật `updated_at`) trong một giao dịch ngắn trước khi gọi `fromAi`; thêm ca làm chậm lượt đọc |
| R-17 | Vừa | `Session:804-806` (`toaDo`), gốc ở `:474-490` (`understand`) | Phiên đã chuyển sang hình khối vẫn mất quyền tạo. Tái hiện: gõ "viết phương trình mặt phẳng trong Oxyz" (miền Oxyz, thẻ `O.MP.PT`, đều do luật đọc); gõ tiếp "hình chóp S.ABCD đáy hình vuông, tính thể tích". Miền đổi sang `M.KHOI`, có hình và câu hỏi mới, nhưng thẻ `O` cũ còn lại: `:481` chỉ xoá `O` khi phiên **đã có hình từ trước**. Kết quả: 0 bài gợi ý, không có nút tạo, gọi API thì nhận "Chưa hỗ trợ tạo bài toạ độ". Thẻ sót có từ trước, nhưng ở `f6304cc7` phiên này vẫn tạo được. Thoát ra bằng cách tự xoá thẻ `O` | Trong `understand`, khi miền đổi khỏi `M.OXYZ` mà tin mới không nêu `O` thì bỏ thẻ `O`. Giữ nguyên luật chặn của PO-130 |
| R-18 | Thấp | `Session:1536` gọi `settle` (`:1171-1193`) | Lời gọi chỉ đọc có một nhánh ghi phiên, nên đổi dấu, trái PO-133 điểm 4. Chỉ gặp khi lượt dựng bốn bước (nhận đề xuất có sửa tay) kéo quá 120 giây và chưa ai mở lại phiên: việc dựng xong, thầy cô bấm tạo từ màn cũ rồi tải lại trong lúc chờ, thì đề bị bỏ. Nhánh này còn đọc phiên không khoá rồi ghi đè cả dòng: nếu xen đúng lúc lượt tạo vừa gắn thì phiên bị trả về nháp cũ. Nhánh có từ trước thẻ này | Gắn lời giải trong `change` (khoá hàng, đọc lại, kiểm lại điều kiện); và gọi nó ở đầu `create`, trước khi lấy dấu |

Tổng phần 3: Chặn 0 · Cao 1 · Vừa 2 · Thấp 1.

### 3.3 Đã soát, không thấy lỗi

- **Giao dịch và AI:** `create`, `createCau`, `soan` không nằm trong giao dịch; lấy dấu, đọc phiên, kiểm trần đều là câu lệnh rời, nên không giữ kết nối CSDL trong lúc chờ AI. Thứ tự khoá là phiên rồi nháp, giống bước lưu đề.
- **Thứ tự lấy dấu:** lấy trước khi đọc phiên (`Session:810-811`), nên thay đổi xen giữa hai câu lệnh làm bỏ kết quả, không lọt.
- **Mọi chỗ ghi phiên:** cả hai câu `UPDATE lego_session` đều đặt `updated_at = now()`. Mở phiên, xem nháp, xem "Của tôi" không ghi gì, trừ R-18.
- **Hai lượt bấm cùng lúc:** hàng phiên bị khoá, lượt sau đọc dấu sau khi lượt trước đã ghi xong nên không đè.
- **Chương trình cũ:** bài mới được ưu tiên, chỉ còn bài cũ thì vẫn tạo; nháp luôn "Cần xem lại" kèm dòng lý do, kể cả khi không có bài khuôn. Dấu mới trong `traits` không ảnh hưởng xếp hạng gợi ý.
- **Chữ:** sáu chuỗi của PO-130, PO-131 trong mã (ca so không được đáp án, chương trình cũ, ghi chú chưa chắc, về muộn, chặn toạ độ, chạm trần nháp) khớp nguyên văn, so bằng script. Nội dung `chua_chac` không còn lọt ra màn.
- **`CONFIG.md`** khớp mã.

### 3.4 Còn ngờ

- Bấm "Chốt đề" cho nháp đang mở trong lúc chờ cũng đổi `updated_at` (`LegoContributionRepository.java:321`), nên lượt tạo bị bỏ. PO-131 điểm 6 chỉ kể đề, lời giải, đáp số, điều kiện, tin thầy cô; PO-133 lại nói "có đụng là bỏ". Cần PO nói rõ, chưa coi là lỗi.
- Bác một đề xuất trong lúc chờ thì không đổi dấu (chỉ đổi trạng thái của tin). PO không nhắc; nội dung nháp cũng không đổi.
- Dấu đọc nháp mà không khoá hàng nháp: sửa đề ghi xong đúng giữa lúc so dấu và lúc gắn thì không bị phát hiện. Khe cỡ mili giây; nháp cũ vẫn còn nguyên ở "Của tôi".
- Dấu chương trình cũ đọc trên cả chữ phương án và mệnh đề. Câu hình chóp có mệnh đề nhắc "mặt cầu" mà phiên không giữ thẻ câu hỏi sẽ bị tính là chương trình cũ. Cùng luật xếp lớp đang dùng khi lưu; chưa đếm tần suất.

### 3.5 Chưa soát

- Không chạy ca kiểm nào. R-15 đến R-18 suy ra bằng cách lần theo mã, chưa tái hiện trên app.
- Thời gian thật của `lego_understand`, tức khe hở của R-16 rộng bao nhiêu.

## Phần 4. Mã thẻ sửa B

Thẻ: K-GEOSOL251. Soát `git diff 1931d9b5..ebff095b -- app` (16 tệp) cùng mã mà diff gọi tới. Số dòng theo commit `ebff095b`. Không build dự án, không chạy ca kiểm, không gọi AI. Riêng bộ đọc câu và chỗ lập phiếu là hàm thuần: đã chép mã ở đúng commit ra thư mục tạm, biên dịch riêng và chạy với danh mục và kho thật; kết quả ghi "đã chạy" là từ đó.

Kết luận: **không có lỗi mức Chặn hay Cao**. Phần dấu thay đổi của phiên (R-15, R-16, R-18) đã đóng. **R-05 và R-17 chưa đóng hẳn** (R-23, R-24). Loại câu đúng với các câu mẫu của PO, nhưng sai ở nhiều cách gõ thường gặp (R-19 đến R-22).

### 4.1 Từng yêu cầu

| Mã | Kết luận | Bằng chứng (`ebff095b`) |
|---|---|---|
| R-02 | Đóng | Không chọn hình thì lấy miền thầy cô chọn, rồi miền bài khuôn (`LEGO/CauPhieu.java:130`); Oxyz vẫn bị thay (`:132-134`). Ca kiểm: `khongChonMienVaHinhThiLayMienBaiKhuon` |
| R-03 | Đóng hai ca đã nêu | `LEGO/LegoBrief.java:84-91`, `LEGO/CauPhieu.java:223-232`. Đã chạy: "khó" rồi "mức độ trung bình" ra `vua`. Còn hở khi phủ định mức cũ: R-25 |
| R-05 | **Chưa đóng hẳn** | Ca đã nêu (chỉ chọn thẻ câu hỏi) đúng (`LEGO/CauPhieu.java:145-157`). Còn ra "chứng minh khoảng cách" khi phiên giữ sẵn hành động chứng minh: R-23 |
| R-06 | Đóng theo chữ PO-133 điểm 2 | `LEGO/CauPhieu.java:73-76`; đã chạy cả hai thứ tự, có dấu và không dấu. Các cách gõ còn sai: R-19 đến R-22 |
| R-07 | Đóng | `LEGO/CauSoDapAn.java:593-595` tách riêng số phức, `LEGO/CauMay.java:162-164` coi là lệch; so với NaN luôn sai nên ra trượt |
| R-08 | Đóng | Ca `duoi-0.8-sat` (0,789) ở cuối `trung.jsonl`: đổi ngưỡng thành 0,7 thì ca này đỏ |
| R-10 | Đóng | `LEGO/CauMay.java:99`, `:122` không còn số; ca `ghiChuKhongMangSoDapAn` |
| R-11 | Đóng | Phần còn hở là R-15, R-16, đều đã đóng; xem 4.3 |
| R-15 | Đóng | `SessionRepo:70-71` chỉ tính tin thầy cô. Lần lại: lượt 1 về muộn chỉ ghi tin trợ lý, không đổi `updated_at`, nên lượt 2 vẫn gắn. Ca kiểm: `luotVeMuonKhongLamHongLuotBamSau` |
| R-16 | Đóng | `Session:467-469` đổi dấu trong giao dịch riêng, xong trước lời gọi AI (`:470`). Ca kiểm: `tinDangDocCungTinhLaThayDoi` |
| R-17 | **Chưa đóng hẳn** | Ca đã nêu (gõ cả hai tin) đúng: `Session:496-500`. Còn hở khi thẻ do thầy cô bấm, hoặc khi thầy cô tự xoá thẻ O: R-24 |
| R-18 | Đóng | `Session:1186-1192` khoá hàng, đọc lại, kiểm lại; `SessionRepo:94-101` chỉ ghi sổ lời giải, không đổi dấu |
| PO-132 điểm 1 | Đóng | Thẻ không đổi loại câu: `loaiCau` chỉ còn nhận chữ gõ (`LEGO/CauPhieu.java:68`) |
| PO-132 điểm 2, PO-133 điểm 1 | Đóng | Quyền ở cả hai chỗ và lệnh chặn dùng chung hàm `toaDo` (`Session:814`; gọi ở `:827`, `:1545`, `:1566`); web chỉ theo quyền này (`logic.ts:122`) |

### 4.2 Lỗi mới

| Mã | Mức | Chỗ (`ebff095b`) | Hiện tượng, cách tái hiện | Gợi ý sửa |
|---|---|---|---|---|
| R-19 | Vừa | `LEGO/LegoParser.java:185`, dùng ở `LEGO/CauPhieu.java:77` | Đơn vị "cm" bị đọc thành "chứng minh", nên đề thành tự luận. Bộ mở viết tắt chỉ chừa "cm" đứng ngay sau chữ số. Đã chạy, cả bốn câu ra `TL`: "hình hộp chữ nhật kích thước 3, 4, 5 (cm), tính thể tích"; "tính thể tích hình chóp theo cm^3"; "hình chóp có cạnh a cm, tính thể tích"; "đáp án làm tròn đến cm". Câu thứ nhất ở bản trước ra trắc nghiệm (hành động đọc được là `A.TINH`), nên là lỗi mới do thẻ B; các câu còn lại đã sai từ trước vì hành động cũng bị đọc thành `A.CM`. Đề tự luận luôn "Cần xem lại" | Chỉ mở "cm" thành "chứng minh" khi đứng đầu câu hoặc mệnh đề và sau nó là đối tượng (hai chữ cái, "rằng", "đường", "mặt"…), không phải `^`, `)`, dấu phẩy hay hết câu. Bộ đọc có bản Python đối chiếu, phải sửa cả hai; hoặc chỉ chặn riêng ở `proof` trên chữ gốc |
| R-20 | Vừa | `LEGO/LegoBrief.java:65-69` (`PROOF`) | Gõ "cmr" (chứng minh rằng) hoặc "chứng tỏ" thì ra trắc nghiệm. Đã chạy: "cmr SA vuông góc với mp (ABC)" ra `TN`, dù bộ đọc vẫn hiểu hành động là `A.CM`. Bản trước ra tự luận vì dựa vào `A.CM`: ca "cmr" là lỗi mới do thẻ B. Trái PO-132 điểm 1 (gõ yêu cầu chứng minh thì ra tự luận) | Thêm `cmr`, `chứng tỏ` vào `PROOF` |
| R-21 | Vừa | `LEGO/LegoBrief.java:67-68` | Thầy cô nói không muốn chứng minh mà lại ra tự luận. Danh sách động từ sau "không" ngắn hơn danh sách của bộ đọc câu (`LEGO/LegoParser.java:235-238`). Đã chạy, đều ra `TL`: "đừng lấy câu chứng minh", "không lấy bài chứng minh", "không làm chứng minh", "không có phần chứng minh", "không phải là bài chứng minh", "không chọn dạng chứng minh", "không dùng câu hỏi chứng minh", "chứng minh thì không cần" | Dùng lại `NEG_WORD`, `NEG_VERB`, `NEG_FILL` của `LegoParser`; thêm "có", "bắt", "là", "câu hỏi" và dạng phủ định đứng sau ("chứng minh thì không / thôi") |
| R-22 | Vừa | `LEGO/LegoParser.java:232-234` (`NEG_WORD`) | "ko tự luận", "ko cần tự luận", "k tự luận" ra **tự luận**, ngược hẳn lời thầy cô (đã chạy). Bộ mở viết tắt không có "ko", "k". Có từ trước thẻ B, nhưng là cách gõ rất thường gặp và làm hỏng luật PO-133 điểm 2; "khong tu luan" không dấu thì đúng | Mở "ko", "kg" (không đứng sau số), "hok" thành "không" trong `ABBR`; "k" chỉ khi ngay sau là động từ mong muốn hoặc tên loại câu. Sửa cả bản Python |
| R-23 | Vừa | `LEGO/CauPhieu.java:155-161`; hành động được giữ ở `Session:277-281` | R-05 còn một đường. Gõ "chứng minh BC vuông góc (SAB)" (phiên giữ `A.CM`, thẻ `C.VG.DT-MP`), rồi bấm đổi thẻ câu hỏi sang khoảng cách điểm đến mặt phẳng. Thẻ A không hiện nên không ai xoá, vẫn là `A.CM`. Đã chạy, có bài khuôn hai ý (chứng minh vuông góc, tính khoảng cách): ý b ra `A.CM` + `C.KC.DIEM-MP`; không khuôn: ý a ra như vậy. Đoạn sửa "không còn là chứng minh" (`:165-171`) chỉ xét hành động của bài khuôn, không xét hành động của phiên | Áp luật `CHUNG_MINH` cho cả `chonA`: `A.CM` mà câu hỏi ngoài ba nhóm đó thì bỏ `chonA`, lấy hành động của ý khuôn hoặc `A.TINH`. Thêm ca kiểm có đủ `A` và `C` |
| R-24 | Vừa | `Session:277-281`, `:480`, `:496-500`; thẻ Miền bị giấu ở `:1441` | Phiên không còn thẻ toạ độ nào trên màn mà vẫn bị coi là phiên toạ độ, nên mất nút tạo. **Đường 1:** gõ "trong không gian Oxyz cho hình chóp S.ABCD đáy hình vuông, viết phương trình mặt phẳng (SBC)", rồi xoá thẻ câu hỏi `O.MP.PT`. Đang có hình nên miền cũ `M.OXYZ` được giữ, còn thẻ Miền thì không hiện. Màn chỉ còn hình và đáy, không có nút "Tạo mới với AI", gọi API nhận 409. **Đường 2:** bấm chọn miền Oxyz (nguồn `gv`), rồi gõ "hình chóp S.ABCD đáy hình vuông, tính thể tích": `:480` không cho chữ gõ thay thẻ đã bấm, hình được thêm vào và thẻ Miền biến mất. Muốn thoát phải xoá thẻ Hình để thẻ Miền hiện lại rồi xoá tiếp, hoặc đổi sang hình khác | Tối thiểu: hiện thẻ Miền khi miền là `M.OXYZ`, kể cả khi có hình. Tốt hơn: thêm vào đó, khi thầy cô xoá thẻ `O` mà còn hình thì suy lại miền từ hình. Giữ nguyên luật chặn |
| R-25 | Thấp | `LEGO/LegoBrief.java:84-91` | Phủ định mức cũ ở tin sau không bỏ được mức đó. Đã chạy: "bài khó" rồi "đừng khó quá" ra `dai`; "bài dễ" rồi "không dễ quá" ra `ngan`. Chỉ cụm phủ định bị xoá, chữ "khó" ở tin trước vẫn là lần nhắc cuối | Duyệt theo thứ tự như `loaiCauNoi`: gặp phủ định đúng mức đang giữ thì về `null` |
| R-26 | Thấp | `SessionRepo:73`; `Session:226-237`; `DraftChatService.java:189`, `:205-232` (gói `authoring`) | Còn một đường kiểu R-15 ở phiên đã có nháp. Gửi tin chỉnh đề, AI trả lời chậm quá 20 giây, bấm "Dừng", bấm tạo đề mới. Câu trả lời cũ về sau làm tăng số dòng chat của nháp, và tin thầy cô lúc đó mới được ghi vào phiên, nên dấu đổi hai lần và đề mới bị bỏ. Từ lúc bấm tạo thầy cô không làm gì thêm. Có từ thẻ A | Đếm riêng dòng chat của thầy cô (`role = 'teacher'`) và ghi tin thầy cô vào phiên trước khi gọi AI. Nếu PO coi đây là "có đụng" thì giữ, ghi rõ |

Tổng phần 4: Chặn 0 · Cao 0 · Vừa 6 · Thấp 2. R-19 đến R-22 cùng một nhóm, sửa và thêm ca kiểm một lần.

### 4.3 Đã soát, không thấy lỗi

- **Các thứ tự xen kẽ ở Phần 3:** đổi thẻ rồi bấm lại, lượt cũ về trước hoặc sau; tin đang được đọc; tải lại phiên lúc lời giải vừa dựng xong; lượt gắn lời giải xen với lượt tạo vừa gắn nháp. Đều đúng, trừ R-26.
- **Thay đổi thật của thầy cô vẫn đổi dấu:** đổi thẻ, bỏ nháp, dùng bài, nhận hoặc hoàn tác đề xuất, chốt đề đều đi qua câu ghi có `updated_at = now()`; tin gõ có thêm số thứ tự tin. Tin trợ lý đứng một mình chỉ có câu báo về muộn, nên bỏ tin trợ lý khỏi dấu không làm lọt gì.
- **Giao dịch và khoá:** `touch` là giao dịch ngắn, đóng trước lời gọi AI. `settle` khoá đúng một hàng phiên, chỉ được gọi khi dựng màn, sau khi giao dịch ghi đã xong. Không thấy giao dịch lồng hay khoá chéo.
- **Phiếu không mang Oxyz:** miền, hình, câu hỏi và nhãn bài khuôn đều đã lọc; `O` luôn null.
- **Móc xem phiếu:** lớp móc chỉ có ở profile `dev`, `test`. Ở `prod` không ai đăng ký, bộ nghe mặc định không làm gì và không giữ dữ liệu; phần dựng bản tóm tắt chạy được cả khi hình là null (đã chạy). Không tạo luồng nào; ở `dev` giữ tối đa một phiếu cho mỗi người. Bản tóm tắt chỉ có mã, không có chữ đề, lời giải, đáp án.
- **Kịch bản giả lập và dữ liệu mẫu:** không ảnh hưởng luồng thật; dải mã giáo viên 1 đến 60 không đè nhau.

### 4.4 Còn ngờ

- "Chứng minh BC vuông góc SA" rồi tin sau "tính thể tích khối chóp" vẫn ra tự luận (đã chạy); bản trước ra trắc nghiệm vì hành động đổi sang tính. Đúng từng chữ PO-132 nhưng có thể không đúng ý thầy cô. Cần PO chốt.
- Chọn thẻ quan hệ vuông góc, gõ "tự luận", không có bài khuôn: ý a là `A.TINH` + `C.VG.DT-MP` ("tính" một quan hệ; đã chạy). Chưa biết AI viết ra đề thế nào.
- AI đọc tin (`lego_understand`) được phép điền thẻ `O` vào phiên không phải Oxyz (`Session:504-509`); nếu điền thì phiên mất nút tạo. Lệnh AI dặn không đoán; chưa có lượt thật nào để biết tần suất.
- Đang ở phiên Oxyz, gõ riêng "không dùng Oxyz nữa" thì không đọc ra nhãn nào, nên phiên vẫn là toạ độ và không có nút. Thẻ Miền lúc này còn hiện (khi chưa có hình), thầy cô xoá được.
- Mức độ đọc từ chữ gốc, không qua bước khôi phục dấu: "bai de", "muc trung binh" không được nhận, ra `vua`. Có từ trước.
- `settle` trả về dòng phiên mới nhất, còn nháp là bản đọc trước đó (`Session:1555`). Nếu lượt tạo gắn đúng giữa hai bước thì lần tải đó hiện đề cũ thiếu lời giải; tải lại là đúng, không ghi sai dữ liệu.
- `CauPhieuTest.loaiCauVaSoY` có hai dòng kiểm trùng nhau (`loaiCau("")`); dòng ghi "thẻ câu hỏi không đổi loại câu" không kiểm gì thêm. Điều này đã được kiểm ở `loaiCauTheoChuGoChungMinhVaTuChoi`.

### 4.5 Chưa soát

- Không chạy ca kiểm nào của dự án, nên không xác nhận chúng xanh. R-24 và R-26 suy ra bằng cách lần theo mã, chưa tái hiện trên app.
- Tần suất thật của các cách gõ ở R-19 đến R-22.

## Phần 5. Mã thẻ sửa C

Thẻ: K-GEOSOL258. Soát `git diff ebff095b..db4299ae -- app artifacts/GEO/work/lego/tools` cùng mã mà diff gọi tới. Số dòng theo commit `db4299ae`. Không build dự án, không chạy ca kiểm, không gọi AI. Bộ đọc câu, loại câu và lập phiếu là hàm thuần: đã chép mã ở hai commit ra thư mục tạm, biên dịch riêng, chạy với danh mục và kho thật; "đã chạy" là từ đó.

Kết luận: **không có lỗi mức Chặn hay Cao**. R-20 đến R-26 đã đóng; R-19 đóng ca đã nêu, còn một cách gõ ít gặp (R-28). Luồng `cu` và chức năng tìm bài **không bị xấu đi** trên chữ kho; một lỗi Vừa mới ở luật "tin sau thắng" (R-27).

### 5.1 Từng yêu cầu

| Mã | Kết luận | Bằng chứng (`db4299ae`) |
|---|---|---|
| R-19 | **Đóng ca đã nêu**, còn "cm:" (R-28) | `LEGO/LegoParser.java:194-201`. Đã chạy cả bốn câu của R-19: đều ra trắc nghiệm |
| R-20 | Đóng | `LEGO/LegoBrief.java:68-78` có "chứng tỏ", "cmr"; có ca trong `CauCachGoTest` |
| R-21 | Đóng | Như trên, phủ định đứng trước và đứng sau. Đã chạy thêm: "bỏ ý chứng minh, tính thể tích" ra `TN`; "không có hình vẽ, chứng minh …" vẫn `TL` |
| R-22 | Đóng | `LEGO/LegoParser.java:164-170`. Đã chạy: "k chứng minh", "kg tự luận" ra `TN`. Bộ đọc lớp chưa theo: R-31 |
| R-23 | Đóng | `LEGO/CauPhieu.java:148-149`. Đã chạy: `A.CM` + `C.KC.DIEM-MP`, không khuôn, ra `A.TINH`; `A.CM` + `C.VG.DT-MP` vẫn `A.CM` |
| R-24, PO-134 điểm 4 | Đóng | Hiện thẻ: `Session:1454`; xoá thẻ thì suy miền từ hình: `Session:277-292`. Phiên không phải Oxyz đi đúng nhánh cũ. Còn cách sửa bằng danh sách chọn của thẻ: R-30 |
| R-25 | Đóng | `LEGO/LegoBrief.java:65-66`, `:117-131`. Đã chạy: "bài khó" rồi "đừng khó như vậy" / "không khó lắm đâu" bỏ mức; "bài khó" rồi "không phải bài dễ" giữ mức khó |
| R-26, PO-134 điểm 3 | Đóng | Tin thầy cô ghi trước lời gọi AI: `Session:227-229`, `DraftChatService.java:197`; dấu chỉ đếm dòng chat của thầy cô (`SessionRepo:73-74`) |
| PO-134 điểm 2 | Đúng câu chữ, trừ R-27 | `LEGO/LegoBrief.java:98-114`, mỗi tin một dòng ở `Session:937-939` |

### 5.2 Lỗi mới

| Mã | Mức | Chỗ (`db4299ae`) | Hiện tượng, cách tái hiện | Gợi ý sửa |
|---|---|---|---|---|
| R-27 | Vừa | `LEGO/LegoBrief.java:80-85` (`COMPUTE`), dùng ở `:108-110` | Đang xin bài chứng minh, tin sau chỉ chỉnh số hoặc xin bài khác nhưng có chữ "tính", "tìm", "xác định" thì đề đổi sang trắc nghiệm. Đã chạy, tin 1 "chứng minh BC vuông góc SA", tin 2 một trong: "sửa số liệu cho dễ tính"; "cho số đẹp dễ tính toán"; "đáp số tính theo a"; "tìm giúp mình bài khác"; "tìm thêm bài"; "giả thiết xác định rõ hơn". Trước thẻ C đều ra `TL`, nay `TN`. PO-134: tin không có lời yêu cầu "không thay gì". Ô ghi chú lúc bấm tạo và tin chỉnh đề cũng tính là tin, nên ghi "số đẹp dễ tính" vào ghi chú là gặp ngay | Bỏ qua "tính" sau "dễ", "khó", "đẹp", "đáp số" và "tính toán", "tính theo", "tính lại"; bỏ qua "xác định" sau danh từ hoặc "chưa"; "tìm" cho phép vài chữ đệm ("giúp", "cho", "mình", "thêm", "một") trước "bài / đề / câu". Chắc hơn: chỉ coi là yêu cầu khi sau động từ có đại lượng hoặc đối tượng mà bộ đọc nhận ra `C` / `O`. Thêm các câu này vào `CauCachGoTest` |
| R-28 | Thấp | `LEGO/LegoParser.java:195-201` | "cm" theo sau là dấu hai chấm và số đo vẫn thành "chứng minh". Đã chạy: "kích thước tính bằng cm: AB = 3, AD = 4, tính thể tích hình hộp" ra `TL`, hành động `A.CM`, mất câu hỏi thể tích; "đơn vị cm: AB = 3, …" cũng vậy. Đoạn CM sau "hỏi", "cần" cũng sai: "cho hình chóp S.ABC, hỏi CM bằng bao nhiêu", "cần CM = 2, …". Có từ trước thẻ C, không xấu thêm | Không mở "cm" khi trước nó là "bằng", "theo", "đơn vị", "là"; nhánh "hỏi / cần cm" chừa khi sau là "=" hoặc "bằng" |
| R-29 | Thấp | `LEGO/LegoParser.java:168-170`, `:204-207` | Viết tắt mới mở nhầm khi `k`, `kg` là tham số hoặc đơn vị. Đã chạy: "tỉ số k cần tính thể tích" thành "tỉ số không cần tính thể tích", câu hỏi đổi từ `C.TT.KHOI` sang `C.DAI`; "tỉ số k trắc nghiệm" ra `TL`; "m kg cần treo" thành "m không cần treo" (nhãn không đổi). Ngoài ra "đề tn 2024" (tốt nghiệp) thành "đề trắc nghiệm": "chứng minh BC vuông góc SA như đề tn 2024" ra `TN`, trước là `TL`. Mới do thẻ C, cách gõ hiếm | Không mở `k`, `kg` khi ngay trước là "tỉ số", "số", "hệ số", "m", "=", "tìm"; "đề tn" không mở khi sau là năm hoặc "thpt" |
| R-30 | Thấp | `Session:423-426`; danh sách chọn ở `Session:1462-1467` | Thẻ Miền nay hiện cùng thẻ Hình, và bấm vào thẻ có cả danh sách chọn. Thầy cô chọn "khối đa diện" thay cho Oxyz (thay vì "Bỏ điều kiện này") thì Hình, Đáy, Quan hệ, Câu hỏi, Dữ kiện đều bị xoá, dù hình hợp với miền vừa chọn. Trước thẻ C không tới được vì thẻ bị giấu. Suy ra từ mã, chưa tái hiện trên app | Đang có hình mà miền mới đúng bằng `CauPhieu.mien(hình)` thì làm như khi xoá thẻ Miền: giữ hình và các thẻ con |
| R-31 | Thấp | `LEGO/LegoGrades.java:69-71`, `:150` | Phần còn sót của R-22 ở bộ đọc lớp: "ko lấy bài lớp 12" lọc **đúng lớp 12**, "không lấy bài lớp 12" lọc lớp 11 (đã chạy cả hai). Có từ trước thẻ C; thẻ Lớp hiện trên màn nên thầy cô thấy và sửa được | Cho `LegoGrades.said` đi qua `LegoParser.moPhuDinh` trước, hoặc thêm "ko", "hok" vào `EXCLUDE` và `DROP`; sửa cả bản Python |

Tổng phần 5: Chặn 0 · Cao 0 · Vừa 1 · Thấp 4.

### 5.3 Đã soát, không thấy lỗi

- **Bộ đọc câu dùng chung, trên chữ kho:** chạy hai bản trên 20.504 dòng (đề, từng ý và cả bài; có dấu và không dấu). 224 dòng đổi chữ, 166 dòng đổi nhãn. Đã xem mọi kiểu đổi (gộp kiểu trùng): tất cả là "cm" đơn vị hoặc đoạn CM trước đây bị đọc thành "chứng minh", nay đúng. Không có dòng nào đổi vì "ko", "k", "kg", "tl", "tn".
- **Câu tìm bài tự nghĩ:** "tính CM", "góc giữa CM và (ABC)", "CM ⊥ AB", "CM là trung tuyến", "CM, BN cắt nhau", "đường cao TN", "SM = k SA, tính k", "ko gian", "chóp ko đều", "ko song song", có dấu và không dấu: đúng hoặc tốt hơn bản trước. "cm BC vuông góc (SAB)", "CM: …" vẫn là chứng minh.
- **Thay đổi thật của thầy cô vẫn đổi dấu:** gửi tin chỉnh đề sau khi bấm tạo tăng cả số dòng chat của thầy cô lẫn số thứ tự tin của phiên; đổi thẻ, bỏ nháp, chốt đề đi qua các câu ghi không bị thẻ C đụng tới. Các dòng bị bỏ khỏi phép đếm chỉ là của AI và của hệ thống.
- **Lượt AI lỗi sau khi đã ghi tin:** `DraftChatService` bắt mọi lỗi AI, ghi câu báo và trả về bình thường, nên phiên có đủ tin thầy cô và câu báo. Tin bị từ chối (hết lượt, nháp khoá) thì lỗi ném ra trước `daNhan`, phiên không có tin thừa. `daNhan` chạy ngoài giao dịch của chat, không khoá chéo.
- **R-24:** xoá thẻ Miền khi còn thẻ `O` vẫn chặn, đúng PO-134; miền suy ra mang nguồn `luat` nên gõ "Oxyz" sau đó vẫn thay được; lưu bài lấy miền theo hình nên thẻ Miền gửi kèm không làm sai nhãn.
- **AI giả lập:** nhánh mới ở `InstrumentedAiGateway.java:156-159` đòi đủ ba điều kiện: có độ trễ đặt qua móc kiểm thử, đúng việc `authoring_chat`, nhà cung cấp là `mock`. Luồng thật giữ trần chờ cũ.
- **Bản tóm tắt phiếu** thêm `hanhDong`: chỉ có mã. Tên thẻ `O`, `P` ở web: chỉ là chữ hiện.

### 5.4 Còn ngờ

- **Cần PO xem:** các cách nói thêm ý ngoài danh sách của PO-134 đều ra trắc nghiệm (đã chạy): "tính thêm thể tích", "hỏi thêm ý tính thể tích", "bổ sung ý tính …", "cho thêm câu tính …", "sau đó tính …", "b) tính …", "ý 2 tính …". Đúng từng chữ PO-134 nhưng có vẻ ngược ý thầy cô.
- **Cần PO xem:** tin sau hỏi đại lượng mà không có động từ ("góc giữa SC và đáy", "hỏi khoảng cách từ A đến (SBC)", "thể tích khối chóp") vẫn ra tự luận (đã chạy), dù thẻ câu hỏi đã đổi. Cùng từng chữ PO-134, cùng lý do như trên.
- Ca của R-26: đề mới nay được giữ, nhưng câu trợ lý về muộn "Tôi đề xuất một thay đổi, thầy cô xem trước và sau." vẫn nằm trong trao đổi, còn đề xuất thì thuộc nháp cũ nên màn không có gì để xem. Suy ra từ mã; chưa xem trên app.
- Phiên chỉ có hình và hành động chứng minh, không có thẻ câu hỏi và không có bài khuôn: ý a là `A.CM` + `C.TT.KHOI` ("chứng minh thể tích"; đã chạy). Có từ trước; chưa biết ca không khuôn này có hay xảy ra.

### 5.5 Chưa soát

- Không chạy ca kiểm nào của dự án, nên không xác nhận chúng xanh. R-24, R-26, R-30 kết luận bằng cách lần theo mã.
- Bản Python chỉ đọc đối chiếu bằng mắt phần diff, không chạy so với Java.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 29/12/2026 23:17 | Thêm Phần 5: soát mã thẻ sửa C (`db4299ae`), R-27 đến R-31; kết luận R-19 đến R-26 (K-GEOSOL258) | (Tech Lead) Ben |
| v1.03 | 29/12/2026 22:35 | Thêm Phần 4: soát mã thẻ sửa B (`ebff095b`), R-19 đến R-26; kết luận R-02, R-03, R-05 đến R-08, R-10, R-11, R-15 đến R-18 (K-GEOSOL251) | (Tech Lead) Ben |
| v1.02 | 29/12/2026 21:42 | Thêm Phần 3: soát mã thẻ sửa A (`ba5802ff`), R-15 đến R-18; kết luận R-01, R-04, R-09, R-11 đến R-14 (K-GEOSOL250) | (Tech Lead) Ben |
| v1.01 | 29/12/2026 17:25 | Thêm Phần 2: soát mã BE-3 (`8f7ea505`, `f6304cc7`), R-11 đến R-14 (K-GEOSOL239) | (Tech Lead) Ben |
| v1.00 | 29/12/2026 15:53 | Bản đầu | (Tech Lead) Ben |
