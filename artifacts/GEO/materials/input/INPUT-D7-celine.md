# Input đề thật đợt 7 (K-GEODATA20) · lô lop11d7
Phiên bản: v1.00 · 2026-12-28 · (BA) Celine

## Kết quả
- `items/lop11d7.jsonl`: **100** mục mới (TN 37, DS 23, TLN 21, TL 19; 185 câu hỏi). Có đáp án **56**, có lời giải **12**; 44 mục đáp án `null` vì nguồn không có (hoặc là bài chứng minh chỉ có lời giải).
- Trùng mới: 0 (khoá đề của `check_input.py` và so gần 0,6 với toàn kho, gồm `lop11d8`). Đã bỏ 22 mục trùng kho và 77 mục mọi ý đều thuộc dạng đã ≥ 10.
- 68 / 100 mục chạm ít nhất một dạng gốc (`DANG-BASE.jsonl`) đang < 10; phần còn lại rơi vào tổ hợp dạng mới ngoài danh mục (49 dạng, 55 câu).

## Dạng (nhãn máy, không soát tay; `coverage_dang.py` v1.01, không tính `lop11d8`)
| | Trước | Sau |
|---|---:|---:|
| HHKG dạng < 10 | 711 | 708 |
| HHKG còn thiếu (câu) | 5.312 | 5.229 |
| Danh mục dạng | 814 | 815 |

- 70 dạng gốc đang < 10 được tăng, 4 dạng đạt ≥ 10. Lô này chỉ giảm thiếu 83 câu: kho đề trường chủ yếu là dạng dày (chóp có SA vuông góc đáy).
- `GAP-DANG.jsonl` và cách đếm đã đổi giữa lượt (v1.00 → v1.01); mục được lọc theo "dạng < 10" đếm trên kho trước lô.

## Nguồn (`materials/input-raw/`, không tải thêm; sha256 trong `manifest/lop11d7.csv`)
| Mục | Tệp |
|---:|---|
| 2 | `lop11/de-cuoi-hoc-ki-2-toan-11-nam-2023-2024-truong-chuyen-nguyen-hue-ha-noi.pdf` |
| 1 | `lop11/de-cuoi-hoc-ki-2-toan-11-nam-2023-2024-truong-thpt-dam-doi-ca-mau.pdf` |
| 4 | `lop11/de-cuoi-hoc-ki-2-toan-11-nam-2023-2024-truong-thpt-phuoc-long-binh-phuoc.pdf` |
| 2 | `lop11/de-cuoi-hoc-ki-2-toan-11-nam-2024-2025-truong-le-thanh-tong-tp-hcm.pdf` |
| 2 | `lop11/de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-tan-binh-tp-hcm.pdf` |
| 3 | `lop11/de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-xuyen-moc-tp-hcm.pdf` |
| 1 | `lop11/de-cuoi-hoc-ky-2-toan-11-nam-2023-2024-truong-chuyen-tran-phu-hai-phong.pdf` |
| 1 | `lop11/de-cuoi-hoc-ky-2-toan-11-nam-2023-2024-truong-thpt-tam-dao-2-vinh-phuc.pdf` |
| 3 | `lop11/de-cuoi-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-ngo-gia-tu-1-dak-lak.pdf` |
| 2 | `lop11/de-cuoi-ki-2-toan-11-nam-2025-2026-truong-thpt-nguyen-thien-thuat-khanh-hoa.pdf` |
| 5 | `lop11/de-cuoi-ki-2-toan-11-nam-2025-2026-truong-thpt-vinh-linh-quang-tri.pdf` |
| 17 | `lop11/de-cuoi-ky-2-toan-11-ctst-nam-2023-2024-theo-dinh-huong-bo-gddt-2025.pdf` |
| 3 | `lop11/de-cuoi-ky-2-toan-11-nam-2023-2024-truong-thpt-chuyen-hung-vuong-phu-tho.pdf` |
| 2 | `lop11/de-cuoi-ky-2-toan-11-nam-2023-2024-truong-thpt-que-son-quang-nam.pdf` |
| 5 | `lop11/de-cuoi-ky-2-toan-11-nam-2023-2024-truong-thpt-tran-cao-van-gia-lai.pdf` |
| 3 | `lop11/de-cuoi-ky-2-toan-11-nam-2024-2025-truong-chuyen-tran-dai-nghia-tp-hcm.pdf` |
| 5 | `lop11/de-cuoi-ky-2-toan-11-nam-2025-2026-truong-thpt-ngo-gia-tu-dak-lak.pdf` |
| 2 | `lop11/de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-khuong-ha-ha-noi.pdf` |
| 2 | `lop11/de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-ho-thi-bi-tp-hcm.pdf` |
| 2 | `lop11/de-giua-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-truong-chinh-tp-hcm.pdf` |
| 2 | `lop11/de-giua-ki-2-toan-11-nam-2025-2026-truong-thpt-duy-tan-quang-ngai.pdf` |
| 4 | `lop11/de-giua-ki-2-toan-11-nam-2025-2026-truong-thpt-hoa-lu-a-ninh-binh.pdf` |
| 5 | `lop11/de-giua-ky-2-toan-11-nam-2025-2026-truong-chuyen-luong-the-vinh-dong-nai.pdf` |
| 2 | `lop11/de-hoc-ki-2-toan-11-nam-2023-2024-truong-thpt-dao-duy-tu-quang-binh.pdf` |
| 1 | `lop11/de-hoc-ky-2-toan-11-nam-2023-2024-truong-thpt-nguyen-tat-thanh-tp-hcm.pdf` |
| 2 | `lop11/de-hoc-ky-2-toan-11-nam-2024-2025-truong-thpt-nguyen-tat-thanh-tp-hcm.pdf` |
| 2 | `lop11/de-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-tran-khai-nguyen-tp-hcm.pdf` |
| 3 | `lop11/de-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-viet-duc-ha-noi.pdf` |
| 5 | `lop11/de-kiem-tra-cuoi-hoc-ki-2-toan-11-nam-2023-2024-so-gddt-bac-giang.pdf` |
| 4 | `lop11/de-tham-khao-cuoi-ki-2-toan-11-canh-dieu-nam-2023-2024-so-gddt-ninh-binh.pdf` |
| 2 | `thithu/loi-giai-chi-tiet-de-thi-thu-tn-thpt-2025-mon-toan-cua-cac-so-gddt-phan-2.pdf` |
| 1 | `thithu/loi-giai-chi-tiet-de-thi-thu-tot-nghiep-thpt-2025-mon-toan-cua-cac-so-gddt.pdf` |

