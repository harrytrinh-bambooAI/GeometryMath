# Rủi ro migration bị cắt ở bản chạy thật
Phiên bản: v1.00 · 2026-12-31 · (Tech Lead) Ben · thẻ K-GEOEX27 · nguồn: mã nhánh `worktree-geo-input-lego` (e99c4ccd), Flyway 12.4.0, Spring Boot 4.1.2, log kiểm cũ

## 1. Kết luận
**Có, migration ở bản chạy thật có thể bị cắt.** Mức **cao** cho lần cài mới trên máy chủ chậm hoặc bận, và lần nâng cấp khi app cũ còn chạy. Mức **thấp** vì lượng dữ liệu (3.650 bài / 5.656 câu quá nhỏ). Đã thấy cắt thật một lần ở lớp kiểm (mục 3). Bị cắt thì migration đó quay lui, app không khởi động; các migration đã xong trước đó giữ nguyên.

## 2. Đường chạy và trần
- `application-prod.yml` chỉ đặt `spring.datasource.url`; không có `spring.flyway.url / user`. Flyway chạy lúc khởi động, **dùng chung nhóm `geo-pool`** của ứng dụng.
- Mỗi kết nối của nhóm chạy `connection-init-sql`: `statement_timeout = 2000`, `idle_in_transaction_session_timeout = 10000` (`application.yml`).

| Trần | Áp vào | Hệ quả |
|---|---|---|
| `statement_timeout` 2 giây | **từng câu** SQL của migration, tính cả thời gian chờ khoá bảng | câu chậm hoặc phải chờ khoá thì bị huỷ (57014) |
| `idle_in_transaction` 10 giây | kết nối giữ khoá của Flyway: mở giao dịch, lấy advisory lock, rồi đứng im trong lúc kết nối thứ hai chạy migration | **một** migration (cộng mọi câu) quá 10 giây thì kết nối khoá bị đóng |
| `socketTimeout=30` | URL mặc định; môi trường thật tuỳ `GEO_DB_URL` | một câu quá 30 giây thì đứt |
| `connection-timeout` 2 giây | lấy kết nối từ nhóm | không đáng kể lúc khởi động |

Khoá được lấy riêng cho từng migration (không bật `group`), nên mốc 10 giây tính theo từng migration, không theo cả đợt. Lịch sử được ghi trong giao dịch của migration (đọc bytecode `DbMigrate`), nên kết nối khoá chết thì việc ghi lỗi và migration quay lui. Phần này suy từ mã, chưa dựng ca. Mọi migration đều chạy trong giao dịch (không có `CONCURRENTLY`, không có tệp `.conf`).

## 3. Số đã đo (log cũ, không chạy mới)
Đo trên máy phát triển, CSDL trống, nhiều lúc máy tải nặng. **Không phải** số của máy chủ thật.
- Cả đợt 72 migration: thường 2–7 giây, có lần 22 giây.
- `V10__schema_mvp` (1.388 dòng): trung vị 0,3 giây, **cao nhất 8,5 giây**, sát trần 10 giây.
- `V315__s3e1_class_code_join`: trung vị 0,02 giây, nhưng **đã bị huỷ vì `statement timeout`** ngày 31/12 13:41, dòng 123 `ALTER TABLE app_user ADD COLUMN`, trên bảng gần như trống, chạy qua `geo-pool` (log `jv-1231/b.log`). Câu này chỉ sửa danh mục, nên nhiều khả năng là chờ khoá hoặc máy nghẽn; log không cho biết cái nào.
- Lỗi K-GEOEX20 cùng gốc: trần đứng im 1 giây của lớp kiểm cắt kết nối khoá của Flyway.

## 4. Migration nào có thể vượt
Cột "ước" là phán đoán từ câu SQL, chưa đo trên dữ liệu đầy.

