Phiên bản: v1.00 · 2026-12-28
# SOL-ALL — Lời giải có nhãn nguồn và báo sai từng phần: story Dev-Ready (SOL-S1, S2, S3)

> Chủ sở hữu: (BA) Kane · thẻ K-GEOSOL5. Nguồn: `SOL-PROVENANCE-PO.md` v1.00 (PO-86…91, TẠM) · `materials/input/solutions/README.md` v1.02 · `check_solutions.py` v1.01 · `ux/FE-BE-CONTRACT.md` v1.06 · `.claude/DECISIONS.md` 26/12/2026 07:45 · code tại commit d01244a. Số đếm dữ liệu là ảnh chụp 28/12 12:5x, dữ liệu còn đang được ghi thêm.
> **Trạng thái: ready cho Dev BE / Dev FE** · S1, S2, S3 đều High.

## 0. Đọc trước

`SC` = ca thành công, `FC` = ca thất bại / ngoại lệ. Gốc code: `S` = `app/server/src/main/java/vn/geo/server/content/internal/lego`, `W` = `app/web/src/features/s2e4/lego`. API gốc `…` = `/api/v1/teacher/lego`.

| Từ | Nghĩa |
|---|---|
| Lời giải chia bước | một dòng trong `solutions/source/*.jsonl` hoặc `solutions/ai/*.jsonl` (không tính `source/NOSOL.jsonl`) |
| Chuỗi cũ | lời giải một khối đang có: `items.solution` / `solfix/`, bản AI sinh lúc bấm, lời giải của đề đã lưu |
| Ý | `parts[].part`; bài một ý là chuỗi rỗng `""` |
| Bản lời giải | một nội dung cụ thể của (đề + lời giải), nhận diện bằng `versionKey`; đổi chữ, đổi nhãn bước hay đổi kết quả là bản mới |
| Bài trộn | có ít nhất một bước hoặc kết quả `source` và ít nhất một `ai` |

### Dữ liệu mẫu (id thật trong `solutions/`)

| Mã | id | Đặc điểm |
|---|---|---|
| D1 | `lop11c7-ttsv-p15-vd16` | chỉ `source` · TN · 9 bước · trang 15 · khớp (C) · `final/` đang ghi `solution_source = ai` |
| D2 | `thithu-2025-haugiang1-tn4` | chỉ `ai` · TN · 3 bước · khớp (C) |
| D3 | `thithu-2025-ninhbinh2-tln3` | `ai` · `first_final` = `14`, `final` = `6` · cờ `nhieu-dap-an` |
| D4 | `thithu-2025-haugiang1-ds2` | `ai` · đúng/sai 4 ý · cờ `nghi-dap-an-nguon-sai` · đề `ĐSSĐ`, lời giải `ĐĐSĐ` (lệch ý b) |
| D5 | `thithu-2025-thaibinh-ds1` | `source` · đúng/sai · đề `ĐĐSS`, lời giải `ĐĐSĐ` (lệch ý d) |
| D6 | `thithu-2025-thaibinh-tln1` | `source` · TLN · đề `0,58`, lời giải `0,57` |
| D7 | `thithu3-83` | `ai` · TN · đề C, lời giải D |
| D8 | `lop11-020` | `source` · tự luận 2 ý (3 và 8 bước) · không so máy · trang 73 |
| D9 | `t4-td6-tn7` | `ai` · cờ `de-mau-thuan` |
| D10 | `l11d12-32` | có lời giải `source` nhưng lô `lop11d12` chưa có `final/` |

Ca mà dữ liệu thật hiện **không có** (bài trộn, nguồn giải một phần, đề không đáp án, cờ `can-hinh`, dòng hỏng): dựng tệp mẫu trong thư mục dữ liệu tạm của test, không ghi vào `materials/input/solutions/`.

| Mã | Cách dựng |
|---|---|
| FX-S1 | chép dòng D1, đổi `steps[s9].origin` thành `ai` |
| FX-S2 | dòng `ai` cho `lop11c7-htt-p8-c13` (TN, có trong `final/`, đề không có `answer`), `final` = `A` |
| FX-S3 | tệp `source/` gồm dòng D1 và một dòng cắt cụt (JSON hỏng) |
| FX-S4 | dòng có `id` = `khong-co-bai-nay` |
| FX-S5 | dòng D2 thêm `flag: "can-hinh"`, `final: null`, `result.value: null` |
| FX-S6 | `source/`: D8 với ý b `steps: []`, `result.value: null`, `flag: "nguon-giai-mot-phan"`; `ai/`: dòng `lop11-020` có đủ ý a, b |

## SOL-S1 — Thấy nguồn của từng bước

