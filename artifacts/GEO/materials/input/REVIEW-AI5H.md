# REVIEW-AI5H — soát lời giải AI đợt b6: bài có cờ, tự chọn cách hiểu và bài có hình (K-GEOSOL38)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 32/32 bài (28 bắt buộc + 4 có hình). Chỉ báo lỗi: không sửa dữ liệu, không áp tệp vá.
- Nguyên nhân: bản in tự sai 9 · AI đúng, khoá in sai 3 · kho gõ lệch bản in 1 · cần hình 5 · cách hiểu khớp bản in và hình 14 · AI sai toán 0.
- Verdict bài: đạt 30 · nhẹ 1 · vừa 1 · nặng 0.
- Khác các đợt trước: bất thường đợt này phần lớn KHÔNG do kho gõ lệch. 1 bài lệch có nghĩa (`oxd5-134`); lỗi nằm ở chính tệp nguồn (đề, phương án hoặc gạch chân đáp án).
- Hai giả thuyết bị bác: `oxd3-42` ý c bản in đúng là `(x^2-1)+(y^2-2)+(z^2-3)=9` như kho; `oxd5-132` bản in đúng là `ABDC`.

## Phạm vi và cách kiểm
- Đề: `items/{oxyzd5,oxyzd3}.jsonl`; lời giải: `solutions/ai/b6.jsonl`; bản in: ảnh trang 120 dpi từ `input-raw/oxyz/`, cắt 220 dpi ở `oxd5-122`, `oxd5-134`.
- Khoá: chữ cái gạch chân trên trang đề (hai tệp "luyện kĩ năng"); bảng khoá trang 9 (Vĩnh Linh). Khoá của Hồ Nghinh và Lê Hồng Phong: tin trường `answer` trong kho, KHÔNG mở trang khoá.
- Tính lại 32 bài bằng sympy/numpy theo số liệu bản in; đọc các bước AI của 32 bài.
- Tên tệp: "vector" = `luyen-ky-nang-toan-12-vector-va-he-truc-toa-do-trong-khong-gian.pdf`; "ứng dụng" = `luyen-ky-nang-ung-dung-thuc-te-vector-va-he-truc-toa-do-trong-khong-gian.pdf`. Số sau tên là trang PDF.

