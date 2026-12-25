# Input đề thật đợt 3 (K-GEOCAT6)
Phiên bản: v1.00 · 2026-12-25 · (BA) Celine

## Số mục mới: 302 (kho 1.170 → 1.472 mục, `check_input.py` exit 0, 0 lỗi)
| Lô | Mục | hhkg | oxyz | TN | DS | TLN | TL | Có ≥ 2 ý | Tệp nguồn |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| thithu3 | 105 | 45 | 60 | 63 | 15 | 24 | 3 | 18 | 19 |
| lop11d3 | 116 | 116 | 0 | 0 | 82 | 0 | 34 | 116 | 55 |
| oxyzd3 | 81 | 1 | 80 | 0 | 70 | 0 | 11 | 81 | 43 |
| **Tổng** | **302** | **162** | **140** | **63** | **167** | **24** | **48** | **215** | **117** |

DS là câu đúng/sai 4 ý chung giả thiết; không phải mọi câu DS đều là chuỗi "ý trên làm tiền đề ý dưới". TL nhiều ý (a, b, c) là nguồn chuỗi tốt hơn.

## Số mục chạm dạng mỏng (khớp từ khoá, một mục có thể đếm nhiều dòng; chưa gắn nhãn)
nhị diện 36 · hình chiếu / đối xứng 37 · nhỏ nhất / lớn nhất 28 · mặt cầu 27 · lăng trụ 23 · tứ diện 22 · thiết diện / giao tuyến 13 · chóp cụt 4 · diện tích xung quanh / toàn phần 3 · khoảng cách đường–mặt, hai mặt 2.
Vẫn mỏng: diện tích xung quanh, khoảng cách đường–mặt song song, mặt cầu ngoại tiếp lăng trụ / hộp.

## Nguồn
- Chỉ dùng tệp đã tải ở các đợt trước (toanmath.com, URL + sha256 trong `manifest/`): đề thi thử TN THPT, đề kiểm tra lớp 11, đề và tài liệu Oxyz lớp 12. **Đợt này không tải thêm tệp mới** vì kho chưa tách đã đủ vượt mốc 300.
- Lô cũ không bị sửa.

## Loại vì trùng
7 mục trùng cả đề, ý và số liệu (5 với lô cũ, 2 trong lô mới) đã bỏ. Nhiều bản lặp khác giữa các mã đề đã bỏ ngay lúc đọc (không đếm).
Còn 8 mục cùng 160 ký tự đầu đề nhưng ý hoặc số liệu khác (biến thể thật, được giữ), nên bộ đếm "trùng nội dung" của `check_input.py` tăng 16 → 24.

## Nợ chất lượng
1. **Cả 302 mục `answer = null`** (349 mục không đáp án toàn kho, trước đợt này 47). Nhiều tệp nguồn có đáp án / lời giải ở cuối tệp; chưa chép. Không tự giải.
2. Gõ lại từ ảnh trang PDF, `extract = ocr`, `confidence = 0.9`, chưa soát độc lập.
3. Đề và ý được rút gọn nhẹ cách diễn đạt (bỏ lời dẫn, lời dẫn thực tế dài), không phải nguyên văn.
4. `has_figure = false` cho mọi mục mới, chưa cắt hình; bài có hình phải mở trang PDF (`file`, `page`).
5. Vài mục thiếu ý hoặc thiếu một dòng do ngắt trang / cắt ảnh (ghi ngay trong đề hoặc đổi sang TL), ví dụ `oxd3-8`, `oxd3-28`, `oxd3-43`, `oxd3-55`.
6. Một số ý gốc có vẻ sai đề (giữ nguyên nguồn), ví dụ `oxd3-1` ý c, `oxd3-48` ý d.
7. `year` trống ở các tệp tên không có năm.

## Chưa làm
- Hai tài liệu gộp "lời giải chi tiết đề thi thử … các Sở" (179 và 191 trang) chưa tách.
- Đề thi thử dạng ảnh scan (5 tệp) chỉ lấy các câu thấy rõ ở 2–3 trang đã đọc, còn trang chưa đọc.
- Còn 99 PDF `lop11/` và 48 PDF `oxyz/` đã tải nhưng chưa tách; `thithu/` còn đúng 2 tài liệu gộp ở trên.

## Lịch sử
- v1.00 · 2026-12-25 · (BA) Celine · bản đầu.
