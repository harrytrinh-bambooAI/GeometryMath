# REVIEW-D8: soát độc lập lô lop11d8 (K-GEODATA23)

Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

## Cách soát
- Soát 64/64 mục (không rút mẫu) với ảnh trang PDF (`pdftoppm` 80–100 dpi, chỗ nghi ngờ 220 dpi), gồm trang đáp án và hướng dẫn chấm. Không sửa `items/`, `tags/`.
- Nặng: mất đáp án / lời giải / bước mà nguồn có, hoặc sai số liệu do gõ. Vừa: nguồn sai đáp số hoặc thiếu hình làm mục chưa dùng được để chấm. Nhẹ: lỗi không đổi đáp số.
- Cột "Lời giải" `—`: mục không có lời giải chép.
- Nhãn lần hai: tôi gắn H, D, Q, C từ đề rồi mới đối chiếu `tags/lop11d8.jsonl` (đã thấy trước nhãn máy của riêng l11d8-0 khi xem cấu trúc tệp).

## Tổng
| Mức | Số mục | Mã |
|---|---:|---|
| Nặng | 10 | l11d8-41…49, l11d8-55 |
| Vừa | 4 | l11d8-6, 13, 15, 30 |
| Nhẹ | 2 | l11d8-17, 40 |
| Không thấy lỗi | 48 | còn lại |

- **Tỉ lệ lỗi nặng: 10/64 = 15.6 %.** 9 trong 10 mục là cùng một nguyên nhân: đề Ngô Quyền có bảng đáp án và HD chấm (trang PDF 9 trở đi) nhưng bị ghi là không có. Con số "54 có đáp án" trong INPUT-D8-kane.md phải thành 63 sau khi sửa.
- Đề, phương án: không thấy sai số hay kí hiệu làm đổi đề. Đáp án đã điền của đề trường khớp bảng đáp án trong tệp. Trang khớp (trừ ghi chú l11d8-40). Số ý của 2 mục DS và các mục khác không bị gộp.

## l11d8-6 và l11d8-13 (tính lại)
- **l11d8-6: nguồn sai đáp án, xác nhận.** S(MNPQ) = 4/9 × S/2 = 2S/9; khoảng cách từ O đến (MNPQ) = h/3; V = 2Sh/81, suy ra V(SABCD) = Sh/3 = 27V/2 (phương án B, nguồn in C).
- **l11d8-13: nguồn sai đáp án, xác nhận.** V = x²√(3−x²)/12, cực đại tại x = √2, V max = 1/6 (phương án A, nguồn in C).

## Độ khớp nhãn (máy so với tôi)
| Lớp | Khớp | Tỉ lệ |
|---|---:|---:|
| H | 63/64 | 98.4 % |
| D | 62/64 | 96.9 % |
| Q | 51/64 | 79.7 % |
| C (mỗi ý) | 51/70 | 72.9 % |

- C tính cả trường hợp máy chỉ gắn node cha đúng nhánh (C.VG, C.KC; 6 ý: l11d8-19, 41, 43, 46, 47, 51): 57/70 = 81,4 %.
- Đề không cho đáy: chấp nhận cả trống, D.KHONG, đáy thường. Đây là phán đoán của một người gắn, không phải chuẩn giáo viên.
- Q lệch chủ yếu: lăng trụ / chóp không cho quan hệ bị gắn XIEN hoặc CHAN.CANH; chóp cụt đều, SO ⊥ đáy bị gắn sai.

