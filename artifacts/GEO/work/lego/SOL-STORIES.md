Phiên bản: v1.10 · 2026-12-29
# SOL-ALL — Lời giải có nhãn nguồn và báo sai từng phần: story Dev-Ready (SOL-S1, S2, S3, S4)

> Chủ sở hữu: (BA) Kane · thẻ K-GEOSOL5. Nguồn: `SOL-PROVENANCE-PO.md` v1.00 (PO-86…91, TẠM) · `materials/input/solutions/README.md` v1.02 · `check_solutions.py` v1.01 · `ux/FE-BE-CONTRACT.md` v1.06 · `.claude/DECISIONS.md` 26/12/2026 07:45 · code tại commit d01244a. Số đếm dữ liệu là ảnh chụp 28/12 12:5x, dữ liệu còn đang được ghi thêm.
> v1.01 (29/12, (BA) Celine, thẻ K-GEOSOL120): S1 sửa theo PO-112; thêm S4 theo PO-110…114. Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.07 · `ux/FE-BE-CONTRACT.md` v1.13 §12–§14 · `GRADE-MAP.json` v1.01.
> v1.02 (29/12, (BA) Celine, thẻ K-GEOSOL125): S4 theo PO-115, PO-116 (AC-S4-46 trở đi, BR-S4-09…13, mẫu thật từ `bosung1` / `bosung2`); AC-SOL-S2-02, 03 theo PO-107 và kho hiện tại. Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.09.
> v1.03 (29/12, (BA) Celine, thẻ K-GEOSOL134): S4 theo PO-117, PO-118; S4 có 96 tiêu chí (AC-S4-01…96) và bảng "Hạn chế đã biết và nợ". Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.11.
> v1.04 (29/12, (BA) Celine, thẻ K-GEOSOL136): S4 theo PO-119; S4 có 104 tiêu chí (AC-S4-01…104). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.12 · `ux/sol-s4/tester/TEST-SOL-S4.md` v1.00.
> v1.05 (29/12, (BA) Celine, thẻ K-GEOSOL141): S4 theo PO-120 và lượt thử lại 36 mục; S4 có 108 tiêu chí (AC-S4-01…108). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.13 · `ux/sol-s4/tester/TEST-SOL-S4.md` v1.01 · `ux/FE-BE-CONTRACT.md` v1.19.
> v1.06 (29/12, (BA) Celine, thẻ K-GEOSOL144): S4 theo PO-121 (băng cảnh báo trên bản nháp); S4 có 117 tiêu chí (AC-S4-01…117). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.14.
> v1.07 (29/12, (BA) Celine, thẻ K-GEOSOL148): S4 theo PO-122 (lớp cho mã câu hỏi cha, CR-S4-27, 28, nợ NỢ-SOL-S4-07…14); thêm AC-S4-118…136; S4 có 136 tiêu chí (AC-S4-01…136). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.15 · `REVIEW-CODE-S4.md` v1.02.
> v1.08 (29/12, (BA) Celine, thẻ K-GEOSOL158): S4 theo PO-123, PO-124; thêm AC-S4-137…160, sửa AC-S4-64, 65, 67, 90, 91 và BR-S4-14; S4 có 160 tiêu chí (AC-S4-01…160). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.17 · `ux/sol-s4/tester/TEST-SOL-S4.md` v1.02 · `TEST-SOL-S4-SO-CHUOI.md` v1.00.
> **Lượt bấm lần 2** (máy chủ bc8a71b, web 7cd5230): 29 mục, Đạt 26, Lỗi 1, TBD 2; so từng chữ 26 tiêu chí / 40 câu: Đạt 23, Lỗi 2, TBD 1. Lỗi đã có quyết định: BUG-S4-06 (PO-124 điểm 1, sửa ngay), BUG-S4-11 (PO-124 điểm 5, đã sửa theo PO-118 điểm 12, commit 71fce67).
> v1.09 (29/12, (BA) Celine, thẻ K-GEOSOL169): bản story chốt giai đoạn 4, theo PO-125, PO-126; thêm AC-S4-161…183, sửa AC-S4-64, 65, 87, 98, 139, 140, 142, 144, 145, 149, 160 và BR-S4-14, 19; S4 có 183 tiêu chí (AC-S4-01…183). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.19 · `ux/sol-s4/tester/TEST-SOL-S4.md` v1.03 · `TEST-SOL-S4-SO-CHUOI.md` v1.01 · `ux/FE-BE-CONTRACT.md` v1.21 §14.8 · `REVIEW-CODE-S4.md` v1.03.
> **Lượt bấm lần 3** (chạy trên bản TRƯỚC lô sửa PO-125): 22 mục: Đạt 19, Lỗi 2, TBD 1 (+2 ý ghi nhận); so từng chữ 20 mục: Đạt 13, Lỗi 1, Ghi nhận 6. Cách xử lý lỗi: BUG-S4-12 đã sửa theo PO-125 điểm 2 + PO-126 điểm 1; BUG-S4-13 nợ NỢ-SOL-S4-22; BUG-S4-14 nhận; BUG-S4-15 nhận. Các mục vừa sửa đã được bấm lại ở lượt 4 (dòng dưới).
> **Lượt bấm lần 4** (bản cuối d7d9587): nhóm chốt đề và bản lưu 17 mục: Đạt 15 · Lỗi 0 · Ghi nhận 2; nhóm dòng cờ và trao đổi 17 mục: Đạt 15 · Lỗi 1 (BUG-S4-18, PO-127 nhận) · Ghi nhận 1; gộp 34 mục: Đạt 30 · Lỗi 1 · TBD 0 · Ghi nhận 3; ngoài danh mục: BUG-S4-16 (ghi vào NỢ-SOL-S4-22).
> v1.10 (29/12, (BA) Celine, thẻ K-GEOSOL175): bản chốt giai đoạn 4 theo PO-127 và lượt bấm 4; S4 vẫn 183 tiêu chí (AC-S4-01…183). Nguồn thêm: `SOL-PROVENANCE-PO.md` v1.20 · `TEST-SOL-S4.md` v1.04 mục J · `TEST-SOL-S4-SO-CHUOI.md` v1.02.
> **Nợ NỢ-SOL-S4-01…25 theo mức:** High: 02, 06, 22, 23 · Medium: 09, 10, 13, 17, 18, 19, 21 · Low: 07, 08, 11, 12, 14, 15, 16, 20, 24, 25 · PO chưa xếp mức: 01, 03, 04, 05.
> **Trạng thái: ready cho Dev BE / Dev FE** · S1, S2, S3, S4 đều High.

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
| D4 | `thithu-2025-haugiang1-ds2` | `ai` · đúng/sai 4 ý · cờ `nghi-dap-an-nguon-sai` · tài liệu in `ĐSSĐ`, đáp án đang dùng là bản tính lại `ĐĐSĐ` (ý b), lời giải `ĐĐSĐ` (sửa v1.02, PO-107) |
| D5 | `thithu-2025-thaibinh-ds1` | `source` · đúng/sai · có đáp án in (PO-107), đáp án đang dùng `ĐĐSĐ` trùng lời giải (sửa v1.02) |
| D6 | `thithu-2025-thaibinh-tln1` | lời giải `ai` · TLN · đề và lời giải cùng `0,58`, khớp (sửa v1.02) |
| D7 | `thithu3-83` | `ai` · TN · đáp án đang dùng D, đáp án in C (PO-107) · cờ `nghi-dap-an-nguon-sai` (sửa v1.02) |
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
| FX-S11 | dòng D1: `result.value` và `final` đổi thành `A` (đề C), `flag` để trống; dùng cho ca tài liệu tự lệch (kho hiện không có ca thật, v1.02) |

## SOL-S1 — Thấy nguồn của từng bước

- **Story:** Là giáo viên, tôi muốn xem lời giải chia bước có dấu nguồn (icon) ở từng bước và kết quả, để biết phần nào cần kiểm kỹ. · UI + Data · High
- **Nguồn:** PO-86, PO-88, PO-99, PO-100, PO-111, PO-112; README v1.02; DECISIONS 26/12 07:45
- **v1.01 (PO-112):** ở bước và dòng kết quả, "Từ tài liệu" / "AI soạn" là TÊN CỦA ICON (nhãn trợ năng, chú thích), không phải chữ hiện trên dòng. `data-origin` và testid giữ nguyên. AC của S2, S3 nhắc "thẻ Từ tài liệu / AI soạn" cũng đọc theo nghĩa này.
- **Góc nhìn người vận hành:** giáo viên mở một bài trong kho trên web khi đang soạn đề, liếc đầu khối rồi quét từng bước. Người làm dữ liệu chạy `make lego-import` nhiều lần trong ngày khi BA ghi thêm lời giải.
- **Phạm vi:** màn xem bài kho (`GET …/items/{code}`), thẻ gợi ý, và chuỗi đưa vào bản nháp khi "Dùng bài". Bản nháp, đề đã chốt và học sinh chưa hiện dấu nguồn từng bước (S5, S6; PO-112 để sau).

| BR | Quy tắc | Nguồn |
|---|---|---|
| BR-S1-01 | Dấu của bước lấy từ `steps[].origin`, dấu của kết quả lấy từ `result.origin`: `ai` = icon ngôi sao (`spark`), `source` = icon tài liệu (`file`); chỉ icon, không chữ, hai hình khác nhau (không chỉ khác màu). Mỗi icon có nhãn trợ năng và chú thích rê chuột "AI soạn" / "Từ tài liệu". Đầu khối lời giải chia bước có một dòng chú giải "[icon AI] AI soạn · [icon tài liệu] Từ tài liệu", chỉ liệt kê icon có trong khối | PO-112 (thay "thẻ chữ" của PO-86) |
| BR-S1-02 | Đầu khối: toàn `source` = "Từ tài liệu: <source_label>, trang <by.page>"; toàn `ai` = "AI soạn" (bài có `aiComposed` = true: "AI soạn 100%", xem S4); trộn = "Từ tài liệu: <source_label>, trang <by.page> · có bước AI bổ sung". Không hiện `by.file` hay mã model | PO-86 |
| BR-S1-03 | Câu trạng thái giữ nguyên và tách khỏi nhãn nguồn. Nguồn gốc để tính trạng thái (`base`): mọi bước và kết quả `source` = `nguon`; còn lại (toàn `ai` hoặc trộn) = `ai` | PO-86; 26/12 07:45 |
| BR-S1-04 | Thứ tự chọn, mỗi bài hiện một lời giải: thầy cô sửa (S6) > `source` > `ai` > chuỗi cũ > AI sinh lúc bấm. `origin` của lời giải chia bước thắng `solution_source` của `final/` | PO-86, PO-88 |
| BR-S1-05 | Nguồn giải một phần: ý nào bản `source` có `steps: []` thì lấy cả ý đó từ bản `ai` (bước và kết quả mang icon AI); ý còn lại giữ bản `source`. Không có bản `ai` thì ý đó ghi "Tài liệu không giải ý này" | PO-88 |
| BR-S1-06 | Bài chỉ có chuỗi cũ: một khối, không tách bước, không icon từng bước, không chú giải, câu trạng thái như hiện nay. Đầu khối theo giá trị hiện có: `nguon` = "Từ tài liệu: <source_label>" (không có trang), `ai` = "AI soạn" ("AI soạn 100%" chỉ khi `aiComposed` = true) | PO-86, PO-111 |
| BR-S1-07 | Lời giải chia bước là dữ liệu chỉ giáo viên đọc được, cùng cơ chế với `fn_lego_solution_teacher` (V883) | code V883 |

### Tiêu chí chấp nhận

**AC-SOL-S1-01 (SC) — Bài chép từ tài liệu**
- Given: D1 đã nạp; `final/` ghi bài này là `ai`
- When: giáo viên mở bài
- Then: thấy 9 bước đánh số theo `s1`…`s9`, mỗi bước và sau kết quả `C` có icon tài liệu (nhãn "Từ tài liệu"), không có chữ "Từ tài liệu" trên dòng bước; chú giải chỉ có "Từ tài liệu"; đầu khối "Từ tài liệu: <source_label của D1>, trang 15"; câu trạng thái "Lời giải theo đề gốc", không phải "Lời giải của AI"

**AC-SOL-S1-02 (SC) — Bài AI soạn**
- Given: D2 đã nạp
- When: giáo viên mở bài
- Then: 3 bước và kết quả đều có icon AI (nhãn "AI soạn"), không có chữ "AI soạn" trên dòng bước; chú giải chỉ có "AI soạn"; đầu khối "AI soạn" (không có "100%"); câu trạng thái "Lời giải của AI — cần thầy cô kiểm lại" kèm bộ đếm 0/3; không cần bấm "Tạo lời giải với AI"

**AC-SOL-S1-03 (SC) — Bài trộn**
- Given: FX-S1 đã nạp
- When: giáo viên mở bài
- Then: `s1`…`s8` icon tài liệu, `s9` icon AI, kết quả icon tài liệu; chú giải có cả hai; đầu khối "… trang 15 · có bước AI bổ sung"; băng "Có phần AI soạn — thầy cô kiểm lại các bước có biểu tượng AI" (PO-100, câu mới ở PO-112); `solutionSource` = `ai`

**AC-SOL-S1-04 (SC) — Nguồn giải một phần**
- Given: FX-S6 đã nạp
- When: giáo viên mở bài
- Then: ý a lấy 3 bước `source` mang icon tài liệu; ý b lấy bước và kết quả từ bản `ai`, mang icon AI; đầu khối dạng trộn; băng "Có phần AI soạn (ý b) — thầy cô kiểm lại các bước có biểu tượng AI"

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
- Then: dòng bị từ chối với lý do "origin bước phải là source/ai"; D2 vẫn hiện bản cũ với icon như cũ. Nếu bài chưa từng có lời giải chia bước thì bài hiện theo chuỗi cũ như BR-S1-06, không có bước nào thiếu dấu nguồn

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

**AC-SOL-S2-02 (SC) — AI lệch; ý đã đổi đáp án (sửa v1.02, PO-107)**
- Given: `bs2-75` (đề 8, AI ra 24; sau khi nạp `bosung2`); D4
- When: mở bài
- Then: `bs2-75` hiện "AI ra khác đáp án của đề — cần thầy cô xem" với "Lời giải: 24 · Đề: 8", kèm một dòng "Nghi đáp án của đề sai"; không tô xanh; chốt đề vẫn bấm được. D4 ý a, c, d "Khớp đáp án của đề", ý b "Khớp đáp án tính lại", một dòng "Đáp án in trong tài liệu: a) Đúng, b) Sai, c) Sai, d) Đúng. Đang dùng đáp án tính lại — thầy cô kiểm lại."; không có dòng "Nghi đáp án của đề sai"

**AC-SOL-S2-03 (SC) — Tài liệu tự lệch (sửa v1.02, PO-107)**
- Given: FX-S11
- When: mở bài
- Then: hiện "Lời giải và đáp án trong tài liệu không khớp nhau" với "Lời giải: A · Đề: C"; không có chữ "Khớp đáp án của đề"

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

## SOL-S4 — Lọc bài theo lớp, biết bài nào AI soạn 100 %

> Mã S4 ở đây khác "SOL-S4 · Danh sách phần bị báo để sửa" trong bảng story sơ bộ của tệp PO (chưa refine).

