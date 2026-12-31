# Ba video demo "Hình Học Không Gian Cùng AI"

> **31/12/2026:** các tệp `.mp4` (kèm `.srt`) đã chuyển sang thư mục `Video/GEO-demo/` ở gốc dự án (ngoài git, repo công khai). Tên tệp giữ nguyên.
Phiên bản: v1.00 · 2026-12-26 · (Dev FE) Will · thẻ K-GEODEMO7

Quay trên app thật (profile `dev`, CSDL `geo_e2e` nạp dữ liệu mẫu, AI thật Claude Sonnet). Khung app 1440 × 900 giữ nguyên; phụ đề và nhãn "Bản demo" nằm ở dải 112 px ghép bên dưới (video 1440 × 1012).

| Video | Tệp | Thời lượng | Câu / tệp tiếng (thân) |
|---|---|---|---|
| 1 · Soạn đề bằng AI | `GEO-demo-1-soan-de-AI-v1.06.mp4` | 5:30 | 46 / 46 |
| 2 · Học sinh thao tác hình 3D | `GEO-demo-2-hoc-sinh-v1.00.mp4` | 2:40 | 25 / 25 |
| 3 · Thầy cô và học sinh | `GEO-demo-3-thay-tro-v1.00.mp4` | 3:41 | 26 / 26 |

Kèm `.srt` cùng tên, ảnh bìa `GEO-demo-N-thumbnail.png`, ảnh mỗi cảnh `shots-v1/`, `shots-v2/`, `shots-v3/`, khung slide `check-v106/`, `check-v2/`, `check-v3/`, ảnh có / không phụ đề `evidence-sub/`.
`GEO-demo-1-soan-de-AI-v1.05.mp4` là bản cũ, giữ để đối chiếu.

## Lời đọc và phát âm
- Mỗi câu một mục (id `vN-cNN-sNN`): `../work/lego/demo/narration.json` (video 1), `narration-v2.json`, `narration-v3.json`; câu slide trong `brand/videoN-loi-doc.json`.
- Mỗi câu một tệp tiếng `../work/lego/demo/tts_cache/<id>.<mã>.mp3`; sửa câu nào chỉ sinh lại câu đó.
- Bảng phát âm: `pronunciation.json` (chữ trên phụ đề giữ nguyên, chỉ chữ gửi đi đọc được đổi). Kiểm: `python3 tools/narrate.py check` phải in `chưa có cách đọc: 0`.

## Quay lại
Từ gốc kho, cần `GEO_AI_API_KEY` trong shell và tệp khoá TTS (không in, không ghi ra đâu).

```bash
(cd artifacts/GEO/work/lego/demo && python3 tools/narrate.py check \
  && for f in narration.json ../../../demo/narration-v2.json ../../../demo/narration-v3.json; do python3 tools/narrate.py tts $f; done)
(cd app && (. scripts/env.sh; cd server && ./mvnw -q -DskipTests package) && (cd web && npm run build:e2e))
(cd app && GEO_DEMO_REAL_AI=1 bash e2e/demo/stack-up.sh)
# trước MỖI video: (cd app && scripts/seed-reset.sh geo_e2e)
(cd app/e2e && env -u GEO_AI_API_KEY npx playwright test -c demo/demo.config.ts lego.demo.ts)          # video 1
(cd app/e2e && env -u GEO_AI_API_KEY npx playwright test -c demo/demo.config.ts v2-hoc-sinh.demo.ts)   # video 2
(cd app/e2e && env -u GEO_AI_API_KEY npx playwright test -c demo/demo.config.ts v3-thay-tro.demo.ts)   # video 3
(cd artifacts/GEO/work/lego/demo && python3 tools/narrate.py mux narration.json)                         # tương tự v2, v3
(cd artifacts/GEO/demo/brand && python3 attach.py video1-soan-de.json)                                   # video2-hoc-sinh.json, video3-thay-tro.json
(cd app && make down)
```
Diễn tập không tốn AI: bỏ `GEO_DEMO_REAL_AI`, thêm `GEO_DEMO_FAST=1` trước lệnh quay (không chờ tiếng, cảnh lỗi vẫn đi tiếp).

## Dữ liệu và tài khoản từng cảnh
Toàn bộ là dữ liệu thử của seed dev (`app/db/seed/e2e/`, mật khẩu trong `app/db/seed/fixture-ids.d/s3.json`).

| Video | Cảnh | Tài khoản | Dữ liệu |
|---|---|---|---|
| 1 | 1–8 | giáo viên thử (thẻ dev, tổ chức có kho) | kho 3.057 bài; `de-anh-v103.jpg`, `de-loi-in-v104.jpg` |
| 2 | 1–3 | học sinh Hà, mã lớp `HK7M2A` | 3 bài của lớp 11A1; hình mẫu chóp |
| 2 | 4–11 | Hà | HKG-01; 1 câu hỏi trợ lý (AI) |
| 2 | 12 | Hà | HKG-03 (lời giải đã mở) |
| 3 | 1–2, 4–7, 9–11 | Cô Lan `GV-7K2M-9QPA` | bộ tuần 16 (nháp) và 15; nhận định AI; Soạn đề (AI) |
| 3 | 3 | Bình An `HS-4P9T-37WD` | thông báo, đề lăng trụ, đáp số 24 |
| 3 | 8 | Giáo viên mẫu (mã tại `/gv/dang-nhap`, không hiện trên màn) | Theo dõi 11A1 bài HKG-01: 4/5 đã mở, 7 câu hỏi |

## Kịch bản BA ghi và thực tế trên app
| Chỗ | Kịch bản v1.00 | Thực tế, đã làm |
|---|---|---|
| V2 c1 | ba trạng thái bài | đã mở, đang khoá, mở lúc mấy giờ |
| V2 c8 | chạm hai đoạn để đặt giao điểm | giao điểm tự hiện khi vẽ đoạn thứ hai |
| V2 c9 | giao điểm P | máy đặt tên O |
| V3 đăng nhập | mật khẩu `MatKhau#2026` | mật khẩu riêng từng tài khoản trong seed |
| V3 c2 | đề TUAN-21, TUAN-22 | trên màn là "Đề 5 lăng trụ", "Đề 6 khoảng cách", mang nhãn "Cần xem lại": máy nhắc, cô chọn giữ (thêm một câu đọc) |
| V3 c6 | thẻ nhận định gom chỗ vướng | AI thật nói dữ liệu mẫu chưa đủ để biết vướng gì; câu đọc đổi theo chữ trên thẻ |
| V3 c8 | 5 học sinh, 4 đã mở | đúng; bấm thêm "Mở ngay" |
| V3 c10 | sửa rồi chốt | AI soạn mới, đáp số hiện nhãn "máy chưa kiểm" |
| V3 c11 | mở đề trong Kho đề của tôi | đúng, vào qua mục "Kho của tôi"; trình chiếu |
| Tuỳ chọn: nhận xét bài viết tay | cần trang viết tay thật | **bỏ cảnh**: không có trang viết tay thật |
| Xem trước sửa đổi (học sinh), kéo tay co giãn, giao đường – mặt một thao tác, lưu / hoàn tác nét vẽ | chưa có | không quay |
| "bài khác" / "xem thêm", bộ đếm về 0/3 sau báo sai | hành vi mới | không quay riêng |

## Số đo lượt này
- AI thật: khoảng 93 lệnh gọi (đếm `ai_call_log` sau mỗi lượt; trần 120).
- Lời đọc: 11.529 ký tự cộng dồn (`../work/lego/demo/tts_chars.log`, trần 20.000).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Bản đầu: ba video | (Dev FE) Will |
