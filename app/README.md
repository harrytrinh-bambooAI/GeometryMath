# Máy chủ "Hình Học Không Gian Cùng AI" (khung MVP)

Modular monolith Java: Spring Boot 4 + luồng ảo + PostgreSQL (SQL tường minh) + Redis. Chi tiết lựa chọn và giả định: [docs/STACK.md](docs/STACK.md). Mọi con số cấu hình: [docs/CONFIG.md](docs/CONFIG.md) (nguồn duy nhất).
Đây là KHUNG: chưa có chức năng MVP; chỉ có hạ tầng dùng chung, quy ước và công cụ kiểm tra chất lượng.

## Yêu cầu
- Java 26 (tối thiểu 25) trên PATH. Không cần cài Maven (dùng `server/mvnw`). Cần mạng lần đầu để tải phụ thuộc.
- PostgreSQL 17 và Redis cài qua Homebrew (đã có trên máy dự án). Cụm riêng của dự án: PostgreSQL `127.0.0.1:54329`, Redis `127.0.0.1:6389`.
  KHÔNG dùng cổng 5432/6379 (của người dùng).

## Dựng hạ tầng
```
scripts/dev-up.sh     # bật PostgreSQL + Redis riêng (dữ liệu ở .data/)
scripts/db-init.sh    # tạo geo_dev, geo_test, geo_e2e nếu chưa có
scripts/dev-down.sh   # tắt (chỉ cụm của thư mục này)
```
(hoặc `make up` / `make down`; `make ports` in cổng đang dùng)

### Chạy nhiều checkout / worktree song song (cổng riêng)
Mọi script và `make` đọc cổng qua `scripts/env.sh`: biến môi trường > tệp `app/.env.ports` (không commit) > mặc định.

| Biến | Mặc định (checkout chính) | Ví dụ worktree `mvp-foundation` |
|---|---|---|
| `GEO_PG_PORT` | 54329 | 54339 |
| `GEO_REDIS_PORT` | 6389 | 6399 |
| `GEO_PORT` (máy chủ) | 8080 | 8090 |
| `GEO_WEB_PORT` (Vite) | 5173 | 5174 |

Tạo `app/.env.ports` trong worktree:
```
GEO_PG_PORT=54339
GEO_REDIS_PORT=6399
GEO_PORT=8090
GEO_WEB_PORT=5174
```
Mỗi worktree có `app/.data` riêng (cụm PG + Redis riêng). `dev-up.sh` từ chối chạy nếu cổng đang do cụm của thư mục khác
phục vụ, nên không bao giờ dùng nhầm cơ sở dữ liệu của checkout chính. IT (`make verify`) và chốt chặn xóa schema cũng
theo `GEO_PG_PORT`. Thư mục quá sâu thì socket Unix của PG đặt ở `/tmp/geo-pg-<cổng>`.

## Giao diện và E2E
```
make web-install      # npm ci trong web/
make web-dev          # Vite ở GEO_WEB_PORT, proxy -> máy chủ GEO_PORT (chạy `make run` ở terminal khác)
make web-build        # typecheck + lint + test hàm thuần + build -> web/dist
make e2e              # bật máy chủ (DB geo_e2e) + web (bản build) trên cổng riêng, reset seed vàng, chạy api + ui,
                      # sinh e2e/evidence/<run>/index.html + summary.json + traceability.txt, rồi tắt
make e2e ARGS="--project=api"   # tham số thêm cho Playwright
make e2e-full         # trọn bộ MỌI project (api + ui + mobile): lượt định kỳ 2–3 đợt và của tester (cùng scripts/e2e.sh)
make e2e-affected     # E2E cách lai (T-261128-69): mức theo diff, xem dưới
make e2e-report       # in truy vết và mở báo cáo lượt mới nhất
make e2e-reset        # đưa geo_e2e về trạng thái vàng (DB=geo_dev cho dev)
make traceability ARGS="--all"  # TC nào có test, đạt/trượt, TC E2E chưa có test
```
E2E cách lai (DECISIONS 28/11; `make e2e-affected`, bản đồ `artifacts/GEO/work/s23/impact-map.json` v1.2): UI chiếm ≈ 90 % thời gian
(S23: UI 678 test 3,4 phút, API 285 test 24 giây) nên API chạy rộng, UI chạy hẹp.
- `L0`/`L1`: API cho epic sở hữu + phụ thuộc; UI (ui-chromium) CHỈ spec `*.ui.spec.ts` của epic sở hữu tệp đổi (`--ui-own`, mặc định bật; `--no-ui-own` để UI chạy cả epic phụ thuộc); mobile P0 như cũ.
- `LA`: tệp dùng chung (`allowed_fields.tsv`, `sql-lint.properties`, `application*.yml`, `AnthropicPrompts`/`MockAiProvider`, `Makefile`, `README`) -> project `api` trọn bộ, KHÔNG UI. Lẫn với tệp L0/L1: mức theo L0/L1 và thêm API trọn bộ.
- `L2` (router, token, hạ tầng e2e, seed chung, migration ngoài khoảng, tệp lạ): trọn bộ api + ui-chromium. Gate và lượt định kỳ: `make e2e-full`.
- `make e2e-affected-selftest` kiểm bản đồ (ca mẫu trong mục `selftest`); `make e2e-affected ARGS="--dry-run"` chỉ in mức + spec.

Chạy trên máy dùng chung / tải cao (T-261126-43):
- `GEO_E2E_WORKERS=<n>`: số worker Playwright (mặc định nửa số lõi, tối thiểu 2). Máy đang tải cao thì hạ, ví dụ
  `GEO_E2E_WORKERS=2 make e2e`. Không bật retries để che lỗi.
- `GEO_E2E_EVIDENCE=fail|full`: mặc định `fail` (lượt chạy của task Dev) — ảnh chụp mọi test, video + trace chỉ giữ
  khi test trượt. `full` = video + trace cho mọi test như trước; dùng ở gate tester (T-26/T-33) và khi cần báo cáo bằng
  chứng đủ cho `make e2e-report`: `GEO_E2E_EVIDENCE=full make e2e`. Video + trace mọi test là phần tải lớn nhất của E2E.
- Máy chủ E2E dùng trần CSDL 10 s (`GEO_E2E_DB_STATEMENT_MS`, `GEO_E2E_DB_CONN_MS`) thay cho 2 s của sản phẩm: khi CPU
  bị chiếm, SELECT một dòng có thể quá 2 s và trả 504/503 giả. Trần 2 s được kiểm ở tầng tích hợp máy chủ; đặt hai biến
  về 2000 để chạy E2E với trần thật. Tương tự lệnh Redis: E2E 1000 ms (`GEO_E2E_REDIS_MS`) thay cho 100 ms. Chờ máy chủ/web lên: `GEO_E2E_SERVER_WAIT` (mặc định 180 s), `GEO_E2E_WEB_WAIT` (60 s).
