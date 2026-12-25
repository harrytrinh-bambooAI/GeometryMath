# REVIEW-D456-R2: soát vòng 2 sau khi BA sửa (K-GEODATA18)

Phiên bản: v1.00 · 2026-12-26 · (QC) Tiara

## Cách soát

- Kết xuất trang PDF nguồn bằng `pdftoppm` 150 dpi (chỗ nghi ngờ 300 dpi) và xem ảnh. Không sửa `items/`.
- Phần 2: 30 mục rút từ 86 mã trong FIX-D456-kane.md mục 2, `random.Random(26122027).sample(sorted(ids), 30)`.
- Phần 3: 20 mục rút từ 49 mục `oxyzd5` đang trống đáp án, `random.Random(26122028).sample(sorted(ids), 20)`.
- Nặng: sai số liệu / kết quả, mất ý, đổi nội dung. Nhẹ: lỗi nhỏ không đổi nghĩa hoặc đáp số, thiếu note, thiếu dữ liệu có ở nguồn.
- "Đạt" ở cột đáp án của mục tự luận để trống: nguồn không in đáp án riêng, kết quả nằm trong lời giải.

## Tổng theo phần

| Phần | Số soát | Nặng | Mục có lỗi nhẹ | Đạt trọn |
|---|---|---|---|---|
| 1. Mục đã sửa | 8 | 0 | 1 (l11d4-264, note) | 7 (cả 8 đã sửa đúng) |
| 2. Lời giải chép thêm | 30 | 0 | 2 (l11d4-72, l11d4-170) | 28 |
| 3. oxyzd5 trống đáp án | 20 | 0 | 17 (nguồn có đáp án, kho trống) | 3 |
| 4. Ba mục chỉ định | 3 | 0 | 2 (l11d4-205, l11d5-119) | 1 |

## 1. Mục đã sửa (8 / 8 đúng)

| Mã | Đề | Đáp án | Lời giải | Mô tả (note, nhãn nguồn) | Ghi chú |
|---|---|---|---|---|---|
| l11d4-264 | Đạt | Đạt | Đạt | Nhẹ | đủ 4 ý (tr.18, 156-157). Nguồn ghi "c) Đúng" nhưng chính lời giải ra SK/KA = 1/2, tức KA = 2KS, nên mệnh đề c) "KA = ½KS" là sai; kho chép theo nguồn là đúng luật nhưng note chưa ghi lỗi này |
| l12d4-16 | Đạt | Đạt | Đạt | Đạt | 4 phương án và đáp án A khớp tr.101-102, 111 |
| l12d4-24 | Đạt | Đạt | Đạt | Đạt | lời giải đúng Câu 11 tr.41 của nguồn |
| l12d4-65 | Đạt | Đạt | Đạt | Đạt | phương án tr.156, lời giải tr.PDF 187 "Chọn C" |
| l12d5-8 | Đạt | Đạt | Đạt | Đạt | 4a√3/2, 216a², AI//AC' đã trả đúng nguyên văn (tr.240) |
| oxd5-29 | Đạt | Đạt | Đạt | Đạt | "= 2028" đúng nguồn, có note lỗi in (tr.283) |
| l11d6-35 | Đạt | Đạt | Đạt | Đạt | đã có ý c) a/(2√19) (tr.194, 196); không xem lại tr.195 |
| l11d4-118 | Đạt | Đạt | Đạt | Đạt | đáp án A, đề đã sạch, lời giải đúng tr.PDF 255 |

## 2. Lời giải chép thêm (30 mục: nặng 0, nhẹ 2)

Đề, phương án, đáp án và lời giải của 30 mục được so với cả trang đề lẫn trang lời giải. Không thấy đổi số, mất ý hay mất bước.

