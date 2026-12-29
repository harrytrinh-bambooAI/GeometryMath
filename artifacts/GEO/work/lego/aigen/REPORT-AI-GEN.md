# Báo cáo: AI soạn đề từ đầu, lượt thử thật và lệnh chốt
Phiên bản: v1.02 · 30/12/2026 00:12 · (Delivery Lead) Jarvis Main

Báo cáo gồm hai chặng. Chặng 1 (mục 2 đến 13): thử thật và chọn bản chốt, theo lời anh 29/12 12:29. Chặng 2 (mục 14, 15): đo đúng bản chốt trên bộ thử mới rồi đưa vào app, theo lời anh 29/12 14:36 "Go, continue ultil final prompt". Mục 2 đến 13 giữ số của chặng 1; chỗ nào chặng 2 đã thay đổi thì có ghi. Mọi khoản tiền ghi bằng USD; quy đổi tạm tính 26.000 đồng một USD.

## 1. Kết luận

| Việc | Kết quả |
|---|---|
| Bản lệnh cuối | Đã chốt: lệnh soạn `soan_cau.v1.03` và lệnh giải lại `cham_cau.v1.01`, dùng Sonnet 5.6. Chữ lệnh không đổi từ lúc đóng băng. |
| Chất lượng đo được | 60 phiếu chưa từng dùng, soạn qua API thật bằng đúng lệnh soạn đã chốt: 56 / 60 câu đạt trọn sáu cổng (số thô trước phân xử: 53 / 60); ngưỡng chốt trước là 48. Ở lượt này bước giải lại do AI Opus chạy bằng agent; app dùng Sonnet. |
| Đáp án | Hai agent QC (AI Opus) có công cụ tính dựng lại 30 câu: 30 / 30 đúng. Chưa có giáo viên nào đọc các câu này. |
| Trong app | Nút "Tạo mới với AI" chạy đúng bộ lệnh này và có bốn cổng kiểm. Câu hỏng khuôn, sai hình hoặc sai đáy hai lần thì không ra đề; ba cổng còn lại cho soạn lại một lần rồi gắn "Cần xem lại". Bốn câu thử bằng AI thật đều đạt và đúng đáp án. Đang để tắt, chờ anh quyết (H-23). |
| Tiền | 7,7037 USD đã tiêu trên trần 8 USD, cho 324 phiếu soạn qua API (320 trong các lượt đo, 4 qua app), 1 câu thử đường gọi, các lượt giải bài mốc và các lượt chấm qua API. Khi dùng trong app: bốn câu thử tốn từ 0,0345 đến 0,0912 USD mỗi câu (khoảng 900 đến 2.400 đồng), gồm cả lượt AI giải lại và tin gõ; câu phải soạn lại lần hai có thể tốn gấp đôi. |

Điều chưa chắc, nói ngay ở đây:
- Với mẫu 60 câu, tỉ lệ đạt trọn thật nằm trong khoảng 84 % đến 97 %. Với 30 câu QC đọc, tỉ lệ sai đáp án thật vẫn có thể tới khoảng 11 %.
- Ở 40 / 60 câu, đáp án chỉ dựa vào AI giải lại: 33 câu không có phép tính cho máy, 7 câu đúng / sai máy chỉ kiểm số liệu chứ không kiểm từng mệnh đề.
- App không chặn câu lệch quan hệ hay hỏi khác điều thầy cô chọn. Ví dụ thầy cô không chọn quan hệ vuông góc mà AI ra hình đều. Phép đo có đếm loại lệch này là trượt; app thì không báo.
- Số liệu thầy cô gõ tay (ví dụ SA = a√3/2) chưa được dùng khi tạo mới. App có nhắc, thầy cô phải tự sửa đề (thẻ H-24).
- Câu máy tính lệch, AI giải lại lệch hoặc trùng kho vẫn hiện cho thầy cô sau một lần soạn lại, kèm nhãn "Cần xem lại".
- Người soạn và người giải lại là cùng một model (Sonnet 5.6), có thể sai cùng một kiểu.
- Không cổng nào kiểm từng bước lời giải. Câu AI soạn vẫn phải mang dấu "AI soạn 100%" và cần thầy cô kiểm.
- Chưa đo chất lượng câu tự luận và bài chương trình cũ; app luôn gắn "Cần xem lại" cho hai loại này. App chưa cho tạo mới bài toạ độ: 12 / 60 phiếu đo là bài toạ độ và cả 12 đều đạt; trên 48 phiếu thuộc loại app cho tạo thì đạt 44 (92 %).
- Trong app mới thử 4 câu bằng AI thật, chưa thử câu đúng / sai và tự luận; phần còn lại của app được kiểm bằng AI giả lập.
- Bản chốt v1.03 được giữ theo một luật riêng ghi trước khi đo (mục 7), nay đã có số đo riêng ở mục 14.

