# Input đề thật đợt 6 (K-GEODATA11) · lô cd6 (tự luận nhiều ý)
Phiên bản: v1.01 · 2026-12-26

## Kết quả
- `items/cd6.jsonl`: **167** bài tự luận hình không gian lớp 11. 167 / 167 có từ 2 ý (`parts`, tổng 424 ý), 167 / 167 có lời giải và đáp án chép từ nguồn.
- **Chưa đạt chỉ tiêu 180 bài mới (thiếu 13).** Không độn bài một ý.
- Toàn kho sau lô (đo lúc bàn giao, gồm lô của người khác): 3.057 mục, không trùng **3.021** (mốc 3.000 đã qua). `check_input.py`: lỗi 0. `check_tags.py`: lỗi 0.
- `manifest/cd6.csv`: url và sha256 chép từ manifest các lô trước. Không tải thêm gì.

## Theo nguồn
| Mục | Tệp (trong `input-raw/`) |
|---:|---|
| 36 | `lop11/tai-lieu-quan-he-vuong-goc-trong-khong-gian-toan-11-ctst.pdf` |
| 33 | `lop11/tai-lieu-quan-he-song-song-trong-khong-gian-toan-11-ctst.pdf` |
| 23 | `lop11/bai-giang-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf` |
| 21 | `lop11/bai-giang-quan-he-song-song-trong-khong-gian-toan-11-knttvcs.pdf` |
| 19 | `lop11/quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf` |
| 18 | `lop11/bai-giang-quan-he-vuong-goc-trong-khong-gian-toan-11-ctst.pdf` |
| 9 | `lop11/duong-thang-va-mat-phang-quan-he-song-song-trong-khong-gian-toan-11-ctst.pdf` |
| 8 | `lop11/chuyen-de-quan-he-song-song-trong-khong-gian-toan-11-knttvcs.pdf` |

## Bỏ trùng
- Bỏ bài giống kho hoặc giống nhau trong lô: độ giống cụm 6 ký tự của đề + các ý trên 0,6, cộng danh sách 31 bài (phần lớn giống 0,43–0,6) đã soát tay là cùng một bài viết khác câu chữ.
- Sách giáo trình trùng nhau nhiều (cùng ví dụ ở ba bộ sách và ở các lô lop11*), đây là lý do thiếu 13 bài.

## Cách làm và giới hạn
- Lời giải (từ v1.01): chép lại nguyên văn từ ảnh trang nguồn, đủ mọi ý và mọi bước; `answer` do người gõ tóm tắt từ lời giải. Bản v1.00 có rút gọn nên đã thay.
- **Đáp án và lời giải chưa được kiểm tính.** Chỗ nguồn viết sai hoặc lệch được giữ và ghi `(nguồn viết …)` trong lời giải.
- `page` là số trang của tệp PDF, không phải số in trên trang.
- Chưa cắt ảnh hình; cờ `has_figure` không đáng tin cho lô này.
- Người gắn thứ hai (`read/`) chưa chạy cho lô này.

## Tự soát
- Đối chiếu với ảnh trang nguồn hơn 20 bài lấy ngẫu nhiên (`random.seed` 26, 27, 28); trong mẫu còn lại ở lô có 19 bài của hai lượt đầu và 6 bài gõ sau.
- Ba mục máy báo lệch trang (`cd6-cd174-56`, `cd6-cd66-224`, `cd6-cd115-231`) đã soát ảnh: `page` đúng (trang 174, 66, 115); máy báo do chữ lặp. Không sửa.
- Người soát cũng là người gõ, chưa phải soát độc lập.

## Chép lại nguyên văn (K-GEODATA16, 2026-12-26)

