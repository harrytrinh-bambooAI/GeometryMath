# SOL-ALL · Cách xử lý bài ngoại lệ của kho lời giải (quyết định PO)
Phiên bản: v1.00 · 2026-12-28 · (PO) Mia · thẻ K-GEOSOL22 · mọi quyết định là TẠM

- Nối tiếp PO-86…PO-91 (`SOL-PROVENANCE-PO.md`), không đổi các quyết định đó.
- Căn cứ: REVIEW-AI1, REVIEW-AI2, REVIEW-SOL2 mục C, REVIEW-SOL3, REVIEW-SOL4 và trường `flag` / `note` trong `solutions/`. PO không giải lại bài.

## 0. Luật chung cho cả sáu nhóm
- Học sinh: không thêm màn hay chặn mới. Học sinh chỉ thấy bài và lời giải thầy cô đã đưa vào đề và đã mở (luật hiện có).
- "Ẩn khỏi kho" = đội dữ liệu bỏ bài khỏi `final/` (bài chưa chốt không vào app). Dev cần kiểm: nạp lại có gỡ bài đã nạp và đề đã lưu có giữ bản cũ không.
- Chữ cảnh báo riêng từng bài: đội dữ liệu ghi trường tuỳ chọn `warning` trong dòng lời giải; Dev hiện nó trong phạm vi SOL-S2, thay dòng cờ chung của BR-S2-04. Khi chưa làm kịp thì hiện dòng cờ chung.
- Cách hiểu hoặc quy ước dùng để chốt đáp số phải nằm trong một bước hiển thị, không chỉ ở `note`.
- Người xác nhận cuối: giáo viên (báo theo PO-89, gỡ cảnh báo theo PO-90). Đội nội dung chỉ sửa kho khi có bằng chứng của QC.

## 1. Quyết định chung

| Mã | Nhóm | (a) Giáo viên / học sinh thấy | (b) Đáp án của hệ thống · chữ cảnh báo | (c) Lời giải, nhãn | (d) Xác nhận cuối | (e) Đội dữ liệu làm ngay | Tin cậy |
|---|---|---|---|---|---|---|---|
| **PO-92** | A · đáp án đề sai, QC đã tính lại bằng máy | Có / theo luật chung, chỉ sau khi đã vá đáp án | Đáp án đã tính lại. "Đáp án in trong tài liệu là X; tính lại ra Y. Thầy cô kiểm lại." | AI, "AI soạn" | Giáo viên; muốn lật lại thì báo "kết quả sai" | Vá `answer` ở kho (như cách vá `lop11-046`), giữ đáp án in ở `answer_printed`; giữ cờ `nghi-dap-an-nguon-sai`; ghi `warning` | vừa |
| **PO-93** | B · kho gõ lệch hoặc thiếu so với bản in | Chưa vá: ẩn khỏi kho với cả hai. Đã vá và soát: hiện bình thường | Đáp án theo bản in, khớp đúng số ý; không cảnh báo sau khi vá | Lời giải soạn trên đề gõ sai không được hiện; AI giải lại, "AI soạn" | Đội nội dung đối chiếu ảnh trang; QC soát | Ẩn, gõ lại đề + đáp án đúng ý, đổi sang dạng đúng/sai nếu bản in là đúng/sai, AI giải lại | cao |
| **PO-94** | C · đề mơ hồ hoặc tự mâu thuẫn ngay ở bản in | Có, kèm cảnh báo / chỉ khi thầy cô chủ động đưa vào đề | Giữ đáp án in, không sửa đề gốc; cảnh báo riêng từng bài | AI hoặc tài liệu, nhãn theo nguồn; có bước nêu cách hiểu đã chọn | Giáo viên quyết; báo "đề sai" nếu cần | Gắn cờ đúng loại, ghi `warning`, thêm bước nêu cách hiểu | vừa |
| **PO-95** | D · lời giải nguồn sai hoặc không trả lời câu hỏi | Có; lời giải lạc đề thì không hiện / theo luật chung | Giữ đáp án in cho tới khi QC tính bằng máy ra khác (khi đó theo PO-92) | Nguồn không trả lời câu hỏi = coi như không có lời giải, AI soạn thay (ngoại lệ của PO-88). Nguồn trả lời đúng câu nhưng nghi sai: giữ, kèm cảnh báo | Giáo viên; QC xác minh bằng máy | Theo từng id ở mục 2 | vừa |
| **PO-96** | E · nguồn chỉ giải một phần | Có / theo luật chung | Theo đề; ý chưa giải ghi "Tài liệu không giải ý này" (BR-S1-05) | Ý nguồn giải: "Từ tài liệu"; ý bù: "AI soạn" | Giáo viên | Đưa ý còn thiếu vào đợt AI kế tiếp; giữ cờ `nguon-giai-mot-phan` | cao |
| **PO-97** | F · AI đổi đáp án sau khi biết lệch | Có / theo nhóm C | Đáp án lần giải sau (đã ghi ở `final`); không nhắc "máy đã đổi đáp án" | AI, "AI soạn" | Giáo viên; bài luôn vào danh sách QC soát | Giữ `first_final`; bắt buộc có cờ và bước nêu cách hiểu | vừa |

