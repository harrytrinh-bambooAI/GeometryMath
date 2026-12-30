# Yêu cầu và đáp án chuẩn lô T7 e, H413–H514 (K-GEOSOL297)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-e.jsonl` (102 dòng), `CHUAN-T7-e.jsonl` (102 dòng). Luật viết: `YEU-CAU.md` v1.01.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-e.jsonl H413 H514`

`số yêu cầu 102 · kiểu gõ {'du_dau': 63, 'viet_tat': 25, 'khong_dau': 14} · trùng liền dài nhất 7 chữ · lỗi 0`

## Đáp án chuẩn: giữ 101 · sửa 0 · bỏ 1
102 bài đã giải lại theo đề trước khi mở đáp án tài liệu. Tính bằng tay theo toạ độ / công thức, không chạy CAS. Bài chứng minh, dựng hình: kiểm kết luận và điểm dựng, không viết lại toàn bộ chứng minh. Đây không phải soát mù.

| Mã | Trạng thái | Phép tính |
|---|---|---|
| H509 | bỏ | Đề không cho vị trí ngang của máy bay B. 3,5 giờ (|120t − 420| = 0) chỉ đúng khi tự coi B xuất phát ngay dưới điểm A bắt đầu bay nam; lời giải tài liệu cũng phải giả thiết như vậy. Yêu cầu vẫn ghi giả thiết này để chấm được nếu người duyệt đổi ý |

## Bổ sung hoặc bớt trong yêu cầu
| Mã | Vấn đề đề gốc | Đã làm |
|---|---|---|
| H506 | Hướng bức tường và vị trí cột chống chỉ suy được từ hình. Ý b phụ thuộc giả thiết cột giữ nguyên chỗ (cao 15 còn 12,46 m) | Thêm "bình nằm trong khoảng giữa tường và tấm chắn", "các cột chống giữ nguyên chỗ". Giữ đáp án; nên có người thứ hai xem |
| H509 | Xem trên | Thêm giả thiết vị trí của B |
| H484, H486, H488, H489, H495, H499, H504, H505, H508, H509, H511, H513 và các câu hỏi số / hình khác | Trắc nghiệm có phương án | Hỏi thẳng giá trị, không nêu phương án |
| Trắc nghiệm có nội dung ở khẳng định (ví dụ H414 trở đi: H420–H424, H482, H487, H491, H498) | Nội dung nằm ở phương án | Nêu đủ bốn khẳng định, đảo thứ tự, đánh số (1)–(4); `dap_an_chuan` là nội dung khẳng định đúng, không theo chữ cái |
| Câu đúng sai | | Giữ thứ tự ý gốc: (1)–(4) ứng với a–d |
| H510 | Ý d viết "M, N" nhưng hỏi |MA − MB| | Giữ như đề; MA = MB là mặt trung trực của AB nên 2a − 2b − c duy nhất |
| H460 | Đáp án tài liệu chỉ ghi ý c, d (a, b là chứng minh) | Không đổi |
| H492 | Hình biểu diễn đường tròn có thể suy biến thành đoạn thẳng | Theo sách giáo khoa: elip |

## Bài gần trùng trong lô
Cùng khuôn, khác số hoặc khác câu hỏi (độ giống chuỗi đề > 0,9): H478 / H479 (cùng chóp đáy vuông, ý a trùng, SA khác); H465 / H466 (hai bản song song); H444 / H446; H428 / H478 / H479; H437 / H457; H443 / H478 / H479. Không có cặp nào trùng cả số liệu lẫn điều hỏi.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 102 yêu cầu và đáp án chuẩn | (QC) Alice |