- `dev-up.sh` chờ PostgreSQL và Redis nhận kết nối (lặp có hạn giờ `GEO_DEV_UP_WAIT`, mặc định 60 s) rồi mới kiểm cụm/thư mục.
- Test UI chờ theo phản hồi API (`e2e/support/wait.ts`: `untilApi`) thay vì chờ theo thời gian.

Chi tiết: [web/README.md](web/README.md), [e2e/README.md](e2e/README.md), seed: [db/seed/README.md](db/seed/README.md).

## Build, chạy
```
cd server
./mvnw -DskipTests package
java -jar target/geo-server-0.1.0-SNAPSHOT.jar --spring.profiles.active=dev   # cổng 8080, DB geo_dev
# Không bật profile thì máy chủ từ chối khởi động (không còn mặc định dev; xem docs/CONFIG.md "Profile").
```
Thử nhanh:
```
curl localhost:8080/health
TOKEN=$(curl -s -X POST localhost:8080/dev/token -H 'Content-Type: application/json' \
  -d '{"orgId":"<uuid>","userId":"<uuid>","role":"TEACHER"}' | jq -r .token)
curl -H "Authorization: Bearer $TOKEN" 'localhost:8080/api/v1/sample/items?limit=20'
curl localhost:8080/actuator/prometheus
```
Cấu hình qua biến môi trường: `GEO_DB_URL`, `GEO_DB_USER`, `GEO_DB_PASSWORD`, `GEO_DB_POOL`, `GEO_REDIS_HOST/PORT/PREFIX`, `GEO_AUTH_SECRET`, `GEO_CURSOR_KEY`, `GEO_PORT`.
Môi trường thật dùng `--spring.profiles.active=prod` và BẮT BUỘC đặt các khóa; giá trị mặc định của dev không được dùng.

## Kiểm thử và kiểm tra chất lượng
```
scripts/verify.sh         # TRỌN BỘ (make verify): hạ tầng + Spotless + build + đơn vị + quét SQL + kiến trúc + tích hợp
make test                 # đơn vị + quét SQL + kiến trúc, không cần hạ tầng
make fmt                  # tự sửa định dạng (Spotless); verify chỉ kiểm, không sửa
```
| Kiểm tra | Ở đâu | Bắt gì |
|---|---|---|
| Định dạng | Spotless, pha `validate` | mã sai định dạng google-java-format |
| Quét SQL | `quality/SqlScanTest` + `SqlLint`, cấu hình `server/quality/sql-lint.properties` | OFFSET, SELECT * / alias.* / RETURNING *, LIKE đầu mẫu `%`, SELECT bảng lớn thiếu LIMIT, thiếu `org_id = :orgId` trên bảng thuộc trường, truy cập bảng của module khác, tham chiếu bảng cấm (`forbidden.app.tables`, không ngoại lệ); khóa cấu hình lạ |
| Kiến trúc | `quality/ArchitectureTest` (ArchUnit) | module khác đụng `internal`, chu trình giữa module, web gọi thẳng dữ liệu/JDBC, JDBC ngoài `repo`, JPA/Hibernate, `common` biết module, field injection |
| Đơn vị | `*Test` (surefire) | UUIDv7, con trỏ (gắn trường + danh sách + phiên bản), phân trang và trần theo danh sách, thẻ, cổng AI, mã lỗi + `Retry-After`, `@NoStore` |
| Tích hợp | `*IT` (failsafe) trên `geo_test`@GEO_PG_PORT + Redis GEO_REDIS_PORT (mặc định 54329/6389) tiền tố `geotest:` | schema sạch bằng Flyway mỗi lần chạy, health, lỗi thống nhất, 413, keyset qua HTTP, cách ly trường, kế hoạch truy vấn dùng chỉ mục, cấu hình khớp CONFIG.md (`ConfigIT`), số câu lệnh SQL mỗi yêu cầu (`StatementCountIT`), móc kiểm thử profile test |
| Thử tải | `loadtest/` Gatling (ngoài verify; `make loadtest-smoke`) | kịch bản khói `/health` |
| E2E | `e2e/` Playwright (ngoài verify; `make e2e`) | dự án `api`, `ui-chromium`, `ui-webkit` (iPad ngang); mọi test có ảnh chụp + trace (+ video với ui) trong `e2e/evidence/<run>/` |

IT tự xóa và dựng lại schema `geo_test` mỗi lần (có chốt chặn: từ chối nếu URL không phải `127.0.0.1:<GEO_PG_PORT>/geo_test`).

## Cấu trúc gói (`server/src/main/java/vn/geo/server`)
| Gói | Vai trò |
|---|---|
| `iam`, `tenancy`, `content`, `geometry`, `learning`, `answers`, `knowledge`, `events` | module sub-domain MVP, hiện rỗng. Mỗi module có `api` (công khai, nhỏ) và `internal` (web, service, repo) |
| `aigateway` | cổng AI: `api.AiGateway`; `internal` có `AiProvider`, `MockAiProvider` (giả lập), đo số lần gọi và độ trễ |
| `common` | hạ tầng dùng chung: `id` (UUIDv7), `error` (mô hình lỗi), `web` (mã yêu cầu, giới hạn thân), `security` (thẻ, `TenantContext`), `paging` (keyset), `db` (`TenantJdbc`), `redis`, `event`, `health`, `config`, `dev` |
| `sample` | lát cắt dọc mẫu web -> service -> repo (xóa khi có module thật, cùng migration V2) |

Luật: module khác chỉ dùng `<module>.api`; không đụng bảng của module khác (giao tiếp qua dịch vụ ứng dụng hoặc `DomainEvents`); `common` không biết module.

## Quy ước viết truy vấn (rút gọn)
1. SQL tường minh trong lớp `repo`, viết thành hằng chuỗi/text block (bộ quét chỉ thấy SQL hằng). Liệt kê cột, không `SELECT *`.
2. Bảng thuộc trường: chạy qua `TenantJdbc.sql(...)` và có `org_id = :orgId`; không bao giờ nhận mã trường từ client.
3. Danh sách: khai báo một `ListKind` (mã `<module>.<danh-sách>` + kiểu các khóa trước `id`), rồi phân trang keyset qua `Paging` (`request(kind, …)` -> truy vấn lấy `fetchSize()` dòng -> `page`). `ORDER BY <khóa…> DESC, id DESC`; trang sau dùng `(<khóa…>, id) < (:k…, :afterId)`. Không OFFSET, không đếm tổng. Trần riêng của danh sách đặt ở `geo.paging.max-limit-by-list`.
4. Chỉ mục khớp truy vấn: `(org_id, created_at DESC, id DESC)`; kiểm bằng `EXPLAIN` (xem `KeysetPagingIT`: không Seq Scan, không Sort).
5. Không N+1: lấy dữ liệu liên quan bằng một truy vấn JOIN hoặc `WHERE id = ANY(:ids)`; không gọi truy vấn trong vòng lặp. Kiểm bằng `SqlStatementCounter` (xem `StatementCountIT`): trang 1 dòng và trang đầy cùng số câu lệnh.
6. Tìm kiếm văn bản: không `LIKE '%x%'`; dùng chỉ mục trigram/FTS khi được duyệt, kèm `-- sqllint:allow=no_leading_wildcard_like` và lý do.
7. Khai báo bảng mới trong `server/quality/sql-lint.properties` (bảng lớn, bảng thuộc trường, chủ sở hữu).