| Mã | Đề | Đáp án | Lời giải | Mô tả (note, nhãn nguồn) | Ghi chú |
|---|---|---|---|---|---|
| l11d4-72 | Đạt | Đạt | Nhẹ | Đạt | lời giải chép từ bản trùng đề ở mục khác (tr.PDF 262); Câu 77 (đúng câu của mục) có lời giải riêng ở cuối phần trước Câu 78 (tr.PDF 274). Đáp số 24/7 trùng nhau |
| l11d4-73 | Đạt | Đạt | Đạt | Đạt | khớp nguồn, lỗi in giữ nguyên |
| l11d4-74 | Đạt | Đạt | Đạt | Đạt | khớp nguồn, lỗi in giữ nguyên |
| l11d4-83 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-85 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-101 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-122 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-123 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-128 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-129 | Đạt | Đạt | Đạt | Đạt | khớp nguồn, lỗi in giữ nguyên |
| l11d4-131 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-132 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-138 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-169 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-170 | Đạt | Đạt | Nhẹ | Nhẹ | nguồn (tr.PDF 670) in "(A'BC) = (ABC) = BC"; kho tự đổi thành ∩, không ghi note |
| l11d4-173 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-174 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-175 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-178 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-179 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-183 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-195 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-198 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-199 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-204 | Đạt | Đạt | Đạt | Đạt | khớp nguồn, lỗi in giữ nguyên |
| l11d4-236 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-257 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-286 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |
| l11d4-287 | Đạt | Đạt | Đạt | Đạt | khớp nguồn (nguồn đánh trùng tên điểm N trên hình) |
| l12d4-40 | Đạt | Đạt | Đạt | Đạt | khớp nguồn |

## 3. oxyzd5 đang trống đáp án (20 mục)

Nguồn có đúng một phương án được đánh dấu: 17 / 20. Đánh dấu hai phương án: 1. Không có đáp án: 2.

| Mã | Trang | Nguồn có đáp án | Kho | QC tính lại |
|---|---|---|---|---|
| oxd5-0 | 107 | không | Đạt | |
| oxd5-23 | 78 | không | Đạt | |
| oxd5-33 | 4 | có, gạch chân A | Nhẹ (trống) | tính lại ra 0,32 s, khớp A |
| oxd5-34 | 4 | có, gạch chân A | Nhẹ (trống) | tính lại ra k = 0,96, khớp A |
| oxd5-35 | 4 | có, gạch chân A | Nhẹ (trống) | tính lại ra 6, khớp A |
| oxd5-37 | 5 | có, gạch chân A | Nhẹ (trống) | tính lại ra 10 dm, khớp A |
| oxd5-38 | 5 | có, gạch chân A | Nhẹ (trống) | tính lại ra 3,22 N, khớp A |
| oxd5-39 | 5 | có, gạch chân A | Nhẹ (trống) | tính lại ra 82,7, khớp A |
| oxd5-40 | 6 | có, gạch chân A | Nhẹ (trống) | tính lại ra 3,5 giờ, khớp A |
| oxd5-44 | 9 | có, gạch chân A | Nhẹ (trống) | tính lại ra 200, khớp A |
| oxd5-45 | 9 | có, gạch chân A | Nhẹ (trống) | tính lại ra 5,3 phút, khớp A |
| oxd5-52 | 11 | có, gạch chân A | Nhẹ (trống) | tính lại ra (6,7;10,8;5,9), khớp A |
| oxd5-56 | 12 | có, gạch chân A | Nhẹ (trống) | tính lại ra (0;0;1,55), khớp A |
| oxd5-61 | 14 | có, gạch chân A | Nhẹ (trống) | tính lại ra 30 inch, khớp A |
| oxd5-70 | 16 | có, gạch chân A | Nhẹ (trống) | tính lại ra 0,3 m, khớp A |
| oxd5-73 | 17 | có, gạch chân A | Nhẹ (trống) | tính lại ra 75 m, khớp A |
| oxd5-75 | 18 | có, gạch chân A | Nhẹ (trống) | tính lại ra 1689, khớp A |
| oxd5-77 | 18 | có, gạch chân A | Nhẹ (trống) | tính lại ra 550 m, khớp A |
| oxd5-85 | 22 | có, gạch chân A | Nhẹ (trống) | tính lại ra 17,34 N, khớp A |
| oxd5-116 | 29 | gạch chân cả A và D | Đạt (để trống đúng) | đề thiếu toạ độ A, B nên không tính được; note đã ghi |

