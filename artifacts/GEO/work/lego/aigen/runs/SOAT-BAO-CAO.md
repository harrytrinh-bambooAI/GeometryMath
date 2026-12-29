# Soát độc lập REPORT-AI-GEN.md và LENH-CHOT.md
Phiên bản: v1.01 · 29/12/2026 23:58 · (QC) Alice

Tệp có hai phần: lượt soát v1.00 (ngay dưới đây, giữ nguyên) và lượt soát v1.02 (mục "Soát REPORT-AI-GEN v1.02 và LENH-CHOT v1.03").

## Soát REPORT-AI-GEN v1.00

Kết quả: 1 chỗ nặng, 6 chỗ vừa, 6 chỗ nhẹ. Các bảng số chính (mục 3, 5, 6, 7, 8) khớp tệp điểm và sổ tiền; lỗi nằm ở câu chữ quanh số.

| Mục | Câu hoặc số trong báo cáo | Nguồn nói gì (kèm tên tệp hoặc lệnh) | Loại | Mức |
|---|---|---|---|---|
| 7, 9, Bảng tiêu chí | Mục 9: "Ba chỗ làm khác điều đã ghi trước". Bảng tiêu chí: "Chỉnh lệnh tối đa 3 vòng, luật giữ ghi trước khi đo ✅". Cả báo cáo không nhắc luật "số đạt trọn phải tăng" | PLAN B9.10: "một bản sửa chỉ được giữ khi số câu đạt trọn trên 40 bài chỉnh tăng". Bản chốt v1.03 đạt 37 / 40, thấp hơn v1.02 (39 / 40), và được giữ theo luật mới ghi lúc 13:42. LENH-CHOT.md mục "Luật đã áp": "Luật 'số đạt trọn phải tăng' không áp cho vòng 3". DECISIONS.md dòng 29/12 13:42 còn ghi "nói rõ điều đó trong báo cáo". Đây là chỗ làm khác thứ tư và báo cáo lệch LENH-CHOT | không khớp trong báo cáo (so với PLAN, LENH-CHOT) | nặng |
| 4 | "27 câu này là câu lý thuyết và quan hệ" | score.t-cham-opus-sonnet.json (c3 = null) và runs/t-do2-sonnet/out: trong 27 câu có câu tính số: B009 (thể tích khối bị cắt), B045 (tỉ số độ dài), B080 (diện tích thiết diện lớn nhất), B096 (cực trị Oxyz), B046. Liệt kê của báo cáo chỉ được 22 câu (G04, G07, G06, G09). Chỗ máy không kiểm được rộng hơn câu lý thuyết | sai số / nói quá | vừa |
| 6 | Agent Sonnet trên 20 phiếu chỉnh: "lệnh một đoạn 10 / 20 (16 / 20 nếu sửa hộ trường đơn vị), lệnh chốt 19 / 20" | 19 / 20 là vòng 2 (v1.02), đã được chỉnh trên chính 40 phiếu chứa 20 phiếu này. Cùng vòng 1 với lệnh một đoạn (v1.01, r1-do2-dev / r1-cham-opus-dev) trên đúng 20 phiếu đó chỉ đạt 16 / 20, bằng lệnh một đoạn đã sửa hộ (r1-do2-p0n-dev). Vòng 3 (v1.03, API): 18 / 20. Báo cáo không nói phép so này lệch | nói quá | vừa |
| 8 | "Mốc đề ra ở kế hoạch là không quá 6 xu và 25 giây mỗi câu: đạt khi gọi dồn" | PLAN mục B7: "Mỗi đề không quá 6 xu Mỹ và 25 giây". Ghép usage.jsonl của t-do2-sonnet và t-cham-sonnet-sonnet theo từng phiếu (ngay khi gọi dồn): 22 / 60 câu quá 25 giây (lâu nhất 55,7 giây), 12 / 60 câu quá 6 xu. Chỉ trung bình (23,9 giây; 4,42 xu) đạt | nói quá | vừa |
| 1, 4, 5, 9 | "ba lớp kiểm không nhìn nhau"; đề xuất Sonnet 5.6 cho cả hai vai; mục Giới hạn không nhắc người soạn và người chấm cùng model | PLAN B9.9: "Người chấm và người soạn cùng một hãng model nên vẫn có thể sai cùng kiểu". Opus và Sonnet cùng hãng, và Sonnet giải lại câu của chính model mình. "Sonnet khớp Opus 60 / 60" đo trên tập không tìm thấy câu sai, nên chưa cho biết khả năng bắt lỗi (chỉ có 1 ca B054, là câu do Haiku soạn) | thiếu căn cứ / nói quá | vừa |
| 11 | "Nếu anh muốn con số chắc hơn...: chạy v1.03 trên 60 phiếu thử" (thẻ H-22 cũng đề xuất) | LENH-CHOT.md: "Tập thử chỉ dùng một lần, cho soan_cau.v1.02". DECISIONS.md 29/12 14:00: "không chạy lại tập thử để khỏi dùng tập thử hai lần". Báo cáo đề xuất đúng việc đó mà không nói số thu được sẽ là lần dùng thứ hai | không khớp (với LENH-CHOT) | vừa |
| 11 | Đưa vào app: "Kế hoạch ước 1 đến 2 ngày của đội" | PLAN bảng B7, chặng 2 (1–2 ngày) ghi cùng dòng: chi phí "10–15 USD mỗi vòng đo, dự trù 3 vòng". Báo cáo bỏ phần tiền. Chủ sản phẩm quyết H-22 sẽ không thấy khoản này (thẻ H-22 chỉ ghi khoảng 2 USD bấm thử) | thiếu căn cứ (trích thiếu) | vừa |
| 4 | "muốn nói 'dưới 3 %' phải đọc khoảng 100 câu" | Cùng công thức Wilson 95 % báo cáo đang dùng: 0 / 100 cho cận trên 3,7 %; cần khoảng 125 câu. Số 100 là theo quy tắc "ba chia n" | không khớp trong báo cáo | nhẹ |
| 4 | Lỗi QC ghi lại: B073 chỉ nêu "lời giải vụn (14 bước)" | runs/t-qc30/B073.json còn ghi: toạ độ khai đã cộng sẵn hợp lực nên máy chỉ kiểm độ dài, không kiểm bước cộng lực. Câu này vẫn được đếm là "máy tính lại mọi ý" | thiếu (bỏ sót giới hạn) | nhẹ |
| 6 | "QC Tiara đọc mù 19 cặp câu" | Không nêu cách chọn 19 cặp. Trong 19 phiếu đó lệnh chốt đạt trọn 18, lệnh một đoạn đạt trọn 12 và đúng khuôn 19 / 19 (cả tập: 46 và 23 trên 60), tức không phải mẫu đại diện | chưa kiểm được (cách chọn) | nhẹ |
| 9, 10 | "bộ luật này đoán nhầm ở 3 / 60 câu thử" | B009: máy gắn Q.XIEN, ba người chấm gắn Q.CB-BANG (runs/t-cham-*/out/B009.json). Câu trượt là đúng nhưng nhãn máy vẫn nhầm; nếu tính thì là 4 / 60 | không khớp | nhẹ |
| 10 | "171 câu trả lời ngắn có đáp án thập phân, trong đó 31 câu đề không có chữ làm tròn", đặt dưới tiêu đề "Đề trong kho thiếu chữ" | Câu truy vấn ở .claude/inbox.md dòng 607 đếm mọi đáp án thập phân, gồm cả đáp án đúng tuyệt đối (ví dụ 0,5) không cần làm tròn. 31 là số cần rà, chưa phải số đề thiếu chữ | nói quá | nhẹ |
| 8 | "9 lượt giao sau cùng dùng 1,02 triệu token (số hệ thống báo)... ước thêm khoảng 2 triệu" | Đã tìm ở DECISIONS.md, progress/, METRICS.md, inbox.md, queue.md: không có nguồn | chưa kiểm được | nhẹ |

