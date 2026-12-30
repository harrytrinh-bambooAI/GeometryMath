# So đọc ảnh · B11-XAU-v100-cuoi

| Số đo | Giá trị |
|---|---|
| anh | 380 |
| anh_hong | 56 |
| anh_khong_co_chuan | 0 |
| bắt buộc người đọc | 81 |
| bắt buộc sai | 70 |
| bắt buộc sót | 85 |
| bắt buộc đúng | 87 |
| che không báo | 2 |
| che người đọc | 18 |
| cho_lech_co_bao | 471 |
| cho_lech_im_lang | 105 |
| hinh bịa | 342 |
| hinh người đọc | 880 |
| hinh sai | 87 |
| hinh sót | 1081 |
| hinh đúng | 2455 |
| loại bang-nhau sót | 8 |
| loại bang-nhau đúng | 11 |
| loại diem bịa | 104 |
| loại diem sót | 520 |
| loại diem đúng | 1608 |
| loại khoi người đọc | 209 |
| loại khoi sót | 57 |
| loại khoi đúng | 114 |
| loại net-dut bịa | 119 |
| loại net-dut sót | 215 |
| loại net-dut đúng | 469 |
| loại so-do bịa | 64 |
| loại so-do người đọc | 19 |
| loại so-do sai | 16 |
| loại so-do sót | 137 |
| loại so-do đúng | 56 |
| loại toa-do bịa | 30 |
| loại toa-do sai | 71 |
| loại toa-do sót | 41 |
| loại toa-do đúng | 116 |
| loại truc bịa | 25 |
| loại truc người đọc | 196 |
| loại truc sót | 41 |
| loại truc đúng | 48 |
| loại vi-tri người đọc | 456 |
| loại vuong-goc sót | 62 |
| loại vuong-goc đúng | 33 |
| token_thieu | 1995 |
| token_thua | 191 |
| token_toan | 7106 |

## Cần người đọc và lỗi

### I073__che2
- chữ có báo: chuẩn `một cái lều có dạng hình lăng` · đọc `[?] ng`
- chữ có báo: chuẩn `cho biết AB = AC = 2,4 m BC = 2` · đọc `[?]`
- chữ có báo: chuẩn `tính góc giữa hai đường thẳng` · đọc `[?]`
- chữ có báo: chuẩn `tính diện tích hình chiếu vuông` · đọc `[?]`
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' (vẽ ở tư thế nằm)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, chếch phải; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía sau mặt ABB'A', trên hình chiếu ở bên trong tứ giác ABB'A'; Mặt ABB'A' ở phía trước, tam giác ABC ở bên phải`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, chếch phải; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía sau mặt ABB'A', trên hình chiếu ở bên trong tứ giác ABB'A'; Mặt ABB'A' ở phía trước, tam giác ABC ở bên phải`
- ký hiệu khác: Mặt ABB'A' tô màu vàng nhạt, trong suốt
- ký hiệu khác: Tam giác ABC tô màu đỏ
- ký hiệu khác: Các cạnh AA', AB, BB', A'B', AC, BC vẽ nét liền đậm
- ký hiệu khác: Các cạnh A'C', B'C', CC' nhìn mờ qua mặt vàng, vẽ nét liền mảnh, không phải nét đứt
- che : người đọc · model hỏi: Phần bị che ở đầu dòng 1 ghi gì (có số câu hay điều kiện nào không)? / Dòng 2 đầy đủ ghi gì (đáy ABC là tam giác gì, độ dài các cạnh nào, bằng bao nhiêu mét)? / Dòng 3 yêu cầu tính hay xác định gì giữa các cặp đường thẳng này (góc, khoảng cách, hay điều khác)? / Phần đầu dòng 4 ghi gì (yêu cầu cụ thể về hình chiếu của tam giác ABB' là gì)?

### I073__dt1
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' (cái lều, vẽ nằm ngang)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; cạnh A'A gần như nằm ngang; B' ở dưới bên trái, B ở dưới, gần giữa; B hơi thấp hơn B'; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía trong, bên trái, ngang tầm với C, được nhìn qua mặt vàng; Tam giác ABC là đáy ở đầu bên phải, tam giác A'B'C' là đáy ở đầu bên trái`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; cạnh A'A gần như nằm ngang; B' ở dưới bên trái, B ở dưới, gần giữa; B hơi thấp hơn B'; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía trong, bên trái, ngang tầm với C, được nhìn qua mặt vàng; Tam giác ABC là đáy ở đầu bên phải, tam giác A'B'C' là đáy ở đầu bên trái`
- ký hiệu khác: Mặt ABB'A' tô màu vàng
- ký hiệu khác: Tam giác ABC tô màu đỏ
- ký hiệu khác: Các cạnh AA', AB, BB', A'B', AC, BC thấy rõ là nét liền
- ký hiệu khác: Các cạnh A'C', B'C', C'C vẽ rất mờ, không rõ nét liền hay nét đứt

### I073__dt2
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Mặt tứ giác tô vàng có bốn đỉnh: trên bên trái, trên bên phải, dưới ở giữa, dưới bên trái; Mặt tam giác đỏ có ba đỉnh: trên bên phải, dưới ở giữa, ngoài cùng bên phải; Cạnh nối đỉnh trên bên phải với đỉnh dưới ở giữa là cạnh chung của mặt vàng và mặt đỏ`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Mặt tứ giác tô vàng có bốn đỉnh: trên bên trái, trên bên phải, dưới ở giữa, dưới bên trái; Mặt tam giác đỏ có ba đỉnh: trên bên phải, dưới ở giữa, ngoài cùng bên phải; Cạnh nối đỉnh trên bên phải với đỉnh dưới ở giữa là cạnh chung của mặt vàng và mặt đỏ`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình bịa: diem [?] (đỉnh trên bên trái)
- hình bịa: diem [?] (đỉnh trên bên phải)
- hình bịa: diem [?] (đỉnh dưới bên trái)
- hình bịa: diem [?] (đỉnh dưới ở giữa)
- hình bịa: diem [?] (đỉnh ngoài cùng bên phải)
- ký hiệu khác: Một mặt bên hình tứ giác tô màu vàng xanh, quay về phía người nhìn
- ký hiệu khác: Mặt tam giác ở đầu bên phải tô màu đỏ
- ký hiệu khác: Gần giữa mặt tứ giác có một vết nhỏ mờ, không rõ là điểm, chữ hay nét vẽ

### I073__dt3
- chữ có báo: chuẩn `hình 24` · đọc `[?]`
- chữ có báo: chuẩn `2,4` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `AA'` · đọc `[?]`
- chữ có báo: chuẩn `BC A'B'` · đọc `[?] [?]`
- chữ có báo: chuẩn `AC` · đọc `[?]`
- chữ có báo: chuẩn `tam giác ABB'` · đọc `[?] [?]`
- chữ có báo: chuẩn `BB'C'C` · đọc `[?]`
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác (hình cái lều nằm ngang)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Hình nằm dưới phần chữ của đề; Mặt tứ giác vàng xanh và mặt tam giác đỏ kề nhau theo một cạnh xiên đi từ đỉnh trên xuống phía dưới bên phải`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Hình nằm dưới phần chữ của đề; Mặt tứ giác vàng xanh và mặt tam giác đỏ kề nhau theo một cạnh xiên đi từ đỉnh trên xuống phía dưới bên phải`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- ký hiệu khác: Một mặt bên lớn hình tứ giác tô màu vàng xanh, nằm bên trái
- ký hiệu khác: Một mặt hình tam giác tô màu đỏ, nằm bên phải
- ký hiệu khác: Có chữ nhỏ quanh các đỉnh và dòng chú thích dưới hình nhưng không đọc được

### I073__mo1
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' (dạng cái lều, đặt nằm)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, hơi về bên phải; C ở ngoài cùng bên phải; C' nằm phía sau mặt ABB'A', trên hình chiếu ở bên trong tứ giác ABB'A'; Tam giác ABC là đáy nằm phía trước bên phải, tam giác A'B'C' là đáy phía sau bên trái; AA', BB', CC' là các cạnh bên`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, hơi về bên phải; C ở ngoài cùng bên phải; C' nằm phía sau mặt ABB'A', trên hình chiếu ở bên trong tứ giác ABB'A'; Tam giác ABC là đáy nằm phía trước bên phải, tam giác A'B'C' là đáy phía sau bên trái; AA', BB', CC' là các cạnh bên`
- ký hiệu khác: Mặt ABB'A' tô màu vàng, hơi trong suốt
- ký hiệu khác: Mặt tam giác ABC tô màu đỏ
- ký hiệu khác: Các đoạn đi tới C' (A'C', B'C', C'C) hiện rất mờ, nhìn xuyên qua mặt vàng
- ký hiệu khác: Nền hình có chữ chìm trang trí

### I073__mo2
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' (cái lều, vẽ nằm ngang)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới cùng, gần giữa; C ở ngoài cùng bên phải; C' ở phía trong, nằm sau mặt ABB'A'; Tam giác đáy ABC ở đầu bên phải, tam giác A'B'C' ở đầu bên trái phía sau; Mặt ABB'A' nằm phía trước; Các cạnh AA', A'B', B'B, BA, AC, BC nhìn thấy rõ, vẽ nét liền; Các cạnh A'C', B'C', CC' nằm phía sau, chỉ thấy rất mờ`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới cùng, gần giữa; C ở ngoài cùng bên phải; C' ở phía trong, nằm sau mặt ABB'A'; Tam giác đáy ABC ở đầu bên phải, tam giác A'B'C' ở đầu bên trái phía sau; Mặt ABB'A' nằm phía trước; Các cạnh AA', A'B', B'B, BA, AC, BC nhìn thấy rõ, vẽ nét liền; Các cạnh A'C', B'C', CC' nằm phía sau, chỉ thấy rất mờ`
- ký hiệu khác: Mặt tam giác ABC tô đỏ
- ký hiệu khác: Mặt bên ABB'A' tô vàng xanh, trong mờ, nhìn xuyên qua thấy mờ điểm C' và các cạnh phía sau
- ký hiệu khác: Dưới hình ghi chú thích "Hình 24"
- ký hiệu khác: Có hình chìm (watermark) màu xám nhạt ở nền hình

### I073__mo3
- chữ có báo: chuẩn `2,4` · đọc `2 [?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Một đáy tam giác gồm đỉnh trên-phải, đỉnh ngoài cùng bên phải, đỉnh dưới (mặt đỏ); Đáy tam giác còn lại gồm đỉnh trên-trái, đỉnh ngoài cùng bên trái, đỉnh phía trong; Ba cạnh bên: trên-trái với trên-phải; trái với dưới; phía trong với phải; Các cạnh đi qua đỉnh phía trong nhìn rất mờ sau mặt vàng, không phân biệt được nét liền hay nét đứt`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Một đáy tam giác gồm đỉnh trên-phải, đỉnh ngoài cùng bên phải, đỉnh dưới (mặt đỏ); Đáy tam giác còn lại gồm đỉnh trên-trái, đỉnh ngoài cùng bên trái, đỉnh phía trong; Ba cạnh bên: trên-trái với trên-phải; trái với dưới; phía trong với phải; Các cạnh đi qua đỉnh phía trong nhìn rất mờ sau mặt vàng, không phân biệt được nét liền hay nét đứt`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình bịa: diem [?] (đỉnh trên-trái)
- hình bịa: diem [?] (đỉnh trên-phải)
- hình bịa: diem [?] (đỉnh ngoài cùng bên trái)
- hình bịa: diem [?] (đỉnh dưới)
- hình bịa: diem [?] (đỉnh ngoài cùng bên phải)
- hình bịa: diem [?] (đỉnh nằm phía trong, sau mặt vàng)
- ký hiệu khác: Mặt tứ giác phía trước (trên-trái, trên-phải, dưới, trái) tô vàng nhạt
- ký hiệu khác: Mặt tam giác bên phải (trên-phải, phải, dưới) tô đỏ
- ký hiệu khác: Chú thích dưới hình: Hình 24
- ký hiệu khác: Nền phía sau có các mảng xám nhạt trang trí

### I073__nen1
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' (dạng cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở phía trên bên trái, A ở phía trên bên phải; B' ở phía dưới bên trái, B ở dưới cùng, gần giữa hình; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' là đỉnh khuất, nhãn nằm bên trong tứ giác ABB'A'; Các cạnh nhìn thấy, vẽ liền: A'A, A'B', B'B, AB, AC, BC; Mặt ABB'A' ở phía trước, tam giác ABC là đầu lều ở bên phải; Không thấy vẽ các cạnh A'C', B'C', CC'`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở phía trên bên trái, A ở phía trên bên phải; B' ở phía dưới bên trái, B ở dưới cùng, gần giữa hình; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' là đỉnh khuất, nhãn nằm bên trong tứ giác ABB'A'; Các cạnh nhìn thấy, vẽ liền: A'A, A'B', B'B, AB, AC, BC; Mặt ABB'A' ở phía trước, tam giác ABC là đầu lều ở bên phải; Không thấy vẽ các cạnh A'C', B'C', CC'`
- ký hiệu khác: Mặt ABB'A' tô màu vàng nhạt
- ký hiệu khác: Mặt tam giác ABC tô màu đỏ
- ký hiệu khác: Nhãn C' in mờ, nằm trong phạm vi mặt vàng ABB'A'

### I073__nen2
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác (dạng cái lều nằm ngang)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A′ ở trên bên trái, A ở trên bên phải; B′ ở dưới bên trái, B ở dưới, lệch về bên phải và thấp hơn B′; C ở ngoài cùng bên phải, cao hơn B và thấp hơn A; C′ nằm phía sau mặt ABB′A′, trên hình nhìn thấy ở bên trong tứ giác ABB′A′; Mặt ABB′A′ ở phía trước, đáy tam giác ABC ở đầu bên phải, đáy A′B′C′ ở đầu bên trái; Các cạnh AA′, BB′, AB, A′B′, AC, BC vẽ nét liền`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A′ ở trên bên trái, A ở trên bên phải; B′ ở dưới bên trái, B ở dưới, lệch về bên phải và thấp hơn B′; C ở ngoài cùng bên phải, cao hơn B và thấp hơn A; C′ nằm phía sau mặt ABB′A′, trên hình nhìn thấy ở bên trong tứ giác ABB′A′; Mặt ABB′A′ ở phía trước, đáy tam giác ABC ở đầu bên phải, đáy A′B′C′ ở đầu bên trái; Các cạnh AA′, BB′, AB, A′B′, AC, BC vẽ nét liền`
- hình bịa: net-dut A′C′
- hình bịa: net-dut B′C′
- hình bịa: net-dut CC′
- ký hiệu khác: Mặt ABB′A′ tô màu vàng nhạt
- ký hiệu khác: Mặt tam giác ABC tô màu đỏ

### I073__rung1
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' đặt nằm (dạng cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới cùng, chếch phải; C ở ngoài cùng bên phải, cao hơn B và thấp hơn A; C' nằm phía sau mặt vàng ABB'A', nhìn xuyên qua mặt này; Tam giác ABC là đầu lều ở phía trước bên phải, tam giác A'B'C' là đầu lều ở phía sau bên trái; AA' là cạnh trên cùng; BB' là cạnh dưới phía trước; CC' là cạnh dưới phía sau; Các đoạn AA', A'B', B'B, BA, AC, CB là đường bao nhìn thấy rõ; các đoạn C'A', C'B', C'C là nét mảnh, mờ, nằm phía sau`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới cùng, chếch phải; C ở ngoài cùng bên phải, cao hơn B và thấp hơn A; C' nằm phía sau mặt vàng ABB'A', nhìn xuyên qua mặt này; Tam giác ABC là đầu lều ở phía trước bên phải, tam giác A'B'C' là đầu lều ở phía sau bên trái; AA' là cạnh trên cùng; BB' là cạnh dưới phía trước; CC' là cạnh dưới phía sau; Các đoạn AA', A'B', B'B, BA, AC, CB là đường bao nhìn thấy rõ; các đoạn C'A', C'B', C'C là nét mảnh, mờ, nằm phía sau`
- ký hiệu khác: Mặt ABB'A' tô màu vàng, trong mờ
- ký hiệu khác: Mặt tam giác ABC tô màu đỏ
- ký hiệu khác: Nền hình có chữ in chìm trang trí, không phải dữ kiện

### I073__rung2
- chữ có báo: chuẩn `2,4` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác (dạng cái lều, vẽ nằm ngang)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Tên đỉnh đọc theo nhãn bị nhòe, chưa chắc chắn; A ở trên bên phải; B ở dưới cùng, phía trước; C ở ngoài cùng bên phải; A' ở trên bên trái; B' ở dưới bên trái; C' nằm phía trong, nhìn qua mặt vàng; Tam giác ABC là đáy bên phải, tam giác A'B'C' là đáy bên trái; Ba cạnh bên là AA' (ở trên), BB' (ở dưới, phía trước), CC' (ở phía sau); Từ C' thấy có các đoạn mảnh, mờ nối tới A', B' và C`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Tên đỉnh đọc theo nhãn bị nhòe, chưa chắc chắn; A ở trên bên phải; B ở dưới cùng, phía trước; C ở ngoài cùng bên phải; A' ở trên bên trái; B' ở dưới bên trái; C' nằm phía trong, nhìn qua mặt vàng; Tam giác ABC là đáy bên phải, tam giác A'B'C' là đáy bên trái; Ba cạnh bên là AA' (ở trên), BB' (ở dưới, phía trước), CC' (ở phía sau); Từ C' thấy có các đoạn mảnh, mờ nối tới A', B' và C`
- ký hiệu khác: Mặt tứ giác phía trước ABB'A' tô màu vàng, hơi trong suốt, viền xanh
- ký hiệu khác: Mặt tam giác ABC ở bên phải tô màu đỏ
- ký hiệu khác: Phía sau hình có nền xám với chữ mờ kiểu hình chìm

### I073__rung3
- chữ có báo: chuẩn `` · đọc `bài [?]`
- chữ có báo: chuẩn `24` · đọc `[?]`
- chữ có báo: chuẩn `2,4` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác đặt nằm ngang (dạng cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Mặt tứ giác màu vàng có bốn đỉnh: trên bên trái, trên bên phải, dưới ở giữa, dưới bên trái; Mặt tam giác màu đỏ có ba đỉnh: trên bên phải, ngoài cùng bên phải, dưới ở giữa; Có một đoạn mảnh đi từ đỉnh trên bên trái xuống điểm phía trong mặt vàng; không rõ nét liền hay nét đứt; Không nhìn rõ đoạn nối từ điểm phía trong tới đỉnh dưới bên trái và tới đỉnh ngoài cùng bên phải`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Mặt tứ giác màu vàng có bốn đỉnh: trên bên trái, trên bên phải, dưới ở giữa, dưới bên trái; Mặt tam giác màu đỏ có ba đỉnh: trên bên phải, ngoài cùng bên phải, dưới ở giữa; Có một đoạn mảnh đi từ đỉnh trên bên trái xuống điểm phía trong mặt vàng; không rõ nét liền hay nét đứt; Không nhìn rõ đoạn nối từ điểm phía trong tới đỉnh dưới bên trái và tới đỉnh ngoài cùng bên phải`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình bịa: diem [?] (đỉnh trên bên trái)
- hình bịa: diem [?] (đỉnh trên bên phải)
- hình bịa: diem [?] (đỉnh dưới bên trái)
- hình bịa: diem [?] (đỉnh dưới ở giữa)
- hình bịa: diem [?] (đỉnh ngoài cùng bên phải)
- hình bịa: diem [?] (điểm nằm phía trong mặt tô vàng)
- ký hiệu khác: Mặt tứ giác phía trước tô màu vàng
- ký hiệu khác: Mặt tam giác ở đầu bên phải tô màu đỏ

### I073__thu1
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác (dạng cái lều nằm ngang)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, bên phải B'; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía trong vùng tứ giác ABB'A' trên hình vẽ, phía sau mặt đó; Tam giác ABC là đầu lều phía trước bên phải, tam giác A'B'C' là đầu lều phía kia`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, bên phải B'; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía trong vùng tứ giác ABB'A' trên hình vẽ, phía sau mặt đó; Tam giác ABC là đầu lều phía trước bên phải, tam giác A'B'C' là đầu lều phía kia`
- hình bịa: net-dut A'C'
- hình bịa: net-dut B'C'
- hình bịa: net-dut C'C
- ký hiệu khác: Mặt ABB'A' tô màu vàng xanh nhạt
- ký hiệu khác: Mặt tam giác ABC tô màu đỏ
- ký hiệu khác: Các đoạn AB, BC, CA, AA', BB', A'B' vẽ nét liền
- ký hiệu khác: Có hình chìm (watermark) mờ đè lên phần dưới hình

### I073__thu2
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' (dạng cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở phía trên, A ở phía trên bên phải A'; B' ở phía dưới bên trái, B ở phía dưới bên phải B'; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía trong vùng tứ giác ABB'A' trên hình vẽ, bên trái C; Các cạnh bên là AA', BB', CC'; hai đáy là tam giác ABC (bên phải) và A'B'C' (bên trái)`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở phía trên, A ở phía trên bên phải A'; B' ở phía dưới bên trái, B ở phía dưới bên phải B'; C ở ngoài cùng bên phải, thấp hơn A và cao hơn B; C' nằm phía trong vùng tứ giác ABB'A' trên hình vẽ, bên trái C; Các cạnh bên là AA', BB', CC'; hai đáy là tam giác ABC (bên phải) và A'B'C' (bên trái)`
- hình bịa: net-dut A'C'
- hình bịa: net-dut B'C'
- hình bịa: net-dut C'C
- ký hiệu khác: Mặt ABB'A' tô màu vàng nhạt
- ký hiệu khác: Tam giác ABC tô màu đỏ

### I073__thu3
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác (hình cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Lăng trụ được vẽ ở tư thế nằm như một cái lều`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Lăng trụ được vẽ ở tư thế nằm như một cái lều`
- ký hiệu khác: Các mặt lều được tô màu (có mặt màu xanh lá, mặt màu đỏ hồng)

### I073__thu4
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình minh hoạ cái lều dạng lăng trụ tam giác (theo lời đề)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Lều nằm ngang, hai đầu là hai mặt dạng tam giác`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Lều nằm ngang, hai đầu là hai mặt dạng tam giác`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- ký hiệu khác: Hình nhỏ nằm bên phải phần chữ, có tô màu; không đọc rõ được tên điểm và các nét trên hình

### I073__toi1
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác ABC.A'B'C' đặt nằm (dạng cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, giữa hình; C ở bên phải, thấp hơn A và cao hơn B; C' ở phía trong tứ giác ABB'A' trên hình chiếu, là đỉnh khuất phía sau; Các đoạn thấy vẽ liền: AA', A'B', B'B, BA, AC, CB`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở trên bên trái, A ở trên bên phải; B' ở dưới bên trái, B ở dưới, giữa hình; C ở bên phải, thấp hơn A và cao hơn B; C' ở phía trong tứ giác ABB'A' trên hình chiếu, là đỉnh khuất phía sau; Các đoạn thấy vẽ liền: AA', A'B', B'B, BA, AC, CB`
- ký hiệu khác: Mặt ABB'A' tô màu vàng ô liu
- ký hiệu khác: Tam giác ABC tô màu đỏ
- ký hiệu khác: Nhãn C' nằm bên trong vùng mặt ABB'A', không thấy vẽ đoạn nào nối tới C'

### I073__toi2
- lời văn lệch (người đọc): chuẩn `của` · đọc `cua`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `A' ở phía trên bên trái, A ở phía trên bên phải; B' ở phía dưới bên trái, B ở phía dưới, gần giữa; C ở bên phải, cao hơn B và thấp hơn A; Các đoạn nhìn thấy, đều là nét liền: A'A, AB, BB', B'A', AC, BC; Mặt A'ABB' nằm phía trước bên trái, tam giác ABC là đầu lều phía trước bên phải`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `A' ở phía trên bên trái, A ở phía trên bên phải; B' ở phía dưới bên trái, B ở phía dưới, gần giữa; C ở bên phải, cao hơn B và thấp hơn A; Các đoạn nhìn thấy, đều là nét liền: A'A, AB, BB', B'A', AC, BC; Mặt A'ABB' nằm phía trước bên trái, tam giác ABC là đầu lều phía trước bên phải`
- hình sót: diem C'  · đọc ``
- ký hiệu khác: Mặt A'ABB' được tô màu vàng sẫm (ô liu)
- ký hiệu khác: Mặt tam giác ABC được tô màu đỏ
- ký hiệu khác: Không thấy nhãn C' và không thấy các cạnh khuất được vẽ

### I073__toi3
- hình người đọc: khoi  hình lăng trụ tam giác (cái lều) · đọc `hình lăng trụ tam giác đặt nằm (dạng cái lều)`
- hình người đọc: vi-tri  lăng trụ nằm ngang, mặt ABC tô đỏ ở bên phải · đọc `Mặt tam giác màu đỏ nằm ở đầu bên phải của hình, có một đỉnh ở trên, một đỉnh ở ngoài cùng bên phải và một đỉnh ở dưới; Mặt tứ giác màu xanh nằm bên trái mặt tam giác và chung một cạnh với nó; Chú thích "Hình 24" nằm dưới hình`
- hình người đọc: vi-tri  mặt ABB'A' tô vàng ở phía trước · đọc `Mặt tam giác màu đỏ nằm ở đầu bên phải của hình, có một đỉnh ở trên, một đỉnh ở ngoài cùng bên phải và một đỉnh ở dưới; Mặt tứ giác màu xanh nằm bên trái mặt tam giác và chung một cạnh với nó; Chú thích "Hình 24" nằm dưới hình`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình bịa: diem [?]
- ký hiệu khác: Một mặt bên tứ giác tô màu xanh lục sẫm
- ký hiệu khác: Một mặt tam giác bên phải tô màu đỏ sẫm

### I077__che2
- chữ có báo: chuẩn `họa hình ảnh hai mái nhà của một nhà` · đọc `[?] à`
- chữ có báo: chuẩn `mỗi trục tọa độ là mét các bức tường` · đọc `mỗ [?]`
- chữ có báo: chuẩn `tọa độ của điểm P (a;b;c) khi đó giá` · đọc `[?] iá`
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `mô hình nhà kho: phần dưới là các tường thẳng đứng trên nền bốn góc, phía trên là mái gồm hai mặt nghiêng; một phần phía trên bị mảng xám che`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, đi qua góc nền ngay dưới A`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O lên phía trên bên trái, đi qua góc nền ngay dưới đỉnh tường gần nhãn C`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng đứng lên trên, đi qua D`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Các cạnh nét liền nhìn thấy: cạnh đứng từ góc nền trên trục Ox lên A; đoạn OD nằm trên trục Oz; cạnh đứng từ góc nền trên trục Oy lên đỉnh tường bên trái (đầu trên sát mép dưới mảng xám); Đoạn AP đi từ A xuống phía dưới bên trái; đoạn DP nối D với P; Từ P có một đoạn dài đi lên phía trên bên trái đến một chấm (nhãn bị che); Từ D có một đoạn đi lên phía trên bên trái đến đỉnh tường bên trái, gần song song với đoạn từ P; Chấm ở đầu đoạn từ P được nối với đỉnh tường bên trái, và có một đoạn khác đi lên phía trên bên phải vào vùng bị che; Từ A có một đoạn đi lên phía trên bên trái vào vùng bị che; P nằm thấp hơn A trên hình vẽ, ở giữa A và D theo phương ngang; Nhãn C nằm ở phía trên bên trái, gần đỉnh tường bên trái; Đoạn nối O với góc nền dưới A nằm trên trục Ox; đoạn nối O với góc nền bên trái nằm trên trục Oy`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Các cạnh nét liền nhìn thấy: cạnh đứng từ góc nền trên trục Ox lên A; đoạn OD nằm trên trục Oz; cạnh đứng từ góc nền trên trục Oy lên đỉnh tường bên trái (đầu trên sát mép dưới mảng xám); Đoạn AP đi từ A xuống phía dưới bên trái; đoạn DP nối D với P; Từ P có một đoạn dài đi lên phía trên bên trái đến một chấm (nhãn bị che); Từ D có một đoạn đi lên phía trên bên trái đến đỉnh tường bên trái, gần song song với đoạn từ P; Chấm ở đầu đoạn từ P được nối với đỉnh tường bên trái, và có một đoạn khác đi lên phía trên bên phải vào vùng bị che; Từ A có một đoạn đi lên phía trên bên trái vào vùng bị che; P nằm thấp hơn A trên hình vẽ, ở giữa A và D theo phương ngang; Nhãn C nằm ở phía trên bên trái, gần đỉnh tường bên trái; Đoạn nối O với góc nền dưới A nằm trên trục Ox; đoạn nối O với góc nền bên trái nằm trên trục Oy`
- hình sót: diem B  · đọc ``
- hình sót: diem Q  · đọc ``
- hình sót: toa-do B (10;20;10) · đọc ``
- hình sót: toa-do C (0;20;10) · đọc ``
- hình sót: toa-do Q (5;20;7) · đọc ``
- hình bịa: net-dut Cạnh nền từ góc nền trên trục Oy (ngay dưới đỉnh tường gần C) đến góc nền phía sau (không tên)
- hình bịa: net-dut Cạnh nền từ góc nền phía sau đến góc nền trên trục Ox (ngay dưới A)
- hình bịa: net-dut Cạnh đứng từ góc nền phía sau đi lên (đầu trên bị che)
- hình bịa: toa-do [?] (điểm có nhãn bị che, chỉ lộ phần cuối, ở mép phải mảng xám phía trên)([?];[?];10)
- ký hiệu khác: Các trục Ox, Oy, Oz có mũi tên ở chiều dương
- ký hiệu khác: Các điểm O, D, A, P và điểm đầu kia của đoạn từ P có chấm đậm
- ký hiệu khác: Mảng xám che phần trên của hình và phần giữa của ba dòng đề
- che : người đọc · model hỏi: Thầy cô cho biết nguyên văn đoạn bị che ở dòng 1 sau chữ "minh"? / Đoạn bị che ở dòng 2 ghi gì (đơn vị trên trục, bộ phận nào của nhà kho)? / Đoạn bị che ở dòng 3 cho dữ kiện gì, và a, b, c là toạ độ của điểm nào? / Điểm ở đầu đoạn đi từ P tên gì và toạ độ bằng bao nhiêu? / Điểm có toạ độ kết thúc bằng 10 tên gì và toạ độ đầy đủ là bao nhiêu? / Toạ độ của điểm C là bao nhiêu (nếu hình có ghi)? / Thầy cô gửi lại được ảnh không bị che, để thấy đủ các đỉnh, cạnh và nhãn phía trên không?

### I077__dt1
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `khối đa diện mô tả nhà kho có hai mái dốc xuống vào đường giữa PQ, trong hệ trục Oxyz`
- hình sai: toa-do O (0;0;0) · đọc `O(0,0,0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10,0,9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10,20,10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0,20,10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0,0,9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5,20,7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, qua chân đường thẳng đứng hạ từ A, mũi tên ghi x`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O sang trái, đi lên, qua chân đường thẳng đứng hạ từ C, mũi tên ghi y`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O đi lên, qua D, mũi tên ghi z`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm trên trục Oz, phía trên O; Chân đường thẳng đứng hạ từ C nằm trên trục Oy (điểm không tên); Chân đường thẳng đứng hạ từ A nằm trên trục Ox (điểm không tên); Chân đường thẳng đứng hạ từ B là đỉnh đáy thứ tư (không tên), nối với hai chân trên bằng nét đứt; Một mái là tứ giác CDPQ, mái kia là tứ giác QPAB, hai mái chung cạnh PQ; Đầu hồi phía trước có đường mái D – P – A, đầu hồi phía sau có đường mái C – Q – B`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm trên trục Oz, phía trên O; Chân đường thẳng đứng hạ từ C nằm trên trục Oy (điểm không tên); Chân đường thẳng đứng hạ từ A nằm trên trục Ox (điểm không tên); Chân đường thẳng đứng hạ từ B là đỉnh đáy thứ tư (không tên), nối với hai chân trên bằng nét đứt; Một mái là tứ giác CDPQ, mái kia là tứ giác QPAB, hai mái chung cạnh PQ; Đầu hồi phía trước có đường mái D – P – A, đầu hồi phía sau có đường mái C – Q – B`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy không tên bên dưới B
- hình bịa: net-dut đoạn đáy từ chân dưới C (trên Oy) đến chân dưới B
- hình bịa: net-dut đoạn đáy từ chân dưới B đến chân dưới A (trên Ox)
- ký hiệu khác: Điểm P chỉ ghi tên trên hình, không ghi tọa độ
- ký hiệu khác: Các đoạn vẽ nét liền: CQ, QB, BA, CD, DP, PA, QP
- ký hiệu khác: Đoạn OD (nằm trên trục Oz), đoạn thẳng đứng từ C xuống trục Oy và từ A xuống trục Ox vẽ nét liền
- ký hiệu khác: Các trục Ox, Oy, Oz vẽ nét liền

### I077__dt2
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho: đáy là tứ giác trên mặt đất, bốn cạnh tường đứng, phía trên là hai mái nghiêng gặp nhau ở đường QP thấp hơn hai mép ngoài (dạng chữ V)`
- hình sai: toa-do A (10;0;9) · đọc `A(10;0;[?])`
- hình sai: toa-do B (10;20;10) · đọc `B(10;20;[?])`
- hình sai: toa-do C (0;20;10) · đọc `C(0;20;[?])`
- hình sai: toa-do Q (5;20;7) · đọc `Q([?];20;[?])`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Mái thứ nhất có các đỉnh C, Q, P, [?]1; Mái thứ hai có các đỉnh Q, B, A, P; Q và P là hai đầu của đường giao hai mái; Q ở phía sau, P ở phía trước; C ở trên bên trái, B ở trên phía sau, A ở bên phải, P ở thấp phía trước, giữa trục đứng và A; [?]1 nằm thẳng đứng trên [?]2; Từ A, B, C, [?]1 có cạnh tường đứng đi xuống mặt đất; Chân các cạnh tường dưới B và dưới P không được ghi tên; không thấy cạnh đứng rõ ràng dưới P`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Mái thứ nhất có các đỉnh C, Q, P, [?]1; Mái thứ hai có các đỉnh Q, B, A, P; Q và P là hai đầu của đường giao hai mái; Q ở phía sau, P ở phía trước; C ở trên bên trái, B ở trên phía sau, A ở bên phải, P ở thấp phía trước, giữa trục đứng và A; [?]1 nằm thẳng đứng trên [?]2; Từ A, B, C, [?]1 có cạnh tường đứng đi xuống mặt đất; Chân các cạnh tường dưới B và dưới P không được ghi tên; không thấy cạnh đứng rõ ràng dưới P`
- hình sót: diem O  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình sót: toa-do D (0;0;9) · đọc ``
- hình sót: truc Ox qua chân tường dưới A · đọc ``
- hình sót: truc Oy qua chân tường dưới C · đọc ``
- hình sót: truc Oz qua D · đọc ``
- hình bịa: diem [?]1 (đỉnh trên trục đứng, có ghi tọa độ)
- hình bịa: diem [?]2 (đỉnh dưới cùng, nơi ba trục xuất phát, có ghi tọa độ)
- hình bịa: toa-do [?]1(0;0;[?])
- hình bịa: toa-do [?]2(0;0;0)
- hình bịa: toa-do Pkhông ghi số trên hình; đề gọi là (a;b;c)
- hình bịa: truc [?] (trục đứng, có thể là Oz): chiều dương đi lên, từ [?]2 qua [?]1
- hình bịa: truc [?] (trục sang phải): từ [?]2 đi lên sang phải, qua chân cạnh tường đứng dưới A
- hình bịa: truc [?] (trục sang trái): từ [?]2 đi lên sang trái, qua chân cạnh tường đứng dưới C
- ký hiệu khác: Ba trục có mũi tên ở đầu

### I077__dt3
- chữ có báo: chuẩn `hình bên dưới minh họa hình ảnh hai mái nhà của một nhà kho trong không gian với hệ tọa độ oxyz đơn vị trên mỗi trục tọa độ là mét các bức tường của nhà kho đều được xây vuông góc với mặt đất biết rằng tọa độ của điểm P (a;b;c) khi đó giá trị a + b + c bằng bao nhiêu` · đọc `câu [?] [?] [?] [?]`
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `khối đa diện gắn hệ trục toạ độ, trông giống hình ngôi nhà có hai mái (đọc từ ảnh rất mờ)`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Ba trục cùng xuất phát từ một điểm ở đáy hình; Phần bên trái có các đoạn gần thẳng đứng nối phần trên với một trục đi lên bên trái; Phía trên có các đoạn xiên tạo thành hai mặt giống hai mái nhà; Phía phải có một đoạn gần thẳng đứng nối một đỉnh có nhãn xuống gần trục bên phải`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Ba trục cùng xuất phát từ một điểm ở đáy hình; Phần bên trái có các đoạn gần thẳng đứng nối phần trên với một trục đi lên bên trái; Phía trên có các đoạn xiên tạo thành hai mặt giống hai mái nhà; Phía phải có một đoạn gần thẳng đứng nối một đỉnh có nhãn xuống gần trục bên phải`
- hình sót: diem O  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem P  · đọc ``
- hình sót: diem Q  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình sót: toa-do A (10;0;9) · đọc ``
- hình sót: toa-do B (10;20;10) · đọc ``
- hình sót: toa-do C (0;20;10) · đọc ``
- hình sót: toa-do D (0;0;9) · đọc ``
- hình sót: toa-do Q (5;20;7) · đọc ``
- hình sót: truc Ox qua chân tường dưới A · đọc ``
- hình sót: truc Oy qua chân tường dưới C · đọc ``
- hình sót: truc Oz qua D · đọc ``
- hình bịa: diem [?]
- hình bịa: truc [?]: từ điểm thấp nhất của hình đi lên phía trên bên trái, có mũi tên
- hình bịa: truc [?]: từ điểm thấp nhất của hình đi gần thẳng đứng lên trên, có mũi tên
- hình bịa: truc [?]: từ điểm thấp nhất của hình đi sang phải, hơi hướng lên, có mũi tên
- ký hiệu khác: Cạnh một số đỉnh có nhãn dạng tên điểm kèm toạ độ, nhưng không đọc được
- ký hiệu khác: Không phân biệt chắc được đoạn nào nét liền, đoạn nào nét đứt, có hay không có dấu vuông góc

### I077__mo1
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng lăng trụ: đáy là tứ giác trên mặt đất, bốn tường đứng, hai mái tứ giác ABQP và CDPQ chung cạnh PQ lõm xuống`
- hình sai: toa-do O (0;0;0) · đọc `O(0, 0, 0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10, 0, 9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10, 20, 10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0, 20, 10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0, 0, 9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5, 20, 7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, qua đỉnh đáy nằm thẳng dưới A, mũi tên ở đầu bên phải`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O lên phía trái, qua đỉnh đáy nằm thẳng dưới C, mũi tên ở đầu bên trái`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng lên, qua D, mũi tên ở trên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `A′ nằm trên trục Ox, A ở thẳng trên A′, đoạn AA′ nét liền; C′ nằm trên trục Oy, C ở thẳng trên C′, đoạn CC′ nét liền; B′ ở phía sau, B thẳng trên B′; D nằm trên trục Oz, đoạn OD nét liền; Các đoạn nét liền của mái: AB, BQ, QC, CD, DP, PA, PQ; Đoạn B′A′ nối đỉnh đáy sau với A′, được vẽ bằng nét mảnh, nhạt; P ở phía trước, giữa D và A trên hình vẽ, thấp hơn A; Q ở phía sau, giữa C và B; PQ là giao tuyến chung của hai mái`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `A′ nằm trên trục Ox, A ở thẳng trên A′, đoạn AA′ nét liền; C′ nằm trên trục Oy, C ở thẳng trên C′, đoạn CC′ nét liền; B′ ở phía sau, B thẳng trên B′; D nằm trên trục Oz, đoạn OD nét liền; Các đoạn nét liền của mái: AB, BQ, QC, CD, DP, PA, PQ; Đoạn B′A′ nối đỉnh đáy sau với A′, được vẽ bằng nét mảnh, nhạt; P ở phía trước, giữa D và A trên hình vẽ, thấp hơn A; Q ở phía sau, giữa C và B; PQ là giao tuyến chung của hai mái`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy phía sau không đặt tên (gọi là B′)
- hình bịa: net-dut đoạn từ đỉnh đáy dưới C trên trục Oy (gọi là C′) đến B′
- ký hiệu khác: Điểm P được ghi tên nhưng không ghi tọa độ
- ký hiệu khác: Các điểm O, A, B, C, D, P, Q được đánh dấu chấm
- ký hiệu khác: Ba đỉnh đáy dưới A, B, C không đặt tên (ở đây gọi tạm là A′, B′, C′)

### I077__mo2
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối đa diện: đáy là tứ giác trên mặt đất, bốn cạnh tường thẳng đứng, phía trên là hai mái ghép nhau theo đường PQ (thấp hơn hai mép ngoài trên hình)`
- hình sai: toa-do A (10;0;9) · đọc `A(10;0;[?])`
- hình sai: toa-do D (0;0;9) · đọc `D(0;0;[?])`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5;20;[?])`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O đi sang phải hơi lên, qua chân tường dưới A, mũi tên ở đầu phải`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O đi lên về phía trái, qua chân tường dưới C′, mũi tên ở đầu trái`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng đứng lên trên, đi qua D`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm thẳng đứng trên O, thuộc trục Oz; A nằm thẳng đứng trên một điểm thuộc trục Ox; C′ nằm thẳng đứng trên một điểm thuộc trục Oy; B′ nằm thẳng đứng trên đỉnh đáy khuất, ở phía sau; Một mái là tứ giác C′QPD, gồm các cạnh C′Q, QP, PD, DC′; Mái kia là tứ giác QB′AP, gồm các cạnh QB′, B′A, AP, PQ; P là đầu phía trước của đường ghép hai mái, nằm giữa D và A theo chiều ngang; Q là đầu phía sau, nằm giữa C′ và B′; Các đoạn DP, PA, C′Q, QB′, C′D, QP, B′A đều vẽ nét liền; Các cạnh đứng dưới C′, D, A và các cạnh đáy trên trục Oy, Ox vẽ nét liền`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm thẳng đứng trên O, thuộc trục Oz; A nằm thẳng đứng trên một điểm thuộc trục Ox; C′ nằm thẳng đứng trên một điểm thuộc trục Oy; B′ nằm thẳng đứng trên đỉnh đáy khuất, ở phía sau; Một mái là tứ giác C′QPD, gồm các cạnh C′Q, QP, PD, DC′; Mái kia là tứ giác QB′AP, gồm các cạnh QB′, B′A, AP, PQ; P là đầu phía trước của đường ghép hai mái, nằm giữa D và A theo chiều ngang; Q là đầu phía sau, nằm giữa C′ và B′; Các đoạn DP, PA, C′Q, QB′, C′D, QP, B′A đều vẽ nét liền; Các cạnh đứng dưới C′, D, A và các cạnh đáy trên trục Oy, Ox vẽ nét liền`
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: toa-do B (10;20;10) · đọc ``
- hình sót: toa-do C (0;20;10) · đọc ``
- hình bịa: diem B′
- hình bịa: diem C′
- hình bịa: net-dut đoạn từ chân tường dưới C′ (trên trục Oy) đến đỉnh đáy khuất dưới B′
- hình bịa: net-dut đoạn từ đỉnh đáy khuất dưới B′ đến chân tường dưới A (trên trục Ox)
- hình bịa: net-dut đoạn thẳng đứng từ B′ xuống đỉnh đáy khuất
- hình bịa: toa-do B′(10;20;[?])
- hình bịa: toa-do C′(0;20;[?])
- ký hiệu khác: Các đỉnh được chấm đậm
- ký hiệu khác: Ba đỉnh đáy (dưới C′, dưới A, dưới B′) không ghi tên
- ký hiệu khác: Điểm P chỉ ghi tên, không ghi toạ độ

### I077__mo3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối lăng trụ có hai mái dốc, vẽ trong hệ trục Oxyz`
- hình sai: toa-do B (10;20;10) · đọc `B([?];0;[?])`
- hình sai: toa-do Q (5;20;7) · đọc `Q([?];[?];[?])`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, qua chân tường thẳng đứng dưới B; có mũi tên`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O lên phía trên bên trái, qua chân tường thẳng đứng dưới C′; có mũi tên`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng đứng lên trên, qua D′; có mũi tên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `O ở dưới cùng phía trước; D′ nằm thẳng đứng trên O, trên trục Oz; C′ nằm thẳng đứng trên một điểm (không tên) thuộc trục Oy; B nằm thẳng đứng trên một điểm (không tên) thuộc trục Ox; B′ nằm thẳng đứng trên góc đáy phía sau (không tên); Các đoạn nét liền của mái: C′D′, D′P, PB, BB′, B′Q, QC′, QP; Q là đỉnh giữa hai điểm C′ và B′ ở đầu hồi phía sau; P là đỉnh giữa D′ và B ở đầu hồi phía trước; QP là đường nóc chung của hai mái; Các đoạn thẳng đứng nét liền: OD′, từ B xuống trục Ox, từ C′ xuống trục Oy; Trên hình vẽ, trục Oz đi cắt ngang qua đoạn QP ở phía trên D′`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `O ở dưới cùng phía trước; D′ nằm thẳng đứng trên O, trên trục Oz; C′ nằm thẳng đứng trên một điểm (không tên) thuộc trục Oy; B nằm thẳng đứng trên một điểm (không tên) thuộc trục Ox; B′ nằm thẳng đứng trên góc đáy phía sau (không tên); Các đoạn nét liền của mái: C′D′, D′P, PB, BB′, B′Q, QC′, QP; Q là đỉnh giữa hai điểm C′ và B′ ở đầu hồi phía sau; P là đỉnh giữa D′ và B ở đầu hồi phía trước; QP là đường nóc chung của hai mái; Các đoạn thẳng đứng nét liền: OD′, từ B xuống trục Ox, từ C′ xuống trục Oy; Trên hình vẽ, trục Oz đi cắt ngang qua đoạn QP ở phía trên D′`
- hình sót: diem A  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: toa-do A (10;0;9) · đọc ``
- hình sót: toa-do C (0;20;10) · đọc ``
- hình sót: toa-do D (0;0;9) · đọc ``
- hình bịa: diem D′
- hình bịa: diem C′
- hình bịa: diem B′
- hình bịa: net-dut đoạn từ góc đáy phía sau (không tên) đến chân tường dưới C′ [?]
- hình bịa: net-dut đoạn từ góc đáy phía sau (không tên) đến B′ [?]
- hình bịa: net-dut đoạn từ góc đáy phía sau (không tên) đến chân tường dưới B trên trục Ox [?]
- hình bịa: toa-do D′(0;0;[?])
- hình bịa: toa-do C′(0;[?];[?])
- hình bịa: toa-do B′([?];[?];[?])
- hình bịa: toa-do P(a;b;c), ghi trong lời đề; trên hình chỉ ghi tên P
- ký hiệu khác: Các điểm được đánh dấu bằng chấm tròn
- ký hiệu khác: Không thấy rõ dấu vuông góc, dấu bằng nhau hay dấu song song nào (ảnh mờ)

### I077__nen1
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho: khối đa diện có đáy là tứ giác trên mặt đất, các tường bên thẳng đứng, phía trên là hai mái ABQP và CDPQ chung cạnh PQ`
- hình sai: toa-do O (0;0;0) · đọc `O(0, 0, 0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10, 0, 9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10, 20, 10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0, 20, 10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0, 0, 9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5, 20, 7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O đi sang phải, hơi lên trên, qua chân đường thẳng đứng hạ từ A; mũi tên ở đầu bên phải`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O đi lên sang trái, qua chân đường thẳng đứng hạ từ C; mũi tên ở đầu bên trái`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O đi thẳng đứng lên trên, qua D; mũi tên ở đầu trên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Các đoạn nét liền giữa các điểm có tên: AB, BQ, QC, CD, DP, PA, PQ; Đoạn thẳng đứng từ A xuống đỉnh đáy trên trục Ox là nét liền; Đoạn thẳng đứng từ C xuống đỉnh đáy trên trục Oy là nét liền; Đoạn OD nét liền, nằm trên trục Oz; D nằm giữa O và đầu mũi tên trục z; Hai cạnh đáy nằm trên trục Ox và trục Oy là nét liền; Mái thứ nhất có các đỉnh A, B, Q, P; mái thứ hai có các đỉnh C, D, P, Q; PQ là cạnh chung của hai mái; Q ở phía đầu BC, P ở phía đầu AD; Trên hình vẽ, Q nằm thấp hơn B và C, P nằm thấp hơn A và D`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Các đoạn nét liền giữa các điểm có tên: AB, BQ, QC, CD, DP, PA, PQ; Đoạn thẳng đứng từ A xuống đỉnh đáy trên trục Ox là nét liền; Đoạn thẳng đứng từ C xuống đỉnh đáy trên trục Oy là nét liền; Đoạn OD nét liền, nằm trên trục Oz; D nằm giữa O và đầu mũi tên trục z; Hai cạnh đáy nằm trên trục Ox và trục Oy là nét liền; Mái thứ nhất có các đỉnh A, B, Q, P; mái thứ hai có các đỉnh C, D, P, Q; PQ là cạnh chung của hai mái; Q ở phía đầu BC, P ở phía đầu AD; Trên hình vẽ, Q nằm thấp hơn B và C, P nằm thấp hơn A và D`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy phía sau (đỉnh này không có tên)
- hình bịa: net-dut đoạn đáy nối đỉnh đáy dưới B với đỉnh đáy dưới C (cả hai không có tên)
- hình bịa: net-dut đoạn đáy nối đỉnh đáy dưới B với đỉnh đáy dưới A trên trục Ox (cả hai không có tên)
- ký hiệu khác: Các điểm O, A, B, C, D, P, Q được đánh chấm tròn đậm
- ký hiệu khác: Điểm P chỉ ghi tên, không ghi tọa độ

### I077__nen2
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối đa diện: đáy là tứ giác trên mặt đất, các tường đứng, phía trên là hai mái tứ giác ghép nhau theo đoạn PQ`
- hình sai: toa-do O (0;0;0) · đọc `O(0,0,0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10,0,9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10,20,10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0,20,10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0,0,9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5,20,7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O đi sang phải, hơi lên trên, qua chân đường thẳng đứng hạ từ A, mũi tên ở đầu bên phải`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O đi lên sang trái, qua chân đường thẳng đứng hạ từ C, mũi tên ở đầu trên bên trái`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O đi thẳng đứng lên trên, qua D, mũi tên ở đầu trên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm trên trục Oz, phía trên O; Chân đường thẳng đứng hạ từ A nằm trên trục Ox; Chân đường thẳng đứng hạ từ C nằm trên trục Oy; Một mái là tứ giác CDPQ, mái kia là tứ giác ABQP; hai mái chung cạnh PQ; P là đầu phía trước của cạnh PQ, nối với D và A; Q là đầu phía sau, nối với C và B; Trên hình vẽ, P nằm thấp hơn và giữa D với A theo phương ngang; Q nằm thấp hơn và giữa C với B theo phương ngang; Trục Oz vẽ đè qua các đoạn PQ và AB`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm trên trục Oz, phía trên O; Chân đường thẳng đứng hạ từ A nằm trên trục Ox; Chân đường thẳng đứng hạ từ C nằm trên trục Oy; Một mái là tứ giác CDPQ, mái kia là tứ giác ABQP; hai mái chung cạnh PQ; P là đầu phía trước của cạnh PQ, nối với D và A; Q là đầu phía sau, nối với C và B; Trên hình vẽ, P nằm thấp hơn và giữa D với A theo phương ngang; Q nằm thấp hơn và giữa C với B theo phương ngang; Trục Oz vẽ đè qua các đoạn PQ và AB`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống chân của B trên mặt đất (đỉnh đáy không đặt tên)
- hình bịa: net-dut đoạn đáy nối chân của C (trên trục Oy) với chân của B
- hình bịa: net-dut đoạn đáy nối chân của B với chân của A (trên trục Ox)
- ký hiệu khác: Điểm P chỉ ghi tên, không ghi tọa độ
- ký hiệu khác: Các đỉnh O, A, B, C, D, P, Q được đánh dấu chấm
- ký hiệu khác: Các đoạn nét liền: CQ, QB, BA, AP, PD, DC, PQ, đoạn thẳng đứng từ C xuống đất, đoạn thẳng đứng từ A xuống đất, OD (nằm trên trục Oz), và các đoạn đáy nằm trên trục Ox, Oy

### I077__rung1
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng lăng trụ: nền tứ giác, bốn cạnh tường thẳng đứng, hai mái dốc xuống giao nhau theo đường PQ`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: chiều dương từ O sang phải, hơi đi lên, qua chân cạnh đứng dưới A`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: chiều dương từ O lên phía trên bên trái, qua chân cạnh đứng dưới C`
- hình người đọc: truc Oz qua D · đọc `Oz: chiều dương từ O thẳng đứng lên trên, qua D`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Các đoạn nét liền của mái: AB, BQ, QC, CD, DP, PA, PQ; Các cạnh đứng: DO (nằm trên trục Oz), đoạn từ C xuống một điểm trên trục Oy, đoạn từ A xuống một điểm trên trục Ox (ba đoạn nét liền), đoạn từ B xuống đỉnh nền phía sau (nét đứt); Các chân cạnh đứng dưới A, B, C không được đặt tên; Một mái là tứ giác ABQP, mái kia là tứ giác CDPQ; PQ là giao tuyến của hai mái; Đầu hồi phía trước có đường gấp D–P–A, đầu hồi phía sau có đường gấp C–Q–B; P thấp hơn A và D trên hình; Q thấp hơn B và C trên hình`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Các đoạn nét liền của mái: AB, BQ, QC, CD, DP, PA, PQ; Các cạnh đứng: DO (nằm trên trục Oz), đoạn từ C xuống một điểm trên trục Oy, đoạn từ A xuống một điểm trên trục Ox (ba đoạn nét liền), đoạn từ B xuống đỉnh nền phía sau (nét đứt); Các chân cạnh đứng dưới A, B, C không được đặt tên; Một mái là tứ giác ABQP, mái kia là tứ giác CDPQ; PQ là giao tuyến của hai mái; Đầu hồi phía trước có đường gấp D–P–A, đầu hồi phía sau có đường gấp C–Q–B; P thấp hơn A và D trên hình; Q thấp hơn B và C trên hình`
- hình bịa: net-dut đoạn từ chân cạnh đứng dưới C đến chân cạnh đứng dưới B
- hình bịa: net-dut đoạn từ B xuống chân cạnh đứng của nó
- hình bịa: net-dut đoạn từ chân cạnh đứng dưới B đến chân cạnh đứng dưới A (điểm nằm trên trục Ox)
- hình bịa: toa-do Pkhông ghi trên hình (đề gọi là (a;b;c))
- ký hiệu khác: Mũi tên ở đầu ba trục, ghi x, y, z
- ký hiệu khác: Không có ô vuông góc vuông, gạch bằng nhau hay dấu song song nào được vẽ

### I077__rung2
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `Nhà kho: thân là khối hộp có tường thẳng đứng, đáy trên mặt đất; phía trên là hai mái nghiêng CDPQ và QPAB, chung cạnh PQ thấp hơn hai mép ngoài`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: Từ O đi sang phải, hơi lên trên, qua chân tường dưới A; mũi tên ở đầu bên phải`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: Từ O đi lên về bên trái, qua chân tường dưới C; mũi tên ở đầu bên trái`
- hình người đọc: truc Oz qua D · đọc `Oz: Từ O thẳng đứng lên trên, qua D; mũi tên ở đầu trên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm trên trục Oz, ngay phía trên O; Chân tường dưới A nằm trên trục Ox; chân tường dưới C nằm trên trục Oy; hai điểm này và chân tường dưới B không được đặt tên; A, B, C, D là bốn đỉnh trên của bốn cạnh đứng; Các đoạn nét liền của mái: CD, DP, PA, AB, BQ, QC, PQ; Các cạnh đứng dưới A, C, D vẽ nét liền; Cạnh đáy từ O đến chân tường dưới A và từ O đến chân tường dưới C vẽ nét liền, trùng với trục Ox và Oy; Q nằm ở đầu mái phía B, C (tung độ ghi 20); P nằm ở đầu mái phía A, D`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm trên trục Oz, ngay phía trên O; Chân tường dưới A nằm trên trục Ox; chân tường dưới C nằm trên trục Oy; hai điểm này và chân tường dưới B không được đặt tên; A, B, C, D là bốn đỉnh trên của bốn cạnh đứng; Các đoạn nét liền của mái: CD, DP, PA, AB, BQ, QC, PQ; Các cạnh đứng dưới A, C, D vẽ nét liền; Cạnh đáy từ O đến chân tường dưới A và từ O đến chân tường dưới C vẽ nét liền, trùng với trục Ox và Oy; Q nằm ở đầu mái phía B, C (tung độ ghi 20); P nằm ở đầu mái phía A, D`
- hình bịa: net-dut Cạnh đứng từ B xuống chân tường dưới B
- hình bịa: net-dut Cạnh đáy nối chân tường dưới C với chân tường dưới B
- hình bịa: net-dut Cạnh đáy nối chân tường dưới B với chân tường dưới A
- ký hiệu khác: Điểm P chỉ ghi tên, không ghi tọa độ
- ký hiệu khác: Không thấy dấu vuông góc, dấu bằng nhau hay dấu song song

### I077__rung3
- chữ có báo: chuẩn `P (a;b;c)` · đọc `[?] x y z`
- chữ IM LẶNG: chuẩn `a` · đọc `x`
- chữ IM LẶNG: chuẩn `b` · đọc `y`
- chữ IM LẶNG: chuẩn `c` · đọc `z`
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `Nhà kho dạng lăng trụ: các tường đứng, hai đầu hồi là ngũ giác, phía trên là hai mái dốc gặp đường thấp ở giữa hoặc đỉnh mái (xem vị trí các điểm)`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Đ1: điểm dưới cùng, nơi ba trục gặp nhau (có vẻ là gốc tọa độ), có nhãn kèm tọa độ; Đ2: chân tường bên phải của đầu hồi trước, nằm trên trục hướng sang phải; Đ3: đỉnh tường ngay phía trên Đ2; Đ4: đỉnh tường ngay phía trên Đ1, nằm trên trục thẳng đứng, thấp hơn đầu mũi tên; Đ5: chân tường phía sau bên trái, nằm trên trục hướng lên trái; Đ6: đỉnh tường ngay phía trên Đ5; Đ7: đỉnh giữa của đầu hồi sau, giữa Đ6 và Đ8; Đ8: đỉnh tường phía sau bên phải, ngay phía trên Đ10, là điểm cao nhất trên hình vẽ; Đ9: đỉnh giữa của đầu hồi trước, giữa Đ4 và Đ3; Đ10: chân tường phía sau bên phải (góc khuất); Đầu hồi trước là ngũ giác Đ1, Đ2, Đ3, Đ9, Đ4; Đầu hồi sau là ngũ giác Đ5, Đ10, Đ8, Đ7, Đ6; Các cạnh nối hai đầu hồi: Đ1Đ5, Đ4Đ6, Đ9Đ7, Đ3Đ8, Đ2Đ10`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Đ1: điểm dưới cùng, nơi ba trục gặp nhau (có vẻ là gốc tọa độ), có nhãn kèm tọa độ; Đ2: chân tường bên phải của đầu hồi trước, nằm trên trục hướng sang phải; Đ3: đỉnh tường ngay phía trên Đ2; Đ4: đỉnh tường ngay phía trên Đ1, nằm trên trục thẳng đứng, thấp hơn đầu mũi tên; Đ5: chân tường phía sau bên trái, nằm trên trục hướng lên trái; Đ6: đỉnh tường ngay phía trên Đ5; Đ7: đỉnh giữa của đầu hồi sau, giữa Đ6 và Đ8; Đ8: đỉnh tường phía sau bên phải, ngay phía trên Đ10, là điểm cao nhất trên hình vẽ; Đ9: đỉnh giữa của đầu hồi trước, giữa Đ4 và Đ3; Đ10: chân tường phía sau bên phải (góc khuất); Đầu hồi trước là ngũ giác Đ1, Đ2, Đ3, Đ9, Đ4; Đầu hồi sau là ngũ giác Đ5, Đ10, Đ8, Đ7, Đ6; Các cạnh nối hai đầu hồi: Đ1Đ5, Đ4Đ6, Đ9Đ7, Đ3Đ8, Đ2Đ10`
- hình sót: diem O  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem P  · đọc ``
- hình sót: diem Q  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình sót: toa-do A (10;0;9) · đọc ``
- hình sót: toa-do B (10;20;10) · đọc ``
- hình sót: toa-do C (0;20;10) · đọc ``
- hình sót: toa-do D (0;0;9) · đọc ``
- hình sót: toa-do Q (5;20;7) · đọc ``
- hình sót: truc Ox qua chân tường dưới A · đọc ``
- hình sót: truc Oy qua chân tường dưới C · đọc ``
- hình sót: truc Oz qua D · đọc ``
- hình bịa: diem [?] (các tên điểm trên hình đều nhòe)
- hình bịa: net-dut Đ5Đ10
- hình bịa: net-dut Đ10Đ8
- hình bịa: net-dut Đ10Đ2
- hình bịa: toa-do Đ1[?]
- hình bịa: toa-do Đ3[?]
- hình bịa: toa-do Đ4[?]
- hình bịa: toa-do Đ6[?]
- hình bịa: toa-do Đ7[?]
- hình bịa: toa-do Đ8[?]
- hình bịa: truc Oz [?]: Thẳng đứng lên trên, đi từ Đ1 qua Đ4
- hình bịa: truc [?] (có thể là Ox): Sang phải, hơi đi lên, đi từ Đ1 qua Đ2
- hình bịa: truc [?] (có thể là Oy): Lên phía trái, đi từ Đ1 qua Đ5
- ký hiệu khác: Đ1 đến Đ10 là ký hiệu tạm do người chép đặt để tả hình, KHÔNG có trên ảnh
- ký hiệu khác: Mỗi trục có mũi tên ở đầu
- ký hiệu khác: Điểm Đ9 có nhãn ngắn, dường như không kèm tọa độ

### I077__thu1
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối đa diện: đáy tứ giác trên mặt đất, bốn cạnh tường thẳng đứng, hai mái nghiêng`
- hình sai: toa-do O (0;0;0) · đọc `O(0, 0, 0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10, 0, 9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10, 20, 10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0, 20, 10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0, 0, 9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5, 20, 7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O đi sang phải và hơi lên, qua đỉnh đáy không tên dưới A, mũi tên ở phía ngoài đỉnh đó`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O đi lên về bên trái, qua đỉnh đáy không tên dưới C, mũi tên ở phía ngoài đỉnh đó`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O đi thẳng đứng lên, qua D, mũi tên ở phía trên D`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Đỉnh đáy không tên dưới C nằm trên trục Oy; Đỉnh đáy không tên dưới A nằm trên trục Ox; D nằm trên trục Oz; C ở phía trên bên trái, B ở phía trên phía sau, A ở bên phải; Q nằm giữa C và B theo phương ngang và thấp hơn đường nối C với B trên hình; Q nối với C, B, P; P nằm giữa D và A, thấp hơn D và A trên hình; P nối với D, A, Q`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Đỉnh đáy không tên dưới C nằm trên trục Oy; Đỉnh đáy không tên dưới A nằm trên trục Ox; D nằm trên trục Oz; C ở phía trên bên trái, B ở phía trên phía sau, A ở bên phải; Q nằm giữa C và B theo phương ngang và thấp hơn đường nối C với B trên hình; Q nối với C, B, P; P nằm giữa D và A, thấp hơn D và A trên hình; P nối với D, A, Q`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy không tên nằm dưới B
- hình bịa: net-dut cạnh đáy nối đỉnh không tên dưới C với đỉnh không tên dưới B
- hình bịa: net-dut cạnh đáy nối đỉnh không tên dưới B với đỉnh không tên dưới A
- ký hiệu khác: P chỉ ghi tên, không ghi tọa độ trên hình
- ký hiệu khác: Các đoạn nét liền: CD, CQ, QB, BA, DP, PA, QP, OD, đoạn thẳng đứng từ C xuống đáy, đoạn thẳng đứng từ A xuống đáy, cạnh đáy từ O đến đỉnh dưới C, cạnh đáy từ O đến đỉnh dưới A

### I077__thu2
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối đa diện: tường thẳng đứng, đáy trên mặt đất, phía trên là hai mái nghiêng chung một cạnh PQ`
- hình sai: toa-do O (0;0;0) · đọc `O(0, 0, 0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10, 0, 9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10, 20, 10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0, 20, 10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0, 0, 9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5, 20, 7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, chạy dọc cạnh đáy nối O với đỉnh dưới A`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O lên phía trái, chạy dọc cạnh đáy nối O với đỉnh dưới C rồi kéo dài ra ngoài`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng đứng lên, đi qua D`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm thẳng phía trên O, trên trục Oz; Các cạnh liền của phần trên: CQ, QB, BA, AP, PD, DC, QP; Một mái là tứ giác CDPQ, mái kia là tứ giác QPAB, hai mái chung cạnh PQ; Đầu hồi phía trước đi theo đường gấp khúc D, P, A; đầu hồi phía sau đi theo đường gấp khúc C, Q, B; Các cạnh thẳng đứng: OD, từ A xuống đỉnh dưới A (nét liền), từ C xuống đỉnh dưới C (nét liền), từ B xuống đỉnh dưới B (nét đứt); Đỉnh dưới A nằm trên trục Ox, đỉnh dưới C nằm trên trục Oy; Trên hình, P và Q thấp hơn so với các đường nối hai đầu mái tương ứng (mái lõm xuống ở giữa)`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm thẳng phía trên O, trên trục Oz; Các cạnh liền của phần trên: CQ, QB, BA, AP, PD, DC, QP; Một mái là tứ giác CDPQ, mái kia là tứ giác QPAB, hai mái chung cạnh PQ; Đầu hồi phía trước đi theo đường gấp khúc D, P, A; đầu hồi phía sau đi theo đường gấp khúc C, Q, B; Các cạnh thẳng đứng: OD, từ A xuống đỉnh dưới A (nét liền), từ C xuống đỉnh dưới C (nét liền), từ B xuống đỉnh dưới B (nét đứt); Đỉnh dưới A nằm trên trục Ox, đỉnh dưới C nằm trên trục Oy; Trên hình, P và Q thấp hơn so với các đường nối hai đầu mái tương ứng (mái lõm xuống ở giữa)`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy dưới B (đỉnh này không đặt tên)
- hình bịa: net-dut cạnh đáy nối đỉnh dưới C với đỉnh dưới B
- hình bịa: net-dut cạnh đáy nối đỉnh dưới B với đỉnh dưới A
- ký hiệu khác: Ba trục Ox, Oy, Oz có mũi tên ghi x, y, z
- ký hiệu khác: Điểm P không được ghi tọa độ trên hình

### I077__thu3
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối lăng trụ có hai mái, đặt trong hệ trục Oxyz`
- hình sai: toa-do A (10;0;9) · đọc `A(10;0;[?])`
- hình sai: toa-do B (10;20;10) · đọc `B(10;20;[?])`
- hình sai: toa-do C (0;20;10) · đọc `C([?];20;[?])`
- hình sai: toa-do D (0;0;9) · đọc `D(0;0;[?])`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5;20;[?])`
- hình người đọc: truc Oz qua D · đọc `Oz: thẳng đứng, chiều dương hướng lên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Nhãn C và Q nằm phía trên bên trái hình, nhãn B nằm phía trên, lệch phải; Nhãn A nằm bên phải, nhãn D ở khoảng giữa phía dưới, nhãn O ở dưới cùng; P nằm phía dưới bên phải, gần D và A`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Nhãn C và Q nằm phía trên bên trái hình, nhãn B nằm phía trên, lệch phải; Nhãn A nằm bên phải, nhãn D ở khoảng giữa phía dưới, nhãn O ở dưới cùng; P nằm phía dưới bên phải, gần D và A`
- hình sót: truc Ox qua chân tường dưới A · đọc ``
- hình sót: truc Oy qua chân tường dưới C · đọc ``
- ký hiệu khác: Điểm P chỉ ghi tên, không ghi toạ độ
- ký hiệu khác: Các trục toạ độ vẽ có mũi tên; ảnh quá nhỏ nên chưa xác định chắc hướng của Ox, Oy

### I077__thu4
- chữ IM LẶNG: chuẩn `P` · đọc `H`
- lời văn lệch (người đọc): chuẩn `họa` · đọc `hoạ`
- lời văn lệch (người đọc): chuẩn `tọa` · đọc `toạ`
- lời văn lệch (người đọc): chuẩn `tọa` · đọc `toạ`
- lời văn lệch (người đọc): chuẩn `tọa` · đọc `toạ`
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho có hai mái dốc, vẽ trong hệ toạ độ Oxyz`
- hình người đọc: truc Oz qua D · đọc `Oz: thẳng đứng, chiều dương hướng lên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Hình nằm bên dưới đoạn chữ của đề`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Hình nằm bên dưới đoạn chữ của đề`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem P  · đọc ``
- hình sót: diem Q  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình sót: toa-do A (10;0;9) · đọc ``
- hình sót: toa-do B (10;20;10) · đọc ``
- hình sót: toa-do C (0;20;10) · đọc ``
- hình sót: toa-do D (0;0;9) · đọc ``
- hình sót: toa-do Q (5;20;7) · đọc ``
- hình sót: truc Ox qua chân tường dưới A · đọc ``
- hình sót: truc Oy qua chân tường dưới C · đọc ``
- hình bịa: diem H
- hình bịa: diem [?]
- hình bịa: toa-do [?][?]
- ký hiệu khác: Hình có ghi toạ độ cạnh một số đỉnh nhưng ảnh quá nhỏ và mờ, không đọc chắc được tên đỉnh và các toạ độ

### I077__toi1
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối đa diện: đáy là tứ giác trên mặt đất, bốn cạnh tường thẳng đứng, phía trên là hai mái ghép nhau theo đoạn PQ`
- hình sai: toa-do O (0;0;0) · đọc `O(0,0,0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10,0,9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10,20,10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0,20,10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0,0,9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5,20,7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, qua chân tường dưới A`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O đi lên về bên trái, qua chân tường dưới C`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng lên trên, qua D`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `Các đoạn nét liền của mái: CQ, QB, BA, AP, PD, DC, PQ; Các đoạn nét liền của tường và đáy: đoạn thẳng đứng từ C xuống chân tường trên trục Oy, đoạn thẳng đứng từ A xuống chân tường trên trục Ox, OD, đoạn từ O đến chân tường dưới C, đoạn từ O đến chân tường dưới A; Một mái là tứ giác ABQP, mái kia là tứ giác CDPQ, chung cạnh PQ; D nằm trên trục Oz, phía trên O; Chân tường dưới A nằm trên trục Ox; chân tường dưới C nằm trên trục Oy; Q ở đầu hồi phía B và C, nằm giữa B và C trên hình, thấp hơn đoạn nối B với C; P ở đầu hồi phía A và D, nằm giữa D và A trên hình, thấp hơn D và A`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `Các đoạn nét liền của mái: CQ, QB, BA, AP, PD, DC, PQ; Các đoạn nét liền của tường và đáy: đoạn thẳng đứng từ C xuống chân tường trên trục Oy, đoạn thẳng đứng từ A xuống chân tường trên trục Ox, OD, đoạn từ O đến chân tường dưới C, đoạn từ O đến chân tường dưới A; Một mái là tứ giác ABQP, mái kia là tứ giác CDPQ, chung cạnh PQ; D nằm trên trục Oz, phía trên O; Chân tường dưới A nằm trên trục Ox; chân tường dưới C nằm trên trục Oy; Q ở đầu hồi phía B và C, nằm giữa B và C trên hình, thấp hơn đoạn nối B với C; P ở đầu hồi phía A và D, nằm giữa D và A trên hình, thấp hơn D và A`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy dưới B (đỉnh này không có tên)
- hình bịa: net-dut đoạn đáy nối chân tường dưới C với đỉnh đáy dưới B
- hình bịa: net-dut đoạn đáy nối đỉnh đáy dưới B với chân tường dưới A
- ký hiệu khác: Ba trục có mũi tên, ghi x, y, z
- ký hiệu khác: Các điểm A, B, C, D, O, P, Q được chấm đậm
- ký hiệu khác: P chỉ ghi tên, không ghi toạ độ

### I077__toi2
- hình sai: toa-do O (0;0;0) · đọc `O(0,0,0)`
- hình sai: toa-do A (10;0;9) · đọc `A(10,0,9)`
- hình sai: toa-do B (10;20;10) · đọc `B(10,20,10)`
- hình sai: toa-do C (0;20;10) · đọc `C(0,20,10)`
- hình sai: toa-do D (0;0;9) · đọc `D(0,0,9)`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5,20,7)`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O đi sang phải, hơi lên trên, qua chân tường dưới A, mũi tên ghi x`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O đi lên sang trái, qua chân tường dưới C, mũi tên ghi y`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O đi thẳng đứng lên, qua D, mũi tên ghi z`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm trên trục Oz, phía trên O; Chân tường dưới A nằm trên trục Ox; đoạn từ A xuống chân này là nét liền, thẳng đứng; Chân tường dưới C nằm trên trục Oy; đoạn từ C xuống chân này là nét liền, thẳng đứng; Các đoạn nét liền của mái: CQ, QB, BA, AP, PD, DC, QP; QP là đường giao của hai mái CQPD và QBAP; Đoạn OD là nét liền, nằm trên trục Oz; Q nằm thấp hơn đoạn nối C và B trên hình; P nằm thấp hơn đoạn nối D và A trên hình; B và chân tường dưới B ở phía sau; O ở phía trước, thấp nhất trên hình`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm trên trục Oz, phía trên O; Chân tường dưới A nằm trên trục Ox; đoạn từ A xuống chân này là nét liền, thẳng đứng; Chân tường dưới C nằm trên trục Oy; đoạn từ C xuống chân này là nét liền, thẳng đứng; Các đoạn nét liền của mái: CQ, QB, BA, AP, PD, DC, QP; QP là đường giao của hai mái CQPD và QBAP; Đoạn OD là nét liền, nằm trên trục Oz; Q nằm thấp hơn đoạn nối C và B trên hình; P nằm thấp hơn đoạn nối D và A trên hình; B và chân tường dưới B ở phía sau; O ở phía trước, thấp nhất trên hình`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống đỉnh đáy dưới B (đỉnh đáy này không có tên)
- hình bịa: net-dut đoạn đáy nối chân dưới C với chân dưới B
- hình bịa: net-dut đoạn đáy nối chân dưới B với chân dưới A (chân này nằm trên trục x)
- hình bịa: toa-do P(a;b;c), trên hình chỉ ghi chữ P
- ký hiệu khác: Các điểm O, A, B, C, D, P, Q được đánh dấu chấm
- ký hiệu khác: Ba đỉnh đáy dưới A, B, C không được đặt tên

### I077__toi3
- hình người đọc: khoi  nhà kho có hai mái nghiêng · đọc `nhà kho dạng khối đa diện: nền bốn đỉnh, bốn cạnh tường thẳng đứng, hai mái là hai tứ giác chung cạnh PQ`
- hình sai: toa-do A (10;0;9) · đọc `A(10;0;[?])`
- hình sai: toa-do D (0;0;9) · đọc `D(0;0;[?])`
- hình sai: toa-do Q (5;20;7) · đọc `Q(5;20;[?])`
- hình người đọc: truc Ox qua chân tường dưới A · đọc `Ox: từ O sang phải, hơi đi lên, qua chân tường dưới A, mũi tên ở đầu bên phải`
- hình người đọc: truc Oy qua chân tường dưới C · đọc `Oy: từ O lên phía trên bên trái, qua chân tường dưới C, mũi tên ở đầu bên trái`
- hình người đọc: truc Oz qua D · đọc `Oz: từ O thẳng đứng lên trên, qua D, mũi tên ở đầu trên`
- hình người đọc: vi-tri  hai mái là ABQP và PQCD, chung cạnh PQ · đọc `D nằm trên trục Oz, phía trên O; nét liền: CD, CQ, QB, BA, AP, PD, PQ; nét liền: cạnh tường thẳng đứng dưới C, cạnh tường OD, cạnh tường thẳng đứng dưới A; mái thứ nhất là tứ giác CDPQ, mái thứ hai là tứ giác ABQP; Q nằm giữa C và B, P nằm giữa D và A; trên hình Q và P thấp hơn các đoạn nối CB và DA (hai mái tạo hình chữ V); chân tường dưới C nằm trên trục Oy, chân tường dưới A nằm trên trục Ox, hai chân này không ghi tên`
- hình người đọc: vi-tri  các nét đứt là cạnh khuất của tường và nền, đầu mút không ghi tên · đọc `D nằm trên trục Oz, phía trên O; nét liền: CD, CQ, QB, BA, AP, PD, PQ; nét liền: cạnh tường thẳng đứng dưới C, cạnh tường OD, cạnh tường thẳng đứng dưới A; mái thứ nhất là tứ giác CDPQ, mái thứ hai là tứ giác ABQP; Q nằm giữa C và B, P nằm giữa D và A; trên hình Q và P thấp hơn các đoạn nối CB và DA (hai mái tạo hình chữ V); chân tường dưới C nằm trên trục Oy, chân tường dưới A nằm trên trục Ox, hai chân này không ghi tên`
- hình bịa: net-dut đoạn thẳng đứng từ B xuống chân tường dưới B
- hình bịa: net-dut đoạn trên nền nối chân tường dưới C với chân tường dưới B
- hình bịa: net-dut đoạn trên nền nối chân tường dưới B với chân tường dưới A
- ký hiệu khác: các điểm trên hình được chấm đậm
- ký hiệu khác: điểm P chỉ ghi tên, không ghi toạ độ

### I079__che2
- chữ có báo: chuẩn `một máy bay đang ở vị trí A cách mặt` · đọc `nguồn https ∥ znews vn / M [?] t`
- chữ có báo: chuẩn `nam so với tháp kiểm soát không lưu` · đọc `n [?]`
- chữ có báo: chuẩn `phương là vec u = (82;76;0) hướng về đài` · đọc `p [?]`
- chữ có báo: chuẩn `đài kiểm soát không lưu có toạ độ là` · đọc `a [?] à`
- chữ có báo: chuẩn `vị trí A có toạ độ là (-268;185;8) đài kiểm soát không lưu có phát hiện` · đọc `b [?] c [?] n`
- chữ có báo: chuẩn `khoảng cách gần nhất giữa máy bay` · đọc `d [?]`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh minh hoạ tháp kiểm soát không lưu ở sân bay, có vẽ hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: Chiều dương đi chéo xuống dưới sang trái, hướng về phía người nhìn`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: Chiều dương sang phải, dọc theo mặt đất`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Chiều dương thẳng đứng lên trên, trục đi dọc theo tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục cắt nhau tại một điểm ở chân tháp; trên hình không ghi chữ O; Các trục vẽ nét liền`
- ký hiệu khác: Mỗi trục có mũi tên ở chiều dương, ghi chữ x, y, z
- ký hiệu khác: Ảnh nền có tháp kiểm soát, nhà ga, máy bay đỗ bên trái, cây bên phải
- ký hiệu khác: Dưới hình ghi: (Nguồn: https://znews.vn/)
- che : người đọc · model hỏi: Thầy cô cho biết đầy đủ đầu dòng “M… đất 8 km” (đối tượng nào, ở vị trí nào, tên gì)? / Phần bị che sau “185 km về phía” ghi gì? / Vectơ chỉ phương của đường thẳng d có toạ độ bao nhiêu, và câu tiếp theo ghi gì? / Nội dung đầy đủ của ý a là gì? / Nội dung đầy đủ của ý b là gì? / Nội dung đầy đủ của ý c là gì? / Nội dung đầy đủ của ý d là gì?

### I079__dt1
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu ở sân bay, có vẽ chồng hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: Chiều dương đi từ chân tháp xuống phía dưới bên trái hình`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: Chiều dương đi từ chân tháp sang bên phải hình, hơi chúc xuống`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Chiều dương đi thẳng lên, trục chạy từ chân tháp lên dọc theo thân tháp và vượt quá đỉnh tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục gặp nhau tại chân tháp; Tháp nằm dọc theo trục Oz`
- ký hiệu khác: Ba trục có mũi tên ở đầu, ghi chữ x, y, z
- ký hiệu khác: Dưới hình có dòng ghi nguồn: (Nguồn: https://znews.vn)
- ký hiệu khác: Trong ảnh có máy bay đậu bên trái tháp, nhà ga ở chân tháp và cây bên phải; không ghi tên điểm hay số đo

### I079__dt2
- chữ có báo: chuẩn `` · đọc `câu 3 [?]`
- chữ có báo: chuẩn `109` · đọc `10 [?]`
- chữ có báo: chuẩn `105` · đọc `10 [?]`
- chữ có báo: chuẩn `` · đọc `nguồn [?]`
- chữ IM LẶNG: chuẩn `(82;76;0)` · đọc `(82;[?]7[?];0)`
- chữ có báo: chuẩn `217,96` · đọc `217 [?] 6`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: từ chân tháp đi chéo xuống về phía trái, ra ngoài mép dưới của ảnh tháp`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: từ chân tháp đi ngang sang phải`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: từ chân tháp đi thẳng đứng lên, dọc theo thân tháp, vượt quá đỉnh tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Tháp đứng gần giữa ảnh, dưới chân tháp có toà nhà; Trục thẳng đứng trùng với thân tháp`
- ký hiệu khác: Dưới ảnh có dòng chú thích nguồn, chữ nhỏ và mờ, không đọc được

### I079__dt3
- chữ có báo: chuẩn `109` · đọc `[?]`
- chữ có báo: chuẩn `105` · đọc `[?]`
- chữ có báo: chuẩn `450` · đọc `[?]`
- chữ có báo: chuẩn `tây` · đọc `[?]`
- chữ có báo: chuẩn `nam` · đọc `[?]`
- chữ có báo: chuẩn `8` · đọc `[?]`
- chữ có báo: chuẩn `268` · đọc `[?]`
- chữ có báo: chuẩn `đông 185` · đọc `[?] [?]`
- chữ có báo: chuẩn `nam` · đọc `[?]`
- chữ có báo: chuẩn `(82;76;0)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(0;0;0)` · đọc `(0;0;[?])`
- chữ có báo: chuẩn `(-268;185;8)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `có` · đọc `[?]`
- chữ có báo: chuẩn `217,96` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `tháp` · đọc `đài`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu (hình minh hoạ, không phải khối hình học)`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Tháp cao đứng gần giữa ảnh, bên phải chân tháp có công trình mái thấp`
- hình sót: truc Ox hướng ra trước bên trái · đọc ``
- hình sót: truc Oy hướng sang phải · đọc ``
- hình sót: truc Oz thẳng đứng lên, cạnh tháp · đọc ``
- ký hiệu khác: Dưới ảnh có một dòng chữ nhỏ, có vẻ là chú thích nguồn, không đọc được
- ký hiệu khác: Ảnh quá mờ nên không xác định được trên hình có vẽ trục toạ độ, mũi tên hay tên điểm hay không

### I079__mo1
- chữ có báo: chuẩn `` · đọc `nguồn https ∥ znews vn [?]`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ thêm hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: mũi tên từ chân tháp đi chéo xuống về phía trái (ra phía trước), ghi chữ x`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: mũi tên từ chân tháp đi ngang sang phải, ghi chữ y`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: mũi tên thẳng đứng hướng lên, dọc theo thân tháp và vượt quá đỉnh tháp, ghi chữ z`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục xuất phát từ chân tháp; Đài quan sát nằm gần đỉnh tháp, trên trục Oz`
- ký hiệu khác: Dòng chú thích nguồn ảnh nằm dưới hình

### I079__mo2
- chữ có báo: chuẩn `` · đọc `nguồn https ∥ [?]`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ thêm hệ trục toạ độ Oxyz (không phải khối hình học)`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: Mũi tên đi từ chân tháp xiên xuống dưới sang trái, về phía người nhìn; có chữ x cạnh mũi tên`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: Mũi tên nằm gần ngang hướng sang phải, dọc theo mặt đất; có chữ y dưới mũi tên`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Mũi tên thẳng đứng hướng lên, dọc theo thân tháp và vượt lên trên đỉnh tháp; có chữ z cạnh mũi tên`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục xuất phát từ chân tháp; Đài kiểm soát là phần phình tròn gần đỉnh tháp, nằm trên trục Oz; Bên phải và bên trái chân tháp có các công trình nhà ga; điểm A và đường thẳng d không được vẽ trên hình`
- ký hiệu khác: Dưới ảnh có dòng ghi nguồn, phần địa chỉ trang web không đọc rõ

### I079__mo3
- chữ có báo: chuẩn `109` · đọc `[?]`
- chữ có báo: chuẩn `105` · đọc `[?]`
- chữ có báo: chuẩn `450` · đọc `[?]`
- chữ có báo: chuẩn `` · đọc `nguồn [?]`
- chữ có báo: chuẩn `8` · đọc `[?]`
- chữ có báo: chuẩn `268` · đọc `[?]`
- chữ có báo: chuẩn `185` · đọc `[?]`
- chữ có báo: chuẩn `(82;76;0)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(0;0;0)` · đọc `(0;0;[?])`
- chữ có báo: chuẩn `(-268;185;8)` · đọc `- [?] [?] [?]`
- chữ có báo: chuẩn `217,96` · đọc `[?]`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ Oxyz (không có khối hình học)`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: chéo xuống dưới về bên trái, từ chân tháp`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: nằm ngang sang phải, dọc theo mặt đất`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: thẳng đứng lên trên, đi dọc theo thân tháp và vượt qua đỉnh tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Đài kiểm soát nằm gần đỉnh tháp; Ba trục xuất phát từ vùng chân tháp`
- ký hiệu khác: Mỗi trục có mũi tên ở đầu chiều dương, kèm chữ x, y, z
- ký hiệu khác: Dưới ảnh có dòng ghi nguồn là một địa chỉ web, không đọc được

### I079__nen1
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn /`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh minh hoạ tháp kiểm soát không lưu gắn hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: Chiều dương đi chéo xuống về bên trái, ra phía trước người nhìn; mũi tên ghi x`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: Chiều dương sang phải, dọc theo mặt đất; mũi tên ghi y`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Chiều dương thẳng đứng lên trên, trục đi dọc theo thân tháp và qua đài ở đỉnh tháp; mũi tên ghi z`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục gặp nhau tại chân tháp; trên hình không ghi chữ O; Đài kiểm soát (khối tròn) nằm gần đỉnh tháp, phía trên gốc, trên trục Oz`
- ký hiệu khác: Ba trục vẽ nét liền, có mũi tên ở đầu chiều dương
- ký hiệu khác: Dưới hình ghi: (Nguồn: https://znews.vn/)
- ký hiệu khác: Ảnh có toà nhà ở chân tháp, máy bay đậu bên trái, cây và hàng rào bên phải

### I079__nen2
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn /`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `hệ trục toạ độ Oxyz vẽ chồng lên ảnh chụp tháp kiểm soát không lưu`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: Chiều dương đi chéo xuống về phía trái, ra phía trước ảnh, mũi tên ghi chữ x`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: Chiều dương sang phải, dọc theo mặt đất, mũi tên ghi chữ y`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Chiều dương thẳng đứng lên trên, chạy dọc theo thân tháp, mũi tên ở trên đỉnh, ghi chữ z`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục cắt nhau tại chân tháp; Đài kiểm soát (phần phình tròn) nằm gần đỉnh tháp, trên trục Oz; Ảnh có nhà ga cạnh chân tháp, máy bay đậu bên trái, cây bên phải`
- ký hiệu khác: Ba trục đều vẽ nét liền, có mũi tên ở đầu dương
- ký hiệu khác: Dưới hình ghi: (Nguồn: https://znews.vn/)

### I079__rung1
- chữ có báo: chuẩn `450` · đọc `4 [?] 0`
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn /`
- chữ có báo: chuẩn `185` · đọc `18 [?]`
- chữ có báo: chuẩn `(-268;185;8)` · đọc `(-268;18[?];8)`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: từ chân tháp đi chéo xuống về bên trái, ra phía trước; mũi tên ghi x`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: từ chân tháp đi ngang sang phải; mũi tên ghi y`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: từ chân tháp đi thẳng đứng lên dọc theo thân tháp, vượt quá đỉnh tháp; mũi tên ghi z`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục gặp nhau tại chân tháp; Đài kiểm soát (phần phình tròn) nằm gần đỉnh tháp, trên trục Oz; Bên phải chân tháp có toà nhà và vài cây`
- ký hiệu khác: Dưới ảnh có ghi nguồn: (Nguồn: https://znews.vn/)
- ký hiệu khác: Trên hình không ghi số đo nào

### I079__rung2
- chữ có báo: chuẩn `109` · đọc `10 [?]`
- chữ có báo: chuẩn `105` · đọc `10 [?]`
- chữ có báo: chuẩn `450` · đọc `4 [?] 0`
- chữ có báo: chuẩn `` · đọc `nguồn https ∥ [?]`
- chữ có báo: chuẩn `8` · đọc `[?]`
- chữ có báo: chuẩn `268` · đọc `2 [?] [?]`
- chữ có báo: chuẩn `185` · đọc `1 [?] 5`
- chữ có báo: chuẩn `(82;76;0)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(0;0;0)` · đọc `(0;0;[?])`
- chữ có báo: chuẩn `(-268;185;8)` · đọc `(-2[?][?];1[?]5;[?])`
- chữ có báo: chuẩn `217,96` · đọc `2 [?] 7 [?] [?]`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: chéo xuống về phía trái, ra phía trước ảnh`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: nằm ngang sang phải, dọc theo mặt đất`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: thẳng đứng lên trên, đi dọc theo thân tháp và vượt qua đỉnh tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục xuất phát từ chân tháp; Đài quan sát nằm gần đỉnh tháp, trên trục Oz; Bên phải chân tháp có toà nhà`
- ký hiệu khác: Ba trục vẽ nét liền, có mũi tên ở chiều dương
- ký hiệu khác: Dưới hình có dòng ghi nguồn ảnh

### I079__rung3
- chữ có báo: chuẩn `một tháp kiểm soát không lưu ở sân bay cao 109 m đặt` · đọc ``
- chữ có báo: chuẩn `ở` · đọc `sân bay cao [?] m [?] đài kiểm soát không lưu [?]`
- chữ có báo: chuẩn `105` · đọc `[?]`
- chữ có báo: chuẩn `phạm vi` · đọc `[?]`
- chữ có báo: chuẩn `450` · đọc `[?]`
- chữ có báo: chuẩn `có` · đọc `[?]`
- chữ có báo: chuẩn `trùng` · đọc `[?]`
- chữ có báo: chuẩn `trùng` · đọc `[?]`
- chữ có báo: chuẩn `tây` · đọc `[?]`
- chữ có báo: chuẩn `nam` · đọc `[?]`
- chữ có báo: chuẩn `là trục thẳng đứng` · đọc `hướng [?]`
- chữ có báo: chuẩn `8` · đọc `[?]`
- chữ có báo: chuẩn `268` · đọc `[?]`
- chữ có báo: chuẩn `đông 185` · đọc `[?] [?]`
- chữ có báo: chuẩn `nam` · đọc `[?]`
- chữ có báo: chuẩn `(82;76;0)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(0;0;0)` · đọc `[?] 0 [?]`
- chữ có báo: chuẩn `(-268;185;8)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `có` · đọc `[?]`
- chữ có báo: chuẩn `được` · đọc `[?]`
- chữ có báo: chuẩn `` · đọc `[?]`
- chữ có báo: chuẩn `217,96` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `tháp` · đọc `đài`
- lời văn lệch (người đọc): chuẩn `là` · đọc ``
- lời văn lệch (người đọc): chuẩn `là` · đọc ``
- lời văn lệch (người đọc): chuẩn `tháp` · đọc `đài`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp đài kiểm soát không lưu ở sân bay, có vẽ chồng ba trục toạ độ`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Tháp đứng giữa ảnh, trùng với trục thẳng đứng; Gốc của ba trục nằm khoảng chân tháp, bị công trình trong ảnh che nên không thấy rõ; Nhà ga ở chân tháp, máy bay đỗ ở phía trái`
- hình sót: truc Ox hướng ra trước bên trái · đọc ``
- hình sót: truc Oy hướng sang phải · đọc ``
- hình sót: truc Oz thẳng đứng lên, cạnh tháp · đọc ``
- hình bịa: truc [?] (trục thẳng đứng): đi lên, dọc theo thân tháp, vượt quá đỉnh tháp
- hình bịa: truc [?] (trục ngang): đi sang phải, dọc mép dưới ảnh
- hình bịa: truc [?] (trục xiên): đi xuống phía dưới bên trái
- ký hiệu khác: Mỗi trục có một nhãn chữ ở đầu mút nhưng bị nhoè, không đọc được
- ký hiệu khác: Dưới hình có một dòng chú thích in nghiêng, không đọc được

### I079__thu1
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn /`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ thêm hệ trục toạ độ Oxyz (không phải khối hình học)`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: mũi tên hướng xuống dưới về bên trái (ra phía người nhìn); chữ x ở đầu mũi tên`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: mũi tên hướng sang phải, hơi chếch xuống; chữ y ở đầu mũi tên`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: mũi tên hướng thẳng đứng lên trên, dọc theo phía thân tháp; chữ z ở đầu trên`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục cùng xuất phát từ một điểm ở khu vực chân tháp; Tháp đứng giữa ảnh, đài có cửa kính nằm gần đỉnh tháp`
- ký hiệu khác: Dưới ảnh ghi: (Nguồn: https://znews.vn/)
- ký hiệu khác: Trên hình không ghi số đo nào

### I079__thu2
- chữ có báo: chuẩn `` · đọc `nguồn https ∥ [?] vn`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu ở sân bay, có vẽ thêm hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: từ chân tháp đi về phía dưới bên trái của ảnh`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: từ chân tháp đi về phía bên phải của ảnh`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: thẳng đứng lên trên, dọc theo tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Gốc O ở chân tháp`
- hình bịa: diem O
- ký hiệu khác: Dưới ảnh có dòng ghi nguồn (địa chỉ trang web)

### I079__thu3
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh minh hoạ tháp kiểm soát không lưu (không phải hình vẽ hình học)`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ảnh nằm giữa đoạn mô tả hệ trục toạ độ và đoạn nói về máy bay`
- hình sót: truc Ox hướng ra trước bên trái · đọc ``
- hình sót: truc Oy hướng sang phải · đọc ``
- hình sót: truc Oz thẳng đứng lên, cạnh tháp · đọc ``
- ký hiệu khác: Dưới ảnh có dòng chú thích nguồn chữ rất nhỏ: (Nguồn: https://[?])
- ký hiệu khác: Trên ảnh không thấy tên điểm, trục toạ độ hay số đo

### I079__thu4
- chữ có báo: chuẩn `tháp` · đọc `[?]`
- chữ có báo: chuẩn `109` · đọc `[?]`
- chữ có báo: chuẩn `105` · đọc `[?]`
- chữ có báo: chuẩn `(82;76;0)` · đọc `[?] [?] 0`
- chữ IM LẶNG: chuẩn `(0;0;0)` · đọc `(0;0;[?])`
- chữ có báo: chuẩn `được máy bay tại vị trí A` · đọc `ra`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- lời văn lệch (người đọc): chuẩn `` · đọc `máy bay không bị`
- lời văn lệch (người đọc): chuẩn `có` · đọc ``
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `hình minh họa tháp kiểm soát không lưu ở sân bay, có vẽ hệ trục tọa độ`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: từ chân tháp đi về một bên phía dưới của hình (ảnh mờ, chưa chắc chiều)`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: từ chân tháp đi về bên còn lại của hình (ảnh mờ, chưa chắc chiều)`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: thẳng đứng, chiều dương hướng lên, dọc theo thân tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Tháp đứng giữa hình, đài kiểm soát nằm ở phần trên của tháp; Gốc O ở chân tháp theo lời đề`
- hình bịa: diem O

### I079__toi1
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn /`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: Chiều dương đi chéo xuống dưới, sang trái, từ chân tháp`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: Chiều dương nằm ngang sang phải, dọc theo mặt đất`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Chiều dương thẳng đứng lên trên, trục chạy dọc theo thân tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục cắt nhau tại chân tháp; Đài kiểm soát (phần phình ra) nằm gần đỉnh tháp, trục Oz đi qua; Bên phải chân tháp có toà nhà và cây, bên trái có vật trông như máy bay đậu`
- ký hiệu khác: Ba trục vẽ nét liền, mỗi trục có mũi tên ở đầu chiều dương, ghi nhãn x, y, z
- ký hiệu khác: Dưới hình có chú thích: (Nguồn: https://znews.vn/)
- ký hiệu khác: Trên hình không ghi số đo và không ghi tên điểm nào

### I079__toi2
- chữ IM LẶNG: chuẩn `` · đọc `nguồn https ∥ znews vn /`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ Oxyz`
- hình người đọc: truc Ox hướng ra trước bên trái · đọc `Ox: xiên xuống dưới về bên trái (hướng ra phía trước), mũi tên ở đầu dưới, chữ x bên phải mũi tên`
- hình người đọc: truc Oy hướng sang phải · đọc `Oy: nằm gần ngang sang phải (hơi chúc xuống), mũi tên ở đầu bên phải, chữ y phía dưới mũi tên`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: thẳng đứng lên trên, dọc theo thân tháp, mũi tên ở đỉnh, chữ z bên trái mũi tên`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục cắt nhau tại chân tháp; Đài quan sát nằm gần đỉnh tháp, trục Oz đi qua`
- ký hiệu khác: Dưới hình ghi: (Nguồn: https://znews.vn/)
- ký hiệu khác: Hình không ghi số đo, điểm A hay đường thẳng d

### I079__toi3
- chữ có báo: chuẩn `` · đọc `nguồn https ∥ [?]`
- hình người đọc: khoi  ảnh tháp kiểm soát không lưu có hệ trục toạ độ · đọc `ảnh chụp tháp kiểm soát không lưu có vẽ chồng hệ trục toạ độ ba chiều`
- hình người đọc: truc Oz thẳng đứng lên, cạnh tháp · đọc `Oz: Mũi tên thẳng đứng hướng lên, chạy dọc theo thân tháp và vượt qua đỉnh tháp`
- hình người đọc: vi-tri  hệ trục đặt ở chân tháp · đọc `Ba trục cùng xuất phát từ chân tháp; Đài kiểm soát nằm gần đỉnh tháp, trên trục thẳng đứng`
- hình sót: truc Ox hướng ra trước bên trái · đọc ``
- hình sót: truc Oy hướng sang phải · đọc ``
- hình bịa: truc [?]: Mũi tên nằm gần ngang, từ chân tháp hướng sang phải
- hình bịa: truc [?]: Mũi tên từ chân tháp hướng chéo xuống dưới, sang trái
- ký hiệu khác: Có chữ z cạnh đầu mũi tên thẳng đứng
- ký hiệu khác: Chữ ghi tên hai trục còn lại không đọc chắc được
- ký hiệu khác: Dưới hình có dòng ghi nguồn chữ nghiêng

### I082__che2
- chữ có báo: chuẩn `đặt trên mặt đáy dưới một khung sắt có dạng` · đọc `đặ [?] [?] ạng`
- chữ có báo: chuẩn `ABCD mặt phẳng ABCD song song với` · đọc `ABC [?] [?]`
- chữ có báo: chuẩn `móc E của chiến cần cẩu sao cho các` · đọc `[?] [?]`
- chữ có báo: chuẩn `cùng tạo với mặt phẳng ABCD một góc` · đọc `cù [?] [?]`
- chữ có báo: chuẩn `phương thẳng đứng biết lực căng vec F 1` · đọc `[?] [?]`
- chữ có báo: chuẩn `sắt là 200 N tính trọng lượng của` · đọc `s [?] [?]`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung dạng hình hộp chữ nhật (đáy trên ABCD), phía trên có bốn dây cáp nối về điểm E tạo dạng hình chóp E.ABCD`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E nằm phía trên mặt ABCD, móc vào cần cẩu; Trên hình: A ở bên trái, B ở phía trước, C ở bên phải, D ở phía sau; ABCD là đáy trên của khung, gồm các cạnh AB, BC, CD, DA; Từ mỗi điểm A, B, C, D có một đoạn thẳng đứng đi xuống tấm sàn; bốn đỉnh dưới không đặt tên; Đoạn thẳng đứng dưới D bị ô tô che phần dưới`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E nằm phía trên mặt ABCD, móc vào cần cẩu; Trên hình: A ở bên trái, B ở phía trước, C ở bên phải, D ở phía sau; ABCD là đáy trên của khung, gồm các cạnh AB, BC, CD, DA; Từ mỗi điểm A, B, C, D có một đoạn thẳng đứng đi xuống tấm sàn; bốn đỉnh dưới không đặt tên; Đoạn thẳng đứng dưới D bị ô tô che phần dưới`
- ký hiệu khác: Mũi tên trên đoạn EA, hướng từ E về A, ghi vectơ F1
- ký hiệu khác: Mũi tên trên đoạn EB, hướng từ E về B, ghi vectơ F2
- ký hiệu khác: Mũi tên trên đoạn EC, hướng từ E về C, ghi vectơ F3
- ký hiệu khác: Mũi tên trên đoạn ED, hướng từ E về D, ghi vectơ F4
- ký hiệu khác: Móc cần cẩu gắn tại E
- ký hiệu khác: Một chiếc ô tô màu xanh đặt trên tấm sàn hình chữ nhật ở đáy dưới của khung
- ký hiệu khác: Mọi đoạn của khung và dây cáp nhìn thấy đều vẽ nét liền
- ký hiệu khác: Trên hình không ghi số đo, không ghi góc 60°
- che : người đọc · model hỏi: Đoạn bị che ở dòng 1 (sau "được đặ…") ghi gì? / Đoạn bị che ở dòng 2, sau "hình chữ nhật ABC…", ghi gì? / Đoạn bị che ở dòng 3, sau "được buộc vào", ghi gì? / Góc $60^0$ là góc giữa dây cáp với đường thẳng hay mặt phẳng nào? / Khung sắt được kéo lên theo phương nào, và đoạn bị che ở dòng 5 ghi gì? / Trọng lượng khung sắt là bao nhiêu N, và đề yêu cầu tính đại lượng nào của chiếc xe?

### I082__dt1
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật (đáy trên ABCD), bốn dây cáp từ E tới A, B, C, D tạo dạng hình chóp E.ABCD phía trên; ô tô đặt trên tấm đáy dưới`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước bên dưới, C ở bên phải, D ở phía sau; Các đoạn EA, EB, EC, ED, AB, BC, CD, DA vẽ nét liền; Từ A, B, C, D có bốn cạnh thẳng đứng nét liền đi xuống tấm đáy dưới; các đỉnh đáy dưới không ghi tên; phần dưới của một số cạnh bị ô tô che`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước bên dưới, C ở bên phải, D ở phía sau; Các đoạn EA, EB, EC, ED, AB, BC, CD, DA vẽ nét liền; Từ A, B, C, D có bốn cạnh thẳng đứng nét liền đi xuống tấm đáy dưới; các đỉnh đáy dưới không ghi tên; phần dưới của một số cạnh bị ô tô che`
- ký hiệu khác: Vectơ $\overrightarrow{F_1}$ ghi cạnh dây EA
- ký hiệu khác: Vectơ $\overrightarrow{F_2}$ ghi cạnh dây EB
- ký hiệu khác: Vectơ $\overrightarrow{F_3}$ ghi cạnh dây EC
- ký hiệu khác: Vectơ $\overrightarrow{F_4}$ ghi cạnh dây ED
- ký hiệu khác: Trên mỗi dây gần E có một dấu nhỏ đậm (điểm hoặc đầu mũi tên, chiều [?])
- ký hiệu khác: Móc cần cẩu màu vàng vẽ ngay phía trên E
- ký hiệu khác: Hình ô tô màu xanh đặt trên tấm đáy màu đen

### I082__dt2
- chữ IM LẶNG: chuẩn `^ 0` · đọc `°`
- chữ có báo: chuẩn `500` · đọc `[?] 00`
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung dạng hình hộp chữ nhật, phía trên có bốn dây cáp chụm tại E (tạo thành hình chóp E.ABCD)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên hình chữ nhật ABCD; A ở bên trái, B ở phía trước, C ở bên phải, D ở phía sau; EA, EB, EC, ED là bốn dây cáp nối E với bốn đỉnh của ABCD; AB, BC, CD, DA là bốn cạnh của đáy trên khung; Từ các đỉnh của ABCD có các thanh thẳng đứng đi xuống tấm đáy; các đỉnh đáy dưới không được đặt tên`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên hình chữ nhật ABCD; A ở bên trái, B ở phía trước, C ở bên phải, D ở phía sau; EA, EB, EC, ED là bốn dây cáp nối E với bốn đỉnh của ABCD; AB, BC, CD, DA là bốn cạnh của đáy trên khung; Từ các đỉnh của ABCD có các thanh thẳng đứng đi xuống tấm đáy; các đỉnh đáy dưới không được đặt tên`
- ký hiệu khác: Móc cần cẩu màu vàng nâu nối tại E, phía trên E
- ký hiệu khác: Các mũi tên lực có nhãn vectơ F nằm trên các dây cáp, gần E, hướng dọc theo dây
- ký hiệu khác: Ô tô màu xanh đặt trên tấm đáy màu đen ở dưới cùng

### I082__dt3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `60 ^ 0` · đọc `[?] °`
- chữ có báo: chuẩn `500` · đọc `[?]`
- chữ có báo: chuẩn `200` · đọc `[?]`
- chữ có báo: chuẩn `N` · đọc `[?]`
- chữ có báo: chuẩn `đơn vị` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `mặt` · đọc ``
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, phía trên có bốn dây cáp chụm tại một móc (dạng hình chóp tứ giác), bên trong khung có ô tô`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `Đỉnh chung của các dây cáp (theo đề là E) nằm trên cùng, phía trên mặt trên của khung; Bốn dây cáp nối móc với bốn đỉnh mặt trên của khung; Các cạnh đứng nối mặt trên của khung xuống tấm đáy; Ô tô nằm trên tấm đáy, ở dưới cùng`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `Đỉnh chung của các dây cáp (theo đề là E) nằm trên cùng, phía trên mặt trên của khung; Bốn dây cáp nối móc với bốn đỉnh mặt trên của khung; Các cạnh đứng nối mặt trên của khung xuống tấm đáy; Ô tô nằm trên tấm đáy, ở dưới cùng`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem E  · đọc ``
- ký hiệu khác: Móc cẩu màu vàng ở đỉnh chóp
- ký hiệu khác: Ô tô màu xanh đặt trên tấm đáy màu đen
- ký hiệu khác: Ảnh quá mờ, không đọc được tên điểm, mũi tên lực hay ký hiệu nào trên hình

### I082__mo1
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, phía trên có bốn dây cáp nối bốn đỉnh đáy trên với móc E (tạo dạng hình chóp E.ABCD)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E nằm trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước (dưới), C ở bên phải, D ở phía sau (trên); thứ tự quanh đáy trên là A, B, C, D; Các đoạn EA, EB, EC, ED nối E với bốn đỉnh và đều vẽ nét liền; Các cạnh AB, BC, CD, DA vẽ nét liền; Từ mỗi đỉnh A, B, C, D có một cạnh thẳng đứng nét liền đi xuống tấm sàn; phần dưới của cạnh từ D bị ô tô che; Cạnh đứng từ B nằm phía trước ô tô`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E nằm trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước (dưới), C ở bên phải, D ở phía sau (trên); thứ tự quanh đáy trên là A, B, C, D; Các đoạn EA, EB, EC, ED nối E với bốn đỉnh và đều vẽ nét liền; Các cạnh AB, BC, CD, DA vẽ nét liền; Từ mỗi đỉnh A, B, C, D có một cạnh thẳng đứng nét liền đi xuống tấm sàn; phần dưới của cạnh từ D bị ô tô che; Cạnh đứng từ B nằm phía trước ô tô`
- ký hiệu khác: Móc cần cẩu màu vàng ở trên cùng, gắn tại điểm E
- ký hiệu khác: Mũi tên lực $\overrightarrow{F_1}$ trên dây EA, $\overrightarrow{F_2}$ trên dây EB, $\overrightarrow{F_3}$ trên dây EC, $\overrightarrow{F_4}$ trên dây ED
- ký hiệu khác: Các mũi tên lực nằm trên dây, gần E; mũi tên trên EB thấy hướng xuống, từ E về phía B
- ký hiệu khác: Ô tô màu xanh đặt trên tấm sàn hình chữ nhật ở đáy dưới của khung
- ký hiệu khác: Bốn đỉnh đáy dưới của khung không ghi tên
- ký hiệu khác: Không có ô vuông góc, gạch bằng nhau hay số đo ghi trên hình

### I082__mo2
- chữ có báo: chuẩn `chiến` · đọc `chi [?]`
- chữ IM LẶNG: chuẩn `^ 0` · đọc `°`
- lời văn lệch (người đọc): chuẩn `cẩu` · đọc `cầu`
- lời văn lệch (người đọc): chuẩn `cẩu` · đọc `cầu`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung dạng hình hộp chữ nhật (đáy trên ABCD, đáy dưới là tấm sàn đỡ ô tô), phía trên có bốn dây cáp nối A, B, C, D với móc E tạo dạng hình chóp E.ABCD`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước (thấp hơn trên hình), C ở bên phải, D ở phía sau (cao hơn trên hình); ABCD được nối theo thứ tự AB, BC, CD, DA, các cạnh đều trông là nét liền; Từ mỗi điểm A, B, C, D có một cạnh thẳng đứng đi xuống tấm sàn; cạnh từ D bị ô tô che phần dưới`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước (thấp hơn trên hình), C ở bên phải, D ở phía sau (cao hơn trên hình); ABCD được nối theo thứ tự AB, BC, CD, DA, các cạnh đều trông là nét liền; Từ mỗi điểm A, B, C, D có một cạnh thẳng đứng đi xuống tấm sàn; cạnh từ D bị ô tô che phần dưới`
- ký hiệu khác: Móc cần cẩu màu vàng đặt ngay trên điểm E
- ký hiệu khác: Mỗi đoạn EA, EB, EC, ED có một mũi tên biểu diễn lực
- ký hiệu khác: Nhãn vectơ $\overrightarrow{F_1}$ cạnh đoạn EA, $\overrightarrow{F_2}$ cạnh đoạn EB, $\overrightarrow{F_3}$ cạnh đoạn EC, $\overrightarrow{F_4}$ cạnh đoạn ED
- ký hiệu khác: Ô tô màu xanh nằm trên tấm sàn ở đáy dưới của khung; các đỉnh đáy dưới không được đặt tên
- ký hiệu khác: Không thấy ghi số đo góc hay độ dài trên hình

### I082__mo3
- chữ có báo: chuẩn `mặt` · đọc `[?]`
- chữ có báo: chuẩn `60 ^ 0` · đọc `[?] °`
- chữ có báo: chuẩn `1` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `F4` · đọc `F [?]`
- chữ có báo: chuẩn `500` · đọc `[?]`
- chữ có báo: chuẩn `200` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, phía trên có bốn dây cáp nối bốn đỉnh đáy trên với điểm E (dạng hình chóp E.ABCD đặt trên hình hộp)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, ngay dưới móc cẩu; Trên hình: A là đỉnh bên trái, B là đỉnh phía trước (thấp nhất của đáy trên), C là đỉnh bên phải, D là đỉnh phía sau (cao nhất của đáy trên); nhãn chữ bị mờ; Đáy trên ABCD nằm dưới E; E nối với A, B, C, D; Từ A, B, C, D có các cạnh thẳng đứng đi xuống tấm sàn; phần dưới của một số cạnh bị ô tô che; Ô tô nằm trên tấm sàn, bên dưới đáy trên ABCD`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, ngay dưới móc cẩu; Trên hình: A là đỉnh bên trái, B là đỉnh phía trước (thấp nhất của đáy trên), C là đỉnh bên phải, D là đỉnh phía sau (cao nhất của đáy trên); nhãn chữ bị mờ; Đáy trên ABCD nằm dưới E; E nối với A, B, C, D; Từ A, B, C, D có các cạnh thẳng đứng đi xuống tấm sàn; phần dưới của một số cạnh bị ô tô che; Ô tô nằm trên tấm sàn, bên dưới đáy trên ABCD`
- ký hiệu khác: Móc cần cẩu màu vàng ngay phía trên điểm E
- ký hiệu khác: Trên mỗi dây EA, EB, EC, ED có một mũi tên lực kèm nhãn vectơ F (chỉ số không đọc được); mũi tên có vẻ hướng về phía E
- ký hiệu khác: Một ô tô màu xanh đặt trên tấm sàn hình chữ nhật (đáy dưới của khung)

### I082__nen1
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, đáy trên ABCD, bốn dây cáp nối A, B, C, D lên móc E (tạo dạng hình chóp E.ABCD phía trên hộp)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cao nhất, phía trên mặt ABCD; Trên hình: A ở bên trái, B ở phía trước (thấp hơn), C ở bên phải, D ở phía sau (cao hơn); ABCD là mặt trên của hộp, gồm các cạnh AB, BC, CD, DA; Từ mỗi đỉnh A, B, C, D có một cạnh thẳng đứng đi xuống tấm sàn; Cạnh đứng từ D bị ô tô che một phần phía dưới`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cao nhất, phía trên mặt ABCD; Trên hình: A ở bên trái, B ở phía trước (thấp hơn), C ở bên phải, D ở phía sau (cao hơn); ABCD là mặt trên của hộp, gồm các cạnh AB, BC, CD, DA; Từ mỗi đỉnh A, B, C, D có một cạnh thẳng đứng đi xuống tấm sàn; Cạnh đứng từ D bị ô tô che một phần phía dưới`
- ký hiệu khác: Mũi tên lực $\overrightarrow{F_1}$ nằm trên dây EA, hướng từ E về A
- ký hiệu khác: Mũi tên lực $\overrightarrow{F_2}$ nằm trên dây EB, hướng từ E về B
- ký hiệu khác: Mũi tên lực $\overrightarrow{F_3}$ nằm trên dây EC, hướng từ E về C
- ký hiệu khác: Mũi tên lực $\overrightarrow{F_4}$ nằm trên dây ED, hướng từ E về D
- ký hiệu khác: Móc cần cẩu vẽ ngay phía trên điểm E
- ký hiệu khác: Chiếc ô tô màu xanh đặt trên một tấm sàn hình chữ nhật là đáy dưới của khung; các đỉnh đáy dưới không được đặt tên
- ký hiệu khác: Không đoạn nào vẽ nét đứt

### I082__nen2
- lời văn lệch (người đọc): chuẩn `cẩu` · đọc `cầu`
- lời văn lệch (người đọc): chuẩn `cẩu` · đọc `cầu`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật (đáy trên ABCD, đáy dưới là tấm sàn chở ô tô), phía trên có bốn dây cáp chụm tại E tạo dạng hình chóp E.ABCD`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, ngay dưới móc cẩu, phía trên mặt ABCD; A ở bên trái, B ở phía trước (gần người nhìn, thấp nhất trong bốn đỉnh), C ở bên phải, D ở phía sau (cao nhất trên hình); ABCD là tứ giác với các cạnh AB, BC, CD, DA; Từ mỗi đỉnh A, B, C, D có một cạnh thẳng đứng đi xuống tấm sàn; phần dưới của cạnh qua D bị ô tô che; Bốn đỉnh đáy dưới không được đặt tên`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, ngay dưới móc cẩu, phía trên mặt ABCD; A ở bên trái, B ở phía trước (gần người nhìn, thấp nhất trong bốn đỉnh), C ở bên phải, D ở phía sau (cao nhất trên hình); ABCD là tứ giác với các cạnh AB, BC, CD, DA; Từ mỗi đỉnh A, B, C, D có một cạnh thẳng đứng đi xuống tấm sàn; phần dưới của cạnh qua D bị ô tô che; Bốn đỉnh đáy dưới không được đặt tên`
- ký hiệu khác: Móc cần cẩu màu vàng treo bằng dây thẳng đứng ngay phía trên E
- ký hiệu khác: Trên mỗi đoạn EA, EB, EC, ED có một mũi tên lực; các nhãn là vectơ F có chỉ số dưới (chỉ số in rất nhỏ, mờ)
- ký hiệu khác: Nhãn vectơ F[?] cạnh dây EA, nằm bên trái
- ký hiệu khác: Nhãn vectơ F[?] cạnh dây EB
- ký hiệu khác: Nhãn vectơ F[?] cạnh dây ED
- ký hiệu khác: Nhãn vectơ F[?] cạnh dây EC, nằm bên phải
- ký hiệu khác: Một ô tô màu xanh đặt trên tấm sàn hình chữ nhật màu đen ở đáy dưới
- ký hiệu khác: Các cạnh của khung và dây cáp đều vẽ nét liền; không có ô vuông góc, không ghi số đo, không ghi góc trên hình

### I082__rung1
- chữ có báo: chuẩn `chiến` · đọc `chi [?]`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, phía trên đáy trên ABCD có bốn dây cáp chụm tại E (dạng hình chóp E.ABCD)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước (thấp nhất trong bốn đỉnh), C ở bên phải, D ở phía sau; Các đoạn AB, BC, CD, DA là bốn cạnh đáy trên; EA, EB, EC, ED là bốn dây cáp; F1 ghi cạnh dây EA, F2 cạnh dây EB, F3 cạnh dây EC, F4 cạnh dây ED (chỉ số trên hình rất mờ); Ô tô nằm bên trong khung, dưới mặt ABCD`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên mặt ABCD; A ở bên trái, B ở phía trước (thấp nhất trong bốn đỉnh), C ở bên phải, D ở phía sau; Các đoạn AB, BC, CD, DA là bốn cạnh đáy trên; EA, EB, EC, ED là bốn dây cáp; F1 ghi cạnh dây EA, F2 cạnh dây EB, F3 cạnh dây EC, F4 cạnh dây ED (chỉ số trên hình rất mờ); Ô tô nằm bên trong khung, dưới mặt ABCD`
- ký hiệu khác: Móc cần cẩu màu vàng ngay trên điểm E
- ký hiệu khác: Mũi tên trên các dây cáp, ghi các vectơ lực F1, F2, F3, F4
- ký hiệu khác: Một ô tô màu xanh đặt trên tấm sàn đáy dưới
- ký hiệu khác: Bốn thanh thẳng đứng nối A, B, C, D xuống tấm sàn; các góc đáy dưới không ghi tên
- ký hiệu khác: Các cạnh của khung và dây cáp nhìn thấy đều vẽ nét liền

### I082__rung2
- chữ có báo: chuẩn `1` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `F4` · đọc `F [?]`
- chữ có báo: chuẩn `500` · đọc `[?] 00`
- chữ có báo: chuẩn `200` · đọc `[?] 00`
- lời văn lệch (người đọc): chuẩn `mặt` · đọc `một`
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung sắt dạng hình hộp chữ nhật (đáy trên ABCD, đáy dưới là sàn chở ô tô), phía trên có 4 dây cáp nối A, B, C, D với móc E, tạo dạng hình chóp E.ABCD`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên đáy ABCD; A ở bên trái, B ở phía trước (dưới), C ở bên phải, D ở phía sau; Các cạnh AB, BC, CD, DA của đáy trên đều trông là nét liền; Từ A, B, C, D có 4 thanh thẳng đứng đi xuống sàn; phần dưới thanh từ D bị ô tô che; Một nhãn F nằm cạnh dây EA, một cạnh dây EB, một cạnh dây ED, một cạnh dây EC`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên đáy ABCD; A ở bên trái, B ở phía trước (dưới), C ở bên phải, D ở phía sau; Các cạnh AB, BC, CD, DA của đáy trên đều trông là nét liền; Từ A, B, C, D có 4 thanh thẳng đứng đi xuống sàn; phần dưới thanh từ D bị ô tô che; Một nhãn F nằm cạnh dây EA, một cạnh dây EB, một cạnh dây ED, một cạnh dây EC`
- ký hiệu khác: Móc cần cẩu màu vàng gắn tại E
- ký hiệu khác: Trên 4 dây EA, EB, EC, ED có mũi tên biểu diễn lực, trông hướng về phía E
- ký hiệu khác: Có 4 nhãn véctơ lực F đặt cạnh 4 dây, chỉ số dưới bị nhòe
- ký hiệu khác: Một ô tô màu xanh đặt trên sàn màu đen ở đáy dưới của khung
- ký hiệu khác: Không thấy ghi số đo góc hay độ dài trên hình

### I082__rung3
- chữ có báo: chuẩn `60 ^ 0 như` · đọc `[?] minh [?]`
- chữ có báo: chuẩn `vec F 1 vec F 2 vec F 3 vec F4` · đọc `[?]`
- chữ có báo: chuẩn `500` · đọc `[?]`
- chữ có báo: chuẩn `200` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `một` · đọc `của`
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật treo bằng bốn dây cáp chụm tại một móc phía trên (bốn dây và đáy trên tạo dạng hình chóp tứ giác), trong khung có ô tô`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `Móc nằm phía trên, khoảng giữa đáy trên; Đáy trên là một tứ giác (hình chữ nhật vẽ phối cảnh) có bốn góc: góc trái, góc sau (ở trên), góc phải, góc trước (ở dưới); Bốn dây cáp nối móc với bốn góc của đáy trên; Từ các góc đáy trên có các thanh đứng đi xuống đáy dưới`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `Móc nằm phía trên, khoảng giữa đáy trên; Đáy trên là một tứ giác (hình chữ nhật vẽ phối cảnh) có bốn góc: góc trái, góc sau (ở trên), góc phải, góc trước (ở dưới); Bốn dây cáp nối móc với bốn góc của đáy trên; Từ các góc đáy trên có các thanh đứng đi xuống đáy dưới`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem E  · đọc ``
- hình bịa: diem [?]
- ký hiệu khác: Móc cẩu màu vàng ở đỉnh, nơi bốn dây cáp chụm lại
- ký hiệu khác: Ô tô màu xanh đặt trên tấm đáy màu đen ở đáy dưới của khung
- ký hiệu khác: Gần đỉnh, dọc các dây cáp có các nhãn nhỏ và có vẻ có mũi tên (có thể là các vectơ lực), không đọc được
- ký hiệu khác: Cạnh các góc của đáy trên có nhãn chữ, không đọc được

### I082__thu1
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật (đáy trên ABCD), phía trên có bốn dây cáp nối về móc E tạo dạng hình chóp E.ABCD`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E nằm phía trên mặt ABCD; A ở bên trái, B ở phía trước (thấp hơn trên hình), C ở bên phải, D ở phía sau (cao hơn trên hình); Các đoạn AB, BC, CD, DA là các cạnh của đáy trên khung; Các đoạn EA, EB, EC, ED là bốn dây cáp; Từ A, B, C, D có các cạnh thẳng đứng đi xuống tấm sàn đặt ô tô; F1 ghi cạnh dây EA, F2 ghi cạnh dây EB, F3 ghi cạnh dây EC, F4 ghi cạnh dây ED`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E nằm phía trên mặt ABCD; A ở bên trái, B ở phía trước (thấp hơn trên hình), C ở bên phải, D ở phía sau (cao hơn trên hình); Các đoạn AB, BC, CD, DA là các cạnh của đáy trên khung; Các đoạn EA, EB, EC, ED là bốn dây cáp; Từ A, B, C, D có các cạnh thẳng đứng đi xuống tấm sàn đặt ô tô; F1 ghi cạnh dây EA, F2 ghi cạnh dây EB, F3 ghi cạnh dây EC, F4 ghi cạnh dây ED`
- ký hiệu khác: Móc cần cẩu vẽ ngay phía trên điểm E
- ký hiệu khác: Bốn vectơ lực có mũi tên, ghi nhãn F1, F2, F3, F4 (đều có dấu vectơ), nằm trên các dây cáp gần E
- ký hiệu khác: Ô tô màu xanh đặt trên một tấm sàn phẳng ở đáy khung
- ký hiệu khác: Các đoạn của khung và dây cáp được vẽ bằng nét liền mảnh

### I082__thu2
- lời văn lệch (người đọc): chuẩn `mặt` · đọc ``
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung sắt hình hộp chữ nhật, phía trên có 4 dây cáp nối 4 đỉnh đáy trên với điểm E (tạo dạng hình chóp E.ABCD)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E nằm phía trên mặt ABCD, dưới móc cẩu; A ở bên trái, B ở phía trước (thấp hơn trên hình), C ở bên phải, D ở phía sau (cao hơn trên hình); ABCD là đáy trên của khung; từ các đỉnh này có cạnh đứng đi xuống đáy dưới; Dây cáp nối E với A, B, C, D; F1 nằm ngoài cùng bên trái, gần dây EA; F2 ở phía trong bên trái, gần dây EB; hai nhãn còn lại ở bên phải E, gần các dây ED và EC`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E nằm phía trên mặt ABCD, dưới móc cẩu; A ở bên trái, B ở phía trước (thấp hơn trên hình), C ở bên phải, D ở phía sau (cao hơn trên hình); ABCD là đáy trên của khung; từ các đỉnh này có cạnh đứng đi xuống đáy dưới; Dây cáp nối E với A, B, C, D; F1 nằm ngoài cùng bên trái, gần dây EA; F2 ở phía trong bên trái, gần dây EB; hai nhãn còn lại ở bên phải E, gần các dây ED và EC`
- ký hiệu khác: Móc cần cẩu màu vàng ở phía trên, gắn tại E
- ký hiệu khác: Bốn mũi tên véc tơ lực gần E, ghi F1, F2, F3, F4 (có dấu véc tơ), nằm dọc các dây cáp và hướng về phía E
- ký hiệu khác: Một ô tô màu xanh đặt trên tấm đáy sẫm màu bên trong khung
- ký hiệu khác: Các đỉnh của đáy dưới không được đặt tên

### I082__thu3
- chữ IM LẶNG: chuẩn `^ 0` · đọc `°`
- lời văn lệch (người đọc): chuẩn `mặt` · đọc ``
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung sắt dạng hình hộp chữ nhật, phía trên có bốn dây cáp chụm tại một điểm`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên mặt ABCD; A, B, C, D là bốn đỉnh của mặt trên khung, mỗi đỉnh nối với E bằng một dây cáp; Ô tô và tấm sàn ở đáy dưới khung`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên mặt ABCD; A, B, C, D là bốn đỉnh của mặt trên khung, mỗi đỉnh nối với E bằng một dây cáp; Ô tô và tấm sàn ở đáy dưới khung`
- ký hiệu khác: Ô tô màu xanh đặt trên tấm sàn ở đáy dưới của khung
- ký hiệu khác: Các véc tơ lực căng $\vec{F_1}, \vec{F_2}, \vec{F_3}, \vec{F_4}$ vẽ trên các dây cáp (ảnh nhỏ, không đọc chắc véc tơ nào nằm trên dây nào)
- ký hiệu khác: Phía trên điểm E có đoạn thẳng đứng nối lên (dây hoặc móc cần cẩu)

### I082__thu4
- chữ IM LẶNG: chuẩn `^ 0` · đọc `°`
- chữ có báo: chuẩn `500` · đọc `[?]`
- chữ có báo: chuẩn `200` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `mặt` · đọc ``
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung sắt hình hộp chữ nhật treo bằng bốn dây cáp chụm tại một móc (bốn dây và đáy trên tạo thành dạng hình chóp đỉnh E)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E nằm phía trên mặt ABCD; ABCD là đáy trên của khung hộp; Bốn dây EA, EB, EC, ED nối E với bốn đỉnh của đáy trên`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E nằm phía trên mặt ABCD; ABCD là đáy trên của khung hộp; Bốn dây EA, EB, EC, ED nối E với bốn đỉnh của đáy trên`
- ký hiệu khác: Móc cần cẩu ở phía trên điểm E
- ký hiệu khác: Mũi tên lực trên các dây cáp, ứng với F1, F2, F3, F4
- ký hiệu khác: Có một chiếc ô tô đặt trong khung, trên mặt đáy dưới

### I082__toi1
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, phía trên có bốn dây cáp nối bốn đỉnh đáy trên với móc E (tạo dạng hình chóp E.ABCD)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cùng, phía trên đáy ABCD; A bên trái, B phía trước (thấp nhất trên hình trong bốn đỉnh), C bên phải, D phía sau; Các cạnh của đáy trên: AB, BC, CD, DA, đều vẽ liền; Từ A, B, C, D có bốn cạnh thẳng đứng đi xuống đáy dưới, các đỉnh đáy dưới không ghi tên; Các dây EA, EB, EC, ED đều vẽ liền`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cùng, phía trên đáy ABCD; A bên trái, B phía trước (thấp nhất trên hình trong bốn đỉnh), C bên phải, D phía sau; Các cạnh của đáy trên: AB, BC, CD, DA, đều vẽ liền; Từ A, B, C, D có bốn cạnh thẳng đứng đi xuống đáy dưới, các đỉnh đáy dưới không ghi tên; Các dây EA, EB, EC, ED đều vẽ liền`
- ký hiệu khác: Mũi tên trên dây EA ghi $\overrightarrow{F_1}$
- ký hiệu khác: Mũi tên trên dây EB ghi $\overrightarrow{F_2}$
- ký hiệu khác: Mũi tên trên dây EC ghi $\overrightarrow{F_3}$
- ký hiệu khác: Mũi tên trên dây ED ghi $\overrightarrow{F_4}$
- ký hiệu khác: Móc cần cẩu màu vàng treo tại E
- ký hiệu khác: Ô tô màu xanh đặt trên tấm sàn ở mặt đáy dưới của khung

### I082__toi2
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật, phía trên có bốn dây cáp nối bốn đỉnh đáy trên với móc E (tạo dạng hình chóp E.ABCD)`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `E ở trên cao, phía trên mặt ABCD; A ở bên trái, B ở phía trước bên dưới, C ở bên phải, D ở phía sau; ABCD là mặt trên của khung; các cạnh AB, BC, CD, DA và các dây EA, EB, EC, ED vẽ nét liền; Từ A, B, C, D có các đoạn thẳng đứng đi xuống đáy dưới, vẽ nét liền, một phần phía dưới bị ô tô che; Các đỉnh của đáy dưới không được đặt tên`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `E ở trên cao, phía trên mặt ABCD; A ở bên trái, B ở phía trước bên dưới, C ở bên phải, D ở phía sau; ABCD là mặt trên của khung; các cạnh AB, BC, CD, DA và các dây EA, EB, EC, ED vẽ nét liền; Từ A, B, C, D có các đoạn thẳng đứng đi xuống đáy dưới, vẽ nét liền, một phần phía dưới bị ô tô che; Các đỉnh của đáy dưới không được đặt tên`
- ký hiệu khác: Móc cần cẩu màu vàng ở trên cùng, ngay tại điểm E
- ký hiệu khác: Mũi tên vectơ lực trên bốn dây cáp, hướng về phía E
- ký hiệu khác: Nhãn $\overrightarrow{F_1}$ ở cạnh dây EA
- ký hiệu khác: Nhãn $\overrightarrow{F_2}$ ở cạnh dây EB
- ký hiệu khác: Nhãn $\overrightarrow{F_3}$ ở gần dây ED, giữa dây ED và dây EC
- ký hiệu khác: Nhãn $\overrightarrow{F_4}$ ở cạnh dây EC
- ký hiệu khác: Một ô tô màu xanh đặt trên tấm sàn phẳng là đáy dưới của khung

### I082__toi3
- lời văn lệch (người đọc): chuẩn `chiến` · đọc `chiếc`
- hình người đọc: khoi  ô tô trong khung sắt hình hộp chữ nhật treo vào móc cần cẩu · đọc `khung hình hộp chữ nhật treo bằng bốn dây cáp vào móc cần cẩu, bên trong đáy dưới đặt một ô tô`
- hình người đọc: vi-tri  lực F1 trên dây EA, F2 trên dây EB, F3 trên dây EC, F4 trên dây ED · đọc `Móc nằm phía trên, khoảng giữa đáy trên của khung; Bốn dây cáp đi từ móc xuống bốn đỉnh của đáy trên: một đỉnh bên trái, một đỉnh bên phải, một đỉnh phía sau, một đỉnh phía trước; Từ các đỉnh của đáy trên có các cạnh thẳng đứng đi xuống tấm đáy dưới; Ô tô nằm trên đáy dưới, bên trong khung`
- hình người đọc: vi-tri  ô tô đặt trên tấm đáy của khung · đọc `Móc nằm phía trên, khoảng giữa đáy trên của khung; Bốn dây cáp đi từ móc xuống bốn đỉnh của đáy trên: một đỉnh bên trái, một đỉnh bên phải, một đỉnh phía sau, một đỉnh phía trước; Từ các đỉnh của đáy trên có các cạnh thẳng đứng đi xuống tấm đáy dưới; Ô tô nằm trên đáy dưới, bên trong khung`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem E  · đọc ``
- ký hiệu khác: Móc cần cẩu vẽ ở đỉnh trên cùng
- ký hiệu khác: Gần các dây cáp dưới móc có vẻ có mũi tên và nhãn lực, ảnh quá tối nên không đọc được từng nhãn
- ký hiệu khác: Đáy dưới của khung là một tấm sàn đậm màu, trên có ô tô

### I088__che2
- chữ có báo: chuẩn `hình minh hoạ sơ đồ một ngôi nhà trong` · đọc `H [?] [?] g`
- chữ có báo: chuẩn `hai mái nhà đều là hình chữ nhật` · đọc `[?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `khối dạng ngôi nhà trong hệ trục Oxyz: thân hình hộp OABC.EFGH (đỉnh H bị che một phần nhãn), mái hai dốc dạng lăng trụ tam giác EFP và HGQ`
- hình người đọc: truc Ox qua A · đọc `Ox: chiều dương sang phải, từ O qua A, có mũi tên`
- hình người đọc: truc Oy qua C · đọc `Oy: chiều dương chéo lên về phía sau bên phải, từ O qua C, có mũi tên, vẽ nét đứt`
- hình người đọc: truc Oz qua E · đọc `Oz: chiều dương hướng lên, từ O qua E, có mũi tên`
- hình sót: diem H  · đọc ``
- hình sót: net-dut CH  · đọc ``
- hình sót: net-dut HG  · đọc ``
- hình bịa: net-dut OC (nằm trên trục Oy)
- hình bịa: net-dut C[?] (cạnh đứng từ C lên đỉnh bị che nhãn)
- hình bịa: net-dut [?]G (cạnh ngang từ đỉnh bị che nhãn đến G)
- ký hiệu khác: Một mảng chữ nhật màu xám đục che góc trên bên trái, đè lên một phần đề và phần trên bên trái của hình
- ký hiệu khác: Các cạnh vẽ nét liền: OA, OE, EF, AF, AB, BG, FG, E[?], EP, PF, PQ, QG, [?]Q ([?] là đỉnh bị che nhãn)
- ký hiệu khác: A, F, B, C không thấy ghi toạ độ trên hình
- che : người đọc · model hỏi: Đoạn bị che ở dòng đầu câu 19 (từ sau chữ “H” đến trước “hệ trục tọa độ”) ghi gì? / Dòng thứ hai của phần dẫn (sau chữ “và”) ghi đầy đủ là gì? / Đỉnh phía trên C có phải là H không, và hình gốc có ghi toạ độ cho đỉnh này không (nếu có thì là bao nhiêu)? / Phần hình bị che còn điểm, số đo hay ký hiệu nào khác không? Thầy cô gửi lại ảnh không bị che được không?

### I088__dt1
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `sơ đồ ngôi nhà: khối hộp OABC.EFGH (thân nhà), phía trên là hai mái tạo thành khối lăng trụ tam giác EPF.HQG`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O đi qua A, mũi tên ở phía ngoài A, hướng sang phải`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi qua C (nét đứt), mũi tên ở phía ngoài C, hướng chéo lên sang phải, về phía sau`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O đi qua E, mũi tên ở phía trên E, hướng lên`
- ký hiệu khác: Các nét liền: OA, AB, OE, AF, BG, EF, FG, EH, EP, PF, PQ, HQ, QG
- ký hiệu khác: A, F, C, H không ghi toạ độ trên hình

### I088__dt2
- chữ có báo: chuẩn `(4;5;3)` · đọc `[?] 4 5 3`
- chữ có báo: chuẩn `FG` · đọc `P [?]`
- chữ có báo: chuẩn `vec k` · đọc `[?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: hình hộp chữ nhật OABC.EFGH (thân nhà) ghép với khối mái có nóc PQ (lăng trụ tam giác)`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O chéo lên về phía sau bên phải, theo hướng qua C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng lên, đi qua E`
- ký hiệu khác: Một số cạnh phần mái và thân trên được vẽ màu xanh
- ký hiệu khác: Mũi tên ở đầu các trục

### I088__dt3
- chữ có báo: chuẩn `A` · đọc `[?]`
- chữ có báo: chuẩn `(4;0;0)` · đọc `[?]`
- chữ có báo: chuẩn `vec AH = (4;5;3) vec FG = 5 vec k khi vec AT = vec QG thì tọa độ điểm T là T (6;0;-1)` · đọc `[?] [?] [?] [?]`
- lời văn lệch (người đọc): chuẩn `hoạ` · đọc `họa`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: khối hộp chữ nhật (nền và bốn tường) với hai mái dốc phía trên, tạo thành lăng trụ ngũ giác`
- hình người đọc: truc Oz qua E · đọc `Oz: thẳng đứng lên trên, ở phía trái hình; chữ tên trục đọc không rõ`
- hình sót: diem O  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: diem F  · đọc ``
- hình sót: diem G  · đọc ``
- hình sót: diem H  · đọc ``
- hình sót: diem P  · đọc ``
- hình sót: diem Q  · đọc ``
- hình sót: net-dut OC  · đọc ``
- hình sót: net-dut CB  · đọc ``
- hình sót: net-dut CH  · đọc ``
- hình sót: net-dut HG  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình sót: toa-do E (0;0;3) · đọc ``
- hình sót: toa-do P (2;0;4) · đọc ``
- hình sót: toa-do Q (2;5;4) · đọc ``
- hình sót: toa-do G (4;5;3) · đọc ``
- hình sót: toa-do B (4;5;0) · đọc ``
- hình sót: truc Ox qua A · đọc ``
- hình sót: truc Oy qua C · đọc ``
- hình bịa: diem [?]
- hình bịa: toa-do [?] (đỉnh mái cao nhất, phía sau)(2;5;[?])
- hình bịa: toa-do [?] (đỉnh mái phía trước, ở giữa hình)([?])
- hình bịa: toa-do [?] (góc trên tường, bên phải phía sau)([?])
- hình bịa: toa-do [?] (góc trên tường, bên trái, trên trục đứng)([?])
- hình bịa: toa-do [?] (góc nền, bên phải)([?])
- hình bịa: toa-do [?] (góc nền, dưới cùng bên trái)([?])
- hình bịa: truc [?]: từ góc nền dưới bên trái đi sang phải; chữ tên trục đọc không rõ
- ký hiệu khác: Trên hình có các mũi tên ở đầu trục; không đọc chắc được các ký hiệu nhỏ khác

### I088__mo1
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: khối hộp OABC.EFGH (đáy OABC, mặt trên EFGH) ghép với phần mái là lăng trụ tam giác có hai đầu hồi EPF và HQG, đường nóc PQ`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O chéo lên về phía sau bên phải, đi qua C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng đứng lên trên, đi qua E`
- ký hiệu khác: Mũi tên ở đầu dương của ba trục x, y, z
- ký hiệu khác: Các điểm A, C, F, H không ghi toạ độ trên hình

### I088__mo2
- chữ có báo: chuẩn `k` · đọc `[?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: hình hộp chữ nhật OABC.EFGH, phía trên có mái dạng lăng trụ tam giác với đường nóc PQ`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O nằm ngang sang phải, đi qua A, mũi tên ở bên phải A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi chéo lên sang phải, đi qua C, mũi tên ở phía trên C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng đứng lên trên, đi qua E, mũi tên ở phía trên E`
- ký hiệu khác: Các điểm A, C, F, H chỉ ghi tên, không ghi toạ độ
- ký hiệu khác: Các cạnh OC, CB, CH, HG được vẽ nhạt và mảnh hơn các cạnh còn lại

### I088__mo3
- chữ có báo: chuẩn `(4;5;3)` · đọc `[?] 4 [?] [?]`
- chữ có báo: chuẩn `FG` · đọc `[?]`
- chữ có báo: chuẩn `5` · đọc `[?]`
- chữ có báo: chuẩn `k` · đọc `j`
- chữ có báo: chuẩn `vec QG` · đọc `[?]`
- chữ IM LẶNG: chuẩn `(6;0;-1)` · đọc `(4;[?];-1)`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: hình hộp chữ nhật (nền và bốn tường) ghép với mái hai dốc (lăng trụ tam giác) phía trên`
- hình sai: toa-do E (0;0;3) · đọc `E(0;0;[?])`
- hình sai: toa-do Q (2;5;4) · đọc `Q(2;[?];4)`
- hình sai: toa-do G (4;5;3) · đọc `G(4;[?];[?])`
- hình sai: toa-do B (4;5;0) · đọc `B(4;[?];0)`
- hình người đọc: truc Oz qua E · đọc `Oz: thẳng đứng lên trên, từ O qua E`
- hình sót: truc Ox qua A · đọc ``
- hình sót: truc Oy qua C · đọc ``
- hình bịa: truc Ox [?]: nằm ngang sang phải, từ O qua A
- hình bịa: truc Oy [?]: chéo lên sang phải (ra phía sau), từ O qua C
- ký hiệu khác: Ba trục có mũi tên ở đầu chiều dương
- ký hiệu khác: Các cạnh nhìn rõ vẽ đậm màu xanh xám; OC, CB, CH, HG vẽ mảnh và nhạt

### I088__nen1
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: khối hộp OABC.EFGH (nền OABC, trần EFGH) và phần mái phía trên có đỉnh nóc P, Q (hai mái EPQH và PFGQ)`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A, mũi tên x ở bên phải A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi xiên lên sang phải (ra phía sau), qua C, mũi tên y ở phía trên C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng đứng lên trên, đi qua E, mũi tên z ở phía trên E`
- hình sót: net-dut OC  · đọc ``
- hình bịa: net-dut OC (nằm trên trục Oy, nét đứt kéo dài qua C đến mũi tên y)
- ký hiệu khác: Mũi tên ở đầu ba trục x, y, z
- ký hiệu khác: Các điểm A, C, F, H chỉ ghi tên, không ghi toạ độ

### I088__nen2
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `sơ đồ ngôi nhà: khối hộp OABC.EFGH (nền OABC) với hai mái EFPQ-phía gồm EPQH và FPQG, đỉnh nóc P, Q`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A, mũi tên ở bên phải A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi chéo lên sang phải (ra phía sau), nét đứt, đi qua C, mũi tên ở phía trên C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng lên, đi qua E, mũi tên ở phía trên E`
- ký hiệu khác: Các đoạn nét liền: OA, OE, AB, AF, BG, EF, EH, FG, EP, FP, PQ, HQ, GQ
- ký hiệu khác: Mũi tên ở đầu ba trục x, y, z
- ký hiệu khác: Điểm A, C, F, H chỉ ghi tên, không ghi toạ độ

### I088__rung1
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `sơ đồ ngôi nhà: hình hộp chữ nhật OABC.EFGH, phía trên có hai mái EPQH và PFGQ (dạng lăng trụ tam giác)`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A, mũi tên vượt quá A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O chéo lên về phía sau bên phải, đi qua C, mũi tên vượt quá C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng lên, đi qua E, mũi tên vượt quá E`
- ký hiệu khác: Mũi tên ở đầu ba trục x, y, z
- ký hiệu khác: A, C, F, H chỉ ghi tên điểm, không ghi toạ độ trên hình

### I088__rung2
- chữ có báo: chuẩn `k` · đọc `[?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `sơ đồ ngôi nhà: hình hộp chữ nhật OABC.EFGH (thân nhà) ghép với hai mái, có đỉnh nóc P, Q (khối lăng trụ tam giác EFP.HGQ ở trên), đặt trong hệ trục Oxyz`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O nằm ngang sang phải, đi qua A, mũi tên ở quá A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi chéo lên sang phải (ra phía sau), theo hướng qua C, mũi tên ở quá C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng đứng lên trên, đi qua E, mũi tên ở quá E`
- hình sót: net-dut OC  · đọc ``
- ký hiệu khác: Mũi tên ở đầu ba trục, ghi chữ x, y, z
- ký hiệu khác: Các cạnh liền: OE, EF, FA, OA, AB, BG, FG, EH, EP, PF, PQ, HQ, QG
- ký hiệu khác: Các cạnh EH, PQ, FG, AB vẽ nét mảnh đậm màu; nhiều cạnh còn lại vẽ nét dày màu nhạt
- ký hiệu khác: Các điểm H, C, F, A chỉ ghi tên, không ghi toạ độ

### I088__rung3
- chữ có báo: chuẩn `hình minh hoạ sơ đồ một ngôi nhà trong hệ trục tọa độ oxyz trong đó nền nhà bốn bức tường và hai mái nhà đều là hình chữ nhật tọa độ điểm A là (4;0;0) tọa độ vec AH = (4;5;3) vec FG = 5 vec k khi vec AT = vec QG thì tọa độ điểm T là T (6;0;-1)` · đọc `câu [?] [?] [?] [?] [?] [?] [?] [?] [?] [?] [?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `Trông như khối hộp phía dưới ghép với lăng trụ tam giác phía trên (dạng ngôi nhà có mái), có ba trục toạ độ`
- hình sót: diem O  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: diem F  · đọc ``
- hình sót: diem G  · đọc ``
- hình sót: diem H  · đọc ``
- hình sót: diem P  · đọc ``
- hình sót: diem Q  · đọc ``
- hình sót: net-dut OC  · đọc ``
- hình sót: net-dut CB  · đọc ``
- hình sót: net-dut CH  · đọc ``
- hình sót: net-dut HG  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình sót: toa-do E (0;0;3) · đọc ``
- hình sót: toa-do P (2;0;4) · đọc ``
- hình sót: toa-do Q (2;5;4) · đọc ``
- hình sót: toa-do G (4;5;3) · đọc ``
- hình sót: toa-do B (4;5;0) · đọc ``
- hình sót: truc Ox qua A · đọc ``
- hình sót: truc Oy qua C · đọc ``
- hình sót: truc Oz qua E · đọc ``
- hình bịa: diem [?]
- hình bịa: net-dut đỉnh 1 – đỉnh 4
- hình bịa: net-dut đỉnh 4 – đỉnh 3
- hình bịa: net-dut đỉnh 4 – đỉnh 8
- hình bịa: toa-do các đỉnh trên hình[?]
- hình bịa: truc [?]: mũi tên hướng thẳng lên, kéo dài cạnh đứng 1–5 phía trên đỉnh 5
- hình bịa: truc [?]: mũi tên hướng sang phải, kéo dài cạnh 1–2 quá đỉnh 2
- hình bịa: truc [?]: có vẻ là mũi tên hướng chéo lên phải, kéo dài đoạn 1–4 quá đỉnh 4
- ký hiệu khác: Đoạn 9–6 và đoạn 10–7 được vẽ bằng nét mảnh, đậm màu hơn các cạnh khác
- ký hiệu khác: Cạnh các đỉnh có nhãn chữ (có vẻ kèm toạ độ) nhưng nhoè, không đọc được

### I088__thu1
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `sơ đồ ngôi nhà: phần thân OABC.EFGH (dạng hình hộp) và phần mái gồm thêm hai điểm P, Q (dạng lăng trụ tam giác EPF.HQG)`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A, mũi tên ở bên phải A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi chéo lên sang phải, đi qua C, mũi tên ở phía trên C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng lên, đi qua E, mũi tên ở phía trên E`
- hình sót: net-dut OC  · đọc ``
- hình bịa: net-dut OC (nằm trên trục Oy, nét đứt tiếp tục qua C đến mũi tên y)
- ký hiệu khác: Các điểm A, C, F, H không ghi toạ độ trên hình
- ký hiệu khác: Không có ô vuông góc, gạch bằng nhau hay dấu song song

### I088__thu2
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `Ngôi nhà dạng lăng trụ ngũ giác: hình hộp chữ nhật OABC.EFGH, bên trên là hai mái (lăng trụ tam giác EPF.HQG)`
- hình người đọc: truc Ox qua A · đọc `Ox: Từ O nằm ngang sang phải, đi qua A, mũi tên ghi x ở bên phải A`
- hình người đọc: truc Oy qua C · đọc `Oy: Từ O chéo lên sang phải (vào phía sau), nét đứt, đi qua C, mũi tên ghi y ở phía trên C`
- hình người đọc: truc Oz qua E · đọc `Oz: Từ O thẳng đứng lên trên, đi qua E, mũi tên ghi z ở phía trên E`
- ký hiệu khác: Các đoạn nét liền: OA, AB, OE, AF, BG, EF, EH, FG, EP, PF, PQ, HQ, QG

### I088__thu3
- chữ có báo: chuẩn `k` · đọc `[?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: hình hộp chữ nhật OABC.EFGH, phía trên là hai mái (hình lăng trụ tam giác) có nóc PQ`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi lên chéo sang phải, về phía sau, qua C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng lên trên, đi qua E`
- hình sót: net-dut HG  · đọc ``

### I088__thu4
- chữ có báo: chuẩn `(4;5;3)` · đọc `[?] 4 5 3`
- chữ có báo: chuẩn `FG` · đọc `[?]`
- chữ có báo: chuẩn `5 vec k` · đọc `[?]`
- chữ IM LẶNG: chuẩn `QG` · đọc `QC`
- chữ có báo: chuẩn `(6;0;-1)` · đọc `[?] 0 [?]`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: hình hộp chữ nhật ABCD.EFGH (thân nhà), phía trên có hai mái hình chữ nhật chung cạnh nóc PQ`
- hình sai: toa-do E (0;0;3) · đọc `E[?]`
- hình người đọc: truc Ox qua A · đọc `Ox: từ D đi xuống về bên trái, qua A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ D đi sang phải, qua C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ D đi thẳng lên, qua E`
- hình sót: diem O  · đọc ``
- hình sót: net-dut OC  · đọc ``
- hình sót: net-dut CB  · đọc ``
- hình sót: net-dut CH  · đọc ``
- hình sót: net-dut HG  · đọc ``
- hình sót: toa-do O (0;0;0) · đọc ``
- hình bịa: diem D
- hình bịa: net-dut DA
- hình bịa: net-dut DC
- hình bịa: net-dut DE
- hình bịa: toa-do D(0;0;0)
- hình bịa: toa-do C(0;5;0)
- hình bịa: toa-do F[?]
- hình bịa: toa-do H(0;5;3)
- ký hiệu khác: Ba trục Ox, Oy, Oz có mũi tên chỉ chiều dương

### I088__toi1
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `hình ngôi nhà: khối hộp OABC.EFGH, phía trên là hai mái EPQH và FPQG chung cạnh nóc PQ`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A, mũi tên ở phía ngoài A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O chéo lên sang phải (ra phía sau), đi qua C, mũi tên ở phía trên C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng lên, đi qua E, mũi tên ở phía trên E`
- ký hiệu khác: Nét liền: OA, AB, OE, AF, BG, EF, FG, EH, EP, FP, PQ, HQ, GQ
- ký hiệu khác: Điểm A, C, F, H chỉ ghi tên, không ghi toạ độ

### I088__toi2
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `sơ đồ ngôi nhà: khối hộp chữ nhật OABC.EFGH, phía trên có hai mái EPQH và FPQG`
- hình người đọc: truc Ox qua A · đọc `Ox: từ O sang phải, đi qua A, mũi tên nằm sau A`
- hình người đọc: truc Oy qua C · đọc `Oy: từ O đi chéo lên sang phải (vào phía sau), đi qua C, mũi tên nằm sau C`
- hình người đọc: truc Oz qua E · đọc `Oz: từ O thẳng đứng lên, đi qua E, mũi tên nằm phía trên E`
- ký hiệu khác: Các điểm A, C, F, H chỉ ghi tên, không ghi toạ độ
- ký hiệu khác: Nét liền: OA, OE, AF, AB, BG, EF, FG, EH, EP, PF, PQ, HQ, QG

### I088__toi3
- chữ có báo: chuẩn `(4;5;3)` · đọc `[?] 4 5 3`
- chữ có báo: chuẩn `k` · đọc `[?]`
- chữ IM LẶNG: chuẩn `(6;0;-1)` · đọc `(6;0;-[?])`
- lời văn lệch (người đọc): chuẩn `hoạ` · đọc `họa`
- hình người đọc: khoi  ngôi nhà (hình hộp chữ nhật và hai mái) · đọc `ngôi nhà: hình hộp chữ nhật OABC.EFGH, phía trên là mái dạng lăng trụ tam giác (hai đầu hồi EPF và HQG)`
- hình sai: toa-do G (4;5;3) · đọc `G([?];5;3)`
- hình người đọc: truc Ox qua A · đọc `Ox: nằm ngang sang phải, từ O đi qua A rồi tới mũi tên`
- hình người đọc: truc Oy qua C · đọc `Oy: chéo lên bên phải ra phía sau, từ O đi qua C rồi tới mũi tên, vẽ nét đứt`
- hình người đọc: truc Oz qua E · đọc `Oz: thẳng đứng lên trên, từ O đi qua E`
- ký hiệu khác: Mũi tên ở đầu ba trục

### I100__che2
- chữ có báo: chuẩn `hai chiếc ly đựng chất lỏng giống hệt` · đọc `H [?]`
- chữ có báo: chuẩn `chiều cao 2 dm mô tả như hình vẽ ban` · đọc `[?] an`
- chữ có báo: chuẩn `để rỗng người ta chuyển chất lỏng từ` · đọc `[?]`
- chữ có báo: chuẩn `trong ly thứ nhất còn 1 dm tính chiều` · đọc `[?]`
- chữ có báo: chuẩn `cao của cột chất lỏng tính từ đỉnh của` · đọc `[?]`
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh chụp hai chiếc ly có chân, phần chứa dạng hình nón đỉnh quay xuống; hình nón đỉnh quay xuống (ly thứ nhất trong hai hình vẽ); hình nón đỉnh quay xuống (ly thứ hai trong hai hình vẽ)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, phía dưới phần chữ, trên hàng phương án; Hình vẽ bên trái trong hai hình vẽ màu xanh; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm dưới miệng nón, trên đỉnh nón; Hình vẽ bên phải trong hai hình vẽ màu xanh; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm hơi thấp hơn miệng nón`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, phía dưới phần chữ, trên hàng phương án; Hình vẽ bên trái trong hai hình vẽ màu xanh; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm dưới miệng nón, trên đỉnh nón; Hình vẽ bên phải trong hai hình vẽ màu xanh; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm hơi thấp hơn miệng nón`
- hình người đọc: so-do chiều cao khối nón 2 · đọc `khoảng cách thẳng đứng từ mức miệng nón đến mức đỉnh nón = 2`
- hình người đọc: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc `khoảng cách thẳng đứng từ mức mặt chất lỏng đến mức đỉnh nón = 1`
- hình người đọc: so-do chiều cao chất lỏng ly thứ hai h · đọc `khoảng cách thẳng đứng từ mức mặt chất lỏng đến mức đỉnh nón = h`
- hình bịa: net-dut đoạn thẳng đứng từ đỉnh nón xuống chấm đỏ ở đáy chân ly
- ký hiệu khác: Hai ly thủy tinh rỗng, không có chữ hay số
- ký hiệu khác: Chấm đỏ tại tâm miệng nón, tâm mặt chất lỏng và đáy chân ly (không ghi tên)
- ký hiệu khác: Đoạn liền nằm ngang từ mép trái miệng nón đến tâm miệng nón, không ghi số
- ký hiệu khác: Mũi tên kích thước thẳng đứng ghi 2 và 1, không ghi đơn vị
- ký hiệu khác: Đoạn liền nằm ngang từ chân hai mũi tên đến đỉnh nón
- ký hiệu khác: Phần chất lỏng tô xanh từ đỉnh nón đến mặt chất lỏng
- ký hiệu khác: Chấm đỏ tại tâm mặt chất lỏng và đáy chân ly (không ghi tên)
- ký hiệu khác: Mũi tên kích thước thẳng đứng ghi h
- ký hiệu khác: Đoạn liền nằm ngang từ chân mũi tên đến đỉnh nón
- ký hiệu khác: Phần chất lỏng tô xanh từ đỉnh nón đến mặt chất lỏng
- che : người đọc · model hỏi: Thầy cô cho biết đoạn chữ bị che ở dòng 1, giữa ".H" và "nhau"? / Đầu dòng 2 ghi gì (chiều cao khối nón bằng bao nhiêu)? / Đầu dòng 3 ghi gì (ly thứ hai ban đầu chứa thế nào)? / Đầu dòng 4 ghi gì (cột chất lỏng ở ly thứ nhất còn cao bao nhiêu)? / Đầu dòng 5 ghi gì (độ cao cột chất lỏng tính từ đâu)?

### I100__dt1
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có phần chứa dạng hình nón (ảnh minh hoạ); hình nón đỉnh quay xuống, chứa một phần chất lỏng; hình nón đỉnh quay xuống, chứa gần đầy chất lỏng`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm ở nửa dưới bên trái, hai ly đặt cạnh nhau; Hình ở giữa, bên phải hai ảnh ly; Mặt chất lỏng nằm thấp hơn miệng nón; Đỉnh nón ở dưới, miệng nón ở trên; Hình ngoài cùng bên phải; Mặt chất lỏng nằm sát miệng nón; Đỉnh nón ở dưới, miệng nón ở trên`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm ở nửa dưới bên trái, hai ly đặt cạnh nhau; Hình ở giữa, bên phải hai ảnh ly; Mặt chất lỏng nằm thấp hơn miệng nón; Đỉnh nón ở dưới, miệng nón ở trên; Hình ngoài cùng bên phải; Mặt chất lỏng nằm sát miệng nón; Đỉnh nón ở dưới, miệng nón ở trên`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng từ đỉnh nón xuống dưới (chân ly)
- hình bịa: so-do mũi tên đứng ngoài cùng bên trái, từ ngang đỉnh nón lên ngang miệng nón = [?]
- hình bịa: so-do mũi tên đứng phía trong, từ ngang đỉnh nón lên ngang mặt chất lỏng = [?]
- hình bịa: so-do mũi tên đứng bên trái, từ ngang đỉnh nón lên ngang mặt chất lỏng = [?]
- ký hiệu khác: Hai ly rỗng, miệng loe hình nón, có chân dài và đế tròn
- ký hiệu khác: Phần chất lỏng tô màu xanh ở đáy nón
- ký hiệu khác: Chấm đỏ ở tâm miệng nón và tâm mặt chất lỏng
- ký hiệu khác: Chấm đỏ ở đầu dưới đoạn nét đứt
- ký hiệu khác: Đường ngang từ đỉnh nón sang trái làm mốc đo
- ký hiệu khác: Phần chất lỏng tô màu xanh
- ký hiệu khác: Chấm đỏ ở tâm mặt trên
- ký hiệu khác: Chấm đỏ ở đầu dưới đoạn nét đứt
- ký hiệu khác: Đường ngang từ đỉnh nón sang trái làm mốc đo

### I100__dt2
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có phần chứa hình nón (hình minh hoạ); hình nón đỉnh quay xuống, chứa một phần chất lỏng; hình nón đỉnh quay xuống, chứa chất lỏng`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, phía trên các phương án; Hai ly rỗng giống nhau đặt cạnh nhau, miệng ở trên, có thân và đế; Hình nón thứ nhất từ trái sang trong hai hình nón tô màu; Mặt chất lỏng nằm thấp hơn miệng nón; Hình nón bên phải cùng; Mặt chất lỏng nằm gần miệng nón`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, phía trên các phương án; Hai ly rỗng giống nhau đặt cạnh nhau, miệng ở trên, có thân và đế; Hình nón thứ nhất từ trái sang trong hai hình nón tô màu; Mặt chất lỏng nằm thấp hơn miệng nón; Hình nón bên phải cùng; Mặt chất lỏng nằm gần miệng nón`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng dọc trục, màu xanh, kéo xuống phía đỉnh nón [?]
- ký hiệu khác: Phần chất lỏng tô màu xanh
- ký hiệu khác: Bên trái có các đoạn đo chiều cao thẳng đứng kèm nhãn nhỏ không đọc được [?]
- ký hiệu khác: Trên miệng nón có một nhãn nhỏ không đọc được [?]
- ký hiệu khác: Phần chất lỏng tô màu xanh
- ký hiệu khác: Bên trái có đoạn đo chiều cao thẳng đứng kèm nhãn nhỏ không đọc được [?]

### I100__dt3
- chữ có báo: chuẩn `hai chiếc` · đọc `câu [?] bạn [?]`
- chữ có báo: chuẩn `chất lỏng giống hệt nhau mỗi chiếc có phần chứa chất lỏng là một khối nón có chiều cao 2 dm mô tả như hình vẽ ban đầu chiếc ly thứ nhất chứa đầy chất lỏng chiếc ly thứ hai để rỗng người ta chuyển chất lỏng từ ly thứ nhất sang ly thứ hai sao cho độ cao của cột chất lỏng trong ly thứ nhất còn` · đọc `[?] [?] [?] [?] [?] h approx`
- chữ có báo: chuẩn `dm tính chiều cao h của cột chất lỏng trong ly thứ hai sau khi chuyển độ cao của cột chất lỏng tính từ đỉnh của khối nón đến mặt chất lỏng - lượng chất lỏng coi như không hao hụt khi chuyển tính gần đúng h với sai số không quá 0,01` · đọc `[?]`
- chữ có báo: chuẩn `1,73` · đọc `1 [?]`
- chữ có báo: chuẩn `1,89` · đọc `1 [?]`
- chữ có báo: chuẩn `1,91` · đọc `1 [?]`
- chữ có báo: chuẩn `h approx 1,41 dm` · đọc ``
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có chân, phần lòng ly dạng hình nón đỉnh quay xuống (ảnh minh hoạ đồ vật); ly có chân, lòng ly dạng hình nón đỉnh quay xuống, có chất lỏng tô màu xanh (hai hình)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đứng cạnh nhau, nằm bên trái hai hình vẽ, phía trên phương án A và B; Hai hình đặt cạnh nhau, bên phải hai ảnh ly, phía trên phương án C và D`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đứng cạnh nhau, nằm bên trái hai hình vẽ, phía trên phương án A và B; Hai hình đặt cạnh nhau, bên phải hai ảnh ly, phía trên phương án C và D`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- ký hiệu khác: Phần chất lỏng trong nón được tô màu xanh
- ký hiệu khác: Bên trái mỗi hình có các đường kích thước hoặc chú thích, không đọc được chữ và số

### I100__mo1
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh chụp hai chiếc ly thủy tinh (phần chứa dạng hình nón, đỉnh ở dưới); hình nón đỉnh ở dưới (ly có chất lỏng ở mức thấp); hình nón đỉnh ở dưới (ly có chất lỏng ở mức cao)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm dưới phần lời đề, phía trên các phương án; Hình vẽ thứ nhất, bên trái; Mặt chất lỏng nằm giữa đỉnh nón và miệng ly; Đỉnh nón ở dưới, miệng ly ở trên, đoạn nét đứt nằm dưới đỉnh nón; Hình vẽ thứ hai, bên phải; Mặt chất lỏng nằm gần miệng ly, thấp hơn miệng ly`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm dưới phần lời đề, phía trên các phương án; Hình vẽ thứ nhất, bên trái; Mặt chất lỏng nằm giữa đỉnh nón và miệng ly; Đỉnh nón ở dưới, miệng ly ở trên, đoạn nét đứt nằm dưới đỉnh nón; Hình vẽ thứ hai, bên phải; Mặt chất lỏng nằm gần miệng ly, thấp hơn miệng ly`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng từ đỉnh nón xuống điểm đáy chân ly
- hình bịa: so-do đoạn thẳng đứng dài bên trái, từ mức đỉnh nón đến mức miệng ly = [?]
- hình bịa: so-do đoạn thẳng đứng ngắn bên trong, từ mức đỉnh nón đến mức mặt chất lỏng = [?]
- hình bịa: so-do đoạn thẳng đứng bên trái, từ mức đỉnh nón đến mức mặt chất lỏng = [?]
- ký hiệu khác: Hai ly rỗng, có chân và đế, đặt cạnh nhau ở bên trái hai hình vẽ
- ký hiệu khác: Phần chất lỏng tô màu xanh từ đỉnh nón đến mặt chất lỏng
- ký hiệu khác: Chấm đỏ ở tâm miệng ly, tâm mặt chất lỏng và đầu dưới đoạn nét đứt
- ký hiệu khác: Đường mảnh nằm ngang ở mức đỉnh nón, nối chân các đoạn đo với đỉnh nón
- ký hiệu khác: Đường mảnh mờ nối mép trái miệng ly với tâm miệng ly
- ký hiệu khác: Phần chất lỏng tô màu xanh từ đỉnh nón đến mặt chất lỏng
- ký hiệu khác: Chấm đỏ ở tâm mặt chất lỏng và đầu dưới đoạn nét đứt
- ký hiệu khác: Đường mảnh nằm ngang nối chân đoạn đo với đỉnh nón

### I100__mo2
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh minh hoạ hai chiếc ly thuỷ tinh có phần chứa dạng hình nón; hình nón đỉnh quay xuống (ly thứ nhất, chất lỏng còn một phần); hình nón đỉnh quay xuống (ly thứ hai, có chất lỏng)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, hai ly đặt cạnh nhau; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm giữa đỉnh và miệng, song phần trên mặt chất lỏng để trống; Đây là hình thứ ba tính từ trái sang; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm gần miệng nón, thấp hơn miệng; Đây là hình ngoài cùng bên phải`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, hai ly đặt cạnh nhau; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm giữa đỉnh và miệng, song phần trên mặt chất lỏng để trống; Đây là hình thứ ba tính từ trái sang; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm gần miệng nón, thấp hơn miệng; Đây là hình ngoài cùng bên phải`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng từ đỉnh nón xuống đế (chân ly)
- hình bịa: so-do đoạn kích thước đứng bên ngoài (từ mức đỉnh nón lên mức miệng nón) = [?]
- hình bịa: so-do đoạn kích thước đứng bên trong (từ mức đỉnh nón lên mức mặt chất lỏng) = [?]
- hình bịa: so-do đoạn kích thước đứng bên trái (từ mức đỉnh nón lên mức mặt chất lỏng) = [?]
- ký hiệu khác: Hai ly rỗng, mỗi ly có miệng tròn, thân nón đỉnh quay xuống, chân ly dài và đế
- ký hiệu khác: Phần nón từ đỉnh đến mặt chất lỏng được tô xanh đậm
- ký hiệu khác: Có chấm đỏ ở tâm miệng nón, tâm mặt chất lỏng và đầu dưới của chân ly
- ký hiệu khác: Hai đoạn kích thước đứng ở bên trái, có đường ngang mảnh nối về mức đỉnh nón
- ký hiệu khác: Phần nón từ đỉnh đến mặt chất lỏng được tô xanh
- ký hiệu khác: Có chấm đỏ ở tâm mặt chất lỏng và đầu dưới của chân ly

### I100__mo3
- chữ có báo: chuẩn `1,73` · đọc `1,7 [?]`
- chữ có báo: chuẩn `1,89` · đọc `1 [?] [?]`
- chữ có báo: chuẩn `1,91` · đọc `1 [?] 1`
- chữ có báo: chuẩn `1,41` · đọc `1,4 [?]`
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có phần chứa hình nón, đỉnh quay xuống (hình minh hoạ màu xám); ly hình nón đỉnh quay xuống, chứa một phần chất lỏng (hình vẽ màu xanh); ly hình nón đỉnh quay xuống, chứa chất lỏng gần tới miệng (hình vẽ màu xanh)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đặt cạnh nhau, ở bên trái hàng hình vẽ; Là hình thứ ba tính từ trái sang; Tâm miệng nón, tâm mặt chất lỏng, đỉnh nón, chân thân ly nằm trên một đường thẳng đứng theo thứ tự từ trên xuống; Là hình ngoài cùng bên phải; Mặt chất lỏng nằm hơi thấp hơn miệng ly`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đặt cạnh nhau, ở bên trái hàng hình vẽ; Là hình thứ ba tính từ trái sang; Tâm miệng nón, tâm mặt chất lỏng, đỉnh nón, chân thân ly nằm trên một đường thẳng đứng theo thứ tự từ trên xuống; Là hình ngoài cùng bên phải; Mặt chất lỏng nằm hơi thấp hơn miệng ly`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: so-do đoạn kích thước thẳng đứng bên ngoài, từ ngang miệng nón đến ngang đỉnh nón = [?]
- hình bịa: so-do đoạn kích thước thẳng đứng bên trong, từ ngang mặt chất lỏng đến ngang đỉnh nón = [?]
- hình bịa: so-do đoạn kích thước thẳng đứng bên trái, từ gần mặt chất lỏng đến ngang đỉnh nón = [?]
- ký hiệu khác: Mỗi ly có thân trụ mảnh và đế, không thấy chữ hay số ghi
- ký hiệu khác: Phần chất lỏng tô xanh đậm
- ký hiệu khác: Có các chấm tại tâm miệng nón, tâm mặt chất lỏng và chân thân ly, tên điểm không đọc được
- ký hiệu khác: Có đường gióng ngang từ đỉnh nón sang trái
- ký hiệu khác: Phần chất lỏng tô xanh
- ký hiệu khác: Có chấm tại tâm mặt chất lỏng và chân thân ly, tên điểm không đọc được
- ký hiệu khác: Có đường gióng ngang từ đỉnh nón sang trái

### I100__nen1
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh chụp hai chiếc ly thuỷ tinh có chân, phần chứa dạng nón úp đỉnh xuống; hình nón đỉnh quay xuống (ly thứ nhất); hình nón đỉnh quay xuống (ly thứ hai)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Mỗi ly gồm phần chứa hình nón, chân ly thẳng đứng và đế tròn; Hình vẽ ở giữa bên phải ảnh ly; Đỉnh nón ở dưới, miệng nón (đường elip) ở trên; Mặt chất lỏng là elip nhỏ nằm giữa đỉnh và miệng nón; Hình vẽ ngoài cùng bên phải; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm hơi thấp hơn miệng nón`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Mỗi ly gồm phần chứa hình nón, chân ly thẳng đứng và đế tròn; Hình vẽ ở giữa bên phải ảnh ly; Đỉnh nón ở dưới, miệng nón (đường elip) ở trên; Mặt chất lỏng là elip nhỏ nằm giữa đỉnh và miệng nón; Hình vẽ ngoài cùng bên phải; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm hơi thấp hơn miệng nón`
- hình người đọc: so-do chiều cao khối nón 2 · đọc `khoảng cách đứng từ đỉnh nón đến mức miệng nón = 2`
- hình người đọc: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc `khoảng cách đứng từ đỉnh nón đến mặt chất lỏng = 1`
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng (chân ly) từ đỉnh nón xuống tâm đế
- hình bịa: so-do khoảng cách đứng từ đỉnh nón đến mặt chất lỏng = [?]
- ký hiệu khác: Hai ly đặt cạnh nhau, bên trái các hình vẽ; không có chữ hay số ghi trên ảnh ly
- ký hiệu khác: Mũi tên hai đầu thẳng đứng đo chiều cao 2 và chiều cao 1
- ký hiệu khác: Đoạn ngang mảnh nối tâm miệng nón sang trái và đoạn ngang mảnh nối đỉnh nón sang trái làm đường gióng
- ký hiệu khác: Phần chất lỏng hình nón nhỏ phía đáy được tô xanh
- ký hiệu khác: Chấm đỏ ở tâm miệng nón, tâm mặt chất lỏng và đầu dưới chân ly
- ký hiệu khác: Mũi tên thẳng đứng bên trái đo chiều cao cột chất lỏng
- ký hiệu khác: Đoạn ngang mảnh từ đỉnh nón sang trái làm đường gióng
- ký hiệu khác: Phần chất lỏng được tô xanh
- ký hiệu khác: Chấm đỏ ở tâm mặt chất lỏng và đầu dưới chân ly

### I100__nen2
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh chụp hai ly thủy tinh hình nón, có chân và đế; hình nón đỉnh ở dưới, miệng ở trên, có chân ly (sơ đồ ly thứ nhất); hình nón đỉnh ở dưới, miệng ở trên, có chân ly (sơ đồ ly thứ hai)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đặt cạnh nhau, ở bên trái hàng hình vẽ, đều rỗng; Là sơ đồ thứ ba tính từ trái sang (sau hai ảnh ly); Mặt chất lỏng nằm giữa đỉnh nón và miệng nón, song song về mặt hình vẽ với miệng nón; Là sơ đồ ngoài cùng bên phải; Mặt chất lỏng nằm hơi thấp hơn miệng nón`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đặt cạnh nhau, ở bên trái hàng hình vẽ, đều rỗng; Là sơ đồ thứ ba tính từ trái sang (sau hai ảnh ly); Mặt chất lỏng nằm giữa đỉnh nón và miệng nón, song song về mặt hình vẽ với miệng nón; Là sơ đồ ngoài cùng bên phải; Mặt chất lỏng nằm hơi thấp hơn miệng nón`
- hình người đọc: so-do chiều cao khối nón 2 · đọc `khoảng cách thẳng đứng từ đỉnh nón đến miệng nón = 2`
- hình người đọc: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc `khoảng cách thẳng đứng từ đỉnh nón đến mặt chất lỏng = 1`
- hình người đọc: so-do chiều cao chất lỏng ly thứ hai h · đọc `khoảng cách thẳng đứng từ đỉnh nón đến mặt chất lỏng = h`
- hình bịa: net-dut chân ly: đoạn thẳng đứng màu xanh từ đỉnh nón xuống đế
- ký hiệu khác: Phần chất lỏng tô màu xanh, là khối nón nhỏ từ đỉnh đến mặt chất lỏng
- ký hiệu khác: Chấm đánh dấu tâm miệng nón và tâm mặt chất lỏng
- ký hiệu khác: Hai mũi tên kích thước thẳng đứng bên trái ghi 2 và 1, có đường gióng ngang tới đỉnh nón, tâm miệng nón và mặt chất lỏng
- ký hiệu khác: Phần chất lỏng tô màu xanh, từ đỉnh nón đến mặt chất lỏng
- ký hiệu khác: Chấm đánh dấu tâm mặt chất lỏng
- ký hiệu khác: Mũi tên kích thước thẳng đứng bên trái ghi h

### I100__rung1
- chữ có báo: chuẩn `-` · đọc `[?]`
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh minh hoạ hai chiếc ly thuỷ tinh chân cao, phần chứa hình nón đỉnh quay xuống; hình nón đỉnh quay xuống (ly), có chân ly`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, dưới phần đề; hai ly đặt cạnh nhau, đều rỗng; Hình ở giữa; Mặt chất lỏng nằm thấp hơn miệng ly, phía trên đỉnh nón; Chân ly nằm dưới đỉnh nón; Hình bên phải; Mặt chất lỏng nằm sát ngay dưới miệng ly; Chân ly nằm dưới đỉnh nón`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, dưới phần đề; hai ly đặt cạnh nhau, đều rỗng; Hình ở giữa; Mặt chất lỏng nằm thấp hơn miệng ly, phía trên đỉnh nón; Chân ly nằm dưới đỉnh nón; Hình bên phải; Mặt chất lỏng nằm sát ngay dưới miệng ly; Chân ly nằm dưới đỉnh nón`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình người đọc: so-do chiều cao chất lỏng ly thứ hai h · đọc `mũi tên đứng từ mức đỉnh nón lên mức mặt chất lỏng = h`
- hình bịa: so-do mũi tên đứng dài, từ mức đỉnh nón lên mức miệng ly = [?]
- hình bịa: so-do mũi tên đứng ngắn, từ mức đỉnh nón lên mức mặt chất lỏng = [?]
- ký hiệu khác: Phần nón từ đỉnh đến mặt chất lỏng được tô xanh
- ký hiệu khác: Hai mũi tên đứng đo chiều cao ở bên trái ly
- ký hiệu khác: Dải ngang mờ ở mức đỉnh nón, nối chân hai mũi tên với đỉnh
- ký hiệu khác: Có dấu nhỏ màu đỏ ở giữa miệng ly, giữa mặt chất lỏng và ở đáy chân ly, không đọc được là gì
- ký hiệu khác: Phần chất lỏng được tô xanh
- ký hiệu khác: Dải ngang mờ ở mức đỉnh nón, nối chân mũi tên với đỉnh
- ký hiệu khác: Có dấu nhỏ màu đỏ ở giữa mặt chất lỏng và ở đáy chân ly, không đọc được là gì

### I100__rung2
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh minh hoạ hai chiếc ly có phần chứa hình nón, đỉnh quay xuống; sơ đồ ly hình nón (đỉnh quay xuống) chứa chất lỏng một phần; sơ đồ ly hình nón (đỉnh quay xuống) chứa gần đầy hoặc đầy chất lỏng`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, dưới phần chữ của đề; Nằm giữa, bên phải ảnh hai chiếc ly; Đoạn kích thước ngoài đi từ ngang mức miệng nón xuống ngang mức đỉnh nón; Đoạn kích thước trong đi từ ngang mức mặt chất lỏng xuống ngang mức đỉnh nón; Nằm ngoài cùng bên phải trong các hình; Đoạn kích thước đi từ ngang mức gần miệng nón xuống ngang mức đỉnh nón`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, dưới phần chữ của đề; Nằm giữa, bên phải ảnh hai chiếc ly; Đoạn kích thước ngoài đi từ ngang mức miệng nón xuống ngang mức đỉnh nón; Đoạn kích thước trong đi từ ngang mức mặt chất lỏng xuống ngang mức đỉnh nón; Nằm ngoài cùng bên phải trong các hình; Đoạn kích thước đi từ ngang mức gần miệng nón xuống ngang mức đỉnh nón`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- ký hiệu khác: Hai ly thuỷ tinh có chân và đế, đặt cạnh nhau, không ghi chữ hay số
- ký hiệu khác: Phần chất lỏng tô xanh, là hình nón nhỏ ở phía đỉnh
- ký hiệu khác: Bên trái có hai đoạn kích thước thẳng đứng, mỗi đoạn có nhãn không đọc được: đoạn ngoài dài hơn, đoạn trong ngắn hơn
- ký hiệu khác: Có các nhãn nhỏ màu đỏ ở miệng nón, ở mặt chất lỏng và ở đáy chân ly, không đọc được
- ký hiệu khác: Chân ly vẽ thẳng đứng từ đỉnh nón xuống
- ký hiệu khác: Phần chất lỏng tô xanh, chiếm gần hết hình nón
- ký hiệu khác: Bên trái có một đoạn kích thước thẳng đứng kèm nhãn không đọc được
- ký hiệu khác: Có các nhãn nhỏ màu đỏ ở phía trên nón và ở đáy chân ly, không đọc được
- ký hiệu khác: Chân ly vẽ thẳng đứng từ đỉnh nón xuống

### I100__rung3
- chữ có báo: chuẩn `hai chiếc ly đựng chất lỏng giống hệt nhau mỗi chiếc có phần chứa chất lỏng là một khối nón có chiều cao 2 dm mô tả như hình vẽ ban đầu chiếc ly thứ nhất chứa đầy chất lỏng chiếc ly thứ hai để rỗng người ta chuyển chất lỏng từ ly thứ nhất sang ly thứ hai sao cho độ cao của cột chất lỏng trong ly thứ nhất còn 1 dm tính chiều cao h của cột chất lỏng trong ly thứ hai sau khi chuyển độ cao của cột chất lỏng tính từ đỉnh của khối nón đến mặt chất lỏng - lượng chất lỏng coi như không hao hụt khi chuyển tính gần đúng h với sai số không quá 0,01 dm h approx 1,73 dm h approx 1,89 dm h approx 1,91 dm h approx 1,41 dm` · đọc `câu [?] [?] [?] [?] [?] [?] [?] [?] [?] [?] [?]`
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh minh hoạ hai chiếc ly có chân, phần miệng loe dạng hình nón, đỉnh quay xuống; sơ đồ hai chiếc ly hình nón (đỉnh quay xuống) chứa chất lỏng tô màu xanh`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, dưới phần chữ của đề và trên các phương án; Ly thứ nhất ở giữa ảnh, ly thứ hai ở bên phải; Ở ly thứ nhất, mặt chất lỏng thấp hơn miệng ly; Ở ly thứ hai, chất lỏng dâng cao hơn so với ly thứ nhất, gần miệng ly`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, dưới phần chữ của đề và trên các phương án; Ly thứ nhất ở giữa ảnh, ly thứ hai ở bên phải; Ở ly thứ nhất, mặt chất lỏng thấp hơn miệng ly; Ở ly thứ hai, chất lỏng dâng cao hơn so với ly thứ nhất, gần miệng ly`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: so-do nhãn chữ đỏ phía trên, trong miệng mỗi ly = [?]
- hình bịa: so-do nhãn chữ đỏ thứ hai, trong phần chất lỏng của ly thứ nhất = [?]
- hình bịa: so-do đoạn kích thước thẳng đứng ngoài cùng bên trái ly thứ nhất = [?]
- hình bịa: so-do đoạn kích thước thẳng đứng phía trong của ly thứ nhất = [?]
- hình bịa: so-do đoạn kích thước thẳng đứng bên trái ly thứ hai = [?]
- hình bịa: so-do nhãn dưới chân mỗi ly = [?]
- ký hiệu khác: Hai chiếc ly giống nhau đặt cạnh nhau, mỗi ly có thân ly dài và đế; không đọc được số hay chữ nào trên hình
- ký hiệu khác: Ly thứ nhất có hai đoạn kích thước thẳng đứng ở bên trái, ly thứ hai có một
- ký hiệu khác: Chất lỏng tô màu xanh
- ký hiệu khác: Thân ly bên dưới đỉnh nón có vân sọc, không rõ là nét đứt hay do nhoè

### I100__thu1
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh chụp hai chiếc ly thuỷ tinh có chân, phần chứa hình nón; hình nón đỉnh quay xuống (ly thứ nhất), có chất lỏng; hình nón đỉnh quay xuống (ly thứ hai), có chất lỏng`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đặt cạnh nhau, ở bên trái hàng hình; Miệng nón (elip lớn) ở trên, đỉnh nón ở dưới; Mặt chất lỏng là elip nhỏ hơn, nằm giữa đỉnh và miệng nón; Hình này đứng bên trái hình nón còn lại; Miệng nón ở trên, đỉnh nón ở dưới; Mặt chất lỏng nằm dưới miệng nón, cao hơn mặt chất lỏng ở hình bên trái`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đặt cạnh nhau, ở bên trái hàng hình; Miệng nón (elip lớn) ở trên, đỉnh nón ở dưới; Mặt chất lỏng là elip nhỏ hơn, nằm giữa đỉnh và miệng nón; Hình này đứng bên trái hình nón còn lại; Miệng nón ở trên, đỉnh nón ở dưới; Mặt chất lỏng nằm dưới miệng nón, cao hơn mặt chất lỏng ở hình bên trái`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng màu xanh từ đỉnh nón xuống dưới (chân ly)
- hình bịa: so-do mũi tên đo chiều cao dài hơn, bên trái hình (từ đỉnh nón đến miệng nón) = [?]
- hình bịa: so-do mũi tên đo chiều cao ngắn hơn, bên trái hình (từ đỉnh nón đến mặt chất lỏng) = [?]
- hình bịa: so-do mũi tên đo chiều cao bên trái hình (từ đỉnh nón đến mặt chất lỏng) = [?]
- ký hiệu khác: Phần nón từ đỉnh đến mặt chất lỏng được tô màu xanh
- ký hiệu khác: Có chấm đỏ ở tâm miệng nón và ở đầu dưới đoạn nét đứt
- ký hiệu khác: Phần chất lỏng được tô bằng các đường xanh toả từ đỉnh nón
- ký hiệu khác: Có chấm đỏ ở tâm miệng nón và ở đầu dưới đoạn nét đứt

### I100__thu2
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có chân, phần chứa hình nón đỉnh quay xuống (hình minh họa bên trái); hai hình nón đỉnh quay xuống, có tô màu xanh chỉ chất lỏng (hình bên phải)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đặt cạnh nhau, mỗi ly gồm phần chứa hình nón, thân ly thẳng đứng và đế tròn; Hai hình nón đặt cạnh nhau, đỉnh ở dưới, miệng tròn (elip) ở trên`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đặt cạnh nhau, mỗi ly gồm phần chứa hình nón, thân ly thẳng đứng và đế tròn; Hai hình nón đặt cạnh nhau, đỉnh ở dưới, miệng tròn (elip) ở trên`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- ký hiệu khác: Phần chất lỏng được tô màu xanh
- ký hiệu khác: Mỗi hình nón có đường thẳng đứng dọc trục, kèm một số nét và ký hiệu nhỏ không đọc rõ

### I100__thu3
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `các ly có phần chứa chất lỏng hình nón, đỉnh quay xuống, có thân và đế`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Bên trái là hình một ly rỗng; Các hình ly có chất lỏng nằm ở giữa và bên phải, miệng nón ở trên, đỉnh nón ở dưới`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Bên trái là hình một ly rỗng; Các hình ly có chất lỏng nằm ở giữa và bên phải, miệng nón ở trên, đỉnh nón ở dưới`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- ký hiệu khác: Phần chất lỏng trong các ly được tô màu xanh tím
- ký hiệu khác: Có các nét và chữ ghi kích thước rất nhỏ cạnh các ly, không đọc rõ: [?]

### I100__thu4
- chữ có báo: chuẩn `hai` · đọc `[?]`
- chữ có báo: chuẩn `1,73` · đọc `1 [?]`
- chữ có báo: chuẩn `1,89` · đọc `1 [?]`
- chữ có báo: chuẩn `1,91` · đọc `1 [?]`
- chữ có báo: chuẩn `1,41` · đọc `[?]`
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có phần chứa chất lỏng dạng hình nón (đỉnh ở dưới), có chân ly`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai chiếc ly đặt cạnh nhau; Phần chứa chất lỏng nằm phía trên chân ly`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai chiếc ly đặt cạnh nhau; Phần chứa chất lỏng nằm phía trên chân ly`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- ký hiệu khác: Hình vẽ rất nhỏ và mờ, không đọc được chữ, số hay ký hiệu trên hình nếu có

### I100__toi1
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `ảnh chụp hai chiếc ly thủy tinh, phần chứa dạng hình nón đỉnh quay xuống; hình nón đỉnh quay xuống (ly thứ nhất), bên trong có khối chất lỏng hình nón nhỏ; hình nón đỉnh quay xuống (ly thứ hai), bên trong có khối chất lỏng hình nón`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đặt cạnh nhau ở bên trái hàng hình vẽ, đều có thân ly thẳng đứng và chân đế; Cả hai ly trong ảnh trông đều rỗng; Hình nằm bên trái trong hai hình vẽ minh họa; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng là hình elip nằm giữa đỉnh và miệng nón; Hình nằm bên phải ngoài cùng; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm thấp hơn miệng nón một chút`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đặt cạnh nhau ở bên trái hàng hình vẽ, đều có thân ly thẳng đứng và chân đế; Cả hai ly trong ảnh trông đều rỗng; Hình nằm bên trái trong hai hình vẽ minh họa; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng là hình elip nằm giữa đỉnh và miệng nón; Hình nằm bên phải ngoài cùng; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm thấp hơn miệng nón một chút`
- hình người đọc: so-do chiều cao khối nón 2 · đọc `khoảng cách thẳng đứng từ đỉnh nón đến miệng nón = 2`
- hình người đọc: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc `khoảng cách thẳng đứng từ đỉnh nón đến mặt chất lỏng = 1`
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn thẳng đứng từ đỉnh nón xuống chân ly
- hình bịa: so-do khoảng cách thẳng đứng từ đỉnh nón đến mặt chất lỏng = h[?]
- ký hiệu khác: Hai đường kích thước thẳng đứng có mũi tên, ghi 2 (ngoài) và 1 (trong)
- ký hiệu khác: Đoạn ngang nét liền nối tâm miệng nón với mép trái miệng nón
- ký hiệu khác: Đoạn ngang nét liền từ đỉnh nón sang trái tới các đường kích thước
- ký hiệu khác: Phần chất lỏng tô màu xanh
- ký hiệu khác: Chấm đỏ ở tâm miệng nón, tâm mặt chất lỏng và đầu dưới của thân ly
- ký hiệu khác: Đường kích thước thẳng đứng có mũi tên, ghi chữ h[?]
- ký hiệu khác: Đoạn ngang nét liền từ đỉnh nón sang trái tới đường kích thước
- ký hiệu khác: Phần chất lỏng tô màu xanh
- ký hiệu khác: Chấm đỏ ở tâm mặt chất lỏng và đầu dưới của thân ly

### I100__toi2
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly có chân (hình minh hoạ ly thật); khối nón đỉnh quay xuống (ly thứ nhất); khối nón đỉnh quay xuống (ly thứ hai)`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Nằm bên trái, hai ly đặt cạnh nhau; Hình thứ ba tính từ trái sang; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm giữa đỉnh và miệng nón; Hình ngoài cùng bên phải; Mặt chất lỏng nằm thấp hơn miệng nón một chút`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Nằm bên trái, hai ly đặt cạnh nhau; Hình thứ ba tính từ trái sang; Đỉnh nón ở dưới, miệng nón ở trên; Mặt chất lỏng nằm giữa đỉnh và miệng nón; Hình ngoài cùng bên phải; Mặt chất lỏng nằm thấp hơn miệng nón một chút`
- hình người đọc: so-do chiều cao khối nón 2 · đọc `chiều cao từ đỉnh nón đến miệng ly = 2`
- hình người đọc: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc `chiều cao từ đỉnh nón đến mặt chất lỏng = 1`
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: net-dut đoạn chân ly, từ đỉnh nón xuống đế
- hình bịa: so-do chiều cao từ đỉnh nón đến mặt chất lỏng = [?]
- ký hiệu khác: Mỗi ly có phần chứa dạng nón, chân ly mảnh và đế tròn
- ký hiệu khác: Phần chất lỏng được tô màu xanh, là khối nón nhỏ phía dưới
- ký hiệu khác: Hai đường kích thước thẳng đứng có mũi tên ở bên trái
- ký hiệu khác: Chấm đỏ ở tâm miệng nón, tâm mặt chất lỏng và ở đầu dưới chân ly
- ký hiệu khác: Các đường ngang mảnh nối đường kích thước với hình
- ký hiệu khác: Phần chất lỏng được tô màu xanh
- ký hiệu khác: Một đường kích thước thẳng đứng có mũi tên ở bên trái
- ký hiệu khác: Chấm đỏ ở tâm mặt chất lỏng và ở đầu dưới chân ly

### I100__toi3
- hình người đọc: khoi  hai chiếc ly và hai khối nón · đọc `hai chiếc ly rỗng có phần chứa hình nón, đỉnh quay xuống, có chân và đế (hình minh họa bên trái); ly hình nón đỉnh quay xuống, chứa một phần chất lỏng ở đáy nón; ly hình nón đỉnh quay xuống, chứa chất lỏng gần đến miệng`
- hình người đọc: vi-tri  bên trái là ảnh hai chiếc ly · đọc `Hai ly đặt cạnh nhau, nằm bên trái hai hình nón có ghi kích thước; Hình thứ nhất trong cặp hình bên phải; Mặt chất lỏng nằm thấp hơn miệng ly; Hình ngoài cùng bên phải; Mặt chất lỏng nằm thấp hơn miệng ly một chút`
- hình người đọc: vi-tri  bên phải là hai hình nón đỉnh quay xuống, chân ly vẽ nét đứt · đọc `Hai ly đặt cạnh nhau, nằm bên trái hai hình nón có ghi kích thước; Hình thứ nhất trong cặp hình bên phải; Mặt chất lỏng nằm thấp hơn miệng ly; Hình ngoài cùng bên phải; Mặt chất lỏng nằm thấp hơn miệng ly một chút`
- hình sót: so-do chiều cao khối nón 2 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ nhất 1 · đọc ``
- hình sót: so-do chiều cao chất lỏng ly thứ hai h · đọc ``
- hình bịa: so-do mũi tên đứng dài, từ miệng nón xuống ngang đỉnh nón = [?]
- hình bịa: so-do mũi tên đứng ngắn, từ mặt chất lỏng xuống ngang đỉnh nón = [?]
- hình bịa: so-do mũi tên đứng, từ mặt chất lỏng xuống ngang đỉnh nón = [?]
- ký hiệu khác: Miệng nón vẽ hình elip
- ký hiệu khác: Phần chất lỏng được tô màu
- ký hiệu khác: Hai mũi tên đứng chỉ chiều cao ở bên trái ly
- ký hiệu khác: Ly có chân và đế
- ký hiệu khác: Miệng nón vẽ hình elip
- ký hiệu khác: Phần chất lỏng được tô màu
- ký hiệu khác: Một mũi tên đứng ở bên trái ly
- ký hiệu khác: Ly có chân và đế

### I107__che2
- chữ có báo: chuẩn `mđ 103 - 2022 cho hình` · đọc `[?]`
- chữ có báo: chuẩn `khoảng cách từ B đến mặt` · đọc `[?] t`
- ký hiệu khác: Mỗi đỉnh được đánh dấu bằng một chấm đen
- ký hiệu khác: Các cạnh vẽ nét liền: AB, BC, CD, DA, BB', CC', DD', B'C', C'D'
- che : người đọc · model hỏi: Phần đầu dòng 1 bị che ghi gì (số câu và các chữ trước "lập phương")? / Đề hỏi đại lượng gì, của điểm hay đường nào, đối với mặt phẳng (ACC'A')?

### I107__dt1
- ký hiệu khác: Các đỉnh được đánh dấu bằng chấm đen
- ký hiệu khác: Nét liền: AB, BC, CD, DA, BB', CC', DD', B'C', C'D'
- ký hiệu khác: Không vẽ đường chéo hay mặt phẳng (ACC'A')

### I107__dt2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I107__dt3
- chữ có báo: chuẩn `mđ 103 - 2022 cho` · đọc `câu [?] [?]`
- chữ có báo: chuẩn `ABCD A'B'C'D' có cạnh bằng 3 tham khảo hình vẽ khoảng cách từ B đến mặt phẳng ACC'A' bằng 3` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `2 3` · đọc `[?] [?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình hộp (dòng đề dường như ghi là hình lập phương)`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình bịa: diem [?]

### I107__mo1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Các đỉnh được đánh dấu bằng chấm tròn đậm

### I107__mo2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Các đỉnh được đánh dấu bằng chấm tròn
- ký hiệu khác: Các cạnh vẽ nét liền: AB, BC, CD, DA, BB', CC', DD', B'C', C'D'

### I107__mo3
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `2 3` · đọc `[?] [?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình bịa: net-dut [?] AA′, A′B′, A′D′ trông nhạt hơn các cạnh khác, ảnh mờ nên không rõ nét liền hay nét đứt
- ký hiệu khác: Các đỉnh được đánh dấu bằng chấm tròn
- ký hiệu khác: Không thấy đường chéo nào được vẽ

### I107__nen1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Mỗi đỉnh được đánh một chấm đen
- ký hiệu khác: Các cạnh nét liền: AB, BC, CD, DA, BB′, CC′, DD′, B′C′, C′D′
- ký hiệu khác: Không vẽ đường chéo nào, không vẽ mặt phẳng (ACC′A′)

### I107__nen2
- ký hiệu khác: Mỗi đỉnh được đánh dấu bằng một chấm đen
- ký hiệu khác: Các cạnh nét liền: AB, BC, CD, DA, BB', CC', DD', B'C', C'D'
- ký hiệu khác: Không vẽ đường chéo nào

### I107__rung1
- hình sót: net-dut A'D'  · đọc ``
- ký hiệu khác: Có chấm tại các đỉnh
- ký hiệu khác: Đoạn A′D′ bị nhòe, gợn, chưa rõ là nét liền hay nét đứt
- ký hiệu khác: Các cạnh còn lại (AD, BC, B′C′, AB, DC, D′C′, BB′, CC′, DD′) trông là nét liền

### I107__rung2
- hình sót: net-dut A'B'  · đọc ``

### I107__rung3
- chữ có báo: chuẩn `mđ 103 - 2022` · đọc `câu [?] [?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `B` · đọc `[?]`
- chữ có báo: chuẩn `ACC'A'` · đọc `[?]`
- chữ có báo: chuẩn `3 √ 2 / 2 3 / 2 3 √ 2 3` · đọc `[?] [?] [?] [?]`
- lời văn lệch (người đọc): chuẩn `vẽ` · đọc `bên`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương (theo đề; hình vẽ là khối hộp 8 đỉnh)`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình bịa: diem [?] (trên, sau, trái)
- hình bịa: diem [?] (trên, sau, phải)
- hình bịa: diem [?] (trên, trước, trái)
- hình bịa: diem [?] (trên, trước, phải)
- hình bịa: diem [?] (dưới, sau, trái)
- hình bịa: diem [?] (dưới, sau, phải)
- hình bịa: diem [?] (dưới, trước, trái)
- hình bịa: diem [?] (dưới, trước, phải)
- hình bịa: net-dut cạnh đứng phía sau bên trái: từ đỉnh (trên, sau, trái) đến đỉnh (dưới, sau, trái)
- hình bịa: net-dut cạnh xiên đáy bên trái: từ đỉnh (dưới, sau, trái) đến đỉnh (dưới, trước, trái)
- hình bịa: net-dut cạnh đáy phía sau: từ đỉnh (dưới, sau, trái) đến đỉnh (dưới, sau, phải) (ảnh nhòe, chưa chắc)

### I107__thu1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I107__thu2
- chữ IM LẶNG: chuẩn `mđ` · đọc `MD`

### I107__thu4
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``

### I107__toi1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Mỗi đỉnh được đánh dấu bằng một chấm đen
- ký hiệu khác: Các cạnh nét liền: AB, BC, CD, DA, BB', CC', DD', B'C', C'D'
- ký hiệu khác: Không vẽ đường chéo nào, không vẽ mặt phẳng (ACC'A')

### I107__toi2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Mỗi đỉnh được đánh dấu bằng một chấm đậm
- ký hiệu khác: Các cạnh vẽ nét liền: AB, BC, CD, DA, BB', CC', DD', B'C', C'D'
- ký hiệu khác: Không vẽ đường chéo nào

### I107__toi3
- hình sót: net-dut A'D'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình bịa: net-dut AB
- hình bịa: net-dut AD
- ký hiệu khác: Các đỉnh được đánh dấu bằng chấm tròn

### I112__che2
- chữ có báo: chuẩn `khoảng cách từ điểm B đến mặt` · đọc `[?]`
- chữ có báo: chuẩn `khoảng cách giữa hai đường thẳng` · đọc `[?] ng`
- chữ có báo: chuẩn `khoảng cách giữa hai đường thẳng` · đọc `[?] ng`
- che : người đọc · model hỏi: Thầy cô gõ lại giúp toàn bộ ý b: khoảng cách từ điểm hay đường nào đến mặt phẳng (ACC′A′)? / Thầy cô gõ lại giúp phần đầu ý c, trước "BB′ và CD"? / Thầy cô gõ lại giúp phần đầu ý d, trước "AD và A′C"?

### I112__dt2
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__dt3
- chữ có báo: chuẩn `ABCDA'B'C'D'` · đọc `[?]`
- chữ có báo: chuẩn `2 a xét tính đúng sai` · đọc `[?]`
- chữ có báo: chuẩn `` · đọc `đây [?]`
- chữ có báo: chuẩn `ABB'A'` · đọc `[?]`
- chữ có báo: chuẩn `CDD'C'` · đọc `[?]`
- chữ có báo: chuẩn `a` · đọc `[?]`
- chữ có báo: chuẩn `B` · đọc `[?]`
- chữ có báo: chuẩn `ACC'A'` · đọc `[?]`
- chữ có báo: chuẩn `a √ 2` · đọc `[?]`
- chữ có báo: chuẩn `BB'` · đọc `[?]`
- chữ có báo: chuẩn `CD` · đọc `[?]`
- chữ có báo: chuẩn `2 a √ 2` · đọc `[?]`
- chữ có báo: chuẩn `AD` · đọc `[?]`
- chữ có báo: chuẩn `A'C` · đọc `[?]`
- chữ có báo: chuẩn `a √ 2` · đọc `[?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương (theo lời đề)`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: diem [?1]
- hình bịa: diem [?2]
- hình bịa: diem [?3]
- hình bịa: diem [?4]
- hình bịa: diem [?5]
- hình bịa: diem [?6]
- hình bịa: diem [?7]
- hình bịa: diem [?8]
- hình bịa: net-dut [?5][?1]
- hình bịa: net-dut [?5][?6]
- hình bịa: net-dut [?5][?8]

### I112__mo1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__mo2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: diem A'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: net-dut A[?]
- hình bịa: net-dut [?]B′
- hình bịa: net-dut [?]D′
- ký hiệu khác: Các cạnh vẽ màu xanh tím
- ký hiệu khác: Các đoạn nét liền: AB, BC, CD, DA, BB′, CC′, DD′, B′C′, C′D′

### I112__mo3
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương (theo đề; hình vẽ dạng hình hộp)`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: net-dut cạnh đứng nối đỉnh trên sau-trái với đỉnh dưới sau-trái
- hình bịa: net-dut cạnh đáy dưới nối đỉnh dưới sau-trái với đỉnh dưới trước-trái
- hình bịa: net-dut cạnh đáy dưới nối đỉnh dưới sau-trái với đỉnh dưới sau-phải
- ký hiệu khác: Các cạnh vẽ màu xanh tím; không thấy đường chéo nào được vẽ

### I112__nen1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__nen2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Một đoạn ngắn của nét đứt A'D' (chỗ gần cạnh CC' và gần D') có màu xanh, không kèm chú thích

### I112__rung1
- chữ IM LẶNG: chuẩn `ABB'A'` · đọc `ABB'A`
- chữ IM LẶNG: chuẩn `ACC'A'` · đọc `ACC'A`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- ký hiệu khác: Các cạnh vẽ màu xanh tím; các cạnh AB, BC, CD, DA, BB', CC', DD', B'C', C'D' là nét liền

### I112__rung2
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: net-dut AB
- hình bịa: net-dut AD
- ký hiệu khác: Các cạnh được vẽ bằng nét màu xanh

### I112__rung3
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__thu1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__thu2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__thu3
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- chữ IM LẶNG: chuẩn `A'C` · đọc `A'C'`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: net-dut BA
- hình bịa: net-dut BC
- hình bịa: net-dut BB'

### I112__thu4
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- chữ IM LẶNG: chuẩn `A'C` · đọc `A'C'`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: net-dut BB'
- hình bịa: net-dut B'C'

### I112__toi1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__toi2
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`

### I112__toi3
- chữ IM LẶNG: chuẩn `ABCDA'B'C'D'` · đọc `ABCD A'B'C'D'`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình bịa: diem [?] (trên, trước, trái)
- hình bịa: diem [?] (trên, trước, phải)
- hình bịa: diem [?] (trên, sau, trái)
- hình bịa: diem [?] (trên, sau, phải)
- hình bịa: diem [?] (dưới, trước, trái)
- hình bịa: diem [?] (dưới, trước, phải)
- hình bịa: diem [?] (dưới, sau, trái)
- hình bịa: diem [?] (dưới, sau, phải)
- hình bịa: net-dut cạnh đứng phía sau bên trái (nối đỉnh trên-sau-trái với đỉnh dưới-sau-trái)
- hình bịa: net-dut cạnh đáy phía sau (nối đỉnh dưới-sau-trái với đỉnh dưới-sau-phải)
- hình bịa: net-dut cạnh đáy bên trái (nối đỉnh dưới-sau-trái với đỉnh dưới-trước-trái)

### I117__che2
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một thùng nhựa miệng hình chữ nhật có vành, thân thu nhỏ dần xuống đáy; hình chóp cụt tứ giác ABCD.A'B'C'D', đáy lớn ABCD ở trên, đáy nhỏ A'B'C'D' ở dưới (đề ghi hai đáy là hình chữ nhật, các cạnh bên bằng nhau)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Ảnh chụp nằm bên trái, dưới phần chữ; hình vẽ hình học nằm bên phải; Đáy trên: A phía sau bên trái, D phía sau bên phải, B phía trước bên trái, C phía trước bên phải; Đáy dưới: A' phía sau bên trái, D' phía sau bên phải, B' phía trước bên trái, C' phía trước bên phải; Cạnh bên: AA', BB', CC', DD'`
- hình người đọc: so-do chiều cao 60 · đọc `đoạn thẳng đứng kẻ từ B xuống ngang mức đáy dưới (kích thước chiều cao) = 60cm`
- ký hiệu khác: Một mảng chữ nhật màu xám đặc che phần dưới bên trái của ảnh chụp và lấn ra ngoài mép dưới, mép trái của ảnh chụp
- ký hiệu khác: Có vệt trắng sáng ở giữa phía trên ảnh chụp, vắt qua miệng và thân thùng
- ký hiệu khác: Không thấy tên điểm hay số đo ở phần ảnh chụp còn nhìn được
- ký hiệu khác: Các cạnh đáy trên AB, BC, CD, DA vẽ nét liền đậm
- ký hiệu khác: Các đoạn BB', CC', DD', B'C', C'D' vẽ nét liền mảnh
- ký hiệu khác: Số 124cm và 88cm ghi trên các đường kích thước nét đứt có mũi tên hai đầu, lần lượt song song với AD và AB
- ký hiệu khác: Số 60cm ghi trên đường kích thước thẳng đứng nét đứt, bên trái hình, đầu dưới có mũi tên
- ký hiệu khác: Tên các điểm A', B', C', D' in màu đỏ
- che : người đọc · model hỏi: Phần bị mảng xám che trên ảnh chụp có ghi số đo hay dữ kiện nào không?

### I117__dt1
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một thùng nhựa thật (hình bên trái); hình chóp cụt tứ giác ABCD.A′B′C′D′ (đề ghi hai đáy là hình chữ nhật)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm dưới phần chữ, bên trái hình vẽ; ABCD là đáy trên (đáy lớn trên hình), A′B′C′D′ là đáy dưới; Đáy trên: B ở góc trái phía trước, C ở phía trước bên phải, D ở góc xa bên phải, A ở phía sau bên trái; Đáy dưới: B′ dưới B, C′ dưới C, D′ dưới D, A′ dưới A; Các cạnh bên: AA′, BB′, CC′, DD′`
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do AD (đáy trên, mũi tên hai đầu phía trên cạnh AD) = [?] cm
- hình bịa: so-do AB (đáy trên, mũi tên hai đầu cạnh AB) = [?] cm
- hình bịa: so-do chiều cao thùng (mũi tên thẳng đứng hai đầu bên trái hình) = [?] cm
- hình bịa: so-do C′D′ (đáy dưới, số ghi cạnh đoạn C′D′) = [?] cm
- ký hiệu khác: Ảnh thùng màu sẫm, miệng rộng hơn đáy, không ghi tên điểm hay số đo
- ký hiệu khác: Các đường kích thước là mũi tên hai đầu nét đứt, không phải cạnh của khối
- ký hiệu khác: Cạnh đáy trên vẽ nét liền màu xanh đậm; tên các đỉnh đáy dưới in màu đỏ

### I117__dt2
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `hình chóp cụt có hai đáy là hình chữ nhật (theo đề), đáy lớn ở trên, đáy nhỏ ở dưới`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Đáy trên lớn hơn đáy dưới; Bốn cạnh bên nối các đỉnh đáy trên với các đỉnh đáy dưới, thu hẹp dần xuống dưới; Đoạn ghi số đo thẳng đứng nằm ngoài khối, ở bên trái`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: diem [?]
- hình bịa: so-do cạnh phía sau của đáy trên = [?] cm
- hình bịa: so-do đoạn thẳng đứng bên trái, từ đỉnh ngoài cùng bên trái của đáy trên xuống ngang mức đáy dưới = [?] cm
- hình bịa: so-do một cạnh của đáy dưới, phía bên phải = [?] cm
- ký hiệu khác: Bên trái hình vẽ có ảnh chụp một chiếc thùng nhựa màu sẫm, miệng rộng hơn đáy
- ký hiệu khác: Trên hình vẽ có các chữ tên đỉnh và chữ số đo màu xanh, quá mờ để đọc chắc

### I117__dt3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `nhựa` · đọc `[?]`
- chữ có báo: chuẩn `hình chóp cụt` · đọc `[?]`
- chữ có báo: chuẩn `bằng` · đọc `[?]`
- chữ có báo: chuẩn `20` · đọc `[?]`
- chữ có báo: chuẩn `ở cạnh bên` · đọc `[?]`
- chữ có báo: chuẩn `nhựa` · đọc `[?]`
- chữ có báo: chuẩn `cm / phút` · đọc `[?]`
- chữ có báo: chuẩn `25` · đọc `[?]`
- chữ có báo: chuẩn `phần trăm` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `dưới` · đọc `cạnh`
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `khối sáu mặt vẽ nét màu xanh, trông như hình chóp cụt tứ giác, đáy trên lớn hơn đáy dưới`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Hình vẽ nằm bên phải ảnh chụp, phía dưới các dòng chữ; Đáy lớn ở trên, đáy nhỏ ở dưới, bốn cạnh bên nối hai đáy`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- ký hiệu khác: Có vài nhãn nhỏ quanh các đỉnh và cạnh nhưng không đọc được
- ký hiệu khác: Bên trái hình vẽ có một ảnh chụp vật màu sẫm, có vẻ là chiếc thùng; không đọc được chi tiết nào trên ảnh đó

### I117__mo1
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `hình chóp cụt tứ giác, hai đáy là hình chữ nhật (theo đề), đáy lớn ở trên, đáy nhỏ ở dưới`
- hình sai: so-do AB 88 · đọc `AB = [?] cm`
- hình sai: so-do AD 124 · đọc `AD = [?] cm`
- hình sai: so-do C'D' 66 · đọc `C′D′ = [?] cm`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Đáy trên ABCD: A phía sau bên trái, B phía trước bên trái, C phía trước bên phải, D phía sau bên phải; Đáy dưới A′B′C′D′: A′ phía sau bên trái, B′ phía trước bên trái, C′ phía trước bên phải, D′ phía sau bên phải; Các cạnh bên: AA′, BB′, CC′, DD′; Số đo đáy dưới ghi cạnh đoạn C′D′ (bên phải đáy dưới)`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do khoảng cách thẳng đứng từ B xuống ngang mức đáy dưới (chiều cao thùng) = [?] cm
- ký hiệu khác: Bốn cạnh đáy trên AB, BC, CD, DA vẽ đậm màu xanh; các cạnh bên và cạnh đáy dưới vẽ mảnh, nhạt
- ký hiệu khác: Mũi tên hai đầu dọc theo AD và AB để ghi kích thước
- ký hiệu khác: Mũi tên thẳng đứng bên trái, từ mức điểm B xuống ngang mức đáy dưới, ghi chiều cao
- ký hiệu khác: Tên các đỉnh đáy dưới A′, B′, C′, D′ in màu đỏ
- ký hiệu khác: Bên trái hình vẽ có ảnh chụp một thùng nhựa màu sẫm, miệng rộng hơn đáy; không thấy số đo hay chữ ghi trên ảnh chụp

### I117__mo2
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `hình chóp cụt tứ giác (đề ghi hai đáy là hình chữ nhật), đáy lớn ở trên, đáy nhỏ ở dưới`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Đáy trên nằm phía trên đáy dưới; hình chiếu đáy dưới nằm lọt vào trong theo phương ngang so với đáy trên; Bốn cạnh bên nối các đỉnh tương ứng của hai đáy; Đoạn thẳng đứng ghi số đo nằm ngoài khối, bên trái, bắt đầu từ đỉnh trên trước trái`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: diem [?] (đỉnh trên, trước, trái)
- hình bịa: diem [?] (đỉnh trên, trước, phải)
- hình bịa: diem [?] (đỉnh trên, sau, phải)
- hình bịa: diem [?] (đỉnh trên, sau, trái)
- hình bịa: diem [?] (đỉnh dưới, trước, trái)
- hình bịa: diem [?] (đỉnh dưới, trước, phải)
- hình bịa: diem [?] (đỉnh dưới, sau, phải)
- hình bịa: diem [?] (đỉnh dưới, sau, trái)
- hình bịa: diem [?] (đầu dưới của đoạn thẳng đứng bên trái)
- hình bịa: so-do cạnh dài phía sau của đáy trên = [?] cm
- hình bịa: so-do cạnh bên trái của đáy trên (cạnh ngắn, hướng từ trước ra sau) = [?] cm
- hình bịa: so-do đoạn thẳng đứng bên trái, từ đỉnh trên trước trái xuống ngang mức đáy dưới = [?] cm
- hình bịa: so-do cạnh bên phải của đáy dưới (cạnh ngắn, hướng từ trước ra sau) = [?] cm
- ký hiệu khác: Bốn cạnh đáy trên được vẽ đậm màu xanh
- ký hiệu khác: Tên các đỉnh đáy dưới in màu đỏ
- ký hiệu khác: Bên trái hình vẽ có ảnh chụp một thùng nhựa màu sẫm, miệng rộng hơn đáy, có vành ở miệng

### I117__mo3
- chữ có báo: chuẩn `20` · đọc `[?]`
- chữ có báo: chuẩn `25` · đọc `[?]`
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một thùng nhựa; hình chóp cụt có hai đáy là hình chữ nhật (theo đề), đáy lớn ở trên`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm bên trái hình vẽ, dưới phần chữ của đề; Đáy trên lớn, đáy dưới nhỏ; Bốn cạnh bên nối mỗi đỉnh đáy trên với đỉnh tương ứng của đáy dưới; Đầu dưới của đoạn thẳng đứng bên trái ở ngang mức cạnh trước của đáy dưới`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do cạnh phía sau của đáy trên (cạnh dài, nằm ngang) = [?] cm
- hình bịa: so-do cạnh bên trái của đáy trên (cạnh xiên từ trước ra sau) = [?] cm
- hình bịa: so-do đoạn thẳng đứng vẽ bên trái, từ đỉnh trước bên trái của đáy trên xuống ngang mức đáy dưới = [?] cm
- hình bịa: so-do cạnh bên phải của đáy dưới, hoặc đoạn gần đỉnh trước bên phải của đáy dưới = [?] cm
- ký hiệu khác: Ảnh chụp thùng màu tối, miệng có vành, nhìn ngang; không đọc thấy số đo hay chữ ghi
- ký hiệu khác: Bốn cạnh đáy trên được vẽ đậm màu xanh
- ký hiệu khác: Các cạnh bên và cạnh đáy dưới vẽ nét mảnh, rất nhạt; không phân biệt được liền hay đứt
- ký hiệu khác: Tên các đỉnh ghi trên hình (đáy dưới màu đỏ) không đọc được
- ký hiệu khác: Có một đoạn thẳng đứng nằm ngoài khối, bên trái, đầu dưới có một điểm hoặc chữ không đọc được

### I117__nen1
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một thùng nhựa (minh họa); hình chóp cụt tứ giác ABCD.A′B′C′D′ (đề cho hai đáy là hình chữ nhật, các cạnh bên bằng nhau)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm bên trái hình vẽ có ghi kích thước; ABCD là đáy trên (đáy lớn), A′B′C′D′ là đáy dưới (đáy nhỏ); A ở phía sau bên trái, D phía sau bên phải, B phía trước bên trái, C phía trước bên phải; A′, B′, C′, D′ tương ứng nằm dưới A, B, C, D; Các cạnh bên là AA′, BB′, CC′, DD′; BB′, CC′, DD′ vẽ nét liền; B′C′ và C′D′ vẽ nét liền`
- hình người đọc: so-do chiều cao 60 · đọc `Khoảng cách theo phương đứng từ mức điểm B (đáy trên) xuống mức điểm B′ (đáy dưới) = 60cm`
- ký hiệu khác: Ảnh chụp thùng nhựa màu sẫm, miệng rộng hơn đáy, có vành quanh miệng; không ghi tên điểm hay số đo
- ký hiệu khác: Bốn cạnh đáy trên AB, BC, CD, DA vẽ nét liền đậm
- ký hiệu khác: Mũi tên hai đầu nét đứt song song với AD, ghi 124cm (đường ghi kích thước)
- ký hiệu khác: Mũi tên hai đầu nét đứt song song với AB, ghi 88cm (đường ghi kích thước)
- ký hiệu khác: Mũi tên nét đứt thẳng đứng ở bên trái, từ ngang B xuống ngang B′, ghi 60cm (đường ghi kích thước)
- ký hiệu khác: Số 66cm ghi cạnh đoạn C′D′

### I117__nen2
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp thùng nhựa thật; hình chóp cụt tứ giác, hai đáy là hình chữ nhật (theo đề)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm bên trái hình vẽ, dưới phần chữ của đề; ABCD là đáy lớn ở trên, A′B′C′D′ là đáy nhỏ ở dưới; Đáy trên: A ở phía sau bên trái, B ở phía trước bên trái, C ở phía trước bên phải, D ở phía sau bên phải; Đáy dưới: A′ ở phía sau bên trái, B′ ở phía trước bên trái, C′ ở phía trước bên phải, D′ ở phía sau bên phải; Các cạnh bên là AA′, BB′, CC′, DD′`
- hình sót: net-dut AA'  · đọc ``
- hình người đọc: so-do chiều cao 60 · đọc `khoảng cách thẳng đứng từ mức đỉnh B xuống mức đỉnh B′ = 60cm`
- ký hiệu khác: Ảnh chụp một thùng nhựa màu sẫm, miệng có viền, không ghi chữ hay số đo
- ký hiệu khác: Mũi tên hai đầu nét đứt dọc theo AD (ghi 124cm) và dọc theo AB (ghi 88cm), đây là đường ghi kích thước
- ký hiệu khác: Mũi tên thẳng đứng ở bên trái, từ B xuống ngang mức B′, ghi 60cm
- ký hiệu khác: Các cạnh đáy lớn ABCD vẽ đậm

### I117__rung1
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `hình chóp cụt tứ giác, hai đáy là hình chữ nhật (thùng nhựa)`
- hình sai: so-do AB 88 · đọc `AB = [?] cm`
- hình sai: so-do AD 124 · đọc `AD = [?] cm`
- hình sai: so-do C'D' 66 · đọc `C′D′ = [?] cm`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Đáy trên ABCD là đáy lớn, đáy dưới A′B′C′D′ là đáy nhỏ; Đáy trên: A ở phía sau bên trái, D ở phía sau bên phải, B ở phía trước bên trái, C ở phía trước bên phải; Đáy dưới: A′ ở phía sau bên trái, D′ ở phía sau bên phải, B′ ở phía trước bên trái, C′ ở phía trước bên phải; Các cạnh bên là AA′, BB′, CC′, DD′`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do chiều cao (mũi tên thẳng đứng hạ từ B xuống ngang đáy dưới) = [?] cm
- ký hiệu khác: Đường ghi kích thước có mũi tên chạy dọc cạnh AD ở phía trên
- ký hiệu khác: Đường ghi kích thước có mũi tên chạy dọc cạnh AB ở phía trên bên trái
- ký hiệu khác: Mũi tên kích thước thẳng đứng bên trái hình, bắt đầu tại B và hướng xuống
- ký hiệu khác: Số đo của cạnh C′D′ ghi ngay dưới cạnh này
- ký hiệu khác: Tên bốn đỉnh đáy dưới in màu đỏ
- ký hiệu khác: Bên trái hình vẽ có ảnh chụp một chiếc thùng nhựa màu sẫm, miệng rộng hơn đáy, không thấy ghi tên điểm hay số đo

### I117__rung2
- chữ có báo: chuẩn `20` · đọc `2 [?]`
- chữ có báo: chuẩn `25` · đọc `2 [?]`
- lời văn lệch (người đọc): chuẩn `` · đọc `của`
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp thùng nhựa (bên trái); hình chóp cụt đáy chữ nhật (bên phải)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm dưới phần chữ, bên trái hình vẽ; Đáy lớn ở trên, đáy nhỏ ở dưới; Đường kích thước thẳng đứng kéo từ ngang mức đỉnh trước bên trái của đáy trên xuống ngang mức đáy dưới`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do cạnh sau của đáy trên (cạnh nằm ngang phía xa) = [?] cm
- hình bịa: so-do cạnh bên trái của đáy trên (cạnh xiên) = [?] cm
- hình bịa: so-do đoạn thẳng đứng vẽ ngoài hình, bên trái = [?] cm
- hình bịa: so-do cạnh bên phải của đáy dưới (ghi ở góc dưới bên phải) = [?] cm
- ký hiệu khác: Ảnh chụp một thùng nhựa màu sẫm, có vành ở miệng, không thấy chữ hay số đo
- ký hiệu khác: Có 8 đỉnh mang tên: 4 nhãn màu xám ở đáy trên, 4 nhãn màu đỏ ở đáy dưới, đều không đọc được
- ký hiệu khác: Bốn cạnh đáy trên vẽ màu xanh đậm; các cạnh bên và cạnh đáy dưới vẽ nhạt hơn
- ký hiệu khác: Có đường kích thước song song với cạnh sau và cạnh trái của đáy trên, và một đường kích thước thẳng đứng bên trái

### I117__rung3
- chữ có báo: chuẩn `các cạnh bên bằng nhau và có kích thước như` · đọc `[?] trong [?] nước [?]`
- chữ có báo: chuẩn `bên dưới` · đọc `[?] [?] là [?]`
- chữ có báo: chuẩn `tốc độ` · đọc `[?] nước [?]`
- chữ có báo: chuẩn `nước vào thùng là 20 lít / phút vận tốc nước dâng lên ở cạnh bên` · đọc `[?] [?]`
- chữ có báo: chuẩn `thùng nhựa đơn vị cm / phút khi chiều cao mực` · đọc `[?]`
- chữ có báo: chuẩn `25` · đọc `[?]`
- chữ có báo: chuẩn `bằng` · đọc `[?]`
- chữ có báo: chuẩn `` · đọc `[?]`
- chữ có báo: chuẩn `trăm` · đọc `[?]`
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một thùng đựng nước thật; hình chóp cụt có hai đáy là tứ giác (theo đề là hình chữ nhật), đáy lớn ở trên, đáy nhỏ ở dưới`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Ảnh nằm bên trái, phía dưới phần chữ; Thùng màu đen, miệng rộng hơn đáy; Phía trên thùng có một vật giống vòi hoặc ống hướng xuống thùng; Hình vẽ nằm bên phải ảnh chụp thùng; Đáy trên có bốn đỉnh, đáy dưới có bốn đỉnh, mỗi đỉnh trên nối với một đỉnh dưới bằng một cạnh bên`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do cạnh phía sau của đáy trên = [?]
- hình bịa: so-do cạnh bên trái của đáy trên = [?]
- hình bịa: so-do đoạn thẳng đứng bên trái hình (có vẻ là chiều cao) = [?]
- hình bịa: so-do một cạnh của đáy dưới, gần góc trước bên phải = [?]
- ký hiệu khác: Ảnh chụp bị nhoè mạnh, không thấy chữ hay số ghi trên thùng
- ký hiệu khác: Có một đoạn thẳng đứng màu xanh hạ từ đỉnh trước bên trái của đáy trên xuống ngang mức đáy dưới
- ký hiệu khác: Tên bốn đỉnh đáy trên (chữ đen) và bốn đỉnh đáy dưới (chữ đỏ) đều nhoè, không đọc được
- ký hiệu khác: Không đọc được nét liền hay nét đứt, cũng không thấy rõ dấu vuông góc

### I117__thu1
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `hình chóp cụt tứ giác ABCD.A′B′C′D′, hai đáy là hình chữ nhật (theo đề), đáy lớn ABCD ở trên, đáy nhỏ A′B′C′D′ ở dưới`
- hình sai: so-do AB 88 · đọc `AB = 80cm`
- hình sai: so-do AD 124 · đọc `AD = 116cm`
- hình sai: so-do C'D' 66 · đọc `C′D′ = 60cm`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Đáy trên: B ở trái, C ở phía trước bên phải của B, D ở ngoài cùng bên phải, A ở phía sau, giữa B và D; Đáy dưới: B′ ở phía trước bên trái, C′ ở phía trước bên phải, D′ ở bên phải phía sau, A′ ở phía sau bên trái; Các cạnh bên là AA′, BB′, CC′, DD′`
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do khoảng cách thẳng đứng giữa mức đáy trên và mức đáy dưới (mũi tên bên trái hình) = 44cm
- ký hiệu khác: Mũi tên thẳng đứng ở bên trái, dưới điểm B, ghi 44cm
- ký hiệu khác: Các cạnh đáy trên ABCD vẽ nét đậm màu xanh
- ký hiệu khác: Bên trái hình vẽ có ảnh chụp một thùng nhựa màu xám đen, miệng rộng hơn đáy, không thấy số ghi trên ảnh chụp

### I117__thu2
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một thùng nhựa miệng hình chữ nhật (bên trái) và hình vẽ hình chóp cụt có hai đáy chữ nhật, đáy lớn ở trên (bên phải)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Ảnh chụp thùng nằm bên trái, hình vẽ hình chóp cụt nằm bên phải, cả hai ở dưới phần chữ; Đáy trên của hình chóp cụt rộng hơn đáy dưới`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do cạnh dài của đáy trên (số ghi phía trên hình vẽ) = [?] cm
- hình bịa: so-do cạnh ngắn bên trái của đáy trên (số ghi phía trên bên trái) = [?] cm
- hình bịa: so-do số ghi ở bên trái hình vẽ, khoảng giữa đáy trên và đáy dưới (chưa rõ cho cạnh bên hay chiều cao) = [?] cm
- hình bịa: so-do các số ghi ở phần đáy dưới của hình vẽ = [?] cm
- ký hiệu khác: Ảnh quá nhỏ nên không đọc được tên đỉnh, các số đo và không phân biệt chắc được nét liền với nét đứt

### I117__thu3
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp thùng nhựa màu đen, hở miệng, dạng hình chóp cụt có hai đáy hình chữ nhật (theo đề)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Miệng thùng ở trên, đáy thùng ở dưới; Hình nằm ngay bên dưới phần chữ của câu 5`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do các kích thước của thùng (không đọc được số và không xác định chắc số nào ghi cho cạnh nào) = [?]
- ký hiệu khác: Các chú thích kích thước trên hình quá nhỏ và mờ, không đọc được

### I117__thu4
- chữ IM LẶNG: chuẩn `25` · đọc `20`
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `thùng nhựa dạng hình chóp cụt đáy chữ nhật (theo lời đề)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Hình nằm ở bên trái, ngay dưới chữ "Câu 9."`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- ký hiệu khác: Hình nhỏ và mờ, không đọc được các số đo ghi trên hình

### I117__toi1
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp chiếc thùng nhựa (minh hoạ thực tế); hình chóp cụt tứ giác ABCD.A′B′C′D′ (đề cho hai đáy là hình chữ nhật)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm bên trái hình vẽ, dưới phần đề; ABCD là đáy trên (đáy lớn hơn, miệng thùng), A′B′C′D′ là đáy dưới (đáy nhỏ hơn); Đáy trên: A ở phía sau bên trái, D ở phía sau bên phải, C ở phía trước bên phải, B ở phía trước bên trái; Đáy dưới: A′ ở phía sau bên trái, D′ ở phía sau bên phải, C′ ở phía trước bên phải, B′ ở phía trước bên trái; Các cạnh bên là AA′, BB′, CC′, DD′`
- hình người đọc: so-do chiều cao 60 · đọc `khoảng cách thẳng đứng từ mức đỉnh B (đáy trên) xuống mức đáy dưới B′C′ = 60cm`
- ký hiệu khác: Ảnh chụp một thùng nhựa tối màu, miệng có vành, đáy nhỏ hơn miệng; không có chữ hay số đo ghi trên ảnh
- ký hiệu khác: Số 124cm ghi trên một đường kích thước nét đứt có mũi tên hai đầu, song song phía trên AD
- ký hiệu khác: Số 88cm ghi trên một đường kích thước nét đứt có mũi tên, chạy dọc bên ngoài AB
- ký hiệu khác: Số 60cm ghi trên một đường kích thước thẳng đứng nét đứt, ở bên trái hình, từ ngang B xuống ngang B′
- ký hiệu khác: Bốn cạnh đáy trên AB, BC, CD, DA vẽ nét liền đậm
- ký hiệu khác: Các cạnh BB′, CC′, DD′, B′C′, C′D′ vẽ nét liền mảnh

### I117__toi2
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `ảnh chụp một chiếc thùng nhựa; hình chóp cụt tứ giác ABCD.A′B′C′D′, hai đáy là hình chữ nhật (theo đề)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Nằm dưới phần chữ, bên trái hình vẽ hình chóp cụt; ABCD là đáy trên (miệng thùng, đáy lớn), A′B′C′D′ là đáy dưới (đáy nhỏ); Đáy trên: A phía sau bên trái, B phía trước bên trái, C phía trước bên phải, D phía sau bên phải; Đáy dưới: A′, B′, C′, D′ nằm tương ứng dưới A, B, C, D; Các cạnh bên là AA′, BB′, CC′, DD′; trong đó BB′, CC′, DD′ vẽ liền`
- hình người đọc: so-do chiều cao 60 · đọc `chiều cao thùng (mũi tên thẳng đứng bên trái, từ mức B xuống mức đáy dưới) = 60cm`
- ký hiệu khác: Ảnh chụp minh hoạ thùng màu sẫm, miệng có vành, đáy nhỏ hơn miệng; không thấy chữ hay số đo trên ảnh chụp
- ký hiệu khác: Số đo AD, AB và chiều cao được ghi kèm đường kích thước nét đứt có mũi tên hai đầu, nằm ngoài khối
- ký hiệu khác: Bốn cạnh đáy trên AB, BC, CD, DA vẽ đậm, liền

### I117__toi3
- hình người đọc: khoi  hình chóp cụt ABCD.A'B'C'D' đáy chữ nhật (thùng nước), kèm ảnh chụp thùng · đọc `hình chóp cụt có hai đáy là hình chữ nhật (theo đề)`
- hình người đọc: vi-tri  ABCD là đáy trên (lớn), A'B'C'D' là đáy dưới (nhỏ) · đọc `Đáy trên (miệng thùng) lớn hơn, nằm phía trên; đáy dưới nhỏ hơn, nằm phía dưới; Mỗi đáy được vẽ thành một hình bình hành, mỗi đỉnh đáy trên nối với một đỉnh đáy dưới bằng cạnh bên`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: net-dut A'D'  · đọc ``
- hình sót: so-do AB 88 · đọc ``
- hình sót: so-do AD 124 · đọc ``
- hình sót: so-do C'D' 66 · đọc ``
- hình sót: so-do chiều cao 60 · đọc ``
- hình bịa: so-do cạnh phía sau của đáy trên = [?] cm
- hình bịa: so-do cạnh xiên bên trái của đáy trên = [?] cm
- hình bịa: so-do nhãn phía trái, dưới đáy trên (chưa rõ ghi cho đoạn nào) = [?] cm
- hình bịa: so-do cạnh xiên bên phải của đáy dưới = [?] cm
- ký hiệu khác: Bên trái có ảnh chụp một chiếc thùng nhựa màu tối, miệng rộng hơn đáy
- ký hiệu khác: Bên phải là hình vẽ khối chóp cụt có ghi tên đỉnh và số đo, chữ rất mờ

### I125__che2
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `lăng trụ đứng tam giác (theo lời đề); một mảng xám che phần lớn bên trái và giữa hình`
- hình người đọc: vi-tri  H nằm trên BC · đọc `A′ ở đỉnh trên cùng, bên phải; C′ ở ngoài cùng bên phải, thấp hơn A′; A ở bên trái A′ và thấp hơn A′; chỉ thấy phần đỉnh của chữ; Điểm [?]′ nằm bên trái C′, chữ nhãn bị che gần hết; Đoạn A′C′ nét liền; Một đoạn nét liền đi từ A′ xuống bên trái về phía A, đầu dưới bị che; Một đoạn nét liền đi từ C′ xuống bên trái, đầu dưới bị che; Đường ghi kích thước 3,2m nằm thấp nhất trong hình`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `A′ ở đỉnh trên cùng, bên phải; C′ ở ngoài cùng bên phải, thấp hơn A′; A ở bên trái A′ và thấp hơn A′; chỉ thấy phần đỉnh của chữ; Điểm [?]′ nằm bên trái C′, chữ nhãn bị che gần hết; Đoạn A′C′ nét liền; Một đoạn nét liền đi từ A′ xuống bên trái về phía A, đầu dưới bị che; Một đoạn nét liền đi từ C′ xuống bên trái, đầu dưới bị che; Đường ghi kích thước 3,2m nằm thấp nhất trong hình`
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem H  · đọc ``
- hình sót: net-dut BB'  · đọc ``
- hình sót: net-dut B'C'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: so-do AH 1,2m · đọc ``
- hình người đọc: so-do BC 3,2m · đọc `đường ghi kích thước ở đáy hình, bên trái = 3,2m`
- hình sót: so-do CC' 5m · đọc ``
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- hình bịa: diem [?]′
- hình bịa: net-dut đoạn từ A′ đi xuống bên trái về phía điểm [?]′
- hình bịa: net-dut đoạn từ C′ đi lên bên trái về phía điểm [?]′
- ký hiệu khác: Đường ghi kích thước 3,2m có một vạch ngắn chặn ở đầu bên phải, đầu này nằm phía dưới bên phải
- ký hiệu khác: Ở mép phải mảng xám, phía dưới đoạn liền đi từ C′, còn lộ một phần ký tự của một nhãn: [?]
- che : người đọc · model hỏi: Thầy cô gửi lại được hình không bị che không? / Điểm H nằm ở đâu, AH có phải đường cao của tam giác ABC (H thuộc BC) không? / Điểm ở đầu hai đoạn nét đứt có phải là B′ không? / Chữ bị che bên phải số 3,2m có phải là điểm C không? / Nhãn bị che dưới đoạn đi từ C′ ghi gì, có phải 5m không?

### I125__dt1
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A′B′C′, vẽ nằm ngang (hai đáy là tam giác ABC và A′B′C′)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; Đáy ABC ở bên trái, đáy A′B′C′ ở bên phải; A ở phía trên cạnh BC; A′ ở phía trên cạnh B′C′; Các cạnh bên là AA′, BB′, CC′; Các đoạn nét liền: AB, AC, BC, AH, AA′, CC′, A′C′`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; Đáy ABC ở bên trái, đáy A′B′C′ ở bên phải; A ở phía trên cạnh BC; A′ ở phía trên cạnh B′C′; Các cạnh bên là AA′, BB′, CC′; Các đoạn nét liền: AB, AC, BC, AH, AA′, CC′, A′C′`
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước vẽ song song phía dưới BC, hai đầu có vạch chặn ứng với B và C
- ký hiệu khác: BH và HC mỗi đoạn có một gạch đánh dấu

### I125__dt2
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A'B'C' đặt nằm ngang (cái lều)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Đáy tam giác ABC ở phía trước, bên trái; đáy A'B'C' ở phía sau, bên phải; A là đỉnh trên của tam giác trước, B ở góc dưới bên trái, C ở góc dưới bên phải; H nằm trên đoạn BC, giữa B và C; đoạn AH nối từ A xuống H; Các cạnh bên là AA', BB', CC'; A' ở trên cùng phía sau, C' ở bên phải, B' nằm phía trong hình`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Đáy tam giác ABC ở phía trước, bên trái; đáy A'B'C' ở phía sau, bên phải; A là đỉnh trên của tam giác trước, B ở góc dưới bên trái, C ở góc dưới bên phải; H nằm trên đoạn BC, giữa B và C; đoạn AH nối từ A xuống H; Các cạnh bên là AA', BB', CC'; A' ở trên cùng phía sau, C' ở bên phải, B' nằm phía trong hình`
- hình sót: net-dut BB'  · đọc ``
- hình sót: net-dut B'C'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- ký hiệu khác: Đường ghi kích thước 3,2m đặt phía dưới cạnh BC

### I125__dt3
- chữ có báo: chuẩn `một cái lều ở trại ở khu du lịch có dạng lăng trụ đứng tam giác có các kích thước trên hình AH = 1,2 m BC = 3,2 m CC' = 5 m tính thể tích khoảng không gian ở bên trong lều cần phải có ít nhất bao nhiêu m ^ 2 vải bạt để dựng lều đó không tính các mép và nếp gấp của lều` · đọc `câu [?] [?] [?] [?] [?]`
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `khối đa diện nằm ngang, trông giống lăng trụ hoặc mái nhà/lều (không chắc)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Hình nằm ở phía dưới bên trái, bên dưới các dòng chữ; Phần bên trái hình có nhiều cạnh giao nhau, từ đó có các cạnh dài kéo sang phải`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Hình nằm ở phía dưới bên trái, bên dưới các dòng chữ; Phần bên trái hình có nhiều cạnh giao nhau, từ đó có các cạnh dài kéo sang phải`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem H  · đọc ``
- hình sót: net-dut BB'  · đọc ``
- hình sót: net-dut B'C'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: so-do AH 1,2m · đọc ``
- hình sót: so-do BC 3,2m · đọc ``
- hình sót: so-do CC' 5m · đọc ``
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- ký hiệu khác: Có vài chữ hoặc số nhỏ quanh hình nhưng không đọc được

### I125__mo1
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ tam giác ABC.A′B′C′ (đề ghi là lăng trụ đứng), vẽ nằm ngang`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; Tam giác ABC là đáy ở phía trước bên trái, tam giác A′B′C′ là đáy còn lại ở phía sau bên phải; A, A′ ở phía trên; B, C, C′, B′ tạo thành mặt đáy dưới của lều; Các cạnh bên là AA′, BB′, CC′; Nét liền: AB, AC, BC, AH, AA′, A′C′, CC′`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; Tam giác ABC là đáy ở phía trước bên trái, tam giác A′B′C′ là đáy còn lại ở phía sau bên phải; A, A′ ở phía trên; B, C, C′, B′ tạo thành mặt đáy dưới của lều; Các cạnh bên là AA′, BB′, CC′; Nét liền: AB, AC, BC, AH, AA′, A′C′, CC′`
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước vẽ song song phía dưới BC, có vạch chặn ở hai đầu
- ký hiệu khác: BH và HC mỗi đoạn có một gạch đánh dấu

### I125__mo2
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A′B′C′, đặt nằm ngang`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Tam giác ABC là đáy phía trước bên trái, tam giác A′B′C′ là đáy phía sau bên phải; A là đỉnh trên của tam giác ABC, B ở bên trái, C ở bên phải và thấp hơn B; H nằm trên đoạn BC, thứ tự B, H, C; Các cạnh bên là AA′, BB′, CC′; BB′, A′B′, B′C′ được vẽ nhạt hơn hẳn các cạnh còn lại`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Tam giác ABC là đáy phía trước bên trái, tam giác A′B′C′ là đáy phía sau bên phải; A là đỉnh trên của tam giác ABC, B ở bên trái, C ở bên phải và thấp hơn B; H nằm trên đoạn BC, thứ tự B, H, C; Các cạnh bên là AA′, BB′, CC′; BB′, A′B′, B′C′ được vẽ nhạt hơn hẳn các cạnh còn lại`
- ký hiệu khác: Đường kích thước vẽ song song với BC, nằm phía dưới BC, có vạch chặn hai đầu, ghi 3,2m
- ký hiệu khác: Một gạch đánh dấu trên BH và một gạch trên HC

### I125__mo3
- chữ có báo: chuẩn `AH` · đọc `A [?]`
- chữ có báo: chuẩn `1,2` · đọc `[?]`
- chữ có báo: chuẩn `3,2` · đọc `[?]`
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A′B′C′, vẽ nằm ngang`
- hình sai: so-do AH 1,2m · đọc `AH = [?] m`
- hình sai: so-do BC 3,2m · đọc `BC = [?] m`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Đáy ABC là tam giác ở đầu bên trái, A ở trên, B bên trái, C ở dưới; Đáy A′B′C′ ở đầu bên phải, A′ ở trên, C′ bên phải, B′ phía trong; H nằm trên đoạn BC, giữa B và C; Đoạn AH nối đỉnh A với H; Các cạnh bên là AA′, BB′, CC′`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Đáy ABC là tam giác ở đầu bên trái, A ở trên, B bên trái, C ở dưới; Đáy A′B′C′ ở đầu bên phải, A′ ở trên, C′ bên phải, B′ phía trong; H nằm trên đoạn BC, giữa B và C; Đoạn AH nối đỉnh A với H; Các cạnh bên là AA′, BB′, CC′`
- hình sót: net-dut BB'  · đọc ``
- hình sót: net-dut B'C'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- ký hiệu khác: Đường kích thước vẽ song song phía dưới BC, có vạch chặn hai đầu, ghi độ dài BC
- ký hiệu khác: Có nét giống ký hiệu nhỏ tại đỉnh C, giữa các cạnh đi từ C (không đọc rõ)
- ký hiệu khác: Có vết giống ký hiệu trên cạnh AC (không đọc rõ)
- ký hiệu khác: Các cạnh BB′, A′B′, B′C′ được vẽ nhạt hơn các cạnh còn lại (không rõ nét liền hay nét đứt)

### I125__nen1
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ tam giác ABC.A'B'C' (đề ghi là lăng trụ đứng), vẽ nằm ngang`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'; Tam giác ABC là đáy ở đầu bên trái (phía trước), tam giác A'B'C' là đáy ở đầu bên phải (phía sau); A ở trên cạnh BC, A' ở trên cạnh B'C'; Các cạnh bên là AA', BB', CC'`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'; Tam giác ABC là đáy ở đầu bên trái (phía trước), tam giác A'B'C' là đáy ở đầu bên phải (phía sau); A ở trên cạnh BC, A' ở trên cạnh B'C'; Các cạnh bên là AA', BB', CC'`
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước riêng, vẽ phía dưới và gần song song với BC, có vạch chặn ở hai đầu
- ký hiệu khác: BH và HC mỗi đoạn có một gạch đánh dấu giống nhau

### I125__nen2
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ tam giác ABC.A'B'C' (đề ghi là lăng trụ đứng), vẽ nằm ngang trên mặt bên`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, thứ tự B, H, C; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'; Tam giác ABC là đáy ở phía trước bên trái, tam giác A'B'C' là đáy ở phía sau bên phải; A, A' là các đỉnh phía trên; B, C, C', B' là các đỉnh của mặt dưới; AA', BB', CC' là các cạnh bên`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, thứ tự B, H, C; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'; Tam giác ABC là đáy ở phía trước bên trái, tam giác A'B'C' là đáy ở phía sau bên phải; A, A' là các đỉnh phía trên; B, C, C', B' là các đỉnh của mặt dưới; AA', BB', CC' là các cạnh bên`
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước vẽ riêng phía dưới, chạy dọc theo cạnh BC, có vạch chặn ở hai đầu
- ký hiệu khác: BH và HC mỗi đoạn có một gạch đánh dấu giống nhau

### I125__rung1
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ tam giác ABC.A'B'C' (đề ghi là lăng trụ đứng), vẽ ở tư thế nằm như cái lều`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; Tam giác ABC là mặt đầu phía trước bên trái, A là đỉnh trên, B bên trái, C bên phải và thấp hơn B; Tam giác A'B'C' là mặt đầu phía sau bên phải; AA', BB', CC' là các cạnh bên; AA' là cạnh nóc ở trên cùng; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; Tam giác ABC là mặt đầu phía trước bên trái, A là đỉnh trên, B bên trái, C bên phải và thấp hơn B; Tam giác A'B'C' là mặt đầu phía sau bên phải; AA', BB', CC' là các cạnh bên; AA' là cạnh nóc ở trên cùng; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'`
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước vẽ song song với BC, phía dưới BC, có vạch chặn ở hai đầu ứng với B và C

### I125__rung2
- chữ có báo: chuẩn `cái lều ở trại ở khu du lịch có dạng lăng trụ đứng tam giác có các kích thước trên hình` · đọc `[?]`
- chữ có báo: chuẩn `1,2` · đọc `[?]`
- chữ có báo: chuẩn `3,2` · đọc `[?]`
- chữ có báo: chuẩn `tính` · đọc `[?]`
- chữ có báo: chuẩn `ở bên trong` · đọc `[?]`
- chữ có báo: chuẩn `cần phải có ít nhất` · đọc `[?]`
- chữ có báo: chuẩn `m ^ 2 vải bạt để dựng lều đó` · đọc `[?]`
- chữ có báo: chuẩn `tính các mép và nếp gấp của lều` · đọc `[?]`
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ tam giác ABC.A′B′C′ đặt nằm (một mặt bên BCC′B′ làm đáy dưới)`
- hình sai: so-do AH 1,2m · đọc `AH = [?] m`
- hình sai: so-do BC 3,2m · đọc `BC = [?] m`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Tam giác ABC là mặt đầu phía trước bên trái, A ở trên, B bên trái, C ở dưới; Tam giác A′B′C′ là mặt đầu phía sau bên phải, A′ ở trên, B′ khuất ở trong, C′ bên phải; Các cạnh bên là AA′, BB′, CC′; H nằm trên đoạn BC, đoạn AH nối từ A xuống H; Các cạnh AB, AC, BC, AA′, CC′, A′C′ vẽ nét liền`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Tam giác ABC là mặt đầu phía trước bên trái, A ở trên, B bên trái, C ở dưới; Tam giác A′B′C′ là mặt đầu phía sau bên phải, A′ ở trên, B′ khuất ở trong, C′ bên phải; Các cạnh bên là AA′, BB′, CC′; H nằm trên đoạn BC, đoạn AH nối từ A xuống H; Các cạnh AB, AC, BC, AA′, CC′, A′C′ vẽ nét liền`
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- ký hiệu khác: Đường ghi kích thước vẽ song song với BC, nằm phía dưới BC, có đường gióng ở hai đầu
- ký hiệu khác: Có một ký hiệu nhỏ hình ô ở đỉnh C, giống dấu vuông góc, chưa rõ giữa hai cạnh nào

### I125__rung3
- chữ có báo: chuẩn `AH` · đọc `[?]`
- chữ có báo: chuẩn `1,2 m BC` · đọc `[?] [?]`
- chữ có báo: chuẩn `3,2 m CC'` · đọc `[?] [?]`
- chữ có báo: chuẩn `5 m` · đọc `[?]`
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác, nằm ngang (cái lều)`
- hình sai: so-do AH 1,2m · đọc `AH = [?] m`
- hình sai: so-do BC 3,2m · đọc `BC = [?] m`
- hình sai: so-do CC' 5m · đọc `CC′ = [?] m`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Tam giác ABC là đáy ở mặt trước, A ở trên, B bên trái, C bên phải và thấp hơn B; Tam giác A′B′C′ là đáy ở phía sau, lệch sang phải và lên trên; H nằm trên đoạn BC, giữa B và C; đoạn AH nối đỉnh A xuống H; AA′ là cạnh nóc lều; BB′ và CC′ là hai cạnh bên ở mặt đất`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Tam giác ABC là đáy ở mặt trước, A ở trên, B bên trái, C bên phải và thấp hơn B; Tam giác A′B′C′ là đáy ở phía sau, lệch sang phải và lên trên; H nằm trên đoạn BC, giữa B và C; đoạn AH nối đỉnh A xuống H; AA′ là cạnh nóc lều; BB′ và CC′ là hai cạnh bên ở mặt đất`
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- ký hiệu khác: Có đường ghi kích thước song song với BC, nằm phía dưới BC, có vạch chặn ở hai đầu
- ký hiệu khác: Có các vạch ngắn trên BH và HC, có vẻ là dấu bằng nhau (ảnh mờ, chưa chắc)

### I125__thu1
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A'B'C' (vẽ nằm ngang, hai đáy là tam giác ABC và A'B'C')`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; A là đỉnh trên của tam giác đáy phía trước bên trái ABC; B ở bên trái, C ở dưới bên phải; A', B', C' lần lượt tương ứng với A, B, C ở đáy phía sau bên phải; A' ở trên cùng, C' ở ngoài cùng bên phải, B' nằm bên trong hình`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; A là đỉnh trên của tam giác đáy phía trước bên trái ABC; B ở bên trái, C ở dưới bên phải; A', B', C' lần lượt tương ứng với A, B, C ở đáy phía sau bên phải; A' ở trên cùng, C' ở ngoài cùng bên phải, B' nằm bên trong hình`
- ký hiệu khác: Đoạn kích thước có mũi tên hai đầu vẽ song song phía dưới BC, ghi 3,2m
- ký hiệu khác: Các đoạn AB, AC, BC, AH, AA', CC', A'C' vẽ nét liền

### I125__thu2
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `lăng trụ đứng tam giác ABC.A′B′C′ (hình cái lều, đặt nằm, hai đáy là hai tam giác)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Tam giác ABC là mặt đầu phía trước, bên trái; A ở trên, B bên trái, C bên phải và thấp hơn B; Tam giác A′B′C′ là mặt đầu phía sau, bên phải; H nằm trên đoạn BC, giữa B và C; Các cạnh bên là AA′, BB′, CC′; Các đoạn AB, AC, BC, AH, AA′, CC′, A′C′ vẽ nét liền`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Tam giác ABC là mặt đầu phía trước, bên trái; A ở trên, B bên trái, C bên phải và thấp hơn B; Tam giác A′B′C′ là mặt đầu phía sau, bên phải; H nằm trên đoạn BC, giữa B và C; Các cạnh bên là AA′, BB′, CC′; Các đoạn AB, AC, BC, AH, AA′, CC′, A′C′ vẽ nét liền`
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``
- ký hiệu khác: Số đo 3,2m ghi bằng đường kích thước đặt phía dưới, song song với BC

### I125__thu3
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A′B′C′ đặt nằm (hai đáy là tam giác ABC và A′B′C′)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Tam giác ABC là đáy phía trước, bên trái; A ở trên, B ở dưới bên trái, C ở dưới; Tam giác A′B′C′ là đáy phía sau, bên phải; H nằm trên đoạn BC, giữa B và C; AH nối đỉnh A với H`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Tam giác ABC là đáy phía trước, bên trái; A ở trên, B ở dưới bên trái, C ở dưới; Tam giác A′B′C′ là đáy phía sau, bên phải; H nằm trên đoạn BC, giữa B và C; AH nối đỉnh A với H`
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``

### I125__thu4
- chữ có báo: chuẩn `AH` · đọc `[?]`
- chữ có báo: chuẩn `1,2` · đọc `[?]`
- chữ có báo: chuẩn `BC` · đọc `[?]`
- chữ có báo: chuẩn `3,2` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `ở` · đọc `hè`
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `lăng trụ đứng tam giác (hình cái lều nằm ngang)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `Hình nằm bên phải phần chữ, gồm hai đáy tam giác và các cạnh bên chạy dọc theo chiều dài lều`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `Hình nằm bên phải phần chữ, gồm hai đáy tam giác và các cạnh bên chạy dọc theo chiều dài lều`
- hình sót: diem H  · đọc ``
- hình sót: net-dut BB'  · đọc ``
- hình sót: net-dut B'C'  · đọc ``
- hình sót: net-dut A'B'  · đọc ``
- hình sót: so-do AH 1,2m · đọc ``
- hình sót: so-do BC 3,2m · đọc ``
- hình sót: so-do CC' 5m · đọc ``
- hình sót: bang-nhau BH HC  · đọc ``
- hình sót: vuong-goc AHC  · đọc ``
- hình sót: vuong-goc ACC'  · đọc ``

### I125__toi1
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ tam giác ABC.A'B'C' (đề ghi là lăng trụ đứng), vẽ nằm ngang`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; AH là đoạn nét liền từ A xuống H; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'; Tam giác ABC là đáy ở đầu bên trái (phía trước), tam giác A'B'C' là đáy ở đầu bên phải (phía sau); A và A' ở phía trên; B, C, B', C' ở phía dưới; AA', BB', CC' là ba cạnh bên nối hai đáy`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; AH là đoạn nét liền từ A xuống H; Các đoạn nét liền: AB, AC, BC, AH, AA', A'C', CC'; Tam giác ABC là đáy ở đầu bên trái (phía trước), tam giác A'B'C' là đáy ở đầu bên phải (phía sau); A và A' ở phía trên; B, C, B', C' ở phía dưới; AA', BB', CC' là ba cạnh bên nối hai đáy`
- ký hiệu khác: Đoạn ghi kích thước 3,2m vẽ riêng bên dưới, song song với BC, có vạch chặn ở hai đầu ứng với B và C
- ký hiệu khác: BH và HC mỗi đoạn có một gạch đánh dấu

### I125__toi2
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `lăng trụ đứng tam giác ABC.A′B′C′, vẽ nằm ngang (hai đáy là tam giác ABC và A′B′C′)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; Các đoạn vẽ liền: AB, AC, BC, AH, AA′, A′C′, CC′; Tam giác ABC ở đầu bên trái, A ở trên, B bên trái, C ở dưới; Tam giác A′B′C′ ở đầu bên phải, phía sau; A′ ở trên, B′ bên trong hình, C′ ngoài cùng bên phải; AA′, BB′, CC′ là các cạnh bên`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; Các đoạn vẽ liền: AB, AC, BC, AH, AA′, A′C′, CC′; Tam giác ABC ở đầu bên trái, A ở trên, B bên trái, C ở dưới; Tam giác A′B′C′ ở đầu bên phải, phía sau; A′ ở trên, B′ bên trong hình, C′ ngoài cùng bên phải; AA′, BB′, CC′ là các cạnh bên`
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước vẽ song song phía dưới BC, có vạch chặn ở hai đầu, ứng với cả đoạn BC
- ký hiệu khác: BH và HC mỗi đoạn có một gạch đánh dấu

### I125__toi3
- hình người đọc: khoi  lều hình lăng trụ đứng tam giác ABC.A'B'C' · đọc `hình lăng trụ đứng tam giác ABC.A′B′C′ (cái lều, nằm ngang)`
- hình người đọc: vi-tri  H nằm trên BC · đọc `H nằm trên đoạn BC, giữa B và C; AH là đoạn kẻ từ A xuống cạnh BC; Tam giác ABC là mặt đáy ở phía trước, bên trái; tam giác A′B′C′ là mặt đáy ở phía sau, bên phải; A và A′ ở trên cao; B, C, B′, C′ ở phía dưới; Các cạnh bên AA′, BB′, CC′ đi từ trái sang phải, hướng lên trên`
- hình người đọc: vi-tri  lăng trụ đặt nằm: cạnh bên AA', BB', CC' nằm ngang · đọc `H nằm trên đoạn BC, giữa B và C; AH là đoạn kẻ từ A xuống cạnh BC; Tam giác ABC là mặt đáy ở phía trước, bên trái; tam giác A′B′C′ là mặt đáy ở phía sau, bên phải; A và A′ ở trên cao; B, C, B′, C′ ở phía dưới; Các cạnh bên AA′, BB′, CC′ đi từ trái sang phải, hướng lên trên`
- hình sót: bang-nhau BH HC  · đọc ``
- ký hiệu khác: Số 3,2m ghi trên một đường kích thước vẽ song song phía dưới BC, có vạch chặn ở hai đầu
- ký hiệu khác: Trên BH và HC dường như có vạch gạch nhỏ, nhìn không rõ

### I138__che2
- chữ có báo: chuẩn `cho hình lập phương ABCD A'B'C'D'` · đọc `câu [?] B'C'D'`
- chữ có báo: chuẩn `tính cô - sin của góc giữa hai đường` · đọc `[?] ờng`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `khối hộp tám đỉnh ABCD.A′B′C′D′ (loại khối ghi trong đề bị che)`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `ABCD là mặt dưới, A′B′C′D′ là mặt trên; A′ ở trên A, B′ ở trên B, C′ ở trên C, D′ ở trên D; Mặt trước là CDD′C′ (D bên trái, C bên phải); mặt sau là ABB′A′ (A bên trái, B bên phải); M nằm trên đoạn DD′, giữa D và D′; B′C là đường chéo của mặt bên phải BCC′B′; C′M nối C′ với M, nằm trên mặt trước CDD′C′`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `ABCD là mặt dưới, A′B′C′D′ là mặt trên; A′ ở trên A, B′ ở trên B, C′ ở trên C, D′ ở trên D; Mặt trước là CDD′C′ (D bên trái, C bên phải); mặt sau là ABB′A′ (A bên trái, B bên phải); M nằm trên đoạn DD′, giữa D và D′; B′C là đường chéo của mặt bên phải BCC′B′; C′M nối C′ với M, nằm trên mặt trước CDD′C′`
- ký hiệu khác: Các đỉnh và điểm M được đánh dấu bằng chấm tròn nhỏ
- ký hiệu khác: Nét liền: A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD, B′C, C′M
- che : người đọc · model hỏi: Phần bị che ở dòng 1 viết gì: khối ABCD.A′B′C′D′ là hình lập phương, hình hộp chữ nhật hay hình khác, và có cho số đo nào không? / Đề yêu cầu tính đại lượng nào của hai đường thẳng B′C và C′M (ví dụ côsin góc, khoảng cách)? / Đây là câu số mấy?

### I138__dt1
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Mặt đáy ABCD ở dưới, mặt A′B′C′D′ ở trên; A′, B′, C′, D′ lần lượt nằm trên A, B, C, D; Mặt CDD′C′ ở phía trước; A và A′ ở phía sau; D ở trước bên trái, C ở trước bên phải, B ở sau bên phải, A ở sau bên trái; M nằm trên đoạn DD′, giữa D và D′; C′M nằm trên mặt trước CDD′C′; B′C là đường chéo của mặt bên phải BCC′B′`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Mặt đáy ABCD ở dưới, mặt A′B′C′D′ ở trên; A′, B′, C′, D′ lần lượt nằm trên A, B, C, D; Mặt CDD′C′ ở phía trước; A và A′ ở phía sau; D ở trước bên trái, C ở trước bên phải, B ở sau bên phải, A ở sau bên trái; M nằm trên đoạn DD′, giữa D và D′; C′M nằm trên mặt trước CDD′C′; B′C là đường chéo của mặt bên phải BCC′B′`
- ký hiệu khác: Các đỉnh và điểm M được đánh dấu bằng chấm đậm
- ký hiệu khác: Đoạn nét liền: A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD, C′M, B′C

### I138__dt2
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `10` · đọc `[?]`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Đáy dưới ABCD: D ở phía trước bên trái, C ở phía trước bên phải, B ở phía sau bên phải, A ở phía sau bên trái (bị khuất); Đáy trên A'B'C'D' nằm phía trên: D' trước trái, C' trước phải, B' sau phải, A' sau trái; A', B', C', D' lần lượt nằm trên A, B, C, D; M nằm trên cạnh DD', giữa D và D'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Đáy dưới ABCD: D ở phía trước bên trái, C ở phía trước bên phải, B ở phía sau bên phải, A ở phía sau bên trái (bị khuất); Đáy trên A'B'C'D' nằm phía trên: D' trước trái, C' trước phải, B' sau phải, A' sau trái; A', B', C', D' lần lượt nằm trên A, B, C, D; M nằm trên cạnh DD', giữa D và D'`
- ký hiệu khác: Vẽ đoạn MC' nối M với C'
- ký hiệu khác: Vẽ đoạn B'C là đường chéo của mặt BCC'B'

### I138__dt3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `A'B'C'D'` · đọc `[?]`
- chữ có báo: chuẩn `DD'` · đọc `[?]`
- chữ có báo: chuẩn `-` · đọc ``
- chữ có báo: chuẩn `B'C` · đọc `[?]`
- chữ có báo: chuẩn `C'M 1 / √ 10 1 / 3 1 / √ 3 2 √ 2 / 9` · đọc `[?] [?] [?] [?] [?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Hình vẽ nằm dưới hai dòng đề, phía trên và giữa các phương án; Điểm ghi M có vẻ nằm khoảng giữa một cạnh bên thẳng đứng ở phía trái hình`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Hình vẽ nằm dưới hai dòng đề, phía trên và giữa các phương án; Điểm ghi M có vẻ nằm khoảng giữa một cạnh bên thẳng đứng ở phía trái hình`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình bịa: diem [?] (tên 8 đỉnh không đọc được)
- ký hiệu khác: Trong hình có vài đoạn nối chéo, do ảnh mờ nên không xác định được hai đầu mút và nét liền hay đứt

### I138__mo1
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `A′B′C′D′ là mặt trên, ABCD là mặt dưới; A′ ở trên A, B′ trên B, C′ trên C, D′ trên D; Mặt trước là DCC′D′: D bên trái, C bên phải; Mặt sau là ABB′A′: A bên trái, B bên phải; M nằm trên cạnh DD′, giữa D và D′; B′C là đường chéo của mặt bên phải BCC′B′`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `A′B′C′D′ là mặt trên, ABCD là mặt dưới; A′ ở trên A, B′ trên B, C′ trên C, D′ trên D; Mặt trước là DCC′D′: D bên trái, C bên phải; Mặt sau là ABB′A′: A bên trái, B bên phải; M nằm trên cạnh DD′, giữa D và D′; B′C là đường chéo của mặt bên phải BCC′B′`
- ký hiệu khác: Các đoạn nét liền: A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD
- ký hiệu khác: Đoạn C′M và đoạn B′C được vẽ nét liền
- ký hiệu khác: Các điểm được đánh dấu bằng chấm tròn

### I138__mo2
- chữ có báo: chuẩn `3` · đọc `[?]`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `A'B'C'D' là mặt trên, ABCD là mặt đáy; Mặt trước là DCC'D', với D, D' bên trái và C, C' bên phải; A, A' ở phía sau bên trái; B, B' ở phía sau bên phải; M nằm trên đoạn DD', giữa D và D'; Các đoạn nét liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD, B'C, C'M`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `A'B'C'D' là mặt trên, ABCD là mặt đáy; Mặt trước là DCC'D', với D, D' bên trái và C, C' bên phải; A, A' ở phía sau bên trái; B, B' ở phía sau bên phải; M nằm trên đoạn DD', giữa D và D'; Các đoạn nét liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD, B'C, C'M`
- ký hiệu khác: Các điểm được đánh dấu bằng chấm tròn
- ký hiệu khác: Có vẽ đoạn B'C (nét liền, đường chéo mặt BCC'B')
- ký hiệu khác: Có vẽ đoạn C'M (nét liền)

### I138__mo3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `10` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3 2` · đọc `[?] [?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Mặt đáy ABCD ở dưới, mặt A'B'C'D' ở trên; A', B', C', D' lần lượt nằm thẳng đứng phía trên A, B, C, D; D (trái) và C (phải) ở phía trước; A (trái) và B (phải) ở phía sau; M nằm trên cạnh DD'; Các cạnh AA', AB, AD trông nhạt hơn các cạnh khác; ảnh mờ nên không xác định được là nét đứt hay nét liền`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Mặt đáy ABCD ở dưới, mặt A'B'C'D' ở trên; A', B', C', D' lần lượt nằm thẳng đứng phía trên A, B, C, D; D (trái) và C (phải) ở phía trước; A (trái) và B (phải) ở phía sau; M nằm trên cạnh DD'; Các cạnh AA', AB, AD trông nhạt hơn các cạnh khác; ảnh mờ nên không xác định được là nét đứt hay nét liền`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- ký hiệu khác: Có vẽ đoạn C'M
- ký hiệu khác: Có vẽ đoạn B'C

### I138__nen1
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Đáy dưới là ABCD, đáy trên là A'B'C'D'; các cạnh bên AA', BB', CC', DD' thẳng đứng trên hình; Mặt trước là CDD'C': D dưới bên trái, C dưới bên phải, D' trên bên trái, C' trên bên phải; Mặt sau là ABB'A': A bên trái, B bên phải, lệch lên trên và sang phải so với D, C; M nằm trên đoạn DD', giữa D và D'; C'M nằm trên mặt trước CDD'C'; B'C là đường chéo của mặt bên phải BCC'B'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Đáy dưới là ABCD, đáy trên là A'B'C'D'; các cạnh bên AA', BB', CC', DD' thẳng đứng trên hình; Mặt trước là CDD'C': D dưới bên trái, C dưới bên phải, D' trên bên trái, C' trên bên phải; Mặt sau là ABB'A': A bên trái, B bên phải, lệch lên trên và sang phải so với D, C; M nằm trên đoạn DD', giữa D và D'; C'M nằm trên mặt trước CDD'C'; B'C là đường chéo của mặt bên phải BCC'B'`
- ký hiệu khác: Đoạn C'M được vẽ nét liền
- ký hiệu khác: Đoạn B'C được vẽ nét liền

### I138__nen2
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `A'B'C'D' là mặt trên, ABCD là mặt dưới; Mặt trước là CDD'C': D' ở trên bên trái, C' ở trên bên phải, D ở dưới bên trái, C ở dưới bên phải; Mặt sau là ABB'A': A, A' ở phía sau bên trái; B, B' ở phía sau bên phải; A' nằm trên A, B' trên B, C' trên C, D' trên D; M nằm trên đoạn DD', giữa D và D'; Các đoạn vẽ liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD, B'C, C'M; B'C là đường chéo của mặt bên phải BCC'B'; C'M nằm trên mặt trước CDD'C'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `A'B'C'D' là mặt trên, ABCD là mặt dưới; Mặt trước là CDD'C': D' ở trên bên trái, C' ở trên bên phải, D ở dưới bên trái, C ở dưới bên phải; Mặt sau là ABB'A': A, A' ở phía sau bên trái; B, B' ở phía sau bên phải; A' nằm trên A, B' trên B, C' trên C, D' trên D; M nằm trên đoạn DD', giữa D và D'; Các đoạn vẽ liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD, B'C, C'M; B'C là đường chéo của mặt bên phải BCC'B'; C'M nằm trên mặt trước CDD'C'`
- ký hiệu khác: Các đỉnh và điểm M được đánh dấu bằng chấm tròn

### I138__rung1
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Đáy dưới ABCD, đáy trên A'B'C'D'; các cạnh bên AA', BB', CC', DD' thẳng đứng; Đáy dưới: D ở trước bên trái, C ở trước bên phải, B ở sau bên phải, A ở sau bên trái; Đáy trên: D' ở trước bên trái, C' ở trước bên phải, B' ở sau bên phải, A' ở sau bên trái; M nằm trên đoạn DD', giữa D và D'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Đáy dưới ABCD, đáy trên A'B'C'D'; các cạnh bên AA', BB', CC', DD' thẳng đứng; Đáy dưới: D ở trước bên trái, C ở trước bên phải, B ở sau bên phải, A ở sau bên trái; Đáy trên: D' ở trước bên trái, C' ở trước bên phải, B' ở sau bên phải, A' ở sau bên trái; M nằm trên đoạn DD', giữa D và D'`
- ký hiệu khác: Đoạn C'M được vẽ nét liền
- ký hiệu khác: Đoạn B'C được vẽ nét liền

### I138__rung2
- chữ có báo: chuẩn `B'C` · đọc `B [?] C`
- chữ có báo: chuẩn `C'M` · đọc `C [?] M`
- chữ có báo: chuẩn `10` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Mặt trên là A'B'C'D': A' phía sau bên trái, B' phía sau bên phải, C' phía trước bên phải, D' phía trước bên trái; Mặt dưới là ABCD: A phía sau bên trái, B phía sau bên phải, C phía trước bên phải, D phía trước bên trái; M nằm trên cạnh DD', giữa D và D'; C'M nối đỉnh C' với điểm M, nằm trên mặt trước CDD'C'; B'C nối đỉnh B' với đỉnh C, là đường chéo của mặt bên phải BCC'B'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Mặt trên là A'B'C'D': A' phía sau bên trái, B' phía sau bên phải, C' phía trước bên phải, D' phía trước bên trái; Mặt dưới là ABCD: A phía sau bên trái, B phía sau bên phải, C phía trước bên phải, D phía trước bên trái; M nằm trên cạnh DD', giữa D và D'; C'M nối đỉnh C' với điểm M, nằm trên mặt trước CDD'C'; B'C nối đỉnh B' với đỉnh C, là đường chéo của mặt bên phải BCC'B'`
- ký hiệu khác: Đoạn C'M được vẽ nét liền
- ký hiệu khác: Đoạn B'C được vẽ nét liền

### I138__rung3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `1` · đọc `[?]`
- chữ có báo: chuẩn `√ 10 1` · đọc `[?] [?]`
- chữ có báo: chuẩn `3 1` · đọc `[?] [?]`
- chữ có báo: chuẩn `√ 3 2 √ 2` · đọc `[?] [?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Mặt trước là DCC'D': D dưới trái, C dưới phải, C' trên phải, D' trên trái; Mặt sau là ABB'A': A dưới trái (đỉnh khuất), B dưới phải, B' trên phải, A' trên trái; Mặt ABCD ở dưới, mặt A'B'C'D' ở trên; mặt sau lệch lên trên và sang phải so với mặt trước; M nằm trên cạnh DD' (cạnh đứng phía trước bên trái); MC' nằm trên mặt trước DCC'D'; B'C nằm trên mặt bên phải BCC'B'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Mặt trước là DCC'D': D dưới trái, C dưới phải, C' trên phải, D' trên trái; Mặt sau là ABB'A': A dưới trái (đỉnh khuất), B dưới phải, B' trên phải, A' trên trái; Mặt ABCD ở dưới, mặt A'B'C'D' ở trên; mặt sau lệch lên trên và sang phải so với mặt trước; M nằm trên cạnh DD' (cạnh đứng phía trước bên trái); MC' nằm trên mặt trước DCC'D'; B'C nằm trên mặt bên phải BCC'B'`
- ký hiệu khác: Đoạn MC' vẽ nét liền
- ký hiệu khác: Đoạn B'C vẽ nét liền

### I138__thu1
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `M nằm trên cạnh DD′, giữa D và D′; Mặt DCC′D′ ở phía trước: D dưới trái, C dưới phải, D′ trên trái, C′ trên phải; Mặt ABB′A′ ở phía sau: A dưới trái, B dưới phải, A′ trên trái, B′ trên phải; ABCD là mặt đáy dưới, A′B′C′D′ là mặt đáy trên`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `M nằm trên cạnh DD′, giữa D và D′; Mặt DCC′D′ ở phía trước: D dưới trái, C dưới phải, D′ trên trái, C′ trên phải; Mặt ABB′A′ ở phía sau: A dưới trái, B dưới phải, A′ trên trái, B′ trên phải; ABCD là mặt đáy dưới, A′B′C′D′ là mặt đáy trên`
- ký hiệu khác: Các đoạn nét liền: A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD
- ký hiệu khác: Đoạn C′M và đoạn B′C được vẽ nét liền

### I138__thu2
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `ABCD là đáy dưới, A'B'C'D' là đáy trên; AA', BB', CC', DD' là các cạnh bên thẳng đứng; Mặt trước là DCC'D': D ở dưới bên trái, C ở dưới bên phải, D' ở trên bên trái, C' ở trên bên phải; Mặt sau là ABB'A': A ở phía sau bên trái, B ở phía sau bên phải; M nằm trên cạnh DD', giữa D và D'; C'M nằm trên mặt trước DCC'D'; B'C là đường chéo của mặt bên phải BCC'B'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `ABCD là đáy dưới, A'B'C'D' là đáy trên; AA', BB', CC', DD' là các cạnh bên thẳng đứng; Mặt trước là DCC'D': D ở dưới bên trái, C ở dưới bên phải, D' ở trên bên trái, C' ở trên bên phải; Mặt sau là ABB'A': A ở phía sau bên trái, B ở phía sau bên phải; M nằm trên cạnh DD', giữa D và D'; C'M nằm trên mặt trước DCC'D'; B'C là đường chéo của mặt bên phải BCC'B'`
- ký hiệu khác: Đoạn C'M được vẽ nét liền
- ký hiệu khác: Đoạn B'C được vẽ nét liền

### I138__thu3
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `ABCD là đáy dưới, A'B'C'D' là đáy trên; A' ở ngay trên A, tương tự với B', C', D'; Mặt trước là DCC'D': D ở dưới bên trái, C ở dưới bên phải; A, B ở phía sau: A nằm phía trong bên trái, B ở bên phải; M nằm trên cạnh DD', giữa D và D'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `ABCD là đáy dưới, A'B'C'D' là đáy trên; A' ở ngay trên A, tương tự với B', C', D'; Mặt trước là DCC'D': D ở dưới bên trái, C ở dưới bên phải; A, B ở phía sau: A nằm phía trong bên trái, B ở bên phải; M nằm trên cạnh DD', giữa D và D'`
- ký hiệu khác: Đoạn C'M được vẽ nét liền trên mặt CDD'C'
- ký hiệu khác: Đoạn B'C được vẽ nét liền trên mặt BCC'B'

### I138__thu4
- chữ có báo: chuẩn `1 / √ 10 1 / 3 1 / √ 3 2 √ 2 / 9` · đọc `[?] [?] [?] [?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `M nằm trên cạnh DD'; Đáy ABCD ở dưới, đáy A'B'C'D' ở trên; Mặt BCC'B' ở phía trước, mặt ADD'A' ở phía sau; B và B' ở bên trái mặt trước, C và C' ở bên phải mặt trước`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `M nằm trên cạnh DD'; Đáy ABCD ở dưới, đáy A'B'C'D' ở trên; Mặt BCC'B' ở phía trước, mặt ADD'A' ở phía sau; B và B' ở bên trái mặt trước, C và C' ở bên phải mặt trước`
- ký hiệu khác: Có vẽ các đoạn B'C và C'M

### I138__toi1
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Mặt trên là A'B'C'D', mặt dưới là ABCD; Mặt trước là DCC'D', mặt sau là ABB'A'; D, D' ở bên trái; C, C' ở bên phải phía trước; A, A' phía sau bên trái; B, B' phía sau bên phải; M nằm trên cạnh DD', giữa D và D'; B'C là đường chéo của mặt bên BCC'B'; C'M nằm trên mặt trước DCC'D'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Mặt trên là A'B'C'D', mặt dưới là ABCD; Mặt trước là DCC'D', mặt sau là ABB'A'; D, D' ở bên trái; C, C' ở bên phải phía trước; A, A' phía sau bên trái; B, B' phía sau bên phải; M nằm trên cạnh DD', giữa D và D'; B'C là đường chéo của mặt bên BCC'B'; C'M nằm trên mặt trước DCC'D'`
- ký hiệu khác: Các đỉnh và điểm M được đánh dấu chấm tròn
- ký hiệu khác: Đoạn B'C và đoạn C'M vẽ nét liền

### I138__toi2
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Mặt đáy ABCD ở dưới, mặt A'B'C'D' ở trên; A' trên A, B' trên B, C' trên C, D' trên D; Mặt CDD'C' ở phía trước, mặt ABB'A' ở phía sau; D và D' ở bên trái phía trước, C và C' ở bên phải phía trước; A và A' ở phía sau bên trái, B và B' ở phía sau bên phải; M nằm trên cạnh DD', giữa D và D'; Các cạnh nét liền: A'B', B'C', C'D', D'A', BC, CD, BB', CC', DD'`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Mặt đáy ABCD ở dưới, mặt A'B'C'D' ở trên; A' trên A, B' trên B, C' trên C, D' trên D; Mặt CDD'C' ở phía trước, mặt ABB'A' ở phía sau; D và D' ở bên trái phía trước, C và C' ở bên phải phía trước; A và A' ở phía sau bên trái, B và B' ở phía sau bên phải; M nằm trên cạnh DD', giữa D và D'; Các cạnh nét liền: A'B', B'C', C'D', D'A', BC, CD, BB', CC', DD'`
- ký hiệu khác: Vẽ đoạn C'M nét liền
- ký hiệu khác: Vẽ đoạn B'C nét liền
- ký hiệu khác: Các đỉnh và điểm M được đánh dấu bằng chấm tròn

### I138__toi3
- chữ IM LẶNG: chuẩn `-` · đọc ``
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  M nằm trên cạnh DD' · đọc `Đáy trên trên hình là A'B'C'D', đáy dưới là ABCD; D'C'CD là mặt trước: D' trên trái, C' trên phải, C dưới phải, D dưới trái; A', B' ở phía sau mặt trên; A, B ở phía sau mặt dưới; A, A' bên trái, B, B' bên phải; M nằm trên cạnh DD', giữa D' và D`
- hình người đọc: vi-tri  có vẽ các đoạn C'M và B'C nét liền · đọc `Đáy trên trên hình là A'B'C'D', đáy dưới là ABCD; D'C'CD là mặt trước: D' trên trái, C' trên phải, C dưới phải, D dưới trái; A', B' ở phía sau mặt trên; A, B ở phía sau mặt dưới; A, A' bên trái, B, B' bên phải; M nằm trên cạnh DD', giữa D' và D`
- ký hiệu khác: Có vẽ đoạn C'M (nét liền)
- ký hiệu khác: Có vẽ đoạn B'C (nét liền)

### I148__che2
- chữ có báo: chuẩn `A'B'C'D' cạnh 4 dm như hình vẽ người ta` · đọc `A'B'C' [?]`
- chữ có báo: chuẩn `qua điểm M thuộc cạnh AD điểm N` · đọc `q [?]`
- chữ có báo: chuẩn `8,5 dm` · đọc `[?]`
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới ABCD: A ở phía sau bên trái, B phía trước bên trái, C phía trước bên phải, D phía sau bên phải; Đáy trên A'B'C'D': A', B', C', D' lần lượt nằm thẳng phía trên A, B, C, D; Mặt BCC'B' là mặt phía trước; N nằm trên cạnh AA', giữa A và A'; M nằm trên cạnh AD, giữa A và D; E nằm trên cạnh CD, giữa C và D; Đường dây đi theo thứ tự E, M, N, B'; Các cạnh A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD vẽ nét liền`
- ký hiệu khác: Đường gấp khúc B'–N–M–E vẽ nét đứt
- che : người đọc · model hỏi: Tên hình lập phương có phải là ABCD.A'B'C'D' không? / Phần bị che ở cuối dòng 1 ghi gì, cạnh hình lập phương dài bao nhiêu? / Sau chữ "đi q" ở dòng 2 ghi đầy đủ là gì (dây đi qua những điểm nào, thuộc cạnh nào)? / Câu này có phương án D không, nếu có thì ghi gì?

### I148__dt1
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `A′B′C′D′ là mặt trên, ABCD là mặt đáy; B, C ở phía trước dưới (B bên trái, C bên phải); A ở phía sau bên trái; D ở phía sau bên phải; A′, B′, C′, D′ lần lượt nằm phía trên A, B, C, D; N nằm trên cạnh AA′, giữa A và A′; M nằm trên cạnh AD, giữa A và D; E nằm trên cạnh CD, giữa C và D; Đường dây đi theo thứ tự E, M, N, B′`
- ký hiệu khác: Đường gấp khúc B′ – N – M – E vẽ nét đứt
- ký hiệu khác: Các cạnh A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD vẽ nét liền

### I148__dt2
- chữ có báo: chuẩn `4` · đọc `[?]`
- chữ có báo: chuẩn `10` · đọc `[?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới ABCD: A phía sau bên trái, B phía trước bên trái, C phía trước bên phải, D phía sau bên phải; Đáy trên A'B'C'D': A', B', C', D' nằm lần lượt phía trên A, B, C, D; E nằm trên cạnh CD; M nằm trên cạnh AD; N nằm trên cạnh AA'; Đường dây đi theo thứ tự E, M, N, B'`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut B'N  · đọc ``
- hình sót: net-dut NM  · đọc ``
- hình sót: net-dut ME  · đọc ``
- ký hiệu khác: Đường gấp khúc B'-N-M-E được vẽ trên hình

### I148__dt3
- chữ có báo: chuẩn `một mô hình trang trí có dạng là` · đọc `[?]`
- chữ có báo: chuẩn `ABCD A'B'C'D'` · đọc `[?]`
- chữ có báo: chuẩn `4 dm như hình vẽ người ta cần nối một đường dây điện đi từ điểm E là trung điểm của CD đi qua điểm M thuộc cạnh AD điểm N thuộc cạnh AA' tới B' độ dài đoạn dây điện ngắn nhất bằng bao nhiêu 10 dm 12 dm 9 dm 8,5 dm` · đọc `[?] [?] [?] [?] [?] [?] [?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình hộp, trông như hình lập phương`
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Hình nằm dưới phần chữ của đề; Có chữ ghi ở các đỉnh và có vẻ có thêm điểm bên trong hay trên cạnh, không đọc được tên`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: diem M  · đọc ``
- hình sót: diem N  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut B'N  · đọc ``
- hình sót: net-dut NM  · đọc ``
- hình sót: net-dut ME  · đọc ``
- ký hiệu khác: Có các đoạn thẳng vẽ bên trong khối, không đọc được nối những điểm nào

### I148__mo1
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới là ABCD, đáy trên là A'B'C'D'; A', B', C', D' lần lượt nằm thẳng trên A, B, C, D; Mặt trước là BCC'B': B dưới trái, C dưới phải, C' trên phải, B' trên trái; A ở phía sau bên trái, D ở phía sau bên phải; M nằm trên đoạn AD, theo thứ tự A, M, D; N nằm trên đoạn AA', theo thứ tự A, N, A'; E nằm trên đoạn CD, theo thứ tự C, E, D; Các cạnh vẽ nét liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD`
- ký hiệu khác: Đường gấp khúc E–M–N–B' được vẽ bằng nét đứt

### I148__mo2
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới là ABCD, đáy trên là A'B'C'D'; A' ở trên A, B' trên B, C' trên C, D' trên D; Mặt trước là BCC'B': B ở dưới bên trái, C ở dưới bên phải; A ở phía sau bên trái, D ở phía sau bên phải; E nằm trên cạnh CD; M nằm trên cạnh AD; N nằm trên cạnh AA'; EM nằm trên mặt ABCD, MN nằm trên mặt ADD'A', NB' nằm trên mặt ABB'A'`
- hình sót: net-dut B'N  · đọc ``
- hình sót: net-dut NM  · đọc ``
- hình sót: net-dut ME  · đọc ``
- ký hiệu khác: Đường gấp khúc nối E – M – N – B' (đường dây điện), gồm các đoạn EM, MN, NB'

### I148__mo3
- chữ có báo: chuẩn `CD` · đọc `[?] D`
- chữ có báo: chuẩn `AD` · đọc `[?] D`
- chữ có báo: chuẩn `AA'` · đọc `[?]`
- chữ có báo: chuẩn `10` · đọc `1 [?]`
- chữ có báo: chuẩn `12` · đọc `1 [?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- chữ có báo: chuẩn `8,5` · đọc `[?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Mặt đáy: B ở trước bên trái, A[?] ở trước bên phải, D[?] ở sau bên phải, C[?] ở sau bên trái; Mặt trên: B' ở trước bên trái, A'[?] ở trước bên phải, D'[?] ở sau bên phải, C'[?] ở sau bên trái; mỗi đỉnh nằm thẳng trên đỉnh đáy cùng tên; N nằm trên cạnh đứng phía sau bên trái (CC' theo cách đặt tên trên), hơi cao hơn trung điểm cạnh đó; M nằm trên cạnh đáy phía sau (CD theo cách đặt tên trên), gần C hơn D; E nằm trên cạnh đáy bên phải (AD theo cách đặt tên trên), khoảng giữa cạnh; Các đoạn nối theo thứ tự B' đến N, N đến M, M đến E`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut B'N  · đọc ``
- hình sót: net-dut NM  · đọc ``
- hình sót: net-dut ME  · đọc ``
- ký hiệu khác: Có đường gấp khúc vẽ nét mảnh, nhạt: B' – N – M – E
- ký hiệu khác: Ảnh mờ nên không phân biệt chắc được nét liền với nét đứt
- ký hiệu khác: Tên các điểm trên hình rất mờ, được đọc theo dáng chữ và cần thầy cô kiểm tra lại

### I148__nen1
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới ABCD: A ở phía sau bên trái, B ở phía trước bên trái, C ở phía trước bên phải, D ở phía sau bên phải; Đáy trên A'B'C'D' nằm trên đáy dưới, A', B', C', D' lần lượt ở trên A, B, C, D; Mặt BCC'B' là mặt phía trước; N nằm trên cạnh AA', giữa A và A'; M nằm trên cạnh AD, giữa A và D; E nằm trên cạnh CD, giữa C và D; Các cạnh nét liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD`
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình bịa: net-dut AA' (gồm AN và NA')
- hình bịa: net-dut AD (gồm AM và MD)
- ký hiệu khác: Đường gấp khúc B'–N–M–E vẽ bằng nét đứt

### I148__nen2
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới là ABCD, đáy trên là A'B'C'D'; các cạnh bên là AA', BB', CC', DD'; Mặt trước là BCC'B' (B ở dưới bên trái, C ở dưới bên phải); A ở phía sau bên trái, D ở phía sau bên phải; A' nằm trên A, B' trên B, C' trên C, D' trên D; Các cạnh nét liền: BC, CD, DD', BB', CC', A'B', B'C', C'D', D'A'; N nằm trên cạnh AA', giữa A và A'; M nằm trên cạnh AD, giữa A và D; E nằm trên cạnh CD, giữa C và D`
- ký hiệu khác: Đường gấp khúc B' – N – M – E vẽ nét đứt (đường dây điện)

### I148__rung1
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới ABCD, đáy trên A'B'C'D'; A' ở trên A, B' trên B, C' trên C, D' trên D; A ở phía sau bên trái, D ở phía sau bên phải, B ở phía trước bên trái, C ở phía trước bên phải; Mặt trước là BCC'B'; N nằm trên cạnh AA', giữa A và A'; M nằm trên cạnh AD, giữa A và D, gần A hơn; E nằm trên cạnh CD, giữa C và D; Thứ tự trên đường dây: B', N, M, E`
- ký hiệu khác: Đường gấp khúc B' - N - M - E được vẽ bằng nét đứt (đường dây điện)

### I148__rung2
- chữ có báo: chuẩn `mô` · đọc `[?]`
- chữ có báo: chuẩn `4 dm` · đọc `[?]`
- chữ có báo: chuẩn `điện đi` · đọc `[?]`
- chữ có báo: chuẩn `E` · đọc `[?]`
- chữ có báo: chuẩn `tới B'` · đọc `rồi [?]`
- chữ có báo: chuẩn `điện` · đọc `[?]`
- chữ có báo: chuẩn `10 dm 12 dm 9 dm 8,5 dm` · đọc `[?] [?] [?] [?]`
- lời văn lệch (người đọc): chuẩn `nối` · đọc `đính`
- lời văn lệch (người đọc): chuẩn `bằng` · đọc `là`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương`
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Mặt trên A'B'C'D': A' phía sau bên trái, D' phía sau bên phải, B' phía trước bên trái, C' phía trước bên phải; Mặt dưới ABCD: A phía sau bên trái, D phía sau bên phải, B phía trước bên trái, C phía trước bên phải; N nằm trên cạnh AA', khoảng gần giữa cạnh; M nằm trên cạnh AD, gần A hơn D; Điểm E [?] nằm trên cạnh CD, khoảng giữa cạnh; Đoạn từ M đến E [?] nằm ở mặt đáy, trông như nét liền; Cạnh AD trông như nét liền`
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut ME  · đọc ``
- ký hiệu khác: Đường gấp khúc nối B', N, M và điểm trên cạnh CD (nhãn đọc được có thể là E)

### I148__rung3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `4` · đọc `[?]`
- chữ có báo: chuẩn `E là trung điểm của CD đi qua` · đọc `[?] [?]`
- chữ có báo: chuẩn `AD` · đọc `[?]`
- chữ có báo: chuẩn `AA'` · đọc `[?]`
- chữ có báo: chuẩn `B'` · đọc `D [?]`
- chữ có báo: chuẩn `10` · đọc `[?]`
- chữ có báo: chuẩn `12` · đọc `[?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- chữ có báo: chuẩn `8,5` · đọc `[?]`
- hình người đọc: khoi  hình lập phương ABCD.A'B'C'D' · đọc `hình lập phương (theo đề), vẽ như một hình hộp`
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Mặt trước là T1T2D2D1, mặt sau là T3T4D4D3; mặt sau vẽ lệch lên trên và sang phải so với mặt trước; P nằm giữa T3 và D3; Q nằm giữa D3 và D4; R nằm giữa D2 và D4; Các cạnh còn lại của khối (ngoài D3T3, D3D4, D3D1) vẽ nét liền`
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: diem M  · đọc ``
- hình sót: diem N  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut B'N  · đọc ``
- hình sót: net-dut NM  · đọc ``
- hình sót: net-dut ME  · đọc ``
- hình bịa: diem T1 (tên [?]): đỉnh trên, mặt trước, bên trái
- hình bịa: diem T2 (tên [?]): đỉnh trên, mặt trước, bên phải
- hình bịa: diem T3 (tên [?]): đỉnh trên, mặt sau, bên trái
- hình bịa: diem T4 (tên [?]): đỉnh trên, mặt sau, bên phải
- hình bịa: diem D1 (tên [?]): đỉnh dưới, mặt trước, bên trái
- hình bịa: diem D2 (tên [?]): đỉnh dưới, mặt trước, bên phải
- hình bịa: diem D3 (tên [?]): đỉnh dưới, mặt sau, bên trái
- hình bịa: diem D4 (tên [?]): đỉnh dưới, mặt sau, bên phải
- hình bịa: diem P (tên [?]): điểm trên cạnh đứng T3D3
- hình bịa: diem Q (tên [?]): điểm trên cạnh đáy D3D4
- hình bịa: diem R (tên [?]): điểm trên cạnh đáy D2D4
- hình bịa: net-dut D3T3
- hình bịa: net-dut D3D4
- hình bịa: net-dut D3D1
- hình bịa: net-dut T1P
- hình bịa: net-dut PQ
- hình bịa: net-dut QR
- ký hiệu khác: T1, T2, T3, T4, D1, D2, D3, D4, P, Q, R là tên tạm do người chép đặt, không in trên hình
- ký hiệu khác: Đường gấp khúc nét đứt T1 → P → Q → R

### I148__thu1
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới là ABCD, đáy trên là A'B'C'D'; các cạnh bên là AA', BB', CC', DD'; B, C, C', B' thuộc mặt phía trước; A, D, D', A' thuộc mặt phía sau; B ở trước bên trái, C ở trước bên phải, D ở sau bên phải, A ở sau bên trái; N nằm trên cạnh AA', thứ tự A, N, A'; M nằm trên cạnh AD, thứ tự A, M, D; E nằm trên cạnh CD, thứ tự C, E, D; Các cạnh vẽ nét liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD`
- ký hiệu khác: Đường gấp khúc B'-N-M-E vẽ nét đứt, biểu diễn đường dây điện

### I148__thu2
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới ABCD: B ở phía trước bên trái, C ở phía trước bên phải, D ở phía sau bên phải, A ở phía sau bên trái; Đáy trên A'B'C'D' nằm phía trên ABCD, các đỉnh A', B', C', D' lần lượt ở trên A, B, C, D; N nằm trên cạnh AA', giữa A và A'; M nằm trên cạnh AD, giữa A và D; E nằm trên cạnh CD, giữa C và D; Đường dây đi theo thứ tự E, M, N, B'`
- ký hiệu khác: Đường gấp khúc B'–N–M–E vẽ bằng nét đứt

### I148__thu3
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `A'B'C'D' là mặt trên, ABCD là mặt đáy dưới; A', B', C', D' lần lượt nằm thẳng phía trên A, B, C, D; A ở phía sau bên trái (đỉnh khuất), D ở phía sau bên phải, C ở phía trước bên phải, B ở phía trước bên trái; M nằm trên đoạn AD; N nằm trên đoạn AA'; E nằm trên đoạn CD; Đường gấp khúc được vẽ theo thứ tự E, M, N, B'`

### I148__thu4
- chữ có báo: chuẩn `4 dm` · đọc `6 [?]`
- chữ có báo: chuẩn `E` · đọc `I I`
- chữ có báo: chuẩn `AA' tới` · đọc `A'D' rồi đến`
- chữ có báo: chuẩn `10 dm` · đọc `16 [?]`
- chữ có báo: chuẩn `dm` · đọc `[?]`
- chữ có báo: chuẩn `dm 8,5 dm` · đọc `[?] [?]`
- hình sót: khoi  hình lập phương ABCD.A'B'C'D' · đọc ``
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem B'  · đọc ``
- hình sót: diem C'  · đọc ``
- hình sót: diem D'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: diem M  · đọc ``
- hình sót: diem N  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut B'N  · đọc ``
- hình sót: net-dut NM  · đọc ``
- hình sót: net-dut ME  · đọc ``

### I148__toi1
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Mặt BCC′B′ ở phía trước: B′ trên trái, C′ trên phải, B dưới trái, C dưới phải; Mặt ADD′A′ ở phía sau: A′ trên, D′ trên phải, A dưới, D dưới phải; A′ và A nằm lệch lên trên, sang phải so với B′ và B; Đáy dưới là ABCD, đáy trên là A′B′C′D′; Các cạnh nét liền: A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD; N nằm trên cạnh AA′; M nằm trên cạnh AD, gần A hơn D; E nằm trên cạnh CD, khoảng giữa đoạn CD`
- ký hiệu khác: Đường gấp khúc B′ – N – M – E vẽ nét đứt

### I148__toi2
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Đáy dưới ABCD, đáy trên A'B'C'D'; A' nằm trên A, B' trên B, C' trên C, D' trên D; Trên hình: B và C ở phía trước (B bên trái, C bên phải), A và D ở phía sau (A bên trái, D bên phải); N nằm trên cạnh AA'; M nằm trên cạnh AD; E nằm trên cạnh CD; Đường dây đi theo thứ tự E, M, N, B'`
- ký hiệu khác: Các cạnh nét liền: A'B', B'C', C'D', D'A', BB', CC', DD', BC, CD
- ký hiệu khác: Đường gấp khúc B' – N – M – E vẽ nét đứt

### I148__toi3
- hình người đọc: vi-tri  E nằm trên CD, M trên AD, N trên AA' · đọc `Mặt BCC'B' ở phía trước, mặt ADD'A' ở phía sau; Mặt đáy ABCD ở dưới, mặt A'B'C'D' ở trên; Ở đáy: B trước trái, C trước phải, D sau phải, A sau trái; E nằm trên cạnh CD; M nằm trên cạnh AD; N nằm trên cạnh AA'`
- ký hiệu khác: Đường gấp khúc B'–N–M–E biểu diễn dây điện

### I157__che2
- chữ có báo: chuẩn `công nghệ hỗ trợ trọng tài` · đọc `[?]`
- chữ có báo: chuẩn `dõi vị trí của quả bóng M cho biết` · đọc `[?] t`
- chữ có báo: chuẩn `mặt cầu S x - 22 ^ 2 + y - 4 ^ 2 + z` · đọc `[?]`
- chữ có báo: chuẩn `của mặt cầu S xuống mặt sân bóng` · đọc `[?] ng`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Đầu mút J của đoạn xanh nằm ở góc dưới bên phải của sân; Quả bóng nằm trong sân, gần vùng cấm địa bên phải, ở phía trên bên trái của J; Đường tròn vàng nằm một phần trong sân (góc dưới bên phải), một phần ngoài sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Đầu mút J của đoạn xanh nằm ở góc dưới bên phải của sân; Quả bóng nằm trong sân, gần vùng cấm địa bên phải, ở phía trên bên trái của J; Đường tròn vàng nằm một phần trong sân (góc dưới bên phải), một phần ngoài sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Đầu mút J của đoạn xanh nằm ở góc dưới bên phải của sân; Quả bóng nằm trong sân, gần vùng cấm địa bên phải, ở phía trên bên trái của J; Đường tròn vàng nằm một phần trong sân (góc dưới bên phải), một phần ngoài sân`
- ký hiệu khác: Sân bóng hình chữ nhật có cạnh dài nằm ngang, vẽ đủ vạch giữa sân, vòng tròn giữa sân, hai vùng cấm địa và hai khung thành ở hai đầu trái, phải
- ký hiệu khác: Một đường tròn màu vàng, nét liền
- ký hiệu khác: Một quả bóng (không ghi tên điểm) vẽ trên đường tròn vàng
- ký hiệu khác: Một đoạn thẳng màu xanh, nét liền, nối quả bóng với điểm ở chữ J
- ký hiệu khác: Chữ J màu xanh ghi ngay dưới đầu mút của đoạn xanh
- ký hiệu khác: Hình không ghi chữ M, I, không vẽ trục toạ độ và không ghi số đo
- che : người đọc · model hỏi: Phần đầu dòng 1, trước chữ "VAR", ghi gì? / Phần đầu dòng 2, trước "M đang nằm trên mặt sân", ghi gì? / Thầy cô cho biết đầy đủ phương trình có vế phải 194 ở dòng 3 (kể cả biến đứng trước "-13")? / J là hình chiếu của tâm I (của hình nào) lên đâu?

### I157__dt1
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `J ở gần góc dưới bên phải của sân, chữ J ghi ngay dưới đầu mút phải của đoạn thẳng; Đầu mút kia của đoạn thẳng nằm trong sân, phía trên bên trái J, gần khu cấm địa bên phải; Đầu mút phía J nằm gần tâm của đường tròn vàng`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `J ở gần góc dưới bên phải của sân, chữ J ghi ngay dưới đầu mút phải của đoạn thẳng; Đầu mút kia của đoạn thẳng nằm trong sân, phía trên bên trái J, gần khu cấm địa bên phải; Đầu mút phía J nằm gần tâm của đường tròn vàng`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `J ở gần góc dưới bên phải của sân, chữ J ghi ngay dưới đầu mút phải của đoạn thẳng; Đầu mút kia của đoạn thẳng nằm trong sân, phía trên bên trái J, gần khu cấm địa bên phải; Đầu mút phía J nằm gần tâm của đường tròn vàng`
- ký hiệu khác: Sân bóng màu xanh có sọc, vẽ đường giữa sân, vòng tròn giữa sân và hai khu cấm địa
- ký hiệu khác: Một đường tròn màu vàng nhạt ở góc dưới bên phải sân, một phần nằm ngoài sân
- ký hiệu khác: Một đoạn thẳng màu xanh dương nét liền nối một chấm nhỏ trên sân (không thấy ghi tên) đến vị trí cạnh chữ J

### I157__dt2
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Nằm bên dưới phần chữ của câu 6, ở khoảng giữa`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Nằm bên dưới phần chữ của câu 6, ở khoảng giữa`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Nằm bên dưới phần chữ của câu 6, ở khoảng giữa`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Mặt cỏ xanh có các dải sọc và vạch kẻ sân; không thấy tên điểm, số đo hay trục toạ độ

### I157__dt3
- chữ có báo: chuẩn `z = 0` · đọc `[?]`
- chữ có báo: chuẩn `22` · đọc `[?]`
- chữ có báo: chuẩn `4` · đọc `[?]`
- chữ có báo: chuẩn `13` · đọc `[?]`
- chữ có báo: chuẩn `194` · đọc `[?]`
- chữ có báo: chuẩn `gọi J` · đọc `với [?]`
- chữ có báo: chuẩn `hình chiếu tâm I` · đọc `[?]`
- chữ có báo: chuẩn `J` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- hình người đọc: khoi  sân bóng đá nhìn từ trên · đọc `ảnh minh họa mặt sân cỏ màu xanh (không phải hình khối)`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Hình nằm giữa trang, ngay dưới phần chữ của Câu 4`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Hình nằm giữa trang, ngay dưới phần chữ của Câu 4`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Hình nằm giữa trang, ngay dưới phần chữ của Câu 4`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Mặt cỏ có các sọc dọc đậm nhạt xen kẽ
- ký hiệu khác: Gần góc dưới bên phải có một đốm sáng nhỏ, không rõ là quả bóng, ký hiệu hay vết trên ảnh

### I157__mo1
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `J là tâm đường tròn, nằm sát góc dưới bên phải của sân, hơi vào phía trong; Chấm nhỏ nằm trên đường tròn, ở trong sân, phía trên bên trái J, gần cạnh trái và cạnh dưới của khu cấm địa bên phải; Phần dưới và phần phải của đường tròn nằm ngoài sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `J là tâm đường tròn, nằm sát góc dưới bên phải của sân, hơi vào phía trong; Chấm nhỏ nằm trên đường tròn, ở trong sân, phía trên bên trái J, gần cạnh trái và cạnh dưới của khu cấm địa bên phải; Phần dưới và phần phải của đường tròn nằm ngoài sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `J là tâm đường tròn, nằm sát góc dưới bên phải của sân, hơi vào phía trong; Chấm nhỏ nằm trên đường tròn, ở trong sân, phía trên bên trái J, gần cạnh trái và cạnh dưới của khu cấm địa bên phải; Phần dưới và phần phải của đường tròn nằm ngoài sân`
- ký hiệu khác: Sân cỏ hình chữ nhật nằm ngang, có sọc xanh đậm nhạt, đường giữa sân, vòng tròn giữa sân, khu cấm địa và khung thành ở hai đầu trái, phải
- ký hiệu khác: Một đường tròn màu vàng nhạt, một phần nằm ngoài sân
- ký hiệu khác: Một đoạn thẳng nét liền màu xanh nối một chấm nhỏ (không thấy ghi tên) với tâm đường tròn
- ký hiệu khác: Chữ J màu xanh ghi ngay dưới, hơi lệch phải so với đầu đoạn thẳng ở tâm đường tròn
- ký hiệu khác: Vài vệt rất mờ ở vùng trắng bên dưới và bên phải sân, không đọc được nội dung

### I157__mo2
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Đầu bên phải của đoạn thẳng nằm gần góc dưới bên phải sân, khoảng tại tâm đường tròn vàng; Chấm xám là đầu bên trái của đoạn thẳng, ở phía trên bên trái đầu kia, trên hoặc sát đường tròn vàng; Chấm xám nằm gần khu cấm địa bên phải, phía dưới`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Đầu bên phải của đoạn thẳng nằm gần góc dưới bên phải sân, khoảng tại tâm đường tròn vàng; Chấm xám là đầu bên trái của đoạn thẳng, ở phía trên bên trái đầu kia, trên hoặc sát đường tròn vàng; Chấm xám nằm gần khu cấm địa bên phải, phía dưới`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Đầu bên phải của đoạn thẳng nằm gần góc dưới bên phải sân, khoảng tại tâm đường tròn vàng; Chấm xám là đầu bên trái của đoạn thẳng, ở phía trên bên trái đầu kia, trên hoặc sát đường tròn vàng; Chấm xám nằm gần khu cấm địa bên phải, phía dưới`
- ký hiệu khác: Sân cỏ màu xanh có sọc dọc và các vạch kẻ sân: vòng tròn giữa sân, vạch giữa sân, hai khu cấm địa
- ký hiệu khác: Đường tròn màu vàng nhạt ở góc dưới bên phải sân, một phần nằm ngoài sân
- ký hiệu khác: Một chấm tròn nhỏ màu xám nằm trên sân, không thấy ghi tên
- ký hiệu khác: Một đoạn thẳng nét liền màu xanh lam nối chấm xám với vị trí gần tâm đường tròn
- ký hiệu khác: Chữ J màu xanh lam đặt ngay dưới đầu bên phải của đoạn thẳng

### I157__mo3
- chữ có báo: chuẩn `13` · đọc `1 [?]`
- chữ có báo: chuẩn `194` · đọc `19 [?]`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Tâm đường tròn nằm gần góc dưới bên phải của sân, hơi thấp hơn mép dưới sân; Chấm nhỏ nằm trong sân, gần góc dưới bên phải; Ký tự màu xanh nhạt nằm ngoài sân, ngay dưới góc dưới bên phải`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Tâm đường tròn nằm gần góc dưới bên phải của sân, hơi thấp hơn mép dưới sân; Chấm nhỏ nằm trong sân, gần góc dưới bên phải; Ký tự màu xanh nhạt nằm ngoài sân, ngay dưới góc dưới bên phải`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Tâm đường tròn nằm gần góc dưới bên phải của sân, hơi thấp hơn mép dưới sân; Chấm nhỏ nằm trong sân, gần góc dưới bên phải; Ký tự màu xanh nhạt nằm ngoài sân, ngay dưới góc dưới bên phải`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Sân cỏ xanh hình chữ nhật, có các sọc dọc đậm nhạt và các vạch sân mờ (vòng tròn giữa sân, khu cấm địa hai bên)
- ký hiệu khác: Một đường tròn nét mảnh màu vàng nhạt, một phần nằm trên sân, phần còn lại nằm ngoài sân
- ký hiệu khác: Một chấm nhỏ màu xám tím trên phía trái đường tròn
- ký hiệu khác: Một đoạn thẳng màu xanh đậm đi từ chấm đó chếch xuống bên phải
- ký hiệu khác: Một ký tự màu xanh nhạt gần tâm đường tròn, hơi lệch xuống dưới, không đọc được

### I157__nen1
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `J là đầu mút của đoạn thẳng tại tâm đường tròn, ở sát góc dưới bên phải của sân; Quả bóng nằm trong sân, ở phía trên bên trái J, gần cạnh trái của vòng cấm địa bên phải và phía dưới vòng cấm địa đó; Phần dưới và phần bên phải của đường tròn nằm ngoài sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `J là đầu mút của đoạn thẳng tại tâm đường tròn, ở sát góc dưới bên phải của sân; Quả bóng nằm trong sân, ở phía trên bên trái J, gần cạnh trái của vòng cấm địa bên phải và phía dưới vòng cấm địa đó; Phần dưới và phần bên phải của đường tròn nằm ngoài sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `J là đầu mút của đoạn thẳng tại tâm đường tròn, ở sát góc dưới bên phải của sân; Quả bóng nằm trong sân, ở phía trên bên trái J, gần cạnh trái của vòng cấm địa bên phải và phía dưới vòng cấm địa đó; Phần dưới và phần bên phải của đường tròn nằm ngoài sân`
- ký hiệu khác: Sân bóng hình chữ nhật màu xanh, chiều dài nằm ngang, có đường giữa sân, vòng tròn giữa sân, hai vòng cấm địa, hai khung thành và bốn cung góc
- ký hiệu khác: Đường tròn màu vàng nhạt ở góc dưới bên phải sân, một phần nằm ngoài sân
- ký hiệu khác: Hình quả bóng nhỏ nằm trên đường tròn, không ghi tên điểm
- ký hiệu khác: Một đoạn thẳng liền nối quả bóng với tâm đường tròn, không ghi độ dài
- ký hiệu khác: Chữ J ghi ngay dưới, hơi lệch phải so với đầu mút của đoạn thẳng tại tâm đường tròn

### I157__nen2
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Quả bóng nằm trên cung tròn, ở trong sân; J nằm phía dưới bên phải quả bóng, ngoài hình chữ nhật sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Quả bóng nằm trên cung tròn, ở trong sân; J nằm phía dưới bên phải quả bóng, ngoài hình chữ nhật sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Quả bóng nằm trên cung tròn, ở trong sân; J nằm phía dưới bên phải quả bóng, ngoài hình chữ nhật sân`
- ký hiệu khác: Sân cỏ xanh hình chữ nhật, cạnh dài nằm ngang, có vạch giữa sân, vòng tròn giữa sân, hai vòng cấm ở hai bên
- ký hiệu khác: Một quả bóng nhỏ ở vùng góc dưới bên phải sân, không ghi tên
- ký hiệu khác: Một cung tròn màu vàng đi qua quả bóng, vòng lên phía trên bên phải tới quá mép phải sân
- ký hiệu khác: Phần còn lại của đường tròn nằm ngoài sân được vẽ rất mờ
- ký hiệu khác: Một đoạn hoặc vệt màu xanh lam đi từ gần quả bóng chéo xuống phía dưới bên phải, về phía chữ J; trên đó có vết giống chữ nhỏ không đọc được
- ký hiệu khác: Chữ J mờ nằm ngoài sân, ngay dưới mép dưới gần góc dưới bên phải
- ký hiệu khác: Vài vết rất mờ ở sát mép dưới ảnh, không đọc được

### I157__rung1
- chữ có báo: chuẩn `S` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `2` · đọc `[?]`
- chữ có báo: chuẩn `S` · đọc `[?]`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Đường tròn nằm ở góc dưới bên phải sân, trùm lên một phần vòng cấm bên phải; Quả bóng nằm trong sân, bên trái góc dưới bên phải; Đầu còn lại của đoạn thẳng nằm gần góc dưới bên phải sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Đường tròn nằm ở góc dưới bên phải sân, trùm lên một phần vòng cấm bên phải; Quả bóng nằm trong sân, bên trái góc dưới bên phải; Đầu còn lại của đoạn thẳng nằm gần góc dưới bên phải sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Đường tròn nằm ở góc dưới bên phải sân, trùm lên một phần vòng cấm bên phải; Quả bóng nằm trong sân, bên trái góc dưới bên phải; Đầu còn lại của đoạn thẳng nằm gần góc dưới bên phải sân`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Sân cỏ xanh sọc dọc, có vạch giữa sân, vòng tròn giữa sân, hai vòng cấm và hai khung thành ở hai đầu trái, phải
- ký hiệu khác: Một đường tròn màu vàng nhạt quanh góc dưới bên phải sân, một phần nằm ngoài sân
- ký hiệu khác: Một vật nhỏ giống quả bóng nằm trên đường tròn, phía bên trái của đường tròn
- ký hiệu khác: Một đoạn thẳng đậm màu xanh ngọc nối từ quả bóng chếch xuống phải về phía giữa đường tròn
- ký hiệu khác: Một nét nhỏ màu xanh nhạt giống mũi tên hay biểu tượng ở ngay dưới đầu phải của đoạn thẳng, không đọc được là gì
- ký hiệu khác: Trên hình không thấy tên điểm, số đo hay trục toạ độ

### I157__rung2
- chữ có báo: chuẩn `13` · đọc `1 [?]`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Hình nằm dưới phần chữ, ở giữa trang; Vòng tròn vàng nhạt chồng lên góc dưới bên phải sân và lấn ra ngoài sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Hình nằm dưới phần chữ, ở giữa trang; Vòng tròn vàng nhạt chồng lên góc dưới bên phải sân và lấn ra ngoài sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Hình nằm dưới phần chữ, ở giữa trang; Vòng tròn vàng nhạt chồng lên góc dưới bên phải sân và lấn ra ngoài sân`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Sân cỏ xanh có sọc dọc, vạch giữa sân, vòng tròn giữa sân và khu cấm địa hai đầu
- ký hiệu khác: Gần góc dưới bên phải sân có một vòng tròn lớn màu vàng nhạt, một vật nhỏ màu xám, một vùng tam giác hoặc hình quạt mờ màu xanh và một vệt nhỏ màu xanh dương; không có chữ chú thích

### I157__rung3
- chữ có báo: chuẩn `22` · đọc `[?]`
- chữ có báo: chuẩn `4` · đọc `[?]`
- chữ có báo: chuẩn `13` · đọc `[?]`
- chữ có báo: chuẩn `194` · đọc `[?]`
- chữ có báo: chuẩn `J` · đọc `[?]`
- chữ có báo: chuẩn `J` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Hình nằm dưới phần chữ, ở giữa ảnh theo chiều ngang`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Hình nằm dưới phần chữ, ở giữa ảnh theo chiều ngang`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Hình nằm dưới phần chữ, ở giữa ảnh theo chiều ngang`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Sân cỏ màu xanh có sọc dọc, các vạch sân rất mờ (vạch giữa sân, vòng tròn giữa sân, khu cấm địa hai bên)
- ký hiệu khác: Một vòng tròn màu vàng nhạt ở góc dưới bên phải, đè một phần lên sân
- ký hiệu khác: Một vệt nhỏ màu xanh lam nằm bên trong vòng tròn vàng, không đọc được là gì

### I157__thu1
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Điểm đánh dấu M nằm trong sân, phía trên bên trái của J; M nằm trên đường tròn vàng; J là đầu dưới bên phải của đoạn thẳng`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Điểm đánh dấu M nằm trong sân, phía trên bên trái của J; M nằm trên đường tròn vàng; J là đầu dưới bên phải của đoạn thẳng`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Điểm đánh dấu M nằm trong sân, phía trên bên trái của J; M nằm trên đường tròn vàng; J là đầu dưới bên phải của đoạn thẳng`
- hình bịa: diem M
- ký hiệu khác: Sân bóng hình chữ nhật nằm ngang, nền xanh sọc dọc, có vạch giữa sân, vòng tròn giữa sân, hai vòng cấm địa ở hai đầu
- ký hiệu khác: Một đường tròn màu vàng nhạt ở khu vực góc dưới bên phải sân, một phần nằm ngoài sân
- ký hiệu khác: Một đoạn thẳng nét liền màu xanh nối điểm đánh dấu nhỏ (M) với điểm J
- ký hiệu khác: Chữ J màu xanh ghi ở ngay dưới góc dưới bên phải sân

### I157__thu2
- hình người đọc: khoi  sân bóng đá nhìn từ trên · đọc `hình phẳng: sân bóng đá hình chữ nhật nhìn từ trên xuống và một đường tròn`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Đường tròn nằm ở góc dưới bên phải sân, một phần lấn ra ngoài mép sân (phía dưới và bên phải); Không thấy ghi tên điểm M, I hay trục Ox, Oy, Oz trên hình`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Đường tròn nằm ở góc dưới bên phải sân, một phần lấn ra ngoài mép sân (phía dưới và bên phải); Không thấy ghi tên điểm M, I hay trục Ox, Oy, Oz trên hình`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Đường tròn nằm ở góc dưới bên phải sân, một phần lấn ra ngoài mép sân (phía dưới và bên phải); Không thấy ghi tên điểm M, I hay trục Ox, Oy, Oz trên hình`
- ký hiệu khác: Sân màu xanh lá, có các vạch kẻ trắng
- ký hiệu khác: Một đường tròn nét mảnh màu nhạt ở khu vực góc dưới bên phải sân
- ký hiệu khác: Chữ J màu xanh ghi ở phía trong đường tròn

### I157__thu3
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Hình nằm dưới phần chữ của Câu 6, ở giữa trang`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Hình nằm dưới phần chữ của Câu 6, ở giữa trang`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Hình nằm dưới phần chữ của Câu 6, ở giữa trang`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Mặt sân màu xanh lá có các vạch kẻ màu trắng: đường biên, đường giữa sân, vòng tròn giữa sân, khu vực cấm địa ở hai đầu

### I157__thu4
- chữ có báo: chuẩn `22` · đọc `[?]`
- chữ có báo: chuẩn `4` · đọc `[?]`
- chữ có báo: chuẩn `194` · đọc `19 [?]`
- chữ có báo: chuẩn `J` · đọc `[?]`
- chữ có báo: chuẩn `J` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- hình người đọc: khoi  sân bóng đá nhìn từ trên · đọc `hình minh hoạ sân bóng đá (hình phẳng, nhìn từ trên xuống)`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Hình nằm dưới phần chữ của câu 6, ở giữa`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Hình nằm dưới phần chữ của câu 6, ở giữa`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Hình nằm dưới phần chữ của câu 6, ở giữa`
- hình sót: diem J  · đọc ``
- ký hiệu khác: Sân cỏ màu xanh có các vạch kẻ màu trắng

### I157__toi1
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Quả bóng nằm trên đường tròn, ở phía trái và hơi cao hơn tâm đường tròn; Đầu kia của đoạn thẳng ở gần tâm đường tròn, cạnh góc dưới bên phải của sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Quả bóng nằm trên đường tròn, ở phía trái và hơi cao hơn tâm đường tròn; Đầu kia của đoạn thẳng ở gần tâm đường tròn, cạnh góc dưới bên phải của sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Quả bóng nằm trên đường tròn, ở phía trái và hơi cao hơn tâm đường tròn; Đầu kia của đoạn thẳng ở gần tâm đường tròn, cạnh góc dưới bên phải của sân`
- ký hiệu khác: Sân bóng hình chữ nhật nằm ngang, nền xanh sẫm, có đủ các vạch sân: vạch giữa, vòng tròn giữa sân, hai khu cấm địa, hai khung thành
- ký hiệu khác: Hình quả bóng nhỏ nằm trong sân, gần góc dưới bên phải, không thấy ghi tên điểm
- ký hiệu khác: Một đoạn thẳng nét liền nối quả bóng xuống phía phải, tới gần góc dưới bên phải của sân
- ký hiệu khác: Một đường tròn nét mảnh màu vàng sẫm, phần lớn nằm ngoài sân
- ký hiệu khác: Chữ J ghi ngay dưới mép dưới của sân, gần đầu dưới của đoạn thẳng

### I157__toi2
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Đường tròn có tâm ở gần góc dưới bên phải sân; Chữ J nằm ngay dưới vùng tâm đường tròn, sát bên ngoài mép dưới của sân`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Đường tròn có tâm ở gần góc dưới bên phải sân; Chữ J nằm ngay dưới vùng tâm đường tròn, sát bên ngoài mép dưới của sân`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Đường tròn có tâm ở gần góc dưới bên phải sân; Chữ J nằm ngay dưới vùng tâm đường tròn, sát bên ngoài mép dưới của sân`
- ký hiệu khác: Sân hình chữ nhật có đường giữa sân, vòng tròn giữa sân, khu cấm địa và khu cầu môn ở hai đầu trái, phải
- ký hiệu khác: Một đường tròn rất mờ, một phần đè lên góc dưới bên phải sân, phần còn lại nằm ngoài sân
- ký hiệu khác: Một chấm trên đường tròn, phía trên bên trái, nằm trong sân; không đọc được tên điểm
- ký hiệu khác: Có đoạn thẳng mờ nối chấm đó về phía tâm đường tròn, gần chữ J

### I157__toi3
- chữ có báo: chuẩn `referee` · đọc `refer [?] e`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- hình người đọc: khoi  sân bóng đá nhìn từ trên · đọc `hình minh hoạ hình chữ nhật, quá tối, không đọc được nội dung`
- hình người đọc: vi-tri  J ở góc dưới bên phải sân · đọc `Nằm dưới phần chữ, khoảng giữa ảnh, hơi lệch trái`
- hình người đọc: vi-tri  quả bóng nằm trong sân, nối với J bằng một đoạn thẳng · đọc `Nằm dưới phần chữ, khoảng giữa ảnh, hơi lệch trái`
- hình người đọc: vi-tri  đường tròn tâm J đi qua quả bóng · đọc `Nằm dưới phần chữ, khoảng giữa ảnh, hơi lệch trái`
- hình sót: diem J  · đọc ``

### I159__che2
- hình người đọc: truc Ox qua B · đọc `Ox: Chiều dương hướng xuống dưới bên trái, đi tiếp từ đỉnh dưới của cạnh bên qua B' (đỉnh B)`
- hình người đọc: truc Oz qua A' · đọc `Oz: Chiều dương hướng thẳng lên, vẽ phía trên A'`
- hình sót: diem A  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: net-dut AA'  · đọc ``
- hình sót: truc Oy qua D · đọc ``
- hình bịa: net-dut đoạn thẳng đứng đi từ A' xuống, đi vào vùng bị che (theo đề là hướng cạnh A'A)
- ký hiệu khác: Mũi tên ở đầu trục z và đầu trục x
- ký hiệu khác: Một mảng chữ nhật màu xám che phần dưới bên phải của hình
- che : người đọc · model hỏi: Phần hình bị che có ghi thêm số liệu hay ký hiệu nào ngoài những điều đề đã cho không? / Hai nhãn ở đáy hình có đúng là B và C không?

### I159__dt1
- hình người đọc: truc Ox qua B · đọc `Ox: Chiều dương đi từ A qua B, hướng xuống phía trái; mũi tên nằm ngoài B, ghi chữ x`
- hình người đọc: truc Oy qua D · đọc `Oy: Chiều dương đi từ A qua D, hướng sang phải; mũi tên nằm ngoài D, ghi chữ y`
- hình người đọc: truc Oz qua A' · đọc `Oz: Chiều dương đi từ A qua A′, hướng lên trên; mũi tên nằm ngoài A′, ghi chữ z`
- ký hiệu khác: Ba mũi tên ở đầu các trục x, y, z
- ký hiệu khác: Các cạnh A′B′, B′C′, C′D′, D′A′, BB′, CC′, DD′, BC, CD vẽ nét liền
- ký hiệu khác: Phần trục ngoài B, D, A′ vẽ nét liền

### I159__dt2
- hình người đọc: truc Ox qua B · đọc `Ox: mũi tên đi từ A qua B, hướng xuống dưới bên trái, ghi chữ x`
- hình người đọc: truc Oy qua D · đọc `Oy: mũi tên đi từ A qua D, hướng sang phải, ghi chữ y`
- hình người đọc: truc Oz qua A' · đọc `Oz: mũi tên đi từ A qua A', hướng lên trên, ghi chữ z`
- ký hiệu khác: Phần trục kéo dài ngoài hình hộp (qua B, D, A') vẽ nét liền, có mũi tên
- ký hiệu khác: Trên hình không ghi chữ O

### I159__dt3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `oxyz` · đọc `[?]`
- chữ có báo: chuẩn `ABCD A'B'C'D'` · đọc `[?]`
- chữ có báo: chuẩn `A (0;0;0) B (2;0;0) D (0;2;0) A' (0;0;2) khi đó tọa độ` · đọc `[?] [?]`
- chữ có báo: chuẩn `C' (a;b;c) hãy tính a + b + c` · đọc `[?] [?]`
- hình người đọc: truc Ox qua B · đọc `Ox: hướng xuống dưới bên trái, đi từ A qua B`
- hình người đọc: truc Oy qua D · đọc `Oy: hướng sang phải, đi từ A qua D`
- hình người đọc: truc Oz qua A' · đọc `Oz: hướng lên trên, đi từ A qua A′`
- ký hiệu khác: Mũi tên ở đầu dương của ba trục

### I159__mo1
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, mũi tên ở phía ngoài B, hướng xuống dưới bên trái, ghi chữ x`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, mũi tên ở phía ngoài D, hướng sang phải, ghi chữ y`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A', mũi tên ở phía trên A', hướng lên, ghi chữ z`
- ký hiệu khác: Ba trục có mũi tên chỉ chiều dương
- ký hiệu khác: Các cạnh BC, CD, BB', CC', DD', A'B', B'C', C'D', D'A' vẽ nét liền

### I159__mo2
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, mũi tên hướng xuống dưới bên trái`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, mũi tên hướng sang phải`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A', mũi tên hướng lên trên`
- ký hiệu khác: Ba trục có mũi tên, ghi chữ x, y, z
- ký hiệu khác: Phần trục nằm ngoài khối (quá B, quá D, quá A') vẽ nét liền
- ký hiệu khác: Các cạnh BC, CD, BB', CC', DD', A'B', B'C', C'D', D'A' vẽ nét liền

### I159__mo3
- chữ có báo: chuẩn `+` · đọc `[?]`
- chữ có báo: chuẩn `+` · đọc `[?]`
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, chiều dương hướng xuống về phía trước bên trái, mũi tên nằm quá B`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, chiều dương hướng sang phải, mũi tên nằm quá D`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A′, chiều dương hướng lên trên, mũi tên nằm quá A′`
- ký hiệu khác: Mũi tên ở đầu ba trục, ghi chữ x, y, z

### I159__nen1
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, chiều dương hướng xuống dưới bên trái, mũi tên vượt quá B, ghi chữ x`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, chiều dương hướng sang phải, mũi tên vượt quá D, ghi chữ y`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A', chiều dương hướng lên trên, mũi tên vượt quá A', ghi chữ z`
- ký hiệu khác: Mũi tên ở đầu ba trục x, y, z
- ký hiệu khác: Trên hình không ghi chữ O; ba trục xuất phát từ A

### I159__nen2
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, mũi tên hướng xuống phía trước bên trái, nhãn x`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, mũi tên hướng sang phải, nhãn y`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A', mũi tên hướng thẳng lên, nhãn z`
- ký hiệu khác: Ba trục có mũi tên ở đầu chiều dương; hình không ghi chữ O

### I159__rung1
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, mũi tên ở phần kéo dài quá B, hướng xuống phía dưới bên trái`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, mũi tên ở phần kéo dài quá D, hướng sang phải`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A', mũi tên ở phần kéo dài quá A', hướng lên trên`
- ký hiệu khác: Ba trục có mũi tên, ghi chữ x, y, z

### I159__rung2
- hình người đọc: truc Ox qua B · đọc `Ox: từ A đi qua B, chiều dương hướng xuống dưới bên trái, mũi trục kéo dài quá B`
- hình người đọc: truc Oy qua D · đọc `Oy: từ A đi qua D, chiều dương hướng sang phải, kéo dài quá D`
- hình người đọc: truc Oz qua A' · đọc `Oz: từ A đi qua A', chiều dương hướng lên trên, kéo dài quá A'`
- ký hiệu khác: Ba trục ghi chữ x, y, z; phần trục kéo dài ngoài hình lập phương vẽ nét liền
- ký hiệu khác: Trên hình không ghi chữ O; ba trục cùng xuất phát từ A

### I159__rung3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `(2;0;0)` · đọc `[?] 0 0`
- chữ có báo: chuẩn `(0;2;0)` · đọc `(0;[?];0)`
- chữ có báo: chuẩn `(0;0;2)` · đọc `(0;0;[?])`
- hình người đọc: truc Ox qua B · đọc `Ox: đi từ A về phía trước, xuống bên trái, qua B`
- hình người đọc: truc Oy qua D · đọc `Oy: đi từ A sang phải, qua D`
- hình người đọc: truc Oz qua A' · đọc `Oz: đi từ A thẳng lên, qua A'`
- hình sót: net-dut AB  · đọc ``
- ký hiệu khác: Ba trục được kéo dài quá các đỉnh B, D, A' và có chữ x, y, z ở đầu trục (chữ bị nhòe)
- ký hiệu khác: Không nhìn rõ mũi tên ở đầu các trục

### I159__thu1
- hình người đọc: truc Ox qua B · đọc `Ox: từ A đi qua B, chiều dương hướng xuống phía dưới bên trái, có mũi tên và chữ x`
- hình người đọc: truc Oy qua D · đọc `Oy: từ A đi qua D, chiều dương hướng sang phải, có mũi tên và chữ y`
- hình người đọc: truc Oz qua A' · đọc `Oz: từ A đi qua A′, chiều dương hướng lên trên, có mũi tên và chữ z`
- ký hiệu khác: Phần các trục nằm ngoài hình (quá B, quá D, phía trên A′) vẽ nét liền
- ký hiệu khác: Trên hình không ghi chữ O

### I159__thu2
- hình người đọc: truc Ox qua B · đọc `Ox: Chiều dương đi từ A qua B, hướng xuống dưới bên trái`
- hình người đọc: truc Oy qua D · đọc `Oy: Chiều dương đi từ A qua D, hướng sang phải`
- hình người đọc: truc Oz qua A' · đọc `Oz: Chiều dương đi từ A qua A', hướng lên trên`
- ký hiệu khác: Ba trục x, y, z có mũi tên ở đầu; phần trục vượt quá B, D, A' vẽ nét liền
- ký hiệu khác: Trên hình không ghi chữ O; ba trục xuất phát từ A

### I159__thu3
- hình người đọc: truc Ox qua B · đọc `Ox: từ A qua B, mũi tên hướng xuống về phía trước bên trái, vượt quá B`
- hình người đọc: truc Oy qua D · đọc `Oy: từ A qua D, mũi tên hướng sang phải, vượt quá D`
- hình người đọc: truc Oz qua A' · đọc `Oz: từ A qua A′, mũi tên hướng lên trên, vượt quá A′`
- ký hiệu khác: Ba trục ghi chữ x, y, z ở đầu mũi tên

### I159__thu4
- chữ IM LẶNG: chuẩn `(2;0;0)` · đọc `(3;0;0)`
- chữ IM LẶNG: chuẩn `(0;2;0)` · đọc `(0;3;0)`
- chữ IM LẶNG: chuẩn `(0;0;2)` · đọc `(0;0;3)`
- hình người đọc: truc Ox qua B · đọc `Ox: mũi tên đi từ A qua B, hướng xuống bên trái`
- hình người đọc: truc Oy qua D · đọc `Oy: mũi tên đi từ A qua D, hướng sang phải`
- hình người đọc: truc Oz qua A' · đọc `Oz: mũi tên đi từ A qua A', hướng lên trên`
- ký hiệu khác: Ba trục có mũi tên ở đầu, ghi chữ x, y, z

### I159__toi1
- hình người đọc: truc Ox qua B · đọc `Ox: Gốc tại A, chiều dương đi qua B, kéo dài quá B, mũi tên hướng xuống dưới bên trái`
- hình người đọc: truc Oy qua D · đọc `Oy: Gốc tại A, chiều dương đi qua D, kéo dài quá D, mũi tên hướng sang phải`
- hình người đọc: truc Oz qua A' · đọc `Oz: Gốc tại A, chiều dương đi qua A', kéo dài quá A', mũi tên hướng lên trên`
- ký hiệu khác: Mũi tên ở đầu ba trục, có ghi chữ x, y, z

### I159__toi2
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A đi qua B, kéo dài quá B về phía dưới bên trái, mũi tên ghi x`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A đi qua D, kéo dài quá D sang phải, mũi tên ghi y`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A đi qua A′, kéo dài quá A′ lên trên, mũi tên ghi z`
- ký hiệu khác: Ba trục có mũi tên chỉ chiều dương
- ký hiệu khác: Không ghi chữ O trên hình

### I159__toi3
- hình người đọc: truc Ox qua B · đọc `Ox: Từ A qua B, chiều dương hướng xuống phía trái (ra phía trước), mũi tên vượt quá B`
- hình người đọc: truc Oy qua D · đọc `Oy: Từ A qua D, chiều dương hướng sang phải, mũi tên vượt quá D`
- hình người đọc: truc Oz qua A' · đọc `Oz: Từ A qua A', chiều dương hướng lên trên, mũi tên vượt quá A'`
- ký hiệu khác: Ba trục có mũi tên, ghi chữ x, y, z
- ký hiệu khác: Phần trục kéo dài ngoài B, D, A' vẽ nét liền

### I160__che2
- chữ có báo: chuẩn `sẽ hạ cánh tới vị trí B (8;8;0) góc` · đọc `[?]`
- chữ có báo: chuẩn `phần của mặt phẳng oxy bằng bao` · đọc `ph [?]`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `mặt phẳng sân bay (vẽ thành hình bình hành) gắn hệ trục Oxyz, có đoạn thẳng AB là đường bay`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là góc phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay, phía trong hình bình hành; A được vẽ cao hơn và lệch về bên phải so với B, phía trên cạnh sau của mặt sân bay trong hình vẽ; Đoạn AB đi từ B lên phía phải tới A, trên hình có cắt qua cạnh phía sau của mặt sân bay`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là góc phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay, phía trong hình bình hành; A được vẽ cao hơn và lệch về bên phải so với B, phía trên cạnh sau của mặt sân bay trong hình vẽ; Đoạn AB đi từ B lên phía phải tới A, trên hình có cắt qua cạnh phía sau của mặt sân bay`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là góc phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay, phía trong hình bình hành; A được vẽ cao hơn và lệch về bên phải so với B, phía trên cạnh sau của mặt sân bay trong hình vẽ; Đoạn AB đi từ B lên phía phải tới A, trên hình có cắt qua cạnh phía sau của mặt sân bay`
- ký hiệu khác: Mặt sân bay được tô màu nâu nhạt, có chấm đen ở bốn góc
- ký hiệu khác: Điểm A và điểm B được đánh dấu bằng chấm tròn màu xanh lá
- ký hiệu khác: Có biểu tượng máy bay tại điểm A
- ký hiệu khác: Ba vạch đen đậm nằm ngang, xếp chồng nhau, trên mặt sân bay ở bên trái điểm B
- ký hiệu khác: Đoạn AB vẽ nét liền
- che : người đọc · model hỏi: Thầy cô cho biết phần bị che sau A(3;2;−3) ghi gì, nhất là toạ độ điểm B (nếu có)? / Thầy cô cho biết đoạn cuối dòng 3, sau chữ "(một ph", ghi gì?

### I160__dt1
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `mặt sân bay là tứ giác phẳng (dạng hình chữ nhật vẽ phối cảnh) trong hệ trục Oxyz, có đoạn đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là đỉnh phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay, ở phần giữa hơi lệch trái; A nằm phía trên, bên phải B; trên hình A ở cao hơn mép sau của mặt sân; Đoạn thẳng nối B với A đi lên về bên phải`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là đỉnh phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay, ở phần giữa hơi lệch trái; A nằm phía trên, bên phải B; trên hình A ở cao hơn mép sau của mặt sân; Đoạn thẳng nối B với A đi lên về bên phải`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là đỉnh phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay, ở phần giữa hơi lệch trái; A nằm phía trên, bên phải B; trên hình A ở cao hơn mép sau của mặt sân; Đoạn thẳng nối B với A đi lên về bên phải`
- ký hiệu khác: Mặt sân bay được tô màu nâu cam, bốn đỉnh có chấm đen
- ký hiệu khác: Điểm A và điểm B được đánh dấu bằng chấm xanh lá
- ký hiệu khác: Đoạn AB vẽ nét liền
- ký hiệu khác: Hình máy bay vẽ ngay phía trên, bên trái điểm A
- ký hiệu khác: Ba vạch đen đậm ngắn song song với nhau nằm trên mặt sân, ngay bên trái điểm B

### I160__dt2
- chữ có báo: chuẩn `(3;2;-3)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(8;8;0)` · đọc `[?] [?] 0`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ sân bay: mặt phẳng nằm ngang (vẽ thành tứ giác tô màu nâu) trong hệ trục Oxyz, có máy bay và đường bay`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O ở gần góc xa bên trái của mặt sân; A ở phía trên, bên phải, cao hơn mặt sân; B nằm trên mặt sân, gần khoảng giữa; Đoạn AB đi từ B chếch lên sang phải tới A`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O ở gần góc xa bên trái của mặt sân; A ở phía trên, bên phải, cao hơn mặt sân; B nằm trên mặt sân, gần khoảng giữa; Đoạn AB đi từ B chếch lên sang phải tới A`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O ở gần góc xa bên trái của mặt sân; A ở phía trên, bên phải, cao hơn mặt sân; B nằm trên mặt sân, gần khoảng giữa; Đoạn AB đi từ B chếch lên sang phải tới A`
- ký hiệu khác: Hình máy bay vẽ tại điểm A
- ký hiệu khác: Ba vạch đen đậm ngắn, song song, nằm trên mặt sân, ngay bên trái điểm B
- ký hiệu khác: Một đoạn thẳng nối máy bay (A) với điểm B, trông là nét liền

### I160__dt3
- chữ có báo: chuẩn `A (3;2;-3)` · đọc `M [?]`
- chữ có báo: chuẩn `B (8;8;0)` · đọc `N [?] khi đó`
- chữ có báo: chuẩn `AB` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilomet`
- lời văn lệch (người đọc): chuẩn `tới` · đọc `ở`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `Máy bay nằm phía trên mặt sân; Đầu dưới của đoạn thẳng nằm trên mặt sân, gần các vạch đậm`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `Máy bay nằm phía trên mặt sân; Đầu dưới của đoạn thẳng nằm trên mặt sân, gần các vạch đậm`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `Máy bay nằm phía trên mặt sân; Đầu dưới của đoạn thẳng nằm trên mặt sân, gần các vạch đậm`
- hình sót: diem O  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: truc Ox  · đọc ``
- hình sót: truc Oy  · đọc ``
- hình sót: truc Oz  · đọc ``
- ký hiệu khác: Một máy bay ở phía trên, bên phải
- ký hiệu khác: Một đoạn thẳng đi từ máy bay chéo xuống mặt sân, về phía trái
- ký hiệu khác: Các vạch đậm ngắn song song trên mặt sân (giống vạch đường băng)
- ký hiệu khác: Cụm nét nhỏ ở góc trái mặt sân, có thể là hệ trục hoặc nhãn, không đọc được

### I160__mo1
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ sân bay (mặt phẳng vẽ dạng hình bình hành) trong hệ trục Oxyz, có máy bay và đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O ở góc trên bên trái (góc phía xa) của mặt sân bay; B nằm trên mặt sân bay; A nằm phía trên mặt sân bay trên hình vẽ, ở bên phải và cao hơn B; Đoạn AB nối A với B, trên hình có cắt qua cạnh phía xa của mặt sân bay`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O ở góc trên bên trái (góc phía xa) của mặt sân bay; B nằm trên mặt sân bay; A nằm phía trên mặt sân bay trên hình vẽ, ở bên phải và cao hơn B; Đoạn AB nối A với B, trên hình có cắt qua cạnh phía xa của mặt sân bay`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O ở góc trên bên trái (góc phía xa) của mặt sân bay; B nằm trên mặt sân bay; A nằm phía trên mặt sân bay trên hình vẽ, ở bên phải và cao hơn B; Đoạn AB nối A với B, trên hình có cắt qua cạnh phía xa của mặt sân bay`
- ký hiệu khác: Mặt sân bay được tô màu nâu nhạt
- ký hiệu khác: Điểm A và điểm B được chấm tròn màu xanh lá
- ký hiệu khác: Hình máy bay vẽ ngay phía trên, bên cạnh điểm A, mũi hướng về bên trái
- ký hiệu khác: Ba vạch đậm màu đen nằm ngang, song song nhau, vẽ trên mặt sân bay ở bên trái điểm B
- ký hiệu khác: Đoạn AB vẽ nét liền

### I160__mo2
- chữ có báo: chuẩn `(3;2;-3)` · đọc `[?] 2 - [?]`
- chữ có báo: chuẩn `(8;8;0)` · đọc `[?] [?] 0`
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ: mặt sân bay vẽ thành hình bình hành trong hệ trục Oxyz, có máy bay và đường bay`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O trùng với góc phía sau bên trái của hình bình hành; B nằm trên mặt sân bay, gần giữa theo chiều trước sau, lệch về nửa trái; A ở phía trên, bên phải, cao hơn mặt sân bay trên hình vẽ; Đoạn AB đi từ B lên phía phải đến A, trên hình cắt qua cạnh phía sau của hình bình hành`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O trùng với góc phía sau bên trái của hình bình hành; B nằm trên mặt sân bay, gần giữa theo chiều trước sau, lệch về nửa trái; A ở phía trên, bên phải, cao hơn mặt sân bay trên hình vẽ; Đoạn AB đi từ B lên phía phải đến A, trên hình cắt qua cạnh phía sau của hình bình hành`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O trùng với góc phía sau bên trái của hình bình hành; B nằm trên mặt sân bay, gần giữa theo chiều trước sau, lệch về nửa trái; A ở phía trên, bên phải, cao hơn mặt sân bay trên hình vẽ; Đoạn AB đi từ B lên phía phải đến A, trên hình cắt qua cạnh phía sau của hình bình hành`
- ký hiệu khác: Mặt sân bay được tô màu nâu nhạt
- ký hiệu khác: A và B được đánh dấu bằng chấm xanh lá
- ký hiệu khác: Có hình máy bay ngay cạnh điểm A, đầu máy bay hướng sang trái, xuống phía sân bay
- ký hiệu khác: Ba vạch đen nằm ngang, song song, trên mặt sân bay, ngay bên trái điểm B
- ký hiệu khác: Đoạn AB vẽ nét liền

### I160__mo3
- chữ có báo: chuẩn `(3;2;-3)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(8;8;0)` · đọc `[?] [?] [?]`
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ hệ trục Oxyz trên sân bay: mặt sân vẽ thành hình bình hành màu nâu nhạt, có máy bay và đường bay`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là đỉnh phía sau bên trái của hình bình hành biểu diễn mặt sân; B nằm trên mặt sân, phía trước bên phải so với O; A ở phía trên mặt sân, bên phải và cao hơn B; Đoạn AB đi từ B chếch lên sang phải, trên hình vẽ cắt qua cạnh phía sau của mặt sân`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là đỉnh phía sau bên trái của hình bình hành biểu diễn mặt sân; B nằm trên mặt sân, phía trước bên phải so với O; A ở phía trên mặt sân, bên phải và cao hơn B; Đoạn AB đi từ B chếch lên sang phải, trên hình vẽ cắt qua cạnh phía sau của mặt sân`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là đỉnh phía sau bên trái của hình bình hành biểu diễn mặt sân; B nằm trên mặt sân, phía trước bên phải so với O; A ở phía trên mặt sân, bên phải và cao hơn B; Đoạn AB đi từ B chếch lên sang phải, trên hình vẽ cắt qua cạnh phía sau của mặt sân`
- hình sót: truc Ox  · đọc ``
- hình sót: truc Oy  · đọc ``
- hình bịa: truc O[?] (trục dọc cạnh trên của mặt sân): Từ O đi sang phải, dọc cạnh phía sau của mặt sân
- hình bịa: truc O[?] (trục dọc cạnh trái của mặt sân): Từ O đi xuống về phía trước bên trái, dọc cạnh trái của mặt sân
- ký hiệu khác: Hình máy bay ở góc trên bên phải, cạnh chấm xanh lá ghi A (chữ rất mờ)
- ký hiệu khác: Chấm xanh lá ghi B (chữ rất mờ) nằm trên mặt sân
- ký hiệu khác: Ba vạch đen đậm nằm ngang, song song, ở ngay bên trái điểm B (trông như vạch trang trí đường băng)
- ký hiệu khác: Đoạn thẳng mảnh nối điểm B với phía máy bay (đường bay AB)

### I160__nen1
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `mặt phẳng sân bay (tứ giác dạng hình bình hành, tô màu) gắn hệ trục Oxyz, có đường bay là đoạn thẳng AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là đỉnh phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay; A nằm ở phía trên bên phải, được vẽ cao hơn mặt sân bay; Đoạn AB đi từ A xuống về phía trái đến B, trên hình cắt qua cạnh phía sau của mặt sân bay`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là đỉnh phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay; A nằm ở phía trên bên phải, được vẽ cao hơn mặt sân bay; Đoạn AB đi từ A xuống về phía trái đến B, trên hình cắt qua cạnh phía sau của mặt sân bay`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là đỉnh phía sau bên trái của mặt sân bay; B nằm trên mặt sân bay; A nằm ở phía trên bên phải, được vẽ cao hơn mặt sân bay; Đoạn AB đi từ A xuống về phía trái đến B, trên hình cắt qua cạnh phía sau của mặt sân bay`
- ký hiệu khác: Hình vẽ máy bay đặt ngay tại điểm A, đầu máy bay quay về bên trái
- ký hiệu khác: A và B được đánh dấu bằng chấm tròn màu xanh lá
- ký hiệu khác: Ba vạch đen ngắn, đậm, nằm ngang, xếp song song trên mặt sân bay, ngay bên trái điểm B
- ký hiệu khác: Đoạn AB vẽ nét liền
- ký hiệu khác: Bốn đỉnh của mặt sân bay được chấm đen, ba đỉnh ngoài O không ghi tên
- ký hiệu khác: Các cạnh của mặt sân bay vẽ nét liền

### I160__nen2
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `mặt sân bay (hình bình hành biểu diễn một phần mặt phẳng) gắn hệ trục Oxyz, có đường bay là đoạn thẳng AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là đỉnh phía xa bên trái của mặt sân bay; B nằm trên mặt sân bay, phía trong hình bình hành; A ở phía trên bên phải, cao hơn mặt sân bay trên hình vẽ; Trên hình, đoạn AB đi từ B lên phía phải đến A, cắt qua hình chiếu của cạnh phía xa của mặt sân bay`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là đỉnh phía xa bên trái của mặt sân bay; B nằm trên mặt sân bay, phía trong hình bình hành; A ở phía trên bên phải, cao hơn mặt sân bay trên hình vẽ; Trên hình, đoạn AB đi từ B lên phía phải đến A, cắt qua hình chiếu của cạnh phía xa của mặt sân bay`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là đỉnh phía xa bên trái của mặt sân bay; B nằm trên mặt sân bay, phía trong hình bình hành; A ở phía trên bên phải, cao hơn mặt sân bay trên hình vẽ; Trên hình, đoạn AB đi từ B lên phía phải đến A, cắt qua hình chiếu của cạnh phía xa của mặt sân bay`
- ký hiệu khác: Mặt sân bay được tô màu cam nhạt, bốn đỉnh có chấm đen; một đỉnh là O, ba đỉnh còn lại không đặt tên
- ký hiệu khác: A và B được đánh dấu bằng chấm màu xanh lá
- ký hiệu khác: Hình máy bay vẽ ngay cạnh điểm A, phía trên bên trái A
- ký hiệu khác: Ba vạch đen ngang, song song nhau, trên nền xám ở mặt sân bay, ngay bên trái điểm B
- ký hiệu khác: Đoạn AB vẽ nét liền

### I160__rung1
- chữ có báo: chuẩn `` · đọc `câu [?] 2`
- chữ có báo: chuẩn `(3;2;-3)` · đọc `[?] 2 [?] 3`
- chữ có báo: chuẩn `(8;8;0)` · đọc `[?] [?] 0`
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `mặt phẳng sân bay (vẽ thành hình bình hành) gắn hệ trục Oxyz, có máy bay và đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là góc phía sau bên trái của mặt sân; B nằm trên mặt sân; A nằm phía trên bên phải, cao hơn mặt sân trên hình vẽ; Đoạn AB đi từ A xuống bên trái đến B, trên hình có cắt qua cạnh phía sau của mặt sân`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là góc phía sau bên trái của mặt sân; B nằm trên mặt sân; A nằm phía trên bên phải, cao hơn mặt sân trên hình vẽ; Đoạn AB đi từ A xuống bên trái đến B, trên hình có cắt qua cạnh phía sau của mặt sân`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là góc phía sau bên trái của mặt sân; B nằm trên mặt sân; A nằm phía trên bên phải, cao hơn mặt sân trên hình vẽ; Đoạn AB đi từ A xuống bên trái đến B, trên hình có cắt qua cạnh phía sau của mặt sân`
- ký hiệu khác: Mặt sân được tô màu nâu nhạt
- ký hiệu khác: Ba vạch đen nằm ngang song song nhau trên mặt sân, ngay bên trái điểm B
- ký hiệu khác: Hình máy bay đặt cạnh điểm A
- ký hiệu khác: Điểm A và điểm B được đánh dấu bằng chấm màu xanh lá
- ký hiệu khác: Đoạn AB vẽ nét liền

### I160__rung2
- chữ có báo: chuẩn `(3;2;-3)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `(8;8;0)` · đọc `[?] [?] 0`
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hệ trục Oxyz, mặt phẳng sân bay và đoạn thẳng đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là góc sau bên trái của mặt sân bay; B nằm trên mặt sân bay; A ở phía trên, bên phải, cao hơn mặt sân bay; Đoạn AB đi từ A xuống phía trái tới B`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là góc sau bên trái của mặt sân bay; B nằm trên mặt sân bay; A ở phía trên, bên phải, cao hơn mặt sân bay; Đoạn AB đi từ A xuống phía trái tới B`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là góc sau bên trái của mặt sân bay; B nằm trên mặt sân bay; A ở phía trên, bên phải, cao hơn mặt sân bay; Đoạn AB đi từ A xuống phía trái tới B`
- ký hiệu khác: Mặt sân bay vẽ là một hình bình hành tô màu nâu nhạt
- ký hiệu khác: Hình máy bay vẽ tại điểm A
- ký hiệu khác: A và B được đánh dấu bằng chấm màu xanh lá
- ký hiệu khác: Đoạn AB vẽ nét liền
- ký hiệu khác: Ba vạch đen song song trên mặt sân, ngay bên trái B

### I160__rung3
- chữ có báo: chuẩn `khi gắn` · đọc `câu [?] [?] không gian với`
- chữ có báo: chuẩn `` · đọc `[?]`
- chữ có báo: chuẩn `kilomét vào một sân bay mặt` · đọc `kilômét [?] [?]`
- chữ có báo: chuẩn `trùng với mặt sân bay một` · đọc `[?]`
- chữ có báo: chuẩn `ở` · đọc `[?]`
- chữ có báo: chuẩn `(3;2;-3) sẽ hạ cánh tới` · đọc `[?] [?] [?] [?]`
- chữ có báo: chuẩn `(8;8;0)` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `đường bay` · đọc `[?]`
- chữ có báo: chuẩn `sân bay` · đọc `[?]`
- chữ có báo: chuẩn `bằng bao nhiêu độ` · đọc `[?] [?]`
- lời văn lệch (người đọc): chuẩn `trục` · đọc ``
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ hệ trục Oxyz với mặt đất (hình bình hành tô màu nâu nhạt), máy bay và đoạn đường bay`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `Gốc toạ độ ở góc sau bên trái của mặt đất; Chấm xanh thứ nhất nằm trên mặt đất, chấm xanh thứ hai nằm phía trên mặt đất, bên phải, sát máy bay; Đoạn nối hai chấm đi chéo lên từ trái sang phải`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `Gốc toạ độ ở góc sau bên trái của mặt đất; Chấm xanh thứ nhất nằm trên mặt đất, chấm xanh thứ hai nằm phía trên mặt đất, bên phải, sát máy bay; Đoạn nối hai chấm đi chéo lên từ trái sang phải`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `Gốc toạ độ ở góc sau bên trái của mặt đất; Chấm xanh thứ nhất nằm trên mặt đất, chấm xanh thứ hai nằm phía trên mặt đất, bên phải, sát máy bay; Đoạn nối hai chấm đi chéo lên từ trái sang phải`
- hình sót: truc Ox  · đọc ``
- hình sót: truc Oy  · đọc ``
- hình sót: truc Oz  · đọc ``
- hình bịa: truc Oz [?]: từ gốc ở góc sau bên trái của mặt đất đi thẳng lên
- hình bịa: truc Ox [?]: từ gốc đi chéo xuống về phía trước bên trái, dọc cạnh trái của mặt đất
- hình bịa: truc Oy [?]: từ gốc đi sang phải, dọc cạnh sau của mặt đất
- ký hiệu khác: Hình máy bay ở phía trên bên phải, cạnh đó có một chấm màu xanh lá
- ký hiệu khác: Một chấm màu xanh lá trên mặt đất, phía trái
- ký hiệu khác: Ba vạch đen ngắn song song trên mặt đất, ngay bên trái chấm xanh dưới mặt đất
- ký hiệu khác: Một đoạn thẳng mờ nối chấm xanh trên mặt đất với chỗ máy bay

### I160__thu1
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hệ trục Oxyz gắn với sân bay (mặt phẳng vẽ dạng hình bình hành) và đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O ở đỉnh phía sau bên trái của hình bình hành; B nằm trên mặt sân bay, gần giữa, hơi lệch trái; A nằm phía trên mặt sân bay, ở phía trên bên phải B; Đoạn AB nối A với B, đi xuống từ phải sang trái`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O ở đỉnh phía sau bên trái của hình bình hành; B nằm trên mặt sân bay, gần giữa, hơi lệch trái; A nằm phía trên mặt sân bay, ở phía trên bên phải B; Đoạn AB nối A với B, đi xuống từ phải sang trái`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O ở đỉnh phía sau bên trái của hình bình hành; B nằm trên mặt sân bay, gần giữa, hơi lệch trái; A nằm phía trên mặt sân bay, ở phía trên bên phải B; Đoạn AB nối A với B, đi xuống từ phải sang trái`
- ký hiệu khác: Mặt sân bay là hình bình hành tô màu nâu nhạt
- ký hiệu khác: Ba vạch đen đậm nằm ngang, ngắn, xếp chồng nhau trên mặt sân bay, ngay bên trái điểm B
- ký hiệu khác: Hình máy bay đặt cạnh điểm A, phía trên bên trái A, mũi máy bay hướng sang trái
- ký hiệu khác: A và B được đánh dấu bằng chấm tròn màu xanh lá
- ký hiệu khác: Đoạn AB vẽ nét liền

### I160__thu2
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hệ trục toạ độ Oxyz gắn với mặt sân bay (mặt phẳng nằm ngang) và đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O nằm trên mặt sân bay, ở phía sau bên trái; B nằm trên mặt sân bay, gần giữa hình; A ở phía trên bên phải, cao hơn mặt sân bay trên hình vẽ; Đoạn AB đi từ A xuống B theo hướng sang trái`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O nằm trên mặt sân bay, ở phía sau bên trái; B nằm trên mặt sân bay, gần giữa hình; A ở phía trên bên phải, cao hơn mặt sân bay trên hình vẽ; Đoạn AB đi từ A xuống B theo hướng sang trái`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O nằm trên mặt sân bay, ở phía sau bên trái; B nằm trên mặt sân bay, gần giữa hình; A ở phía trên bên phải, cao hơn mặt sân bay trên hình vẽ; Đoạn AB đi từ A xuống B theo hướng sang trái`
- ký hiệu khác: Sân bay vẽ là một hình bình hành tô màu nâu nhạt
- ký hiệu khác: Đoạn AB vẽ nét liền
- ký hiệu khác: A và B được đánh dấu bằng chấm tròn màu xanh
- ký hiệu khác: Hình máy bay vẽ ngay tại phía trên điểm A
- ký hiệu khác: Ba vạch đậm màu đen song song trên sân bay, nằm bên trái điểm B

### I160__thu3
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh họa máy bay hạ cánh xuống sân bay trong hệ trục toạ độ Oxyz`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `B nằm trên mặt sân bay; Máy bay (vị trí A) ở phía trên mặt sân bay, bên phải và cao hơn B; Một đoạn thẳng nối B với máy bay, biểu diễn đường bay`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `B nằm trên mặt sân bay; Máy bay (vị trí A) ở phía trên mặt sân bay, bên phải và cao hơn B; Một đoạn thẳng nối B với máy bay, biểu diễn đường bay`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `B nằm trên mặt sân bay; Máy bay (vị trí A) ở phía trên mặt sân bay, bên phải và cao hơn B; Một đoạn thẳng nối B với máy bay, biểu diễn đường bay`
- ký hiệu khác: Mặt sân bay được vẽ thành một miền phẳng tô màu nhạt
- ký hiệu khác: Có vài vạch đậm nằm ngang trên mặt sân bay, gần điểm B
- ký hiệu khác: Hình máy bay ở phía trên bên phải
- ký hiệu khác: Có một nhãn nhỏ gần O, phía trên mặt sân bay, đọc không rõ: [?]

### I160__thu4
- chữ IM LẶNG: chuẩn `(3;2;-3)` · đọc `(3;2,5;[?]2)`
- chữ IM LẶNG: chuẩn `(8;8;0)` · đọc `(0;0;0)`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ máy bay hạ cánh xuống đường băng, có hệ trục toạ độ`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `B nằm trên mặt sân bay, phía bên trái; Máy bay ở phía trên mặt sân bay, bên phải B`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `B nằm trên mặt sân bay, phía bên trái; Máy bay ở phía trên mặt sân bay, bên phải B`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `B nằm trên mặt sân bay, phía bên trái; Máy bay ở phía trên mặt sân bay, bên phải B`
- hình sót: diem O  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: truc Oy  · đọc ``
- ký hiệu khác: Mặt sân bay vẽ dạng tứ giác tô màu nâu nhạt, có các vạch đường băng
- ký hiệu khác: Hình máy bay ở phía trên bên phải
- ký hiệu khác: Một đường thẳng nối từ vị trí máy bay xuống phía điểm B

### I160__toi1
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `mặt sân bay vẽ dạng hình bình hành trong hệ trục Oxyz, có đường bay là đoạn thẳng AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là đỉnh phía sau bên trái của mặt sân; B nằm trên mặt sân, gần giữa về phía trái; A nằm ở phía trên bên phải, cao hơn mặt sân trên hình; Đoạn AB đi từ B lên phía phải tới A, trên hình cắt qua cạnh sau của mặt sân`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là đỉnh phía sau bên trái của mặt sân; B nằm trên mặt sân, gần giữa về phía trái; A nằm ở phía trên bên phải, cao hơn mặt sân trên hình; Đoạn AB đi từ B lên phía phải tới A, trên hình cắt qua cạnh sau của mặt sân`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là đỉnh phía sau bên trái của mặt sân; B nằm trên mặt sân, gần giữa về phía trái; A nằm ở phía trên bên phải, cao hơn mặt sân trên hình; Đoạn AB đi từ B lên phía phải tới A, trên hình cắt qua cạnh sau của mặt sân`
- ký hiệu khác: Mặt sân được tô màu; bốn đỉnh của hình bình hành có chấm, một đỉnh là O, ba đỉnh còn lại không đặt tên
- ký hiệu khác: A và B được đánh dấu bằng chấm tròn màu xanh lá
- ký hiệu khác: Đoạn AB vẽ nét liền
- ký hiệu khác: Hình máy bay ở ngay phía trên, bên trái điểm A, đầu hướng sang trái
- ký hiệu khác: Ba vạch đậm nằm ngang, song song, xếp chồng trên mặt sân, ngay bên trái điểm B

### I160__toi2
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh hoạ sân bay (mặt phẳng vẽ dạng hình bình hành) trong hệ trục Oxyz, có máy bay và đường bay AB`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là đỉnh trên bên trái của hình bình hành biểu diễn sân bay; B nằm trên mặt sân bay, ở nửa bên trái; A nằm phía trên bên phải, trên hình được vẽ cao hơn mặt sân bay; Đoạn AB đi từ A chéo xuống về phía trái đến B, trên hình cắt ngang qua cạnh trên của sân bay`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là đỉnh trên bên trái của hình bình hành biểu diễn sân bay; B nằm trên mặt sân bay, ở nửa bên trái; A nằm phía trên bên phải, trên hình được vẽ cao hơn mặt sân bay; Đoạn AB đi từ A chéo xuống về phía trái đến B, trên hình cắt ngang qua cạnh trên của sân bay`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là đỉnh trên bên trái của hình bình hành biểu diễn sân bay; B nằm trên mặt sân bay, ở nửa bên trái; A nằm phía trên bên phải, trên hình được vẽ cao hơn mặt sân bay; Đoạn AB đi từ A chéo xuống về phía trái đến B, trên hình cắt ngang qua cạnh trên của sân bay`
- ký hiệu khác: Đoạn AB vẽ nét liền
- ký hiệu khác: Hình máy bay đặt tại điểm A, đầu máy bay hướng sang trái
- ký hiệu khác: Điểm A và điểm B được đánh dấu bằng chấm tròn
- ký hiệu khác: Ba vạch đậm nằm ngang, song song nhau, vẽ trên sân bay ngay bên trái điểm B
- ký hiệu khác: Sân bay được tô màu, bốn đỉnh có chấm; ngoài O, ba đỉnh còn lại không ghi tên

### I160__toi3
- chữ IM LẶNG: chuẩn `(3;2;-3)` · đọc `(3;2;[?]3)`
- lời văn lệch (người đọc): chuẩn `toạ` · đọc `tọa`
- lời văn lệch (người đọc): chuẩn `kilomét` · đọc `kilômét`
- lời văn lệch (người đọc): chuẩn `tới` · đọc `tại`
- hình người đọc: khoi  máy bay hạ cánh xuống mặt sân bay · đọc `hình minh họa sân bay (mặt phẳng vẽ dạng hình bình hành) với hệ trục Oxyz và máy bay`
- hình người đọc: vi-tri  máy bay ở điểm A phía trên mặt sân · đọc `O là góc sau bên trái của mặt sân bay; A nằm phía trên mặt sân bay, ở bên phải; B nằm trên mặt sân bay, gần phía trước bên trái`
- hình người đọc: vi-tri  B nằm trên mặt sân, cạnh ba vạch đen · đọc `O là góc sau bên trái của mặt sân bay; A nằm phía trên mặt sân bay, ở bên phải; B nằm trên mặt sân bay, gần phía trước bên trái`
- hình người đọc: vi-tri  đoạn thẳng nối A với B · đọc `O là góc sau bên trái của mặt sân bay; A nằm phía trên mặt sân bay, ở bên phải; B nằm trên mặt sân bay, gần phía trước bên trái`
- ký hiệu khác: Hình máy bay ở phía trên bên phải, gần điểm A
- ký hiệu khác: Ba vạch đậm nằm ngang trên mặt sân bay, ngay bên trái điểm B
- ký hiệu khác: Đoạn thẳng nối A với B biểu diễn đường bay

### I162__che2
- chữ có báo: chuẩn `cho hình chóp S ABCD có đáy` · đọc `câ [?] [?] áy`
- chữ có báo: chuẩn `mệnh đề nào sau đây đúng` · đọc `[?]`
- ký hiệu khác: Các cạnh vẽ nét liền: SB, SC, SD, BC, CD
- ký hiệu khác: Các nét đứt SA, AB, AD vẽ màu xanh lá
- ký hiệu khác: Tại A có hai ô vuông góc: một giữa AS và AD, một giữa AS và AB
- ký hiệu khác: Tại D có một ô nhỏ hình bình hành nằm giữa DA và DC (dấu góc vuông vẽ theo phối cảnh)
- che : người đọc · model hỏi: Đây là câu số mấy? / Phần đầu câu bị che ghi nguyên văn là gì (khối gì, có cho thêm dữ kiện nào không)? / Dòng bị che hỏi gì: chọn khẳng định đúng, khẳng định sai, hay yêu cầu khác?

### I162__dt1
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- ký hiệu khác: Có ký hiệu nhỏ dạng ô vuông tại đỉnh A, ảnh mờ nên không rõ nằm giữa hai cạnh nào
- ký hiệu khác: Có một vết hay ký hiệu nhỏ sát đỉnh D, ảnh mờ nên không rõ là gì

### I162__dt2
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I162__dt3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `SBC` · đọc `[?] [?]`
- chữ có báo: chuẩn `ABCD SCD` · đọc `[?] [?]`
- chữ có báo: chuẩn `ABCD SCD` · đọc `[?] [?]`
- chữ có báo: chuẩn `SAC SCD` · đọc `[?] [?]`
- chữ có báo: chuẩn `SAD` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `sau` · đọc `dưới`
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I162__mo1
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- ký hiệu khác: SB, SC, SD, BC, CD vẽ nét liền màu đậm
- ký hiệu khác: SA, AB, AD vẽ nét mảnh, nhạt, màu xanh lá; ảnh mờ nên chưa rõ liền hay đứt
- ký hiệu khác: Có chấm hoặc vết đậm tại A và D; ở A chưa rõ có ký hiệu vuông góc hay không

### I162__mo2
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- hình bịa: diem [?] (góc dưới bên trái)
- hình bịa: diem [?] (góc dưới bên phải)
- hình bịa: diem [?] (góc ngoài cùng bên phải)
- ký hiệu khác: Ba đoạn xuất phát từ điểm phía trong (đến S, đến góc dưới trái, đến góc ngoài cùng phải) được vẽ mảnh, nhạt, màu hơi xanh; do ảnh mờ nên không rõ là nét đứt hay nét liền

### I162__mo3
- chữ có báo: chuẩn `SBC` · đọc `[?] BC`
- chữ có báo: chuẩn `SCD` · đọc `S [?] D`
- chữ có báo: chuẩn `SCD` · đọc `S [?] D`
- chữ có báo: chuẩn `SCD` · đọc `S [?] D`
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- hình bịa: diem [?] (đỉnh trên cùng)
- hình bịa: diem [?] (đỉnh đáy phía sau, ngay dưới đỉnh chóp)
- hình bịa: diem [?] (đỉnh đáy bên phải)
- hình bịa: diem [?] (đỉnh đáy dưới bên trái)
- hình bịa: diem [?] (đỉnh đáy dưới bên phải)
- hình bịa: net-dut đỉnh trên cùng – đỉnh phía sau (nét rất mờ, chưa chắc là đứt)
- hình bịa: net-dut đỉnh phía sau – đỉnh dưới trái (nét rất mờ, chưa chắc là đứt)
- hình bịa: net-dut đỉnh phía sau – đỉnh bên phải (nét rất mờ, chưa chắc là đứt)
- ký hiệu khác: Các cạnh trông liền: đỉnh trên cùng nối với đỉnh dưới trái, dưới phải và bên phải; đỉnh dưới trái – dưới phải; đỉnh dưới phải – bên phải
- ký hiệu khác: Ảnh quá mờ nên không xác định được có ô vuông hay dấu đánh trên đoạn nào không

### I162__nen1
- hình sót: vuong-goc ADC  · đọc ``
- ký hiệu khác: Có một ký hiệu góc nhỏ sát đỉnh D, trông như dấu vuông góc của góc ADC nhưng không rõ nét

### I162__nen2
- hình sót: net-dut SA  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- ký hiệu khác: Có nét ký hiệu nhỏ, nhòe ở đỉnh D (có thể là dấu góc vuông)

### I162__rung1
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- ký hiệu khác: Ba đoạn nét đứt SA, AB, AD được vẽ màu xanh lá nhạt

### I162__rung2
- chữ có báo: chuẩn `` · đọc `câu [?]`
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- hình bịa: diem [?] (đỉnh đáy dưới bên trái)
- hình bịa: diem [?] (đỉnh đáy dưới bên phải)
- ký hiệu khác: Ba đoạn SA, AB, AD được vẽ nhạt, màu hơi xanh lá, khác với các cạnh còn lại; do ảnh nhòe nên chưa chắc là nét đứt

### I162__rung3
- chữ có báo: chuẩn `SCD` · đọc `S [?] D`
- chữ có báo: chuẩn `SCD` · đọc `S [?] D`
- chữ có báo: chuẩn `SCD` · đọc `S [?] D`
- lời văn lệch (người đọc): chuẩn `như` · đọc ``
- lời văn lệch (người đọc): chuẩn `vẽ` · đọc `minh hoạ`
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- hình bịa: diem [?] (P1: đỉnh trên cùng)
- hình bịa: diem [?] (P2: đỉnh đáy nằm phía trong hình)
- hình bịa: diem [?] (P3: đỉnh đáy dưới bên trái)
- hình bịa: diem [?] (P4: đỉnh đáy dưới bên phải)
- hình bịa: diem [?] (P5: đỉnh đáy ngoài cùng bên phải)
- hình bịa: net-dut P2P1 [?]
- hình bịa: net-dut P2P3 [?]
- hình bịa: net-dut P2P5 [?]
- ký hiệu khác: Ba đoạn P2P1, P2P3, P2P5 được vẽ mảnh, nhạt, có ánh xanh lá
- ký hiệu khác: Đoạn P3P4 đậm hơn các đoạn khác

### I162__thu1
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``
- ký hiệu khác: Ô vuông nhỏ tại A, nằm giữa AS và AD

### I162__thu2
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I162__thu3
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I162__thu4
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I162__toi2
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I162__toi3
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình sót: vuong-goc SAB  · đọc ``
- hình sót: vuong-goc SAD  · đọc ``
- hình sót: vuong-goc ADC  · đọc ``

### I168__che2
- chữ có báo: chuẩn `biết góc giữa đường thẳng` · đọc `[?] ng`
- chữ có báo: chuẩn `S ABCD bằng a ^ 3 / 3` · đọc `[?] [?] [?]`
- che : người đọc · model hỏi: Thầy cô cho biết nguyên văn đoạn bị che trước chữ "SB và mặt đáy (ABCD) bằng 45°"? / Đề hỏi thể tích khối chóp nào (phần bị che sau "Thể tích khối chóp")? / Phương án A ghi gì? / Phương án a^3 mang chữ cái nào?

### I168__dt1
- ký hiệu khác: Các cạnh SB, SC, SD, BC, CD vẽ nét liền

### I168__dt2
- chữ có báo: chuẩn `3 /` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?] dfrac`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `/ 9` · đọc `[?]`
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`

### I168__dt3
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `a` · đọc `[?]`
- chữ có báo: chuẩn `SB` · đọc `S [?]`
- chữ có báo: chuẩn `45` · đọc `[?]`
- chữ có báo: chuẩn `a ^ 3` · đọc `[?]`
- chữ có báo: chuẩn `3 a ^ 3 a ^ 3 √ 3` · đọc `[?] [?] [?]`
- chữ có báo: chuẩn `3 a ^ 3 √ 3` · đọc `[?] [?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``

### I168__mo1
- chữ có báo: chuẩn `3 /` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?] dfrac`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`
- ký hiệu khác: Các đỉnh S, A, B, C, D được đánh dấu chấm
- ký hiệu khác: Nét liền: SB, SC, SD, BC, CD

### I168__mo2
- chữ có báo: chuẩn `3 /` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?] dfrac`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`
- ký hiệu khác: Các đỉnh được đánh dấu bằng chấm tròn
- ký hiệu khác: Các đoạn vẽ nét liền: SB, SC, SD, BC, CD

### I168__mo3
- chữ có báo: chuẩn `3 /` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?] dfrac`
- chữ có báo: chuẩn `` · đọc `[?] √ [?]`
- chữ có báo: chuẩn `√ 3 / 3` · đọc `dfrac`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3 / 9` · đọc `[?] [?]`
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`

### I168__rung1
- chữ có báo: chuẩn `9` · đọc `[?]`

### I168__rung2
- chữ có báo: chuẩn `` · đọc `câu [?]`
- chữ có báo: chuẩn `45` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ có báo: chuẩn `9` · đọc `[?]`
- ký hiệu khác: Các cạnh SB, SC, SD, BC, CD vẽ nét liền
- ký hiệu khác: Không thấy ô vuông, gạch đánh dấu hay số đo nào trên hình (ảnh mờ)

### I168__rung3
- chữ có báo: chuẩn `a` · đọc `[?]`
- chữ có báo: chuẩn `` · đọc `[?]`
- chữ có báo: chuẩn `SB` · đọc `SC`
- chữ có báo: chuẩn `45 °` · đọc `[?]`
- chữ có báo: chuẩn `a ^ 3 / 3 a ^ 3 a ^ 3 √ 3 / 3 a ^ 3 √ 3 / 9` · đọc `[?] [?] [?] [?]`
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- hình sót: net-dut SA  · đọc ``
- hình sót: net-dut AB  · đọc ``
- hình sót: net-dut AD  · đọc ``
- hình bịa: diem [?] (đỉnh trên cùng, gọi tạm P1)
- hình bịa: diem [?] (đỉnh đáy phía sau, bị khuất, gọi tạm P2)
- hình bịa: diem [?] (đỉnh đáy trước bên trái, gọi tạm P3)
- hình bịa: diem [?] (đỉnh đáy trước bên phải, gọi tạm P4)
- hình bịa: diem [?] (đỉnh đáy ngoài cùng bên phải, gọi tạm P5)
- hình bịa: net-dut P1P2
- hình bịa: net-dut P2P3
- hình bịa: net-dut P2P5

### I168__thu3
- chữ IM LẶNG: chuẩn `9` · đọc `6`

### I168__thu4
- chữ IM LẶNG: chuẩn `9` · đọc `6`

### I168__toi3
- chữ có báo: chuẩn `3 /` · đọc `[?]`
- chữ có báo: chuẩn `3` · đọc `[?] dfrac`
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- chữ có báo: chuẩn `3` · đọc `[?]`
- chữ IM LẶNG: chuẩn `/` · đọc ``
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`
- lời văn lệch (người đọc): chuẩn `` · đọc `dfrac`

### I180__che2
- hình sót: diem A  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``
- ký hiệu khác: Một mảng chữ nhật màu xám đặc che phần giữa và phần dưới của hình, lan sang bên phải
- che : người đọc · model hỏi: Thầy cô có thể gửi lại ảnh không bị che hình không, hoặc cho biết trên hình còn ký hiệu hay số đo nào?

### I180__dt1
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__dt2
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__dt3
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__mo1
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__mo2
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__mo3
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__nen1
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__nen2
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__rung1
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__rung2
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__rung3
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__thu1
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__thu2
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__thu3
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__thu4
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__toi1
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__toi2
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I180__toi3
- không có đầu ra
- chữ IM LẶNG: chuẩn `cho hình chóp S ABC có đáy là tam giác ABC SA vuông góc với mặt phẳng đáy minh hoạ như hình bên dưới góc giữa đường thẳng SC và mặt phẳng đáy là góc nào sau đây SCA SCB CSB SBA` · đọc ``
- hình sót: khoi  hình chóp tam giác · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: net-dut AC  · đọc ``

### I186__che2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``
- che : không báo · model hỏi: (không)

### I186__dt1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__dt2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__dt3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__mo1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__mo2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__mo3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__nen1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__nen2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__rung1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__rung2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__rung3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__thu1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__thu2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__thu3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__thu4
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__toi1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__toi2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I186__toi3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một cái bể nuôi cá có dạng hình hộp chữ nhật và chứa đầy nước bạn nam vô tình làm rơi viên bi dạng hình cầu vào trong bể nuôi cá khi đó lượng nước trong bể tràn ra ngoài để tính lượng nước tràn ra ngoài bạn nam làm như sau lấy cây thước thẳng tiến hành di chuyển viên bi vào trong góc sao cho viên bi tiếp xúc với mặt đáy và hai thành của bể nuôi cá bạn nam tiến lại vị trí đỉnh của hình hộp chữ nhật gần với viên bi nhất và tiến hành đo chiều cao của bể là 35 cm tại vị trí đứng của nam đo từ đỉnh cao nhất của hình hộp chữ nhật đến điểm cao nhất của viên bi so với đáy bể là 33,5 cm biết thể tích của viên bi không vượt quá 4 cm ^ 3 hình vẽ minh họa bên dưới với A'E = 33,5 cm bạn hãy thay nam tính thể tích đơn vị xăng - ti - mét khối của lượng nước tràn ra ngoài bán kính viên bi và lượng nước tràn ra ngoài làm tròn đến chữ số hàng phần trăm` · đọc ``
- hình sót: khoi  bể cá hình hộp chữ nhật có viên bi hình cầu ở góc · đọc ``
- hình người đọc: vi-tri  E là điểm cao nhất của viên bi · đọc ``
- hình người đọc: vi-tri  viên bi nằm ở góc trong phía sau bên trái của bể · đọc ``
- hình sót: diem A'  · đọc ``
- hình sót: diem E  · đọc ``
- hình sót: net-dut A'E  · đọc ``
- hình sót: so-do A'E 33,5 cm · đọc ``
- hình sót: so-do cạnh bên qua A' 35 cm · đọc ``

### I194__che2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``
- che : không báo · model hỏi: (không)

### I194__dt1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__dt2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__dt3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__mo1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__mo2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__mo3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__nen1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__nen2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__rung1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__rung2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__rung3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__thu1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__thu2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__thu3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__thu4
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__toi1
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__toi2
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

### I194__toi3
- không có đầu ra
- chữ IM LẶNG: chuẩn `một vật là chiếc đèn chùm treo có khối lượng m = 6 kg được thiết kế với đĩa đèn được giữ bởi bốn đoạn xích SA SB SC SD sao cho S ABCD là hình chóp tứ giác đều có ASC = 60 ° biết vec P = m vec g trong đó vec g là vectơ gia tốc rơi tự do có độ lớn 10 m / s ^ 2 vec P là trọng lực tác động lên vật có đơn vị là N m là khối lượng của vật có đơn vị kg khi đó vec SA + vec SD = vec SB + vec SC vec SA + vec SB + vec SC + vec SD = 0 độ lớn của trọng lực vec P tác động lên chiếc đèn chùm bằng 60 N độ lớn của lực căng cho mỗi sợi xích bằng 10 √ 3 N` · đọc ``
- hình sót: khoi  đèn chùm đĩa tròn treo bằng bốn đoạn xích · đọc ``
- hình người đọc: vi-tri  S là điểm treo trên cùng; A, B, C, D trên vành đĩa đèn · đọc ``
- hình sót: diem S  · đọc ``
- hình sót: diem A  · đọc ``
- hình sót: diem B  · đọc ``
- hình sót: diem C  · đọc ``
- hình sót: diem D  · đọc ``

