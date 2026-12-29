# Đọc từng bước 79 câu AI soạn, lô a (bộ T4, E001–E081)

Phiên bản: v1.00 · 2026-12-30 · (QC) Helen · thẻ K-GEOSOL278

Nguồn: gói đọc lô a (yêu cầu, chuẩn đã khoá, đầu ra AI). E033 và E071 không có trong gói. Không gọi API AI. Dữ liệu từng câu: `DOC-T4-a.jsonl`.

## Kết quả

| Mức | Nghĩa | Khớp chuẩn | Lệch chuẩn | Tổng |
|---|---|---|---|---|
| Nặng | đáp số, kết luận hoặc một chứng minh sai | 0 | 0 | 0 |
| Vừa | một bước sai hoặc thiếu lập luận cần thiết | 0 | 0 | 0 |
| Nhẹ | câu chữ, ký hiệu, thiếu lời | 9 | 0 | 9 |
| Không thấy lỗi | | 70 | 0 | 70 |
| Tổng | | 79 | 0 | 79 |

- Máy ghi: 43 đạt, 35 cần người đọc, 1 trượt (E069). Tôi đọc cả 79 câu; 36 câu máy chưa cho đạt đều khớp chuẩn, chỉ khác cách ghi hoặc tên điểm.
- Loại câu: 79 / 79 đúng loại thầy cô yêu cầu. Câu trắc nghiệm nào cũng có đúng một phương án đúng, và chữ cái chốt trỏ đúng phương án đó.
- Đề: 79 / 79 giữ đủ số liệu và điều hỏi. Đề có lỗi nhẹ (E015) vẫn ghi `de: dat`.
- Chứng minh: 11 câu có ý chứng minh hoặc giải thích (E011, E060, E065, E066, E067, E068, E069, E070, E072, E073, E077), tất cả đúng.

## Lỗi nặng và lỗi vừa

Không thấy lỗi nào.

## Lỗi nhẹ

| Câu | Ý | Bước | Chỗ chưa đạt | Đúng ra |
|---|---|---|---|---|
| E004 | _ | 1 | Diện tích đáy ký hiệu là $B$, trùng tên đỉnh $B$ của lăng trụ. | Viết thẳng $S_{ABCD}=a^2$ và $V=S_{ABCD}\cdot h$. |
| E015 | de | de | Phần dẫn đã nói $H$ là trung điểm $AD$, mệnh đề a) lại viết “Nếu $H$ là trung điểm $AD$”. AI tự báo chỗ lặp này. | Mệnh đề a) chỉ cần viết $SH\perp(ABCD)$. |
| E057 | a | kết quả | Câu chốt viết $K=NK\cap CD$: tên $K$ dùng để định nghĩa chính $K$. Các bước dựng thì đúng. | $K$ là giao điểm của $CD$ với đường thẳng qua $N$ song song với $BC$. |
| E058 | b | 4 | Nói $I$ thuộc cạnh $AN$ mà không nêu lí do. Điều này đúng. | Thêm: $ABCD$ lồi, $N$ nằm trong cạnh $CD$ nên $A$, $N$ khác phía đối với $BD$. |
| E060 | c | 3 | Nói $K=NC\cap BD$ nằm trên cạnh $NC$ mà không nêu lí do. Điều này đúng. | Thêm: $N$ thuộc cạnh $AB$ nên $N$, $C$ không cùng phía đối với $BD$. |
| E063 | a | 3 | Nói $I=AC\cap BF$ nằm trên cạnh $BF$ mà không nêu lí do. Điều này đúng. | Thêm: $F$ nằm trong cạnh $CD$ nên $B$, $F$ khác phía đối với $AC$. |
| E064 | a | 2 | Nói $O$ thuộc đoạn $EF$ mà không nêu lí do. Điều này đúng. | Thêm: $ABCD$ lồi nên $E\in BC$, $F\in CD$ khác phía đối với $AC$. |
| E066 | c | 5 | Câu “$KI\parallel d_1\parallel(\gamma)$ (hoặc đường thẳng $KI$ nằm trong $(\gamma)$)” rối. Kết luận đúng. | $d_1\parallel(\gamma)$, $K\in(\gamma)$, $KI\parallel d_1$ nên $KI\subset(\gamma)$. |
| E077 | a | 2 | Viết $(Q)$ “chứa $d$ và song song hoặc chứa đường thẳng $AB$”, để ngỏ hai khả năng. Thực ra $(Q)$ luôn chứa $AB$. | $AB$ cắt $d$ tại $A^\prime$ nên $d$ và $AB$ xác định một mặt phẳng $(Q)$ chứa cả hai. |

## Lỗi lặp lại từ 2 lần

| Lỗi | Số lần | Câu |
|---|---|---|
| Nói giao điểm nằm trong đoạn mà không nêu lí do (tứ giác lồi, hai điểm khác phía) | 4 | E058, E060, E063, E064 |

Tôi xếp mức nhẹ vì cả bốn điều đều đúng, nhìn thấy ngay trên hình, và chỉ thiếu một dòng. Người chấm khắt khe hơn có thể xếp mức vừa.

## Câu nghi chuẩn sai

Không có câu nào. Hai chỗ chuẩn có thể ghi thêm:

- E066 b: nếu $AB\perp d_3$ thì không có vị trí nào của $\Delta$ để $MN$ ngắn nhất. Chuẩn chỉ ghi $AN'\perp d_3$; AI nêu đủ cả hai trường hợp.
- E064 d: “ba trường hợp” đúng khi gộp vị trí mặt phẳng đi qua $B$ hoặc $D$. Nếu tách riêng thì số trường hợp khác.

## Cách đọc

- Đọc từng bước của từng ý trong 79 câu.
- Tính lại bằng máy, dùng toạ độ, 54 câu: khớp hết. Có câu tính lại trọn bài, có câu chỉ kiểm phép tính chính. 25 câu còn lại kiểm bằng cách đọc và tính tay.
- E069 kiểm thêm bằng số với ba giá trị $x$: độ dài bốn cạnh, vị trí $I$, phương $IJ$ và mặt phẳng chứa $J$.
- Giới hạn: một người đọc, một lượt. Chưa xem câu hiện trên màn hình và chưa đọc phần dựng hình.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: đọc 79 câu lô a | (QC) Helen |
