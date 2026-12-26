# PROGRESS · GeometryMath (GEO) · cập nhật 26/12/2026 11:55
Mục tiêu hiện tại: bộ demo 26/12 — 3 video quay trên app thật + FEATURE-GUIDE + nhãn "Sắp có". ĐÃ GIAO Harry, chờ Harry nghe lời đọc.

Đã xong (nhánh worktree-geo-input-lego, CHƯA push — chờ H-01):
- 4a569ac ba video: `artifacts/GEO/demo/GEO-demo-1-soan-de-AI-v1.06.mp4` (5:30), `GEO-demo-2-hoc-sinh-v1.00.mp4` (2:40), `GEO-demo-3-thay-tro-v1.00.mp4` (3:41), README v1.00. Theo lời Harry 26/12 10:2x: lời đọc mỗi câu một tệp tiếng, bảng phát âm `artifacts/GEO/demo/pronunciation.json` ("AI" → "ây ai"), bỏ giới thiệu Bamboo là gì, phụ đề ở dải riêng dưới khung.
- 0b48b90 sửa BUG-LEGO-30 (phủ định dạng câu hỏi), BUG-LEGO-29 (đổi lượt báo sai ↔ đúng trên màn), stack-up.sh nạp kho. Kiểm: 426 đơn vị + 351 tích hợp, web 201, e2e 1.242/1.242.
- 4d9d865 Tester Anna RUN-DEMO-R4 v1.00: 25/26 đạt trên app thật (AI giả lập, Chromium).
- 9f654bf Justin K-GEODEMO6: quy tắc gỡ cảnh báo báo sai, lệnh chat "bài khác" (tạm), câu phủ định, hạn nộp mẫu tương đối. Kiểm: 425 đơn vị + 349 tích hợp, e2e 1.242/1.242.
- 991ea87 Celine: FEATURE-GUIDE v1.01 (52 dùng được / 5 thử nghiệm / 12 sắp có).
- 10449dc nhãn "Sắp có" / "Thử nghiệm", khoá 18 mục.

Sửa lời đọc một câu: sửa `text` trong narration*.json → `python3 tools/narrate.py tts <tệp>` (ở `artifacts/GEO/work/lego/demo`) → ghép lại bằng `artifacts/GEO/demo/brand/attach.py` (xem README). Thân video thô `artifacts/GEO/work/lego/demo/lego-app-*.mp4` chỉ có trên đĩa, không trong git.

Còn lại:
- Lời đọc chưa ai nghe lại (máy không có mô hình nhận dạng tiếng) → Harry nghe, câu nào sai thì sửa bảng phát âm.
- Hai bug vừa sửa (29, 30) chưa bấm lại trên app thật sau khi sửa; video 1 quay trước khi đổi nhãn nút báo sai.
- Video: chờ AI ~20 giây mỗi lượt chưa cắt; logo slide "BambooX" còn lời đọc "Bamboo"; cảnh nhận xét bài viết tay bỏ (không có dữ liệu thật).
- Lời giải AI lẫn chữ thường 2/5 đề; QC sửa kỳ vọng ca TC-LEGO cũ; chỗ hở dữ liệu (72 bài trắc nghiệm trống đáp án, 147 bài không lời giải nguồn, 8 bài nghi sai đáp án, 56 lời giải chưa soát).
Thẻ Harry mở (.claude/boards/OWNER.md): H-01 push, H-03 ngưỡng kiểm, H-06 lưu ảnh, H-07 nguồn đề, H-08 thao tác hình chưa có.
Quyết định: .claude/DECISIONS.md repo chính (mới nhất 26/12 10:21 bốn điểm sửa video; 10:12 giữ tạm "bài khác"). Bài học L-01 ở .claude/LESSONS.md.
Bước tiếp theo: sửa theo phản hồi nghe của Harry; Tester bấm lại BUG-LEGO-29, 30 trên app thật.
