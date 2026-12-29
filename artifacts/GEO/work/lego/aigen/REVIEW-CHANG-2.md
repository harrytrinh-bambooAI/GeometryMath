# Soát độc lập mã chặng 2: BE-1 (`82bbc81b`) và BE-2 (`94d6af38`)
Phiên bản: v1.00 · 29/12/2026 15:53 · (Tech Lead) Ben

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

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 15:53 | Bản đầu | (Tech Lead) Ben |
