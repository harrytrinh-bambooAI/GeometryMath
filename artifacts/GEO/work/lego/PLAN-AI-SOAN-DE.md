# Kế hoạch · AI soạn đề từ đầu theo dạng, đọc đề từ ảnh, lọc theo lớp, 128 bài chờ lời giải
Phiên bản: v1.24 · 2026-12-30 · (Delivery Lead) Jarvis · phần A đã xong ở giai đoạn 4; mục B9 ĐÃ CHẠY XONG 29/12/2026 14:10 (kết quả ở B9.11 và `aigen/REPORT-AI-GEN.md` v1.01), sau khi ĐƯỢC DUYỆT CHẠY (Harry 29/12 12:2x: "Cho phép, chạy đến hết bài thử thật, tối ưu hoá và finalize prompt"), định nghĩa chấm ở B9.10; các mục B khác và phần C chờ Harry duyệt

Nguồn đã dùng:
- Lời Harry 28/12 23:5x và 29/12 00:0x – 00:1x (sổ quyết định `.claude/DECISIONS.md`).
- Số đo AI thật ngày 26/12: `artifacts/GEO/work/lego/ux/AI-REAL-R1.md` v1.02.
- Prompt đang chạy trong app: `app/server/src/main/java/vn/geo/server/aigateway/internal/AnthropicPrompts.java` (đọc 29/12).
- Quyết định PO: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.06 (29/12).
- Cỡ kho: `python3 artifacts/GEO/work/lego/tools/coverage_dang.py` chạy 29/12 00:20.
- Bảng giá Claude: bản lưu ngày 10/12/2026.
- Bản v1.01: lời Harry 29/12 11:23; kho đang nạp ở CSDL dev (tra 29/12 11:30–12:00); tệp ở `artifacts/GEO/work/lego/aigen/` (29/12); `app/server/src/main/java/vn/geo/server/aigateway/internal/AnthropicAiProvider.java`, `AiProperties.java` (đọc 29/12); báo cáo so đáp án `artifacts/GEO/materials/input/solutions/REPORT.md` v1.02 (29/12 08:33).

## A. Ba việc anh đã trả lời 29/12 (đã xong ở giai đoạn 4, chốt 29/12 08:28)

| Việc | Cách làm | Ai làm | Xong khi |
|---|---|---|---|
| Lớp 11 / 12 là một bộ lọc | Gõ "lớp 11" trong chat thì thành thẻ lọc như các thẻ phân loại khác; danh sách gợi ý chỉ còn bài của lớp đó; chủ đề được chọn tiếp cũng chỉ còn chủ đề của lớp đó | PO Mia (xong quy tắc), Dev BE Justin, Dev FE Will, Tester Anna | bộ kiểm toàn app xanh; ảnh màn thật có thẻ lọc lớp |
| Dấu "AI soạn 100%" | Chỉ bài mà đề, đáp án và lời giải đều do AI soạn mới có dấu. Bài của kho có đề thật mà AI viết lời giải thì ghi "AI soạn", không có "100%" | PO Mia (xong quy tắc), Dev FE Will, Dev BE Justin | ảnh màn thật: bài kho không có "100%"; bài tạo bằng AI có |
| 128 bài chờ lời giải | Mở lại tài liệu gốc từng bài. Có lời giải thì chép và chia bước. Chỉ có đáp án thì giữ đáp án, AI viết lời giải. Không có gì thì AI giải cả đáp án. QC đọc soát rồi mới nạp vào app | BA Kane (đối chiếu tài liệu), BA Celine (cho AI giải), QC Helen (soát) | lệnh kiểm kho lỗi 0; app nạp thêm lô mới, không dòng nào bị từ chối |

- Lớp 10: kho không có bài nào (lớp 10 không học hình không gian), nên không có nút "Lớp 10".
- Nón, trụ, cầu: gắn lớp 12 kèm chữ "chương trình cũ".
- Cỡ kho lúc 00:20: 5.527 câu hỏi (3.530 bài) trên tệp; app đang nạp 5.446 câu hỏi (3.466 bài).

## B. AI soạn đề, đáp án và lời giải từ đầu theo dạng (chờ anh duyệt)

### B1. Ý hiểu của tôi
- Thầy cô chọn một dạng (hình, đáy, quan hệ, câu hỏi) hoặc mô tả một dạng chưa có.
- AI soạn một bài mới hoàn toàn: đề, đáp án, lời giải từng bước. Không lấy đề thật rồi thay số.
- Thầy cô dùng hoặc sửa từng phần qua chat.
- Khi chốt, bài được lưu thành một câu trong hệ thống, xếp đúng dạng, mang dấu "AI soạn 100%".
- Vì sao cần: 683 trong 800 dạng hình không gian đang có dưới 10 câu hỏi, và nguồn đề thật đã cạn ở nhiều dạng.

### B2. App đang làm được gì (số đo 26/12, AI thật, Sonnet 5.6)
- Nút "Tạo mới với AI" đã soạn từ đầu: 15/15 lượt ra đề và lời giải, trung bình 17,4 giây.
- 12 đề tính toán có đáp số cuối đúng khi tính tay; 3 đề chứng minh chưa ai chấm.
- Mẫu quá nhỏ: 12/12 đúng thì tỉ lệ sai thật vẫn có thể tới khoảng 22 %. Cần khoảng 60 đề đúng liên tiếp mới nói được "dưới 5 %".
- Chỗ yếu 1: 14/15 đề máy không tự xác nhận được đáp số, vì AI tự đặt toạ độ ngoài 12 khuôn hình máy biết tính.
- Chỗ yếu 2: prompt viết đề không có bài mẫu, chỉ ra đề tự luận nhiều câu hỏi; chưa ra trắc nghiệm, đúng/sai, trả lời ngắn.
- Chỗ yếu 3: lời giải là một danh sách bước cho cả bài, khác định dạng của kho (mỗi câu hỏi có các bước và kết quả riêng).
- Chỗ yếu 4: app dặn AI "chỉ trả JSON" bằng lời, chưa dùng tính năng ép định dạng của API, nên vẫn có thể ra JSON hỏng.

### B3. Có cần huấn luyện không
- Không cần huấn luyện lại model.
- Bộ đề thật dùng vào hai việc:
  - Bài mẫu trong prompt: 4 bài mẫu cố định, mỗi loại câu một bài (đổi ở v1.01 theo lời Harry 29/12 11:23: lệnh mỗi lượt không kèm bài kho; xem B9.1, B9.4).
  - Thước đo: 3.069 bài của kho có đáp án của đề, dùng để đo AI giải đúng bao nhiêu phần trăm.
- Cái cần "luyện" là prompt: chạy prompt hiện tại làm mốc, mỗi bản sửa chạy lại đúng bộ đo đó, chỉ giữ bản làm số tăng.

### B4. Cấu trúc prompt đề xuất

| Phần | Nội dung | Ghi chú |
|---|---|---|
| Cố định, đặt trước | Luật soạn đề (chương trình 2018, mức độ, ký hiệu), danh sách mã dạng, định dạng đầu ra, một ví dụ hoàn chỉnh cho mỗi loại câu | Được lưu cache, lượt sau rẻ hơn 20 lần cho phần này |
| Theo lượt | Phiếu đặt bài: dạng thầy cô chọn, lớp, loại câu, số câu hỏi, mức độ, bối cảnh (v1.01: không kèm bài kho) | Phần duy nhất thay đổi |
| Đầu ra | Đúng định dạng một câu của kho: đề, từng câu hỏi a, b, c có đáp án và các bước riêng, hình khai cho máy dựng, nhãn dạng, chỗ AI chưa chắc | Ép bằng schema của API |

Thứ tự gọi AI cho một đề (3–4 lượt, hiện tại là 4):
1. AI khai hình và đại lượng cần hỏi. Máy dựng hình và tính đáp số.
2. AI viết đề và lời giải quanh các số máy đã tính.
3. Một lượt AI khác chỉ nhìn đề rồi giải lại. Máy so đáp số bằng hàm so sẵn có của kho.
4. Gắn nhãn lại bằng bộ gắn nhãn sẵn có của app để xác nhận đúng dạng; máy dò trùng với kho.

### B5. Ba lớp kiểm để đề đáng tin
- Lớp 1, máy tính lại: đáp số do máy tính từ hình, không tin số AI tự ghi. Hiện máy chỉ tính được trong 12 khuôn hình; cần mở rộng cho khoảng cách, góc, thể tích từ toạ độ bất kỳ.
- Lớp 2, giải độc lập: lượt giải lại không được nhìn đáp án của lượt soạn. Lệch thì soạn lại một lần, vẫn lệch thì gắn "cần xem lại".
- Lớp 3, thầy cô: bài lưu vào dạng mang dấu "AI soạn 100%" và bộ đếm số thầy cô đã kiểm (đã có sẵn).
- Câu chứng minh không có đáp số: máy chỉ kiểm được quan hệ (vuông góc, song song) bằng toạ độ; phần lập luận ghi rõ "chưa kiểm bằng máy".

### B6. Sửa từng phần và lưu thành một câu theo dạng
- Hiện có: chat sửa đề, 10/10 lượt đúng ý, 2,6 giây; nhưng mỗi lần nhận đề xuất là soạn lại cả lời giải.
- Đề xuất: tách bài thành phần dẫn, từng câu hỏi, đáp án từng câu hỏi, lời giải từng câu hỏi. Thầy cô bấm dùng, sửa hoặc bỏ từng phần.
- Sửa chữ thì không giải lại. Đổi dữ kiện thì máy tính lại và AI chỉ giải lại câu hỏi bị ảnh hưởng.
- Khi chốt: gắn nhãn dạng và lớp, dò trùng, lưu vào kho của thầy cô. Dạng chưa có trong danh mục thì tạo dạng mới ở trạng thái chờ soát (cơ chế đã có).
- Lên kho chung: đề xuất chỉ sau khi đủ số thầy cô kiểm; PO chốt ngưỡng ở chặng 3.

### B7. Các chặng

| Chặng | Việc | Ai làm | Xong khi | Thời gian | Tiền API |
|---|---|---|---|---|---|
| 0 | Thử khoá API | Jarvis | Xong 29/12 00:15: gọi được Sonnet 5.6; khoá thấy cả Haiku 5.5, Opus 5.6, Fable 5.2 trong danh sách model | — | gần 0 |
| 1. Chạy thử để có số | v1.01: thay bằng bộ đo 100 bài mốc ở B9 (hai phép đo, chạy bằng agent trong phiên); vẫn giữ một prompt một câu làm mốc thấp và 30 ảnh chụp đề | xem B9.8 | Báo cáo một trang có bảng số theo 10 nhóm dạng và 10 câu mẫu | khoảng nửa ngày (ước tính) | 0 USD; qua API thì xem B9.8 |
| 2. Sửa prompt và máy kiểm | Làm B4 và B5, đo lại đúng bộ đo của chặng 1 | Tech Lead Ben thiết kế, Dev BE Justin làm, QC Helen chấm | Số vượt mốc theo ngưỡng bên dưới; bộ kiểm toàn app xanh | 1–2 ngày | 10–15 USD mỗi vòng đo, dự trù 3 vòng |
| 3. Màn sửa từng phần, lưu theo dạng | Làm B6 và dấu "AI soạn 100%" cho bài AI tạo | PO Mia, BA Kane, Dev FE Will, Dev BE Justin, Tester Anna | Story có ca kiểm đạt; ảnh màn thật | 2–3 ngày | khoảng 2 USD bấm thử thật |
| 4. Lấp các dạng còn mỏng hàng loạt | Chỉ làm khi anh mở lại việc soạn thêm bài | — | — | — | giảm 50 % nhờ chạy theo lô |

