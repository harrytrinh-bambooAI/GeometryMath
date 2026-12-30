# Yêu cầu và khoá đáp án cho H001–H103 bộ T7 (K-GEOSOL293)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-a.jsonl`, `CHUAN-T7-a.jsonl` (103 dòng mỗi tệp, lập từ `BENCH-T7.jsonl`). Luật viết: `YEU-CAU.md` v1.01.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-a.jsonl H001 H103` → 103 yêu cầu · kiểu gõ 62 đủ dấu, 25 viết tắt, 16 không dấu · trùng liền dài nhất 9 chữ · lỗi 0.

## Khoá đáp án: giữ 97 · sửa 4 · bỏ 2
Đã giải lại cả 103 bài từ đề. Kiểm máy (toạ độ hoặc số): H014, H022, H033, H034, H037, H042, H043, H046, H049, H060, H061, H063, H068, H071, H075, H078, H092, H097, H098, H099, H102, H103; các bài còn lại tính tay. Ý chứng minh (H035b, H045a, H047b) chỉ soát lập luận, người chấm phải đọc. Chưa có người thứ hai tính lại.

| Mã | Trạng thái | Tài liệu | Chuẩn | Phép tính |
|---|---|---|---|---|
| H014 | sửa | x = √3/2 | **x = 1/2** | S thiết diện = √3x; nửa S(SAD) = √3/2 |
| H033 | sửa | ý d Đúng | **ý d Sai** | S1/S2 = (5/6)² = 25/36, đề ghi 25/26 |
| H054 | sửa | 16π (D) | **64π (B)** | πR = 4π nên R = 4, S = 4πR² |
| H075 | sửa | 100°; 100° | **80°; 80°** | góc giữa hai đường thẳng = 180° − 100° |
| H029 | bỏ | Đ S S Đ | không xác định | tam giác A'AB cân không nói tại đỉnh nào (đáp án ngầm coi cân tại A') |
| H045 | bỏ | k/(k+1) | ý b không xác định | P, mặt phẳng cắt và k không được định nghĩa (thêm P ∈ AC, k = AM/MB thì ra k/(k+1)) |

## Câu đúng / sai: khoá theo ý của đề gốc
Yêu cầu đã đảo thứ tự và bỏ chữ cái, người chấm phải so theo **nội dung** mệnh đề (tra `y_chu` trong bộ bài).

| Mã | Đáp án theo ý gốc |
|---|---|
| H025 | a=Đ · b=S · c=S · d=S |
| H026 | a=S · b=Đ · c=Đ · d=Đ |
| H027 | a=S · b=Đ · c=Đ · d=S |
| H029 | a=Đ · b=S · c=S · d=Đ |
| H030 | a=Đ · b=Đ · c=S · d=S |
| H031 | a=Đ · b=S · c=S · d=Đ |
| H032 | a=Đ · b=Đ · c=S · d=Đ |
| H033 | a=S · b=S · c=Đ · d=S |
| H038 | a=Đ · b=S · c=S · d=Đ |
| H057 | a=Đ · b=S · c=Đ · d=Đ |

## Chỗ đã bổ sung hoặc bớt
| Mã | Trong yêu cầu đã làm gì |
|---|---|
| H063, H071 | Đề chỉ ghi "mặt đáy"; ghi rõ thùng có đáy và nắp (đúng cách tính của tài liệu; một đáy sẽ ra số khác) |
| H068 | Ghi "tính cả đáy và nắp" |
| H099 | Ghi AH, AK là đường cao trong tam giác SAB, SAC (đề ghi "H, K lần lượt là đường cao") |
| H041 | Đề gọi tứ diện là "hình chóp"; ghi tứ diện |
| H045 | Bỏ bốn phương án của nguồn; giữ nguyên chỗ thiếu (bài bỏ) |
| H029 | Giữ nguyên chỗ thiếu (bài bỏ) |
| H033 | Giữ nguyên số 25/26 của đề |

## Bài gần trùng trong lô
| Cặp | Mức |
|---|---|
| H035 · H047 | cùng bài |
| H037 · H051 | cùng bài |
| H033 · H040 | cùng cấu hình, H040 là ý S1/S2 của H033 |
| H085 · H086 | cùng hình, đổi đường thẳng thứ hai |
| H089 · H090 | cùng bài (TN và tự luận) |
| H072 · H074 | cùng bài (công thức mặt cầu) |
| H008 · H013 | cùng mô hình, đổi tỉ số và chiều hỏi |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 103 yêu cầu, khoá đáp án, bài sửa và bỏ | (QC) Jennie |