- **Story:** Là giáo viên, tôi muốn xem lời giải chia bước có thẻ nguồn ở từng bước và kết quả, để biết phần nào cần kiểm kỹ. · UI + Data · High
- **Nguồn:** PO-86, PO-88; README v1.02; DECISIONS 26/12 07:45
- **Góc nhìn người vận hành:** giáo viên mở một bài trong kho trên web khi đang soạn đề, liếc đầu khối rồi quét từng bước. Người làm dữ liệu chạy `make lego-import` nhiều lần trong ngày khi BA ghi thêm lời giải.
- **Phạm vi:** màn xem bài kho (`GET …/items/{code}`), thẻ gợi ý, và chuỗi đưa vào bản nháp khi "Dùng bài". Bản nháp, đề đã chốt và học sinh chưa hiện thẻ từng bước (S5, S6).

| BR | Quy tắc | Nguồn |
|---|---|---|
| BR-S1-01 | Thẻ của bước lấy từ `steps[].origin`, thẻ của kết quả lấy từ `result.origin`: `source` = "Từ tài liệu", `ai` = "AI soạn". Là thẻ có chữ, không chỉ đổi màu | PO-86 |
| BR-S1-02 | Đầu khối: toàn `source` = "Từ tài liệu: <source_label>, trang <by.page>"; toàn `ai` = "AI soạn"; trộn = "Từ tài liệu: <source_label>, trang <by.page> · có bước AI bổ sung". Không hiện `by.file` hay mã model | PO-86 |
| BR-S1-03 | Câu trạng thái giữ nguyên và tách khỏi nhãn nguồn. Nguồn gốc để tính trạng thái (`base`): mọi bước và kết quả `source` = `nguon`; còn lại (toàn `ai` hoặc trộn) = `ai` | PO-86; 26/12 07:45 |
| BR-S1-04 | Thứ tự chọn, mỗi bài hiện một lời giải: thầy cô sửa (S6) > `source` > `ai` > chuỗi cũ > AI sinh lúc bấm. `origin` của lời giải chia bước thắng `solution_source` của `final/` | PO-86, PO-88 |
| BR-S1-05 | Nguồn giải một phần: ý nào bản `source` có `steps: []` thì lấy cả ý đó từ bản `ai` (bước và kết quả mang "AI soạn"); ý còn lại giữ bản `source`. Không có bản `ai` thì ý đó ghi "Tài liệu không giải ý này" | PO-88 |
| BR-S1-06 | Bài chỉ có chuỗi cũ: một khối, không tách bước, không thẻ từng bước, câu trạng thái như hiện nay. Đầu khối theo giá trị hiện có: `nguon` = "Từ tài liệu: <source_label>" (không có trang), `ai` = "AI soạn" | PO-86 |
| BR-S1-07 | Lời giải chia bước là dữ liệu chỉ giáo viên đọc được, cùng cơ chế với `fn_lego_solution_teacher` (V883) | code V883 |

### Tiêu chí chấp nhận

**AC-SOL-S1-01 (SC) — Bài chép từ tài liệu**
- Given: D1 đã nạp; `final/` ghi bài này là `ai`
- When: giáo viên mở bài
- Then: thấy 9 bước đánh số theo `s1`…`s9`, mỗi bước và kết quả `C` có thẻ "Từ tài liệu"; đầu khối "Từ tài liệu: <source_label của D1>, trang 15"; câu trạng thái "Lời giải theo đề gốc", không phải "Lời giải của AI"

**AC-SOL-S1-02 (SC) — Bài AI soạn**
- Given: D2 đã nạp
- When: giáo viên mở bài
- Then: 3 bước và kết quả đều có thẻ "AI soạn"; đầu khối "AI soạn"; câu trạng thái "Lời giải của AI — cần thầy cô kiểm lại" kèm bộ đếm 0/3; không cần bấm "Tạo lời giải với AI"

**AC-SOL-S1-03 (SC) — Bài trộn**
- Given: FX-S1 đã nạp
- When: giáo viên mở bài
- Then: `s1`…`s8` "Từ tài liệu", `s9` "AI soạn", kết quả "Từ tài liệu"; đầu khối "… trang 15 · có bước AI bổ sung"; `solutionSource` = `ai`

**AC-SOL-S1-04 (SC) — Nguồn giải một phần**
- Given: FX-S6 đã nạp
- When: giáo viên mở bài
- Then: ý a lấy 3 bước `source` thẻ "Từ tài liệu"; ý b lấy bước và kết quả từ bản `ai`, thẻ "AI soạn"; đầu khối dạng trộn

**AC-SOL-S1-05 (SC) — `first_final` không lộ thành kết quả**
- Given: D3 đã nạp
- When: giáo viên mở bài
- Then: kết quả hiện theo `final` = `6`; `14` không xuất hiện ở đâu trên màn và trong phản hồi API; `first_final` vẫn lưu trong kho

