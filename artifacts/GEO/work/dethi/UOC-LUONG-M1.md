**Tổng ước: 15,5 – 31,25 ngày công, hợp lý 21,25 (kế hoạch 16).** Lệch +5,25: máy chủ +2,25 (kho không cho đọc đáp án, nộp và lưu tranh nhau, hàm so đáp số không gọi được từ ngoài), màn hình +2 (thiếu màn danh sách bài của em, tự lưu khi mất mạng), kiểm thử +1.
**Cập nhật v1.01 (mục 7): thêm PO-98…PO-100, tổng M1 thành 17,25 – 34,75 ngày công, hợp lý 23,75.**
Phiên bản: v1.01 · 2026-12-31 · (Tech Lead) Ben · thẻ K-GEOEX8, K-GEOEX27 · nguồn: `KE-HOACH.md` v1.03, `M1-STORY.md` v1.04, `HIEN-TRANG.md` v1.00, mã nhánh `worktree-geo-input-lego` ngày 31/12

**Cách đọc.** Đọc mã, không chạy app, không chạy test; ngày công là phán đoán của tôi theo khối lượng thấy trong mã, chưa có số đo. Đơn vị là ngày công người, cùng đơn vị với kế hoạch, không phải giờ agent chạy. Chưa kể sửa lỗi sau khi anh Harry thử (kế hoạch cũng không kể).

Viết tắt: `EX/` = `app/server/src/main/java/vn/geo/server/exam/internal/` · `AS/` = `…/server/assessment/internal/` · `LG/` = `…/server/content/internal/lego/` · `SV/` = `…/vn/geo/server/` · `W/` = `app/web/src/` · `DB/` = `app/server/src/main/resources/db/migration/`.

## 1. Đề xuất kiến trúc (mọi con số dưới đây dựa vào đây)
**Làm bảng và module riêng `quiz`, không nới bảng `graded_assignment`.** Story B01 để ngỏ "sửa bảng này hay bảng riêng".
- Bảng cũ bắt buộc rubric (`DB/V625__s5e4_rubric_graded_assignment_image.sql:69`), truy vấn đọc nối cứng với rubric (`AS/assign/repo/GradedAssignmentRepository.java:75`), và 10 lớp truy vấn ở 3 module dùng bảng này (nộp ảnh, chấm tay, AI chấm, KPI, lỗi của lớp). Nới bảng thì phải soát cả 10.
- Bảng riêng thì mã bài trắc nghiệm không có ở đường cũ, nên đường cũ trả NOT_FOUND (B04-FC14) mà không phải sửa; cờ chấm ảnh cũng không cần tách.
- Giá phải trả: bản 2 (trắc nghiệm + tự luận chung một đề) cần thêm một cột nối hai bài để cộng tổng điểm; mã BC-nn cũng không dùng chung.
- Ba bảng mới: `quiz_assignment`, `quiz_attempt` (UNIQUE bài + em), `quiz_answer` (UNIQUE lượt + câu). Migration cao nhất hiện là V894.

## 2. Bảng 23 lát
Ước: thấp / hợp lý / cao (ngày công). KH = kế hoạch. CSDL = có đổi cơ sở dữ liệu. "Sau" là phụ thuộc tôi đề xuất, có chỗ khác kế hoạch.

