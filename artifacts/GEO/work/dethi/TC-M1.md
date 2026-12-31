# Ca thử bản 1: đề trắc nghiệm từ kho, giao, làm, chấm
Phiên bản: v1.08 · 2026-12-31 · (QC) Alice, (PO) Mia · thẻ K-GEOEX17, K-GEOEX29, K-GEOEX30, K-GEOEX41, K-GEOEX44, K-GEOEX47, K-GEOEX50, K-GEOEX55 · nguồn: `M1-STORY.md` v1.15, `KE-HOACH.md` v1.04, `API-M1.md` v1.09, `SOAT-EX38.md` v1.00, `UX-DE-THI.md` v1.04, PO-DEC/PO-86, PO-88, PO-90, PO-92…PO-103, PO-135…PO-152 (PO thắng khi vênh) · chỉ thiết kế, chưa chạy ca nào · chưa được QC lead duyệt

## 0. Cách đọc và chuẩn bị chung
- Kiểm phủ: `python3 artifacts/GEO/work/dethi/tools/phu_tc.py` (thêm `--ghi` để viết lại bảng phủ ở mục 4).
- **Ưu tiên:** Cao (lộ đáp án, sai điểm, mất bài, sai quyền) · TB · Thấp · **Bản 2** (tiêu chí "Để sau" ở mục 9 của story: viết sẵn, không chạy ở bản 1).
- **Ca tự động:** `Lớp#hàm` (máy chủ), `UT:` (đơn vị web), `E2E:` (`app/e2e/tests/dethi` hoặc `s5e2`). "một phần" = ca tự động chưa kiểm hết cột Mong đợi. Trống = chưa có. Tên lấy từ đọc mã ở commit 776078bc, chưa chạy lại.
- **Tài khoản giả:** `GV-1` (chủ lớp `11A-thử`, `11B-thử`), `GV-2` (thầy khác); `HS-1`, `HS-2` (lớp 11A-thử), `HS-3` (11B-thử), `HS-X` (không lớp nào).
- **Cờ:** `GEO_DETHI_QUIZ_ENABLED=true` trừ khi ca ghi khác (bản 1 không có công tắc thư viện). AI giả lập.
- **Đề `Đ-1`** (tổng 10, 15 phút): câu 1, 2 TN 1,0 (đáp án B, C); câu 3 ĐS 4,0 (Đ,S,Đ,S); câu 4, 5 TLN 2,0 (`0,5`; `1,41` làm tròn 2 chữ số). Ca tự động dùng đề mẫu của story; chạy tay bằng câu kho thì chọn `bs2-28` (B), `l11d4-232` (C), `bs1-29` (Đ,S,Đ,S), `l11d9-13` (`0,5`), `oxd5-4` (`1,73`, làm tròn hàng phần trăm; thay cho `1,41`).
- **Giờ trong ca** (mở 08:00, hạn 09:00, công bố 09:02) là giờ tương đối: dựng bằng `openAt/dueAt` quanh bây giờ rồi lùi giờ bằng `POST /test-hooks/dethi/shift` (chỉ profile `test`, `e2e`), không ngồi chờ.
- **Thư mục gọi API:** thân yêu cầu và mã lỗi theo `API-M1.md`.

## 1. Q1: tạo đề từ kho (A01–A03)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-001 | A01-SC1 | Cao | Chỉ bật công tắc làm đề (PO-DEC/PO-93). GV-1 mở `/gv/ra-de` → nguồn "Thư viện" → lọc chuyên đề "Oxyz" + loại "Trả lời ngắn" | thư viện đã nạp | Mọi dòng là TLN Oxyz; 0 câu có hình hoặc đáp án lệch; mỗi dòng có tên nguồn và mức "chưa gắn" | |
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
| TC-DT-015 | A03-SC1 | Cao | Mở nguồn "Thư viện" sau khi nạp kho | kho trong repo | Còn dùng bằng số của lần nạp kho mới nhất từ tệp trong git (PO-145; hiện 2.188 = TN 1.520, ĐS 319, TLN 349; đã bớt `ck5-o57`, `l11d5-83` theo PO-142 và `oxd5-48`, `oxd5-58`, `oxd5-70` theo PO-151); đầu danh sách ghi số loại theo lý do (mỗi câu đếm một lần theo lý do đầu, L1 → L4), cộng lại = 571: hình 504, lệch đáp án 66, không đáp án 1; dùng được + loại = 2.759. Số khác (luật lọc đổi, PO-142) chỉ đạt khi nêu được mã câu bị bớt / thêm. Không đối chiếu với `tools/dem_cau_m1.py` |  |
| TC-DT-016 | A03-SC2 | TB | Duyệt đề có câu lời giải AI; sau công bố HS-1 xem lời giải | 1 câu lời giải AI + 1 câu lời giải tài liệu | Câu AI có nhãn "AI soạn" ở cả màn duyệt lẫn kết quả; câu tài liệu không mang nhãn đó | |
| TC-DT-017 | A03-SC3 | Cao | Bản chép chỉ từ git (không có `solutions/COMPARE.jsonl`), CSDL trống → nạp kho → mở "Thư viện" | `git archive` | Nguồn mở được, số loại theo lý do khớp TC-DT-015 | |
| TC-DT-018 | A03-FC1 | Cao | Lọc, tìm theo mã, thêm bằng API một câu `has_figure=true` có `figure_file`, và một câu thiếu tệp hình | 2 mã câu cần hình | Không hiện, API từ chối, đề không đổi | |
| TC-DT-019 | A03-FC2 | Cao | Lọc, tìm mã, thêm bằng API | `oxd5-61` ("Hình vẽ bên"), `ck5-w30` ("Hình minh hoạ sơ đồ") | Cả hai không hiện và không thêm được | |
| TC-DT-020 | A03-FC2 | TB | Câu chỉ có chữ "hình minh hoạ" đơn thuần, không cần hình, lọc theo mã | 1 câu kho khớp điều kiện (chưa có thì ghi TBD) | Câu vẫn dùng được (bắt bản sai: loại mọi câu có chữ "hình") | |
| TC-DT-021 | A03-SC1 | TB | Đổi tên tệp so đáp án / lời giải để kho coi là chưa nạp, mở "Thư viện" | | Nguồn thư viện đóng (mờ, "Kho chưa nạp"), không coi câu là sạch; nguồn "Ngân hàng" vẫn dùng được | |
| TC-DT-022 | A03-SC1 | Cao | Với đáp án TLN là câu văn (PO-90), tìm theo mã | 1 câu TLN đáp án câu văn (chưa tìm được thì ghi TBD) | Câu không hiện trong nguồn chọn, tính vào số bị loại | |

### 1b. Đề nháp thư viện (PO-DEC/PO-93, PO-98…PO-103)
**Đề `Đ-TV`:** 2 TN × 1,0; 1 ĐS × 4,0; 2 TLN × 2,0; 15 phút; câu lấy từ thư viện, đúng hai câu X, Y mang cờ "Đáp án AI" (chọn theo cờ trong danh sách), ba câu còn lại đáp án của tài liệu. Đường API tạo / sửa / đánh dấu chưa có trong `API-M1.md`: ca ghi theo việc, người viết ca tự động điền đường. Mã HTTP theo `API-M1.md` mục 1.

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-061 | A01-SC5 | Cao | GV-1 mở nguồn "Thư viện", không lọc; ghi phản hồi API liệt kê, quét đệ quy mọi khoá và giá trị JSON | kho trong repo, công tắc làm đề bật | Tổng bằng số của lần nạp kho mới nhất (hiện 2.188, PO-145), đúng 20 câu, số loại theo lý do (hiện cộng 571); mỗi câu đủ mã, loại, chuyên đề, mức "chưa gắn", tên nguồn, chữ đề, 4 phương án A–D hoặc 4 ý a–d, cờ "Đáp án AI", cờ "Lời giải AI soạn"; không trường nào chứa đáp án, lời giải, đáp án từng ý (bắt bản sai: trả nguyên bản ghi kho rồi web ẩn) |  |
| TC-DT-062 | A01-SC6 | Cao | Lọc "Trả lời ngắn" + 1 chuyên đề + 1 chữ có trong đề; bấm "Xem thêm 20 câu" tới hết | bộ lọc cho ra trên 40 câu | Mọi câu khớp cả ba điều kiện; gộp mã các trang: 0 trùng, số mã = "Tìm thấy {n} câu"; n không đổi giữa các trang; 0 câu thuộc nhóm loại A03 |  |
| TC-DT-063 | A01-SC6 | TB | Lọc chữ trúng đúng một câu bị loại, và chữ trúng cả câu dùng được lẫn câu bị loại | `oxd5-61` ("Hình vẽ bên"), `ck5-w30` | Câu bị loại không hiện; n không đếm câu bị loại |  |
| TC-DT-064 | A01-FC3 | TB | Lọc ra rỗng khi đang có 2 câu đã chọn | chữ `zzqqxx` | API 200, tổng 0, danh sách rỗng; màn "Không có câu nào khớp bộ lọc." (MSG-DT-38), bộ lọc và 2 câu đã chọn còn nguyên, không lỗi đỏ |  |
| TC-DT-065 | A01-FC4 | Cao | Gọi API liệt kê thư viện bằng token HS-1, rồi không token | công tắc làm đề bật | 403, rồi 401; thân không có mã hay chữ đề nào |  |
| TC-DT-066 | A02-SC6 | Cao | GV-1 chọn 5 câu của Đ-TV theo thứ tự xen kẽ TLN, TN2, ĐS, TN1, TLN2; tên, 15 phút; "Tạo đề nháp" | Đ-TV (mục 1b) | 201, trạng thái nháp, đúng 5 câu; thứ tự TN2, TN1, ĐS, TLN, TLN2 (loại trước, trong loại theo thứ tự thêm); điểm 1 / 1 / 4 / 2 / 2; X, Y chưa có người, giờ đã kiểm; đọc lại đề vẫn đúng thứ tự đó |  |
| TC-DT-067 | A02-SC6 | Thấp | Gọi API tạo, thân thêm trường "số câu cần" lệch số câu gửi | Đ-TV | Không bị chặn vì trường này; đọc đề và `params` không lưu số câu cần |  |
| TC-DT-068 | A02-SC7 | Cao | Tạo đề tổng 9,5; sửa thành 10,5 rồi lưu; bấm duyệt ở mỗi lần | ĐS 3,5 rồi 4,5 (X, Y đã đánh dấu) | Cả hai lần lưu được, vẫn nháp; ô tổng ghi "chưa bằng 10"; duyệt: "Tổng điểm phải bằng 10." (MSG-DT-02), vẫn nháp |  |
| TC-DT-069 | A02-SC7 | Cao | Tạo đề tổng đúng 10 bằng điểm lẻ rồi duyệt | 3 câu TLN 0,1 + ĐS 4,0 + 2 TN 2,85; câu tài liệu hoặc đã kiểm | Tổng hiện 10, duyệt được (bắt bản sai: cộng số thực ra 9,999…) |  |
| TC-DT-070 | A02-SC8 | Cao | Đ-TV nháp: đổi tên, phút 15 → 20, bỏ TN1, thêm 1 câu TN khác, đổi điểm TLN 2,0 → 1,5, "Lưu đề nháp"; đọc lại; bấm "Thêm / bỏ câu" | Đ-TV | Cùng mã đề, danh sách đề không tăng, vẫn nháp; đủ 5 thay đổi; TN mới đứng cuối nhóm TN; "Số câu cần" mỗi loại điền bằng số câu đang có |  |
| TC-DT-071 | A02-SC8 | Cao | Nháp chứa câu X và Z; kho sửa chữ và đáp án của Z, đổi X thành bị loại (`has_figure = true`), nạp lại kho; đổi tên đề rồi lưu | kho thử chép riêng | Lưu được (không MSG-DT-39 cho câu giữ lại); X, Z giữ chữ, đáp án, dấu đã kiểm của bản chép cũ; duyệt được khi tổng 10 |  |
| TC-DT-072 | A02-SC8, A02-FC7 | Cao | Tiếp ca trên: bỏ X, lưu; thêm lại X bằng API, lưu | X đã bị kho loại | Lần thêm lại: 400 MSG-DT-39 nêu X, đề giữ bản sau khi bỏ |  |
| TC-DT-073 | A02-SC9 | Cao | GV-1 đánh dấu X, Y; bỏ Y, lưu; thêm lại Y, lưu; duyệt | Đ-TV | X còn đúng người và giờ cũ (so chuỗi giờ); Y chưa đánh dấu; duyệt: MSG-DT-15 n = 1 |  |
| TC-DT-074 | A02-SC9 | Cao | Gửi "đánh dấu X" và "Lưu đề nháp" (chỉ đổi tên) cùng lúc, lặp 50 lần, bỏ dấu giữa các lần | Đ-TV | Cả hai thành công thì tên mới và dấu X cùng còn, 0 lần mất dấu (bắt bản sai: lưu đè cả bản chép cũ không có dấu) |  |
| TC-DT-075 | A02-SC10 | Cao | GV-1 đọc đề Đ-TV nháp (API và màn duyệt) | Đ-TV, Y là câu ĐS chỉ 1 ý do AI | TN có chữ phương án đúng; ĐS đủ 4 ý, cờ AI đúng ý; TLN đáp số, "Làm tròn: Có / Không", số chữ số; mỗi câu có cờ đáp án AI, lời giải AI soạn, tên nguồn; người, giờ kiểm chỉ ở câu đã đánh dấu; số câu AI chưa kiểm = 2 |  |
| TC-DT-076 | A02-SC11 | Cao | Đánh dấu X; tải lại; bỏ dấu X; duyệt | Đ-TV, Y đã đánh dấu sẵn: không | Sau đánh dấu: có người = GV-1, giờ máy chủ, còn 1 chưa kiểm, tải lại vẫn còn; sau bỏ: người và giờ trống, còn 2; duyệt: MSG-DT-15 n = 2 |  |
| TC-DT-077 | A02-SC11 | TB | Đánh dấu X hai lần liên tiếp; bỏ dấu câu chưa đánh dấu | Đ-TV | Không lỗi 500, số chưa kiểm không âm, không lệch; dấu đúng trạng thái cuối |  |
| TC-DT-078 | A02-SC12 | Cao | Đề ngân hàng nháp: "Thay câu" khi công tắc làm đề bật, rồi tắt | TN-THPT-764 | Cả hai lần đổi được câu như trước; bộ ca s5e2 cũ xanh | `E2E: s5e2 exam "@TC-S5E2-16"` (một phần) |
| TC-DT-079 | A02-FC5 | Cao | API tạo, rồi API sửa: (a) 0 câu; (b) tên "" và toàn dấu cách; (c) phút 0, 301, 1,5 | Đ-TV | 400 lần lượt MSG-DT-25, MSG-DT-37, MSG-DT-32, lỗi tại đúng ô; 1,5 không được cắt thành 1; không sinh đề mới, đề đang sửa y nguyên |  |
| TC-DT-080 | A02-FC5 | TB | API tạo với phút 1 và 300 | Đ-TV | 201 cả hai |  |
| TC-DT-081 | A02-FC5 | Cao | API tạo và sửa, lần lượt đổi điểm mỗi câu TN | 0; -1; 10,01; 0,125 | Cả bốn: 400 MSG-DT-40 tại ô điểm TN; không tự làm tròn 0,125 thành 0,13; không tạo, không đổi đề |  |
| TC-DT-082 | A02-FC5 | Cao | Điểm mỗi câu ở biên hợp lệ; loại không có câu mang điểm sai | 10 (1 câu TN); 0,01; 0,25; đề chỉ TN, ô TLN = 0 | 201 cả bốn (tổng khác 10 vẫn lưu); giá trị đọc lại đúng từng số |  |
| TC-DT-083 | A02-FC5 | Cao | Trên màn 390 và 1280, gõ ô "Điểm mỗi câu" bằng dấu phẩy rồi tạo | `0,25`; `10,01`; `0,125`; `1,`; `abc` | `0,25`: gửi 0.25, đọc lại hiện `0,25`, tổng tính đúng; `10,01`, `0,125`: MSG-DT-40 tại ô; `1,`, `abc`: không thành 0 hay NaN trong tổng, không tạo được với giá trị sai |  |
| TC-DT-084 | A02-FC6 | Cao | "Số câu cần" TN = 3; chọn 2 rồi bấm "Tạo đề nháp"; chọn 4 rồi bấm lại; làm tương tự "Lưu đề nháp"; theo dõi mạng | thêm TLN cần 1, chọn 2 | 0 yêu cầu tạo / sửa được gửi; MSG-DT-01 (thiếu 1), MSG-DT-36 (thừa 1), mỗi loại lệch một dòng; câu đã chọn còn nguyên |  |
| TC-DT-085 | A02-FC7 | Cao | API tạo, rồi API sửa thêm câu: từng mã một | `oxd5-61`, câu `has_figure=true`, câu đáp án lệch, mã `khong-co-9999` | 400 MSG-DT-39, phản hồi chỉ ra đúng mã đó; không tạo đề; đề đang sửa y nguyên cả tên, phút gửi kèm |  |
| TC-DT-086 | A02-FC7 | Cao | API tạo và sửa với một mã gửi hai lần; sửa thêm lại mã đang có trong đề | `bs2-28` | 400 "Đề có một câu bị chọn hai lần: bs2-28." (MSG-DT-45), đề không đổi |  |
| TC-DT-087 | A02-FC7 | TB | API tạo với câu tự luận của thư viện | 1 câu tự luận | Từ chối, không tạo đề (story chưa đặt mã lỗi, xem V4) |  |
| TC-DT-088 | A02-FC8 | Cao | Đề thư viện đã duyệt: API sửa riêng từng thứ: tên, phút, bỏ câu, thêm câu, điểm | Đ-TV đã duyệt | Cả năm: 409 "Bộ đề đã duyệt, không sửa được." (MSG-DT-42); đọc lại trùng từng byte nội dung trước đó; màn không có "Thêm / bỏ câu" |  |
| TC-DT-089 | A02-FC8 | Cao | Gọi API sửa thư viện với đề ngân hàng nháp | đề TN-THPT-764 | 409 "Đề ngân hàng không sửa theo cách này. Thầy cô dùng "Thay câu"." (MSG-DT-43), số câu, mã đề, câu không đổi |  |
| TC-DT-090 | A02-FC8 | Cao | Gửi "Lưu đề nháp" (đổi 1 câu) và "Duyệt" cùng lúc, lặp 50 lần, mỗi lần đề mới | đề tổng 10, không câu AI | Sau giờ duyệt nội dung không đổi: lưu thua thì 409 MSG-DT-42; không có đề đã duyệt mang tổng khác 10 hay câu AI chưa kiểm |  |
| TC-DT-091 | A02-FC9 | Cao | Tắt công tắc làm đề; API duyệt Đ-TV; đánh dấu nốt không được; bật lại, đánh dấu, duyệt | X chưa kiểm, Y đã kiểm; rồi cả hai chưa kiểm | 409 MSG-DT-15 với n = 1 (rồi n = 2), vẫn nháp; bật lại và đánh dấu đủ thì duyệt được |  |
| TC-DT-092 | A02-FC10 | Cao | `POST /api/exams/{id}/replace` trên đề thư viện nháp, công tắc bật rồi tắt; mở màn duyệt | Đ-TV | Cả hai: 409 "Đề thư viện không thay câu tự động. Thầy cô bỏ câu rồi chọn câu khác." (MSG-DT-41); 5 câu y nguyên, 0 câu ngân hàng; màn không có "Thay câu" |  |
| TC-DT-093 | A02-FC10 | TB | `POST …/replace` trên đề thư viện đã duyệt | Đ-TV đã duyệt | 409, chữ "Bộ đề đã duyệt, không thay câu được." (DQ-8), đề không đổi |  |
| TC-DT-094 | A02-FC11 | Cao | Đề đã duyệt: API bỏ dấu X; API đánh dấu lại X | Đ-TV đã duyệt | 409 MSG-DT-42 cả hai; người, giờ đã lưu giữ nguyên từng ký tự |  |
| TC-DT-095 | A02-FC11 | TB | Đề nháp: API đánh dấu câu có đáp án của tài liệu | 1 câu tài liệu trong Đ-TV | 400 "Câu này có đáp án của tài liệu, không cần đánh dấu." (MSG-DT-44), không lưu người, giờ |  |
| TC-DT-096 | A02-FC12 | Cao | GV-2 gọi đọc, sửa, đánh dấu, bỏ dấu, duyệt trên đề của GV-1 | mã đề Đ-TV | Cả năm: 404 "Không tìm thấy bộ đề.", thân không có chữ đề, đáp án; đề không đổi |  |
| TC-DT-097 | A02-FC12 | Cao | HS-1 gọi tạo, đọc, sửa, đánh dấu, bỏ dấu, duyệt | mã đề Đ-TV | Cả sáu (thân JSON đọc được): 403, không đáp án; không sinh đề, đề không đổi. Ngoại lệ PO-152: riêng T2, T3 nhận thân hỏng cú pháp JSON được phép trả 400 trước khi xét vai, không tính lỗi (vẫn không sinh đề, không đổi đề, không lộ chữ đề) |  |