**AC-SOL-S1-06 (SC) — Nạp lại lũy đẳng**
- Given: đã chạy `make lego-import` một lần; D2 có 1 lượt "đúng"
- When: chạy lại với tệp không đổi
- Then: báo cáo `solutionsLoaded` = 0, `solutionsRemoved` = 0, `solutionsUnchanged` = số bài đã nạp; `versionKey` và lượt kiểm của D2 giữ nguyên. Đổi chữ một bước rồi nạp: `versionKey` mới, bộ đếm 0/3, không mang cảnh báo cũ (26/12 07:45 luật 1)

**AC-SOL-S1-07 (FC) — Dòng lỗi và id lạ**
- Given: D1 đang hiển thị đúng; lượt nạp mới có FX-S3 và FX-S4
- When: chạy `make lego-import`
- Then: hai dòng lỗi không nạp; báo cáo `solutionsRejected` nêu tệp, số dòng, id (nếu đọc được), lý do; các dòng tốt vẫn nạp; lệnh thoát mã 1. Vì có dòng không đọc được JSON, lượt này không xoá lời giải nào đã có

**AC-SOL-S1-08 (FC) — Dòng sai định dạng không đè bản cũ, không bao giờ thành bước tài liệu**
- Given: D2 đã nạp; dòng D2 trong tệp mới thiếu `steps[s2].origin`
- When: nạp rồi mở D2
- Then: dòng bị từ chối với lý do "origin bước phải là source/ai"; D2 vẫn hiện bản cũ với thẻ cũ. Nếu bài chưa từng có lời giải chia bước thì bài hiện theo chuỗi cũ như BR-S1-06, không có bước nào không thẻ

**AC-SOL-S1-09 (FC) — Bài chưa vào app**
- Given: D10 (`lop11d12` chưa có `final/`)
- When: nạp
- Then: không phải lỗi, không làm mã thoát thành 1; báo cáo cộng vào `solutionsNotInApp` và cảnh báo một dòng theo lô (gợi ý `make lego-sync`). Sau khi lô được chốt và nạp lại thì D10 có lời giải

**AC-SOL-S1-10 (FC) — Gỡ lời giải ở nguồn**
- Given: một bài đã nạp lời giải `source`; dòng của bài bị xoá khỏi mọi tệp (ví dụ chuyển sang `NOSOL.jsonl`), mọi tệp đều đọc được
- When: nạp
- Then: lời giải chia bước của bài bị gỡ (`solutionsRemoved` = 1), bài quay về luật hiện tại; lịch sử lượt kiểm và báo sai không bị xoá

**AC-SOL-S1-11 (SC) — Thẻ gợi ý và "Dùng bài" không nâng AI thành nguồn**
- Given: D1 và FX-S1 (nạp ở hai lượt riêng), bài D1 nằm trong danh sách gợi ý
- When: xem thẻ gợi ý, rồi bấm "Dùng bài"
- Then: D1 nguyên gốc có `solutionSource` = `nguon` và bản nháp nhận chuỗi ghép các bước; bản FX-S1 thì thẻ không ghi nguồn đề gốc và bản nháp mang `solutionSource` = `ai`

**AC-SOL-S1-12 (FC) — Người không phải giáo viên**
- Given: D1 đã nạp; phiên đăng nhập học sinh
- When: gọi `GET …/items/lop11c7-ttsv-p15-vd16`
- Then: 403 như hiện nay, không có bước, nhãn hay kết quả trong phản hồi; vai `geo_app` không `SELECT` thẳng được bảng lời giải

## SOL-S2 — Biết kết quả có khớp đáp án của đề

- **Story:** Là giáo viên, tôi muốn thấy trạng thái so khớp theo từng ý, để không tin nhầm đáp số. · UI · High · sau S1
- **Nguồn:** PO-87; `check_solutions.py` hàm `compare`, `norm_tn`, `norm_ds`, `norm_tln`
- **Góc nhìn người vận hành:** giáo viên nhìn kết quả trước khi đọc bước; ca đáng kể là đúng/sai lệch một ý trong bốn.

| Trạng thái (`answerMatch`) | Khi nào | Chữ hiện |
|---|---|---|
| `khop` | so máy bằng nhau | "Khớp đáp án của đề" (trung tính, không xanh "đã kiểm") |
| `lech` với `result.origin = ai` | so máy khác | "AI ra khác đáp án của đề — cần thầy cô xem" + hai đáp án |
| `lech` với `result.origin = source` | so máy khác | "Lời giải và đáp án trong tài liệu không khớp nhau" + hai đáp án |
| `khong-co-dap-an-nguon` | đề không có `answer`, hoặc nguồn không chấm ý đó | "Đề không có đáp án để so" |
| `tl-khong-so-may` | mọi bài tự luận | "Chưa so bằng máy" |
| `khong-chuan-hoa-duoc` | máy không đọc được đáp án hoặc kết quả | "Chưa so bằng máy" |
| `null` + `flag` thuộc ba cờ dưới | | lý do thay cho đáp số |