- **Story:** Là giáo viên đang soạn đề, tôi muốn lọc bài theo lớp 11 / 12, thấy lớp của từng bài và phân biệt được bài AI soạn trọn (đề, đáp án, lời giải) với bài chỉ được AI giải, để không đưa bài sai lớp vào đề và biết bài nào phải kiểm kỹ từ đầu. · UI + Data · High
- **Nguồn:** PO-110, PO-111, PO-112, PO-113, PO-114, PO-115, PO-116, PO-117, PO-118, PO-119, PO-120, PO-121, PO-122, PO-123, PO-124, PO-125, PO-126, PO-127 (mọi quyết định TẠM trừ phần Harry quyết 29/12); PO-100, PO-102, PO-107; contract §13, §14
- **Góc nhìn người vận hành:** giáo viên gõ điều kiện vào ô trao đổi ở `/gv/soan-de`, có khi gõ "toán 11" không dấu; ca đáng kể là 0 bài sau khi lọc, đổi lớp giữa chừng, và số đo có chữ số 11 / 12.
- **Phạm vi:** màn soạn đề `/gv/soan-de`: thẻ lớp ở đầu khối đề và dòng gợi ý, lớp lọc `G`, đầu khối lời giải, icon nguồn ở bước và kết quả.

### Quy tắc nghiệp vụ

| BR | Quy tắc | Nguồn |
|---|---|---|
| BR-S4-01 | Lớp gắn theo nội dung câu đang hỏi, chương trình 2018; do máy chủ đưa ra (`grades`, `gradesLegacy`), FE không đoán. Thẻ: "Lớp 11", "Lớp 12", "Lớp 12 · chương trình cũ", "Lớp 11, 12"; chưa xác định thì không có thẻ | PO-110 |
| BR-S4-02 | Lớp là lớp lọc CỨNG (thẻ `G`), mỗi lần một lớp. Gõ "lớp / toán / khối" + 11 hoặc 12 (hoa thường, có hoặc không dấu). Số đứng một mình hay trong số đo không phải lớp. Nêu cả hai lớp = không lọc và trả lời "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." Câu bỏ lọc / phủ định lớp đọc theo BR-S4-09 (sửa v1.02). Không dấu đọc như có dấu; "tru" đứng sau "lang, khoi, hinh, mat" là trụ, chỗ khác là "trừ". "khối 12 mặt / cạnh / đỉnh / lít" không phải lớp, riêng "khối 12 mặt cầu / nón / trụ / phẳng" là lớp 12. Thẻ lớp đổi thật (bấm hay gõ) thì danh sách về trang đầu, không đổi thẻ thì giữ trang (sửa v1.03) | PO-110, PO-116 điểm 2, PO-117 điểm 2, 5; PO-118 điểm 3, 5 |
| BR-S4-03 | Đang lọc: chỉ còn bài có lớp đó trong `grades`, kể cả khi nới điều kiện; bài `[]` bị loại; "chương trình cũ" nằm trong lớp 12; chủ đề và nhãn khác tính trên tập đã lọc | PO-110 |
| BR-S4-04 | Không có lớp 10: trả lời "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.", kể cả là câu đầu tiên, không tạo thẻ. Câu có nói lớp mà không có động từ hỏi: điều kiện hình vẫn là điều kiện lọc; lớp nói ở tin trước thì vẫn hỏi tiếp (sửa v1.02). Câu chỉ nói lớp 10, kể cả kèm chữ đệm (tìm, cho tôi, lấy, bài, bài tập, đề, đề thi, câu hỏi, hình học, toán) hay cụm loại "không lấy … lớp 10": giữ nguyên thẻ, hành động, danh sách, thứ tự, trang; không hỏi AI (sửa v1.03) | PO-110, PO-114 mục 2, PO-115 điểm 3, PO-118 điểm 4 |
| BR-S4-05 | "AI soạn 100%" chỉ khi `aiComposed` = true (máy chủ quyết; FE không tự suy): đề do "Tạo mới với AI" sinh ra, đáp án và lời giải do AI, chưa sửa tay. Đề AI đề xuất nằm trọn trong chữ thầy cô đã gõ ở phiên, hay đề đang mở không do AI tạo: false. Luật khi tạo lại đề: chữ đề đang hiện do AI viết VÀ đáp số, lời giải đang hiện của lượt AI giải (không phải số thầy cô đổi) thì true. Bài kho chung, đề gõ tay, đề từ ảnh, đề AI trả lại đúng chữ thầy cô đã gõ / dán: false; không xác định được thì false. Không có phần trăm nào khác (sửa v1.02) (sửa v1.03) | PO-111, PO-116 điểm 5, PO-118 điểm 6, 8, 15 |
| BR-S4-06 | Nhận NGUYÊN VĂN đề xuất chỉnh đề của AI: giữ giá trị cờ trước đó, trừ khi đề mới nằm trọn trong chữ thầy cô đã gõ (false). Đổi đáp số, hoặc sửa chữ đề xuất rồi mới nhận: false. Hoàn tác: cờ đi theo bản đang hiện, true chỉ khi máy chủ chứng minh được đề, đáp án, lời giải của bản đó đều nguyên bản AI; hoàn tác đổi đáp số giữ false (sửa v1.02). Một lần hoàn tác đổi đáp số trả cả đáp số, lời giải về bản trước (sửa v1.03) | PO-114 mục 1, PO-115 điểm 2, PO-118 điểm 8, 10 |
| BR-S4-07 | Icon nguồn ở bước và kết quả, chú giải: theo BR-S1-01. Đầu khối theo bảng ba nguồn của PO-111 Đầu khối bản nháp từ bài kho: "Từ tài liệu" / "Từ tài liệu · có bước AI bổ sung" / "AI soạn" theo nguồn các bước, không ghi tên tài liệu, trang (sửa v1.03) | PO-111, PO-112, PO-118 điểm 11 |
| BR-S4-08 | Đề có đáp án thì giữ đáp án đó, AI chỉ giải; chỗ AI ra khác hoặc nghi đề sai thì cảnh báo, không tự thay. Bài đã đổi đáp án từ trước (PO-107) giữ cách hiện "đáp án in" | PO-114 mục 3; PO-107 |
| BR-S4-09 | Bỏ lọc lớp: gỡ thẻ, không lọc, dù câu có nêu số lớp hay không: "bỏ lọc lớp (N)", "bỏ lớp (N)", "thôi lọc lớp (N)", "không lọc lớp (N)", "đừng lọc lớp (N)", "không cần lọc lớp (N)". Có chữ "lọc" thì gỡ thẻ ở mọi vị trí trong câu, phần còn lại hiểu như thường; cụm trần "bỏ lớp" (không số) chỉ tính khi đứng cuối câu hoặc trước dấu câu. Loại lớp N (lọc lớp còn lại): từ phủ định (không lấy, không cần, không muốn, không phải, đừng lấy, loại, bỏ, tránh, trừ, ngoại trừ) + tối đa ba cụm đệm (lấy, chọn, các, những, bài, bài tập, đề, đề thi, câu, câu hỏi, là) + "lớp / toán / khối N", có dấu hay không dấu như nhau. Ngoại lệ: "bỏ lớp N" không từ đệm là BỎ LỌC; "loại" đứng sau "các, những, mấy, một, phân, thể, dạng" là danh từ. Vừa loại lớp này vừa nêu lớp kia thì lọc lớp được nêu. Loại cả 11 và 12: không lọc. Loại lớp 10: không đổi thẻ, danh sách, chỉ hiện câu "Kho chưa có bài lớp 10…". Câu vừa chọn vừa loại theo lớp được chọn. Câu chỉ có các cụm này không trả "Tôi chưa nhận ra hình nào" (sửa v1.03) Ngoại lệ không dấu: "bo de / bo cau hoi / bo bai tap lop N" là "bộ …" nên LỌC lớp N; "loại bỏ lớp N" là LOẠI lớp N (v1.05, PO-120 điểm 1, 2). | PO-116 điểm 1, PO-117 điểm 4; PO-118 điểm 1, 2, 4 |
| BR-S4-10 | Bản lưu có chữ đề trùng bài kho (bỏ khác biệt khoảng trắng) giữ `grades`, `gradesLegacy` của bài gốc, kể cả bản đã lưu trước đây; đã sửa chữ đề thì tính lại theo nhãn. Đề AI tạo có lớp tính được mà không chứa lớp đang lọc: vẫn nhận đề, thêm một dòng báo trong trao đổi và một dòng cùng chữ trên bản nháp (dưới tiêu đề thẻ bản nháp, trên chữ đề, màu cảnh báo, mọi cỡ màn); không tạo lại, không chặn Lớp đề AI tạo tính như lúc lưu, thiếu hình thì đọc từ chữ đề (sửa v1.03) | PO-116 điểm 3, 4, PO-118 điểm 13, 15 |
| BR-S4-11 | Hai nút "Lớp 11" / "Lớp 12" đếm trên đúng tập của danh sách gợi ý (bài kho và bài thầy cô tự lưu), chỉ ở bước 1 "Tìm đề". 0 bài: ba nút, riêng bài toạ độ Oxyz hai nút "Bỏ lọc lớp", "Đổi điều kiện"; không hỏi câu kế | PO-115 điểm 1, 4; PO-116 điểm 6 |
| BR-S4-12 | Nhãn nguồn mức bài theo nguồn của các bước đang hiện: toàn tài liệu = nguồn; toàn AI hoặc trộn = AI, cần kiểm. Chỉ khi chưa có bước mới dùng `solution_source`. Áp cho đầu khối, dấu, băng, thẻ gợi ý, nhãn khi lưu, sắp xếp và lọc | PO-115 điểm 6 (nối BR-S1-04). Chữ băng trên bản nháp theo BR-S4-17 (PO-121) |
| BR-S4-13 | Nháp "Tạo mới với AI" chưa chia bước: chỉ dấu đầu khối ("AI soạn 100%" hoặc "AI soạn" theo `aiComposed`), không icon từng bước, không tự cắt đoạn văn thành bước | PO-115 điểm 5 |
| BR-S4-14 | Khi câu trả lời có câu báo đứng trước, câu hỏi về hình của thẻ hiện đúng một lần, trong thẻ câu hỏi, ở MỌI cỡ màn. Lượt máy chỉ hỏi thì câu hỏi ở cả bong bóng và thẻ (nhận). Chỉ cắt câu hỏi ở bong bóng trả lời CUỐI CÙNG; bong bóng cũ luôn hiện nguyên chữ | PO-118 điểm 12, PO-124 điểm 5, PO-125 điểm 6, PO-126 điểm 3 |
| BR-S4-15 | Nạp kho không gỡ lớp vì tệp lớp thiếu dòng: bài không có dòng giữ lớp cũ, báo số bài, thoát mã 1; bài có dòng cập nhật theo dòng (kể cả dòng ghi không có lớp); tệp vắng / rỗng như đang làm Số báo chỉ đếm bài ĐANG có lớp mà tệp thiếu dòng (v1.05, PO-120 điểm 3). | PO-118 điểm 14 |
| BR-S4-16 | Mọi bài kho có cờ "đề gốc có hình" hiện đúng chữ "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." ngay trên chữ đề, khi mở bài và trên bản nháp "Dùng bài" còn giữ nguyên chữ đề đó. Không phân loại bài "dựa vào hình" / "tham khảo"; không thêm vào thẻ gợi ý; không hiện ảnh (v1.04) | PO-119 điểm 1 |
| BR-S4-17 | Chữ băng của khối lời giải trên bản nháp (khối không mở từ bài kho), khi chưa đủ lượt kiểm và chưa bị báo sai, đi theo đầu khối: "Từ tài liệu" → "Lời giải theo đề gốc" (xanh như hiện nay); "Từ tài liệu · có bước AI bổ sung" → "Có bước AI soạn — thầy cô kiểm lại cả lời giải" (vàng); "AI soạn" và "AI soạn 100%" → "Lời giải của AI — cần thầy cô kiểm lại" (vàng). Thứ tự thắng với mọi đầu khối: bị báo sai ("Có thầy cô báo sai, cần kiểm lại") > đủ lượt kiểm ("Lời giải đã được N thầy cô kiểm") > bảng này. Đầu khối không đổi theo báo sai hay lượt kiểm. Bộ đếm "x/3 thầy cô đã kiểm", "Tôi đã kiểm, đúng", "Báo sai" tính như hiện nay. Băng của bài kho không đổi (PO-100, PO-112). Không đổi máy chủ, hợp đồng: web đọc `solutionOrigin` = "mixed" cho bản trộn | PO-121 |
| BR-S4-18 | Mọi mã câu hỏi `C.*`, `O.*` trong `taxonomy.json` phải có một dòng trong bảng tính lớp. Mã cha lấy lớp chung của MỌI mã con; một con "chưa chắc" hoặc các con khác `sure` thì cha "chưa chắc"; các con khác lớp thì cha để rỗng (`grades` = []) và ghi nợ có tên chờ PO chốt, không lấy gộp, không đoán; thêm mã con khác lớp vào cha đang có lớp thì xét lại dòng của cha. Năm mã cha hiện có: `C.GT` 11, `C.TT` 11 (đề khối tròn vẫn theo luật khối tròn: 12, chương trình cũ), `C.MC` 12 chương trình cũ và chưa chắc, `O.DT` 12, `O.MP` 12 | PO-122 điểm 1 |
| BR-S4-19 | "Chốt đề" bật khi bản nháp CÓ lời giải và KHÔNG còn đề xuất chờ; không đòi đáp số chung. Áp cho mọi bản nháp. Còn đề xuất chờ thì KHÔNG có nút "Chốt đề"; chưa có lời giải thì nút mờ (PO-126 điểm 2). Đã hiện câu của cờ chặn thì không hiện câu "không có đáp số chung" (BR-S4-21). Bản nháp có lời giải mà không có đáp số chung hiện, ở đúng chỗ ô đáp số (màu vàng), trên màn bản nháp và màn sau khi chốt: "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." Không ghép đáp số từng ý, không nhờ AI sinh thêm; màn "Tìm đề" không đổi | PO-124 điểm 1 |
| BR-S4-20 | Bản lưu `gv-…` mở ở "Tìm đề": ô đáp số LUÔN ghi "Đáp số (máy chưa kiểm):" (vàng), kể cả bản lưu nguyên văn và đã đủ lượt kiểm; đầu khối, băng theo bảng PO-121 (BR-S4-17), giữ dòng "Nguồn: Đề thầy cô đã lưu"; bài kho không đổi. Chỉ đổi đáp số thì nguồn lời giải vẫn theo bài kho | PO-123 điểm 2, 3; PO-124 điểm 2 |
| BR-S4-21 | Dòng cảnh báo của cờ đi theo bài: bản nháp "Dùng bài này" còn đúng chữ đề bài kho (bỏ khác biệt khoảng trắng) và màn sau khi chốt hiện các dòng cảnh báo NGUYÊN VĂN như bài kho đang hiện ("Đề thiếu dữ kiện, chưa ra được đáp số" · "Nghi đáp án của đề sai" · "Đề có thể có nhiều đáp án" · "Đề tự mâu thuẫn" · "Đáp án tuỳ cách làm tròn"; cờ chặn khác dùng câu sẵn có, BR-S2-03; bài có đáp án tính lại dùng dòng "Đáp án in trong tài liệu: …"), cùng kiểu cảnh báo với dòng cờ ở thẻ bài kho, gần ô đáp số. Đề đã sửa thì mất dòng. 95 bài mang cờ (nghi đáp án nguồn sai 46, đề mâu thuẫn 22, nhiều đáp án 16, đề thiếu dữ kiện 7, phụ thuộc làm tròn 4), trong đó 18 bài không có đáp số chung | PO-125 điểm 1, PO-127 điểm 2 |
| BR-S4-22 | Máy định trả bản lưu cũ mà không ghi gì, và đáp số hoặc chữ lời giải (bỏ khác biệt khoảng trắng) KHÁC bản cũ, thì không chốt và hiện: "Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở "Tìm đề" vẫn giữ đáp số và lời giải cũ; dòng "Đề ghi" ở "Soát lời giải" có thể đã đổi, thầy cô kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt." Bản nháp giữ nguyên, không sang màn "đã chốt". Không khác gì thì chốt như cũ. Đường "Dùng bài này" lại bài kho giữ câu "Đề này đã lưu rồi nên không lưu thêm." | PO-125 điểm 2, PO-126 điểm 1 |