| Lát | Có sẵn trong mã | Phải thêm | CSDL | Sau | KH | Ước |
|---|---|---|---|---|---|---|
| T1 Khung chọn câu, duyệt | màn `W/features/s5e2/ExamFormPage.tsx`, `ExamSetPage.tsx` | ngăn thư viện, ô "đã kiểm" | không | - | 0,5 | 0,5 / 0,5 / 0,75 |
| T2 Khung giao, làm bài | `W/features/s5e4/assign/GradedPage.tsx` | màn làm bài, **danh sách bài của em**, mất mạng, khoá | không | - | 0,75 | 0,75 / 0,75 / 1 |
| T3 Khung kết quả | bố cục `W/features/s3e3/` | bảng em × câu, "tạm tính" | không | - | 0,5 | 0,25 / 0,5 / 0,75 |
| B1 Công tắc | kiểu cờ `AS/assign/web/GradedAssignmentController.java:33`; danh sách cờ `SV/settings/internal/service/FeatureService.java:14` | một khoá mới và trường `quizEnabled`; bảng riêng nên không tách cờ cũ | không | - | 0,5 | 0,25 / 0,25 / 0,5 |
| B2 Lọc, liệt kê thư viện | `LG/repo/LegoCatalogRepository.java:109,163`; nhãn `LG/service/LegoIndex.java` | cột "dùng được / lý do loại / đáp án do AI" tính lúc nạp kho; API lọc, phân trang, tìm chữ | **có** | - | 0,75 | 0,75 / 1,25 / 2 |
| B3 Chép câu vào đề | khuôn câu `EX/domain/Assembler.java:244-286`; đọc đáp án `LegoCatalogRepository.java:203,221,375` | cổng `content.api`, chuyển khuôn, chống trùng, ca xuất DOCX / PDF với câu thư viện | không | B2 | 0,75 | 0,75 / 1 / 1,5 |
| B4 Lập, duyệt đề thư viện | tạo và duyệt `EX/service/ExamSetService.java:66,174`; `matrix_code` không khoá ngoại nên đặt được giá trị riêng (`DB/V505__s5e2_exam_bank_sets.sql`) | đường tạo không ma trận, kiểm tổng 10 lúc duyệt, dấu đã kiểm (ghi trong JSON của câu), khoá khi duyệt | không | B3 | 0,75 | 0,75 / 1 / 1,5 |
| B5 Chấm TN, ĐS | thang ở `materials/de-thi/ma-tran/TN-THPT-764.json` | hàm thuần, bảng ca | không | - | 0,5 | 0,25 / 0,25 / 0,5 |
| B6 So đáp số | `LG/service/CauSoDapAn.java:265` | đưa ra khỏi module `content`, ba kết quả, 55 ca + ca khuôn ngân hàng | không | - | 0,75 | 0,75 / 1 / 1,5 |
| B7 Giao bài | kiểm đề đã duyệt `SV/exam/api/ExamSetGuard.java`; lớp của mình, lớp lưu trữ `GradedAssignmentRepository.java:86-90` | bảng bài giao, giờ mở, số phút, công bố tự đặt, cảnh báo hai lớp | **có** | B1 (**bỏ B4**) | 0,75 | 0,5 / 0,75 / 1 |
| B8 Lượt làm, đề gửi em | mẫu quan hệ lớp `GradedAssignmentRepository.java:177` | bảng lượt làm; cổng `exam.api` đọc đề; khuôn dữ liệu riêng cho em; test quét khoá cấm | **có** | B7 | 0,75 | 0,75 / 1 / 1,5 |
| B9 Lưu, nộp, chấm | mẫu gửi lại của `ChoiceService` | bảng đáp án, số thứ tự bản lưu, khoá dòng, chốt khi hết giờ, chấm lại bản muộn, móc lùi giờ cho test | **có** | B8, B5 (B6 nối sau) | 0,75 | 1 / 1,5 / 2,25 |
| B10 Cổng khoá | mẫu bộ lọc `SV/aigateway/internal/web/ClassAiSwitchFilter.java:34-125` | bộ lọc theo danh sách cho phép, test 20 dòng, liệt kê đường mở | không | B8 | 0,75 | 0,5 / 1 / 1,5 |
| B11 API kết quả | quyền chủ lớp (chép kiểu `GradedAssignmentService.java:248`) | kết quả lớp, bài từng em, chặn trước công bố; đường cũ không phải sửa | không | B9 | 0,75 | 0,75 / 1 / 1,5 |
| F1 Chọn câu | `ExamFormPage.tsx`, `MathText` | ngăn thư viện, lọc, trang, giỏ câu, điểm từng phần | không | T1, B3 | 0,75 | 0,75 / 1 / 1,5 |
| F2 Màn duyệt | `ExamSetPage.tsx` (chưa hiện đáp án) | đáp án từng câu, từng ý, ô kiểm, nhãn AI, ẩn "Thay câu" với câu thư viện | không | T1, B4 | 0,75 | 0,5 / 0,75 / 1 |
| F3 Màn giao | biểu mẫu `GradedPage.tsx` | màn riêng trong thư mục mới, cờ web riêng | không | T2, B7 | 0,5 | 0,5 / 0,5 / 0,75 |
| F4 Màn làm bài | `W/shared/math/MathText.tsx` | **danh sách bài của em**, ba loại câu, hàng phím ký hiệu, nhảy câu, xác nhận nộp | không | T2, B8 (**bỏ B9**) | 0,75 | 1 / 1,5 / 2 |
| F5 Tự lưu, mất mạng | nháp trên máy `W/features/s5e4/submit/draft.ts` | hàng đợi gửi lại, đồng hồ theo máy chủ, chữ khoá ở mọi màn của em | không | F4, B9, B10 | 0,75 | 1 / 1,5 / 2,5 |
| F6 Màn kết quả | bố cục `s3e3` | hai màn mới (thầy, em) | không | T3, B11 | 0,75 | 0,75 / 1 / 1,5 |
| Q1 Ca thử A, B01–B03 | - | - | - | - | 0,75 | 0,75 / 1 / 1,25 |
| Q2 Ca thử B04, D, E, F | - | ca khuôn đáp án ngân hàng, ca tranh nhau | - | - | 0,75 | 1 / 1,25 / 1,5 |
| E2E Một vòng mỗi kho | móc test chặng 5 | lùi giờ bằng móc: đề ngắn nhất 5 phút, cộng chờ 2 phút | - | mọi lát | 0,75 | 0,75 / 1 / 1,5 |