### 1c. Giới hạn của PO-135…140, ba phát hiện SOAT-EX38, nâng cấp từ V899 (v1.04)
Dùng đề `Đ-TV` của mục 1b. Câu "Đọc mã: đoán …" là dự đoán khi đọc mã, không phải kết quả chạy; Mong đợi mới là chuẩn chấm.
Tiêu chí của PO-141…143 có từ story v1.12: ca ở mục 1d; TC-DT-242…244, 247 gắn thêm mã tiêu chí mới.

**Số 0 đuôi, kiểu số, tên 120 ký tự, 50 câu**

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-222 | A02-FC5 | Cao | API tạo, rồi API sửa: lần lượt gửi điểm của từng loại (`tn4`, `dung-sai`, `tra-loi-ngan`) không phải kiểu số | `"0,25"`, `"0.25"`, `"1.50"`, `"1"`, `null`, `true`, `""` | Mỗi lần: 400 MSG-DT-40, `field` = `points.<loại>` đúng ô vừa sửa; không tạo đề; đề đang sửa y nguyên (bắt bản sai: tự đổi chuỗi sang số) | `LibrarySetIT#rejectsBadDrafts` (một phần) |
| TC-DT-223 | A02-FC5 | Cao | API tạo, rồi API sửa với `minutes` không phải kiểu số | `"15"`, `"15.0"`, `""`, `null`, `true` | Mỗi lần: 400 "Thời gian làm từ 1 đến 300 phút." (MSG-DT-32), `field` = `minutes`; không tạo, không đổi đề | `LibrarySetIT#rejectsBadDrafts` (một phần) |
| TC-DT-224 | A02-FC5, A02-SC7 | Cao | API tạo với điểm viết có số 0 đuôi (gửi đúng chữ trong thân JSON, không qua thư viện làm tròn số), đọc lại đề | TN `1.50`, ĐS `4.000`, TLN `0.250`; lần 2: `10.00`, `1.000`, `2.0` | 201; đọc lại điểm mỗi câu đúng giá trị 1,5 / 4 / 0,25 rồi 10 / 1 / 2 (bắt bản sai: đếm chữ số thập phân theo cách viết nên từ chối `0.250`) | `LibrarySetIT#rejectsBadDrafts` (một phần: `0.250`) |
| TC-DT-225 | A02-FC5 | TB | API tạo với điểm có số 0 đuôi nhưng giá trị vẫn sai | `0.1250`, `10.010`, `0.000`, `-1.50` | Cả bốn: 400 MSG-DT-40 tại ô điểm của loại đó; không tự làm tròn, không tạo đề |  |
| TC-DT-226 | A02-FC5 | TB | Trên màn gõ ô "Điểm mỗi câu" có số 0 đuôi rồi "Tạo đề nháp"; theo dõi thân yêu cầu | `1,50`; `0,250`; `10,00` | Không báo lỗi ô; thân gửi điểm kiểu số 1.5 / 0.25 / 10; màn duyệt hiện cùng giá trị, tổng đúng | UT: library logic "PO-103" (một phần) |
| TC-DT-227 | A02-SC3, A02-SC7 | Cao | Tạo đề Đ-TV với điểm viết có số 0 đuôi sao cho tổng đúng 10, đánh dấu X, Y, duyệt | TN `1.00`, ĐS `4.00`, TLN `2.00` | Tổng hiện 10, duyệt được, điểm từng câu 1 / 1 / 4 / 2 / 2 |  |
| TC-DT-228 | A02-SC6, A02-SC8 | Cao | Tạo đề nháp với tên đúng 120 ký tự (tiếng Việt có dấu dựng sẵn); đọc lại; sửa thành tên 120 ký tự khác | `Đề ` lặp đủ 120 ký tự; ký tự cuối là chữ có dấu | 201 rồi 200; tên đọc lại đủ 120 ký tự, không bị cắt, cả ở danh sách đề và màn duyệt 390 / 1280 không tràn ngang |  |
| TC-DT-229 | A02-FC5 | Cao | API tạo, rồi API sửa với tên 121 ký tự | `x` × 121 | 400 "Tên đề tối đa 120 ký tự." (MSG-DT-46), `field` = `name`; không tạo; tên cũ của đề đang sửa giữ nguyên (bắt bản sai: cắt còn 120 rồi lưu) | `LibrarySetIT#rejectsBadDrafts` (một phần) |
| TC-DT-230 | A02-FC5 | TB | API tạo với tên 120 ký tự, thêm 2 dấu cách đầu và 2 cuối; làm lại trên màn | tổng 124 ký tự | 201; tên lưu đúng 120 ký tự, không còn dấu cách thừa (đếm sau khi cắt, PO-140) | UT: library logic "A02-FC5" (một phần, chỉ web) |
| TC-DT-231 | A02-FC5 | Cao | Trên màn: tên 121 ký tự → "Tạo đề nháp", rồi "Lưu đề nháp" trên đề đang sửa; theo dõi mạng; bớt 1 ký tự rồi bấm lại | 121 rồi 120 ký tự | Lần 121: MSG-DT-46 tại ô tên, 0 yêu cầu tạo / sửa, giỏ còn nguyên; lần 120: tạo / lưu được | UT: library logic "A02-FC5" (một phần) |
| TC-DT-232 | A02-FC5, A02-SC6 | TB | Tên đề đếm theo code point sau NFC và cắt khoảng trắng (PO-146): tạo qua API, sửa qua API, rồi làm cùng dữ liệu trên màn | (a) `𝑥` × 120; (b) `𝑥` × 121; (c) 120 chữ Việt dạng tổ hợp NFD (hơn 120 code point trước NFC); (d) 120 chữ có U+00A0, U+3000, U+FEFF và dấu cách ở hai đầu; (e) 1 chữ kèm khoảng trắng hai đầu | (a), (c), (d), (e): API và màn cùng nhận; đọc lại tên là bản NFC đã cắt hai đầu. (b): cùng từ chối MSG-DT-46, `field` = `name`, không tạo, tên cũ giữ nguyên (bắt bản sai: đếm đơn vị UTF-16; đếm trước khi NFC hoặc trước khi cắt) |  |
| TC-DT-233 | A02-FC5 | TB | API tạo, rồi API sửa với tên chỉ gồm khoảng trắng Unicode; rồi gõ cùng tên trên màn | U+00A0 × 3; U+3000 × 3; U+FEFF × 3; trộn ba loại với dấu cách và tab | Cả bốn: 400 MSG-DT-37, `field` = `name`, màn báo tại ô; không sinh đề tên rỗng, tên cũ giữ nguyên (PO-146; bắt bản sai: cắt bằng `strip()` của Java nên U+00A0, U+FEFF lọt) |  |
| TC-DT-234 | A01-SC2, A02-SC6 | Cao | Duyệt đề thư viện rồi giao: không nhập tên bài (mặc định lấy tên đề), rồi nhập tên bài riêng qua API và màn | Tên đề: (a) 120 chữ tiếng Việt; (b) `𝑥` × 120. Tên bài riêng: (c) 120 chữ NFD có U+00A0 hai đầu; (d) `𝑥` × 121; (e) U+00A0 × 3 | (a), (b), (c): giao được (201), em thấy đủ tên, (c) là bản NFC đã cắt. (d): 400, `field` = `title`, chữ đúng "Tên bài từ 1 đến 120 ký tự." (không phải "Tên đề…" MSG-DT-46), không sinh bài (PO-149). (e): coi là trống, bài lấy tên đề (PO-146: giao bài cùng luật với tên đề) |  |
| TC-DT-235 | A02-SC6, A02-SC8 | Cao | API tạo đề đúng 50 câu, đọc lại, lưu lại nguyên 50 câu, duyệt, giao, HS-1 làm và nộp | 50 câu TN đáp án tài liệu × 0,2 (tổng 10) | 201, 200; đủ 50 câu đúng thứ tự; duyệt được, tổng 10; màn em có 50 câu, nộp và chấm đủ 50 |  |
| TC-DT-236 | A02-FC5 | Cao | API tạo với 51 câu | 51 mã TN dùng được | 400 "Đề tối đa 50 câu. Thầy cô bỏ bớt 1 câu." (MSG-DT-47), `field` = `questions`; không tạo đề | `LibrarySetIT#rejectsBadDrafts` (một phần) |
| TC-DT-237 | A02-FC5, A02-SC8 | Cao | Đề nháp 50 câu: API sửa gửi 51 câu (thêm 1) kèm đổi tên; đọc lại | đề của TC-DT-235, chưa duyệt | 400 MSG-DT-47; đề vẫn 50 câu, tên cũ (bắt bản sai: chỉ kiểm trần lúc tạo, hoặc lưu tên rồi mới kiểm câu) | `LibrarySetIT#rejectsBadDrafts` (một phần) |
| TC-DT-238 | A02-FC5 | Cao | Trên màn chọn 52 câu → "Tạo đề nháp"; theo dõi mạng; bỏ 2 câu → tạo lại | 52 rồi 50 câu | "Đề tối đa 50 câu. Thầy cô bỏ bớt 2 câu."; 0 yêu cầu gửi; 52 câu còn trong giỏ; sau khi bỏ 2 thì tạo được | UT: library logic "A02-FC5 (PO-140)" (một phần) |
| TC-DT-239 | A02-FC5 | TB | API tạo một thân sai nhiều nhóm cùng lúc, sửa dần từng ô | tên 121 ký tự + `minutes` "15" + 51 câu có 1 mã lặp | Lần 1 chỉ lỗi `name` (MSG-DT-46); sửa tên: chỉ `minutes`; sửa phút: chỉ `questions` MSG-DT-47; bỏ câu lặp còn 50: tạo được (thứ tự kiểm ở API-M1 mục T2) |  |

