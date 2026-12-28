# REVIEW-AI7H — soát lời giải AI đợt b8: 15 bài có cờ, 14 bài có hình, 15 bài tự luận (K-GEOSOL48)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 44/44 bài. Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.
- 15 bài `must`: kho gõ lệch bản in 1 · bản in tự thiếu 3 · bản in tự sai 9 · cách hiểu khớp bản in và hình 2 · cần hình 0 · AI sai 0.
- 14 bài hình: hình khớp cách AI hiểu 14/14, không thêm / mâu thuẫn dữ kiện; kết quả khớp máy 14/14.
- 15 bài tự luận: 27 ý tự tính trước khi mở lời giải, khớp AI 27/27.
- Verdict 44 bài: đạt 36 · nhẹ 4 · vừa 4 · nặng 0.

## Phạm vi và cách kiểm
- Lời giải `solutions/ai/b8.jsonl`; đề `items/{lop11d4,lop11d5,lop11d7,oxyzd3,oxyzd5}.jsonl`; bản in: ảnh trang 100 dpi từ `input-raw/`, cắt 220 dpi ở `l11d4-3`, `oxd5-68`.
- Tính lại bằng numpy (toạ độ hoá, tìm cực tiểu cho `oxd5-71`). 76 bài còn lại của b8 ngoài phạm vi. Không chạy `check_solutions.py`.

## Bảng 15 bài `must`
| id | tệp, trang đã xem | AI ra gì | kho ghi gì | bản in ghi gì | QC tính ra | nguyên nhân | verdict |
|---|---|---|---|---|---|---|---|
| `l11d4-3` | BĐGCL QH song song, 43 | C (nói C và D cùng sai) | N trung điểm A'B | Câu 6: trung điểm của AC, **A'B'** và B'C' | chỉ B sai | kho gõ lệch bản in | vừa |
| `l11d4-108` | BĐGCL QH song song, 19 | 1 (E = AD ∩ MI) | 'E là giao điểm của AD và ME' | y như kho (Câu 18) | AE/AD = 2/3, b−a = 1 | bản in tự sai (ME, ý là MI); cách hiểu AI đúng | đạt |
| `l11d4-110` | BĐGCL QH song song, 45 | null; a S, b —, c Đ, d S | ý b dùng AN, không định nghĩa N | Câu 16 y như kho, không hình | a S, c Đ, d S; b Đ nếu N trung điểm CC′ | bản in tự thiếu (N) | đạt |
| `l11d4-114` | BĐGCL QH song song, 45 | 0,02 | cạnh 9 cm, hỏi m² | Câu 20: in m², y như kho | 193,18 cm² = 0,0193 m² → 0,02 | bản in tự sai (đơn vị) | đạt |
| `l11d5-37` | Toàn tập QHVG, 28 | 8 (nêu cả 4) | góc với mỗi đường BB′, A′D | Câu 48 y như kho | 8 và 4 | bản in tự sai (một ô cho hai đáp số) | nhẹ |
| `l11d7-55` | HK2 Phước Long, 2 | D (gần nhất) | A a√2/2, B a√3/6, C a√2/3, D a√3/2 | Câu 13 y như kho | a√6/3, không phương án nào | bản in tự sai (phương án) | vừa |
| `l11d7-85` | HK2 Nguyễn Tất Thành, 3 | 94,4 | làm tròn hàng phần chục | Phần III câu 2 y như kho; ảnh minh hoạ | 94,4495 → 94,4 | cách hiểu khớp bản in và hình | đạt |
| `oxd3-64` | Ôn HK2 Minh Khai, 9 | ĐĐĐS | ý b: 2z−y+z−2=0 | Câu 2b in đúng «2z−y+z−2=0» | (MNK): 2x−y+z−2=0; d(O)=√6/3; a+b+c=1/9 | bản in tự sai (2z thay 2x); cách hiểu AI đúng | đạt |
| `oxd3-77` | KN trắc nghiệm đúng sai, 13 | null; a Đ, b —, c Đ, d S | ý b dùng I, không định nghĩa | Câu 11 y như kho (hình phía trên thuộc câu 10) | S=√17/2; M(3;−7;3) → −129; b sai nếu I trung điểm AB | bản in tự thiếu (I) | đạt |
| `oxd5-116` | KN toán 12 vectơ, 29 | null | chỉ cho G, không có A, B | Câu 6 y như kho; gạch chân A và D | M = A−B+G, không xác định; D vô lí | bản in tự thiếu (A, B) | đạt |
| `oxd5-68` | KN ứng dụng thực tế, 16 | C (gần nhất) | 120°, H1(0;−√3;0), H1H2 ∥ Ox | Câu 5 y như kho (cắt 220 dpi); gạch chân A | NH=√3 (N≡O); H1H2∥Ox không thể; không phương án nào | bản in tự sai | vừa |
| `oxd5-69` | KN ứng dụng thực tế, 16 | A | dài 85 cm, lệch trục 20 cm | Câu 6 y như kho; hình hộp toạ độ | 2,15 (đèn thả đo thẳng đứng) | cách hiểu khớp bản in và hình | nhẹ |
| `oxd5-71` | KN ứng dụng thực tế, 16–17 | C (gần nhất) | cạnh 5 m; 20/26/21/25 | Câu 8 y như kho; gạch chân C | chu vi min 15√6/2 → 23 (máy: 18,3712) | bản in tự sai (phương án) | vừa |
| `oxd5-72` | KN ứng dụng thực tế, 17 | A | A và B cùng 5,22 | Câu 9: A, B cùng in 5,22(m) | √27,25 = 5,22 | bản in tự sai (phương án trùng) | nhẹ |
| `oxd5-74` | KN ứng dụng thực tế, 17 | B | hỏi cao độ của B | Câu 11: in «cao độ», y như kho | B(1,4;1,4;0): cao độ 0; hoành = tung = 1,4 | bản in tự sai (chữ «cao độ») | nhẹ |