Cần anh quyết: có bật tính năng này cho thầy cô không và hạn mức bao nhiêu câu một ngày (thẻ H-23). Hiện app vẫn mặc định dùng luồng cũ.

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
- **Cổng "máy tính lại" không phủ hết.** Trong 60 câu, máy tính lại được mọi ý ở 29 câu, một phần ở 4 câu (9 trong 33 câu này là câu đúng / sai, máy chỉ kiểm số liệu, không kiểm từng mệnh đề), và AI không khai phép tính nào ở 27 câu. Trong 27 câu đó, 22 câu thuộc bốn nhóm lý thuyết và quan hệ (cả 6 câu giao tuyến và thiết diện, cả 6 câu quan hệ song song, 5 / 6 câu quan hệ vuông góc, 5 / 6 câu Oxyz dạng phương trình). 5 câu còn lại là câu ra số mà AI vẫn không khai phép tính: B009 (thể tích khối bị cắt), B045 và B046 (độ dài, tỉ số), B080 (diện tích thiết diện lớn nhất), B096 (đường đi ngắn nhất trong Oxyz). Với cả 27 câu, lớp kiểm đáp án duy nhất là giải độc lập.
- **Giải độc lập có bắt được câu sai không.** Ở nhánh chính không có câu sai nào để thử. Ở nhánh lệnh một đoạn (mục 6), QC đọc mù thấy câu B054 sai đáp án (đếm 4 cặp cạnh vuông góc, đúng là 5). Bước giải độc lập bằng Sonnet ra 5 và loại câu này. Mới có một ca, lại là câu do Haiku soạn, nên đây là dấu hiệu tốt chứ chưa phải số đo. Việc Sonnet khớp Opus ở 60 / 60 câu của nhánh chính cũng không cho biết khả năng bắt lỗi, vì trong 60 câu đó không có câu sai nào để bắt.
- **Chưa cổng nào kiểm từng bước lời giải.** Cổng 4 chỉ so đáp án. Vì vậy câu AI soạn vẫn nên mang dấu "AI soạn 100%" và bộ đếm số giáo viên đã kiểm như app đang có.

## 5. Dùng model nào

**Vai soạn câu**, cùng 60 phiếu thử, cùng lệnh `soan_cau.v1.02`:

| Model soạn | Đúng khuôn | Qua hết cổng máy | Giải độc lập khớp | Đạt trọn | USD mỗi câu | Giây mỗi câu |
|---|---|---|---|---|---|---|
| Sonnet 5.6 | 60 / 60 | 54 / 60 | 60 / 60 | **53 / 60** | 0,0304 | 16,8 |
| Haiku 5.5 | 59 / 60 | 49 / 60 | 48 / 49 | **46 / 60** | 0,0036 | 27,1 |

Haiku rẻ hơn 8 lần nhưng không đạt hai ngưỡng (đúng dạng 47 / 60, cần từ 54; đạt trọn 46 / 60, cần từ 48). Ba lượt gọi cạn 16.000 token, một câu không ra được (B021). Trong 19 câu của Haiku mà QC đọc, 2 câu có bước lời giải nêu điều sai dù đáp án đúng (B019, B023; tôi đã mở tệp kiểm lại). Kết luận: chưa dùng Haiku để soạn.

**Vai giải độc lập**, cùng 60 câu Sonnet đã soạn:

| Người chấm | Giải độc lập khớp | Nhãn câu hỏi trùng phiếu | Đạt trọn nếu dùng người chấm này | USD mỗi câu | Giây mỗi câu |
|---|---|---|---|---|---|
| Opus, agent trong phiên (trọng tài chính thức) | 60 / 60 | 59 / 60 | 53 / 60 | — | — |
| Sonnet 5.6 qua API | 60 / 60 | 59 / 60 | 53 / 60 | 0,0138 | 7,1 |
| Haiku 5.5 qua API | 58 / 60 | 56 / 60 | 49 / 60 | 0,0014 | 10,9 |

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
Tiền API đã tiêu, theo sổ `runs/API-LEDGER.jsonl`: **7,7037 USD trên 609 lượt gọi; trần anh duyệt là 8 USD.** Chặng 1 hết 5,66 USD trên 540 lượt gọi; chặng 2 gồm hai dòng cuối bảng.

| Lượt chạy | USD |
|---|---|
| Sonnet soạn 60 phiếu thử (nhánh chính) | 1,82 |
| Sonnet soạn 40 phiếu chỉnh bằng v1.03 (vòng 3) | 1,09 |
| Sonnet giải 60 bài mốc (phép đo 1) | 0,88 |
| Sonnet giải lại 60 câu của nhánh chính | 0,83 |
| Sonnet giải lại 35 câu của lệnh một đoạn | 0,42 |
| Bảy lượt của Haiku (soạn ba, giải hai, thử khói hai) | 0,62 |
| Chặng 2: Sonnet soạn 60 phiếu T3 bằng bản chốt (cả lô) | 1,78 |
| Chặng 2: thử qua app bằng AI thật, 4 câu (cả lô) | 0,2579 |