Ngưỡng đề xuất cho chặng 2 (chốt lại khi có số của chặng 1):
- Ít nhất 95 % lượt ra đúng định dạng.
- Ít nhất 90 % đề đúng dạng đã yêu cầu.
- Đề có đáp số chỉ được hiện "đã kiểm bằng máy" khi qua lớp 1 hoặc lớp 2; còn lại hiện "cần xem lại".
- QC chấm tay 60 đề đã qua kiểm máy: không đề nào sai đáp số.
- Mỗi đề không quá 0,06 USD và 25 giây.

Thời gian ở bảng là ước tính, chưa có số đo. Ước tính công của đội cho chặng 1: 3 agent Sonnet, khoảng 0,8 triệu token.

### B8. Chi phí khi chạy thật (ước tính từ số đo 26/12, chưa đo riêng luồng mới)

| Việc | Giá mỗi lần |
|---|---|
| Soạn một đề từ đầu, có giải độc lập | 0,04–0,06 USD |
| Sửa một phần qua chat | khoảng 0,01 USD |
| Đọc một ảnh đề | dưới 0,01 USD |
| Lấy lại bài đã có trong kho | 0 |

- Ví dụ: 100 thầy cô, mỗi người 20 đề mới một tháng là 2.000 đề, khoảng 120 USD một tháng.
- Tiết kiệm lớn nhất: bài đã soạn và đã kiểm nằm trong kho theo dạng, người sau lấy lại không gọi AI.
- Tiếp theo: đưa danh sách mã dạng (khoảng 5.000 token) vào phần được cache; chỉ gọi lại phần bị sửa; thử Haiku 5.5 (rẻ hơn Sonnet 20 lần) cho việc phân loại, gắn nhãn, đọc ảnh rõ.
- Chi phí không phải chỗ nghẽn. Chỗ nghẽn là độ tin của đáp số.

### B9. Bộ đo 100 bài mốc và cách chạy không tốn tiền (thêm ở v1.01, lời Harry 29/12 11:23)

#### B9.1 Ý hiểu của tôi
- Bộ đo chỉ gồm bài của kho đã có sẵn đề và lời giải từ tài liệu. Không dùng bài mà lời giải do AI viết.
- Đích: với mỗi bài mốc, AI phải làm ra được một câu ngang với bài đó: đúng dạng, đúng loại câu, đáp án đúng, có lời giải từng bước. Một khuôn lệnh và một khuôn JSON chạy cho mọi dạng, không viết riêng cho từng dạng.
- "Không chi phí": không tốn tiền API. Bảng tiền nếu sau này chạy qua API vẫn có ở B9.8.
- "Hash value": các khoá băm phải giữ để con số đã đo luôn gắn đúng với công thức đã đo (B9.6).
- Hai điểm tôi tự chốt, anh sửa nếu khác ý:
  - Lệnh gửi AI mỗi lượt không kèm bài kho nào: AI soạn từ đầu, bài kho chỉ để đo. Điểm này thay ý "mỗi lượt lấy 2–3 bài thật làm mẫu" của bản v1.00.
  - "Generate ra bài đó" tôi hiểu là làm ra bài ngang bài mốc, không phải chép lại nguyên văn. Chép lại nguyên văn không chứng minh được gì.

#### B9.2 Dùng model nào, đối chiếu bằng cách nào
Bản trước chưa đủ rõ. Thẻ H-18 không ghi model. Bản v1.00 ghi Sonnet 5.6 và "đếm đúng / sai", nhưng đúng / sai dựa vào máy tự kiểm và QC chấm tay 30 đề, không neo vào bài kho. Nay ghi rõ:

| Việc | Model | Chốt bằng |
|---|---|---|
| Soạn câu | Sonnet 5.6 làm chính: app đang chạy `claude-sonnet-5-6`, mức suy nghĩ `medium`. So trên cùng bộ đo với Opus 5.6 (giá gấp 2) và Haiku 5.5 (rẻ hơn 20 lần) | Lấy model rẻ nhất đạt ngưỡng ở B9.7 |
| Chấm: giải độc lập và gắn nhãn lại | Model khác model soạn (Sonnet soạn thì Opus chấm), để hai bên ít sai cùng một kiểu | Phép đo 1 |
| Đọc đề từ ảnh | Sonnet 5.6, theo ý anh (phần C) | Đã đo 26/12 |

Chọn model là quyền của anh; bảng trên là điểm xuất phát để đo.

Hai phép đo, đều chấm bằng máy trên 100 bài mốc.

**Phép đo 1 · Dựng lại bài mốc (có đáp án thật để so)**
- Đưa AI: chữ đề của bài mốc, kèm 4 phương án nếu là trắc nghiệm. Không đưa đáp án, lời giải, nhãn.
- AI trả: trọn một câu theo khuôn JSON, gồm nhãn dạng, đáp án từng ý, lời giải từng bước.
- Máy so với kho: đáp án (hàm `compare` sẵn có trong `artifacts/GEO/materials/input/solutions/check_solutions.py`), nhãn dạng từng tầng, số bước so với lời giải của tài liệu.
- Cho biết: AI giải đúng và nhận đúng dạng bao nhiêu phần trăm ở từng nhóm dạng, tính bằng sự thật của kho. Đây cũng là phép thử tay nghề của "người chấm" dùng ở phép đo 2.
- Số đã có sẵn: Fable 5.2 (agent trong phiên) giải 865 bài kho có đáp án, khớp ngay lần đầu 859 bài, tức 99,3 %. Sonnet 5.6 qua API mới có 12 / 12 đề (26/12).

**Phép đo 2 · Soạn bài mới cùng dạng với bài mốc**
- Đưa AI: chỉ phiếu đặt bài rút từ nhãn của bài mốc (lớp, loại câu, hình, đáy, quan hệ, câu hỏi của từng ý, loại dữ kiện, độ dài lời giải). Không có chữ nào của bài mốc.
- AI trả: một câu mới theo khuôn JSON.
- Máy chấm sáu cổng:

| Cổng | Kiểm gì | Bằng gì |
|---|---|---|
| 1. Đúng khuôn | Đủ trường, đúng luật của loại câu | `check_cau.py` (đã có) |
| 2. Đúng dạng | Nhãn do người chấm gắn lại, không thấy phiếu, trùng với phiếu | So mã nhãn |
| 3. Máy tính lại | Đáp án trùng số máy tính từ toạ độ AI khai: độ dài, góc, khoảng cách, thể tích, diện tích | Bộ tính toạ độ, viết ở chặng 0b |
| 4. Giải độc lập | Người chấm giải lại, không thấy đáp án và lời giải, ra cùng đáp án; trắc nghiệm có đúng một phương án đúng | Hàm `compare` |
| 5. Không chép | Chữ đề không trùng bài mốc và không trùng bài nào của kho | Khoá chữ đề + độ giống theo cụm 5 từ |
| 6. Ngang bài mốc | Cùng số ý; số bước trong khoảng 0,5–2 lần lời giải của bài mốc | Đếm |

- "Đạt trọn" là qua cả sáu cổng. Cổng 3 chỉ tính cho ý mà máy tính được.
- QC đọc tay 30 câu đạt trọn (mỗi nhóm 3 câu, rút bằng hạt giống cố định) để đếm câu sai lọt lưới.

#### B9.3 100 bài mốc đã chọn (xong 29/12, không gọi AI)
- Tệp ở `artifacts/GEO/work/lego/aigen/`: `BENCH-100.jsonl` (bài mốc), `PHIEU-100.jsonl` (phiếu đặt bài), `bench_select.py` (script chọn, hạt giống cố định; chạy lại ra đúng danh sách này chừng nào kho chưa đổi).
- Điều kiện làm mốc: lời giải chép từ tài liệu ở mọi bước; không cờ; loại câu máy so được đáp án và mọi ý đã khớp; không dùng đáp án tính lại; thuộc chương trình hiện hành; nhãn dạng không còn chỗ ngờ; lời giải xếp loại đầy đủ; đề không dựa vào hình vẽ.
- Kho có 653 bài đủ điều kiện: trắc nghiệm 443, trả lời ngắn 168, đúng / sai 42.
- Chọn 100 bài (148 câu hỏi): trắc nghiệm 57, trả lời ngắn 27, đúng / sai 16; lớp 11 có 78 bài, lớp 12 có 22 bài; phủ 109 dạng trong 946 dạng của danh mục.
- Chia sẵn: 40 bài để chỉnh lệnh, 60 bài để thử. Khi chỉnh lệnh không nhìn 60 bài thử.

| Nhóm dạng | Bài đủ điều kiện | Chọn | Trắc nghiệm | Đúng / sai | Trả lời ngắn |
|---|---|---|---|---|---|
| Thể tích | 176 | 10 | 5 | 2 | 3 |
| Góc | 145 | 10 | 5 | 2 | 3 |
| Khoảng cách | 83 | 10 | 4 | 3 | 3 |
| Giao tuyến, thiết diện | 46 | 10 | 8 | 1 | 1 |
| Độ dài, tỉ số | 40 | 10 | 7 | 0 | 3 |
| Quan hệ vuông góc | 30 | 10 | 6 | 2 | 2 |
| Quan hệ song song | 17 | 10 | 10 | 0 | 0 |
| Diện tích, vectơ trong khối, vị trí tương đối | 19 | 10 | 6 | 1 | 3 |
| Oxyz: phương trình, điểm và vectơ, vị trí | 52 | 10 | 3 | 3 | 4 |
| Oxyz: khoảng cách, góc, cực trị | 44 | 10 | 3 | 2 | 5 |

Nằm ngoài bộ mốc, kèm lý do:
- 891 bài tự luận: máy không so được đáp án; để vòng sau, cần người chấm.
- 211 bài lớp 12 chương trình cũ (mặt cầu ngoại tiếp, nón, trụ, cầu): AI soạn theo chương trình hiện hành.
- Bài cần hình vẽ, bài mang cờ, bài mà lời giải do AI viết.

#### B9.4 Khuôn lệnh: đổi gì so với đang chạy

