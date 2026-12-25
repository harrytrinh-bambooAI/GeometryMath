# BÀI TOÁN LỚN: Phân loại category để giáo viên tạo bài theo kiểu Lego
Phiên bản: v1.03 · 2026-12-25 · ghi từ lời Harry (chat 25/12 ~15:00) · Jarvis (Delivery Lead) ghi · trạng thái: **ĐỀ BÀI, chưa có lời giải chốt**

> Mục đích tệp: giữ nguyên "mindset" Harry đặt ra để (1) sau khi tải xong bộ đề input thì duyệt toàn bộ đề và đánh category theo mindset này; (2) brainstorm ở phiên sau (đổi model) ra cây category + keyword và đánh giá hướng "gợi ý điều hướng" có đúng không.
> Mọi gợi ý dưới mục 5 chỉ là **gợi ý ban đầu**, phải brainstorm và có band điều chỉnh, không phải quyết định.

## 1. Câu hỏi lớn (mindset phải trả lời)
**Làm sao từ dữ kiện giáo viên đưa ra (chọn hoặc gõ), hệ thống generic hoá được thành category phân tầng, rồi dẫn giáo viên đi từng nhánh cây (hỏi tiếp node quan trọng nhất), tới khi đủ rõ thì gợi ý các dạng đề có sẵn để giáo viên chọn và điều chỉnh, ghép thêm câu hỏi, gỡ câu hỏi ra, mà máy vẫn kiểm được là hợp lý?**

Nguyên tắc gốc:
- Đơn vị cơ bản là **tạo một câu hỏi / một bài**, không phải một đề gồm nhiều dạng.
- Tư duy **Lego**: ghép cái này, gỡ cái kia, gắn cái khác vào, miễn là hợp lý.
- **Điều hướng, không chat tự do**: hệ thống hỏi và đưa lựa chọn (option), không để giáo viên hỏi rồi trả lời kiểu chat.
- Category phân tầng là **xương sống** cho cả: phân loại kho đề, nhận dạng input của giáo viên, gợi ý node tiếp theo, ghép/gỡ câu hỏi.

## 2. Mọi thứ đều thành category (danh sách Harry nêu)
1. **Hình**: hình gì (chóp, lăng trụ, tứ diện, hộp…); đỉnh tên gì (S, A…).
2. **Đáy / đa giác**: tam giác, hình vuông, chữ nhật, thoi…; đặc điểm đáy: thường, có góc vuông, cân, đều.
3. **Quan hệ của hình**: cạnh nào vuông góc với đáy (SA ⊥ đáy), mặt bên vuông góc đáy, chóp đều…
4. **Dữ kiện thêm (sự kiện input)**: trung điểm, trọng tâm, giao điểm, mặt phẳng song song…; *của cái gì* (cạnh bên hay cạnh đáy).
5. **Câu hỏi**: hỏi cái gì (góc, độ dài, khoảng cách, thể tích, chứng minh…); *của cái gì* (góc đường–mặt, đường–đường, mặt–mặt; có liên quan mặt đáy không).
6. **Cần vẽ thêm**: trung điểm, đường cao, hình phụ ở giữa, mặt phẳng phụ, điểm cắt.
7. **Hướng giải / cách giải**.
8. **Loại bài toán, dạng đề**.
9. **Điểm của câu** (câu bao nhiêu điểm), **độ khó**.
10. Keyword hình học, dữ liệu câu hỏi, đặc điểm câu hỏi, hỏi ra sao.

## 3. Luồng giáo viên Harry hình dung
### 3.1 Chế độ chọn (người mới)
1. Chọn hình: đa giác đỉnh S? đỉnh A? lăng trụ tam giác?
2. Chọn đáy: vuông / chữ nhật / tam giác → đặc điểm: thường / có cạnh vuông góc / đều / cân.
3. Chọn quan hệ: SA ⊥ đáy… → **đủ dữ kiện vẽ hình**. Chưa có đơn vị đặc biệt thì vẽ tự do, miễn hình đúng và không quá to.
4. Thêm dữ kiện (sự kiện input): "H là trung điểm SB, K là trung điểm SC, nối HK".
5. Chọn câu hỏi: "góc giữa (AHK) và (ABC)".
6. Thêm câu hỏi 2, 3…

### 3.2 Chế độ gõ / nói (người quen)
- Giáo viên gõ "tôi muốn tạo bài tập với hình đa giác đỉnh S".
- Hệ thống phân tích input → biết đã chọn category nào → **hỏi node quan trọng nhất tiếp theo** ("đáy thế nào: vuông, tam giác, hay lăng trụ?"), kèm option.
- Đi từng level của cây; giáo viên **quay lại** được thì hỏi lại nhánh khác; đi tiếp thì đưa option tiếp.
- Khi số option đã **ít, không quá nhiều** → đưa ra vài dạng đề đang có, "bạn xem có giống không" để điều hướng.