Phần agent trong phiên không tốn tiền API nhưng tốn token của gói. 9 lượt giao sau cùng dùng 1,02 triệu token và lượt soát báo cáo dùng thêm 0,2 triệu; đây là số hệ thống báo trong phiên làm việc, không lưu thành tệp nên người khác không kiểm lại được. Các lượt trước đó tôi ước khoảng 2 triệu, không có số đo.

Chi phí mỗi câu khi chạy thật với Sonnet 5.6:

| Việc | Đo được, lệnh nằm sẵn trong bộ đệm | Ước tính khi gọi lẻ | Thời gian trung bình (lớn nhất) |
|---|---|---|---|
| Soạn một câu | 0,0304 USD | 0,056 đến 0,064 USD | 16,8 giây (43,8) |
| Giải độc lập | 0,0138 USD | 0,033 đến 0,039 USD | 7,1 giây (17,4) |
| Cộng | 0,0442 USD | khoảng 0,09 đến 0,1 USD | khoảng 24 giây |

- Lệnh soạn dài khoảng 14.000 token. API giữ lệnh trong bộ đệm 5 phút; lượt gọi trong 5 phút đó đọc lệnh với giá bằng một phần hai mươi. Lượt đo gọi dồn nên trúng bộ đệm gần hết. Cột "gọi lẻ" tính từ số token đo được và bảng giá ngày 10/12/2026 ghi trong công cụ; đó là ước tính. Chặng 2 đã đo thật qua app: mục 15.
- Ví dụ 2.000 câu một tháng: khoảng 88 USD nếu gọi dồn, khoảng 190 USD nếu toàn gọi lẻ.
- Mốc đề ra ở kế hoạch là mỗi câu không quá 0,06 USD và 25 giây. Khi gọi dồn, trung bình đạt (0,0442 USD; 23,9 giây) nhưng không phải câu nào cũng đạt: 12 / 60 câu tốn hơn 0,06 USD, 22 / 60 câu lâu hơn 25 giây, câu lâu nhất 55,7 giây. Khi gọi lẻ, mức ước tính trung bình (0,09 đến 0,1 USD) vượt mốc.

## 9. Giới hạn của phép đo
- **Mẫu nhỏ.** 60 câu, mỗi nhóm 6 câu. 53 / 60 ứng với khoảng 78 % đến 94 %. Một nhóm đạt 4 / 6 ứng với khoảng 30 % đến 90 %, nên chưa kết luận được nhóm nào yếu.
- **Ở chặng 1, bản chốt chưa chạy trên tập thử.** Tập thử cũ dùng một lần, cho v1.02. Chặng 2 đã đo v1.03 trên bộ thử mới T3 (mục 14).
- **Trọng tài chính thức là agent, không phải API.** Opus chạy bằng agent trong phiên, theo đúng quy ước đóng vai model (không công cụ tính, không xem đáp án). Sonnet qua API cho cùng kết quả ở 60 / 60 câu.
- **Cổng đúng dạng phụ thuộc bộ luật gắn nhãn của máy.** Ở tập thử bộ luật gắn sai nhãn quan hệ ở 4 / 60 câu: B045, B059, B080 vì thế trượt oan; B009 thì trượt đúng (câu lệch phiếu thật) dù nhãn máy gắn vẫn sai. Ở tập chỉnh bộ luật gắn sai 1 / 40 câu (B048).
- **Người soạn và người chấm cùng một hãng model.** Opus, Sonnet và Haiku đều của một hãng; ở cấu hình đề xuất thì Sonnet còn giải lại câu của chính Sonnet. Các model này có thể sai cùng một kiểu, và phép đo này không có người chấm nào ngoài hãng. Lớp QC dùng công cụ tính (30 câu) là lớp duy nhất không dựa vào suy luận của model.
- **Bài mốc là đề công khai**, model có thể đã gặp. Phép đo 1 (giải bài mốc) vì thế có thể đẹp hơn thật. Phép đo trên câu AI soạn không bị ảnh hưởng, vì đó là câu mới.
- **Bộ mốc chưa phủ hết.** Không có câu tự luận và bài chương trình cũ; 100 bài mốc mới phủ 109 trong 946 dạng của danh mục. Kết quả chưa nói được gì về các dạng còn lại.
- **Lệnh chấm v1.01 hơn v1.00 rất ít.** Ở phép đo 1 trên 40 bài mốc chỉnh, nhãn câu hỏi 35 so với 34, đáp án 40 / 40 ở cả hai. Mức hơn 1 bài nằm trong độ dao động giữa hai lượt chạy; giữ v1.01 theo luật đã ghi, nhưng chưa thể nói nó tốt hơn.
- **Chưa đo:** độ khó, giá trị sư phạm, và một phiếu soạn nhiều lần có ra các câu khác nhau không (mỗi phiếu chỉ soạn một câu).
- **Số chất lượng không đo qua app.** Lượt đo gọi model bằng script. Qua app mới có 4 câu AI thật (mục 15), đủ để biết đường gọi chạy đúng, không đủ để nói tỉ lệ.
- **Năm chỗ làm khác điều đã ghi trước**, đều đã ghi vào tệp quyết định: (1) bản chốt v1.03 được giữ theo luật riêng, không theo luật "số đạt trọn phải tăng" (mục 7); đây là chỗ khác nặng nhất; (2) trọng tài Opus chỉ chấm 49 câu của Haiku đã qua cổng máy, vì 11 câu kia đã trượt sẵn; (3) nhánh lệnh một đoạn do Sonnet qua API chấm 35 câu, không phải Opus; (4) lượt Haiku của vòng 3 chạy cả 40 phiếu thay vì 26 phiếu trắc nghiệm, thêm khoảng 0,04 USD; (5) hai lượt Sonnet giải lại (60 câu của nhánh chính, 35 câu của lệnh một đoạn; 1,25 USD) là nhánh thêm ngoài danh sách đã đăng ký.
- Không câu AI soạn nào được nạp vào kho: lượt đo chỉ đọc cơ sở dữ liệu; kho vẫn 3.650 bài (tra 29/12 14:20). Mọi câu nằm ở `runs/`.