| Vai | Kế hoạch | Thấp | Hợp lý | Cao |
|---|---|---|---|---|
| Designer | 1,75 | 1,5 | 1,75 | 2,5 |
| Dev BE | 7,75 | 7 | 10 | 15,25 |
| Dev FE | 4,25 | 4,5 | 6,25 | 9,25 |
| QC | 1,5 | 1,75 | 2,25 | 2,75 |
| Tester | 0,75 | 0,75 | 1 | 1,5 |
| **Cộng** | **16** | **15,5** | **21,25** | **31,25** |

## 3. Kế hoạch hiểu sai mã hoặc bỏ sót
**Nặng (đổi ước hoặc đổi việc)**
1. **Hàm so đáp số không gọi được từ ngoài.** Kế hoạch và D02 dựa trên `CauSoDapAn`, nhưng lớp này chỉ dùng trong gói của nó (`CauSoDapAn.java:21`) và luật kiến trúc cấm module khác đụng `internal` (`app/server/src/test/java/vn/geo/server/quality/ArchitectureTest.java:49`). Phải chuyển sang `content.api` hoặc viết lại phần đọc số.
2. **Bộ 55 ca chưa có khuôn đáp án của ngân hàng.** Ngân hàng ghi đáp án bằng LaTeX, có chữ đơn vị `\text{ cm}`. Tôi cho từng đáp án trong 812 câu trả lời ngắn tự so với chính nó bằng `compare()` của `check_solutions.py`: **106 câu (13 %) không đọc được**, đều có đơn vị cm. Đây là bản Python; `CauSoDapAn` là bản viết lại, chưa chạy. Không sửa thì em làm đúng vẫn "chờ thầy cô", mà bản 1 không có nút để thầy cô quyết: điểm "tạm tính" mãi. Đạt 55 / 55 chưa đủ để nhận B6; thêm điều kiện 812 / 812 đáp án tự khớp.
3. **Kho không cho app đọc hàng loạt đáp án và cờ lời giải.** App chỉ có quyền đọc các cột không chứa đáp án (`DB/V881__lego_catalog.sql:77`); đáp án đọc từng câu qua hàm dành cho giáo viên (`:66`), lời giải từng bước cũng vậy (`DB/V888__lego_item_solution.sql:26`). Lọc L2–L4 trên 3.650 câu vì vậy phải tính lúc nạp kho rồi ghi thành cột: B2 **có đổi cơ sở dữ liệu và phải nạp lại kho**, kế hoạch không nêu.
4. **Luật L2 không dùng lại được `blocksAnswer`.** Hàm này chỉ chặn 3 cờ (`LG/service/LegoStepSolutions.java:96-101`); L2 cần 6. Thiếu: `nghi-dap-an-nguon-sai`, `de-mau-thuan`, `nhieu-dap-an`.
5. **Tệp `solutions/COMPARE.jsonl` chưa vào git** (`git status` báo tệp lạ), và mã nạp kho không đọc nó. Số 2.194 chạy lại đúng trên máy này, nhưng trên máy sạch script đếm sẽ dừng vì thiếu tệp. Nên tính "đáp án lệch" ngay lúc nạp kho.
6. **Không lát nào làm màn danh sách bài của em.** B01-SC1 đòi em thấy bài trước giờ mở, kế hoạch gán cho F3 là màn của thầy; tôi cộng vào F4.
7. **Đề ngân hàng không có lời giải từng bước.** Chỉ 78 câu tự luận có hướng dẫn chấm (`HIEN-TRANG.md` c2), mà bản 1 loại tự luận. Sau công bố, em làm đề ngân hàng chỉ thấy đáp án: cần câu chữ cho trường hợp này, và nói trước với anh Harry.

