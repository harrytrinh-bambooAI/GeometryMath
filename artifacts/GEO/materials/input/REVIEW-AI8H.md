# REVIEW-AI8H — soát lời giải AI đợt b9: 10 bài có cờ / lệch / tự chọn cách hiểu, 2 bài có hình, mẫu 15 bài (K-GEOSOL50)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 27/27 bài. Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.
- Verdict: đạt 27 · nhẹ 0 · vừa 0 · nặng 0. Không thấy bước sai toán trong 27 bài.
- Bài lệch `thithu-2025-haugiang2-tln6`: AI đúng (0,9), khoá in (1,8) sai; kho không gõ lệch.
- Kho thiếu dữ kiện / lời văn so với bản in: `oxd5-83`, `oxd5-28`, `thithu-2025-hatinh-ds4` (dữ kiện trên hình); `thithu3-5`, `thithu3-18` (bỏ câu có trong đề).
- `solfix/REVIEW-AI8H.jsonl`: 8 dòng. `solutions/fix/REVIEW-AI8H.jsonl`: 0 dòng (rỗng).

## Phạm vi và cách kiểm
- Lời giải `solutions/ai/b9.jsonl`; đề `items/{thithu,thithu3,oxyzd5}.jsonl`; bản in: ảnh trang 100–130 dpi từ `input-raw/`, cắt 250 dpi ở `oxd5-83`.
- Việc A: tính lại bằng máy (numpy) theo bản in. Mẫu 15 bài không mở trang nguồn; tính máy các phép chính ở `oxd5-84`, `oxd5-85`, `bacgiang2-tln6`, `hatinh-tln3`, `thaibinhlan2`, `thithu3-16`, các bài còn lại (phép tính ngắn) soát tay.
- Không chạy `check_solutions.py`. 39 bài không có đáp án đề của b9 ngoài phạm vi (riêng các bài trong danh sách `must` vẫn soát).

## Việc A — 12 bài
| id | tệp, trang đã xem | AI ra gì | kho ghi gì | bản in ghi gì | QC tính ra | nguyên nhân | verdict |
|---|---|---|---|---|---|---|---|
| `thithu-2025-haugiang2-tln6` | Hậu Giang lần 2, đề tr. 3–4 (mã 0101), đáp án tr. 11 | 0,9; cờ nghi đáp án sai | cạnh 1, SA = 2; khoá 1,8 | y như kho; bảng đáp án mã 101 Câu 6 = 1,8 (mã 102, cùng hình chóp cạnh 1, ghi 0,9) | 2/√5 = 0,894 → 0,9 | AI đúng, khoá in sai | đạt |
| `oxd5-83` | Ứng dụng vectơ, 21 | null, cờ can-hinh | không có số liệu | hình: OA = 10 m trên Oz; OB = 15 m trong (Oxy), góc (Oy, OB) = 30°; gạch chân C. 2,5 | B(7,5; 15√3/2; 0); AB = (7,5; 12,99; −10); a+c = −2,5 | cần hình; bản in tự sai (không phương án nào đúng) | đạt |
| `oxd5-28` | Chuyên đề toạ độ 12, 158 | null, can-hinh; có điều kiện A thuộc Ox → −1,25 | không nói A nằm trên trục nào | hình: A trên Ox, D trên Oy; lời giải in ra −10 | n = (0; −800; 1000), y − 1,25z = 0, a+c+d = −1,25 | cần hình; lời giải in sai tích có hướng; đáp án có điều kiện của AI đúng | đạt |
| `thithu-2025-soctrang-ds3` | Sóc Trăng, 2 và 5 (mã 1011) | ĐSSĐ; c = S; cờ nhieu-dap-an | c: vectơ OM = (1;0;−2) | y như kho; khoá mã 1011 Câu 3 = ĐSSĐ (c = S) | OM = (−1;0;2) → c Sai | cách hiểu AI khớp bản in và khoá | đạt |
| `thithu-2025-lamdong-ds2` | Lâm Đồng, 2–3 | SSĐS | khoá SSĐS | y như kho; hình ghi "Hình minh họa" | RA = 403,29; RA' = 461,13 | cách hiểu khớp bản in và hình (hình không thêm dữ kiện) | đạt |
| `thithu-2025-soctrang-tln4` | Sóc Trăng, 4 và 5 | 121 | 121 | y như kho; khoá mã 1011 Câu 4 = 121 | 121,09° | cách hiểu khớp bản in và hình | đạt |
| `thithu3-18` | Nghệ An đợt 2, 3–4 (mã 0101) | 20 (bay ngược chiều u) | thiếu câu giả thiết bay thẳng, bỏ qua trọng lực, lực cản | chỉ cho "véctơ chỉ phương", không cho chiều; có câu giả thiết đó | cùng chiều u: 46,13 km > 30 (loại); ngược: 20 km | cách hiểu khớp (tầm bắn 30 km quyết định chiều); kho thiếu một câu | đạt |
| `thithu-2025-hatinh-ds4` | Hà Tĩnh, 3 (mã 0101), đáp án 9; biến thể mã 0102 | ĐSSĐ; a ≈ 9,55 | khoá ĐSSĐ | y như kho; hình vẽ H dưới K | IK = 9,052; +KH = 9,552 > 9,5; A(4;0;0) | cách hiểu khớp. Căn cứ thêm: mã 0102 (I(0;3;1), "bé hơn 8,5") chấm S, chỉ đúng khi tính cả KH (8,68; không tính KH thì 8,18) | đạt |
| `thithu3-68` | Hà Tĩnh online, 2–3 | SSĐĐ | y bản in | "Tồn tại 1 điểm M thuộc trục hoành…" | m = 1 ± √23 (hai điểm) | cách hiểu khớp câu chữ ("tồn tại" = có ít nhất một); tệp không có khoá | đạt |
| `thithu3-scan-yen-bai-p3II4` | Yên Bái, 3–4 (mã 122) | ĐĐĐS; DG ≈ 3,93 km | đúng số liệu; `has_figure` sai | y số liệu; có hình | D(3,24;1,78;0,12); DG = 3,929 km > 0,9; ra mây ở z = 0,417 | cách hiểu khớp câu chữ và hình; tệp không có khoá | đạt |
| `thithu3-5` | Phú Thọ lần 2, 4 | 28,8 (loại E cao độ âm) | thiếu "mục tiêu cố định trên không" | "cùng ngắm bắn một mục tiêu cố định trên không" + hình hai đường đạn đi lên | E(55;107;110), CD = √829 = 28,79 | cách hiểu khớp bản in; kho bỏ ý của đề | đạt |
| `thithu3-3` | Phú Thọ lần 2, 3 | ĐSĐS; 53,9 m | đủ ý, đúng số liệu | y như kho, d: "bằng 45,5 m" | min = √250 + √1450 = 53,89; m+n+b = 200/7 | cách hiểu khớp; mệnh đề d sai | đạt |