## 2. Từng bài

| id | Nhóm | Quyết định | Việc đội dữ liệu | Chữ cảnh báo hiển thị |
|---|---|---|---|---|
| `thithu-2025-haugiang1-ds2` | A | PO-92: đáp án ĐĐSĐ (ý b Đúng) | Vá ý b, lưu đáp án in ĐSSĐ | "Ý b: tài liệu ghi Sai, tính lại ra Đúng. Thầy cô kiểm lại." |
| `t4-td4-ds2` | A | PO-92: SĐĐS | Vá ý d, lưu bản in SĐĐĐ | "Ý d: tài liệu ghi Đúng, tính lại ra Sai. Thầy cô kiểm lại." |
| `t4-td4-ds3` | A | PO-92: ĐĐĐS | Vá ý c, d, lưu bản in ĐĐSĐ | "Ý c, d: đáp án tài liệu khác kết quả tính lại. Thầy cô kiểm lại." |
| `t4-td4-tln3` | A | PO-92: 0,3 | Vá đáp án, lưu bản in 0,63 | "Tài liệu ghi 0,63; tính lại ra 0,3. Thầy cô kiểm lại." |
| `thithu3-83` | A | PO-92: D | Vá đáp án, lưu bản in C | "Tài liệu ghi C; tính lại ra D. Thầy cô kiểm lại." |
| `l11d4-58` | A | PO-92: D (2a) | Vá đáp án, lưu bản in B | "Tài liệu ghi B; tính lại ra D. Thầy cô kiểm lại." |
| `oxd3-3` | A | PO-92: SĐĐĐ | Vá ý a, lưu bản in ĐĐĐĐ; đổi sang dạng đúng/sai | "Ý a: tài liệu ghi Đúng, tính lại ra Sai. Thầy cô kiểm lại." |
| `thithu3-101` | B | PO-93: đề gõ x=1−t, bản in x=1+t; đáp án C đúng | Ẩn; vá đề; bỏ lời giải AI ra D; AI giải lại | không (sau khi vá) |
| `lop11-046` | B | PO-93: đã vá, hiện bình thường | Kiểm đề đã vá vào `final/`; giữ lời giải tài liệu | không |
| `oxd3-8` | B | PO-93: ý c bị cắt | Ẩn; gõ lại ý c; AI giải lại | không |
| `oxd3-13` | B | PO-93: thiếu ý d | Ẩn; bổ sung ý d; AI giải lại | không |
| `oxd3-28` | B | PO-93: phương trình bị cắt | Ẩn; gõ lại đề; AI giải lại | không |
| `oxd3-31` | B | PO-93: ý d bị cắt | Ẩn; gõ lại ý d; AI giải lại | không |
| `oxd3-51` | B | PO-93: ý d bị cắt | Ẩn; gõ lại ý d; AI giải lại | không |
| `oxd3-55` | B | PO-93: thiếu ý c, d; đáp án ý a sai | Ẩn; bổ sung đủ 4 ý; đáp án ý a theo QC (Sai); AI giải lại | không; nếu ý a vẫn khác bảng in thì theo PO-92 |
| `oxd3-57` | B | PO-93: thiếu ý c bản in, đáp án bị lệch ý | Ẩn; bổ sung ý, nối lại đáp án; AI giải lại, nêu quy ước "ranh giới tính là trong vùng phủ" thành bước | không |
| `thithu-2025-ninhbinh2-tln3` | C, F | PO-94: giữ đáp án in 6; không coi là đáp số duy nhất | Thêm bước nêu hai đường ngắn nhất và lý do chọn; bổ sung chứng minh còn ở `check.note` | "Đề không nói hướng bò: đáp số có thể là 6 hoặc 14." |
| `thithu3-84` | C, F | PO-94: giữ ĐSSĐ (hiểu "thời gian ngắn nhất") | Thêm bước nêu cách hiểu | "Ý d có hai cách hiểu: 83 giây hoặc 91 giây." |
| `thithu-2025-namdinhhk2-ds4` | C, F | PO-94: giữ ĐĐSS theo giá trị chính xác | Thêm bước nêu "đề không ghi xấp xỉ" | "Ý d: tính ra 2,977 phút; nếu coi là xấp xỉ 3 phút thì đáp án đổi." |
| `thithu-2025-phuyen-p2-phaniicau2` | C | PO-94: giữ ĐĐSS theo số đề cho | Thêm bước nêu đã lấy camera cao 7 m | "Đề tự mâu thuẫn: camera cao 7 m trên cột cao 4 m." |
| `official-2021-tn21-101-tn42` | C | PO-94: giữ D; chọn B cũng đúng | Đối chiếu ảnh trang để chắc không phải lỗi quét chữ (nếu là lỗi quét thì theo PO-93); gắn `de-mau-thuan` | "Phương án B và D giống nhau: chọn B hay D đều đúng." |
| `oxd5-28` | D | PO-95: giữ lời giải tài liệu kèm cảnh báo; học sinh chỉ thấy khi thầy cô mở | QC tính bằng máy (chưa ai xác nhận). Xác nhận sai thì gỡ lời giải nguồn, AI soạn thay | "Nghi lời giải trong tài liệu tính sai. Thầy cô kiểm lại." |
| `l11d5-33` | D | PO-95: không hiện lời giải nguồn; đáp án B giữ | Chuyển sang `NOSOL.jsonl` (lý do: không trả lời câu hỏi), đưa vào đợt AI | không |
| `l11d5-34` | D | PO-95: như `l11d5-33` | Như trên | không |
| `thithu-2025-thaibinh-ds1` | D | PO-95: giữ đáp án bảng khoá ĐĐSS, hiện lời giải tài liệu (ĐĐSĐ) và cả hai đáp án | QC tính ý d bằng máy rồi vá theo PO-92 hoặc sửa bước | "Bảng đáp án ghi ý d Sai, lời giải chi tiết ghi Đúng." |
| `thithu-2025-thaibinh-tln1` | D | PO-95: đáp án hệ thống 0,58 | Giữ nguyên kho; ghi `warning`; giữ nguyên văn lời giải | "Lời giải tài liệu ghi 0,57; √3/3 làm tròn đúng là 0,58." |
| `l11d4-15` | E | PO-96: hiện ý a, b, c từ tài liệu; ý d chờ AI | AI soạn ý d | "Tài liệu không giải ý này" (tại ý d, tới khi có bước AI) |
| `t4-td5-ds4` | F | PO-97: giữ ĐĐSS | Thêm bước nêu "M là điểm trên đường đi gần tâm nhất" | "Ý d: cách hiểu điểm M khác thì đáp án đổi." |