## 10. Việc phát hiện thêm
- **Đề trong kho thiếu chữ.** 5 trong 60 bài mốc thử bị cả Opus lẫn Sonnet báo thiếu: B013, B015, B095 có đáp án thập phân mà đề không nói làm tròn tới hàng nào; B031 dùng một điểm chưa định nghĩa; B043 cho khoảng cách là số trong khi cạnh theo a. Rà cả kho: 171 câu trả lời ngắn có đáp án thập phân, trong đó 31 câu đề không có chữ làm tròn (7 câu đáp án có từ hai chữ số thập phân, 24 câu có một chữ số). 31 là số câu cần soát, chưa phải số câu lỗi: có câu đáp án vốn là số đúng, như 0,5. Đã ghi vào danh sách việc cho PO; tôi không sửa dữ liệu.
- **Bộ luật gắn nhãn của máy** gắn sai nhãn quan hệ ở 5 câu: B009, B045, B059, B080 (tập thử) và B048 (tập chỉnh). Ghi làm việc cho Dev.
- **Lệnh chấm còn mập mờ** ở bốn loại nhãn không dùng để tính cổng (kiểu câu khi phương án là tên hình, số đo chỉ có trong mệnh đề, đường chéo mặt bên, mặt phẳng qua ba điểm phụ). Hai người chấm (Anna, Helen) nêu lặp lại ở nhiều lô, trong báo cáo cuối lô của họ. Ghi làm việc về sau.

## 11. Bước kế tiếp
- **Cần anh quyết (thẻ H-23):** bật tính năng cho thầy cô hay chưa, và hạn mức mỗi thầy cô mỗi ngày. Mặc định khi anh chưa trả lời: chưa bật.
- **Anh xem khi tiện (thẻ H-24):** những điều đội đã chốt tạm về cách nút "Tạo mới với AI" bản mới hoạt động. Mặc định: giữ.
- **Việc sau, chưa làm:** AI sửa từng phần của câu qua chat (chặng 3); hạn mức lượt AI; dọn bộ luật gắn nhãn của máy; dò trùng giữa các câu AI vừa soạn; đo câu tự luận và bài chương trình cũ.

## 12. Tệp và cách chạy lại
Mọi đường dẫn tính từ `artifacts/GEO/work/lego/aigen/`.

| Thứ | Ở đâu |
|---|---|
| Lệnh chốt, mã băm, cách gọi | `LENH-CHOT.md` v1.03; chữ lệnh ở `prompts/`, tệp gửi model ở `prompts/out/` |
| Bảng số đầy đủ do máy in | `runs/BANG-SO.md`; in lại: `python3 runs/bang.py` |
| Câu AI soạn, nhánh chính | `runs/t-do2-sonnet/out/<mã phiếu>.json`; điểm: `runs/t-do2-sonnet/score.t-cham-opus-sonnet.json` |
| Câu soạn bằng bản chốt v1.03 | `runs/r3-do2-sonnet-dev/out/`; điểm: `score.r3-cham-opus-dev.json` |
| QC đọc lại 30 câu | `runs/t-qc30/` (danh sách ở `DANH-SACH.json`) |
| Đọc mù 19 cặp | `runs/t-cap-mu/` (`cap.jsonl`, `danh-gia.jsonl`, `GIAI-MU.json`) |
| Phép đo cuối T3 | đầu ra `runs/t3-do2-sonnet/out/`; bộ phiếu `PHIEU-T3.jsonl`, `BENCH-T3.jsonl` |
| Câu thử qua app bằng AI thật | `runs/smoke-app/` |
| Bộ ca và kết quả kiểm app | `TEST-CAU-V1.md`, `TEST-CAU-V1-KET-QUA.md`; bản soát mã `REVIEW-CHANG-2.md` |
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

## 14. Phép đo cuối trên bộ thử mới T3

