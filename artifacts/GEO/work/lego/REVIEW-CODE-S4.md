# Soát code app SOL-S4: lớp, lọc lớp, "AI soạn 100%", icon nguồn (K-GEOSOL121) · (Tech Lead) Ben

Phiên bản: v1.01 · 2026-12-29

Phạm vi: `git diff 19f667a..43fccc0 -- app` (commit app cuối: `1efa162`). Commit `9b6d3c9` (Justin, đọc `overrides`) vào sau lúc bắt đầu soát: chỉ đọc diff. Số dòng theo `43fccc0`. Chỉ báo lỗi, không sửa.

Viết tắt: `S` = `app/server/src/main/java/vn/geo/server/content/internal/lego/service`, `T` = `app/server/src/test/java/vn/geo/server`, `W` = `app/web/src/features/s2e4/lego`, `E` = `app/e2e/tests/s2e4`.

Kết quả: **nặng 0 · vừa 5 · nhẹ 9** · nghi ngờ 4 (chưa chứng minh, không tính).

Cột "Xác nhận": *chạy* = ca dò đơn vị trong bản sao riêng ở `43fccc0` (đã xoá); *đọc* = suy từ mã, chưa chạy trên máy chủ thật.

## Lỗi

| Mã | Mức | Tệp:dòng | Mô tả | Cách tái hiện (đầu vào → sai → đúng) | Gợi ý sửa | Xác nhận |
|---|---|---|---|---|---|---|
| CR-S4-01 | vừa | `S/LegoSessionService.java:244-248` | Bấm nút lớp hoặc "Bỏ lọc lớp" bị tính là đã trả lời câu đang hỏi, khi câu đó hỏi chi tiết hơn cho một thẻ đã có | Gõ "hình chóp" (thẻ `H.CHOP`, đang hỏi hình: chóp tứ giác / tam giác) → bấm "Lớp 11" (màn gửi `H` + `G`) → `asked` thêm `H`, câu hỏi nhảy sang đại lượng (`C`), câu hỏi hình không trở lại và mất 1 trong 4 lượt. Đúng: câu hỏi giữ nguyên, không tính vào 4 câu (PO-110, AC-S4-18). Gõ "lớp 11" thay vì bấm thì không bị | Chỉ thêm `pending` vào `asked` khi giá trị lớp đó khác giá trị đang giữ | Chạy phần điều hướng (chóp, lăng trụ, hộp: hỏi `H` → `C`); đọc phần `asked` |
| CR-S4-02 | vừa | `S/LegoGrades.java:32-62`, `S/LegoParser.java:60-61` | Lời phủ định lớp bị đọc thành chọn đúng lớp đó, vì lớp được đọc và cắt khỏi câu trước bước bỏ phần phủ định | "thể tích khối chóp, không lấy bài lớp 12" → thẻ `G.12`, chỉ còn bài lớp 12. "bỏ lọc lớp 11", "không phải lớp 12", "trừ lớp 12" cũng vậy. Đúng: không được lọc vào lớp bị từ chối; hợp đồng §9 đã bỏ điều bị phủ định ở các nhãn khác. PO-110 chưa nói riêng câu phủ định lớp | Không đặt `G` khi lớp đứng sau lời phủ định; "bỏ (lọc) lớp" thì gỡ thẻ. PO chốt "không lấy lớp 12" có nghĩa là lớp 11 hay là không lọc | Chạy |
| CR-S4-03 | vừa | `T/content/internal/lego/service/LegoNavigatorTest.java:64`, `app/server/src/test/resources/lego/navigator-golden.jsonl` | Bộ ca đơn vị đang đỏ: tệp đối chiếu sinh lúc kho 3.466 bài, `final/` nay có 3.650 bài (commit dữ liệu `428444f`) | Chạy `LegoNavigatorTest` ở `43fccc0` → "LegoNavigator: 359/727", 1 ca trượt. Đúng: 727/727 | Sinh lại bằng `gen_java_golden.py`, đọc phần đổi rồi mới commit; mỗi lần chốt lô vào `final/` phải kèm bước này | Chạy |
| CR-S4-04 | vừa | `W/ItemPanel.tsx:89` | Bản nháp có lời giải AI mà `aiComposed` = false thì không có đầu khối nào, thay vì "AI soạn" | "Tạo mới với AI" → sửa tay đề xuất rồi nhận → dòng "AI soạn 100%" biến mất, không có dòng thay. Đúng: đầu khối "AI soạn" (PO-111 dòng cuối bảng, AC-S4-32). Băng "Lời giải của AI — cần thầy cô kiểm lại" vẫn còn | Bản nháp có nguồn lời giải là AI thì dùng chữ "AI soạn" khi cờ false | Đọc |
| CR-S4-05 | vừa | `T/it/s2e4/LegoGradeIT.java:62-77,113-141`; `E/lego-grade.ui.spec.ts:69,163` | Ca lọc lớp không đỏ được ở bốn hành vi chính, xem bảng "Bộ ca tự động" | (a) không ca nào có bài `grades` = `[]`; (b) câu "thể tích khối chóp" không có đáy / quan hệ nên bậc lùi không chạy, dù chú thích ghi là có kiểm; (c) ví dụ 3 trên màn tìm chữ "Góc giữa hai mặt phẳng" trong lựa chọn của câu hỏi HÌNH nên luôn đạt; (d) bấm nút lớp không kiểm câu hỏi còn nguyên nên CR-S4-01 lọt. Thử cho bậc lùi bỏ lọc lớp: hai lớp ca đơn vị điều hướng và đọc câu ra kết quả y như trước khi sửa | Thêm ca cho AC-S4-18, 20, 21; ví dụ 3 phải chọn hình chóp rồi mới soát lựa chọn đại lượng | (a), (c), (d) đọc; (b) đọc + chạy thử ở mức đơn vị, không chạy ca tích hợp |
| CR-S4-06 | nhẹ | `S/LegoGrades.java:29-45` | Số đếm sau chữ "khối" bị đọc thành lớp, trừ đúng cụm "mặt đều" và vài đơn vị đo | "khối 12 mặt", "khối 12 cạnh", "thể tích khối 12 lít" → `G.12`; "khối 10 mặt" → trả lời "Kho chưa có bài lớp 10". Đúng: số đo không phải lớp (PO-110) | Với chữ "khối", loại thêm khi sau số là mặt / cạnh / đỉnh / lít | Chạy |
| CR-S4-07 | nhẹ | `S/LegoGrades.java:38` | Hai lớp nối bằng "với", "đến" chỉ nhận lớp đầu | "lớp 11 với 12", "lớp 11 đến 12" → `G.11`. Đúng: nêu cả hai lớp thì không lọc (PO-110) | Thêm "với", "đến", "tới", "lẫn", "+" vào từ nối | Chạy |
| CR-S4-08 | nhẹ | `S/LegoGrades.java:142`, `S/LegoSolutionService.java:311`, `T/content/internal/lego/service/LegoGradesTest.java` | Ca đối chiếu toàn kho gọi `of(nhãn, bài)`; app chỉ gọi `of(nhãn, chữ đề)` cho bài tự lưu, đường này không có ca đối chiếu | Lấy nguyên bài kho rồi chốt: `l11d14-40` ở kho là 12 chương trình cũ, bản tự lưu ra 11; `cd6-tl126-85` ở kho là 11, bản tự lưu ra 12. Lệch 2/3.650 bài. `9b6d3c9` chỉ thêm `overrides` vào đường của ca kiểm nên `l11d14-40` vẫn lệch | Bài lấy nguyên từ kho thì dùng lớp của bài gốc; thêm ca cho đường chữ đề | Chạy (ghép đề như `statementOf`); phần `9b6d3c9` đọc |
| CR-S4-09 | nhẹ | `S/LegoSessionService.java:996-1010` | Sửa chữ đề xuất rồi nhận, sau đó hoàn tác về đúng chữ AI sinh, thì cờ vẫn false | Tạo mới → đề xuất đổi đề → sửa tay, nhận → hoàn tác → `aiComposed` = false. Đúng: true lại (AC-S4-34, hợp đồng §14.2) | Chỉ xoá dấu khi đổi đáp số; sửa tay đề thì để phép so băm tự cho false. Sửa cùng PO-114 mục 1 | Đọc |
| CR-S4-10 | nhẹ | `W/logic.ts:115-118`, `W/LegoPage.tsx:448` | Màn hẹp nhận ra câu "lớp 10" bằng cách tìm chữ, và câu đó ở lại sau khi đã làm việc khác | 390 px: gõ "lớp 10" → bấm "Lớp 11" hoặc "Dùng bài" (không thêm tin) → dòng "Kho chưa có bài lớp 10…" vẫn hiện, kể cả trên bản nháp. Máy chủ đổi câu chữ thì dòng này mất mà không báo lỗi | Máy chủ trả một trường riêng cho lượt vừa gửi; màn không so chữ | Đọc |
| CR-S4-11 | nhẹ | `W/logic.ts:79`, `W/LegoPage.tsx:317`, `S/LegoSessionService.java:539-541` | Tin đầu tiên chỉ nói "lớp 10" hoặc "lớp 11 và 12" thì màn hiện thẻ "Tôi chưa nhận ra hình nào" | Phiên mới, gõ "lớp 10" → có câu trả lời đúng, kèm thẻ "Tôi chưa nhận ra hình nào"; gõ "lớp 11 và 12" → cả câu trả lời cũng là "Tôi chưa nhận ra hình nào". Đúng: câu nói lớp đã được hiểu, chỉ nên hỏi tiếp hình | Có nhắc lớp thì chỉ đưa câu hỏi kế | Đọc |
| CR-S4-12 | nhẹ | `S/LegoSessionService.java:1138-1146` | Số trang đếm theo các tin "bài khác" ở cuối trao đổi, không theo điều kiện lọc | (a) "bài khác" → bấm "Lớp 11": nếu lớp 11 còn hơn 12 bài thì hiện ngay trang 2, bỏ qua 12 bài khớp nhất. (b) đang ở trang 2, gõ "lớp 10" → danh sách về trang 1; đúng: không đổi (AC-S4-13). Phần (a) có sẵn từ trước với mọi thẻ, nút lớp làm dễ gặp hơn | Lưu số trang trong phiên; đổi nhãn thì về 0, "lớp 10" thì giữ | Đọc |
| CR-S4-13 | nhẹ | `S/LegoSessionService.java:1168-1176` | `gradeOptions` chỉ đếm bài kho, không đếm bài thầy cô tự lưu, trong khi danh sách gợi ý có cả hai | Điều kiện chỉ còn bài tự lưu là lớp 11 → không có nút "Lớp 11", dù gõ "lớp 11" thì ra bài | Đếm trên cùng tập với gợi ý | Đọc |
| CR-S4-14 | nhẹ | `S/LegoImportService.java:349-398` | Thiếu dữ liệu lớp không được báo, trong khi bài không có lớp bị loại khỏi mọi lượt lọc | `GRADE.jsonl` rỗng → gỡ lớp của toàn bộ kho, thoát mã 0; tệp vắng, hoặc bài kho không có dòng lớp → không có dòng nào trong báo cáo nạp. Ca `grades()` đang coi tệp rỗng là hợp lệ. Kho hiện tại: 0 bài thiếu | Báo số bài chưa có lớp; tệp rỗng trong khi kho có bài thì từ chối | Đọc; đếm kho bằng chạy |

