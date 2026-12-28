# REVIEW-SOL5: soát độc lập lời giải nguồn đợt 4 (K-GEOSOL15)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 53 mục: 41 kết luận theo tệp của `source/FILE-VERDICT-lot4.md`, 11 bài chép, bài `lop11-046`.
- Đối chiếu bằng ảnh trang. Đề thi: xem toàn bộ trang ở lưới 28 dpi, phóng 55 đến 75 dpi ở trang có lời giải cần so. Tài liệu lớn: xem đúng các trang ghi ở cột "Trang QC xem"; 3 tệp `luyen-ky-nang...` / `luyen-tap-chung` không xem hết từng trang, bù bằng tìm chữ trích toàn tệp.
- Lưới 28 dpi đủ phân biệt bảng đáp án với lời giải, không đủ đọc từng ký tự. Không so ký tự bằng máy. Không tự giải toán để phán đúng sai.
- Mức theo REVIEW-SOL1.

## Tổng (không trộn nhóm)
| Nhóm | Mục | tệp-đúng | tệp-sai |
|---|---:|---:|---:|
| Kết luận "không có lời giải cho bài của danh sách" | 38 | 37 (97,4 %) | 1 (2,6 %) |
| Kết luận "có" | 3 | 3 (100 %) | 0 |

| Nhóm | Mục | Nặng | Vừa | Nhẹ | Đạt |
|---|---:|---:|---:|---:|---:|
| Bài chép | 11 | 0 | 0 | 0 | 11 (100 %) |

## Kết luận lô
- **297 dòng NOSOL dùng được, trừ 1 (`lop11-046`).** Bốn tệp lớn nhất (71, 58, 38, 26 bài) đều đúng là không có lời giải cho bài của danh sách.
- **11 bài chép đều đạt**, chữ cái đáp án của 4 bài Hà Nội đã đổi đúng theo thứ tự phương án của items.
- `lop11-046` là lỗi của `items`, không phải BA bỏ sót: BA đã nêu nghi và không chép.

## Bài lop11-046
- Ảnh tr.4 (mã 863), tr.8 (mã 864), tr.11 (hướng dẫn chấm) đều in SA = a√15/2. `items` ghi a/2: **items gõ sai**.
- Đã vá `stem` trong `items/lop11.jsonl`, ghi ở `solfix/REVIEW-SOL5.jsonl` (`status: fix`). `check_solfix.py` chỉ kiểm lô `fix<N>`, không áp cho tệp này.
- BA chép sau: Câu 31 ý a, b, đề tr.11, bước giải tr.12 (`by.page` 12). Dòng NOSOL cần bỏ (chưa áp, QC không sửa `NOSOL.jsonl`).

## Lỗi của nguồn (bản chép trung thành)
| id | Dữ kiện |
|---|---|
| lop11-027 | nguồn viết SO = 1,2√2·tan30° = √6/5 (biểu thức sai, kết quả √6/5 khớp OC = 0,6√2); đáp số không làm tròn theo đề. BA đã ghi note. |

## Lỗi lặp lại để nhắc BA
1. Khi số liệu lời giải khác `items`, xem lại ĐỀ trong chính tệp nguồn (ảnh): nếu đề nguồn khớp lời giải thì đó là lỗi `items`, báo vá trước khi ghi NOSOL. Công thức dạng phân số có căn dễ rơi mất khi trích chữ.

