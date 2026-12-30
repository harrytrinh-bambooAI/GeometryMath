# Khảo sát H2b-06: bài toạ độ ở phía máy chủ
Phiên bản: v1.01 · 2026-12-30 · (Dev BE) Justin · thẻ K-GEOH3D47

## 1. Đếm bài toạ độ
| Nguồn | Số bài toạ độ | Ghi chú |
|---|---|---|
| Kho đề giao được (`catalog-mvp.json`, 84 bài) | 0 | chỉ có hình khối |
| Tư liệu đầu vào (`materials/input/items`, nhãn `M.OXYZ`) | 850 câu, 1440 ý, đều lớp 12 | thư viện Lego, chưa thành đề giao được |

850 câu theo đối tượng hỏi (nhãn `O` của từng ý; một câu có thể vào nhiều dòng):

| Đại lượng hỏi | Ý | Câu |
|---|---|---|
| Toạ độ điểm, vectơ | 212 | 171 |
| Vị trí tương đối | 196 | 142 |
| Cực trị | 126 | 120 |
| Phương trình đường thẳng | 109 | 106 |
| Tích vô hướng | 102 | 87 |
| Phương trình mặt phẳng | 100 | 90 |
| Khoảng cách | 97 | 96 |
| Phương trình mặt cầu | 87 | 85 |
| Đọc tâm, bán kính mặt cầu | 76 | 63 |
| Vectơ chỉ phương / pháp tuyến | 144 | 130 (cộng hai nhãn) |
| Góc | 72 | 68 |
| Hình chiếu, đối xứng | 59 | 52 |
| Tích có hướng, lực, vectơ khác, mặt cầu khác, không nhãn | 60 | tối đa 60 |
| Thể tích | 0 (không có nhãn riêng) | 0 |

Vật đề cho có cấu trúc: **0 / 850 câu** (tư liệu chỉ có chữ đề và nhãn). Nếu nạp, cả 850 chỉ được không gian trống.

## 2. API hiện trả gì
- Bài giao: `GET /api/v1/student/assignments/{id}/scene` dựng từ `scene_build` có `topology`, hoặc mô tả dựng theo mã. Đề toạ độ không có cả hai nên trả 404.
- Tự học: `POST /api/v1/student/self-study` theo kết quả AI. Không có loại "toạ độ": AI trả điểm thì thành hình AI, không dựng được thì MSG-GEO-18.
- CSDL: `solid_kind` không có `oxyz`, `problem.solid_kind` bắt buộc; `problem_topic` không có chủ đề toạ độ. Dấu hiệu có cấu trúc duy nhất dùng được là `scene_build.spec`.

## 3. Học sinh có gặp 850 câu này không
**Không, ở màn nào cũng không** (kiểm bằng grep mã máy chủ, chưa chạy thử trên máy đang chạy).

| Đường | Ai thấy | Câu kho Lego tới học sinh? |
|---|---|---|
| Soạn đề `/gv/soan-de`: `POST/GET /api/v1/teacher/…/sessions`, `GET …/items/{code}` (tiền tố `BASE` của `LegoController`) | chỉ giáo viên (`Roles.require(TEACHER)`) | Không |
| Bảng `lego_*` | ngoài module lego không nơi nào đọc | Không |
| Lưu câu, `POST …/drafts/{id}/assign` | `assign` chỉ ghi `assign_confirmed_at`, không sinh `problem_version` hay bài giao | Không |
| Bài giao, bộ bài, bài luyện | chỉ đề có `problem_version` trong kho (84 đề, 0 toạ độ) | Không |
| Tự học | học sinh tự gõ đề | Chỉ đề em tự gõ |

Ngoài mã: giáo viên có thể chiếu hoặc chép đề cho lớp.

## 4. Web đã có dấu hiệu để hiện nút "Mở không gian Oxyz" chưa
Chưa. Dấu hiệu có sẵn trong CSDL là `lego_item.labels->>'M' = 'M.OXYZ'` (`LegoIndex` đã đọc để xếp hạng), nhưng `Item` và `Suggestion` không trả nó. `layers` của phiên chỉ tả câu đang tìm, không tả từng câu.

**Đề xuất nhỏ nhất (chưa viết mã):** thêm `oxyz` vào `Item` của `GET …/items/{code}`, đọc từ nhãn trên. Chỉ gửi khi đúng, nên câu khác không đổi một byte. Cần nút ngay trên thẻ gợi ý thì thêm cùng trường vào `Suggestion`.
```json
{ "code": "oxyz-001", "stem": "…", "parts": ["…"], "oxyz": true }
```
Web (thẻ riêng cho Dev FE): thấy `oxyz: true` và cờ `geo.h3d` bật thì hiện nút, mở `OxyzSpace` trống.

**Giữ kín đáp số:** trường chỉ là đúng / sai; không gửi toạ độ, phương trình hay vật nào của câu sang không gian; không gian mở trống. Màn này của giáo viên vốn đã thấy đáp số. Nếu sau này câu tới học sinh: nút chỉ mở không gian trống, khi còn khoá truyền `lock = 'locked'`.

## 5. Điều kiện để làm lại H2b-06 (cảnh Oxyz cho bài được giao)
Cần đủ:
1. Có đề toạ độ giao được cho học sinh (`problem_version` và đường nạp đã duyệt).
2. Đề kèm vật đề cho dạng cấu trúc (điểm, mặt phẳng, đường, mặt cầu) và đại lượng hỏi, lưu trong `scene_build.spec`; không đoán từ chữ.
3. Chốt cách ghi loại đề: `problem.solid_kind` bắt buộc và chưa có `oxyz`.

Hướng làm khi đủ (chưa có mã trong nhánh): máy khách xin `?space=oxyz` mới trả cảnh toạ độ, máy khách cũ giữ nguyên; chỉ chép vật trong danh sách cho phép, bỏ vật trùng đại lượng hỏi; không đọc được đại lượng hỏi thì `ask:unknown`.
