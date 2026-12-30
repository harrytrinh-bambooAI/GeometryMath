# Kế hoạch đợt "tạo đề thi, đọc bài viết tay, chấm điểm"
Phiên bản: v1.03 · 2026-12-31 · (PO) Mia · thẻ K-GEOEX7 · nguồn: `HIEN-TRANG.md` v1.00, `M1-STORY.md` v1.03, lời anh giao 31/12

## 1. Trang cho anh Harry
**Mục tiêu.** Thầy cô lấy câu trong kho tạo đề, giao lớp; em làm bài; máy chấm trắc nghiệm, gợi ý điểm tự luận; thầy cô quyết điểm cuối. Máy không soạn câu mới.

| Bản mock (sau công tắc, mặc định tắt) | Anh bấm thử được |
|---|---|
| 1. Đề trắc nghiệm | Tạo đề, giao, em làm trên điện thoại, máy chấm, hai bên xem điểm. |
| 2. Tự luận chấm tay | Em chụp bài, thầy chấm, trả bài, phúc khảo. |
| 3. Máy đọc chữ viết | Ảnh bài viết thành chữ, chỗ không chắc tô vàng. |
| 4. Máy gợi ý điểm | Thầy chấm trước rồi so với máy. |
| 5. Một lớp thật | Đồng ý, xoá ảnh, số đo, nút tắt. |

**Bản 1 có:** thư viện 2.194 câu (không cần hình) và ngân hàng 1.696 câu; mất mạng không mất bài; điểm hiện sau hạn nộp 2 phút; đang làm bài thì phần khác của app tạm khoá; đáp án chỉ do AI thì thầy cô kiểm rồi mới duyệt đề.

**Bản 1 KHÔNG có:**
- Câu có hình, tự luận, chụp bài, AI đọc hay chấm, nhiều mã đề.
- Sửa hay gia hạn bài đã giao, chọn giờ công bố, rút công bố.
- Thầy cô sửa điểm: câu máy không chắc ghi "tạm tính" và giữ nguyên.
- Nút "Thay câu" cho câu thư viện: thầy cô bỏ câu ra rồi chọn câu khác. Câu của ngân hàng máy sinh vẫn thay bằng một nút như hiện nay.
- Xem thử như em thấy, tỉ lệ đúng từng câu.
- Dùng cho lớp thật hay người ngoài đội: chưa có công tắc riêng cho thư viện; khoá không ngăn được AI ngoài app hay tài khoản thứ hai.

**Cần anh** (chưa trả lời thì dùng mặc định, bản 1 và 2 không bị chặn):
1. Duyệt nội dung kế hoạch (thứ tự bản mock, quyết định tạm mục 5 và 8). Cần anh trả lời: "OK" hoặc chỗ muốn đổi. Mặc định: chưa làm mã.
2. Thu ảnh bài làm của học sinh, gửi AI ngoài Việt Nam? (H-31) Cần anh trả lời: Có / Chưa, ai xin phụ huynh đồng ý. Mặc định: Chưa.
3. Xin ít nhất 30 bài tự luận viết tay đã chấm (H-32). Cần anh trả lời: được không, bao giờ. Mặc định: đội tự chép 30 bài, chưa đủ để bật gợi ý điểm cho lớp.
4. Học sinh được xem nguyên văn đề sưu tầm không? (rộng hơn H-10) Cần anh trả lời: "được" hoặc "chỉ nội bộ". Mặc định: chỉ người trong đội.

## 2. Năm bản mock và cách kiểm

| Bản | Story | Xong khi (kiểm được) | Không làm ở bản này |
|---|---|---|---|
| M1 | A01–A03, B01–B04, D01, D02, E01, E02, F04 | E2E: tạo đề 3 loại câu từ mỗi kho → giao → 2 em làm → điểm đúng như tính tay | tự luận, ảnh, AI, nhiều mã, và 21 tiêu chí "Để sau" ở `M1-STORY.md` mục 9 |
| M2 | A04, A05, B05, B06, D03, D04, E03, E04 | E2E: đề có tự luận → chụp → chấm tay → trả → phúc khảo → điểm đổi có lịch sử | AI đọc, AI chấm, ảnh học sinh thật |
| M3 | C01–C04, F03 | Báo cáo đo trên ≥ 30 bài chép tay, có số đọc đúng theo bước và chi phí mỗi bài | gợi ý điểm |
| M4 | D05, D06, E05, F01 | Chạy song song trên bộ đo; báo cáo lệch điểm; cổng chặn bật khi chưa đạt | bật cho lớp thật |
| M5 | A06, F02, F05 | Ngưỡng mục 4 đạt trên bài thật, H-31 là "Có", một lớp làm trọn một đề | nhiều trường, phụ huynh |

## 3. Epic và user story
Tiêu chí ở mục này là sơ bộ cho cả đợt. Phạm vi bản 1 theo `M1-STORY.md` mục 9; 21 tiêu chí để sau chuyển vào bản 2.

Mã `US-DT-<epic><số>`. Cỡ S ≤ 1 ngày, M 2–3 ngày, L 4–6 ngày dev. Tiêu chí là sơ bộ, BA làm chi tiết. Viết tắt: `S/` = `app/server/src/main/java/vn/geo/server/`, `W/` = `app/web/src/features/`.

### Epic A — Tạo đề từ kho (không gọi AI soạn câu)
**US-DT-A01 · Lấy câu từ cả hai kho vào đề** · L · M1 · sau: —
- Là thầy cô, tôi muốn đưa câu của thư viện 3.650 và ngân hàng máy sinh vào đề, để ra đề từ câu thật chứ không chỉ câu sinh mẫu.
- Nghiệm thu: (1) chọn được nguồn: thư viện (lọc chuyên đề, dạng) hoặc ngân hàng (theo ma trận); (2) câu thư viện vào đề được chụp lại bản cố định, sửa kho sau không đổi đề đã duyệt; (3) đủ ba loại: một đáp án, đúng / sai 4 ý, trả lời ngắn (M1 chỉ câu không cần hình); (4) câu thư viện không có mức độ vẫn chọn được, ô mức ghi "chưa gắn"; (5) một câu không xuất hiện hai lần trong một mã.
- Có sẵn: `S/exam/` (bộ đề, lắp mã), `S/content/internal/lego/` (`LegoCauService`, `LegoIndex`); chưa có mã nối, chưa có API liệt kê / lọc thư viện cho đề.

