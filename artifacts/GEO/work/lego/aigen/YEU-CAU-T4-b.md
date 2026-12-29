# Yêu cầu bằng lời cho bộ đo T4, lô E082–E162 (K-GEOSOL267)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T4-b.jsonl` (81 dòng, lập từ `BENCH-T4.jsonl`). Luật viết: `YEU-CAU.md` v1.01. Kiểm: `python3 kiem_yeu_cau.py BENCH-T4.jsonl YEU-CAU-T4-b.jsonl E082 E162`, thoát 0, 0 lỗi, trùng liền dài nhất 9 chữ. Kiểu gõ: 49 đủ dấu, 20 viết tắt, 12 không dấu.

Tệp này nhắc nội dung bài T4: không đưa cho người viết lệnh AI.

## Bài gốc có vấn đề (không sửa bộ bài)
Đáp án dưới đây do người viết yêu cầu tính lại, chưa phải giải mù. Cần người thứ hai tính tay trước khi khoá đáp án chuẩn.

| Mã | Tài liệu | Vấn đề | Tính lại |
|---|---|---|---|
| E117 | √190·a/5 | Đáp án **sai**: AH (A đến DM) = 3a/√10, không thể lớn hơn AD = a | 7√10·a/10 (≈ 2,214a) |
| E119 | 2,8 | Đáp án **sai**, cùng hình với E117 (cạnh 1, SA = 2) | ≈ 2,2 |
| E120 b | 3√3·a/2 | Đáp án **sai**: tam giác A'BC' đều cạnh 3a√2 | 3√6·a/2 |
| E131 c | 7√5·a²/8 | Đáp án **nghi sai** (cạnh đáy 2a, cao 3a; đã tính toạ độ) | 7√327·a²/36 (≈ 3,516a²) |
| E143 | 7πa² | **Mâu thuẫn**: hỏi thể tích nhưng phương án và đáp án đều theo a² (kiểu diện tích) | thể tích 7√21·πa³/2; diện tích là 21πa² |
| E155 c | đường thẳng qua S song song AD | **Thiếu giới hạn**: M chạy trên cạnh BC thì I chỉ chạy trên đoạn SS', vectơ SS' = AD | đoạn SS' |
| E153 b | P = SE ∩ SC, E = SO ∩ ND | Lỗi chữ trong đáp án: hai đường SE, SC chỉ gặp nhau tại S; O không định nghĩa. Hình dạng SIBA vẫn đúng | P = SC ∩ (AND) |
| E138 | 2a√3/3 | Đề đòi làm tròn trong khi kết quả còn tham số a | ≈ 1,15a |

## Đã thêm, bớt hoặc sửa chữ để đáp số duy nhất
| Mã | Vấn đề của đề gốc | Trong yêu cầu đã làm gì |
|---|---|---|
| E100 | Điểm K (ý b) không định nghĩa | Thêm K = IJ ∩ SL; gọi tên L = AD ∩ BC trước bốn ý |
| E103 | "Đáy là hình thang", không nói đáy nào; I, K là trung điểm AD, BC | Ghi hai đáy là AB và CD |
| E110 | Không nói lăng trụ đứng hay đều: khoảng cách không xác định | Ghi "lăng trụ tam giác đều" |
| E127 | Điểm H không định nghĩa | Thêm H là trung điểm AB |
| E129 a | "MN/C" lỗi chữ | Ghi MN song song BC |
| E131 b, c | Ý b, c cần cạnh đáy và chiều cao tìm ở ý trước | Nói rõ dữ kiện ý trước dùng tiếp |
| E138 | Làm tròn với tham số a | "hệ số của a làm tròn đến hàng phần trăm" |
| E145 | "Lăng trụ đều" không nói mấy cạnh đáy | Ghi "lăng trụ tam giác đều" |
| E148 | Ký hiệu lẫn A1 và A' | Ghi thống nhất ABC.A'B'C' |
| E155 | "Trên BC, AD, SD" | Ghi "trên các cạnh" |
| E162 | "Trên cạnh PD lấy điểm P" | Ghi cạnh BD |
| E093 | Không tả đáy | Ghi "đáy là tứ giác ABCD bất kỳ" |

E149, E150, E160 (khẳng định nằm ở phương án): nêu bốn điều cần xét, không chữ cái, đảo thứ tự.

## Ghi chú khi chấm
- Gần trùng nhau: E087 với E099; E151 với E153; E117 với E119.
- E122: ghi "30^0 (30 độ)" vì script coi số 0 trong "30^0" của số liệu gốc là một số phải có. Không sửa script.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 81 yêu cầu E082–E162, danh sách bài gốc có vấn đề | (QC) Anna |