### 3.3 Điều chỉnh sau khi chọn đề
- Giáo viên tạm dùng một đề, rồi đổi: bỏ câu này, làm câu khác.
- Hệ thống phân tích lại: đã có 2 câu này thì **ghép được câu kia không**; ghép có **conflict** không; ghép được thì **cần bổ sung dữ kiện gì**.
- Trong kho hiện tại không ghép được → nói rõ "không ghép được".
- Ghép được → đưa đề mới + nói rõ **phải input thêm bấy nhiêu dữ kiện**. Giáo viên thấy dài quá, rối học sinh → bỏ, hoặc chuyển sang dạng khác.

## 4. Ví dụ chuẩn (Harry đưa) — dùng làm ca kiểm cho mọi phương án
**Đề:** Hình chóp S.ABC, đáy tam giác cân, SA ⊥ (ABC). H là trung điểm SB, K là trung điểm SC. Tính góc giữa (AHK) và (ABC).

| Lớp category | Giá trị |
|---|---|
| Hình | chóp, đỉnh S |
| Đáy | tam giác, cân |
| Quan hệ | SA ⊥ đáy (một cạnh bên vuông góc đáy) |
| Dữ kiện thêm | trung điểm × 2; của **hai cạnh bên** (không phải cạnh đáy); nối HK |
| Câu hỏi | góc; mặt phẳng – mặt phẳng; **có** liên quan mặt đáy |
| Dạng đề (tổng) | chóp · đáy tam giác cân · một cạnh bên ⊥ đáy · hỏi góc mặt–mặt đáy · trung điểm hai cạnh bên |

Nhận xét của Harry: input đầu tiên (đáy cân) **chưa có câu hỏi gì** → có thể là option hoặc không; dựa vào đó có thêm các câu hỏi khác thì lại thành input mới.

## 5. Gợi ý ban đầu (CHƯA CHỐT, để brainstorm)
- G1. Hai cây độc lập ghép với nhau: **cây Hình + Dữ kiện** (dựng được hình) và **cây Câu hỏi** (hỏi gì, của cái gì, mức độ); cộng các nhãn ngang: cần vẽ thêm, hướng giải, điểm, độ khó, bài SGK.
- G2. Mỗi node có "cổng": cần gì / tạo ra gì (Lego). Máy kiểm hợp lý: phụ thuộc, đủ bậc tự do (thiếu/thừa dữ kiện), không suy biến, không lộ đáp số, đúng chương trình, độ khó tự suy từ số bước + số hình phụ.
- G3. Nền kỹ thuật có sẵn: GeoDSL v1 (spike Ben 13/12, `artifacts/GEO/work/spike/SPIKE-AI-20261213/ben-soan-bai.md` §3.3): ~30 phép dựng, 12 khuôn engine thành macro. Kho bước 1: 84 dạng thật ra trên 11 hình khung, 66/84 dạng chỉ 1 câu hỏi (đếm 25/12).
- G4. "Node quan trọng nhất tiếp theo" = node chia kho đề còn lại đều nhất (information gain) trong các bài thật đã tải; dừng hỏi khi còn ≤ 5 dạng khớp.
- G5. Keyword: bảng từ khoá → node (ví dụ "trung điểm", "trọng tâm", "⊥", "song song", "giao tuyến", "góc giữa … và mặt phẳng"); LLM chỉ dịch câu gõ tự do sang tập node, máy kiểm.

## 6. Câu hỏi mở cho buổi brainstorm (đổi model)
1. Cây có bao nhiêu tầng, thứ tự tầng nào hỏi trước? Có cố định không hay tuỳ kho?
2. Keyword nào → node nào; xử lý đồng nghĩa ("SA vuông góc đáy" = "SA ⊥ (ABCD)" = "hình chiếu của S là A").
3. Cách đo "đủ rõ để gợi ý" (ngưỡng số dạng còn lại?).
4. Ghép câu hỏi: luật conflict cụ thể; cách tính "dữ kiện cần bổ sung".
5. Độ khó, điểm câu: tự suy hay lấy nhãn từ đề thật (ma trận đề)?
6. Lớp 12 Oxyz dùng chung cây hay cây riêng ("hình" là bối cảnh điểm/mặt/đường/cầu)?
7. Band điều chỉnh: tiêu chí nào để biết hướng gợi ý đúng (ví dụ % giáo viên chọn option thứ 1–3, số lượt hỏi trung bình tới khi có đề).

## 7. Việc sau khi tải xong (giữ mindset này)
- Duyệt **toàn bộ** đề đã tải, đánh category theo cây đã brainstorm; mỗi câu có đủ các lớp ở mục 2.
- **Xong khi (đề xuất, chốt ở buổi brainstorm):** script đếm 100 % câu có category ở các lớp bắt buộc (hoặc cờ `unsure`); mỗi node lá có ≥ 10 câu thật hoặc được đánh dấu "thiếu dữ liệu"; ví dụ chuẩn mục 4 đi đúng nhánh.

