# Soạn đề có AI: epic và user story sơ bộ (S1–S5)
Phiên bản: v1.00 · 02/01/2027 · (PO) Mia · thẻ K-GEOEX110 · quyết định gốc: PO-160 (Harry duyệt H-41, 02/01/2027)

Nguồn: `KE-HOACH-AI-SOAN-CHAM.md` v1.00 (mục 2 hiện trạng, mục 3 luồng, mục 4 ngưỡng); `KE-HOACH.md` mục 3. Đây là story sơ bộ, (BA) viết tiêu chí nghiệm thu chi tiết.

## 1. Epic
**Epic G · Thầy cô chỉnh đề ngay trong màn soạn, AI phụ có kiểm.**
Kết quả cần có: câu trong kho chưa vừa ý thì thầy cô sửa, thêm phương án, hoặc tạo câu tương tự ngay trong đề; không câu nào máy viết tới được học sinh khi thầy cô chưa duyệt.

**Trong phạm vi:** sửa câu trong đề nháp; 3 phương án sai cho câu chỉ có đáp số; đổi số bằng máy hình học; AI viết câu tương tự; nhãn, xem trước, công tắc; bộ đo và số đo; tự luận trong đề (thang theo bước, chụp bài, chấm tay).

**Ngoài phạm vi** (kèm thầy cô / em thấy gì):

| Không làm | Người dùng thấy |
|---|---|
| AI viết đề từ con số không (không có câu gốc) | Nút "Tạo câu tương tự" chỉ nằm trên câu đã có trong đề. Trợ lý soạn đề từ tài liệu đang có giữ nguyên |
| Câu có hình vẽ | Không vào đề, như bản 1 |
| Sửa câu của đề đã duyệt hoặc đã giao | Không có nút "Sửa" |
| Phương án sai cho câu đúng / sai 4 ý và câu tự luận | Không có nút |
| AI chấm bài (S6, làm ở thẻ khác) | Tự luận do thầy cô chấm tay |
| Ảnh bài của học sinh thật | Chụp bài chỉ mở ở máy thử, dùng bài do đội tự viết |
| Nhiều mã đề | Như bản 1: một mã |

## 2. Thứ tự, ưu tiên, phụ thuộc
| Lát | Story | Ưu tiên | Sau |
|---|---|---|---|
| S1 máy chủ | US-DT-A07, A08, A09, A10 (phần máy chủ) | Critical | S0 (PO-160) |
| S2 giao diện | US-DT-A07, A08, A10 (phần màn hình), A11 | Critical | S1; làm trước được trên dữ liệu giả của máy chủ |
| S3 bộ kiểm, bộ đo | US-DT-A12 | High | song song S1; cần dạng dữ liệu S1 |
| S4 đo AI thật | US-DT-A13 | High | S1, S2, S3 |
| S5 tự luận | US-DT-A05, B06, D03 (bản 2) | Medium | S4; A05 → B06 → D03 |

A07, A08, A09, A10 đều sau A01, A02 (đã có ở bản 1). Thiếu thời gian thì giữ A07, A09, A08 phần quy tắc: ba việc này không tốn tiền AI.

## 3. User story

### S1 và S2 · sửa câu, phương án sai, câu tương tự

**US-DT-A07 · Sửa câu trong đề** · S1 + S2 · Critical · sau: A02
- Là thầy cô, tôi muốn sửa chữ đề, số, đáp án và lời giải của từng câu trong đề nháp, để đề đúng ý mà không phải bỏ câu.
- Phạm vi: sửa trên bản chụp của đề, câu trong kho không đổi. Sửa xong máy hình học giải lại nếu dựng được hình: khớp thì "Đã kiểm chứng", lệch thì "Cần xem lại", không dựng được thì "Thầy cô tự kiểm". Máy không tự đổi đáp án. Có "Lấy lại câu cũ".

**US-DT-A08 · Ba phương án sai cho câu chỉ có đáp số** · S1 + S2 · Critical · sau: A02
- Là thầy cô, tôi muốn máy đề xuất 3 phương án sai từ đáp số của câu, để đổi câu trả lời ngắn thành trắc nghiệm mà không phải tự nghĩ.
- Phạm vi: quy tắc lỗi hay gặp chạy trước (quên chia 2, nhầm căn, nhầm cạnh với đường chéo, nhầm đơn vị, đảo tử và mẫu); thiếu thì AI bù. Phương án đúng chỉ lấy từ kho hoặc máy hình học. Bốn phương án khác nhau về giá trị (√12 và 2√3 là trùng). Thầy cô sửa được từng phương án sai và duyệt trước khi dùng.