8. **Mục D02 của story đã cũ một phần:** lỗi `12 cm3` thành 123 trong `AnswerExpr` đã sửa ở thẻ K-GEOEX6 (commit 31/12 01:17, `SV/geometry/api/AnswerMatch.java:94`). Hàm này dùng được từ module khác, là chỗ hợp lý để bỏ đơn vị cho B6.

**Quyền**
- Duyệt đề hiện không kiểm gì (`ExamSetService.java:174-182`): thiếu kiểm tổng 10 và câu AI chưa kiểm. A02-FC1, FC2 là mã mới.
- "Duyệt rồi thì cố định" chỉ giữ bằng một lần đọc trạng thái (`ExamSetService.java:137`), sau đó ghi đề không kèm điều kiện nháp (`EX/repo/ExamSetRepository.java:161`). Bấm "Thay câu" và "Duyệt" cùng lúc thì đề đã duyệt vẫn có thể bị đổi. B4 phải khoá dòng.
- `GET /api/exams/{id}` đã chỉ cho giáo viên chủ đề (`ExamSetService.java:104-106`): B04-FC1 có sẵn, chỉ cần test.
- Cờ phía web: hàm `allows` đòi bật chấm ảnh cho mọi tính năng (`W/shared/flags/flags.ts:13`). Không sửa thì bật làm đề mà menu vẫn ẩn (hỏng F04-SC2).

**Nộp trùng và tự lưu**
- Kế hoạch không nói **lệnh nộp phải kèm toàn bộ đáp án**. Tự lưu trễ tới 3 giây, nên em chọn câu cuối rồi bấm nộp ngay thì mất câu đó.
- Bấm nộp hai lần, hoặc mạng rớt sau khi máy chủ đã nhận: lần sau nên trả lại đúng trạng thái "đã nộp", không báo lỗi. Chỉ gửi **đáp án mới** sau khi nộp mới là 409 (B02-FC1).
- Lưu và nộp tới cùng lúc: phải khoá dòng lượt làm trước khi ghi, có ca test hai luồng.