## Bảng 32 bài
| # | id | nhóm | tệp, trang | AI ra | kho ghi | bản in ghi | QC tính | nguyên nhân | verdict |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `oxd3-42` | lệch | Vĩnh Linh 2; khoá 9 | ĐĐSS | ĐĐĐS | đề như kho; khoá mã A câu 15: ĐĐĐS | ĐĐSS theo chữ in | bản in tự sai (ý c gõ sai số mũ ngay ở bản in) | đạt |
| 2 | `oxd5-30` | lệch | ứng dụng 3 | C | A | gạch chân A (210) | 230 (C) | AI đúng, khoá in sai | đạt |
| 3 | `oxd5-122` | lệch | vector 29 | D | C | gạch chân C (13;4;4) | (7;4;4) (D) | AI đúng, khoá in sai | đạt |
| 4 | `oxd5-132` | lệch | vector 30 | D | B | ABDC; gạch chân B (3;−1;1) | (3;−1;3), không phương án nào | bản in tự sai | vừa |
| 5 | `oxd5-142` | lệch | vector 31 | D | A | gạch chân A (4;7) | x=−4, y=7 (D) | AI đúng, khoá in sai | đạt |
| 6 | `oxd5-151` | lệch | vector 33 | A | C | a+b+c=6; gạch chân C (3) | 2√3, không phương án nào | bản in tự sai | nhẹ |
| 7 | `oxd5-95` | mâu thuẫn | vector 27 | A | A | A in (7/3;5;8/3) | (7/3;1;8/3), không phương án nào | bản in tự sai | đạt |
| 8 | `oxd5-96` | mâu thuẫn | vector 27 | A | A | A in (7/2;−2;3) | (7/2;−2;7/2), không phương án nào | bản in tự sai | đạt |
| 9 | `oxd5-32` | mâu thuẫn | ứng dụng 3–4 | A | A | gạch chân A (182,49) | 144 J, không phương án nào | bản in tự sai (khoá lấy \|F\|·\|AB\|) | đạt |
| 10 | `oxd5-51` | mâu thuẫn | ứng dụng 11 | B | B | 110°, 9, 4, 7; gạch chân B (12) | 11,02 → 11, không phương án nào | bản in tự sai | đạt |
| 11 | `oxd5-53` | mâu thuẫn | ứng dụng 11–12 | C | C | 300 N; gạch chân C 10√(7/3) | 100√(7/3) N, không phương án nào | bản in tự sai (lệch 10 lần) | đạt |
| 12 | `oxd5-65` | mâu thuẫn | ứng dụng 15 | A | A | C(3;√3;2√6); gạch chân A | 6√3, không phương án nào | bản in tự sai (ảnh kèm còn ghi toạ độ khác đề) | đạt |
| 13 | `oxd3-17` | cần hình | Hồ Nghinh 3 | null (điều kiện ĐĐSĐ) | ĐĐSĐ | hình: A trên Ox, D trên Oy | ĐĐSĐ | cần hình | đạt |
| 14 | `oxd5-52` | cần hình | ứng dụng 11 | null (đk A) | A | hình: N chiếu của M, B∈Oy, C∈Oz | (6,7;10,8;5,9) (A) | cần hình | đạt |
| 15 | `oxd5-55` | cần hình | ứng dụng 12 | null (đk C) | C | hình: nhà, mái EKIH và KFGI | 49,5 triệu (C) | cần hình | đạt |
| 16 | `oxd5-63` | cần hình | ứng dụng 14 | null (đk C) | C | hình: H chiếu của M, B∈Oy | 445,57 → 446 (C) | cần hình | đạt |
| 17 | `oxd5-67` | cần hình | ứng dụng 15 | null (đk A) | A | hình: α = góc B′A′O′ | 68,2° (A) | cần hình | đạt |
| 18 | `oxd3-53` | tự chọn | Lê Hồng Phong 3 | ĐĐSS | ĐĐSS | đề khớp số | ĐĐSS | cách hiểu khớp | đạt |
| 19 | `oxd3-54` | tự chọn | Lê Hồng Phong 7 | ĐĐSS | ĐĐSS | đề khớp số | ĐĐSS | cách hiểu khớp | đạt |
| 20 | `oxd5-134` | tự chọn | vector 30 | D | D | phương án là KHOẢNG (−2;2) | a∈{0;3/2} ⊂ (−2;2) (D) | kho gõ lệch (ngoặc nhọn thay ngoặc tròn) | đạt |
| 21 | `oxd5-35` | tự chọn | ứng dụng 4 | A | A | hình: D′ trên mặt (Oyz) | 6 (A) | cách hiểu khớp | đạt |
| 22 | `oxd5-39` | tự chọn | ứng dụng 5–6 | A | A | ghi "như hình vẽ" nhưng KHÔNG in hình | 82,7 (A), b>0 | cách hiểu khớp (bản in thiếu hình) | đạt |
| 23 | `oxd5-40` | tự chọn | ứng dụng 6 | A | A | ảnh minh hoạ, không thêm dữ kiện | 3,5 giờ (A) | cách hiểu khớp | đạt |
| 24 | `oxd5-47` | tự chọn | ứng dụng 10 | C | C | hình: F1 dọc SA | −5 (C) | cách hiểu khớp | đạt |
| 25 | `oxd5-54` | tự chọn | ứng dụng 12 | A | A | hình: góc 30°, không cho g | 428,75 J (A), g=9,8 | cách hiểu khớp | đạt |
| 26 | `oxd5-56` | tự chọn | ứng dụng 12 | A | A | hình 33a ghi 1,55 m | (0;0;1,55) (A) | cách hiểu khớp | đạt |
| 27 | `oxd5-59` | tự chọn | ứng dụng 13 | D | D | hình: H chiếu của N, MH theo lực | 1,8·10⁻⁹ J (D) | cách hiểu khớp | đạt |
| 28 | `oxd5-62` | tự chọn | ứng dụng 14 | A | A | ảnh hệ trục, "cùng xuất phát" | 4000 (A) | cách hiểu khớp | đạt |
| 29 | `oxd5-36` | hình | ứng dụng 5 | A | A | hình khớp | 67,1 N (A) | cách hiểu khớp | đạt |
| 30 | `oxd5-37` | hình | ứng dụng 5 | A | A | hình khớp (M∈AD, N∈AA′, E giữa CD) | 10 dm (A) | cách hiểu khớp | đạt |
| 31 | `oxd5-41` | hình | ứng dụng 6 | A | A | hình: 1,6 m và 1,2 m tới hai tường | 0,35 m (A) | cách hiểu khớp | đạt |
| 32 | `oxd5-42` | hình | ứng dụng 6 | A | A | hình khớp | 10√3 N (A) | cách hiểu khớp | đạt |