Ghi chú (PO-122 điểm 3; PO-101, PO-104): "Báo sai" gộp theo đề + lời giải là CHỦ Ý, không phải lỗi và không ghi nợ. Khi thử: một lượt báo sai làm băng "Có thầy cô báo sai, cần kiểm lại" hiện ở mọi bài cùng đề cùng lời giải (kể cả bài kho gốc và ở trường khác), tới khi đủ 3 lượt "đúng" sau lần báo. Bài chỉ trùng lời giải, khác đề, không bị lan.

### Dữ liệu mẫu (E1…E11)

| Mã | id | Đặc điểm (kiểm bằng lệnh dưới bảng) |
|---|---|---|
| E1 | `lop11c7-ttsv-p15-vd16` (= D1) | lớp 11 · lời giải toàn tài liệu · TN, đáp án C · trang 15 |
| E2 | `thithu-2025-haugiang1-tn4` (= D2) | lớp 12 · lời giải toàn AI · TN, đáp án C |
| E3 | `thithu3-12` | lớp 12 chương trình cũ · toàn AI · TLN `11,8` |
| E4 | `ck5-t1` | lớp 11 · trộn (`s1`–`s3` AI, `s4` và kết quả tài liệu) · trang 12 |
| E5 | `cd6-bgss52-213` | lớp 11 · trộn hai ý (a: bước xen kẽ, kết quả tài liệu; b: toàn AI) |
| E6 | `lop11c7-htt-p8-c13` | lớp 12 chương trình cũ · đề không có đáp án · AI giải, kết quả `A` |
| E7 | `ck5-t1b` | lớp 11 · toàn tài liệu · cờ `nghi-dap-an-nguon-sai` · đáp án đề B, lời giải B |
| E8 | `thithu-2025-haugiang1-ds2` (= D4) | lớp 12 · toàn AI · cờ `nghi-dap-an-nguon-sai` · tài liệu in `a) Đúng, b) Sai, c) Sai, d) Đúng`, đáp án đang dùng là bản tính lại (ý b) |
| E9 | `thithu-2025-namdinhhk2-ds4` | lớp 12 · toàn AI · cờ `phu-thuoc-lam-tron` · `first_final` `ĐĐSĐ`, `final` `ĐĐSS` |
| E11 | `l11d4-15` | lớp 11 · tự luận 4 ý · đề không có đáp án · trộn (a–c tài liệu, d AI) |
| E12 | `bs2-75` | `bosung2` · lớp 11 · toàn AI · cờ `nghi-dap-an-nguon-sai` · đề `8`, AI ra `24` (tài liệu in sai) |
| E13 | `bs2-6` | `bosung2` · lớp 11 · toàn tài liệu · cờ `nghi-dap-an-nguon-sai` · đề D, lời giải D (tài liệu in sai) |
| E14 | `bs2-74` | `bosung2` · lớp 11 · toàn AI · cờ `phu-thuoc-lam-tron` · đề `0,21`, `first_final` `0,2` |
| E15 | `bs2-118` | `bosung2` · lớp 11 · toàn AI · cờ `nhieu-dap-an` · đề không có đáp án, `final` và `result.value` để trống |
| E16 | `bs1-40` | `bosung1` · lớp 11 · tự luận 3 ý · lời giải in trong tài liệu nhưng do AI làm (`origin` = ai) |
| E17 | `lop11-278` | lớp 11 · nhãn `final` là `nguon`, mọi bước do AI |
| E18 | `cd6-tl126-85`; `l11d14-40` | lớp 11; lớp 12 chương trình cũ (lớp PO chốt tay, PO-114 mục 6) · toàn tài liệu |

E12…E16 thuộc hai lô đã chốt trong kho nhưng chưa nạp cụm dev (lúc viết v1.02): chạy nạp `bosung1`, `bosung2` trước khi bấm. Kiểm E12…E18 (v1.02):

```bash
cd artifacts/GEO/materials/input && python3 - <<'EOF'
import glob,json
rd=lambda g:{r['id']:r for f in sorted(glob.glob(g)) for r in map(json.loads,filter(str.strip,open(f,encoding='utf-8')))}
items,final,gr=rd('items/*.jsonl'),rd('final/*.jsonl'),rd('grade/GRADE.jsonl')
sol={**rd('solutions/ai/*.jsonl'),**rd('solutions/source/[!N]*.jsonl')}
for i in 'bs2-75 bs2-6 bs2-74 bs2-118 bs1-40 lop11-278 cd6-tl126-85 l11d14-40'.split():
    s=sol[i]; o={x['origin'] for p in s['parts'] for x in p['steps']}
    print(i,i in final,items[i]['lot'],gr[i]['grades'],gr[i]['gradesLegacy'],sorted(o),s['flag'],repr(items[i].get('answer')),repr(s.get('final')),s.get('first_final'),final[i]['solution_source'])
EOF
```
| E10 | câu gõ "mặt cầu ngoại tiếp hình chóp, khối 11" | 0 bài: cả 91 bài nhãn `C.MC.NGOAI` trong kho (mọi lô) đều lớp 12 |

```bash
cd artifacts/GEO/materials/input && python3 - <<'EOF'
import glob,json
rd=lambda g:{r['id']:r for f in sorted(glob.glob(g)) for r in map(json.loads,filter(str.strip,open(f,encoding='utf-8')))}
items,final,gr,tags=rd('items/*.jsonl'),rd('final/*.jsonl'),rd('grade/GRADE.jsonl'),rd('tags/*.jsonl')
sol={**rd('solutions/ai/*.jsonl'),**rd('solutions/source/[!N]*.jsonl')}
for i in 'lop11c7-ttsv-p15-vd16 thithu-2025-haugiang1-tn4 thithu3-12 ck5-t1 cd6-bgss52-213 lop11c7-htt-p8-c13 ck5-t1b thithu-2025-haugiang1-ds2 thithu-2025-namdinhhk2-ds4 l11d4-15'.split():
    s=sol[i]; o={x['origin'] for p in s['parts'] for x in p['steps']}
    print(i,i in final,items[i]['lot'],gr[i]['grades'],gr[i]['gradesLegacy'],sorted(o),s['flag'],repr(items[i].get('answer')))
m=[i for i,t in tags.items() if any((p.get('C') or '').startswith('C.MC.NGOAI') for p in t['parts'])]
print(len(m),{tuple(gr[i]['grades']) for i in m})
EOF
```

Ca mà dữ liệu thật hiện **không có** (ngoài hai lô `bosung*`): dựng trong thư mục dữ liệu tạm của test hoặc tạo qua UI, không ghi vào `materials/input/`.

| Mã | Cách dựng |
|---|---|
| FX-S7 | dòng lời giải của E2: kết quả và `final` đổi thành `A`, `flag` = `nghi-dap-an-nguon-sai` (không có dòng trong `ANSWER-PRINTED`) |
| FX-S8 | TLN đề không có đáp án: `final` null, `result.value` null, `result.text` nêu cả hai đáp số, `flag` = `nhieu-dap-an` |
| FX-S9 | dòng lớp của E1 đổi `grades` thành `[11,12]`; dòng lớp của E2 đổi thành `[]` |
| FX-S10 | bản nháp tạo bằng "Tạo mới với AI" (`aiComposed` = true), đã có lời giải |

### Tiêu chí chấp nhận

Mỗi tiêu chí làm trên `/gv/soan-de` bằng tài khoản giáo viên, phiên soạn mới, trừ khi ghi khác.

**Thẻ lớp**

- **AC-S4-01 (SC)** — Given: E1; E2; When: mở bài; Then: đầu khối đề của E1 có thẻ "Lớp 11", của E2 có thẻ "Lớp 12"; thẻ màu trung tính.
- **AC-S4-02 (SC)** — Given: E3; When: mở bài; Then: thẻ đúng chữ "Lớp 12 · chương trình cũ".
- **AC-S4-03 (SC)** — Given: danh sách gợi ý đang có bài; When: xem từng dòng; Then: mỗi dòng có thẻ lớp khớp `suggestions[].grades` / `gradesLegacy` của phản hồi.
- **AC-S4-04 (SC)** — Given: FX-S9 dòng E1; When: mở bài; Then: một thẻ "Lớp 11, 12".
- **AC-S4-05 (FC)** — Given: FX-S9 dòng E2 (`grades` = `[]`); When: mở bài; Then: không có thẻ lớp, không có chữ thay thế.
- **AC-S4-06 (SC)** — Given: màn rộng 390 px, E3; When: mở bài; Then: thẻ xuống dòng, không tràn ngang.

**Lọc theo lớp (AC-S4-07…15 là 9 ví dụ của PO-110)**

- **AC-S4-07 (SC)** — Given: phiên mới; When: gõ "lớp 11"; Then: có thẻ "Lớp 11" trong "Tôi hiểu là" và câu hỏi tiếp; không có "Tôi chưa nhận ra hình nào"; mỗi lựa chọn đưa ra đều còn bài lớp 11.
- **AC-S4-08 (SC)** — Given: phiên mới; When: gõ "thể tích khối chóp lớp 11"; Then: có thẻ "Lớp 11" cùng thẻ chủ đề; mọi dòng gợi ý có "Lớp 11".
- **AC-S4-09 (SC)** — Given: phiên mới; When: gõ "toán 12"; Then: có thẻ "Lớp 12"; lựa chọn chủ đề không có chủ đề chỉ của lớp 11 (ví dụ góc giữa hai mặt phẳng trên hình chóp).
- **AC-S4-10 (FC)** — Given: phiên mới; When: gõ E10 (bài không toạ độ); Then: đúng câu "Chưa có bài lớp 11 khớp các điều kiện này.", thẻ "Lớp 11" còn, ba nút theo thứ tự "Bỏ lọc lớp", "Đổi điều kiện", "Tạo mới với AI"; không có dòng gợi ý lớp 12 nào, không có câu hỏi kế. (sửa v1.02, PO-115)
- **AC-S4-11 (SC)** — Given: trạng thái của AC-S4-10; When: bấm "Bỏ lọc lớp"; Then: thẻ lớp mất, có gợi ý mang "Lớp 12 · chương trình cũ", các thẻ khác giữ nguyên.
- **AC-S4-12 (SC)** — Given: đang có thẻ "Lớp 11"; When: gõ "lớp 12"; Then: chỉ còn một thẻ "Lớp 12", danh sách đổi theo, bắt đầu từ trang đầu. (sửa v1.03, theo PO-118 điểm 5)
- **AC-S4-13 (FC)** — Given: phiên đang có điều kiện và danh sách; When: gõ "lớp 10" (lặp: "tìm bài lớp 10", "tim bai lop 10"); Then: trả lời "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; không có thẻ "Lớp 10", không có nút "Lớp 10"; thẻ và danh sách không đổi. Màn hẹp: câu vẫn thấy được. Số trang giữ nguyên, không gọi AI. (sửa v1.03, theo PO-118 điểm 4)
- **AC-S4-14 (FC)** — Given: phiên mới; When: gõ "hình chóp đáy hình vuông cạnh 12" (và lặp với "cạnh 11"); Then: không có thẻ lớp.
- **AC-S4-15 (SC)** — Given: đang lọc "Lớp 11"; When: bấm "Tạo mới với AI", chốt bài, rồi phiên mới gõ "lớp 12" với đúng điều kiện đó; Then: bài đã lưu có thẻ lớp tính từ nhãn của chính nó, thiếu hình thì đọc từ chữ đề (không lấy từ lớp đang lọc); nếu là `[11]` thì không xuất hiện trong kết quả lớp 12. (sửa v1.03, theo PO-118 điểm 15)
- **AC-S4-16 (SC)** — Given: phiên mới; When: gõ "KHOI 11" (không dấu, viết hoa); Then: thẻ "Lớp 11" như AC-S4-07.
- **AC-S4-17 (FC)** — Given: đang có thẻ "Lớp 11"; When: gõ "lớp 11 và 12"; Then: thẻ lớp bị gỡ, trả lời "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.", không có "Tôi chưa nhận ra hình nào". (sửa v1.02, PO-116)
- **AC-S4-18 (SC)** — Given: phiên mới, gõ "hình chóp" (bước 1 "Tìm đề", đang hỏi chi tiết hình); When: bấm nút "Lớp 11" ở hàng riêng; Then: có thẻ "Lớp 11", câu đang hỏi và các lựa chọn còn bài của nó vẫn được hỏi tiếp, lượt bấm không tính vào giới hạn 4 câu. (sửa v1.02, PO-115)
- **AC-S4-19 (SC)** — Given: có thẻ "Lớp 11"; When: bấm thẻ; Then: chọn được "Lớp 11" / "Lớp 12" / bỏ, như các thẻ nhãn khác; chọn bỏ thì hai nút của AC-S4-18 hiện lại.
- **AC-S4-20 (SC)** — Given: đang lọc "Lớp 11" với điều kiện khiến danh sách phải nới (khác đáy hoặc khác quan hệ); When: xem danh sách; Then: mọi dòng, kể cả dòng nới, có lớp 11 trong `grades`.
- **AC-S4-21 (FC)** — Given: đang lọc "Lớp 11", có bài `grades` = `[]` khớp mọi điều kiện khác; When: xem danh sách; Then: bài đó không xuất hiện. *Ghi chú v1.04 (PO-119 điểm 5): đã kiểm ở tầng API, chưa kiểm trên màn.*
- **AC-S4-22 (SC)** — Given: phiên đã có thẻ "Lớp 11" từ tin trước; When: gõ tiếp một điều kiện không nói lớp; Then: vẫn lọc lớp 11 và hỏi tiếp như thường.
- **AC-S4-23 (SC)** — Given: trạng thái 0 bài của AC-S4-10; When: bấm "Đổi điều kiện"; Then: con trỏ về ô trao đổi, không gọi API, thẻ giữ nguyên.
- **AC-S4-24 (SC)** — Given: trạng thái 0 bài của AC-S4-10 (bài không toạ độ); When: bấm "Tạo mới với AI"; Then: đề tạo ra theo các điều kiện kèm lớp 11. (sửa v1.02, PO-115)

**Dấu "AI soạn 100%" và đầu khối**