**US-DT-A02 · Lập, xem, đổi câu, duyệt đề** · M · M1 · sau: A01
- Là thầy cô, tôi muốn đặt số câu và điểm từng phần rồi đổi câu chưa ưng, để đề đúng ý trước khi giao.
- Nghiệm thu: (1) đặt số câu, điểm, thời gian làm; tổng điểm 10; (2) thiếu câu cho một ô thì báo thiếu bao nhiêu, không lấy câu ngoài kho; (3) đổi từng câu cùng loại; (4) xem trước đúng như em thấy; (5) chỉ đề đã duyệt mới giao được; (6) câu đáp án chỉ do AI: thầy cô đánh dấu đã kiểm từng câu rồi mới duyệt được.
- Có sẵn: `W/s5e2/ExamFormPage.tsx`, `ExamSetPage.tsx`, `/api/exams*`, ma trận TN THPT (chỉ dùng cho ngân hàng, vì cần mức độ; thư viện chưa có đường lập đề).

**US-DT-A03 · Lọc câu không dùng được, gắn nhãn nguồn** · S · M1 · sau: A01
- Là thầy cô, tôi muốn đề không lẫn câu hỏng và biết phần nào do AI viết, để không phát câu sai cho lớp.
- Nghiệm thu: (1) M1 loại mọi câu cần hình, kể cả câu có tệp hình (app chưa phát hình) và câu đề nhắc "hình vẽ / hình bên", số bị loại hiện ra; phát hình làm ở M2, sau khi thẻ H-10 có trả lời; (2) câu đáp án lệch hoặc tài liệu tự mâu thuẫn bị loại; (3) câu hoặc lời giải AI có nhãn "AI soạn" ở màn duyệt và màn xem lời giải; (4) thầy cô thấy tên nguồn của từng câu.
- Có sẵn: cờ `has_figure`, nhãn `origin: ai`, `solutions/COMPARE.jsonl`, nhãn hai trục.

**US-DT-A04 · Nhiều mã đề** · M · M2 · sau: A02, B01
- Là thầy cô, tôi muốn phát nhiều mã cho một lớp, để em ngồi cạnh không chép nhau.
- Nghiệm thu: (1) chọn 1–8 mã; (2) hệ thống chia mã cho từng em, cố định khi mở lại; (3) mọi mã cùng cấu trúc điểm; (4) kết quả lớp gộp được giữa các mã; (5) tuỳ chọn "cùng câu, chỉ đảo thứ tự".
- Có sẵn: `S/exam/internal/domain/Assembler.java` (xáo phương án, tới 8 mã); API giao hiện chỉ nhận một mã.

**US-DT-A05 · Câu tự luận trong đề, thang điểm từng câu** · L · M2 · sau: A01
- Là thầy cô, tôi muốn mỗi câu tự luận có thang điểm theo bước, để chấm nhất quán và em biết mất điểm ở đâu.
- Nghiệm thu: (1) đề trộn được trắc nghiệm và tự luận; (2) mỗi câu tự luận có 1–10 tiêu chí, điểm bội 0,25, tổng bằng điểm câu; (3) thang nháp dựng từ các bước lời giải trong kho (chia bằng quy tắc, không gọi AI), thầy cô sửa và duyệt; (4) chưa duyệt thang thì không giao được; (5) đã giao thì bất biến, sửa tạo phiên bản mới.
- Có sẵn: rubric có phiên bản (`S/assessment/internal/rubric/`, `W/s5e4/rubric/`), nhưng hiện một thang cho cả bài.

**US-DT-A06 · Gắn mức độ cho câu thư viện** · M · M5 · sau: A01
- Là thầy cô, tôi muốn câu thư viện có mức nhận biết / thông hiểu / vận dụng, để lập đề theo ma trận thật.
- Nghiệm thu: (1) thầy cô gắn mức ngay khi duyệt đề; (2) mức đã gắn được lưu cho lần sau; (3) ma trận lọc được theo mức; (4) câu chưa gắn vẫn chọn tay được.
- Có sẵn: `level_label` (mới 11 câu), `LegoGrades`.

### Epic B — Giao đề và làm bài
**US-DT-B01 · Giao đề cho lớp** · M · M1 · sau: A02
- Là thầy cô, tôi muốn chọn đề đã duyệt, lớp, giờ mở, hạn nộp và thời gian làm, để em làm đúng lúc.
- Nghiệm thu: (1) màn giao chọn được bộ đề; (2) trước giờ mở em chỉ thấy tên bài; (3) đặt giờ công bố điểm và lời giải (mặc định: sau hạn nộp); (4) giao rồi không sửa được câu; (5) lớp đã lưu trữ không giao được.
- Có sẵn: `/api/v1/teacher/graded-assignments` (nhận `exam_set_id`), `W/s5e4/assign/`; thiếu chỗ chọn bộ đề, giờ mở, số phút; đang bắt buộc rubric và chế độ chấm, phải bỏ cho đề trắc nghiệm.

**US-DT-B02 · Em làm đề trên điện thoại / iPad** · L · M1 · sau: B01
- Là học sinh, tôi muốn đọc từng câu và chọn, điền đáp án trên app, để làm bài không cần giấy phần trắc nghiệm.
- Nghiệm thu: (1) thấy đủ chữ, công thức của từng câu (hình: từ M2); (2) một đáp án, đúng / sai từng ý, ô trả lời ngắn có phím √ và phân số; (3) nhảy giữa câu, thấy câu chưa làm; (4) bấm nộp có hỏi lại và nêu số câu bỏ trống; (5) một em một lượt làm.
- Có sẵn: `ChoiceService` và ô đáp số của bài luyện; `GradedAssignmentService.studentList()` hiện trả đề trống.