## 41 tệp
| # | Tệp | Số bài | Kết luận BA (có lời giải?) | Trang QC xem | Verdict | id sai, trang | Bằng chứng |
|---:|---|---:|---|---|---|---|---|
| 1 | oxyz/luyen-ky-nang-toan-12-vector-va-he-truc-toa-do-trong-khong-gian.pdf | 71 | Không | 1, 2, 5, 9, 13, 17, 21, 26-38 (ảnh) + chữ trích 38 trang | tệp-đúng |  | chỉ đề trắc nghiệm, đáp án gạch chân; bài tr.27-34 không có bước |
| 2 | oxyz/luyen-ky-nang-ung-dung-thuc-te-vector-va-he-truc-toa-do-trong-khong-gian.pdf | 58 | Không | 1-22 (ảnh) | tệp-đúng |  | chỉ đề, đáp án gạch chân; hết tệp không có đáp án riêng |
| 3 | oxyz/luyen-ky-nang-trac-nghiem-dung-sai-vector-va-he-truc-toa-do-trong-khong-gian.pdf | 14 | Không | 1, 4-6, 8-10, 13, 15, 16, 31-34 (ảnh) + chữ trích | tệp-đúng |  | chỉ đề đúng/sai |
| 4 | oxyz/luyen-tap-chung-toan-12-vector-va-he-truc-toa-do-trong-khong-gian.pdf | 4 | Không | 1, 5, 13, 21, 25, 31-34 (ảnh) + chữ trích | tệp-đúng |  | chỉ đề |
| 5 | lop11c7/le-van-doan-mat-non-tru-cau.pdf | 38 | Một phần (chỉ ví dụ mẫu, không trùng 38 bài) | 13-24 (trang BA không xem), 30, 37-60, 62, 65-67, 69, 70, 72 (ảnh) | tệp-đúng |  | tr.13-24: nón, trụ; ví dụ có lời giải tr.37-43 không trùng đề 38 bài (mặt cầu ngoại tiếp, ô giải trống hoặc bảng đáp án) |
| 6 | lop11/bo-de-danh-gia-chat-luong-toan-11-chu-de-quan-he-song-song-trong-khong-gian.pdf | 26 | Không | 1-63 (ảnh) | tệp-đúng |  | chỉ đề, không đáp án |
| 7 | lop11/de-cuoi-hoc-ky-2-toan-11-nam-2023-2024-truong-thpt-tran-cao-van-quang-nam.pdf | 10 | Có nhưng chỉ tự luận, không trùng bài | 1-16 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 8 | lop11/de-cuoi-hoc-ky-2-toan-11-nam-2023-2024-truong-thpt-thi-xa-quang-tri.pdf | 7 | Có nhưng chỉ tự luận, không trùng bài | 1-7 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 9 | thithu/de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-lam-dong.pdf | 7 | Không | 1-5 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 10 | thithu/de-thi-thu-tot-nghiep-thpt-2025-lan-1-mon-toan-so-gddt-nam-dinh.pdf | 7 | Không | 1-6 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 11 | thithu/de-thi-thu-tot-nghiep-thpt-nam-2025-mon-toan-so-gddt-soc-trang.pdf | 7 | Không | 1-6 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 12 | thithu/de-thi-thu-tot-nghiep-thpt-2025-lan-2-mon-toan-so-gddt-bac-giang.pdf | 7 | Không | 1-8 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 13 | thithu/de-khao-sat-chat-luong-toan-12-nam-2024-2025-so-gddt-ha-noi.pdf | 7 | Có | 1-16 (lưới ảnh) | tệp-đúng |  | đề tr.1, 2, 4; đáp án chi tiết tr.9-11, 15, 16 có lời giải |
| 14 | lop11/de-kiem-tra-cuoi-hoc-ki-2-toan-11-nam-2023-2024-so-gddt-bac-giang.pdf | 5 | Không | 1-10 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 15 | lop11/de-giua-ky-2-toan-11-nam-2025-2026-truong-chuyen-luong-the-vinh-dong-nai.pdf | 4 | Có nhưng chỉ tự luận, không trùng bài | 1-19 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 16 | lop11/de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-tran-nguyen-han-tp-hcm.pdf | 3 | Không | 1-8 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 17 | lop11/de-tham-khao-cuoi-ki-2-toan-11-canh-dieu-nam-2023-2024-so-gddt-ninh-binh.pdf | 3 | Có nhưng chỉ tự luận, không trùng bài | 1-16 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 18 | lop11/de-cuoi-ky-2-toan-11-nam-2024-2025-truong-thpt-huong-hoa-quang-tri.pdf | 2 | Có (tự luận) | 1-14 (lưới ảnh) | tệp-đúng |  | có hướng dẫn chấm câu 2 đề lẻ tr.8-9, đề chẵn tr.11 |
| 19 | lop11/de-giua-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-thieu-hoa-thanh-hoa.pdf | 2 | Có nhưng chỉ tự luận, không trùng bài | 1-11 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 20 | lop11/de-cuoi-ky-2-toan-11-nam-2023-2024-truong-thpt-que-son-quang-nam.pdf | 2 | Có nhưng chỉ tự luận, không trùng bài | 1-22 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 21 | lop11/de-cuoi-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-ngo-gia-tu-1-dak-lak.pdf | 2 | Có nhưng chỉ tự luận, không trùng bài | 1-13 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 22 | oxyz/de-cuoi-ki-2-toan-12-nam-2025-2026-truong-thpt-vinh-linh-quang-tri.pdf | 2 | Không | 1-11 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 23 | lop11/de-cuoi-ki-2-toan-11-nam-2023-2024-truong-thpt-le-hong-phong-dak-lak.pdf | 1 | Có (tự luận câu 31) nhưng khác số liệu | 1-13 (lưới ảnh) | tệp-sai | lop11-046, tr.12 | câu 31: tr.4, 8, 11 in SA = a√15/2, lời giải tr.12; items gõ sai nên BA thấy khác số liệu |
| 24 | lop11/de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-giao-thuy-ninh-binh.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-9 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 25 | lop11/de-hoc-ki-2-toan-11-nam-2024-2025-truong-thpt-nguyen-huu-huan-tp-hcm.pdf | 1 | Có (tự luận) | 1-15 (lưới ảnh) | tệp-đúng |  | có lời giải tự luận câu 2 (đề tr.12, bước tr.14) |
| 26 | lop11/de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-kien-an-hai-phong.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-10 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 27 | lop11/de-cuoi-hoc-ki-2-toan-11-nam-2025-2026-truong-thpt-tran-nguyen-han-tp-hcm.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-9 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 28 | lop11/de-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-luong-ngoc-quyen-thai-nguyen.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-16 (lưới ảnh) | tệp-đúng |  | giải tự luận tr.12-16 không có bài SAB đều, trung điểm H, I |
| 29 | lop11/de-cuoi-ki-2-toan-11-nam-2024-2025-truong-thpt-pham-thanh-trung-tien-giang.pdf | 1 | Không | 1-7 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 30 | lop11/de-cuoi-ky-2-toan-11-nam-2024-2025-truong-thpt-que-son-quang-nam.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-15 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 31 | lop11/de-giua-hoc-ky-2-toan-11-nam-2025-2026-truong-thpt-hung-vuong-da-nang.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-13 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 32 | lop11/de-giua-ki-2-toan-11-nam-2025-2026-truong-thpt-so-2-an-nhon-gia-lai.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-19 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 33 | lop11/de-giua-ky-2-toan-11-nam-2025-2026-truong-thpt-vinh-linh-quang-tri.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-15 (lưới ảnh) | tệp-đúng |  | giải tự luận mã 163, 262 (tr.9-15) không có bài bảo tàng |
| 34 | lop11/de-tham-khao-cuoi-ki-2-toan-11-cd-nam-2023-2024-truong-thpt-si-ma-cai-1-lao-cai.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-15 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 35 | lop11/de-cuoi-ky-2-toan-11-nam-2024-2025-truong-chuyen-nguyen-tat-thanh-kon-tum.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-9 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 36 | oxyz/05-de-thi-thu-cuoi-hoc-ki-2-mon-toan-12-nam-hoc-2024-2025-co-dap-an.pdf | 1 | Không | 1-25 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 37 | oxyz/de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-so-gddt-kien-giang.pdf | 1 | Không | 1-6 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 38 | oxyz/de-cuoi-hoc-ky-2-toan-12-nam-2024-2025-truong-thpt-ho-nghinh-quang-nam.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-21 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 39 | oxyz/de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-huong-hoa-quang-tri.pdf | 1 | Không | 1-15 (lưới ảnh) | tệp-đúng |  | không có lời giải từng bước |
| 40 | oxyz/de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngo-gia-tu-phu-yen.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-22 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |
| 41 | oxyz/de-cuoi-ky-2-toan-12-nam-2024-2025-truong-thpt-ngu-hanh-son-da-nang.pdf | 1 | Có nhưng chỉ tự luận, không trùng bài | 1-4 (lưới ảnh) | tệp-đúng |  | phần giải chỉ tự luận, không trùng bài của danh sách |

