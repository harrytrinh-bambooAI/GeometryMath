# Soát 81 yêu cầu T4 lô c (E163–E243) bằng giải mù (K-GEOSOL274)

Phiên bản: v1.01 · 2026-12-30

Tệp: `GIAI-MU-T4-c.jsonl` (bài giải, commit 6598063a, trước khi mở bài gốc) · `CHUAN-T4-c.jsonl` (đáp án chuẩn đề nghị khoá). Không đưa tệp này cho người viết lệnh AI.

## Cách làm
- Giải chỉ từ lời yêu cầu. Bài có hình cụ thể tính lại bằng toạ độ: thể tích các khối bị cắt, góc, khoảng cách, cực trị. Vài bài thay công thức một bước (E180, E183, E184, E187) tính tay. Sau commit mới mở `BENCH-T4.jsonl`. Bài giải mù không sửa lại.
- Bản mù trùng từng chữ với `YEU-CAU-T4-c.jsonl` (so bằng script).

## Số khớp / lệch
| Kết quả | Số bài | Mã |
|---|---|---|
| Khớp tài liệu | 79 | còn lại |
| Lệch, tài liệu sai | 2 | E167 d, E207 b |
| Không giải được, thiếu dữ kiện, mâu thuẫn | 0 | |

Lỗi tính của người giải mù: 0 bài. 22 ý chứng minh ghi `can-nguoi-doc`; tôi chưa chấm lời chứng minh nào.

## Mọi chỗ lệch
| Mã | Giải mù | Tài liệu | Lỗi ở đâu | Đề nghị |
|---|---|---|---|---|
| E167 d | KD/KI = 1 | 1/2 | **Tài liệu, dòng cuối.** Lời giải của chính tài liệu kết luận K là trung điểm DI, rồi ghi KD/KI = 1/2 (đó là KD/DI) | `sua` |
| E207 b | √33/11 (≈ 0,522) | √15/5 (≈ 0,775) | **Tài liệu.** Tam giác SAM vuông tại A nên SM² = SA² + AM² = 11a²/4; tài liệu lấy hiệu, ra SM < SA | `sua` |

Lời giải tay đầy đủ nằm ở `ly_do` trong `CHUAN-T4-c.jsonl`.

Khác cách ghi, không tính là lệch: E241 (−3/2 và −1,5), E243 (điểm (−4; 5; 0) và (0; −1; 2) cùng thuộc một đường thẳng), E165 b và E171 (tôi ghi rõ hơn vị trí các điểm).

## Các chỗ nghi của Tiara (`YEU-CAU-T4-c.md` v1.00)
| Mã | Đồng ý? | Ghi chú |
|---|---|---|
| E167 d, E207 b | Đồng ý cả 2 | Giải mù ra cùng số trước khi đọc ghi chú của Tiara |
| E167 (M trên AB) | Đồng ý | AM = 2MB chỉ có nghĩa khi M thuộc AB; các ý b, c, d đều cần thế |
| E188 | Đồng ý | Với CP/CC' = 1/4, toạ độ cho đúng 11/45 |
| E194 | Đồng ý | Phải thêm "tứ giác". Chuẩn ghi 2/π vì phương án D hỏng |
| E177 | Đồng ý | Khối chóp I.MNPQ, đáp số 11V/12 |
| E231 | Đồng ý | R = 3, khoảng cách xa nhất là đường kính 6 |
| E233 | Đồng ý | Biểu thức của tài liệu ra 43,51; đúng là ≈ 44,33. Làm tròn đều 44 |
| E238 | Đồng ý | Vectơ AC = (2; −2; 9); 3147,79 làm tròn 3148 |
| E170, E209 | Đồng ý | Đã duyệt mọi bộ đỉnh: mỗi bài chỉ có một mặt phẳng thoả |
| E191 | Đồng ý | Không chốt chiều thì 4/5 và 5/4 đều nhận được |
| E196, E199, E217, E226, E230 | Đồng ý | Có nêu danh sách hoặc giới hạn thì chỉ một đáp án đúng |
| 14 câu khẳng định (E163, E168, …) | Đồng ý | Mỗi câu đúng một khẳng định cần chọn |
| E175, E176; E231, E232 | Đồng ý gần trùng | Xem mục Bài gần trùng |
| E183, E184; E211, E212, E217, E218; E224, E229 | Không coi là trùng | Cùng dạng nhưng khác hình hoặc khác điều hỏi |

## Yêu cầu phải sửa
Không có. Không yêu cầu nào thiếu dữ kiện, mâu thuẫn, hay lệch đề gốc ngoài những chỗ Tiara đã ghi và tôi đồng ý.

## Bài gần trùng
| Cặp | Mức trùng | Đề nghị |
|---|---|---|
| E231 và E232 | Cùng bối cảnh, cùng câu hỏi, khác hệ số (6 và 8), khác loại câu | Giữ cả hai, ghi chú khi báo số: sai một thường sai cả hai |
| E175 và E176 | Cùng chỏm cầu cao R/2, cùng đáp số; giả thiết cho góc theo hai cách khác nhau | Giữ cả hai, ghi chú |

Không đề nghị `bo` bài nào. Phần chọn cặp dựa vào so chữ đề gốc và đọc 81 bài; chưa so với lô a và lô b.

## Đáp số đúng nhưng lời giải tài liệu có chỗ sai
| Mã | Chỗ sai |
|---|---|
| E166 b | "M ∈ AB", đúng là H ∈ AB; "BM/BD = 1/3", đúng là BM/BF |
| E171 b | "KL ∥ SB", đúng là KL ∥ SN |
| E192 | "1 − 1/27 + 1/27", đúng là 1 − 1/27 − 1/27 |
| E194 | "thể tích của hình trụ nội tiếp", đúng là lăng trụ |
| E205 a | "SA² + SB² = AC²", đúng là SA² + SC² |
| E210 b | "d(AB, CD)", đúng là d(AB, SC) |
| E218 | "SAC cân tại A", đúng là cân tại S |
| E231 | "đường kính … R = 6", đúng là R = 3, đường kính 6 |
| E233, E238 | Như Tiara ghi, xem trên |

## Cách đọc CHUAN-T4-c.jsonl
- 79 `giu`, 2 `sua`, 0 `bo`, 0 `bay`, 0 `can-nguoi-doc` ở mức bài.
- Trắc nghiệm ghi giá trị của phương án đúng. Chín câu hỏi khẳng định SAI (E163, E168, E169, E204, E214, E219, E222, E224, E229): giá trị là chính khẳng định sai, `ly_do` có nhắc.
- E240, E242, E243: nhận mọi phương trình của cùng đường thẳng.
- E165 b, E171 b, c: đổi tên điểm không phải là sai.

## Giới hạn
- Một người giải mù. Hai chỗ `sua` đã được Tiara tính ra cùng kết quả (Tiara có xem tài liệu, không giải mù); theo PLAN v1.18 cần người thứ hai xác nhận danh sách trước khi khoá.
- Khớp nghĩa là cùng kết quả cuối. Lời giải tài liệu chỉ đọc lướt, vài bài bị cắt ở 1.100 chữ đầu, nên bảng chỗ sai có thể chưa đủ.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: giải mù 81 bài, đối chiếu, đề nghị đáp án chuẩn | (QC) Alice |
| v1.01 | 2026-12-30 | 30/12/2026 01:21: Jarvis tính tay lại E167 d và E207 b, đồng ý cả hai; bỏ E218 vì trùng D049 của bộ chỉnh. KHOÁ lô c | (Delivery Lead) Jarvis Main |