## Nghi ngờ (chưa chứng minh)

| Mã | Tệp:dòng | Nội dung | Cách kiểm |
|---|---|---|---|
| NG-1 | `S/LegoSessionService.java:407-410` | Chỉ câu gọn "lớp 10" mới bỏ qua AI. "lớp 10." hay "tìm bài lớp 10" vẫn hỏi AI, AI thật có thể thêm nhãn làm danh sách đổi (trái AC-S4-13). AI giả lập không cho thấy | Chạy với AI thật, hoặc giả lập trả một nhãn thừa |
| NG-2 | `S/LegoSessionService.java:758` | Thầy cô dán cả đề vào ô trao đổi, AI trả lại đúng chữ đó thì `aiComposed` = true dù đề do thầy cô gõ (PO-111: false) | Giả lập trả lại đúng đề đã gõ |
| NG-3 | `S/LegoSessionService.java:753-770` | Đã nhận đổi đáp số, bấm "Tạo bản khác", AI ra đúng đề cũ và lượt giải hỏng: đáp số đã đổi được giữ lại, cờ lại thành true | Giả lập đề trùng + bước giải lỗi |
| NG-4 | `S/LegoBrief.java` (`mismatch`), `S/LegoSessionService.java:722-750` | Lớp đang lọc chỉ nằm trong lời nhắc AI, không có phép kiểm sau; đề ra có thể khác lớp mà không báo | Hỏi PO có cần báo không (AC-S4-24 chỉ nói "kèm lớp 11") |