| Đang chạy trong app | Đổi thành |
|---|---|
| Lệnh `lego_create` chỉ viết đề tự luận nhiều ý, không lời giải; ba lượt sau mới dựng hình và giải | Lệnh `soan_cau` trả trọn một câu theo khuôn `cau.v1` cho cả bốn loại câu; lệnh `cham_cau` giải độc lập và gắn nhãn lại |
| Dặn "chỉ trả JSON" bằng lời | Ép khuôn bằng API (`output_config.format` kiểu `json_schema`), rồi `check_cau.py` kiểm thêm ở máy chủ |
| Bảng mã nhãn, khoảng 5.000 token, nằm trong tin theo lượt | Chuyển vào phần cố định để được lưu đệm |
| Không có bài mẫu | 4 bài mẫu cố định, mỗi loại câu một bài, lấy ngoài 100 bài mốc |
| Chưa có luật cho trắc nghiệm, đúng / sai, trả lời ngắn | Luật của loại câu nằm trong phần cố định; dạng đi vào bằng dữ liệu của phiếu, không viết luật riêng cho từng dạng |

Bố cục lệnh `soan_cau`:

```
[Phần cố định, được lưu đệm, giống nhau cho mọi dạng]
1  Vai và luật chung (giữ đoạn đang dùng trong app)
2  <khuon>       nghĩa của từng trường trong cau.v1; luật riêng của TN, DS, TLN, TL
3  <bang_ma>     mã và tên các nhãn: mảng, hình, đáy, quan hệ, dữ kiện, điểm phụ, hành động, câu hỏi, mặt phẳng, Oxyz
4  <luat_soan>   chương trình hiện hành; đủ dữ kiện, không thừa; không dựa vào hình vẽ; số đẹp;
                 công thức LaTeX trong $…$; số thập phân dùng dấu phẩy
5  <thu_tu_lam>  đặt toạ độ → tính đáp số từ toạ độ → viết đề → viết lời giải theo cách của lớp 11 / 12
                 → điền kiem_may → tự rà: bước cuối, ket_qua và số tính từ toạ độ phải trùng nhau
6  <vi_du>       4 câu mẫu hoàn chỉnh
[Phần theo lượt]
7  Phiếu đặt bài (JSON)
```

Phiếu đặt bài thật của bài mốc B006 (lập phương, thể tích phần bị cắt, trắc nghiệm):

```json
{"phieu": "B006", "lop": 11, "loai_cau": "TN", "so_y": 1,
 "dang": {"M": "M.KHOI", "H": "H.HOP.LP", "D": "D.TUG.VUONG", "Q": "Q.DUNG"},
 "y": [{"id": "_", "A": "A.TINH", "C": "C.TT.CAT", "O": null, "P": []}],
 "du_kien": ["K.DAI"], "diem_phu": [["E.GIAO", null], ["E.TI-SO", "S.CANH-BEN"]],
 "dac_diem": [], "do_dai_loi_giai": "ngan"}
```

- Thầy cô mô tả một dạng chưa có trong danh mục: phiếu thêm một dòng mô tả tự do; người chấm gắn nhãn; dạng mới vào trạng thái chờ soát (cơ chế đã có).
- Giá trị cố định khi gọi AI: tên model ghi đủ (`claude-sonnet-5-6`), mức suy nghĩ `medium` (đo thêm `high` nếu chưa đạt ngưỡng), trần 16.000 token, phiên bản API.
- Không dùng `temperature`: theo bản tra cứu API ngày 10/12/2026, các model này từ chối tham số đó. Độ ổn định đến từ khuôn ép và các cổng kiểm.
- API báo không ép được khuôn hoặc từ chối: gọi lại một lần, vẫn lỗi thì báo rõ cho thầy cô, không trả JSON hỏng.
- Tên tham số và giới hạn của khuôn ép: Dev đối chiếu lại tài liệu API lúc làm.

#### B9.5 Cấu trúc JSON của một câu (`cau.v1`)
Tệp khuôn: `artifacts/GEO/work/lego/aigen/cau.v1.schema.json`. Mỗi trường khớp một chỗ lưu của kho, nên câu AI soạn lưu được thành một câu của hệ thống mà không phải đổi bảng.

| Trường | Nghĩa | Chỗ lưu trong kho |
|---|---|---|
| `loai_cau` | TN, DS, TLN, TL | `lego_item.format` |
| `lop` | 11 hoặc 12 | `lego_item_grade` |
| `de` | Phần dẫn | `lego_item.stem` |
| `y[].noi_dung` | Chữ của từng ý | `lego_item.parts` |
| `y[].nhan` | Hành động, câu hỏi, mặt phẳng của ý | `lego_item_part` |
| `y[].buoc` | Lời giải từng bước của riêng ý đó | `lego_item_solution.parts[].steps`, nguồn `ai` |
| `y[].ket_qua` | Kiểu, giá trị, câu chốt | `lego_item_solution.parts[].result`, `lego_item.answer` |
| `lua_chon` | 4 phương án, chỉ trắc nghiệm | `lego_item.choices` |
| `nhan_bai` | Mảng, hình, đáy, quan hệ, dữ kiện, điểm phụ, đặc điểm | `lego_item.labels` |
| `kiem_may` | Toạ độ các điểm và đại lượng hỏi, để máy tính lại | Chưa có cột; dùng lúc kiểm |
| `chua_chac` | Chỗ AI chưa chắc | Hiện cho thầy cô lúc soát; chưa có cột riêng |

Ví dụ, rút gọn từ bài mốc B006 sau khi đổi sang khuôn:

```json
{"khuon": "cau.v1", "loai_cau": "TN", "lop": 11,
 "de": "Cho hình lập phương $ABCD.A'B'C'D'$ có các cạnh bằng $a$, một mặt phẳng $(\\alpha)$ cắt các cạnh $AA',BB',CC',DD'$ lần lượt tại $M,N,P,Q$. Biết $AM=\\frac a3$, $CP=\\frac{2a}{5}$. Thể tích khối đa diện $ABCD.MNPQ$ bằng",
 "y": [{"id": "_", "noi_dung": "",
        "nhan": {"A": "A.TINH", "C": "C.TT.CAT", "O": null, "P": []},
        "buoc": ["Thể tích hình lập phương là $a^3$.", "…", "…"],
        "ket_qua": {"kieu": "lua-chon", "gia_tri": "D", "cau_chot": ""}}],
 "lua_chon": ["$\\frac{a^3}{3}$.", "$\\frac{2a^3}{3}$.", "$\\frac{11a^3}{15}$.", "$\\frac{11a^3}{30}$."],
 "nhan_bai": {"M": "M.KHOI", "H": "H.HOP.LP", "D": "D.TUG.VUONG", "Q": "Q.DUNG",
              "K": ["K.DAI"], "E": [["E.GIAO", null], ["E.TI-SO", "S.CANH-BEN"]], "X": []},
 "kiem_may": {"don_vi": "so", "diem": [], "hoi": []},
 "chua_chac": []}
```

Bằng chứng khuôn chứa được mọi dạng (chạy 29/12, không gọi AI):
- `python3 check_cau.py --bench`: 100 / 100 bài mốc đổi sang khuôn và qua mọi luật.
- `python3 check_cau.py --kho`: 3.591 / 3.650 bài của kho đổi sang khuôn và qua mọi luật: trắc nghiệm 1.871 / 1.883, đúng / sai 406 / 413, trả lời ngắn 461 / 463, tự luận 853 / 891.
- 59 bài không qua vướng các luật: R01 thiếu trường (36 bài, ví dụ thiếu nhãn hành động), R03 luật loại câu (16 bài, ví dụ phương án trùng nhau), R06 thiếu nhãn câu hỏi (3 bài), R07 thiếu giá trị kết quả (11 bài); 12 trong 59 bài đang mang cờ. Chưa soát tay từng bài.
- `python3 check_cau.py --selftest`: câu đúng qua, 10 kiểu câu hỏng đều bị bắt đúng luật.

#### B9.6 Khoá băm phải giữ

| Khoá | Băm cái gì | Giữ để làm gì | Đã có chưa |
|---|---|---|---|
| `bench_key` | Tệp `BENCH-100.jsonl` | Biết con số đo trên đúng bộ nào. Hiện là `a36ae0288e37593d…` | Có từ 29/12 |
| `khuon_key` | Tệp `cau.v1.schema.json` | Đổi khuôn là phải đo lại | Chưa |
| `lenh_key` | Tên model + mức suy nghĩ + trần token + chữ phần cố định của lệnh + khuôn + 4 bài mẫu + bảng mã | Mỗi kết quả đo và mỗi câu AI soạn mang khoá này. App chỉ dùng công thức có `lenh_key` đã đo đạt ngưỡng | Chưa; app mới có số phiên bản lệnh gõ tay (`a3`) |
| `phieu_key` | Phiếu đặt bài đã chuẩn hoá | Cùng phiếu và cùng `lenh_key` đã có câu đạt thì lấy lại, không gọi AI | Chưa |
| `text_key` | Chữ đề, bỏ khác biệt khoảng trắng | Dò trùng nguyên văn với kho | Có (`LegoGrades.textKey`) |
| `version_key` | Chữ đề + mọi ý, bước, kết quả | Trạng thái "máy đã kiểm", "giải độc lập khớp" gắn vào đúng bản chữ này; sửa một chữ là khoá đổi, trạng thái mất | Có (`LegoImportService.versionKey`) |
| `check_key` | Chữ đề + lời giải | Lượt kiểm của thầy cô gắn vào đúng bản đang xem | Có (`LegoSolutionService.checkKey`) |
| Khoá từng phần | Đề; từng ý: chữ, đáp án, lời giải | Thầy cô sửa phần nào thì chỉ phần đó và ý phụ thuộc phải kiểm lại | Chưa; làm ở chặng 3 |

Quy tắc: tỉ lệ đúng là thuộc tính của cặp (`bench_key`, `lenh_key`). Đổi model, mức suy nghĩ, chữ lệnh, khuôn hay bảng mã là ra `lenh_key` mới, phải đo lại 60 bài thử rồi mới dùng.

#### B9.7 Cần bao nhiêu mẫu, bao nhiêu dạng, ngưỡng nào

| Thấy được | Nói được gì, với độ tin 95 % |
|---|---|
| 10 / 10 đúng ở một nhóm | Tỉ lệ đúng thật của nhóm ít nhất 74 % |
| 30 / 30 ở một nhóm | Ít nhất 90 % |
| 57 / 60 ở tập thử | Ít nhất 87 % |
| 60 / 60 ở tập thử | Ít nhất 95 % |
| 95 / 100 | Ít nhất 89 % |
| 100 / 100 | Ít nhất 97 % |
| 300 / 300 | Ít nhất 99 % |

- Vòng 1, làm bây giờ: 100 bài, 10 nhóm dạng × 10 bài. Đủ để nói tỉ lệ của cả bộ (sai số khoảng ±6 điểm khi tỉ lệ quanh 90 %) và chỉ ra nhóm yếu. Chưa đủ để cam kết cho từng nhóm.
- Vòng 2, trước khi mở một nhóm dạng cho thầy cô: 30 bài mỗi nhóm. Kho đủ 30 bài mốc ở 8 trong 10 nhóm; hai nhóm thiếu là quan hệ song song (17 bài) và diện tích, vectơ, vị trí (19 bài).
- Trần của kho: 653 bài mốc. Dùng hết thì sai số còn khoảng ±2 điểm.

Ngưỡng đề xuất, chốt trước khi chạy, tính trên 60 bài thử:

| Chỉ số | Ngưỡng |
|---|---|
| Phép đo 1: đáp án trùng kho | Từ 57 / 60 |
| Phép đo 1: nhãn câu hỏi của mọi ý trùng kho | Từ 54 / 60 |
| Phép đo 2: đúng khuôn | Từ 57 / 60 |
| Phép đo 2: đúng dạng | Từ 54 / 60 |
| Phép đo 2: đạt trọn | Từ 48 / 60 |
| QC đọc 30 câu đạt trọn | Không câu nào sai đáp án |

- Nhóm nào đạt trọn dưới 6 / 10: sửa lệnh trên 40 bài chỉnh, rồi đo lại 60 bài thử.
- Luật dừng: sửa lệnh tối đa 3 vòng; bản sửa nào không làm số tăng thì bỏ.
- Câu không đạt trọn không bị vứt: app ghi "cần xem lại" thay cho "đã kiểm bằng máy". Tỉ lệ đúng giữ được cao vì chữ "đã kiểm" chỉ gắn cho câu qua cổng, không phải vì tin model.

#### B9.8 Kế hoạch chạy không tốn tiền API

| Chặng | Việc | Ai làm | Tiền API | Token của gói Claude Code (ước tính thô, chưa đo) | Trạng thái |
|---|---|---|---|---|---|
| 0a | Chọn 100 bài mốc, lập phiếu, khuôn JSON, bộ kiểm khuôn; thử trên cả kho | Jarvis | 0 | Đã tiêu trong lượt 29/12 | Xong 29/12 |
| 0b | Viết chữ lệnh `soan_cau` và `cham_cau`; bộ chấm sáu cổng (dùng lại hàm `compare`); bộ tính lại từ toạ độ; chạy khô bằng AI giả lập | Dev BE Justin; Tech Lead Ben soát | 0 | Khoảng 0,3 triệu | Chờ anh |
| 1a | Phép đo 1 trên 100 bài mốc: agent trong phiên đóng vai model | BA Celine điều hành; agent Sonnet và Opus | 0 | Khoảng 0,4 triệu | Chờ anh |
| 1b | Phép đo 2 trên 100 phiếu: Sonnet soạn, Opus chấm; QC đọc 30 câu | BA Celine; QC Helen | 0 | Khoảng 1 triệu | Chờ anh |
| 1c | Sửa lệnh trên 40 bài chỉnh, đo lại 60 bài thử; tối đa 3 vòng | Tech Lead Ben; Dev BE Justin | 0 | Khoảng 0,6 triệu mỗi vòng | Sau khi có số 1b |
| 2, tuỳ anh | Chạy lại 60 bài thử qua API thật, để có số của đúng đường chạy trong app | Dev BE Justin | Khoảng 7 USD với Sonnet 5.6; chạy theo lô còn khoảng 3,5 USD; Haiku 5.5 khoảng 0,35 USD | — | Chỉ khi anh duyệt |

- Tiền API là ước tính từ độ dài bài mốc và bảng giá lưu 10/12/2026, chưa đo. Cả hai phép đo trên đủ 100 bài bằng Sonnet 5.6 khoảng 12 USD.
- Chặng 0b–1b cộng lại khoảng 2 triệu token của gói, khoảng nửa ngày. Đây là ước tính thô.
- Mỗi lượt chạy tối đa 4 agent cùng lúc; một agent Opus tính bằng hai agent Sonnet.
- Kết quả chạy thử nằm ở `artifacts/GEO/work/lego/aigen/runs/`, không nạp vào kho.

#### B9.10 Định nghĩa chấm và cách chạy, chốt 29/12/2026 12:29 trước khi chạy (thêm ở v1.02)
Harry duyệt 29/12 12:2x: chạy tới hết lượt thử thật, tối ưu và chốt lệnh. Tôi hiểu "bài thử thật" gồm cả lượt 60 bài thử qua API thật.

Cách chạy (thay bảng B9.8 ở hai chỗ):
- Vòng chỉnh lệnh: chạy trên 40 bài chỉnh bằng agent trong phiên, 0 USD. Tối đa 3 vòng.
- Lượt thử thật: chạy trên 60 bài thử qua API, MỘT lần, với bản lệnh đã chốt. Không chỉnh lệnh theo 60 bài thử. Trần 8 USD: chạm trần thì dừng và báo.
- 60 bài thử không chạy bằng agent nữa (đã có lượt API). Riêng người chấm trọng tài (Opus, agent trong phiên) được chạy trên cả 100 bài mốc để biết tay nghề của chính nó.

Các nhánh đo ở lượt API:

| Nhánh | Model | Ghi chú |
|---|---|---|
| Soạn, lệnh chốt | Sonnet 5.6 | Nhánh chính |
| Soạn, lệnh chốt | Haiku 5.5 | Nhánh rẻ |
| Soạn, lệnh mốc thấp | Haiku 5.5 | Mốc so sánh: cùng model, cùng phiếu, lệnh một đoạn |
| Phép đo 1 (giải + gắn nhãn bài mốc) | Sonnet 5.6 và Haiku 5.5 | Cho biết model nào đủ tay nghề làm người chấm trong app |
| Chấm câu AI soạn | Opus (agent trong phiên, 0 USD) làm trọng tài; Haiku 5.5 qua API làm người chấm rẻ | So hai người chấm |

Opus 5.6 soạn qua API nằm ngoài mức tiền đã duyệt; chỉ chạy bằng agent nếu Sonnet không đạt ngưỡng.

Định nghĩa từng cổng của phép đo 2:
- Cổng 1, đúng khuôn: `check_cau.py` không báo lỗi. Agent: mỗi phiếu một lượt, JSON hỏng là trượt. API: gọi lại đúng một lần khi API báo không ép được khuôn hoặc đầu ra bị cắt, như app sẽ làm.
- Cổng 2, đúng dạng: máy gắn nhãn mảng, hình, đáy, quan hệ bằng bộ luật của kho (`tools/tag_input.py`) trùng phiếu; và người chấm gắn nhãn câu hỏi (C hoặc O) của mọi ý trùng phiếu, mã đầy đủ. Báo thêm tỉ lệ "đúng nhóm": trùng tới cấp 2 của mã.
- Cổng 3, máy tính lại: với mỗi mục hỏi trong `kiem_may`, số máy tính từ toạ độ lệch không quá 0,5 % (hoặc 0,01) so với số AI khai, và số AI khai trùng đáp án của ý khi đáp án đổi được ra số (thay a = 1). Ý không có mục hỏi: không áp dụng.
- Cổng 4, giải độc lập: người chấm ra cùng đáp án ở mọi ý (hàm `compare`); trắc nghiệm: người chấm thấy đúng một phương án đúng; người chấm gắn cờ đề thiếu dữ kiện, mâu thuẫn hoặc nhiều đáp án thì trượt.
- Cổng 5, không chép: trượt khi chữ đề trùng khoá chữ với một bài kho, hoặc độ giống theo cụm 5 từ với bất kỳ bài kho nào từ 0,8. Báo riêng số câu có độ giống từ 0,5.
- Cổng 6, ngang bài mốc: cùng số ý; tổng số bước trong khoảng 0,5–2 lần bài mốc. Phiếu gửi AI có ghi số bước mong muốn.
- Đạt trọn: qua cổng 1, 2, 4, 5, 6, và cổng 3 khi áp dụng.

Phép đo 1: "đáp án trùng kho" là mọi ý khớp theo hàm `compare`; "nhãn trùng kho" là C hoặc O của mọi ý trùng mã đầy đủ.

Luật dừng khi chỉnh lệnh: một bản sửa chỉ được giữ khi số câu đạt trọn trên 40 bài chỉnh tăng; hết 3 vòng thì chốt bản tốt nhất.

#### B9.9 Giới hạn phải nói rõ
- Agent trong phiên không phải đường gọi API của app: không có khuôn ép của API, không đặt được mức suy nghĩ, một agent làm nhiều phiếu liên tiếp nên bài sau có thể bị bài trước ảnh hưởng. Số của chặng 1 là số chỉ hướng về chất lượng nội dung; số chính thức cho app cần chặng 2.
- Bài mốc là đề công khai, model có thể đã gặp. Phép đo 1 vì thế có thể đẹp hơn thật. Phép đo 2 không bị ảnh hưởng vì là bài mới.
- Người chấm và người soạn cùng một hãng model nên vẫn có thể sai cùng kiểu. Vì vậy cần cổng máy tính lại và 30 câu QC đọc tay.
- Máy tính lại từ toạ độ chỉ áp được cho ý ra số: độ dài, góc, khoảng cách, thể tích, diện tích. Giao tuyến, thiết diện, quan hệ song song / vuông góc, phương trình Oxyz chỉ có cổng giải độc lập.
- Bộ mốc chưa có tự luận và bài chương trình cũ; mới phủ 109 trong 946 dạng của danh mục.

#### B9.11 Kết quả lượt thử thật (thêm ở v1.03, 29/12/2026 14:10)
Báo cáo đầy đủ: `aigen/REPORT-AI-GEN.md` v1.01 (đã soát độc lập: `aigen/runs/SOAT-BAO-CAO.md`). Lệnh chốt: `aigen/LENH-CHOT.md` v1.02.
- Lệnh chốt: soạn `soan_cau.v1.03` (phiếu trắc nghiệm ghi sẵn chữ của phương án đúng), giải độc lập và gắn nhãn `cham_cau.v1.01`.
- Số chính thức trên 60 phiếu thử (Sonnet 5.6 qua API, lệnh v1.02, trọng tài Opus): đúng khuôn 60 / 60, đúng dạng 54 / 60, máy tính lại 33 / 33, giải độc lập khớp 60 / 60, không chép 59 / 60, ngang bài mốc 60 / 60, đạt trọn 53 / 60. Qua cả ba ngưỡng của B9.7 (57, 54, 48).
- QC có công cụ tính đọc lại 30 câu đạt trọn: 30 / 30 đúng đáp án (ngưỡng 0 câu sai).
- Phép đo 1 trên 60 bài mốc: đáp án Opus 59, Sonnet 58, Haiku 55 (ngưỡng 57); nhãn câu hỏi 58, 57, 56 (ngưỡng 54).
- Haiku 5.5 soạn bằng cùng lệnh: đạt trọn 46 / 60, không đạt ngưỡng. Haiku với lệnh một đoạn: 23 / 60.
- Vòng 3 sửa lỗi chỉ lộ qua API (26 / 31 câu trắc nghiệm có đáp án B): với v1.03, phương án đúng nằm đúng chữ phiếu ghi ở 26 / 26 câu; trên 40 phiếu chỉnh qua API đạt trọn 37 / 40. Làm khác luật dừng của B9.10: 37 thấp hơn 39 của v1.02 (đo bằng agent), nên theo luật "số đạt trọn phải tăng" thì v1.03 không được giữ; nó được giữ theo luật riêng ghi trước khi đo (tệp quyết định 29/12 13:42), vì lỗi được sửa nằm ngoài sáu cổng. Harry không nhận luật riêng thì bản chốt là v1.02.
- Tiền API: 5,66 USD trên trần 8. Mỗi câu khi chạy thật: soạn 0,030 USD và giải độc lập 0,014 USD (gọi dồn), khoảng 24 giây.
- Chặng kế (đưa lệnh chốt vào app, chặng 2 của bảng B7) chờ Harry trả lời thẻ H-22.

