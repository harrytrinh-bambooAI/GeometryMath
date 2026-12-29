# Báo cáo: AI soạn đề từ đầu, lượt thử thật và lệnh chốt
Phiên bản: v1.01 · 29/12/2026 14:23 · (Delivery Lead) Jarvis Main

Việc anh giao 29/12 12:29: "Cho phép, chạy đến hết bài thử thật, tối ưu hoá và finalize prompt". Báo cáo này trả lời ba ý đó. Mọi con số do máy in ra; bảng đầy đủ ở `runs/BANG-SO.md`. Bản v1.01 đã qua một lượt soát độc lập của QC Alice (`runs/SOAT-BAO-CAO.md`): bảng số chính khớp tệp điểm; 13 chỗ nói thiếu hoặc nói quá đã được sửa ở bản này.

## 1. Kết luận

| Việc | Kết quả |
|---|---|
| Chạy hết lượt thử thật | Xong. 60 phiếu thử gọi API thật, 0 lỗi gọi, 0 lần bị từ chối. Tiền API đã tiêu: 5,66 USD trên trần 8 USD. |
| Tối ưu | Ba vòng chỉnh lệnh. Số câu qua trọn sáu cổng trên 40 phiếu chỉnh: 33, rồi 39, rồi 37 (vòng ba gọi API thật). Sửa được một lỗi chỉ lộ khi gọi API: 26 trong 31 câu trắc nghiệm có đáp án là B. |
| Chốt lệnh | Soạn: `soan_cau.v1.03`. Giải độc lập và gắn nhãn: `cham_cau.v1.01`. Tệp, mã băm, cách gọi: `LENH-CHOT.md` v1.02. |

Bốn điều đáng biết nhất:
- **Chất lượng.** Sonnet 5.6 soạn 60 câu từ 60 phiếu chưa từng dùng để chỉnh lệnh: 53 câu qua trọn sáu cổng (88 %; với mẫu 60 câu, tỉ lệ thật nằm trong khoảng 78 % đến 94 %). Ngưỡng đã chốt trước là 48.
- **Đáp án.** Không tìm thấy câu nào sai đáp án, qua ba lớp kiểm làm riêng, không lớp nào xem kết quả của lớp kia: Opus giải lại cả 60 câu, khớp 60; Sonnet giải lại cả 60 câu, khớp 60; hai QC tự dựng lại bài bằng công cụ tính ở 30 câu, đúng cả 30. Cả ba lớp đều là model cùng hãng với model soạn, nên vẫn có thể sai cùng một kiểu; lớp QC dùng công cụ tính nên ít phụ thuộc điều đó nhất.
- **Model.** Sonnet 5.6 đạt ngưỡng ở cả hai vai, soạn và giải độc lập. Haiku 5.5 không đạt ở cả hai vai.
- **Tiền và thời gian khi chạy thật.** Trung bình mỗi câu 4,4 xu Mỹ (soạn 3,0 và giải độc lập 1,4) và 24 giây, khi các lượt gọi dồn gần nhau; câu lâu nhất 56 giây. Gọi lẻ từng câu cách nhau trên 5 phút thì ước khoảng 9 đến 10 xu (mục 8).

Bốn điều chưa chắc, nói ngay ở đây:
- `soan_cau.v1.03` chưa chạy trên 60 phiếu thử. Số 53 / 60 là của `soan_cau.v1.02`; hai bản khác nhau đúng hai dòng (mục 7).
- Sáu cổng kiểm đáp án, không kiểm từng bước lời giải. Ở 30 câu của Sonnet mà QC đọc kỹ, không có bước sai. Ở câu của Haiku thì có (mục 5).
- Mỗi nhóm dạng chỉ có 6 phiếu thử, nên số theo nhóm chỉ để tham khảo.
- Bản chốt v1.03 được giữ theo một luật riêng, không theo luật gốc "số đạt trọn phải tăng": trên 40 phiếu chỉnh nó đạt 37, thấp hơn 39 của v1.02. Lý do và cách lui lại ở mục 7.

Còn một việc cần anh quyết: có đưa bộ lệnh này vào app không (thẻ H-22, mục 11).

## 2. Cách đo, nói ngắn
- **Bộ mốc:** 100 bài lấy từ kho, đều có đề và lời giải từ tài liệu, chia 10 nhóm dạng, mỗi nhóm 10 bài. 40 bài để chỉnh lệnh, 60 bài để thử. Lệnh không được sửa theo kết quả của 60 bài thử.
- **Phiếu:** từ mỗi bài mốc rút ra một phiếu yêu cầu, chỉ ghi dạng câu cần soạn (loại hình, đáy, quan hệ, mỗi ý hỏi gì, loại câu, độ dài lời giải), không kèm đề. AI soạn một câu mới từ phiếu.
- **Sáu cổng cho mỗi câu AI soạn:**
  1. Đúng khuôn: đầu ra đúng cấu trúc một câu của kho.
  2. Đúng dạng: câu đúng dạng phiếu ghi, theo cả bộ luật gắn nhãn của máy lẫn người chấm.
  3. Máy tính lại: máy tính lại đáp số từ toạ độ AI khai. Chỉ áp cho câu có đáp số tính được từ toạ độ.
  4. Giải độc lập khớp: một model khác giải lại từ chữ đề, không nhìn đáp án, ra cùng đáp án và không báo đề hỏng.
  5. Không chép: không trùng bài nào trong kho.
  6. Ngang bài mốc: cùng số ý, số bước lời giải từ 0,5 đến 2 lần bài mốc.
