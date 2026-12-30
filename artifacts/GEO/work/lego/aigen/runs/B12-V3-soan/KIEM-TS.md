# Kiểm máy đề AI soạn 100 %: B12-V3-soan

Phiên bản: v1.00 · sinh bởi kiem_ts.py · 210 câu

"Qua" chỉ là máy không thấy lỗi. Đáp án, lời giải, đúng dạng và đúng mức do QC chấm.

| Dạng | Câu | Qua | Cần đọc | Trượt | Máy tính lại khớp |
|---|---|---|---|---|---|
| C.KC.DT-SS | 30 | 24 | 5 | 1 | 21 |
| C.MC.NOI | 30 | 29 | 0 | 1 | 9 |
| C.SS.DT-DT | 30 | 29 | 1 | 0 | 4 |
| C.VEC.LUC | 30 | 29 | 1 | 0 | 7 |
| C.VT.THUA-NHAN | 30 | 29 | 0 | 1 | 0 |
| O.MC | 30 | 27 | 3 | 0 | 6 |
| O.VEC | 30 | 29 | 0 | 1 | 0 |

| Loại câu | Câu | Qua | Cần đọc | Trượt | Máy tính lại khớp |
|---|---|---|---|---|---|
| DS | 49 | 46 | 3 | 0 | 0 |
| TL | 42 | 39 | 3 | 0 | 11 |
| TLN | 56 | 51 | 1 | 4 | 25 |
| TN | 63 | 60 | 3 | 0 | 11 |

| Mức | Câu | Qua | Cần đọc | Trượt | Máy tính lại khớp |
|---|---|---|---|---|---|
| NB-TH | 70 | 62 | 7 | 1 | 16 |
| VD | 91 | 86 | 3 | 2 | 22 |
| VDC | 49 | 48 | 0 | 1 | 9 |

## Câu trượt và câu cần đọc

- TS001 (C.KC.DT-SS, TN) · CẦN ĐỌC · gần trùng: bài kho l11d5-0
- TS003 (C.KC.DT-SS, TN) · CẦN ĐỌC · gần trùng: bài kho thithu-dhvinhlan1-p2-phnic9
- TS005 (C.KC.DT-SS, TN) · CẦN ĐỌC · gần trùng: bài kho l11d4-132
- TS010 (C.KC.DT-SS, DS) · CẦN ĐỌC · gần trùng: bài kho l11d5-62 · gần trùng: bài kho l11d6-38 · gần trùng: câu TS029 cùng lượt
- TS022 (C.KC.DT-SS, TLN) · TRƯỢT · không dựng được tin soạn: ngoài phạm vi: Đây là bài hình phẳng về hình chữ nhật (diện tích, chiều dài, khoảng cách giữa hai cạnh song song), không có hình không gian, không dùng vectơ hay toạ độ không gian; theo quy định thuộc
- TS029 (C.KC.DT-SS, TL) · CẦN ĐỌC · gần trùng: bài kho l11d5-62 · gần trùng: bài kho l11d6-38 · gần trùng: câu TS010 cùng lượt
- TS053 (C.MC.NOI, TLN) · TRƯỢT · AI không soạn (thieu-du-kien): Đề chưa cho kích thước hay góc nào. Hiểu là $SO\perp(ABCD)$ với $O$ là giao điểm hai đường chéo, gọi $h=SO$ và $d$ là khoảng cách từ $O$ đến cạnh đáy, thì mặt cầu nội tiếp có $R=\dfrac{hd}{d+\sqrt{h^2+d^2}}$, phụ thuộc cả $h$ và $d$. Chẳng hạn hình thoi có hai đường chéo $6$ và $8$ (nên $d=2{,}4$): với $h=3{,}2$ thì $R=1{,}2$, còn với $h=1{,}8$ thì $R=0{,}8$.
- TS071 (C.SS.DT-DT, DS) · CẦN ĐỌC · gần trùng: bài kho l11d12-39
- TS120 (C.VEC.LUC, TL) · CẦN ĐỌC · đáp án lệch kiem_may: ý _ do_dai: đáp án 53.1000 khác số AI khai 50
- TS137 (C.VT.THUA-NHAN, TLN) · TRƯỢT · AI không soạn (thieu-du-kien): Đề chưa cho biết có ba điểm nào thẳng hàng hay bốn điểm nào khác đồng phẳng không. Gọi bốn điểm đồng phẳng là $A,B,C,D$, hai điểm còn lại là $E,F$ nằm ngoài mặt phẳng ấy, không có ba điểm nào thẳng hàng. Nếu không còn bốn điểm nào khác đồng phẳng thì số mặt phẳng là $C_6^3-C_4^3+1=17$. Nếu $EF\parallel AB$ (nên $A,B,E,F$ đồng phẳng) và không còn bộ bốn đồng phẳng nào khác thì số mặt phẳng là $17-C_4^3+1=14$.
- TS161 (O.MC, DS) · CẦN ĐỌC · gần trùng: câu TS168 cùng lượt
- TS168 (O.MC, TLN) · CẦN ĐỌC · gần trùng: câu TS161 cùng lượt · gần trùng: câu TS175 cùng lượt
- TS175 (O.MC, TL) · CẦN ĐỌC · gần trùng: câu TS168 cùng lượt
- TS204 (O.VEC, TLN) · TRƯỢT · AI không soạn (thieu-du-kien): Đề chưa cho vectơ vận tốc bay $\vec v_1$, vectơ vận tốc gió $\vec v_2$ và chưa nói lấy thành phần nào. Vận tốc tổng là $\vec v=\vec v_1+\vec v_2$, nên với $\vec v_2=\vec j$, nếu $\vec v_1=\vec i$ thì hệ số của $\vec i$ bằng $1$, còn nếu $\vec v_1=2\vec i$ thì hệ số ấy bằng $2$.
