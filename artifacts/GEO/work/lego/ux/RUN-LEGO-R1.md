# Kết quả chạy TC-LEGO, lượt 1 (39 ca ưu tiên Cao)
Phiên bản: v1.00 · 2026-12-26 · (Tester) Anna · thẻ K-GEOUX24

## 1. Tóm tắt
**Pass 33 · Fail 6 · Blocked 0 / 39.** Chưa chạy: 0 ca Cao; ca Vừa / Thấp để đợt sau.
Bug: Chặn 0 · Nặng 1 · Vừa 4 · Nhẹ 5.

Môi trường: app ở commit 41320f3 (worktree geo-input-lego), jar và web build lại trước khi chạy, profile dev, `geo_e2e` cổng 54329 / 6389 / 8080 / 5173, AI giả lập (đã unset khoá và provider), Chromium headless. Không chạy WebKit / thiết bị thật. Không kết luận được gì về chất lượng AI thật.

Bằng chứng gốc: `/Users/harry/.claude/jobs/74cc88b7/tmp/run-lego-r1/` (mỗi ca: `checks.json` từng điểm kiểm, `http.json` request/response không kèm token, ảnh `.png` và chữ trên màn `.txt`). Đây là thư mục tạm của phiên, cần giữ lâu thì chép đi. Ảnh chưa vẽ khung / mũi tên.

## 2. Bốn điểm được dặn kiểm riêng
1. Bài AI đã lưu, tìm lại: **ô "Đáp số" CÓ tô xanh** và không ghi "máy chưa kiểm", trái kỳ vọng Designer (BUG-LEGO-03; `TC-LEGO-034/checks.json`, `ui-tim-lai.png`).
2. Sau khi thêm ý thể tích: **đáp số KHÔNG có ý mới** (vẫn chỉ "60°"); lời giải **có câu thừa** "Vậy góc bằng 60°." đặt sau kết luận thể tích (BUG-LEGO-02).
3. "[hình vẽ trong nguồn]": **hiện nguyên chữ** ở dòng đầu lời giải (BUG-LEGO-10).
4. `$…$` trần: **không thấy** ở đề, đáp số, lời giải, khối trước / sau, câu từ chối, thẻ đã chốt (ca 060).

