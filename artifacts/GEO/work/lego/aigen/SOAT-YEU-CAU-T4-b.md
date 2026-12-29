# Soát 81 yêu cầu T4 lô b (E082–E162) bằng giải mù (K-GEOSOL273)

Phiên bản: v1.01 · 2026-12-30

Tệp: `GIAI-MU-T4-b.jsonl` (bài giải, commit f07f9ead, trước khi mở bài gốc) · `CHUAN-T4-b.jsonl` (đáp án chuẩn đề nghị khoá). Không đưa tệp này cho người viết lệnh AI.

## Cách làm
- Giải chỉ từ lời yêu cầu; bài có số tính lại bằng toạ độ, bài thiết diện dựng thử bằng toạ độ. Sau commit mới mở `BENCH-T4.jsonl`. Bài giải mù không sửa lại.
- Bản mù trùng từng chữ với `YEU-CAU-T4-b.jsonl` (so bằng script).

## Số khớp / lệch
| Kết quả | Số bài | Mã |
|---|---|---|
| Khớp tài liệu | 75 | còn lại |
| Lệch, tài liệu tính sai | 5 | E117, E119, E120 b, E131 c, E143 |
| Lệch, tài liệu thiếu giới hạn | 1 | E155 c |
| Không giải được, thiếu dữ kiện, mâu thuẫn | 0 | |

Lỗi tính của người giải mù: 0 bài. 14 ý thuần chứng minh và phần chứng minh trong E129 a–c, E137 a–b, E151 b, E153 b ghi `can-nguoi-doc`; tôi chưa chấm lời chứng minh nào.

## Mọi chỗ lệch
| Mã | Giải mù | Tài liệu | Lỗi ở đâu | Đề nghị |
|---|---|---|---|---|
| E117 | 7√10a/10 (≈ 2,214a) | √190a/5 | **Tài liệu.** Thay OD = a√2, đúng là a√2/2, nên AK gấp đôi (≈ 1,9a, lớn hơn AD = a) | `sua` |
| E119 | 2,2 | 2,8 | **Tài liệu.** Cùng lỗi E117 | `sua` |
| E120 b | 3√6a/2 | 3√3a/2 | **Tài liệu.** Ghi đúng cạnh tam giác đều 3a√2 rồi lại thay 3a | `sua` |
| E131 c | 7√327a²/36 (≈ 3,516a²) | 7√5a²/8 (≈ 1,957a²) | **Tài liệu, hai lỗi.** Đường cao đúng là a√327/6, tài liệu ghi 3√5a/2; nhân tiếp cũng sai (theo số của nó phải là 7√5/4) | `sua` |
| E143 | 7√21πa³/2 | 7πa² | **Tài liệu.** Dùng V = 4/3·πR² thay cho R³; bốn phương án đều theo a² | `sua` |
| E155 c | Đoạn SK, vectơ SK = vectơ BC | Đường thẳng qua S // AD | **Tài liệu, thiếu giới hạn.** SBMI là hình bình hành nên vectơ SI = vectơ BM | `sua`, nhận cả hai cách ghi; bài chỉ ghi "đường thẳng" thì ghi riêng |

Lời giải tay đầy đủ nằm ở `ly_do` trong `CHUAN-T4-b.jsonl`.

Khác cách ghi, không tính là lệch: E138 (2a√3/3 và 1,15a), E153 b (P viết lỗi chữ, cùng điểm P), E086 (tôi ghi rõ hơn: hình thang cân).

## Các chỗ nghi của Anna (`YEU-CAU-T4-b.md` v1.00)
| Mã | Đồng ý? | Ghi chú |
|---|---|---|
| E117, E119, E120 b, E131 c | Đồng ý cả 4 | Giải mù ra cùng số trước khi đọc ghi chú của Anna |
| E143 | Đồng ý tài liệu sai | Đề nghị `sua`, không phải `bay`: mâu thuẫn chỉ ở phương án, lời yêu cầu không chép phương án nên vẫn đủ dữ kiện |
| E155 c | Đồng ý | Nhận cả hai cách ghi, như E073 lô a |
| E153 b | Đồng ý | SE và SC chỉ gặp nhau tại S; O phải là AC ∩ BD. Đúng: P = SC ∩ AE. Toạ độ xác nhận trùng SC ∩ (AND). E151 có cùng lỗi trong lời giải |
| E138 | Đồng ý | Chuẩn ghi cả 2a√3/3 và 1,15a |
| E100 | Đồng ý | Lời giải tài liệu dùng K = SL ∩ IJ, đúng như chữ thêm |
| E103 | Đồng ý | Cần "hai đáy AB, CD" |
| E110 | Đồng ý | Lăng trụ xiên cho số khác (thử: 0,693a thay vì 0,866a) |
| E127, E129 a, E131, E145, E148, E155, E162 | Đồng ý | Chữ thêm hoặc sửa không đổi đáp số tài liệu |
| E093 | Đồng ý một phần | Nên ghi "tứ giác lồi", xem mục dưới |
| E149, E150, E160 | Đồng ý | Chỉ một mệnh đề đúng (E160: một mệnh đề sai) |
| E122 | Đồng ý | "30^0 (30 độ)" đọc được, không đổi nghĩa |