Bản v1.01 của báo cáo này còn một dòng ❌: bản chốt `soan_cau.v1.03` chưa chạy trên phiếu thử. Sau khi anh trả lời "Go, continue ultil final prompt" (29/12 14:36), tôi đo đúng bản chốt, một lần, trên 60 phiếu chưa từng dùng. Luật, ngưỡng và cách phân xử đều ghi vào kế hoạch (mục B9.12) trước khi có đầu ra nào.

**Bộ thử T3.** 60 bài rút từ kho, 6 bài mỗi nhóm dạng, không bài nào nằm trong 100 bài mốc cũ (0 / 60 trùng mã). Loại câu: trắc nghiệm 33, trả lời ngắn 18, đúng / sai 9 (tập thử cũ: 31, 18, 11). Một bài bị loại khi lập bộ vì không qua khuôn (`l11d8-58`, hai phương án trùng chữ). So với 40 phiếu đã dùng để chỉnh lệnh: xét bốn nhãn của bài (mảng, hình, đáy, quan hệ) cùng loại câu thì 32 / 60 phiếu là tổ hợp chưa có; xét thêm nhãn của từng ý thì 55 / 60.

**Cách chạy.** Sonnet 5.6 qua API, mức suy nghĩ `medium`, trần 16.000 token, mỗi phiếu một lượt gọi. Cả 60 lượt trả về trọn ở lần gọi đầu: 0 lượt gọi lại, 0 lượt bị từ chối, 0 lượt bị cắt. Đầu ra thô được commit (`b3ea3e29`) trước khi chạy lệnh chấm nào.

**Số đo.** Số chính thức là số sau phân xử cổng đúng dạng (luật ở dưới); số thô in bên cạnh.

| Cổng | Số thô | Số chính thức | Ngưỡng đã chốt trước | |
|---|---|---|---|---|
| Đúng khuôn | 60 / 60 | 60 / 60 | từ 57 | ✅ |
| Đúng dạng | 55 / 60 | 58 / 60 | từ 54 | ✅ |
| Máy tính lại | 27 / 27 | 27 / 27 | (20 câu máy so được với đáp án; 7 câu đúng / sai máy chỉ kiểm số liệu; 33 câu không có phép tính cho máy) | |
| Giải độc lập khớp | 60 / 60 | 60 / 60 | | |
| Không chép | 59 / 60 | 59 / 60 | | |
| Ngang bài mốc | 59 / 60 | 59 / 60 | | |
| **Đạt trọn sáu cổng** | **53 / 60** | **56 / 60** | từ 48 | ✅ |

56 / 60 là 93 %; với mẫu 60 câu, tỉ lệ thật nằm trong khoảng 84 % đến 97 %. Kết luận không phụ thuộc việc phân xử: số thô cũng vượt cả ba ngưỡng.

Bốn câu không đạt trọn:
- C013 (đúng / sai, hình hộp chữ nhật): lời giải 10 bước trong khi bài mốc 4 bước.
- C020 (trắc nghiệm): AI viết "tứ diện đều" trong khi phiếu ghi không cho quan hệ vuông góc. Câu lệch phiếu thật.
- C042 (trắc nghiệm): đề trùng nguyên chữ một bài trong kho (`l11d5-112`), phương án khác. Cổng không chép bắt đúng.
- C044 (trả lời ngắn): bài ba lực đẩy có số đo (60 N, 40 N, 25 m), trong khi phiếu ghi mảng "lý thuyết, không có hình cụ thể", mã đòi đề không có số đo nào. QC phân xử không gắn mã đó, nên câu trượt.

Theo nhóm dạng (đạt trọn chính thức, mỗi nhóm 6 phiếu): G01 6, G02 6, G03 5, G04 5, G05 6, G06 6, G07 5, G08 5, G09 6, G10 6. Theo loại câu: trắc nghiệm 31 / 33, trả lời ngắn 17 / 18, đúng / sai 8 / 9. Mỗi nhóm chỉ 6 phiếu nên số theo nhóm chỉ để tham khảo.

**Phân xử cổng đúng dạng.** Ở lượt trước, bộ luật gắn nhãn của máy làm 3 câu trượt oan. Lần này luật phân xử được ghi trước khi đo: câu nào trượt số thô thì một QC thứ ba (June, model Opus) chọn lại mã, chỉ được xem chữ đề và bảng mã, không biết mã nào của ai. QC chọn trùng phiếu thì câu qua. Đây là đổi thước đo so với lượt trước, nơi chỉ có số thô; vì vậy bảng trên in cả hai số.

| Câu | Chỗ lệch | Phiếu ghi | Bên kia ghi | QC chọn | Kết quả |
|---|---|---|---|---|---|
| C016 | quan hệ của bài | chân đường cao là điểm trong đáy | máy: không gắn mã | chân đường cao là điểm trong đáy | qua |
| C020 | quan hệ của bài | không cho quan hệ vuông góc | máy: hình đều | hình đều (đề ghi "tứ diện đều") | trượt |
| C031 | quan hệ của bài | chân đường cao là điểm trong đáy | máy: không gắn mã | chân đường cao là điểm trong đáy | qua |
| C044 | mảng của bài | lý thuyết, không có hình cụ thể | máy: không gắn mã | không gắn mã (đề có số đo) | trượt |
| C059 | đối tượng của ý | khoảng cách | trọng tài: cực trị hình học Oxyz | khoảng cách | qua |

