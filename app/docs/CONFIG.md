# Bảng cấu hình chung (nguồn duy nhất)

Phiên bản: v1.07 · 2027-01-01

Bảng này là nguồn duy nhất cho các con số mà khung mã và ARCH cùng dùng (D-GEO-168; RV-GEO-20, 37).
ARCH, BA và QC dẫn tới đây, không chép số. Đổi một giá trị thì sửa **cùng lúc** tệp này, `application*.yml` và
`ConfigIT` (kiểm thử đọc cấu hình đã nạp và so với bảng này).
Ngưỡng hiệu năng giữ nhãn "đề xuất" như ở `06_nfr.md`.

## 1. CSDL và nhóm kết nối
| Khóa | Giá trị | Ở đâu trong mã | Nguồn |
|---|---|---|---|
| Kích thước nhóm kết nối | **20 mỗi nút** (`GEO_DB_POOL`), nhóm cố định (`minimum-idle` = 20) | `spring.datasource.hikari.maximum-pool-size` | ADR-GEO-04; `05_capacity.md` §4.2; D-GEO-168 |
| Chờ lấy kết nối | **2 giây**, quá hạn trả `503 SERVICE_OVERLOADED` + `Retry-After` | `hikari.connection-timeout: 2000`; `GlobalExceptionHandler` | ADR-GEO-04; `05_capacity.md` §7; NFR-GEO-054, 055 |
| `statement_timeout` đường nóng | **2 giây** | `hikari.connection-init-sql` | ADR-GEO-12; NFR-GEO-054 |
| `idle_in_transaction_session_timeout` | 10 giây | `hikari.connection-init-sql` | ADR-GEO-12; `05_capacity.md` §7 |
| `maxLifetime` kết nối | 25 phút | `hikari.max-lifetime: 1500000` | ADR-GEO-04 |
| Phát hiện rò kết nối | 10 giây, chỉ profile `test` | `application-test.yml` | ADR-GEO-04 |
| JDBC `connectTimeout` / `socketTimeout` | 3 giây / 30 giây (lưới an toàn dưới `statement_timeout`) | URL JDBC | khung mã |
| Kết nối của Flyway | riêng, ngoài `geo-pool`; cùng địa chỉ, tài khoản với datasource; `lock_timeout` 5 giây, `statement_timeout` 300 giây mỗi câu (300 là số chọn, chưa đo) | `spring.flyway.url / user / password / init-sqls` | K-GEOEX35, `artifacts/GEO/work/dethi/RUI-RO-MIGRATION.md`; ca `FlywayTimeoutIT` |

Migration hỏng giữa chừng (chờ khóa quá 5 giây, đứt kết nối): PostgreSQL quay lui giao dịch của migration đó, lịch sử không ghi thành công, app không khởi động. Gỡ nguyên nhân rồi khởi động lại là chạy tiếp; các migration xong trước giữ nguyên. Cần quay về cách cũ: bỏ bốn khóa `spring.flyway.url / user / password / init-sqls`. Migration định chạy một câu quá 30 giây phải đặt URL riêng cho Flyway (`socketTimeout`).

Chưa có trong khung (sẽ thêm khi có tác vụ nền thật): nhóm riêng 5 kết nối cho tác vụ nền và `statement_timeout`
30 giây cho báo cáo nền (ADR-GEO-04, 12).

## 2. Redis
| Khóa | Giá trị | Ở đâu | Nguồn |
|---|---|---|---|
| Thời hạn lệnh | **100 ms**, lỗi thì bỏ qua bộ đệm và đọc CSDL (fail-open; riêng giới hạn tốc độ chuyển sang bộ đếm cục bộ) | `spring.data.redis.timeout: 100ms` | ADR-GEO-05; `05_capacity.md` §7; NFR-GEO-054 |
| Thời hạn kết nối | 100 ms | `spring.data.redis.connect-timeout` | như trên |
| Tiền tố khóa | `geo:` (test: `geotest:`) | `geo.redis.key-prefix` | khung mã |
| Thẻ đã đăng xuất | khóa `revoked:<vân tay thẻ>`, TTL = thời gian sống còn lại; Redis lỗi thì **cho qua**, trừ thẻ đăng xuất ngay tại nút đó; hỏi lại sau 5 giây | `RevokedTokens`; `POST /api/v1/auth/logout` | K-GEOH3D49; ADR-GEO-05 |

