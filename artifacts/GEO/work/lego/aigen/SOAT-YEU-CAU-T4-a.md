# Soát 81 yêu cầu T4 lô a (E001–E081) bằng giải mù (K-GEOSOL269)

Phiên bản: v1.02 · 2026-12-30

Tệp: `GIAI-MU-T4-a.jsonl` (bài giải, commit 987dc0a5, trước khi mở bài gốc) · `CHUAN-T4-a.jsonl` (đáp án chuẩn đề nghị khoá). Không đưa tệp này cho người viết lệnh AI.

## Cách làm
- Giải chỉ từ lời yêu cầu; bài có số tính lại bằng toạ độ. Sau commit mới mở `BENCH-T4.jsonl`. Bài giải mù không sửa lại.
- Bản mù trùng từng chữ với `YEU-CAU-T4-a.jsonl` (so bằng `diff`).

## Số khớp / lệch
| Kết quả | Số bài | Mã |
|---|---|---|
| Khớp tài liệu | 74 | còn lại |
| Lệch, tài liệu sai hoặc thiếu | 6 | E009 a, E015 c, E019, E032, E057 b, E073 b |
| Lệch do câu chữ mơ hồ | 1 | E064 d |
| Không giải được, thiếu dữ kiện, mâu thuẫn | 0 | |

Lỗi tính của người giải mù: 0 bài. 13 ý thuần chứng minh, cùng phần chứng minh trong E060 a và E067 c, ghi `can-nguoi-doc`; tôi chưa chấm lời chứng minh nào.

## Mọi chỗ lệch
| Mã | Giải mù | Tài liệu | Lỗi ở đâu | Đề nghị |
|---|---|---|---|---|
| E009 a | ≈ 69,3° (cos = √2/4) | ≈ 75,5° | **Tài liệu.** Thay CD = a, đề cho a√2. cos SCD = (a√2/2)/(2a) | `sua` |
| E015 c | Đúng | Sai | **Tài liệu, nhãn sai.** Lời giải của nó cũng ra 4a²/7 như phát biểu | `sua` |
| E019 | 3√3a²/4 | √3a²/2 | **Tài liệu.** Thiết diện là lục giác đều qua trung điểm sáu cạnh; tài liệu bỏ hai đỉnh trên AA', CC' nên thành hình chữ nhật | `sua` |
| E032 | (11 + 2√2)a² | (14 + 2√2)a² | **Tài liệu.** Đáy tính với đường cao 2a, đúng là AB = a | `sua` |
| E057 b | 3/4 | Chứng minh MHKI là hình bình hành | **Tài liệu, không trả lời câu hỏi.** CK/CD = BI/BD = BM/BA = 3/4 | `sua` |
| E073 b | Đoạn SK, vectơ SK = vectơ AB | I thuộc d = (SAB) ∩ (SCD) | **Tài liệu, thiếu giới hạn.** AMIS là hình bình hành nên vectơ SI = vectơ AM | `sua`; bài chỉ ghi "đường thẳng d" thì ghi riêng, không coi là sai hẳn |
| E064 d | Sai: mỗi cặp M, N có một thiết diện | Đúng: ba trường hợp | **Câu chữ của đề gốc, yêu cầu chép theo.** Thử 50.000 cặp M, N trên một đáy lồi: đúng ba trường hợp, nên ý tài liệu là đúng nếu nói rõ | Không chấm ý d, hoặc sửa chữ như dưới |

## Các chỗ nghi của Tiara (`YEU-CAU-T4-a.md` v1.00)
| Mã | Đồng ý? | Ghi chú |
|---|---|---|
| E009 a, E015 c, E019, E032, E057 b, E073 b | Đồng ý cả 6 | Giải mù ra cùng kết quả trước khi đọc ghi chú của Tiara |
| E003 | Đồng ý | (P) và (α) là một mặt phẳng; dùng một tên là đúng |
| E030 | Đồng ý | Không nắp thì R = h = ∛4 (phương án D); cần chữ "kín" |
| E036 | Đồng ý | A'D // B'C nên góc ACB' cũng đúng; cần chữ "có đỉnh tại A'" |
| E064 a–c | Đồng ý | O là tâm đáy thì ý a sai nói chung; định nghĩa thêm E, F, O là đúng |
| E064 d | Đồng ý là mơ hồ | Không chấm nếu giữ chữ cũ; có cách sửa để giữ được ý này |
| E069 | Đồng ý | Cần "hai đáy AB, CD" |
| E065 và E071 | Đồng ý là trùng | Xem mục Bài gần trùng |
| Mục 3 (chữ thêm / bớt) | Đồng ý | Không chỗ nào đổi đáp số của tài liệu. E056 a chỉ hỏi đáy lớn nên chuẩn chỉ giữ 75,96° |