- 17 mục này nằm trong tệp `luyen-ky-nang-ung-dung-thuc-te-...pdf`, gạch chân dưới chữ cái. Kho bỏ trống có chủ ý: note ghi "gạch chân A mặc định ở nhiều câu (nhiều câu tính lại sai), không tin được" (37 mục mang note này). Gạch chân B, C, D của cùng tệp thì đã được chép.
- Trong mẫu, cả 17 đáp án A tính lại (tính tay) đều đúng. Lý do "không tin được" không đúng với phần đã soát. 20 mục còn lại mang cùng note chưa được tính lại.
- Thấy khi xem trang, ngoài mẫu: tr.16 Câu 5 (phân tử NH3, oxd5-68) gạch chân A = 1,15 nhưng theo đề (góc 120°) ra 1,73, không có phương án đúng. Tr.11 Câu 2 (oxd5-51, kho đã ghi B = 12) tính ra khoảng 11,0, không phương án nào đúng, nên cần note.

## 4. Ba mục chỉ định

| Mã | Đề | Đáp án | Lời giải | Mô tả (note, nhãn nguồn) | Ghi chú |
|---|---|---|---|---|---|
| l11d4-205 | Đạt | Đạt | Nhẹ | Nhẹ | đáp án C đúng theo đề; lời giải nguồn sai ở AH (xem mục 4) |
| l11d5-111 | Đạt | Đạt | Đạt | Đạt | nguồn chỉ có "Chọn A. Thiết diện là hình bình hành." (tr.PDF 147); không thiếu bước nào so với nguồn |
| l11d5-119 | Đạt | Đạt | Đạt | Nhẹ | nguồn (tr.PDF 103) chỉ có "a) Sai. b) Sai. c) Đúng. d) Sai."; source_label ghi "Bài 4.22" nhưng đề là Bài 4.21 |

**l11d4-205, kết luận: đáp án đúng theo đề là C, V = a³√3/2.** ABD là tam giác đều cạnh a, H là trọng tâm, AO = a√3/2, nên AH = 2/3·AO = **a√3/3**. Nguồn (tr.PDF 703) viết nhầm AH = a√3/2. Với AH = a√3/3 thì A'H = AH·tan60° = a và V = (a²√3/2)·a = a³√3/2. Lời giải 3a³√3/8 của nguồn sai; giữ nguyên văn và sửa note (hết "cần QC xử lý").

## Kết luận: 6 lô đã dùng được chưa

| Lô | Kết luận |
|---|---|
| lop11d4 | Dùng được. Còn 4 mục sửa nhẹ (264, 72, 170, 205) |
| lop12d4 | Dùng được |
| lop11d5 | Dùng được. Sửa nhãn l11d5-119 |
| lop12d5 | Dùng được |
| lop11d6 | Dùng được |
| oxyzd5 | Dùng được với mục đã có đáp án. 49 / 159 mục còn trống đáp án, trong đó nhiều mục nguồn có đáp án: cần PO chốt trước khi dùng làm bài chấm tự động |

Không thấy lỗi nặng trong phần đã soát. Đây là mẫu: phần 2 còn 56 / 86 lời giải chưa soát; 0 / 30 lỗi nặng vẫn để ngỏ tỉ lệ lỗi tới khoảng 10% ở độ tin 95%.

## Danh sách mục còn phải sửa

| Mã | Việc |
|---|---|
| l11d4-170 | trả "(A'BC) = (ABC) = BC" như nguồn, thêm note lỗi in |
| l11d4-72 | thay bằng lời giải của chính Câu 77 (tr.PDF 274), hoặc ghi note là lấy từ bản trùng |
| l11d4-264 | thêm note: nguồn ghi "c) Đúng" nhưng lời giải cho thấy mệnh đề c) sai |
| l11d4-205 | note: đáp án C đúng, lời giải nguồn nhầm AH = a√3/2 (đúng a√3/3) |
| l11d5-119 | source_label "Bài 4.22" sửa thành "Bài 4.21" |
| oxd5-51 | thêm note: không phương án nào khớp kết quả tính (≈ 11) |
| oxyzd5, 37 mục gạch chân A | PO chốt. Đề xuất: chép A theo nguồn cho mục tính lại khớp (17 mã ở mục 3 đã kiểm), tính lại 20 mục còn lại, mục không khớp giữ trống và ghi note |

## Lịch sử

- v1.00 · 2026-12-26 · (QC) Tiara · bản đầu (K-GEODATA18).