## Bảng 14 bài `figure`
| id | trang | AI ra | QC tính | hình | verdict |
|---|---|---|---|---|---|
| `l11d5-69` | 27 | 4 | 4 | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-95` | 3 | ĐSSĐ | ĐSSĐ | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-96` | 3 | D | D (định nghĩa) | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-97` | 3 | C | C (a) | hình in đặt tên đỉnh lệch quy ước (A, B sau; C, D trước) — không đổi khoảng cách a | đạt |
| `l11d7-66` | 2 | ĐĐSĐ | ĐĐSĐ | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-68` | 3 | ĐSSĐ | ĐSSĐ | khớp lời văn | đạt |
| `l11d7-70` | 2 | SSĐĐ | SSĐĐ | hình chỉ đánh dấu H trên mặt SBC | đạt |
| `l11d7-71` | 3 | 2,69 | √29/2=2,69 | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-72` | 4 | 6,63 | √44=6,63 | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-75` | 2 | SĐĐĐ | SĐĐĐ | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-79` | 2 | D | 45° | khớp lời văn, chỉ minh hoạ | đạt |
| `l11d7-88` | 1 | C | C | khớp lời văn, chỉ minh hoạ | đạt |
| `oxd3-84` | 13 | ĐSĐS | ĐSĐS | hình: x (Nam) 150, y (Đông) 300, z 9 — khớp phần mô tả trong ngoặc; lời dẫn kho viết gọn lại, không đổi dữ kiện | đạt |
| `oxd5-76` | 18 | B | 16√3=27,7 | mũi tên lực vẽ hướng xuống; độ lớn không đổi | đạt |

## Bảng 15 bài `tl`
| id | số ý tính lại | QC ra | khớp AI | verdict | lỗi bước |
|---|---|---|---|---|---|
| `l11d4-18` | 1 | AR/AS = 1/2 (ví dụ số), giao với AD, BC đúng | 1/1 | đạt | — |
| `l11d4-19` | 1 | hình thang MNQR | 1/1 | đạt | — |
| `l11d4-208` | 1 | hai cặp chéo nhau | 1/1 | đạt | — |
| `l11d4-209` | 1 | G1G2 ∥ CD | 1/1 | đạt | — |
| `l11d5-65` | 1 | 3 mặt (2 đáy + BCC′B′) | 1/1 | đạt | — |
| `l11d7-48` | 1 | đúng | 1/1 | đạt | — |
| `l11d7-57` | 3 | a³√3/3; a/2; 13/7 | 3/3 | đạt | — |
| `l11d7-67` | 3 | 2 chứng minh đúng; √6 | 3/3 | đạt | — |
| `l11d7-69` | 2 | a³/8; a√15/5 | 2/2 | đạt | — |
| `l11d7-74` | 2 | đúng; 90° | 2/2 | đạt | — |
| `l11d7-76` | 2 | đúng; 45° | 2/2 | đạt | — |
| `l11d7-78` | 2 | đúng; 78,54° → 79° | 2/2 | đạt | — |
| `l11d7-82` | 2 | đúng; 90° | 2/2 | đạt | — |
| `l11d7-90` | 2 | đúng; a³√39/9 | 2/2 | đạt | — |
| `oxd5-13` | 3 | 45/90/135/60°; 25/0/25; đúng | 3/3 | đạt | — |

- Bài lớp 11 trong nhóm tự luận: không thấy dùng kiến thức ngoài lớp 11 trong phần trình bày (toạ độ chỉ ở `check.note`).

## Lỗi bước / kết quả của AI (chi tiết trong `solutions/fix/REVIEW-AI7H.jsonl`)
- vừa: `l11d4-3#final`, `l11d7-55#final`, `oxd5-68#final`, `oxd5-71#final` — ghi một chữ như đáp án trong khi không có đúng một phương án.
- nhẹ: `oxd5-72#final` (hai phương án trùng), `l11d5-37#final` (hai đáp số, ghi một), `oxd5-69#/s4` (thiếu hai điểm), `oxd5-74#/s1` (tên A, C ngược hình).

