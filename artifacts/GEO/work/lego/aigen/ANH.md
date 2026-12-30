# Ảnh đề cho phép đo nhận dạng (PLAN B11)
Phiên bản: v1.00 · 2026-12-30 · (Dev BE) Justin

## Giới hạn ảnh của API

Đọc ngày 30/12/2026 từ hai trang chính thức:
[Vision](https://platform.claude.com/docs/en/build-with-claude/vision) (V),
[Coordinates and bounding boxes](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates) (C).

| Ý | Nội dung | Nguồn |
|---|---|---|
| Mức phân giải | "Claude 4.7 and later models": cạnh dài tối đa 2576 px VÀ tối đa 4784 ô ảnh (visual token). Các model khác: 1568 px và 1568 ô. Sonnet 5.6 và Haiku 5.5 thuộc nhóm đầu theo số phiên bản; trang V liệt kê cả hai trong danh sách model hỗ trợ, bảng mức không gọi tên riêng từng model. | [V, Resolution and token cost](https://platform.claude.com/docs/en/build-with-claude/vision#evaluate-image-size) |
| Cách tính token | `⌈rộng/28⌉ × ⌈cao/28⌉`, tính trên ảnh sau khi thu nhỏ. Ví dụ 3840×2160 thành 2576×1449, 4784 token. | cùng mục trên |
| Thu nhỏ | Ảnh quá một trong hai giới hạn được thu về cỡ lớn nhất còn vừa cả hai, giữ tỉ lệ; sau đó đệm mép phải và dưới cho đủ bội số 28. Với ảnh thường, giới hạn token mới là cái quyết định, không phải cạnh dài. | [C, How Claude resizes and pads images](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates#how-claude-resizes-and-pads-images) |
| Cạnh tối đa được nhận | 8000×8000 px; quá 20 ảnh trong một yêu cầu thì giới hạn chặt hơn (giữ mỗi cạnh ≤ 3000 px). | [V, Request limits](https://platform.claude.com/docs/en/build-with-claude/vision#request-limits) |
| Dung lượng mỗi ảnh | Trang V chỉ ghi 5 MB cho Amazon Bedrock. Không thấy con số riêng cho Claude API trên trang này (chỉ có giới hạn cả yêu cầu 128 MB). | [V, Request limits](https://platform.claude.com/docs/en/build-with-claude/vision#request-limits) |
| Khuyến nghị | Ảnh rõ, không mờ hay vỡ hạt; chữ đọc được, không quá nhỏ; nên tự thu nhỏ hoặc cắt trước; JPEG nén mạnh làm chữ khó đọc. Trang không nêu một cỡ ảnh tối ưu duy nhất. | [V, Image quality guidance](https://platform.claude.com/docs/en/build-with-claude/vision) |
| Ảnh kém | Model có thể bịa hoặc sai khi ảnh chất lượng thấp, bị xoay, hoặc rất nhỏ (dưới 200 px). | [V, Limitations](https://platform.claude.com/docs/en/build-with-claude/vision) |
| EXIF | "No, Claude does not parse or receive any metadata from images passed to it." Trang C có ghi API vẫn chỉnh hướng ảnh ("orientation correction"). | [V, FAQ](https://platform.claude.com/docs/en/build-with-claude/vision), [C, transformations](https://platform.claude.com/docs/en/build-with-claude/vision-coordinates#oversized-image-error) |

Hệ quả cho phép đo:
- App thu cạnh dài về 2576 (`prepareImage.ts`), nhưng API còn thu tiếp nếu quá 4784 token. `anh.py do` ghi cả hai cỡ
  (`rong_gui`/`cao_gui`, `rong_api`/`cao_api`) và chiều cao chữ ở cả hai (`chu_cao_px`, `chu_cao_px_api`). Ngưỡng nên tính trên `chu_cao_px_api`.
- Tiền ảnh tối đa mỗi lượt Sonnet: 4784 × 2 USD / 1 triệu, khoảng 0,0096 USD (giá theo `run_api.py`).

## Kết quả cắt ngày 30/12/2026 (489 mã của HINH-489.json)
- `tu-dong` 351 (226 ảnh có nét vẽ; 34 ảnh đã xoá gạch chân đáp án) · `can-cat-tay` 136 · `loi` 2 (bài nguồn HTML).
- Soát mắt 24 ảnh `tu-dong` lấy ngẫu nhiên: 24 đúng câu, 0 lộ đáp án; 1 ảnh cụt nhẹ một nhãn trục trên hình (ck5-o47).
- Giới hạn còn lại: đáp án đánh dấu bằng cách khác (đậm, ký hiệu lạ) không chắc bắt được; đôi ảnh còn mẩu công thức của câu kế ở đáy;
  hình nhạt chạm đường cắt có thể cụt mà không có cờ. Người chọn 200 ảnh đo nên nhìn từng ảnh một lượt.
- Ảnh rõ: chiều cao chữ trung vị 17 px (7 đến 23), 780 token trung vị, tối đa 2640: không ảnh rõ nào bị API thu nhỏ.

## Cách dùng
`python3 anh.py --help` có đủ lệnh. Ảnh ở `input-raw/cat-anh/` của repo chính (ngoài git):
`ro/` (đem đo), `nghi/` (bản cắt bị nghi, KHÔNG đem đo), `trang/` (cả trang 200 dpi để cắt tay), `xau/` (bản làm xấu).

Người soát cắt tay: mở `trang/<mã>.png`, lấy toạ độ, chạy
`python3 anh.py cat-tay --ma <mã> --trang <trang_pdf> --hop x0,y0,x1,y1` (lặp `--trang --hop` nếu đề sang trang sau).
`cat` cho cả lô bỏ qua mã đã cắt tay; `cat --ma <mã>` thì cắt lại và ghi đè.

## Cờ trong CAT-ANH.jsonl
| Cờ | Nghĩa | Trạng thái |
|---|---|---|
| `da-xoa-gach-chan` | Đáp án đúng bị gạch chân trong sách; đã tô trắng nét gạch | vẫn `tu-dong`; nên soát bằng mắt |
| `khong-thay-hinh` | Đề nhắc tới hình mà vùng cắt không có nét vẽ | `can-cat-tay` |
| `cham-mep` | Nét chạm đường cắt dưới, hình hoặc chữ có thể cụt | `can-cat-tay` |
| `nen-to-vang`, `mau-nhan-lech`, `mau-noi-dung-lech`, `muc-quanh-nhan-lech` | Một phương án trông khác (tô, đổi màu, khoanh): nghi lộ đáp án | `can-cat-tay` |
| `nghi-loi-giai:…`, `du-chu` | Vùng cắt có dấu hiệu lời giải hoặc thừa chữ | `can-cat-tay` |
| `khop-chu-thap`, `thieu-nhan-phuong-an`, `khong-ro-diem-ket`, `anh-qua-thap`, `khong-tim-thay-cau`, `pdf-khong-co-lop-chu` | Không chắc đúng câu hay đủ câu | `can-cat-tay` |
| `khong-phai-pdf`, `khong-co-tep` | Không có PDF để cắt | `loi` |

`trang_pdf` là số thứ tự trang trong tệp PDF (đã kiểm bằng chữ đề); `trang_in` là `page` của bài trong kho.
`hop` là `[trang, x0, y0, x1, y1]` điểm ảnh trên trang dựng 200 dpi, trước khi bỏ viền trắng.
`co_hinh`: ảnh có nét vẽ ngoài chữ hay không (nhiều bài kho ghi "có hình" nhưng hình chỉ nằm trong lời giải).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Dev BE) Justin |