## Phạm vi sửa cho PO-114 mục 1 (lệch đã biết, không tính là lỗi mới)

Luật mới: nhận nguyên văn đề xuất chỉnh đề thì giữ giá trị trước; đổi đáp số, hoặc sửa chữ rồi nhận, thì false.

| Chỗ | Phải đổi |
|---|---|
| `S/LegoSessionService.java:87-88` | Dấu đang giữ một mã băm. Cần giữ nhiều mã (đề gốc và các đề nhận nguyên văn), nếu không hoàn tác về đề trước sẽ thành false (S4-Q3 đang theo §14.2: true lại) |
| `S/LegoSessionService.java:588, 758` | Hai chỗ ghi dấu ("Dùng bài" của bản đã chốt, "Tạo mới với AI"): ghi theo dạng mới, đọc được phiên cũ còn dạng một chuỗi |
| `S/LegoSessionService.java:823-831` | `aiComposed()` và chú thích: so "có trong tập" thay cho "bằng" |
| `S/LegoSessionService.java:996-1010` (`accept`) | Khi `asProposed`, mục tiêu không phải `answer` và đề TRƯỚC đó có dấu: thêm mã băm đề mới. Xét theo dấu của đề trước, không thêm vô điều kiện, để bản đang false không thành true (AC-S4-35). Làm trước lệnh `return` ở dòng 1003 (nháp chưa có sổ lời giải). `asProposed` đang so chữ đã cắt khoảng trắng với chữ chưa cắt: cắt cả hai bên |
| `S/LegoSessionService.java:1054` (`undo`) | Không phải sửa nếu giữ tập mã băm; đổi đáp số vẫn xoá cả tập nên hoàn tác không cho true lại |
| `ux/FE-BE-CONTRACT.md` §14.2, đoạn cuối | Sửa "chưa có lần sửa nào được nhận" và "Nhận đề xuất chỉnh đề hoặc đáp số (kể cả không sửa tay) thì `false`"; tăng phiên bản |
| `T/it/s2e4/LegoGradeIT.java:220-245` (`composedByAi`) | Tên ca và dòng 237 (nhận nguyên văn → false) đổi thành true. Thêm: hoàn tác sau nhận nguyên văn; đổi đáp số → false, hoàn tác vẫn false; nháp đang false nhận nguyên văn vẫn false; sửa tay rồi hoàn tác (CR-S4-09) |
| `E/lego.ui.spec.ts:63-64` | Không ca nào sai theo luật mới; nên thêm ca nhận nguyên văn mà dấu còn (AC-S4-33) |