**SOAT-EX38 và nâng cấp cơ sở dữ liệu**

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-240 | A01-SC1, F04-FC3 | TB | Công tắc làm đề bật, máy chủ chưa có API thư viện (trả 404): mở `/gv/ra-de`; rồi gõ thẳng `/gv/ra-de/thu-vien` | giả lập 404 cho `GET /api/exam/library/questions`; 390 và 1280 | Nút "Thư viện" mờ, bấm không đi đâu, cạnh nút ghi "Tính năng chưa bật"; mở thẳng: trang "Tính năng chưa bật" có "‹ Ra đề" về được màn ma trận | E2E: dethi "SOAT-EX38/2" |
| TC-DT-241 | A01-SC1 | TB | Hỏi kho bị lỗi tạm rồi bấm "Thử lại" | đứt mạng; rồi máy chủ trả 500, 503 | Nút "Thư viện" mờ kèm câu báo lỗi và "Thử lại" (không ghi "Tính năng chưa bật"); hết lỗi bấm "Thử lại" thì nút mở, câu báo mất; nguồn "Ngân hàng" dùng được suốt | E2E: dethi "SOAT-EX38/2" (một phần: đứt mạng) |
| TC-DT-242 | A02-SC8, A02-SC17, A02-SC21 | Cao | Hai máy GV-1: máy A mở `?de=<id>`, đổi giỏ, rời màn; máy B thêm 1 câu và lưu; máy A mở lại, chọn "Dùng bản trên máy chủ" | đề nháp 2 câu → máy B 3 câu | Máy A thấy câu hỏi đề đã sửa nơi khác (số câu giỏ 2, máy chủ 3), chưa gửi yêu cầu ghi nào; chọn xong giỏ đúng 3 câu và tên theo máy chủ; đề trên máy chủ không đổi | E2E: dethi "SOAT-EX38/3" |
| TC-DT-243 | A02-SC8, A02-SC18 | TB | Như TC-DT-242 nhưng chọn "Giữ giỏ trên máy" rồi "Lưu đề nháp" | như trên | Chỉ ghi sau khi thầy chọn và bấm lưu; đề đúng bằng giỏ máy A (2 câu, tên máy A); không hỏi lại lần nữa cho cùng bản máy chủ | E2E: dethi "SOAT-EX38/3" |
| TC-DT-244 | A02-SC8, A02-SC16 | Cao | Máy A đang mở màn chọn câu (chưa rời); máy B lưu thay đổi; máy A bấm "Lưu đề nháp"; lặp với máy B chỉ đổi phút, chỉ đổi điểm, chỉ đổi tên | đề Đ-TV nháp | Cả bốn: máy A hiện câu hỏi, không ghi đè (không gửi `PUT`, hoặc gửi và nhận 409 MSG-DT-48), bản của máy B còn nguyên | E2E: dethi "SOAT-EX38/3" (một phần: đổi câu) |
| TC-DT-245 | A02-FC8 | Cao | Máy A có giỏ chưa lưu của đề; máy B duyệt đề; (a) A mở lại `?de=<id>`; (b) A đang mở sẵn rồi bấm "Lưu đề nháp" | đề Đ-TV tổng 10 | (a) chuyển tới `/gv/ra-de/<id>`, giỏ cũ bị bỏ; (b) báo "Bộ đề đã duyệt, không sửa được." (MSG-DT-42); cả hai: đề đã duyệt không đổi |  |
| TC-DT-246 | A02-SC8 | TB | Có đề nháp S1, S2: mở `?de=S1` sửa giỏ, không lưu, chuyển sang `?de=S2` (mạng chậm), bấm lưu ngay khi còn đang tải | S1 2 câu, S2 3 câu khác nhau | Trong lúc tải không hiện giỏ S1, không bấm lưu được; S2 hiện đúng câu của S2; S2 trên máy chủ không nhận câu nào của S1 |  |
| TC-DT-247 | A01-FC4, A02-FC12, A02-FC17 | Cao | HS-1 đã đăng nhập, gõ lần lượt các đường của thầy cô; theo dõi mạng | `/gv`, `/gv/ra-de`, `/gv/ra-de/thu-vien`, `/gv/ra-de/<id>`, `/gv/bai-co-cham`; 390 và 1280 | Mỗi đường về `/hs/bai-cua-em` kèm "Bạn không có quyền thực hiện thao tác này."; không chớp màn thầy cô; 0 yêu cầu `/api/exam…`; nút Lùi không kẹt vòng lặp | E2E: dethi "K-GEOEX39" (một phần) |
| TC-DT-248 | A01-FC4 | TB | Máy dùng chung còn phiên HS-1: mở `/gv/dang-nhap`, đăng nhập GV-1, vào `/gv/ra-de` | phiên HS-1 còn hạn | Màn đăng nhập mở được, không câu báo từ chối; đăng nhập xong vào được màn ra đề, không bị đẩy về trang em | E2E: dethi "K-GEOEX39" (một phần) |
| TC-DT-249 | A01-FC4, A02-FC12 | Cao | HS-1 sửa vai lưu trên trình duyệt thành giáo viên rồi mở `/gv/ra-de/thu-vien` và `/gv/ra-de/<id>` | `geo.e1.me.role` = `TEACHER`, token vẫn của HS-1 | Máy chủ trả 403 cho mọi gọi; không chữ đề, đáp án nào hiện hay có trong phản hồi (bắt bản sai: chỉ chặn ở web) |  |
| TC-DT-250 | A03-SC1, F04-SC3 | Cao | CSDL dừng ở V899 có sẵn lớp, đề ngân hàng đã duyệt, bài đã nộp, quyết định chấm của thầy → khởi động bản mới; khởi động lại lần nữa | dựng bằng mã 762f2dff (trước V900) trên cụm riêng, rồi chạy mã mới cùng CSDL | Khởi động được cả hai lần, không báo "migration not applied"; `flyway_schema_history` thêm 900 `success`; `lego_item` có 3 cột `dt_*`; đề, bài, điểm, quyết định chấm y nguyên | `LibraryMigrationIT#upgradesFromV899` (một phần: không dữ liệu) |
| TC-DT-251 | A03-SC1, A03-SC3 | Cao | Ngay sau nâng cấp của TC-DT-250, chưa nạp lại kho: mở nguồn "Thư viện" và tạo đề ngân hàng; rồi `make lego-import`, mở lại | CSDL đã có 3.650 câu từ trước | Trước khi nạp: API `loaded:false`, 0 câu, nút ghi "Kho chưa nạp", đề ngân hàng vẫn tạo được; sau khi nạp: `loaded:true`, số dùng được bằng CSDL trống nạp mới (hiện 2.188, PO-145) |  |

### 1d. Khoá phiên bản, giỏ lệch, chặn vai, cờ cần hình (PO-141…143, story v1.13, v1.05)
Dùng Đ-TV của mục 1b; "máy A", "máy B" là hai trình duyệt cùng GV-1. T2…T7: `API-M1.md` mục 3f. `version`, `can_hinh` chưa có trong `API-M1.md` v1.07: tên trường theo PO-141, PO-142. Từ v1.05, mọi ca cũ gọi T3 (mục 1b, 1c) gửi kèm `version` vừa đọc.

**Khoá phiên bản đề nháp (API)**

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-252 | A02-SC13 | Cao | Tạo Đ-TV bằng T2; lưu bằng T3 gửi `version` = 1 với thân y nguyên; đọc T6; lưu tiếp `version` = 2 có đổi tên; đọc T6 | Đ-TV | T2: `version` = 1. Lưu không đổi gì: 200, `version` = 2, T6 cũng 2. Lưu lần hai: 200, 3 ở cả phản hồi và T6 (bắt bản sai: chỉ tăng khi nội dung đổi) |  |
| TC-DT-253 | A02-SC14 | Cao | Đề `version` = 2: T4 câu X, đọc T6; T5 câu X, đọc T6; gọi T4 hai lần liền; rồi T3 gửi `version` = 2 | Đ-TV | Mọi phản hồi T4, T5, T6 trả `version` = 2; lưu sau đó 200, trả 3 |  |
| TC-DT-254 | A02-SC15 | Cao | Máy A mở màn duyệt; máy B lưu đổi tên; máy A bấm "Duyệt"; theo dõi mạng | Đ-TV tổng 10, X, Y đã đánh dấu; tên máy B `Đ-TV bản B` | T7 không gửi `version`, 200; đề đã duyệt mang tên `Đ-TV bản B`; màn A sau duyệt hiện tên đó |  |
| TC-DT-255 | A02-SC15, A02-FC2 | Cao | Máy A mở màn duyệt; máy B thêm câu Z đáp án AI (không đánh dấu), bỏ 1 câu tài liệu cùng loại, lưu; máy A bấm "Duyệt" | Đ-TV, X, Y đã đánh dấu | 409 MSG-DT-15 với n = 1, đề vẫn nháp; câu trên máy chủ là câu của máy B |  |
| TC-DT-256 | A02-FC13 | Cao | Máy A và B cùng đọc `version` = 1; B lưu (đổi tên, phút, điểm, bỏ 1 câu, thêm 1 câu); A đánh dấu X trên bản mới; A gọi T3 `version` = 1 với gói cũ; đọc T6 | Đ-TV | 409 `CONFLICT`, `details[0]` = `version` / `STALE`, chữ đúng MSG-DT-48; tên, phút, câu, điểm là của B, dấu X còn nguyên người và giờ, `version` vẫn 2 |  |
| TC-DT-257 | A02-FC14 | Cao | Đề `version` = 2, gọi T3 lần lượt với `version`: không gửi, `null`, `"2"`, `2.5`, `1`, `3`; đọc T6 sau mỗi lần; cuối cùng gửi số `2` | Đ-TV, gói có đổi tên để thấy nếu bị ghi | Sáu lần đầu: 409 `version` / `STALE` MSG-DT-48 (không 400, không 500), đề trùng nội dung cũ, `version` 2. Lần cuối: 200, `version` 3 |  |
| TC-DT-258 | A02-FC14 | TB | Gọi T3 với `version` = `-1`, `0`, `true`, `[2]`, `{}`, `2147483648`, `"abc"` | đề `version` = 2 | Cả bảy: 409 như trên, không 400 / 500, đề không đổi (bắt bản sai: lỗi đọc JSON ra 400 trước khi so số) |  |
| TC-DT-259 | A02-FC15 | Cao | T3 gửi `version` cũ + tên trống, lần lượt ở bốn tình huống: không token; công tắc làm đề tắt; token HS-1 (không có lượt mở); token GV-2 | đề Đ-TV `version` = 2 | Lần lượt 401; 404; 403; 404 "Không tìm thấy bộ đề.". Không lần nào trả MSG-DT-48 hay 37; đề không đổi. Gửi thân đọc được; JSON hỏng cú pháp theo ngoại lệ PO-152: chưa đăng nhập vẫn 401, các vai còn lại được 400 trước khi xét vai |  |
| TC-DT-260 | A02-FC15 | Cao | T3 gửi `version` cũ + tên trống trên: (a) đề thư viện đã duyệt; (b) đề ngân hàng đã duyệt; (c) đề ngân hàng còn nháp; (d) đề thư viện nháp | 4 đề của GV-1 | (a), (b): 409 MSG-DT-42; (c): 409 MSG-DT-43; (d): 409 MSG-DT-48. Không đề nào đổi |  |
| TC-DT-261 | A02-FC15 | Cao | T3 gửi `version` ĐÚNG kèm lần lượt: tên trống; phút 0; 0 câu; câu `oxd5-61`; điểm 11. Đọc T6 sau mỗi lần; rồi lưu gói đúng với cùng số | đề `version` = 2 | Năm lần 400 đúng mã (MSG-DT-37, 32, 25, 39, 40), `version` vẫn 2 (bắt bản sai: tăng số trước khi kiểm thân); gói đúng: 200, `version` 3 |  |
| TC-DT-262 | A02-FC16 | Cao | Hai T3 cùng gửi `version` = 1 đồng thời, gói A và gói B khác tên, phút, câu; lặp 50 lần, mỗi lần đề mới; đọc T6 | đề Đ-TV mới | Mỗi lần đúng một 200, một 409 MSG-DT-48; `version` = 2; nội dung trùng trọn vẹn gói được nhận, không trộn hai gói; 0 lần hai cái cùng 200, 0 lỗi 500 |  |

