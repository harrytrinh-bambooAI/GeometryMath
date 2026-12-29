# Lệnh chốt cho AI soạn đề (AI-GEN)
Phiên bản: v1.03 · 30/12/2026 00:12 · (Delivery Lead) Jarvis Main

Bản chốt cuối. Đã đo một lần trên 60 phiếu mới (bộ thử T3, 56 / 60 câu đạt trọn) và đã chạy trong app; chữ lệnh không đổi từ 13:46 ngày 29/12/2026:
- Soạn câu: `soan_cau.v1.03`, gọi kèm phiếu yêu cầu. Phiếu trắc nghiệm ghi sẵn chữ của phương án đúng ở trường `vi_tri_dung`.
- Chấm câu (giải độc lập và gắn nhãn): `cham_cau.v1.01`.

Số đo đầy đủ và cách đọc: `REPORT-AI-GEN.md`. Tệp này chỉ ghi bản nào là bản chốt, gọi thế nào, và luật nào đã áp để chốt.

## Các bản lệnh

| Vai | Bản lệnh | Tệp nguồn | Tệp gửi model | sha256 của tệp gửi model | Khuôn đầu ra (sha256) |
|---|---|---|---|---|---|
| Soạn câu, BẢN CHỐT | `soan_cau.v1.03` | `prompts/soan_cau.v1.03.md` | `prompts/out/soan_cau.v1.03.system.txt` (15.863 ký tự) | `da0a503a35191ad94e140ee9ab1cab5dd8174473b447837c4a42fadc82f75c7a` | `cau.v1.schema.json` (`3ab62e1390e7c701…`) |
| Soạn câu, bản trước, đo trên 60 phiếu thử cũ | `soan_cau.v1.02` | `prompts/soan_cau.v1.02.md` | `prompts/out/soan_cau.v1.02.system.txt` (15.525 ký tự) | `ca7ffde8ee94088836c8ea2144003346f4347858c39d959d01765af8f1eeb610` | `cau.v1.schema.json` |
| Chấm câu, BẢN CHỐT | `cham_cau.v1.01` | `prompts/cham_cau.v1.01.md` | `prompts/out/cham_cau.v1.01.system.txt` (13.574 ký tự) | `085c45fcd4bdb77719eb1ca89dd43a79969761e73c50b750e38f8299d61b088a` | `cham.v1.schema.json` (`bf6b7ff15d199ff7…`) |
| Mốc thấp, chỉ để so, không dùng trong app | `soan_cau.p0` | `prompts/soan_cau.p0.md` | `prompts/out/soan_cau.p0.system.txt` (1.455 ký tự) | `c6c80d29c3b5605890bcb80836939a2c04a6605b170523aa9d623f984fce0747` | `cau.v1.schema.json` |

Bộ mốc: `BENCH-100.jsonl`, bench_key `a36ae0288e37593d9c6b6498c35a17f75d6e6be76f70184dfb87715e094e7886`. Dựng lại tệp gửi model: `python3 build_lenh.py build` (lệnh từ chối dựng lại một bản đã có lượt chạy nếu chữ khác đi).

`soan_cau.v1.03` khác `soan_cau.v1.02` đúng hai dòng:
- Thêm ở phần đọc phiếu: "`vi_tri_dung` (chỉ có thể có ở phiếu trắc nghiệm): chữ A, B, C hoặc D, là chỗ đứng của phương án đúng trong `lua_chon`. Nó không nói gì về dạng hay nội dung câu."
- Trong luật trắc nghiệm, câu "Vị trí phương án đúng thay đổi giữa các câu, đừng theo chữ quen tay." đổi thành: "Phiếu ghi `vi_tri_dung` thì phương án đúng PHẢI đứng ở đúng chữ đó (A là phần tử đầu của `lua_chon`, D là phần tử cuối); `gia_tri`, `cau_chot` và mọi chỗ lời giải gọi tên phương án đúng đều theo chữ ấy. Phiếu không ghi thì bạn tự chọn vị trí."

## Cách gọi (đúng như lượt đo)
- Model soạn: `claude-sonnet-5-6`. Mức suy nghĩ `effort: medium`, `max_tokens` 16000. Không đặt `temperature`, không đặt `thinking`.
- Lệnh hệ thống: nguyên văn tệp gửi model, đánh dấu lưu đệm (`cache_control: ephemeral`). Khuôn đầu ra: `output_config.format` kiểu `json_schema` với `cau.v1.schema.json`.
- Tin người dùng: `<phieu>{…}</phieu>` + `<giai_nghia>` (nghĩa của từng mã trong phiếu) + `<so_buoc>` (số bước của bài mẫu). Dựng bằng `python3 build_lenh.py in --phep-do do2 --tap <tập> --run <tên lượt> --lenh soan_cau.v1.03 --vi-tri`.
- Phiếu trắc nghiệm phải có `vi_tri_dung`. Khi đo, `build_lenh.py` rải đều bốn chữ. Trong app, app tự chọn ngẫu nhiên một trong bốn chữ cho mỗi lần soạn.
- Đầu ra hỏng khuôn hoặc bị cắt vì hết `max_tokens`: gọi lại đúng một lần; vẫn hỏng thì tính là trượt. Riêng T3: không gọi lại (0 lượt cần gọi lại), và thêm `--bo t3` khi dựng tin.
- Mỗi câu là một lượt gọi riêng. Lệnh không dựa vào trí nhớ giữa các câu.
- Gọi bằng `run_api.py --run <tên lượt> --model claude-sonnet-5-6 --max-usd <trần>`; khoá đọc từ biến môi trường, không ghi vào tệp nào.