| BR | Quy tắc |
|---|---|
| BR-S2-01 | Hệ thống tự tính, cùng luật `check_solutions.py`, theo thứ tự: tự luận → không có đáp án → chuẩn hoá → so. Không dùng `confidence`, `check` hay lời tự khai của AI. Không đọc `COMPARE.jsonl` cũ |
| BR-S2-02 | Đúng/sai: so từng ý theo vị trí a, b, c, d; một ý lệch không làm ý khác thành lệch |
| BR-S2-03 | Cờ `de-thieu-du-kien` = "Đề thiếu dữ kiện, chưa ra được đáp số"; `can-hinh` = "Đề cần hình vẽ, chưa ra được đáp số"; `khong-giai-duoc` = "Chưa giải được bài này". Không hiện `result` như đáp số, không hiện "Khớp" |
| BR-S2-04 | Cờ khác hiện thêm một dòng, không đổi trạng thái: `nghi-dap-an-nguon-sai` "Nghi đáp án của đề sai", `nhieu-dap-an` "Đề có thể có nhiều đáp án", `de-mau-thuan` "Đề tự mâu thuẫn", `phu-thuoc-lam-tron` "Đáp án tuỳ cách làm tròn" (`nguon-giai-mot-phan` đã thể hiện bằng thẻ) |
| BR-S2-05 | "Lệch" không khoá nút nào và không chặn chốt đề. Chuỗi cũ và AI sinh lúc bấm không có kết quả tách riêng: hiện "Chưa so bằng máy" |

### Tiêu chí chấp nhận

**AC-SOL-S2-01 (SC) — Khớp**
- Given: D1; D2
- When: giáo viên mở bài
- Then: kết quả hiện "Khớp đáp án của đề"; không có chữ hay màu "đã kiểm"; bộ đếm D2 vẫn 0/3

**AC-SOL-S2-02 (SC) — AI lệch, theo từng ý**
- Given: D4; D7
- When: mở bài
- Then: D4 ý a, c, d "Khớp", ý b "AI ra khác đáp án của đề — cần thầy cô xem", hiện "Lời giải: Đ · Đề: S", kèm dòng "Nghi đáp án của đề sai". D7 hiện "Lời giải: D · Đề: C". Không tô xanh; chốt đề vẫn bấm được

**AC-SOL-S2-03 (SC) — Tài liệu tự lệch**
- Given: D5; D6
- When: mở bài
- Then: D5 chỉ ý d hiện "Lời giải và đáp án trong tài liệu không khớp nhau" (Đ · S); D6 hiện câu đó với `0,57` · `0,58`

**AC-SOL-S2-04 (FC) — Không có đáp án và tự luận**
- Given: FX-S2; D8
- When: mở bài
- Then: FX-S2 hiện "Đề không có đáp án để so"; D8 cả hai ý hiện "Chưa so bằng máy"; không chỗ nào hiện "Khớp"

**AC-SOL-S2-05 (FC) — Không ra được đáp số**
- Given: FX-S5
- When: mở bài
- Then: hiện "Đề cần hình vẽ, chưa ra được đáp số" ở chỗ kết quả; không hiện đáp số, không hiện "Khớp" / "lệch"; các bước vẫn hiện

**AC-SOL-S2-06 (SC) — Cùng luật với công cụ kiểm**
- Given: toàn bộ tệp `solutions/` hiện có đã nạp
- When: ghép `answerMatch` các ý của mỗi bài thành một trạng thái bài (có ý `lech` thì `lech`)
- Then: trùng cột `status` mà `check_solutions.py` ghi vào `COMPARE.jsonl` cho mọi bài không thuộc ba cờ BR-S2-03; số bài khác nhau = 0

## SOL-S3 — Báo sai đúng chỗ

- **Story:** Là giáo viên, tôi muốn báo bước sai, bước thừa / dài, thiếu bước, kết quả sai hoặc đề sai, để người sau được cảnh báo và người làm dữ liệu biết sửa đâu. · UI + Data · High · sau S1
- **Nguồn:** PO-89, PO-90; DECISIONS 26/12 07:45; contract §5, §7
- **Góc nhìn người vận hành:** giáo viên đang đọc, thấy bước 3 sai, bấm ngay tại bước 3, chọn loại, có thể gõ một câu. Ca đáng kể: bấm nhầm rồi rút; mạng rớt lúc gửi; lời giải vừa được nạp bản mới trong lúc đang đọc.

