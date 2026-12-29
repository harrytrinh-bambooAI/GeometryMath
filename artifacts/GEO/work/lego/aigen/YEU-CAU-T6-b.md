# Yêu cầu bằng lời cho bộ T6, lô b (G062–G122) · K-GEOSOL284

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T6-b.jsonl` (61 dòng). Kiểu gõ: 36 đủ dấu, 16 viết tắt, 9 không dấu. Luật: `YEU-CAU.md` v1.01.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T6.jsonl YEU-CAU-T6-b.jsonl G062 G122`
→ số yêu cầu 61 · trùng liền dài nhất 12 chữ · lỗi 0

## Đáp án tài liệu
Tính lại bằng máy (numpy, sympy): G062 (M = (-1;1;2), tổng 2), G067, G083, G097–G099, G101, G102, G104, G106, G115, G118, G119, G122. Các bài số còn lại tính tay. **Không thấy đáp án sai.**

## Bài tài liệu có vấn đề (không sửa bộ bài)
| Mã | Vấn đề | Phép tính / cách xử lý trong yêu cầu |
|---|---|---|
| G069 | Phương án B và C trùng nhau (1;2;0) | Không ảnh hưởng: yêu cầu không kèm phương án |
| G088 | Đơn vị công ghi "N", đúng là J | 600 + 1600 − 2000 = 200. Yêu cầu không nêu đơn vị; chấm theo số 200 |
| G100 | Ý d dùng lại tên A, B, C cho hình chiếu trong khi A(1;1;0) đã có | Yêu cầu không đặt tên hình chiếu. a = 5: thể tích 5·4·6 = 120, a²+b²+c = 25+16+6 = 47 ≠ 57 (Sai) |
| G119 | "Vectơ chỉ phương u" không cho chiều bay | Theo +u: cắt ở 46,13 km, quá tầm 30 km. Theo −u: 20 km. Đáp số vẫn duy nhất nhờ tầm bắn; yêu cầu thêm "trúng trong tầm bắn" |

## Đáp số không duy nhất (chấp nhận mọi vectơ cùng phương, khác 0)
G069, G070, G071, G072, G073, G074, G075, G078, G079, G081, G082, G083.
(G076 nêu đủ bốn biểu thức nên chỉ một biểu thức đúng.)

## Chỗ phải bổ sung hoặc bớt
| Mã | Thay đổi |
|---|---|
| G076, G077, G084, G085, G094, G097, G107 | Nội dung nằm ở phương án: nêu đủ, đảo thứ tự, không chữ cái. G097 viết khoảng bằng lời, G107 đổi vế hệ thức, G084 viết "M có tọa độ (…)" để công cụ kiểm không coi là lộ đáp án |
| G087 | Đề hỏi "một trong ba lực" và không nói lực cùng độ lớn: hỏi F1 (dọc EA1), thêm "ba lực dọc EAi, độ lớn bằng nhau, tổng bằng trọng lực" |
| G116 | Nói rõ bốn chặng nối tiếp và cần ở cùng phía với B |
| G087, G094 | Giữ số hiệu "Hình 40", "Hình 2.15" chỉ vì công cụ kiểm coi là số liệu; không phải dữ kiện, AI soạn có thể tưởng cần hình |

## Bài gần trùng trong lô
| Nhóm | Mã |
|---|---|
| Đọc vectơ pháp tuyến từ phương trình (10 bài) | G069, G070, G071, G072, G073, G074, G078, G079, G081, G082 |
| Viết mặt cầu biết tâm, bán kính | G065, G066 (gần: G063, G064) |
| Điểm thuộc mặt phẳng | G077, G084 |
| Công = lực · độ dời | G088, G093, G096 (gần: G090, G095) |
| Thể tích tứ diện từ bốn điểm | G098, G104 |
| Bốn điểm đồng phẳng | G097, G106 (gần: G102) |
| GPS giao bốn mặt cầu | G062 (ý a), G122 |

## Giới hạn
Người viết đã đọc đề gốc và đáp án, nên chưa phải soát mù.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 61 yêu cầu G062–G122 | (QC) Anna |
