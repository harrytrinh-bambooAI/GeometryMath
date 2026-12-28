# REVIEW-SOL2: áp vá lượt 1, rà `by.page` toàn bộ, đối chiếu 4 bài AI (K-GEOSOL10)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## A. Áp vá REVIEW-SOL1
- Lời giải: **13/13** vào `solutions/source/official.jsonl` (12 dòng đổi, `mh25-ds4` nhận 2 vá). Vá `tn26-0101-tln3 /s8` là câu kết bị thiếu nên thêm thành bước `s8`; không đổi `sid` nào.
- Items: **2/2** vào `items/official.jsonl` (`tn23-101-tn16` phương án D. 12; `tn18-101-tn33` đáp án A). Dòng `khong-co-trong-nguon` (`tn21-101-tn42`) không áp. 5 dòng `nosol` không làm (BA Kane).

## B. Rà `by.page` (192 bài)
Quy ước: trang PDF (đếm từ 1) mở lời giải, tức trang có "Lời giải / Chọn / Đáp số" của câu đó; bước nằm tiếp ở trang sau vẫn tính đúng.

| Lô | Bài | Đúng, giữ nguyên | Sửa ở A | Sửa ở B | Chưa rà |
|---|---:|---:|---:|---:|---:|
| official | 130 | 113 | 7 | 10 | 0 |
| thithu | 62 | 56 | 0 | 6 | 0 |
| tổng | 192 | 169 | 7 | 16 | 0 |

**Mức chắc chắn của "đúng":** không phải 169 bài đều xem bằng mắt. Lượt này xem ảnh trang khoảng 44 bài (cộng phần REVIEW-SOL1 đã xem); khoảng 20 bài bị nghi vì bước tràn trang được xác nhận bằng chữ cuối trang; còn lại dựa vào hai phép máy của `solutions/check_pages.py`. Mẫu ngẫu nhiên 8 bài không bị nghi (`random.seed(20261228)`): 8/8 đúng. Mẫu này nhỏ, không loại trừ còn sót.

**Công cụ:** phép 1 chấm trùng chữ theo trang; phép 2 cắt theo "Câu N" rồi tìm dấu lời giải. Phép 1 một mình bỏ sót ca lời giải ngắn có đề ở cuối trang (ví dụ `tn23-101-tn14`, `binhphuoc1-tn8`, `tn22-101-tn34`). Sau khi sửa, script còn in 46 bài NGHI: đã xử lý hết, chúng đúng (lời giải tràn trang, hoặc cùng câu xuất hiện ở nhiều mã đề).

### Bài đã sửa ở B (chi tiết: `solutions/fix/REVIEW-SOL2.jsonl`)
| # | Bài | Lô | Cũ | Mới | Bằng chứng |
|---:|---|---|---:|---:|---|
| 1 | 2023-tn23-101-tn14 | official | 88 | 89 | trang 88 chỉ có đề Câu 25 (mã 104), lời giải ở trang 89 |
| 2 | 2023-tn23-101-tn31 | official | 14 | 15 | trang 14 chỉ có đề Câu 31, phương án và lời giải ở trang 15 |
| 3 | 2022-tn22-101-tn34 | official | 34 | 35 | trang 34 chỉ có đề Câu 29, lời giải ở trang 35 |
| 4 | 2021-tn21-101-tn4 | official | 8 | 7 | "Lời giải" của Câu 4 mở cuối trang 7, bước ở trang 8 |
| 5 | 2021-tn21-101-tn17 | official | 10 | 11 | trang 10 chỉ có Câu 17, "Lời giải" ở đầu trang 11 |
| 6 | 2021-tn21-101-tn22 | official | 11 | 12 | trang 11 chỉ có Câu 22, lời giải ở đầu trang 12 |
| 7 | 2019-tn19-101-tn17 | official | 29 | 30 | trang 29 chỉ có đề Câu 17, hình và lời giải ở trang 30 |
| 8 | 2018-tn18-101-tn29 | official | 22 | 21 | "Lời giải, Chọn B" của Câu 29 mở cuối trang 21, bước ở trang 22 |
| 9 | 2026-tn26-0102-tln2 | official | 27 | 26 | "Lời giải" của Câu 2 mở cuối trang 26, bước ở trang 27 |
| 10 | 2025-tn25-101-ds3 | official | 30 | 29 | "Lời giải" của Câu 3 mở ở trang 29, bước ở trang 30 |
| 11 | 2025-binhphuoc1-tn8 | thithu | 8 | 9 | trang 8 chỉ có đề Câu 8, phương án và lời giải ở trang 9 |
| 12 | 2025-binhphuoc1-ds4 | thithu | 12 | 13 | trang 12 chỉ có đề Câu 4, "Lời giải" ở trang 13 |
| 13 | 2025-binhphuoc1-tln2 | thithu | 13 | 14 | trang 13 chỉ có đề Câu 2, "Lời giải" ở trang 14 |
| 14 | 2025-hungyen-tln6 | thithu | 22 | 21 | "Lời giải, Đáp số" của Câu 22 mở cuối trang 21, bước ở trang 22 |
| 15 | 2025-hue-tn4 | thithu | 12 | 13 | trang 12 chỉ có đề Câu 4, phương án và lời giải ở trang 13 |
| 16 | 2025-hue-tln4 | thithu | 20 | 21 | trang 20 chỉ có đề Câu 4, "Lời giải" ở trang 21 |