## Tệp chưa tách / mới tách một phần
- **Chưa gõ mục nào (5 tệp):** Lê Lợi (Quảng Trị), Trần Phú (Phú Yên), chuyên Sơn La, Nguyễn Hữu Thọ, đề chính thức TN 2025.
- **Đã đọc nhưng không còn mục sau lọc** (dạng dày hoặc trùng): Phan Đăng Lưu, Minh Khai, Mạc Đĩnh Chi, Bình Chiểu, KSCL Nam Định. Mạc Đĩnh Chi chỉ đọc, chưa gõ.
- Hai tệp "lời giải chi tiết đề thi thử 2025" (179 và 191 trang) **mới tách một phần nhỏ**: chỉ đọc khoảng 35 trang có lập phương, hộp, lăng trụ, trụ, chóp cụt, hình thang. Đây là nguồn còn nhiều nhất và có lời giải.
- Các đề trường: chỉ gõ câu chọn lọc; phần đề mã khác chỉ đổi số không gõ.

## Cách làm và giới hạn
- Gõ tay từ ảnh trang PDF. Đáp án, lời giải chỉ chép từ nguồn; chưa kiểm tính.
- **Chưa soát lại độc lập.** Rủi ro cao nhất: khoảng 40 mục gõ từ 14 tệp ảnh quét (ảnh 60 dpi ghép tờ), ghi `note` "ảnh quét"; cần soát chữ số với trang.
- Một số đáp án bảng và lời giải ở trang khác trang đề (ghi trong `note`); `page` là trang đề (hoặc trang lời giải ở tệp đề thử).
- Bảng biến thiên trong lời giải 330 ml được chép bằng lời. Một lời giải (`AM, CO`) chỉ chép Cách 1, nguồn còn Cách 2.
- Chưa cắt ảnh hình (`figure_file` null).

## Mục nghi ngờ (đã ghi `note`, giữ theo nguồn)
- Trần Cao Vân 111 câu 7: bảng đáp án ghi B (AB), đề hỏi đoạn vuông góc chung của SA và CD.
- Xuyên Mộc 1012 phần 3 câu 2: bảng đáp án ghi 8.
- Vĩnh Linh: kim tự tháp Louvre có hai giá trị 6304 và 8411,7; đền Kukulcan hỏi nghìn m³ mà đáp án ghi m³.
- Lương Thế Vinh (bảng đáp án ghi "mã đề 001", khớp thứ tự câu mã 111), Quế Sơn câu 2, Phan Đăng Lưu (kích thước Louvre), và các mục khác: xem `note`.

## Lệnh kiểm
- `check_input.py`: lỗi 0, exit 0 (đã thêm `lop11d7` vào `LOTS`; dòng này Kane cũng sửa để thêm `lop11d8`). Toàn kho 3.221 mục, gồm 64 `lop11d8` lúc chạy.
- `check_tags.py`: lỗi 0, exit 0. Chỉ ghi `tags/lop11d7.jsonl` (gọi `tag_input.tag()`, không chạy `main()` để khỏi ghi đè nhãn lô cũ).
- `coverage_dang.py`: chạy được.

## Lịch sử
- v1.00 · 2026-12-28 · (BA) Celine · bản đầu.