## 3. HTTP
| Khóa | Giá trị | Ở đâu | Nguồn |
|---|---|---|---|
| Trần thân yêu cầu | **1 MB** (1 048 576 byte), vượt trả `413 PAYLOAD_TOO_LARGE` | `geo.http.max-body-bytes`; `BodySizeLimitFilter` | M-004 (5) |
| `Retry-After` mặc định | 2 giây (giây nguyên, làm tròn lên) cho `429` và `503 SERVICE_OVERLOADED` | `geo.http.retry-after` | `05_capacity.md` §7; NFR-GEO-055 |
| Phản hồi nhạy cảm | `Cache-Control: no-store` (kèm `Pragma: no-cache`) cho lời giải, gợi ý, trạng thái khóa; áp cả phản hồi lỗi của endpoint đó | chú thích `@NoStore` (phương thức hoặc lớp controller) → `NoStoreInterceptor`; ngoài MVC dùng `CacheHeaders.noStore(response)` | D-GEO-145 |
| Cổng AI | bỏ trống = 10 giây (AI giả lập), 90 giây (AI thật, mọi profile; **TẠM**); trần một lượt kể cả thử lại. Không áp cho `soan_cau`, `cham_cau`: hai việc này chờ theo người gọi, trần 150 giây | `geo.ai.timeout` (`GEO_AI_TIMEOUT`) | D-GEO-072 (owner TechLead); PO-60; K-GEOUX27 |

## 4. Phân trang
| Khóa | Giá trị | Ở đâu | Nguồn |
|---|---|---|---|
| Kích thước mặc định | 20 | `geo.paging.default-limit` | ADR-GEO-12 |
| Gói nội dung Kho đề MVP | nạp `content/catalog-mvp.json` (đề HKN-xx, mô tả dựng ở `geometry/problem-specs.json`) vào bộ `main` khi khởi động, chỉ THÊM đề chưa có theo mã (đề đã có, đã lưu trữ hay sửa tay: giữ nguyên, log số đề bỏ qua), engine tính nhãn; mặc định **bật**, profile `test` và `make e2e` tắt (`GEO_CONTENT_PACK_ON_START=false`) | `geo.content.pack.load-on-start`; `ContentPackRunner` | T-261126-02; PO-60 |
| Trần chung | **100** | `geo.paging.max-limit` | M-004 (2); D-GEO-168 |
| Trần Kho đề | **50** (mặc định 20) | `geo.paging.max-limit-by-list."[content.problem-bank]"` | D-GEO-142 |
| Trần riêng khác | thêm khóa `max-limit-by-list."[<mã danh sách>]"`; chỉ được thấp hơn trần chung | `PagingProperties.maxLimitFor` | ADR-GEO-12, `04_query_catalogue.md` |
| Tổng số bản ghi | không trả | — | M-004 (2) |

**Con trỏ** (D-GEO-124, D-GEO-168; RV-GEO-37):
- Mờ, mã hóa **AES-256-GCM** (`geo.paging.cursor-key`, base64 của 32 byte; bắt buộc đặt `GEO_CURSOR_KEY` ở môi trường thật).
- Bên trong là **khóa sắp xếp của dòng cuối, kết thúc bằng `id` UUIDv7** (ví dụ chỉ `id`; `(occurred_at, id)`; bộ nhiều cột của Kho đề).
  Truy vấn: `ORDER BY <khóa…> DESC, id DESC`, trang sau `(<khóa…>, id) < (:k…, :afterId)`, chỉ mục `(org_id, <khóa…> DESC, id DESC)`.
- Gắn **trường** (`org_id` từ thẻ) + **loại danh sách** (`ListKind.code`, ví dụ `content.problem-bank`) + **phiên bản** định dạng (hiện là 2).
  Con trỏ dùng sang trường khác, danh sách khác, bị sửa, sai phiên bản hoặc sai kiểu khóa → `400 INVALID_CURSOR`
  (US-GEO-104-FC8, US-GEO-606-FC4). Không phân biệt lý do trong phản hồi.
