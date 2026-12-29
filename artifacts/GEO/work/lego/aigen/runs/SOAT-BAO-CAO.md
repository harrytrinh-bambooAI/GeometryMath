# Soát độc lập REPORT-AI-GEN.md v1.00
Phiên bản: v1.00 · 29/12/2026 14:18 · (QC) Alice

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 14:18 | Bản soát đầu | (QC) Alice |