**US-DT-B03 · Giờ làm và mất mạng giữa chừng** · M · M1 · sau: B02
- Là học sinh, tôi muốn bài không mất khi rớt mạng hay tắt máy, để không phải làm lại.
- Nghiệm thu: (1) đồng hồ tính theo máy chủ, mở lại không được thêm giờ; (2) mỗi đáp án tự lưu, mất mạng thì giữ trên máy và gửi lại; (3) hết giờ tự nộp bản đã lưu; (4) bản tới muộn không quá 2 phút vẫn nhận, ghi "nộp muộn"; (5) mở trên máy thứ hai không tạo lượt mới.
- Có sẵn: gửi lại lũy đẳng của nộp ảnh (`W/s5e4/submit/draft.ts`).

**US-DT-B04 · Không lộ đáp án trước khi công bố** · M · M1 · sau: B02
- Là thầy cô, tôi muốn em không lấy được đáp án bằng bất kỳ đường nào trước giờ công bố, để điểm có nghĩa.
- Nghiệm thu: (1) dữ liệu gửi tới máy em không chứa đáp án, lời giải; (2) màn soạn đề, kho của thầy cô không mở cho học sinh; (3) em đang có lượt làm mở (đã bắt đầu, chưa nộp, chưa hết giờ) thì mọi lối AI / gợi ý / tự học trong app bị chặn (Q7); app không khớp chữ em tự gõ với câu trong đề; (4) công bố không sớm hơn hạn nộp cộng 2 phút; bài xuất và màn chiếu cũng theo giờ công bố.
- Có sẵn: khoá lời giải (PO-16, PO-22), `AnswerGuard`, KS-1…KS-5: chỉ phủ bài tập thường, không phủ câu trong đề.

**US-DT-B05 · Mở lại / nộp lại** · S · M2 · sau: B02, B06
- Là thầy cô, tôi muốn mở lại bài cho em gặp sự cố, để em không bị 0 điểm oan.
- Nghiệm thu: (1) thầy mở lại cho từng em, ghi lý do; (2) trắc nghiệm: em không tự nộp lại; (3) ảnh tự luận: nộp lại được trước hạn, bản sau thay bản trước, giữ lịch sử; (4) đã công bố đáp án thì bài nộp lại gắn nhãn "sau công bố".
- Có sẵn: nộp lại và nộp muộn của `W/s5e4/submit`.

**US-DT-B06 · Chụp bài tự luận theo câu** · L · M2 · sau: A05
- Là học sinh, tôi muốn chụp bài viết và chỉ rõ trang nào cho câu nào, để thầy chấm đúng chỗ.
- Nghiệm thu: (1) nhiều trang, kéo đổi thứ tự; (2) gắn trang cho câu, một trang gắn được nhiều câu; (3) ảnh mờ bị nhắc chụp lại; (4) câu chưa có ảnh được nêu trước khi nộp; (5) tối đa 10 trang, 8 MB mỗi trang, HEIC mở được trên iPhone thật; (6) nhắc không ghi họ tên lên bài.
- Có sẵn: `W/s5e4/submit/SubmitPage.tsx`, `SubmitRules.java`, kho ảnh mã hoá (`S/assessment/internal/storage/`); HEIC iPhone thật chưa kiểm.

### Epic C — Đọc chữ viết tay
**US-DT-C01 · Gửi ảnh đúng cách và đọc theo bước giải** · M · M3 · sau: B06
- Là thầy cô, tôi muốn bài viết được gõ lại theo từng bước, để đọc nhanh và chấm được.
- Nghiệm thu: (1) ảnh tới AI dưới dạng ảnh, có test khuôn gửi; (2) trả các bước kèm vùng ảnh, độ tin cậy; (3) chỉ đọc, không giải, không chấm, không sửa lỗi của em; (4) hết giờ hoặc lỗi thì chuyển chấm tay, ảnh gốc không đổi.
- Có sẵn: `OcrService`, `/api/v1/submissions/{id}/ocr`; phải sửa `AnthropicAiProvider` (chỉ tạo khối ảnh cho task `ocr`, `draft_ocr`), thêm prompt và khuôn trả cho `grade_ocr` và `grade`.

**US-DT-C02 · Ảnh mờ, nhiều trang, sai thứ tự, thiếu câu** · M · M3 · sau: C01
- Là thầy cô, tôi muốn máy nói rõ khi không đọc được hoặc ghép không chắc, để không chấm nhầm.
- Nghiệm thu: (1) đoạn chữ được gán cho câu, gán không chắc thì đánh dấu; (2) trang sai thứ tự vẫn gán đúng theo số câu em viết; (3) câu không tìm thấy ghi "không thấy bài làm", không tự cho 0; (4) ảnh mờ, nghiêng, mất góc thì máy từ chối và nêu lý do.

**US-DT-C03 · Sửa chỗ đọc không chắc** · S · M3 · sau: C01
- Là thầy cô, tôi muốn chỗ chưa chắc được tô và sửa tại chỗ, để gợi ý điểm dựa trên bản đúng.
- Nghiệm thu: (1) đoạn tin cậy dưới 0,6 tô vàng cạnh vùng ảnh; (2) sửa được, có lịch sử; (3) sửa xong yêu cầu chấm lại được; (4) em cũng xem được bản đọc nếu thầy cô bật, sửa của em không thay ảnh.
- Có sẵn: bản đọc chữ sửa được, ngưỡng QS5-20.

**US-DT-C04 · Bộ đo đọc chữ** · M · M3 · sau: C01
- Là PO, tôi muốn một lệnh đo độ đọc đúng trên bộ bài đã gõ tay đối chiếu, để biết có được đi tiếp không.
- Nghiệm thu: (1) ≥ 30 bài, có công thức, hình vẽ, ảnh xấu; (2) bản chuẩn do người gõ và soát, không lấy AI làm chuẩn; (3) in số theo mục 4 và chi phí mỗi bài; (4) mỗi cấu hình chạy ≥ 3 lần.
- Có sẵn: cách đo ảnh đề (`work/lego/aigen/KET-QUA-ANH.md`), chỉ tham khảo khung.

