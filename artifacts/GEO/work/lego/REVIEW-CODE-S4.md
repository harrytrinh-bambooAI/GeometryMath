# Soát code app SOL-S4: lớp, lọc lớp, "AI soạn 100%", icon nguồn (K-GEOSOL121) · (Tech Lead) Ben

Phiên bản: v1.00 · 2026-12-29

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu, soát tới `43fccc0` | (Tech Lead) Ben |