## 3. Bảng 39 ca
| Mã | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| TC-LEGO-001 | Pass | TC-LEGO-001/ | 390/1024/1440: thẻ đúng, một câu hỏi, 4 nút, chip AI giả lập |
| TC-LEGO-002 | Pass | TC-LEGO-002/ | 4 nút không có "góc hai mặt phẳng" nên gõ câu; 12 bài đều Khớp đủ (matched 16) |
| TC-LEGO-004 | Fail | TC-LEGO-004/ | Nút "Chóp tứ giác S.ABCD" tô đậm sẵn ở cả 3 bề rộng · BUG-LEGO-06 |
| TC-LEGO-006 | Pass | TC-LEGO-006/ | 2000/2000, UI và API 200 |
| TC-LEGO-007 | Pass | TC-LEGO-007/ | Nút mờ, role=alert; API 400 trường text; phiên không đổi |
| TC-LEGO-008 | Pass | TC-LEGO-008/ | Mã lạ bị bỏ; Đáy D.TG.CAN by=ai, sửa được trên màn |
| TC-LEGO-010 | Pass | TC-LEGO-010/ | Đề, 2 ý, 45°, đúng một nhãn "theo đề gốc", có Nguồn |
| TC-LEGO-011 | Pass | TC-LEGO-011/ | Bước 2, Máy chưa kiểm, chỉ "Chốt đề" đậm, chưa lưu |
| TC-LEGO-012 | Fail | TC-LEGO-012/ | GV-B (và GV trường khác) thấy lời giải AI mà GV-A vừa tạo · BUG-LEGO-01, 10 |
| TC-LEGO-014 | Pass | TC-LEGO-014/ | 404 / 403 / 403, không lộ lời giải |
| TC-LEGO-015 | Pass | TC-LEGO-015/ | Thiếu đáy tam giác cân, mọi bài Khác đáy, matched.items=0; nhãn Quan hệ dùng tên danh mục |
| TC-LEGO-018 | Pass | TC-LEGO-018/ | 9 mã × 2 GV đều 404; use 404; không mã nào vào gợi ý |
| TC-LEGO-019 | Pass | TC-LEGO-019/ | Đề đủ, 2 ý, 60°, nhãn AI 0/3, Cần xem lại, ô đáp số không xanh · xem BUG-LEGO-05 |
| TC-LEGO-020 | Pass | TC-LEGO-020/ | 503, dải lỗi + Thử lại, giữ thẻ, ở bước 1 |
| TC-LEGO-021 | Pass | TC-LEGO-021/ | Thử lại ra đúng nháp |
| TC-LEGO-025 | Pass | TC-LEGO-025/ | Trước/sau đúng, 45° sau Nhận, không tự chốt |
| TC-LEGO-026 | Pass | TC-LEGO-026/ | Hoàn tác về 60°; phiên khác vẫn 60° |
| TC-LEGO-027 | Pass | TC-LEGO-027/ | 3 ý, lời giải có a³/8, hoàn tác đúng; đáp số thiếu ý mới · BUG-LEGO-02 |
| TC-LEGO-029 | Pass | TC-LEGO-029/ | Không đề xuất, đề giữ nguyên, dải từ chối đầu cột ở 1440 và 390 (chữ là câu hỏi chung, đã biết Q3) |
| TC-LEGO-033 | Pass | TC-LEGO-033/ | Đã lưu, dạng mới chờ soát, isNew=true |
| TC-LEGO-034 | Pass | TC-LEGO-034/ | Tìm lại Khớp đủ, có trong Kho của tôi, nhãn AI 0/3; ô đáp số TÔ XANH · BUG-LEGO-03 |
| TC-LEGO-035 | Pass | TC-LEGO-035/ | GV-B, GV-C không thấy; đọc / use theo mã bài và docId đều 404 |
| TC-LEGO-036 | Fail | TC-LEGO-036/ | Mất mạng: đạt. Trả 500: chỉ có chữ lỗi, không có "Thử lại" (bấm lại Chốt đề vẫn lưu được, 1 bản) · BUG-LEGO-07 |
| TC-LEGO-037 | Fail | TC-LEGO-037/ | Gần trùng: thẻ so đề + 2 lựa chọn đạt. Trùng y hệt: không hiện thẻ, báo đã lưu (không sinh bản mới) · BUG-LEGO-08 |
| TC-LEGO-040 | Pass | TC-LEGO-040/ | 11 endpoint + open draft đều 404; phiên GV-A không đổi |
| TC-LEGO-041 | Fail | TC-LEGO-041/ | Luồng đạt (409 trước xác nhận, ra 60°) nhưng ô chưa chắc không có viền đứt · BUG-LEGO-09 |
| TC-LEGO-043 | Pass | TC-LEGO-043/ | Báo không đọc được, Tự gõ đề đưa con trỏ về ô gõ, một nút chính (1440, 390) |
| TC-LEGO-044 | Pass | TC-LEGO-044/ | Hai ô tô vàng; nút chỉ bật khi xác nhận đủ cả hai |
| TC-LEGO-045 | Pass | TC-LEGO-045/ | 5 MB+1: chặn, không request; API 413; đúng 5 MB nhận |
| TC-LEGO-046 | Pass | TC-LEGO-046/ | Ba tệp mỗi tệp một lý do; API GIF 400; không sinh chữ |
| TC-LEGO-047 | Pass | TC-LEGO-047/ | Byte gửi 1200×1600, ảnh trên màn đứng (đo với phản hồi đọc chữ giả, vì ảnh canvas không có dấu giả lập) |
| TC-LEGO-052 | Pass | TC-LEGO-052/ | Vẫn AI 0/3, nút kiểm bấm được, lời giải ở trên nút |
| TC-LEGO-055 | Pass | TC-LEGO-055/ | Chuỗi 015→019→025→027→033→034 đạt, rail một "Soạn đề", không lỗi console |
| TC-LEGO-056 | Pass | TC-LEGO-056/ | Chip và chữ "giả lập" đủ; mọi lượt gọi model gia-lap-1 |
| TC-LEGO-058 | Fail | TC-LEGO-058/ | 6 trạng thái x 3 bề rộng đạt; mở lời giải bài gợi ý ở 390 px thì trang rộng 411 px, cắt chữ · BUG-LEGO-04 |
| TC-LEGO-059 | Pass | TC-LEGO-059/ | 8 trạng thái x 3 bề rộng: đúng 1 nút đậm, mọi vùng bấm ≥ 44 px |
| TC-LEGO-060 | Pass | TC-LEGO-060/ | Không còn LaTeX trần, không .katex-error; "[hình vẽ trong nguồn]" hiện nguyên chữ · BUG-LEGO-10 |
| TC-LEGO-062 | Pass | TC-LEGO-062/ | Liên kết sang /gv/them-de, bốn bước ra Đã kiểm chứng; spec s2e3 image + pipeline đạt |
| TC-LEGO-063 | Pass | TC-LEGO-063/ | Nhận / Hoàn tác / Bác đúng, 1001 bị chặn; spec chat.api + chat.ui đạt |