- Mã danh sách đặt dạng `<module>.<danh-sách>`, chữ thường, ổn định; đổi mã làm mọi con trỏ cũ của danh sách đó hết hiệu lực.

## 5. Thời gian
| Khóa | Giá trị | Ở đâu | Nguồn |
|---|---|---|---|
| Lưu trữ | `timestamptz`, UTC | schema | ADR-GEO-06 |
| JSON máy chủ trả | **ISO-8601 UTC** dạng `2026-01-02T03:04:05.123456Z` | `spring.jackson.time-zone: UTC`; JVM `TimeZone.setDefault(UTC)` | M-004 (3); D-GEO-168 |
| Đồng hồ quyết định giờ mở lời giải | `now()` của CSDL, không dùng giờ máy chủ ứng dụng hay thiết bị | SQL | ADR-GEO-06 |
| Múi giờ hiển thị | **luôn `Asia/Ho_Chi_Minh` (giờ Việt Nam)**, không theo múi giờ thiết bị; máy chủ dùng khi phải dựng chữ có giờ | `geo.time.display-zone`; Playwright `timezoneId` | BR-GEO-233; US-GEO-604-SC6; D-GEO-168 |

## 6. Mã lỗi
Thân lỗi: `{code, message (tiếng Việt), requestId, details[]}`; `code` là hằng ổn định (`ErrorCode`), không đổi tên.

| `code` | HTTP | Khi nào | `Retry-After` |
|---|---|---|---|
| `VALIDATION_FAILED` | 400 | dữ liệu gửi lên sai, `limit` < 1 | |
| `INVALID_CURSOR` | 400 | con trỏ hỏng / khác trường / khác danh sách / khác phiên bản | |
| `UNAUTHENTICATED` | 401 | thiếu hoặc sai thẻ | |
| `FORBIDDEN` | 403 | không đủ quyền | |
| `NOT_FOUND` | 404 | không có hoặc không được thấy | |
| `METHOD_NOT_ALLOWED` | 405 | | |
| `CONFLICT` | **409** | xung đột trạng thái: đổi giờ khi đã mở, giao lại cùng đề (D-GEO-143, 161) | |
| `PAYLOAD_TOO_LARGE` | 413 | thân > 1 MB | |
| `UNSUPPORTED_MEDIA_TYPE` | 415 | | |
| `RATE_LIMITED` | **429** | vượt giới hạn tốc độ (`05_capacity.md` §7; NFR-GEO-056) | có |
| `INTERNAL` | 500 | lỗi không lường trước (không lộ chi tiết) | |
| `DEPENDENCY_UNAVAILABLE` | 503 | CSDL hoặc dịch vụ phụ trợ hỏng | |
| `SERVICE_OVERLOADED` | **503** | quá tải: hết chờ nhóm kết nối 2 giây, rào cách ly đầy (D-GEO-143; NFR-GEO-055) | có |
| `TIMEOUT` | 504 | truy vấn vượt `statement_timeout` | |

Tạo lỗi có `Retry-After` trong mã: `AppException.rateLimited(Duration)`, `AppException.overloaded(Duration)`.

## 7. Kiểm thử và công cụ
| Hạng mục | Giá trị | Nguồn |
|---|---|---|
| Trần câu lệnh SQL mỗi yêu cầu | đọc ≤ 4, ghi ≤ 6, không phụ thuộc số dòng; đo bằng `SqlStatementCounter` (datasource-proxy) | NFR-GEO-009; D-GEO-170 |
| Móc kiểm thử SQL | chỉ profile `test`: `spring.flyway.locations` thêm `classpath:db/testhooks` (`src/test/resources`) | D-GEO-169 |
| Kiểm ranh giới đúng R qua API | R = giờ máy chủ + 2 giây rồi chờ | D-GEO-169 |
| E2E | Playwright (`app/e2e`), múi giờ `Asia/Ho_Chi_Minh` | D-GEO-170 |
| Thử tải | Gatling Java DSL (`app/loadtest`) | D-GEO-170 |
| Bộ đo MVP | `make bench-mvp` (`scripts/bench-mvp.sh`, lớp `it/mvp/MvpBench`, ngoài `make verify`): mọi đề của bộ đề chuẩn (hợp mã `geometry/problem-specs.json`, `content/scene-specs.json`, `mock-ai/benchmark.json`) → `artifacts/GEO/evidence/MVP-METRICS-<yyyymmdd-HHmm>/report.md + report.json`; mã thoát ≠ 0 khi chỉ số bắt buộc trượt. Mock mặc định; AI thật: `GEO_AI_PROVIDER=anthropic GEO_AI_API_KEY=…` | MVP.md §9, PO-60 |

