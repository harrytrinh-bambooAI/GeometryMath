# Lệnh thường dùng (chạy trong thư mục app/)
# Cổng: biến môi trường > app/.env.ports (mỗi checkout/worktree một bản, không commit) > mặc định 54329/6389/8080/5173.
# Mọi lệnh nạp cổng qua scripts/env.sh (ENV dưới đây).
SHELL := /bin/bash
ENV = source scripts/env.sh &&
MVN = cd server && ./mvnw -B -ntp

.PHONY: up down db verify build test fmt run ports
up:      ; scripts/dev-up.sh && scripts/db-init.sh
down:    ; scripts/dev-down.sh
verify:  ; scripts/verify.sh            # build + lint + đơn vị + quét SQL + kiến trúc + tích hợp
build:   ; $(MVN) -DskipTests package
test:    ; $(MVN) test                  # đơn vị + quét SQL + kiến trúc (không cần hạ tầng)
fmt:     ; $(MVN) spotless:apply
run:     up ; $(ENV) $(MVN) spring-boot:run -Dspring-boot.run.profiles=dev   # profile dev tường minh (không còn mặc định)
ports:   ; @$(ENV) echo "PG $$GEO_PG_PORT · Redis $$GEO_REDIS_PORT · máy chủ $$GEO_PORT · web $$GEO_WEB_PORT"

.PHONY: bench-mvp
bench-mvp: ; scripts/bench-mvp.sh   # bộ đo MVP.md §9 (mock mặc định; GEO_AI_PROVIDER=anthropic GEO_AI_API_KEY=… đo AI thật) -> artifacts/GEO/evidence/MVP-METRICS-*/

.PHONY: loadtest-smoke e2e-smoke bench-seed
bench-seed:     ; scripts/bench-seed.sh $(or $(DB),geo_bench)   # dữ liệu thử tải US-GEO-108 vào CSDL riêng geo_bench
loadtest-smoke: ; cd loadtest && ../server/mvnw -B -ntp -f pom.xml gatling:test   # cần máy chủ chạy ở 8080 (-Dgeo.baseUrl=...)
e2e-smoke:      ; $(ENV) cd e2e && npm ci && GEO_E2E_RESET=0 npm run test:smoke   # chỉ dự án api, vào máy chủ đang chạy ở GEO_PORT

# Giao diện (app/web) và E2E có bằng chứng (app/e2e)
.PHONY: web-install web-build web-dev e2e e2e-full e2e-report e2e-reset traceability
web-install:  ; cd web && npm ci
web-build:    ; cd web && npm run typecheck && npm run lint && npm test && npm run build
web-dev:      ; $(ENV) cd web && npm run dev       # Vite ở GEO_WEB_PORT, proxy -> máy chủ GEO_PORT (chạy `make run` song song)
e2e:          ; scripts/e2e.sh $(ARGS)             # bật máy chủ + web riêng, reset seed, chạy api + ui, sinh e2e/evidence/<run>/
e2e-full:     ; scripts/e2e.sh $(ARGS)             # T-261128-69: trọn bộ MỌI project (api + ui + mobile), lượt định kỳ 2–3 đợt / tester; khác e2e-affected (L0/L1/LA/L2)
e2e-report:   ; @scripts/e2e-report.sh             # in đường dẫn và mở báo cáo bằng chứng của lượt mới nhất
e2e-reset:    ; scripts/seed-reset.sh $(or $(DB),geo_e2e)   # đưa geo_e2e (hoặc DB=geo_dev) về trạng thái vàng
traceability: ; cd e2e && node scripts/traceability.ts $(ARGS)   # ARGS="--all", "--epic E1", "--strict --epic MVP,S2-E1 --defer US-…" (exit 1 khi thiếu/trượt)