- **Đạt trọn** là qua mọi cổng áp dụng được.
- **Phép đo 1** (đo tay nghề người chấm): cho người chấm giải 60 bài mốc mà không nhìn đáp án, rồi so với đáp án của tài liệu.
- Ngưỡng và luật giữ hay bỏ từng bản lệnh đều ghi trước khi có số: `../PLAN-AI-SOAN-DE.md` mục B9.7, B9.10 và tệp quyết định của dự án.

## 3. Số chính thức trên 60 phiếu thử
Sonnet 5.6 gọi qua API, lệnh `soan_cau.v1.02`; trọng tài là Opus chạy bằng agent trong phiên, lệnh `cham_cau.v1.01`.

| Cổng | Đạt | Ngưỡng đã chốt | |
|---|---|---|---|
| Đúng khuôn | 60 / 60 | từ 57 | ✅ |
| Đúng dạng | 54 / 60 | từ 54 | ✅ vừa chạm |
| Máy tính lại | 33 / 33 | — | ✅ |
| Giải độc lập khớp | 60 / 60 | — | ✅ |
| Không chép | 59 / 60 | — | 1 câu trùng |
| Ngang bài mốc | 60 / 60 | — | ✅ |
| **Đạt trọn** | **53 / 60** | từ 48 | ✅ |

| Nhóm dạng | Đạt trọn | Nhóm dạng | Đạt trọn |
|---|---|---|---|
| G01 Thể tích | 5 / 6 | G06 Quan hệ vuông góc | 4 / 6 |
| G02 Góc | 5 / 6 | G07 Quan hệ song song | 6 / 6 |
| G03 Khoảng cách | 6 / 6 | G08 Diện tích, vectơ trong khối, vị trí tương đối | 5 / 6 |
| G04 Giao tuyến, thiết diện | 6 / 6 | G09 Oxyz: phương trình, điểm và vectơ, vị trí | 5 / 6 |
| G05 Độ dài, tỉ số | 5 / 6 | G10 Oxyz: khoảng cách, góc, cực trị | 6 / 6 |

Theo loại câu: trắc nghiệm 25 / 31, trả lời ngắn 18 / 18, đúng / sai 10 / 11.

Hai số kế hoạch dặn báo riêng: cổng đúng dạng tách ra là bộ luật của máy 55 / 60 và người chấm 59 / 60, còn nếu chỉ tính tới cấp nhóm của mã thì đúng 60 / 60; câu có độ giống bài kho từ 0,5 trở lên: 1 câu (B019, trùng nguyên văn), câu giống nhất kế đó chỉ 0,46.

Bảy câu trượt, và điều tôi thấy khi đọc lại từng câu (phần đọc lại không đổi số chính thức):