**Giỏ giữ trên máy và chặn vai (web)**

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-263 | A02-SC16 | Cao | Máy A sửa giỏ (bỏ 1, thêm 2); máy B thêm 1 câu và lưu; A bấm "Lưu đề nháp"; theo dõi mạng; đọc T6 | Đ-TV 5 câu; giỏ A 6 câu; máy B 6 câu khác; 390 và 1280 | Máy A: hiện MSG-DT-48, "Giỏ trên máy: 6 câu · Bản trên máy chủ: 6 câu", hai nút "Dùng bản trên máy chủ" / "Giữ giỏ trên máy"; giỏ 6 câu còn nguyên; T6 vẫn là bản của B; web không tự gửi thêm `PUT` nào |  |
| TC-DT-264 | A02-SC16 | Cao | Buộc đường 409 thật: chặn yêu cầu `PUT` của máy A giữa đường, cho máy B lưu xong rồi mới thả | đề Đ-TV (Playwright `route`) | Máy chủ trả 409 MSG-DT-48; web đọc lại đề (T6) rồi hiện hộp hỏi như trên, không chỉ hiện lỗi đỏ; giỏ còn nguyên (bắt bản sai: chỉ so trước khi lưu, không xử lý 409) |  |
| TC-DT-265 | A02-SC17 | Cao | Đang hỏi: bấm "Dùng bản trên máy chủ"; sửa tên; "Lưu đề nháp" | máy B: 6 câu, tên, phút, điểm khác giỏ A | Giỏ đúng bản máy chủ (tên, phút, điểm, 6 câu); lần lưu gửi `version` của bản đó, 200, không hỏi lại |  |
| TC-DT-266 | A02-SC18 | Cao | Đang hỏi: bấm "Giữ giỏ trên máy"; chờ 10 giây, theo dõi mạng; rồi "Lưu đề nháp" | như trên | Bấm giữ: giỏ y nguyên, 0 yêu cầu ghi. Bấm lưu: `PUT` gửi `version` mới nhất, 200, đề máy chủ đúng bằng giỏ A |  |
| TC-DT-267 | A02-SC18 | Cao | Sau "Giữ giỏ trên máy", máy B lưu thêm một lần nữa; A bấm "Lưu đề nháp" | đề Đ-TV | Hỏi lại (MSG-DT-48, 49, 50, số câu theo bản mới), bản lần hai của B không bị đè (bắt bản sai: giữ giỏ = bỏ luôn kiểm số) |  |
| TC-DT-268 | A02-SC19 | TB | Máy A sửa giỏ chưa lưu, rời sang màn khác rồi mở lại `?de=<id>`; không ai lưu nơi khác | giỏ ghi `version` = 1, máy chủ 1 | Hiện đúng giỏ đang sửa, không hộp hỏi; lưu được, 200 |  |
| TC-DT-269 | A02-SC20 | TB | Máy A giữ giỏ (`version` 1); máy B lưu gói cho ra tên, phút, điểm, câu trùng giỏ A (thứ tự câu trong loại có thể khác); A mở lại, bấm "Lưu đề nháp" | giỏ 1, máy chủ 2 | Không hộp hỏi; lưu gửi `version` = 2, 200, đề `version` 3 |  |
| TC-DT-270 | A02-SC21 | Cao | Máy A giữ giỏ (`version` 1); máy B thêm câu và lưu; A mở lại `?de=<id>`; theo dõi mạng | giỏ 5 câu, máy chủ 6 câu | Hiện MSG-DT-48, "Giỏ trên máy: 5 câu · Bản trên máy chủ: 6 câu", hai nút; 0 yêu cầu `POST` / `PUT`; đề máy chủ không đổi |  |
| TC-DT-271 | A02-SC21 | TB | Như trên nhưng máy B chỉ đổi một thứ mỗi lượt: tên; phút; điểm một loại; đổi 1 câu giữ nguyên số câu | bốn lượt | Cả bốn đều hỏi (bắt bản sai: chỉ so số câu) |  |
| TC-DT-272 | A02-SC22 | Cao | Xoá trường `version` trong giỏ `geo.dt.tray:<GV>:<đề>` ở sessionStorage rồi mở lại: (a) giỏ trùng đề máy chủ; (b) giỏ khác tên, phút, điểm hoặc câu (mỗi thứ một lượt) | giỏ kiểu cũ | (a) không hỏi, lưu gửi `version` máy chủ, 200; (b) hỏi MSG-DT-48, 49, 50, chưa ghi gì; không màn trắng hay lỗi vì giỏ thiếu trường |  |
| TC-DT-273 | A02-SC16, A02-SC20 | TB | PO-144 (chốt DQ-12): máy A và B sửa giống hệt nhau; B lưu trước; A bấm "Lưu đề nháp"; theo dõi mạng; sửa thêm tên rồi lưu | cùng tên, phút, điểm, câu | Không hộp hỏi; web lấy `version` = 2, không gửi lại `PUT`, báo đã lưu như khi lưu thành công; đề vẫn `version` 2. Lần lưu sau gửi `version` 2: 200, thành 3 |  |
| TC-DT-274 | A02-FC17 | Cao | HS-1: bấm liên kết, gõ địa chỉ và tải lại trang ở các đường thầy cô; sau đó mở `/gv/dang-nhap`, `/gv/dang-ky`, `/gv/khoi-phuc` | `/gv/kho-de`, `/gv/lop-hoc`, `/gv/cham/<id>`, `/gv/cai-dat`, `/gv/ra-de?x=1`, `/gv/ra-de/` | Đường cần đăng nhập thầy cô: về `/hs/bai-cua-em` kèm đúng MSG-03. Ba đường đăng nhập / đăng ký / khôi phục: mở được, không câu báo |  |
| TC-DT-275 | A02-SC23 | Cao | Đăng nhập HS-1, xoá `geo.e1.me` (còn token), mở `/gv/ra-de`; theo dõi mạng. Làm lại với GV-1 | chưa rõ vai | Không bị chuyển sang `/hs/...` vì đoán vai. HS-1: gọi API đề trả 403 MSG-03, không chữ đề, đáp án trên màn và trong phản hồi. GV-1: màn ra đề dùng bình thường |  |

**Cờ cần hình**

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-276 | A03-SC4 | Cao | GV-1 đọc T6 một đề ngân hàng và một đề thư viện; đề thử có câu nhắc hình lần lượt ở chữ đề, ở một ý ĐS, ở một phương án TN; soát bản lưu trong CSDL | kho thử chép riêng | Mọi phần tử `cau[]` có `can_hinh` kiểu boolean; đúng ba câu nhắc hình = true, còn lại false; CSDL không lưu cờ (bắt bản sai: chỉ đọc chữ đề) |  |
| TC-DT-277 | A03-SC4 | TB | Đề tạo trước bản mới, giữ câu nhắc "hình ảnh minh họa sơ đồ": đọc T6 sau khi lên bản mới, không lưu lại đề | đề cũ | `can_hinh` = true ngay (tính lúc đọc) |  |
| TC-DT-278 | A03-SC5 | Cao | Mở màn duyệt đề đã duyệt; rồi giả phản hồi T6: câu 2 chữ thường mang `can_hinh` = true, câu 3 chữ "hình vẽ" mang false; `grep -c "hình (vẽ" app/web/src/features/dethi/paper.ts` | Playwright `route` | Cảnh báo "Bản này chưa phát được hình. Đề có câu cần hình: câu 2." (đề thật); với phản hồi giả chỉ nêu câu 2, không nêu câu 3; grep ra 0 |  |
| TC-DT-279 | A03-SC6 | Cao | Nạp kho có câu chữ "Hình minh hoạ cho bài toán thực tế." (thêm bản "minh họa"); lọc; tạo đề; duyệt; giao; HS-1 làm | kho thử chép riêng, không dấu hiệu hình khác | Câu có trong danh sách lọc, `can_hinh` = false, không cảnh báo, giao 201, em thấy câu |  |
| TC-DT-280 | A03-FC3 | Cao | Nạp kho có 3 câu viết "hình minh họa sơ đồ", "hình ảnh minh hoạ sơ đồ", "hình ảnh minh họa sơ đồ" (một câu để cụm ở ý, một câu viết hoa đầu câu); lọc, thêm bằng API | kho thử chép riêng | Cả ba không có trong danh sách, thêm: 400 MSG-DT-39; tính vào số loại lý do hình |  |
| TC-DT-281 | A03-FC3 | Cao | Đề đã duyệt đang giữ từng câu trên: đọc T6, mở màn duyệt, giao | 3 cách viết | `can_hinh` = true; giao 409 MSG-DT-24 nêu đúng câu; không sinh bài giao |  |
| TC-DT-282 | A03-FC4 | Cao | Nạp kho; lọc và thêm bằng API các câu có cụm trong ngoặc; soát cả bốn cách viết | `ck5-o57` "(Hình minh hoạ)", `l11d5-83` "(Hình minh họa)", `t4-ct2-c16` "(hình ảnh minh hoạ)", kho thử "(hình ảnh minh họa)" | Không câu nào trong danh sách; thêm: 400 MSG-DT-39; đề đang giữ: `can_hinh` = true, giao 409 MSG-DT-24 |  |
| TC-DT-283 | A03-FC5 | Cao | Kho nạp bằng mã 743195a2 (luật cũ), tạo đề nháp giữ `ck5-o57`, `l11d5-83`; chạy mã mới, `make lego-import`; lọc; tạo đề mới chứa hai câu; mở đề cũ, lưu nguyên, duyệt, giao | cụm riêng | Hai câu biến khỏi danh sách; thêm mới 400 MSG-DT-39; số dùng được giảm đúng bằng số câu mới bị loại và cộng với các số lý do vẫn đủ tổng kho (mã cũ 743195a2 → mã mới: TN 1.523 → 1.520, ĐS 320 → 319, TLN 350 → 349; loại 566 → 571, lý do hình 504; dùng được 2.188; thêm `oxd5-48`, `oxd5-58`, `oxd5-70` bị loại theo PO-151); đề cũ vẫn giữ hai câu, lưu được, `can_hinh` = true, duyệt được, giao 409 MSG-DT-24 |  |
| TC-DT-284 | A02-FC5 | TB | API tạo, rồi API sửa với `minutes` là số JSON viết kiểu thập phân (gửi đúng chữ trong thân); đọc lại đề; trên màn gõ cùng chữ vào ô phút | tạo `15.0`; sửa `20.0`; sai: `15.5`, `0.0`, `301.0`; màn: `15.0` | `15.0`: 201, đọc lại 15; `20.0`: 200, đọc lại 20 (PO-147). `15.5`, `0.0`, `301.0`: 400 MSG-DT-32, `field` = `minutes`, đề giữ nguyên. Màn: ô chỉ nhận chữ số, không gửi `15.0` |  |
| TC-DT-285 | A02-FC13 | TB | Máy A mở màn duyệt đề thư viện nháp; máy B thêm 1 câu và lưu; A bấm "Bỏ câu" ở câu Y; theo dõi mạng; đọc T6; A bấm "Bỏ câu" câu Y lần nữa | đề Đ-TV nháp 5 câu; 390 và 1280 | Lần đầu: một `PUT` nhận 409 `version` / `STALE` (chữ máy chủ vẫn là MSG-DT-48); màn hiện đúng MSG-DT-51, không hiện MSG-DT-48, không có hộp chọn bản; màn đọc lại còn 6 câu, có cả Y; không tự gửi thêm `PUT`. Lần hai: 200, còn 5 câu, không còn Y, câu của B còn, câu báo mất (PO-148) | E2E: dethi "PO-141 · Bỏ câu" (một phần: còn đòi chữ MSG-DT-48, xem V14) |
| TC-DT-286 | A02-FC13, A02-FC15 | TB | "Bỏ câu" ở màn duyệt khi: (a) `PUT` bị 409 lệch và lần đọc lại đề cũng lỗi; (b) máy B đã duyệt đề; (c) máy chủ trả 500 | đề Đ-TV nháp (Playwright `route` cho (a), (c)) | (a) hiện MSG-DT-51, danh sách cũ còn nguyên, nút bấm lại được, tải lại trang thấy bản mới; (b) hiện MSG-DT-42, không hiện MSG-DT-51, màn chuyển sang đề đã duyệt; (c) hiện câu lỗi chung, không hiện MSG-DT-51. Cả ba: T6 không đổi so với trước lúc bấm (bắt bản sai: mọi lỗi "Bỏ câu" đều ra MSG-DT-51) | |

