# Demo tương tác: chọn / gõ để ra đề

> **31/12/2026:** các tệp `.mp4` (kèm `.srt`) đã bỏ: bản final là ba video `Video/GEO-demo/` (dựng từ bản quay thô v1.05, v2, v3). Bản cũ để ở Thùng rác máy Harry `GEO-Video-ban-cu-20261231`.
Phiên bản: v1.05 · 2026-12-26 · (Dev FE) Will · thẻ K-GEOCAT16, K-GEOUX23, K-GEOUX28, K-GEOUX32, K-GEOUX35

Hai demo: (1) trang tĩnh tương tác (dưới đây, K-GEOCAT16); (2) video quay trên app thật ở mục "Video trên app thật" (K-GEOUX23, bản mới hơn).

## Chạy
- Xem: mở `index.html` (không cần mạng, không cần máy chủ) hoặc xem `demo.mp4`.
- Dựng lại dữ liệu khi `materials/input/final` hoặc `items` đổi: `python3 build_data.py`.
- Quay lại video + 4 ảnh, kèm các mốc kiểm: `node record.mjs` (Chromium headless của `app/e2e`, ffmpeg).

## Phần chạy thật
- 1.472 mục đề, nhãn chốt; mọi số bài, số dạng đều đếm từ kho.
- Đọc câu gõ: chuyển từ `tools/parse_query.py` sang JS, mẫu regex lấy thẳng từ `taxonomy.json`. `record.mjs` so JS với Python mỗi lần quay.
- Hỏi tiếp: Hình trước, sau đó lớp chia kho còn lại đều nhất (`nav_sim.py`); dừng khi còn ≤ 5 dạng hoặc đã hỏi 4 câu. Chưa rõ câu hỏi thì vẫn hỏi, vì chưa thành dạng.
- Gợi ý ba bậc lùi: (H, D, Q, C), dưới 3 bài thì thêm (H, Q, C), rồi (H, C). Dữ kiện thêm, số đo, hành động chỉ dùng để xếp hạng, không loại bài.
- Ghép ý: câu lấy nguyên từ đề khác trong kho; thứ tự theo số cặp ý liền nhau (logic `build_chain.py` đếm lại trên nhãn chốt, nên số khác `CHAIN.md`).
- Lời giải gốc: hiện đúng chữ trong kho, cắt ở 1.500 ký tự, bỏ dòng quảng cáo / số điện thoại, nhãn đỉnh hình vẽ ở đầu và ký tự phông hỏng.

## Chưa làm
- Đổi giá trị + kết quả đẹp; AI viết lời giải; vẽ hình; đếm giáo viên kiểm (0/3 là khung mẫu, ngưỡng 3 là tạm).
- Máy kiểm ý ghép đúng / sai bằng toạ độ. Cảnh báo hiện có chỉ dựa vào nhãn và tên điểm.
- Chuỗi ý cho Oxyz và cho đề Đúng / Sai. Không lưu bài đã ghép.

## Giới hạn
- Ví dụ chuẩn (đáy tam giác cân): theo nhãn chốt không có bài khớp đủ, nên gợi ý là bài khác đáy (bậc 2). Có một bài đúng dạng nhưng nhãn đáy đang ghi "tam giác thường": `l11d3-139` (AB = AC, góc BAC = 120°).
- Khoảng một nửa lời giải gốc là chữ thô rút từ PDF: căn, phân số, mũ góc vỡ. Công thức đề để nguyên dạng `$...$`.
- Cây nhãn không tách "đi qua ba điểm" nên câu Oxyz ra cả nhóm viết phương trình mặt phẳng.

## Video AI thật (bản mới nhất)

`lego-app-demo-v1.04.mp4` + `.srt` (H.264 + AAC, 1440 × 900, 5 phút 1 giây). AI thật, model `claude-sonnet-5-6`; lời đọc Google `vi-VN-Chirp3-HD-Charon`. Kho 3.057 bài.
`narration.json` là nguồn chữ duy nhất: phụ đề in trên hình, lời đọc và `.srt` cùng một câu. Ảnh mỗi cảnh: `shots/v104-*.png`.
Ảnh đề ở cảnh 7 (`de-anh-v103.jpg`) cắt từ `materials/input-raw/lop11/04-de-tham-khao-…knttvcs.pdf`, trang 21, câu 37; đề gốc in "bàng" thay vì "bằng".
Ảnh cảnh 8 (`de-loi-in-v104.jpg`) là ảnh tự dựng, cố ý in sai một chữ.

