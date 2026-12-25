# Input đề thật đợt 3 (K-GEOCAT6)
Phiên bản: v1.01 · 2026-12-25 · (BA) Celine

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

## Đáp án và lời giải chép từ tệp gốc (K-GEOCAT12)
| Lô | Mục | Có đáp án | Không có đáp án | Có lời giải | Lời giải ≥ 300 ký tự | Tệp nguồn | Tệp có lời giải | Tệp không chép được lời giải |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| lop11d3 | 116 | 71 | 45 | 35 | 32 | 55 | 15 | 40 |
| thithu3 | 105 | 66 | 39 | 15 | 8 | 19 | 3 | 16 |
| oxyzd3 | 81 | 55 | 26 | 5 | 4 | 43 | 5 | 38 |
| **Tổng** | **302** | **192** | **110** | **55** | **44** | **117** | **23** | **94** |

- Chỉ chép, không tự giải. Đáp án lấy từ bảng đáp án / hướng dẫn chấm đúng mã đề (hoặc đúng số đề); nhiều bảng là ảnh, đọc bằng mắt.
- Mục không có nguồn: `answer = null`, `solution = null`, `note` ghi "nguồn không có đáp án; nguồn không có lời giải". "Không có" nghĩa là không tìm thấy ở các trang đã soát (trang cuối, trang khoá, trang lời giải), chưa đọc hết từng trang của sách dài (vd. đề 4 của `oxd3-88`).
- Mục có đáp án nhưng không có lời giải: nguồn chỉ có bảng khoá.
- Kho gõ ít ý hơn bảng nguồn (2–3 ý): đáp án ghi theo số ý đã gõ (`oxd3-6`, `oxd3-8`, `oxd3-45`, `oxd3-55`, `thithu3-74`).

