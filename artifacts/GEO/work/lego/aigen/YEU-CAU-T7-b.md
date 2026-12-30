# Yêu cầu và đáp án chuẩn lô T7 b, H104–H206 (K-GEOSOL294)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-b.jsonl` (103 dòng), `CHUAN-T7-b.jsonl` (103 dòng: 98 giữ, 5 sửa, 0 bỏ). Luật viết: `YEU-CAU.md` v1.01. Không gọi API AI.

## Kết quả lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-b.jsonl H104 H206`

`số yêu cầu 103 · kiểu gõ {'du_dau': 62, 'viet_tat': 26, 'khong_dau': 15} · trùng liền dài nhất 9 chữ · lỗi 0`

## Bài sửa đáp án (cần người thứ hai tính lại)
| Mã | Tài liệu | Chuẩn | Phép tính |
|---|---|---|---|
| H110 | 6/√185; 3√5/10 | 6√149/149; 3√11/11 | Tài liệu đưa sin. a) d(A,HD)=6/√37, SA=√5, tan=(6/√37)/√(149/37). b) d(B,HC)=6/√10, SB=√8, tan=√(18/5)/√(22/5) |
| H121 | 54,7 | 50 | Đề ghi "làm tròn đến hàng chục": arctan√2=54,74° → 50. Nếu là gõ nhầm "hàng phần chục" thì 54,7 đúng; người duyệt quyết |
| H142 | EI, EK, IM, KN | MN, IM, NK, KE, EI | Thiếu giao tuyến với mặt đáy (đoạn MN của d) |
| H158 ý c | (2a−s)/4·√(3s²−8as) | (2a−s)/4·√(3s²−8as/3) | MN²=s²−as, chênh đáy x−y, h²=3s²/4−2as/3. Công thức tài liệu âm trong căn tại s=3a/2; công thức sửa khớp tính toạ độ ở 3 bộ (x, y) |
| H174 | A (ADC) | ABC | Phương B'B: A'→A, B'→B, C'→C |

Bài bỏ: không có.

## Chỗ phải bổ sung hoặc đổi chữ so với đề
| Mã | Vấn đề | Trong yêu cầu |
|---|---|---|
| H122 | Không ghi đơn vị, cách làm tròn (đáp án 54) | Thêm "bằng bao nhiêu độ, làm tròn đến số nguyên" |
| H144 | Thiếu "M thuộc cạnh AC" | Thêm "M nằm trên cạnh AC" |
| H154 | "Giao tuyến của SI và (MBC)" là chữ sai | Ghi "giao điểm" |
| H159 | Gọi cạnh bên AA', BB', CC' là "đường cao" (chữ này làm mệnh đề sai theo nghĩa chặt) | Ghi "đường thẳng chứa các cạnh bên"; khoá Đúng |
| H173 | "Hình tam giác đều S.ABC" | Ghi "hình chóp tam giác đều" |
| H184 | "(BDD'C')" không phải mặt phẳng | Ghi (BDD'B'); khoá Đúng |
| H201 | M trên đoạn AB, đầu mút cho thiết diện suy biến | Thêm "khác A, B" |
| H204 | M, N, P ở đầu mút cho thiết diện khác | Thêm "không trùng đầu mút" |
| H198 | M trùng đầu mút cho hình suy biến | Thêm "khác S, B" |
| H172 | M trùng S hoặc B | Thêm "khác 2 đầu" |

Ghi chú chấm:
- Câu đúng/sai và câu trắc nghiệm liệt kê khẳng định đã đảo thứ tự. Khoá a–d trong `CHUAN` theo thứ tự đề gốc, `ly_do` chép đầu từng mệnh đề. Chấm theo nội dung, không theo chữ cái.
- H166 và H195: diễn đạt lại một phương án (H166 "hình thang" ghi là "tứ giác chỉ có một cặp cạnh đối song song", H195 đảo thứ tự ba loại hình) vì lệnh kiểm coi là lộ kết quả.
- H178: nhận AA', BB' hoặc CC'. H192: tên thiết diện đúng là NBCP (tài liệu ghi MNCD).

## Bài gần trùng trong lô
| Cặp | Mức |
|---|---|
| H147 – H148 | Cùng bài |
| H149 – H152 | Cùng bài |
| H168 – H179 | Cùng bài, cùng bốn mệnh đề |
| H182 – H185 | Cùng bài |

Đề nghị người đọc kết quả tính mỗi cặp là một bài khi so theo dạng.

## Giới hạn
- 103/103 đã giải lại từ đề trước khi mở đáp án tài liệu, không còn bài nào chưa giải. Đây là một người giải, chưa phải hai người độc lập.
- Kiểm bằng máy chỉ cho phần có số: H110, H117, H121, H122, H131, H138, H158. Các bài còn lại tính tay; bài dựng hình / chứng minh soát bằng lập luận.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 103 yêu cầu, 103 đáp án chuẩn | (QC) Helen |
