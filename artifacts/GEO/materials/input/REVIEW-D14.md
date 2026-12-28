# REVIEW-D14: soát độc lập lô lop11d14 (K-GEODATA34)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- 47 mục đối chiếu ảnh trang PDF nguồn 75 dpi, gồm trang đề và trang lời giải (nguồn thường để lời giải ở phần riêng, cách trang đề), đầu trang kế ở chỗ lời giải sang trang; chỗ nghi phóng 160 đến 220 dpi. Ký hiệu rất nhỏ có thể sót. Đối chiếu bằng mắt, không so ký tự bằng máy.
- Đáp án so với ô "Chọn" trong lời giải (nguồn không in bảng khoá riêng ở các trang đã xem). 46/47 khớp ô "Chọn"; `l11d14-10` ghi B theo lời giải (ô in D). Số ý: 47 mục đều 1 câu TN. Trang đề trong items không thấy lệch.
- Mức: **Nặng** mất hoặc sai đáp án do gõ, mất (một phần) lời giải mà nguồn có; **Vừa** nguồn sai đề hoặc đáp số làm mục chưa dùng để chấm được, hoặc gõ lệch phương án; **Nhẹ** không đổi đáp án.
- Nhãn lần hai: gắn H, D, Q, C theo đề rồi mới chạy so với `tags/lop11d14.jsonl`. Ngoại lệ: đã thấy nhãn máy l11d14-0, -1 khi xem cấu trúc tệp.
- Không sửa `items/`, `tags/`.

## Tổng
| Mục | Nặng | Vừa | Nhẹ | Đạt |
|---:|---:|---:|---:|---:|
| 47 | 1 | 5 | 7 | 34 |

- Tỉ lệ lỗi nặng: **1/47 = 2,1 %** (`l11d14-32`, chỗ sang trang).
- Lỗi do gõ: -5, -16, -19, -26, -30, -32, -42. Còn lại (-0, -6, -20, -27, -25, -29) là lỗi của nguồn.

## Kết luận 14 mục note nguồn sai
| Mục | Kết luận sau khi tính lại |
|---|---|
| -0 | note đúng; đáp án đúng là D, items đang B: chưa dùng để chấm |
| -5 | note đúng; đáp án C đúng |
| -6 | note đúng; đề cho B, khoá D: chưa dùng để chấm |
| -10 | note đúng; B = 132π |
| -16 | note đúng; A = 7√3/2; thêm lỗi in "R=AI" |
| -20 | note đúng; D = √3 khi đề là R√3 |
| -23 | note đúng; D = 1/2 |
| -26 | note đúng; D = 3000π |
| -27 | note đúng; C = 32π/3 với đề sửa; đề hiện tại chưa dùng được |
| -30 | note đúng (công thức nón), C đúng; nhưng phương án A/B gõ đảo |
| -32 | C = ∛(500/π) đúng; note nói câu kết ở trang sau, phải chép đủ |
| -34 | note đúng; C ≈ 1,91 |
| -39 | note đúng; A = 120 |
| -45 | note đúng; A = (3√5−5)/2 |

## Độ khớp nhãn (máy so với người soát)
| Lớp | Khớp | Đơn vị |
|---|---|---|
| H | 30/47 = 63,8 % | mục |
| D | 38/47 = 80,9 % | mục |
| Q | 40/47 = 85,1 % | mục |
| C | 34/47 = 72,3 % | ý |

Số thô. Phân xử chỗ lệch:
- Lỗi máy ở C: -8, -19, -20, -21, -25, -29, -30, -39, -42, -44 (hỏi độ dài, tỉ số, diện tích hay thể tích bị gắn nhầm đại lượng); -45 máy để mức cha C.DT.
- Khác quy ước, cần chốt: H khối ghép / thực tế (người soát H.GHEP, máy lấy một khối thành phần, kéo theo D, Q ở hộp và lập phương); -17 (TRU hay TUDIEN); -27 C (TT.KHOI hay MC.NGOAI); -40 C (đếm số viên: chưa có node hợp); -46 D (đề không cho dạng đáy).
- -16 Oxyz có cờ X.TDH nên H được có giá trị (schema v1.01): H.HOP.CN khớp; người soát đã chỉnh nhãn mình theo schema sau khi đối chiếu.