# ===== Chặng 2–3: đích mới theo task (T-261126-41, PLAN_code-s23 §5 luật 2) =====
# Mỗi task chỉ thêm đích NGAY DƯỚI mốc của mình (kèm .PHONY).
# --- T-261126-41 (khung) ---
.PHONY: bench-s2
bench-s2: ; scripts/bench-s2.sh $(ARGS)   # bộ đề chuẩn hình phẳng S2-E2 (mock; ngưỡng ≥ 95 % ràng buộc, ≥ 90 % đáp số, 0 sai mang nhãn); kịch bản do T-261126-19 viết
# --- T-261126-18 (S2-E1) ---
.PHONY: s2e1-migrate
s2e1-migrate: ; $(ENV) $(MVN) spring-boot:run -Dspring-boot.run.profiles=$(or $(PROFILE),dev) -Dspring-boot.run.arguments="--geo.s2e1.migrate=true --server.port=0 --geo.s2e1.migrate-report=$(or $(REPORT),../.data/s2e1-migration.csv)"   # US-S2E1-04: chuyển tài khoản mẫu MVP sang mã người dùng (từ chối prod)
# --- T-261126-19 (S2-E2) ---
# --- T-261126-20 (S2-E5) ---
# --- T-261126-21 (S2-E8) ---
# --- T-261126-22 (S2-E3) ---
# --- T-261126-23 (S2-E6, S2-E7) ---
# --- T-261126-24 (S2-E4) ---
.PHONY: s2e4-fixtures
s2e4-fixtures: ; $(MVN) -q test -Dtest=ImportFilesTest -Dgeo.s2e4.fixtures=write -Dsurefire.failIfNoSpecifiedTests=false   # sinh lại tệp pdf mẫu của E2E import (e2e/tests/s2e4/fixtures: có lớp chữ, ảnh quét, đặt mật khẩu) bằng PDFBox
# --- T-261126-25 (S2-E9) ---
# --- T-261126-42 (S3 dữ liệu mẫu) ---
# --- T-261126-28 (S3-E1, S3-E5) ---
# --- T-261126-29 (S3-E2) ---
# --- T-261126-30 (S3-E3) ---
# --- T-261126-31 (S3-E4, S3-E5) ---
# --- T-261126-32 (S3-E6, S3-E5) ---
# ===== Chặng 5: đích mới theo task (T-261128-51, PLAN_code-s5 §5 luật 2) =====
# --- T-261128-51 (khung) ---
# --- T-261128-52 (S5-E2) ---
.PHONY: exam-import
exam-import: ; $(ENV) $(MVN) spring-boot:run -Dspring-boot.run.profiles=$(or $(PROFILE),dev) -Dspring-boot.run.arguments="--geo.s5.exam.import=true --server.port=0 $(if $(VERSION),--geo.s5.exam.import-version=$(VERSION))"   # US-S5E2-01: nạp materials/de-thi (4 ma trận, 110 mẫu, 1 774 câu) có kiểm schema + đáp số engine; lũy đẳng; exit 1 khi có bản ghi bị loại
.PHONY: lego-import
lego-import: ; $(ENV) $(MVN) spring-boot:run -Dspring-boot.run.profiles=$(or $(PROFILE),dev) -Dspring-boot.run.arguments="--geo.lego.import=true --server.port=0"   # BE-2 Lego: nạp kho (các lô đã chốt trong materials/input/final + taxonomy.json), lũy đẳng
.PHONY: lego-sync
lego-sync: ; cd ../artifacts/GEO/work/lego/tools && python3 merge_labels.py $(CHOT) && python3 gen_java_golden.py   # đồng bộ kho: chốt lô -> final/, sinh lại tệp đối chiếu của ca kiểm, báo số lô / mục
# --- T-261128-53 (S5-E1) ---
# --- T-261128-54 (S5-E1, S5-E2 xuất) ---
# --- T-261128-55 (S5-E5) ---
# --- T-261128-56 (S5-E3) ---
# --- T-261128-57 (S5-E4) ---
# --- T-261128-58 (S5-E3) ---
# --- T-261128-59 (S5-E4) ---
# --- T-261128-60 (S5-E4) ---
# --- T-261128-61 (S5-E6) ---
# --- T-261128-62 (S5-E6) ---
# --- T-261128-63 (S5-E2, S5-E3) ---
# --- T-261128-64 (S5-E5) ---
# --- T-261128-65 (S5-E6) ---
# --- FIX chặng 5 (task FIX T-261128-*) ---
# --- FIX (task FIX T-261126-35, 43+) ---
# T-261126-45: E2E theo mức ảnh hưởng (DECISIONS 26/11). BASE=<ref> (mặc định worktree-mvp-wave0); ARGS="--dry-run" chỉ in mức + spec.
.PHONY: e2e-affected e2e-affected-selftest
e2e-affected:          ; node scripts/e2e-affected.mjs $(if $(BASE),--base $(BASE)) $(ARGS)   # L0/L1/LA/L2 từ diff + artifacts/GEO/work/s23/impact-map.json -> scripts/e2e.sh một lượt; ghi evidence/<run>/impact.json
e2e-affected-selftest: ; node scripts/e2e-affected.mjs --selftest   # diff mẫu (dry-run): mức + spec mong đợi; exit 1 nếu lệch
