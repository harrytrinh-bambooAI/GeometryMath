# Vòng chỉnh 1: ghi chú của agent đóng vai model và nhận xét của Jarvis
Phiên bản: v1.00 · 2026-12-29 · (Delivery Lead) Jarvis · dùng làm đầu vào cho bản lệnh kế tiếp

Run: `r1-do2-dev` (soạn, lệnh soan_cau.v1.01, agent Sonnet), `r1-cham-opus-dev` (người chấm giải lại câu AI soạn, lệnh cham_cau.v1.00, agent Opus), `r1-do1-opus-dev` (người chấm giải 40 bài mốc của kho), `r1-do2-p0-dev` (mốc thấp, 20 phiếu). Số chính thức: `SCORE.md` và `score.json` trong từng run.

## Điều agent SOẠN thấy lúng túng trong lệnh soạn
- "`nhan_bai` chép E từ `diem_phu`": không nói chép nguyên cặp hay chỉ mã; bốn câu mẫu đều để E rỗng.
- `du_kien` "tính cả số đo nằm trong ý hoặc mệnh đề": không rõ số đo đó là đại lượng được hỏi hay dữ kiện cho trước (B011, B071, B012: số đo chỉ nằm trong mệnh đề).
- Phiếu ghi K.KHONG (không số đo) mà câu phải ra số: phải chọn tỉ số bất biến (B044, B048), hoặc đáp số chỉ là 90 độ (B053).
- `X.LAM-TRON` không nói làm tròn tới hàng nào (tự chọn).
- Phiếu B093: lớp 11 nhưng mảng Oxyz (chương trình lớp 12). Đây là nhãn của kho, phiếu không đổi được; lệnh cần nói phải làm gì khi lớp và mảng vênh nhau.
- B010: phiếu có cực trị + thể tích; B089: O.VTTD + cực trị; B066: điểm phụ gượng; B038: lời giải dài cho câu trắc nghiệm định tính.

## Điều agent CHẤM thấy lúng túng trong lệnh chấm
- Nhãn A của câu trắc nghiệm khi phương án là tên mặt phẳng, tên điểm, tên quan hệ: A.DUNG, A.MENH-DE hay A.TINH (B061, B068, B057, B089; hai người chấm gắn không nhất quán).
- "Có yêu cầu lớn nhất / nhỏ nhất thì A.CUC-TRI": "khoảng cách ngắn nhất" từ điểm tới mặt phẳng thực chất chỉ là khoảng cách điểm – mặt (B093 của kho: nhãn kho là O.KC).
- C.GT.HINH-GI và C.GT.THIET-DIEN: mô tả hai mã đều nhắc hình dạng thiết diện. C.GT.TUYEN và C.SS.DT-DT khi hỏi giao tuyến song song với đường nào.
- "Chiều cao" là khoảng cách hay độ dài (kho gắn C.DAI ở B071 ý c, B012 ý a; người chấm gắn C.KC.DIEM-MP).
- Bảng P không có chỗ cho đường chéo của mặt bên / của đáy. E.MP-PHU có gồm mặt phẳng cho bằng ba điểm không. Q.KHONG và Q.XIEN chồng nhau với hộp / lăng trụ thường. E có ghi trọng tâm / trung điểm khi nó chính là chân đường cao không; nhiều điểm cùng loại thì ghi lặp cặp hay không. K có lấy số đo chỉ nằm trong mệnh đề không.
- TLN có đáp số vô tỉ mà đề không nói hàng làm tròn: ghi "so" đã làm tròn hay "bieu-thuc", có gắn cờ không (B094 của kho bị gắn cờ phu-thuoc-lam-tron; B004 của kho bị gắn cờ de-mau-thuan nhưng đáp số vẫn trùng kho).

