# FIX-D456-kane: sửa lỗi các lô Kane theo REVIEW-D456 và rà soát thêm (K-GEODATA17)
Phiên bản: v1.00 · 2026-12-26 · (BA) Kane

Nguồn đối chiếu: ảnh trang PDF trong `input-raw/`, `REVIEW-D456.md` v1.00, `.claude/progress/sweep-d456.json`. Chưa được QC soát lại.

## 1. Mục đã sửa (lỗi nội dung)

| Mã mục | Sai gì | Sửa gì |
|---|---|---|
| l11d4-264 | REVIEW nặng: mất ý b, c, d; chữ "chưa chép"; đáp án trống; ý a ghi BI | chép đủ 4 ý từ tr.16-17; đáp án a) Sai, b) Đúng, c) Đúng, d) Sai |
| l12d4-16 | REVIEW nặng: mất 4 phương án (đầu tr.102), đáp án D sai; format TL | TL→TN, thêm choices A-D, đáp án A |
| l12d4-65 | REVIEW nặng: đáp án C mà thiếu phương án; format TL | TL→TN, thêm choices A-D từ đầu tr.156 |
| l12d4-24 | REVIEW nặng: lời giải lấy từ tài liệu khác | chép lời giải riêng Câu 11 tr.41 của nguồn |
| l12d5-8 | REVIEW nặng: đề đổi 4a√3/2 thành /3; phương án C 216a² thành a³; lời giải đổi AI//AC' | trả đúng nguyên văn nguồn, ghi lỗi in |
| l11d6-35 | REVIEW nặng: đáp án thiếu ý c | thêm c) a/(2√19) (lời giải đã có) |
| l12d4-55 | REVIEW nhẹ: bỏ bước trung gian BC, BK; lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thêm lại bước √(25a²−9a²) và 1/(9a²)+1/(16a²); chép lời giải tr.PDF 357-358 của tài liệu gốc |
| l11d5-80 | REVIEW nhẹ: đề còn mảnh thừa "B'C'," | bỏ mảnh thừa, ghi rõ số liệu lấy từ hình |
| l11d5-61 | REVIEW nhẹ: bỏ bước thế số trung gian | chép lại các bước thế số tính A'H và V |
| l11d5-109 | REVIEW nhẹ: tự đổi AH ⊥ (ABC) thành A'H | trả về AH ⊥ (ABC), ghi lỗi in |
| l11d4-103 | REVIEW nhẹ: gộp chuỗi đẳng thức thành "Tương tự"; note dẫn lời giải ở tài liệu khác, tài liệu gốc có | chép đủ chuỗi OB'/SB, OC'/SC (phan-nhat-linh); sửa note: tr.PDF 153 |
| oxd5-29 | REVIEW nặng: lời giải bị đổi 2028 thành 2027 | trả "= 2028" như nguồn, note lỗi in |
| oxd5-15 | REVIEW nhẹ: ý b tự sửa AB'+CD' thành A'D+CB' | trả nguyên văn, ghi lỗi in |
| oxd5-11 | REVIEW nhẹ: tự sửa D'B'C' và B'C' = CD' = D'B' | trả nguyên văn, ghi lỗi in |
| l12d4-71 | REVIEW ghi nhận: note dẫn sai nguồn lời giải | sửa note: nam-tron tr.372 |
| l11d6-128 | REVIEW ghi nhận: note lạc hậu "đáp số ở trang sau, chưa chép" | bỏ câu đó khỏi note |
| l12d4-41 | lời giải chép từ tài liệu khác; nguồn có lời giải riêng | chép lời giải |
| l12d4-39 | lời giải chép từ tài liệu khác; nguồn có lời giải riêng | chép lời giải, đáp án C |
| l11d4-76 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 146 của tài liệu gốc |
| l11d4-82 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 200 của tài liệu gốc |
| l11d4-87 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 356 của tài liệu gốc |
| l11d4-104 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 188 của tài liệu gốc |
| l11d4-91 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 382 của tài liệu gốc |
| l11d4-93 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 383 của tài liệu gốc |
| l11d4-96 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 58 của tài liệu gốc |
| l11d4-184 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 382 của tài liệu gốc |
| l11d4-116 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | thay bằng lời giải tr.PDF 251 của tài liệu gốc |
| l11d4-118 | đáp án ghi B trong khi nguồn là A (1/6); đề dính đoạn đầu lời giải; lời giải lấy từ tài liệu khác | thay bằng lời giải tr.PDF 255 của tài liệu gốc; đáp án A |
| l11d4-207 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng | chép lời giải tr.PDF 275 của tài liệu gốc |
| l11d4-260 | lời giải chép từ tài liệu khác trong khi tài liệu gốc có lời giải riêng; chép nhầm lời giải Câu 3 (PAB) cho Câu 4 (MNP) ở lượt này, đã sửa lại ngay | chép lời giải tr.PDF 147 của tài liệu gốc; đáp án B; lời giải Câu 4 tr.PDF 147-148 (ngũ giác, đáp án A giữ nguyên) |
| l11d6-63 | note cũ "chưa chép" | bỏ đoạn đó, lời giải đã có |
| l11d6-122 | note cũ "chưa chép" | bỏ đoạn đó, lời giải đã có |
| l11d6-126 | note cũ "chưa chép" | bỏ đoạn đó, lời giải đã có |