### Epic D — Chấm điểm
**US-DT-D01 · Máy chấm một đáp án và đúng / sai** · M · M1 · sau: B02
- Là thầy cô, tôi muốn điểm trắc nghiệm có ngay và đúng thang, để khỏi chấm tay.
- Nghiệm thu: (1) một đáp án: đúng được điểm câu, sai hoặc bỏ trống 0; (2) đúng / sai theo số ý đúng 1, 2, 3, 4: 0,1 / 0,25 / 0,5 / 1,0 (câu 1 điểm; điểm câu khác thì nhân tỉ lệ); (3) tổng khớp tính tay trên bộ ca thử; (4) máy chấm lặp lại ra cùng điểm, không gọi AI.
- Có sẵn: `ChoiceService`; thang đúng / sai mới có trên giấy, chưa có hàm.

**US-DT-D02 · Chấm trả lời ngắn nhiều cách viết** · M · M1 · sau: B02
- Là học sinh, tôi muốn viết `1/2`, `0,5` hay `0.5` đều được tính, để không mất điểm vì cách viết.
- Nghiệm thu: (1) phân số, số thập phân dấu phẩy và chấm, căn (`a√2/2`, `√2a/2`) được coi là bằng; (2) câu yêu cầu làm tròn thì chấm đúng số chữ số yêu cầu; (3) không so được thì ghi "chờ thầy cô", không tự cho 0; (4) thầy cô bấm "chấp nhận cách viết này" trên câu chờ hoặc câu máy chấm sai, mọi em cùng câu được chấm lại.
- Có sẵn: `AnswerCompare` không đạt nếu dùng nguyên (dung sai 0,01, không đọc biểu thức theo `a`, trượt 25 / 55 ca); làm hàm so mới dựa trên `CauSoDapAn`, đạt 55 / 55 ca của `M1-STORY.md` mục 4.

**US-DT-D03 · Chấm tay tự luận theo thang từng câu** · M · M2 · sau: A05, B06
- Là thầy cô, tôi muốn chấm từng tiêu chí cạnh ảnh bài, lần lượt cả lớp theo từng câu, để chấm nhanh và đều tay.
- Nghiệm thu: (1) màn chấm có ảnh, đề, đáp án, thang của đúng câu; (2) chuyển em kế trong cùng câu; (3) điểm không vượt thang; (4) nhận xét theo tiêu chí; (5) tổng đề = trắc nghiệm + tự luận; còn câu chưa chấm thì chưa công bố được.
- Có sẵn: `/gv/cham/:id`, `/gv/hang-cho`, `W/s5e4/review/`.

**US-DT-D04 · Cách giải khác và lỗi dây chuyền** · M · M2 · sau: D03
- Là học sinh, tôi muốn giải cách khác mà đúng vẫn đủ điểm, để không bị ép theo đáp án.
- Nghiệm thu: (1) thầy cô chọn được "cách giải khác" và cho điểm theo mức đạt của cả câu, ghi lý do; (2) bước dựa trên bước sai mặc định 0, bước độc lập giữ điểm; (3) thầy cô ghi đè được từng tiêu chí; (4) đúng đáp số mà lập luận sai: điểm kết quả tối đa một nửa (mặc định, sửa được).
- Có sẵn: `GradeRules.java`, `materials/baseline/KPI.md` mục 2.

**US-DT-D05 · AI đề xuất điểm** · L · M4 · sau: C01, A05, D03
- Là thầy cô, tôi muốn máy gợi ý điểm từng tiêu chí kèm lý do, để chấm nhanh hơn mà vẫn quyết.
- Nghiệm thu: (1) lệnh chấm có đề, lời giải mẫu trong kho, thang của câu; (2) mỗi tiêu chí có điểm, lý do, vùng ảnh, độ tin cậy; (3) máy chủ kiểm thang và tổng; (4) cách giải không khớp lời giải mẫu thì gắn cờ, không tự cho 0; (5) không thành điểm khi thầy cô chưa duyệt.
- Có sẵn: `S/aigrade/internal/proposal/`, cờ riêng; hiện đề và đáp án của bộ đề không tới lệnh chấm.

**US-DT-D06 · Chạy song song và quyền không chấm** · M · M4 · sau: D05
- Là thầy cô, tôi muốn chấm trước rồi mới thấy máy chấm, và máy biết nói "tôi không chấm", để tin được máy.
- Nghiệm thu: (1) chế độ song song ẩn gợi ý tới khi thầy duyệt; (2) lưu cặp điểm để đo; (3) ảnh kém hoặc tin cậy thấp thì không đề xuất, nêu lý do; (4) đáp số máy tính lại lệch thì gắn cờ xếp trước.
- Có sẵn: `S/aigrade/internal/shadow/`, `refusal/`, `engine/`.

### Epic E — Duyệt và trả bài
**US-DT-E01 · Thầy cô xem kết quả đề** · M · M1 · sau: D01, D02
- Là thầy cô, tôi muốn thấy ai nộp, ai chưa, điểm từng em và câu cả lớp hay sai, để biết dạy lại gì.
- Nghiệm thu: (1) danh sách đã nộp / đang làm / chưa mở; (2) bài từng em theo từng câu; (3) tỉ lệ đúng từng câu, từng ý; (4) không xếp hạng; (5) chỉ giáo viên của lớp xem được.
- Có sẵn: bố cục màn Kết quả lớp (chặng 3); màn đó đọc bài luyện, phải thêm API và màn đọc kết quả đề.

**US-DT-E02 · Công bố và em xem bài** · M · M1 · sau: E01
- Là học sinh, tôi muốn xem điểm, câu sai và lời giải sau giờ công bố, để học từ lỗi.
- Nghiệm thu: (1) trước công bố chỉ thấy "đã nộp"; (2) sau công bố thấy điểm từng câu, đáp án đúng, lời giải có nhãn nguồn; (3) thầy rút công bố được; (4) câu "chờ thầy cô" hiện rõ, tổng ghi "tạm tính".
- Có sẵn: `/ket-qua` (`W/s5e4/return/ResultPage.tsx`), lịch công bố; viết cho bài nộp ảnh, phải thêm đường cho bài không có ảnh và công bố theo cả bài.