## Trong app
- Công tắc `geo.lego.create-flow` (biến `GEO_LEGO_CREATE_FLOW`): `cau-v1` là luồng dùng bộ lệnh này, `cu` là luồng cũ. Mặc định đang là `cu`, chờ chủ sản phẩm quyết (thẻ H-23).
- Bốn tệp lệnh và khuôn ở thư mục này được đóng vào app lúc build; máy chủ kiểm mã băm (lớp `CauLenh`) khi khởi động, lệch thì không chạy. Đổi chữ lệnh thì phải đổi mã băm, build lại và đo lại.
- App gọi không stream, hạn mỗi lần gọi 90 giây, cả lần bấm 150 giây, tối đa hai lượt soạn và hai lượt giải lại; bốn cổng: đúng khuôn, máy tính lại, giải độc lập, dò trùng với kho.

## Số đo dẫn tới bản chốt
Định nghĩa sáu cổng: `../PLAN-AI-SOAN-DE.md` mục B9.10. Vòng 1 và vòng 2 dùng agent trong phiên đóng vai model (0 USD tiền API). Vòng 3, tập thử cũ và T3 gọi API thật. Ở T3, hai cột "Đúng dạng" và "Đạt trọn" là số sau phân xử (số thô 55 và 53).

| Lượt | Tập phiếu | Lệnh soạn | Ai soạn | Đúng khuôn | Đúng dạng | Máy tính lại | Giải độc lập khớp | Không chép | Ngang bài mốc | Đạt trọn |
|---|---|---|---|---|---|---|---|---|---|---|
| Vòng 1 | 40 phiếu chỉnh | v1.01 | agent Sonnet | 40 / 40 | 33 / 40 | 20 / 20 | 40 / 40 | 40 / 40 | 40 / 40 | 33 / 40 |
| Vòng 2 | 40 phiếu chỉnh | v1.02 | agent Sonnet | 40 / 40 | 39 / 40 | 19 / 19 | 40 / 40 | 40 / 40 | 40 / 40 | 39 / 40 |
| Lượt thử thật, số chính thức | 60 phiếu thử | v1.02 | Sonnet 5.6 qua API | 60 / 60 | 54 / 60 | 33 / 33 | 60 / 60 | 59 / 60 | 60 / 60 | 53 / 60 |
| Vòng 3 | 40 phiếu chỉnh | v1.03 + `vi_tri_dung` | Sonnet 5.6 qua API | 40 / 40 | 37 / 40 | 18 / 18 | 40 / 40 | 40 / 40 | 40 / 40 | 37 / 40 |
| **Phép đo cuối T3** | 60 phiếu mới | v1.03 + `vi_tri_dung` | Sonnet 5.6 qua API | 60 / 60 | 58 / 60 | 27 / 27 | 60 / 60 | 59 / 60 | 59 / 60 | **56 / 60** |

Người chấm ở mọi lượt là Opus chạy bằng agent, lệnh `cham_cau.v1.01` (vòng 1: `cham_cau.v1.00`).

Chữ của phương án đúng ở các câu trắc nghiệm:

| Lượt | Số câu trắc nghiệm | A | B | C | D |
|---|---|---|---|---|---|
| Vòng 2, agent viết 20 câu liền | 26 | 5 | 7 | 7 | 7 |
| Lượt thử thật, v1.02, Sonnet qua API | 31 | 0 | 26 | 0 | 5 |
| Lượt thử thật, v1.02, Haiku qua API | 31 | 2 | 12 | 17 | 0 |
| Vòng 3, v1.03, Sonnet qua API | 26 | 7 | 7 | 6 | 6 |
| Phép đo cuối T3, v1.03, Sonnet qua API | 33 | 9 | 8 | 8 | 8 |
| Vòng 3, v1.03, Haiku qua API | 26 | 7 | 7 | 6 | 6 |

Ở vòng 3, cả 26 / 26 câu của Sonnet và 26 / 26 câu của Haiku đặt phương án đúng ở đúng chữ phiếu ghi. Với 26 câu của Sonnet, trọng tài giải độc lập cũng thấy đúng một phương án đúng và trùng chữ ở 26 / 26 câu.