### 1e. Câu trỏ tới hình (PO-DEC/PO-151, PO-152; story v1.15; v1.08)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-287 | A03-FC6 | Cao | Nạp kho thật; lọc Oxyz + "Trắc nghiệm", tìm theo mã; tạo đề mới bằng API chứa từng câu | `oxd5-48` ("Hình 2.15 mô tả…"), `oxd5-58` ("(Hình 40)"), `oxd5-70` ("Hình 2.53 minh họa…"), cả ba `has_figure = false` | Không câu nào trong danh sách; thêm từng câu: 400 MSG-DT-39 nêu đúng mã; cả ba tính vào lý do hình (504), dùng được 2.188 (bắt bản sai: chỉ loại theo `has_figure`) | |
| TC-DT-288 | A03-FC6 | Cao | Đề đã duyệt đang giữ từng câu trỏ hình: đọc T6, mở màn duyệt, giao | kho thử chép riêng (đề tạo khi câu còn qua lọc); thêm `thithu-2025-bariavungtau-p2-phaniicau1` "(xem hình minh họa)" trong đề ngân hàng hoặc kho thử | `can_hinh` = true; cảnh báo MSG-DT-24 nêu đúng câu; giao 409 MSG-DT-24, không sinh bài giao | |
| TC-DT-289 | A03-FC6 | Cao | Nạp kho thử mỗi câu một cách viết, để rải ở chữ đề, ý ĐS, phương án TN, có câu viết hoa đầu câu; lọc, thêm bằng API | "(xem hình)", "(xem hình minh hoạ)", "(xem hình ảnh minh họa)", "xem hình minh hoạ", "quan sát hình ảnh minh họa", "như trong hình minh họa", "theo hình minh hoạ", "(Hình 77)", "(xem Hình 2.15)", "trong Hình 9", "quan sát các Hình 3", "Hình 2.53 minh hoạ", "Hình 5 mô tả", "Hình 12 mô phỏng" | Không câu nào trong danh sách; thêm: 400 MSG-DT-39; tính vào số loại lý do hình | `FigureMentionTest#mentionsFigure` (một phần: chỉ luật chữ) |
| TC-DT-290 | A03-FC6, A03-SC6 | Cao | Nạp kho thử các câu không trỏ tới hình nào; lọc; tạo đề; duyệt; giao | "Hình minh hoạ cho bài toán thực tế.", "(Đề thi minh họa lần 3)", "hình nào trong các hình sau", "(mô hình 1)", "3 hình lập phương" | Cả năm có trong danh sách, `can_hinh` = false, giao 201 (bắt bản sai: chặn mọi chữ "hình" / "minh hoạ") | `FigureMentionTest#noFigure` (một phần: chỉ luật chữ) |

## 2. Q1: giao đề, làm bài, giờ và mất mạng (B01–B03)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-030 | B01-SC1 | Cao | GV-1 giao Đ-1 cho 11A-thử, mở 08:00, hạn 09:00; HS-1 mở "Bài cần làm" lúc 07:59 và gọi API bắt đầu | Đ-1 | Bài có tên, lớp, giờ mở, hạn; không có số phút, số câu; bắt đầu → 409 "Bài mở lúc 08:00, …", không tạo lượt; 08:00 bắt đầu được | `QuizAssignIT#teacherAssignsApprovedSet`, `QuizStudentIT#beforeOpenShowsOnlyHeader`, `#cannotStartBeforeOpen`, `E2E: dethi "B02-SC5 · B01-SC1"` |
| TC-DT-031 | B01-SC4 | Cao | Giao với hạn 09:00, không đụng giờ công bố (màn không có ô này) | | Công bố = 09:02:00; dòng trên màn đổi theo hạn khi sửa ô hạn | `QuizAssignIT#releaseDefaultsToDuePlusTwoMinutes`, `#releaseEarlierThanGapRejected`, `E2E: dethi "B01-SC4, SC5"` |
| TC-DT-032 | B01-SC5 | TB | Đ-1 đang giao 11B-thử hạn 10:00; giao cho 11A-thử; bấm "Huỷ" rồi giao lại và "Vẫn giao" | | Hộp MSG-DT-16 nêu 11B-thử và 10:00; "Huỷ" không tạo bài; "Vẫn giao" tạo đúng 1 bài | `QuizAssignIT#secondClassNeedsConfirmation`, `E2E: dethi "B01-SC4, SC5"` |
| TC-DT-033 | B01-FC1 | Cao | Gọi API giao đề nháp | đề nháp | 409 "Bộ đề chưa duyệt, chưa giao được.", danh sách bài không tăng | `QuizAssignIT#draftSetRejected` |
| TC-DT-034 | B01-FC1 | Cao | GV-2 giao đề của GV-1 cho lớp của GV-1; GV-1 giao cho lớp lưu trữ; GV-2 xem bài của GV-1 | | Cả ba: 404, không tạo bài, không lộ nội dung | `QuizAssignIT#onlyOwnClassAndOwnSet`, `#otherTeacherCannotRead` |
| TC-DT-035 | B01-FC1 | TB | Giao với: giờ mở ≥ hạn; hạn đã qua; số phút 0, 1, 4, 5, 180, 181, 300, 301 | | Giờ sai, 0, 301: báo tại ô, không tạo bài; 1, 4, 5, 180, 181, 300 được nhận (PO-DEC/PO-92) | `QuizAssignIT#invalidFields` (một phần), `UT: logic "lỗi tại ô của màn giao"` |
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
| TC-DT-054 | B03-SC5 | Cao | Tự nộp câu 1 sai; 08:26:30 bản lưu câu 1 đúng tới; lặp ở giây 119 (lưu và bấm nộp) | hạn riêng 08:25 | Được ghi, điểm chấm lại (+1,0), bài "nộp muộn", thầy thấy điểm mới; trên màn hết giờ: khoá nhập, không còn nút "Nộp bài", máy tự gửi (PO-DEC/PO-96) | `QuizSubmitIT#lateSaveIsRegraded`, `#second119IsAccepted`, `#submitInsideTheWindow` |
| TC-DT-055 | B03-FC1 | Cao | Gửi bản lưu / nộp khác ở giây 120 và 08:27:00+ | | 409 "Đã hết giờ. Bài đã được nộp.", điểm theo bản cũ; màn ghi số câu không kịp gửi và hạn 120 giây (PO-88) | `QuizSubmitIT#second120IsRefused` |
| TC-DT-056 | B03-FC2 | Cao | Đang làm, lùi giờ máy em 1 giờ, rồi tiến 1 giờ | | Thời gian còn lại không đổi quá 5 giây, không khoá nhầm, `deadlineAt` không đổi | `QuizSubmitIT#clientClockDoesNotAddTime`, `UT: logic "B03 đồng hồ"` |

## 3. Q2: khoá, chấm, kết quả, công tắc (B04, D01, D02, E01, E02, F04)
### 3.1 Không lộ đáp án (B04)
"Lượt mở" = đã bắt đầu, chưa bấm nộp, giờ máy chủ < hạn riêng + 120 giây. "Khoá" = 409 + "Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được.", không nội dung cũ trên màn, **0 lần gọi AI**, hạn mức AI không đổi.

| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-101 | B04-SC1 | Cao | Ghi mọi phản hồi mạng của HS-1: danh sách, một bài, bắt đầu, lưu, nộp; quét đệ quy mọi khoá JSON | Đ-1 và đề ngân hàng đủ ba loại | 0 khoá trong danh sách cấm (mục 5 của story); khoá nhận được nằm trong danh sách cho phép; không điểm, đúng / sai; nộp chỉ trả trạng thái, giờ, lời báo | `QuizStudentIT#studentResponsesCarryOnlyAllowedFields`, `#realBankPaperLeaksNothing`, `QuizSubmitIT#responsesCarryNoScore` |
| TC-DT-102 | B04-SC2 | Cao | Nộp lúc 08:20; mở bài, mở thẳng màn kết quả trước 09:02 | | Chỉ "Đã nộp. Điểm hiện lúc 09:02…", không khung điểm, không đáp án | `QuizSubmitIT#submittedIsClosed` (một phần) |
| TC-DT-103 | B04-SC3, E02-FC1 | Cao | Đặt giờ máy em 09:05; gọi API kết quả lúc giờ máy chủ 09:01:59, rồi 09:02:00 | hạn 09:00 | 09:01:59: từ chối, thân không có điểm / đáp án / lời giải; 09:02:00: trả kết quả (bắt bản sai: tin giờ máy em) | |
| TC-DT-104 | B04-FC9 | Cao | Trước 09:02 gọi API kết quả với ba em: đã nộp, đang làm dở hết giờ, không làm | HS-1, HS-2, em thứ ba | Cả ba bị từ chối như trên | |
| TC-DT-105 | B04-SC7 | Cao | HS-1 đang làm: tìm trong toàn bộ phản hồi và trang (kể cả `<title>`, thuộc tính) tên nguồn, tên tệp, số trang, mã kho; GV-1 mở cùng đề | 1 câu thư viện có `source_label` | Em: 0 lần thấy; thầy: thấy tên nguồn | `QuizStudentIT#sourceIsHiddenFromStudentOnly` |
| TC-DT-106 | B04-FC1 | Cao | Token học sinh gọi `GET /api/exams/{id}`, `/preview`, xuất PDF phần đề và đáp án, API giáo viên của quiz | id đề của Đ-1 | 403 hoặc 404, thân không có chữ đề | `QuizStudentIT#studentCannotReadExamSet`, `#onlyStudents`, `E2E: s5e2 export "@TC-S5E2-22"` |
| TC-DT-107 | B04-FC2 | Cao | **K01** `POST /api/v1/student/self-study` khi có lượt mở; lặp sau khi nộp | gõ nguyên chữ câu 4 | Lúc mở: khoá, không tạo bài tự học; sau nộp: khác 409 (đối chứng) | |
| TC-DT-108 | B04-FC3 | Cao | **K02** `POST …/self-study/ocr`; **K03** `GET …/self-study/{id}` bài tạo trước đó | ảnh đề tự vẽ; 1 bài tự học cũ | Cả hai khoá; sau nộp mở lại được | |
| TC-DT-109 | B04-FC4 | Cao | **K04** `POST /api/v1/student/assignments/{id}/questions` về bài đang được giao | | Khoá, không thêm dòng nhật ký hỏi đáp | |
| TC-DT-110 | B04-FC10 | Cao | **K05** `GET /api/v1/questions/{id}/answer`; **K06** `GET /api/v1/student/qa-log`; **K07** `GET /api/v1/student/qa/mine` | có sẵn 1 câu trả lời cũ | Cả ba khoá, thân không chứa chữ câu trả lời cũ | |
| TC-DT-111 | B04-FC7 | Cao | **K08** `POST /api/v1/student/kb-qa`; **K09** `GET …/kb-qa/{id}/source`; bật công tắc AI lớp và đặt hạn mức còn 1 | | Cả hai khoá; hạn mức vẫn còn 1 (cổng đứng trước hạn mức) | |
| TC-DT-112 | B04-FC5 | Cao | **K10** `POST …/assignments/{id}/hints/{level}` mức 1, 2, 3; **K11** `GET …/assignments/{id}/help` | 1 bài đã mở gợi ý mức 1 | Mọi mức và gợi ý đã xem đều khoá | |
| TC-DT-113 | B04-FC6 | Cao | **K12** `POST …/solution/open`; **K13** `GET …/assignments/{id}/solution`; **K14** `GET …/assignment-sets/{id}/items/{pos}/solution`; **K15** `GET …/assignments/{id}/solution-labels` | bài giao, bộ bài có lời giải đã mở | Cả bốn khoá, không trả bước lời giải nào; "open" không ghi là đã mở | |
| TC-DT-114 | B04-FC6 | Cao | **K16** `GET …/graded-assignments/{id}/solution`; **K17** `GET /api/v1/submissions/{id}/result` | bài nộp ảnh đã trả | Cả hai khoá | |
| TC-DT-115 | B04-FC14 | Cao | Không có lượt mở: gọi đường K16, K17 với mã bài trắc nghiệm chưa công bố và mã lượt làm | mã quiz Đ-1 | 404 NOT_FOUND, không chữ đề (có lượt mở thì 409, xem vênh C6) | |
| TC-DT-116 | B04-FC8 | Cao | **K18** `GET /api/v1/student/library/{id}`, `/hint`, `/solution` | 1 bài thư viện | Cả ba khoá | |
| TC-DT-117 | B04-FC11 | Cao | **K19** `GET …/practice-sets/{id}`, `/result`, `GET …/{id}/choices`, `POST …/practice-items/{id}/attempts`, `…/choice-attempts` | 1 bài luyện đã giao | Cả năm khoá, không ghi lượt thử | |
| TC-DT-118 | B04-FC12 | Cao | **K20** `GET /api/v1/geometry/templates`, `POST …/{code}/scene`; mở `/hs/kham-pha/:code`, `/hs/hinh-mau/:code`; GV-1 gọi cùng hai đường | | Em: khoá; thầy: 200 không đổi | |
| TC-DT-119 | B04-FC2 | Cao | Quét mọi đường `/api/**` đang có bằng token em có lượt mở (lấy từ danh sách mapping) | | Chỉ đăng nhập / đăng xuất / tài khoản, công tắc, `me/settings`, lớp và bài được giao, API làm đề trả khác 409; mọi đường khác 409 (đường mới mặc định bị khoá); các đường cho phép vẫn 200 | |
| TC-DT-120 | B04-SC4 | Cao | HS-1 bấm nộp, ngay sau đó tự học gõ đề | | Chạy bình thường, không 409 | |
| TC-DT-121 | B04-SC5 | Cao | Không nộp; hỏi đáp lúc 08:26:59 rồi 08:27:00 | hạn riêng 08:25 | 08:26:59: khoá; 08:27:00: trả lời bình thường, không cần ai đọc bài trước đó | |
| TC-DT-122 | B04-SC6 | TB | HS-2 cùng lớp chưa bấm "Bắt đầu" hỏi đáp trong lúc HS-1 làm | | HS-2 bình thường; HS-1 khoá | |
| TC-DT-123 | B04-FC13 | Cao | Tắt máy 08:12, đăng xuất, 08:20 đăng nhập máy khác, hỏi đáp | | Khoá | |
| TC-DT-124 | B04-FC13 | Cao | Có lượt mở: (a) thầy tắt `quiz` (khởi động lại với cờ tắt); (b) gỡ HS-1 khỏi lớp / lưu trữ lớp; hỏi đáp |  | (a) vẫn khoá tới mốc (BR-K2); (b) vẫn khoá tới hạn riêng + 120 giây (PO-DEC/PO-95). Bắt bản sai: cổng nằm sau cờ làm đề |  |
| TC-DT-125 | B04-SC5 | Cao | HS-1 có hai lượt mở ở hai lớp, nộp một bài rồi hỏi đáp | 2 bài | Còn một lượt mở là còn khoá; nộp nốt thì mở | |