- **AC-S4-25 (SC)** — Given: E1; When: mở bài; Then: đầu khối "Từ tài liệu: <source_label của E1>, trang 15" (trang không lặp, PO-99).
- **AC-S4-26 (SC)** — Given: E4; When: mở bài; Then: đầu khối "Từ tài liệu: <source_label của E4>, trang 12 · có bước AI bổ sung" và băng PO-100 câu mới.
- **AC-S4-27 (SC)** — Given: E2; When: mở bài; Then: đầu khối "AI soạn"; không chỗ nào có "100%"; đáp án vẫn gọi là đáp án của đề, "Khớp đáp án của đề".
- **AC-S4-28 (SC)** — Given: E6; When: mở bài; Then: đầu khối "AI soạn"; kết quả mang icon AI; không có ô đáp án của đề, không có chữ "Khớp".
- **AC-S4-29 (SC)** — Given: E11; When: mở bài; Then: đầu khối dạng trộn; icon từng bước và kết quả đúng `origin` thật; không có chữ "Khớp".
- **AC-S4-30 (SC)** — Given: FX-S10; When: xem đầu khối lời giải; Then: đúng một chip vàng kèm icon AI chữ "AI soạn 100%" thay dòng "AI soạn"; không đặt thêm cạnh đề; băng trạng thái và bộ đếm x/3 vẫn đứng dưới; `draft.aiComposed` = true.
- **AC-S4-31 (SC)** — Given: FX-S10; When: chốt bài rồi mở lại từ "Kho của tôi" trên màn soạn đề, sau đó đủ lượt "đã kiểm, đúng"; Then: `Item.aiComposed` = true, dấu "AI soạn 100%" còn cả trước và sau khi kiểm.
- **AC-S4-32 (FC)** — Given: FX-S10; When: thầy cô sửa tay đề, đáp án hoặc lời giải ở màn "Soạn đề"; Then: đầu khối "AI soạn", `aiComposed` = false. Đổi đáp số ở "Chỉnh nháp" / "Soát lời giải" không thuộc tiêu chí này (NỢ-SOL-S4-02). (sửa v1.03, theo PO-118 điểm 9)
- **AC-S4-33 (SC)** — Given: FX-S10; When: nhận NGUYÊN VĂN một đề xuất chỉnh ĐỀ của AI mà chữ đề mới do AI viết (không nằm trọn trong chữ thầy cô đã gõ ở phiên); Then: `aiComposed` giữ true, đầu khối vẫn "AI soạn 100%". (sửa v1.02, PO-114 mục 1) Đề thầy cô tự gõ thì theo AC-S4-86. (sửa v1.03, theo PO-118 điểm 8)
- **AC-S4-34 (FC)** — Given: FX-S10; When: nhận một đề xuất đổi đáp số (lặp lại: sửa chữ đề xuất đổi đề rồi mới nhận); Then: `aiComposed` = false, đầu khối "AI soạn". (sửa v1.02, PO-115; phần hoàn tác tách sang AC-S4-47…49) Sau đó "Tạo mới" ra lại đúng đề cũ thì theo AC-S4-85. (sửa v1.03, theo PO-118 điểm 6)
- **AC-S4-35 (FC)** — Given: bản nháp `aiComposed` = false (đề gõ tay hoặc từ ảnh, AI giải); When: nhận nguyên văn một đề xuất chỉnh đề; Then: vẫn false, đầu khối không có "100%".
- **AC-S4-36 (FC)** — Given: E2 (bài kho chung, lời giải toàn AI); When: `GET …/items/thithu-2025-haugiang1-tn4`; Then: `aiComposed` = false.

**Icon nguồn**

- **AC-S4-37 (SC)** — Given: E4; When: mở bài; Then: `s1`–`s3` chỉ có icon AI, `s4` và kết quả chỉ có icon tài liệu (kết quả: icon đứng sau giá trị); không chữ, không emoji; icon cùng hàng số bước.
- **AC-S4-38 (SC)** — Given: E5; rồi E1; When: mở bài; Then: E5 chú giải có cả "AI soạn" và "Từ tài liệu", băng "Có phần AI soạn (ý a, b) — thầy cô kiểm lại các bước có biểu tượng AI"; E1 chú giải chỉ có "Từ tài liệu".
- **AC-S4-39 (SC)** — Given: E4; When: đọc bằng trình đọc màn hình hoặc rê chuột lên icon; Then: nhãn / chú thích đúng "AI soạn" hoặc "Từ tài liệu"; hai hình khác nhau khi bỏ màu.
- **AC-S4-40 (FC)** — Given: E4 trên màn chạm 390 px; When: chạm vào icon; Then: không bật tắt gì; chú giải xuống dòng được, công thức dài cuộn trong khung.

**Tài liệu in sai đáp án (PO-114 mục 3, 4, 5 và PO-107)**

- **AC-S4-41 (SC, mục 3)** — Given: E12 (hoặc FX-S7 khi chưa nạp: "Lời giải: A · Đề: C"); When: mở bài; Then: đáp án đề vẫn là 8; "AI ra khác đáp án của đề — cần thầy cô xem" với "Lời giải: 24 · Đề: 8"; một dòng "Nghi đáp án của đề sai"; không có dòng "Đáp án in trong tài liệu"; chốt đề vẫn bấm được. (sửa v1.02, PO-114)
- **AC-S4-42 (SC, mục 3)** — Given: E7; When: mở bài; Then: đáp án B và "Khớp đáp án của đề", kèm "Nghi đáp án của đề sai"; hệ thống không đổi đáp án.
- **AC-S4-43 (SC, mục 4)** — Given: E9; When: mở bài; Then: một dòng "Đáp án tuỳ cách làm tròn"; ý d thay "Khớp" bằng "AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem" (PO-102); giá trị `first_final` không hiện.
- **AC-S4-44 (FC, mục 5)** — Given: E15 `bs2-118` (bài tự luận, đã nạp cụm dev); When: mở bài; Then: bài vẫn hiện, có "Đề có thể có nhiều đáp án", dòng kết quả nêu cả hai đáp số, ghi "Chưa so bằng máy"; không có "Đề không có đáp án để so", không chữ "Khớp", đề không bị sửa. (sửa v1.04, theo PO-119 điểm 3: BR-S2-01 xét tự luận trước)
- **AC-S4-45 (SC, PO-107)** — Given: E8; When: mở bài; Then: "Đáp án in trong tài liệu: a) Đúng, b) Sai, c) Sai, d) Đúng. Đang dùng đáp án tính lại — thầy cô kiểm lại."; ý b "Khớp đáp án tính lại"; không có thêm dòng "Nghi đáp án của đề sai".

**Hoàn tác, nháp AI và nhãn nguồn (v1.02, PO-115, PO-116 điểm 5)**

- **AC-S4-46 (FC)** — Given: phiên mới ở bài toạ độ Oxyz, điều kiện khiến lọc "Lớp 11" còn 0 bài; When: xem trạng thái 0 bài; Then: đúng hai nút "Bỏ lọc lớp", "Đổi điều kiện"; không có "Tạo mới với AI".
- **AC-S4-47 (SC)** — Given: FX-S10, đã nhận nguyên văn một đề xuất sửa đề do AI viết (như AC-S4-33); When: bấm hoàn tác; Then: "AI soạn 100%" còn cả trước và sau hoàn tác. (sửa v1.03, theo PO-118 điểm 8)
- **AC-S4-48 (FC)** — Given: FX-S10, đã nhận một đề xuất đổi đáp số; When: bấm hoàn tác; Then: đáp số, lời giải về đúng bản trước (xem AC-S4-87), đầu khối "AI soạn", không có "100%". (sửa v1.03, theo PO-118 điểm 10)
- **AC-S4-49 (SC)** — Given: FX-S10, đã sửa chữ đề xuất đổi đề rồi nhận (đang "AI soạn"); When: hoàn tác một lần về đúng đề AI sinh; Then: "AI soạn 100%" hiện lại. Hoàn tác hai lần là hạn chế đã biết (bảng dưới). (sửa v1.03, theo PO-118 điểm 7)
- **AC-S4-50 (FC)** — Given: bản nháp "Tạo mới với AI" hoặc đề gõ tay có lời giải toàn AI và `aiComposed` = false (ví dụ sau AC-S4-32); When: xem khối lời giải; Then: đầu khối ghi "AI soạn", không để trống đầu khối. Bản nháp từ bài kho theo AC-S4-88. (sửa v1.03, theo PO-118 điểm 11)
- **AC-S4-51 (FC)** — Given: phiên mới; When: dán nguyên một đề vào ô trao đổi, bấm "Tạo mới với AI" và AI trả lại đúng đề đó (AI giả lập); Then: bản nháp và bản chốt đều ghi "AI soạn", không có "100%".
- **AC-S4-52 (SC)** — Given: nháp "Tạo mới với AI" chưa chia bước; When: xem khối lời giải; Then: chỉ có dấu ở đầu khối, không icon từng bước, đoạn lời giải không bị cắt thành bước.
- **AC-S4-53 (SC)** — Given: E1 (nhãn `final` là `ai`, mọi bước từ tài liệu); When: mở bài; Then: đầu khối "Từ tài liệu: …", không có băng "cần thầy cô kiểm lại". (PO nêu `lop11-008`; bài đó nay đã có bước AI nên dùng E1)
- **AC-S4-54 (SC)** — Given: E17; When: mở bài; Then: đầu khối "AI soạn" và có băng cần kiểm.
- **AC-S4-55 (SC)** — Given: E1; When: lưu vào kho của tôi; Then: nhãn của bản lưu vẫn là tài liệu.
- **AC-S4-56 (FC)** — Given: E17; When: lưu vào kho của tôi; Then: nhãn của bản lưu vẫn là AI.

**Câu nói lớp (v1.02, PO-115 điểm 3, PO-116 điểm 1, 2)**

- **AC-S4-57 (FC)** — Given: phiên `/gv/soan-de` mới; When: gõ "lớp 10"; Then: thấy "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.", không thấy "Tôi chưa nhận ra hình nào", không có thẻ lớp; gõ tiếp "hình chóp" thì tìm bài như thường.
- **AC-S4-58 (SC)** — Given: đang có thẻ "Lớp 11" và thẻ khác; When: gõ "bỏ lọc lớp 11" (lặp: "bỏ lớp" đứng cuối câu, "thôi lọc lớp", "không lọc lớp 11", "đừng lọc lớp", "không cần lọc lớp"); Then: thẻ lớp mất, các thẻ khác giữ nguyên, gợi ý có lại bài lớp 12. (sửa v1.03, theo PO-117 điểm 4, PO-118 điểm 2)
- **AC-S4-59 (SC)** — Given: phiên mới; When: gõ "thể tích khối chóp, không lấy bài lớp 12" (lặp: "đừng lấy", "không cần", "không phải", "không muốn", "loại", "bỏ bài", "tránh", "ngoại trừ"); Then: thẻ "Lớp 11" cùng thẻ chủ đề; không dòng gợi ý nào chỉ "Lớp 12". Có dấu hay không dấu như nhau; kèm từ đệm theo AC-S4-77, 78. (sửa v1.03, theo PO-118 điểm 1) Ngoại lệ bản không dấu "bo de / bo cau hoi / bo bai tap lop N": AC-S4-105. (v1.05, PO-120 điểm 1)
- **AC-S4-60 (SC)** — Given: đang có thẻ "Lớp 11" (sau AC-S4-59); When: gõ "trừ lớp 11"; Then: thẻ đổi thành "Lớp 12".
- **AC-S4-61 (FC)** — Given: đang có một thẻ lớp; When: gõ "không lấy lớp 11, không lấy lớp 12"; Then: không có thẻ lớp, không lọc.
- **AC-S4-62 (FC)** — Given: đang có thẻ "Lớp 11"; When: gõ "không lấy bài lớp 10"; Then: thẻ "Lớp 11", danh sách, thứ tự và trang không đổi; thấy "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.". (sửa v1.03, theo PO-118 điểm 4)
- **AC-S4-63 (SC)** — Given: phiên mới; When: gõ "không phải lớp 11 mà lớp 12"; Then: chỉ có thẻ "Lớp 12", không thấy "Tôi chưa nhận ra hình nào".
- **AC-S4-64 (SC)** — Given: phiên mới; When: gõ "lớp 11 và 12"; Then: thấy "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." và câu hỏi về hình (hiện đúng một lần, trong thẻ câu hỏi); không thấy "Tôi chưa nhận ra hình nào", không có thẻ lớp. (sửa v1.03, theo PO-118 điểm 12) (sửa v1.09: "đúng một lần" áp vì câu trả lời có câu báo đứng trước, ở MỌI cỡ màn, kể cả 390 px khi mở khung trao đổi; PO-124 điểm 5, PO-125 điểm 6)
- **AC-S4-65 (FC)** — Given: phiên mới; When: gõ "lớp 11 với 12"; Then: không có thẻ lớp, không lọc; câu trả lời như AC-S4-64 (PO-117 điểm 1 nhận), thấy "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.". (sửa v1.03, theo PO-117 điểm 1) (sửa v1.09: "đúng một lần" áp vì câu trả lời có câu báo đứng trước, ở MỌI cỡ màn, kể cả 390 px khi mở khung trao đổi; PO-124 điểm 5, PO-125 điểm 6)
- **AC-S4-66 (FC)** — Given: phiên mới; When: gõ "khối 12 mặt đều" (lặp: "khối 12 mặt", "khối 12 cạnh", "khối 12 đỉnh", "khối 12 lít"); Then: không có thẻ lớp (số đếm sau "khối" không phải lớp; PO-117 điểm 2 nhận). (sửa v1.03, theo PO-117 điểm 2; ngoại lệ có hình ở AC-S4-96)

**Đề AI khác lớp, bản lưu, nút lớp (v1.02, PO-115 điểm 4, PO-116 điểm 3, 4, 6)**

- **AC-S4-67 (SC)** — Given: chọn "hình chóp" và "Lớp 12"; When: bấm "Tạo mới với AI" (AI giả lập trả đề xếp lớp 11); Then: ô trao đổi có dòng "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng."; đề vẫn dùng được. Cùng câu đó hiện trên bản nháp (AC-S4-90). Bản nháp KHÔNG có thẻ lớp. Chiều "xếp lớp 12, không phải lớp 11 đang lọc": kiểm ở tầng API (ca trong `LegoGradeIT`). (sửa v1.08, PO-124 điểm 5)
- **AC-S4-68 (FC)** — Given: đang lọc "Lớp 11"; When: "Tạo mới với AI" ra đề "Lớp 11, 12" hoặc đề không tính được lớp (AI giả lập); Then: không có dòng báo khác lớp, cả trong trao đổi lẫn trên bản nháp. (sửa v1.03, theo PO-118 điểm 13) *v1.10 (PO-127 điểm 7): đã kiểm ở tầng API bằng `LegoGradeIT.noWarningWhenMadeGradeCoversFilterOrIsUnknown`, chưa kiểm trên màn; nhánh "không tính được lớp" chỉ dựng bằng bài kho lớp rỗng, chưa dựng đường máy tự tính ra rỗng; chữ trên màn chưa kiểm.*
- **AC-S4-69 (SC)** — Given: E18 `cd6-tl126-85`; When: lấy nguyên bài, lưu vào kho của tôi rồi tìm ở `/gv/soan-de` với "Lớp 11"; Then: dòng gợi ý của bản lưu có thẻ "Lớp 11" và vẫn còn khi lọc.
- **AC-S4-70 (SC)** — Given: E18 `l11d14-40`; When: lấy nguyên bài, lưu vào kho của tôi; Then: bản lưu có thẻ "Lớp 12 · chương trình cũ" như bài gốc.
- **AC-S4-71 (SC)** — Given: bản đã lưu từ trước đợt sửa, chữ đề trùng một bài kho; When: xem dòng gợi ý của bản lưu; Then: thẻ lớp đúng như bài kho. *v1.10 (PO-127 điểm 7): đã kiểm ở tầng API bằng `LegoGradeIT.oldSavedCopyShowsCatalogGradeInSuggestions`, chưa kiểm trên màn.*
- **AC-S4-72 (SC)** — Given: điều kiện chỉ còn bài lớp 11 do thầy cô tự lưu (không còn bài kho lớp 11); When: xem hai nút lớp, bấm "Lớp 11"; Then: có nút "Lớp 11"; bấm vào thấy bài tự lưu đó. *Ghi chú v1.04 (PO-119 điểm 5): đã kiểm ở tầng API, chưa kiểm trên màn.*
- **AC-S4-73 (FC)** — Given: phiên đã qua bước 1 "Tìm đề", chưa có thẻ lớp; When: xem màn; Then: không có hai nút "Lớp 11", "Lớp 12".

**Tài liệu in sai đáp án, làm tròn, lời giải do AI in trong tài liệu (mẫu thật, v1.02, PO-114 mục 4, 7)**