## Nhận xét của Jarvis sau khi xem các câu trượt (nửa L0)
- Mọi câu trượt đều ở cổng 2 (nhãn dạng); không câu nào sai đáp án.
- B068: phiếu A.TINH + C.SS.DT-DT; bên soạn hỏi "tỉ số MN/CD" nên người chấm gắn C.DAI. A và C của phiếu khó đi cùng nhau (nhãn A của kho nhiễu); cổng chỉ so C / O.
- B035: phiếu C.GT.HINH-CHIEU; bên soạn hỏi "diện tích hình chiếu vuông góc của tam giác" nên người chấm gắn C.DT.TG.
- B093: phiếu O.KC + cực trị; bên soạn hỏi "giá trị nhỏ nhất của khoảng cách từ M trên mặt cầu tới (P)"; người chấm gắn O.CUC-TRI theo luật ưu tiên của lệnh chấm.
- B048: phiếu Q.KHONG; đề không nêu quan hệ vuông góc nào nhưng bộ luật của kho gắn Q.CHAN.CANH (đề có "trọng tâm tam giác SAB", "(GCD) cắt các cạnh SA, SB"): có vẻ là nhầm của bộ luật.
- Kho gắn M.OXYZ theo chương của nguồn, kể cả khi đề không có toạ độ (B085: "tan của góc giữa hai vectơ" trên hình lập phương, O.VEC.TVH; B093: khoảng cách trong phòng hình hộp, O.KC). Người chấm chỉ đọc chữ đề nên gắn M.KHOI + C.…

## Bảy câu trượt của vòng 1 (in bằng runs/lech.py: nhãn phiếu | nhãn người chấm | đáp án hai bên | đuôi đề)
```
B035 TN · dạng {'D': 'D.TUG.CN', 'H': 'H.HOP.CN', 'M': 'M.KHOI', 'Q': 'Q.DUNG'} · cờ khong
   ý _: phiếu C.GT.HINH-CHIEU | chấm C.DT.TG | soạn ra C | chấm ra C | 
   đề: Cho hình hộp chữ nhật $ABCD.A'B'C'D'$ có $AB=6a$, $AD=8a$. Gọi $O$ là tâm của hình chữ nhật $ABCD$ và $M$ là trung điểm của cạnh $CD$. Diện tích hình chiếu vuông góc của tam giác $A'OM$ trên mặt phẳng $(ABCD)$ bằng
B048 TN · dạng {'D': 'D.TUG.THANG', 'H': 'H.CHOP.TUG', 'M': 'M.KHOI', 'Q': 'Q.KHONG'} · cờ khong
   ý _: phiếu C.DAI | chấm C.DAI | soạn ra D | chấm ra D | 
   đề: Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang với $AB\parallel CD$. Gọi $G$ là trọng tâm của tam giác $SAB$. Mặt phẳng $(GCD)$ cắt các cạnh $SA$, $SB$ lần lượt tại $M$ và $N$. Tỉ số $\dfrac{MN}{AB}$ bằng
B053 TLN · dạng {'D': 'D.TG.VUONG', 'H': 'H.CHOP.TG', 'M': 'M.KHOI', 'Q': 'Q.CHAN.DINH'} · cờ khong
   ý _: phiếu C.VG.MP-MP | chấm C.GOC.MP-MP | soạn ra 90 | chấm ra 90 | 
   đề:  đáy $ABC$ là tam giác vuông tại $B$. Gọi $H$, $K$ lần lượt là hình chiếu vuông góc của $A$ trên $SB$, $SC$. Đường thẳng $HK$ cắt đường thẳng $BC$ tại $I$. Tính số đo (theo đơn vị độ) của góc giữa hai mặt phẳng $(AIK)$ và $(SAC)$.
B068 TN · dạng {'D': 'D.TUG.BH', 'H': 'H.CHOP.TUG', 'M': 'M.KHOI', 'Q': 'Q.KHONG'} · cờ khong
   ý _: phiếu C.SS.DT-DT | chấm C.DAI | soạn ra B | chấm ra B | 
   đề: Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$ là điểm trên cạnh $SA$ sao cho $SM=2MA$. Mặt phẳng $(MCD)$ cắt cạnh $SB$ tại $N$. Tỉ số $\dfrac{MN}{CD}$ bằng
B077 TN · dạng {'D': None, 'H': None, 'M': 'M.LY-THUYET', 'Q': None} · cờ khong
   ý _: phiếu C.VT | chấm C.SS.DT-DT | soạn ra C | chấm ra C | 
   đề: Trong không gian, khẳng định nào sau đây đúng?
B089 TN · dạng {'D': None, 'H': None, 'M': 'M.OXYZ', 'Q': None} · cờ khong
   ý _: phiếu O.VTTD | chấm O.CUC-TRI | soạn ra C | chấm ra C | 
   đề: g quá $13$ km. Một máy bay không người lái bay theo một đường thẳng, luôn giữ độ cao $5$ km so với mặt đất và đi qua điểm $M(4;8;5)$. Quãng đường ngắn nhất mà máy bay có thể bay trong vùng phát hiện của radar là bao nhiêu kilômét?
B093 TLN · dạng {'D': None, 'H': None, 'M': 'M.OXYZ', 'Q': None} · cờ khong
   ý _: phiếu O.KC | chấm O.CUC-TRI | soạn ra 3,77 | chấm ra 3,77 | 
   đề: hông gian với hệ tọa độ $Oxyz$, cho mặt cầu $(S): (x-1)^2+(y-2)^2+(z-3)^2=4$ và mặt phẳng $(P): x+y+z+4=0$. Điểm $M$ thay đổi trên $(S)$. Tìm giá trị nhỏ nhất của khoảng cách từ $M$ đến $(P)$ (làm tròn kết quả đến hàng phần trăm).
```

