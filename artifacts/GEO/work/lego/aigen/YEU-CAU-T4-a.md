# Yêu cầu bằng lời cho bộ đo cuối T4, lô a: E001–E081 (K-GEOSOL266)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T4-a.jsonl` (81 dòng; 49 đủ dấu, 19 viết tắt, 13 không dấu). Kiểm: `python3 kiem_yeu_cau.py BENCH-T4.jsonl YEU-CAU-T4-a.jsonl E001 E081` (thoát 0, trùng liền dài nhất 10 chữ, 0 lỗi).

Không đưa tệp này hoặc nội dung T4 cho người viết lệnh AI. Đề nghị dưới đây chưa sửa vào bộ bài; người chấm / người khoá đáp án quyết.

## 1. Nghi đáp án tài liệu sai (người soát tính lại)
| Mã | Tài liệu | Tính lại | Lý do |
|---|---|---|---|
| E009 a | ≈ 75,5° | ≈ 69,3° (cos = √2/4) | Lời giải lấy CD = a, đề cho cạnh đáy a√2 |
| E015 c | Sai | Đúng | S = 4a²/7, chính lời giải tài liệu cũng ra 4a²/7. a Đ, b S, d S giữ nguyên |
| E019 | (√3/2)a², thiết diện là hình chữ nhật | (3√3/4)a² | Mặt trung trực của đường chéo BD' cắt lập phương theo lục giác đều cạnh a√2/2 |
| E032 | (14+2√2)a² | (11+2√2)a² | Mỗi đáy hình thang là 3a²/2, lời giải cộng hai đáy thành 6a² thay vì 3a² |
| E057 b | Chỉ chứng minh MHKI là hình bình hành | KC/CD = 3/4 | Đáp án không trả lời câu hỏi tỉ số |
| E073 b | "I thuộc d = (SAB) ∩ (SCD)" | Đoạn thẳng từ S, song song AB, cùng hướng AB, dài bằng AB | Đáp án thiếu phần giới hạn |

## 2. Đề gốc thiếu dữ kiện, mâu thuẫn hoặc mơ hồ
| Mã | Vấn đề | Trong yêu cầu đã làm gì |
|---|---|---|
| E003 | Đề đặt mặt phẳng (P) rồi hỏi về (α) | Dùng một tên (P) |
| E036 | Không còn phương án thì góc DA'C' và ACB' đều đúng | Thêm "góc có đỉnh tại A'" (gợi ý nhẹ) |
| E064 | E, F, O không được định nghĩa trong đề (chỉ có trong lời giải); hiểu O là tâm đáy thì ý a sai | Thêm E = SM ∩ BC, F = SN ∩ CD, O = AC ∩ EF. Ý d "ba thiết diện" vẫn mơ hồ (ba trường hợp, không phải ba thiết diện cho một cặp M, N): đề nghị không chấm ý d |
| E069 | Không nói hai đáy của hình thang | Thêm "hai đáy AB, CD" |
| E030 | Không nói thùng có nắp hay không; không nắp thì ra phương án D | Thêm "kín, có cả đáy và nắp" |

E065 và E071 gần như cùng một bài (cùng cấu hình, cùng hai ý); người chấm cân nhắc tính một lần.

## 3. Đã thêm hoặc bớt chữ để đáp số duy nhất hoặc thay cho phương án
| Mã | Thay đổi |
|---|---|
| E017 | "gần số nào nhất" thành "làm tròn một chữ số thập phân" |
| E018 | Nói rõ E, F nằm ngoài đoạn, phía sau C và D |
| E025 | Nói rõ đỉnh nón là một đỉnh tứ diện, đáy ngoại tiếp mặt đối diện |
| E026 | Thêm "không nắp", "ít giấy nhất tức diện tích xung quanh nhỏ nhất" |
| E033 | Giữ làm tròn hàng phần trăm của đề |
| E041 | Thêm "đơn vị độ, một chữ số thập phân" |
| E043 | Thêm "gần đúng một chữ số thập phân" |
| E056 | Thêm "trụ rỗng xuyên suốt, cùng trục"; ý a hỏi "mặt đáy lớn" (đáy nhỏ cho góc bù) |
| E061, E062 | Thay phương án bằng yêu cầu mô tả giao điểm qua các đường đã cho |
| E078, E080 a | Ghi rõ "hình chiếu vuông góc" |
| E081 | Thêm "M khác A" (tại A thiết diện suy biến) |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 81 yêu cầu, danh sách bài gốc có vấn đề và chỗ đã chỉnh chữ | (QC) Tiara |