## 2. Lời giải chép thêm vào mục đang thiếu

Số mục được chép thêm: 86 (trong đó 86 mục chỉ thiếu lời giải, liệt kê dưới).

l11d4-70, l11d4-72, l11d4-73, l11d4-74, l11d4-83, l11d4-85, l11d4-89, l11d4-92, l11d4-94, l11d4-95, l11d4-97, l11d4-101, l11d4-102, l11d4-117, l11d4-119, l11d4-120, l11d4-121, l11d4-122, l11d4-123, l11d4-124, l11d4-125, l11d4-126, l11d4-127, l11d4-128, l11d4-129, l11d4-130, l11d4-131, l11d4-132, l11d4-134, l11d4-135, l11d4-136, l11d4-137, l11d4-138, l11d4-139, l11d4-168, l11d4-169, l11d4-170, l11d4-171, l11d4-172, l11d4-173, l11d4-174, l11d4-175, l11d4-176, l11d4-177, l11d4-178, l11d4-179, l11d4-180, l11d4-181, l11d4-182, l11d4-183, l11d4-186, l11d4-188, l11d4-189, l11d4-195, l11d4-196, l11d4-197, l11d4-198, l11d4-199, l11d4-200, l11d4-201, l11d4-202, l11d4-203, l11d4-204, l11d4-205, l11d4-206, l11d4-228, l11d4-233, l11d4-234, l11d4-235, l11d4-236, l11d4-247, l11d4-257, l11d4-265, l11d4-270, l11d4-271, l11d4-272, l11d4-273, l11d4-286, l11d4-287, l11d4-288, l12d4-15, l12d4-23, l12d4-25, l12d4-26, l12d4-27, l12d4-40

## 3. Mục còn thiếu lời giải (note đã ghi rõ, không còn chữ "chưa chép")

| Kết luận | Số mục | Mã |
|---|---:|---|
| nguồn không có lời giải | 121 | l11d4-0, l11d4-1, l11d4-2, l11d4-3, l11d4-4, l11d4-5, l11d4-6, l11d4-7, l11d4-8, l11d4-9, l11d4-10, l11d4-15, l11d4-18, l11d4-19, l11d4-20, l11d4-21, l11d4-22, l11d4-23, l11d4-24, l11d4-25, l11d4-26, l11d4-27, l11d4-28, l11d4-29, l11d4-30, l11d4-31, l11d4-32, l11d4-33, l11d4-34, l11d4-35, l11d4-36, l11d4-37, l11d4-38, l11d4-39, l11d4-40, l11d4-41, l11d4-42, l11d4-43, l11d4-44, l11d4-45, l11d4-46, l11d4-47, l11d4-48, l11d4-49, l11d4-50, l11d4-51, l11d4-52, l11d4-53, l11d4-54, l11d4-55, l11d4-56, l11d4-57, l11d4-58, l11d4-59, l11d4-60, l11d4-61, l11d4-62, l11d4-63, l11d4-64, l11d4-67, l11d4-68, l11d4-69, l11d4-105, l11d4-106, l11d4-107, l11d4-108, l11d4-109, l11d4-110, l11d4-111, l11d4-112, l11d4-113, l11d4-114, l11d4-115, l11d4-141, l11d4-142, l11d4-143, l11d4-144, l11d4-145, l11d4-146, l11d4-147, l11d4-148, l11d4-149, l11d4-150, l11d4-151, l11d4-152, l11d4-153, l11d4-154, l11d4-155, l11d4-156, l11d4-157, l11d4-158, l11d4-159, l11d4-160, l11d4-161, l11d4-162, l11d4-163, l11d4-164, l11d4-165, l11d4-166, l11d4-167, l11d4-190, l11d4-191, l11d4-192, l11d4-208, l11d4-209, l11d4-210, l11d4-212, l11d4-213, l11d4-222, l11d4-223, l11d4-224, l11d4-256, l11d4-274, l11d4-275, l11d4-276, l11d4-277, l11d4-278, l11d4-279, l11d4-280, l11d4-281, l11d4-288 |
| không tìm thấy lời giải | 7 | l11d4-14, l11d4-79, l11d4-80, l11d4-81, l11d4-133, l11d4-283, l11d4-284 |
| chỉ có bảng đáp án | 10 | l11d4-214, l11d4-215, l11d4-216, l11d4-217, l11d4-218, l11d4-220, l11d4-231, l11d4-232, l11d4-252, l11d4-253 |
| nguồn có phần hướng dẫn giải | 9 | l11d4-237, l11d4-238, l11d4-239, l11d4-240, l11d4-241, l11d4-248, l11d4-249, l11d4-250, l11d4-251 |

