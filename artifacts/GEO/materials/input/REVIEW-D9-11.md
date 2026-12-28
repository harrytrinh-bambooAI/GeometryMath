# REVIEW-D9-11: soát độc lập lop11d9, lop11d10, lop11d11 và FIX-D7 (K-GEODATA29)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 85/85 mục đối chiếu ảnh trang PDF nguồn (`pdftoppm`), kèm trang bảng khoá / hướng dẫn chấm. Không sửa `items/`, `tags/`.
- Mức (theo REVIEW-D8): **Nặng** mất hoặc sai đáp án, mất lời giải mà nguồn có; **Vừa** nguồn sai đáp án, mục chưa dùng để chấm được; **Nhẹ** không đổi đáp số.
- Nhãn lần hai: gắn H, D, Q, C từ đề rồi mới đối chiếu `tags/`. Ngoại lệ: đã thấy nhãn máy l11d11-0, -1 khi xem cấu trúc tệp.
- Lệnh đếm dòng bảng: `sed -n "/^## Bảng 85/,/^## Lịch sử/p" REVIEW-D9-11.md | grep -c "^| l11d"` = 85.
- Kiểm lại toán: các mục nguồn sai / nghi sai nêu dưới đây. Đáp án còn lại đối chiếu nguồn, không phải mục nào cũng giải lại.

## Tổng
| Lô | Mục | Nặng | Vừa | Nhẹ | Không lỗi |
|---|---:|---:|---:|---:|---:|
| lop11d9 | 26 | 5 (19.2 %) | 0 | 2 | 19 |
| lop11d10 | 4 | 1 (25.0 %) | 0 | 0 | 3 |
| lop11d11 | 55 | 15 (27.3 %) | 3 | 2 | 35 |

- **lop11d9:** 5 mục nặng cùng một nguyên nhân: ghi "nguồn không có đáp án" trong khi cuối tệp có bảng khoá (Lê Hồng Phong trang 9; Tĩnh Gia 2 trang 7 và HD chấm trang 10-13). Sau khi áp vá, 26/26 mục có đáp án. Lỗi này đã gặp ở D8 (Ngô Quyền) và D7.
- **lop11d10:** 1 mục đáp án sai (l11d10-0).
- **lop11d11:** 15 mục nặng đều là thiếu lời giải (BA đã khai trong note); không thấy lỗi phương án hay đáp án gõ lệch nguồn (đề chỉ có l11d11-28 diễn đạt lại). Nếu không tính thiếu lời giải đã khai là nặng thì lô này nặng 0/55.

## Nguồn sai (tính lại)
| Mã | Nguồn | Kết luận |
|---|---|---|
| l11d11-5 | D (a³) | Sai, V = a³√34/6, không có phương án đúng. Kane đúng |
| l11d11-19 | B (a³√6/12) | Sai, V = a³√3/6, không có phương án đúng. Kane đúng là nguồn sai |
| l11d11-22 | C | Sai, đúng là D (a³√6/4). Kane đúng |
| l11d11-51 | A | Sai, đúng là B (5a³√15/3). Kane đúng |
| l11d11-14 | D | **Mới:** sai, đúng là B (√21a³/14) |
| l11d9-16 | khoá 0,82 | **Mới:** nghi sai, tính được 0,55 (7√2/18); cần giáo viên xác nhận |

## FIX-D7 (18 mục)
**18/18 đã sửa đúng.** Kiểm giá trị trong `items/lop11d7.jsonl` và trang nguồn (khoá Quế Sơn tr.9, Nguyễn Thiện Thuật tr.9, Tam Đảo 2 tr.5, HD chấm Duy Tân tr.5, Hùng Vương tr.9, Vĩnh Linh tr.14 và 18, Trần Đại Nghĩa tr.2, Trần Khai Nguyên tr.3). l11d7-14, 19, 20, 23, 35, 46, 52, 53, 55, 58, 59, 60, 70, 86, 93, 95, 98, 99: đạt. Riêng 98 dựa trên NOANS-R1, không render lại.