## Lỗi của AI (2 dòng, `solutions/fix/REVIEW-AI5H.jsonl`)
- `oxd5-132#/s4` (vừa): chọn D bằng cách đổi đề `ABDC` thành `ABCD`, trong khi bản in đúng là `ABDC`. Đúng phải là D(3;−1;3), không có phương án; gần nhất B.
- `oxd5-151#/result` (nhẹ): ghi "gần nhất là √3" trong khi 2√3 gần 3 (C) hơn.
- Ghi chú không lập dòng vá: `oxd5-67` phần `note` đoán α là góc AOB; hình đánh dấu góc B′A′O′ tại A′. Hai góc bằng nhau do đối xứng nên 68,2° vẫn đúng.

## 5 bài cần hình: hình cho gì, đáp án có điều kiện của AI
| id | dữ kiện đọc từ hình | đáp án điều kiện của AI |
|---|---|---|
| `oxd3-17` | O là gốc; tia Ox đi qua A; tia Oy đi qua D; Oz thẳng đứng. Vậy A(100;0;0), D(0;60;0), G(100;60;0) | đúng: b Đ (8 m), d Đ (4y−5z=0, a+c+d=−5); cả bài ĐĐSĐ |
| `oxd5-52` | N là hình chiếu của M trên (Oxy); A∈Ox, B∈Oy, C∈Oz (chân hình chiếu); góc 32° là NOB (đo từ Oy), 65° là MOC (đo từ Oz) | đúng: A (6,7;10,8;5,9) |
| `oxd5-55` | Hộp ABCD.EFGH (tường cao AE); K là đỉnh hồi phía trên EF, I phía trên HG; hai mái EKIH và KFGI | đúng: mỗi mái 5×15, 49,5 triệu (C) |
| `oxd5-63` | H là hình chiếu của M trên (Oxy); A∈Ox, B∈Oy, C∈Oz; góc 30° là HOB (đo từ Oy), 60° là MOC | đúng: P≈445,57 → 446 (C); x=6,06, y=10,5 |
| `oxd5-67` | x qua A, y qua O′, z thẳng đứng; α là góc tại A′ giữa A′B′ và A′O′; O′(0;420;0) | đúng về số: 68,2° (A); mô tả góc khác hình (xem trên) |

## Danh sách vá kho (`solfix/REVIEW-AI5H.jsonl`, 12 dòng, CHƯA áp)
| id | trường | giá trị đúng | mức |
|---|---|---|---|
| `oxd5-134` | `choices` | `(-7;-2)`, `(3;6)`, `(5;8)`, `(-2;2)` (ngoặc tròn) | đổi nghĩa |
| `oxd5-54`, `oxd5-56`, `oxd5-59` | `has_figure` | `true` (bản in có hình; `56`, `59` hình mang dữ kiện) | siêu dữ liệu |
| `oxd3-17`, `oxd3-42`, `oxd3-53`, `oxd3-54` | `stem`, `parts` | nguyên văn bản in (kho đang gõ rút gọn) | không đổi nghĩa |