**Trắc nghiệm.** 33 câu; chữ của phương án đúng: A 9, B 8, C 8, D 8. Cả 33 / 33 câu đặt phương án đúng ở đúng chữ phiếu ghi, và trọng tài giải độc lập thấy đúng một phương án đúng, trùng chữ, ở 33 / 33 câu.

**QC đọc lại.** 30 câu rút từ 56 câu đạt trọn (hạt giống ghi trước), hai QC model Opus có công cụ tính, tự dựng lại bài từ chữ đề rồi mới so: 30 / 30 đúng, 0 câu sai đáp án, 0 câu đề hỏng. Sáu ghi chú nhỏ ở 5 câu, không ghi chú nào đổi đáp án: C046 có một bước lập luận dùng mốc so sánh chưa chuẩn (kết luận vẫn đúng); C022, C029, C046 có giả thiết thừa; C041 có một bước thiếu lý do; C057 ghi lớp 11 cho bài toạ độ, theo phiếu. Mẫu 30 câu không sai câu nào vẫn để ngỏ khả năng tỉ lệ sai thật tới khoảng 11 %.

**Phép đếm trên cả bộ.** Đo độ giống giữa 60 câu với nhau (1.770 cặp, cùng hàm của cổng không chép): đúng 1 cặp trùng nguyên phần dẫn (C038 và C041: cùng tứ diện và hai trọng tâm, khác phương án, khác điều hỏi); cặp giống kế tiếp chỉ 0,245. Cổng không chép chỉ so với kho, không so các câu AI soạn với nhau.

**Tiền và thời gian.** 60 câu soạn tốn 1,78 USD. Mỗi câu trung bình 0,0297 USD (trung vị 0,0264; đắt nhất 0,0874; 4 câu trên 0,06 USD) và 18,1 giây (trung vị 15,8; lâu nhất 61,9; 13 câu trên 25 giây). Số này chưa gồm bước giải độc lập, vì ở lượt này bước đó do agent làm.

**Những chỗ làm khác lượt trước hoặc khác ý ban đầu, đều ghi vào tệp quyết định trước khi chấm:**
- Giải độc lập ở lượt này chỉ có trọng tài Opus chạy bằng agent, mỗi phiên chấm 20 câu liền. Không có lượt Sonnet qua API giải lại cả 60 câu như lượt trước, vì trần tiền.
- Bộ luật gắn nhãn của máy giữ nguyên bản v1.02, ba lỗi đã biết không sửa, để số thô so được với lượt trước. Ý ban đầu là dọn bộ luật trước khi đo; việc đó hoãn (thẻ K-GEOSOL219).
- Không làm bản lệnh chấm mới; `cham_cau.v1.01` giữ nguyên chữ.
- Gói phân xử chưa mù tuyệt đối: ở chỗ lệch phía trọng tài, phiếu luôn có mã, nên lựa chọn "không gắn mã" chắc chắn là của trọng tài. Công cụ phân xử tự đặt thêm ba điều kế hoạch chưa nói, đều theo hướng chặt hơn: thiếu đầu ra của trọng tài thì không phân xử; ý không khớp mà phiếu không có mã thì không qua; một chỗ lệch được trả lời hai kiểu thì tính trượt.
- T3 chỉ dùng một lần. Không chữ nào của lệnh được sửa theo kết quả T3.

## 15. Bộ lệnh trong app

**Cách chạy.** Thầy cô chọn hình, quan hệ, câu hỏi rồi bấm "Tạo mới với AI". App gửi phiếu cùng lệnh `soan_cau.v1.03`, nhận câu theo khuôn `cau.v1`, rồi qua bốn cổng:

| Cổng | Bắt gì | Khi không qua |
|---|---|---|
| Đúng khuôn, đúng phiếu | thiếu phần; sai loại câu, lớp hoặc số ý; sai hình hoặc đáy nếu app đọc ra được từ chữ đề | soạn lại một lần; vẫn hỏng thì báo lỗi, không ra đề |
| Máy tính lại | đáp số lệch với phép tính trên toạ độ | soạn lại một lần; vẫn lệch thì gắn "Cần xem lại" |
| AI giải độc lập (`cham_cau.v1.01`, không được xem đáp án) | đáp án lệch, đề thiếu hoặc mâu thuẫn | soạn lại một lần; vẫn lệch, hoặc không gọi được AI giải lại, thì gắn "Cần xem lại" |
| Dò trùng | đề trùng bài trong kho | soạn lại một lần; vẫn trùng thì gắn "Cần xem lại" và nêu mã bài trùng |