- **AC-S4-74 (SC)** — Given: E13; When: mở bài; Then: đáp án D, "Khớp đáp án của đề" kèm một dòng "Nghi đáp án của đề sai"; hệ thống không đổi đáp án.
- **AC-S4-75 (SC)** — Given: E14; When: mở bài; Then: đáp án `0,21`, dòng "Đáp án tuỳ cách làm tròn" và "AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem"; giá trị `first_final` không hiện ở dòng trạng thái.
- **AC-S4-76 (SC)** — Given: E16; When: mở bài; Then: đầu khối "AI soạn" (không có "100%", không có câu "in trong tài liệu"), bước và kết quả mang icon AI, "Chưa so bằng máy".

**Câu loại lớp, bỏ lọc, gõ không dấu, lớp 10, đổi trang (v1.03, PO-117, PO-118; mỗi câu gõ trong một phiên mới, trừ khi Given nói khác)**

- **AC-S4-77 (SC, điểm 1)** — Given: phiên mới; When: gõ "thể tích khối chóp, không lấy các bài lớp 12" (lặp: "the tich khoi chop, khong lay cac bai lop 12"); Then: thẻ "Lớp 11" cùng thẻ chủ đề; không dòng gợi ý nào chỉ "Lớp 12".
- **AC-S4-78 (SC, điểm 1)** — Given: phiên mới; When: gõ "không phải là lớp 12" (lặp ở phiên mới: "không lấy lớp 12, lớp 11 thôi"); Then: thẻ "Lớp 11".
- **AC-S4-79 (FC, điểm 1)** — Given: đang có thẻ "Lớp 12"; When: gõ "bỏ lớp 12"; Then: thẻ lớp mất (bỏ lọc). Làm lại từ thẻ "Lớp 12", gõ "bỏ các bài lớp 12"; Then: thẻ "Lớp 11".
- **AC-S4-80 (FC, điểm 1)** — Given: phiên mới; When: gõ "các loại bài lớp 12" (lặp: "cac loai bai lop 12"); Then: thẻ "Lớp 12" ("loại" là danh từ).
- **AC-S4-81 (SC, điểm 2)** — Given: đang có thẻ "Lớp 11"; When: gõ "bỏ lọc lớp và tìm hình trụ" (lặp: "bo loc lop va tim hinh tru"); Then: thẻ lớp mất, có thẻ hình trụ. Gõ "không lọc lớp nữa" hoặc "bo loc lop di" khi có thẻ lớp: thẻ lớp mất.
- **AC-S4-82 (SC, điểm 3)** — Given: mỗi câu một phiên mới; When: gõ lần lượt "lang tru lop 11", "the tich khoi lang tru lop 12", "hinh tru lop 12", "tru lop 12", "tim bai tru lop 12", "lang tru, tru lop 12"; Then: lần lượt thấy thẻ "Lớp 11" + "Hình lăng trụ"; "Lớp 12" + lăng trụ; "Lớp 12" + hình trụ; "Lớp 11"; "Lớp 11"; "Lớp 11" + lăng trụ.
- **AC-S4-83 (FC, điểm 4)** — Given: đang ở trang 2 sau tin "chứng minh đường thẳng vuông góc với mặt phẳng hình chóp"; When: gõ "tìm bài lớp 10" (lặp: "tim bai lop 10", "không lấy bài lớp 10"); Then: các thẻ, 12 bài đang xem và số trang giữ nguyên; thấy "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11." với cả ba câu, kể cả dạng "không lấy bài lớp 10". (viết rõ v1.05, không đổi nghĩa)
- **AC-S4-84 (SC, điểm 5)** — Given: danh sách nhiều trang, đã bấm "bài khác" (đang ở trang sau); When: bấm nút "Lớp 11" (lặp: gõ "lớp 11", gõ "lop 11"); Then: danh sách mới ở trang đầu.

**Dấu AI, hoàn tác, đầu khối bản nháp (v1.03, PO-118)**

- **AC-S4-85 (SC, điểm 6)** — Given: đề A do "Tạo mới với AI"; When: gõ "sửa đáp số thành 80°", nhận, rồi "Tạo mới" ra lại đúng đề A; Then: lượt giải mới chạy được thì hiện đáp số của AI và "AI soạn 100%"; lượt giải hỏng (AI giả lập) thì vẫn 80° và "AI soạn". *Ghi chú v1.05: nhánh "lượt giải hỏng" không dựng được trên màn với AI giả lập: kiểm ở tầng API.*
- **AC-S4-86 (FC, điểm 8)** — Given: nháp "Tạo mới với AI"; When: gõ "thay đề bằng: Cho hình chóp S.ABC có SA vuông góc với đáy" (lặp: "thay de bang: Cho hinh chop S.ABC co SA vuong goc voi day"), AI đề xuất đúng chữ gõ, nhận nguyên văn; Then: đầu khối "AI soạn", không có "100%". *Ghi chú v1.05: AI giả lập không dựng đề xuất từ câu "thay đề bằng: …"; cách thử trên màn đã dùng: gõ trọn đề đích kèm một yêu cầu sửa, nhận nguyên văn.*
- **AC-S4-87 (SC, điểm 10)** — Given: nháp có đáp số 60°; When: gõ "sửa đáp số thành 80°" (lặp: "sua dap so thanh 80°"), nhận, bấm hoàn tác một lần; Then: màn ghi 60°, lời giải của bản trước, "AI soạn"; chốt đề thì đề lưu đáp số 60°. *Ghi chú v1.05: AI giả lập không hiểu câu không dấu "sua dap so thanh 80°": bản không dấu kiểm với AI thật.* *v1.09 (PO-125 điểm 5): bản có dấu đã kiểm; bản không dấu giữ TBD "cần AI thật" (NỢ-SOL-S4-20).*
- **AC-S4-88 (SC, điểm 11)** — Given: bài kho `lop11-056` (trộn); When: bấm "Dùng bài"; Then: đầu khối bản nháp đúng chữ "Từ tài liệu · có bước AI bổ sung". Lặp: E1 ra "Từ tài liệu", E2 ra "AI soạn"; không có tên tài liệu và trang trên bản nháp.
- **AC-S4-89 (FC, điểm 12)** — Given: màn 390 px, phiên mới; When: gõ "bỏ lọc lớp" (lặp: "bo loc lop"); Then: câu hỏi về hình hiện đúng một lần, trong thẻ câu hỏi; không thấy "Tôi chưa nhận ra hình nào".

**Đề khác lớp đang lọc, nạp kho, đề sẵn có (v1.03, PO-118)**

- **AC-S4-90 (SC, điểm 13)** — Given: màn 390 px, đang lọc "Lớp 12"; When: "Tạo mới với AI" ra đề xếp lớp 11 (AI giả lập); Then: không mở "Xem trao đổi" vẫn thấy, dưới tiêu đề thẻ bản nháp và trên chữ đề, màu cảnh báo: "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng." Màn rộng cũng có dòng này. Chiều "xếp lớp 12, không phải lớp 11": kiểm ở tầng API (ca trong `LegoGradeIT`). (sửa v1.08, PO-124 điểm 5)
- **AC-S4-91 (SC, điểm 13)** — Given: trạng thái của AC-S4-90; When: tải lại trang; Then: dòng cảnh báo còn. Sau đó (mỗi ca làm lại từ AC-S4-90): bỏ thẻ lớp, đổi thẻ thành "Lớp 11", hoặc bỏ bản nháp thì dòng cảnh báo mất; tin trong trao đổi giữ nguyên. (sửa v1.08 theo Given mới của AC-S4-90)
- **AC-S4-92 (FC, điểm 14)** — Given: cụm dev đã nạp đủ lớp; When: chạy `make lego-import` với tệp lớp (bản sao ở thư mục tạm) chỉ còn 10 dòng; Then: lệnh báo số bài giữ lớp cũ và thoát mã 1; số báo chỉ đếm những bài ĐANG có lớp mà tệp thiếu dòng (bài chưa từng có lớp không tính); trên màn, lọc "Lớp 11" vẫn ra bài như trước. (sửa v1.05, theo PO-120 điểm 3) *Ghi chú v1.05: chạy nạp kho bằng `make lego-import` hoặc bằng jar với `--geo.lego.import=true` đều được.*
- **AC-S4-93 (FC, điểm 15)** — Given: đang mở bài kho lớp 11; When: "Tạo mới với AI" trả lại đúng chữ đề đó (AI giả lập); Then: "AI soạn", không có "100%". *Ghi chú v1.05: không dựng được trên màn với AI giả lập: kiểm ở tầng API.*
- **AC-S4-94 (SC, điểm 15)** — Given: AI tạo đề mà hình không tính được lớp từ nhãn, chữ đề đọc ra lớp 12, đang lọc "Lớp 11"; When: xem bản nháp, rồi chốt và mở bản lưu; Then: dòng cảnh báo ghi lớp 12 và bản lưu mang thẻ lớp 12 (hai nơi cùng lớp). *Ghi chú v1.05: không dựng được trên màn với AI giả lập: kiểm ở tầng API.*

**Cụm "bỏ lớp" trần và "khối 12" có hình (v1.03, PO-117)**

- **AC-S4-95 (FC, PO-117 điểm 4)** — Given: đang có thẻ "Lớp 11"; When: gõ "hình trụ, bỏ lớp"; Then: thẻ lớp mất. Làm lại từ đầu, gõ "bỏ lớp sơn trên hình trụ"; Then: thẻ "Lớp 11" còn nguyên.
- **AC-S4-96 (SC, PO-117 điểm 5)** — Given: phiên mới; When: gõ "khối 12 mặt cầu"; Then: thẻ "Lớp 12".

**Bài có hình của tài liệu mà app chưa hiện (v1.04, PO-119 điểm 1)**

Cờ "đề gốc có hình" là `has_figure` = true trong kho (597 bài, PO đếm 29/12); cần nạp lại cụm dev sau khi có phần hợp đồng của Dev BE. Dòng báo = đúng chữ "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu."

- **AC-S4-97 (SC, ca a)** — Given: `bs2-63` (lặp: `bs2-57`), đã nạp; When: mở bài; Then: thấy dòng báo ngay trên chữ đề.
- **AC-S4-98 (FC, ca b)** — Given: `lop11-056` (không có cờ "đề gốc có hình"; bài này mang cờ nghi đáp án của đề sai, dòng cảnh báo theo AC-S4-169); When: mở bài, rồi bấm "Dùng bài"; Then: không có dòng báo, cả khi mở bài lẫn trên bản nháp.
- **AC-S4-99 (SC, ca c)** — Given: `bs2-63` đang mở; When: bấm "Dùng bài" và chưa đổi chữ đề; Then: bản nháp có dòng báo ngay trên chữ đề.
- **AC-S4-100 (FC, ca d)** — Given: bản nháp của AC-S4-99; When: thầy cô sửa chữ đề (lặp: nhận một đề do AI viết lại); Then: dòng báo không còn. (suy từ "còn giữ nguyên chữ đề đó". Riêng hoàn tác về đúng chữ đề gốc, bỏ qua khác biệt khoảng trắng, thì dòng báo hiện lại: PO-120 điểm 5) (sửa v1.05, theo PO-120 điểm 5)
- **AC-S4-101 (FC, ca e)** — Given: danh sách gợi ý có `bs2-63`; When: xem thẻ của bài trong danh sách; Then: thẻ không có dòng báo.
- **AC-S4-102 (FC, ca f)** — Given: `bs2-63` (có tệp hình trong kho dữ liệu); When: mở bài, rồi bấm "Dùng bài"; Then: không có ảnh, khung ảnh hay ảnh vỡ nào của tài liệu; chỉ có dòng báo.
- **AC-S4-103 (SC, ca g)** — Given: màn 390 px, `bs2-63`; When: mở bài, rồi bấm "Dùng bài"; Then: không bấm mở thêm gì vẫn thấy dòng báo ngay trên chữ đề (không nằm trong "Trao đổi" hay phần gấp), không tràn ngang.
- **AC-S4-104 (SC, ca h)** — Given: `bs1-0` (có cờ, chưa có tệp hình, đề không nhắc "hình vẽ"); When: mở bài, rồi bấm "Dùng bài"; Then: vẫn có dòng báo ở cả hai chỗ. Áp cho mọi bài có cờ, không phân loại bài "dựa vào hình" hay "tham khảo".

**"bộ …" gõ không dấu, "loại bỏ lớp", nguồn lời giải của bản tự lưu (v1.05, PO-120)**

- **AC-S4-105 (SC, PO-120 điểm 1)** — Given: mỗi câu một phiên mới; When: gõ "bo de lop 12" (lặp: "bo cau hoi lop 11", "bo bai tap lop 12"); Then: hiểu là "bộ …" nên LỌC đúng lớp nêu trong câu: lần lượt thẻ "Lớp 12", "Lớp 11", "Lớp 12". Bản có dấu "bỏ đề lớp 12" vẫn LOẠI lớp 12 (thẻ "Lớp 11").
- **AC-S4-106 (FC, PO-120 điểm 2)** — Given: đang có thẻ "Lớp 12"; When: gõ "loại bỏ lớp 12" (lặp: "loai bo lop 12"); Then: LOẠI lớp 12, thấy thẻ "Lớp 11" (không phải chỉ bỏ lọc như "bỏ lớp 12" ở AC-S4-79).
- **AC-S4-107 (SC, PO-120 điểm 4, PO-122 CR-S4-28)** — Given: đề thầy cô tự lưu từ bài kho `lop11-056` (lời giải trộn), lời giải còn đúng của bài kho (bỏ qua khác biệt khoảng trắng); When: mở bản lưu ở "Tìm đề"; Then: đầu khối lời giải theo nguồn từng bước của bài kho: "Từ tài liệu · có bước AI bổ sung", không phải "AI soạn". (sửa v1.07)
- **AC-S4-108 (FC, PO-120 điểm 4)** — Given: như AC-S4-107 nhưng lời giải của bản lưu đã sửa; When: mở bản lưu ở "Tìm đề"; Then: đầu khối lời giải theo nguồn lời giải mới của chính bản đó ("ai" hoặc "source"), không còn "Từ tài liệu · có bước AI bổ sung". (sửa v1.07) *v1.08 (PO-124 điểm 3): đã kiểm ở tầng API, chưa kiểm trên màn (xem bảng dưới).*

**Băng cảnh báo trên bản nháp (v1.06, PO-121)**

Bản nháp ở các tiêu chí này: bấm "Dùng bài" ở "Tìm đề" (trừ AC-S4-113), đọc hai dòng đầu khối lời giải dưới "Bản nháp". Trừ khi Given nói khác: chưa đủ lượt kiểm, chưa bị báo sai.