## Luật đã áp
Mỗi luật được ghi trước khi có số của lượt mà nó phán (`runs/r1-GHI-CHU.md` và tệp quyết định của dự án, các dòng 29/12 13:25, 13:27, 13:42, 14:00).
- Vòng 2: giữ `soan_cau.v1.02` nếu đạt trọn lớn hơn 33 / 40. Kết quả 39 / 40: giữ.
- Vòng 2: giữ `cham_cau.v1.01` nếu ở phép đo 1 nhãn câu hỏi lớn hơn 34 / 40, đáp án không tụt quá 1 bài, số bài mốc bị gắn cờ không tăng. Kết quả 35 / 40, 40 / 40, 1 / 40: giữ. Mức tăng chỉ 1 bài, nằm trong độ dao động giữa hai lượt chạy.
- Lượt thử thật: không sửa chữ lệnh theo các câu trượt cổng của 60 phiếu thử. Số chính thức của tập thử là số của `soan_cau.v1.02`.
- Vòng 3 chỉ mở cho một lỗi nằm ngoài sáu cổng: qua API, phương án đúng dồn vào một chữ (26 / 31 câu là B). Giữ `soan_cau.v1.03` nếu đủ cả ba: (a) phương án đúng nằm đúng chữ phiếu ghi ở ít nhất 25 / 26 câu; (b) trọng tài thấy đúng một phương án đúng và trùng chữ ở ít nhất 25 / 26 câu; (c) trên 40 phiếu chỉnh: đúng khuôn từ 38, đúng dạng từ 36, đạt trọn từ 32. Kết quả 26 / 26, 26 / 26, và 40, 37, 37: giữ.
- Luật gốc "số đạt trọn phải tăng" KHÔNG được áp cho vòng 3: v1.03 đạt 37 / 40, thấp hơn 39 / 40 của v1.02, và vẫn được giữ theo luật riêng ở dòng trên. Lý do: lỗi được sửa nằm ngoài sáu cổng nên sửa nó không làm số đạt trọn tăng; và 39 là số của agent, 37 là số qua API, không so trực tiếp được. Nếu chủ sản phẩm không nhận luật riêng này thì bản chốt là `soan_cau.v1.02` (gọi bằng `--lenh soan_cau.v1.02`, bỏ `--vi-tri`) và lỗi đáp án dồn một chữ phải xử lý trong app. Đã dùng đủ 3 vòng; không mở thêm.

## Giới hạn của bản chốt
- Phép đo cuối T3 chỉ dùng một lần. Mẫu 60 câu nên tỉ lệ đạt trọn thật nằm trong khoảng 84 % đến 97 %. Số thử cũ (53 / 60) là của `soan_cau.v1.02`, trên bộ phiếu khác.
- Chưa đo câu tự luận và bài chương trình cũ.
- Vòng 2 (agent) và vòng 3 (API) cũng không so trực tiếp được: khác người soạn.
- Người soạn và người giải độc lập trong cấu hình đề xuất là cùng một model (Sonnet 5.6), và mọi người chấm trong phép đo đều cùng hãng; các model này có thể sai cùng một kiểu.

## Điều chữ lệnh không sửa được
- Cổng đúng dạng phụ thuộc bộ luật gắn nhãn của máy (`tools/tag_input.py`). Phiếu B048 trượt ở cả ba vòng vì bộ luật gặp chữ "tam giác SAB" thì đoán là "cạnh bên vuông góc đáy", trong khi phiếu ghi "không có quan hệ đặc biệt". Đây là nhầm của thước đo, không phải của câu.
- Phép đo 1 trên 40 bài mốc chỉnh còn lệch nhãn ở 5 bài: B010, B039, B077, B085, B093. B085 và B093 là bài kho gắn mảng Oxyz nhưng đề không có toạ độ; B010 và B077 thuộc chỗ kho gắn nhãn không nhất quán.
- Người chấm còn lúng túng ở các nhãn không dùng để tính cổng: nhãn kiểu câu khi phương án là tên hình hoặc tên mặt phẳng, nhãn số đo chỉ xuất hiện trong mệnh đề, nhãn đường chéo mặt bên, mặt phẳng qua ba điểm phụ. Ghi làm việc về sau cho lệnh chấm.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 13:27 | Chốt hai bản lệnh sau vòng chỉnh 2, trước lượt API | (Delivery Lead) Jarvis Main |
| v1.01 | 29/12/2026 14:00 | Sau lượt thử thật: lệnh soạn chốt đổi sang `soan_cau.v1.03` (sửa lỗi phương án đúng dồn một chữ); thêm số tập thử, số vòng 3, cách gọi, giới hạn; bảng số chi tiết của mốc thấp và phép đo 1 chuyển sang `REPORT-AI-GEN.md`; đổi cách gọi "báo nhầm đề hỏng" thành "bài mốc bị gắn cờ" | (Delivery Lead) Jarvis Main |
| v1.02 | 29/12/2026 14:24 | Sau bản soát độc lập báo cáo: nói rõ v1.03 được giữ dù 37 thấp hơn 39 và cách lui về v1.02; thêm giới hạn người soạn và người chấm cùng model. Không đổi bản lệnh nào | (Delivery Lead) Jarvis Main |
| v1.03 | 30/12/2026 00:12 | Thêm số phép đo cuối T3, mục "Trong app"; bỏ giới hạn "chưa chạy trên phiếu thử". Không đổi bản lệnh nào | (Delivery Lead) Jarvis Main |