## Yêu cầu phải sửa
Không yêu cầu nào thiếu dữ kiện hoặc lệch đề gốc. Hai chỗ tuỳ chọn, đều có sẵn từ đề gốc:

| Mã | Chữ hiện tại | Sửa thành | Vì sao |
|---|---|---|---|
| E093 | "đáy là tứ giác ABCD bất kỳ" | "đáy là tứ giác lồi ABCD bất kỳ" | Đáy lõm tại C thì (P) không cắt cạnh SA, thiết diện không là ngũ giác (đã thử toạ độ) |
| E102 | "d không song song với AC" | thêm "và IE không song song với SC, với E là giao điểm của d và AC" | Nếu song song thì điểm SC ∩ IE ở ý c không tồn tại. Không sửa cũng được: chuẩn đã ghi trường hợp này |

## Bài gần trùng
| Cặp | Mức trùng | Đề nghị |
|---|---|---|
| E087 và E099 | Cùng hình, cùng hai ý, cùng đáp án | `bo` E099 |
| E151 và E153 | Cùng hình, cùng hai ý, cùng đáp án | `bo` E153 (đáp án tài liệu của nó còn lỗi chữ) |
| E117 và E119 | Cùng bài, E119 thay a = 1 rồi làm tròn | Giữ cả hai, ghi chú khi báo số: sai một thường sai cả hai |
| E144 và E145 | Cùng bài, cạnh 2a và cạnh a | Giữ, ghi chú |
| E108 và E139 | Cùng lăng trụ, cùng đoạn phải tính, a và √3 | Giữ, ghi chú |
| E088 và E089 a | E088 chính là ý a của E089 | Giữ, E089 còn ý b |
| E109 và E110 | Khác nhau AB và AB', cùng một cách giải và đáp số | Giữ |
| E134 b và E138 | Cùng khoảng cách hai mặt chéo của hình lập phương, cạnh a và 2a | Giữ |

`bo` là đề nghị, theo cách đã làm với E071 lô a. Phần chọn cặp dựa vào so chữ đề gốc và đọc hết 81 bài; chưa so với lô a và lô c.

## Đáp số đúng nhưng lời giải tài liệu có chỗ sai
| Mã | Chỗ sai |
|---|---|
| E084 | Ghi "BC ⊂ (SAB)", đúng là BC ⟂ (SAB) |
| E085 | "AM cắt BB'", đúng là A'M |
| E091 | "NF // B'C'", đúng là B'C |
| E092 b | Thừa thừa số 2 trước căn; tính theo dòng đó ra a²/3, kết quả a²/6 vẫn đúng |
| E100 | Điểm L gõ thành N |
| E112 | Mặt phẳng (AMN) gõ thành (ABM) |
| E130 b | "BC'² = √(…)", đúng là BC' |
| E131 a | "AB = a" ở giữa bài, đúng là 2a |
| E145 | Dòng cuối ghi a³, đúng là a² |
| E151, E153 | O = AC ∩ CD, đúng là AC ∩ BD; "SE cắt SC tại P", đúng là AE |
| E157 | IJ là đường trung bình của tam giác ABC, không phải HBC; K là trọng tâm SBC, không phải SAC |
| E161 b | "AD // CD", đúng là AD // BC |
| E162 b | Từ "DC cắt PM" kết luận ngay ba đường đồng quy, thiếu bước giao điểm đó nằm trên QN |

## Cách đọc CHUAN-T4-b.jsonl
- 73 `giu`, 6 `sua`, 2 `bo` (E099, E153), 0 `bay`, 0 `can-nguoi-doc` ở mức bài.
- Trắc nghiệm ghi giá trị của phương án đúng. Bài nhiều ý ghi theo từng ý.
- Bài dựng hình: chuẩn ghi thêm định nghĩa điểm (E089, E091, E092, E093, E101, E136 c…) vì yêu cầu không đặt tên các điểm đó. Đổi tên điểm không phải là sai.

## Giới hạn
- Một người giải mù. Sáu chỗ `sua` đã được Anna tính ra cùng kết quả (Anna có xem tài liệu, không giải mù); theo PLAN v1.18 vẫn cần người thứ hai xác nhận danh sách trước khi khoá.
- Khớp nghĩa là cùng kết quả cuối. Lời giải tài liệu chỉ đọc lướt, vài bài bị cắt ở 900 chữ đầu, nên bảng chỗ sai ở trên có thể chưa đủ.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: giải mù 81 bài, đối chiếu, đề nghị đáp án chuẩn | (QC) Alice |
| v1.01 | 2026-12-30 | 30/12/2026 01:15: Jarvis tính tay lại 6 bài "sua" (E117, E119, E120b, E131c, E143, E155c), đồng ý cả 6; đồng ý bỏ E099, E153; E093 thêm chữ "lồi". KHOÁ lô b | (Delivery Lead) Jarvis Main |
