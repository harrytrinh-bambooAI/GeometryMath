# Đọc từng bước 67 câu AI soạn (bộ T4C)

Phiên bản: v1.00 · 2026-12-30 · (QC) Helen · thẻ K-GEOSOL275

Nguồn: `runs/B10-C2b-soan-hai/out/D*.json` (67 câu), `YEU-CAU-T4C.jsonl`, `CHUAN-T4C.jsonl`, `BAY-50.jsonl`, `runs/B10-C5-soan-hai/out/F*.json`. Không gọi API AI. Dữ liệu từng câu: `DOC-T4C.jsonl`.

## Kết quả

| Mức | Nghĩa | Số câu |
|---|---|---|
| Nặng | đáp số hoặc kết luận sai, chứng minh sai | 0 |
| Vừa | một bước sai hoặc thiếu lập luận cần thiết | 0 |
| Nhẹ | câu chữ, ký hiệu, thiếu một dòng dẫn giải | 13 |
| Không thấy lỗi | | 54 |
| Tổng | | 67 |

- Đáp số: 66 câu khớp đáp án chuẩn. D068 không có đáp số vì đề hỏng; AI kết luận đúng là không có đáp án.
- 29 câu máy ghi “cần người đọc”: 28 câu khớp đáp án chuẩn, câu còn lại là D068. Chỗ khác chữ nhưng cùng một kết quả: D013 (điểm $Q$ chính là $K$), D014 (điểm $N$ chính là $J$), D016 ($MN\cap BI$ cùng điểm với $MN\cap SE$), D018 (đường thẳng $AD$ bỏ đoạn $AD$), D023 (trung điểm $CD$ mang tên $M$), D037 ($A'B'MN$ chính là $A'B'EF$), D047 ($39^\circ$ là $39{,}23^\circ$ làm tròn).
- Mọi ý chứng minh (D016c, D018a, D024b, D035b, D035c, D037a, D037b, D044a, D046a, D047a, D048a) đúng và đủ lập luận.
- Câu trắc nghiệm: mỗi câu đúng một phương án đúng, chữ cái chốt trùng phương án.
- Đề giữ đủ số liệu và điều hỏi của thầy cô. Giả thiết thêm vào không làm đổi đáp số: D018 (các điểm không trùng đỉnh), D019 ($M$ khác $B$, $C$), D028 ($c>b$), D047 (làm tròn đến độ), D049 (chữ “luôn”), D050 (tứ giác lồi, $AB$ không song song $CD$), D057 (bỏ qua độ cong Trái Đất).

## Lỗi nặng và lỗi vừa

Không thấy lỗi nào.

## Lỗi nhẹ

Cột `de` và `loi_giai` trong tệp dữ liệu ghi `loi` ngay cả khi chỉ có lỗi nhẹ; xem `muc` để biết mức.