| Loại (`kind`) | Chữ | Đích (`target`) | Bật "Có thầy cô báo sai" |
|---|---|---|---|
| `buoc-sai` | Bước sai | `sN` | có |
| `buoc-thua` | Bước thừa hoặc dài | `sN` | không |
| `thieu-buoc` | Thiếu bước sau bước này | `sN` (`s0` = trước bước đầu) | không |
| `ket-qua-sai` | Kết quả sai | `result` | có |
| `khoi-sai` | Lời giải sai (chỉ chuỗi cũ) | `all` | có |
| `de-sai` | Đề sai | bỏ trống (cả bài) | cảnh báo riêng "Đề đang bị báo sai" |

Địa chỉ: `<id>#<ý>/<sN>`, `<id>#<ý>/result`, `<id>#/all`, `<id>`. Bài một ý: `<id>#/s2`.

| BR | Quy tắc | Nguồn |
|---|---|---|
| BR-S3-01 | Giáo viên báo được trên mọi lời giải, kể cả theo đề gốc (bỏ chặn `nguon` ở `W/logic.ts` `canReport`). Học sinh chưa báo (S5) | PO-89 |
| BR-S3-02 | Mỗi báo lưu kèm `versionKey`. Một người một báo cho mỗi địa chỉ và bản; gửi lại là sửa loại / ghi chú; rút được | PO-89 |
| BR-S3-03 | Ghi chú không bắt buộc, tối đa 500 ký tự. Chỉ người viết thấy lại trên màn. Không hiện tên người báo cho ai khác | PO-89 |
| BR-S3-04 | `buoc-sai`, `ket-qua-sai`, `khoi-sai` ghi đồng thời một lượt "sai" của người đó cho bản lời giải (như `POST …/solutions/check` `verdict=sai`), nên cảnh báo và bộ đếm chạy đúng luật 26/12 07:45 | PO-90; 26/12 07:45 |
| BR-S3-05 | Dấu "bị báo sai" ở bước / kết quả hiện cho mọi giáo viên khi bài đang có cảnh báo. Đủ 3 lượt "đúng" sau lần báo gần nhất: gỡ cảnh báo và đóng (`clearedAt`) mọi báo sai đang mở của bản đó; dấu đã gỡ không hiện lại khi có báo mới ở chỗ khác | PO-90 |
| BR-S3-06 | Góp ý (`buoc-thua`, `thieu-buoc`): không cảnh báo, không đụng bộ đếm, không dấu cho người khác; người gửi thấy "Đã góp ý" | PO-90 |
| BR-S3-07 | `de-sai` gắn với chữ đề (`statementKey`), báo được cả khi bài chưa có lời giải; đổi lời giải không mất, lượt "đúng" không gỡ; đề đổi chữ thì bản đề mới sạch | PO-90 |
| BR-S3-08 | Rút báo: báo đó bỏ khỏi danh sách sửa và dấu ở bước mất nếu không còn ai báo chỗ ấy. Cảnh báo cả bài KHÔNG tự gỡ (26/12 07:45 chỉ có hai đường gỡ) | 26/12 07:45; contract §7 |

### Tiêu chí chấp nhận

**AC-SOL-S3-01 (SC) — Báo bước sai trên lời giải theo đề gốc**
- Given: D1, chưa ai báo
- When: giáo viên A báo "Bước sai" ở `s3`, ghi chú "sai tỉ số"
- Then: lưu địa chỉ `lop11c7-ttsv-p15-vd16#/s3` kèm `versionKey`; `s3` có dấu "bị báo sai"; đầu bài "Có thầy cô báo sai, cần kiểm lại"; tải lại vẫn còn; A thấy lại ghi chú của mình; giáo viên B thấy dấu nhưng không thấy tên A hay ghi chú

**AC-SOL-S3-02 (SC) — Kết quả sai của một ý**
- Given: D4
- When: báo "Kết quả sai" ở ý b
- Then: địa chỉ `thithu-2025-haugiang1-ds2#b/result`; chỉ kết quả ý b có dấu; bài có cảnh báo; bộ đếm về 0/3

**AC-SOL-S3-03 (FC) — Góp ý không bật cảnh báo, không xoá bộ đếm**
- Given: D2 đang 2/3 lượt "đúng"
- When: giáo viên báo "Bước thừa hoặc dài" ở `s2`
- Then: lưu báo; bộ đếm vẫn 2/3; không có cảnh báo, không dấu cho người khác; người gửi thấy "Đã góp ý"

**AC-SOL-S3-04 (SC) — Gỡ theo luật 26/12**
- Given: D2 đã có báo "Bước sai" ở `s2`
- When: đủ 3 lượt "đã kiểm, đúng" sau lần báo đó
- Then: hết cảnh báo, hết dấu ở `s2`, nhãn "Lời giải đã được 3 thầy cô kiểm", thẻ "AI soạn" giữ nguyên; lịch sử còn. Sau đó báo `s1` sai: chỉ `s1` có dấu