Tỉ lệ sai trước khi sửa: official 17/130 = 13,1 %; thithu 6/62 = 9,7 %.

## C. Bốn bài AI đợt b1 (đối chiếu bản in, không giải lại)
| Bài | Kết luận đề | Bản in ghi | Đáp án nguồn (bảng) | Việc còn |
|---|---|---|---|---|
| `haugiang1-ds2` | đề items đúng bản in (tr. 2-3) | d, (P), (Q) `4x−3y+5z−7=0`, `cos = √2/3` như items | mã 0101 (tr. 9): a Đ, b S, **c S, d Đ** | AI (ĐĐSĐ) chỉ lệch nguồn ở ý b (`A(1;−1;0)` thuộc d, bảng ghi Sai). Cần PO / giáo viên soát đáp án nguồn ý b |
| `ninhbinh2-tln3` | đề items đúng bản in (tr. 4) | không có hình, không có điều kiện nào bị gõ thiếu (chỉ lược vài chữ) | mã 101 Phần III câu 3 (tr. 10): **6** | đề không nói hướng bò: chuyện của đề gốc |
| `namdinhhk2-ds4` | đề items đúng bản in (tr. 3) | ý d: "là 3 phút", không có "khoảng / xấp xỉ" | mã 101 (tr. 17-18): Đ Đ S **S** | không |
| `phuyen-p2-phaniicau2` | đề items đúng bản in (tr. 2) | ý c: "cách mặt đất 7m"; `AA'=BB'=4m`; hình vẽ E trên tia Az phía trên A' | mã 0101 (tr. 5): Đ Đ **S** S | mâu thuẫn nằm ở đề gốc; cờ `de-mau-thuan` hợp lý |

Không có vá items nên không tạo `solfix/REVIEW-SOL2.jsonl`.

## Lệnh kiểm (10:20 ngày 28/12)
- `check_input.py`: lỗi 0. `check_pages.py --selftest`: exit 0.
- `check_solutions.py`: ngay sau bước A lỗi 0; lúc đóng thẻ **lỗi 5**, đều là "vừa ghi NOSOL vừa có lời giải": 5 bài BA Kane đã chép vào `source/official2.jsonl`, chờ phiên chính gỡ dòng trong `NOSOL.jsonl`. Kiểm riêng `official.jsonl` + `thithu.jsonl` trên bản sao: 192 dòng, lỗi 0.

## Ngoài phạm vi, chưa làm
- `source/official2.jsonl`, `source/lop.jsonl` (BA đang ghi): chưa rà `by.page`; khi xong cần chạy phép tương tự (`check_pages.py` hiện chỉ đọc `official` và `thithu`).
- Nội dung 62 bài thithu chưa soát.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu: áp vá, rà 192 `by.page`, đối chiếu 4 bài | (QC) Tiara |
