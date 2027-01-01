# Kết quả E2E đề thi bản 1: trọn vòng từ mỗi kho
Phiên bản: v1.00 · 2027-01-02 · (Tester) Anna · thẻ K-GEOEX106

Bản được thử: commit `2ed7e237`, bản chép sạch, máy chủ Java + web bản build, hồ sơ `dev,e2e`, cụm PostgreSQL 55589 và Redis 6649 riêng, seed vàng, kho thư viện nạp lại. Không gọi AI thật, không nạp khoá.

## 1. Kết luận
Vòng chạy trọn từ cả hai kho, trên Chromium 390 px, máy tính 1280 px và WebKit iPhone. Có 1 lỗi hiển thị mức Trung bình (L-01), không chặn vòng.

## 2. Bảng bước × kho × thiết bị
Ảnh nằm ở `/Users/harry/.claude/jobs/74cc88b7/tmp/anna106-shots/` (không vào git). Tên đầy đủ: `vong-<dự án>-<kho>-NN-<tên>.png`; dự án = `ui-chromium` hoặc `ui-iphone`, kho = `ngan-hang` hoặc `thu-vien`. Cột ảnh chỉ ghi phần `<tên>`.
"C" = Chromium (em A 390 px, em B 1280 px, em C 390 px, thầy cô 1280 px). "I" = WebKit iPhone 13, 390 px (ba em; thầy cô 1280 px trên WebKit).

| # | Bước | Ngân hàng C | Ngân hàng I | Thư viện C | Thư viện I | Mã / số đo | Ảnh |
|---|---|---|---|---|---|---|---|
| 1a | Chọn câu (ngân hàng: lắp đề theo ma trận TN-764; thư viện: chọn 2 trắc nghiệm, 1 đúng / sai, 1 trả lời ngắn vào giỏ) | Pass | Pass | Pass | Pass | đề 22 câu / 4 câu, tổng 10 | `gio` |
| 1b | Cảnh báo câu đáp án AI; duyệt khi chưa kiểm bị chặn | không áp dụng (đề máy sinh) | không áp dụng | Pass | Pass | "Còn 2 câu AI chưa kiểm" | `duyet-de`, `bi-chan` |
| 1c | Cảnh báo câu cần hình / tự luận | Pass (mục 3) | không chạy | Pass (mục 3) | Pass (mục 3) | máy chủ từ chối giao 409 | mục 3 |
| 1d | Đánh dấu đã kiểm, duyệt | Pass | Pass | Pass | Pass | | `da-duyet` |
| 2 | Giao cho lớp: giờ mở, hạn nộp, 15 phút, giờ công bố hiện trên màn | Pass | Pass | Pass | Pass | 201; "công bố = hạn nộp + 2 phút" | `giao-bai` |
| 3a | Danh sách bài, bắt đầu, làm đủ ba loại câu | Pass | Pass | Pass | Pass | | `hs-a-danh-sach`, `hs-a-tn4`, `hs-a-dung-sai`, `hs-a-tra-loi-ngan` (và `hs-b-*`) |
| 3b | Tự lưu, tải lại trang vẫn còn đủ | Pass | Pass | Pass | Pass | "0 câu chưa làm" | `hs-a-sau-tai-lai` |
| 3c | Nộp | Pass | Pass | Pass | Pass | 200 | `hs-a-da-nop`, `hs-b-da-nop` |
| 3d | Em C để hết giờ (lùi giờ 1000 giây bằng móc e2e) | Pass | Pass | Pass | Pass | tự nộp, không còn ô nhập | `hs-c-het-gio` |
| 4 | Đang làm: 10 đường AI / lời giải / hỏi đáp bị khoá; đường kết quả cũng khoá | Pass | Pass | Pass | Pass | 10/10 trả 409 `QUIZ_OPEN`; result 409. Sau khi nộp: 400 / 404 / 405 / 200, không còn 409 | (mã, không ảnh) |
| 5a | Máy chấm khi nộp, đối chiếu tính tay | Pass | Pass | Pass | Pass | bảng dưới | `gv-truoc-cham` |
| 5b | Thầy cô chốt Đúng, đổi Sai, đổi lại Đúng; tổng tính lại | Pass | Pass | Pass | Pass | 200; ngân hàng 2 → 2,5; thư viện 1,5 → 3,5 | `gv-hop-cham` |
| 6a | Trước công bố em không xem được | Pass | Pass | Pass | Pass | 409 `NOT_RELEASED`, màn không có điểm | `hs-a-da-nop` |
| 6b | Sau công bố em và thầy cô xem được | Pass | Pass | Pass | Pass | 200 | `hs-a-ket-qua`, `hs-b-ket-qua`, `hs-c-ket-qua`, `gv-ket-qua` |

Điểm máy chấm so tính tay (lúc mới nộp, trước khi thầy cô chốt; giống nhau ở C và I):

| Kho | Em A | Em B | Em C (hết giờ) |
|---|---|---|---|
| Ngân hàng | 2 = 2 (tạm tính, 1 câu chờ) | 8 = 8 | 0 = 0 |
| Thư viện | 1,5 = 1,5 (tạm tính, 1 câu chờ) | 8,5 = 8,5 | 0 = 0 |

Tính tay: trắc nghiệm đúng phương án được trọn điểm; đúng / sai theo số ý đúng 0 / 10 % / 25 % / 50 % / 100 %; trả lời ngắn lấy kết luận đúng / sai của máy chủ rồi cộng điểm câu. Vì vậy phép đối chiếu KHÔNG kiểm độc lập việc so đáp số. Riêng em B gõ nguyên đáp án trong kho và được chấm đúng ở mọi câu trả lời ngắn.