**US-DT-E03 · Sửa điểm có lịch sử** · S · M2 · sau: E02
- Là thầy cô, tôi muốn sửa điểm đã công bố, để chữa lỗi chấm.
- Nghiệm thu: (1) sửa từng câu hoặc tiêu chí, bắt buộc lý do; (2) giữ điểm cũ, ai, lúc nào; (3) em được báo; (4) phát hiện đáp án kho sai thì chấm lại được cả lớp.
- Có sẵn: lịch sử điểm chặng 5.

**US-DT-E04 · Phúc khảo** · M · M2 · sau: E02
- Là học sinh, tôi muốn gửi ý kiến về một câu, để thầy cô xem lại.
- Nghiệm thu: (1) gửi theo câu, một lần mỗi câu, trong 3 ngày sau công bố (thầy đổi được); (2) thầy thấy hàng chờ; (3) giữ hoặc đổi điểm, có trả lời; (4) không có chat tự do.

**US-DT-E05 · Duyệt đề xuất AI** · M · M4 · sau: D05
- Là thầy cô, tôi muốn nhận, sửa hoặc bỏ từng tiêu chí máy gợi ý, để duyệt nhanh.
- Nghiệm thu: (1) nhận / sửa / bỏ từng tiêu chí; (2) "nhận cả bài" chỉ khi không có cờ; (3) không có duyệt hàng loạt cả lớp không mở bài; (4) em không thấy gì của AI trước khi duyệt.
- Có sẵn: `W/s5e6/review/`.

### Epic F — Bật an toàn cho lớp thật
**US-DT-F04 · Công tắc từng phần** · S · M1 · sau: —
- Là người vận hành, tôi muốn bật riêng làm đề, nộp ảnh, đọc chữ, gợi ý điểm, để mở dần và tắt ngay khi lỗi.
- Nghiệm thu: (1) làm đề trắc nghiệm có công tắc riêng, không kéo theo nộp ảnh; nguồn thư viện có công tắc riêng nữa (để lớp ngoài đội chỉ dùng ngân hàng); (2) mặc định tắt ở prod; (3) tắt thì API và menu ẩn; (4) tắt không làm mất bài đã nộp.
- Có sẵn: công tắc chặng 5 (`geo.s5.grading.enabled`, `geo.s5.ai-grading.enabled`), công tắc AI theo lớp; giao bài và danh sách bài của em đang nằm sau `geo.s5.grading.enabled`, phải tách.

**US-DT-F03 · Chi phí mỗi bài và trần** · S · M3 · sau: C01
- Là người vận hành, tôi muốn biết tiền AI mỗi bài và có trần theo lớp, để không vỡ ngân sách.
- Nghiệm thu: (1) ghi token và tiền mỗi lượt đọc, chấm; (2) báo cáo theo đề, lớp; (3) chạm trần thì dừng AI, chuyển chấm tay, báo thầy cô.
- Có sẵn: hạn mức AI theo lớp (`S/aigateway/internal/`, US-S5E5-04).

**US-DT-F01 · Báo cáo đo và cổng bật gợi ý điểm** · M · M4 · sau: D06, C04
- Là PO, tôi muốn gợi ý điểm chỉ bật cho lớp khi số đo đạt, để không đưa máy chấm kém vào lớp.
- Nghiệm thu: (1) báo cáo đủ chỉ số mục 4, có cỡ mẫu và khoảng tin cậy; (2) chưa đạt hoặc dưới 20 bài song song thì nút bật khoá; (3) tụt ngưỡng thì tự đóng; (4) chuẩn so là điểm thầy cô, không phải AI khác.
- Có sẵn: `S/aigrade/internal/kpi/` (cổng theo lớp).

**US-DT-F02 · Đồng ý, giữ và xoá ảnh** · M · M5 · sau: H-31 "Có"
- Là phụ huynh và học sinh, tôi muốn biết ảnh đi đâu, giữ bao lâu và xoá được, để yên tâm.
- Nghiệm thu: (1) có đồng ý của phụ huynh theo cách anh Harry chốt trước lần nộp đầu; (2) thông báo nêu AI đặt ngoài Việt Nam; (3) xoá theo tài khoản và hết năm học; (4) không đồng ý thì vẫn nộp giấy, thầy chấm, không gửi AI.
- Có sẵn: thông báo riêng tư, gỡ EXIF, job xoá ảnh.

**US-DT-F05 · Chạy thử một lớp** · M · M5 · sau: F01, F02, B03
- Là thầy cô, tôi muốn chạy trọn một đề với lớp của mình, để biết dùng được thật không.
- Nghiệm thu: (1) thử tải cả lớp nộp cùng lúc; (2) thử trên điện thoại thật; (3) đo thời gian duyệt so với chấm tay; (4) ghi lỗi và phản hồi; (5) có đường lui về chấm giấy.

## 4. Thước đo phải đạt trước khi bật cho lớp thật
Chuẩn so luôn là người (bản gõ tay, điểm thầy cô), không dùng AI chấm AI. Đo trên ≥ 30 bài, mỗi cấu hình ≥ 3 lần; cổng theo lớp cần thêm ≥ 20 bài song song.

| Việc | Chỉ số | Ngưỡng | Gốc |
|---|---|---|---|
| Máy chấm trắc nghiệm (M1) | ca thử tính đúng điểm; sai mà không chuyển thầy cô | 100 %; 0 | đề xuất |
| Đọc chữ | bước giải đọc đúng nghĩa (số, ký hiệu, quan hệ) | ≥ 90 % | đề xuất |
| Đọc chữ | bước đọc sai mà không tô chưa chắc | ≤ 2 % số bước | đề xuất |
| Đọc chữ | bài phải chuyển chấm tay | ≤ 20 % | đề xuất |
| Chấm | khớp điểm tổng, trung bình theo dạng | ≥ 85 %, không dạng nào < 70 % | KPI v1.0 mục 4 |
| Chấm | tiêu chí lệch trong ±0,25 | ≥ 85 % | KPI v1.0 |
| Chấm | bắt đúng bước sai / báo nhầm | ≥ 80 % / ≤ 10 % | KPI v1.0 |
| Chấm | đúng chiều với máy tính lại đáp số | ≥ 95 % | cấu hình đang có |
| Chấm | bịa kiến thức | 0 | KPI v1.0 |
| Chi phí | đọc + gợi ý điểm mỗi bài tự luận | ≤ 3.000 đồng (khoảng 0,12 USD) | đề xuất, chưa có số đo |
| Ích lợi | thời gian duyệt trung vị so với chấm tay | ≤ 60 % | đề xuất |