## Chưa kiểm được (không coi là đúng)
- 1,02 triệu token và ước 2 triệu token (mục 8).
- 31 / 171 câu trong kho: chỉ thấy bản ghi kết quả ở .claude/inbox.md; không truy vấn CSDL.
- "Cả ba người chấm cùng nêu" bốn loại nhãn mập mờ (mục 10): không thấy tệp ghi chú của ba người chấm.
- "tôi đã mở tệp kiểm lại" B019, B023 (mục 5): lỗi có trong runs/t-cap-mu/danh-gia.jsonl; việc mở lại không có dấu vết.
- "Không câu AI soạn nào được nạp vào kho" (mục 9): không truy vấn CSDL.

## Mục không thấy lỗi hoặc phần còn lại đã khớp
- Mục 1: số 5,66, 33/39/37, 26/31, 53/60, 78–94 %, 4,4 xu, 24 giây khớp (trừ dòng "ba lớp kiểm" ở bảng).
- Mục 2: đã đối chiếu sáu cổng và cách đo với PLAN B9.10, khớp.
- Mục 3: hai bảng cổng, bảng nhóm (cộng = 53), loại câu (31 / 18 / 11), 7 câu trượt khớp score.t-cham-opus-sonnet.json: không thấy lỗi.
- Mục 4: 30 / 30, 29 / 4 / 27, B054 khớp.
- Mục 5: ba bảng và các số Haiku (B021, 3 lượt cạn token) khớp: không thấy lỗi ngoài điểm cùng model.
- Mục 6: bảng lệnh, 19 cặp (16/3, 11/0, 10/2, 5/2), 24/35, 15.500 và 1.455 ký tự khớp.
- Mục 7: bảng luật giữ, chữ đáp án, bảng vòng, v1.03 khác v1.02 đúng hai dòng: khớp.
- Mục 8: bảng tiền cộng đúng 5,66 USD / 540 lượt; giá gọi lẻ tính lại từ token khớp; 88 và 190 USD khớp.
- Mục 12: mã băm trong LENH-CHOT khớp tệp; câu mẫu B075 khớp out/B075.json (6 bước, đáp án D).
- Bảng tiêu chí: các số khớp (trừ dòng luật giữ nêu ở trên).

