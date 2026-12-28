# REVIEW-D13: soát độc lập lô lop11d13 và 24 lời giải FIX-D11-12 (K-GEODATA33)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 54 mục đối chiếu ảnh trang PDF nguồn 65 đến 80 dpi, gồm trang lời giải tiếp theo; chỗ nghi ngờ phóng 130 đến 150 dpi. Ký hiệu rất nhỏ có thể sót. Lời giải được đọc đối chiếu bằng mắt, không so ký tự bằng máy.
- Các phép tính lại chỉ làm ở chỗ nghi, không giải lại cả 54 bài.
- Mức: **Nặng** mất hoặc sai đáp án, mất (một phần) lời giải mà nguồn có; **Vừa** nguồn sai đề hoặc đáp số, mục chưa dùng để chấm được; **Nhẹ** không đổi đáp số.
- Nhãn lần hai: gắn H, D, Q, C từ đề rồi mới đối chiếu `tags/lop11d13.jsonl`. Ngoại lệ: đã thấy nhãn máy l11d13-0, -1 khi xem cấu trúc tệp.
- Bảng khoá: nguồn của lô không in bảng khoá riêng ở các trang đã xem; đáp án so với dòng "Chọn" trong lời giải.
- Không sửa `items/`, `tags/`.

## Tổng
| Phần | Mục | Nặng | Vừa | Nhẹ | Đạt |
|---|---:|---:|---:|---:|---:|
| lop11d13 | 30 | 1 | 3 | 11 | 15 |
| 24 lời giải | 24 | 0 | 0 | 5 | 19 |
| Cộng | 54 | 1 | 3 | 16 | 34 |

- Tỉ lệ lỗi nặng: **1/54 = 1.9 %** (riêng lop11d13: 1/30 = 3.3 %).
- lop11d13: đề, phương án, đáp án và số ý không thấy gõ lệch nguồn.
- 24 lời giải: **24/24 đủ, không cắt ở chỗ sang trang**. Mức Nhẹ là lỗi in của nguồn (BA chép đúng) chưa ghi note.
- `l11d11-28` (ngoài bảng): đề, 4 phương án, đáp án D, trang 372 khớp nguồn; lời giải khớp trang 373.
- `l11d12-60`: đề khớp nguyên văn nguồn, câu cuối ghi "khối chóp đã cho" trong khi vật thể là khối hộp; note vẫn chưa ghi. Đã đưa vào tệp vá.

## Độ khớp nhãn lop11d13 (máy so với người soát)
| Lớp | Khớp | Đơn vị |
|---|---|---|
| H | 29/30 = 96.7 % | mục |
| D | 25/30 = 83.3 % | mục |
| Q | 28/30 = 93.3 % | mục |
| C | 29/33 = 87.9 % | ý |

Số thô. Phân xử chỗ lệch:
- Lỗi máy: C ở -6 (tỉ số R/h của mặt cầu ngoại tiếp bị gắn C.DAI); D ở -9 (BA=BC là vuông cân), -11 (đề ghi hình vuông), -15 và -28 (đáy không vuông, máy lấy góc vuông ở đỉnh S); H ở -11 (đề nguồn gõ S.ABC cho đáy ABCD).
- Khác quy ước, cần chốt: D -27 (đáy vuông suy từ độ dài); Q -12, -26; C -23, -24, -26 (TT.TI-SO hay TT.CAT khi mặt phẳng chia khối).

## Vá
`solfix/REVIEW-D13.jsonl`: 28 dòng. Giá trị là cả trường sau khi vá, dựng trên bản items hiện tại. CHƯA áp. Không vá `answer`; `l11d13-12` cần giáo viên hoặc PO quyết.

