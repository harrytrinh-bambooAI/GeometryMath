# REVIEW-AI8R · soát kết quả 39 bài không có đáp án đề của đợt b9

Phiên bản: v1.00 · 2026-12-28

- Thẻ: K-GEOSOL51 · (QC) Tiara. Đối tượng: `solutions/ai/b9.jsonl`, danh sách `solutions/worklist/qc-ai-r8-rest.ids.json`.
- Thành phần: 31 trắc nghiệm, 5 trả lời ngắn, 3 đúng/sai.
- Cách làm: giai đoạn 1 giải cả 39 bài bằng script sympy từ đề trong `items/`, lưu đáp án trước khi mở lời giải AI; giai đoạn 2 so bằng script và đọc lướt các bước.
- Câu lí thuyết / nhận dạng được kiểm trên mô hình toạ độ với kích thước cụ thể: đủ để đối chiếu đáp án, không phải chứng minh tổng quát.

## Kết quả

- Bài: khớp 39/39, lệch 0. Ý: khớp 48/48.
- Verdict: đạt 39, nhẹ 0, vừa 0, nặng 0.
- Bước giải: đọc lướt không thấy phép tính sai, loại phương án bằng lí do sai, kiến thức ngoài chương trình hay câu nội bộ.
- Tệp vá `solutions/fix/REVIEW-AI8R.jsonl`: 0 dòng.

## Lệch

- Không có bài lệch.

## Nghi đề gõ lệch

- Không phát hiện: không bài nào thiếu dữ kiện, phương án trùng nhau hay không có phương án đúng.
- Chỉ đối bản in trang 3 đề chuyên KHTN lần 2 (`thithu3-49`, `thithu3-49b`): kho gõ đúng bản in. Các bài khác không mở bản in vì đáp án tự giải khớp AI và khớp phương án; lỗi gõ mà vẫn ra một đáp án hợp lí thì cách kiểm này không bắt được.

## Bảng 39 bài

| id | dạng | QC | AI | khớp? | cách kiểm (giai đoạn 1) | verdict | ghi chú |
|---|---|---|---|---|---|---|---|
| thithu-2025-pbcht-tn2 | TN | C | C | khớp | sympy | đạt |  |
| thithu-2025-pbcht-tn3 | TN | D | D | khớp | sympy | đạt |  |
| thithu-2025-pbcht-tn4 | TN | B | B | khớp | sympy | đạt |  |
| thithu-2025-pbcht-tn6 | TN | C | C | khớp | sympy | đạt |  |
| thithu3-0 | TN | A | A | khớp | sympy | đạt |  |
| thithu3-1 | TN | B | B | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-2 | TN | C | C | khớp | sympy | đạt |  |
| thithu3-4 | TLN | 8 | 8 | khớp | sympy | đạt |  |
| thithu3-43 | TN | C | C | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-45 | TN | A | A | khớp | sympy | đạt |  |
| thithu3-46 | TLN | 1.15 | 1,15 | khớp | sympy | đạt | 2√3/3 ≈ 1,15 |
| thithu3-47 | TN | D | D | khớp | sympy | đạt |  |
| thithu3-47b | TN | B | B | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-48 | TN | A | A | khớp | sympy | đạt |  |
| thithu3-49 | Đ/S | SĐĐS | SĐĐS | khớp | sympy | đạt | ý d: a+b+c = −10/3; đề khớp bản in (trang 3) |
| thithu3-49b | TLN | 3/2 | 1,5 | khớp | sympy | đạt | 3/2; đề khớp bản in (trang 3) |
| thithu3-50 | TN | B | B | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-51 | TN | D | D | khớp | sympy | đạt |  |
| thithu3-52 | TN | B | B | khớp | sympy | đạt |  |
| thithu3-53 | TN | A | A | khớp | sympy | đạt |  |
| thithu3-54 | TLN | 0.43 | 0,43 | khớp | sympy | đạt | √22/11 ≈ 0,43 |
| thithu3-56 | TN | D | D | khớp | sympy | đạt |  |
| thithu3-57 | TN | C | C | khớp | sympy | đạt |  |
| thithu3-58 | TN | B | B | khớp | sympy | đạt |  |
| thithu3-59 | Đ/S | ĐSĐĐ | ĐSĐĐ | khớp | sympy | đạt |  |
| thithu3-61 | TLN | 1/5 | 0,2 | khớp | sympy | đạt | 1/5 |
| thithu3-65 | TN | B | B | khớp | sympy | đạt |  |
| thithu3-66 | TN | C | C | khớp | sympy | đạt |  |
| thithu3-67 | TN | A | A | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-69 | Đ/S | SĐĐĐ | SĐĐĐ | khớp | sympy | đạt | ý a: góc nhị diện là 120° |
| thithu3-70 | TN | C | C | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-71 | TN | A | A | khớp | sympy | đạt |  |
| thithu3-72 | TN | B | B | khớp | sympy | đạt |  |
| thithu3-73 | TN | B | B | khớp | lập luận (công thức), tính bằng sympy | đạt |  |
| thithu3-79 | TN | A | A | khớp | lập luận (công thức), tính bằng sympy | đạt |  |
| thithu3-80 | TN | D | D | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-scan-yen-bai-p2c8 | TN | A | A | khớp | sympy, mô hình toạ độ kích thước cụ thể | đạt |  |
| thithu3-scan-yen-bai-p2c10 | TN | A | A | khớp | sympy | đạt |  |
| thithu3-scan-yen-bai-p2c11 | TN | C | C | khớp | sympy | đạt |  |

## Lịch sử

- v1.00 · 2026-12-28 · (QC) Tiara · bản đầu.