| Cảnh | Mốc | Nội dung |
|---|---|---|
| 1 | 0:07 | Gõ câu tự do, gắn nhãn, hỏi lại |
| 2 | 0:34 | Bài khớp đủ trong kho |
| 3 | 1:00 | Không khớp, tạo mới với AI; nhãn "Cần xem lại" kèm lý do |
| 4 | 2:04 | Đổi số, thêm ý bằng chat; nhận, hoàn tác |
| 5 | 3:21 | Chốt đề vào dạng "chờ soát" |
| 6 | 3:34 | Gõ lại, ra bài vừa lưu; bấm "Báo sai" |
| 7 | 4:08 | Đề từ ảnh |
| 8 | 4:41 | Đọc ảnh: chỗ nghi đề in lỗi được đánh dấu |

### Quay lại bằng AI thật

Cần biến `GEO_AI_API_KEY` sẵn trong shell (không ghi ra đâu) và khoá TTS. Từ gốc kho:

```bash
python3 artifacts/GEO/work/lego/demo/tools/narrate.py tts            # sinh tiếng trước: kịch bản giữ phụ đề theo độ dài tiếng
(cd app/server && ./mvnw -q -DskipTests package) && (cd app/web && npm run build:e2e)
(cd app && GEO_DEMO_REAL_AI=1 bash e2e/demo/stack-up.sh)             # không đặt biến thì AI giả lập như cũ
rm -f app/e2e/test-results/demo-raw/failures.log
(cd app/e2e && env -u GEO_AI_API_KEY npx playwright test -c demo/demo.config.ts lego.demo.ts)
python3 artifacts/GEO/work/lego/demo/tools/narrate.py mux            # đặt tiếng theo mốc trong demo-raw/lego-cues.json
(cd app && bash e2e/demo/stack-down.sh)
```

Quay lượt nữa khi cụm còn chạy: `(cd app && scripts/seed-reset.sh geo_e2e)`. Đổi phiên bản video ở trường `out` của `narration.json`.
Một lượt đạt: khoảng 5 phút quay, 21 lượt gọi AI (`ai_call_log`).
AI trả mỗi lần một khác: kịch bản chờ theo trạng thái giao diện; AI hỏi lại thay vì đề xuất thì lượt quay dừng và in câu hỏi ra nhật ký.

## Các bản trước (AI giả lập)

v1.01 (không tiếng) và v1.02 (lời đọc ghép sau, phụ đề trên hình khác câu đọc) giữ để đối chiếu.
Kịch bản và `narrate.py` hiện tại không dựng lại được hai bản này; cần thì lấy từ commit `b1c2028`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.05 | 2026-12-26 | `lego-app-demo-v1.04.mp4`: thêm cảnh 8 (chỗ nghi in lỗi), cảnh 1 đổi câu gõ (câu cũ nay đã khớp đủ trong kho 3.057 bài), nhãn "Bản demo" không còn đè phụ đề | (Dev FE) Will |
| v1.04 | 2026-12-26 | Quay lại bằng AI thật (`lego-app-demo-v1.03.mp4`); phụ đề và lời đọc chung `narration.json`; `GEO_DEMO_REAL_AI=1` cho `stack-up.sh`; bỏ các mục mô tả bản giả lập | (Dev FE) Will |
| v1.03 | 2026-12-26 | +lời đọc và `.srt` (`lego-app-demo-v1.02.mp4`), công cụ `tools/narrate.py` + `narration.json` | (Dev FE) Will |
| v1.01 | 2026-12-26 | +mục "Video trên app thật" (`lego-app-demo-v1.01.mp4`, 7 cảnh a–g) | (Dev FE) Will |
| v1.00 | 2026-12-25 | Tạo | (Dev FE) Will |
| v1.02 | 2026-12-26 | Quay lại video app thật sau lô sửa bug RUN-LEGO-R1 → `lego-app-demo-v1.01.mp4` (157,3 giây); bản v1.00 (177,6 giây, trước khi sửa) giữ lại để đối chiếu | (Delivery Lead) Jarvis |