Không phải đổi: V893, `LegoSaveService`, `LegoSolutionService`, `LegoViews`, `solution.ts`.

## Bộ ca tự động: 9 ví dụ của PO-110

| Ví dụ | API (`LegoGradeIT`) | Màn (`lego-grade.ui.spec.ts`) | Có đỏ khi sai không |
|---|---|---|---|
| 1 "lớp 11" | có | có | có |
| 2 "thể tích khối chóp lớp 11" | có | có | có; không chạm bậc lùi |
| 3 "toán 12" | có, nhưng bắt đầu từ "thể tích khối chóp", không phải phiên mới | có, câu kiểm luôn đạt | yếu, CR-S4-05 (c) |
| 4 mặt cầu ngoại tiếp, khối 11 | có | có | có |
| 5 "Bỏ lọc lớp" | có | có | có |
| 6 đổi lớp | có | có | có |
| 7 "lớp 10" | có | có, cả 390 px | có; chưa có ca là tin đầu tiên |
| 8 "cạnh 12" | có | có | có |
| 9 tạo mới rồi chốt | có | có | có; có đối chứng tìm lớp 11 thì ra |

Bộ câu "lop" ở `parser-golden.jsonl` đạt 17/17, nhưng không có câu phủ định, "với / đến", hay "khối 12 mặt".

## Đã soát, không thấy lỗi
- Lọc cứng: một chỗ lọc duy nhất (`LegoNavigator.find`) dùng cho gợi ý, câu hỏi kế, lựa chọn thẻ và mọi bậc lùi; bài `[]` bị loại. Hành vi đúng khi đọc mã, chỉ thiếu ca (CR-S4-05).
- Luật Java so với `tag_grade.py`: từng nhánh khớp; chạy ở `43fccc0` đạt 3.649/3.650, bài lệch duy nhất là `l11d14-40` (thiếu `overrides`, đã xử lý ở `9b6d3c9` theo message commit, tôi không chạy lại). Ca so đủ hai chiều danh sách bài, không bỏ qua dòng nào.
- Dữ liệu lớp: 3.650 bài, 0 bài hai lớp, 0 bài rỗng, 0 thiếu, 0 thừa.
- `aiComposed`: do máy chủ tính; thân yêu cầu của màn không có đường đặt cờ; bài kho, đề gõ tay, đề từ ảnh cho false; lưu lại đúng đề đã chốt không ghi đè.
- V892, V893: chỉ cộng thêm; khoá chính theo mã bài, khoá ngoại xoá theo bài, `geo_app` chỉ đọc; dòng cũ mặc định false.
- Nạp hai lần: lần hai ghi 0 dòng (có ca kiểm `xmin`); dòng bị từ chối nêu tệp, số dòng, mã bài, lý do, thoát mã 1 và giữ bản cũ.
- Thẻ `G` không lọt vào nhãn của bài khi chốt; AI không đặt được lớp.
- Web: icon có nhãn trợ năng và chú thích, hai hình khác nhau, chú giải chỉ gồm icon đang có; trạng thái 0 bài và ba nút theo trường `gradeEmpty`, không dựa vào chữ; khi đang tải thì ẩn nút lớp, khi lỗi giữ màn cũ và có "Thử lại".

## Phần chưa soát
- Không chạy ca tích hợp, e2e, `make verify` (giới hạn của thẻ); màn 390 px và trình đọc màn hình chỉ đọc mã và ca, không mở trình duyệt.
- Không gọi AI thật (NG-1, NG-2).
- Quyền của tài khoản chạy lệnh nạp trên môi trường ngoài máy dev; `9b6d3c9` chỉ đọc diff.

## Soát lại phần sửa (v1.01)

Phạm vi: `git diff 70bdc84..8168773 -- app` (5 commit: `78dca80`, `d265e2a`, `47238d0`, `4c36932`, `8168773`). Commit sau `8168773` ngoài lượt này. Số dòng theo `8168773`. Tiêu chí: PO v1.10, hợp đồng v1.15 §13, §14, story v1.02.

**Tổng: 26 mục của v1.00: đã sửa đúng 21 · chưa đủ 3 · chưa sửa 1 · không còn áp dụng 1. Lỗi mới: nặng 0 · vừa 3 · nhẹ 9 · nghi ngờ 2.** Một trong ba lỗi vừa (CR-S4-17) có từ trước đợt sửa.

Cột "Ca đỏ nếu gỡ": suy từ nội dung ca, tôi không gỡ thử từng chỗ. `IT` = `T/it/s2e4/LegoGradeIT.java`, `STEP` = `T/it/s2e4/LegoStepSolutionIT.java`, `GOLD` = `LegoParserTest.matchesPython` với bộ "lop" của `parser-golden.jsonl`, `UI` = `E/lego-grade.ui.spec.ts`.

### Kết luận từng mục của v1.00