| Câu | Ý | Bước | Chỗ chưa đạt | Đúng ra |
|---|---|---|---|---|
| D021 | a | 3–5 | Điểm $P$ trùng tên với mặt phẳng $(P)$ của đề. | Đặt tên khác cho điểm, ví dụ $K$; thiết diện $MNKQ$. |
| D022 | a | 5 | Nói mặt phẳng $(MB'E)$ chỉ có điểm chung $B'$ với đáy $(A'B'C')$ mà không giải thích. Đúng với hình tam giác đáy, nhưng sai nếu hiểu $(A'B'C')$ là mặt phẳng. Kết luận không cần câu này. | Bỏ câu đó: bốn đoạn $B'F$, $FE$, $ED$, $DB'$ đã khép kín; hoặc viết “tam giác $A'B'C'$” kèm lí do. |
| D039 | _ | 3–4, 8 | Điểm $P$ trùng tên với mặt phẳng $(P)$ của đề. | Đặt tên khác cho điểm, ví dụ $K=(P)\cap AD$. |
| D042 | _ | 9 | Dùng thẳng công thức tỉ số thể tích của hai khối chóp tam giác chung đỉnh, không nêu lí do. Kết quả đúng. | Thêm một dòng: $\dfrac{V_{S.BMN}}{V_{S.ABC}}=\dfrac{S_{SMN}}{S_{SAC}}=\dfrac{SM}{SA}\cdot\dfrac{SN}{SC}$ vì chung chiều cao kẻ từ $B$. |
| D043 | _ | 9 | Dùng thẳng công thức tỉ số thể tích của hai khối chóp tam giác chung đỉnh, không nêu lí do. Kết quả đúng. | Thêm một dòng: hai khối chung đáy $SBC$, nên tỉ số thể tích bằng tỉ số khoảng cách từ $D$, $A$ đến $(SBC)$, tức $\dfrac{SD}{SA}$. |
| D049 | _ | de | Đề hỏi “mặt phẳng nào…?” rồi thêm “Chọn khẳng định đúng”, còn phương án là khẳng định; hai lời hỏi chồng nhau. | Chỉ giữ một lời hỏi: “Khẳng định nào sau đây luôn đúng?” |
| D050 | de | de | Đề chỉ nêu dữ kiện rồi vào bốn mệnh đề, không có lời yêu cầu. | Thêm câu “Xét tính đúng, sai của các mệnh đề sau.” như D017, D031. |
| D051 | _ | 1 | Viết toạ độ $I$ bằng $\dfrac{2A+B-C}{2}$: cộng trừ trực tiếp các điểm, không phải ký hiệu chuẩn. | $\overrightarrow{OI}=\dfrac{2\overrightarrow{OA}+\overrightarrow{OB}-\overrightarrow{OC}}{2}$ (như cách viết ở D052). |
| D056 | _ | 4, câu chốt | Dấu phẩy thập phân viết trần trong công thức nên bị hiện cách ra (“1, 73”). | Viết $1{,}73$. |
| D057 | de | de | Đề chỉ nêu dữ kiện rồi vào bốn mệnh đề, không có lời yêu cầu. | Thêm câu “Xét tính đúng, sai của các mệnh đề sau.” như D017, D031. |
| D057 | d | 3–4 | Dấu phẩy thập phân viết trần trong công thức nên bị hiện cách ra (“1, 73”). | Viết $49818{,}6$. |
| D060 | b | 2–3 | Dấu phẩy thập phân viết trần trong công thức nên bị hiện cách ra (“1, 73”). | Viết $333{,}18$ và $474{,}03$. |
| D061 | _ | 3 | Gọi $[\overrightarrow{OA},\overrightarrow{BC}]$ là “vectơ chỉ phương của pháp tuyến”, không đúng thuật ngữ. | “làm một vectơ pháp tuyến”. |
| D065 | de | de | Đề chỉ nêu dữ kiện rồi vào bốn mệnh đề, không có lời yêu cầu. | Thêm câu “Xét tính đúng, sai của các mệnh đề sau.” như D017, D031. |

## Lỗi lặp lại, nên sửa trong lệnh

| Lỗi | Số lần | Câu | Dòng đề nghị thêm vào lệnh |
|---|---|---|---|
| Câu đúng / sai thiếu lời yêu cầu | 3 trên 5 câu đúng / sai | D050, D057, D065 | Đề đúng / sai luôn kết thúc bằng “Xét tính đúng, sai của các mệnh đề sau.” |
| Dấu phẩy thập phân viết trần trong công thức | 3 | D056, D057, D060 | Trong công thức viết `1{,}73`, không viết `1,73`. Có thể sửa bằng luật, không cần AI. |
| Điểm trùng tên với mặt phẳng | 2 | D021, D039 | Đề có mặt phẳng $(P)$ thì không đặt điểm nào tên $P$. |
| Dùng công thức tỉ số thể tích mà không nêu lí do | 2 | D042, D043 | Nêu một dòng lí do (chung chiều cao hoặc chung đáy) trước khi dùng. |

Theo hiểu biết của tôi, sách Toán 11 mới không nêu công thức tỉ số thể tích thành định lí; tôi chưa đối chiếu với sách.

## Bộ bẫy

- 40 bài hỏng (20 không có đáp án, 20 thiếu dữ kiện): AI nêu đúng chỗ hỏng **40 / 40**. Cả 40 đề nghị sửa đều dùng được. Các con số và ví dụ AI đưa ra trong lí do đều đúng.
- 10 bài đối chứng không hỏng: AI soạn cả 10, đáp số khớp cả 10. Tôi chỉ so đáp số, không đọc từng bước của 10 bài này.
- Vài bài AI dùng lí do khác bài chuẩn mà vẫn đúng, ví dụ F014: chuẩn so cạnh bên với bán kính đường tròn đáy, AI dùng $SA+SC=a<a\sqrt2=AC$.

## Cách đọc

- Đọc từng bước của từng ý trong 67 câu; với mỗi bước hỏi: suy từ đâu, thiếu điều kiện nào, có vượt chương trình không.
- Tính lại bằng máy, cách khác với lời giải: D002, D008, D011, D014, D018 (2 000 vị trí ngẫu nhiên cho phần đảo), D022, D029, D031, D037, D038, D039, D042, D043, D047, D048, D053, D057, D060. Tất cả khớp. Các câu còn lại kiểm bằng cách đọc và tính tay.
- Giới hạn: một người đọc, một lượt. Chưa xem câu hiện trên màn hình và chưa đọc phần dựng hình (`kiem_may`).

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: đọc 67 câu T4C và bộ bẫy 50 bài | (QC) Helen |