## Thêm một module
1. Tạo `vn/geo/server/<ten>/api` và `.../internal/{web,service,repo}` (mỗi gói `package-info.java` mô tả).
2. Đặt giao diện dịch vụ/DTO/sự kiện công khai ở `api`; mọi thứ khác ở `internal`. ArchUnit tự áp luật theo mẫu gói, không cần đăng ký.
3. Nếu module có bảng: khai báo `owner.<bảng>=<ten>` trong `sql-lint.properties`; nếu thuộc trường thêm vào `tenant.tables`, nếu lớn thêm vào `large.tables`.
4. Thêm gói mới vào danh sách `commonDoesNotKnowModules` trong `ArchitectureTest`.

## Móc kiểm thử SQL (profile `test`)
SQL chỉ dùng cho kiểm thử (ví dụ hàm đặt giờ mở `fn_test_set_release(p_now)`, D-GEO-169) đặt ở
`server/src/test/resources/db/testhooks/R__<thứ tự>_<mô_tả>.sql`; chỉ profile `test` nạp, không vào gói chạy thật. Xem README ở thư mục đó.

## Thêm một migration
Tạo `server/src/main/resources/db/migration/V<số>__<mo_ta>.sql` (V10 trở lên cho schema chính thức). Không sửa migration đã áp dụng.
Bảng thuộc trường: `org_id uuid NOT NULL`, khóa chính `uuid`, `created_at timestamptz NOT NULL`, chỉ mục `(org_id, created_at DESC, id DESC)` cho danh sách. IT sẽ chạy lại toàn bộ migration trên schema sạch.

## Thử tải
Chưa có; xem [loadtest/README.md](loadtest/README.md).

## Kho đề Lego và lệnh đồng bộ
- Nguồn: `artifacts/GEO/materials/input/` gồm `items/<lô>.jsonl` (đề), `tags/` (nhãn máy), `read/` (nhãn người đọc), `final/<lô>.jsonl` (nhãn chốt).
- **Kho của app chỉ gồm lô đã chốt** (có tệp trong `final/`). Lô mới có trong `items/` bị bỏ qua (nhật ký ghi "bỏ qua lô chưa chốt"). Lô đã chốt mà thiếu nhãn một mục thì lệnh nạp và ca kiểm báo lỗi.
- **Đồng bộ kho** (sau khi thêm / sửa lô hoặc nhãn): `make lego-sync` chạy `merge_labels.py` rồi `gen_java_golden.py`, in số lô / mục. Lô mới tự được chốt khi mọi mục đã có nhãn máy và nhãn người đọc; chốt tạm bằng nhãn máy: `make lego-sync CHOT="cuoikyd5 lop11d5"`. Lô mới chưa có `tags/` thì chạy `tag_input.py` trước. Sau đó commit `final/` cùng hai tệp `server/src/test/resources/lego/*-golden.jsonl`, rồi `make lego-import` để nạp.
- Ca kiểm tự đếm số mục / ý / lời giải từ dữ liệu, thêm lô không phải sửa mã.

## Chặng 2–3 (S2, S3)
Kế hoạch: `artifacts/GEO/work/s23/PLAN_code-s23.md` (module, cổng, khoảng migration, tệp sở hữu). Khung do T-261126-41 dựng sẵn:
- Giao diện: 15 chỗ cắm rỗng `web/src/features/s2e1…s2e9, s3e1…s3e6/index.tsx` (đã có trong `features/index.ts`); task chỉ sửa thư mục feature của mình.
- Module máy chủ mới `subject` (A1) và `notify` (A9): chỉ có `package-info.java`.
- E2E: spec P0 chạy cả trên điện thoại đặt tên `*.p0m.ui.spec.ts`; mã cố định fixture ở `db/seed/fixture-ids.d/<feature>.json` (`e2e/support/fixtures.ts` đọc gộp với `fixture-ids.json`).
- Truy vết: `make traceability ARGS="--strict --epic MVP,S2-E1 [--defer US-…]"` exit 1 khi TC tự động hóa (E2E-UI / E2E-API / IT / UT) thiếu test hoặc trượt. Mã TC: Playwright `@TC-S2E1-001` trong tiêu đề; JUnit `@DisplayName("TC-S2E1-001 …")`; test đơn vị web `it("TC-S2E1-001 …")`. Bí danh `MVP` = E1…E7, `S2`, `S3`.
- Tệp chung có mốc `--- T-261126-NN (…) ---` (sql-lint.properties, ArchitectureTest.java, application.yml, Makefile, tệp này): mỗi task chỉ thêm dòng ngay dưới mốc của mình. `make bench-s2` gọi `scripts/bench-s2.sh`.