Số vòng 1 (40 phiếu chỉnh): cổng 1 40/40 · cổng 2 33/40 (máy 39/40, người chấm 34/40) · cổng 3 20/20 · cổng 4 40/40 · cổng 5 40/40 · cổng 6 40/40 · đạt trọn 33/40. Phép đo 1 (người chấm giải 40 bài mốc): đáp án 40/40, nhãn câu hỏi 34/40 (lệch: B071 ý c, B093, B010, B012 ý a, B077, B085), báo nhầm đề hỏng 2/40 (B004, B094).

## Luật giữ / bỏ của vòng 2, ghi 29/12/2026 13:17 TRƯỚC khi có số của lệnh soạn v1.02 và của do1 với lệnh chấm v1.01
- Đã có: chấm lại 40 câu vòng 1 bằng lệnh chấm v1.01 (run r2-cham-r1out-dev) cho đạt trọn 33/40, đúng bằng lệnh chấm v1.00, cùng 7 câu trượt.
- Lệnh chấm v1.01 được giữ nếu: nhãn câu hỏi của người chấm trên 40 bài mốc (run r2-do1-opus-dev) lớn hơn 34/40, đáp án không tụt dưới 40/40 quá 1 bài, và số báo nhầm đề hỏng không tăng. Không thì quay về v1.00.
- Lệnh soạn v1.02 được giữ nếu: đạt trọn của run r2-do2-dev (chấm bằng r2-cham-opus-dev) lớn hơn 33/40. Không thì quay về v1.01.

## Kết quả vòng 2 và quyết định, ghi 29/12/2026 13:27
- Lệnh soạn v1.02 (run r2-do2-dev, chấm bằng r2-cham-opus-dev): cổng 1 40/40 · cổng 2 39/40 (máy 39/40, người chấm 40/40) · cổng 3 19/19 · cổng 4 40/40 · cổng 5 40/40 · cổng 6 40/40 · đạt trọn 39/40. Trượt: B048 (bộ luật gắn Q.CHAN.CANH, phiếu Q.KHONG). 39 > 33 → GIỮ v1.02.
- Lệnh chấm v1.01 (run r2-do1-opus-dev): đáp án 40/40, nhãn câu hỏi 35/40 (v1.00: 34/40), đúng nhóm 36/40, báo nhầm đề hỏng 1/40 (v1.00: 2/40). Đổi so với v1.00: B012, B071 thành trùng; B039 thành lệch; B094 hết báo nhầm. Còn lệch: B010, B039, B077, B085, B093. Qua cả ba điều kiện → GIỮ v1.01; mức tăng 1 bài nằm trong độ dao động giữa hai lượt chạy.
- Không mở vòng 3. Bản chốt: `../LENH-CHOT.md` v1.00.
