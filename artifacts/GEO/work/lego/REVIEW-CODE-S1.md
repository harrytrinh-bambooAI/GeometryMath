# Soát code app SOL-S1 (K-GEOSOL87) · (Tech Lead) Ben

Phiên bản: v1.00 · 2026-12-28

Phạm vi: `git diff d27962b..HEAD -- app`. Chỉ báo lỗi, không sửa. Đường dẫn viết tắt: `S` = `app/server/src/main/java/vn/geo/server/content/internal/lego`.

Kết quả: nặng 0 · vừa 2 · nhẹ 5.

## Lỗi

| Mã | Mức | Tệp:dòng | Mô tả | Kịch bản tái hiện | Xác nhận |
|---|---|---|---|---|---|
| CR-S1-01 | vừa | `S/service/LegoSolutionService.java:178-180`, `S/repo/LegoCatalogRepository.java:171` | Nạp lại làm bản đã lưu / bản nháp (giữ chuỗi cũ) mất lượt kiểm và cờ "báo sai". Lượt kiểm ghi theo `versionKey`, nhưng từ chuỗi chỉ tra lại được `versionKey` qua `text_key` của dòng đang lưu; upsert ghi đè `text_key`, khoá rơi về băm chữ và không thấy lượt nào | Bài `source`: "Dùng bài" rồi lưu; bấm "sai" (hoặc thầy cô khác bấm trên bài kho) → BA sửa một bước → `make lego-import` → mở bản đã lưu / bản nháp: vẫn chữ cũ (chữ bị báo sai) nhưng hết "Có thầy cô báo sai", hiện "Lời giải theo đề gốc"; `myVerdict` = null, bộ đếm 0 | Chỉ đọc code |
| CR-S1-02 | vừa | `S/service/LegoStepSolutions.java:273` | Cờ `de-thieu-du-kien` / `can-hinh` / `khong-giai-duoc` mà `value` khác null thì vẫn trả `result`. SOL-STORIES dòng 286 ghi `result` = null khi có ba cờ này; BR-S2-03: không hiện `result` như đáp số. Màn S1 không hiện chữ cờ nên thầy cô thấy "Kết quả: …" như đáp số bình thường | Kho hiện có 12 bài `ai` đã vào app, ví dụ `l11d3-5` (`de-thieu-du-kien`, value `\dfrac{4a\sqrt{22}}{11}`), `l11d4-37` (value `B`): GET items trả `result.value`, web hiện dòng Kết quả | Đếm bằng chạy trên kho; hành vi đọc code |
| CR-S1-03 | nhẹ | `S/service/LegoStepSolutions.java:167` | Dòng `ai/` hỏng chặn luôn dòng `source/` hợp lệ cùng id (source ưu tiên hơn ai, BR-S1-04) | `source/` có dòng tốt của X, `ai/` có dòng X thiếu `check` → X không được nạp / không được cập nhật; bài hiện chuỗi cũ hoặc bản cũ cho đến khi sửa dòng AI (dòng AI có trong báo cáo từ chối, dòng source thì không được nhắc) | Chỉ đọc code |
| CR-S1-04 | nhẹ | `S/service/LegoStepSolutions.java:199,289` | `by.page` nguyên nhưng vượt int lọt qua `isIntegralNumber`; `asInt()` ném `JsonNodeException` ngoài `catch (Invalid)`: cả lượt nạp (một giao dịch) hoàn tác, không có báo cáo dòng | Một dòng `source` có `"by":{"page":3000000000,…}` → `make lego-import` chết, không bài nào được nạp | `asInt` ném: chạy jshell; phần còn lại đọc code |
| CR-S1-05 | nhẹ | `S/service/LegoSessionService.java:546` | "Dùng bài" chỉ so chữ mới với phiên bản 1 của sổ. Sau khi kho đổi lời giải, v1 khác mãi nên mỗi lần bấm lại thêm một phiên bản trùng | Dùng bài X → nạp lời giải mới → "Dùng bài" X ba lần trên cùng chữ đề: sổ có v1, v2, v3, v4 với v2 = v3 = v4 | Chỉ đọc code |
| CR-S1-06 | nhẹ | `S/service/LegoStepSolutions.java:273` | Ý `steps: []` mà `result.value` khác null vẫn trả `result` (hợp đồng §10: null khi ý không có bước); web hiện "Tài liệu không giải ý này" kèm ngay "Kết quả: …" | Dòng `nguon-giai-mot-phan`, ý b `steps: []`, `value: "5"`, không có bản `ai`. Kho hiện tại: 0 ý như vậy | Đọc code; đếm kho bằng chạy |
| CR-S1-07 | nhẹ | `app/server/src/test/java/vn/geo/server/it/s2e4/LegoStepSolutionIT.java` | Thiếu ca cho: bản đã lưu / nháp sau khi nạp lại (CR-S1-01); ba cờ chặn có `value` khác null (ca FX-S5 chỉ thử `value: null`, nên CR-S1-02 lọt) | Đổi một bước rồi nạp lại, mở bản nháp đã báo sai: không ca nào khẳng định | Đọc tên ca và các ca liên quan |

## Không tìm thấy lỗi ở
- Nạp lại không đổi tệp: băm cả dòng, không ghi lại; `versionKey` chỉ đổi theo chữ đề, ý, sid, nhãn, chữ, kết quả.
- JSON hỏng, trùng id, id lạ, thiếu trường, NUL: từ chối từng dòng, dòng tốt vẫn ghi; có dòng không đọc được thì không gỡ.
- Bài rời tệp / rời kho: gỡ lời giải, `step_source` cập nhật, lượt kiểm giữ.
- Trường nội bộ (`note`, `check`, `first_final`, `confidence`, `provenance`): không có trong hàm CSDL, record `Part`, API, thẻ gợi ý.
- Phân quyền: `item` đòi vai giáo viên; bảng không cấp SELECT cho `geo_app`; hàm lọc theo org + user + `deactivated_at`; `fn_lego_solution_version` chỉ trả mã băm.
- SQL đều tham số hoá; V888 chỉ cộng thêm, cột mới cho phép null; có chỉ mục `text_key`.
- Hiệu năng: nạp theo batch trong một giao dịch, `step_source` một câu; đọc chi tiết thêm vài truy vấn theo khoá, danh sách gợi ý không thêm truy vấn cho bài kho.
- `text_key` trùng giữa hai bài: kho hiện tại 0 nhóm.
- Chuỗi đưa vào sổ (cắt 2000 ký tự / 30 đoạn): kho hiện tại 0 bài bị cắt.
- XSS: chữ ngoài công thức là nút chữ React; HTML chèn thô chỉ từ KaTeX, `trust` tắt.
- `spaceRows`: 64.771 công thức trong kho, 83 được nới, 0 công thức đang dựng được bị hỏng.
- `mixedAiParts`, `solutionHead`, bỏ lặp kết quả, `null` / mảng rỗng: không thấy ca sai.
- CSS mới của lời giải nằm trong `lego.css` (lớp `lg-*`); `math.css` chỉ đụng gạch chéo `\ne`, `\not`.

## Chưa soát
- Không chạy `make test`, IT, e2e (phiên chính đang chạy bộ kiểm; không lỗi nào ở trên cần chúng để mô tả).
- Chưa nhìn màn thật (chồng phân số, cuộn ngang); `lego-sol.ui.spec.ts` chỉ grep, không đọc hết.
- `LegoStepSolutionIT.java`: đọc tên mọi ca, đọc thân một phần.
- Hai tệp `*golden*.jsonl` (ngoài phạm vi).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo (K-GEOSOL87) | (Tech Lead) Ben |