## Bảng 54 mục
| Mã | Trang đúng | Mức | Ghi chú | Nhãn lệch | Vá |
|---|---:|---|---|---|---|
| l11d13-0 | 228 | Đạt | khớp nguồn | - | - |
| l11d13-1 | 230 | Nhẹ | nguồn thừa '=ID', chưa ghi note | - | note |
| l11d13-2 | 231 | Đạt | khớp nguồn | - | - |
| l11d13-3 | 233 | Đạt | khớp nguồn | - | - |
| l11d13-4 | 234 | Đạt | khớp nguồn | - | - |
| l11d13-5 | 234 | Đạt | khớp nguồn | - | - |
| l11d13-6 | 241 | Nhẹ | sai trang: đề trang 241 (ghi 240) | C | page, source_label, note |
| l11d13-7 | 242 | Nhẹ | sai trang: đề trang 242 (ghi 241) | - | page, source_label, note |
| l11d13-8 | 240 | Nhẹ | sai trang: đề trang 240 (ghi 238) | - | page, source_label, note |
| l11d13-9 | 244 | Đạt | khớp nguồn | D | - |
| l11d13-10 | 4 | Vừa | đề nguồn mâu thuẫn (M trên SA thì ME không cắt SB); BA đã ghi; TL chưa dùng chấm được | - | - |
| l11d13-11 | 6 | Vừa | nguồn sai V_MHCD (đúng a³/9), chưa ghi; thiếu Cách 2 | H, D | note |
| l11d13-12 | 8 | Vừa | đề S.ABCD, lời giải dùng S.ABC: đáp án C không theo đề, chưa ghi | Q | note |
| l11d13-13 | 9 | Đạt | khớp nguồn | - | - |
| l11d13-14 | 10 | Nặng | lời giải cắt ở chỗ sang trang 11: mất dòng kết luận 4√2/9 | - | solution |
| l11d13-15 | 12 | Nhẹ | sai trang: đề trang 12 (ghi 11) | D | page, source_label |
| l11d13-16 | 13 | Đạt | khớp nguồn | - | - |
| l11d13-17 | 13 | Nhẹ | sửa thầm số mũ 2 của nguồn thành 3, chưa khai | - | note |
| l11d13-18 | 16 | Đạt | khớp nguồn | - | - |
| l11d13-19 | 17 | Đạt | đáp án A (nguồn in 'Chọn D'), BA đã khai, A đúng | - | - |
| l11d13-20 | 18 | Nhẹ | sai trang: đề trang 18 (ghi 17) | - | page, source_label, note |
| l11d13-21 | 21 | Đạt | khớp nguồn | - | - |
| l11d13-22 | 21 | Đạt | khớp nguồn | - | - |
| l11d13-23 | 23 | Đạt | khớp nguồn | C | - |
| l11d13-24 | 23 | Đạt | khớp nguồn | C | - |
| l11d13-25 | 24 | Đạt | khớp nguồn | - | - |
| l11d13-26 | 29 | Nhẹ | rơi dấu phẩy: V_{BC'D'} thay vì V_{B'C'D'} | Q, C | solution |
| l11d13-27 | 34 | Nhẹ | sửa thầm 'vuông tại S' thành 'tại A', chưa khai | D | note |
| l11d13-28 | 34 | Nhẹ | note ghi lời giải tr44, đúng tr45 | D | note |
| l11d13-29 | 34 | Nhẹ | note ghi lời giải tr44-45, đúng tr45-46 | - | note |
| l11d11-14 | 130 | Đạt | đủ; note QC (B, √21a³/14) tính lại đúng | không soát lại | - |
| l11d11-18 | 141 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-26 | 193 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-27 | 278 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-30 | 382 | Nhẹ | lỗi in nguồn 'SI∩SD', chưa ghi note | không soát lại | note |
| l11d11-31 | 392 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-37 | 431 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-38 | 242 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-41 | 244 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-45 | 431 | Nhẹ | lỗi in nguồn 'vuông tại A', chưa ghi note | không soát lại | note |
| l11d11-46 | 557 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-48 | 558 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d11-49 | 206 | Đạt | đủ; trang 206 đúng | không soát lại | - |
| l11d11-52 | 207 | Nhẹ | lỗi in nguồn S_ABC, chưa ghi note | không soát lại | note |
| l11d12-48 | 46 | Nhẹ | lỗi in nguồn √3 (đúng √2), chưa ghi note | không soát lại | note |
| l11d12-60 | 63 | Nhẹ | lời giải đủ; đề 'khối chóp' vẫn chưa ghi note | không soát lại | note |
| l11d12-62 | 92 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d12-63 | 82 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d12-65 | 433 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d12-67 | 445 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d12-74 | 139 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d12-76 | 26 | Đạt | đủ cả a, b, c, d (trang 26-27) | không soát lại | - |
| l11d12-78 | 155 | Đạt | nguyên văn, đủ | không soát lại | - |
| l11d12-82 | 13 | Đạt | nguyên văn, đủ | không soát lại | - |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu | (QC) Tiara |
