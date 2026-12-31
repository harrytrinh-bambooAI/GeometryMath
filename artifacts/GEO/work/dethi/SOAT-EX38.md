# Soát độc lập diff 937254e7..762f2dff (thẻ K-GEOEX38)

Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben

## Kết luận
**Đẩy được** dải 937254e7..762f2dff. Không thấy lỗi chặn trong phạm vi về rò đáp án, quyền, tách tổ chức, chấm lại.
**Nhưng phải báo K-GEOEX36 ngay** (phát hiện 1): nếu thẻ đó thêm V898 như kế hoạch thì app không khởi động trên CSDL đã chạy V899.

Cách soát: đọc diff `app/` và mã liên quan. Không chạy test, build, cụm (brief cấm chạy dài); các bước tái hiện dưới đây **chưa chạy**, suy từ mã.

## Phát hiện

### 1. Chặn K-GEOEX36 (không chặn lần đẩy này): V899 đi trước V898
- Chỗ: `app/server/src/main/resources/db/migration/V899__quiz_grade_decision.sql:1`; chưa có V898; `API-M1.md:346` và brief K-GEOEX36 mục 3b giữ V898 cho kho.
- Flyway để mặc định `outOfOrder=false`, `validateOnMigrate=true`; không tệp cấu hình nào đổi. CSDL đã lên 899 mà thêm V898 thì kiểm tra báo "Detected resolved migration not applied to database: 898", app dừng khi khởi động. CSDL trống (test) vẫn xanh nên bộ test không bắt được.
- Tái hiện: khởi động mã 762f2dff trên một CSDL; thêm tệp `V898__x.sql`; khởi động lại.
- Đề xuất: thư viện dùng V900 (bản 2 lùi V901), sửa `API-M1.md` mục 3k. Không đổi tên V899 (CSDL dev có thể đã chạy). Không bật `out-of-order`.

### 2. Nên sửa trước khi bật công tắc làm đề: nguồn "Thư viện" mở ra ngõ cụt khi máy chủ chưa có API
- Chỗ: `app/web/src/features/dethi/library/SourceSwitch.tsx` (nhánh lỗi của `libraryApi.list`, `setLib('ready')`).
- `GET /api/exam/library/questions` chưa có mã nên trả lỗi; nút "Thư viện" vẫn bấm được, vào rồi hiện "Tính năng chưa bật".
- Tái hiện: `GEO_DETHI_QUIZ_ENABLED=true`, mở `/gv/ra-de`, bấm "Thư viện".
- Đề xuất: B2 (K-GEOEX36) xong thì hết; nếu bật công tắc trước đó thì gặp 404 phải để nút mờ. Công tắc mặc định tắt.

### 3. Nhỏ: giỏ sửa đề lưu trên máy thắng bản trên máy chủ
- Chỗ: `app/web/src/features/dethi/library/LibraryPage.tsx`, effect nạp giỏ (`loadTray`, `if (!tray && setId)`).
- Có giỏ lưu thì không đọc đề: đề đã duyệt hay đã sửa nơi khác vẫn hiện giỏ cũ. Duyệt rồi thì lưu bị 409; còn nháp thì lưu (thay trọn) đè thay đổi của máy kia.
- Tái hiện: máy A mở `?de=<id>`, đổi giỏ, rời đi; máy B thêm câu và lưu; máy A mở lại rồi "Lưu đề nháp".
- Kèm: `draft` không xoá khi đổi `?de=`; trong lúc nạp, màn còn giỏ của đề trước.

### 4. Nhỏ: thân không phải JSON ra 400 trước khi xét vai
- Chỗ: `app/server/src/main/java/vn/geo/server/quiz/internal/web/QuizTeacherController.java` (`@RequestBody ... JsonNode body`).
- Hợp đồng 3g xếp 401, 404 (công tắc), 403 trước 400. Học sinh gửi thân hỏng cú pháp nhận 400. Không lộ dữ liệu, không đổi điểm.
- Tái hiện: token học sinh, `PUT .../grade` với thân `{`.

## Đã soát, không thấy lỗi
- Quyền chấm: chỉ thầy cô chủ bài (`ofTeacher`), em phải có trong bảng của bài, câu phải trong đề; mọi truy vấn mới lọc `org_id`; khoá ngoại `(org_id, attempt_id)`.
- Rò đáp án: phản hồi của em gọi `cell(..., null)`, không có `autoMark` / `graded`; giỏ trong `sessionStorage` không chứa đáp án, đăng xuất thì xoá. Màn đề ngân hàng chỉ thêm hiện đáp án cho thầy cô khi công tắc bật.
- Chấm lại: khoá lượt làm trước khi đọc; mọi đường chấm qua `QuizGrader.grade` nên bản lưu muộn giữ đúng quyết định; đổi chữ thì máy chấm lại.
- `V899`: chỉ thêm, chỉ cấp SELECT, INSERT; không thấy `DEFAULT PRIVILEGES` cấp thêm.
- Flyway: dùng lại địa chỉ, tài khoản của datasource qua placeholder, không thêm khoá; `lock_timeout` 5 s, câu 300 s; trần `socketTimeout=30` đã ghi ở CONFIG.md.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu | (Tech Lead) Ben |
