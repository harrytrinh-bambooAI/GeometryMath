# REVIEW-AI7R · soát kết quả 76 bài không cờ, không hình của đợt b8

Phiên bản: v1.00 · 2026-12-28

- Thẻ: K-GEOSOL49 · (QC) Tiara. Đối tượng: `solutions/ai/b8.jsonl`, danh sách `solutions/worklist/qc-ai-r7-rest.ids.json`.
- Thành phần: 35 đúng/sai, 22 trả lời ngắn, 19 trắc nghiệm.
- Cách làm: giải từ đề trong `items/` và ghi đáp án trước khi mở lời giải AI; so bằng script; đọc lướt các bước.
- Sau khi so, các bài giải tay ở giai đoạn 1 phần lớn được kiểm thêm bằng sympy / số (cột "cách kiểm").

## Kết quả

- Bài: khớp 76/76, lệch 0. Ý: khớp 181/181.
- Verdict: đạt 76, nhẹ 0, vừa 0, nặng 0.
- Bước giải: đọc lướt không thấy phép tính sai, loại phương án bằng lí do sai, kiến thức ngoài chương trình hay câu nội bộ.
- Tệp vá `solutions/fix/REVIEW-AI7R.jsonl`: 0 dòng.

## Lệch

- Không có bài lệch so với AI.
- Một lỗi ghi chép của QC: `oxd3-82` tệp đáp án giai đoạn 1 ghi `SSSĐ`, AI ra `ĐSSĐ`. Giải lại bằng cách thứ hai (toạ độ tứ diện, tổng IA+IB+IC+ID = 0): ý a đúng. Bên sai là QC, do gõ nhầm; không phải lỗi của AI. Bảng dưới ghi đáp án đã sửa.

## Nghi đề gõ lệch

- Không phát hiện đề cụt, thiếu dữ kiện hay dùng điểm chưa định nghĩa trong 76 bài.
- Đã đối bản in: `oxd3-69`, `oxd3-70` (trang 4), `oxd3-76` (trang 10), `l11d7-86` (trang 3): kho gõ đúng bản in ở các chỗ nghi.
- `oxd3-70` ý d: tiền đề không chọn ra một điểm duy nhất ngay trong bản in; kết luận vẫn là Sai.

## Bảng 76 bài