### Dữ kiện trên hình cần đưa vào đợt giải lại (không phải lỗi gõ)
- 5 bài cần hình ở bảng trên: đáp án QC tính lại = ĐĐSĐ, A, C, C, A, đều trùng đáp án trong kho. Kho chưa có `figure_file` cho các bài này.

### Đáp án / đề in sai (chỉ liệt kê, không ghi vào tệp vá kho)
| id | đáp án QC tính lại theo bản in | đề xuất |
|---|---|---|
| `oxd5-30` | C (230) | đổi khoá A → C |
| `oxd5-122` | D (7;4;4) | đổi khoá C → D |
| `oxd5-142` | D (x=−4; y=7) | đổi khoá A → D |
| `oxd3-42` | ĐĐSS theo chữ in; ĐĐĐS nếu sửa ý c thành `(x-1)^2+(y-2)^2+(z-3)^2=9` | sửa đề ý c (khuyên) hoặc đổi khoá ý c |
| `oxd5-95`, `96`, `132`, `151`, `32`, `51`, `53`, `65` | không phương án nào đúng | PO quyết: ẩn khỏi học sinh, hoặc sửa một phương án / số liệu |
| `oxd5-39` | A (82,7) | bản in nhắc "hình vẽ bên dưới" nhưng không in hình: bỏ cụm đó hoặc bổ sung hình |

Ghi thêm: `oxd5-40`, `oxd5-65` bản in có ảnh minh hoạ, kho ghi `has_figure: false`; không lập dòng vá vì ảnh không mang dữ kiện (ảnh của `65` ghi toạ độ trái đề, không nên đưa vào).

## Nhận định: có nên rà toàn bộ lô `oxyzd5` so với bản in không
- Đã xem 28 bài `oxyzd5`: lệch số liệu 0, lệch ký hiệu làm đổi nghĩa 1 (`134`, khoảng 4 %), thiếu cờ hình 3. Mẫu này lệch về phía bài bất thường, nên tỉ lệ ở bài bình thường khó cao hơn.
- **Đề xuất: KHÔNG rà toàn bộ lô chỉ để tìm lỗi gõ.** Dùng lời giải máy làm lưới lọc: bài nào không khớp phương án hoặc lệch khoá mới mở bản in.
- Tệp nguồn lỗi nhiều (trong số bài đã xem, đa số đã bị gắn cờ nên không phải tỉ lệ của cả tệp):
  - "vector": 6/7 bài đã xem lỗi ở bản in (`95`, `96`, `132`, `151` đề/phương án; `122`, `142` khoá).
  - "ứng dụng": 5/21 bài đã xem lỗi ở bản in (`32`, `51`, `53`, `65` đề/phương án; `30` khoá).
- Cả hai tệp có khoá là gạch chân và không có lời giải: không nên coi đáp án của chúng là chuẩn khi chưa được giải kiểm. Các gạch chân đã soát đều được máy đọc đúng; sai là do người soạn tệp.
- Lô `oxyzd3`: 4/4 bài đã xem gõ rút gọn câu chữ. Không đổi nghĩa, nhưng nếu yêu cầu là nguyên văn thì nên rà riêng lô này.

## Giới hạn
- Không soát 88 bài còn lại của b6. Ảnh 120 dpi đủ đọc; chỉ cắt phóng to 2 vùng.
- Nhận định về tỉ lệ dựa trên mẫu chọn theo cờ, không phải mẫu ngẫu nhiên.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 32 bài đợt b6, hai tệp vá (chưa áp) | (QC) Helen |