## 8. Profile và khóa bí mật (chốt khởi động `ProfileGuard`)
| Hạng mục | Giá trị | Nguồn |
|---|---|---|
| Profile mặc định | **không có**; phải bật tường minh `dev`, `test` hoặc `prod`. Không bật thì máy chủ từ chối khởi động | soát Đợt 0 (22/11/2026) |
| Cách bật | `make run`: `-Dspring-boot.run.profiles=dev`; `scripts/e2e.sh`: `--spring.profiles.active=dev`; IT: `@ActiveProfiles("test")` | — |
| `prod` cùng `dev`/`test` | từ chối khởi động | — |
| Khóa bắt buộc ngoài dev/test | `GEO_AUTH_SECRET` (`geo.auth.secret`), `GEO_AUTH_CODE_PEPPER` (`geo.auth.code-pepper`), `GEO_CURSOR_KEY` (`geo.paging.cursor-key`): không có mặc định trong `application-prod.yml`; rỗng hoặc còn giá trị dev thì từ chối khởi động | D-GEO-152 |
| `geo.http.trust-forwarded-for` | `false` (mặc định và prod; prod chỉ bật bằng `GEO_TRUST_FORWARDED_FOR=true` khi có proxy tin cậy); `true` ở dev/test để E2E mô phỏng nhiều IP | TC-GEO-0179 |
| `/dev/token`, `/test-hooks/*` | chỉ có ở dev/test (`@Profile`); ngoài dev/test không công khai trong `AuthFilter` (không thẻ => 401, có thẻ => 404) | PO-51 |
| `geo.ai.provider` | `mock` hoặc `anthropic`; giá trị khác từ chối khởi động. Ngoài dev/test (prod) **cấm `mock`**; `application-prod.yml` mặc định `anthropic` | PO-60 (MVP.md §8 M0) |
| `GEO_AI_API_KEY` (`geo.ai.api-key`) | bắt buộc khi `geo.ai.provider=anthropic` (mọi profile); không in ra nhật ký, thông báo lỗi, ai_call_log | BR-GEO-106, PO-60 |