Không đạt ngưỡng đọc chữ thì không làm tiếp D05 cho lớp: giữ chấm tay (M2 vẫn có giá trị riêng).

## 5. Bảy quyết định tạm của PO
Đều TẠM, anh ghi đè được; duyệt xong thì chép vào `PO-DECISIONS.md`.

| # | Câu hỏi | Mặc định chọn | Lý do | Hoàn tác |
|---|---|---|---|---|
| DT-1 | Đề lấy câu ở kho nào | Cả hai: chuyên đề hình lấy thư viện 3.650; đề thi thử đủ mảng lấy ngân hàng 1.774. Mỗi câu ghi nguồn. Ngoài đội chỉ dùng ngân hàng máy sinh cho tới khi có trả lời về đề sưu tầm | Thư viện là câu thật nhưng chỉ có hình học; ngân hàng đủ mảng | tắt một nguồn trong màn tạo đề; đề đã duyệt giữ nguyên |
| DT-2 | Ai gắn mức độ cho thư viện | M1 không cần mức; M5 thầy cô gắn khi duyệt đề. Chưa cho máy đoán mức | Đo ở đợt AI soạn: mức là chỗ cần thầy cô nhất | thêm bước máy gợi ý mức sau, không đổi dữ liệu |
| DT-3 | Em làm trắc nghiệm ở đâu | Trên app. Tự luận viết giấy rồi chụp. Phiếu tô và chụp phiếu: để sau | Chấm chắc chắn, không cần AI | thêm phiếu giấy thành story mới; xuất DOCX / PDF vẫn in được |
| DT-4 | Cấu trúc đề kiểm tra trường | 7 điểm trắc nghiệm + 3 điểm tự luận như đề cuối kì lớp 11 đang có, thầy cô chỉnh được. Đề thi thử theo ma trận TN THPT đang có, ghi "cần đối chiếu bản hiện hành" | Chạy được ngay. Ma trận cuối kì lớp 11 có tự luận nên ẩn ở M1 | sửa tệp ma trận |
| DT-5 | Thu ảnh và gửi AI ngoài Việt Nam | Chưa với học sinh thật; M2–M4 dùng bài người lớn chép tay | PO-64 đang cấm; chờ anh (H-31) | đổi công tắc sau khi anh trả lời |
| DT-6 | Bài đã chấm để đo | Xin ≥ 30 bài thật (H-32); chưa có thì tự chép 30 bài cài lỗi, chỉ để chỉnh, không mở cổng | Số đo tự tạo không đại diện | thay bộ đo, chạy lại |
| DT-7 | Ai làm thang điểm tự luận | Chia nháp từ bước lời giải trong kho bằng quy tắc, không gọi AI; thầy cô sửa và duyệt trước khi giao | Giữ lời anh "chỉ dùng cái có sẵn"; rẻ, lặp lại được | thêm AI soạn nháp sau, thầy cô vẫn duyệt |

Quyết định đi kèm: điểm và lời giải mặc định công bố sau hạn nộp; một em một lượt làm; lỗi dây chuyền giữ luật đang cài (bước phụ thuộc bước sai tính 0), thầy cô ghi đè được.

**Chỗ cần lưu ý với quyết định cũ (không sửa PO-xx):**
- PO-64 (và PO-21) cấm thu ảnh bài làm khi chưa có quyết định riêng: M2–M4 chỉ chạy được với bài người lớn chép tay.
- Mặc định cũ QS5-01 ghi "ảnh lưu trong nước", còn gửi AI là xử lý ngoài Việt Nam: H-31 phải trả lời cả hai.
- Thẻ H-30 mặc định "Chưa" cho học sinh dùng thư viện, ghi chú 31/12 của Jarvis hiểu là "Có qua đề": A01 và B02 dựa trên cách hiểu "Có"; anh nói "Chưa" thì M1 chỉ giao đề từ ngân hàng máy sinh.
- PO-03 (AI chỉ đề xuất), PO-22 (giờ mở áp mọi kênh), PO-04 (không xếp hạng) giữ nguyên.

## 6. Rủi ro và phần chặng 5 cũ
| Rủi ro | Xử lý |
|---|---|
| Đọc chữ viết tay toán không đạt ngưỡng | M3 đo trước khi xây gợi ý điểm; M2 đứng được một mình |
| Đáp án kho sai làm chấm sai cả lớp | A03 loại câu nghi, E03 chấm lại cả lớp, E04 phúc khảo |
| Câu thư viện khi vào đề mất công thức hoặc hình | A02 xem trước như em thấy; đo số câu loại ở A03 |
| Lộ đáp án qua kho, tự học, hỏi đáp | B04, có ca thử cố lách |
| Cả lớp nộp cùng lúc, mạng yếu | B03, thử tải ở F05 |
| Mã chặng 5 mới chạy với AI giả lập, có thể hỏng khi bật thật | QC chạy lại luồng trên máy thật đầu M2 |
| Repo công khai chứa đề sưu tầm | không commit thêm chữ, ảnh từ sách; theo thẻ H-10 |