## Soát REPORT-AI-GEN v1.02 và LENH-CHOT v1.03
Thẻ K-GEOSOL260. Soát hai bản nháp trước khi commit, đối chiếu mã app ở `30694d81` (mã app không đổi tới HEAD `5c84e068`). Ba chỗ `@VERIFY@`, `@VERIFYSO@`, `@E2E@` chưa soát. Chỉ báo lỗi, không sửa nháp.

Kết quả: 1 nặng, 6 vừa, 9 nhẹ. Các con số tiền, số lượt gọi và số T3 đều tính lại khớp; lỗi nằm ở câu mô tả cổng của app, ở phạm vi của phép đo và ở mã bản của một câu thử.

Viết tắt: `CauService` = `LegoCauService.java`, cùng thư mục với `CauKhuon.java`, `CauMay.java`, `CauPhieu.java`, `LegoBrief.java`.

### Bảng lỗi
| Số | Vị trí trong nháp | Chữ sai | Chữ đúng đề nghị | Bằng chứng | Mức |
|---|---|---|---|---|---|
| 1 | Báo cáo mục 15, bảng cổng, dòng "Đúng khuôn, đúng phiếu" | "thiếu phần, sai dạng, sai đáy hoặc hình" | "thiếu phần; sai loại câu, lớp hoặc số ý; sai hình hoặc đáy nếu app đọc ra được từ chữ đề. App KHÔNG chặn câu lệch quan hệ (ví dụ thầy cô không chọn quan hệ vuông góc mà AI ra hình đều) hay câu hỏi khác điều đã chọn." Thêm ý này vào "Điều chưa chắc" ở mục 1 | `CauKhuon.kiemApp` chỉ so loại câu, lớp, số ý. `LegoBrief.mismatch` chỉ so H và D. `CauService.nhan` thấy câu hỏi khác phiếu thì chỉ ghi nhật ký. Cổng "Đúng dạng" của phép đo có gồm quan hệ và câu hỏi, nên chữ "sai dạng" làm người đọc tưởng app cũng chặn. Câu lệch phiếu thật kiểu này có xảy ra: C020 (T3), B009 và B055 (tập thử cũ) | Nặng |
| 2 | Báo cáo mục 1 dòng "Trong app"; bảng tiêu chí F3 "bốn cổng đều có ca kiểm chặn được" | "có bốn cổng chặn" | "có bốn cổng kiểm. Câu hỏng khuôn, sai hình hoặc đáy hai lần thì không ra đề. Câu máy tính lệch, AI giải lại lệch hoặc trùng kho thì được soạn lại một lần; vẫn không qua thì câu VẪN hiện cho thầy cô, kèm nhãn Cần xem lại" | `CauService.ketQua` trả câu với `ok = false`. `LegoCauIT`: `cau:sai-may`, `cau:lech`, `cau:trung` đều ra nháp trạng thái `review` | Vừa |
| 3 | Báo cáo mục 14 dòng "Máy tính lại 27 / 27"; mục 1 không nhắc; mục 4 "máy tính lại được mọi ý ở 29 câu" | 27 / 27, đọc như 27 đáp án đã được máy xác nhận | "27 / 27, trong đó 20 câu máy so được với đáp án (9 trắc nghiệm, 11 trả lời ngắn). 7 câu đúng / sai máy chỉ kiểm số liệu AI khai, không kiểm từng mệnh đề. Vậy 40 / 60 câu có đáp án chỉ dựa vào AI giải lại." Đưa câu cuối vào "Điều chưa chắc" ở mục 1. Mục 4 thêm: 9 trong 33 câu có phép tính là câu đúng / sai, cũng chỉ kiểm số liệu | `t3-do2-sonnet/score.json`: C001, C002, C013, C014, C015, C049, C050 ghi "không so được đáp án" ở mọi mục hỏi. `CauMay.kiem`: loại `DS` không so đáp án. App tự nói điều này ở dòng "Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề." | Vừa |
| 4 | Báo cáo mục 1 "qua API thật, đúng bản chốt"; bảng tiêu chí F2 ghi ✅ không kèm ghi chú | Đọc như cả hai lệnh đều đo qua API | "Lệnh soạn đo qua API thật (Sonnet). Lệnh giải lại ở lượt này do Opus chạy bằng agent, không qua API; app dùng Sonnet để giải lại. Sonnet giải lại qua API mới đo ở chặng 1, trên câu của lệnh v1.02 (khớp Opus 60 / 60)." ✅ giữ được theo cách chấm đã ghi trước ở B9.12, nhưng phải kèm ghi chú | `runs/t3-cham-opus/`; sổ không có lượt chấm T3 nào (chỉ 60 lượt `t3-do2-sonnet`); mục 14 của nháp có nói, mục 1 và F2 không nói | Vừa |
| 5 | Báo cáo mục 15, dưới bảng AI thật | "C004 chạy trên bản `ebff095b`" | "C004 chạy trên bản `ba5802ff`, trước hai đợt sửa B và C" | Sổ ghi C004 lúc 21:41:30; `ebff095b` commit lúc 22:29. Tệp quyết định dòng 29/12 21:41 ghi C004 ngay sau khi nhận `ba5802ff` | Vừa |
| 6 | Báo cáo mục 1 và mục 15 (thiếu) | Không nói số liệu thầy cô gõ tay không tới được AI soạn | "Số liệu thầy cô gõ tay (ví dụ SA = a√3/2) chưa được dùng khi tạo mới; chữ gõ chỉ dùng để nhận điều kiện, loại câu, mức độ và bối cảnh thực tế. App có báo, thầy cô phải tự sửa đề." | `CauPhieu.lap`, `tinSoan`: phiếu chỉ gồm mã, không có chữ gõ. Thẻ H-24 điều (2) đã ghi; báo cáo là chỗ chủ sản phẩm đọc để quyết H-23 thì không có | Vừa |
| 7 | Báo cáo mục 1 dòng "Đáp án" | "QC tự dựng lại bài bằng công cụ tính ở 30 câu" | "Hai agent QC (AI Opus) có công cụ tính dựng lại 30 câu: 30 / 30 đúng. Chưa có giáo viên nào đọc các câu này." | Mục 14 ghi "hai QC model Opus"; mục 1 không ghi, người đọc dễ hiểu là người thật | Vừa |
| 8 | Báo cáo mục 15, bảng cổng, dòng "Dò trùng" và "AI giải độc lập" | "soạn lại hoặc báo trùng"; "soạn lại hoặc gắn" | "soạn lại một lần; vẫn trùng thì gắn Cần xem lại và nêu mã bài trùng"; "soạn lại một lần; vẫn lệch thì gắn Cần xem lại". Thêm: không gọi được AI giải lại cũng gắn Cần xem lại; câu không có phép tính thì bỏ qua cổng máy, app có nói; còn dưới 50 giây thì không soạn lại | `CauService.soan`, `ketQua`; ca `cau:trung`, `cau:cham-loi` trong `LegoCauIT` | Nhẹ |
| 9 | Báo cáo mục 1 dòng "Tiền" | "324 câu soạn qua API (320 câu trong các lượt đo, 4 câu qua app) cùng mọi lượt chấm" | "324 phiếu soạn qua API (320 trong các lượt đo, 4 qua app), 1 câu thử khói, các lượt giải bài mốc và các lượt chấm qua API". Lượt chấm của Opus là agent, không nằm trong tiền này | Sổ: 60 + 60 + 60 + 40 + 40 + 60 = 320, thêm `smoke-do2-haiku` 1 câu; B021 của Haiku không ra câu | Nhẹ |
| 10 | Báo cáo mục 1 "0,0295 đến 0,0912 USD mỗi câu"; mục 15 dòng C010 | 0,0295 là chưa tính tin gõ của chính câu đó | "0,0345 đến 0,0912 USD (khoảng 900 đến 2.400 đồng), đã gồm tin gõ"; hoặc giữ 0,0295 và ghi "chưa gồm 0,0147 USD của tin gõ, cả câu là 0,0442" | `real-C010.json`: `usd` 0,044244 = 0,014743 + 0,020131 + 0,00937 | Nhẹ |
| 11 | Báo cáo mục 1 và mục 14 "khoảng 10 %"; mục 4 "dưới khoảng 11 %" | Cùng 30 / 30 mà hai số | Dùng một số: 11 % | Wilson 95 % cho 30 / 30: cận trên của tỉ lệ sai là 11,4 %; khoảng 84 đến 97 % của nháp cũng theo cách này | Nhẹ |
| 12 | Báo cáo mục 1 gạch đầu dòng thứ tư | "Chưa đo chất lượng … bài toạ độ trong app" | "App chưa cho tạo mới bài toạ độ. 12 / 60 phiếu T3 là bài toạ độ và cả 12 đều đạt; trên 48 phiếu thuộc loại app cho tạo thì đạt 44 (92 %)." | `PHIEU-T3.jsonl` C049 đến C060; bốn câu trượt là C013, C020, C042, C044 | Nhẹ |
| 13 | Báo cáo mục 15 "đều đã có bản sửa" | 31 lỗi, không phân biệt mức chắc | "26 lỗi đã được Tech Lead soát lại là đóng (R-14 chỉ sửa ở luồng mới; luồng cũ đang bật cố ý giữ nguyên); 5 lỗi R-27 đến R-31 đã sửa ở `30694d81`, chưa ai soát lại" | REVIEW-CHANG-2 mục 3.1, 4.1, 5.1; diff `30694d81` có đủ chỗ sửa cho R-27 đến R-31 | Nhẹ |
| 14 | Bảng tiêu chí F3; LENH-CHOT mục "Trong app" | "App nạp thẳng tệp lệnh" | "Tệp lệnh được đóng vào app lúc build; máy chủ kiểm mã băm khi khởi động, lệch thì không chạy". Sửa tệp trong thư mục mà không build lại thì app không đổi | `app/server/pom.xml` khối K-GEOSOL220; `CauLenh.verified` | Nhẹ |
| 15 | LENH-CHOT mục "Cách gọi (đúng như lượt đo)" | "gọi lại đúng một lần"; lệnh dựng tin không có `--bo` | Thêm: "Riêng T3: không gọi lại (0 lượt cần gọi lại), và thêm `--bo t3` khi dựng tin". Thêm trần cả lần bấm trong app là 150 giây | PLAN B9.12 "không gọi lại"; `build_lenh.py` tham số `--bo`; `application.yml` `create-limit-ms` 150000 | Nhẹ |
| 16 | Báo cáo mục 15 và bảng tiêu chí | (a) Dòng "Tiền API không quá 8 USD" nằm dưới tiêu đề "chép nguyên văn"; (b) không nói loại câu nào chưa thử bằng AI thật; (c) `cu`, `make verify`, "phiên điều phối", "trần thời gian của sản phẩm" không giải nghĩa | (a) Ghi "điều kiện tiền của B9.12, không thuộc F1 đến F3"; (b) "chưa thử câu đúng / sai và tự luận bằng AI thật qua app"; (c) giải nghĩa ngắn ở lần đầu | PLAN B9.12; bốn tệp `real-*.json`: 3 trắc nghiệm, 1 trả lời ngắn | Nhẹ |