## Tổng theo nguyên nhân (15 bài `must`)
| nguyên nhân | số | bài |
|---|---|---|
| kho gõ lệch bản in | 1 | `l11d4-3` |
| bản in tự thiếu | 3 | `l11d4-110`, `oxd3-77`, `oxd5-116` |
| bản in tự sai | 9 | `l11d4-108`, `l11d4-114`, `l11d5-37`, `l11d7-55`, `oxd3-64`, `oxd5-68`, `oxd5-71`, `oxd5-72`, `oxd5-74` |
| cách hiểu khớp bản in và hình | 2 | `l11d7-85`, `oxd5-69` |
| cần hình / AI sai | 0 | — |

## Danh sách vá kho (`solfix/REVIEW-AI7H.jsonl`, chưa áp)
- `l11d4-3` · `stem`: A′B → A′B′ (bản in trang 43). Sau khi vá: giải lại, đáp án B.
- `oxd5-69`, `oxd5-72`, `oxd5-74` · `has_figure`: true (trang nguồn có hình của chính câu đó; không thêm số đo).

## Đáp án in trong nguồn sai / không dùng để chấm (chỉ liệt kê, không vá)
- `oxd5-68`: gạch chân A (1,15), kho `answer` = A; đúng theo số đề là √3, không phương án nào.
- `oxd5-71`: gạch chân C (21), kho `answer` = C; tính ra 23, không phương án nào.
- `oxd5-116`: gạch chân cả A và D; đề thiếu toạ độ A, B (D vô lí vì M trùng G).
- `oxd5-72`: A và B cùng nội dung 5,22 m (giá trị đúng).
- Đề xuất (không áp): bốn bài trên cùng `l11d7-55` nên loại khỏi bộ chấm tự động.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo: soát 44 bài đợt b8 | (QC) Helen |
