# Ca thử bản 1: đề trắc nghiệm từ kho, giao, làm, chấm
Phiên bản: v1.00 · 2026-12-31 · (QC) Alice · thẻ K-GEOEX17 · nguồn: `M1-STORY.md` v1.05, `KE-HOACH.md` v1.04, `API-M1.md` v1.02, `UX-DE-THI.md` v1.01, PO-86, PO-88, PO-90 (PO thắng khi vênh) · chỉ thiết kế, chưa chạy ca nào · chưa được QC lead duyệt

## 0. Cách đọc và chuẩn bị chung
- Kiểm phủ: `python3 artifacts/GEO/work/dethi/tools/phu_tc.py` (thêm `--ghi` để viết lại bảng phủ ở mục 4).
- **Ưu tiên:** Cao (lộ đáp án, sai điểm, mất bài, sai quyền) · TB · Thấp · **Bản 2** (tiêu chí "Để sau" ở mục 9 của story: viết sẵn, không chạy ở bản 1).
- **Ca tự động:** `Lớp#hàm` (máy chủ), `UT:` (đơn vị web), `E2E:` (`app/e2e/tests/dethi` hoặc `s5e2`). "một phần" = ca tự động chưa kiểm hết cột Mong đợi. Trống = chưa có. Tên lấy từ đọc mã ở commit 776078bc, chưa chạy lại.
- **Tài khoản giả:** `GV-1` (chủ lớp `11A-thử`, `11B-thử`), `GV-2` (thầy khác); `HS-1`, `HS-2` (lớp 11A-thử), `HS-3` (11B-thử), `HS-X` (không lớp nào).
- **Cờ:** `GEO_DETHI_QUIZ_ENABLED=true`, `GEO_DETHI_LIBRARY_ENABLED=true` trừ khi ca ghi khác. AI giả lập.
- **Đề `Đ-1`** (tổng 10, 15 phút): câu 1, 2 TN 1,0 (đáp án B, C); câu 3 ĐS 4,0 (Đ,S,Đ,S); câu 4, 5 TLN 2,0 (`0,5`; `1,41` làm tròn 2 chữ số). Ca tự động dùng đề mẫu của story; chạy tay bằng câu kho thì chọn `bs2-28` (B), `l11d4-232` (C), `bs1-29` (Đ,S,Đ,S), `l11d9-13` (`0,5`), `oxd5-4` (`1,73`, làm tròn hàng phần trăm; thay cho `1,41`).
- **Giờ trong ca** (mở 08:00, hạn 09:00, công bố 09:02) là giờ tương đối: dựng bằng `openAt/dueAt` quanh bây giờ rồi lùi giờ bằng `POST /test-hooks/dethi/shift` (chỉ profile `test`, `e2e`), không ngồi chờ.
- **Thư mục gọi API:** thân yêu cầu và mã lỗi theo `API-M1.md`.

