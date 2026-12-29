# Yêu cầu bằng lời cho E163–E243 bộ T4 (K-GEOSOL268)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T4-c.jsonl` (81 dòng, lập từ `BENCH-T4.jsonl`). Luật viết: `YEU-CAU.md` v1.01.
Kiểm: `python3 kiem_yeu_cau.py BENCH-T4.jsonl YEU-CAU-T4-c.jsonl E163 E243` → 81 yêu cầu · kiểu gõ 49 đủ dấu, 20 viết tắt, 12 không dấu · trùng liền dài nhất 12 chữ · lỗi 0.

## Đáp án tài liệu sai (không sửa bộ bài; người chấm cần phân xử trước khi khoá)
Tôi tính tay; chưa có người thứ hai tính lại.

| Mã | Tài liệu | Tính lại | Lý do |
|---|---|---|---|
| E167 d | KD/KI = 1/2 | **1** | E = AC ∩ DM có ED/EM = 1/2. Menelaus trong tam giác DIM với S, K, E: (DK/KI)·(IS/SM)·(ME/ED) = 1, IS/SM = 1/2, ME/ED = 2. Toạ độ cũng cho K là trung điểm DI |
| E207 b | √15/5 | **√33/11** | Lời giải viết SM² = SA² − AM²; đúng là SA² + AM² = 11a²/4. sin = AM/SM = √3/√11 |

## Đề gốc thiếu, sai chữ hoặc không xác định
| Mã | Vấn đề | Trong yêu cầu đã làm gì |
|---|---|---|
| E167 | "Trên cạnh AD ... AM = 2MB": M phải thuộc AB, giữ AD thì vô nghĩa | Ghi AB |
| E188 | Tỉ số thứ ba ghi CN/CC' = 1/4, N lại thuộc BB'; lời giải dùng CP/CC' = 1/4 | Ghi CP/CC' (cả trong `so_lieu`) |
| E194 | Không nói lăng trụ đều mấy cạnh; phương án D bị hỏng (".."), không phương án nào bằng 2/π | Thêm "tứ giác" theo lời giải. Đáp số 2/π |
| E177 | Gọi I.MNPQ là "khối nón" (phải là khối chóp); đáp số theo V nhưng đề không định nghĩa V | Ghi khối chóp, thêm "khối hộp thể tích V" |
| E231 | "Khoảng cách xa nhất giữa hai vùng phủ sóng" sai nghĩa (chỉ có một vùng); lời giải ghi "R = 6" trong khi R = 3 | Ghi "giữa hai điểm cùng thuộc vùng phủ sóng". Đáp số 6 đúng |

## Đáp số đúng, lời giải tài liệu có chỗ sai
| Mã | Chỗ sai |
|---|---|
| E233 | Biểu thức trung gian cho ≈ 43,51; giá trị đúng ≈ 44,33. Làm tròn đều ra 44 |
| E238 | Ghi vectơ AC = (2; −2; 4), đúng là (2; −2; 9); độ dài √89 và đáp số 3148 đúng |

## Đã thêm hoặc bớt chữ để đáp số duy nhất
| Mã | Đã làm |
|---|---|
| E170 | Hỏi mặt phẳng "đi qua 3 đỉnh của hình hộp" thay cho bốn phương án |
| E191 | Chốt chiều tỉ số: phần chứa S chia phần còn lại (theo đáp án 4/5) |
| E196 | Nhiều vectơ là vectơ đối của AA': nêu bốn vectơ cần chọn, đảo thứ tự |
| E199 | Nhiều đường vuông góc BC': hỏi "đường chéo nào của mặt ADD'A'" |
| E209 | Hỏi mặt phẳng "chứa 4 đỉnh của hình lập phương" |
| E217 | (SAB), (SAD) cũng vuông góc đáy: nêu bốn mặt phẳng cần chọn |
| E226, E230 | Nêu bốn khả năng, đảo thứ tự |
| E238 | Ghi rõ đơn vị mét và dây nối thẳng từ D đến từng vị trí |

Câu trắc nghiệm mà nội dung nằm ở khẳng định (E163, E168, E169, E202, E204, E206, E211, E212, E214, E218, E219, E222, E224, E229) nêu bốn điều cần xét, đánh số, đảo thứ tự, không chữ cái.

## Ghi chú về script kiểm
Script dò lộ đáp án so chuỗi với phương án đúng, nên báo cả khi đáp án chỉ nằm trong danh sách bốn điều cần xét. Ở E217 (viết "SAC" không ngoặc) và E230 (viết bộ điểm trong ngoặc nhọn) cách viết này khiến script không dò được; hai bài này đã soát bằng mắt: nêu đủ bốn, không nói cái nào đúng.

## Bài gần trùng nhau
| Cặp / nhóm | Giống |
|---|---|
| E175, E176 | Chỏm cầu cao R/2, cùng đáp số 5πR³/24 |
| E231, E232 | Cùng bối cảnh vùng phủ sóng, hỏi đường kính mặt cầu |
| E183, E184 | Thay số vào công thức thể tích |
| E211, E212, E217, E218 | Nhận biết quan hệ vuông góc trên chóp đáy tứ giác |
| E224, E229 | Mệnh đề về hình lăng trụ |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 81 yêu cầu, bài gốc có vấn đề, bài đã thêm/bớt chữ, bài gần trùng | (QC) Tiara |