## Yêu cầu phải sửa
Không yêu cầu nào thiếu dữ kiện hoặc lệch đề gốc. Một chỗ nên sửa trước khi khoá, một chỗ tuỳ chọn:

| Mã | Chữ hiện tại | Sửa thành | Vì sao |
|---|---|---|---|
| E064 d | "khi dựng thiết diện của hình chóp cắt bởi (AMN), ta xác định được ba thiết diện" | "tuỳ vị trí của M và N, việc dựng thiết diện của hình chóp cắt bởi (AMN) chia thành ba trường hợp" | Chữ cũ đọc được hai nghĩa. Sửa xong thì chuẩn ý d là Đ và cần nói đáy ABCD là tứ giác lồi |
| E063 (tuỳ chọn) | "điểm F trên cạnh CD" | "điểm F trên cạnh CD sao cho AF không song song với BC" | Nếu CD là đáy lớn và CF = AB thì AF // BC, giao điểm ở ý b không tồn tại |

## Bài gần trùng
- E065 và E071: cùng cấu hình, cùng hai ý, cùng đáp án. Nên tính một lần, hoặc báo số kèm ghi chú.
- So chữ đề gốc từng cặp trong 81 bài không thấy cặp nào khác quá 66 % giống nhau; các cặp giống nhất (E040/E042, E042/E053) hỏi điều khác nhau. Phép so chữ này không bắt được E065/E071 (đề viết khác chữ), nên có thể còn sót cặp trùng ý; đọc hết 81 bài tôi không thấy thêm.

## Đáp số đúng nhưng lời giải tài liệu có chỗ sai
| Mã | Chỗ sai |
|---|---|
| E011 c | Gõ "I thuộc CD", đúng là DN |
| E026 | Viết Sxq = 2πrl, đúng là πrl; r không đổi |
| E036 | Ghi căn cứ A'B'CD là hình bình hành, đúng là ACC'A' |
| E059 b | Kết luận gõ "SO", đúng là BE |
| E064 c | Mặt phẳng phụ ghi (AMN), đúng là (SAC) |
| E067 b | "Giao của Iy với SD", đúng là SA |
| E069 c | "I = MP ∩ NQ", đúng là MQ ∩ NP; "N → B" khi M → D, đúng là N → C |
| E072 b | Ghi giao tuyến "= A", "= H", "= E" và sai tên mặt phẳng |
| E073 a | Ghi (α) // (SAB) và MN // AB, đúng là (SAD) và AD |

## Cách đọc CHUAN-T4-a.jsonl
- 75 `giu`, 6 `sua`, 0 `bo`, 0 `bay`, 0 `can-nguoi-doc` ở mức bài. E064 là `giu` nhưng ý d ghi `can-nguoi-doc`.
- Trắc nghiệm ghi giá trị của phương án đúng. Bài nhiều ý ghi theo từng ý.

## Giới hạn
- Một người giải mù. Sáu chỗ `sua` đã được Tiara tính lại ra cùng kết quả (Tiara có xem tài liệu, không giải mù); theo PLAN v1.18 vẫn cần người thứ hai xác nhận danh sách trước khi khoá.
- Khớp nghĩa là cùng kết quả cuối; lời giải tài liệu chỉ đọc lướt (E021 chỉ xem phần đầu), nên bảng chỗ sai ở trên có thể chưa đủ.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: giải mù 81 bài, đối chiếu, đề nghị đáp án chuẩn | (QC) Alice |
| v1.01 | 2026-12-30 | 30/12/2026 01:09: Jarvis tính tay lại 6 bài "sua" (E009a, E015c, E019, E032, E057b, E073b), đồng ý cả 6; E064 sửa chữ yêu cầu; E073 b nhận cả hai cách ghi; E071 bỏ vì trùng E065. KHOÁ lô a | (Delivery Lead) Jarvis Main |
| v1.02 | 2026-12-30 | 30/12/2026 01:16: bỏ E033 vì trùng D008 của bộ chỉnh | (Delivery Lead) Jarvis Main |