## Độ khớp nhãn (máy so với người soát)
| Lớp | lop11d9 | lop11d10 | lop11d11 | Cả ba |
|---|---|---|---|---|
| H | 25/26 = 96.2 % | 4/4 = 100.0 % | 55/55 = 100.0 % | 84/85 = 98.8 % |
| D | 24/26 = 92.3 % | 4/4 = 100.0 % | 47/55 = 85.5 % | 75/85 = 88.2 % |
| Q | 20/26 = 76.9 % | 4/4 = 100.0 % | 49/55 = 89.1 % | 73/85 = 85.9 % |
| C | 37/41 = 90.2 % | 4/4 = 100.0 % | 52/55 = 94.5 % | 93/100 = 93.0 % |

- C: thêm 1 trường hợp máy gắn node cha đúng nhánh.
- Một phần lệch D là quy ước (tứ diện đều, lập phương: tôi để trống, máy ghi đáy đều / vuông).
- Lệch là lỗi máy thật: D của l11d11-4 (đáy đều ghi thường), -41 (vuông cân ghi thường), -53 (đều ghi vuông cân); Q của l11d9-15, l11d11-27 (bỏ trống), l11d9-18, 19 (lăng trụ xiên ghi KHONG), l11d11-36 (không có chân đường cao ghi CHAN.DINH).

## Vá
`solfix/REVIEW-D9-11.jsonl`. Chưa vá: 14 lời giải còn thiếu của d11 (chỉ vá l11d11-5) và stem l11d11-28 (ngoài bốn trường cho phép).

