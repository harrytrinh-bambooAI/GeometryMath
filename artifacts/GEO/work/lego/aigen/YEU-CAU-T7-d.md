# Yêu cầu và đáp án chuẩn lô T7 d, H310–H412 (K-GEOSOL296)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-d.jsonl` (103 dòng), `CHUAN-T7-d.jsonl` (103 dòng). Luật viết: `YEU-CAU.md` v1.01.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-d.jsonl H310 H412`

`số yêu cầu 103 · kiểu gõ {'du_dau': 62, 'viet_tat': 25, 'khong_dau': 16} · trùng liền dài nhất 8 chữ · lỗi 0`

## Đáp án chuẩn: giữ 99 · sửa 2 · bỏ 2
Cả 103 bài đã giải lại từ đề (bài chứng minh / dựng hình: kiểm kết luận và điểm dựng). Thể tích, thiết diện của H364, H366–H369, H374, H376, H392, H399, H405–H408, H411 được cắt đa diện bằng máy. Đây không phải soát mù.

| Mã | Trạng thái | Phép tính |
|---|---|---|
| H316 | sửa (9π/2 thành 32π/3) | AM ⊥ MC, AN ⊥ NC, AP ⊥ PC nên C, M, N, P thuộc mặt cầu đường kính AC = 2√2·√2 = 4; R = 2, V = 32π/3. Toạ độ: M, N, P cách trung điểm AC đúng 2 |
| H370 | sửa (31,2 thành 31,18) | d(A,(A'BC)) = 4·sin60° = 2√3; V = 3·(1/3)·9·2√3 = 18√3 = 31,1769…; đề yêu cầu hai chữ số thập phân |
| H326 | bỏ | R = √2 cho đường kính 2√2 ≈ 2,83, nhỏ hơn cạnh AD = 2√3 ≈ 3,46: tứ diện không tồn tại |
| H412 | bỏ | AB ∥ CD, AB = 2CD: MN ∥ AD, BC không song song AD, nên B, C, N, M không đồng phẳng. S.BCNM không xác định. Đáp án 1/3 chỉ đúng khi AD ∥ BC, AD = 2BC; chia S.BCM + S.CMN thì được 5/12 |

## Bổ sung hoặc bớt trong yêu cầu
| Mã | Vấn đề đề gốc | Đã làm |
|---|---|---|
| H310 | Hai nghiệm x = a√42 (tâm trong tứ diện) và x = a√26 (tâm ngoài); bản trắc nghiệm chỉ có a√42 | Thêm "tâm mặt cầu nằm bên trong tứ diện" |
| H351 | P trùng trung điểm SA thì PM ∥ AB, cách dựng của tài liệu hỏng | Ghi P nằm giữa S, A, không là trung điểm |
| H364 | Điểm O không được định nghĩa | Ghi O là trung điểm AD |
| H371 | x, y không duy nhất (√12/4 cũng được) | Ghi x không có ước chính phương lớn hơn 1 |
| H381 | In "khối chóp", đáp án là khối hộp | Ghi khối hộp |
| H393 | Gọi S.MNPQ là "tứ diện" | Ghi khối chóp S.MNPQ |
| H399 | Không nói V1 là phần nào | Ghi phần chứa A trên phần còn lại |
| H408 | Không nói chiều tỉ số | Ghi phần nhỏ trên phần lớn |

Lưu ý khi chấm:
- H364, ý góc CA'A: tài liệu ghi Sai (góc đúng theo định nghĩa là A'CA), nhưng hai góc cùng bằng 45°. Giữ Sai.
- H352: K nằm trên đường thẳng SB kéo dài (SK = SB, S là trung điểm KB), không nằm trên đoạn SB.
- Câu đúng / sai và câu chọn khẳng định: các ý trong yêu cầu đã đảo thứ tự, không ghi chữ cái; chữ a–d trong `CHUAN` theo thứ tự đề gốc. Người chấm khớp theo nội dung.
- H313, H348, H354 và các câu chọn khẳng định: yêu cầu nêu các khả năng cần xét, vì không có chúng thì đáp án không xác định.

## Bài gần trùng trong lô
| Cặp | Mức trùng |
|---|---|
| H339, H344 | cùng đề |
| H342, H347 | cùng đề |
| H361, H365 | cùng cấu hình, cùng đáp 1/5 |
| H396, H398 | cùng đề, đáp 1/27 |
| H403, H410 | cùng đề, đáp 1/8 |
| H318, H322 | mặt cầu ngoại tiếp lập phương (bán kính / diện tích) |
| H312, H319, H327 | mặt cầu ngoại tiếp hộp chữ nhật |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 103 yêu cầu, 103 đáp án chuẩn | (QC) Anna |