- `thithu-2025-namdinhhk2-ds4`, `thithu3-84`, `thithu-2025-ninhbinh2-tln3` thuộc cả F: áp PO-97 cùng với PO-94.
- Lô `oxyzd3` còn lại (QC đang rà 81 bài): bài nào mất ý, cắt chữ, số đáp án khác số ý thì áp PO-93 ngay, không cần hỏi lại.

## 3. Trả lời BA (PO-98)

| Câu | Trả lời | Lý do |
|---|---|---|
| Q1 đầu khối lặp trang | Giữ mặc định (đúng chữ PO-86) | thẻ này không đổi PO-86; lặp trang chỉ rườm, không sai. Đề xuất "… · lời giải ở trang N" để xét khi sửa PO-86 |
| Q2 nhắc "máy đã đổi đáp án" | Giữ mặc định: không hiện | cảnh báo theo cách hiểu (PO-94, PO-97) nói đúng điều thầy cô cần kiểm |
| Q3 duyệt G2, G3 | Duyệt cả hai | xem dưới |

| Giả định BA | PO | Lý do |
|---|---|---|
| G1 lời giải trộn thì nhãn cả bài là `ai` | Duyệt | phần AI không được mang danh đề gốc; thẻ từng bước vẫn đúng nguồn |
| G2 đích `all` (`khoi-sai`) và `s0` | Duyệt | chuỗi cũ không có bước; thiếu bước đầu cần địa chỉ |
| G3 rút báo không gỡ cảnh báo cả bài | Duyệt | đúng luật 26/12 07:45, chỉ có hai đường gỡ |

## 4. Điểm đưa chủ sản phẩm (PO đã chọn mặc định, không chặn)

| # | Câu hỏi bằng lời thường | Phương án | Mặc định đề xuất |
|---|---|---|---|
| 1 | Bài mà đáp án in trong tài liệu sai (máy tính lại ra khác): hệ thống lấy đáp án nào? | (a) đáp án tính lại, có ghi đáp án in · (b) giữ đáp án in, chỉ cảnh báo | (a): tránh chấm học sinh làm đúng thành sai |
| 2 | Đề thi thật bị mơ hồ hoặc tự mâu thuẫn: còn để trong kho? | (a) để, kèm cảnh báo, thầy cô chọn · (b) ẩn khỏi kho | (a) |
| 3 | Bài nhập thiếu ý hoặc bị cắt chữ: ẩn hay hiện kèm cảnh báo? | (a) ẩn tới khi gõ lại và soát · (b) hiện kèm cảnh báo | (a) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | PO-92…PO-98: sáu nhóm ngoại lệ, từng bài, trả lời Q1–Q3 và G1–G3 | (PO) Mia |