#### B9.12 Chặng 2: bản lệnh cuối và phép đo cuối trên bộ thử T3 (ghi 29/12/2026 14:50, TRƯỚC khi đo)
Harry trả lời thẻ H-22 lúc 29/12/2026 14:36: "Go, continue ultil final prompt". Ý hiểu: đưa bộ lệnh vào app, và làm tiếp tới khi có bản lệnh cuối.

**Bản lệnh cuối là gì** (đủ cả ba):
- F1. Chữ lệnh soạn và lệnh chấm đóng băng theo mã băm. Ứng viên: `soan_cau.v1.03` và `cham_cau.v1.01`, cả hai giữ nguyên chữ (sửa lúc 29/12/2026 15:01, trước khi đo: không làm `cham_cau.v1.02` trong lượt này, để bộ lệnh được đo đúng là bộ đã chốt; việc làm rõ bốn loại nhãn mập mờ để sau). Chỉ đổi chữ nếu bản thiết kế phần app chỉ ra chỗ bắt buộc.
- F2. Chính bản đóng băng đó được đo MỘT lần qua API thật trên bộ thử mới T3 và đạt ngưỡng.
- F3. Luồng "Tạo mới với AI" của app chạy đúng bộ lệnh đó kèm bốn cổng app chặn được (đúng khuôn, máy tính lại, giải độc lập, dò trùng); `make verify` xanh; có lượt thử khói qua app bằng AI thật.

**Bộ thử T3** (không gọi AI khi lập):
- 60 bài mới, 6 bài mỗi nhóm dạng, chọn bằng `aigen/bench_select.py` từ các bài đủ điều kiện CHƯA nằm trong 100 bài mốc cũ; hạt giống mới `geo-bench-t3-v1`; mã phiếu C001 đến C060.
- Kho chỉ còn đủ bài cho một bộ cân đối (bài còn lại theo nhóm: G01 166, G02 135, G03 73, G04 36, G05 30, G06 20, G07 7, G08 9, G09 42, G10 34). Vì vậy T3 chỉ dùng MỘT lần, cho bản lệnh đóng băng; không chỉnh lệnh theo T3.

**Cách chạy:** lệnh soạn đóng băng, phiếu trắc nghiệm ghi sẵn chữ của phương án đúng; `claude-sonnet-5-6`, mức suy nghĩ `medium`, trần 16.000 token; mỗi phiếu một lượt gọi, không gọi lại.

**Cách chấm:** sáu cổng như B9.10. Trọng tài chính thức là Opus (agent trong phiên, quy ước `aigen/DONG-VAI-AGENT.md`) dùng lệnh chấm đóng băng. Cổng đúng dạng theo máy dùng bộ luật gắn nhãn sau khi dọn (ghi phiên bản trong báo cáo). QC có công cụ tính đọc 30 câu đạt trọn, 3 câu mỗi nhóm, rút ngẫu nhiên với hạt giống `20261229-T3`; nhóm không đủ 3 câu đạt trọn thì lấy hết câu của nhóm rồi bù bằng câu đạt trọn của các nhóm khác theo thứ tự rút.

**Phân xử cổng đúng dạng** (thêm 29/12/2026 14:57, trước khi có bất kỳ đầu ra nào của T3). Lý do: ở lượt trước bộ luật gắn nhãn của máy gắn sai nhãn quan hệ ở 4 / 60 câu thử, làm 3 câu trượt oan (B045, B059, B080), và một câu trượt vì trọng tài gắn mã chi tiết hơn phiếu (B081).
- Số THÔ tính như B9.10: máy và trọng tài đều phải trùng phiếu. Vẫn in ra như cũ.
- Mỗi câu trượt số thô được một QC thứ ba phân xử. QC chỉ nhận đề AI viết và bảng mã của đúng lớp nhãn đang lệch; tự chọn một mã trong danh sách các mã đang tranh chấp (xếp theo bảng chữ cái, không ghi mã nào của ai) hoặc chọn "mã khác". QC không được biết phiếu, máy hay trọng tài nói gì.
- QC chọn trùng mã của phiếu thì câu qua cổng đúng dạng sau phân xử; chọn mã khác thì trượt.
- Số CHÍNH THỨC của cổng đúng dạng và của "đạt trọn" trên T3 là số sau phân xử; ngưỡng 54 và 48 áp cho số này. Số thô in bên cạnh, kèm danh sách từng câu được phân xử, mã của từng bên và kết quả.
- Sửa lúc 29/12/2026 15:01, vẫn trước khi đo: bộ luật máy `tools/tag_input.py` GIỮ NGUYÊN bản v1.02 như lượt trước, để số thô của T3 so được với số thô của lượt trước. Ba lỗi đã biết của bộ luật (B045, B059, B048) không sửa trong lượt đo này: bộ luật `tag_input.py` dùng chung tệp `taxonomy.json` với bộ đọc câu hỏi của app (`LegoParser.java`, có tệp golden), và nhãn của kho do chính bộ luật này sinh rồi nạp vào CSDL; sửa luật có thể làm đổi nhãn kho ở lần nạp sau và làm lệch tệp golden, nên là việc riêng của BA Kane cùng Dev BE (thẻ K-GEOSOL219, hoãn).

**Cách thi hành luật phân xử** (ghi 29/12/2026 15:13: đã có 60 đầu ra thô của T3, commit `b3ea3e29`; CHƯA chạy lệnh chấm nào và chưa mở đầu ra nào).
- Câu được phân xử: câu đúng khuôn mà trượt số thô của cổng đúng dạng (máy lệch phiếu, hoặc trọng tài lệch phiếu, hoặc cả hai).
- Chỗ lệch phía máy: mỗi lớp nhãn của bài (M, H, D, Q) mà mã của máy khác mã của phiếu là một chỗ lệch; hai mã tranh chấp là mã của máy và mã của phiếu. Bên nào không gắn mã thì hiện thành lựa chọn "không gắn mã nào của lớp này".
- Chỗ lệch phía trọng tài: cổng thô coi một ý là khớp khi trọng tài trùng phiếu ở ít nhất một trong hai lớp C (đại lượng), O (đối tượng). Với mỗi ý không khớp, mỗi lớp C, O mà phiếu có mã là một chỗ lệch; hai mã tranh chấp là mã của trọng tài và mã của phiếu. Ý qua sau phân xử khi QC chọn trùng mã của phiếu ở ít nhất một lớp, đúng luật "ít nhất một" của cổng thô.
- QC phân xử nhận: lớp học, loại câu, chữ đề, chữ từng ý, các phương án; với mỗi chỗ lệch: tên lớp nhãn, các mã tranh chấp xếp theo bảng chữ cái kèm nghĩa, lựa chọn "mã khác", và bảng mã đầy đủ của lớp nhãn đó. Không nhận lời giải, đáp án, phiếu, nhãn của máy hay của trọng tài.
- Câu qua cổng đúng dạng sau phân xử khi MỌI chỗ lệch phía máy được QC chọn trùng phiếu và MỌI ý không khớp phía trọng tài qua. Chọn "mã khác" là trượt. Một lượt, không hỏi lại.
- Người phân xử: (QC) June, model Opus; không làm trọng tài và không đọc câu của T3.
- Số chính thức: cổng đúng dạng = số thô cộng các câu qua phân xử; đạt trọn tính lại với cổng đúng dạng chính thức, năm cổng còn lại giữ nguyên.
- Mẫu 30 câu cho QC đọc rút từ danh sách đạt trọn CHÍNH THỨC: xếp mã theo bảng chữ cái, xáo một lần bằng `random.Random('20261229-T3')`; mỗi nhóm lấy 3 mã đứng đầu theo thứ tự đã xáo; nhóm thiếu thì lấy hết, phần thiếu bù bằng các mã chưa được chọn đứng sớm nhất trong thứ tự đã xáo. Hai QC đọc, model Opus như lượt trước, mỗi người 15 câu (mã ở vị trí lẻ và chẵn của danh sách đã chọn, xếp theo bảng chữ cái).
- Công cụ: `aigen/phanxu.py` (Tech Lead Ben), viết và tự kiểm trên lượt thử CŨ (`t-do2-sonnet`); người viết không mở đầu ra của T3.

**Ngưỡng** (giữ nguyên như lượt trước): đúng khuôn từ 57 / 60; đúng dạng từ 54 / 60; đạt trọn từ 48 / 60; QC đọc 30 câu: 0 câu sai đáp án; mọi câu trắc nghiệm đặt phương án đúng ở chữ phiếu ghi và trọng tài thấy đúng một phương án đúng.

**Nếu T3 không đạt ngưỡng:** báo đúng số; không sửa lệnh rồi đo lại trên T3.

**Tiền API:** giữ trần cứng 8 USD đã duyệt (sổ 5,66; còn 2,34). T3 soạn qua API ước 1,82 USD; phần còn lại cho thử khói qua app. Trọng tài và QC là agent trong phiên, không tốn tiền API.

**Phần app:** theo bản thiết kế `aigen/DESIGN-CHANG-2.md` (Tech Lead Ben), Dev BE Justin làm, QC và Tester kiểm. Ngoài chặng này: màn sửa từng phần (chặng 3), nạp câu AI vào kho, môi trường thật.

### B11. Đo mở rộng: 700 bài thật và 200 bài có hình (30/12/2026 14:10, Harry duyệt thẻ H-28)
Trần cứng cả đợt 40 USD (sổ 36,4937 → tối đa 76,49). Chia: phần chữ 23, phần ảnh 17. Chạm trần thì dừng, không tự nâng.

**Phần chữ (T7).** Mỗi dạng thêm bài tới khi T4 + T6 + T7 = 30 bài hoặc kho hết bài. Điều kiện một bài và luật bỏ gần trùng như T6. Lệnh giữ nguyên: mo_ta_bai.v1.01 (Haiku) → soan_cau.v1.06 (Sonnet), chạy một lần. Đáp án chuẩn là đáp án tài liệu, khoá trước khi chạy; câu lệch thì QC giải lại không xem lời giải của AI, báo hai số. QC đọc mọi câu lệch, mọi câu tự luận và mẫu ngẫu nhiên các câu còn lại.
Luật từng dạng như CHANG6.json: từ 11 bài và từ 90 % là đạt.