## 1. Q1: tạo đề từ kho (A01–A03)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-001 | A01-SC1 | Cao | GV-1 mở `/gv/ra-de` → nguồn "Thư viện" → lọc chuyên đề "Oxyz" + loại "Trả lời ngắn" | thư viện đã nạp | Mọi dòng là TLN Oxyz; 0 câu có hình hoặc đáp án lệch; mỗi dòng có tên nguồn và mức "chưa gắn" | |
| TC-DT-002 | A01-SC1 | TB | Cùng màn, lọc chữ trong đề không khớp câu nào | chữ `zzqqxx` | Danh sách trống, bộ lọc còn nguyên, không lỗi đỏ | |
| TC-DT-003 | A01-SC2 | Cao | GV-1 lập đề có câu thư viện X, duyệt, giao; kho sửa chữ và đáp án X rồi nạp lại; HS-1 làm và nộp đáp án **cũ** | `l11d9-13`: sửa đáp án thành `0,6` ở bản chép kho thử | Màn duyệt, màn làm vẫn chữ cũ; gõ `0,5` được đúng, `0,6` sai (bắt bản sai: chấm theo kho thay vì bản chép) | |
| TC-DT-004 | A01-SC3 | Cao | Chọn nguồn "Ngân hàng", ma trận `TN-THPT-764`, tạo đề | 1 mã | 12 TN + 4 ĐS + 6 TLN = 22 câu, đúng 1 mã | `QuizAssignIT#realBankSetCanBeAssigned` (một phần), `E2E: s5e2 assemble "@TC-S5E2-12"` |
| TC-DT-005 | A01-SC4 | Cao | Thêm câu TN thư viện vào đề; xem màn duyệt; giao; HS-1 bắt đầu | `bs2-28` | Phương án A–D cùng thứ tự và cùng chữ ở cả ba màn (đã bỏ tiền tố "A. " lặp), đáp án vẫn B | |
| TC-DT-006 | A01-FC1 | TB | Thêm câu X hai lần: bằng nút, rồi gọi API thêm | `bs2-28` | Đề vẫn 1 bản; nút ghi "Đã có trong đề"; API từ chối, số câu không đổi | |
| TC-DT-007 | A01-FC2 | Cao | Đề đã có 1 câu ngân hàng; thêm câu thư viện bằng màn, rồi bằng API. Làm chiều ngược lại | `bs2-28` + 1 câu ngân hàng | Cả bốn lần: không thêm, chữ MSG-DT-21 "Mỗi đề lấy câu từ một kho…"; nguồn kia bị khoá trên màn; bỏ hết câu thì đổi nguồn được | |
| TC-DT-008 | A02-SC3 | Cao | Đề nháp tổng 10, đánh dấu đủ câu đáp án AI → Duyệt; sau đó gọi API đổi câu, sửa đáp án, sửa làm tròn | đề 3 loại câu thư viện | Nhãn "Giáo viên đã duyệt"; cả ba lệnh bị từ chối, đề không đổi | `E2E: s5e2 set "@TC-S5E2-17"` (một phần) |
| TC-DT-009 | A02-SC3 | Cao | Gửi "Thay câu" và "Duyệt" cùng lúc, lặp 50 lần | đề ngân hàng nháp | Sau mỗi lần: đề đã duyệt đúng bằng nội dung lúc duyệt, không đổi sau duyệt | |
| TC-DT-010 | A02-SC4 | Cao | Mở Màn duyệt đề nháp | Đ-1 | Mỗi câu hiện đáp án (ĐS: 4 ý); câu TLN hiện "Làm tròn: Có/Không" + số chữ số (câu 5: Có, 2; câu 4: Không). Bản 1 chỉ xem, không sửa được (mục 9) | |
| TC-DT-011 | A02-SC5 | Cao | Màn duyệt đề có 1 câu đáp án AI: xem, đánh dấu "Tôi đã kiểm đáp án", thoát, mở lại | 1 câu trong 194 câu đáp án dựa AI + 1 câu đáp án tài liệu | Câu AI: MSG-DT-14 + ô chưa đánh dấu; đánh dấu xong lưu người và giờ, mở lại còn dấu; câu tài liệu không có ô | |
| TC-DT-012 | A02-FC1 | Cao | Đề tổng 9,5 → Duyệt (màn và API); đổi thành 10,5 → Duyệt | điểm câu 1 = 0,5 / 1,5 | Cả hai: "Tổng điểm phải bằng 10.", đề vẫn nháp | `E2E: s5e2 form "@TC-S5E2-07"` (một phần) |
| TC-DT-013 | A02-FC2 | Cao | Còn 1 câu đáp án AI chưa đánh dấu → bấm Duyệt; gọi thẳng API duyệt | như TC-DT-011 | Từ chối cả hai, MSG-DT-15 với n = 1, đề vẫn nháp (bắt bản sai: chỉ chặn ở nút) | |
| TC-DT-014 | A02-FC2 | TB | Đề có câu ĐS mà chỉ 1 ý do AI giải, chưa đánh dấu → Duyệt | 1 câu ĐS đáp án một phần AI | Bị chặn như trên (câu "đáp án AI" tính cả khi chỉ một ý) | |
| TC-DT-015 | A03-SC1 | Cao | Mở nguồn "Thư viện" sau khi nạp kho | kho trong repo | Còn dùng 2.194 (TN 1.523, ĐS 320, TLN 351); đầu danh sách ghi số loại theo lý do, cộng lại = 565; khớp `tools/dem_cau_m1.py` | |
| TC-DT-016 | A03-SC2 | TB | Duyệt đề có câu lời giải AI; sau công bố HS-1 xem lời giải | 1 câu lời giải AI + 1 câu lời giải tài liệu | Câu AI có nhãn "AI soạn" ở cả màn duyệt lẫn kết quả; câu tài liệu không mang nhãn đó | |
| TC-DT-017 | A03-SC3 | Cao | Bản chép chỉ từ git (không có `solutions/COMPARE.jsonl`), CSDL trống → nạp kho → mở "Thư viện" | `git archive` | Nguồn mở được, số loại theo lý do khớp TC-DT-015 | |
| TC-DT-018 | A03-FC1 | Cao | Lọc, tìm theo mã, thêm bằng API một câu `has_figure=true` có `figure_file`, và một câu thiếu tệp hình | 2 mã câu cần hình | Không hiện, API từ chối, đề không đổi | |
| TC-DT-019 | A03-FC2 | Cao | Lọc, tìm mã, thêm bằng API | `oxd5-61` ("Hình vẽ bên"), `ck5-w30` ("Hình minh hoạ sơ đồ") | Cả hai không hiện và không thêm được | |
| TC-DT-020 | A03-FC2 | TB | Câu chỉ có chữ "hình minh hoạ" đơn thuần, không cần hình, lọc theo mã | 1 câu kho khớp điều kiện (chưa có thì ghi TBD) | Câu vẫn dùng được (bắt bản sai: loại mọi câu có chữ "hình") | |
| TC-DT-021 | A03-SC1 | TB | Đổi tên tệp so đáp án / lời giải để kho coi là chưa nạp, mở "Thư viện" | | Nguồn thư viện đóng (mờ, "Kho chưa nạp"), không coi câu là sạch; nguồn "Ngân hàng" vẫn dùng được | |
| TC-DT-022 | A03-SC1 | Cao | Với đáp án TLN là câu văn (PO-90), tìm theo mã | 1 câu TLN đáp án câu văn (chưa tìm được thì ghi TBD) | Câu không hiện trong nguồn chọn, tính vào số bị loại | |