## Ghi nhận thêm (không tính lỗi)
- Mục có `has_figure: true` nhưng `figure_file` rỗng (quy ước chung của kho); -18, -33, -34, -44 đề dựa vào hình vẽ, cần hình trước khi hiện cho học sinh.

## Vá
`solfix/REVIEW-D14.jsonl`: 13 dòng, đủ `id, field, value, page, status, evidence`. Giá trị là cả trường sau khi vá, dựng trên bản items hiện tại. CHƯA áp. Không vá `answer`; -0, -6 cần giáo viên hoặc PO quyết.

## Bảng 47 mục
| Mã | Trang đề | Mức | Ghi chú | Nhãn lệch (người / máy) | Vá |
|---|---:|---|---|---|---|
| l11d14-0 | 248 | Vừa | nguồn khoá B, đúng D (4π(2a)² = 16πa²); BA giữ, note đúng; PO quyết answer | - | - |
| l11d14-1 | 248 | Đạt | khớp nguồn | - | - |
| l11d14-2 | 252 | Đạt | khớp nguồn | - | - |
| l11d14-3 | 253 | Đạt | khớp nguồn | - | - |
| l11d14-4 | 253 | Đạt | khớp nguồn | - | - |
| l11d14-5 | 254 | Nhẹ | lời giải đổi R_2^2 thành R_2^3; nguồn sai (viết V), đáp án C đúng, note đúng | - | solution |
| l11d14-6 | 254 | Vừa | đề "nửa chu vi" cho R=4, S=64π (B); khoá D theo chu vi; note đúng; PO quyết | - | - |
| l11d14-7 | 261 | Đạt | khớp nguồn | - | - |
| l11d14-8 | 262 | Đạt | khớp nguồn | C C.DAI / C.TT.KHOI | - |
| l11d14-9 | 266 | Đạt | khớp nguồn | - | - |
| l11d14-10 | 275 | Đạt | note đúng: 132π (B), ô khoá D sai | - | - |
| l11d14-11 | 276 | Đạt | khớp nguồn | - | - |
| l11d14-12 | 269 | Đạt | khớp nguồn | - | - |
| l11d14-13 | 279 | Đạt | khớp nguồn | - | - |
| l11d14-14 | 280 | Đạt | khớp nguồn | - | - |
| l11d14-15 | 284 | Đạt | khớp nguồn | - | - |
| l11d14-16 | 286 | Nhẹ | đổi "R=AI" thành "R=AE" không ghi; note E trung điểm II' đúng, R = 7√3/2 (A) đúng | - | solution, note |
| l11d14-17 | 360 | Đạt | khớp nguồn | H H.TRU / H.TUDIEN; D - / D.TG.THUONG | - |
| l11d14-18 | 362 | Đạt | khớp nguồn | H H.GHEP / H.NON | - |
| l11d14-19 | 385 | Nhẹ | tự sửa 2 lỗi in trong công thức, không ghi | C C.DAI / C.TT.KHOI | solution, note |
| l11d14-20 | 385 | Vừa | đề in OO'=a√3, phải R√3 mới giải được (D = √3); note đúng | H H.GHEP / H.TRU; C C.DT.XQ-TP / C.DAI | - |
| l11d14-21 | 386 | Đạt | khớp nguồn | H H.GHEP / H.NON; C C.DAI / C.TT.KHOI | - |
| l11d14-22 | 388 | Đạt | khớp nguồn | H H.GHEP / H.HOP.LP; D - / D.TUG.VUONG; Q - / Q.DUNG | - |
| l11d14-23 | 391 | Đạt | note đúng: S1/S2 = 1/2 (D) | H H.GHEP / H.TRU | - |
| l11d14-24 | 395 | Đạt | khớp nguồn | H H.GHEP / H.TRU | - |
| l11d14-25 | 410 | Nhẹ | nguồn khuyết giá trị trong lời giải, chưa ghi note | H H.GHEP / H.TRU; C C.TT.TI-SO / C.MC | note |
| l11d14-26 | 416 | Nhẹ | lược 1 bước tỉ số; note đúng (max S = 600π, V = 3000π, D) | H H.GHEP / H.NON | solution |
| l11d14-27 | 388 | Vừa | đề hỏng (góc 2√17, V=5√2/4); với góc 60°, V=3π ra 32π/3 (C); note đúng | H H.GHEP / H.NON; C C.TT.KHOI / C.MC.NGOAI | - |
| l11d14-28 | 410 | Đạt | khớp nguồn | - | - |
| l11d14-29 | 417 | Nhẹ | nguồn lỗi h=√(BC²−AB²) và đoạn lạc, chưa ghi note | H H.GHEP / H.NON; C C.DT.XQ-TP / C.DAI | note |
| l11d14-30 | 420 | Vừa | phương án A/B đảo chỉ số căn (nguồn A bậc 6, B bậc 4); đáp án C đúng | C C.DAI / C.TT.KHOI | choices |
| l11d14-31 | 430 | Đạt | khớp nguồn | - | - |
| l11d14-32 | 430 | Nặng | mất câu kết lời giải ở đầu trang 436 (BĐT đến R = ∛(500/π)) | - | solution, note |
| l11d14-33 | 452 | Đạt | khớp nguồn | - | - |
| l11d14-34 | 453 | Đạt | note đúng: thiếu 1/3, h = ∛7 (C) | - | - |
| l11d14-35 | 454 | Đạt | khớp nguồn | - | - |
| l11d14-36 | 455 | Đạt | khớp nguồn | - | - |
| l11d14-37 | 455 | Đạt | khớp nguồn | - | - |
| l11d14-38 | 456 | Đạt | khớp nguồn | H H.GHEP / H.HOP.LP; D - / D.TUG.VUONG; Q - / Q.DUNG | - |
| l11d14-39 | 479 | Đạt | note đúng: 119,5 đã gồm 10 cột (A) | H H.GHEP / H.LT.TUG; D - / D.TUG.VUONG; Q - / Q.DUNG; C C.TT.KHOI / C.DAI | - |
| l11d14-40 | 479 | Đạt | khớp nguồn | H H.GHEP / H.HOP.CN; D - / D.TUG.CN; Q - / Q.DUNG; C C.VT / C.DAI | - |
| l11d14-41 | 479 | Đạt | khớp nguồn | H H.GHEP / H.HOP.CN; D - / D.TUG.CN; Q - / Q.DUNG | - |
| l11d14-42 | 480 | Nhẹ | đề bị sửa 3cm, 2cm thành 3m, 2m (không nguyên văn); đáp án C đúng | H H.GHEP / H.HOP.CN; D - / D.TUG.CN; Q - / Q.DUNG; C C.TT.KHOI / C.DAI | stem, note |
| l11d14-43 | 483 | Đạt | khớp nguồn | H H.GHEP / H.HOP.LP; D - / D.TUG.VUONG; Q - / Q.DUNG | - |
| l11d14-44 | 491 | Đạt | khớp nguồn | C C.DAI / C.TT.KHOI | - |
| l11d14-45 | 35 | Đạt | note đúng: (MBC)∩(SAD); S = (3√5−5)/2 (A) | C C.DT.TG / C.DT | - |
| l11d14-46 | 36 | Đạt | khớp nguồn | D D.KHONG / D.TG.THUONG | - |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Bản đầu | (QC) Tiara |