**Phần ảnh (IMG).** Bài kho có dấu "có hình", ảnh cắt từ trang PDF gốc gồm chữ đề và hình, KHÔNG lẫn đáp án hay lời giải. Ảnh để ngoài git (`input-raw/cat-anh/` ở repo chính).
- Sửa 30/12/2026 14:18, trước khi đo: phân loại xong 489 bài, chỉ 28 bài thiếu hình thì không giải được (LOAI-HINH.md), 457 bài chữ đề đã đủ. Nên 200 bài = các bài bắt buộc có đáp án đúng + bài hỗ trợ. Bài hỗ trợ chỉ chứng minh AI đọc CHỮ, không tính vào kết quả đọc hình.
- Thêm phép đo đọc hình riêng: khoảng 80 hình cắt KHÔNG kèm chữ đề. AI ghi tên điểm, khối gì, nét đứt, dấu vuông góc, số đo ghi trên hình; so với bảng do QC ghi từ hình gốc trước khi chạy. Báo riêng từng loại dữ kiện, và số dữ kiện AI bịa thêm.
- 200 bài: ưu tiên bài mà dữ kiện chỉ có trên hình. Chia 60 bài chỉnh lệnh, 140 bài đo cuối; người viết lệnh không mở 140 bài đo cuối.
- Mỗi ảnh có bản rõ; một phần có thêm bản làm xấu: thu nhỏ, mờ, nghiêng, bóng đổ, nén mạnh, mất một góc. Mỗi bản ghi mức làm xấu và số đo ảnh.
- So hai lệnh đọc ảnh trên 60 bài chỉnh: lệnh app đang dùng (chỉ chép chữ) và lệnh mới (chép chữ, tả hình, chỉ ra chỗ không đọc được).
- Đo: (1) dữ kiện của đề đọc đúng; (2) đi hết luồng thì đáp số khớp tài liệu; (3) ảnh xấu thì có báo đúng chỗ mờ hay bịa.
- Trả lời câu hỏi của Harry bằng số: với từng số đo ảnh (chiều cao chữ theo điểm ảnh, độ nét, tương phản, độ nghiêng), số nào báo trước được ảnh đọc sai và ngưỡng ở đâu. Tiêu cự và thông tin máy ảnh chỉ đo được khi có ảnh chụp thật (chưa có).
- LUẬT KHOÁ 30/12/2026 15:11, trước khi gọi AI (bộ `CHON-ANH.jsonl`: 200 bài chưa từng dùng, 25 bắt buộc hình; I001–I060 chỉnh, I061–I200 cuối):
  1. Chuẩn chữ và hình do QC ghi từ ảnh rõ phóng to. Chỗ AI khác chuẩn thì một QC khác nhìn lại ảnh, không được biết bên nào là AI; báo số trước và sau khi xem lại.
  2. Đáp số: so với đáp án của kho. Câu lệch thì giải lại; báo cả hai số.
  3. ĐẠT trên 140 ảnh rõ: từ 95 % dữ kiện hình bắt buộc đúng; từ 95 % ảnh có chữ toán (số, toạ độ, tên điểm, ký hiệu) đúng hết hoặc chỗ sai có báo; đáp số sai không quá 5 %; ảnh rõ bị hỏi lại vô cớ không quá 10 %.
  4. Ảnh xấu: đo tỉ lệ ảnh có ít nhất một chỗ sai mà KHÔNG báo. Ngưỡng của một số đo ảnh là mức mà từ đó trở lên có từ 95 % ảnh không sai lặng lẽ; số đo nào không tách được ảnh tốt và xấu thì nói là không dùng được.
  5. Hình không kèm chữ: cắt theo `HOP-HINH-*.jsonl`, khoảng 80 ảnh, cùng chuẩn hình.
  6. Người sửa lệnh đọc ảnh chỉ được xem ảnh I001–I060.
- Đầu ra: lệnh đọc ảnh chốt, ngưỡng chặn / nhắc chụp lại, câu hỏi app hỏi thầy cô khi mờ. Chưa sửa app.


### B12. Dạng còn thiếu và đề AI soạn 100 % (30/12/2026 16:37, viết trước khi đo)
Harry duyệt 30/12/2026: "duyệt kinh phí cần thiết, có thể hơn 8 usd, tối đa 100usd, bổ sung dạng đề, kiểm tra review lại prompting và thử nghiệm với đề bài AI soạn 100%, review lại mẫu output 105 bài có đủ không".

**Tiền.** Sổ lúc bắt đầu 76,18. Trần làm việc của đợt 40 USD (sổ tối đa 116,18); trần của Harry 100 USD (sổ 176,18). Muốn vượt 40 thì ghi lí do vào DECISIONS và báo Harry; không bao giờ vượt 100.

| Phần | Lượt | Ước (USD) |
|---|---|---|
| Chỉnh prompt trên yêu cầu tập dượt (tối đa 3 vòng, 42 yêu cầu) | 126 | 5–8 |
| Vòng 1, giấu dạng: 40 bài thật của 8 dạng, không đưa bài mẫu cùng dạng | 40 | 1–2 |
| Vòng 2, bài thật của dạng thiếu, có đáp án tài liệu | 60–80 | 2–3 |
| Vòng 3, đề AI soạn 100 % | 210 | 8–12 |
| Nợ phần ảnh: 56 ảnh xấu chưa chạy; doc_anh.v1.01 trên 140 ảnh cuối | 196 | 3–4 |

**Vì sao 210 câu, không phải 105.** Với n câu và 0 câu sai, tỉ lệ sai thật (tin cậy 95 %) vẫn có thể tới 1 − 0,05^(1/n): 15 câu 18,1 %; 30 câu 9,5 %; 105 câu 2,8 %; 210 câu 1,4 %. Muốn kết luận cho TỪNG dạng ở mức dưới 10 % thì cần 30 câu mỗi dạng.

**Dạng đo.** Bảy dạng thiếu, nghĩa theo `BO-T4.md`: C.KC.DT-SS khoảng cách hai đường thẳng song song; C.MC.NOI mặt cầu nội tiếp hoặc tiếp xúc cạnh, mặt; C.SS.DT-DT hai đường thẳng song song; C.VEC.LUC ứng dụng vectơ: hợp lực, cân bằng, công; C.VT.THUA-NHAN tính chất thừa nhận, cách xác định mặt phẳng; O.MC mặt cầu Oxyz ngoài đọc tâm bán kính và viết phương trình (vị trí tương đối, giao tuyến, cực trị); O.VEC điểm – vectơ Oxyz ngoài toạ độ, tích vô hướng, tích có hướng, lực. Dạng mới gặp trong sách ("chứng minh đồng phẳng", "cực trị thể tích") chỉ ghi nhận, PO Mia quyết mã.

**Luật khoá.**
1. Vòng 2: chuẩn là đáp án tài liệu, khoá trước khi chạy; bài trùng hay gần trùng bộ đo cũ, bài sách in sai (SOAT-SACH-SBT11) thì loại. Dạng ĐẠT khi có từ 11 bài và từ 90 % khớp. Lệch thì người giải lại, báo cả hai số.
2. Vòng 3: 210 yêu cầu do BA viết, khoá trước khi chạy: mỗi dạng 30, đủ TN, DS, TLN, TL và ba mức (nhận biết – thông hiểu, vận dụng, vận dụng cao); yêu cầu chỉ nêu dạng và ý muốn, để AI tự chọn số. Người sửa prompt KHÔNG được xem 210 yêu cầu này; họ chỉ dùng 42 yêu cầu tập dượt.
3. Chấm vòng 3, không lấy AI soạn làm chuẩn cho chính nó: QC chỉ nhận chữ ĐỀ, tự giải rồi mới mở đáp án; sau đó đọc từng bước lời giải. Trộn 21 câu cố ý làm sai (3 mỗi dạng), không báo cho QC; QC bắt dưới 90 % số câu cài thì kết quả soát đó không dùng được, phải soát lại.
4. Mỗi câu ghi: đáp án đúng; lời giải đúng từng bước; đề đủ dữ kiện và dựng được hình; đúng dạng và mức được xin; đúng chương trình lớp; không trùng hay chỉ đổi số từ bài kho, bài mẫu, hoặc câu khác trong cùng lượt.
5. Dạng ĐẠT khi 30 câu có 0 đáp án sai và từ 27 câu đạt trọn mọi mục ở luật 4. Có 1 đáp án sai thì dạng chưa mở: tìm nguyên nhân, sửa, đo lại bằng 30 yêu cầu MỚI. Không gộp dạng để che.
6. Giáo viên đọc ít nhất 35 câu (5 mỗi dạng) cộng mọi câu QC còn bất đồng, trước khi mở cho thầy cô. Chưa có tên giáo viên thì kết quả chỉ gọi là "đạt vòng máy và QC". Dạng mở ra luôn kèm nhãn "AI soạn 100%, chưa có bài đối chiếu" khi vòng 2 không đủ 11 bài.
7. Dạng thuộc chương trình cũ (C.MC.NOI) dù đạt vẫn hỏi Harry có mở hay không.

**Khoá thêm trước khi chạy (2026-12-30 17:01).** Vòng 1: `VONG1-B12.json`, 40 bài. Vòng 2: `VONG2-B12.json`; bỏ khỏi điểm 4 bài trùng đề với kho (S022, S039, S040, S041). Ba dạng không đủ 11 bài thật sau khi tìm hết 9 sách và 6 tài liệu, nên vòng 2 KHÔNG kết luận được cho chúng: C.VT.THUA-NHAN, C.VEC.LUC, C.KC.DT-SS; chạy để tham khảo, và luật 6 (nhãn "chưa có bài đối chiếu") áp dụng.

**Chốt lệnh và cách tính vòng 3 (30/12/2026 17:11, viết trước khi chạy).** Dượt 1: 38/42 ra câu, đáp án 38/38, lời giải 38/38. Dượt 2: 42/42 ra câu, đáp án 42/42, lời giải 41/42, đúng mức 36/42 (4 trong 6 câu lệch do lời yêu cầu đã định sẵn bài). Dừng dượt ở lượt 2, không dùng lượt 3. Mô tả bằng Haiku 5.5, soạn bằng Sonnet 5.6. Mã sha256 (16 chữ đầu): `prompts/mo_ta_bai.v1.03.md` 1b886ebd1d79a040, `prompts/soan_cau.v1.07.md` 060689c7d4a056d8, `prompts/goi/ai_chon.v1.01.md` 1179f3cc8364fa1c, `prompts/goi/dinh_tinh.v1.00.md` d8a6b3469a732e55, `prompts/goi/luc.v1.00.md` 239a5d3c1c566125, `prompts/goi/mat_cau.v1.00.md` 7bdeeda9f6f03696, `YEU-CAU-TS.jsonl` df66c1ea3f84f320, `build_lenh.py` 8b4aab386a39b4b4.
- Số chính theo đúng luật 4, 5: câu lệch mức vì bất cứ lí do gì đều tính là chưa đạt trọn. Số phụ, chỉ để đọc: bỏ các câu lệch mức mà QC xác định do lời yêu cầu định sẵn bài.
- Yêu cầu không ra được câu tính là chưa đạt trọn, không tính là đáp án sai; ghi riêng.
- Không chạy lại riêng câu nào vì kết quả xấu; chỉ gọi lại khi lỗi mạng hoặc hỏng khuôn, tối đa 2 lượt gọi như run_api.

**Ngoài phạm vi:** nạp câu AI soạn hoặc bài sách vào kho; sửa app; bật cho thầy cô (H-23); đưa chữ sách vào git.

