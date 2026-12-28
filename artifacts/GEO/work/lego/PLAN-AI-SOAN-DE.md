# Kế hoạch · AI soạn đề từ đầu theo dạng, đọc đề từ ảnh, lọc theo lớp, 128 bài chờ lời giải
Phiên bản: v1.00 · 2026-12-29 · (Delivery Lead) Jarvis · phần A đang làm; phần B và C chờ Harry duyệt

Nguồn đã dùng:
- Lời Harry 28/12 23:5x và 29/12 00:0x – 00:1x (sổ quyết định `.claude/DECISIONS.md`).
- Số đo AI thật ngày 26/12: `artifacts/GEO/work/lego/ux/AI-REAL-R1.md` v1.02.
- Prompt đang chạy trong app: `app/server/src/main/java/vn/geo/server/aigateway/internal/AnthropicPrompts.java` (đọc 29/12).
- Quyết định PO: `artifacts/GEO/work/lego/SOL-PROVENANCE-PO.md` v1.06 (29/12).
- Cỡ kho: `python3 artifacts/GEO/work/lego/tools/coverage_dang.py` chạy 29/12 00:20.
- Bảng giá Claude: bản lưu ngày 10/12/2026.

## A. Ba việc anh đã trả lời 29/12 (đang làm, không cần duyệt thêm)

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
  - Bài mẫu trong prompt: mỗi lượt lấy 2–3 bài thật cùng dạng để AI theo văn phong và mức độ, dặn rõ không chép và không dùng lại số.
  - Thước đo: 3.069 bài của kho có đáp án của đề, dùng để đo AI giải đúng bao nhiêu phần trăm.
- Cái cần "luyện" là prompt: chạy prompt hiện tại làm mốc, mỗi bản sửa chạy lại đúng bộ đo đó, chỉ giữ bản làm số tăng.

### B4. Cấu trúc prompt đề xuất

| Phần | Nội dung | Ghi chú |
|---|---|---|
| Cố định, đặt trước | Luật soạn đề (chương trình 2018, mức độ, ký hiệu), danh sách mã dạng, định dạng đầu ra, một ví dụ hoàn chỉnh cho mỗi loại câu | Được lưu cache, lượt sau rẻ hơn 20 lần cho phần này |
| Theo lượt | Dạng thầy cô chọn, lớp, loại câu, số câu hỏi, mức độ, bối cảnh; 2–3 bài thật cùng dạng lấy từ kho | Phần duy nhất thay đổi |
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
| 1. Chạy thử để có số | 100 lượt soạn bằng prompt đang có trên 100 dạng lấy từ kho, thêm một prompt một câu làm mốc thấp; Sonnet và Haiku giải 200 bài có đáp án; 30 ảnh chụp đề | BA Celine lập bộ đo, Dev BE Justin chạy, QC Helen chấm tay 30 đề | Báo cáo một trang có bảng số và 10 đề mẫu | nửa ngày | 10–15 USD |
| 2. Sửa prompt và máy kiểm | Làm B4 và B5, đo lại đúng bộ đo của chặng 1 | Tech Lead Ben thiết kế, Dev BE Justin làm, QC Helen chấm | Số vượt mốc theo ngưỡng bên dưới; bộ kiểm toàn app xanh | 1–2 ngày | 10–15 USD mỗi vòng đo, dự trù 3 vòng |
| 3. Màn sửa từng phần, lưu theo dạng | Làm B6 và dấu "AI soạn 100%" cho bài AI tạo | PO Mia, BA Kane, Dev FE Will, Dev BE Justin, Tester Anna | Story có ca kiểm đạt; ảnh màn thật | 2–3 ngày | khoảng 2 USD bấm thử thật |
| 4. Lấp các dạng còn mỏng hàng loạt | Chỉ làm khi anh mở lại việc soạn thêm bài | — | — | — | giảm 50 % nhờ chạy theo lô |

Ngưỡng đề xuất cho chặng 2 (chốt lại khi có số của chặng 1):
- Ít nhất 95 % lượt ra đúng định dạng.
- Ít nhất 90 % đề đúng dạng đã yêu cầu.
- Đề có đáp số chỉ được hiện "đã kiểm bằng máy" khi qua lớp 1 hoặc lớp 2; còn lại hiện "cần xem lại".
- QC chấm tay 60 đề đã qua kiểm máy: không đề nào sai đáp số.
- Mỗi đề không quá 6 xu Mỹ và 25 giây.

Thời gian ở bảng là ước tính, chưa có số đo. Ước tính công của đội cho chặng 1: 3 agent Sonnet, khoảng 0,8 triệu token.

### B8. Chi phí khi chạy thật (ước tính từ số đo 26/12, chưa đo riêng luồng mới)

| Việc | Giá mỗi lần |
|---|---|
| Soạn một đề từ đầu, có giải độc lập | 4–6 xu Mỹ |
| Sửa một phần qua chat | khoảng 1 xu |
| Đọc một ảnh đề | dưới 1 xu |
| Lấy lại bài đã có trong kho | 0 |

- Ví dụ: 100 thầy cô, mỗi người 20 đề mới một tháng là 2.000 đề, khoảng 120 USD một tháng.
- Tiết kiệm lớn nhất: bài đã soạn và đã kiểm nằm trong kho theo dạng, người sau lấy lại không gọi AI.
- Tiếp theo: đưa danh sách mã dạng (khoảng 5.000 token) vào phần được cache; chỉ gọi lại phần bị sửa; thử Haiku 5.5 (rẻ hơn Sonnet 20 lần) cho việc phân loại, gắn nhãn, đọc ảnh rõ.
- Chi phí không phải chỗ nghẽn. Chỗ nghẽn là độ tin của đáp số.

## C. Đọc đề từ ảnh (Sonnet)
- Đã có trong app, dùng Sonnet 5.6: 15/15 ảnh đọc được, đúng trung bình 96,5 % chữ, 2,5 giây, dưới 1 xu mỗi ảnh.
- Giới hạn: 12 ảnh cắt từ PDF và 3 ảnh làm giả ảnh điện thoại. Chưa đo ảnh chụp thật, chữ viết tay, trang có nhiều câu.
- Kế hoạch: đo 30 ảnh chụp thật trong chặng 1, đếm chữ đúng, công thức đúng, tách đúng từng câu; so Sonnet với Haiku.
- Nếu không có ảnh chụp thật: đo bằng ảnh làm giả (xoay, mờ, đổ bóng) và ghi rõ giới hạn trong báo cáo.

## D. Cần anh
1. Cho chạy chặng 1 hay chưa (10–15 USD tiền API). Mặc định: chưa chạy.
2. Nếu được: 30 ảnh chụp đề bằng điện thoại, để vào `artifacts/GEO/materials/input-raw/anh-chup/` ở thư mục dự án chính. Không có thì đo bằng ảnh làm giả.

## Ngoài phạm vi
- Huấn luyện lại model.
- Tạo bài hàng loạt vào kho chung khi anh chưa mở lại việc soạn thêm.
- Môi trường thật; in hoặc ghi khoá API ra tệp.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu, theo lời Harry 29/12 | (Delivery Lead) Jarvis |