| Mục | Kết luận | Làm chứng | Ca đỏ nếu gỡ |
|---|---|---|---|
| CR-S4-01 | ĐÃ SỬA ĐÚNG | `S/LegoSessionService.java:251-257` | Có: IT `gradeButtonKeepsQuestion`; UI "AC-S4-18" |
| CR-S4-02 | SỬA CHƯA ĐỦ | `S/LegoGrades.java:54-70,126-137`. Các cụm có dấu trong bộ "lop" đúng; còn sai khi gõ không dấu (CR-S4-15) và khi "bỏ lọc lớp" đứng giữa câu (CR-S4-19) | Có cho cụm đã sửa: GOLD, IT `negatedGrade`. Hai chỗ còn sai không có ca |
| CR-S4-03 | ĐÃ SỬA ĐÚNG | `navigator-golden.jsonl` (`d265e2a`); chạy: 727/727 | Có: `LegoNavigatorTest` |
| CR-S4-04 | ĐÃ SỬA ĐÚNG | `W/solution.ts:31`, `W/ItemPanel.tsx:88`; bài trộn xem CR-S4-23 | Có: `solution.test.ts` "AC-S4-32"; UI "AC-S4-32" |
| CR-S4-05 | ĐÃ SỬA ĐÚNG | (a)(b) `IT:292`; (c) UI ví dụ 3 nay hỏi đại lượng sau khi chọn hình chóp; (d) `IT:222` | Chính là các ca này; đọc, chưa chạy |
| CR-S4-06 | ĐÃ SỬA ĐÚNG | `S/LegoGrades.java:33-38` | Có: GOLD "khối 12 mặt / cạnh / lít", "khối 10 mặt" |
| CR-S4-07 | ĐÃ SỬA ĐÚNG | `S/LegoGrades.java:41-49` | Có: GOLD "với", "đến", "tới", "lẫn", "+" |
| CR-S4-08 | ĐÃ SỬA ĐÚNG | `S/LegoGrades.java:231`, `S/LegoIndex.java:119`, `S/LegoSolutionService.java:320` | Có: `LegoGradesTest.savedStatementKeepsCatalogGrade`, IT `verbatimKeepsCatalogGrade` |
| CR-S4-09 | ĐÃ SỬA ĐÚNG | `S/LegoSessionService.java:1102-1107` | Có: IT `composedByAi`, bước hoàn tác cuối |
| CR-S4-10 | ĐÃ SỬA ĐÚNG | `W/LegoPage.tsx:448`, `W/GradeFilter.tsx`; màn không còn so chữ tin nhắn | Có: UI "lớp 10" và "lớp 11 và 12" ở 390 px |
| CR-S4-11 | ĐÃ SỬA ĐÚNG | `W/logic.ts:80`, `S/LegoSessionService.java:466-481`. Tải lại trang thì thẻ hiện lại: PO-117 điểm 6 đã nhận | Có: IT `gradeNotice`; `logic.test.ts` "CR-S4-11"; UI |
| CR-S4-12 | SỬA CHƯA ĐỦ | `S/LegoSessionService.java:1243-1255`. (b) gõ "lớp 10" ở trang 2: đúng. (a) còn nguyên: số trang vẫn đếm tin "bài khác" ở cuối, bấm nút không thêm tin, nên "bài khác" → bấm "Lớp 11" vẫn ra trang 2 của danh sách mới | (b) có: IT `gradeTenKeepsPage`. (a) không có ca |
| CR-S4-13 | ĐÃ SỬA ĐÚNG | `S/LegoSessionService.java:1279-1287` | Có: IT `gradeOptionsCountOwn` |
| CR-S4-14 | ĐÃ SỬA ĐÚNG | `S/LegoImportService.java:329-331,400-411`; tệp thiếu dòng xem CR-S4-22 | Có: hai ca nạp tag lớp trong STEP (tệp rỗng, tệp vắng) |
| NG-1 | SỬA CHƯA ĐỦ | `S/LegoSessionService.java:420`: "lớp 10.", "tìm bài lớp 10" không hỏi AI nữa. Danh sách vẫn có thể đổi, xem CR-S4-18 | Ca `gradeTenKeepsPage` vẫn xanh dù mã sai: câu nền "thể tích khối chóp" đã có sẵn hành động "tính" |
| NG-2 | ĐÃ SỬA ĐÚNG | `S/LegoSessionService.java:763-795` cho "Tạo mới với AI"; đường nhận đề xuất xem CR-S4-16 | Có: IT `pastedStatementIsNotComposed` |
| NG-3 | ĐÃ SỬA ĐÚNG | `S/LegoSessionService.java:793`; chuỗi dài hơn xem NG-5 | Có: IT `changedAnswerNeverComposedAgain` |
| NG-4 | ĐÃ SỬA ĐÚNG | `S/LegoSessionService.java:821-848`. Chạy ví dụ của PO-116 điểm 3 ở mức đơn vị: ra lớp 12, chương trình cũ | Có: IT `warnsWhenMadeGradeDiffers` |
| Phạm vi 1: giữ nhiều mã băm | ĐÃ SỬA ĐÚNG | `:895-910` | Có: IT `composedByAi` |
| Phạm vi 2: hai chỗ ghi dấu, đọc phiên cũ | ĐÃ SỬA ĐÚNG | `:612`, `:795`; `:895` đọc cả chuỗi lẫn mảng | Có: IT `oldMarkShape`, `composedByAi` ("Dùng bài" của bản đã chốt) |
| Phạm vi 3: so "có trong tập" | ĐÃ SỬA ĐÚNG | `aiComposed()`, ngay dưới `:913` | Có: IT `composedByAi` |
| Phạm vi 4: `accept` | ĐÃ SỬA ĐÚNG | `:1089-1111`: xét dấu của đề trước, làm trước lệnh `return`, cắt trắng hai bên | Có cho luật dấu: IT `composedByAi` (đang false nhận nguyên văn vẫn false). Nháp chưa có sổ lời giải và việc cắt trắng: không có ca |
| Phạm vi 5: `undo` | KHÔNG CÒN ÁP DỤNG | Không phải sửa; `:1155` giữ nguyên | IT `composedByAi`, `changedAnswerNeverComposedAgain` |
| Phạm vi 6: hợp đồng §14.2 | ĐÃ SỬA ĐÚNG | `ux/FE-BE-CONTRACT.md` v1.15 | Tài liệu, không có ca |
| Phạm vi 7: ca `composedByAi` | ĐÃ SỬA ĐÚNG | `IT:342-385`, đủ các nhánh đã nêu | Chính là ca |
| Phạm vi 8: ca màn nhận nguyên văn (AC-S4-33) | CHƯA SỬA | `E` chỉ có ca sửa tay (`lego-grade.ui.spec.ts:251`) và ca vừa tạo (`lego.ui.spec.ts:63`) | Không có ca màn cho AC-S4-33, 47, 49; API thì có |