App KHÔNG chặn câu lệch quan hệ hay câu hỏi khác điều đã chọn; máy chủ chỉ ghi nhật ký khi câu hỏi khác phiếu. Câu không có phép tính thì bỏ qua cổng máy và app có nói. Còn dưới 50 giây thì app không soạn lại. Phiếu chỉ gồm mã điều kiện: số liệu thầy cô gõ tay không tới được AI soạn.

Mỗi lần bấm tối đa hai lượt soạn và hai lượt giải lại. Câu ra luôn mang dấu "AI soạn 100%". Công tắc `geo.lego.create-flow` mặc định là `cu` (luồng cũ).

**Thử bằng AI thật qua app** (`runs/smoke-app/`, 29/12/2026):

| Phiếu | Câu | Đáp án | Nhãn của app | Tiền (USD) | Thời gian |
|---|---|---|---|---|---|
| C004 | trắc nghiệm | B, đúng | đạt, máy tính lại khớp | 0,0912 | 17 giây |
| C005 | thể tích hình hộp đứng, trắc nghiệm | C (2√3a³), đúng | đạt, máy tính lại khớp | 0,0879 | 17 giây |
| C006 | góc trong chóp tứ giác đều, trắc nghiệm | B (60°), đúng | đạt, máy tính lại khớp | 0,0345 | 20 giây |
| C010 | tỉ số trong hình hộp, trả lời ngắn | 2, đúng | đạt, AI giải lại khớp; máy không tính được loại này và app có nói | 0,0442, gồm 0,0147 của một tin gõ | 16 giây |

Cột "đúng" là do phiên điều phối (Jarvis) và QC Alice, đều là AI, mỗi bên tự giải lại từ chữ đề. Câu đầu sau một lúc nghỉ đắt hơn vì phần lệnh dài chưa nằm trong bộ nhớ đệm của API. C004 chạy trên bản `ba5802ff`, trước hai đợt sửa B và C (suy từ giờ chạy); ba câu sau chạy trên bản cuối `30694d81`. Chưa thử câu đúng / sai và tự luận bằng AI thật qua app. Một tin gõ thêm ("trả lời ngắn") tốn 0,0147 USD và 3 giây (đo một lần).

**Kiểm bằng AI giả lập:**

| Lượt | Bản mã | Kết quả |
|---|---|---|
| Tester lượt một | `f6304cc7` | 23 đạt, 2 lỗi, 5 chặn / 30 |
| Tester lượt hai | `ebff095b` | 40 đạt / 40 |
| Tester lượt ba | `db4299ae` | 36 đạt, 1 lỗi / 37; thêm 54 / 54 câu gõ được hiểu đúng |
| Lượt kiểm tự động trọn bộ của máy chủ (`make verify`), giữ thời gian chờ CSDL như khi chạy thật | `30694d81` | 515 ca đơn vị (1 bỏ qua) và 497 ca tích hợp, 0 lỗi |
| Ca trên màn hình `tests/s2e4` | `30694d81` | 183 đạt, 0 trượt; 1 ca (AC-SOL-S2-04, trình duyệt WebKit) quá giờ chờ ở lần đầu, chạy lại thì đạt. Lượt trước đó hỏng cả 99 ca màn vì máy thiếu trình duyệt kiểm thử, đã cài rồi chạy lại |

- Ca lỗi ở lượt ba (TC-CAU-67) mức thấp: xoá thẻ toạ độ xong, màn hỏi đại lượng trước rồi mới hiện nút tạo. Phiên điều phối nhận là bộ ca viết sai; số gốc giữ 36 / 37.
- Sau lượt ba còn một đợt sửa nhỏ về cách đọc câu gõ (R-27 đến R-31, `30694d81`). Đợt này kiểm bằng ca tự động (133 / 133 câu gõ trong bảng); Tester chưa chạy tay lại và Tech Lead chưa soát lại.
- Tech Lead soát mã năm lượt, tổng 31 lỗi (1 chặn, 1 cao, 15 vừa, 14 thấp); đều đã có bản sửa. 26 lỗi đã được soát lại là đóng (R-14 chỉ sửa ở luồng mới; luồng cũ đang bật cố ý giữ nguyên); 5 lỗi R-27 đến R-31 sửa ở `30694d81`, chưa ai soát lại.

**Còn nợ, đều mức thấp:** tải lại trang lúc AI đang soạn thì mất chữ chờ; thẻ tên dài làm biểu tượng bút rơi xuống dòng riêng; sau tin chứng minh mà chỉ gõ tên đại lượng ("góc giữa SC và đáy"), hoặc gõ "tính chiều dài", "tìm điểm" thì vẫn ra tự luận; gõ không dấu "thuc te" chưa được nhận; một câu trợ lý cũ có thể còn sót khi đề mới đã thay đề cũ; phiên chỉ có hình và yêu cầu chứng minh, không có câu hỏi, có thể ra "chứng minh thể tích".