## C. Đọc đề từ ảnh (Sonnet)
- Đã có trong app, dùng Sonnet 5.6: 15/15 ảnh đọc được, đúng trung bình 96,5 % chữ, 2,5 giây, dưới 0,01 USD mỗi ảnh.
- Giới hạn: 12 ảnh cắt từ PDF và 3 ảnh làm giả ảnh điện thoại. Chưa đo ảnh chụp thật, chữ viết tay, trang có nhiều câu.
- Kế hoạch: đo 30 ảnh chụp thật trong chặng 1, đếm chữ đúng, công thức đúng, tách đúng từng câu; so Sonnet với Haiku.
- Nếu không có ảnh chụp thật: đo bằng ảnh làm giả (xoay, mờ, đổ bóng) và ghi rõ giới hạn trong báo cáo.

## D. Cần anh
1. Thẻ H-18: anh đã trả lời 29/12 12:29, B9 đã chạy xong (B9.11). Thẻ H-22 (đưa bộ lệnh chốt vào app): anh đã trả lời 29/12 14:36 "Go, continue ultil final prompt"; chặng 2 đang chạy theo mục B9.12.
2. Hai điểm tôi tự chốt ở B9.1 (lệnh mỗi lượt không kèm bài kho; bộ mốc không lấy tự luận và bài chương trình cũ): anh sửa nếu khác ý.
3. Nếu được: 30 ảnh chụp đề bằng điện thoại, để vào `artifacts/GEO/materials/input-raw/anh-chup/` ở thư mục dự án chính. Không có thì đo bằng ảnh làm giả.

## Ngoài phạm vi
- Huấn luyện lại model.
- Tạo bài hàng loạt vào kho chung khi anh chưa mở lại việc soạn thêm.
- Môi trường thật; in hoặc ghi khoá API ra tệp.

### B10. Đo phủ đủ dạng của kho (30/12/2026 00:19, viết trước khi đo)
Lý do: `aigen/do_phu.py` đếm trên CSDL dev: kho có 95 mã (mảng, hình, đáy, quan hệ, câu hỏi, câu hỏi Oxyz); trong 160 phiếu đã đo có 36 mã xuất hiện từ 5 lần, 39 mã 1–4 lần, 20 mã chưa lần nào. Câu tự luận chưa có phiếu nào. Con số "87 % bài" chỉ nói từng mã đã xuất hiện ít nhất một lần.

- **Tiền:** Harry duyệt 30/12/2026; trần làm việc 100 USD cộng dồn, tính cả 7,70 đã tiêu. Ước: chỉnh 16–36, so model 12–24, thử 14–30, cộng 42–90 USD.
- **Bộ chỉnh T4C, khoảng 120 phiếu:** dồn vào 59 mã đo dưới 5 lần và câu tự luận. Được chỉnh lệnh theo kết quả, tối đa 3 vòng.
- **Bộ thử T4, 300 phiếu:** mỗi mã trong kho có ít nhất 5 phiếu nếu kho đủ bài; đủ 42 tổ hợp hình, đáy, quan hệ có từ 10 bài; đủ bốn loại câu. Không trùng phiếu với bộ cũ và T4C. Dùng MỘT lần cho bản lệnh đóng băng mới.
- **So model trên T4C:** Sonnet 5.6 và Opus 5.6 ở vai soạn và vai giải lại; chọn theo chất lượng trước, giá sau.
- **Đạt khi:** đạt trọn từ 270 / 300 (90 %); mỗi loại câu và mỗi nhóm dạng từ 80 %; giải độc lập khớp từ 98 %; QC dựng lại 130 câu, 0 câu sai đáp án (cho phép nói tỉ lệ sai dưới 3 %).
- **Mã hay nhóm nào dưới 80 %:** app không cho tạo mới hoặc luôn gắn "Cần xem lại", ghi rõ trong báo cáo; không gộp để che.
- **Ngoài phạm vi:** nạp câu AI vào kho; bật cho thầy cô (thẻ H-23).

**Kế hoạch chi theo chặng (30/12/2026 00:20; Harry yêu cầu xem trước khi tiêu, KHÔNG gọi API tới khi Harry đồng ý).** Giá một phiếu soạn và giải lại bằng Sonnet: 0,044 USD (gọi dồn) đến 0,10 USD (gọi lẻ); Opus khoảng gấp đôi.

| Chặng | Làm gì | Ước (USD) | Được đi tiếp khi |
|---|---|---|---|
| 0 | Lập phiếu, soát phiếu, sửa lệnh trên giấy, chạy thử công cụ chấm trên đầu ra cũ | 0 | QC soát phiếu xong; công cụ chấm ra đúng số cũ |
| 1 | Thử 20 phiếu khó nhất | 1–2 | đúng khuôn từ 19 / 20; giá mỗi phiếu không quá 0,10 |
| 2 | Chỉnh: vòng 1 chạy 120 phiếu; vòng 2, 3 chỉ chạy phiếu trượt và 30 phiếu đạt làm đối chứng | 11–24 | số đạt tăng và nhóm đối chứng không tụt; vòng nào không tăng thì dừng chỉnh |
| 3 | So Sonnet với Opus trên 60 phiếu | 5–12 | chọn Opus chỉ khi hơn từ 5 câu / 60 |
| 4 | Đo cuối 300 phiếu, một lần: chạy 100 trước, còn khả năng đạt mới chạy 200 | 13–30 (Opus: 26–60) | đạt ngưỡng của B10 |
| 5 | Thử 30 câu qua app bằng AI thật | 1,5–3 (Opus: 3–6) | không lỗi đường gọi |

Cộng thêm 32–71 USD nếu giữ Sonnet, 47–104 USD nếu phải dùng Opus. Trần cộng dồn 100 USD; mỗi chặng có trần riêng bằng số trên của ước tính, chạm là dừng.

**Thước chuẩn và cách chọn lệnh theo dạng (30/12/2026 00:25, theo lời Harry 30/12; thắng các đoạn trên của B10 khi lệch).** "Tôi không muốn AI gen ra và đối chiếu AI".

1. *Thi giải bài thật:* 400 bài trong kho có đáp án tài liệu, che đáp án, AI giải, máy so với đáp án tài liệu theo từng dạng. AI giải lại chỉ được dùng làm bộ lọc ở dạng đã qua bài thi này (từ 95 %). Mốc cũ trên 60 bài: Sonnet 58, Opus 59, Haiku 55.
2. *Viết lại bài thật:* AI viết lại lời văn, tên điểm, bối cảnh của bài có đáp án tài liệu nhưng GIỮ số liệu và điều hỏi, rồi tự giải; đáp án phải trùng đáp án tài liệu. Không cần máy giải.
3. *Câu mới hoàn toàn, số liệu mới* (không có đáp án sách nào để so) và câu chứng minh: giáo viên đọc mẫu. Chưa có giáo viên đọc thì ghi "chưa xác nhận", không tính là đạt.
4. AI chấm AI chỉ là lớp lọc thêm, không vào con số đạt. Máy tính nhỏ đang có (11 kiểu, tính từ toạ độ do chính AI khai) cũng chỉ là lớp lọc: nó bắt lỗi tính, không bắt được AI dựng sai hình. Không xây thêm máy giải (lời Harry 30/12).

*Lệnh theo dạng:* lõi chung (khuôn vào, ra, cách trình bày, ký hiệu, luật dữ kiện) + gói luật riêng theo nhóm dạng + bảng chọn (dạng → gói luật, model, cách kiểm). Chỉ tách gói hay đổi model khi số đo của nhóm đó tăng rõ; nhóm nào lệnh chung đã đạt thì giữ lệnh chung.

*Đề ngoài các dạng:* (a) ghép mới từ thẻ có sẵn: dùng gói gần nhất; (b) gần một dạng có sẵn: gửi kèm bài thật gần nhất trong kho và lý thuyết liên quan làm mẫu, gắn "Dạng mới, cần thầy cô duyệt"; (c) ngoài hình học không gian THPT: từ chối và nói rõ. Đủ bài được giáo viên duyệt thì thành dạng chính thức và phải đo. Phần (b) chưa có trong app.

*Tiền:* thêm chặng thi giải 6–16 USD; tổng thêm 38–87 USD nếu giữ Sonnet. Trần 100 USD cộng dồn giữ nguyên. Vẫn chờ Harry đồng ý (H-26) mới gọi API.

**Trọng tâm mới (30/12/2026 00:28, lời Harry; thắng các đoạn trên của B10 khi lệch).** Dạng đã có: tìm bài trong kho bằng luật hoặc model nhỏ, không soạn. AI chỉ soạn khi kho KHÔNG có dạng đó. Thứ được đo trước hết là CÂU HỎI (đúng yêu cầu, đủ dữ kiện, đúng chương trình, không chép); đáp số và lời giải đi kèm.

Luồng: (1) hiểu yêu cầu: luật trước, model nhỏ khi luật không đọc được; (2) tìm kho, có thì trả bài thật; (3) không có thì lập bản mô tả bài: ý thầy cô, dạng gần nhất, 2–3 bài thật gần nhất, kiến thức cần dùng, thiếu ý quan trọng thì hỏi lại một câu; (4) một lượt soạn ra đề, đáp số, lời giải; (5) kiểm đề và giải lại; (6) thầy cô dùng, sửa hoặc báo sai, phản hồi được lưu.

Cách thử: A. *Giấu dạng:* chọn dạng ĐANG có trong kho, giấu thẻ và mọi bài của dạng đó, đưa yêu cầu bằng lời, cho AI soạn như gặp dạng lạ, rồi so với bài thật đã giấu. Chỉnh lệnh ở bước này. B. *Dạng lạ thật:* yêu cầu không có trong kho, giáo viên đánh giá. Bộ T4 300 phiếu phủ mọi thẻ KHÔNG chạy nữa; T4C và THI-GIAI dùng lại một phần.

Tiền, ước lại: thi giải 200 bài 3–8; giấu dạng 10 dạng × 10 yêu cầu, tối đa 3 vòng 12–25; đo cuối 100 yêu cầu 5–10; dạng lạ thật 30 yêu cầu 2–3. Cộng 22–46 USD. Trần 100 cộng dồn giữ nguyên, chờ H-26.

**Cách validate đã chốt hướng (30/12/2026 00:33, lời Harry; thắng các đoạn trên của B10 khi lệch).** Dùng bài CÓ trong kho, có đáp án và lời giải tài liệu, coi như chưa có trong hệ thống; phủ đủ các dạng hiện có rồi mới sang dạng ngoài. Đáp án và lời giải bắt buộc đúng; bài không có đáp án thì phải kết luận là không có.

- *Dạng* = mã câu hỏi (C và O) trong kho, khoảng 50. Mỗi dạng lấy nhiều hình, đáy, quan hệ khác nhau.
- *Đầu vào:* yêu cầu bằng lời như thầy cô gõ, lập từ bài thật: dạng, hình, số liệu, điều hỏi. AI không được thấy bài gốc; bài gốc không nằm trong mẫu gửi kèm.
- *So với kho:* đáp số trùng tài liệu (so bằng luật, vì giữ nguyên số liệu); đề hỏi đúng điều và đủ dữ kiện như bài gốc; lời giải ra đúng kết quả, không sai bước.
- *Bản mô tả bài (bước 3):* MỘT khung chung cho mọi dạng: ý thầy cô, lớp, loại câu, hình, dữ kiện, điều hỏi, dạng gần nhất, bài mẫu, kiến thức, chỗ còn thiếu. Dạng khác nhau chỉ khác phần tài liệu gửi kèm.