- **AC-S4-109 (SC, PO-121 ví dụ 1)** — Given: bài kho `lop11-056` (trộn); When: bấm "Dùng bài"; Then: đầu khối "Từ tài liệu · có bước AI bổ sung", băng vàng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; không còn chữ "Lời giải của AI".
- **AC-S4-110 (SC, PO-121 ví dụ 1)** — Given: bản nháp của AC-S4-109 trên màn 390 px; When: xem khối lời giải; Then: đọc được trọn câu "Có bước AI soạn — thầy cô kiểm lại cả lời giải" (được xuống dòng).
- **AC-S4-111 (SC, PO-121 ví dụ 2)** — Given: bài kho `lop11c7-ttsv-p15-vd16` (mọi bước từ tài liệu); When: bấm "Dùng bài"; Then: đầu khối "Từ tài liệu", băng xanh "Lời giải theo đề gốc".
- **AC-S4-112 (SC, PO-121 ví dụ 3)** — Given: bài kho `thithu-2025-haugiang1-tn4` (AI); When: bấm "Dùng bài"; Then: đầu khối "AI soạn", băng vàng "Lời giải của AI — cần thầy cô kiểm lại".
- **AC-S4-113 (SC, PO-121 bảng)** — Given: FX-S10; When: xem khối lời giải; Then: đầu khối "AI soạn 100%", băng vàng "Lời giải của AI — cần thầy cô kiểm lại".
- **AC-S4-114 (FC, PO-121 ví dụ 4)** — Given: bản nháp của AC-S4-109; When: bấm "Báo sai" và gửi; Then: đầu khối giữ nguyên, băng đổi thành "Có thầy cô báo sai, cần kiểm lại".
- **AC-S4-115 (SC, PO-121 thứ tự thắng)** — Given: bản nháp trộn đã đủ lượt kiểm, chưa bị báo sai; When: xem khối lời giải; Then: đầu khối giữ nguyên, băng "Lời giải đã được N thầy cô kiểm" thay câu của bảng.
- **AC-S4-116 (FC, PO-121 thứ tự thắng)** — Given: bản nháp đã đủ lượt kiểm và bị báo sai; When: xem khối lời giải; Then: băng "Có thầy cô báo sai, cần kiểm lại", không phải "Lời giải đã được N thầy cô kiểm".
- **AC-S4-117 (FC, PO-121 ví dụ 5, đối chứng bài kho)** — Given: bài kho `lop11-056`; When: mở bài ở "Tìm đề"; Then: băng vẫn là "Có phần AI soạn … thầy cô kiểm lại các bước có biểu tượng AI" (PO-100, câu theo PO-112), không phải câu của bản nháp.

**Lớp cho mã câu hỏi cha (v1.07, PO-122 điểm 1)**

Kho có 0 câu mang 5 mã cha: bài ở các tiêu chí này là đề tạo trong app hoặc dữ liệu dựng riêng trong test. "Chỉ có mã X" = ý được xét mang đúng mã cha X, các ý khác (nếu có) nêu ở Given.

- **AC-S4-118 (SC, ví dụ 1; kiểm ở tầng API)** — Given: đề hình chóp, ý duy nhất chỉ có mã `C.GT`; When: tính lớp; Then: bài có lớp 11 (thẻ "Lớp 11").
- **AC-S4-119 (FC, ví dụ 1; kiểm ở tầng API)** — Given: bài của AC-S4-118 đã lưu; When: lọc "Lớp 11", rồi lọc "Lớp 12"; Then: lọc "Lớp 11" có bài, lọc "Lớp 12" không có bài.
- **AC-S4-120 (SC, ví dụ 2)** — Given: đề hình chóp tạo trong app, ý duy nhất "Tính bán kính mặt cầu" (chỉ `C.MC`); When: xem thẻ lớp của bài; Then: "Lớp 12 · chương trình cũ". *v1.08 (PO-124 điểm 3): đã kiểm ở tầng API, chưa kiểm trên màn (xem bảng dưới).*
- **AC-S4-121 (SC, ví dụ 2)** — Given: bài của AC-S4-120 có thêm một ý lớp 11; When: xem thẻ lớp của bài; Then: "Lớp 11, 12", không còn là bài không có lớp. *v1.08 (PO-124 điểm 3): đã kiểm ở tầng API, chưa kiểm trên màn (xem bảng dưới).*
- **AC-S4-122 (SC, ví dụ 3; kiểm ở tầng API)** — Given: đề trong Oxyz chỉ có mã `O.MP`; When: tính lớp; Then: lớp 12 (thẻ "Lớp 12").
- **AC-S4-123 (SC, ví dụ 3; kiểm ở tầng API)** — Given: đề trong Oxyz chỉ có mã `O.DT`; When: tính lớp; Then: lớp 12 (thẻ "Lớp 12").
- **AC-S4-124 (SC, ví dụ 4; kiểm ở tầng API)** — Given: đề hình trụ chỉ có mã `C.TT`; When: tính lớp; Then: "Lớp 12 · chương trình cũ" (luật khối tròn thắng lớp của mã).
- **AC-S4-125 (FC, đối chứng ví dụ 4; kiểm ở tầng API)** — Given: đề không có khối tròn, không trong Oxyz, chỉ có mã `C.TT`; When: tính lớp; Then: lớp 11.
- **AC-S4-126 (FC, luật a; kiểm ở tầng API)** — Given: `taxonomy.json` có một mã `C.*` hoặc `O.*` không có dòng trong bảng tính lớp; When: chạy ca "mọi mã của cây có trong bảng"; Then: ca đỏ, nêu mã thiếu.
- **AC-S4-127 (SC, luật b; kiểm ở tầng API)** — Given: mọi mã con của một mã cha cùng lớp, cùng chắc; When: đối chiếu dòng của cha; Then: cha có đúng lớp đó và chắc.
- **AC-S4-128 (FC, luật b; kiểm ở tầng API)** — Given: các mã con cùng lớp nhưng một con "chưa chắc" hoặc khác `sure` nhau; When: đối chiếu dòng của cha; Then: cha "chưa chắc".
- **AC-S4-129 (FC, luật c; kiểm ở tầng API)** — Given: các mã con khác lớp; When: đối chiếu dòng của cha; Then: cha có `grades` = [] (không gộp, không đoán) và có một mục nợ có tên chờ PO chốt.
- **AC-S4-130 (FC, luật d; kiểm ở tầng API)** — Given: cha đang có lớp, thêm một mã con khác lớp mà chưa xét lại dòng của cha; When: chạy ca đối chiếu cha với các con; Then: ca đỏ, nêu mã cha phải xét lại.

**Bài gốc bị gỡ khỏi kho sau "Dùng bài" (v1.07, PO-122 CR-S4-27; kiểm ở tầng API)**

Given chung: phiên đã "Dùng bài" bài kho `bs2-63` (bài có dòng báo hình), sau đó một lượt nạp kho gỡ bài này khỏi kho.

- **AC-S4-131 (SC; kiểm ở tầng API)** — Given: như trên; When: mở lại phiên; Then: đúng phiên đó mở bình thường với bản nháp đang có; không báo không tìm thấy, không mở phiên mới, không có "Không mở được phiên trước".
- **AC-S4-132 (FC; kiểm ở tầng API)** — Given: như trên; When: đọc phiên; Then: không có dòng báo hình.
- **AC-S4-133 (SC; kiểm ở tầng API)** — Given: như trên; When: gửi một tin nhắn trong phiên; Then: tin được trả lời, không lỗi không tìm thấy.
- **AC-S4-134 (SC; kiểm ở tầng API)** — Given: như trên, có một đề xuất chỉnh đề (AI giả lập); When: nhận đề xuất; Then: bản nháp đổi theo đề xuất.
- **AC-S4-135 (SC; kiểm ở tầng API)** — Given: trạng thái sau AC-S4-134; When: hoàn tác; Then: bản nháp về bản trước.

**"Dùng bài" trên bản lưu (v1.07, PO-122 CR-S4-28)**

- **AC-S4-136 (SC, PO-122 CR-S4-28)** — Given: bản lưu của AC-S4-107; When: bấm "Dùng bài"; Then: đầu khối trên bản nháp là "Từ tài liệu · có bước AI bổ sung", cùng đầu khối đã thấy khi mở bản lưu ở "Tìm đề".

**Chốt bài không có đáp số chung (v1.08, PO-124 điểm 1; BUG-S4-06)**

- **AC-S4-137 (SC)** — Given: "Dùng bài này" `bs1-0` (có lời giải, đáp số rỗng), không còn đề xuất chờ; When: xem bản nháp; Then: nút "Chốt đề" bật.
- **AC-S4-138 (SC)** — Given: bản nháp của AC-S4-137; When: bấm "Chốt đề"; Then: đề được lưu.
- **AC-S4-139 (SC)** — Given: (bản nháp không mang cờ chặn, xem AC-S4-162) bản nháp của AC-S4-137; When: xem chỗ ô đáp số; Then: màu vàng như "máy chưa kiểm", đúng chữ "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."
- **AC-S4-140 (SC)** — Given: (bản nháp không mang cờ chặn, xem AC-S4-162) vừa chốt bản nháp của AC-S4-137; When: xem màn sau khi chốt; Then: thấy "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."
- **AC-S4-141 (FC)** — Given: "Dùng bài này" `lop11-056` (có đáp số); When: xem bản nháp, rồi chốt; Then: vẫn hiện đáp số, không có câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." ở cả hai màn.
- **AC-S4-142 (FC)** — Given: "Dùng bài này" `bs1-0`, nhắn "đổi AB thành 3a" nên đang có đề xuất chờ; When: xem hàng nút; Then: không có nút "Chốt đề". (sửa v1.09, PO-126 điểm 2)
- **AC-S4-143 (FC)** — Given: bản nháp chưa có lời giải; When: xem nút; Then: "Chốt đề" mờ.
- **AC-S4-144 (SC)** — Given: bản lưu của AC-S4-138; When: mở ở "Tìm đề"; Then: mở được, có đề và lời giải, không có ô đáp số, không báo lỗi. (sửa v1.09, PO-125 điểm 4)
- **AC-S4-145 (SC)** — Given: bản lưu của AC-S4-138; When: mở từ "Kho của tôi"; Then: mở được, có đề; lời giải xem qua "Soát lời giải"; không báo lỗi. (sửa v1.09, PO-126 điểm 4)

**Nhãn đáp số của bản lưu (v1.08, PO-124 điểm 2)**

- **AC-S4-146 (SC)** — Given: "Dùng bài" `lop11-021`, chỉ đổi đáp số, chốt; When: mở bản lưu ở "Tìm đề"; Then: "Đáp số (máy chưa kiểm):" (màu vàng) cùng số mới.
- **AC-S4-147 (FC)** — Given: bản lưu của AC-S4-146; When: xem khối lời giải; Then: đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc" (không đổi vì đáp số mới).
- **AC-S4-148 (SC)** — Given: bản lưu nguyên văn của `lop11c7-ttsv-p15-vd16` (mọi bước từ tài liệu); When: mở ở "Tìm đề"; Then: ô đáp số ghi "Đáp số (máy chưa kiểm):".
- **AC-S4-149 (FC)** — Given: bản lưu đã đủ lượt kiểm; When: mở ở "Tìm đề"; Then: ô đáp số vẫn ghi "Đáp số (máy chưa kiểm):". *v1.09 (PO-126 điểm 5): đã kiểm ở tầng đơn vị, chưa kiểm trên màn.*
- **AC-S4-150 (FC, đối chứng)** — Given: chính bài kho `lop11-021`; When: mở ở "Tìm đề"; Then: nhãn đáp số như trước khi có luật này.

**Bài gốc bị gỡ rồi mới chốt (v1.08, PO-123 điểm 1; kiểm ở tầng API, ca `LegoStepSolutionIT.savedAfterBaseRemovedKeepsRecordedSource`)**

- **AC-S4-151 (SC; kiểm ở tầng API)** — Given: "Dùng bài" bài kho toàn tài liệu `lop11c7-ttsv-p15-vd16`, lượt nạp kho gỡ bài đó, rồi chốt; When: mở bản lưu; Then: đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc".
- **AC-S4-152 (SC; kiểm ở tầng API)** — Given: như trên với bài trộn `lop11-056` (bài gốc AI cũng vậy); When: mở bản lưu; Then: đầu khối "AI soạn", băng "Lời giải của AI — cần thầy cô kiểm lại".
- **AC-S4-153 (SC; kiểm ở tầng API)** — Given: bản lưu của AC-S4-151 hoặc 152; When: mở; Then: cuối khối ghi "Nguồn: Đề thầy cô đã lưu", không kèm tên tài liệu, số trang.
- **AC-S4-154 (FC; kiểm ở tầng API)** — Given: bản lưu từ bài có hình `bs2-63` bị gỡ khỏi kho trước khi chốt; When: mở bản lưu; Then: không có dòng báo hình.

**Băng, đầu khối của bản lưu ở "Tìm đề" và nguồn khi chỉ đổi đáp số (v1.08, PO-123 điểm 2, 3)**

- **AC-S4-155 (SC)** — Given: bản lưu nguyên văn của `lop11-056` (AC-S4-107); When: mở ở "Tìm đề"; Then: băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải", không có chữ "biểu tượng AI".
- **AC-S4-156 (SC)** — Given: bản lưu nguyên văn của `lop11c7-ttsv-p15-vd16`; When: mở ở "Tìm đề"; Then: đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc".
- **AC-S4-157 (SC)** — Given: bản lưu nguyên văn của `thithu-2025-haugiang1-tn4`; When: mở ở "Tìm đề"; Then: đầu khối "AI soạn", băng "Lời giải của AI — cần thầy cô kiểm lại".
- **AC-S4-158 (SC)** — Given: bản lưu của AC-S4-155; When: xem cuối khối lời giải; Then: giữ dòng "Nguồn: Đề thầy cô đã lưu".
- **AC-S4-159 (SC)** — Given: "Dùng bài" `lop11-056`, chỉ đổi đáp số ý b ở "Soạn đề", chốt (chữ lời giải không đổi); When: mở bản lưu ở "Tìm đề"; Then: đầu khối vẫn "Từ tài liệu · có bước AI bổ sung". Ca tự động `LegoStepSolutionIT.changedAnswerKeepsOriginOfItem`.

**Thẻ "AI soạn (giả lập)" (v1.08; quyết định tạm 29/12 của phiên điều phối, PO soát)**

- **AC-S4-160 (FC)** — Given: app chạy AI giả lập; When: xem bản nháp (lặp: từ bài kho `lop11-056`; "Tạo mới với AI"; đề AI đã đổi đáp số); Then: thẻ vàng "AI soạn (giả lập)" hiện khi và chỉ khi bản nháp đang là "AI soạn 100%". (sửa v1.09, PO-125 điểm 3)

**Dòng cảnh báo của cờ đi theo bài (v1.09, PO-125 điểm 1)**

- **AC-S4-161 (SC)** — Given: bài kho `oxd5-116` (cờ đề thiếu dữ kiện); When: bấm "Dùng bài này"; Then: bản nháp có dòng "Đề thiếu dữ kiện, chưa ra được đáp số", cùng kiểu cảnh báo với dòng cờ ở thẻ bài kho, gần ô đáp số. (sửa v1.10, PO-127 điểm 2)
- **AC-S4-162 (FC)** — Given: bản nháp của AC-S4-161; When: xem chỗ ô đáp số; Then: không có câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải.", và "Chốt đề" bật.
- **AC-S4-163 (SC)** — Given: bản nháp của AC-S4-161; When: bấm "Chốt đề"; Then: màn sau khi chốt vẫn có dòng "Đề thiếu dữ kiện, chưa ra được đáp số" và không có câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."
- **AC-S4-164 (SC)** — Given: bài kho `l11d4-108`; When: "Dùng bài này", rồi chốt; Then: ở cả bản nháp và màn sau chốt có "Đề tự mâu thuẫn" cùng câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."
- **AC-S4-165 (SC)** — Given: bài kho `bs2-118`; When: "Dùng bài này", rồi chốt; Then: ở cả hai màn có "Đề có thể có nhiều đáp án".
- **AC-S4-166 (SC)** — Given: bài kho `bs2-17` (cờ nghi đáp án của đề sai); When: "Dùng bài này", rồi chốt; Then: ở cả hai màn có "Nghi đáp án của đề sai".
- **AC-S4-167 (SC)** — Given: bài kho `bs2-74` (cờ phụ thuộc làm tròn); When: "Dùng bài này", rồi chốt; Then: ở cả hai màn có "Đáp án tuỳ cách làm tròn".
- **AC-S4-168 (SC)** — Given: bài kho `lop11-056` (cờ nghi đáp án của đề sai, có đáp án in); When: "Dùng bài này"; Then: bản nháp có dòng "Đáp án in trong tài liệu: …" và các dòng cảnh báo của CỜ giống hệt bài kho đang hiện; dòng nguồn AI ở bản nháp khác chữ với thẻ kho là đúng thiết kế hiện tại (PO-121, nợ NỢ-SOL-S4-06). (sửa v1.10, PO-127 điểm 3)
- **AC-S4-169 (SC)** — Given: bản nháp của AC-S4-168; When: bấm "Chốt đề"; Then: màn sau khi chốt vẫn có dòng "Đáp án in trong tài liệu: …".
- **AC-S4-170 (FC)** — Given: "Dùng bài này" `bs2-118`; When: sửa chữ đề (nhắn thêm một ý, "Nhận"); Then: dòng "Đề có thể có nhiều đáp án" không còn.
- **AC-S4-171 (FC, đối chứng)** — Given: bài không cờ `lop11c7-ttsv-p15-vd16` (lặp: `l11d3-109`, `bs2-63`); When: "Dùng bài này", rồi chốt; Then: không có dòng cảnh báo cờ nào ở cả hai màn.