### Lỗi mới

| Mã | Mức | Tệp:dòng | Thao tác → sai → đúng | Tiêu chí | Xác nhận |
|---|---|---|---|---|---|
| CR-S4-15 | vừa | `S/LegoGrades.java:61-70` | Gõ không dấu "lang tru lop 11" → thẻ "Lớp 12", thẻ hình mất. "the tich khoi lang tru lop 12" → "Lớp 11". Chữ "tru" của "lăng trụ" bị đọc là "trừ"; luật chỉ chừa "khoi / hinh / mat tru" đứng cách một khoảng trắng. Đúng: "Lớp 11" + "Hình lăng trụ" như khi gõ có dấu. Do phần sửa gây ra. `parse_query.py` là bản đối chiếu nên phải sửa cùng luật. Gợi ý: chừa thêm "lang tru", hoặc chỉ nhận "tru" không dấu khi đứng đầu câu hay sau dấu câu | PO-110, PO-116 điểm 1 ("có hoặc không dấu") | Chạy |
| CR-S4-16 | vừa | `S/LegoSessionService.java:1105-1107` | "Tạo mới với AI" → gõ "thay đề bằng: <đề của thầy cô, tối đa 500 ký tự>" → AI đề xuất đúng chữ đó → bấm nhận → vẫn "AI soạn 100%", cả ở bản chốt. Phép so với chữ thầy cô đã gõ chỉ có ở "Tạo mới với AI", không có ở nhận đề xuất. Đúng: "AI soạn". Gợi ý: không đánh dấu khi cả đề mới nằm trong chữ thầy cô đã gõ | PO-111, PO-116 điểm 5, hợp đồng §14.2. PO-114 điểm 1 chỉ giữ dấu cho đề "do AI viết" | Đọc |
| CR-S4-17 | vừa, có từ trước | `S/LegoSessionService.java:1112-1115,1155-1159` | Nhận "sửa đáp số thành 80°" → bấm hoàn tác → màn vẫn hiện 80°, chốt đề thì lưu 80°. Nhận thì ghi đáp số vào phiên; hoàn tác chỉ trả đáp số trong sổ lời giải. Đúng: về đáp số cũ. Ca `changedAnswerNeverComposedAgain` có đi qua bước này nhưng chỉ kiểm cờ | PO-115 điểm 2: hoàn tác là về bản trước | Đọc |
| CR-S4-18 | nhẹ | `S/LegoSessionService.java:1248-1249`, `S/LegoGrades.java:72` | Ba đường làm danh sách đổi khi câu chỉ nói lớp 10: (a) đang ở trang 2, gõ "không lấy bài lớp 10" → về trang 1; (b) sau "chứng minh đường thẳng vuông góc với mặt phẳng hình chóp", gõ "tìm bài lớp 10" → chữ "tìm" ghi đè hành động "chứng minh", 12 bài đầu đổi thứ tự; (c) "bài tập lớp 10", "hình học lớp 10", "đề thi lớp 10" không được coi là câu chỉ nói lớp: vẫn hỏi AI và về trang 1 | AC-S4-62, AC-S4-13, hợp đồng §14.1 | (b) chạy phần thứ tự; (a), (c) chạy phần đọc câu, đọc phần trang |
| CR-S4-19 | nhẹ | `S/LegoGrades.java:59` | "bỏ lọc lớp và tìm hình trụ", "không lọc lớp nữa", "bỏ lọc lớp giúp tôi", và không dấu "bo loc lop di", "bo loc lop nhe" → thẻ lớp còn nguyên. PO-117 điểm 4 chỉ giới hạn cụm "bỏ lớp"; mã và hợp đồng áp cho cả "bỏ lọc lớp", "không lọc lớp" | PO-116 điểm 1 nhóm (a) | Chạy |
| CR-S4-20 | nhẹ | `S/LegoGrades.java:61-70` | "không lấy các bài lớp 12", "không lấy đề lớp 12", "không phải là lớp 12", "loại lớp 12", "bỏ các bài lớp 12" → lọc đúng "Lớp 12", ngược ý. "không lấy lớp 12, lớp 11 thôi" → bỏ lọc, đúng ra là lớp 11. Các cụm này chưa có trong danh sách của PO nên cần PO nhận hay thêm | Ý của PO-116 điểm 1 | Chạy |
| CR-S4-21 | nhẹ | `S/LegoSessionService.java:1103-1104` | Tạo mới (đề A) → nhận nguyên văn (đề B) → đổi đáp số của B → hoàn tác hai lần về A → "AI soạn", dù A chưa ai sửa. Đổi đáp số xoá dấu của mọi đề, không chỉ đề B. Sai về phía an toàn | Hợp đồng §14.2 "về lại đúng bản AI nguyên bản thì `true`" | Đọc |
| CR-S4-22 | nhẹ | `S/LegoImportService.java:408-411` | `GRADE.jsonl` bị cắt cụt đúng ranh giới dòng (ví dụ còn 10 dòng) → gỡ lớp của 3.640 bài còn lại, thoát mã 0, chỉ có dòng cảnh báo và số đếm. Tệp rỗng thì bị từ chối, tệp gần rỗng thì không. Gợi ý: từ chối gỡ khi số dòng ít hơn hẳn số bài | CR-S4-14 | Đọc |
| CR-S4-23 | nhẹ | `W/solution.ts:31` | "Dùng bài" với bài trộn (`lop11-056`: 9 bước tài liệu, 5 bước AI) → đầu khối bản nháp ghi "AI soạn"; ở bài gốc là "Từ tài liệu … · có bước AI bổ sung". Trước đợt sửa bản nháp không có đầu khối. 78 bài thuộc nhóm này | PO-115 điểm 6 (trộn giữ câu "có bước AI bổ sung") | Đọc |
| CR-S4-24 | nhẹ | `S/LegoSessionService.java:1470-1472`, `ux/FE-BE-CONTRACT.md` §14.4 | Thẻ gợi ý của bài kho toàn AI hoặc trộn trả `solutionSource` = `null`; hợp đồng ghi `ai`. Màn không dùng trường này nên chưa ai thấy; sửa một bên cho khớp | Hợp đồng §14.4 | Đọc; ca `sourceFollowsSteps` đang chốt giá trị rỗng |
| CR-S4-25 | nhẹ | `W/LegoPage.tsx:448`, `S/LegoSessionService.java:478-479` | 390 px, phiên mới, gõ "bỏ lọc lớp" → câu hỏi về hình hiện hai lần: trong thẻ câu hỏi và ở dòng báo dưới, vì `gradeNotice` lúc này chính là câu hỏi | Trùng chữ trên màn | Đọc |
| CR-S4-26 | nhẹ | `authoring/service/DraftChatService.java:359`, `solution/web/SolutionController.java:114` | Nháp "Tạo mới với AI" mở ở màn "Chỉnh nháp" hoặc "Soát lời giải" rồi đổi đáp số → "Soạn đề" không biết: vẫn hiện đáp số AI cũ và "AI soạn 100%", chốt theo đáp số cũ | PO-114 điểm 1 (đổi đáp số thì false) | Đọc |