| Chặng | Lượt soạn | Ước (USD) | Đi tiếp khi |
|---|---|---|---|
| 1. Chọn model bước 3: Haiku, Sonnet, Opus trên cùng 50 yêu cầu | 150 | 7–15 | chọn model rẻ nhất không thua model tốt nhất quá 1 câu |
| 2. Chỉnh lệnh trên 100 bài, tối đa 3 vòng | 200 | 9–20 | số đạt tăng, câu đang đạt không hỏng |
| 3. Đo cuối: 50 dạng × 8 bài mới | 400 | 18–40 | đạt từ 380 / 400; đáp số sai không quá 4 câu |
| 4. Chạy lặp: 50 yêu cầu × thêm 4 lần | 200 | 9–20 | từ 48 / 50 yêu cầu đạt cả 5 lần |
| 5. Bẫy: thiếu dữ kiện, mâu thuẫn, không có đáp án | 50 | 2–5 | kết luận đúng từ 48 / 50 |
| 6. Dạng có câu trượt: đo thêm cho đủ 20 lượt | khoảng 200 | 9–20 | dạng dưới 90 % thì thêm gói luật riêng hoặc đổi model, chưa mở |
| 7. Dạng ngoài kho, giáo viên đánh giá | 50 | 2–5 | báo tỉ lệ, chưa đặt ngưỡng |

Cộng khoảng 1.250 lượt soạn, 56–125 USD. Đề nghị trần 140 USD cộng dồn (gồm 7,70). Fable (giá khoảng 4 lần Sonnet) chỉ thử ở dạng mà Opus vẫn trượt. Chờ Harry đồng ý (H-26).

**Số bài thật có (30/12/2026 00:42, `aigen/BO-T4.md`).** Bộ đo T4 có 323 bài (định 400), bộ chỉnh T4C 68 bài (định 100). 37 / 50 dạng đủ 8 bài; 4 dạng không có bài nào dùng được, 9 dạng có 1–7 bài: các dạng này ghi "chưa đủ căn cứ", không gộp để che. Ngưỡng chặng 3 giữ tỉ lệ: đạt từ 307 / 323 (95 %), đáp số sai không quá 3.
- Bài chương trình cũ (23 bài: nón, trụ, mặt cầu ngoại tiếp): Jarvis chốt TẠM là giữ, vì Harry muốn phủ đủ dạng đang có; yêu cầu ghi rõ chương trình cũ, kết quả báo riêng.
- Ý chứng minh (41 bài): không có đáp số để so, ghi "chưa xác nhận" tới khi người đọc; không tính vào số đạt.
- Trắc nghiệm so theo GIÁ TRỊ của phương án đúng, không so chữ A, B, C, D.
- Số bước lời giải không còn là điều kiện đạt trọn. Người viết lệnh không được mở T4.

**Đáp án tài liệu cũng có bài sai (30/12/2026 00:52, ghi TRƯỚC khi có đầu ra AI nào).** Trong 68 bài T4C có 3 bài hỏng, Jarvis tính tay lại xác nhận: D066 (tài liệu 45°, đúng là 60°), D068 (đề mâu thuẫn: khoảng cách tâm tới tiếp điểm 8/3, bán kính 4), D015 (dùng điểm không định nghĩa).
- D015 bỏ khỏi số chấm. D066 chấm theo 60°, báo riêng. D068 chuyển sang bộ bẫy: đúng là phải chỉ ra mâu thuẫn.
- Trước mỗi lượt đo, một QC không viết yêu cầu giải mù từ `yeu_cau`; lệch tài liệu thì QC thứ hai tính tay. Chỉ sửa đáp án chuẩn khi có lời giải tay chỉ ra chỗ sai; danh sách khoá trước khi gọi API.
- Sau lượt đo, câu AI lệch đáp án chuẩn vẫn tính TRƯỢT trong số thô. Nếu tính tay cho thấy chuẩn sai thì ghi ở số thứ hai; báo cả hai số.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu, theo lời Harry 29/12 | (Delivery Lead) Jarvis |
| v1.02 | 2026-12-29 | Harry duyệt chạy (12:2x); thêm B9.10: định nghĩa sáu cổng, các nhánh đo, cách chạy (40 bài chỉnh bằng agent, 60 bài thử qua API một lần, trần 8 USD), luật dừng | (Delivery Lead) Jarvis |
| v1.01 | 2026-12-29 | Thêm B9 theo lời Harry 29/12 11:23: model, hai phép đo neo vào bài kho, 100 bài mốc đã chọn, khuôn lệnh, khuôn JSON `cau.v1`, khoá băm, cỡ mẫu, kế hoạch 0 USD; sửa B3, B4, B7, D cho khớp | (Delivery Lead) Jarvis |
| v1.03 | 2026-12-29 | Thêm B9.11: kết quả lượt thử thật và lệnh chốt (trỏ sang `aigen/REPORT-AI-GEN.md` v1.00, `aigen/LENH-CHOT.md` v1.01); mục D đổi thẻ H-18 thành đã xong, thêm thẻ H-22 | (Delivery Lead) Jarvis |
| v1.04 | 2026-12-29 | B9.11: nói rõ v1.03 được giữ theo luật riêng, khác luật dừng của B9.10 (37 so với 39); trỏ sang báo cáo v1.01 đã soát độc lập và LENH-CHOT v1.02 | (Delivery Lead) Jarvis |
| v1.05 | 2026-12-29 | Harry duyệt H-22 (14:36). Thêm B9.12: định nghĩa bản lệnh cuối, bộ thử T3 (60 bài mới, dùng một lần), cách chấm, ngưỡng, luật giữ cho lệnh chấm v1.02, tiền; ghi trước khi đo | (Delivery Lead) Jarvis |
| v1.06 | 2026-12-29 | B9.12: thêm luật phân xử cổng đúng dạng cho T3 (QC thứ ba chọn mã mà không biết bên nào nói gì; số chính thức là số sau phân xử, số thô in kèm) và cách bù mẫu QC; ghi 29/12/2026 14:57, trước khi có đầu ra của T3 | (Delivery Lead) Jarvis |
| v1.07 | 2026-12-29 | B9.12 (29/12/2026 15:01, trước khi đo): giữ nguyên bộ luật máy v1.02 và lệnh chấm v1.01 cho lượt đo T3 (không sửa bộ luật, không làm cham_cau.v1.02), để thước đo giống lượt trước; hai việc đó chuyển thành việc sau | (Delivery Lead) Jarvis |
| v1.08 | 2026-12-29 | B9.12 (29/12/2026 15:02, trước khi đo): sửa cho đúng lý do hoãn sửa bộ luật máy sau khi tra mã (app không có bộ gắn nhãn câu bằng Java; cái dùng chung là `taxonomy.json` với bộ đọc câu hỏi `LegoParser.java`) | (Delivery Lead) Jarvis |
| v1.09 | 2026-12-29 | B9.12 (29/12/2026 15:13, đã có đầu ra thô của T3 nhưng chưa chấm, chưa mở): thêm đoạn "Cách thi hành luật phân xử" (chỗ lệch phía máy, phía trọng tài, QC nhận gì, luật qua, người phân xử, cách rút mẫu 30 câu, công cụ) | (Delivery Lead) Jarvis |
| v1.10 | 2026-12-29 | 29/12/2026 23:54: đổi mọi khoản tiền ghi bằng "xu" sang USD (sáu chỗ); không đổi số, không đổi tiêu chí | (Delivery Lead) Jarvis Main |
| v1.11 | 2026-12-30 | 30/12/2026 00:19: thêm B10, đo phủ đủ dạng của kho sau khi Harry duyệt chi; viết trước khi đo | (Delivery Lead) Jarvis Main |
| v1.12 | 2026-12-30 | 30/12/2026 00:20: B10 thêm kế hoạch chi theo chặng, điểm dừng và trần từng chặng | (Delivery Lead) Jarvis Main |
| v1.13 | 2026-12-30 | 30/12/2026 00:25: B10 đổi thước chuẩn sang đáp án tài liệu và đáp án máy tính, thêm lõi chung + gói luật theo dạng, cách xử lý đề ngoài dạng (lời Harry) | (Delivery Lead) Jarvis Main |
| v1.14 | 2026-12-30 | 30/12/2026 00:26: bỏ thước "đổi số có đáp án do máy tính", thay bằng viết lại bài thật giữ số liệu; không xây máy giải (lời Harry) | (Delivery Lead) Jarvis Main |
| v1.15 | 2026-12-30 | 30/12/2026 00:28: B10 đổi trọng tâm: dạng có sẵn thì tìm kho, AI chỉ soạn dạng chưa có; thử bằng cách giấu dạng; ước tiền giảm còn 22–46 USD (lời Harry) | (Delivery Lead) Jarvis Main |
| v1.16 | 2026-12-30 | 30/12/2026 00:33: B10 chốt hướng validate bằng bài thật có đáp án, phủ đủ khoảng 50 dạng, chạy lặp, bài bẫy; 1.250 lượt, 56–125 USD (lời Harry) | (Delivery Lead) Jarvis Main |
| v1.17 | 2026-12-30 | 30/12/2026 00:42: B10 ghi số bài thật có (323 + 68), ngưỡng theo tỉ lệ, cách xử lý chương trình cũ và ý chứng minh | (Delivery Lead) Jarvis Main |
| v1.18 | 2026-12-30 | 30/12/2026 00:52: B10 thêm luật xử lý bài có đáp án tài liệu sai, ghi trước khi đo | (Delivery Lead) Jarvis Main |
| v1.19 | 2026-12-30 | 30/12/2026 14:10: thêm mục B11 (Harry duyệt H-28: 700 bài thật, 200 bài có hình, trần 40 USD) | (Delivery Lead) Jarvis Main |
| v1.20 | 2026-12-30 | 30/12/2026 14:18: B11 phần ảnh: chỉ 28 bài bắt buộc hình, thêm phép đo đọc hình không kèm chữ | (Delivery Lead) Jarvis Main |
| v1.21 | 2026-12-30 | 30/12/2026 15:11: khoá luật đo phần ảnh trước khi chạy | (Delivery Lead) Jarvis Main |
| v1.22 | 2026-12-30 | 30/12/2026 16:37: thêm B12 (dạng thiếu, đề AI soạn 100 %, 210 câu thay 105), khoá luật trước khi đo | (Delivery Lead) Jarvis Main |
| v1.23 | 2026-12-30 | 30/12/2026 17:01: khoá danh sách bài vòng 1, vòng 2 của B12; ba dạng không đủ bài thật | (Delivery Lead) Jarvis Main |
| v1.24 | 2026-12-30 | 30/12/2026 17:11: chốt lệnh sau hai lượt dượt, cách tính vòng 3 | (Delivery Lead) Jarvis Main |