| Phần chặng 5 cũ | Quyết định |
|---|---|
| Ra đề theo ma trận, mã đề, xuất (S5-E2-01…05) | dùng lại |
| Soạn đề nháp bằng AI (S5-E2-06) | bỏ khỏi đợt này, giữ mã, công tắc tắt |
| Rubric, giao bài, nộp ảnh, hàng chờ, chấm tay, trả bài, kho ảnh (S5-E4) | dùng lại; sửa: chọn bộ đề khi giao, thang theo từng câu, trả đề cho em, ảnh gắn theo câu |
| Đọc chữ (S5-E4-04), AI đề xuất, từ chối, song song, cổng (S5-E6) | dùng lại khung; sửa: gửi ảnh đúng, prompt, đề + lời giải theo câu tới lệnh chấm |
| Công tắc AI, hạn mức (S5-E5-04) | dùng lại |
| Giáo án, kho tri thức và hỏi đáp, nháp thông báo, tổng hợp lỗi sai (S5-E1, E3, E5-01…03) | ngoài đợt này, không sửa |

## 7. Bảng việc bản mock 1
BA đã xong (`M1-STORY.md`). Mỗi lát dưới 1 ngày công. "Đợt" là thứ tự: cùng đợt làm song song được nếu cột "Sau" đã xong. QC (Q1, Q2) và Tester (E2E) phủ toàn bộ 72 tiêu chí "Bản 1".

| Lát | Vai | Việc | Tiêu chí | Ngày | Đợt | Sau |
|---|---|---|---|---|---|---|
| T1 | Designer | Khung màn chọn câu, duyệt đề | - | 0,5 | 1 | - |
| T2 | Designer | Khung giao bài, làm bài (điện thoại, iPad), mất mạng, hết giờ, chữ khoá | - | 0,75 | 1 | - |
| T3 | Designer | Khung kết quả của thầy và của em | - | 0,5 | 1 | - |
| B1 | Dev BE | Công tắc làm đề, tách đường giao / xem bài khỏi cờ chấm ảnh | F04 SC1, SC2, SC3 | 0,5 | 1 | - |
| B2 | Dev BE | Lọc L1–L4, API liệt kê / lọc thư viện (rủi ro nhất, làm đầu) | A01 SC1; A03 SC1, FC1, FC2 | 0,75 | 1 | - |
| B5 | Dev BE | Hàm chấm một đáp án, đúng / sai | D01 SC1, SC2, SC3, SC4 | 0,5 | 1 | - |
| B6 | Dev BE | Hàm so đáp số, đạt 55 / 55 ca mục 4 | D02 SC1, SC2, SC3, SC6, SC8, FC1, FC3 | 0,75 | 1 | - |
| Q1 | QC | Ca thử A, B01–B03 | - | 0,75 | 1 | - |
| Q2 | QC | Ca thử B04 (bảng K01–K20), D, E, F | - | 0,75 | 1 | - |
| B3 | Dev BE | Chép câu từ hai kho vào đề (đổi sang `cau[]`, chống trùng) | A01 SC2, SC3, SC4, FC1 | 0,75 | 2 | B2 |
| B4 | Dev BE | Lập đề không ma trận, duyệt, dấu "đã kiểm đáp án AI", nhãn AI | A02 SC3, SC4, SC5, FC1, FC2; A03 SC2 | 0,75 | 2 | B3 |
| B7 | Dev BE | Giao bài: giờ mở, số phút, công bố tự đặt, bỏ bắt buộc rubric, cảnh báo hai lớp | B01 SC1, SC4, SC5, FC1 | 0,75 | 2 | B1, B4 |
| F1 | Dev FE | Chọn câu từ thư viện / ngân hàng, menu theo công tắc | A01 SC1, SC3, FC1; A03 SC1; F04 FC1 | 0,75 | 3 | T1, B3 |
| F2 | Dev FE | Màn duyệt đề | A02 SC3, SC4, SC5, FC1, FC2; A03 SC2 | 0,75 | 3 | T1, B4 |
| F3 | Dev FE | Màn giao bài | B01 SC1, SC4, SC5, FC1 | 0,5 | 3 | T2, B7 |
| B8 | Dev BE | Lượt làm, bắt đầu, dữ liệu gửi em chỉ gồm trường được phép | B02 SC1, SC4; B04 SC1, SC7, FC1 | 0,75 | 3 | B7 |
| B9 | Dev BE | Tự lưu, nộp, hạn riêng, bản muộn, tự nộp, chấm khi nộp | B02 SC3, FC1; B03 SC2, SC4, SC5, FC1, FC2 | 0,75 | 4 | B8, B5, B6 |
| B10 | Dev BE | Cổng khoá chung + một test theo bảng | B04 SC4, SC5, SC6, FC2, FC3, FC4, FC5, FC6, FC7, FC8, FC10, FC11, FC12, FC13 | 0,75 | 4 | B8 |
| B11 | Dev BE | API kết quả của thầy và em, chặn trước công bố (cả đường cũ) | B04 SC2, SC3, FC9, FC14; E01 SC1, SC3, FC1; E02 SC1, SC2, FC1 | 0,75 | 5 | B9 |
| F4 | Dev FE | Màn làm bài ba loại câu | B02 SC1, SC2, SC3, SC4, FC1 | 0,75 | 5 | T2, B9 |
| F5 | Dev FE | Tự lưu, mất mạng, đồng hồ, chữ khoá, chữ chờ công bố | B03 SC1, SC3, SC4; B04 SC2 | 0,75 | 6 | F4, B10 |
| F6 | Dev FE | Màn kết quả của thầy và em, "tạm tính" | E01 SC1, SC3; E02 SC1, SC2; D02 SC6 | 0,75 | 6 | T3, B11 |
| E2E | Tester | Một vòng trọn vẹn từ mỗi kho, có bằng chứng; anh Harry bấm thử | - | 0,75 | 7 | mọi lát |

**Tổng 16 ngày công** (Designer 1,75 · Dev BE 7,75 · Dev FE 4,25 · QC 1,5 · Tester 0,75), chưa kể sửa lỗi sau thử. **Đây là ước lượng của PO, Dev chưa xác nhận**; Dev đọc mã lát B2, B7, B10 trước rồi chỉnh.

## 8. Trả lời Q1–Q10 của BA (`M1-STORY.md` mục 8)
Đều TẠM, PO quyết, anh ghi đè được.