## 11 bài chép
| # | id | Đáp án | Verdict | Bằng chứng |
|---:|---|---|---|---|
| 1 | thithu-2025-hanoi-tn4 | A (nguồn 0101 chọn D) | đạt | đề tr.1; lời giải tr.9 đúng nguyên văn; by.page 9 |
| 2 | thithu-2025-hanoi-tn8 | C (nguồn chọn B) | đạt | đề tr.2; lời giải tr.9; by.page 9 |
| 3 | thithu-2025-hanoi-tn11 | C (nguồn chọn B) | đạt | đề tr.2; lời giải tr.9 (Câu 5); by.page 9 |
| 4 | thithu-2025-hanoi-tn12 | D (nguồn chọn C) | đạt | đề tr.2; lời giải tr.10 (Câu 10); by.page 10 |
| 5 | thithu-2025-hanoi-ds4 | ĐSĐS | đạt | tr.11: đủ 4 ý, khớp nguồn; by.page 11 |
| 6 | thithu-2025-hanoi-tln2 | 30 | đạt | tr.15: khớp, giữ lỗi gõ "Thep"; by.page 15 |
| 7 | thithu-2025-hanoi-tln1 | 8,42 | đạt | tr.15-16: đủ bước; by.page 15 |
| 8 | lop11-029 | a, b | đạt | tr.8-9 (đề lẻ); nguồn tính d(AA′,B′C′), bằng d(AA′,BC), note đã ghi; by.page 8 |
| 9 | lop11-030 | a, b | đạt | tr.11 (đề chẵn): khớp, giữ "I ∈ BC" in nhầm, note đã ghi; by.page 11 |
| 10 | lop11-027 | a, b | đạt | đề chép lại tr.13, bước giải tr.14: khớp; by.page 14 |
| 11 | thithu-2025-thanhhoa2-p7-phanicau11 | A | đạt | tr.14 (Chọn A, hình), lập luận đầu tr.15: khớp; by.page 14 |

## Tệp vá
- `solutions/fix/REVIEW-SOL5.jsonl`: 1 dòng mức nặng (`nosol` của `lop11-046`), chưa áp. Không có vá nhẹ / vừa nên `source/lop2.jsonl`, `source/thithu2.jsonl` không đổi.
- `solfix/REVIEW-SOL5.jsonl`: 1 dòng, đã áp vào `items/lop11.jsonl`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 53 mục, 2 tệp vá, áp 1 vá đề `lop11-046` | (QC) Tiara |
