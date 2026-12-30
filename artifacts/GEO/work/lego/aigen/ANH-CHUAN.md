# Đáp án chuẩn cho phép đo đọc ảnh đề
Phiên bản: v1.01 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL300 · máy đọc: `so_anh.py`

## Tệp
`CHUAN-ANH*.jsonl` (trừ `CHUAN-ANH-DAPSO.jsonl`, là đáp số của phép đo đi hết luồng, khuôn CHUAN-T7), mỗi dòng một dữ kiện: `{"ma", "loai", "doi_tuong", "gia_tri", "can"}`.
- `ma`: mã bài, không có đuôi. Ảnh làm xấu mang mã `<mã>__<kiểu><mức>` (ví dụ `x1__che2`) dùng chung dòng chuẩn của `<mã>`.
- `can`: `bat-buoc` (thiếu thì không ra đúng đáp số) hoặc `phu`.
- QC ghi từ ảnh RÕ, trước khi chạy model. Đã ghi hình thì ghi HẾT mọi tên điểm, nét đứt, dấu, số, toạ độ, trục trên hình: model nêu thêm gì ngoài danh sách bị tính là bịa.

## Các loại (ví dụ tự đặt)
| loai | doi_tuong | gia_tri | Máy so |
|---|---|---|---|
| `de` | | nguyên văn chữ đề, xuống dòng bằng `\n` | số, toạ độ, tên điểm, ký hiệu; lời văn lệch thì người đọc |
| `khoi` | | `hình chóp tam giác` | chữ khác thì người đọc |
| `diem` | `M` | | đúng tên |
| `net-dut` | `MP` | | đúng đoạn, không kể chiều |
| `vuong-goc` | `SMN` (đỉnh đứng giữa) | | đúng đỉnh và hai điểm; cùng đỉnh khác điểm thì người đọc |
| `bang-nhau` | `MK KN` | | đúng nhóm; lệch một phần thì người đọc |
| `song-song` | `MN PQ` | | như trên |
| `so-do` | `MN` hoặc `góc SMN` | `5` | đúng đối tượng và số |
| `toa-do` | `M` | `(1;0;2)` | đúng từng thành phần |
| `truc` | `Ox` | `qua M` | có trục; hướng viết khác chữ thì người đọc |
| `vi-tri` | | `K nằm giữa M và N` | luôn người đọc |
| `khong-co-hinh` | | | model nêu dữ kiện hình nào cũng là bịa |
| `che-mat` | `chu` hoặc `hinh` | chữ hay dữ kiện nằm dưới ô che | `ma` ghi đủ đuôi; máy xem chỗ đó có được báo không |

- Ảnh chỉ có hình (không kèm chữ đề) thì không có dòng `de`.
- Mã không có dòng hình nào (và không có `khong-co-hinh`) thì máy không chấm hình của mã ấy.
- `che-mat` chỉ cần cho ảnh kiểu `che` (ô che ở `XAU.jsonl`). Không có dòng này thì máy chỉ biết model có báo gì hay không; báo đúng vùng không là người đọc quyết.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-30 | Tách tệp đáp số `CHUAN-ANH-DAPSO.jsonl` | (Tech Lead) Ben |
| v1.00 | 2026-12-30 | Bản đầu | (Tech Lead) Ben |