| Phiếu | Trượt cổng | Vì sao | Đọc lại |
|---|---|---|---|
| B009 | Đúng dạng | Phiếu ghi "đỉnh không có quan hệ đặc biệt với đáy"; câu lại cho A'A = A'B = A'C | AI lệch phiếu thật |
| B055 | Đúng dạng | Cùng kiểu: câu cho SA = SB = SC = SD | AI lệch phiếu thật |
| B019 | Không chép | Đề trùng nguyên văn bài kho `l11d5-50` (góc giữa AC và A'D trong hình lập phương), một bài kinh điển | Cổng bắt đúng |
| B045 | Đúng dạng | Bộ luật của máy đoán là "lăng trụ xiên"; người chấm gắn đúng như phiếu | Thước đo nhầm |
| B059 | Đúng dạng | Bộ luật của máy không gắn được nhãn quan hệ; người chấm gắn đúng như phiếu | Thước đo nhầm |
| B080 | Đúng dạng | Bộ luật của máy gắn "không có quan hệ"; phiếu và người chấm ghi "quan hệ khác" | Thước đo nhầm |
| B081 | Đúng dạng | Người chấm gắn mã chi tiết (toạ độ của vectơ); phiếu ghi mã nhóm (vectơ) | Thước đo quá chặt |

Vậy trong 7 câu trượt có 3 câu trượt thật và 4 câu trượt do thước đo. Nếu chỉ tính bốn cổng mà app tự chặn được (đúng khuôn, máy tính lại, giải độc lập, không chép) thì 59 / 60 câu qua; câu còn lại là B019.

## 4. Câu qua cổng có tin được không
- **QC đọc lại 30 câu đạt trọn** (mỗi nhóm 3 câu, rút ngẫu nhiên; June và Jennie, mỗi người 15 câu). Hai người tự đặt toạ độ từ chữ đề, tính lại bằng công cụ, rồi mới so với đáp án của AI. Kết quả: 30 / 30 câu đúng đáp án, không bước lời giải nào sai toán. Ngưỡng đã chốt là 0 câu sai: ✅. Với 30 câu, kết quả này chỉ cho phép nói tỉ lệ sai dưới khoảng 11 %; muốn nói "dưới 3 %" theo cùng cách tính thì phải đọc khoảng 125 câu.
- **Lỗi chữ nhỏ QC ghi lại, không đổi đáp án:** B091 ý a nên viết "các điểm cách trạm đúng 85 km" thay cho "ranh giới"; B034 có phương án đúng dài hơn hẳn ba phương án kia nên dễ đoán; B063 thừa một cụm; B083 có một cụm tối nghĩa; B040 và B051 có một bước chưa nêu lý do; B087 bối cảnh thực tế gượng; B073 lời giải vụn (14 bước), và toạ độ AI khai cho máy đã cộng sẵn hợp lực nên máy chỉ kiểm được độ dài, không kiểm được bước cộng lực.
- **Cổng "máy tính lại" không phủ hết.** Trong 60 câu, máy tính lại được mọi ý ở 29 câu, một phần ở 4 câu, và AI không khai phép tính nào ở 27 câu. Trong 27 câu đó, 22 câu thuộc bốn nhóm lý thuyết và quan hệ (cả 6 câu giao tuyến và thiết diện, cả 6 câu quan hệ song song, 5 / 6 câu quan hệ vuông góc, 5 / 6 câu Oxyz dạng phương trình). 5 câu còn lại là câu ra số mà AI vẫn không khai phép tính: B009 (thể tích khối bị cắt), B045 và B046 (độ dài, tỉ số), B080 (diện tích thiết diện lớn nhất), B096 (đường đi ngắn nhất trong Oxyz). Với cả 27 câu, lớp kiểm đáp án duy nhất là giải độc lập.
- **Giải độc lập có bắt được câu sai không.** Ở nhánh chính không có câu sai nào để thử. Ở nhánh lệnh một đoạn (mục 6), QC đọc mù thấy câu B054 sai đáp án (đếm 4 cặp cạnh vuông góc, đúng là 5). Bước giải độc lập bằng Sonnet ra 5 và loại câu này. Mới có một ca, lại là câu do Haiku soạn, nên đây là dấu hiệu tốt chứ chưa phải số đo. Việc Sonnet khớp Opus ở 60 / 60 câu của nhánh chính cũng không cho biết khả năng bắt lỗi, vì trong 60 câu đó không có câu sai nào để bắt.
- **Chưa cổng nào kiểm từng bước lời giải.** Cổng 4 chỉ so đáp án. Vì vậy câu AI soạn vẫn nên mang dấu "AI soạn 100%" và bộ đếm số giáo viên đã kiểm như app đang có.

## 5. Dùng model nào

**Vai soạn câu**, cùng 60 phiếu thử, cùng lệnh `soan_cau.v1.02`:

| Model soạn | Đúng khuôn | Qua hết cổng máy | Giải độc lập khớp | Đạt trọn | Xu Mỹ mỗi câu | Giây mỗi câu |
|---|---|---|---|---|---|---|
| Sonnet 5.6 | 60 / 60 | 54 / 60 | 60 / 60 | **53 / 60** | 3,04 | 16,8 |
| Haiku 5.5 | 59 / 60 | 49 / 60 | 48 / 49 | **46 / 60** | 0,36 | 27,1 |

Haiku rẻ hơn 8 lần nhưng không đạt hai ngưỡng (đúng dạng 47 / 60, cần từ 54; đạt trọn 46 / 60, cần từ 48). Ba lượt gọi cạn 16.000 token, một câu không ra được (B021). Trong 19 câu của Haiku mà QC đọc, 2 câu có bước lời giải nêu điều sai dù đáp án đúng (B019, B023; tôi đã mở tệp kiểm lại). Kết luận: chưa dùng Haiku để soạn.

**Vai giải độc lập**, cùng 60 câu Sonnet đã soạn:

| Người chấm | Giải độc lập khớp | Nhãn câu hỏi trùng phiếu | Đạt trọn nếu dùng người chấm này | Xu Mỹ mỗi câu | Giây mỗi câu |
|---|---|---|---|---|---|
| Opus, agent trong phiên (trọng tài chính thức) | 60 / 60 | 59 / 60 | 53 / 60 | — | — |
| Sonnet 5.6 qua API | 60 / 60 | 59 / 60 | 53 / 60 | 1,38 | 7,1 |
| Haiku 5.5 qua API | 58 / 60 | 56 / 60 | 49 / 60 | 0,14 | 10,9 |

Sonnet khớp Opus ở cả 60 câu. Haiku loại oan 2 câu đúng và gắn lệch nhãn thêm 3 câu.

**Phép đo 1**, người chấm giải 60 bài mốc của kho:

| Người chấm | Đáp án trùng tài liệu (cần từ 57) | Nhãn câu hỏi trùng kho (cần từ 54) | Bài mốc bị gắn cờ "đề hỏng" |
|---|---|---|---|
| Opus, agent | 59 / 60 ✅ | 58 / 60 ✅ | 5 |
| Sonnet 5.6, API | 58 / 60 ✅ | 57 / 60 ✅ | 5 |
| Haiku 5.5, API | 55 / 60 ❌ | 56 / 60 ✅ | 5 |

Opus và Sonnet gắn cờ đúng 5 bài giống nhau. Đọc lại thì cờ có lý: đề trong kho thiếu câu "làm tròn đến…" hoặc thiếu một dữ kiện (mục 10). Hai bài Sonnet lệch đáp án (B031, B043) nằm trong 5 bài đó.

**Đề xuất:** Sonnet 5.6 cho cả hai vai. Điểm yếu của cách này: người soạn và người giải lại là cùng một model, nên một lỗi mà model hay mắc có thể lọt qua cả hai bước; kế hoạch đã nêu rủi ro này từ đầu (mục B9.9). Vì vậy vẫn cần cổng máy tính lại ở những câu có số, và bộ đếm giáo viên đã kiểm. Nhánh "Sonnet làm người chấm" là nhánh tôi thêm sau khi đã thấy số của các nhánh khác, để có căn cứ chọn model chấm cho app; nó không đổi số chính thức và không dùng để chỉnh lệnh.

## 6. Lệnh dài có đáng không
So trên cùng model Haiku 5.5, cùng 60 phiếu thử: lệnh chốt (15.500 ký tự) và lệnh một đoạn (1.455 ký tự, chỉ nêu việc và khuôn đầu ra).

| Lệnh | Đúng khuôn | Qua hết cổng máy | Giải độc lập khớp | Đạt trọn |
|---|---|---|---|---|
| Lệnh chốt `soan_cau.v1.02` | 59 / 60 | 49 / 60 | 48 / 49 | **46 / 60** |
| Lệnh một đoạn `soan_cau.p0` | 50 / 60 | 35 / 60 | 33 / 35 | **23 / 60** |

- Lệnh chốt cho gấp đôi số câu dùng được. Chỗ khác nhau lớn nhất là bám phiếu: với lệnh một đoạn, chỉ 24 / 35 câu hỏi đúng thứ phiếu ghi.
- QC Tiara đọc mù 19 cặp câu (cùng phiếu, không biết câu nào của lệnh nào, thứ tự xáo theo cặp): chọn câu của lệnh chốt ở 16 cặp, câu của lệnh một đoạn ở 3 cặp. Theo tiêu chí: bám phiếu hơn 11 so với 0 (8 hoà); lời giải tốt hơn 10 so với 2 (7 hoà); đề rõ hơn 5 so với 2 (12 hoà). 19 cặp này lấy từ 33 phiếu mà cả hai câu đều qua cổng máy (mỗi nhóm dạng 2 phiếu đầu theo mã; nhóm G08 chỉ có 1), tức là so những câu khá nhất của mỗi bên; đây không phải mẫu đại diện cho cả 60 phiếu.
- Lưu ý khi đọc bảng: dòng lệnh chốt do Opus chấm, dòng lệnh một đoạn do Sonnet chấm qua API (35 câu đã qua cổng máy). Hai người chấm này khớp nhau 60 / 60 ở mục 5.
- Chưa đo Sonnet với lệnh một đoạn qua API. Số gần nhất là agent Sonnet trên 20 phiếu chỉnh: lệnh một đoạn 10 / 20 (16 / 20 nếu sửa hộ trường đơn vị); lệnh dài bản đầu v1.01 cũng 16 / 20; bản v1.02 đạt 19 / 20, nhưng v1.02 đã được chỉnh trên chính các phiếu này nên không phải phép so công bằng. Nói cách khác: với Sonnet, phần hơn của lệnh dài so với lệnh một đoạn chưa được đo sạch; phần hơn rõ ràng mới chỉ đo được trên Haiku.

## 7. Lỗi chỉ lộ khi gọi API thật, và bản v1.03
- **Lỗi:** ở lượt thử thật, đáp án của 31 câu trắc nghiệm Sonnet soạn dồn vào chữ B: B 26, D 5, không có A hay C. Haiku cũng dồn: C 17, B 12, A 2. Sáu cổng không bắt lỗi này, vì từng câu vẫn đúng.
- **Vì sao hai vòng chỉnh không thấy:** ở vòng chỉnh, một agent viết 20 câu liền nên tự rải vị trí (A 5, B 7, C 7, D 7). Qua API, mỗi câu là một lượt gọi riêng, model không biết các câu trước; câu "vị trí thay đổi giữa các câu" trong lệnh v1.02 không có tác dụng.
- **Cách sửa:** phiếu trắc nghiệm ghi sẵn chữ của phương án đúng (`vi_tri_dung`); lệnh v1.03 bắt model đặt phương án đúng ở chữ đó. App sẽ chọn chữ ngẫu nhiên cho mỗi lần soạn. v1.03 khác v1.02 đúng hai dòng.
- **Luật giữ v1.03, ghi trước khi đo**, và kết quả (Sonnet qua API, 40 phiếu chỉnh, trọng tài Opus):

| Điều kiện | Cần | Đo được | |
|---|---|---|---|
| Phương án đúng nằm đúng chữ phiếu ghi | từ 25 / 26 | 26 / 26 | ✅ |
| Trọng tài thấy đúng một phương án đúng, trùng chữ | từ 25 / 26 | 26 / 26 | ✅ |
| Đúng khuôn | từ 38 / 40 | 40 / 40 | ✅ |
| Đúng dạng | từ 36 / 40 | 37 / 40 | ✅ |
| Đạt trọn | từ 32 / 40 | 37 / 40 | ✅ |

Chữ của phương án đúng sau khi sửa: A 7, B 7, C 6, D 6. Haiku với cùng lệnh và phiếu cũng đặt đúng 26 / 26. Ba câu trượt của vòng này đều ở cổng đúng dạng: B048 (bộ luật của máy đoán nhầm, như hai vòng trước), B077 và B093 (nhãn người chấm khác phiếu). Bốn câu có độ giống bài kho từ 0,5 trở lên (0,69; 0,58; 0,50; 0,50), đều dưới ngưỡng trượt 0,8.

Các vòng trên 40 phiếu chỉnh:

| Vòng | Lệnh soạn | Ai soạn | Đúng dạng | Đạt trọn |
|---|---|---|---|---|
| 1 | v1.01 | agent Sonnet | 33 / 40 | 33 / 40 |
| 2 | v1.02 | agent Sonnet | 39 / 40 | 39 / 40 |
| 3 | v1.03 | Sonnet 5.6 qua API | 37 / 40 | 37 / 40 |

Ở cả ba vòng: đúng khuôn 40 / 40, giải độc lập khớp 40 / 40, không chép 40 / 40.

**Chỗ này làm khác luật gốc, anh cần biết.** Kế hoạch ghi: một bản sửa chỉ được giữ khi số câu đạt trọn trên 40 phiếu chỉnh tăng. v1.03 đạt 37, thấp hơn 39 của v1.02, nên theo luật gốc thì không được giữ. Tôi giữ v1.03 theo luật riêng ở bảng trên, ghi lúc 13:42 trước khi đo, với hai lý do. Một: lỗi được sửa nằm ngoài sáu cổng, nên sửa nó không thể làm số đạt trọn tăng. Hai: 39 là số của agent, 37 là số qua API; hai số khác người soạn nên không so trực tiếp được, và chưa có số của v1.02 qua API trên 40 phiếu chỉnh để so cho sạch. Nếu anh không chấp nhận luật riêng này thì bản chốt là v1.02 (gọi bằng `--lenh soan_cau.v1.02`, bỏ `--vi-tri`), và lỗi đáp án dồn vào một chữ phải xử lý trong app.

## 8. Tiền và thời gian
Tiền API đã tiêu, theo sổ `runs/API-LEDGER.jsonl`: **5,66 USD trên 540 lượt gọi; trần anh duyệt là 8 USD.**

| Lượt chạy | USD |
|---|---|
| Sonnet soạn 60 phiếu thử (nhánh chính) | 1,82 |
| Sonnet soạn 40 phiếu chỉnh bằng v1.03 (vòng 3) | 1,09 |
| Sonnet giải 60 bài mốc (phép đo 1) | 0,88 |
| Sonnet giải lại 60 câu của nhánh chính | 0,83 |
| Sonnet giải lại 35 câu của lệnh một đoạn | 0,42 |
| Bảy lượt của Haiku (soạn ba, giải hai, thử khói hai) | 0,62 |

Phần agent trong phiên không tốn tiền API nhưng tốn token của gói. 9 lượt giao sau cùng dùng 1,02 triệu token và lượt soát báo cáo dùng thêm 0,2 triệu; đây là số hệ thống báo trong phiên làm việc, không lưu thành tệp nên người khác không kiểm lại được. Các lượt trước đó tôi ước khoảng 2 triệu, không có số đo.

Chi phí mỗi câu khi chạy thật với Sonnet 5.6:

| Việc | Đo được, lệnh nằm sẵn trong bộ đệm | Ước tính khi gọi lẻ | Thời gian trung bình (lớn nhất) |
|---|---|---|---|
| Soạn một câu | 3,04 xu | 5,6 đến 6,4 xu | 16,8 giây (43,8) |
| Giải độc lập | 1,38 xu | 3,3 đến 3,9 xu | 7,1 giây (17,4) |
| Cộng | 4,42 xu | khoảng 9 đến 10 xu | khoảng 24 giây |

- Lệnh soạn dài khoảng 14.000 token. API giữ lệnh trong bộ đệm 5 phút; lượt gọi trong 5 phút đó đọc lệnh với giá bằng một phần hai mươi. Lượt đo gọi dồn nên trúng bộ đệm gần hết. Cột "gọi lẻ" tính từ số token đo được và bảng giá ngày 10/12/2026 ghi trong công cụ; đó là ước tính, chưa đo.
- Ví dụ 2.000 câu một tháng: khoảng 88 USD nếu gọi dồn, khoảng 190 USD nếu toàn gọi lẻ.
- Mốc đề ra ở kế hoạch là mỗi câu không quá 6 xu và 25 giây. Khi gọi dồn, trung bình đạt (4,42 xu; 23,9 giây) nhưng không phải câu nào cũng đạt: 12 / 60 câu tốn hơn 6 xu, 22 / 60 câu lâu hơn 25 giây, câu lâu nhất 55,7 giây. Khi gọi lẻ, mức ước tính trung bình (9 đến 10 xu) vượt mốc.

## 9. Giới hạn của phép đo
- **Mẫu nhỏ.** 60 câu, mỗi nhóm 6 câu. 53 / 60 ứng với khoảng 78 % đến 94 %. Một nhóm đạt 4 / 6 ứng với khoảng 30 % đến 90 %, nên chưa kết luận được nhóm nào yếu.
- **Bản chốt chưa chạy trên tập thử.** Tập thử chỉ dùng một lần, cho v1.02. v1.03 đo trên 40 phiếu chỉnh.
- **Trọng tài chính thức là agent, không phải API.** Opus chạy bằng agent trong phiên, theo đúng quy ước đóng vai model (không công cụ tính, không xem đáp án). Sonnet qua API cho cùng kết quả ở 60 / 60 câu.
- **Cổng đúng dạng phụ thuộc bộ luật gắn nhãn của máy.** Ở tập thử bộ luật gắn sai nhãn quan hệ ở 4 / 60 câu: B045, B059, B080 vì thế trượt oan; B009 thì trượt đúng (câu lệch phiếu thật) dù nhãn máy gắn vẫn sai. Ở tập chỉnh bộ luật gắn sai 1 / 40 câu (B048).
- **Người soạn và người chấm cùng một hãng model.** Opus, Sonnet và Haiku đều của một hãng; ở cấu hình đề xuất thì Sonnet còn giải lại câu của chính Sonnet. Các model này có thể sai cùng một kiểu, và phép đo này không có người chấm nào ngoài hãng. Lớp QC dùng công cụ tính (30 câu) là lớp duy nhất không dựa vào suy luận của model.
- **Bài mốc là đề công khai**, model có thể đã gặp. Phép đo 1 (giải bài mốc) vì thế có thể đẹp hơn thật. Phép đo trên câu AI soạn không bị ảnh hưởng, vì đó là câu mới.
- **Bộ mốc chưa phủ hết.** Không có câu tự luận và bài chương trình cũ; 100 bài mốc mới phủ 109 trong 946 dạng của danh mục. Kết quả chưa nói được gì về các dạng còn lại.
- **Lệnh chấm v1.01 hơn v1.00 rất ít.** Ở phép đo 1 trên 40 bài mốc chỉnh, nhãn câu hỏi 35 so với 34, đáp án 40 / 40 ở cả hai. Mức hơn 1 bài nằm trong độ dao động giữa hai lượt chạy; giữ v1.01 theo luật đã ghi, nhưng chưa thể nói nó tốt hơn.
- **Chưa đo:** độ khó, giá trị sư phạm, và một phiếu soạn nhiều lần có ra các câu khác nhau không (mỗi phiếu chỉ soạn một câu).
- **Chưa đo qua app.** Lượt đo gọi model bằng script, không đi qua đường gọi và màn hình của app.
- **Năm chỗ làm khác điều đã ghi trước**, đều đã ghi vào tệp quyết định: (1) bản chốt v1.03 được giữ theo luật riêng, không theo luật "số đạt trọn phải tăng" (mục 7); đây là chỗ khác nặng nhất; (2) trọng tài Opus chỉ chấm 49 câu của Haiku đã qua cổng máy, vì 11 câu kia đã trượt sẵn; (3) nhánh lệnh một đoạn do Sonnet qua API chấm 35 câu, không phải Opus; (4) lượt Haiku của vòng 3 chạy cả 40 phiếu thay vì 26 phiếu trắc nghiệm, thêm khoảng 0,04 USD; (5) hai lượt Sonnet giải lại (60 câu của nhánh chính, 35 câu của lệnh một đoạn; 1,25 USD) là nhánh thêm ngoài danh sách đã đăng ký.
- Không câu AI soạn nào được nạp vào kho: lượt đo chỉ đọc cơ sở dữ liệu; kho vẫn 3.650 bài (tra 29/12 14:20). Mọi câu nằm ở `runs/`.

## 10. Việc phát hiện thêm
- **Đề trong kho thiếu chữ.** 5 trong 60 bài mốc thử bị cả Opus lẫn Sonnet báo thiếu: B013, B015, B095 có đáp án thập phân mà đề không nói làm tròn tới hàng nào; B031 dùng một điểm chưa định nghĩa; B043 cho khoảng cách là số trong khi cạnh theo a. Rà cả kho: 171 câu trả lời ngắn có đáp án thập phân, trong đó 31 câu đề không có chữ làm tròn (7 câu đáp án có từ hai chữ số thập phân, 24 câu có một chữ số). 31 là số câu cần soát, chưa phải số câu lỗi: có câu đáp án vốn là số đúng, như 0,5. Đã ghi vào danh sách việc cho PO; tôi không sửa dữ liệu.
- **Bộ luật gắn nhãn của máy** gắn sai nhãn quan hệ ở 5 câu: B009, B045, B059, B080 (tập thử) và B048 (tập chỉnh). Ghi làm việc cho Dev.
- **Lệnh chấm còn mập mờ** ở bốn loại nhãn không dùng để tính cổng (kiểu câu khi phương án là tên hình, số đo chỉ có trong mệnh đề, đường chéo mặt bên, mặt phẳng qua ba điểm phụ). Hai người chấm (Anna, Helen) nêu lặp lại ở nhiều lô, trong báo cáo cuối lô của họ. Ghi làm việc về sau.

## 11. Bước kế tiếp
- **Cần anh quyết (thẻ H-22 trên bảng việc của anh):** có đưa bộ lệnh chốt vào app không. Nếu có, việc gồm: thay lệnh soạn đề đang chạy bằng `soan_cau.v1.03`, thêm bước giải độc lập bằng `cham_cau.v1.01`, app chọn ngẫu nhiên chữ của phương án đúng, và chặn câu bằng bốn cổng (đúng khuôn, máy tính lại, giải độc lập, không chép). Kế hoạch (bảng B7, chặng 2) ước 1 đến 2 ngày của đội và 10 đến 15 USD cho mỗi vòng đo lại, dự trù 3 vòng; số tiền đó ước từ trước khi có số đo hôm nay. Theo số hôm nay, một vòng đo 60 phiếu qua API tốn khoảng 2,7 USD (soạn 1,82 và giải lại 0,83). Mặc định khi anh chưa trả lời: chưa đưa vào app, app vẫn chạy lệnh cũ.
- **Nếu anh muốn con số chắc hơn trước khi đưa vào app**, có hai cách. Cách sạch: rút một tập thử mới từ 553 bài đủ điều kiện chưa dùng rồi chạy v1.03 một lần; 100 phiếu tốn khoảng 4,4 USD (ước từ giá mỗi câu đo hôm nay), chưa kể công trọng tài. Cách rẻ: chạy v1.03 trên 60 phiếu thử cũ, khoảng 1,8 USD; nhưng đó là lần dùng thứ hai của tập thử, trái với nguyên tắc "tập thử chỉ dùng một lần" tôi đang giữ, nên số thu được kém tin hơn.

## 12. Tệp và cách chạy lại
Mọi đường dẫn tính từ `artifacts/GEO/work/lego/aigen/`.

| Thứ | Ở đâu |
|---|---|
| Lệnh chốt, mã băm, cách gọi | `LENH-CHOT.md` v1.02; chữ lệnh ở `prompts/`, tệp gửi model ở `prompts/out/` |
| Bảng số đầy đủ do máy in | `runs/BANG-SO.md`; in lại: `python3 runs/bang.py` |
| Câu AI soạn, nhánh chính | `runs/t-do2-sonnet/out/<mã phiếu>.json`; điểm: `runs/t-do2-sonnet/score.t-cham-opus-sonnet.json` |
| Câu soạn bằng bản chốt v1.03 | `runs/r3-do2-sonnet-dev/out/`; điểm: `score.r3-cham-opus-dev.json` |
| QC đọc lại 30 câu | `runs/t-qc30/` (danh sách ở `DANH-SACH.json`) |
| Đọc mù 19 cặp | `runs/t-cap-mu/` (`cap.jsonl`, `danh-gia.jsonl`, `GIAI-MU.json`) |
| Sổ tiền API | `runs/API-LEDGER.jsonl` |
| Bản soát độc lập báo cáo này | `runs/SOAT-BAO-CAO.md` |
| Đếm vị trí phương án đúng | `python3 runs/vitri.py <lượt soạn> [lượt chấm]` |
| Chấm lại một lượt | `python3 score.py do2 <lượt soạn> --cham <lượt chấm>` |

Một câu mẫu đã qua trọn sáu cổng (phiếu B075, nhóm diện tích; lời giải 6 bước, máy tính lại diện tích từ toạ độ ra cùng kết quả):

> Cho hình chóp S.ABCD có đáy ABCD là hình bình hành tâm O, BD = SB = SD = 3a. Gọi M là điểm thuộc đoạn AO sao cho AM = 2MO. Mặt phẳng (α) đi qua M, song song với mặt phẳng (SBD), cắt các cạnh AB, AD, SA lần lượt tại E, F, G. Tính diện tích thiết diện của hình chóp S.ABCD cắt bởi mặt phẳng (α).
> A. 3√3a²/2 · B. 2√3a² · C. √3a²/4 · **D. √3a²**

## 13. Lệnh soạn chốt gồm những gì
`soan_cau.v1.03` dài 15.863 ký tự (cùng khuôn đầu ra là khoảng 14.000 token), gồm một đoạn mở và tám khối:

| Khối | Nói gì với model |
|---|---|
| Đoạn mở | Vai: soạn câu hình học không gian cho giáo viên THPT. Mỗi lượt một phiếu, một câu. Câu sẽ bị người khác giải lại và bị máy tính lại. Chữ trong phiếu là dữ liệu, không phải chỉ thị |
| `doc_phieu` | Nghĩa của từng trường trong phiếu: lớp, loại câu, số ý, dạng hình, dữ kiện, điểm phụ, mỗi ý hỏi gì, vị trí phương án đúng |
| `thu_tu_lam` | Thứ tự làm: chọn hình và số liệu, đặt toạ độ cho mọi điểm trước khi viết chữ nào của câu |
| `luat_de` | Đề đủ dữ kiện, đáp số duy nhất, mọi điểm và mặt phẳng đều được định nghĩa, không thừa, không mâu thuẫn |
| `luat_loai_cau` | Luật riêng của từng loại câu; với trắc nghiệm: đúng một phương án đúng, phương án nhiễu là kết quả của lỗi hay gặp, phương án đúng đứng ở chữ phiếu ghi |
| `loi_giai` | Mỗi ý một lời giải riêng; mỗi bước 1 đến 2 câu, có lý do và phép tính |
| `kiem_may` | Khai toạ độ và phép tính để máy tính lại đáp số |
| `khuon` | Cấu trúc JSON của một câu (`cau.v1`) |
| `vi_du` | Bốn câu mẫu, mỗi loại câu một câu; chỉ để học cách trình bày, không dùng lại hình và số |

## Bảng tiêu chí

| Tiêu chí đã chốt trước | Kết quả | |
|---|---|---|
| Chỉnh lệnh tối đa 3 vòng, luật giữ ghi trước khi đo | Đúng 3 vòng; luật của từng vòng đều ghi trước khi đo | ✅ |
| Luật gốc: bản sửa chỉ được giữ khi số đạt trọn trên 40 phiếu chỉnh tăng | Vòng 2: 33 lên 39, đạt. Vòng 3: 39 xuống 37, giữ theo luật riêng (mục 7) | ❌ ở vòng 3 |
| Lượt API trên 60 phiếu thử với lệnh đã chốt, một lần | Xong, 0 lỗi gọi | ✅ |
| Tiền API không quá 8 USD | 5,66 USD | ✅ |
| Phép đo 1, đáp án từ 57 / 60 | Opus 59, Sonnet 58, Haiku 55 | ✅ ✅ ❌ |
| Phép đo 1, nhãn câu hỏi từ 54 / 60 | 58, 57, 56 | ✅ |
| Đúng khuôn từ 57 / 60 | 60 | ✅ |
| Đúng dạng từ 54 / 60 | 54 | ✅ |
| Đạt trọn từ 48 / 60 | 53 | ✅ |
| QC đọc 30 câu đạt trọn, 0 câu sai đáp án | 0 câu sai | ✅ |
| Không nhóm dạng nào đạt trọn dưới 60 % | Thấp nhất 4 / 6 | ✅ |
| Lệnh chốt có tệp, phiên bản, mã băm | `LENH-CHOT.md` v1.02 | ✅ |
| Bản chốt v1.03 được đo trên 60 phiếu thử | Chưa; chỉ đo trên 40 phiếu chỉnh | ❌ |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 14:10 | Bản đầu, sau lượt thử thật và vòng 3 | (Delivery Lead) Jarvis Main |
| v1.01 | 29/12/2026 14:23 | Sửa 13 chỗ QC Alice soát ra (`runs/SOAT-BAO-CAO.md`): nói rõ v1.03 được giữ theo luật riêng dù 37 thấp hơn 39; người soạn và người chấm cùng hãng; 5 trong 27 câu không có phép tính của máy là câu ra số; mốc 6 xu và 25 giây chỉ đạt ở mức trung bình; cách chọn 19 cặp; chi phí chặng 2 theo kế hoạch; cách đo thêm không dùng lại tập thử; con số 125 câu; bộ luật gắn sai 5 câu. Thêm ba giới hạn kế hoạch dặn phải nêu (bài mốc công khai, bộ mốc chưa phủ hết, lệnh chấm v1.01 hơn rất ít), hai số phải báo riêng (đúng nhóm, độ giống từ 0,5) và mục 13 | (Delivery Lead) Jarvis Main |