**Chốt lại mà đáp số, lời giải khác bản đã lưu (v1.09, PO-125 điểm 2, PO-126 điểm 1; BUG-S4-12)**

Câu báo dùng ở AC-S4-172…174: "Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở "Tìm đề" vẫn giữ đáp số và lời giải cũ; dòng "Đề ghi" ở "Soát lời giải" có thể đã đổi, thầy cô kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt."

- **AC-S4-172 (FC)** — Given: bản lưu từ `lop11-021`, mở ở "Tìm đề", "Dùng bài", chỉ đổi đáp số và "Nhận"; When: bấm "Chốt đề"; Then: thấy đúng câu báo trên.
- **AC-S4-173 (FC; kiểm ở tầng API)** — Given: bản nháp mở từ bản lưu của mình, chỉ chữ lời giải khác; When: chốt; Then: bị từ chối với đúng câu báo trên.
- **AC-S4-174 (FC; kiểm ở tầng API)** — Given: đã chốt, rồi trong cùng phiên đổi đáp số; When: chốt lần hai; Then: bị từ chối với đúng câu báo trên.
- **AC-S4-175 (FC)** — Given: vừa thấy câu báo ở AC-S4-172; When: xem màn; Then: bản nháp giữ nguyên (số mới còn đó), không sang màn "đã chốt".
- **AC-S4-176 (FC)** — Given: sau AC-S4-172; When: mở lại bản lưu ở "Tìm đề"; Then: vẫn số cũ.
- **AC-S4-177 (SC)** — Given: "Dùng bài" bản lưu của mình, không đổi gì; When: bấm "Chốt đề"; Then: chốt như hiện nay, không có câu báo "Chưa lưu thay đổi".
- **AC-S4-178 (FC)** — Given: đã có bản lưu của `lop11-056`; When: "Dùng bài này" bài kho đó rồi "Chốt đề"; Then: thấy "Đề này đã lưu rồi nên không lưu thêm."

**Câu hỏi trong trao đổi và nhãn đáp số của bản nháp (v1.09, PO-125 điểm 6)**

- **AC-S4-179 (SC, NG-12)** — Given: phiên mới; When: gõ "hình chóp" và máy chỉ hỏi lại; Then: câu hỏi hiện ở cả bong bóng và thẻ câu hỏi.
- **AC-S4-180 (FC, NG-13)** — Given: hai lượt liền có câu báo và cùng câu hỏi (ví dụ "lớp 11 và 12" hai lượt); When: xem bong bóng lượt đầu; Then: còn nguyên chữ kể cả câu hỏi; chỉ bong bóng trả lời cuối cùng được cắt câu hỏi.
- **AC-S4-181 (SC, NG-14)** — Given: bản lưu từ `lop11-021` đã đổi đáp số; When: "Dùng bài" bản lưu đó; Then: bản nháp ghi "Đáp số (máy chưa kiểm):".
- **AC-S4-182 (SC, NG-14)** — Given: bản nháp của AC-S4-181, không đổi gì; When: chốt; Then: màn sau chốt ghi "Đáp số (máy chưa kiểm):".
- **AC-S4-183 (SC, NG-14)** — Given: đề "Tạo mới với AI" đã đổi đáp số, máy chưa kiểm số mới; When: xem bản nháp; Then: ghi "Đáp số (máy chưa kiểm):".

### Tiêu chí chưa kiểm trên màn, đã kiểm bằng ca tự động (v1.09; PO-124 điểm 3, PO-119 điểm 5)

Lượt kiểm cuối của phiên điều phối (29/12, 08:05–08:12, commit a316a9f, AI giả lập) chạy trọn bộ kiểm máy chủ: 436 ca đơn vị (1 bỏ qua) + 460 ca tích hợp, 0 lỗi; 22 / 22 ca nêu tên trong bảng đều xanh (đếm từ tệp kết quả XML).

Điều kiện của PO: các ca nêu tên phải chạy xanh ở lượt kiểm cuối; trạng thái giữ TBD; ca nào đỏ hoặc không có thì mở lại.

| Tiêu chí | Vì sao không dựng được trên màn | Tên ca tự động |
|---|---|---|
| AC-S4-21 | kho thật không có bài `grades` = [] | `LegoGradeIT.noGradeExcludedAndFallbackFiltered` |
| AC-S4-68 | AI giả lập chỉ có đề đáy cân / đáy vuông (đều lớp 11) | `LegoGradeIT.noWarningWhenMadeGradeCoversFilterOrIsUnknown`. Giới hạn PO nhận: nhánh "không tính được lớp" chỉ dựng bằng bài kho lớp rỗng, chưa dựng đường máy tự tính ra rỗng; chữ trên màn chưa kiểm |
| AC-S4-71 | không có dữ liệu cũ trong CSDL thử (mỗi lượt đặt lại) | `LegoGradeIT.oldSavedCopyShowsCatalogGradeInSuggestions` |
| AC-S4-72 | không dựng được kho 0 bài lớp 11 nhưng có bài tự lưu | `LegoGradeIT.gradeOptionsCountOwn` |
| AC-S4-85 (nhánh "lượt giải hỏng") | không có lệnh làm hỏng riêng lượt giải của "Tạo mới" | `LegoGradeIT.changedAnswerNeverComposedAgain` |
| AC-S4-87 (chỉ câu có dấu; bản không dấu: NỢ-SOL-S4-20, không có ca) | AI giả lập chỉ đọc câu có dấu | `LegoGradeIT.undoOnceRestoresSolutionAndSavedAnswer` |
| AC-S4-93 | AI giả lập không trả được đúng chữ đề một bài kho | `LegoGradeIT.sameAsOpenCatalogItemIsNotComposed` |
| AC-S4-94 | AI giả lập không ra được đề đọc ra lớp 12 | `LegoGradeIT.gradeReadFromStatement` |
| AC-S4-108 | nút "Sửa lời giải" mờ ("Sắp có") | `LegoStepSolutionIT.differentSavedSolutionHasOwnOrigin` |
| AC-S4-120 | AI giả lập không ra được đề một ý chỉ có `C.MC` | `LegoGradeSaidTest.bareParentCodes` |
| AC-S4-121 | phụ thuộc bài của AC-S4-120 | `LegoGradeSaidTest.bareParentBesideElevenPart` |
| AC-S4-67, 90 (chiều "xếp lớp 12, không phải lớp 11") | AI giả lập không dựng được đề lớp 12 | `LegoGradeIT.gradeReadFromStatement` |
| AC-S4-131…135 | không gỡ được bài khỏi kho khi đang bấm | `LegoFigureIT.removedBaseKeepsSession` |
| AC-S4-149 | chỉ chủ nhân kiểm được, dừng ở 1/3 | `logic.test.ts` "PO-124 điểm 2: đáp số của bản lưu gv- luôn là \"máy chưa kiểm\"; bài kho giữ nguyên" |
| AC-S4-151…154 | không gỡ được bài khỏi kho khi đang bấm | `LegoStepSolutionIT.savedAfterBaseRemovedKeepsRecordedSource` |
| AC-S4-173 | nút "Sửa lời giải" mờ ("Sắp có") | `LegoStepSolutionIT.changedSolutionOnOwnSavedIsNotSilentlyDropped` |
| AC-S4-174 | chốt lần hai trong cùng phiên kiểm qua API | `LegoStepSolutionIT.changedAnswerAfterSaveInSameSessionIsRefused` |

Ca tự động đi kèm các tiêu chí còn lại của lô (bấm được trên màn; kết quả ở bảng lượt 4):

| Tiêu chí | Tên ca tự động |
|---|---|
| AC-S4-137…143 (chốt bài không đáp số, đáp số dài) | `LegoStepSolutionIT.blankAnswerCanBeSaved`, `blankAnswerWithPendingProposalIsRefused`, `longAnswerSurvives` |
| AC-S4-159 | `LegoStepSolutionIT.changedAnswerKeepsOriginOfItem` |
| AC-S4-161…171 | `LegoStepSolutionIT.draftCarriesItemWarnings` |
| AC-S4-172, 175, 176 | `LegoStepSolutionIT.changedAnswerOnOwnSavedIsNotSilentlyDropped`; câu giữ nguyên trên màn: `logic.test.ts` "BUG-S4-12: câu 409 của \"Chốt đề\" giữ nguyên văn, không nút \"Thử lại\"" |
| AC-S4-180 | `logic.test.ts` "NG-13 (PO-125 điểm 6): chỉ cắt câu hỏi ở bong bóng trả lời cuối, bong bóng cũ nguyên chữ" |
| AC-S4-181, 182 | `LegoStepSolutionIT.draftFromOwnSavedIsUnchecked` |
| AC-S4-183 | `LegoGradeIT.typedAnswerOnComposedDraftIsUnchecked` |
| NỢ-SOL-S4-22 | `LegoStepSolutionIT.otherSessionOverwritesStatedAnswerDebt`: ca này GHI LẠI hành vi đang nợ, KHÔNG khẳng định đó là hành vi đúng |

### Kết quả lượt bấm 4 theo tiêu chí (v1.10; bản cuối d7d9587)

J-xx: `TEST-SOL-S4.md` v1.04 mục J. L4-xx: `TEST-SOL-S4-SO-CHUOI.md` v1.02 mục "Lượt 4".

| Tiêu chí | Mục của lượt 4 | Kết quả |
|---|---|---|
| AC-S4-64 | L4-12 | Đạt |
| AC-S4-65 | L4-13 | Đạt |
| AC-S4-142 | J-13 | Đạt |
| AC-S4-144 | J-14 | Đạt |
| AC-S4-145 | J-15 | Đạt |
| AC-S4-160 | J-12 | Đạt |
| AC-S4-161 | L4-01 | Lỗi theo câu cũ, PO-127 nhận, câu đã sửa |
| AC-S4-162 | L4-02 | Đạt |
| AC-S4-163 | L4-03 | Đạt |
| AC-S4-164 | L4-04 | Đạt |
| AC-S4-165 | L4-05 | Đạt |
| AC-S4-166 | L4-06 | Đạt |
| AC-S4-167 | L4-07 | Đạt |
| AC-S4-168 | L4-08 | Đạt |
| AC-S4-169 | L4-09 | Đạt |
| AC-S4-170 | L4-10 | Đạt |
| AC-S4-171 | L4-11 | Đạt |
| AC-S4-172 | J-03 | Đạt |
| AC-S4-175 | J-04 | Đạt |
| AC-S4-176 | J-05 | Đạt |
| AC-S4-177 | J-08 | Đạt |
| AC-S4-178 | J-09 | Đạt |
| AC-S4-179 | L4-14 | Đạt |
| AC-S4-180 | L4-15 | Đạt |
| AC-S4-181 | J-01 | Đạt |
| AC-S4-182 | J-02 | Đạt |
| AC-S4-183 | J-11 | Đạt |

### Những điều phải nói khi demo (v1.10, chép từ PO-127)

**Những điều phải nói khi demo (PO-125, 126, 127):** (1) bản lưu mở ở "Tìm đề" chưa mang dòng cờ; (2) chưa ghi đè được bản lưu, muốn lưu bản mới thì đổi chữ đề; (3) "Đề ghi" ở "Soát lời giải" có thể đổi theo số chưa lưu, và xin lại đúng số đó có thể bị "Tôi chưa rõ ý"; đổi đáp số ở "Chỉnh nháp" không sang "Soạn đề" (NỢ-SOL-S4-02); (4) "Kho của tôi" và "Soát lời giải" còn gắn "AI soạn" cho bản từ tài liệu, công thức có thể hiện thô; (5) tìm bài bằng tên hình, đại lượng và thẻ, đừng gõ nguyên đề; (6) mới thử với AI giả lập.

### Hạn chế đã biết và nợ (v1.10)

Các dòng dưới đây: QC / Tester ghi nhận, **không mở lỗi**.