## 8b. Cổng AI (`geo.ai`, `aigateway`)
| Khóa (biến môi trường) | Mặc định | Ghi chú |
|---|---|---|
| `geo.ai.provider` (`GEO_AI_PROVIDER`) | `mock` (dev/test/CI), `anthropic` (prod) | `MockAiProvider` (D-GEO-047) / `AnthropicAiProvider` (Claude Messages API qua HttpClient của JDK) |
| `geo.ai.model` (`GEO_AI_MODEL`) | `gia-lap-1` (mock); provider `anthropic` thì giá trị giả lập này thành `claude-sonnet-5-6` (prod yml đặt sẵn) | đổi model bằng cấu hình (US-GEO-103-SC2) |
| `geo.ai.prompt-version` (`GEO_AI_PROMPT_VERSION`) | `p1` (mock); `anthropic` + `p1` thành `a4` (`AnthropicPrompts.VERSION`), prod cũng vậy | ghi vào ai_call_log và báo cáo bộ đề chuẩn |
| `geo.ai.anthropic.base-url` (`GEO_AI_BASE_URL`) | `https://api.anthropic.com` | test trỏ vào máy chủ HTTP giả |
| `geo.ai.anthropic.api-version` | `2023-06-01` | tiêu đề `anthropic-version` |
| `geo.ai.anthropic.max-tokens` | 16000 | trần token ra mỗi lượt; bị cắt (`max_tokens`) = lỗi |
| `geo.ai.anthropic.attempt-timeout` (`GEO_AI_ATTEMPT_TIMEOUT`) | 45 s | một lần gọi HTTP; hết giờ = lỗi quá thời gian (`TIMEOUT`, không thử lại) |
| `geo.ai.anthropic.max-retries` / `retry-backoff` | 2 / 1 s (nhân đôi; theo `retry-after` nếu có, tối đa 30 s) | chỉ 429, 5xx, lỗi mạng; 4xx khác, JSON hỏng, `refusal` trả ngay `DEPENDENCY_UNAVAILABLE` |
| `geo.ai.anthropic.fallbacks` | `default` (+ beta `server-side-fallback-2026-07-01`) | chuyển model khi bị từ chối an toàn; rỗng = tắt |
| `geo.ai.anthropic.effort` (`GEO_AI_EFFORT`) | `medium`; đặt rỗng = không gửi (mặc định của model) | `output_config.effort`; chỉ nhận phản hồi có `stop_reason` = `end_turn`, lý do khác là lỗi |
| `geo.ai.pricing.<model>` | Sonnet 5.6: 2 / 10 USD (cache đọc 0,10); Sonnet 5.5 (giữ cho chế độ dự phòng): như 5.6; Opus 5.5: 4 / 20 (0,20); Haiku 5.5: 0,10 / 0,50 — USD / 1 triệu token | bắt buộc có giá của `geo.ai.model` khi provider=anthropic (ProfileGuard từ chối khởi động nếu thiếu; model khác ghi 0 + cảnh báo một lần); nguồn: bảng giá Anthropic theo skill claude-api (cached 2026-12-10), chép 2026-12-25; chi phí = usage thật × giá → `ai_call_log.cost_micro_usd` |
| `geo.ai.cost-per-call` | 0,12 | chi phí mô phỏng của mock (KG-07) |
| `geo.tracking.stuck-deadline` | `PT10S` | PO-83 (BR-S3E3-42): trần chờ bộ gộp "Cả lớp vướng ở đâu" của CẢ màn; mỗi lượt chỉ chờ phần còn lại (`AiGateway.complete(req, maxWait)`), không cộng dồn, không theo `geo.ai.timeout`. Task `class_stuck` có prompt hệ thống riêng và `ai_purpose` = `class_stuck` (V421) |
| `geo.auth.failure-purge-cron` | `0 */10 * * * *` (mỗi 10 phút, giờ VN; `-` = tắt) | PO-71: `AuthFailurePurgeJob` dọn `auth_failure` (HMAC IP) cũ hơn 1 giờ (V420 `fn_purge_auth_failure`) |
| `geo.signature.upgrade-on-start` | `true` | Câu mở sau T-05: `SignatureUpgrade` tính lại chữ ký chuẩn bản cũ → `SIG_VERSION` khi máy chủ sẵn sàng (V422; lũy đẳng) |
| `geo.audit.denied-window` | `PT1H` | PO-76: tối đa một hàng "Từ chối" mỗi (người gọi, loại đối tượng) trong cửa sổ; Redis là đường nhanh, CSDL là nguồn đúng |

Đầu ra AI thật được đưa về đúng định dạng của mock (JSON theo task: scene, solution, hint, ocr, qa) rồi đi qua đường kiểm sẵn có (engine.check, AnswerExpr, Kiểm soát đáp án) — không nới kiểm. Bộ đo: `make bench-mvp` (mục 7).

| Khóa ("Tạo mới với AI", màn Soạn đề) | Giá trị | Ghi chú |
|---|---|---|
| `geo.lego.create-flow` (`GEO_LEGO_CREATE_FLOW`) | `cu` | `cau-v1` = một lượt soạn theo lệnh đã đo + bốn cổng kiểm; `cu` = luồng bốn bước cũ (chỉ ra tự luận). Giá trị khác: từ chối khởi động. IT cũ và `scripts/e2e.sh` đặt `cu` |
| `geo.lego.create-limit-ms` (`GEO_LEGO_CREATE_LIMIT_MS`) | 150000 | trần cả lượt bấm; mỗi lượt gọi AI chỉ chờ phần còn lại (không theo `geo.ai.timeout`; cổng AI chặn trên 150 giây một lượt gọi) |
| `geo.lego.create-redo-ms` (`GEO_LEGO_CREATE_REDO_MS`) | 50000 | còn ít hơn thì không soạn lại. Số đo 60 phiếu thử: soạn trung bình 18,1 s, trung vị 15,8, lâu nhất 61,9; chấm lâu nhất 17,4 |