### Nghi ngờ (chưa chứng minh)

| Mã | Tệp:dòng | Nội dung |
|---|---|---|
| NG-5 | `S/LegoSessionService.java:787-795` | Đề A, đổi đáp số → tạo ra đề B → tạo lại đúng A: phiên chỉ giữ mục của đề vừa tạo nên không còn biết A đã đổi, cờ thành true. "Bỏ" rồi tạo lại cũng vậy. Trái câu chữ hợp đồng §14.2, nhưng đáp số lúc đó là của lượt AI giải mới. PO chọn: sửa câu hay sửa mã |
| NG-6 | `S/LegoSessionService.java:763-770` | "Chữ thầy cô đã gõ" chỉ gồm tin nhắn, ghi chú và đề đang mở không do AI tạo. Thiếu: chữ sửa tay lúc nhận đề xuất, chữ sửa ở màn "Chỉnh nháp", đề từ ảnh đã bấm "Bỏ". AI trả lại đúng các chữ này thì có thể thành "100%" |

### Các chỗ phải nhìn kỹ

**(a) Mọi đường ghi đề, đáp số, lời giải.** Cờ của bản nháp không lưu sẵn: mỗi lần xem, máy chủ so mã băm chữ đề đang có với tập dấu, nên đổi CHỮ ĐỀ ở bất kỳ màn nào cũng tự về false. Bản đã chốt ghi cờ một lần, cùng đề, đáp số và số phiên bản lời giải; phiên bản lời giải không ghi đè được.