### Đã soát và đúng
- **Tiền.** Sổ 609 dòng, tổng 7,703742 USD; chặng 1 là 540 lượt, 5,66 USD; T3 60 lượt, 1,7825; qua app 9 lượt, 0,2579. Bảy lượt Haiku 0,62. Các số đổi từ xu sang USD ở mục 5, 8 khớp. Quy đổi 26.000 đồng: 0,0295 là 767 đồng, 0,0912 là 2.371 đồng.
- **T3, tiền và giờ.** Trung bình 0,0297, trung vị 0,0264, lớn nhất 0,0874, 4 câu trên 0,06; 18,1 giây, trung vị 15,8, lớn nhất 61,9, 13 câu trên 25 giây; cả 60 lượt kết thúc trọn ở lần gọi đầu.
- **T3, số đo.** Sáu cổng thô và chính thức, theo nhóm, theo loại câu, bốn câu trượt, bảng phân xử năm câu; 0 / 60 trùng mã với bộ cũ; 32 / 60 và 55 / 60 tổ hợp mới; 33 / 33 đúng chữ và trọng tài thấy đúng một phương án; A 9, B 8, C 8, D 8; 1.770 cặp, cặp C038 và C041 trùng, cặp kế 0,245; QC 30 / 30, sáu ghi chú ở năm câu; khoảng 84 đến 97 %. Đầu ra thô commit 15:10, trước khi chấm.
- **Mã băm.** Tính lại bốn tệp (hai lệnh, hai khuôn): trùng LENH-CHOT, trùng hằng trong `CauLenh.java`; hai mã băm lệnh trùng `meta.json` của lượt soạn và lượt chấm T3. Số ký tự 15.863, 15.525, 13.574, 1.455 đúng.
- **"Tối đa hai lượt soạn và hai lượt giải lại": đúng với mã** (`CauService`: vòng `lan <= 2`, `MAX_CHAM = 2`). Lỗi mạng, 429, 5xx được gửi lại tối đa hai lần bên trong một lượt. Hạn 90 giây mỗi lần gọi, model, mức suy nghĩ, trần 16.000 token, không stream: đúng.
- **"Có kiểm mã băm": đúng**, lệch thì máy chủ từ chối khởi động. Công tắc mặc định `cu`: đúng.
- **Tự giải lại bốn câu từ chữ đề:** C004 V = 3√15a³/2 (B); C005 V = 2√3a³ (C); C006 60° (B); C010 tỉ số 2. Cả bốn đúng.
- **Soát mã:** 31 lỗi gồm 1 chặn, 1 cao, 15 vừa, 14 thấp, năm lượt: đúng. **Tester:** 23 / 2 / 5 trên 30, 40 / 40, 36 / 1 trên 37, 54 / 54 câu gõ: đúng.
- **F1, F2, F3** chép đúng chữ của kế hoạch; F1 lược phần nêu ứng viên và điều kiện đổi chữ, F3 tách thành ba dòng, không bớt ý phải kiểm.

### Chưa kiểm được
- `make verify` và ca màn hình `tests/s2e4`: đang chạy, để trống trong nháp.
- "133 / 133 câu gõ": chỉ thấy trong tệp tiến độ của Dev BE, không chạy ca kiểm.
- Bản mã đúng lúc chạy C004 suy từ giờ và tệp quyết định; `real-C004.json` không ghi mã commit.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 29/12/2026 23:58 | Thêm phần soát REPORT-AI-GEN v1.02 và LENH-CHOT v1.03 (K-GEOSOL260): 1 nặng, 6 vừa, 9 nhẹ. Phần soát v1.00 giữ nguyên | (QC) Alice |
| v1.00 | 29/12/2026 14:18 | Bản soát đầu | (QC) Alice |