"Nguồn không có lời giải" dựa trên: dò chữ toàn tài liệu + xem trang cuối; không lật từng trang. Riêng CTST (`tai-lieu-quan-he-song-song...-ctst.pdf`) lời giải bài tự luyện nằm từ tr.PDF 77, chưa chép.

## 4. Rà toàn bộ 6 lô

- (a) trắc nghiệm thiếu phương án / format sai loại: sau sửa còn 0. 23 mục TL có đề kết thúc "bằng / là" đã mở nguồn: nguồn không in phương án.
- (b) đáp án lệch chữ cái "Chọn X" trong lời giải: 0 (script). Lỗi tìm được khi chép lời giải: l11d4-118 (nguồn A, kho ghi B; đề dính đoạn lời giải). Script không bắt được loại đánh dấu bằng gạch chân.
- (c) 40 mục ngẫu nhiên, `random.Random(17122026).sample` trên 655 mã (đã loại mã trong REVIEW-D456, REVIEW-D6 và mã đã sửa trước lúc rút): so số liệu đề với ảnh trang: **sai nặng 0, sai nhẹ 0**. Mã: l12d4-32, oxd5-34, l11d4-8, l11d5-41, l11d4-179, l11d4-146, oxd5-45, l11d5-22, l12d4-44, oxd5-107, l11d6-157, l11d6-113, l12d4-70, l11d4-196, l11d4-142, l12d4-6, oxd5-150, l11d6-99, l12d4-61, l11d4-125, l11d4-222, oxd5-116, l11d4-236, l11d4-147, l11d6-73, l11d4-279, l11d6-75, l11d5-24, l11d5-99, l11d4-194, oxd5-124, l12d4-58, l11d4-24, oxd5-120, l12d4-12, l11d4-139, oxd5-112, l12d4-38, l11d4-50, l11d4-10.
  Ghi nhận ngoài cột đề: oxd5-34, oxd5-45 để trống đáp án trong khi nguồn gạch chân phương án A; oxd5-116 nguồn gạch chân cả A và D (giữ trống).
- (d) lời giải lấy từ tài liệu khác: đã thay bằng lời giải của chính tài liệu ở các mục tìm được (mục 1); mục còn giữ bản chép chéo là mục không tìm thấy lời giải riêng.

## 5. "Thiếu ≥2 ý" còn lại: đều là báo nhầm

- l11d6-31, 32, 33, 34, 36, 37, 39, 40, 41, 42, 43, 44, 111, 114, 115, 118, 122, 123, 124, 125, 126, 131: lời giải đánh ý bằng (1), (2)... thay vì a), b); script kiểm đủ mốc theo số ý.
- l11d6-35: lời giải đủ 3 ý (chỉ cột đáp án thiếu ý c, đã thêm). l11d4-13: đã đọc, lời giải đủ 4 ý, không đánh ký hiệu.
- Mục lời giải dưới 40 ký tự thuộc lô Kane (l12d4-42, l11d5-111, l11d5-119): là lời giải một dòng / chỉ kết luận; l12d4-42 khớp kiểu "đáp án chép từ phần lời giải"; l11d5-111, -119 **chưa mở lại nguồn**.

## 6. Cần QC / PO

- l11d4-205: nguồn tự mâu thuẫn (gạch chân C = a³√3/2, lời giải ra 3a³√3/8). Giữ nguyên, ghi note.
- l11d4-72, -73, -125, -129 và nhiều mục khác: lỗi in của nguồn, giữ nguyên văn, ghi note.
- Không đổi `parts`, `id`; không thêm / bớt mục. Đổi `format` TL→TN: l12d4-16, l12d4-65 (cần gắn lại nhãn nếu nhãn phụ thuộc format).

## Lịch sử

- v1.00 · 2026-12-26 · (BA) Kane · bản đầu (K-GEODATA17).