**AC-SOL-S3-05 (SC) — Sửa và rút**
- Given: A đã báo "Bước sai" ở D2 `s2`, chỉ mình A
- When: A báo lại `s2` loại "Bước thừa hoặc dài", hoặc rút
- Then: vẫn tối đa một báo của A tại `s2`; dấu ở `s2` mất; cảnh báo cả bài còn (BR-S3-08)

**AC-SOL-S3-06 (SC) — Đề sai**
- Given: `lop11-004` (trong kho, chưa có lời giải)
- When: báo "Đề sai"
- Then: mọi giáo viên mở bài thấy "Đề đang bị báo sai"; nạp thêm lời giải cho bài thì cảnh báo vẫn còn; 3 lượt "đúng" không gỡ; đề đổi chữ rồi nạp thì hết

**AC-SOL-S3-07 (SC) — Bài chỉ có chuỗi cũ**
- Given: `lop11-001` (chuỗi cũ `nguon`, chưa có lời giải chia bước)
- When: mở menu báo sai
- Then: chỉ có "Lời giải sai", "Kết quả sai", "Đề sai"; không có loại theo bước; báo "Lời giải sai" bật cảnh báo

**AC-SOL-S3-08 (FC) — Gửi không được**
- Given: đang soạn báo "Kết quả sai" kèm ghi chú
- When: mạng mất hoặc máy chủ trả 5xx
- Then: hiện lỗi, khung vẫn mở, loại và ghi chú đã gõ còn nguyên, bấm gửi lại được; không có dấu hay cảnh báo giả trên màn

**AC-SOL-S3-09 (FC) — Lời giải đã đổi bản**
- Given: giáo viên đang xem D2; một lượt nạp đổi chữ lời giải
- When: gửi báo với `versionKey` cũ
- Then: 409 "Lời giải vừa đổi. Thầy cô tải lại rồi báo." ; không ghi gì; FE giữ ghi chú đã gõ. Báo cũ của bản trước không gắn dấu lên bản mới

**AC-SOL-S3-10 (FC) — Dữ liệu gửi sai**
- Given: D2
- When: `target` = `s9` (không tồn tại), hoặc `kind` không khớp `target`, hoặc ghi chú 501 ký tự; hoặc người gửi là học sinh
- Then: 400 `VALIDATION_FAILED` nêu trường sai (học sinh: 403); không ghi gì

## Hợp đồng dữ liệu

### DB (migration mới, số kế tiếp sau V887 · gợi ý, Dev BE chốt)

| Bảng / cột | Cột | Ghi chú |
|---|---|---|
| `lego_item_solution` (mới, S1) | `item_code` PK, FK `lego_item` ON DELETE CASCADE · `origin` (`source`/`ai`/`mixed`) · `source_page` int null · `parts` jsonb (mỗi ý: `part`, `steps[{sid,origin,text}]`, `result{origin,value,text}`, `answerMatch`, `answer`) · `final` · `first_final` null · `flag` null · `confidence` · `provenance` jsonb (`by`, `date`, `check`, `note`; không trả cho FE) · `version_key` · `loaded_at` | không `SELECT` cho `geo_app`; đọc qua hàm `fn_lego_item_solution_teacher`; `answerMatch`, `answer` do S2 |
| `lego_item.step_source` (cột mới, S1) | `nguon` / `ai` / null | cho thẻ gợi ý, không chứa nội dung lời giải |
| `lego_solution_report` (mới, S3) | `id` · `org_id` · `user_id` · `item_ref` · `version_key` (với `de-sai` là `statement_key`) · `part` · `target` · `kind` · `note` · `created_at` · `updated_at` · `withdrawn_at` · `cleared_at` | duy nhất (`org_id`,`user_id`,`version_key`,`part`,`target`); đọc dấu xuyên trường chỉ trả địa chỉ, như `tally` |
| `lego_solution_check` | không đổi cột | `solution_hash` = `versionKey` |

`versionKey`: lời giải chia bước = băm của chữ đề + mọi (`part`,`sid`,`origin`,`text`, `result`) theo thứ tự, chỉ bỏ khác biệt khoảng trắng; chuỗi cũ = giữ đúng cách băm hiện nay (`LegoSolutionService.hash`) để không mất lượt kiểm đã có.

### API (đề xuất mục §10 cho `FE-BE-CONTRACT.md`; BA không sửa tệp đó)

Thêm vào `Item` (`GET …/items/{code}`); trường cũ giữ nguyên tên, `solution` = chuỗi ghép các bước, `solutionSource` theo BR-S1-03 rồi tới `nguoi-dung` như cũ. Không có giá trị là `null`.