| Khóa (bài tự học do AI mô tả, PO-155) | Giá trị | Ghi chú |
|---|---|---|
| `geo.selfstudy.ai-enabled` (`GEO_SELFSTUDY_AI_ENABLED`) | prod `false`; dev, test `true` | tắt = `POST /api/v1/student/self-study` và `/ocr` trả `403`, không gọi AI; bài đã lưu vẫn mở. Đổi rồi khởi động lại |
| `geo.selfstudy.daily-limit` (`GEO_SELFSTUDY_DAILY_LIMIT`) | 20 | lượt dựng hình mỗi học sinh mỗi ngày giờ VN; lượt kế trả `429` + `Retry-After` tới 00:00; bộ đếm ở `ai_usage_counter` (`selfstudy.build`) |
| `geo.selfstudy.ocr-daily-limit` (`GEO_SELFSTUDY_OCR_DAILY_LIMIT`) | 30 | lượt đọc ảnh đề mỗi học sinh mỗi ngày giờ VN (PO-157), đếm riêng với trần dựng; lượt kế trả `429` + `Retry-After` tới 00:00; bộ đếm `selfstudy.ocr`. Đổi rồi khởi động lại |

## 9. Quyền bộ đề (bank) của Kho đề — guard bắt buộc (FIX3)
- Bộ `main` mọi trường thấy; bộ khác chỉ tổ chức có hàng `catalog_bank_access` thấy (E5, V50). Không thấy = `NOT_FOUND` (BR-GEO-112), không lộ là đề có tồn tại.
- **Mọi đường đọc hoặc giao một version đề kho theo id PHẢI gọi `vn.geo.server.content.api.BankAccess.requireVisible(versionId)` ở tầng dịch vụ trước khi đọc/ghi**: chi tiết đề (`CatalogService.detail`), lời giải giáo viên (`CatalogService.teacherSolution`), trang chi tiết có cảnh (`SceneService.teacherProblem`), tạo bài giao (`AssignmentService.create`), và mọi đường thêm sau này.
- Lớp SQL cũng kiểm (V59: `fn_catalog_bank_visible` trong `fn_create_assignment`, `fn_get_solution_teacher`; điều kiện bộ trong `CatalogRepository.detail`, `SceneRepository.catalogVersion`). Migration nào định nghĩa lại các hàm này PHẢI giữ điều kiện `fn_catalog_bank_visible`; guard Java vẫn chặn nếu quên.
- Kiểm thử: `it/e5/BankAccessE5IT` (Dev-E5-01…04: giáo viên ngoài bộ → 404 cho chi tiết, lời giải, cảnh, giao bài).

## 10. Log lý do bỏ thẻ số đề cho (K-GEOEX99)
| Khóa | Giá trị | Ở đâu |
|---|---|---|
| `logging.level.vn.geo.server.content.internal.service.GivenChips` | `DEBUG` ở `dev`, `test`; mặc định và `prod` không đặt (mức `INFO`) | `application-dev.yml`, `application-test.yml`; ca `GivenChipsTest.debugOnlyInDevAndTest` |

- `INFO` (mọi profile), một dòng mỗi lần lọc: `the de cho: giu N / bo M`. `giu 0 / bo 0` nghĩa là AI không gửi thẻ nào.
- `DEBUG`, một dòng mỗi thẻ bị bỏ: `bo the de cho: ma=<mã> the=<chỉ số trong danh sách AI gửi, từ 0> diem=<số điểm>`.
- `DEBUG`, một dòng mỗi lần máy chủ ghép tên đoạn (PO-159): `ghep the de cho: the=<chỉ số> diem=2`. Thẻ đã ghép vẫn qua mọi luật lọc, có thể bị bỏ ở dòng sau.
- Không bao giờ ghi chữ đề, chữ thẻ, giá trị hay đáp số.