## 4. Bug
Tài khoản: giáo viên thử của seed s2e4. "Ví dụ chuẩn" = hai câu "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC." rồi "Góc giữa (AHK) và (ABC)."

### BUG-LEGO-01 · Nặng · Lời giải AI của một giáo viên hiện cho mọi giáo viên, mọi trường
- Ca: 012. Đoán: BE (thiết kế); cần PO chốt, vì ca và thiết kế đang trái nhau.
- Tái hiện: GV-A gửi ví dụ chuẩn, mở `l11d3-139`, bấm "Tạo lời giải với AI". GV-B cùng trường và GV ở trường khác gọi `GET /items/l11d3-139`.
- Mong đợi (ca 012): kho dùng chung không đổi, người khác vẫn thấy chưa có lời giải. Thực tế: cả hai nhận "Chưa soạn được lời giải cho đề này." (nhãn AI, 0/3).
- Vì sao nặng: bảng `lego_ai_solution` không có trường / người (V883, ghi chủ ý "để nhiều người kiểm CÙNG một bản"); câu báo thất bại của AI cũng được lưu làm lời giải, `ON CONFLICT DO NOTHING` và màn không còn nút tạo lại, nên một lượt AI hỏng khoá bài đó cho tất cả.

### BUG-LEGO-02 · Vừa · Thêm ý thể tích: đáp số thiếu ý mới, lời giải thừa câu
- Ca: 027, 055. Đoán: bộ giả lập (cần kiểm lại với AI thật; BE nên chặn đáp số thiếu ý).
- Tái hiện: ví dụ chuẩn, "Tạo mới với AI", gửi "thêm câu tính thể tích", "Nhận".
- Mong đợi: đáp số có cả thể tích (a³/8), lời giải kết thúc ở kết luận thể tích. Thực tế: đáp số "60°" (sau khi đổi SA = a/2 thì "45°"); lời giải "... V = SA · diện tích / 3 = a³/8." rồi thêm "Vậy góc bằng 60°."

### BUG-LEGO-03 · Vừa · Bài AI đã lưu hiện đáp số tô xanh như đã kiểm chứng
- Ca: 034. Đoán: FE (`ItemPanel.tsx`: `<Answer answer={item.answer} checked />` cố định).
- Tái hiện: ví dụ chuẩn, "Tạo mới với AI", "Chốt đề", "Ra đề mới", gửi lại ví dụ, mở bài "Khớp đủ".
- Mong đợi: như bản nháp ("Đáp số (máy chưa kiểm)", nền vàng). Thực tế: "Đáp số: 60°" nền xanh, cạnh nhãn "Lời giải của AI, 0/3".

### BUG-LEGO-04 · Vừa · Điện thoại 390 px: mở lời giải thì trang cuộn ngang, chữ bị cắt
- Ca: 058. Đoán: FE (`.lg-sol` không cho công thức dài cuộn / xuống dòng).
- Tái hiện: 390 px, gửi ví dụ chuẩn, bấm "Xem lời giải từng bước" của bài gần nhất.
- Mong đợi: rộng trang ≤ 390. Thực tế: 411 px, đề, đáp số, lời giải bị cắt mép phải (`TC-LEGO-058/390-loi-giai-tran.png`).

### BUG-LEGO-05 · Vừa · "Tạo mới với AI" ở phiên mới lại mở nháp cũ kèm đề xuất đang chờ
- Ca liên quan: 019, 029, 037 (phát hiện khi chạy). Đoán: BE (dùng lại nháp cùng chữ đề).
- Tái hiện: ví dụ chuẩn, "Tạo mới", gửi "thêm câu tính thể tích" (không Nhận / Bác). "Ra đề mới", ví dụ chuẩn, "Tạo mới".
- Mong đợi: nháp sạch. Thực tế: cùng `draft.id`, đề xuất "c) Tính thể tích khối chóp S.ABC." còn chờ (`X-nhap-cu/`). Nếu dùng lại nháp là chủ ý (TC-LEGO-024 nhắc tới) thì cần nói rõ trên màn.