**Độ phủ dạng so với kho** (đếm bằng script trên CSDL dev, 30/12/2026; mã trong 160 phiếu đo = 100 phiếu chặng 1 và 60 phiếu T3):
- 3.170 / 3.650 bài trong kho (87 %) chỉ gồm những mã hình, đáy, quan hệ, câu hỏi đã có mặt trong bộ đo. Nghĩa là từng mã đã được thử ít nhất một lần, không phải mọi cách ghép đều đã đo. Ở T3, 55 / 60 phiếu là cách ghép chưa gặp ở bộ cũ.
- Mã có trong kho mà chưa đo: hình nón, trụ, cầu; hình ghép; mặt cầu ngoại tiếp và nội tiếp; tỉ số thể tích; diện tích xung quanh; đồng quy; quan hệ `Q.XIEN`; ba mã Oxyz hiếm.
- Câu tự luận (891 bài trong kho) không có phiếu nào trong bộ đo.

## Bảng tiêu chí

### Bản lệnh cuối (chép nguyên văn từ kế hoạch, mục B9.12)

| Tiêu chí đã chốt trước khi đo | Kết quả | |
|---|---|---|
| F1. Chữ lệnh soạn và lệnh chấm đóng băng theo mã băm. Ứng viên: `soan_cau.v1.03` và `cham_cau.v1.01`, cả hai giữ nguyên chữ (sửa lúc 29/12/2026 15:01, trước khi đo: không làm `cham_cau.v1.02` trong lượt này, để bộ lệnh được đo đúng là bộ đã chốt; việc làm rõ bốn loại nhãn mập mờ để sau). Chỉ đổi chữ nếu bản thiết kế phần app chỉ ra chỗ bắt buộc. | `soan_cau.v1.03`, `cham_cau.v1.01`; mã băm của bốn tệp trùng hằng trong app và trùng lượt đo T3 | ✅ |
| F2. Chính bản đóng băng đó được đo MỘT lần qua API thật trên bộ thử mới T3 và đạt ngưỡng. | Đúng khuôn 60 (cần 57), đúng dạng 58 (cần 54), đạt trọn 56 (cần 48), QC 0 câu sai đáp án, 33 / 33 câu trắc nghiệm đúng chữ. Lệnh soạn đo qua API (Sonnet); lệnh giải lại ở lượt này do Opus chạy bằng agent, đúng cách chấm đã ghi trước. Sonnet giải lại qua API mới đo ở chặng 1, trên câu của lệnh v1.02 (khớp Opus 60 / 60) | ✅ |
| F3. Luồng "Tạo mới với AI" của app chạy đúng bộ lệnh đó kèm bốn cổng app chặn được (đúng khuôn, máy tính lại, giải độc lập, dò trùng); | Tệp lệnh được đóng vào app lúc build, máy chủ kiểm mã băm khi khởi động; mỗi cổng đều có ca kiểm. "Chặn được" ở đây: cổng khuôn không cho ra đề, ba cổng còn lại gắn "Cần xem lại" (mục 15) | ✅ |
| `make verify` xanh; | 515 ca đơn vị (1 bỏ qua) và 497 ca tích hợp, 0 lỗi, trên bản mã cuối `30694d81` | ✅ |
| có lượt thử khói qua app bằng AI thật. | 4 câu trắc nghiệm và trả lời ngắn, 4 / 4 đạt (mục 15) | ✅ |
| (Điều kiện tiền của B9.12, không thuộc F1 đến F3) Tiền API không quá 8 USD | 7,7037 USD | ✅ |

### Chặng 1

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
| Lệnh chốt có tệp, phiên bản, mã băm | `LENH-CHOT.md` | ✅ |
| Bản chốt v1.03 được đo trên 60 phiếu thử | Chặng 1 chưa đo; chặng 2 đã đo v1.03 trên bộ thử mới T3 (F2 ở trên) | ❌ ở chặng 1, ✅ ở chặng 2 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 14:10 | Bản đầu, sau lượt thử thật và vòng 3 | (Delivery Lead) Jarvis Main |
| v1.01 | 29/12/2026 14:23 | Sửa 13 chỗ QC Alice soát ra (`runs/SOAT-BAO-CAO.md`): nói rõ v1.03 được giữ theo luật riêng dù 37 thấp hơn 39; người soạn và người chấm cùng hãng; 5 trong 27 câu không có phép tính của máy là câu ra số; mốc 0,06 USD và 25 giây chỉ đạt ở mức trung bình; cách chọn 19 cặp; chi phí chặng 2 theo kế hoạch; cách đo thêm không dùng lại tập thử; con số 125 câu; bộ luật gắn sai 5 câu. Thêm ba giới hạn kế hoạch dặn phải nêu (bài mốc công khai, bộ mốc chưa phủ hết, lệnh chấm v1.01 hơn rất ít), hai số phải báo riêng (đúng nhóm, độ giống từ 0,5) và mục 13 | (Delivery Lead) Jarvis Main |
| v1.02 | 30/12/2026 00:12 | Thêm chặng 2: phép đo cuối T3 (mục 14), bộ lệnh trong app (mục 15), bảng tiêu chí F1 đến F3; viết lại mục 1, 8, 11; đổi mọi khoản tiền sang USD | (Delivery Lead) Jarvis Main |