Trước khi lọc (K-GEOEX101), chữ thẻ được chuẩn hoá và thẻ giữ lại hiện đúng bản đã chuẩn hoá: NFC; bỏ ký tự không hiện (U+200B–U+200D, U+2060, U+FEFF); mọi khoảng trắng Unicode (gồm không ngắt, xuống dòng) thành một dấu cách, cắt hai đầu; `＝`, `﹦` thành `=`. Không đổi chữ số, đơn vị, chữ; luật giá trị và "có trong đề" (PO-156, PO-158) giữ nguyên.

Sau chuẩn hoá (PO-159), thẻ đúng 2 điểm mà cả chữ chỉ là một số (kèm đơn vị được, ví dụ `6`, `6 cm`, `2√3`) được ghép thành `<hai tên điểm> = <chữ>` (ví dụ `AB = 6 cm`). Thẻ 0 hoặc 3 điểm, hoặc chữ có thêm chữ (`AB 6`, `cạnh 6`), không ghép và vẫn mang mã `fmt_eq_none` / `fmt_eq_like`.

Giá trị chỉ được đọc thành số sau khi đã khớp đề, nên thẻ gắn điểm có giá trị lạ mà đề không ghi mang mã `not_in_text`.

| Mã | Lý do |
|---|---|
| `fmt_eq_none` | không có dấu `=` |
| `fmt_eq_like` | không có dấu `=` mà có dấu gần giống (`:` `≈` `≃` `≅` `∼` `∶` `꞊`) |
| `fmt_eq_many` | từ hai dấu `=` trở lên (ví dụ chuỗi bằng nhau) |
| `fmt_label_empty` | trước dấu `=` không có chữ |
| `fmt_value_empty` | sau dấu `=` không còn gì (đã bỏ đơn vị) |
| `fmt_value_unit` | giá trị có trong đề nhưng là số kèm chữ hay đơn vị lạ, không đọc được thành số |
| `fmt_value_nan` | giá trị có trong đề nhưng không đọc được thành số (dạng khác) |
| `points_invalid` | số điểm khác 0, 2, 3, hoặc tên điểm không có trong hình |
| `extra_number` | nhãn của thẻ gắn điểm kèm thêm một số |
| `not_in_text` | giá trị (thẻ không gắn điểm: cả cụm nhãn + giá trị) không có trong đề |
| `value_mismatch` | độ dài hoặc góc dựng từ toạ độ khác giá trị |
| `asked` | trùng đoạn hoặc góc đề đang hỏi |
| `duplicate` | trùng chữ với thẻ đã giữ |
| `repeated` | cùng giá trị nhiều thẻ hơn số lần đứng trong đề (PO-158) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.07 | 2027-01-01 | §10: ghép tên đoạn cho thẻ 2 điểm chỉ có số, thêm dòng DEBUG `ghep the de cho` (PO-159, K-GEOEX104) | (Tech Lead) Ben |
| v1.06 | 2027-01-01 | §10: tách `bad_format` thành các mã `fmt_*`; chuẩn hoá cách viết thẻ trước khi lọc (K-GEOEX101) | (Tech Lead) Ben |
| v1.05 | 2027-01-01 | §10 mới: log lý do bỏ thẻ số đề cho (`logging.level…GivenChips`), bật ở dev và test (K-GEOEX99) | (Tech Lead) Ben |
| v1.04 | 2027-01-01 | `geo.ai.prompt-version`: prompt lên `a4` (PO-158, K-GEOEX96) | (Tech Lead) Ben |
| v1.03 | 2027-01-01 | `geo.ai.prompt-version`: prompt lên `a3`; prod bỏ giá trị ghim `a1`, theo `AnthropicPrompts.VERSION` (K-GEOEX91) | (Dev BE) Justin |
| v1.02 | 2027-01-01 | Thêm khóa `geo.selfstudy.ocr-daily-limit` (K-GEOEX88, PO-157) | (Tech Lead) Ben |
| v1.01 | 2027-01-01 | Thêm khóa `geo.selfstudy.ai-enabled`, `geo.selfstudy.daily-limit` (K-GEOEX81, PO-155) | (Dev BE) Justin |
| v1.00 | trước 2027-01-01 | Bản đầu, chưa đánh số | nhiều task |