## 2. Q1: giao đề, làm bài, giờ và mất mạng (B01–B03)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-030 | B01-SC1 | Cao | GV-1 giao Đ-1 cho 11A-thử, mở 08:00, hạn 09:00; HS-1 mở "Bài cần làm" lúc 07:59 và gọi API bắt đầu | Đ-1 | Bài có tên, lớp, giờ mở, hạn; không có số phút, số câu; bắt đầu → 409 "Bài mở lúc 08:00, …", không tạo lượt; 08:00 bắt đầu được | `QuizAssignIT#teacherAssignsApprovedSet`, `QuizStudentIT#beforeOpenShowsOnlyHeader`, `#cannotStartBeforeOpen`, `E2E: dethi "B02-SC5 · B01-SC1"` |
| TC-DT-031 | B01-SC4 | Cao | Giao với hạn 09:00, không đụng giờ công bố (màn không có ô này) | | Công bố = 09:02:00; dòng trên màn đổi theo hạn khi sửa ô hạn | `QuizAssignIT#releaseDefaultsToDuePlusTwoMinutes`, `#releaseEarlierThanGapRejected`, `E2E: dethi "B01-SC4, SC5"` |
| TC-DT-032 | B01-SC5 | TB | Đ-1 đang giao 11B-thử hạn 10:00; giao cho 11A-thử; bấm "Huỷ" rồi giao lại và "Vẫn giao" | | Hộp MSG-DT-16 nêu 11B-thử và 10:00; "Huỷ" không tạo bài; "Vẫn giao" tạo đúng 1 bài | `QuizAssignIT#secondClassNeedsConfirmation`, `E2E: dethi "B01-SC4, SC5"` |
| TC-DT-033 | B01-FC1 | Cao | Gọi API giao đề nháp | đề nháp | 409 "Bộ đề chưa duyệt, chưa giao được.", danh sách bài không tăng | `QuizAssignIT#draftSetRejected` |
| TC-DT-034 | B01-FC1 | Cao | GV-2 giao đề của GV-1 cho lớp của GV-1; GV-1 giao cho lớp lưu trữ; GV-2 xem bài của GV-1 | | Cả ba: 404, không tạo bài, không lộ nội dung | `QuizAssignIT#onlyOwnClassAndOwnSet`, `#otherTeacherCannotRead` |
| TC-DT-035 | B01-FC1 | TB | Giao với: giờ mở ≥ hạn; hạn đã qua; số phút 0, 1, 4, 5, 180, 181, 300, 301 | | Sai thì báo tại ô, không tạo bài; 5 và 180 nhận; 1, 4, 181, 300: xem vênh C1 (mã đang nhận 1–300, story ghi 5–180) | `QuizAssignIT#invalidFields` (một phần), `UT: logic "lỗi tại ô của màn giao"` |
| TC-DT-036 | B01-FC1 | TB | Giao đề có câu tự luận, câu cần hình, đề rỗng | | 409 `HAS_ESSAY` / `HAS_FIGURE` / `EMPTY` kèm câu tiếng Việt, không tạo bài | `QuizAssignIT#essayAndFigureQuestionsRejected` |
| TC-DT-037 | B02-SC1 | Cao | 08:10 HS-1 "Bắt đầu" | Đ-1 | 5 câu đủ chữ, công thức hiện đúng (không còn `$`), 0 đáp án chọn sẵn, không câu nào cần hình | `QuizStudentIT#startShowsFiveCleanQuestions`, `#deadlineIsCappedByDue`, `E2E: dethi "B02-SC1, SC2"` |
| TC-DT-038 | B02-SC1 | Cao | HS-X, HS-3 (lớp khác), HS-1 sau khi bị gỡ khỏi lớp, lớp lưu trữ: xem danh sách, mở, bắt đầu bằng mã bài; GV và người chưa đăng nhập gọi đường của em | | Không thấy bài, 404; GV 403; chưa đăng nhập 401 | `QuizStudentIT#outsidersSeeNothing`, `#leavingTheClassClosesThePaper`, `#archivedClassHidesTheQuiz`, `#onlyStudents` |
| TC-DT-039 | B02-SC2 | Cao | Trả lời đủ câu 1, 2, 4; câu 3 thiếu 1 ý; câu 5 toàn dấu cách → "Nộp bài" → "Huỷ" | | "Em còn 2 câu chưa làm. Nộp bài?"; Huỷ: quay lại bài, chưa nộp, đáp án còn | `UT: logic "B02-SC2 câu Đúng-Sai thiếu ý"`, `E2E: dethi "B02-SC1, SC2"` |
| TC-DT-040 | B02-SC3 | Cao | Nộp; mở lại trên máy khác; gọi API lưu | | Thấy "Đã nộp. Điểm hiện lúc 09:02…", không đề, không đáp án, lưu → 409 "Bài đã nộp, không sửa được." | `QuizSubmitIT#submittedIsClosed`, `#responsesCarryNoScore`, `E2E: dethi "B02-SC3, FC1"` (dữ liệu giả) |
| TC-DT-041 | B02-SC4 | Cao | HS-1 bắt đầu trên 390px, mở cùng bài trên iPad; hai yêu cầu bắt đầu cùng lúc | | Một lượt, cùng `deadlineAt`, đáp án đã lưu hiện ở cả hai; bản lưu sau cùng thắng | `QuizStudentIT#secondDeviceSharesTheAttempt`, `#concurrentStartsMakeOneAttempt`, `E2E: dethi "B02-SC4"` (dữ liệu giả) |
| TC-DT-042 | B02-SC4 | Cao | Máy A lưu (seq 3); máy B nộp với seq 2 và đáp án khác | | 409 "Bài vừa được lưu từ máy khác. Tải lại rồi nộp.", không ghi gì; tải lại rồi nộp được | `QuizSubmitIT#staleDeviceCannotWipeTheOther`, `#olderSaveNeverOverwrites`, `#parallelSavesLoseNothing` |
| TC-DT-043 | B02-SC5 | TB | HS-1 có ba bài: chưa mở, đang mở, đã nộp; mở "Bài cần làm", bấm từng bài | tên bài 120 ký tự | Thấy đủ 3, có tên, hạn, nhãn trạng thái; bấm ra đúng màn; tên dài xuống dòng, trang không tràn ngang ở 390 | `QuizStudentIT#listShowsThreeStates`, `#expiredStates`, `E2E: dethi "B02-SC5 · B01-SC1"` |
| TC-DT-044 | B02-SC6 | Cao | Chọn đáp án câu cuối rồi bấm Nộp ngay (< 1 giây, chặn tự lưu) | câu 1 = B | Điểm lưu có câu đó (lệnh nộp mang trọn đáp án) | `QuizSubmitIT#submitCarriesTheWholeSheet`, `#saveRacingSubmit` |
| TC-DT-045 | B02-SC7 | Cao | Nộp; bấm lại; gửi lại đúng gói sau khi cắt mạng phản hồi | | 200, cùng `submittedAt`, điểm không đổi, 1 lượt | `QuizSubmitIT#resubmitSameSheetIsIdempotent` |
| TC-DT-046 | B02-FC1 | Cao | Nộp xong, trong 120 giây sau hạn riêng gửi đáp án **khác** bằng API nộp và API lưu | câu 1 đổi sang B | 409 "Bài đã nộp, không sửa được.", điểm không đổi | `QuizSubmitIT#differentSheetAfterSubmitIsRefused` |
| TC-DT-047 | B02-SC1 | TB | Câu TLN: bấm 6 phím `√ π a / - ,`, gõ 40 và 41 ký tự; câu TN "Bỏ chọn"; đo ở 390×664 có bàn phím ảo | | Ký hiệu chèn tại con trỏ; ô dừng ở 40; API nhận 40, từ chối 41 (400); bỏ chọn thì câu tính chưa làm; ô và hàng phím nằm trên bàn phím | `QuizSubmitIT#rejectsBadInput` (một phần) |
| TC-DT-048 | B02-SC2 | Thấp | Ở câu 1 xem nút đáy; tới câu 5; làm đủ 5 câu rồi về câu 1 (PO-88) | | Câu giữa còn câu trống: "Câu sau" nổi bật; câu cuối hoặc đủ câu: "Nộp bài" nổi bật | |
| TC-DT-049 | B03-SC1 | Cao | Bắt đầu 08:10, chọn 2 câu, đóng app, mở lại 08:18 | Đ-1 15 phút | Còn 7 phút; 2 đáp án còn; mỗi lần đổi lưu trong ≤ 3 giây (đo yêu cầu PUT) | `QuizSubmitIT#savedAnswersComeBack` |
| TC-DT-050 | B03-SC2 | TB | Bắt đầu 08:55, hạn 09:00 | | Đồng hồ còn 5 phút (không phải 15); trước khi bắt đầu có dòng "Hạn nộp là 09:00 nên em chỉ còn khoảng 5 phút." | `QuizSubmitIT#deadlineCappedByDue`, `UT: logic "sát hạn"` |
| TC-DT-051 | B03-SC3 | Cao | 08:12 tắt mạng, chọn 2 câu, 08:20 bật mạng | | Dải MSG-DT-06 (vàng) khi mất; có mạng: 2 câu lên máy chủ, dải tắt, "Đã gửi lại 2 câu"; tải lại trang lúc đang mất mạng đáp án còn | `QuizSubmitIT#lateSaveOnUnsettledAttempt` (máy chủ, một phần) |
| TC-DT-052 | B03-SC3 | Cao | Mất mạng đúng lúc bấm "Nộp bài"; đổi 1 đáp án; có mạng lại (PO-88) | | Không ghi "Đã nộp", có chữ "Bài chưa nộp"; em vẫn sửa được tới hạn riêng; tự gửi lại đáp án mới nhất | |
| TC-DT-053 | B03-SC4 | Cao | Hạn riêng 08:25, tắt máy 08:12; thầy xem kết quả 08:30; HS-1 mở lại | | Bài "Đã nộp (hết giờ)", `submittedAt` = 08:25, chấm theo bản đã lưu; HS-1 thấy MSG-DT-07; không cần job (đọc từ danh sách cũng chốt) | `QuizSubmitIT#timeoutIsSettledOnRead`, `#listSettlesToo` |
| TC-DT-054 | B03-SC5 | Cao | Tự nộp câu 1 sai; 08:26:30 bản lưu câu 1 đúng tới; lặp ở giây 119 (lưu và bấm nộp) | hạn riêng 08:25 | Được ghi, điểm chấm lại (+1,0), bài "nộp muộn", thầy thấy điểm mới | `QuizSubmitIT#lateSaveIsRegraded`, `#second119IsAccepted`, `#submitInsideTheWindow` |
| TC-DT-055 | B03-FC1 | Cao | Gửi bản lưu / nộp khác ở giây 120 và 08:27:00+ | | 409 "Đã hết giờ. Bài đã được nộp.", điểm theo bản cũ; màn ghi số câu không kịp gửi và hạn 120 giây (PO-88) | `QuizSubmitIT#second120IsRefused` |
| TC-DT-056 | B03-FC2 | Cao | Đang làm, lùi giờ máy em 1 giờ, rồi tiến 1 giờ | | Thời gian còn lại không đổi quá 5 giây, không khoá nhầm, `deadlineAt` không đổi | `QuizSubmitIT#clientClockDoesNotAddTime`, `UT: logic "B03 đồng hồ"` |