| Mã | Thao tác | Thấy gì | Ghi chú |
|---|---|---|---|
| NỢ-SOL-S4-01 (PO-118 điểm 8) | gõ chữ đề ở màn "Chỉnh nháp", hoặc đề từ ảnh đã bỏ, rồi AI đề xuất đúng chữ đó và nhận | có thể vẫn hiện "AI soạn 100%" (chữ này chưa vào phép so) | nợ, không mở lỗi |
| NỢ-SOL-S4-02 (PO-118 điểm 9, PO-119 điểm 2; BUG-S4-02 = CR-S4-26) · **High, việc đầu của đợt kế; làm cùng NỢ-SOL-S4-22** | mở nháp AI ở "Chỉnh nháp" (hay "Soát lời giải"), đổi đáp số và nhận, về "Soạn đề" | "Soạn đề" vẫn hiện đáp số cũ và "AI soạn 100%", chốt theo đáp số cũ: thay đổi đã nhận không vào đề chốt. Đã tái hiện trên màn (đường "Chỉnh nháp") | nợ, không sửa trong giai đoạn 4, không mở lỗi mới; nêu rõ trong danh sách hạn chế khi demo |
| NỢ-SOL-S4-03 (PO-119 điểm 1) | mở bài có cờ "đề gốc có hình" | chỉ có dòng báo, không thấy hình của tài liệu | chờ Harry trả lời "Cho hiện / Chưa"; mặc định chưa hiện, giữ dòng báo |
| NỢ-SOL-S4-04 (PO-119 điểm 1) | thầy cô tự lưu một bản từ bài có hình, rồi mở bản lưu | bản lưu chưa mang dòng báo | nợ, không mở lỗi |
| NỢ-SOL-S4-05 (nợ dữ liệu; Delivery Lead rà bằng script 29/12 03:36) | mở bài có đề nhắc tới hình nhưng chưa mang cờ `has_figure` (24 bài; 1 bài viết "như hình vẽ": `lop11c7-kda-p56-dng6c10`) | không có dòng báo | BA soát tay ở đợt kế; chưa mở lỗi. Gộp NG-11 (PO-122), soát thêm 7 mã bài: `lop11c7-tt-p13-c20`, `lop11c7-tt-p14-c22`, `lop11c7-tt-p96-c7`, `lop11c7-kda-p56-dng6c10`, `thithu-2025-lqdbinhdinh2-p5-phan1cau7`, `thithu-2025-lqdbinhdinh2-p6-phan1cau12`, `official-2021-tn21-101-tn36` |
| NỢ-SOL-S4-06 (PO-121 điểm 3) · **High**, PIC PO xếp vào đợt kế | "Dùng bài" một bài kho trộn, xem lời giải trên bản nháp | lời giải dạng chữ liền, chưa có icon AI ở từng bước, không biết bước nào của AI; muốn xem icon từng bước thì mở bài gốc ở "Tìm đề" | nợ, không làm đợt này, không mở lỗi. Gồm cả bản lưu `gv-…` mở ở "Tìm đề" (PO-123 điểm 3) |
| NỢ-SOL-S4-07 (CR-S4-29) · Low | phiên dài (khoảng 50 lượt), sau khi bấm nút lớp | "bài khác" đứng ở trang 1; mở phiên mới là hết | Dev BE, đợt kế |
| NỢ-SOL-S4-08 (CR-S4-30) · Low | gõ lại điều kiện đang có | danh sách về trang 1; bấm "bài khác" để xem tiếp | Dev BE, đợt kế |
| NỢ-SOL-S4-09 (CR-S4-31) · Medium | bấm tạo hai lần và AI trả nguyên chữ bài kho cả hai lần | lần hai ghi nhầm "AI soạn 100%" (nói quá phần AI, cảnh báo vẫn còn) | Dev BE, đợt kế (làm đầu đợt) |
| NỢ-SOL-S4-10 (CR-S4-32) · Medium | hai thẻ trình duyệt cùng hoàn tác / nhận một lúc trên một nháp | đáp số trong lời giải có thể lệch đáp số ở màn và bản chốt; một người dùng một thẻ không gặp | Dev BE, đợt kế (làm đầu đợt) |
| NỢ-SOL-S4-11 (NG-7) · Low | gõ vài câu loại lớp ngoài danh sách PO-118 | bị hiểu ngược; thẻ lớp hiện trên màn, thầy cô bấm sửa | PO thêm cụm khi gặp thật |
| NỢ-SOL-S4-12 (NG-8) · Low | gõ không dấu "khoi non tru cau lop 12" | ra thẻ "Lớp 11"; bấm thẻ đổi lại | Dev BE, đợt kế |
| NỢ-SOL-S4-13 (NG-9) · Medium | AI thật viết lại đề thầy cô dán (thêm dấu, `$`) | đề đó ghi "AI soạn 100%"; chưa chứng minh xảy ra | Người bấm thử thử với AI thật khi có; làm đầu đợt kế |
| NỢ-SOL-S4-14 (NG-10 b) · Low | phiên mở từ bài trộn trước bản này | ghi "AI soạn" tới khi "Dùng bài" lại | Không ai làm thêm |
| NỢ-SOL-S4-15 (PO-123 điểm 2) · Low | thầy cô đổi đáp số, chữ lời giải không đổi | chưa có lời nhắc khi đáp số mới lệch kết quả cuối trong lời giải | Không ai phải sửa mã đợt này |
| NỢ-SOL-S4-16 (NX-06) · Low | xem khối lời giải ở 390 px | công thức dài phải vuốt ngang, không có dấu hiệu còn cuộn (cả khối cuộn chung) | Dev FE, đợt kế |
| NỢ-SOL-S4-17 (NX-08) · Medium | tìm bài không có nhãn hình (ví dụ `bs2-63`) | không thấy bài đó trong "Bài gợi ý". Lượt 3: `bs2-57` không có nhãn hình nên chọn thẻ không lên, gõ nguyên đề thì lên | BA đếm và đề nghị nhãn, đợt kế |
| NỢ-SOL-S4-18 (PO-125 điểm 1) · Medium | mở bản lưu `gv-…` ở "Tìm đề" | bản lưu chưa mang dòng cờ | đợt kế (PO chưa nêu người) |
| NỢ-SOL-S4-19 (PO-125 điểm 2) · Medium | đổi đáp số hay lời giải của đề đã có bản lưu rồi chốt | không ghi đè được, chỉ có câu báo; ghi đè bản lưu (phương án A) phải quyết cùng lúc lượt "đã kiểm" và nhãn nguồn | đợt kế (PO chưa nêu người) |
| NỢ-SOL-S4-20 (PO-125 điểm 5) · Low | gõ không dấu "sua dap so thanh 80°" | chưa biết với AI thật; bản có dấu đã đúng | người bấm thử, cùng lượt AI thật đầu tiên |
| NỢ-SOL-S4-21 (PO-125 điểm 7, mở rộng ở PO-126 điểm 6) · Medium | gõ nguyên chữ đề của bài kho hay bản lưu | không phải đường tìm bài tin được (`bs2-57` ở kho, bản lưu `bs2-60`); tìm bằng tên hình, đại lượng cần hỏi và thẻ. Nêu khi demo | BA ghi và đếm; Dev BE đợt kế |
| NỢ-SOL-S4-22 (PO-126 điểm 1; BUG-S4-13; PO-127 điểm 1: BUG-S4-16) · **High** | "Dùng bài" lại rồi đổi đáp số và nhận | "Đề ghi" của bản lưu cũ ở "Soát lời giải" đổi theo, kể cả khi app báo không lưu; đường bài kho vẫn chỉ báo "Đề này đã lưu rồi nên không lưu thêm."; "Tìm đề" giữ số cũ. Lượt 4: J-06 "Đề ghi" ghi 70° (số bị từ chối) trong khi "Tìm đề" là 80°; J-10 và BUG-S4-16: xin đúng số "đề ghi" ngầm thì nhận "Tôi chưa rõ ý. …", không có đề xuất, xin số khác thì được. Theo PO-127: sau khi đã đổi đáp số một lần (kể cả lần bị từ chối lưu), "Dùng bài" lại rồi xin đúng số đó thì nhận "Tôi chưa rõ ý. …", không có đề xuất; bản nháp có thể ghi số khác hoặc không ghi số. Đường vòng: đổi chữ đề rồi chốt, hoặc mở việc khác; xin một số khác thì được nhưng không ra đúng số muốn. Nêu khi demo | BA ghi BUG-S4-16 vào NỢ-SOL-S4-22. Đợt kế: Dev BE sửa gốc (sổ riêng cho bản nháp), so với số đang hiện; xét lại câu "Tôi chưa rõ ý…" khi số xin trùng số đang hiện. Đợt này không đổi câu. Làm cùng NỢ-SOL-S4-02, việc đầu đợt |
| NỢ-SOL-S4-23 (PO-126 điểm 4; NX-09) · **High** | xem cùng một bản lưu ở "Tìm đề" và ở "Kho của tôi" / "Soát lời giải" | bản lấy từ tài liệu vẫn mang "AI soạn" ở hai màn thư viện; không có câu "Bài không có đáp số chung …"; muốn biết nguồn thì mở ở "Tìm đề". Nêu khi demo | đợt kế, cùng nợ cảnh báo của PO-109 |
| NỢ-SOL-S4-24 (PO-127 điểm 4; NX-10) · Low | xem "Soát lời giải" của bản lưu (ví dụ `lop11-021`) | dòng "AI giải" có thể hiện mã công thức thô; đáp số có thể lẫn dấu `$` | đợt kế: Dev FE (hiển thị) và Dev BE (dấu `$`), thử lại với AI thật |
| NỢ-SOL-S4-25 (PO-127 điểm 6; NX-13) · Low | mở phiên bằng người dùng không có trong CSDL | "Hệ thống gặp lỗi, vui lòng thử lại sau." (mở phiên trả 500) | Dev BE, đợt kế: kiểm ca người dùng bị xoá |
| Hạn chế kỹ thuật | `app/web/src/features/s2e4/lego/ItemPanel.tsx` 505 dòng | vượt trần 500 dòng của dự án; người dùng không thấy gì | tách tệp ở đợt kế |
| Ghi chú kỹ thuật (NỢ-SOL-S4-22) | ca màn `lego-sol.ui.spec.ts` "PO-125 điểm 2, 6" lấy mã bản lưu bằng hành vi của khoản nợ này | người dùng không thấy gì | khi trả nợ phải sửa ca |
| Ghi nhận NX-11 (PO-127 điểm 5; không phải lỗi, không phải nợ) | phiên không có nhãn lọc (chỉ tới được bằng lối tắt của script), đổi đề rồi chốt | "Thầy cô chọn hình trước khi chốt đề" mà không có chỗ chọn; đường thầy cô lưu được | không ai; thấy đường thầy cô dẫn tới thì mở lỗi |
| Hạn chế PO-119 điểm 4 | đang lọc "Lớp 11" còn 0 bài, bấm "Bỏ lọc lớp" | tin cũ "Chưa có bài lớp 11 …" vẫn nằm trong phần trao đổi (danh sách đã có bài, thẻ lớp đã mất) | nhận như vậy, không mở lỗi |
| Hạn chế PO-118 điểm 7 | đề A, nhận nguyên văn đề B, đổi đáp số, hoàn tác hai lần | đề A ghi "AI soạn" (sai về phía an toàn) | chấp nhận, không mở lỗi |
| Hạn chế PO-117 điểm 6 | phiên mới gõ "lớp 10" rồi tải lại trang (cả "lớp 11 và 12", "bỏ lọc lớp") | câu trả lời còn trong ô trao đổi; thẻ "Tôi chưa nhận ra hình nào" có thể hiện lại; gõ "hình chóp" tìm bài như thường | chấp nhận, không mở lỗi |
| Ngoại lệ PO-118 điểm 3 | gõ "tru lop 12" đứng đầu câu (ý là "trụ") | hiểu là "trừ lớp 12", thẻ "Lớp 11" hiện trên màn, bấm bỏ được | chấp nhận, không mở lỗi |

**Bước triển khai bắt buộc (NG-10 a, PO-122; không phải nợ; người triển khai):** sau khi chạy migration V894 phải nạp lại kho và kiểm `itemsWithFigure` = 597. Quên nạp thì không bài nào có dòng báo hình mà không có lỗi nào.

### Chỗ trống đã được PO chốt (v1.02)

| # | Chỗ | Quyết định |
|---|---|---|
| S4-Q1 | `bs2-75`: tài liệu in 8, AI và QC tính 24 | giữ 8 kèm cảnh báo (PO-114 mục 3, TẠM; PO-115, PO-116 không đổi). Còn thẻ chờ Harry, mặc định giữ 8 |
| S4-Q2 | 0 bài khi lọc lớp ở bài toạ độ Oxyz | hai nút (PO-115 điểm 1): AC-S4-46 |
| S4-Q3 | cờ `aiComposed` khi hoàn tác | theo bản đang hiện (PO-115 điểm 2): AC-S4-47…49 |

### Ngoài phạm vi (PO để sau)

- Lọc lớp và thẻ lớp ở "Kho của tôi", "Soát lời giải", màn học sinh; chọn nhiều lớp cùng lúc; thầy cô tự sửa lớp; lớp 10.
- Dấu "AI soạn 100%" ở thẻ gợi ý, hai màn thư viện, màn học sinh.
- Icon nguồn ở bản nháp (NỢ-SOL-S4-06, PO-121), đề đã chốt, hai màn thư viện, màn học sinh.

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
| v1.10 | 2026-12-29 | Theo PO-127 và lượt bấm 4: sửa BR-S4-21, AC-S4-161, 168, ghi chú AC-S4-68, 71; điền hai ca mới vào bảng kiểm tầng dưới; cập nhật NỢ-SOL-S4-22, thêm NỢ-SOL-S4-24, 25, ghi nhận NX-11; thêm bảng kết quả lượt 4 và mục phải nói khi demo. S4 giữ 183 tiêu chí (K-GEOSOL175) | (BA) Celine |
| v1.09 | 2026-12-29 | Bản chốt giai đoạn 4 theo PO-125, PO-126: thêm BR-S4-21, 22, AC-S4-161…183; sửa BR-S4-14, 19, AC-S4-64, 65, 87, 98, 139, 140, 142, 144, 145, 149, 160; điền tên ca tự động vào bảng kiểm tầng dưới (68, 71 chưa có ca đủ); thêm NỢ-SOL-S4-18…23; kết quả lượt bấm 3. S4 có 183 tiêu chí (K-GEOSOL169) | (BA) Celine |
| v1.08 | 2026-12-29 | S4 theo PO-123, PO-124: thêm BR-S4-19, 20, AC-S4-137…160, bảng "đã kiểm ở tầng API"; sửa BR-S4-14, AC-S4-64, 65, 67, 90, 91; ghi chú AC-S4-87, 108, 120, 121; thêm NỢ-SOL-S4-15…17, bổ sung NỢ-SOL-S4-06; ghi kết quả lượt bấm lần 2. NX-07 rà không có câu nào phải sửa. S4 có 160 tiêu chí (K-GEOSOL158) | (BA) Celine |
| v1.07 | 2026-12-29 | S4 theo PO-122: thêm BR-S4-18, AC-S4-118…136 (lớp mã cha, CR-S4-27, 28); sửa AC-S4-107, 108; thêm NỢ-SOL-S4-07…14, gộp NG-11 vào NỢ-SOL-S4-05, bước triển khai bắt buộc V894, ghi chú "Báo sai" gộp theo đề + lời giải. S4 có 136 tiêu chí (K-GEOSOL148) | (BA) Celine |
| v1.06 | 2026-12-29 | S4 theo PO-121: thêm BR-S4-17, AC-S4-109…117 (băng cảnh báo trên bản nháp); ghi chú PO-121 ở BR-S4-12; thêm NỢ-SOL-S4-06. S4 có 117 tiêu chí (K-GEOSOL144) | (BA) Celine |
| v1.05 | 2026-12-29 | S4 theo PO-120: sửa AC-S4-92, 100 và BR-S4-09, 15; dẫn ngoại lệ ở AC-S4-59; thêm AC-S4-105…108; viết rõ AC-S4-83; ghi chú cách dựng ca từ lượt thử lại ở AC-S4-85, 86, 87, 92, 93, 94. S4 có 108 tiêu chí (K-GEOSOL141) | (BA) Celine |
| v1.04 | 2026-12-29 | S4 theo PO-119: thêm BR-S4-16, AC-S4-97…104 (dòng báo bài có hình); sửa AC-S4-44; ghi chú "chưa kiểm trên màn" ở AC-S4-21, 68, 71, 72; nợ NỢ-SOL-S4-02 lên High, thêm NỢ-SOL-S4-03, 04, 05 và hạn chế PO-119 điểm 4. S4 có 104 tiêu chí (K-GEOSOL136) | (BA) Celine |
| v1.03 | 2026-12-29 | S4 theo PO-117, PO-118: sửa AC-S4-12, 13, 15, 32…34, 47…50, 58, 59, 62, 64…68 và BR-S4-02, 04…07, 09, 10; thêm AC-S4-77…96, BR-S4-14, 15, bảng "Hạn chế đã biết và nợ" (K-GEOSOL134) | (BA) Celine |
| v1.02 | 2026-12-29 | S4 theo PO-115, PO-116: sửa AC-S4-10, 17, 18, 24, 33, 34, 41, 44; thêm AC-S4-46…76, BR-S4-09…13, mẫu E12…E18; sửa AC-SOL-S2-02, 03 và mẫu D4…D7 theo PO-107 và kho hiện tại; thêm FX-S11 (K-GEOSOL125) | (BA) Celine |
| v1.01 | 2026-12-29 | S1 sửa theo PO-112 (icon thay chữ ở bước và kết quả, chú giải, câu băng PO-100) và PO-111; thêm SOL-S4 (lọc lớp, thẻ lớp, "AI soạn 100%", icon nguồn, đáp án in) với AC-S4-01…45 (K-GEOSOL120) | (BA) Celine |
| v1.00 | 2026-12-28 | Tạo: SOL-S1, S2, S3 Dev-Ready, hợp đồng dữ liệu, tách việc | (BA) Kane |
