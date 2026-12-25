Phiên bản: v1.0 · 2026-11-28 · T-261128-79 (runner-T-261128-79)

# UAT-07 · Bảng màn × loại nội dung (trình bày danh sách thay vì đoạn liền)

Cách sửa: component dùng chung `web/src/shared/math/MathText.tsx` + `blocks.ts` tách nội dung nhiều ý thành `ol/ul`
(dòng "1." "a)" "(1)" "-" "•"; dãy "1. … 2. … 3. …" hoặc "(1) … (2) …" trong một dòng; bỏ qua "Bài 1.", số thập phân,
công thức `$…$`), giữ nguyên chữ của ý (không đổi nội dung). Mọi màn đang dùng `MathText` (30 feature, kể cả màn
ngoài phạm vi sửa tệp như Chỉnh nháp s2e4, Thêm đề s2e3, Làm bài e4) tự hưởng. Prompt AI chung (`AnthropicPrompts.COMMON`)
thêm yêu cầu "nội dung từ 2 ý trở lên viết thành danh sách". Chỗ chỉ chứa được một dòng (tiêu đề, thẻ rút gọn, nhãn) dùng
`<MathText inline>`.

| Màn (đường dẫn) | Loại nội dung | Trước | Sau | Kiểm tự động | Ảnh |
|---|---|---|---|---|---|
| Kho của tôi › đề (`/gv/kho-de-cua-toi/de/:id`, s2e6) | đề + câu con 1. 2. 3. | 1 đoạn | `ol` 3 ý | s2e6/uat79 `@UAT-07` | uat-15-chua-co-loi-giai-sau.png |
| Đề của tôi › chi tiết (`/gv/de-cua-toi/:id`, s2e6) | đề + câu con, lời giải từng bước | không mở được | `ol` | s2e6/uat79 `@UAT-04` | uat-04-chi-tiet-sau.png |
| Trình chiếu (`/gv/trinh-chieu/:id`, s2e7) | đề + câu con, câu trả lời Hỏi đáp AI | 1 đoạn | `ol` | s2e7/uat79 `@UAT-16` | uat-16-trinh-chieu-sau.png |
| Chi tiết đề Kho đề (`/gv/de/:id`, e5) | đề, bước lời giải, "Vì sao", gợi ý | đoạn | khối/danh sách | math-render.spec | (FIX-MATH) |
| Hộp bài giảng (từ khoá, e5 → shared/lecture) | nội dung bài giảng "(1) … (2) … (3) …" | 1 đoạn | `ol` | e5/uat79-lecture | uat-12-bai-giang-co-hinh-sau.png |
| Soát lời giải (`/gv/soat-loi-giai/:id`, s2e5) | bước, lý do | MathText | danh sách khi nhiều ý | (chung) | — |
| Kho tri thức / Hỏi đáp (s5e3) | câu trả lời AI, nội dung tài liệu | MathText | danh sách khi nhiều ý | math-render.spec | — |
| Thông báo / Lỗi sai lớp (s5e5) | thông báo trợ lý soạn, tổng hợp lỗi, "Nhắc lại" | MathText / LaTeX thô ở phương án nhiễu | danh sách; KaTeX | math-render.spec (thêm "Nhắc lại") | t74-nhac-lai-loi-sai-lop-sau.png |
| Trình chiếu từ kết quả (s3e6) | đề, bước | MathText | danh sách khi nhiều ý | (chung) | — |
| Chỉnh nháp với AI (s2e4, ngoài phạm vi sửa tệp) | "Nháp hiện tại" đề + câu con | 1 đoạn | `ol` (qua MathText chung) | — | — |

Ảnh trước: `uat-07-truoc.png` (bản test lại 28/11). Kiểm thêm: `web/src/shared/math/blocks.test.ts` (4 ca, node --test).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.0 | 2026-11-28 | Tạo bảng | runner-T-261128-79 |