## 3. Q2: khoá, chấm, kết quả, công tắc (B04, D01, D02, E01, E02, F04)

## 4. Bảng phủ tiêu chí → ca
| Tiêu chí | Bản | Ca |
|---|---|---|
| A01-FC1 | 1 | TC-DT-006 |
| A01-FC2 | 1 | TC-DT-007 |
| A01-SC1 | 1 | TC-DT-001, TC-DT-002 |
| A01-SC2 | 1 | TC-DT-003 |
| A01-SC3 | 1 | TC-DT-004 |
| A01-SC4 | 1 | TC-DT-005 |
| A02-FC1 | 1 | TC-DT-012 |
| A02-FC2 | 1 | TC-DT-013, TC-DT-014 |
| A02-FC3 | 2 | THIẾU |
| A02-FC4 | 2 | THIẾU |
| A02-SC1 | 2 | THIẾU |
| A02-SC2 | 2 | THIẾU |
| A02-SC3 | 1 | TC-DT-008, TC-DT-009 |
| A02-SC4 | 1 | TC-DT-010 |
| A02-SC5 | 1 | TC-DT-011 |
| A03-FC1 | 1 | TC-DT-018 |
| A03-FC2 | 1 | TC-DT-019, TC-DT-020 |
| A03-SC1 | 1 | TC-DT-015, TC-DT-021, TC-DT-022 |
| A03-SC2 | 1 | TC-DT-016 |
| A03-SC3 | 1 | TC-DT-017 |
| B01-FC1 | 1 | TC-DT-033, TC-DT-034, TC-DT-035, TC-DT-036 |
| B01-FC2 | 2 | THIẾU |
| B01-FC3 | 2 | THIẾU |
| B01-FC4 | 2 | THIẾU |
| B01-SC1 | 1 | TC-DT-030 |
| B01-SC2 | 2 | THIẾU |
| B01-SC3 | 2 | THIẾU |
| B01-SC4 | 1 | TC-DT-031 |
| B01-SC5 | 1 | TC-DT-032 |
| B02-FC1 | 1 | TC-DT-046 |
| B02-SC1 | 1 | TC-DT-037, TC-DT-038, TC-DT-047 |
| B02-SC2 | 1 | TC-DT-039, TC-DT-048 |
| B02-SC3 | 1 | TC-DT-040 |
| B02-SC4 | 1 | TC-DT-041, TC-DT-042 |
| B02-SC5 | 1 | TC-DT-043 |
| B02-SC6 | 1 | TC-DT-044 |
| B02-SC7 | 1 | TC-DT-045 |
| B03-FC1 | 1 | TC-DT-055 |
| B03-FC2 | 1 | TC-DT-056 |
| B03-SC1 | 1 | TC-DT-049 |
| B03-SC2 | 1 | TC-DT-050 |
| B03-SC3 | 1 | TC-DT-051, TC-DT-052 |
| B03-SC4 | 1 | TC-DT-053 |
| B03-SC5 | 1 | TC-DT-054 |
| B04-FC1 | 1 | THIẾU |
| B04-FC2 | 1 | THIẾU |
| B04-FC3 | 1 | THIẾU |
| B04-FC4 | 1 | THIẾU |
| B04-FC5 | 1 | THIẾU |
| B04-FC6 | 1 | THIẾU |
| B04-FC7 | 1 | THIẾU |
| B04-FC8 | 1 | THIẾU |
| B04-FC9 | 1 | THIẾU |
| B04-FC10 | 1 | THIẾU |
| B04-FC11 | 1 | THIẾU |
| B04-FC12 | 1 | THIẾU |
| B04-FC13 | 1 | THIẾU |
| B04-FC14 | 1 | THIẾU |
| B04-SC1 | 1 | THIẾU |
| B04-SC2 | 1 | THIẾU |
| B04-SC3 | 1 | THIẾU |
| B04-SC4 | 1 | THIẾU |
| B04-SC5 | 1 | THIẾU |
| B04-SC6 | 1 | THIẾU |
| B04-SC7 | 1 | THIẾU |
| D01-SC1 | 1 | THIẾU |
| D01-SC2 | 1 | THIẾU |
| D01-SC3 | 1 | THIẾU |
| D01-SC4 | 1 | THIẾU |
| D02-FC1 | 1 | THIẾU |
| D02-FC2 | 2 | THIẾU |
| D02-FC3 | 1 | THIẾU |
| D02-FC4 | 1 | THIẾU |
| D02-SC1 | 1 | THIẾU |
| D02-SC2 | 1 | THIẾU |
| D02-SC3 | 1 | THIẾU |
| D02-SC4 | 2 | THIẾU |
| D02-SC5 | 2 | THIẾU |
| D02-SC6 | 1 | THIẾU |
| D02-SC7 | 2 | THIẾU |
| D02-SC8 | 1 | THIẾU |
| D02-SC9 | 1 | THIẾU |
| D02-SC10 | 1 | THIẾU |
| E01-FC1 | 1 | THIẾU |
| E01-SC1 | 1 | THIẾU |
| E01-SC2 | 2 | THIẾU |
| E01-SC3 | 1 | THIẾU |
| E02-FC1 | 1 | THIẾU |
| E02-FC2 | 2 | THIẾU |
| E02-SC1 | 1 | THIẾU |
| E02-SC2 | 1 | THIẾU |
| E02-SC3 | 2 | THIẾU |
| E02-SC4 | 2 | THIẾU |
| E02-SC5 | 1 | THIẾU |
| F04-FC1 | 1 | THIẾU |
| F04-FC2 | 2 | THIẾU |
| F04-SC1 | 1 | THIẾU |
| F04-SC2 | 1 | THIẾU |
| F04-SC3 | 1 | THIẾU |
| F04-SC4 | 2 | THIẾU |
| F04-SC5 | 2 | THIẾU |
| F04-SC6 | 2 | THIẾU |

## 5. Chỗ story vênh hoặc mơ hồ (chưa sửa story; đề xuất cho BA / PO)

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: ca Q1 (A01–A03, B01–B03) | (QC) Alice |