"Công bố" không có nút bấm: giờ công bố tự đặt theo hạn nộp; bài thử lùi giờ bằng móc `/test-hooks/dethi/shift`.

## 3. Spec chạy được và số đạt
Thư mục `app/e2e`, máy chủ thật.

| Lượt | Spec | Đạt / tổng đã chạy |
|---|---|---|
| Lượt chốt trên dữ liệu sạch | `tests/dethi/vong` (mới: `vong.cases.ts`, `vong.ui.spec.ts`, `vong.iphone.spec.ts`) | 4 / 4 (2 bỏ qua do không đúng dự án) |
| Lượt chốt, công tắc bật | `tests/dethi/library.real` (chromium 390 + 1280, WebKit iPad, iPhone) | 28 / 28 (12 bỏ qua do lượt tắt hoặc không đúng dự án) |
| Công tắc làm đề tắt (F04) | `tests/dethi/library.real`, `GEO_DT_LIB=off` | 4 / 4 (36 bỏ qua do lượt bật) |
| Lượt đầu + chạy lại riêng | `tests/dethi/real.ui` (chromium, WebKit iPad) | 3 / 3 ca chạy: ca mất mạng (Chromium) đạt; ca K-GEOEX37 đạt trên cả hai trình duyệt khi chạy riêng |

Cảnh báo câu cần hình / tự luận được kiểm ở `real.ui` ca K-GEOEX37 (ngân hàng, đề cuối kỳ có tự luận hoặc hình) và `library.real` ca A03 (đề giữ câu cần hình). Mất mạng rồi có lại được kiểm ở `real.ui` ca đầu (chỉ Chromium).

Hai ca đỏ ở lượt đầu (chạy gộp `real` + `library.real`) là do dùng chung dữ liệu: em F-S3-020 còn bị khoá sau ca hết giờ (đúng luật: khoá tới hạn riêng + 120 giây). Chạy riêng trên dữ liệu sạch thì đạt.

Không chạy: các bộ giả route (`take.*`, `result.*`, `library.ui`), vì không phải máy chủ thật.

## 4. Lỗi tìm thấy

### L-01 · Trung bình · bảng số liệu trong đề hiện thành chữ thô
- Thấy ở: màn duyệt đề của thầy cô và màn kết quả của em (đề ngân hàng, TN-764, seed 1, câu 4). Màn đang làm bài chưa chụp ở câu này.
- Tái hiện: Ra đề → TN-764 → seed 1 → Lắp đề → xem câu 4.
- Thực tế: thấy nguyên `| Nhóm | [40; 42) | … |` và dòng `|---|---|`; trên điện thoại dòng bị gãy, khó đọc.
- Mong đợi: hiện thành bảng.
- Phạm vi: `artifacts/GEO/materials/de-thi/ngan-hang/thong-ke.json` có 210 trường đề dạng bảng kiểu này. Kho thư viện (3.650 mục) không có.
- Ảnh: `loi-01-bang-so-lieu-390.png` (khung đỏ).

### Ghi nhận, không phải lỗi sản phẩm
- `real.ui.spec.ts` chạy cả tệp thì ca K-GEOEX37 đỏ trên Chromium: ca trước lùi 1000 giây cho bài 15 phút, em vẫn còn trong 120 giây khoá. Lùi hơn 1020 giây thì hết. Chưa sửa tệp này.
- Em hết giờ vẫn bị khoá hỏi AI thêm tối đa 2 phút dù màn đã báo nộp (đúng API-M1 mục 3c).

## 5. Cách anh Harry bấm thử
Các lệnh dưới đây CHƯA được chạy tay đúng thứ tự này; lượt tự động dùng bản chép riêng.
1. Trong worktree, tạo `app/.env.ports` cổng riêng (xem `app/README.md`), rồi `cd app && scripts/dev-up.sh && scripts/db-init.sh`.
2. Cửa sổ 1: `make run`. Cửa sổ 2: `make web-install web-dev`.
3. Một lần: `scripts/seed-reset.sh geo_dev` (XOÁ dữ liệu `geo_dev` của cụm đó), `make exam-import`, `make lego-import`.
4. Tài khoản thử: thầy cô vào `/gv/dang-nhap`, mã ở mục `teacherCodes` của `app/db/seed/fixture-ids.json`; học sinh vào `/hs/vao-lop`, mã lớp 11A1 và tên ở cùng tệp và `fixture-ids.d/s3.json`.
5. Thầy cô: "Ra đề" → lắp đề (hoặc "Thư viện" → chọn câu) → Duyệt → "Giao cho lớp" 11A1, mở ngay, 15 phút, hạn nộp sau 10 phút.
6. Học sinh (cửa sổ 390 px): "Bài cần làm" → Mở bài → làm → tải lại trang → Nộp.
7. Thầy cô: "Bài có chấm" → Xem kết quả → bấm ô câu chờ → Đúng / Sai.
8. Quá hạn nộp 2 phút thì học sinh mở lại bài để xem điểm.

Dựng lại lượt tự động: reset seed (`scripts/seed-reset.sh geo_e2e`), nạp kho vào `geo_e2e`, bật máy chủ `dev,e2e` và `vite preview` của bản `build:e2e`, rồi `GEO_E2E_RESET=0 GEO_DT_REAL=1 npx playwright test tests/dethi/vong --workers=1`.

## Lịch sử
| Bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2027-01-02 | Lượt E2E đầu của đề thi bản 1, 1 lỗi L-01 | (Tester) Anna |