| Q | Chọn | Lý do | Hoàn tác | Tin cậy |
|---|---|---|---|---|
| Q1 hình | Bản 1 loại mọi câu cần hình, thêm 8 câu đề nhắc hình mà không có hình (7 một đáp án, 1 đúng / sai); phát hình ở M2 | xem dưới bảng | bỏ bộ lọc khi đã phát được hình | cao |
| Q2 đáp án chỉ do AI (194 câu) | Cho vào đề; màn duyệt cảnh báo và bắt thầy cô đánh dấu đã kiểm từng câu | xem dưới bảng | đổi một điều kiện lọc: loại hẳn (còn 2.000 câu) | vừa |
| Q3 gần đúng khi đề không cho làm tròn | Chờ thầy cô | không tự cho điểm, không tự cho 0 | đổi luật BR-C2, chấm lại | vừa |
| Q4 thừa chữ số khi đề yêu cầu làm tròn | Sai; thầy cô được "chấp nhận cách viết này" cả trên câu sai | đúng yêu cầu của đề; có đường sửa | đổi BR-C3 | vừa |
| Q5 làm tròn tổng | 2 chữ số, nửa lên; không làm tròn từng câu | tổng khớp tính tay | đổi BR-S7 | vừa |
| Q6 điểm một phần | TLN không có điểm một phần; ý trống không tính đúng; không trừ điểm | theo thang đề TN THPT đang có | đổi BR-S3, S4 | cao |
| Q7 hỏi AI trong giờ | Chặn với em đang có lượt làm mở | xem dưới bảng | tắt một điều kiện ở máy chủ | vừa |
| Q8 một em một lượt | Tính theo tài khoản; hai máy chung lượt; ghi rõ giới hạn đăng nhập bằng tên | không thêm đăng nhập mới cho bản mock | thêm mật khẩu / mã phiên sau | vừa |
| Q9 đảo A–D câu thư viện | Không đảo | lời giải nhắc theo chữ A–D | thêm đảo ở M2 cùng nhiều mã | cao |
| Q10 tên nguồn trước công bố | Giấu với học sinh, thầy cô vẫn thấy | tên đề dễ tra ra đáp án | thêm trường vào dữ liệu gửi em | vừa |

**Q1, ảnh hưởng tới đề hình học.** Trong 2.675 câu thư viện đã bỏ câu hỏng, 473 câu cần hình (18 %): khối đa diện 348 / 1.773 (20 %), Oxyz 89 / 738 (12 %), tròn xoay 19 / 86 (22 %). Sau khi bỏ thêm 8 câu nhắc hình còn 2.194 câu: khối đa diện 1.419, Oxyz 647, tròn xoay 67: đủ cho đề khoảng 22 câu. Mất: đề bản 1 không kiểm được kỹ năng đọc hình, và đề chỉ một chuyên đề tròn xoay dễ thiếu câu. Chấp nhận được cho bản 1 (mục đích là chạy trọn vòng giao, làm, chấm), không chấp nhận cho lớp thật: phát hình phải xong ở M2.

**Q2, câu chỉ có đáp án AI.** Ở các câu có đáp án nguồn, AI giải độc lập khớp lần đầu 859 / 865 (99,3 %, `input/solutions/REPORT.md`), tức 194 câu có thể sai 1–2 đáp án. Bản 1 chưa sửa được đáp án trắc nghiệm sau khi nộp (E03 ở M2) nên phải kiểm trước khi duyệt. Thầy cô thấy tại câu: "Đáp án này do AI giải, tài liệu gốc không ghi. Thầy cô kiểm trước khi duyệt đề." và ô "Tôi đã kiểm đáp án". Còn câu chưa đánh dấu thì không duyệt được.

**Q7, cách khoá (v1.02, thay bảng cũ).**

| Phương án | Công | Được | Mất |
|---|---|---|---|
| Không chặn | 0 | không đụng phần tự học | chính app giải hộ giữa giờ |
| Kiểm ở từng đường (20 nhóm) | trên 1 ngày | khoá đúng chỗ, còn xem được bài giảng | dễ sót, đường mới lọt |
| **Một cổng chung, chỉ cho qua đường làm đề (chọn)** | dưới 1 ngày | khoá đủ K01–K20 kể cả bài luyện, khám phá hình; đường mới mặc định bị khoá | trong lúc làm bài phần khác của app đều nghỉ |

Chỗ còn hở và hạn đóng: `M1-STORY.md` US-DT-B04. Khám phá hình vẫn khoá vì chỉ khoá trong lúc làm bài, không giảm giá trị phần dựng hình; muốn mở thì thêm một dòng vào danh sách cho phép. Chữ hiện ra: "Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được."

**Quyết định tạm thêm ở v1.02** (chờ chép vào `PO-DECISIONS.md`): cắt bản 1 còn 72 / 93 tiêu chí; một cổng khoá chung; cùng đề hai lớp chỉ cảnh báo; khoá cả bài luyện và khám phá hình trong lúc làm; giờ công bố bản 1 luôn là hạn nộp + 2 phút.

**Phải hỏi anh Harry:** không có câu mới. Vẫn chờ các thẻ cũ H-10 (nguyên văn đề, hình), H-31 đến H-34.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-31 | Trang 1: nói rõ cách đổi câu ở bản 1, giữ nút "Thay câu" đang có của ngân hàng | Jarvis |
| v1.02 | 2026-12-31 | Nhận 12 story; cắt phạm vi bản 1; một cổng khoá AI; bảng việc chia 23 lát, 16 ngày công chưa được Dev xác nhận; sửa số 2.194, 8 câu, 2.000, 1.419 / 647 / 67 | (PO) Mia |
| v1.01 | 2026-12-31 | Trả lời Q1–Q10; sửa chỗ vênh V1–V8 ở A01–A03, B01, B02, B04, D02, E01, E02, F04, DT-4; câu thư viện dùng được cho M1: 2.195; trang 1 thêm 4 điểm đổi | (PO) Mia |
| v1.00 | 2026-12-31 | Bản đầu: 5 bản mock, 6 epic, 32 user story, 7 quyết định tạm, bảng việc M1 | (PO) Mia |
