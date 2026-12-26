# Bộ khung mở đầu / kết cho video GEO
Phiên bản: v1.00 · 2026-12-26 · (Designer) Dom · thẻ K-GEODEMO2

## Một lệnh

Đứng ở thư mục này:

```bash
python3 attach.py video1-soan-de.json
```

Gắn cho video thân bất kỳ (các cờ thắng giá trị trong JSON):

```bash
python3 attach.py video1-soan-de.json --body /duong/dan/than.mp4 --out /duong/dan/ra.mp4 \
  --subtitle "Học sinh thao tác hình 3D" --points "Xoay hình|Cắt hình|Đo góc" --narration loi.json
```

Ra: `ra.mp4` (cùng cỡ với video thân), `ra.srt`, `ra-thumbnail.png`, `ra-check/` (mỗi slide một khung).
Video 2, 3: chép `video1-soan-de.json` và `video1-loi-doc.json`, đổi `index` (2 hoặc 3, quyết định mục lục, "Video tiếp theo" và thumbnail), đường dẫn, phụ đề, ý chính, lời đọc.

## Tham số

| Tệp | Nội dung |
|---|---|
| `videoN-*.json` | `index`, `body`, `out`, `thumb`, `check`, `subtitle`, `points` (tối đa 4), `narration` |
| `videoN-loi-doc.json` | mỗi slide (`open`, `bamboo`, `product`, `toc`, `end`) một danh sách câu; `hl` = ô được tô (0, 1, 2 hoặc `rule`) |
| `brand.json` | dùng chung cả loạt: BambooAI, sản phẩm, tên 3 video, giọng đọc |

Slide: mở đầu → giới thiệu BambooAI → giới thiệu sản phẩm → mục lục 3 video → video thân → cảm ơn.
Thời lượng mỗi slide theo độ dài lời đọc, không ngắn hơn mức tối thiểu trong `attach.py` (`MIN`).
Phụ đề video thân lấy từ tệp `.srt` cùng tên nằm cạnh nó (nếu có), được dời mốc.

## Cần có
ffmpeg, node, `app/e2e/node_modules` (Chromium của Playwright), khoá TTS như `work/lego/demo/tools/narrate.py`
(chỉ gọi mạng khi câu chưa có trong `tts_cache`; số ký tự ghi vào `tts_chars.log`, trần cộng dồn của `narrate.py` là 8.000).

Cổng máy tự chạy: chữ tràn khung thì dừng; thời lượng lệch hoặc âm lượng slide ngoài −26…−14 dB thì báo KHÔNG ĐẠT.
Chữ trên slide vẫn cần người xem lại các khung trong thư mục kiểm.

## Nguồn câu chữ
- BambooAI: `BambooAI_Company_Portfolio_v3.pptx` (slide 1, 3, 4; bản trong `~/Downloads/Backup_20261224/`). Dòng tiếng Anh giữ nguyên văn, chữ tiếng Việt là bản dịch. Không lấy số liệu, khách hàng.
- "AI is powerful. But thinking is still human." và câu tiếng Việt tương ứng: deck trên và `Video/DEMO-VI-20261128/SCRIPT-VI.md`.
- Phông: Be Vietnam Pro (OFL), tiêu đề Georgia. Logo: `BambooAI-PMS/Materials/Output/11_Export/brand/`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Tạo; dựng `GEO-demo-1-soan-de-AI-v1.05.mp4` | (Designer) Dom |