| Trường | Kiểu | Ví dụ | Story | Ánh xạ từ jsonl |
|---|---|---|---|---|
| `versionKey` | string / null | `"9f2c…"` | S1 | tính |
| `solutionOrigin` | `source`/`ai`/`mixed`/null (null = chuỗi cũ) | `"source"` | S1 | `steps[].origin`, `result.origin` |
| `source` (đã có) | string | `source_label` | S1 | `items.source_label` |
| `sourcePage` | int / null | `15` | S1 | `by.page` |
| `solutionParts` | mảng / null | xem dưới | S1 | `parts[]` |
| `solutionParts[].part` | string | `""`, `"b"` | S1 | `parts[].part` |
| `….steps[]` | `{sid, origin, text, flagged}` | `{"sid":"s1","origin":"ai","text":"…","flagged":false}` | S1; `flagged` S3 | `parts[].steps[]` |
| `….result` | `{origin, value, text, flagged}` / null | `{"origin":"ai","value":"C","text":"…","flagged":false}` | S1 | `parts[].result`; null khi ba cờ BR-S2-03 |
| `….answerMatch` | 5 giá trị ở bảng S2 / null | `"lech"` | S2 | tính |
| `….answer` | string / null (đáp án của đề cho ý đó) | `"S"` | S2 | `items.answer` |
| `flag` | string / null | `"can-hinh"` | S2 | `flag` |
| `problemReported` | boolean | `false` | S3 | |
| `myReports` | `[{id, part, target, kind, note}]` | `[]` | S3 | |

`Suggestion.solutionSource`: `"nguon"` khi `step_source` = `nguon` (hoặc chưa có lời giải chia bước và `solution_source` = `nguon`), còn lại `null` như hiện nay.

| Lời gọi mới (S3) | Request | Response | Lỗi |
|---|---|---|---|
| `PUT …/solutions/reports` | `{ref, versionKey, part, target, kind, note?}` (`ref` như `check`: mã bài hoặc docId) | `{source, confirmed, threshold, reported, problemReported, marks:[{part,target}], myReports}` | 400, 403, 404, 409 |
| `DELETE …/solutions/reports/{id}` | | như trên | 403, 404 (báo của người khác) |

Bản nháp và đề đã lưu (`ref` là docId): chỉ có chuỗi, dùng `all`, `result`, `de-sai`. `POST …/solutions/check` giữ nguyên.

### Lệnh nạp (`make lego-import`)

| Tình huống | Xử lý |
|---|---|
| Đọc gì | `<data-dir>/solutions/source/*.jsonl` (trừ `NOSOL.jsonl`) và `solutions/ai/*.jsonl`; không đọc `fix/`, `worklist/`, `COMPARE.jsonl`. Thư mục vắng = 0 lời giải, không lỗi và không xoá gì |
| Kiểm từng dòng | JSON hợp lệ; có `id`, `origin`, `by`, `date`, `parts`, `final`, `check`, `confidence`, `flag`; `origin` khớp thư mục; `source` có `by.page` nguyên ≥ 1; ý khớp items; `sid` liên tục; `origin` bước và kết quả là `source`/`ai`; `text` không rỗng. `steps: []` và `result.value: null` chỉ nhận khi cờ `nguon-giai-mot-phan` |
| Dòng lỗi | bỏ dòng, giữ bản đã nạp của id đó, ghi vào `solutionsRejected`; thoát mã 1; dòng tốt vẫn ghi |
| `id` không có trong `items/` | dòng lỗi |
| `id` có trong `items/` nhưng lô chưa có `final/` (409 bài d7–d14) | bỏ qua, đếm `solutionsNotInApp`, không phải lỗi |
| Trùng `id` trong cùng thư mục | nhận dòng đầu (theo tên tệp), dòng sau là lỗi |
| Có cả `source` lẫn `ai` | dùng `source`; bù ý theo BR-S1-05. Hiện 0 bài trùng |
| Nạp lại | cùng nội dung thì không ghi; chỉ xoá lời giải vắng mặt khi mọi dòng của mọi tệp đọc được JSON |
| Báo cáo | thêm `solutionsLoaded`, `solutionsUnchanged`, `solutionsRemoved`, `solutionsNotInApp`, `solutionsRejected[{file,line,id,reason}]` |

## Tách việc

| Story | Phần | Việc | Cỡ | Phụ thuộc |
|---|---|---|---|---|
| S1 | BE | migration, nạp + kiểm dòng + gộp source / ai, hàm đọc giáo viên, trường `Item`, `Suggestion`, `use` | L | |
| S1 | FE | khối lời giải chia bước, thẻ, đầu khối, khối chuỗi cũ; chạy trước với dữ liệu tạm `temp1` đúng hình `solutionParts` | M | hợp đồng trên |
| S1 | nối | `types.ts`, `client.ts`, e2e D1, D2, FX-S1 | S | S1 BE + FE |
| S2 | BE | `answerMatch` từng ý lúc nạp, dùng lại `compare` của `check_solutions.py` (gợi ý: script sinh trạng thái chạy trong `make lego-import`, khỏi viết lại bộ chuẩn hoá bằng Java; Dev chốt) + kiểm AC-SOL-S2-06 | M | S1 BE |
| S2 | FE | chữ trạng thái, hai đáp án, lý do cờ | S | S1 FE |
| S2 | nối | e2e D4, D5, D8, FX-S2, FX-S5 | S | |
| S3 | BE | bảng báo, hai lời gọi, nối vào lượt "sai", đóng báo khi gỡ, `flagged` / `myReports` | M | S1 BE (`sid`, `versionKey`) |
| S3 | FE | nút báo tại bước / kết quả / đề, khung loại + ghi chú, giữ chữ khi lỗi, sửa / rút | M | S1 FE; `temp2` cho `myReports` |
| S3 | nối | e2e AC-SOL-S3-01, 04, 08 | S | |