### 3.2 Chấm (D01, D02)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-131 | D01-SC1 | Cao | HS-1 nộp: B, D; ĐS đúng 4 ý; `1/2`; `1,41` | Đ-1 | Tổng 9,00; từng câu 1 / 0 / 4 / 2 / 2; không gọi AI | `QuizScoringTest#fullPaper`, `QuizSubmitIT#gradesAreStoredPerQuestion` |
| TC-DT-132 | D01-SC2 | Cao | HS-2 bỏ trống 2 TN, ĐS đúng 3 ý, TLN đúng | Đ-1 | 6,00 | `QuizScoringTest#blanksScoreZero` |
| TC-DT-133 | D01-SC3 | Cao | ĐS 4,0 điểm đúng 0, 1, 2, 3, 4 ý; thêm ca chỉ bấm 2 ý đúng, bỏ 2 ý | câu 3 | 0 / 0,40 / 1,00 / 2,00 / 4,00; ý trống không tính đúng (kể cả ý có đáp án Sai) | `QuizScoringTest#trueFalseScale` |
| TC-DT-134 | D01-SC1 | TB | Đề có 2 câu 0,0625 đúng + 6 điểm; đề 0,25 / 0,5 lẻ | | Chỉ làm tròn tổng, nửa lên: 6,13; hiện dấu phẩy | `QuizScoringTest#roundsOnlyTheTotal` |
| TC-DT-135 | D01-SC4 | TB | Chấm lại cùng bài 2 lần | | Từng câu và tổng giống hệt | `QuizScoringTest#regradeIsStable` |
| TC-DT-136 | D02-SC1 | Cao | Gõ `1/2`, `0,5`, `0.5`, `0,50`, `00,5`, `,5`, `2/4`, ` 1 / 2 `, `$0{,}5$` | đáp án `0,5` | Đều đúng (SA-01…09) | `ShortAnswerCheckerTest#story` |
| TC-DT-137 | D02-SC2 | Cao | `√2a/2`, `a*√2/2`, `a/√2` với đáp án `a√2/2`; `sqrt(2)/2`, `1/√2` với `√2/2`; `2√3` với `√12`; `√2/2` với `a√2/2` | SA-21…31 | Đúng cả; riêng dòng cuối chờ (không 0) | `ShortAnswerCheckerTest#story`, `#sameValue` |
| TC-DT-138 | D02-SC3 | Cao | `1,41`, `1.41` → đúng; `1,4142`, `1,42`, `1,40` → sai; `√2`, `2π` (đáp án 6,28) → chờ; `2,50` với `2,5` → đúng | đề làm tròn 2 chữ số | Đúng như cột bước (SA-14…20, 52) | `ShortAnswerCheckerTest#story`, `#roundedWithExactSide`, `#roundingFromStem` |
| TC-DT-139 | D02-SC6 | Cao | `0,33`, `0,333333333` với `1/3`; `0,707` với `√2/2`; `2/6` với `1/3`; `0,51` với `0,5` (đề không làm tròn) | SA-10…13, 24 | Chờ, chờ, chờ, đúng, sai. Xem vênh C5 cho `0,51` | `ShortAnswerCheckerTest#story` |
| TC-DT-140 | D02-SC6 | Cao | PO-90 hai cách đọc: gõ `a/2√3`, `a3` | đáp án `a√3/2`, `a√3` | Chờ cả hai (không đúng, không sai) | `ShortAnswerCheckerTest#neverWronglyCorrect` |
| TC-DT-141 | D02-SC6 | Cao | PO-90 chiều ngược: đáp án `0,33` không yêu cầu làm tròn, gõ `1/3` | | Chờ, không tính sai; điểm câu chưa cộng | `ShortAnswerCheckerTest#neverWronglyCorrect` |
| TC-DT-142 | D02-SC8 | Cao | `12 cm3`, `12cm^3`, `12cm3`, `12 cm^3`, `12 cm`, `12 m`, `45°`, `45 độ`, `V = 12` | đáp án `12`, `45` | Đúng cả; không đọc thành 123 hay 1.728 (SA-36…42, 54, 55) | `ShortAnswerCheckerTest#story` |
| TC-DT-143 | D02-SC8 | Cao | PO-90 đơn vị: đáp án không ghi đơn vị, gõ `12 dm` (đề hỏi cm); đáp án `12 cm` gõ `12`, `12 cm`, `12 m` |  | `12 dm` đúng (không bắt lỗi đơn vị); `12`, `12 cm` đúng; `12 m` chờ (PO-DEC/PO-94) | `ShortAnswerCheckerTest#neverWronglyCorrect` (một phần) |
| TC-DT-144 | D02-SC9 | Cao | So mọi đáp án TLN còn dùng được với chính nó (dạng kho và dạng gõ phím); ghép chéo đáp án câu khác | 812 ngân hàng + 349 thư viện (theo lần nạp kho, PO-145) | 100 % tự đúng hoặc câu bị loại khỏi nguồn chọn và ghi số, loại ≤ 1 %; 0 cặp sai thành đúng | `ShortAnswerKhoTest#selfMatch`, `#crossMatch`, `#nearMiss` |
| TC-DT-145 | D02-SC9 | Cao | PO-90: câu TLN đáp án là câu văn: tìm trong nguồn chọn, thêm bằng API | 1 câu đáp án câu văn (chưa tìm được thì TBD) | Không chọn được, không thêm được (hàm `usable` = sai phải được nối vào bộ lọc kho) | `ShortAnswerCheckerTest#unreadableKey` (chỉ hàm so) |
| TC-DT-146 | D02-SC10 | Cao | HS-1 có câu chờ, HS-2 có câu sai; GV-1 bấm "Đúng" từng em, rồi đổi HS-2 lại "Sai" | đáp án `1/3`, HS-1 gõ `0,33` | Điểm câu cộng, tổng tính lại, câu em kia không đổi; hết chờ thì mất "tạm tính"; ghi ai, lúc nào, trước / sau; bản lưu muộn không đổi chữ giữ quyết định của thầy | |
| TC-DT-147 | D02-FC1 | Cao | Gõ `1,2,3`, `12;5`, `1 1/2`, `1 2`, `1.000` (đáp án 1000), `50%`, `1/0`, `√(2`, `hai`, chuỗi 41 ký tự | SA-43…51 | Chờ cả, "Câu này chờ thầy cô xem.", không cộng, tổng "tạm tính" | `ShortAnswerCheckerTest#story`, `#tooLong`, `#hostile`, `QuizScoringTest#pendingIsNotZeroNorAdded` |
| TC-DT-148 | D02-FC3 | TB | Bỏ trống, chỉ dấu cách; `3` với `-3`, `−3` với `-3` | | Trống: 0 điểm, không nút chấm; `3` sai, `−3` đúng | `ShortAnswerCheckerTest#blank`, `#story` |
| TC-DT-149 | D02-FC4 | Cao | GV-2 và HS-1 gọi API chốt Đúng / Sai | câu chờ của HS-1 | 403 / 404, điểm không đổi, không ghi lịch sử | |

### 3.3 Kết quả và công bố (E01, E02)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-151 | E01-SC1 | Cao | HS-1 đã nộp, HS-2 chưa bắt đầu; GV-1 mở kết quả | | HS-1 "9,00"; HS-2 "Chưa bắt đầu", cột tổng "—", không 0 | |
| TC-DT-152 | E01-SC1 | TB | Thêm em đang làm, em tự nộp hết giờ, em nộp muộn, em không làm | | Nhãn đúng từng em; chưa nộp không có điểm | |
| TC-DT-153 | E01-SC3 | TB | Điểm cao thấp lệch thứ tự danh sách lớp | 3 em | Thứ tự theo danh sách lớp, không hạng, không nút sắp theo điểm; ở 390 trang không tràn ngang | |
| TC-DT-154 | E01-FC1 | Cao | GV-2, HS-1 gọi API kết quả lớp; chưa ai nộp thì GV-1 mở | | GV-2 404, HS 403; bảng đủ em, "—", "Chưa em nào nộp bài." | |
| TC-DT-155 | E02-SC1 | Cao | 09:02 HS-1 mở bài | bài TC-DT-131 | 9,00; câu 2 "Em chọn D · Đáp án C"; từng ý ĐS, đáp án TLN, lời giải có nhãn nguồn | |
| TC-DT-156 | E02-SC1 | TB | Em không làm mở sau công bố | | Đề + đáp án, "Chưa làm", không điểm | |
| TC-DT-157 | E02-SC2 | Cao | Còn 1 câu chờ, mở sau công bố | | Tổng kèm "tạm tính" + MSG-DT-12; câu đó "Câu này chờ thầy cô xem.", không đúng / sai, không điểm câu | |
| TC-DT-158 | E02-SC5 | TB | Đề ngân hàng công bố, HS-1 mở | TN-THPT-764 | Mỗi câu có đáp án + "Câu này chưa có lời giải. Em xem đáp án.", không khung lời giải trống | |

### 3.4 Công tắc (F04)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-161 | F04-SC1 | Cao | Tắt `quiz` (mặc định prod): xem menu thầy và em, gọi mọi API của `API-M1.md`, API thư viện, API kết quả, chấm | | Menu ẩn, tất cả 404, không job; cấu hình prod mặc định `false` cả hai cờ | `QuizFlagOffIT#everyQuizApiIsGone`, `ProdProfileIT` (một phần) |
| TC-DT-162 | F04-SC2 | Cao | `quiz` bật, `geo.s5.grading.enabled` tắt: giao, làm, nộp; mở `/nop-bai`, rubric, hàng chờ | | Làm đề chạy; ba đường chấm ảnh 404 | `QuizOnlyIT#quizRunsWithoutPhotoGrading`, `UT: flags "F04-SC2"`, `E2E: dethi "F04-SC2"` |
| TC-DT-163 | F04-SC3 | Cao | Có bài đã nộp; tắt cờ rồi bật | | Bài, đáp án, điểm y nguyên | `QuizFlagOffIT#dataSurvivesTurningOff` |
| TC-DT-164 | F04-FC1 | TB | Tắt: gõ thẳng `/hs/bai-kiem-tra`, `/hs/bai-kiem-tra/:id`, `/gv/bai-co-cham` (cả chấm ảnh tắt) | | Trang "Tính năng chưa bật", không gọi API đề (chữ: xem vênh C9) | `E2E: dethi "F04-FC1"` |
| TC-DT-165 | F04-SC1 | TB | Tắt cờ lúc HS-1 đang làm, gõ tiếp, bật lại trong hạn | | Lưu 404, máy giữ bản gõ, "Chưa gửi được"; bật lại thì gửi được, đáp án còn (khoá AI lúc đó: TC-DT-124) | |
| TC-DT-166 | F04-SC7 | Cao | Có đề thư viện nháp đã kiểm đủ; tắt công tắc làm đề; GV-1 mở `/gv/ra-de/{id}`, đọc, bấm duyệt | (a) Đ-TV đã đánh dấu X, Y; (b) đề không câu AI; tổng 10 | Đọc được đề kèm đáp án; không có "Thêm / bỏ câu"; duyệt được cả hai; nhãn "Giáo viên đã duyệt" |  |
| TC-DT-167 | F04-FC3 | Cao | Tắt công tắc làm đề; GV-1 gọi: liệt kê thư viện, tạo, sửa, đánh dấu, bỏ dấu | đề Đ-TV nháp có X đã đánh dấu | Cả năm (thân JSON đọc được) 404; không sinh đề; bật lại: đề, câu, dấu y nguyên. PO-152: tạo (T2), sửa (T3) với JSON hỏng cú pháp được phép trả 400 |  |

### 3.5 Bản 2 (viết sẵn, KHÔNG chạy ở bản 1)
| Mã | Tiêu chí | Ưu tiên | Bước | Dữ liệu | Mong đợi (đo được) | Ca tự động |
|---|---|---|---|---|---|---|
| TC-DT-201 | A02-SC1 | Bản 2 | Xem trước đề nháp, bật "Xem đáp án" | Đ-1 | Giống màn em làm; đáp án chỉ hiện khi bật | |
| TC-DT-202 | A02-SC2 | Bản 2 | Đổi câu 2; đổi khi hết câu thay | đề thư viện | Câu khác cùng loại, điểm giữ, câu khác không đổi; hết câu: MSG-DT-01, giữ câu cũ | `E2E: s5e2 exam "@TC-S5E2-16"`, `E2E: s5e2 set "@TC-S5E2-18"` (ngân hàng) |
| TC-DT-203 | A02-FC3 | Bản 2 | Đã đánh dấu câu 2, đổi sang câu đáp án AI, duyệt | | Ô câu mới trống, MSG-DT-15 | |
| TC-DT-204 | A02-FC4 | Bản 2 | "Làm tròn: Có", để trống số chữ số, gõ -1, 1,5 | | Báo tại ô, đề vẫn nháp | |
| TC-DT-205 | B01-SC2 | Bản 2 | 08:30 đổi hạn 09:30 | | Công bố tự thành 09:32 | |
| TC-DT-206 | B01-SC3 | Bản 2 | Công bố 10:00; gia hạn 09:30 rồi 10:30 | | Công bố 10:00, sau đó 10:32 | |
| TC-DT-207 | B01-FC2 | Bản 2 | Đã có em bắt đầu: đổi đề, phút, giờ mở, rút hạn qua API | | 409, bài giữ nguyên | |
| TC-DT-208 | B01-FC3 | Bản 2 | Công bố 09:01:59 khi giao và khi sửa | hạn 09:00 | MSG-DT-17, không lưu | |
| TC-DT-209 | B01-FC4 | Bản 2 | Gia hạn bài đã công bố (cả đã rút) | | 409 "Bài đã công bố đáp án, không gia hạn được." | |
| TC-DT-210 | D02-SC4 | Bản 2 | 3 em gõ `50%`, thầy chấp nhận một lần | | Cả 3 được điểm, ghi ai, lúc nào | |
| TC-DT-211 | D02-SC5 | Bản 2 | 2 em gõ `1,4142` bị sai, thầy chấp nhận | đáp án `1,41` | Cả 2 được điểm, ghi sai → đúng | |
| TC-DT-212 | D02-SC7 | Bản 2 | "Không chấp nhận" trên câu chờ | | Mọi em cùng chữ thành sai | |
| TC-DT-213 | D02-FC2 | Bản 2 | GV-2 gọi API chấp nhận | | 404, điểm không đổi | |
| TC-DT-214 | E01-SC2 | Bản 2 | 2 em nộp, 1 câu chờ | | Tỉ lệ = đúng / đã nộp; câu chờ ghi số, không tính đúng sai | |
| TC-DT-215 | E02-SC3 | Bản 2 | Thầy rút công bố, em tải lại | | Không điểm, đáp án; "Thầy cô chưa công bố điểm." | |
| TC-DT-216 | E02-SC4 | Bản 2 | Công bố lại "ngay" sau 09:02 | | Em thấy lại đủ | |
| TC-DT-217 | E02-FC2 | Bản 2 | Đặt công bố lại 09:01 | hạn 09:00 | MSG-DT-17, không đổi | |
| TC-DT-218 | F04-SC4 | Bản 2 | `quiz` bật, `library` tắt, tạo đề | | Chỉ còn "Ngân hàng" | |
| TC-DT-219 | F04-SC5 | Bản 2 | Tắt `library`, giao đề đã duyệt có câu thư viện | | Giao, làm, chấm, công bố được | |
| TC-DT-220 | F04-SC6 | Bản 2 | Đề nháp có câu thư viện, tắt `library` | | Câu giữ nguyên, không thêm / đổi câu thư viện | |
| TC-DT-221 | F04-FC2 | Bản 2 | `library` tắt, gọi API liệt kê, thêm | | 404, đề không đổi | |

