# REVIEW-FIX1 — soát độc lập 20 bài vừa vá đề + 3 bài PO-95 (K-GEOSOL24)

Phiên bản: v1.00 · 2026-12-28
Người soát: (QC) Helen. Chỉ báo, không sửa `items/`, `solutions/`, tệp vá cũ.

## Kết quả
- 20/20 bài đổi đề: đúng bản in 17, nhẹ 3, vừa 0, nặng 0. Tệp vá `solfix/REVIEW-FIX1.jsonl` rỗng (0 dòng).
- Cách đối: xem ảnh trang đề của PDF gốc; bảng khoá in (đúng mã đề / đúng số đề) cho mọi bài có đáp án.

## Bảng 20 bài
"Trang" là trang PDF. "Khoá" là bảng đáp án in mà `answer` đã khớp.

| id | trang đã xem (đề; khoá) | verdict | chỗ lệch / ghi chú |
|---|---|---|---|
| thithu3-101 | 2; 6 | đúng bản in | mã 0001 câu 4 = C |
| thithu3-26 | 12, 13; 16 | đúng bản in | mã 0119 câu 2 = ĐĐĐĐ (khác mã 0102 ở trang 7) |
| thithu3-74 | 3; 9, 10 | đúng bản in | đề lẻ câu 3 = ĐĐSS |
| l11d3-122 | 24, 25; 182, 183 | đúng bản in | bản in đánh ý a, c, d, e; kho đánh a–d. Khoá lấy từ lời giải in = SSSĐ |
| oxd3-6 | 57; 121 | nhẹ | `has_figure`=false, bản in có hình toạ độ (đề đã nêu đủ toạ độ). Đề 12 câu 3 = SĐĐS |
| oxd3-8 | 98; 124 | đúng bản in | đề 20 câu 4 = ĐĐĐĐ; hình in chỉ trang trí |
| oxd3-13 | 3; 5 | đúng bản in | mã 1202 câu 3 = ĐSĐĐ |
| oxd3-19 | 3; 8 | đúng bản in | khoá DSDS; ý a, d nghi nguồn sai (đã ghi ở note), đề gõ đúng in |
| oxd3-28 | 3; 14 | đúng bản in | mã 0101 câu 3 = ĐĐSS |
| oxd3-31 | 2, 3; 9 | đúng bản in | mã 1201 = ĐSĐS |
| oxd3-43 | 6, 7; 9 | đúng bản in | mã B câu 15 = SSĐĐ |
| oxd3-45 | 4; 13 | đúng bản in | mã 1201 = SSSĐ |
| oxd3-51 | 3; 9 | đúng bản in | mã 1111 = SĐĐS |
| oxd3-52 | 3; 9 | đúng bản in | mã 1201 câu 2 = ĐĐSS |
| oxd3-55 | 2, 3; 9–12 | nhẹ | `has_figure`=false, bản in có hình minh hoạ mặt cầu + đường bay (không thêm dữ kiện). Mã 1022 = ĐĐĐĐ |
| oxd3-57 | 6, 7; 9 | đúng bản in | mã 1202 câu 3 = SSĐS; ảnh wifi chỉ trang trí |
| oxd3-64 | 9; nguồn không có khoá (xem 38–41) | đúng bản in | BẢN IN SAI ý b: in "(MNK): 2z−y+z−2=0", đúng phải là 2x−y+z−2=0. `answer`=null đúng |
| oxd3-79 | 15, 16; nguồn không có khoá (xem 31–34) | đúng bản in | `answer`=null đúng |
| oxd3-84 | 13; nguồn không có khoá (xem 31–34) | nhẹ | ý d rút gọn, mất "với độ cao không đổi" (không đổi đáp số vì đề cho sẵn z=9 ở toạ độ cần xét) |
| oxd3-89 | 83, 84; lời giải in | đúng bản in | lời giải nguồn ý b nói về góc ABC, không chấm H(0;3;0); `answer` ghi đúng thực trạng |

- Ngoài verdict: số "Câu n" trong `source_label` lệch số câu in ở nhiều bài (ví dụ thithu3-101 ghi Câu 3, in Câu 4; oxd3-55 ghi Câu 9, in Câu 2; oxd3-89 ghi Câu 29, in Câu 32). Không ảnh hưởng việc giải lại.

## Ba bài PO-95

| id | đề ghi gì | khoá ghi gì | lời giải nguồn ra gì | QC tính ra gì | kết luận + phép kiểm |
|---|---|---|---|---|---|
| oxd5-28 (tr.158) | OA=100, OD=60, B(10;10;8); (OACB): ax+y+cz+d=0; tính a+c+d. Đề gõ đúng in | không có bảng khoá | −10 | −5/4 = −1,25 | Lời giải nguồn SAI. OA×OB=(0;−800;1000) nên y−1,25z=0. Thay B vào y−10z=0 được −70 ≠ 0 |
| thithu-2025-thaibinh-ds1 (tr.2) | mã 0101 Phần II câu 1; ý d: Δ qua M(3;1;9), cắt d, song song (α): (x−1)/2=(y+2)/3=(z−4)/5. Đề gõ đúng in | ĐĐSS (tr.4) | ĐĐSĐ (tr.14) | ĐĐSĐ: ý d ĐÚNG | Lời giải chi tiết đúng, BẢNG KHOÁ SAI ý d. t=1, N(1;−2;4), MN=(−2;−3;−5), MN·n=0, M∉(α) (giá trị −2), M thoả phương trình (1=1=1), M∉d nên Δ duy nhất |
| thithu-2025-thaibinh-tln1 (tr.3) | tứ diện đều cạnh a, cos góc (AB,(BCD)), làm tròn 2 chữ số. Đề gõ đúng in | 0,58 | 0,57 | √3/3 = 0,57735 nên 0,58 | BẢNG KHOÁ đúng, lời giải nguồn làm tròn sai |

- Lệnh kiểm: `python3` + sympy (tích có hướng cho oxd5-28; giải t và thay điểm cho ds1; dựng toạ độ tứ diện cạnh 1 cho tln1).
- Giải thích thêm cho ds1: thứ tự ý trong lời giải tr.14 (pháp tuyến, M, A, d) không trùng mã 0101 mà trùng khoá ĐSĐĐ của mã 0102 tr.4. Đây chỉ là dấu hiệu về nơi tài liệu lời giải lấy đề; kết luận dựa trên phép tính.
- Đề xuất cho PO (không tự áp): theo PO-92, `answer` của ds1 đổi thành ĐĐSĐ, ghi đáp án in ĐĐSS vào note.

## Điều kiện đưa AI giải lại
- ĐỦ (20): oxd3-6, oxd3-8, oxd3-13, oxd3-19, oxd3-28, oxd3-31, oxd3-43, oxd3-45, oxd3-51, oxd3-52, oxd3-55, oxd3-57, oxd3-64, oxd3-79, oxd3-84, oxd3-89, thithu3-101, thithu3-26, thithu3-74, l11d3-122.
- CHƯA ĐỦ: không có.
- Lưu ý khi chấm AI: oxd3-64 ý b theo bản in là Sai do in sai phương trình (PO quyết có vá đề hay không); oxd3-19 ý a, d có thể lệch khoá do nghi nguồn sai.

## Lịch sử
- v1.00 · 2026-12-28 · soát lần đầu 20 bài + 3 bài PO-95 · (QC) Helen