Thứ tự: S1 trước; S2 và S3 song song sau S1.

## Giả định BA tự chốt (TẠM)

| # | Giả định | Lý do | Tin cậy |
|---|---|---|---|
| G1 | Lời giải trộn tính là `ai` cho câu trạng thái (BR-S1-03) | không để phần AI được coi là đề gốc | cao |
| G2 | Đích `all` / kind `khoi-sai` cho chuỗi cũ; `s0` cho thiếu bước đầu | PO-86 đòi báo cả khối, PO-89 chưa cho địa chỉ | vừa |
| G3 | Rút báo không gỡ cảnh báo cả bài (BR-S3-08) | giữ luật 26/12 07:45 | vừa |
| G4 | Ghi chú chỉ người viết thấy trên màn; người khác chỉ thấy dấu | ghi chú tự do có thể lộ người viết | vừa |
| G5 | Mọi bài tự luận hiện "Chưa so bằng máy", kể cả lời giải tài liệu / soạn sẵn | đúng thứ tự của `compare`; PO-87 chỉ nêu "sinh lúc bấm" | cao |
| G6 | Dòng báo cờ ở BR-S2-04; `first_final`, `note`, `confidence` không hiện cho giáo viên | chưa có quyết định hiện; giữ trong kho cho S4 | vừa |
| G7 | Lệnh nạp thoát mã 1 khi có dòng bị từ chối (hiện luôn 0) | lỗi phải thấy được | cao |
| G8 | Bản nháp sau "Dùng bài" chỉ giữ chuỗi ghép, chưa giữ thẻ từng bước | thuộc S5 / S6 | cao |

## Hỏi PO (không chặn; Dev làm theo mặc định)

| # | Câu hỏi | Mặc định đang dùng |
|---|---|---|
| Q1 | `source_label` thường đã có "trang …" (D1: "… trang 15, Ví dụ 16"), ghép theo PO-86 thành lặp trang, và trang trong nhãn là trang đề, có thể khác `by.page`. Đổi thành "… · lời giải ở trang N"? | giữ đúng chữ PO-86 |
| Q2 | Bài có `first_final` (D3, `thithu-2025-namdinhhk2-ds4`, `t4-td5-ds4`) có cần dòng nhắc "máy đã đổi đáp án" cho giáo viên không? | không hiện |
| Q3 | Duyệt G2 (đích `all`, `s0`) và G3 (rút báo)? | theo G2, G3 |

Ghi chú cho đội dữ liệu (không phải câu hỏi PO): README v1.01 cho phép `steps: []` khi nguồn giải một phần nhưng `check_solutions.py` v1.01 đang báo lỗi "steps rỗng"; cần sửa công cụ trước khi có bài loại này. Snapshot: 244 bài `source`, hơn 260 bài `ai`; 241 bài `source` đang được `final/` ghi là `ai` (PO đo 104 lúc 10:00), nên BR-S1-04 là bắt buộc ngay đợt đầu.

## DoR tự kiểm

| Tiêu chí | Đạt |
|---|---|
| Story có ai / muốn / để, mức ưu tiên, nguồn | ✅ |
| AC đánh mã, mỗi story có ca thành công và thất bại, có dữ liệu cụ thể | ✅ |
| Hợp đồng dữ liệu DB, API, ánh xạ, lệnh nạp | ✅ (tên bảng / cột là gợi ý) |
| Phụ thuộc và tách việc BE / FE / nối, cỡ | ✅ |
| Không mâu thuẫn PO-86…91 và 26/12 07:45 | ✅ (G2 bổ sung địa chỉ, chờ PO duyệt Q3) |
| Ma trận data x UI, khung design của Designer cho thẻ và khung báo sai | ❌ chưa có `design_spec`; FE dùng component sẵn có (chip, nút ghost), Design QA sau |
| Câu hỏi mở đều có mặc định | ✅ |
| Kịch bản test của QC | ❌ chưa viết (việc của QC) |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo: SOL-S1, S2, S3 Dev-Ready, hợp đồng dữ liệu, tách việc | (BA) Kane |
