# Yêu cầu và đáp án chuẩn lô T7 g, H617–H718 (K-GEOSOL299)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-g.jsonl`, `CHUAN-T7-g.jsonl` (102 dòng mỗi tệp). Luật viết: `YEU-CAU.md` v1.01.

## Kết quả lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-g.jsonl H617 H718`

```
số yêu cầu 102 · kiểu gõ {'du_dau': 61, 'viet_tat': 26, 'khong_dau': 15} · trùng liền dài nhất 9 chữ · lỗi 0
```

Lần chạy đầu báo nhầm H704 "thiếu số 72" (do `\tfrac72`); công cụ đã sửa ở commit 98374f37.

Đáp án chuẩn: giữ 100, sửa 2, bỏ 0. Cả 102 bài đã giải lại từ đề trước khi xem đáp án. H676, H688, H694, H695, H703 tính lại bằng máy; các bài còn lại tính tay.

Giới hạn: người viết yêu cầu cũng là người lập khoá, chưa có người thứ hai giải mù từ `yeu_cau`.

## Bài sửa
| Mã | Tài liệu | Chuẩn | Phép tính |
|---|---|---|---|
| H678 | Chiếc 1 (2; 1; 0,5) | (2; 1; 0,0005) | Đề ghi "cách mặt đất 0,5 m", hệ trục đơn vị km: 0,5 m = 0,0005 km. Có thể đề gõ nhầm "km"; người thứ hai cần phân xử |
| H699 | b) Bắn trúng | b) Không trúng | N(−3; 1; −8) = A − 2v, ứng t = −2 < 0, nằm phía sau điểm bắn |

## Bài bỏ
Không có.

## Chỗ phải bổ sung hoặc bớt trong yêu cầu
| Mã | Thay đổi |
|---|---|
| H644 | Đề ghi mặt phẳng (ABC) nhưng điểm là M, N, P: yêu cầu chỉ nói "qua ba điểm M, N, P" |
| H657 | Câu trắc nghiệm có nội dung ở phương án: nêu bốn mặt phẳng, đảo thứ tự, dùng dấu trừ "−" |
| H689 | Nêu bốn mệnh đề, đảo thứ tự, không chữ cái |
| H694 | Chốt "5 hải lý lấy bằng 9,3 km" (lấy 9,26 km ra 8,43 thay vì 8,42) |
| H695 | Thêm "bay theo hướng vectơ u" (đề không nói chiều bay) |
| H707 | Ý về tấm sắt viết mơ hồ trong đề gốc: thêm "tấm sắt rất rộng nằm trên (P)" |
| H710 | Ý khoảng cách lớn nhất diễn đạt là "đường chim bay dài nhất từ B tới một chỗ thuộc vùng phủ sóng" |
| Các câu đúng sai | Đảo thứ tự bốn khẳng định, đánh số (1)–(4). Đáp án chuẩn theo thứ tự a–d của đề gốc, khi chấm phải so theo nội dung khẳng định |

Lỗi chữ trong đề gốc không đổi đáp số: H659 ý c ghi "1(x+1)x" (yêu cầu bỏ chữ x thừa).

## Bài gần trùng trong lô
- H669, H685: cùng dữ liệu radar M(500; 200; 8), N(800; 300; 10), chỉ khác điều hỏi (hoành độ, cao độ). H673 cùng dạng, khác số.
- H676, H700: cùng bài định vị ba vệ tinh (bộ tâm I1–I3, hoán vị khoảng cách).
- H695, H702, H717: cùng dạng radar không lưu; H702 và H717 cùng vectơ (91; 75; 0), bán kính 417.
- H645, H646, H653: mặt phẳng qua điểm có vectơ pháp tuyến.
- H637, H647, H651: mặt phẳng qua điểm, song song.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 102 yêu cầu, 102 đáp án chuẩn (sửa 2, bỏ 0) | (QC) Jenny |