| Migration | Việc | Ước trên 3.650 bài / 5.656 câu | Rủi ro |
|---|---|---|---|
| V10 | dựng schema gốc (cài mới, bảng trống) | tổng 0,3–8,5 giây (đã đo) | **cao** với trần 10 giây trên máy chậm |
| V526 | một câu `SELECT lp_catalog_load()` nạp danh mục | dưới 1 giây (đã đo cả migration tối đa 0,9) | vừa trên máy chậm (một câu, trần 2 giây) |
| V891 | `INSERT … SELECT DISTINCT ON` trên `lego_item_solution`, mở `jsonb` | dưới 1 giây; chậm 5 lần vì tải thì có thể quá 2 giây | thấp – vừa, chỉ khi CSDL đã nạp kho |
| V884 | `DELETE` rồi thêm `CHECK` có biểu thức chính quy trên `lego_ai_solution` | dưới 0,5 giây | thấp |
| V888, V894 và mọi `ALTER TABLE` | thêm cột, chỉ sửa danh mục | tức thì, **trừ khi chờ khoá** | vừa khi app cũ còn chạy |
| V895–V897 | bảng mới | tức thì | thấp |

Lượng 3.650 bài vào CSDL bằng lệnh nạp kho, không phải migration; lệnh nạp không nằm trong tài liệu này.

Chưa biết: bản chạy thật đã có CSDL hay chưa, đang ở phiên bản nào, cấu hình máy, vai CSDL có đặt trần riêng không (trong repo không thấy `ALTER ROLE … SET`).

## 5. Đề nghị sửa (chưa sửa mã, chờ giao thẻ)
**Cho Flyway kết nối riêng ngoài nhóm**, chỉ bằng cấu hình trong `application.yml`:

```yaml
spring:
  flyway:
    url: ${spring.datasource.url}
    user: ${spring.datasource.username}
    password: ${spring.datasource.password}
    init-sqls:
      - SET lock_timeout = '5s'
      - SET statement_timeout = '300s'
```

- Có `spring.flyway.url` thì Spring Boot dựng DataSource riêng, không chạy `connection-init-sql` của nhóm (đọc `getMigrationDataSource`). Trần của đường nóng giữ nguyên.
- Giữ `lock_timeout` ngắn: `ALTER TABLE` đang chờ khoá chặn mọi truy vấn xếp sau trên bảng đó. Chờ lâu là treo app cũ; hỏng nhanh rồi thử lại an toàn hơn.
- `statement_timeout` 300 giây là số tôi chọn, chưa đo.
- `socketTimeout=30` trong URL vẫn áp; migration nào định chạy một câu trên 30 giây thì phải đặt URL riêng cho Flyway.
- Ghi vào `docs/CONFIG.md` mục 1 và `ConfigIT`.
- Công sửa và ca kiểm, ước: 0,25 / 0,5 / 0,75 ngày công, chưa nằm trong tổng M1.

**Tạm thời nếu phải triển khai trước khi sửa:** đặt ba biến môi trường `SPRING_FLYWAY_URL`, `SPRING_FLYWAY_USER`, `SPRING_FLYWAY_PASSWORD` cùng giá trị với kết nối ứng dụng (chưa thử).

## 6. Ca kiểm đề nghị
`FlywayTimeoutIT`, viết trước, phải đỏ trên mã hiện tại:
1. Khởi động app với `spring.datasource.hikari.connection-init-sql` = `statement_timeout 300 ms`, `idle_in_transaction 500 ms`.
2. Chỉ nạp `classpath:db/timeouttest` (mã kiểm), schema riêng; tệp `V1__slow.sql` là `SELECT pg_sleep(1.5);`.
3. **Không** dùng `TestFlywayConfig` (nó tự tạo kết nối riêng nên che mất lỗi).
4. Đạt: app khởi động được, bảng lịch sử có V1 thành công; kết nối của nhóm vẫn báo `statement_timeout = 300ms`.
5. Ca hai: giữ khoá một bảng từ kết nối khác, migration `ALTER TABLE` bảng đó phải hỏng vì `lock_timeout` trong khoảng 5 giây, lịch sử không ghi dòng thành công.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu | (Tech Lead) Ben |