**Đồng hồ**
- Tự nộp: chọn chốt khi đọc, không dùng job. Bài quá hạn được tính là đã nộp ngay lúc thầy hoặc em mở, đúng F04-SC1 "không job nào chạy" và B04 "không chờ job".
- App dùng một đồng hồ chung (`SV/common/config/AppConfig.java:12`), test đơn vị giả giờ được. E2E thì cần móc lùi giờ riêng, đã tính vào B9.

**Khoá AI khi đang thi**
- Vị trí bộ lọc: phải sau bước đăng nhập (số 20) và trước công tắc AI lớp (23), hạn mức hỏi đáp (24, `SV/aigateway/internal/web/quota/StudentQaQuotaFilter.java:43`), nếu không vẫn trừ lượt. Số 21–24 đã dùng hết, phải dời số.
- Danh sách cho phép còn thiếu `GET /api/v1/me/settings` (`W/shared/theme/theme.ts:58`). Thông báo (`W/features/s3e4/api.ts:64`) sẽ bị chặn: web phải im, không hiện lỗi đỏ.
- Đường không qua đăng nhập: `/api/v1/auth/`, `/health`, `/actuator` (`SV/common/security/AuthFilter.java:30`), `/api/v1/share/…` (`SV/content/internal/export/web/ShareLinkPublicFilter.java:52`), ảnh ký (`AS/storage/web/SignedImageFilter.java:39`). Nội dung link chia sẻ chưa soát, để B10.

**Chấm lại:** bản 1 chỉ cần chấm lại một lượt (bản muộn). Lưu đáp án thô và số phiên bản luật chấm từ đầu thì bản 2 chấm lại cả lớp không phải đổi bảng.

**Số câu đủ theo dạng**
- Tổng 2.194 (TN 1.523, ĐS 320, TLN 351) tôi chạy lại, khớp.
- Tròn xoay trong thư viện: ĐS 3, TLN 6. Lý thuyết: ĐS 3, TLN 3. Không lập nổi một đề 12 / 4 / 6 riêng tròn xoay hay riêng lý thuyết.
- Ngân hàng: 11 / 19 chủ đề không có câu ĐS, 4 trong số đó cũng không có TLN (đồ thị hàm số, lượng giác, đường thẳng và mặt phẳng Oxyz).

**"Số mã đề khoá ở 1":** không khoá ở API tạo đề. Màn `/gv/ra-de` không sau cờ và đang cho 1–8 mã; khoá ở đó là làm hỏng tính năng đang có. Chỉ buộc chọn một mã lúc giao.

**Đề xuất cho PO (chưa đổi story):** (a) bản 1 mỗi đề lấy từ một kho, không trộn; (b) thêm điều kiện nhận B6 ở mục 2 trên; (c) đưa nút "chấp nhận cách viết" (D02-SC4) lên bản 1 nếu thử thấy nhiều câu "chờ".

## 4. Thứ tự làm, hai người song song
Đổi chính so với kế hoạch: **đi trọn vòng bằng ngân hàng trước, thư viện nối sau.** Ngân hàng đã tạo và duyệt được đề trên màn hiện có, nên giao, làm, chấm không phải chờ B2–B4. Rủi ro của B2 được thử riêng, sớm (mục 5).

| Ngày | Người 1 (chỉ `app/server`) | Người 2 (chủ yếu `app/web`) | Xem được |
|---|---|---|---|
| 1 | B1, B7 | B6 (tệp mới, riêng gói so đáp số) | - |
| 2 | B8 | F3, bắt đầu F4 | giao được đề |
| 3 – 4 | B5, B9 | F4 | **Mốc 1** (khoảng ngày 3,5): em mở đề, chọn đáp án trên điện thoại |
| 4 – 5 | B11 | F5 (tự lưu) | mất mạng không mất bài |
| 5 – 6 | B10 | F6, chữ khoá của F5 | **Mốc 2** (khoảng ngày 6,5): trọn vòng với ngân hàng |
| 6 – 9 | B2, B3, B4 | F1, F2 (dựng trước trên dữ liệu tạm) | **Mốc 3** (khoảng ngày 10): thêm thư viện |
| 10 – 11 | sửa lỗi | sửa lỗi | E2E, anh Harry thử |