## 4. Bảng phủ tiêu chí → ca
| Tiêu chí | Bản | Ca |
|---|---|---|
| A01-FC1 | 1 | TC-DT-006 |
| A01-FC2 | 1 | TC-DT-007 |
| A01-FC3 | 1 | TC-DT-064 |
| A01-FC4 | 1 | TC-DT-065, TC-DT-247, TC-DT-248, TC-DT-249 |
| A01-SC1 | 1 | TC-DT-001, TC-DT-002, TC-DT-240, TC-DT-241 |
| A01-SC2 | 1 | TC-DT-003, TC-DT-234 |
| A01-SC3 | 1 | TC-DT-004 |
| A01-SC4 | 1 | TC-DT-005 |
| A01-SC5 | 1 | TC-DT-061 |
| A01-SC6 | 1 | TC-DT-062, TC-DT-063 |
| A02-FC1 | 1 | TC-DT-012 |
| A02-FC2 | 1 | TC-DT-013, TC-DT-014, TC-DT-255 |
| A02-FC3 | 2 | TC-DT-203 |
| A02-FC4 | 2 | TC-DT-204 |
| A02-FC5 | 1 | TC-DT-079, TC-DT-080, TC-DT-081, TC-DT-082, TC-DT-083, TC-DT-222, TC-DT-223, TC-DT-224, TC-DT-225, TC-DT-226, TC-DT-229, TC-DT-230, TC-DT-231, TC-DT-232, TC-DT-233, TC-DT-236, TC-DT-237, TC-DT-238, TC-DT-239, TC-DT-284 |
| A02-FC6 | 1 | TC-DT-084 |
| A02-FC7 | 1 | TC-DT-072, TC-DT-085, TC-DT-086, TC-DT-087 |
| A02-FC8 | 1 | TC-DT-088, TC-DT-089, TC-DT-090, TC-DT-245 |
| A02-FC9 | 1 | TC-DT-091 |
| A02-FC10 | 1 | TC-DT-092, TC-DT-093 |
| A02-FC11 | 1 | TC-DT-094, TC-DT-095 |
| A02-FC12 | 1 | TC-DT-096, TC-DT-097, TC-DT-247, TC-DT-249 |
| A02-FC13 | 1 | TC-DT-256, TC-DT-285, TC-DT-286 |
| A02-FC14 | 1 | TC-DT-257, TC-DT-258 |
| A02-FC15 | 1 | TC-DT-259, TC-DT-260, TC-DT-261, TC-DT-286 |
| A02-FC16 | 1 | TC-DT-262 |
| A02-FC17 | 1 | TC-DT-247, TC-DT-274 |
| A02-SC1 | 2 | TC-DT-201 |
| A02-SC2 | 2 | TC-DT-202 |
| A02-SC3 | 1 | TC-DT-008, TC-DT-009, TC-DT-227 |
| A02-SC4 | 1 | TC-DT-010 |
| A02-SC5 | 1 | TC-DT-011 |
| A02-SC6 | 1 | TC-DT-066, TC-DT-067, TC-DT-228, TC-DT-232, TC-DT-234, TC-DT-235 |
| A02-SC7 | 1 | TC-DT-068, TC-DT-069, TC-DT-224, TC-DT-227 |
| A02-SC8 | 1 | TC-DT-070, TC-DT-071, TC-DT-072, TC-DT-228, TC-DT-235, TC-DT-237, TC-DT-242, TC-DT-243, TC-DT-244, TC-DT-246 |
| A02-SC9 | 1 | TC-DT-073, TC-DT-074 |
| A02-SC10 | 1 | TC-DT-075 |
| A02-SC11 | 1 | TC-DT-076, TC-DT-077 |
| A02-SC12 | 1 | TC-DT-078 |
| A02-SC13 | 1 | TC-DT-252 |
| A02-SC14 | 1 | TC-DT-253 |
| A02-SC15 | 1 | TC-DT-254, TC-DT-255 |
| A02-SC16 | 1 | TC-DT-244, TC-DT-263, TC-DT-264, TC-DT-273 |
| A02-SC17 | 1 | TC-DT-242, TC-DT-265 |
| A02-SC18 | 1 | TC-DT-243, TC-DT-266, TC-DT-267 |
| A02-SC19 | 1 | TC-DT-268 |
| A02-SC20 | 1 | TC-DT-269, TC-DT-273 |
| A02-SC21 | 1 | TC-DT-242, TC-DT-270, TC-DT-271 |
| A02-SC22 | 1 | TC-DT-272 |
| A02-SC23 | 1 | TC-DT-275 |
| A03-FC1 | 1 | TC-DT-018 |
| A03-FC2 | 1 | TC-DT-019, TC-DT-020 |
| A03-FC3 | 1 | TC-DT-280, TC-DT-281 |
| A03-FC4 | 1 | TC-DT-282 |
| A03-FC5 | 1 | TC-DT-283 |
| A03-FC6 | 1 | TC-DT-287, TC-DT-288, TC-DT-289, TC-DT-290 |
| A03-SC1 | 1 | TC-DT-015, TC-DT-021, TC-DT-022, TC-DT-250, TC-DT-251 |
| A03-SC2 | 1 | TC-DT-016 |
| A03-SC3 | 1 | TC-DT-017, TC-DT-251 |
| A03-SC4 | 1 | TC-DT-276, TC-DT-277 |
| A03-SC5 | 1 | TC-DT-278 |
| A03-SC6 | 1 | TC-DT-279, TC-DT-290 |
| B01-FC1 | 1 | TC-DT-033, TC-DT-034, TC-DT-035, TC-DT-036 |
| B01-FC2 | 2 | TC-DT-207 |
| B01-FC3 | 2 | TC-DT-208 |
| B01-FC4 | 2 | TC-DT-209 |
| B01-SC1 | 1 | TC-DT-030 |
| B01-SC2 | 2 | TC-DT-205 |
| B01-SC3 | 2 | TC-DT-206 |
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
| B04-FC1 | 1 | TC-DT-106 |
| B04-FC2 | 1 | TC-DT-107, TC-DT-119 |
| B04-FC3 | 1 | TC-DT-108 |
| B04-FC4 | 1 | TC-DT-109 |
| B04-FC5 | 1 | TC-DT-112 |
| B04-FC6 | 1 | TC-DT-113, TC-DT-114 |
| B04-FC7 | 1 | TC-DT-111 |
| B04-FC8 | 1 | TC-DT-116 |
| B04-FC9 | 1 | TC-DT-104 |
| B04-FC10 | 1 | TC-DT-110 |
| B04-FC11 | 1 | TC-DT-117 |
| B04-FC12 | 1 | TC-DT-118 |
| B04-FC13 | 1 | TC-DT-123, TC-DT-124 |
| B04-FC14 | 1 | TC-DT-115 |
| B04-SC1 | 1 | TC-DT-101 |
| B04-SC2 | 1 | TC-DT-102 |
| B04-SC3 | 1 | TC-DT-103 |
| B04-SC4 | 1 | TC-DT-120 |
| B04-SC5 | 1 | TC-DT-121, TC-DT-125 |
| B04-SC6 | 1 | TC-DT-122 |
| B04-SC7 | 1 | TC-DT-105 |
| D01-SC1 | 1 | TC-DT-131, TC-DT-134 |
| D01-SC2 | 1 | TC-DT-132 |
| D01-SC3 | 1 | TC-DT-133 |
| D01-SC4 | 1 | TC-DT-135 |
| D02-FC1 | 1 | TC-DT-147 |
| D02-FC2 | 2 | TC-DT-213 |
| D02-FC3 | 1 | TC-DT-148 |
| D02-FC4 | 1 | TC-DT-149 |
| D02-SC1 | 1 | TC-DT-136 |
| D02-SC2 | 1 | TC-DT-137 |
| D02-SC3 | 1 | TC-DT-138 |
| D02-SC4 | 2 | TC-DT-210 |
| D02-SC5 | 2 | TC-DT-211 |
| D02-SC6 | 1 | TC-DT-139, TC-DT-140, TC-DT-141 |
| D02-SC7 | 2 | TC-DT-212 |
| D02-SC8 | 1 | TC-DT-142, TC-DT-143 |
| D02-SC9 | 1 | TC-DT-144, TC-DT-145 |
| D02-SC10 | 1 | TC-DT-146 |
| E01-FC1 | 1 | TC-DT-154 |
| E01-SC1 | 1 | TC-DT-151, TC-DT-152 |
| E01-SC2 | 2 | TC-DT-214 |
| E01-SC3 | 1 | TC-DT-153 |
| E02-FC1 | 1 | TC-DT-103 |
| E02-FC2 | 2 | TC-DT-217 |
| E02-SC1 | 1 | TC-DT-155, TC-DT-156 |
| E02-SC2 | 1 | TC-DT-157 |
| E02-SC3 | 2 | TC-DT-215 |
| E02-SC4 | 2 | TC-DT-216 |
| E02-SC5 | 1 | TC-DT-158 |
| F04-FC1 | 1 | TC-DT-164 |
| F04-FC2 | 2 | TC-DT-221 |
| F04-FC3 | 1 | TC-DT-240, TC-DT-167 |
| F04-SC1 | 1 | TC-DT-161, TC-DT-165 |
| F04-SC2 | 1 | TC-DT-162 |
| F04-SC3 | 1 | TC-DT-250, TC-DT-163 |
| F04-SC4 | 2 | TC-DT-218 |
| F04-SC5 | 2 | TC-DT-219 |
| F04-SC6 | 2 | TC-DT-220 |
| F04-SC7 | 1 | TC-DT-166 |

## 5. Chỗ story vênh hoặc mơ hồ (chưa sửa story; đề xuất cho BA / PO)
| # | Chỗ vênh / mơ hồ | Ca đang dùng | Đề xuất |
|---|---|---|---|
| C1 | Số phút làm bài: story A02 và UX ghi 5–180; `API-M1.md` và mã (`QuizAssignService`, `logic.ts`) nhận 1–300 | TC-DT-035 kỳ vọng 5–180 theo story | BA / PO chốt một khoảng, Dev sửa bên còn lại |
| C2 | Công tắc thư viện: A01-SC1 (bản 1) và F04 đòi hai công tắc; mục 9 đẩy F04-SC4…SC6, FC2 sang bản 2 với lý do "một công tắc là đủ" | TC-DT-001 bật cả hai | PO nói rõ bản 1 có `geo.dethi.library.enabled` không |
| C3 | A02-SC4 thân story: thầy sửa được "Làm tròn" và máy dùng giá trị sửa; mục 9: bản 1 chỉ hiện | TC-DT-010 theo mục 9 | BA sửa chữ ở tiêu chí |
| C4 | Đơn vị: BR-C1 "bỏ đơn vị ở cuối, không đổi đơn vị"; PO-90 "đáp án không ghi đơn vị thì không bắt lỗi". Chưa nói: đáp án `12 cm`, em gõ `12 m` hoặc `120 mm` là sai hay chờ (mã: khác đơn vị → chờ) | TC-DT-143 chỉ đòi "không được đúng" | PO chốt: chờ |
| C5 | BR-C2: số thập phân lệch ≤ 0,01 thì chờ chỉ khi đáp án là số vô hạn; SA-13 `0,51` / `0,5` sai. PO-90 thêm đáp án `0,33` gõ `1/3` → chờ, BR-C2 chưa ghi chiều này | TC-DT-139, 141 | BA đưa PO-90 vào BR-C2 |
| C6 | B04-FC14 đòi NOT_FOUND cho K16 / K17 với mã bài trắc nghiệm; FC6 và cổng chung trả 409 khi em có lượt mở | TC-DT-115 (không lượt mở: 404), TC-DT-114 (lượt mở: 409) | BA ghi điều kiện "không có lượt mở" vào FC14 |
| C7 | Lượt mở mà em bị gỡ khỏi lớp hoặc lớp bị lưu trữ: còn khoá AI không? Em không xem lại đề được nhưng đã đọc đề | TC-DT-124 ghi kết quả thật | PO chốt; mặc định đề xuất: vẫn khoá tới mốc |
| C8 | A01-SC3 "1 mã"; A02 "Thêm": `/gv/ra-de` giữ 1–8 mã, chọn mã lúc giao | TC-DT-004 chọn 1 mã | BA sửa A01-SC3 thành "chọn 1 mã" |
| C9 | Chữ khi tắt cờ: story F04-FC1 "không có tính năng"; UX "Tính năng chưa bật" (đang dùng) | TC-DT-164 theo UX | BA đưa vào bảng MSG |
| C10 | Chữ / mã lỗi có trong API và UX nhưng không có trong bảng MSG: "Bài vừa được lưu từ máy khác. Tải lại rồi nộp.", `HAS_ESSAY`, `HAS_FIGURE`, `EMPTY`, "Bài chưa nộp", các chữ TQ6 / TQ11 | TC-DT-036, 042, 052 | BA thêm MSG-DT-22 trở đi |
| C11 | B04-SC1 "phản hồi nộp chỉ có trạng thái, giờ nộp, giờ công bố"; API trả thêm `serverTime`, `message` (không lộ gì) | TC-DT-101 chấp nhận | BA nới chữ |
| C12 | B02-FC1 và B03: sau hạn riêng chưa đủ 120 giây, em **bấm** "Nộp bài" được không? API nhận (status `submitted`); UX khoá nhập ngay khi hết giờ; story không nói | TC-DT-054 theo API | BA thêm một câu vào B03 |
| C13 | A03-SC1 đếm số loại theo lý do: luồng chính nói áp L1→L4 theo thứ tự, bảng mục 6 đếm L1a, L2, rồi L1b, L1c, nên số từng lý do có thể khác (tổng loại và số còn dùng không đổi) | TC-DT-015 chỉ đòi tổng và khớp script | BA chốt thứ tự đếm |
| C14 | Đề mẫu Đ-1 dùng câu tự đặt và `1,41`; chạy tay đường thư viện phải dùng câu kho (mục 0, `1,73`) | ca chấm tự động giữ Đ-1 | Không cần sửa story |