**US-DT-A09 · Đổi số bằng máy hình học** · S1 · Critical · sau: A02
- Là thầy cô, tôi muốn đổi số của một câu mà đáp số được tính lại, để có câu mới cùng dạng, không tốn tiền AI.
- Phạm vi: nối `VariantGenerator` có sẵn vào màn soạn đề; chỉ đề hình phẳng có mô tả dựng hình. Câu không đổi được thì nói lý do và mời đổi bằng AI (nếu công tắc bật). Câu mới giữ dạng, mức, điểm.

**US-DT-A10 · AI viết câu tương tự** · S1 + S2 · Critical · sau: A07
- Là thầy cô, tôi muốn AI viết lại một câu (số mới, câu chữ mới) từ câu đang có, để thay câu khi kho và đổi số chưa đủ.
- Phạm vi: đi qua cổng AI, có bản giả (mock) cho dev và test. Chỉ gửi đề, đáp số, lời giải; không gửi tên, lớp, bài học sinh. Giữ chủ đề, dạng, mức, điểm; kèm đáp số và lời giải. Câu luôn mang nhãn "AI soạn". Máy hình học khớp đáp số thì "Đã kiểm chứng" và chọn sẵn; còn lại "Cần xem lại", không chọn sẵn. Thầy cô duyệt từng câu; câu được duyệt mới vào kho "Của tôi".

**US-DT-A11 · Nhãn, xem trước, công tắc** · S2 · High · sau: A07, A08, A10
- Là thầy cô, tôi muốn thấy câu nào AI soạn, câu nào đã kiểm chứng, và xem đề như học sinh thấy, để biết chỗ nào phải soát trước khi giao.
- Phạm vi: nhãn "AI soạn", "Đã kiểm chứng", "Cần xem lại", "Thầy cô tự kiểm"; còn câu "Cần xem lại" chưa duyệt thì không duyệt được đề; học sinh không thấy đáp án, nhãn kiểm trước giờ công bố; AI tắt thì nút AI ẩn, phần còn lại dùng bình thường.

### S3 và S4 · đo chất lượng

**US-DT-A12 · Bộ ca kiểm và bộ đo 60 câu** · S3 · High · sau: dạng dữ liệu của A08, A10
- Là người chịu trách nhiệm chất lượng, tôi muốn một bộ 60 câu cố định và script chấm, để đo lại được mỗi khi đổi lệnh hay model.
- Phạm vi: 30 câu trắc nghiệm, 30 câu tự luận, lấy từ kho có đề và lời giải từ tài liệu, rải đều các dạng. Phương án sai đo trên 30 câu trắc nghiệm khi chỉ đưa đáp số (bỏ phương án gốc). Có ghi số câu dựng được hình. Không commit chữ sách vào repo công khai: chỉ lưu mã câu.

**US-DT-A13 · Đo AI thật và hướng dẫn bấm thử** · S4 · High · sau: A11, A12
- Là anh Harry, tôi muốn bảng số đo từng câu và hướng dẫn bấm thử, để tự soát và quyết có bật nút AI không.
- Phạm vi: mỗi cấu hình 3 lượt, kèm lệnh mốc trong `CauLenh`; mỗi câu một dòng (câu gốc, câu AI, đáp số AI, đáp số máy, đạt / không). Trần tiền đo: 5 USD (tổng còn 100 USD); chạm trần thì dừng và báo số đã có. Hướng dẫn theo mục 5 phương án, đọc được trên điện thoại.

### S5 · tự luận trong đề (bản 2 của ba story cũ, giữ mã)

Nghiệm thu gốc ở `KE-HOACH.md` mục 3 vẫn giữ. Dưới đây chỉ là phần thêm hoặc đổi.

**US-DT-A05 (bản 2) · Câu tự luận trong đề, thang điểm theo bước** · Medium · sau: A01, A07
- Là thầy cô, tôi muốn mỗi câu tự luận có thang điểm dựng từ lời giải, để chấm nhất quán và em biết mất điểm ở đâu.
- Thêm: thầy cô sửa đề hoặc đổi số thì lời giải mẫu và thang đổi theo, thang về "chưa duyệt"; câu AI soạn phải duyệt cả lời giải và thang.

**US-DT-B06 (bản 2) · Chụp bài tự luận theo câu** · Medium · sau: A05
- Là học sinh, tôi muốn chụp bài và chỉ rõ trang nào cho câu nào, để thầy cô chấm đúng chỗ.
- Đổi: chỉ mở ở máy thử, công tắc mặc định tắt, bài do đội tự viết; ảnh thật chờ trả lời câu hỏi xin đồng ý (`KE-HOACH.md` mục 1). HEIC trên iPhone thật chưa kiểm thì ghi TBD, không báo đạt.

