# Input đề thật cho phân loại Lego (đợt tải 1)
Phiên bản: v1.01 · 2026-12-25 · (BA) Celine (trước đó v1.00 Jarvis)

Mục đích: thu đề / bài thật (hình học không gian lớp 11, Oxyz lớp 12) làm input để brainstorm và đánh category theo `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md`. **Chưa đánh category ở đợt này.**

## Chỗ lưu
- Tệp gốc (PDF, ảnh, docx, html): `/Users/harry/IdeaProjects/GeometryMathSupport/artifacts/GEO/materials/input-raw/<lô>/` (repo chính, NGOÀI git, không mất khi xoá worktree).
- Trong git (thư mục này): `manifest/<lô>.csv` (mỗi tệp gốc 1 dòng) và `items/<lô>.jsonl` (mỗi câu / bài 1 dòng).
- Lô: `official` (đề TN THPT chính thức + minh hoạ), `thithu` (đề thi thử TN THPT), `lop11` (đề kiểm tra, bài tập tự luận lớp 11 chương 4, 7), `oxyz` (bài tập, đề kiểm tra Oxyz lớp 12).

- Lô đợt 3 (K-GEOCAT6): `thithu3`, `lop11d3`, `oxyzd3`: câu tách từ tệp gốc đã tải ở lô trước nhưng chưa tách; `file` vẫn trỏ thư mục `thithu/`, `lop11/`, `oxyz/`. Chi tiết: `INPUT-D3.md`.

## manifest/<lô>.csv
Cột: `file,url,sha256,downloaded_at,publisher,year,kind,pages,note`
- `file` là đường dẫn tương đối từ `input-raw/`.

## items/<lô>.jsonl
Mỗi dòng một câu hoặc một bài (bài nhiều ý giữ chung 1 dòng, các ý trong `parts`):
```json
{"id":"thithu-2025-sobacninh-c12","lot":"thithu","file":"thithu/2025-so-bac-ninh.pdf","page":3,
 "source_label":"Đề thi thử TN THPT 2025 Sở GD Bắc Ninh, câu 12","year":2025,"grade":11,
 "topic":"hhkg","format":"TN","stem":"Cho hình chóp $S.ABC$ ...","parts":[{"id":"a","text":"..."}],
 "choices":["A. ...","B. ...","C. ...","D. ..."],"answer":"B","solution":null,
 "has_figure":true,"figure_file":"thithu/fig/2025-so-bac-ninh-c12.png","points":0.2,"level_label":"VD","extract":"text|ocr","confidence":0.95}
```
- `topic`: `hhkg` (hình học không gian: quan hệ song song, vuông góc, góc, khoảng cách, thể tích, khối tròn xoay) hoặc `oxyz`.
- `format`: `TN` (trắc nghiệm 4 lựa chọn), `DS` (đúng/sai 4 ý), `TLN` (trả lời ngắn), `TL` (tự luận).
- `answer`: bắt buộc khi nguồn có đáp án; không có thì `null` và ghi lý do trong `solution` = null + `note`.
- `points`, `level_label`: chỉ ghi khi nguồn có (ma trận / thang điểm); không tự đoán.
- `extract`: `text` (lấy chữ từ PDF/HTML) hoặc `ocr` (đọc ảnh); `confidence` 0–1 với OCR.
- Công thức viết LaTeX trong `$…$`.

## Luật nguồn
- Chỉ nguồn công khai: Bộ GD&ĐT, Sở GD, trường, trang tổng hợp đề công khai. **Không** dùng bản scan lậu SGK/SBT, không vượt đăng nhập/trả phí.
- Dùng nội bộ để phân tích dạng; không phát lại nguyên văn ra ngoài.
- Chỉ lấy câu thuộc `hhkg` hoặc `oxyz`; câu chủ đề khác bỏ qua.

## Kiểm
`python3 artifacts/GEO/materials/input/check_input.py` → exit 0 khi mọi dòng hợp lệ, mọi tệp gốc tồn tại và khớp sha256; in số câu theo lô / topic / format / năm.

## Lịch sử
- v1.01 · 2026-12-25 · (BA) Celine · thêm lô đợt 3 thithu3 / lop11d3 / oxyzd3.
- v1.00 · 2026-12-25 · Jarvis · bản đầu.