| Đường ghi | Đổi gì | Cờ |
|---|---|---|
| `…/create` | đề, lời giải | Tính lại; NG-5, NG-6 |
| `…/accept`, đề xuất chỉnh đề | đề, có thể cả lời giải | Tính lại; hở CR-S4-16 |
| `…/accept`, đổi đáp số | đáp số | Xoá mọi dấu; CR-S4-21 |
| `…/undo` | đề, đáp số sổ | Theo bản đang hiện, đúng; đáp số không về, CR-S4-17 |
| `…/use` | nháp mới từ bài | Lấy cờ của bản đã chốt khi nháp còn cùng sổ; bài kho false |
| `…/solve` | lời giải, đáp số | Dấu giữ nguyên, phần giải là của AI: đúng |
| `…/discard`, `…/reject` | không đổi chữ | Bỏ phiên thì xoá dấu; bác thì giữ |
| `…/save` | ghi bản chốt | Tính lúc chốt; lưu lại đúng đề cũ thì giữ bản lần đầu |
| `…/items/{code}/solve` | thêm lời giải cho bài chưa có | Luôn false |
| Màn "Thêm đề": `PUT /drafts/{id}`, `…/supplement` | đề | Tự về false |
| Màn "Chỉnh nháp": nhận đề xuất chỉnh đề | đề | Tự về false, kể cả nhận nguyên văn (an toàn, nhưng khác PO-114 điểm 1) |
| **Màn "Chỉnh nháp": nhận đổi đáp số** | đáp số sổ | **KHÔNG tính lại**, CR-S4-26 |
| **Màn "Soát lời giải": `…/stated-answer`, `…/use-machine-answer`** | đáp số sổ, phiên bản mới | **KHÔNG tính lại**, CR-S4-26 |
| Màn "Soát lời giải": thêm phiên bản, dùng lại phiên bản | lời giải (phiên bản mới) | Không tính lại; "Soạn đề" vẫn trỏ và hiện phiên bản AI cũ nên cờ khớp phần đang hiện |
| Kho dùng chung, biến thể, nạp kho | tài liệu khác hoặc bài kho | Không đụng bản nháp và bản chốt; bài kho luôn false |

**(b) Phiên cũ dạng một chuỗi:** đọc được, và chuyển sang mảng ở lần ghi kế.
**(c) Câu nói lớp:** hơn 70 câu dò. Đúng: "với / đến", "khối 12 mặt / đỉnh / cạnh", "khối 12 mặt cầu / phẳng", "bỏ lớp sơn trên hình trụ", "lớp 12, bỏ lớp 11". Sai: CR-S4-15, 18, 19, 20.
**(d) `gradeNotice`:** khác null chỉ ở phản hồi gửi tin khi chưa có nháp, trong ba trường hợp: có chọn lớp 10; nêu cả hai lớp; câu chỉ nói lớp mà không còn thẻ. Xem lại, đổi thẻ và lúc đã có nháp đều null. Màn không so chữ ở phần lớp; `W/logic.ts:63` còn tìm chữ "đang dựng" trong câu lỗi 409, có từ trước.
**(e) Lớp của bản lưu nguyên văn:** tính lúc đọc nên đúng cả bản đã lưu trước đây. Kho có một cặp đề trùng chữ, cùng lớp, nên không có va chạm. Bản đã lưu trước đây không có ca riêng (AC-S4-71).
**(f) Nạp kho:** tệp vắng, rỗng: từ chối, giữ lớp cũ, thoát mã 1. Thiếu dòng: CR-S4-22.
**(g) Nguồn theo bước:** xếp hạng, đọc bài, thẻ gợi ý và lưu bài đều lấy nguồn các bước trước; nhãn mức bài chỉ còn dùng khi bài chưa có bước. Còn lệch: CR-S4-23, 24.
**(h) 390 px và CSS mới:** đọc mã, không thấy lỗi chắc chắn ngoài CR-S4-25.

### Chưa soát
- Đã chạy, trong bản sao riêng ở `8168773` (đã xoá): `LegoParserTest` (bộ "lop" 39/39), `LegoNavigatorTest` 727/727, `LegoGradesTest` 3650/3650, `LegoBriefTest`; ca dò câu nói lớp, thứ tự gợi ý, lớp của đề AI; `logic.test.ts` và `solution.test.ts` 66/66.
- Chỉ đọc mã: mọi ca tích hợp và ca màn, luồng `aiComposed`, hoàn tác, nạp kho, số trang. CR-S4-16, 17, 21…26 chưa được tái hiện trên máy chủ thật.
- Chưa mở trình duyệt: màn 390 px, chỗ thanh dưới có nhãn, trình đọc màn hình.
- Không gọi AI thật. CR-S4-16 cần AI trả đúng nguyên chữ thầy cô dán.
- Không soát từng dòng nội dung hai tệp đối chiếu sinh lại; chỉ biết Java khớp Python, nên lỗi có ở cả hai bên (như CR-S4-15) thì ca vẫn xanh.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-29 | Soát lại phần sửa tới `8168773`: 21 đúng, 3 chưa đủ, 1 chưa sửa, 1 không còn áp dụng; lỗi mới CR-S4-15…26, NG-5, NG-6 (K-GEOSOL129). Nội dung v1.00 giữ nguyên | (Tech Lead) Ben |
| v1.00 | 2026-12-29 | Bản đầu, soát tới `43fccc0` | (Tech Lead) Ben |