**US-DT-D03 (bản 2) · Chấm tay theo thang từng câu** · Medium · sau: A05, B06
- Là thầy cô, tôi muốn chấm từng tiêu chí cạnh ảnh bài, lần lượt cả lớp theo từng câu, để chấm nhanh và đều tay.
- Đổi: S5 không có gợi ý điểm của AI. Màn chấm dùng đúng bản lời giải và thang đã duyệt cùng đề.

## 4. Điểm mở và mặc định (đã chốt TẠM, không chờ)
| # | Điểm | Mặc định |
|---|---|---|
| G1 | Sửa câu đã duyệt / đã giao | Chỉ sửa đề nháp |
| G2 | Nhãn "AI soạn" sau khi thầy cô sửa | Giữ nhãn |
| G3 | Câu đáp án AI bị sửa | Bỏ dấu "Đã kiểm", thầy cô đánh dấu lại |
| G4 | Không đủ 3 phương án sai hợp lệ | Giữ câu trả lời ngắn, báo thầy cô; không đệm phương án bừa |
| G5 | Đáp số không phải một số hay biểu thức so được | Không có nút sinh phương án |
| G6 | Hạn mức AI | Mỗi lần gọi AI tính một lượt trong 30 lượt soạn / ngày của giáo viên; AI tắt hay đầu vào sai thì không tính |
| G7 | Công tắc | Hai công tắc riêng (AI bù phương án sai; AI câu tương tự), mặc định tắt ở bản vận hành, bật ở dev / test với mock. Đạt ngưỡng nào mở công tắc đó |
| G8 | Phương án sai bằng quy tắc, đổi số | Không phải AI, không theo công tắc AI; vẫn nằm sau công tắc làm đề |
| G9 | Ai soát phần "người soát 30 câu" | (Tester) Helen chấm, anh Harry soát lại 5 câu bất kỳ |
| G10 | Vị trí đáp án đúng | Giữ cân bằng A/B/C/D như bản 1 |

## 5. KPI nghiệm thu epic
Chưa có số đo gốc cho bất kỳ chỉ số AI nào: gốc lấy từ lượt đo đầu ở S4. Ngưỡng là mức tối thiểu để bật, cũng là mục tiêu của đợt này.

| Chỉ số | Ngưỡng | Đọc ở đâu | Story dựng phép đo | Công tắc |
|---|---|---|---|---|
| Phương án sai trùng đáp án đúng | 0 % | script | A12 | phương án sai |
| 4 phương án khác nhau, cùng đơn vị và kiểu biểu thức | 100 % | script | A12 | phương án sai |
| Phương án sai ra từ một lỗi hay gặp | ≥ 80 % (người soát 30 câu) | bảng đo S4 | A13 | phương án sai |
| Câu tương tự: đáp số AI khớp máy hình học (câu dựng được) | ≥ 90 %, ghi kèm tỉ lệ câu dựng được | script | A12 | câu tương tự |
| Câu tương tự: đúng dạng, mức, đủ dữ kiện | ≥ 85 % (người soát 30 câu) | bảng đo S4 | A13 | câu tương tự |
| Lộ đáp số trong đề, trùng câu gốc, lỗi tiếng Việt | 0 câu | script + người | A12, A13 | cả hai |
| Tự luận: tổng thang bằng điểm câu / nội dung lời giải đúng | 100 % / ≥ 85 % | script + người | A12, A13 | câu tương tự |
| Câu máy viết tới học sinh khi chưa duyệt | 0 | e2e | A11, A12 | cả hai |
| Chi phí, thời gian mỗi câu | ghi số; tổng đo ≤ 5 USD | `ai_call_log` | A13 | không chặn |
| Trọn vòng: 2 loại câu qua đổi câu, sửa, phương án sai, tạo câu tương tự | đạt | e2e | A12 | không chặn |

Chỉ số nào không đạt thì công tắc tương ứng giữ tắt; đổi câu trong kho, sửa và đổi số vẫn dùng được.

**Rủi ro:** chưa biết bao nhiêu phần kho dựng được hình. Phần lớn không dựng được thì nhiều câu sẽ là "Cần xem lại" và chỉ số khớp đáp số đo trên mẫu nhỏ; S4 phải ghi tỉ lệ này ngay đầu báo cáo.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 02/01/2027 | Tạo: epic G, US-DT-A07–A13, bản 2 của A05 / B06 / D03, 10 điểm mở, KPI | (PO) Mia |