### Tệp gốc không chép được lời giải
- **lop11d3** (40): `03-de-on-tap-cuoi-ki-2-toan-11-nam-2023-2024-truong-thpt-viet-duc-ha-noi.pdf`, `05-de-thi-thu-cuoi-hoc-ki-2-mon-toan-11-nam-hoc-2024-2025-co-dap-an.pdf`, `bai-tap-bo-tro-mon-toan-11-chuong-quan-he-song-song-trong-khong-gian.pdf`, `de-cuoi-hoc-ki-2-toan-11-nam-2023-2024-truong-thpt-dong-da-ha-noi.pdf`, `de-cuoi-hoc-ki-2-toan-11-nam-2023-2024-truong-thpt-nhu-van-lan-hai-phong.pdf`, `de-cuoi-hoc-ki-2-toan-11-nam-2023-2024-truong-thpt-pham-thanh-trung-tien-giang.pdf`, `de-cuoi-hoc-ki-2-toan-11-nam-2024-2025-truong-thpt-hung-thang-hai-phong.pdf`, `de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-dong-ha-quang-tri.pdf`, `de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-kien-an-hai-phong.pdf`, `de-cuoi-hoc-ky-2-toan-11-nam-2024-2025-truong-thpt-phu-nhuan-tp-hcm.pdf`, `de-cuoi-ki-2-toan-11-nam-2023-2024-truong-thpt-toan-thang-hai-phong.pdf`, `de-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-che-lan-vien-quang-tri.pdf`, `de-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-luong-ngoc-quyen-thai-nguyen.pdf`, `de-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-pham-thanh-trung-tien-giang.pdf`, `de-cuoi-ki-2-toan-11-nam-2025-2026-truong-thpt-so-1-le-loi-quang-tri.pdf`, `de-cuoi-ky-2-toan-11-canh-dieu-nam-2023-2024-theo-dinh-huong-bo-gddt-2025.pdf`, `de-cuoi-ky-2-toan-11-chuyen-nam-2023-2024-truong-chuyen-hung-vuong-phu-tho.pdf`, `de-cuoi-ky-2-toan-11-knttvcs-nam-2023-2024-theo-dinh-huong-bo-gddt-2025.pdf`, `de-cuoi-ky-2-toan-11-nam-2023-2024-truong-thpt-yen-lac-vinh-phuc.pdf`, `de-cuoi-ky-2-toan-11-nam-2024-2025-truong-thpt-ngo-gia-tu-phu-yen.pdf`, `de-cuoi-ky-2-toan-11-nam-2024-2025-truong-thpt-ngo-quyen-tp-hcm.pdf`, `de-cuoi-ky-2-toan-11-nam-2024-2025-truong-thpt-que-son-quang-nam.pdf`, `de-cuoi-ky-2-toan-11-nam-2025-2026-truong-thpt-le-quy-don-hai-phong.pdf`, `de-cuoi-ky-2-toan-11-nam-2025-2026-truong-thpt-nguyen-du-tp-hcm.pdf`, `de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-thieu-hoa-thanh-hoa.pdf`, `de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-tran-nguyen-han-tp-hcm.pdf`, `de-giua-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-hung-vuong-da-nang.pdf`, `de-giua-ki-2-toan-11-nam-2025-2026-truong-thpt-le-hong-phong-1-dak-lak.pdf`, `de-giua-ki-2-toan-11-nam-2025-2026-truong-thpt-viet-nam-ba-lan-ha-noi.pdf`, `de-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-viet-nam-ba-lan-ha-noi.pdf`, `de-hoc-ky-2-toan-11-nam-2023-2024-truong-thpt-hoang-van-thu-ha-noi.pdf`, `de-hoc-ky-2-toan-11-nam-2024-2025-truong-thpt-ly-thai-to-bac-ninh.pdf`, `de-kiem-tra-cuoi-hoc-ki-2-toan-11-nam-2024-2025-so-gddt-bac-ninh.pdf`, `de-on-tap-cuoi-hoc-ky-2-toan-11-nam-2024-2025-truong-thpt-viet-duc-ha-noi.pdf`, `de-on-tap-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-nguyen-trai-da-nang.pdf`, `de-on-tap-cuoi-ki-2-toan-11-nam-2025-2026-truong-thpt-marie-curie-tp-hcm.pdf`, `de-on-tap-hk2-toan-11-nam-2025-2026-truong-thpt-nguyen-thi-minh-khai-tp-hcm.pdf`, `de-tham-khao-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-marie-curie-tp-hcm.pdf`, `de-thi-hoc-ky-2-toan-11-nam-2023-2024-so-gddt-nam-dinh.pdf`, `toan-tap-quan-he-vuong-goc-trong-khong-gian-the-tich-hinh-khoi.pdf`
- **thithu3** (16): `de-khao-sat-chat-luong-toan-12-lan-1-nam-2024-2025-so-gddt-thanh-hoa.pdf`, `de-khao-sat-chat-luong-toan-12-lan-2-nam-2024-2025-so-gddt-phu-tho.pdf`, `de-khao-sat-chat-luong-toan-12-lan-3-nam-2024-2025-so-gddt-vinh-phuc.pdf`, `de-kiem-tra-khao-sat-toan-12-nam-2025-so-gddt-binh-thuan.pdf`, `de-thi-thu-tn-thpt-2025-lan-1-mon-toan-truong-chuyen-le-khiet-quang-ngai.pdf`, `de-thi-thu-tn-thpt-2025-mon-toan-lan-2-truong-thpt-chuyen-khtn-ha-noi.pdf`, `de-thi-thu-tn-thpt-nam-2025-mon-toan-truong-thpt-chuyen-phan-boi-chau-nghe-an.pdf`, `de-thi-thu-tot-nghiep-thpt-2025-lan-1-mon-toan-so-gddt-bac-giang.pdf`, `de-thi-thu-tot-nghiep-thpt-2025-mon-toan-so-gddt-ha-tinh-online.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-an-giang.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-kien-giang.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-long-an.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-quang-binh.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-quang-nam.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-tra-vinh.pdf`, `de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-yen-bai.pdf`
- **oxyzd3** (38): `05-de-thi-thu-cuoi-hoc-ki-2-mon-toan-12-nam-hoc-2024-2025-co-dap-an.pdf`, `bo-de-on-thi-cuoi-hoc-ki-2-mon-toan-12-ngo-duc-tai.pdf`, `de-cuoi-hoc-ki-2-toan-12-nam-2024-2025-truong-thpt-hung-thang-hai-phong.pdf`, `de-cuoi-hoc-ki-2-toan-12-nam-2025-2026-truong-thpt-dong-ha-quang-tri.pdf`, `de-cuoi-hoc-ki-2-toan-12-nam-2025-2026-truong-thpt-xuyen-moc-tp-hcm.pdf`, `de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-so-gddt-kien-giang.pdf`, `de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-ho-nghinh-quang-nam.pdf`, `de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-gia-tu-dak-lak.pdf`, `de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-phu-nhuan-tp-hcm.pdf`, `de-cuoi-hoc-ky-2-toan-12-nam-2025-2026-truong-thpt-ngo-gia-tu-1-dak-lak.pdf`, `de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-binh-chieu-tp-hcm.pdf`, `de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-che-lan-vien-quang-tri.pdf`, `de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-hoang-quoc-viet-quang-ninh.pdf`, `de-cuoi-ki-2-toan-12-nam-2024-2025-truong-thpt-pham-thanh-trung-tien-giang.pdf`, `de-cuoi-ki-2-toan-12-nam-2025-2026-truong-chuyen-nguyen-tat-thanh-quang-ngai.pdf`, `de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-le-quy-don-quang-tri.pdf`, `de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-nguyen-thien-thuat-khanh-hoa.pdf`, `de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-phan-chau-trinh-da-nang.pdf`, `de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-tran-cao-van-khanh-hoa.pdf`, `de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-vinh-linh-quang-tri.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-chuyen-nguyen-tat-thanh-kon-tum.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-huong-hoa-quang-tri.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-le-hong-phong-dak-lak.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-gia-tu-phu-yen.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-quyen-tp-hcm.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngu-hanh-son-da-nang.pdf`, `de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-thi-xa-quang-tri.pdf`, `de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thcsthpt-hieu-nhon-vinh-long.pdf`, `de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-le-hong-phong-thai-nguyen.pdf`, `de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-nguyen-hue-tp-hcm.pdf`, `de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-thanh-mien-2-hai-phong.pdf`, `de-cuoi-ky-2-toan-12-nam-2025-2026-truong-thpt-thieu-hoa-thanh-hoa.pdf`, `de-hoc-ki-2-toan-12-nam-2025-2026-truong-thpt-quang-trung-hai-phong.pdf`, `de-hoc-ky-2-toan-12-nam-2025-2026-truong-thpt-le-trong-tan-tp-hcm.pdf`, `de-on-tap-ck2-toan-12-nam-2024-2025-truong-chuyen-luong-van-chanh-phu-yen.pdf`, `de-on-tap-hk2-toan-12-nam-2025-2026-truong-thpt-nguyen-thi-minh-khai-tp-hcm.pdf`, `luyen-ky-nang-trac-nghiem-dung-sai-vector-va-he-truc-toa-do-trong-khong-gian.pdf`, `luyen-tap-chung-toan-12-vector-va-he-truc-toa-do-trong-khong-gian.pdf`

## Nghi nguồn sai, cần người soát
- Đáp án / lời giải giữ nguyên nguồn, lý do ghi trong `note`: `l11d3-` 8, 10, 11, 31, 37, 69, 89, 100, 101, 109, 110, 114, 118, 119, 120, 122, 126; `oxd3-19` (ý a, d), `oxd3-42` (ý c, d), `oxd3-89` (ý b nguồn không chấm).
- Suy mã đề không in trên trang đề: `thithu3-scan-thanh-hoa-*` (3 mục, mã 107).
- Lỗi gõ đề phát hiện khi đối chiếu (chưa sửa stem): `oxd3-43` thiếu `x = t` trong phương trình Δ.

## Nợ chất lượng
1. 110 mục đợt 3 còn `answer = null` (toàn kho 157 mục không đáp án); 247 mục đợt 3 chưa có `solution`. Đáp án chép bằng mắt từ ảnh trang, chưa soát độc lập.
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
- v1.01 · 2026-12-25 · (BA) Celine · K-GEOCAT12: chép 192 đáp án, 55 lời giải từ tệp gốc; thêm bảng theo lô, tệp không có lời giải, mục nghi nguồn sai.
- v1.00 · 2026-12-25 · (BA) Celine · bản đầu.
