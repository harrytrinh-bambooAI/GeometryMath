Phiên bản: v1.0 · 2026-11-28

# Kiểm tay bằng AI THẬT · T-261128-78 (màn GV Thêm đề)

Máy chủ worktree `uat-ai` (cổng 8951, CSDL geo_e2e@54951), `GEO_AI_PROVIDER=anthropic`, model `claude-sonnet-5-5`,
`GEO_AI_TIMEOUT=60s`, `GEO_DRAFT_STAGE_LIMIT_MS=90000`. Khoá nạp từ `~/.zshrc`, không đọc / in / ghi.
Script: `app/.data/manual/run.cjs` (ngoài git). Số liệu thô: `results-*.json`.
Tổng: **25 lượt gọi AI thật** (trần 40), chi phí theo `ai_call_log` ≈ **0,089 USD**.
Ảnh "trước" = đề vừa dán, chưa dựng; "sau" = kết quả bốn bước. Ảnh lỗi trước khi sửa: `../UAT-RETEST-20261128/`.

| Đề | Thời gian | Dựng hình | Hình 3D | Nhãn máy | Ghi chú |
|---|---|---|---|---|---|
| UAT-03 đề giao tuyến của owner | 18 s | tọa độ AI, máy kiểm 6 điều kiện | có (O, E, F) | Cần xem lại · hình do AI dựng | lời giải nêu đúng SO, SE, SF |
| HKG-01 | 10 s | bộ dựng pyramid_square_sa | có | **Đã kiểm chứng** | lượt 2 (sau khi sửa prompt lời giải chữ thường) |
| HKG-02 | 8 s | bộ dựng cube | có | Cần xem lại | lượt 1 (prompt cũ, LaTeX) |
| HKG-03 | 7 s | bộ dựng prism | có | Cần xem lại | đáp số khớp (24√3 = 41,5692) nhưng StepCheck đọc sai "cm³" ở bước cuối |
| HKG-04 | 10 s | bộ dựng cone_rl | có | Cần xem lại | lượt 1 (prompt cũ) |
| HKG-06 | 11 s | bộ dựng sphere_circum_cube | có | Cần xem lại | lượt 1 (prompt cũ) |
| UAT-02 ảnh đề (chụp chữ đề owner) | 3 s | — | — | — | HTTP 200, chữ đúng nguyên văn, công thức dạng `$…$`, ô sửa được |

Lịch sử: v1.0 · 2026-11-28 · runner-T-261128-78.