## Việc B — mẫu 15 bài (kết quả đã khớp đáp án đề)
| id | dạng | verdict | lỗi bước | phép kiểm |
|---|---|---|---|---|
| `oxd5-84` | TN | đạt | không (s3 là nhận xét thêm, đúng) | IM = 14 |
| `oxd5-85` | TN | đạt | không | √(725 − 300√2) = 17,342 |
| `thithu-2025-ams2-tn9` | TN | đạt | không | AC·A'B' = a² |
| `thithu-2025-bacgiang2-tln6` | TLN | đạt | không | quét 400 001 pháp tuyến: Tmax = 15,6205 = 2√61; S = 6235 |
| `thithu-2025-bacgiang2-tn10` | TN | đạt | không | a·b = 2 |
| `thithu-2025-hatinh-tln3` | TLN | đạt | không | A1(1;−2), A2(11;6), √164; giao điểm k = 5/28 < 2/3 |
| `thithu-2025-hatinh-tn12` | TN | đạt | không | đẳng thức vectơ, phương án C sai |
| `thithu-2025-lamdong-tn11` | TN | đạt | không | V = a³ |
| `thithu-2025-namdinh1-tn3` | TN | đạt | không | biến đổi B, C, D soát tay |
| `thithu-2025-namdinh1-tn7` | TN | đạt | không | thay A vào B, C; so phương với A |
| `thithu-2025-nghean1-p2-phanicau9` | TN | đạt | không | thay 4 điểm |
| `thithu-2025-soctrang-tn1` | TN | đạt | không | vectơ chỉ phương (2;−3;5) |
| `thithu-2025-soctrang-tn3` | TN | đạt | không | AB ⊥ (SAD) |
| `thithu-thaibinhlan2-p4-phniiic5` | TLN | đạt | không | 6/√5 = 2,683 |
| `thithu3-16` | Đ/S | đạt | không | r = 2,1216; S = 84,84; chi phí 127,26 |

Không bài nào trong mẫu dùng định lí ngoài chương trình ở mức phải báo (Bunhiacốpxki ở `bacgiang2-tln6` là bất đẳng thức quen dùng), không nhắc chuyện nội bộ trong các bước.

## Tổng theo nguyên nhân (12 bài việc A; một bài có thể thuộc hai nhóm)
| nguyên nhân | số bài | id |
|---|---|---|
| AI đúng, khoá in sai | 1 | haugiang2-tln6 |
| bản in tự sai (phương án / lời giải in) | 2 | oxd5-83, oxd5-28 |
| cần hình | 2 | oxd5-83, oxd5-28 |
| cách hiểu khớp bản in (và hình) | 9 | soctrang-ds3, lamdong-ds2, soctrang-tln4, thithu3-18, hatinh-ds4, thithu3-68, yen-bai-p3II4, thithu3-5, thithu3-3 |
| AI sai | 0 | |

## Danh sách vá kho (`solfix/REVIEW-AI8H.jsonl`, 8 dòng, chưa áp)
| id | trường | việc |
|---|---|---|
| `oxd5-83` | stem, has_figure | thêm dữ kiện trên hình |
| `oxd5-28` | stem | thêm A trên Ox, D trên Oy |
| `thithu-2025-hatinh-ds4` | stem | thêm H phía dưới K |
| `thithu3-5` | stem, has_figure | thêm "cùng ngắm bắn một mục tiêu cố định trên không" |
| `thithu3-18` | stem | thêm giả thiết bay thẳng, bỏ qua trọng lực và lực cản |
| `thithu3-scan-yen-bai-p3II4` | has_figure | true |

Sau khi áp phải giải lại (không phải lỗi AI):
- `oxd5-83`: a+c = −2,5, không phương án nào đúng → `final: null`, cờ `de-mau-thuan`.
- `oxd5-28`: đáp số −1,25, bỏ cờ `can-hinh`.

## Đáp án in sai (không ghi vào tệp vá)
| id | đáp án in | QC tính lại |
|---|---|---|
| `thithu-2025-haugiang2-tln6` | 1,8 (mã 101) | 0,9 |
| `oxd5-83` | C (2,5) | −2,5 (không phương án nào) |
| `oxd5-28` | −10 (lời giải in; không có bảng đáp án) | −1,25 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 27 bài b9 (K-GEOSOL50) | (QC) Helen |