| id | dạng | QC | AI | khớp? | cách kiểm | verdict | ghi chú |
|---|---|---|---|---|---|---|---|
| l11d4-278 | TLN | 36 | 36 | khớp | sympy | đạt |  |
| l11d4-279 | TLN | 20 | 20 | khớp | sympy | đạt |  |
| l11d4-280 | TLN | 22 | 22 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-281 | TLN | 16 | 16 | khớp | sympy | đạt |  |
| l11d4-283 | TN | A | A | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-284 | TN | A | A | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-4 | TN | C | C | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-5 | TN | C | C | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-6 | Đ/S | SĐĐĐ | SĐĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-7 | TLN | 2 | 2 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-8 | TLN | 1/2 | 0,5 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-9 | TLN | 3 | 3 | khớp | lập luận / tính tay | đạt | hiểu "bốn đỉnh" không theo thứ tự ABCD (nếu buộc A'B'C'D' đúng thứ tự thì là 1) |
| l11d4-10 | TLN | 2 | 2 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-67 | Đ/S | ĐSSĐ | ĐSSĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-68 | TN | C | C | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-69 | TN | D | D | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-105 | Đ/S | ĐSĐĐ | ĐSĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-106 | Đ/S | ĐSĐĐ | ĐSĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-107 | TLN | 2 | 2 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-109 | Đ/S | ĐĐSĐ | ĐĐSĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-111 | TLN | 1/2 | 0,5 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-112 | TLN | 3 | 3 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-113 | TLN | 12 | 12 | khớp | lập luận / tính tay | đạt |  |
| l11d4-115 | TLN | 1/2 | 0,5 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-210 | TN | C | C | khớp | lập luận / tính tay | đạt | B mơ hồ (một đáy / cả hai đáy); lời giải AI đã ghi chú |
| l11d4-211 | TN | A | A | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-212 | TN | D | D | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d4-213 | TN | A | A | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d5-67 | TLN | 4 | 4 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d5-68 | TLN | 1 | 1 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-54 | TN | C | C | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-56 | TN | C | C | khớp | lập luận / tính tay | đạt |  |
| l11d7-94 | TN | D | D | khớp | lập luận / tính tay | đạt |  |
| l11d7-64 | Đ/S | SĐĐS | SĐĐS | khớp | lập luận / tính tay | đạt |  |
| l11d7-65 | TLN | 0,29 | 0,29 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-73 | Đ/S | ĐĐSS | ĐĐSS | khớp | sympy | đạt |  |
| l11d7-77 | Đ/S | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt |  |
| l11d7-80 | Đ/S | SĐĐĐ | SĐĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-81 | TLN | 1/2 | 0,5 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-84 | Đ/S | SĐĐĐ | SĐĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-86 | Đ/S | SSĐĐ | SSĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt | đối bản in trang 3: "vuông tại A", "vuông tại D" đúng nguyên văn |
| l11d7-87 | TN | B | B | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| l11d7-89 | Đ/S | ĐSĐĐ | ĐSĐĐ | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| oxd3-49 | Đ/S | ĐSSĐ | ĐSSĐ | khớp | lập luận / tính tay | đạt |  |
| oxd3-63 | Đ/S | ĐĐSS | ĐĐSS | khớp | lập luận / tính tay | đạt |  |
| oxd3-65 | Đ/S | ĐSĐĐ | ĐSĐĐ | khớp | sympy | đạt |  |
| oxd3-66 | Đ/S | ĐĐSĐ | ĐĐSĐ | khớp | sympy | đạt |  |
| oxd3-61 | Đ/S | SSĐS | SSĐS | khớp | sympy | đạt |  |
| oxd3-62 | Đ/S | SSĐĐ | SSĐĐ | khớp | sympy | đạt |  |
| oxd3-88 | Đ/S | ĐSSS | ĐSSS | khớp | sympy | đạt |  |
| oxd3-69 | Đ/S | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt |  |
| oxd3-70 | Đ/S | ĐSSS | ĐSSS | khớp | sympy | đạt | bản in: ý d "tung độ lớn hơn 2" đúng cho cả hai điểm (3 và 15/7); không ảnh hưởng đáp án |
| oxd3-71 | Đ/S | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt |  |
| oxd3-72 | Đ/S | ĐSĐS | ĐSĐS | khớp | sympy | đạt |  |
| oxd3-73 | Đ/S | ĐSĐS | ĐSĐS | khớp | sympy | đạt |  |
| oxd3-74 | Đ/S | ĐĐSS | ĐĐSS | khớp | sympy | đạt |  |
| oxd3-75 | Đ/S | ĐSĐĐ | ĐSĐĐ | khớp | sympy | đạt |  |
| oxd3-76 | Đ/S | SĐSĐ | SĐSĐ | khớp | sympy | đạt | ý c √321/321 đúng như bản in |
| oxd3-78 | Đ/S | SSĐĐ | SSĐĐ | khớp | lập luận / tính tay | đạt |  |
| oxd3-79 | Đ/S | ĐĐĐĐ | ĐĐĐĐ | khớp | sympy | đạt |  |
| oxd3-80 | Đ/S | ĐĐĐS | ĐĐĐS | khớp | sympy | đạt |  |
| oxd3-81 | Đ/S | ĐĐĐĐ | ĐĐĐĐ | khớp | sympy | đạt |  |
| oxd3-82 | Đ/S | ĐSSĐ | ĐSSĐ | khớp | sympy | đạt | QC ghi tệp giai đoạn 1 nhầm ý a thành S (nháp tính a = Đ); giải lại: I là trọng tâm tứ diện nên a Đ |
| oxd3-83 | Đ/S | ĐĐSS | ĐĐSS | khớp | lập luận / tính tay | đạt |  |
| oxd3-85 | Đ/S | SĐSS | SĐSS | khớp | lập luận, rồi sympy kiểm lại | đạt | ý d: hai điểm O và (4/3;4/3;4/3) |
| oxd3-86 | Đ/S | ĐSĐS | ĐSĐS | khớp | lập luận / tính tay | đạt |  |
| oxd5-0 | TLN | 71 | 71 | khớp | lập luận, rồi sympy kiểm lại | đạt | lấy góc giữa hai mặt phẳng (≤ 90°); góc nhị diện mặt kề là 109° |
| oxd5-6 | TLN | 45 | 45 | khớp | lập luận / tính tay | đạt |  |
| oxd5-7 | TLN | 90 | 90 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| oxd5-19 | TLN | 11,7 | 11,7 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| oxd5-23 | TLN | 60 | 60 | khớp | lập luận, rồi sympy kiểm lại | đạt |  |
| oxd5-94 | TN | B | B | khớp | lập luận / tính tay | đạt |  |
| oxd5-70 | TN | A | A | khớp | lập luận / tính tay | đạt |  |
| oxd5-73 | TN | A | A | khớp | lập luận / tính tay | đạt |  |
| oxd5-75 | TN | A | A | khớp | lập luận / tính tay | đạt |  |
| oxd5-77 | TN | A | A | khớp | lập luận, rồi sympy kiểm lại | đạt |  |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu: 76 bài | (QC) Tiara |