## 8. Bổ sung của Harry (2026-12-25 18:23, sau khi xem kết quả vòng 1–2) — nguyên văn: `.claude/raw/2026-12-25/18.md`
1. **Hướng giải, độ khó, cần vẽ thêm có bắt buộc không?** Harry yêu cầu suy nghĩ lại. → Jarvis chốt: KHÔNG bắt buộc (CATEGORY-TREE §12.1).
2. **Tên đỉnh, "nối hai điểm" là VÍ DỤ, không phải danh mục phải liệt kê.** Ý là keyword giới hạn ngay phạm vi tìm: đỉnh S → các bài chóp; ABCD, lăng trụ; "nối 2 điểm" → biết đang nối hai trung điểm hay gì.
3. **Câu gõ tự do phải thử.** Category thử tuần tự theo các level của tree, kết nối với nhau.
4. **Nâng độ đúng:** cần thêm data thì lấy thêm, càng nhiều càng tốt; thiết lập thêm đánh giá. Mục tiêu độ đúng khoảng **90–95 %**.
5. **Cấu trúc bộ đề phải đổi để biến thiên được từ đề đã có**, chỉ cần thay giá trị. Cách thay đổi trên cùng một đề:
   - thay giá trị;
   - thay cách thức hỏi, câu từ hỏi;
   - thay thứ tự vẽ hình hoặc thứ tự hỏi, nếu cùng độ khó.
6. **Kết quả tính luôn ở mức đẹp** để học sinh tính toán, làm bài dễ dàng.
7. **Gợi ý khi học toán:** bài có nhiều câu a, b, c, d, e thì câu trên luôn là hướng dẫn, gợi ý hoặc tiền đề suy luận cho câu dưới.

## 9. Bổ sung của Harry về lời giải (2026-12-25 18:38) — nguyên văn: `.claude/raw/2026-12-25/18.md`
1. Soạn đề **luôn đi kèm lời giải**.
2. Đề nào **đã có lời giải** trong kho: phần gợi ý và phần đáp án phải đưa ra **dựa trên cấu trúc lời giải đó**.
3. Đề chưa có lời giải: đưa ra theo **lời giải của AI**, và **đánh dấu rõ "đáp án của AI", cần người dùng kiểm lại**.
4. Khi người dùng đã kiểm lại **đạt một số lượng nhất định** thì dùng lời giải của người dùng **thay cho** lời giải của AI.

## 10. Yêu cầu của Harry: đưa vào hệ thống thật (2026-12-25 23:02) — nguyên văn: `.claude/raw/2026-12-25/23.md`
1. **Áp vào UI/UX hệ thống đã xây** (app GeometryMath, phần giáo viên soạn bài / soạn đề): đưa ra bản UI cập nhật **cho Dom review**, rồi cập nhật tính năng.
2. **Nhận diện bài toán từ ảnh chụp bằng AI model Sonnet** (Harry đã thử OCR, kết quả không tốt).
3. **Chat để ra đề:** giáo viên đọc, xác nhận với AI qua ô chat; ra lệnh chỉnh sửa để có đề hợp lý, hoặc bổ sung câu hỏi.
4. **Hệ thống hiểu prompt theo category đã có** → gợi ý bài phù hợp, đồng thời **chat lại một số lựa chọn bước tiếp theo** cho giáo viên chọn.
5. **Khớp:** điều kiện giáo viên đưa có trong hệ thống → tìm ra bài tương ứng và đưa kết quả.
6. **Không khớp:** giáo viên chọn "tạo mới với AI" → AI tạo bài mới theo yêu cầu.
7. **Kết quả cuối cùng luôn được bổ sung vào dạng bài tương ứng** (dù bài có sẵn hay tạo mới). Chưa có dạng → **tạo category mới** và thêm bài vào đó.
8. **Sau khi** chỉnh UI/UX và cập nhật hệ thống thật, **dùng chính hệ thống** để quay demo (không dùng trang demo tĩnh).

Ý hiểu của Jarvis (TẠM, Harry sửa nếu sai): "bài" ở ý 5–7 = một đề + các ý hỏi + lời giải theo luật §9 (lời giải AI có nhãn chờ giáo viên kiểm); "category mới" = một dạng mới (khoá Hình × Đáy × Quan hệ × Câu hỏi) hoặc một nút mới trong lớp còn thiếu, ghi ở trạng thái "mới, chờ soát"; ảnh chụp chỉ là ảnh đề bài, không chứa thông tin học sinh.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Ghi bài toán từ lời Harry; gợi ý ban đầu G1–G5; câu hỏi mở | Jarvis (Delivery Lead) |
| v1.01 | 2026-12-25 | +§8 bổ sung của Harry buổi tối (7 ý) | Jarvis |
| v1.02 | 2026-12-25 | +§9 bổ sung của Harry về lời giải (4 ý) | Jarvis |
| v1.03 | 2026-12-25 | +§10 yêu cầu đưa vào hệ thống thật: UI cho Dom review, nhận diện ảnh bằng Sonnet, chat ra đề, khớp / tạo mới, bổ sung vào dạng, demo trên hệ thống thật | Jarvis |