## Bảng 64 mục
| Mã | Trang | Đề | Đáp án | Lời giải | Mức | Cần sửa gì | Nhãn lệch |
|---|---:|---|---|---|---|---|---|
| l11d8-0 | 10 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-1 | 11 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-2 | 11 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-3 | 12 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-4 | 13 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-5 | 16 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-6 | 16 | Đạt | Sai (nguồn) | Đạt | Vừa | Xác minh: nguồn in C sai, đúng là B (27V/2). Đang lưu `C` không có cờ máy loại khỏi bộ chấm (giữ theo nguồn + đánh dấu loại, PO quyết). Note cụt: viết rõ "S_ABF trong tổng, đúng ra S_EBF" | Q: máy Q.CHAN.CANH / tôi KHONG |
| l11d8-7 | 17 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-8 | 20 | Đạt | Đạt | Đạt | — |  | Q: máy Q.XIEN / tôi KHONG |
| l11d8-9 | 21 | Đạt | Đạt | Đạt | — |  | Q: máy Q.XIEN / tôi KHONG |
| l11d8-10 | 21 | Đạt | Đạt | Đạt | — |  | Q: máy trống / tôi XIEN.HC/KHAC |
| l11d8-11 | 21 | Đạt | Đạt | Đạt | — |  | Q: máy Q.KHONG / tôi XIEN.HC/CB-BANG |
| l11d8-12 | 26 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-13 | 26 | Đạt | Sai (nguồn) | Đạt | Vừa | Xác minh: nguồn in C sai, đúng là A (max = 1/6). Xử lý như l11d8-6 |  |
| l11d8-14 | 27 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-15 | 27 | Đạt | Đạt | Đạt | Vừa | Đề cần hình (vị trí L và đường gấp khúc), `figure_file` trống: cắt hình trang 27 trước khi hiện cho học sinh | C: máy C.GT.DONG-QUY / tôi DAI |
| l11d8-16 | 28 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-17 | 29 | Đạt | Đạt | Sai | Nhẹ | Tự sửa lỗi in không ghi note (trang 29): nguồn in D'A, D'C thiếu phẩy và D'K = zD'A; giữ nguyên nguồn hoặc ghi note | C: máy trống / tôi DAI |
| l11d8-18 | 30 | Đạt | Đạt | Đạt | — |  | Q: máy trống / tôi KHONG |
| l11d8-19 | 1 | Đạt | Đạt | — | — |  | C: máy C.VG / tôi VG.DT-DT |
| l11d8-20 | 1 | Đạt | Đạt | — | — |  |  |
| l11d8-21 | 2 | Đạt | Đạt | — | — |  | Q: máy Q.KHAC / tôi KHONG |
| l11d8-22 | 2 | Đạt | Đạt | — | — |  |  |
| l11d8-23 | 2 | Đạt | Đạt | — | — |  |  |
| l11d8-24 | 2 | Đạt | Đạt | — | — |  | C: máy C.VG.DT-MP / tôi VG.MP-MP |
| l11d8-25 | 2 | Đạt | Đạt | — | — |  | C: máy C.VG / tôi GT.HINH-CHIEU |
| l11d8-26 | 3 | Đạt | Đạt | — | — |  | C: máy C.VG / tôi KC.CHEO |
| l11d8-27 | 4 | Đạt | Đạt | — | — |  |  |
| l11d8-28 | 4 | Đạt | Đạt | — | — |  |  |
| l11d8-29 | 4 | Đạt | Đạt | Đạt | — |  | Q: máy Q.KHAC / tôi CHAN.TRONG |
| l11d8-30 | 4 | Đạt | Sai (nguồn) | Đạt | Vừa | Nguồn tính sai: √3/24 × 35.000.000 = 2.525.907,428, không phải 2.525.970,428; note chưa ghi. Thêm note, loại khỏi bộ chấm | C: máy C.GOC / tôi TT.KHOI |
| l11d8-31 | 1 | Đạt | Đạt | — | — |  | H: máy H.CHOP / tôi CHOP.TG |
| l11d8-32 | 2 | Đạt | Đạt | — | — |  |  |
| l11d8-33 | 2 | Đạt | Đạt | — | — |  |  |
| l11d8-34 | 2 | Đạt | Đạt | — | — |  |  |
| l11d8-35 | 2 | Đạt | Đạt | — | — |  |  |
| l11d8-36 | 2 | Đạt | Đạt | — | — |  | Q: máy Q.KHAC / tôi KHONG |
| l11d8-37 | 3 | Đạt | Đạt | — | — |  | D: máy D.TUG.THUONG / tôi TUG.VUONG |
| l11d8-38 | 3 | Đạt | Đạt | — | — |  |  |
| l11d8-39 | 3 | Đạt | Đạt | — | — |  |  |
| l11d8-40 | 6 | Đạt | Đạt | Đạt | Nhẹ | Đề nằm ở trang 4 (mã 104, Câu 35); "Câu 34, trang 6" là số trong HD chấm: sửa nhãn nguồn hoặc ghi note |  |
| l11d8-41 | 3 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 101 Câu 27): điền `A`; xoá note sai "nguồn không có đáp án, lời giải" | C: máy C.VG / tôi VG.DT-MP |
| l11d8-42 | 3 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 101 Câu 29): điền `A`; xoá note sai "nguồn không có đáp án, lời giải" | D: máy D.TG.THUONG / tôi TG.VUONG |
| l11d8-43 | 4 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 101 Câu 31): điền `B`; xoá note sai "nguồn không có đáp án, lời giải" | C: máy C.VG / tôi VG.MP-MP |
| l11d8-44 | 4 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 101 Câu 33): điền `D`; xoá note sai "nguồn không có đáp án, lời giải" |  |
| l11d8-45 | 4 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 101 Câu 35): điền `C`; xoá note sai "nguồn không có đáp án, lời giải" |  |
| l11d8-46 | 4 | Đạt | Sai | Sai | Nặng | Nguồn CÓ lời giải (HD chấm trang PDF 11-12, mã 101 Câu 41): d(D,(SBC)) = a√15/5; chép lời giải, điền đáp án, xoá note sai; ghi nguồn lệch đề: đề cho [S,BD,A]=60°, HD chấm cho góc (SBC),(ABCD)=60° | Q: máy Q.CHAN.DINH / tôi CHAN.CANH; C: máy C.KC / tôi KC.DIEM-MP |
| l11d8-47 | 7 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 102 Câu 24): điền `A`; xoá note sai "nguồn không có đáp án, lời giải" | C: máy C.VG / tôi VG.DT-DT |
| l11d8-48 | 7 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 102 Câu 27): điền `C`; xoá note sai "nguồn không có đáp án, lời giải" | C: máy C.GT.HINH-GI / tôi VG.DT-MP |
| l11d8-49 | 8 | Đạt | Sai | — | Nặng | Nguồn CÓ đáp án (bảng HD chấm, trang PDF 9, mã 102 Câu 34): điền `C`; xoá note sai "nguồn không có đáp án, lời giải" |  |
| l11d8-50 | 2 | Đạt | Đạt | — | — |  | C0: máy trống / tôi VG.DT-MP |
| l11d8-51 | 3 | Đạt | Đạt | — | — |  | C: máy C.KC / tôi KC.DIEM-MP |
| l11d8-52 | 3 | Đạt | Đạt | — | — |  | Q: máy Q.KHONG / tôi DEU |
| l11d8-53 | 3 | Đạt | Đạt | Đạt | — |  | C3: máy trống / tôi GOC.MP-MP |
| l11d8-54 | 4 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-55 | 99 | Đạt | Đạt | Sai | Nặng | Lời giải bị cắt ở cuối trang 99; chép tiếp đầu trang 100: M∈AC⊂(ABC), P∈AB⊂(ABC), S∈BC⊂(ABC) ⇒ M,P,S∈(ABC) nên M,P,R,S không cùng thuộc mặt phẳng | C: máy trống / tôi VT/VT.THUA-NHAN |
| l11d8-56 | 124 | Đạt | Đạt | Đạt | — |  | C: máy C.SS / tôi VT/VT.THUA-NHAN |
| l11d8-57 | 100 | Đạt | Đạt | Đạt | — |  | Q: máy Q.CHAN.CANH / tôi KHONG |
| l11d8-58 | 101 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-59 | 101 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-60 | 125 | Đạt | Đạt | Đạt | — |  | C: máy C.SS / tôi GT.TUYEN |
| l11d8-61 | 125 | Đạt | Đạt | Đạt | — |  |  |
| l11d8-62 | 205 | Đạt | Đạt | Đạt | — |  | C: máy trống / tôi GT.HINH-CHIEU |
| l11d8-63 | 207 | Đạt | Đạt | Đạt | — |  | Q: máy Q.XIEN.HC / tôi KHONG |

## Lịch sử
- v1.00 · 2026-12-28 · (QC) Tiara · bản đầu.
