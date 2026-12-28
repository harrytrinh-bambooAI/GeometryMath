# REVIEW-AI6R — tự giải độc lập 51 bài trắc nghiệm / đúng-sai / trả lời ngắn còn lại của đợt b7 (K-GEOSOL46)
Phiên bản: v1.00 · 2026-12-28

(QC) Tiara. Phạm vi: 51 bài trong `solutions/worklist/qc-ai-r6-rest.ids.json`, lời giải `solutions/ai/b7.jsonl`. Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.

## Tóm tắt
- Đã kiểm 51/51 bài (35 trắc nghiệm, 15 đúng/sai, 1 trả lời ngắn). Đáp án QC ghi ra tệp trước khi mở lời giải AI.
- Kết quả: khớp 51/51, lệch 0/51 (tính theo đáp án đơn vị: 96/96 = 35 trắc nghiệm + 15 × 4 ý + 1 trả lời ngắn).
- Verdict: đạt 51 · nhẹ 0 · vừa 0 · nặng 0. Tệp vá `solutions/fix/REVIEW-AI6R.jsonl` rỗng (0 dòng).
- Đọc lướt bước AI ở cả 51 bài: không thấy phép tính sai, loại phương án bằng lí do sai, kiến thức lớp 12 hay chuyện nội bộ trong phần trình bày.

## Cách kiểm
- Bài có số đo, khoảng cách, thể tích, quan hệ hình học: toạ độ hoá, python + sympy (cạnh a = 1 hoặc số cụ thể; bài vị trí tương đối dùng một cấu hình xiên cụ thể).
- Một phần bài được tính tay trước rồi chạy máy kiểm lại; bài định nghĩa (`l11d3-46`) dùng lập luận và phản ví dụ số.
- Với các ý định tính (ví dụ phép chiếu giữ thứ tự ba điểm, tam giác ABC nhọn), máy chỉ kiểm cấu hình cụ thể, phần tổng quát dựa trên lập luận.

## Bảng 51 bài
| # | id | dạng | QC tự giải ra | AI ra | khớp? | cách kiểm | verdict | ghi chú |
|---|---|---|---|---|---|---|---|---|
| 1 | `lop11c7-htt-p8-c13` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 2 | `lop11c7-htt-p8-c16` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 3 | `lop11c7-htt-p8-c17` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 4 | `l11d3-1` | đúng/sai | ĐSSĐ | ĐSSĐ | khớp | sympy | đạt | — |
| 5 | `l11d3-22` | đúng/sai | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt | — |
| 6 | `l11d3-25` | đúng/sai | ĐĐSS | ĐĐSS | khớp | sympy | đạt | ý d: nghi bản in gõ lệch (xem mục dưới) |
| 7 | `l11d3-26` | đúng/sai | ĐĐĐĐ | ĐĐĐĐ | khớp | sympy | đạt | — |
| 8 | `l11d3-27` | đúng/sai | ĐSĐĐ | ĐSĐĐ | khớp | sympy | đạt | — |
| 9 | `l11d3-46` | đúng/sai | SĐĐĐ | SĐĐĐ | khớp | lập luận + phản ví dụ số | đạt | — |
| 10 | `l11d3-65` | đúng/sai | SĐĐS | SĐĐS | khớp | sympy | đạt | — |
| 11 | `l11d3-73` | đúng/sai | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt | — |
| 12 | `l11d3-92` | đúng/sai | ĐĐSĐ | ĐĐSĐ | khớp | sympy | đạt | — |
| 13 | `l11d3-131` | đúng/sai | ĐĐSĐ | ĐĐSĐ | khớp | sympy | đạt | — |
| 14 | `l11d3-133` | đúng/sai | ĐĐSĐ | ĐĐSĐ | khớp | sympy | đạt | — |
| 15 | `l11d3-140` | đúng/sai | SĐSĐ | SĐSĐ | khớp | sympy | đạt | — |
| 16 | `l11d3-130` | đúng/sai | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt | — |
| 17 | `l11d3-142` | đúng/sai | ĐĐĐĐ | ĐĐĐĐ | khớp | sympy | đạt | — |
| 18 | `l11d3-50` | đúng/sai | SSSĐ | SSSĐ | khớp | sympy | đạt | — |
| 19 | `l11d4-0` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 20 | `l11d4-2` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 21 | `l11d4-30` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 22 | `l11d4-32` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 23 | `l11d4-39` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 24 | `l11d4-42` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 25 | `l11d4-46` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 26 | `l11d4-49` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 27 | `l11d4-50` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 28 | `l11d4-51` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 29 | `l11d4-53` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 30 | `l11d4-55` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 31 | `l11d4-64` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 32 | `l11d4-141` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 33 | `l11d4-142` | trắc nghiệm | D | D | khớp | lập luận + sympy | đạt | — |
| 34 | `l11d4-143` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 35 | `l11d4-146` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 36 | `l11d4-147` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 37 | `l11d4-148` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 38 | `l11d4-151` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 39 | `l11d4-152` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 40 | `l11d4-155` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 41 | `l11d4-158` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 42 | `l11d4-159` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 43 | `l11d4-160` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 44 | `l11d4-165` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 45 | `l11d4-166` | trắc nghiệm | D | D | khớp | sympy | đạt | — |
| 46 | `l11d4-190` | trắc nghiệm | A | A | khớp | sympy | đạt | — |
| 47 | `l11d4-191` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 48 | `l11d4-222` | trắc nghiệm | C | C | khớp | sympy | đạt | — |
| 49 | `l11d4-223` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 50 | `l11d4-276` | trắc nghiệm | B | B | khớp | sympy | đạt | — |
| 51 | `l11d4-277` | trả lời ngắn | 20 | 20 | khớp | sympy | đạt | — |

## Bài lệch
Không có.

## Nghi đề gõ lệch
- `l11d3-25` ý d: kho ghi "giao tuyến của (AB'C') và (A'BC')". Đã đối trang PDF 37 (`input-raw/lop11/bai-tap-bo-tro-mon-toan-11-chuong-quan-he-song-song-trong-khong-gian.pdf`): bản in đúng là (A'BC'), nên kho gõ KHỚP bản in. Nguyên văn: "Giao tuyến của (AB'C') và (A'BC') là đường thẳng đi qua giao điểm của hai đường thẳng AI′, A′I."
  - Theo chữ in: giao tuyến là C'K (K = AB' ∩ A'B), không qua AI' ∩ A'I, ý d SAI. AI giải đúng theo chữ in.
  - Khả năng cao tác giả định viết (A'BC): khi đó giao tuyến qua K song song BC và đi qua AI' ∩ A'I, ý d ĐÚNG.
  - Đề xuất cho phiên chính: giữ đáp án theo bản in, thêm ghi chú "nghi bản in gõ lệch" vào bài (QC không sửa).

## Độ phủ cả đợt b7
120 bài: 119 bài đã có QC tự giải hoặc tính lại độc lập (38 bài REVIEW-AI6H + 30 bài REVIEW-AI6M + 51 bài lượt này); bài còn lại `l11d3-49` không nằm trong ba danh sách, đã được đối với bảng khoá in ở REVIEW-KEY1 (khớp AI). Như vậy 120/120 bài đã có kiểm kết quả độc lập; không lượt nào thấy kết quả AI sai.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu: 51/51 bài, khớp 51, tệp vá rỗng | (QC) Tiara |