<!-- --- T-261126-41 (khung) --- -->
<!-- --- T-261126-18 (S2-E1) --- -->
- **S2-E1 định danh PO-61 (T-261126-18):** module `iam` thêm đăng ký `POST /api/v1/auth/register` (tên + vai + mật khẩu + cờ đã đọc thông báo riêng tư), đăng nhập `POST /api/v1/auth/code-login` (mã `GV-`/`HS-` + mật khẩu, khóa 10 lần sai/15 phút theo tài khoản), khôi phục `POST /api/v1/auth/recover`, đặt mật khẩu lần đầu `POST /api/v1/auth/first-password`, `GET /api/v1/auth/privacy-notice`, `GET /api/v1/account/me`. Migration V110 (cột `app_user`, bảng `privacy_notice`, `class_member.status`). Luồng đăng nhập MVP giữ nguyên (A7). Màn web: `/hs/dang-ky`, `/gv/dang-ky`, `/hs/dang-nhap-ma`, `/gv/dang-nhap-ma`, `/hs/khoi-phuc`, `/hs/dat-mat-khau`. Chuyển tài khoản mẫu MVP: `make s2e1-migrate` (dev; `PROFILE=prod` bị từ chối).
<!-- --- T-261126-19 (S2-E2) --- -->
- **S2-E2 khung môn học + hình phẳng:** `subject.api.SubjectEngine` (parse, solve, verify, render, hint, grade + concepts; thao tác để mặc định = thiếu ⇒ `SubjectRegistry` từ chối lúc khởi động), `SubjectRegistry.forKind(ProblemKind)`; môn "Hình học" = `geometry/internal/GeometrySubject` (phẳng: `geometry/internal/plane`, không gian: `geometry/internal/solid/SolidAdapter` bọc engine MVP). API nội bộ `GET /api/v1/subjects`, `POST /api/v1/subjects/{id}/solve|render` (giáo viên). `problem.kind` (`space` | `plane`, V130), mô tả dựng `plane_problem_spec`, hợp đồng cảnh `docs/SCENE-CONTRACT-2D.md`, bộ vẽ `web/src/shared/scene2d`. Màn học sinh `/hs/bai-phang/:id` (`GET /api/v1/student/assignments/{id}/plane`).
- **Bộ đề chuẩn phẳng + bench:** `server/src/main/resources/content/plane/plane-benchmark.json` (30 đề PLS-nn) nạp bằng `PlaneBenchmarkLoader` (kiểm đáp số tham chiếu với engine) vào `plane_benchmark_problem`; `make bench-s2` (AI giả lập, từ chối khi có `GEO_AI_PROVIDER`≠mock hoặc `GEO_AI_API_KEY`) xuất `artifacts/GEO/evidence/S2-BENCH-<thời điểm>/report.md`.
<!-- --- T-261126-20 (S2-E5) --- -->
- **S2-E5 soát và duyệt lời giải có phiên bản (T-261126-20; US-S2E5-01…04, US-S2E5-05 thuộc T-261126-22):** module `content` thêm `internal/solution` (sổ lời giải `solution_doc`, phiên bản bất biến `solution_version`, kết quả `step_check_result`, ghim bài giao `solution_assignment_pin`) và `internal/review` (hộp duyệt `review_inbox_item`), migration V160. API giáo viên chủ đề (no-store; người khác `NOT_FOUND`, học sinh `FORBIDDEN`): `GET /api/v1/teacher/solutions[/{id}?version=n]`, `POST …/{id}/versions` (lưu thành phiên bản mới từ `baseVersion`, lệch bản mới nhất → `CONFLICT`), `POST …/{id}/versions/{n}/reuse` ("Dùng bản này"), `POST …/{id}/check` ("Kiểm tra lại", tối đa 10 s → `TIMEOUT`), `POST …/{id}/approve` (chặn `CONFLICT` khi còn bước lệch hoặc đáp số lệch engine; nhãn máy "Cần xem lại" phải gửi `confirmNeedsReview`), `POST …/{id}/proposals/{itemId}/accept|dismiss`, `GET …/{id}/step-checks`. Học sinh chỉ có `GET /api/v1/student/assignments/{id}/solution-labels` (nhãn hai trục của phiên bản đã giao, không bước giải). Nhãn máy chỉ do kết quả kiểm quyết định: thân yêu cầu có `machineLabel`/`machineStatus`/`verifyStatus` bị từ chối, trigger CSDL chặn `verified` khi kết quả không đủ. Cột nhạy cảm (`solution_version.steps`, `final_note`; `step_check_result.reason`, `written`, `computed`; `review_inbox_item.content`) vai `geo_app` không có SELECT (cùng nguyên tắc bảng `solution`, TC-GEO-0666): ứng dụng đọc qua hàm cổng `fn_solution_content_teacher` (chỉ giáo viên chủ sổ) và chép kết quả kiểm bằng `fn_solution_copy_checks`.
- **StepCheck:** `geometry/internal/stepcheck` (hàm thuần: `Expr` tính biểu thức, `StepCheck` kiểm từng bước theo giá trị bước trước, dung sai 0,01, lỗi không lan). Module `content` gọi qua bean `stepCheckEngine` kiểu JDK `BiFunction<List<String>, Map, Map>` (chưa có lớp ở `geometry.api`). Hình và đáp số đối chiếu lấy từ engine theo `solution_doc.figure` (`{"catalogCode": "HKN-02"}` hoặc `{"plane": {…}}`). Màn web: `/gv/soat-loi-giai`, `/gv/soat-loi-giai/:id` (C2-03), `/hs/nhan-loi-giai/:id`. Bài lớp mới tự ghim phiên bản "Giáo viên đã duyệt" hiện hành của sổ mà người giao sở hữu cho đúng version đề (trigger `assignment_pin_solution`).
<!-- --- T-261126-21 (S2-E8) --- -->
- **S2-E8 bài luyện điền đáp số + mô hình bộ bài chung (T-261126-21, PLAN A4/A5, PO-66 G1):** một mô hình `assignment_set` + `assignment_item` (module `assignment`, V180; đủ cột cho S3-E2: `status` draft/assigned/closed/archived, `due_at`, `release_at` theo bộ và theo item, cấu hình luyện theo item, `answer_snapshot`). Giao qua `fn_assign_practice_set`: mỗi item sinh một hàng `assignment` MVP (cổng giờ mở, khóa đáp số, hình `/plane`, lời giải dùng lại nguyên). Lượt thử `practice_attempt` và báo "Em nghĩ đáp số này đúng" `practice_report` ở module `tracking` (`tracking/internal/practice`), ghi lượt chỉ qua `fn_record_practice_attempt` (khóa theo câu + học sinh, chống lặp theo `requestKey`). `grade` chung ở `subject/internal/grade` (`AnswerGrader`: Đúng kèm dạng chuẩn / Sai / Sai cú pháp kèm vị trí; kiểu chính xác và xấp xỉ, số hữu tỉ tính chính xác); module khác gọi qua `assignment.api.PracticeGrader` (cầu nối bean `subjectAnswerGrader` — TẠM, chờ FIX đưa giao diện vào `subject.api`). API giáo viên: `GET /api/v1/teacher/practice/problems|classes`, `GET|POST /api/v1/teacher/practice-sets`, `GET|PUT|DELETE …/{id}`, `POST …/{id}/assign|close|preview/check`, `GET /api/v1/teacher/practice-reports[/metrics]`, `POST …/practice-reports/{id}/decision`. API học sinh: `GET /api/v1/student/practice-sets`, `GET …/{id}`, `GET …/{id}/result`, `POST /api/v1/student/practice-items/{assignmentId}/attempts|report`. Màn web: `/hs/bai-luyen`, `/hs/bai-luyen/:id` (C2-06, bàn phím toán), `/hs/bai-luyen/:id/ket-qua` (C2-07), `/gv/bai-luyen`, `/gv/bai-luyen/moi|:id` (C2-08), `/gv/bai-luyen/bao-cham-sai`. Móc kiểm thử dev/test: `POST /test-hooks/s2e8/sandbox`. Seed `db/seed/e2e/830_s2e8_core.sql` (bộ đề `s2e8_luyen`, tổ chức "Nhóm thử S2-E8").
<!-- --- T-261126-22 (S2-E3) --- -->
- **S2-E3 thêm đề có AI soạn nháp (T-261126-22; US-S2E3-01…04):** module `content` thêm `internal/draft` (nháp đề `problem_draft`, tác vụ bốn bước `problem_draft_job`; migration V210). API giáo viên chủ nháp (no-store; người khác `NOT_FOUND`): `POST/GET /api/v1/teacher/problem-drafts` (tạo nháp ≤ 2000 ký tự; quá 20 nháp mỗi giờ → `RATE_LIMITED` + `Retry-After`), `GET …/current`, `PUT …/{id}` (chữ / ô chữ), `PUT …/{id}/image?offset=&total=` (ảnh JPG/PNG nhận diện theo nội dung, ≤ 5 MB, gửi nhiều đoạn ≤ 1 MB vì trần thân yêu cầu chung; xóa EXIF/GPS trước khi lưu tạm, xóa ảnh khi xác nhận chữ), `POST …/{id}/confirm-text|build|supplement|text-only|assign`, `GET|POST /api/v1/teacher/problem-draft-jobs/{jobId}[/retry|/cancel]`. Bốn bước Đọc đề → Dựng hình (engine) → Giải → Kiểm chứng (StepCheck + đối chiếu ba đáp số `AnswerCompare`, dung sai 0,01) chạy nền ở máy chủ, mỗi bước hạn 30 s (đồng hồ tiêm được), kết quả là sổ lời giải S2-E5 (`solution_doc` + v1 "AI soạn"). AI chỉ qua `aigateway` (task `draft_ocr|draft_read|draft_build|draft_solve`, đáp mẫu giả lập trong `aigateway/internal/MockDraftReplies`; kịch bản kiểm thử `s2e3:build-error|slow-build|slow-solve|solve-wrong|answer-80` qua `/test-hooks/ai`).
- **US-S2E5-05 (T-261126-22):** phiên bản đã giao bất biến (`PUT /api/v1/teacher/solutions/{id}/versions/{n}` luôn `CONFLICT`); "Áp dụng cho lớp" `GET|POST …/{id}/assignments/{assignmentId}/apply` (chỉ phiên bản "Giáo viên đã duyệt"; có học sinh đã xem / đáp số đổi thì phải `confirm`); `fn_get_solution` trả nội dung phiên bản ghim (vẫn qua cổng giờ mở). "Dùng đáp số máy" `POST …/{id}/use-machine-answer`, "Sửa đáp số đề ghi" `POST …/{id}/stated-answer`.
<!-- --- T-261126-23 (S2-E6, S2-E7) --- -->
- **S2-E6 Kho đề Của tôi / Kho chung, người soát + S2-E7 Trình chiếu (T-261126-23; US-S2E6-01…03, US-S2E7-01…03, PLAN A10):** migration V230. Module `iam`: vai thêm `user_role_grant` (chỉ `content_reviewer`, do chủ sản phẩm gán bằng SQL/seed, ứng dụng chỉ đọc) qua `iam.api.ContentReviewerRole`. Module `content` (`internal/library`): "Của tôi" = sổ lời giải `solution_doc` của chính giáo viên (S2-E5); Kho chung = bản chép ĐỘC LẬP `library_problem` lúc người soát duyệt (`fn_library_accept`, chép trong CSDL); đề xuất `library_submission` (pending → accepted | rejected kèm lý do 5…500 ký tự, tối đa 10 đề Chờ soát, mỗi đề một dòng pending, không tự soát); bộ đếm thêm đề `problem_create_event` (20 đề / 60 phút trượt theo tài khoản, mọi đường tạo đề gọi `content.api.LibraryQuota` — S2-E3/S2-E4 phải gọi). Kho chung theo tổ chức (TẠM). Cột `library_problem.steps` vai `geo_app` không SELECT: đọc qua `fn_library_steps_teacher` (giáo viên) và `fn_library_submission_steps` (người soát). API (no-store): `GET /api/v1/teacher/library?shelf=mine|library&kind=all|space|plane&q=&limit≤50&cursor=`, `POST …/library/problems` (dán chữ), `POST …/library/similar`, `GET …/library/problems/{id}`, `POST …/library/problems/{id}/submit`, `GET …/library/shared/{id}`, `POST …/library/shared/{id}/copy`, `GET …/library/review-queue[/{id}]`, `POST …/library/review-queue/{id}/accept|reject`; học sinh `GET /api/v1/student/library/{id}[/hint|/solution]` (lời giải luôn khóa ngoài bài giao, PO-66 G2). Trình chiếu: `GET /api/v1/teacher/present/{docId}/preflight` (hỏi lại theo giờ máy chủ khi lớp còn khóa) và `GET /api/v1/teacher/present/{docId}` (một lần, mọi dữ liệu buổi chiếu). Cấu hình (mặc định trong mã, ghi đè được) `geo.s2e6.create-limit` (20), `geo.s2e6.create-window` (PT60M), `geo.s2e6.pending-limit` (10), `geo.s2e7.reconnect-seconds` (5). Màn web: `/gv/kho-de-cua-toi` (rail "Kho của tôi"), `…/de/:id`, `…/kho-chung/:id`, `…/hang-doi-soat`, `/gv/trinh-chieu/:id` (dữ liệu chỉ trong bộ nhớ trang, không service worker). Seed `db/seed/e2e/850_s2e67_core.sql` (mỗi epic × TC × làn một tổ chức).
<!-- --- T-261126-24 (S2-E4) --- -->
- **S2-E4 chat chỉnh nháp đề, import docx/pdf, đối chiếu trùng (T-261126-24; US-S2E4-01…03):** migration V260 (`problem_draft_chat`, `problem_draft_edit`, `import_job`, `import_item`; thêm quyền UPDATE `solution_doc.statement/title/figure`). Module `content` thêm `internal/authoring` (chat + hoàn tác), `internal/importer` (đọc tệp, tách bài), `internal/dedup` (chuẩn hóa + độ giống). **Chat:** `GET /api/v1/teacher/problem-drafts/{id}/chat`, `POST …/chat/messages` (1…1000 ký tự; tối đa 30 lượt mỗi nháp, lượt 31 → `CONFLICT` và KHÔNG gọi AI), `POST …/chat/proposals/{messageId}/accept` (`{after}` = sửa tay) `|reject`, `POST …/chat/undo` (giữ 10 bước gần nhất), `POST …/chat/recheck`. AI (task `authoring_chat`, đáp mẫu `aigateway/internal/MockAuthoringReplies`, prompt thật `AnthropicPrompts.AUTHORING_CHAT`) chỉ trả MỘT câu hỏi lại hoặc MỘT đề xuất `{target: statement|answer, before, after, source, unsure}`; nháp chỉ đổi khi giáo viên Nhận — khi đó chữ đề của nháp và của sổ lời giải CHƯA duyệt đổi theo, mô tả hình được vá nếu dữ kiện là độ dài cạnh ("BC = 13" → "BC = 14"; không vá được thì bỏ mô tả hình của sổ), nhãn máy về "Cần xem lại" (xóa kết quả kiểm) tới khi kiểm lại đạt. Đề đã duyệt không chỉnh qua chat (`CONFLICT`). **Import:** `POST /api/v1/teacher/problem-imports` `{fileName, sizeBytes}` (chỉ docx/pdf; > 10 485 760 byte → `PAYLOAD_TOO_LARGE`), `PUT …/{id}/file?offset=&total=` (octet-stream, đoạn ≤ 1 MB), `GET …/{id}`, `POST …/{id}/drafts` `{indexes}`. Loại tệp nhận theo NỘI DUNG; docx đọc bằng JDK (zip + StAX, tắt DTD/thực thể ngoài, trần 30 MB sau giải nén, không nạp `vbaProject.bin`), pdf bằng PDFBox 3.0.5 (thư viện mới của `pom.xml`); tệp tạm bị xóa ngay sau khi tách. Tách bài bằng quy tắc cố định (`ExerciseSplitter`: đoạn mở bằng "Bài n." / "Câu n:" / "Bài tập n)" / "Ví dụ n."; phần "Lý thuyết / Định nghĩa / Định lí / Ghi nhớ…" bị bỏ và báo), tối đa 50 bài. Mỗi mục được tick thành một nháp S2-E3 (`problem_draft`, "AI soạn" + "Cần xem lại") và tính một lượt `content.api.LibraryQuota` kênh `IMPORT` trong cùng giao dịch (vượt 20 đề / 60 phút → `RATE_LIMITED`, cả lô không ghi). **Đối chiếu trùng** (`Dedup`): chuẩn hóa NFC + chữ thường + gộp khoảng trắng + bỏ dấu câu cuối; bằng nhau = "đã có trong kho" (mặc định không tick, không bao giờ tạo bản trùng); độ giống Levenshtein 0,90…<1 = "gần giống bài …, xem?" (không chặn); phạm vi chỉ Kho chung của tổ chức + sổ đề và nháp của CHÍNH giáo viên; bài đã lưu từ lần import trước nay đã chỉnh = "cập nhật khi lưu" (ghi đè đúng nháp đó). Màn web: `/gv/chinh-nhap` (mục "Nháp"), `/gv/chinh-nhap/:id` (C2-04a), `/gv/nhap-tu-tep` (C2-04b…d). Seed `db/seed/e2e/860_s2e4_core.sql` (tổ chức kho rỗng + tổ chức có kho). Tệp pdf mẫu của E2E (`e2e/tests/s2e4/fixtures/`) sinh bằng `make s2e4-fixtures`.
<!-- --- T-261126-25 (S2-E9) --- -->
- **S2-E9 biến thể đề, xuất ảnh/PDF, liên kết chỉ xem, câu trắc nghiệm (T-261126-25; US-S2E9-01…03):** migration V280. Module `geometry` (`internal/variant`): `VariantGenerator` sinh số liệu tất định theo hạt giống (1…100, khác gốc, khác nhau, dựng được bằng `PlaneEngine`), đáp số dạng chuẩn (`9√3`); module `content` gọi qua bean `planeVariantGenerator` (`Function<Map, Map>`). Module `content`: `internal/variant` (`POST|GET /api/v1/teacher/variants`: 1…10 biến thể thành đề mới trong "Của tôi", nhãn "AI soạn" / "Cần xem lại", mỗi biến thể tính một đề vào `LibraryQuota`; bảng `problem_variant`) và `internal/export` (`GET /api/v1/teacher/exports/problems`, `POST /api/v1/teacher/exports`: nội dung 1…20 đề cho bản xuất, "kèm lời giải" chỉ khi đã duyệt, đề đang giao còn khóa phải `confirmLocked` và ghi `export_confirm_log`; `POST|GET|DELETE /api/v1/teacher/share-links`: liên kết chỉ xem, bảng `problem_share_link` chỉ lưu băm của mã). Đường công khai `GET /api/v1/share/<mã>` (JSON hoặc trang HTML tự chứa) do bộ lọc `ShareLinkPublicFilter` phục vụ trước bộ kiểm thẻ; mã sai / hết hạn / thu hồi cùng `NOT_FOUND`, phương thức ghi `FORBIDDEN`, 100 lần mã sai mỗi địa chỉ mạng trong 10 phút thì `RATE_LIMITED` (`geo.s2e9.share.fail-limit`, `geo.s2e9.share.fail-window`).
- **Xuất tệp ở trình duyệt (không thêm thư viện):** `web/src/features/s2e9/render.ts` vẽ trang A4 lên canvas theo token theme, PNG tải thẳng; `exportModel.ts` (thuần) ghi PDF 1.4 mỗi trang một ảnh JPEG. Màn: `/gv/xuat-de`, `/gv/xuat-de/de/:id`.
- **Câu trắc nghiệm của bài luyện:** module `assignment` thêm `Choice*` (bảng `assignment_item_choice`, lớp phủ lên `assignment_item`): `PUT|DELETE /api/v1/teacher/practice-sets/{id}/items/{vị trí}/choice`, `GET …/choices`, học sinh `GET /api/v1/student/practice-sets/{id}/choices` (không có cờ đúng) và `POST /api/v1/student/practice-items/{assignmentId}/choice-attempts`; lượt thử ghi qua `fn_record_practice_attempt` nên kết quả đếm chung với câu điền. `ChoiceGuardInterceptor` chặn gõ đáp số và "Em nghĩ đáp số này đúng" trên câu trắc nghiệm. Giao diện ở `features/s2e8` (`ChoiceEditor`, `choice.ts`, `PracticeRunner`).
<!-- --- T-261126-42 (S3 dữ liệu mẫu) --- -->
- **Dữ liệu mẫu chung chặng 3 (T-261126-42):** `db/seed/e2e/910_s3_core.sql` + `db/seed/fixture-ids.d/s3.json` nạp F-S3-001…053 (cô Lan `GV-7K2M-9QPA`/`Lan@2026x`, thầy Khôi `GV-4D8R-2WNX`/`Khoi@2026x`, học sinh mật khẩu `HocSinh#2026`; lớp 11A1/11A2/10B; bộ tuần 15/16; bảng trạng thái 11A1) trong trường "Cộng đồng" (F-S2-100), chỉ dùng schema MVP + S2. Mã lớp `HK-XXXX` lưu ở `class.join_code` dạng `HKXXXX`; năm học chưa có cột (S3-E1 thêm). Đề của bộ là đề kho bộ `s3_tuan` (cấp cho "Cộng đồng"). Task S3 thêm trạng thái riêng bằng seed của mình, không sửa 910.
<!-- --- T-261126-28 (S3-E1, S3-E5) --- -->
<!-- --- T-261126-29 (S3-E2) --- -->
<!-- --- T-261126-30 (S3-E3) --- -->
- **S3-E3 Kết quả lớp + "Cả lớp vướng ở đâu" (T-261126-30; US-S3E3-01…03, C3-04):** không migration mới (đọc `assignment_set/item`, `assignment_progress`, `practice_attempt`, `event_log` kind `hint`, `qa_turn`). Module `tracking` (`internal/classboard`): `GET /api/v1/teacher/class-results/classes`, `…/{classId}/sets`, `…/{classId}/sets/{setId}/board?limit&cursor` (hàng = em Đang học + em Đã rời có bài làm, xếp theo tên theo chữ cái tiếng Việt rồi mã người dùng; ô `correct|review|doing|todo`; tối đa 100 hàng/trang, con trỏ; **không** tổng / phần trăm / điểm / hạng), `…/evidence?item&userCode[&work=true]` (bằng chứng một ô; `work` thêm đề bài cho "Mở bài làm" chỉ đọc), `…/stuck` (mỗi đề đủ `geo.tracking.min-aggregate` bài làm — mặc định 5, `GEO_MIN_AGGREGATE` — thì gọi bộ gộp qua `aigateway` task `class_stuck` với dữ liệu ẩn danh đã che email / số điện thoại; chưa đủ, lớp nhỏ, lỗi hoặc quá `geo.ai.timeout` thì dữ liệu thô; đầu vào không đổi thì dùng kết quả trong bộ nhớ, không gọi lại). Chủ lớp mới đọc được: học sinh `FORBIDDEN`, ngoài quan hệ `NOT_FOUND`; mọi phản hồi `no-store`.
- **Bộ gộp giả lập (D-GEO-047):** khi nhà cung cấp là `mock`, đáp mẫu do `tracking` dựng (`StuckDigest.mockReply`: bước nhiều em dừng nhất) hoặc theo kịch bản của ca kiểm. Móc dev/test: `POST /test-hooks/s3e3/sandbox` (giáo viên, lớp, học sinh theo trạng thái, bộ bài trên đề `s3e2_kho`, bảng trạng thái, tương tác), `POST /test-hooks/s3e3/events`, `POST /test-hooks/s3e3/stuck-script`; quá giờ / lỗi dùng `POST /test-hooks/ai`. Seed `930_s3e3_core.sql` (tổ chức thử), `fixture-ids.d/s3e3.json`.
- **Web `features/s3e3`:** `/gv/ket-qua-lop?lop=&bo=` (bảng, khung bằng chứng, thẻ nhận định / dữ liệu thô) và `/gv/ket-qua-lop/bai-lam?lop=&bo=&de=&ma=` (chỉ đọc). E2E `e2e/tests/s3e3/` (api 13 ca, ui 38 ca), IT `it/s3e3/ClassBoardS3E3IT` (5 ca).
<!-- --- T-261126-31 (S3-E4, S3-E5) --- -->
<!-- --- T-261126-32 (S3-E6, S3-E5) --- -->
<!-- ===== Chặng 5 (T-261128-51, PLAN_code-s5 §5 luật 2): mỗi task chỉ thêm dòng ngay dưới mốc của mình ===== -->
<!-- --- T-261128-51 (khung) --- -->
- **Khung chặng 5 (T-261128-51; PLAN_code-s5 §1 P4–P8, §4, §5):** chỗ cắm web rỗng `features/s5e1…s5e6` (đã cắm vào `features/index.ts`, `types.ts`; task không sửa hai tệp này), thư mục spec `e2e/tests/s5e1…s5e6`, gói máy chủ mới `lessonplan`, `exam`, `assessment`, `aigrade` (chỉ `package-info.java`). `make traceability ARGS="--epic S5"` (bí danh `S5` = mọi `S5-E<n>`, mã `TC-S5En-nn`; reporter nhận tag `@TC-S5En-nn`). Migration V500–V504 thêm 8 giá trị `ai_purpose` (`lesson_plan`, `lesson_patch`, `class_notice`, `kb_qa`, `grade_ocr`, `grade`, `exam_draft`, `class_errors`; `ADD VALUE IF NOT EXISTS`, task không sửa enum). Cờ `geo.s5.grading.enabled` (S5-E4, US-S5E5-02/03) và `geo.s5.ai-grading.enabled` (S5-E6) mặc định `false` (cờ tắt = API 404, menu ẩn, job không chạy); hồ sơ `test` (IT) và `dev` (`make run`, `make e2e`) bật cả hai. Khóa cấu hình chặng 5 viết dạng chấm (`s5.<khóa>: …`) dưới mốc của task để không trùng khóa `s5:`. Dữ liệu mẫu chung `db/seed/e2e/s5_000_core.sql` (F-S5-001, 002, 010, 011, 050: cô Lan, thầy Khôi, lớp 11A1, 11A2, đề `D-KC-01`) + `db/seed/fixture-ids.d/s5.json` (27 mã F-S5, UUID `00000000-0000-7000-8005-<nnn>`); phần cần bảng mới do task chủ bảng nạp bằng `s5_<nnn>_<feature>_*.sql` của mình với UUID trong `s5.json`. `seed-reset.sh` chạy `e2e/*.sql` theo thứ tự glob của bash (chữ số trước chữ cái): `s5_*` chạy sau mọi tiền tố số (`930_*`); đề `D-KC-01` thuộc bộ `s5_core` chưa cấp cho trường nào (task cần thì tự thêm `catalog_bank_access`). Mốc `T-261128-NN` có trong sql-lint.properties, ArchitectureTest.java, application.yml, Makefile, tệp này, `aigateway/internal/AnthropicPrompts.java` và `MockAiProvider.java`.
<!-- --- T-261128-52 (S5-E2) --- -->
- **Ra đề theo ma trận (T-261128-52; S5-E2 US-01…04):** module `exam` (bảng V505: `exam_data_version`, `exam_matrix`, `exam_item_template`, `exam_bank_item` dùng chung không `org_id`; `exam_set`, `exam_variant` theo trường). **Lệnh nạp** `make exam-import` (tùy chọn `VERSION=…`, `PROFILE=…`) đọc `artifacts/GEO/materials/de-thi` (chỉ đọc; `geo.s5.exam.data-dir`/`GEO_EXAM_DATA_DIR`, đường tương đối tìm từ thư mục chạy lên thư mục cha), kiểm schema (tập con của `check.py`), đáp số câu nguồn MVP so `mau-cau/engine-values.json` (sai số > 1e-6 → loại), ma trận tổng điểm 10 + trọng số; lũy đẳng theo băm ("0 thêm, 0 đổi"); exit 1 khi có bản ghi bị loại. Lắp đề `exam/internal/domain/Assembler` viết lại `lap_de.py` (7 ràng buộc, bốc lại ≤ 600 lần/mã, tái lập theo seed bằng `java.util.Random`); IT `it/s5e2/LapDeCheckPyIT` đối chứng bằng `check.py` `kiem_doc_lap` (cần `python3`). API giáo viên: `GET /api/exam/catalog`, `POST /api/exams/preview`, `POST /api/exams` (MSG-S5-10/11/12/13), `GET /api/exams[?shelf=mine|draft]`, `GET /api/exams/{id}`, `POST /api/exams/{id}/replace`, `POST /api/exams/{id}/approve`; cổng cho S5-E4 `exam.api.ExamSetGuard.requireAssignable`. Màn `/gv/ra-de`, `/gv/ra-de/:id`. Móc dev/test `/test-hooks/s5e2/{import,replace-last-item,graded-assignment}`; E2E gọi móc `import` (lũy đẳng) trước khi lắp đề vì `seed-reset` xóa bảng dữ liệu đề.
<!-- --- T-261128-53 (S5-E1) --- -->
- **S5-E1 trợ lý soạn giáo án (T-261128-53, US-S5E1-01…03):** module `lessonplan` (`internal/{repo,service,web}`), API `/api/v1/teacher/lesson-plans` (`GET /catalog`, `POST` → 202 "Đang soạn", `GET /{id|GA-nnnn}`, `POST /{id}/retry`). Migration V525 (bảng `lesson_plan`, `lesson_plan_version`, `lesson_plan_turn`, danh mục `lp_*`), V526 (danh mục PPCT/kiến thức/kho bài tập sinh từ `prompt-lab/giao-an`, nằm trong hàm `lp_catalog_load()`; seed `s5_150_s5e1_core.sql` gọi lại hàm vì bảng `lp_*` chưa có trong `keep-tables.txt`, và nạp GA-0001 = F-S5-020/021). Task AI `lesson_plan`: system prompt V8 nguyên văn `prompt-final.md` v1.1 §2 (`AnthropicPrompts.LESSON_PLAN`, `ai_call_log.prompt_version` = `V8` qua `AnthropicPrompts.taskVersion`), máy chủ dựng tin nhắn §3, chuẩn hoá khoá + kiểm luật A §4 (`LessonCheck`), gọi lại đúng một lần; hạn mức `geo.s5.lesson-plan.daily-limit` (30 lượt/ngày giờ VN). Giả lập `MockAiProvider` (mốc 53): `F-S5-093` mặc định, kịch bản `F-S5-093b`, `keys`, `badkt`, `unsure`, `question`, `broken`, `refusal` qua `/test-hooks/ai` (`scenario` hoặc `qaReplies` theo lượt). Móc `/test-hooks/s5e1/plans/{id}?orgId=` (tin nhắn đã gửi, `fixKeys`), `/test-hooks/s5e1/turns`. Web `features/s5e1`: `/gv/giao-an/moi` (C5-08), `/gv/giao-an/:id` (màn kết quả theo `kind`). E2E `e2e/tests/s5e1/` (api 16, ui 3), IT `it/s5e1/` (18).
<!-- --- T-261128-54 (S5-E1, S5-E2 xuất) --- -->
<!-- --- T-261128-55 (S5-E5) --- -->
<!-- --- T-261128-56 (S5-E3) --- -->
- **S5-E3 kho tri thức (T-261128-56, US-S5E3-01, 02, 07):** module `knowledge` gói `internal/kb/{repo,service,web}` + cổng `knowledge.api.KbRetriever` (cho hỏi đáp T-261128-58). Migration V605: `kb_document` (mã `TL-nn` theo giáo viên, nhãn "AI soạn"), `kb_document_version` (Nháp → Chờ duyệt → Đang dùng → Lưu trữ, tối đa một bản Đang dùng, trigger bất biến cho bản đã rời Nháp / từng dùng, tệp gốc `bytea`, băm chuẩn hoá đối chiếu trùng), `kb_section` (tsvector `simple` trên `kb_norm` = chữ thường, bỏ dấu, ²→2), `kb_grant` (lớp hoặc bài của lớp, `valid_from`/`valid_to`), `kb_upload` (tải theo đoạn vì thân yêu cầu ≤ 1 MB). API giáo viên `/api/v1/teacher/knowledge`: `POST /uploads` {fileName, sizeBytes} (docx/pdf/md ≤ 10 MB, MSG-S5-22) → `PUT /uploads/{id}?offset=` (octet-stream ≤ 768 KB) → `POST` {uploadId | title+content | fromLessonPlan} (201 Nháp v1; trùng → 200 `duplicate`), `GET`, `GET /{id|TL-nn}[?version=]`, `GET /{ref}/versions/{v}/file`, `PUT /{ref}/versions/{v}` (bản đã dùng → phiên bản mới + MSG-S5-23), `POST /{ref}/versions/{v}/submit|activate`, `POST /{ref}/archive`, `POST|GET /{ref}/grants`, `DELETE /{ref}/grants/{id}`; `GET /api/v1/teacher/classes/{classId}/knowledge[?assignmentId=&at=]`. Truy xuất: từ của câu hỏi (trừ từ dừng) nối OR, `ts_rank_cd(…, 1|32)` ≥ `geo.kb.min-score` (0,1), mục trùng mã KT của đề +1, tối đa 5. Móc dev/test `/test-hooks/s5e3/{sample-docx,retrieve,bulk}`. Seed `s5_300_s5e3_kb.sql` (F-S5-040, 041) + `fixture-ids.d/s5e3.json`. Web `/gv/kho-tri-thuc`. E2E `e2e/tests/s5e3/kb.api.spec.ts` (15), IT `it/s5e3/KbS5E3IT` (4), UT `KbSplitterTest` (4).
<!-- --- T-261128-57 (S5-E4) --- -->
<!-- --- T-261128-58 (S5-E3) --- -->
<!-- --- T-261128-59 (S5-E4) --- -->
<!-- --- T-261128-60 (S5-E4) --- -->
<!-- --- T-261128-61 (S5-E6) --- -->
<!-- --- T-261128-62 (S5-E6) --- -->
<!-- --- T-261128-63 (S5-E2, S5-E3) --- -->
<!-- --- T-261128-64 (S5-E5) --- -->
<!-- --- T-261128-65 (S5-E6) --- -->
<!-- --- FIX chặng 5 (task FIX T-261128-*) --- -->
<!-- --- FIX (task FIX T-261126-35, 43+) --- -->
- **E2E theo mức ảnh hưởng (T-261126-45, DECISIONS 26/11):** `make e2e-affected` lấy diff so với `worktree-mvp-wave0` (đổi bằng `BASE=<ref>`), xếp mức theo bản đồ dữ liệu `artifacts/GEO/work/s23/impact-map.json` (luật regex: tệp -> epic sở hữu -> epic phụ thuộc; tệp không khớp luật nào = L2), rồi chạy `scripts/e2e.sh` MỘT lượt: L0 = spec của epic bị đụng + smoke; L1 = L0 + spec các epic phụ thuộc; L2 = trọn bộ; luôn trên `api` + `ui-chromium`, L0/L1 thêm spec P0 điện thoại (`MOBILE_P0`, `*.p0m.ui.spec.ts`) của màn bị đụng trên `mobile-pixel`/`mobile-iphone`. `make e2e-affected ARGS="--dry-run"` chỉ in mức, lý do, danh sách spec và biểu thức `-g`; lượt thật ghi `e2e/evidence/<run>/impact.json`. Thêm module / thư mục dùng chung / epic: sửa bản đồ rồi `make e2e-affected-selftest` (4 diff mẫu, exit 1 nếu lệch). Bộ smoke (~30 test đường chính: đăng nhập, Kho đề, giao bài, làm bài, theo dõi) gắn tag `@smoke`: `make e2e ARGS="-g @smoke"`.