- **Mốc 1 sau 6 lát:** T2, B1, B7, B8, F3, F4. Ở mốc này đáp án chưa lưu lên máy chủ, chưa có điểm. Theo thứ tự của kế hoạch, màn làm bài phải chờ tới đợt 5.
- **Mốc 2 thêm 7 lát:** T3, B5, B6, B9, B10, B11, F5, F6 (T3 của Designer không tính). Bản xem nội bộ có thể bỏ B10 để có điểm sớm hơn, nhưng không giao cho em nào trước khi có B10.
- Designer làm T2, T3 trước, T1 sau. QC viết Q1, Q2 từ ngày 1.
- **Tệp dễ giẫm:** `application.yml`, `FeatureService.java`, `W/shared/flags/flags.ts`, `W/features/index.ts`: người 1 sửa hai tệp đầu, người 2 sửa hai tệp sau, một lần ở B1 / F3. Số migration: V895–V896 cho `quiz`, V897 cho thư viện. Màn mới đặt ở thư mục mới, không sửa `s5e4`.

## 5. Ba rủi ro lớn nhất và cách thử rẻ
| # | Rủi ro | Hậu quả | Thử rẻ (trước khi vào lát) | Dấu hiệu dừng |
|---|---|---|---|---|
| R1 | So đáp số: máy "chờ" quá nhiều hoặc chấm sai | điểm "tạm tính" không ai gỡ được ở bản 1 | 0,25 ngày: chạy 812 đáp án ngân hàng và 351 đáp án thư viện, mỗi đáp án so với chính nó và 3 cách gõ của học sinh | còn trên 2 % không đọc được, hoặc có 1 câu sai chấm thành đúng |
| R2 | Lưu, nộp, hết giờ, bản muộn, hai máy tranh nhau | mất bài hoặc điểm nhảy | 0,5 ngày: dựng B9 tối thiểu với bảng thật, bắn song song lưu và nộp 200 lần, giả giờ ở giây 119 và 120 | mất một đáp án, hoặc có hai lượt làm |
| R3 | Chép câu thư viện: thiếu quyền đọc, công thức vỡ, thiếu đáp án | B2–B4, F1, F2 làm lại | 0,25 ngày: script chuyển đủ 2.194 câu sang khuôn `cau[]`, đếm câu đủ 4 phương án / 4 ý / đáp án; vẽ 30 câu ngẫu nhiên bằng `MathText` | dưới 99 % chuyển được, hoặc trên 1 / 30 câu vẽ sai |

Ba phép thử tổng 1 ngày, đã nằm trong ước của B6, B9, B2. Nên làm R1 và R3 ngay khi anh Harry duyệt.

## 6. Độ tin cậy
Cao: chỗ có tệp:dòng, số câu, 106 / 812. Vừa: ước B, F. Thấp: F5 và B9 (phụ thuộc kết quả R2), E2E. Giả định: người làm đã quen mã này; Designer xong T2 trước ngày 2; không đổi phạm vi 72 tiêu chí.

## 7. Cập nhật sau PO-98…PO-100 (K-GEOEX27)
Nguồn: `PO-DECISIONS.md` PO-98…100, `UX-DE-THI.md` v1.04 mục 7, `API-M1.md` v1.04, mã ngày 31/12 (commit e99c4ccd). Đọc mã, không chạy. Thay cho các dòng B2, B3, B4, F1, F2 ở mục 2; mục 1–6 giữ nguyên, không ước lại lát khác.

