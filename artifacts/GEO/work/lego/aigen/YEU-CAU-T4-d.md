# Ghi chú yêu cầu bằng lời E244–E323 (K-GEOSOL270)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T4-d.jsonl`, 80 dòng. Kiểu gõ: 48 đủ dấu, 20 viết tắt, 12 không dấu. Chưa gọi API.

## Kết quả script
`kiem_yeu_cau.py BENCH-T4.jsonl YEU-CAU-T4-d.jsonl E244 E323`: **2 lỗi, thoát 1**, cả hai báo sai.

| Mã | Script báo | Thực tế |
|---|---|---|
| E265 | thiếu số 0, 7 | Bài gốc ghi `0{,}7`, script tách thành "0" và "7"; yêu cầu đã ghi "0,7 km" |
| E305 | thiếu số 27 | Bài gốc ghi `27{,}5`; yêu cầu đã ghi "27,5" |

Cách sửa đề nghị (chưa làm, ngoài phạm vi): trong `cac_so` đổi `{,}` thành `,` trước khi tách số.

## Bài gốc có vấn đề (không sửa số liệu)
| Mã | Vấn đề | Đề nghị / đã làm |
|---|---|---|
| E265 | Đáp án 61 **sai**: sqrt(45² + 40² + 0,3²) ≈ 60,21. Đề không nói làm tròn | Đã thêm "làm tròn đến hàng đơn vị"; chấm theo 60 |
| E285 ý b | Đáp án 4y + z + 13 = 0 **sai**: N(-2;3;-1) không thoả (ra 24). Đúng: 4y + 7z - 5 = 0 | Giữ số liệu; chấm theo 4y + 7z - 5 = 0 |
| E295 ý a | Đáp án "Đúng" **sai**: AB x AC = (74;15;-53), khác (74;15;53) | Giữ số liệu; chấm a là Sai (cả bài Sai, Sai, Đúng, Sai) |
| E306 ý a | Đáp án D'(1;-1;1) **sai** (trùng D). Đúng: D'(3;4;-6) | Chấm theo (3;4;-6) |
| E314 | Thiếu dữ kiện: hình hộp bất kì thì góc (AA', CD) không xác định | Đã thêm "chữ nhật" |
| E273 | Ngữ cảnh viết tối nghĩa, hỏi "cách I một đoạn bằng bao nhiêu" | Viết lại: vị trí xa nhất còn thấy đèn, tính km |

## Đã thêm hay đổi chữ để đáp số duy nhất
| Mã | Thay đổi |
|---|---|
| E248 | "bộ số nguyên tối giản có hoành độ dương" (bài gốc dựa vào phương án) |
| E251 | Làm tròn đến hàng phần mười |
| E252 | Làm tròn một chữ số thập phân |
| E262, E311 | Nói rõ AE là cạnh bên của hình lập phương ABCD.EFGH |
| E267 | Nói rõ độ cao 50 km là cao độ z |
| E299 | "chỉ một phương án đúng" (mọi bội của (3;-5;-1) đều vuông góc) |
| E305 | Nói rõ dây trượt là đoạn thẳng AB |
| E307 ý c | "cùng phương hướng" đổi thành "cùng phương" (hiểu cách nào cũng Sai) |
| E321 | Nói rõ hai bi tiếp xúc mặt bàn (bán kính 3 và 5); thiếu ý này không ra 1,92 |
| E247, E320 | Nội dung nằm ở phương án: nêu bốn đường / bốn điểm, không chữ cái, đảo thứ tự |
| E281, E285, E286 | Nói rõ mỗi ý là một bộ dữ kiện riêng |

Đáp án không duy nhất theo bản chất, người chấm nhận mọi bội khác 0: E294, E298 ý a (vectơ pháp tuyến), E248, E296.

## Bài gần trùng nhau
| Nhóm | Điểm giống |
|---|---|
| E309, E311 | Cùng một bài: góc giữa AB và đường chéo đáy trên của lập phương (45°) |
| E271, E272 | Đọc tâm, bán kính mặt cầu, R² = 4 |
| E278, E283 | Phương trình mặt cầu vùng phủ sóng từ tâm và bán kính |
| E244, E246 ý a | Đường thẳng qua điểm, vuông góc mặt phẳng |
| E247, E248 | Vectơ chỉ phương |
| E294, E296 | Vectơ pháp tuyến |
| E310, E313, E314 | Góc giữa hai vectơ trong hình lăng trụ / hộp |
| E261, E264 | Khoảng cách đến mặt phẳng, cùng pháp tuyến dạng (1; ±2; ±2) |

## Giới hạn
Đáp án đã tính lại phần lớn bằng tay, E266 và E267 bằng máy; đây không phải soát mù. E255 đã kiểm bằng máy (khớp).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 80 yêu cầu E244–E323 | (QC) Anna |