## Bảng 85 mục
| Mã | Trang | Đề, phương án | Đáp án | Lời giải | Mức | Lỗi | Cần sửa | Nhãn lệch |
|---|---:|---|---|---|---|---|---|---|
| l11d9-0 | 152 | khớp | khớp | khớp | — | — | — | — |
| l11d9-1 | 154 | khớp | khớp | khớp | — | — | — | — |
| l11d9-2 | 154 | khớp | khớp | khớp | — | — | — | — |
| l11d9-3 | 164 | khớp | khớp | khớp | Nhẹ | page=164; Câu 21 nằm ở trang PDF 165 (trang in 85) | page=165 (đã vá) | — |
| l11d9-4 | 5 | khớp | khớp | khớp | — | — | — | — |
| l11d9-5 | 5 | khớp | khớp | khớp | — | — | — | Q máy KHAC / tôi KHONG |
| l11d9-6 | 9 | khớp | khớp | khớp | — | — | — | — |
| l11d9-7 | 3 | khớp | khớp | — | — | — | — | — |
| l11d9-8 | 7 | khớp | khớp | — | — | — | — | C.c máy DAI / tôi KC.DIEM-MP |
| l11d9-9 | 2 | khớp | khớp | — | — | — | — | — |
| l11d9-10 | 2 | khớp | khớp | — | — | — | — | Q máy CB-BANG / tôi DEU |
| l11d9-11 | 4 | khớp | khớp | thiếu 1 câu | Nhẹ | Lời giải thiếu câu mở đầu của HD chấm (trang 11) | thêm câu mở (đã vá) | C máy DAI / tôi KC.DIEM-MP |
| l11d9-12 | 2 | khớp | khớp | — | — | — | — | — |
| l11d9-13 | 2 | khớp | khớp | — | — | — | — | D máy TUG.THUONG / tôi TUG.VUONG |
| l11d9-14 | 1 | khớp | khớp | — | — | — | — | — |
| l11d9-15 | 1 | khớp | bỏ sót | — | Nặng | Ghi "nguồn không có đáp án": bảng khoá trang 9, mã 111 câu 5 = D | answer=D, sửa note (đã vá) | Q máy - / tôi CHAN.DINH |
| l11d9-16 | 3 | khớp | bỏ sót; nguồn nghi sai | — | Nặng | Ghi "nguồn không có đáp án": bảng khoá trang 9 có (câu TLN ống khói = 0,82). Khoá nguồn nghi sai: tính lại V1/V2 = 7√2/18 = 0,55 | answer=0,82 + note nguồn sai (đã vá); không chấm với 0,82 | H máy CHOP-CUT / tôi GHEP |
| l11d9-17 | 1 | khớp | bỏ sót | — | Nặng | Ghi "nguồn không có đáp án": bảng khoá trang 7, mã 101 câu 6 = C | answer=C (đã vá) | — |
| l11d9-18 | 3 | khớp | bỏ sót | bỏ sót | Nặng | Ghi "nguồn không có đáp án": HD chấm trang 10, Đề A Câu 2 có lời giải, V = 3a³/4 | answer + solution (đã vá) | Q máy KHONG / tôi XIEN |
| l11d9-19 | 6 | khớp | bỏ sót | bỏ sót | Nặng | Ghi "nguồn không có đáp án": HD chấm trang 12, Đề B Câu 2 có lời giải, V = a³√6/4 | answer + solution (đã vá) | Q máy KHONG / tôi XIEN |
| l11d9-20 | 9 | khớp | khớp | — | — | — | — | — |
| l11d9-21 | 11 | khớp | khớp | khớp | — | — | — | — |
| l11d9-22 | 1 | khớp | khớp | — | — | — | — | — |
| l11d9-23 | 2 | khớp | khớp | khớp | — | — | — | D máy TUG.VUONG / tôi -; Q máy DUNG / tôi KHONG; C.c máy KC / tôi KC.DIEM-MP |
| l11d9-24 | 2 | khớp | khớp | khớp | — | — | — | C máy DAI / tôi TT.KHOI |
| l11d9-25 | 2 | khớp | khớp | — | — | — | — | — |
| l11d10-0 | 135 | khớp | SAI | khớp | Nặng | answer=A (AC) sai: trang 135 gạch chân B, lời giải trang 136 ra AB (chỉ nhãn "Chọn A" lệch) | answer=B (đã vá) | — |
| l11d10-1 | 3 | khớp | khớp | — | — | — | — | — |
| l11d10-2 | 3 | khớp | khớp | khớp | — | — | — | — |
| l11d10-3 | 2 | khớp | khớp | — | — | — | — | — |
| l11d11-0 | 67 | khớp | khớp | khớp | — | — | — | — |
| l11d11-1 | 71 | khớp | khớp | khớp | — | — | — | — |
| l11d11-2 | 81 | khớp | khớp | khớp | — | — | — | — |
| l11d11-3 | 81 | khớp | khớp | khớp | — | — | — | D máy TG.DEU / tôi - |
| l11d11-4 | 85 | khớp | khớp | khớp | — | — | — | D máy TG.THUONG / tôi TG.DEU |
| l11d11-5 | 85 | khớp | nguồn sai, đã note | bỏ sót | Nặng | Thiếu lời giải (trang 85-86). Nguồn sai đáp án (xác nhận): V = a³√34/6, không phương án nào đúng | solution (đã vá); loại khỏi bộ chấm | Q máy CHAN.TRONG / tôi DEU |
| l11d11-6 | 98 | khớp | khớp | khớp | — | — | — | — |
| l11d11-7 | 99 | khớp | khớp | khớp | — | — | — | — |
| l11d11-8 | 99 | khớp | khớp | khớp | — | — | — | — |
| l11d11-9 | 101 | khớp | khớp | khớp | — | — | — | — |
| l11d11-10 | 108 | khớp | khớp | khớp | — | — | — | — |
| l11d11-11 | 108 | khớp | khớp | khớp | — | — | — | — |
| l11d11-12 | 128 | khớp | khớp | khớp | — | — | — | — |
| l11d11-13 | 130 | khớp | khớp | khớp | — | — | — | — |
| l11d11-14 | 130 | khớp | nguồn sai, chưa note | bỏ sót | Nặng | Thiếu lời giải (trang 130-131). Nguồn sai đáp án, CHƯA ghi note: lời giải quên nhân tan60°; đúng là √21a³/14 (B), nguồn chọn D | note (đã vá); không chấm với D; chép lời giải | — |
| l11d11-15 | 140 | khớp | khớp | khớp | — | — | — | — |
| l11d11-16 | 141 | khớp | khớp | khớp | — | — | — | C máy TT.KHOI / tôi TT.TI-SO |
| l11d11-17 | 141 | khớp | khớp | khớp | — | — | — | D máy TUG.VUONG / tôi -; Q máy DUNG / tôi KHONG |
| l11d11-18 | 141 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 141-142); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-19 | 144 | khớp | nguồn sai | khớp | Vừa | Nguồn sai (xác nhận): AB = a√2 nên V = a³√3/6, không phương án nào đúng; khoá B sai | note (đã vá); loại khỏi bộ chấm | — |
| l11d11-20 | 144 | khớp | khớp | khớp | — | — | — | — |
| l11d11-21 | 184 | khớp | khớp | khớp | — | — | — | Q máy CHAN.CANH / tôi KHONG |
| l11d11-22 | 187 | khớp | nguồn sai | khớp | Vừa | Nguồn sai (xác nhận): x = a, V = a³√6/4 = D; khoá C sai | note (đã vá); không chấm với C | — |
| l11d11-23 | 187 | khớp | khớp | khớp | — | — | — | — |
| l11d11-24 | 190 | khớp | khớp | khớp | — | — | — | — |
| l11d11-25 | 193 | khớp | khớp | khớp | — | — | — | — |
| l11d11-26 | 193 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 193-194); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-27 | 278 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 278); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | Q máy - / tôi CHAN.CANH |
| l11d11-28 | 373 | diễn đạt lại | khớp | khớp | Nhẹ | Đề không nguyên văn: trang 372 viết "có thể tích V ... Tính theo V", bản gõ diễn đạt lại (đáp án không đổi) | gõ lại stem theo trang 372; page=372 | C máy TT.KHOI / tôi TT.TI-SO |
| l11d11-29 | 373 | khớp | khớp | khớp | — | — | — | C máy TT.KHOI / tôi TT.TI-SO |
| l11d11-30 | 382 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 382-383); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-31 | 392 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 392-393); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-32 | 397 | khớp | khớp | khớp | — | — | — | D máy TG.DEU / tôi - |
| l11d11-33 | 398 | khớp | khớp | khớp | — | — | — | — |
| l11d11-34 | 406 | khớp | khớp | khớp | — | — | — | — |
| l11d11-35 | 429 | khớp | khớp | khớp | — | — | — | D máy TUG.BH / tôi - |
| l11d11-36 | 431 | khớp | khớp | khớp | — | — | — | Q máy CHAN.DINH / tôi KHONG |
| l11d11-37 | 431 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 431-432); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-38 | 242 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 242-243); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-39 | 243 | khớp | khớp | khớp | — | — | — | Q máy CB-BANG / tôi DEU |
| l11d11-40 | 243 | khớp | khớp | khớp | — | — | — | — |
| l11d11-41 | 244 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 244-245); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | D máy TG.THUONG / tôi TG.VUONG-CAN |
| l11d11-42 | 347 | khớp | khớp | khớp | — | — | — | — |
| l11d11-43 | 429 | khớp | khớp | khớp | — | — | — | — |
| l11d11-44 | 430 | khớp | khớp | khớp | — | — | — | — |
| l11d11-45 | 431 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 431-432); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-46 | 557 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 557); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-47 | 558 | khớp | khớp | khớp | — | — | — | — |
| l11d11-48 | 558 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 558-559); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | D máy TG.DEU / tôi - |
| l11d11-49 | 175 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 207); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-50 | 159 | khớp | khớp | thiếu đoạn phụ | Nhẹ | Lời giải thiếu đoạn "Cách khác" của nguồn (trang 159) | thêm đoạn (đã vá) | — |
| l11d11-51 | 207 | khớp | nguồn sai | khớp | Vừa | Nguồn sai (xác nhận): AA' = a√15/3, V = 5a³√15/3 = B; nhãn "Chọn A" sai | note (đã vá); không chấm với A | — |
| l11d11-52 | 207 | khớp | khớp | bỏ sót | Nặng | Thiếu lời giải dù nguồn có (trang 207-208); note vừa ghi "lời giải chép từ nguồn" vừa "chưa chép" | BA chép nguyên văn; sửa note | — |
| l11d11-53 | 347 | khớp | khớp | khớp | — | — | — | D máy TG.VUONG-CAN / tôi TG.DEU |
| l11d11-54 | 109 | khớp | khớp | khớp | — | — | — | — |

## Lịch sử
- v1.00 · 2026-12-28 · (QC) Tiara · bản đầu.