| Phần | Cũ (thấp / hợp lý / cao) | Mới | Lý do đổi |
|---|---|---|---|
| B2 Lọc, liệt kê thư viện | 0,75 / 1,25 / 2 | 1 / 1,5 / 2,25 | UX cần số câu loại theo từng lý do, cờ đáp án AI và trạng thái "Kho chưa nạp" (kể cả thiếu tệp so đáp án). `has_figure` đã có cột (V894); "đáp án lệch" thì chưa: mã nạp không đọc `COMPARE.jsonl`, tệp vẫn chưa vào git |
| B3 Chép câu vào đề | 0,75 / 1 / 1,5 | 0,75 / 1 / 1,5 | thêm trả MSG-DT-39 kèm mã câu hỏng, nhỏ |
| B4 Lập, đọc, đánh dấu, duyệt | 0,75 / 1 / 1,5 | 1 / 1,25 / 1,75 | bỏ dấu "đã kiểm" (DQ-7); công tắc tắt thì không duyệt được đề còn câu AI chưa kiểm; "Thay câu" từ chối đề thư viện (PO-100) |
| B4b Sửa đề nháp (mới, PO-99) | - | 0,5 / 0,75 / 1 | API ghi đè cả đề nháp, cùng thân và luật kiểm như tạo; câu giữ lại còn dấu đã kiểm, câu bỏ rồi thêm lại thì mất; khoá dòng để không đua với "Duyệt"; từ chối đề đã duyệt, đề người khác. Kho đề hiện chỉ sửa từng mã và báo cáo (`updateVariant`, `updateReport`), chưa sửa được tên, phút |
| F1 Chọn câu | 0,75 / 1 / 1,5 | 1 / 1,5 / 2,25 | "Số câu cần" và báo thiếu / thừa (PO-98, chỉ web); chế độ sửa `?de=`, nạp lại đề, "Lưu đề nháp" (PO-99) |
| F2 Màn duyệt | 0,5 / 0,75 / 1 | 0,75 / 1 / 1,5 | "Bỏ câu", "Thêm / bỏ câu", bỏ dấu, chữ khi công tắc tắt |

**Còn phải làm cho thư viện:** Dev BE 3,25 / 4,5 / 6,5 (cũ 2,25 / 3,25 / 5); Dev FE 1,75 / 2,5 / 3,75 (cũ 1,25 / 1,75 / 2,5). Thêm QC 0,25 / 0,25 / 0,5 và Tester 0 / 0,25 / 0,25 cho ca sửa đề nháp và công tắc tắt. **Tăng thêm 1,75 / 2,5 / 3,5**, tổng M1 17,25 / 23,75 / 34,75.

- PO-98 không tốn công máy chủ: "Số câu cần" không gửi, không lưu.
- Phần PO-99 riêng (B4b + phần sửa ở F1, F2) khoảng 1 / 1,5 / 2 ngày công. Muốn cắt thì cắt phần này: thầy phải tạo đề mới khi muốn bỏ một câu.
- Thứ tự: B2 → B3 → B4 → B4b, một người (cùng tệp `ExamSetService`, `ExamSetRepository`); F1, F2 dựng song song trên dữ liệu tạm.
- Cần trước B2: quyết định đưa `COMPARE.jsonl` vào git hay tính "đáp án lệch" ngay lúc nạp (tôi đề nghị tính lúc nạp, mục 3 điểm 5).
- Độ tin cậy vừa. Phần PO-99 thấp hơn vì chưa có hợp đồng API.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: ước 23 lát, chỗ kế hoạch lệch mã, thứ tự làm, ba rủi ro | (Tech Lead) Ben |
| v1.01 | 2026-12-31 | Mục 7: ước lại B2–B4, F1, F2 theo PO-98…PO-100, thêm B4b sửa đề nháp | (Tech Lead) Ben |
