# Demo tương tác: chọn / gõ để ra đề
Phiên bản: v1.03 · 2026-12-26 · (Dev FE) Will · thẻ K-GEOCAT16, K-GEOUX23, K-GEOUX28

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

## Video trên app thật (`/gv/soan-de`)

Video: `lego-app-demo-v1.01.mp4` (H.264, 1440 × 900, 2 phút 58 giây, phụ đề cháy sẵn, không tiếng). Ảnh từng cảnh: `shots/`.
AI trong video là **giả lập**. Đọc ảnh và tạo đề thật sẽ dùng Claude Sonnet.

### Cảnh

"Ý" là số thứ tự trong `../BAI-TOAN-PHAN-LOAI.md` §10. Mốc giây lấy từ nhật ký phụ đề, lệch khoảng 1 giây.
Ý 1 (đưa vào app thật) và ý 8 (quay trên chính hệ thống) là cả video.

| Cảnh | Mốc giây | Ý | Câu gõ / thao tác | Ảnh |
|---|---|---|---|---|
| Mở đầu | 0 | 8 | Màn tiêu đề, nói rõ AI giả lập | — |
| a. Gõ câu tự do | 6 | 1, 3, 4 | "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC." | `a-…` |
| b. Bài có sẵn | 32 | 5 | "hình chóp S.ABCD đáy hình vuông, SA vuông góc đáy. Tính thể tích khối chóp." rồi mở bài `lop11-047` | `b1-…`, `b2-…` |
| c. Không khớp, tạo mới | 56 | 5, 6 | Câu ở cảnh a, rồi "Góc giữa (AHK) và (ABC)."; bấm "Tạo mới với AI" | `c1-…` đến `c3-…` |
| d. Chỉnh bằng chat | 89 | 3 | "đổi SA = a/2" → Nhận; "thêm câu tính thể tích" → Nhận → Hoàn tác | `d1-…` đến `d4-…` |
| e. Chốt đề | 122 | 7 | "Chốt đề" → dạng mới "Mới, chờ soát" | `e-…` |
| f. Tìm lại | 135 | 7, 5 | "Ra đề mới", gõ lại hai câu ở cảnh c → "Khớp đủ" | `f-…` |
| g. Đọc ảnh | 150 | 2 | Tải ảnh đề, sửa ô vàng thành "$SA\perp(ABC)$, SA = a√3/2.", "Đúng, tìm bài" | `g1-…` đến `g3-…` |

### Quay lại

Từ thư mục `app/`. Luôn bỏ biến AI thật trước.

```bash
unset GEO_AI_PROVIDER GEO_AI_API_KEY
(cd server && ./mvnw -DskipTests package) && (cd web && npm run build:e2e)
bash e2e/demo/stack-up.sh          # chạy lại lần nữa thì dùng: scripts/seed-reset.sh geo_e2e
rm -f e2e/test-results/demo-raw/failures.log
(cd e2e && GEO_DEMO_VOICE=Linh GEO_DEMO_RATE=250 npx playwright test -c demo/demo.config.ts lego.demo.ts)
ffmpeg -y -i e2e/test-results/demo-raw/10-lego-soan-de.webm -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart -an ../artifacts/GEO/work/lego/demo/lego-app-demo-v1.01.mp4
bash e2e/demo/stack-down.sh
lsof -nP -iTCP:5173 -sTCP:LISTEN   # stack-down.sh có thể để sót vite preview; còn thì kill PID đó
```

Kịch bản tự nạp kho, tự vẽ ảnh đề, và trượt ngay khi một cảnh lỗi. Giọng `Linh` chỉ dùng để tính thời gian giữ phụ đề.

### Giới hạn của bản giả lập

- Đề mới, lời giải AI và kết quả đọc ảnh là đáp mẫu soạn sẵn. Ảnh trong cảnh g được vẽ từ đúng đề mẫu và gắn dấu để bộ giả lập nhận.
- Đổi số chỉ có lời giải cho `SA = a/2` và `SA = a√3/2`.
- Sau khi thêm ý thể tích, lời giải mẫu kết thúc bằng câu thừa "Vậy góc bằng 45°." và dòng đáp số không gồm thể tích.
- Lời giải đề gốc của `lop11-047` còn chữ "Vẽ hình / [hình vẽ trong nguồn]" (dữ liệu kho).
- Ô vàng khi đọc ảnh hiện mã công thức thô (`$SA\perp(ABC)$`) vì là ô sửa chữ.
- Ảnh đề ghi SA = a√3/2 nhưng bài "Khớp đủ" đứng đầu là bài đã lưu có SA = a/2: khớp theo nhãn dạng, không theo số.
- Video không có nhánh "chốt đề chưa có lời giải" (thẻ ghi "đang ở mục Chỉnh nháp"); nhánh này kiểm bằng ca đơn vị.
- Mã `gv-…` của bài đã lưu không hiện trên màn; trên màn chỉ thấy "Khớp đủ" và "Nguồn: Đề thầy cô đã lưu".

## Lời đọc (bản v1.02)

`lego-app-demo-v1.02.mp4` + `lego-app-demo-v1.02.srt`: hình của v1.01, thêm lời đọc tiếng Việt (Google Cloud TTS `vi-VN-Chirp3-HD-Charon`). Phụ đề cháy sẵn trong hình vẫn là của v1.01; `.srt` là lời đọc.

Chạy (tại thư mục `demo/`, cần ffmpeg và khoá `.claude/secrets/gcloud_tts_key.local`):

```bash
python3 tools/narrate.py
```

Quay lại với AI thật: sửa `narration.json` (`video`, `out` tăng phiên bản, `start` từng đoạn theo nhật ký phụ đề `app/e2e/test-results/demo-raw/10-lego-soan-de.json`, câu đọc; bỏ câu "AI giả lập") rồi chạy đúng lệnh trên. Lời dài hơn đoạn thì giữ khung cuối. Câu đã đọc lấy lại từ `tts_cache/` (ngoài git); `tts_chars.log` ghi mỗi lần gọi mới; trần 2.500 ký tự một kịch bản, 8.000 cộng dồn trong log.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.03 | 2026-12-26 | +lời đọc và `.srt` (`lego-app-demo-v1.02.mp4`), công cụ `tools/narrate.py` + `narration.json` | (Dev FE) Will |
| v1.01 | 2026-12-26 | +mục "Video trên app thật" (`lego-app-demo-v1.01.mp4`, 7 cảnh a–g) | (Dev FE) Will |
| v1.00 | 2026-12-25 | Tạo | (Dev FE) Will |
| v1.02 | 2026-12-26 | Quay lại video app thật sau lô sửa bug RUN-LEGO-R1 → `lego-app-demo-v1.01.mp4` (157,3 giây); bản v1.00 (177,6 giây, trước khi sửa) giữ lại để đối chiếu | (Delivery Lead) Jarvis |