- cd6: 164 / 167 lời giải đã thay (các mục còn lại trùng từng ký tự với bản cũ). `cuoikyd5`: 1 mục (`ck5-v14`, bản cũ viết lại vài câu). `thithu4`: 0 mục.
- `thithu4`: nguồn nhắc lại mệnh đề in nghiêng trước mỗi ý lời giải; bản gõ không chép phần nhắc lại này (đã có trong `parts`).
- `thithu4`, `cuoikyd5`: soát bằng máy toàn lô (cụm từ tiếng Việt so lớp chữ PDF) và soát mắt một phần mục; chưa soát mắt toàn bộ. Công thức bị bỏ bớt trong `$…$` máy không bắt được.
- Tự soát cd6: 30 mục ngẫu nhiên (`random.seed(1612)`), đủ bước; mã: `cd6-cd173-55`, `cd6-ss70-157`, `cd6-ct43-60`, `cd6-cdss290-195`, `cd6-ss49-144`, `cd6-ct100-8`, `cd6-kn112-19`, `cd6-tl97-107`, `cd6-bgss138-183`, `cd6-cd172-53`, `cd6-cd119-232`, `cd6-kn31-13`, `cd6-bgss83-174`, `cd6-kn245-40`, `cd6-dt59-246`, `cd6-cd172-54`, `cd6-ct251-71`, `cd6-ct86-3`, `cd6-ss50-148`, `cd6-tl55-75`, `cd6-ss28-139`, `cd6-bgss83-175`, `cd6-tl94-81`, `cd6-cdss291-198`, `cd6-bgss139-184`, `cd6-ss50-147`, `cd6-tl97-104`, `cd6-dt27-267`, `cd6-kn139-28`, `cd6-kn33-22`.
- Chỗ nguồn in sai: giữ nguyên, ghi `note` "nguồn in sai: …".

Mã cd6 đã thay lời giải (bỏ tiền tố `cd6-`): ct85-1, ct85-2, ct86-3, ct87-5, ct100-7, ct100-8, ct116-9, ct116-10, ct115-11, kn31-13, kn61-15, kn76-17, kn111-18, kn112-19, kn122-21, kn33-22, kn33-23, kn139-28, kn121-30, kn123-31, kn126-32, kn170-35, kn181-36, kn182-38, kn183-39, kn245-40, kn246-41, kn247-42, kn38-44, kn77-45, kn244-46, cd78-48, cd215-49, cd216-50, cd133-51, cd172-53, cd172-54, cd173-55, cd174-56, cd79-57, ct43-59, ct43-60, ct200-61, ct201-62, ct131-64, ct132-65, ct45-66, ct247-70, ct251-71, tl30-74, tl55-75, tl90-79, tl92-80, tl94-81, tl122-82, tl123-83, tl123-84, tl126-85, tl127-86, tl131-87, tl132-88, tl83-89, tl87-91, tl139-92, tl139-94, tl5-95, tl5-97, tl6-98, tl6-99, tl32-100, tl33-101, tl33-102, tl33-103, tl97-104, tl97-105, tl97-106, tl97-107, tl97-108, tl6-109, tl34-111, tl34-112, tl161-114, tl161-115, tl161-116, tl162-117, ss3-118, ss4-119, ss6-120, ss7-121, ss9-122, ss10-123, ss45-124, ss46-125, ss47-126, ss102-128, ss110-129, ss111-130, ss111-131, ss111-132, ss111-133, ss112-134, ss112-135, ss28-138, ss28-139, ss29-140, ss29-141, ss29-142, ss49-143, ss49-144, ss50-146, ss50-147, ss50-148, ss103-151, ss103-152, ss104-153, ss104-154, ss70-157, bgss18-167, bgss23-168, bgss55-171, bgss56-172, bgss57-173, bgss83-174, bgss83-175, bgss102-176, bgss102-177, bgss136-180, bgss137-181, bgss138-182, bgss138-183, bgss139-184, bgss166-186, bgss168-188, cdss288-192, cdss290-193, cdss290-195, cdss291-198, cdss307-201, cdss292-203, cdss21-207, bgss59-208, cdss299-209, bgss11-212, bgss52-213, bgss52-214, bgss53-215, cd37-220, cd38-221, cd66-224, cd115-231, cd119-232, cd153-239, dt59-246, dt60-247, dt85-251, dt107-255, cd59-259, dt24-264, dt25-265, dt25-266, dt27-267, dt173-276, cd244-277, cd246-278.

## Lịch sử
- v1.01 · 2026-12-26 · (BA) Celine · K-GEODATA16: chép lại nguyên văn lời giải cd6; sửa `ck5-v14`; soát 3 mục lệch trang.
- v1.00 · 2026-12-26 · (BA) Celine · bản đầu (kèm `check_input.py` v1.07 nhận lô cd6).
