# Soát 80 yêu cầu T4 lô d (E244–E323) bằng giải mù (K-GEOSOL276)

Phiên bản: v1.01 · 2026-12-30

Tệp: `GIAI-MU-T4-d.jsonl` (bài giải, commit 6fd7eaeb, trước khi mở bài gốc) · `CHUAN-T4-d.jsonl` (đáp án chuẩn đề nghị khoá). Không đưa tệp này cho người viết lệnh AI.

## Cách làm
- Giải chỉ từ lời yêu cầu. Bài phải tính thì tính lại bằng sympy trên toạ độ; bài đọc hệ số, đổi dấu toạ độ thì đọc trực tiếp. Sau commit mới mở `BENCH-T4.jsonl`. Bài giải mù không sửa lại.
- Bản mù trùng từng chữ với `YEU-CAU-T4-d.jsonl` (so bằng script).

## Số khớp / lệch
| Kết quả | Số bài | Mã |
|---|---|---|
| Khớp tài liệu | 76 | còn lại |
| Lệch, tài liệu sai | 4 | E265, E285 b, E295 a, E306 a |
| Không giải được, thiếu dữ kiện, mâu thuẫn | 0 | |

Lỗi tính của người giải mù: 0 bài. Lô này không có ý chứng minh.

## Mọi chỗ lệch
| Mã | Giải mù | Tài liệu | Lỗi ở đâu | Đề nghị |
|---|---|---|---|---|
| E265 | 60 (60,21) | 61 (61,03) | **Tài liệu.** Đổi chỗ hướng Nam và hướng Đông của máy bay thứ hai: ghi (-30;-25;1), đúng là (-25;-30;1) | `sua` |
| E285 b | 4y + 7z - 5 = 0 | 4y + z + 13 = 0 | **Tài liệu.** Trừ hai phương trình ra -B + 4C = 0, đúng là -7B + 4C = 0; mặt phẳng của tài liệu không chứa N | `sua` |
| E295 a | Sai | Đúng | **Tài liệu, dòng đáp án.** Lời giải của chính tài liệu ra (74;15;-53), khác (74;15;53) | `sua` |
| E306 a | D'(3;4;-6) | D'(1;-1;1) | **Tài liệu.** Thay toạ độ C vào chỗ của C', nên D' trùng D | `sua` |

Lời giải tay đầy đủ nằm ở `ly_do` trong `CHUAN-T4-d.jsonl`.

Khác cách làm, không tính là lệch: E319. Tài liệu đo theo mặt đất (khoảng 8194 km), tôi đo đoạn thẳng (khoảng 7640 km). Cả hai nhỏ hơn 8272 km nên cùng kết luận "thu được". Người chấm nhận cả hai cách.

## Các chỗ nghi của Anna (`YEU-CAU-T4-d.md` v1.00)
| Mã | Đồng ý? | Ghi chú |
|---|---|---|
| E265, E285 b, E295 a, E306 a | Đồng ý cả 4 | Giải mù ra cùng kết quả trước khi đọc ghi chú của Anna |
| E265, E305 (script báo thiếu số) | Đồng ý là báo sai | Yêu cầu có đủ "0,7" và "27,5" |
| E314 | Đồng ý | Hình hộp bất kì thì góc không xác định; có "chữ nhật" thì 90° |
| E273 | Đồng ý | Lời mới rõ nghĩa, 3 km |
| E251, E252 | Đồng ý | 18,435° và 20,375°, làm tròn đúng như tài liệu |
| E248, E299 | Đồng ý | Có chốt thì chỉ một đáp án đúng |
| E262, E311 | Đồng ý | Không nói cạnh bên thì phải đoán cách đặt tên đỉnh |
| E267 | Đồng ý | Ba mặt cầu có đúng một điểm chung (100;200;50), khớp z = 50 |
| E305 | Đồng ý | 98,5 |
| E307 c | Đồng ý | Hai vectơ không cùng phương, đáp án vẫn Sai |
| E321 | Đồng ý | Bán kính 3 và 5, chạm khi hình chiếu hai tâm cách nhau √60; bỏ qua độ cao thì ra 1,89 |
| E247, E320 | Đồng ý | Chỉ một đường, một điểm thoả |
| E281, E285, E286 | Đồng ý | Hai ý độc lập, đọc không nhầm |
| E294, E296, E298 a | Đồng ý | Nhận mọi vectơ cùng phương khác 0 |
| E309, E311 | Đồng ý là một bài | Đề nghị `bo` E311 |
| E271, E272; E278, E283; E244, E246 a; E247, E248; E294, E296; E310, E313, E314; E261, E264 | Không coi là trùng | Cùng dạng nhưng khác số liệu, khác hình hoặc khác điều hỏi |

## Yêu cầu phải sửa
Không có. Không yêu cầu nào thiếu dữ kiện hay mâu thuẫn. Chỗ khác đề gốc đều là chỗ Anna đã ghi và tôi đồng ý.

## Bài gần trùng
| Cặp | Mức trùng | Đề nghị |
|---|---|---|
| E309 và E311 | Cùng hình lập phương, cùng góc giữa vectơ AB và đường chéo đáy, chỉ đổi tên đỉnh, cùng 45° | `bo` E311, tính E309 |
| E271 và E272 | Cùng câu hỏi đọc tâm và bán kính, khác tâm | Giữ cả hai, ghi chú khi báo số |
| E278 và E283 | Cùng bối cảnh vùng phủ sóng, khác tâm, E283 phải đổi 5000 m ra km | Giữ cả hai, ghi chú khi báo số |

Chỉ so trong lô d; chưa so với lô a, b, c và bộ chỉnh T4C (ngoài phạm vi thẻ).

## Đáp số đúng nhưng lời giải tài liệu có chỗ sai
| Mã | Chỗ sai |
|---|---|
| E247 | Thừa dòng "(-2;-1;-1) = -(2;1;1)" không thuộc bài |
| E270 | "E là trung điểm của AC", đúng là AC' |
| E289 | "2x + 9y - 15z - 4 = 0" và "… - 12 = 0", đúng là -9 và -27; tổng -12 vẫn đúng |
| E311 | "AEGC là hình vuông", đúng là hình chữ nhật (a và a√2) |

## Cách đọc CHUAN-T4-d.jsonl
- 75 `giu`, 4 `sua`, 1 `bo`, 0 `bay`, 0 `can-nguoi-doc`.
- Trắc nghiệm ghi giá trị của phương án đúng; chữ cái chỉ còn ở `dap_an_tai_lieu`. Đúng sai ghi Đ, S theo từng ý.
- E244, E246 a: nhận mọi phương trình của cùng đường thẳng. E284, E285, E286, E287, E292, E300 b: nhận mọi phương trình tương đương; E287 phải đủ hai mặt phẳng.

## Giới hạn
- Một người giải mù. Bốn chỗ `sua` Anna cũng tính ra cùng kết quả, nhưng Anna có xem tài liệu; theo PLAN v1.18 cần người thứ hai xác nhận trước khi khoá.
- Khớp nghĩa là cùng kết quả cuối. Lời giải tài liệu chỉ đọc lướt, phần lớn bị cắt ở 420 chữ đầu, nên bảng chỗ sai có thể chưa đủ.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: giải mù 80 bài, đối chiếu, đề nghị đáp án chuẩn | (QC) Alice |
| v1.01 | 2026-12-30 | 30/12/2026 01:25: Jarvis tính tay lại E265, E285 b, E295 a, E306 a, đồng ý cả bốn; đồng ý bỏ E311. KHOÁ lô d | (Delivery Lead) Jarvis Main |