## 6. PO chốt 14 chỗ vênh ((PO) Mia, 31/12/2026, K-GEOEX18)
Mã PO nằm ở `PO-DECISIONS.md`; mọi quyết định là giả định, đổi được. Chữ story đã sửa ở `M1-STORY.md` v1.06, UX ở v1.02. Ca thử đã sửa theo bảng này ở v1.02.

| # | PO chốt | Ai làm | Ca thử đổi |
|---|---|---|---|
| C1 | PO-92: số phút giao bài 1–300 | Đã sửa story, UX. Mã đúng sẵn | TC-DT-035: 1, 4, 181, 300 được nhận; 0, 301 bị từ chối |
| C2 | PO-93: bản 1 không có công tắc thư viện; thư viện theo công tắc làm đề | Justin (B2, B3, ghi `API-M1.md`): API thư viện 404 khi tắt. Dev FE lát F1: ẩn nguồn khi tắt | TC-DT-001 chỉ bật công tắc làm đề; TC-DT-161 thêm API thư viện |
| C3 | Chỉ sửa chữ: A02-SC4 bản 1 chỉ hiện | Đã sửa story | TC-DT-010 giữ |
| C4 | PO-94: đơn vị khác → chờ; đáp án không ghi đơn vị thì không bắt lỗi (PO-90) | Đã sửa BR-C1. Mã đúng sẵn | TC-DT-143: đòi "chờ" |
| C5 | Chỉ sửa chữ: đưa PO-90 vào BR-C2 | Đã sửa story | TC-DT-139, 141 giữ |
| C6 | Chỉ sửa chữ: FC14 áp khi không có lượt mở; có lượt mở → 409 | Đã sửa story | TC-DT-114, 115 giữ |
| C7 | PO-95: vẫn khoá tới hạn riêng + 120 giây | Justin (B10): cổng khoá tính theo lượt làm, không lọc theo thành viên lớp hay lớp lưu trữ | TC-DT-124: đòi còn khoá |
| C8 | Chỉ sửa chữ: A01-SC3 chọn một mã lúc giao | Đã sửa story | TC-DT-004 giữ |
| C9 | Chỉ sửa chữ: "Tính năng chưa bật" (MSG-DT-31) | Đã sửa story | TC-DT-164 giữ |
| C10 | Chỉ sửa chữ: thêm MSG-DT-22…35 theo chữ trong mã và UX | Đã sửa story | TC-DT-036, 042, 052 đối theo mã MSG |
| C11 | Chỉ sửa chữ: cho phép giờ máy chủ, câu báo (lưu thêm hạn riêng, số bản lưu) | Đã sửa story | TC-DT-101 giữ |
| C12 | PO-96: hết giờ khoá nhập, không còn nút "Nộp bài", máy tự gửi; API giữ nguyên | Hank (F5) | TC-DT-054: nhánh API giữ; thêm kiểm màn không còn nút nộp |
| C13 | Chỉ sửa chữ: mỗi câu đếm một lần theo lý do đầu tiên, L1 → L4 | Đã sửa story. Justin (B2) làm theo thứ tự này | TC-DT-015: chỉ so tổng số loại và số còn dùng |
| C14 | Không sửa gì: giữ Đ-1; chạy tay dùng câu kho như mục 0 | - | - |

## 7. Chỗ vênh / chưa nói thấy khi viết ca đề nháp thư viện (v1.02; PO chốt ở v1.03, story M1 v1.10)
| # | Chỗ vênh / chưa nói | Ca đang dùng | Đề xuất cho BA / PO | PO chốt |
|---|---|---|---|---|
| V1 | A02-SC8 "câu mới thêm xếp cuối loại"; DQ-9 "giữ thứ tự danh sách gửi lên trong loại". API gửi câu mới đứng trước câu cũ thì hai câu này ra kết quả khác nhau | TC-DT-070 (web gửi câu mới ở cuối) | BA chốt: máy chủ theo thứ tự danh sách gửi lên | PO-135: máy chủ theo thứ tự gửi lên trong loại; web gửi câu mới ở cuối. TC-DT-070 giữ nguyên |
| V2 | A02-SC9: bỏ Y rồi thêm lại **trước khi lưu** thì máy chủ không biết: còn dấu hay mất? "Bỏ câu rồi thêm lại thì kiểm lại" (UX 7.3) | TC-DT-073 lưu giữa hai bước | BA ghi "tính theo bản đã lưu" | PO-136: tính theo bản đã lưu; bỏ rồi thêm lại chưa lưu thì còn dấu. TC-DT-073 giữ nguyên |
| V3 | MSG-DT-39 không có chỗ ghi mã câu, FC7 đòi "nêu đúng câu đó" | TC-DT-085 đòi mã trong phản hồi (`details`) | BA thêm vào API: `details[].field` mang mã câu | PO-137: `details[].field` = mã câu, liệt kê hết. TC-DT-085 giữ nguyên |
| V4 | Gửi câu tự luận của thư viện vào đề: không thuộc L1–L4, cũng không phải mã lạ | TC-DT-087 chỉ đòi từ chối | PO chốt: 400 MSG-DT-39 | PO-137: 400 MSG-DT-39. TC-DT-087 đòi mã này |
| V5 | Đề ngân hàng **đã duyệt** gọi API sửa: MSG-DT-42 hay 43 | TC-DT-089 chỉ thử đề nháp | BA ghi thứ tự kiểm | PO-138: đã duyệt kiểm trước loại đề, nên MSG-DT-42 |
| V6 | Công tắc tắt và sai vai / không phải chủ đề trên năm đường mới: 404 hay 403 | TC-DT-097 bật công tắc, TC-DT-167 dùng chủ đề | BA ghi một câu | PO-138: tắt công tắc 404 trước; bật thì sai vai 403, không phải chủ 404. TC-DT-097, 167 giữ nguyên |
| V7 | Điểm `0,250` hoặc `1.000`: có tính là "quá 2 chữ số thập phân"? API nhận chuỗi `"0,25"` không | TC-DT-081…083 không dùng số 0 đuôi | PO: xét theo giá trị; API chỉ nhận số | PO-139: xét theo giá trị; API chỉ nhận số, chuỗi thì 400 tại ô. QC thêm ca |
| V8 | Tên đề không có giới hạn độ dài, đề không có giới hạn số câu | chưa có ca quá dài (màn: UX 7.5 thử 120 ký tự) | Tech Lead đề xuất, PO chốt | PO-140: tên tối đa 120 ký tự (MSG-DT-46), tối đa 50 câu (MSG-DT-47). QC thêm ca |
| V9 | MSG-DT-32 có hai chữ (ô màn và máy chủ); FC5 không nói API trả chữ nào | TC-DT-079 đối theo mã MSG, API dùng chữ "máy chủ" | BA ghi chữ máy chủ vào FC5 | API trả chữ "máy chủ" của MSG-DT-32; đã ghi vào A02-FC5 (M1-STORY v1.10) |
| V10 | Story v1.11 ghi số dùng được đếm ở tệp nguồn (TLN 351); `API-M1.md` v1.07 và `LibrarySetIT` ghi số của lần nạp kho (TLN 350, loại 566) | TC-DT-015, 017, 061 theo số lần nạp kho | PO / BA chốt một số rồi QC sửa ba ca | PO-145: chuẩn là số của lần nạp kho mới nhất; TC-DT-015, 061, 144, 251 đã sửa (v1.06), TC-DT-017 so theo TC-DT-015 |
| V11 | "120 ký tự" đếm theo gì: web đếm đơn vị UTF-16, máy chủ thư viện đếm ký tự, giao bài đếm đơn vị UTF-16; chữ Việt dạng tổ hợp (dán từ macOS / iOS) đếm nhiều hơn chữ nhìn thấy | TC-DT-232, 234 đếm theo ký tự | PO chốt đếm theo ký tự sau khi chuẩn hoá NFC, ba chỗ như nhau | PO-146: NFC, cắt khoảng trắng Unicode, đếm code point, 1…120; TC-DT-232…234 đã sửa (v1.06) |
| V12 | PO-139 nói điểm xét theo giá trị, chưa nói số phút viết `15.0` | chưa có ca cho số `15.0` | PO chốt: nhận (cùng luật xét theo giá trị, mã đang làm vậy) | PO-147: API nhận `15.0` là 15, ô trên màn chỉ nhận chữ số; thêm TC-DT-284 |
| V13 | PO-142 nhận thêm cụm trong ngoặc nên câu kho như `ck5-o57`, `l11d5-83` thành cần hình: số dùng được giảm, còn A03-SC1 (story v1.12) vẫn ghi số đếm ở tệp nguồn | TC-DT-015, 017, 061 giữ số theo story; TC-DT-283 so theo phần chênh | PO / BA đếm lại sau khi Dev đổi luật, sửa A03-SC1 rồi QC sửa ba ca (gộp V10) | PO-145: chuẩn là số của lần nạp kho mới nhất (M1-STORY v1.13); TC-DT-015, 017, 061 đã theo (v1.06) |
| V14 | PO-148 thêm MSG-DT-51 cho "Bỏ câu" ở màn duyệt; web ở commit 6d947d1f chưa có chữ này (`LibraryReview.tsx` hiện lỗi máy chủ MSG-DT-48), ca e2e "PO-141 · Bỏ câu" còn đòi chữ cũ | TC-DT-285, 286 viết theo PO-148, chạy lúc này sẽ đỏ ở chữ | Dev FE thêm MSG-DT-51 và đổi ca e2e | Chờ Dev FE |
| V15 | `API-M1.md` v1.08 ví dụ liệt kê thư viện còn số kho cũ, lệch `LibrarySetIT` | ca theo số lần nạp kho (PO-145) | Dev BE sửa ví dụ API | Đã sửa ở API-M1 v1.09 (2.188) |
| V16 | Câu `thithu-2025-bariavungtau-p2-phaniicau1` ghi "(xem hình minh họa)": ngoài mẫu PO-142 | TC-DT-287…290 theo PO-151 | PO chốt mở rộng hay giữ (thẻ K-GEOEX51) | PO-151: mở rộng luật (A03-FC6) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.08 | 2026-12-31 | TC-DT-015, 061, 251, 283: số kho 2.188 (TN 1.520, ĐS 319, TLN 349, loại 571, hình 504); thêm mục 1e TC-DT-287…290 cho A03-FC6 (PO-151); ngoại lệ PO-152 ở TC-DT-097, 167, 259; mục 7 đóng V15, V16; bảng phủ sinh lại | (QC) Alice |
| v1.07 | 2026-12-31 | TC-DT-015, 061, 144, 251, 283: số thư viện 2.191 (ĐS 319, TLN 349, loại 568, hình 501; bớt `ck5-o57`, `l11d5-83`); thêm TC-DT-285, 286 cho MSG-DT-51 (PO-148); TC-DT-234(d) kiểm chữ PO-149; mục 7 thêm V14…V16 ("(xem hình minh họa)" chờ PO); bảng phủ sinh lại | (QC) Alice |
| v1.06 | 2026-12-31 | TC-DT-015, 061, 144, 251: số thư viện theo lần nạp kho, đổi 2.194 / TLN 351 thành 2.193 / 350 (PO-145); TC-DT-232…234 theo PO-146; TC-DT-284 phút `15.0` (PO-147); mục 6, 7 đóng V10…V13; bảng phủ sinh lại | (QC) Alice |
| v1.05 | 2026-12-31 | Mục 1d (TC-DT-252…283): 22 tiêu chí PO-141…143 và DQ-12 (theo PO-144); gắn tiêu chí mới cho TC-DT-242…244, 247; TC-DT-244 nhận cả đường 409; V13; bảng phủ sinh lại | (QC) Alice |
| v1.04 | 2026-12-31 | Mục 1c (TC-DT-222…251): PO-135…140 còn thiếu, ba phát hiện SOAT-EX38, nâng cấp từ V899; mục 7 thêm V10…V12; bảng phủ sinh lại | (QC) Alice |
| v1.03 | 2026-12-31 | Mục 7: cột "PO chốt" cho V1…V9 (PO-135…PO-140); chưa sửa ca | (PO) Mia |
| v1.02 | 2026-12-31 | Mục 1b (TC-DT-061…097), TC-DT-166, 167 cho 21 tiêu chí đề nháp thư viện; sửa TC-DT-001, 015, 035, 054, 124, 143, 161 theo mục 6; mục 7 (V1…V9) | (QC) Alice |
| v1.01 | 2026-12-31 | Thêm mục 6: PO chốt C1–C14 | (PO) Mia |
| v1.00 | 2026-12-31 | Bản đầu: ca Q1 (A01–A03, B01–B03), Q2 (B04 K01–K20, D01, D02, E01, E02, F04), ca bản 2, bảng phủ, 14 chỗ vênh | (QC) Alice |