### BUG-LEGO-06 · Nhẹ · Câu không nhận ra hình: nút đầu bị tô đậm như đã đoán
- Ca: 004. Đoán: FE (`primaryAction` trả `option`). Mong đợi (DQ-LEGO-26): bốn nút viền. Thực tế: "Chóp tứ giác S.ABCD" tô đậm.

### BUG-LEGO-07 · Nhẹ · Lưu bị lỗi 500 không có "Thử lại"
- Ca: 036. Đoán: FE (`ApiError.retryable` không gồm lỗi nội bộ) hoặc ca cần sửa (DQ-LEGO 6.3 b: lỗi không thử lại được thì giữ nút chính).
- Tái hiện: chặn `.../save` trả 500, bấm "Chốt đề". Thực tế: chỉ "Lỗi máy chủ"; nội dung giữ nguyên, bấm lại "Chốt đề" lưu được đúng một bản.

### BUG-LEGO-08 · Nhẹ · Chốt đề trùng y hệt bài đã lưu: không hỏi, báo như vừa lưu thêm
- Ca: 037. Đoán: BE, hoặc ca cần sửa.
- Tái hiện: chốt ví dụ chuẩn; "Ra đề mới", tạo lại, "Chốt đề". Mong đợi: thẻ so hai đề. Thực tế: thẻ "Đã lưu", cùng `docId`, `added=true`; không sinh bản mới.

### BUG-LEGO-09 · Nhẹ · Ô chữ đọc ảnh chưa chắc không có viền đứt
- Ca: 041. Đoán: FE (`.s2e3-unsure` chỉ có nền vàng). DQ-LEGO-19 ghi đã đóng với "viền đứt".

### BUG-LEGO-10 · Nhẹ · Lời giải đề gốc hiện chữ "[hình vẽ trong nguồn]"
- Ca: 012, 060 (thấy ở `lop11-289` và bài gợi ý đầu của ví dụ chuẩn). Đoán: dữ liệu.

Ghi nhận thêm (không tính bug): `POST /lego/sessions` trả 500 "Hệ thống gặp lỗi" khi kho chưa nạp (sau khi reset seed; log: "kho Lego chưa nạp").

## 5. Ca cần QC sửa kỳ vọng / tiền đề
| Ca | Cần sửa |
|---|---|
| 012 | "GV-B vẫn thấy chưa có lời giải" trái thiết kế lời giải AI dùng chung (V883): chờ PO chốt |
| 001, 015 | Thẻ Quan hệ hiện tên danh mục "... (một cạnh bên ⊥ đáy)", không phải chữ "SA ⊥ đáy" |
| 035 | "Đọc theo docId": mã bài là `gv-<uuid bản đóng góp>`, không phải `docId`; đã kiểm cả hai |
| 036 | Tách "mất mạng" (có Thử lại) và "500" (theo DQ-LEGO 6.3 b không có) |
| 037 | "Thêm một dấu cách" bị coi là trùng y hệt (khoảng trắng được chuẩn hoá); muốn ra thẻ so đề phải đổi ít nhất một ký tự |
| 047 | Ảnh vẽ bằng canvas không có dấu giả lập nên màn soát không mở; cần cách giả phản hồi đọc chữ để xem ảnh |
| 056 | `GET /test-hooks/ai/calls` bắt buộc `?userId=` |
| 062 | "Ảnh đọc ra hai dòng chữ": giả lập CLEAR trả một dòng |

## 6. Cách chạy
Script Playwright / API ngắn ở `_env/` (lib.mjs, g1…g8.mjs). Một số điểm kiểm giả ở trình duyệt: 036 (chặn `/save`), 047 (giả phản hồi đọc chữ), 060 (đưa nội dung thật của 4 bài kho vào khung xem bài). Ca 062, 063 chạy thêm 24 test sẵn có (`chat.api`, `chat.ui`, `image.ui`, `pipeline.ui`): 24/24 đạt, báo cáo `_env/e2e-regress/index.html`.
Seed được reset trước ca 055 và khi chạy 24 test hồi quy (globalSetup).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Lượt 1: 39 ca ưu tiên Cao | (Tester) Anna |
