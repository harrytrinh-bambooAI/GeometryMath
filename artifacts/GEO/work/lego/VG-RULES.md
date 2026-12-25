# VG-RULES: suy "Cần vẽ thêm" (V) và "Hướng giải" (G) cho mục hình khối không có lời giải
Phiên bản: v1.00 · 2026-12-25 · (BA) Celine · nguồn: `materials/input/gold/gold.jsonl` v1.01 (taxonomy v1.02)

## Cách dùng
- Đầu vào mỗi ý: H, D, Q, C, P (và K, E khi điều kiện nêu). Xét các dòng cùng nhóm câu hỏi C theo thứ tự từ trên xuống, dòng đầu tiên khớp thì dừng.
- Kết quả luôn ghi `suy=true`. Lời giải của mục thắng bảng này.
- Mã viết tắt: V.* và G.* bỏ tiền tố; "+" là cần cả hai; "hoặc" / "/" là một trong hai.
- Oxyz không áp bảng này.

## Cách đọc số đo
- "Mục ủng hộ": số mục nhãn tay có ý thoả điều kiện VÀ có đúng V, G của dòng (cho phép thừa), tách mục có lời giải / mục V,G suy.
- "Ý khớp / ý thoả điều kiện": đếm theo ý trên toàn bộ 150 mục, không tính thứ tự dừng ở dòng đầu.
- Tin cậy: cao = từ 3 mục có lời giải và khớp từ 80 %; vừa = từ 2 mục và khớp từ 60 %; thấp = còn lại (chủ yếu là hiểu biết chuẩn của giáo viên Toán 11, mẫu mỏng). "Mục suy" là phỏng đoán của cùng người gắn nên không phải bằng chứng độc lập.
- Bảng được rút và đo trên cùng 150 mục, nên số khớp là cận trên; chưa đo trên mục ngoài mẫu, chưa có giáo viên soát.

## Bảng luật

### Góc đường – mặt

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R01 | P gồm DAY (mặt đối tượng là đáy), đường là cạnh bên hoặc đường chéo khối; chân đường cao đã biết: Q.CHAN.DINH / DUNG / DEU | KHONG | DN | 8 / 2 | 11 / 12 | lop11-183, c7:cdqhvgtk-p113-c4choh, c7:hoc247-260213-p1-cauhoi | cao |
| R02 | Q.DUNG, mặt đối tượng là mặt bên / mặt chéo (không có DAY, MAT-PHU); đường vuông góc mặt có sẵn từ cạnh của hộp chữ nhật, lập phương | KHONG | DN | 1 / 0 | 1 / 1 | c7:pnl-p336-cau22 | thấp |
| R03 | Q.DUNG lăng trụ tam giác (hoặc Q.CHAN.DINH), mặt đối tượng là mặt bên (không có DAY) | CAO-TG | 3DVG | 1 / 0 | 1 / 2 | c7:cdqhvgtk-p179-c41choh | thấp |
| R04 | P gồm MAT-PHU (đường / mặt đi qua điểm dữ kiện) | TRUNG-DIEM + HC-MP | DN + TB-THALES | 1 / 0 | 1 / 1 | c7:pnl-p73-c25 | thấp |

### Góc mặt – mặt / nhị diện

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R05 | P gồm DAY, giao tuyến hai mặt là cạnh đáy của tam giác cân / đều (Q.DUNG mặt xiên (A′BC), Q.DEU) | TRUNG-DIEM | 3DVG | 1 / 0 | 1 / 1 | c7:cdqhvgtk-p271-c26chol | thấp |
| R06 | P gồm DAY, giao tuyến không đi qua chân đường cao (Q.CHAN.DINH) | CAO-TG | 3DVG | 0 / 2 | 2 / 2 | lop11-002, tt:laocai-p3-phaniiicau1 | vừa |
| R07 | Hai mặt không chứa đáy (mặt bên – mặt chéo, hai mặt bên) | HC-MP | 3DVG | 0 / 1 | 1 / 1 | lop11-051 | thấp |

### Khoảng cách điểm – mặt (và đường ∥ mặt)

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R08 | Q.TD-VUONG, mặt đối diện đỉnh tam diện vuông (P = DAY) | KHONG | TD-VUONG | 1 / 0 | 1 / 1 | c7:kddtt4-p137-c8chot | thấp |
| R09 | Lăng trụ, mặt xiên (P = MAT-XIEN) | CAO-TG | DOI-DIEM + 3DVG | 1 / 1 | 2 / 2 | c7:pnl-p164-trlingnc14 | vừa |
| R10 | Chân đường cao biết trước, mặt bên / mặt chéo (P = MAT-BEN hoặc MAT-CHEO) | CAO-TG | 3DVG (thêm DOI-DIEM nếu điểm đề hỏi không phải chân đường cao) | 3 / 1 | 4 / 5 | lop11-057, c7:cdqhvgtk-p409-c75choh, c7:pnl-p154-trcnghimc9 | cao |
| R11 | Chân đường cao không phải đỉnh / tâm (Q.CHAN.TRONG, CANH), mặt bên | HC-MP | DOI-DIEM + THE-TICH-NGUOC | 0 / 1 | 1 / 1 | tt:thainguyen1-tln2 | thấp |
| R12 | Đường ∥ mặt, hai mặt song song (C.KC.SS): đổi về điểm – mặt | CAO-TG | DOI-DIEM + 3DVG | 0 / 1 | 1 / 1 | lop11-002 | thấp |

### Khoảng cách hai đường chéo nhau

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R13 | Hộp / lập phương: hai đường nằm trên hai mặt song song (P không có MAT-PHU, MAT-CHEO) | KHONG | KC-VE-DIEM-MP hoặc DN | 2 / 0 | 2 / 2 | c7:knttvcs-p417-cau84, c7:qhvgtkgp-p243-c2choh | vừa |
| R14 | Một đường là cạnh bên, đường kia ở đáy; có đoạn vuông góc chung dựng được (SA ⊥ đáy và đường đáy vuông góc hình chiếu; chóp đều: cạnh bên – cạnh đáy) | CAO-TG (chóp đều thêm TRUNG-DIEM) | 3DVG | 2 / 1 | 3 / 4 | tt:dongnai-p3-phaniiicau1, tt:gialai10-p4-phaniiicau1 | vừa |
| R15 | Một đường đi qua điểm dữ kiện (P gồm MAT-PHU) hoặc đáy thoi / thang: dựng đường song song rồi đưa về điểm – mặt | SS + CAO-TG | KC-VE-DIEM-MP | 0 / 2 | 2 / 4 | lop11-053, lop11-187 | thấp |
| R16 | Lăng trụ tam giác: cạnh bên và đường chéo mặt bên (đổi về khoảng cách từ đường đến mặt bên) | CAO-TG | KC-VE-DIEM-MP | 0 / 1 | 1 / 1 | thithu-daklaklan2-p4-phniiic6 | thấp |

### Chứng minh đường ⊥ đường

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R17 | Q.CHAN.DINH: chứng minh đường này ⊥ mặt chứa đường kia | KHONG | 3DVG | 1 / 0 | 2 / 2 | lop11-164 | thấp |
| R18 | Hai đường cùng đáy hoặc qua trung điểm (lập phương, hộp): đổi sang đường trung bình song song | KHONG | TB-THALES | 1 / 0 | 1 / 1 | lop11-115 | thấp |

### Chứng minh đường ⊥ mặt

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R19 | Có cạnh bên ⊥ đáy (Q.CHAN.DINH) | KHONG | 3DVG | 2 / 1 | 5 / 5 | lop11-057, lop11-073 | vừa |
| R20 | Chân đường cao là tâm / điểm trong (Q.DEU, CHAN.TRONG): SO ⊥ đáy theo tam giác cân | KHONG | DN | 0 / 2 | 2 / 2 | lop11-040, tt:hungyen-tn12 | vừa |

### Chứng minh mặt ⊥ mặt

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R21 | Chỉ ra một đường trong mặt này ⊥ mặt kia | KHONG | DN | 0 / 3 | 3 / 3 | lop11-046, lop11-053, lop11-189 | vừa |

### Chứng minh đường ∥ đường

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R22 | Có trung điểm / trọng tâm / tỉ số trên cạnh | KHONG | TB-THALES | 2 / 0 | 2 / 2 | lop11-161, lop11-297 | vừa |

### Chứng minh đường ∥ mặt

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R23 | Hộp, mặt đối tượng là mặt xiên: tìm đường song song nằm trong mặt (cạnh đối, đường chéo song song) | KHONG | DN | 1 / 0 | 1 / 1 | lop11-297 | thấp |
| R24 | Chóp / tứ diện có trung điểm, trọng tâm | KHONG | TB-THALES | 2 / 0 | 2 / 2 | lop11-148, lop11-240 | vừa |

### Chứng minh mặt ∥ mặt

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R25 | Có điểm dữ kiện (MAT-PHU / trung điểm, trọng tâm): hai đường cắt nhau cùng ∥ mặt kia | KHONG (tứ diện / hộp có thể cần TRUNG-DIEM) | TB-THALES | 2 / 0 | 2 / 4 | lop11-148, lop11-292 | thấp |
| R26 | Hai mặt đối / mặt chứa cạnh đối của hộp, không có điểm thêm | KHONG | DN | 1 / 0 | 1 / 1 | lop11-196 | thấp |

### Giao tuyến

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R27 | Có quan hệ song song dùng được: mặt phẳng cắt song song (E.MP-PHU), đáy bình hành / vuông không cho tâm, hoặc đề cho tỉ số sinh đường song song | SS | 3-GIAO-TUYEN | 4 / 0 | 7 / 7 | lop11-161, lop11-179, lop11-230 | cao |
| R28 | Không có song song (tứ giác thường, điểm lấy trên cạnh): tìm hai điểm chung | KEO-DAI | DIEM-CHUNG | 6 / 0 | 10 / 12 | lop11-108, lop11-123, lop11-129 | cao |

### Giao điểm đường – mặt

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R29 | Cần giao tuyến phụ: kéo dài trong cùng mặt, hoặc dựng mặt phẳng phụ chứa đường | KEO-DAI (mặt phẳng phụ: MP-PHU) | DIEM-CHUNG | 3 / 0 | 3 / 6 | lop11-123, lop11-150, lop11-244 | thấp |

### Thiết diện (dựng, hình gì)

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R30 | Mặt cắt cho bằng quan hệ song song (E.MP-PHU) | SS | 3-GIAO-TUYEN | 4 / 0 | 4 / 4 | lop11-179, lop11-208, lop11-220 | cao |
| R31 | Mặt cắt qua ba điểm (không song song cho sẵn) | KHONG / KEO-DAI | 3-GIAO-TUYEN (chứng minh hình bình hành: TB-THALES) | 2 / 0 | 2 / 3 | lop11-161, lop11-292 | vừa |

### Thể tích khối

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R32 | Chiều cao và đáy có sẵn từ đề (Q.CHAN.DINH, Q.DUNG với số đo độ dài, công thức tròn xoay), không cho góc / khoảng cách | KHONG | DN | 4 / 9 | 13 / 13 | c7:cdmntmcd-p200-ltnoitiep, c7:cdqhvgtk-p514-c53tht, c7:tt-p92-vd74 | cao |
| R33 | Chóp đều (Q.DEU) hoặc cạnh bên bằng nhau: lấy tâm đáy | TRUNG-DIEM | DN | 0 / 2 | 2 / 3 | lop11-013, of:2017-tn17-101-tn21 | vừa |
| R34 | Cho góc không gian (K.GOC-KG): dựng góc trước rồi suy chiều cao | TRUNG-DIEM hoặc CAO-TG | 3DVG | 0 / 2 | 2 / 5 | of:2024-tn24-101-tn44, tt:pbcht-tln2 | thấp |
| R35 | Khối là một phần của khối khác (tứ diện / chóp con) | KHONG | TI-SO-TT | 1 / 0 | 1 / 2 | c7:kda-p365-c73 | thấp |

### Tỉ số thể tích

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R36 | Chóp tam giác / tứ diện, điểm chia trên cạnh | KHONG (mặt cắt cho bằng song song: SS) | TI-SO-TT | 2 / 1 | 3 / 4 | c7:hoc247-33015-p1-cauhoi, c7:kda-p56-dng6c8 | vừa |

### Mặt cầu ngoại tiếp

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R37 | Hộp chữ nhật / lập phương (đường kính = đường chéo khối) | KHONG | DN | 3 / 0 | 3 / 3 | c7:cdmnmtmc-p298-c127choh, c7:dvdc-p354-cau231, c7:vdcmc-p3-baitap | cao |
| R38 | Lăng trụ đứng: tâm là trung điểm đoạn nối tâm hai đáy | TRUC-MC | DN | 1 / 1 | 2 / 2 | c7:dvdc-p253-cau65 | vừa |
| R39 | Chóp: dựng trục đường tròn đáy và trung trực cạnh bên, hoặc tìm các góc vuông cùng nhìn một đoạn | TRUNG-DIEM + TRUC-MC | 3DVG | 0 / 1 | 1 / 2 | of:2020-tn20-101-tn42 | thấp |

### Góc đường – đường (ngoài 14 nhóm bắt buộc)

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R40 | Không có điểm dữ kiện (P không có MAT-PHU): đổi một đường sang đường song song là cạnh / đường chéo mặt | KHONG | DN | 2 / 1 | 5 / 6 | c7:pnl-p15-trcnghimc18, c7:tt-p7-vd13 | vừa |
| R41 | Một đường qua trung điểm (P có MAT-PHU): dùng đường trung bình | TRUNG-DIEM | TB-THALES | 2 / 1 | 3 / 5 | c7:pnl-p13-tluync8, c7:tt-p13-c20 | vừa |

### Vectơ trong hình khối (ngoài 14 nhóm bắt buộc)

| # | Điều kiện | V | G | Mục ủng hộ (lời giải / suy) | Ý khớp / ý thoả điều kiện | id ví dụ | Tin cậy |
|---|---|---|---|---|---|---|---|
| R42 | Tổng / tích vô hướng vectơ | KHONG | VEC | 0 / 3 | 3 / 4 | tt:ams2-tn9, tt:haiduong-p1-phanicau4, tt:tiengiang-p2-phanicau12 | vừa |

## Tổ hợp KHÔNG suy được bằng luật (phải đọc lời giải)
| Tổ hợp | Vì sao | Ví dụ |
|---|---|---|
| C.GOC.DT-MP với mặt chéo hoặc mặt qua điểm dữ kiện, chóp | Phải tìm được hình chiếu của đường lên mặt; có bài cần HC-MP, có bài có sẵn đường vuông góc | lop11-040.b, c7:pnl-p73-c25._ |
| C.KC.CHEO khi một đường đi qua trung điểm / điểm chia | Chọn mặt phẳng song song nào tuỳ cấu hình; có lời giải dùng tọa độ hoá | lop11-051.c, tt:vinhphuclan2 |
| C.KC.DIEM-MP từ trọng tâm / điểm chia đến mặt chéo | Chuỗi đổi điểm nhiều bước | lop11-006.c |
| C.DAI (độ dài, tỉ số độ dài) | Thalès, Menelaus, công thức tròn xoay hoặc cực trị hàm số tuỳ đề | lop11-244.d, lop11-261, tt:ams2-tln6 |
| C.DT.* (diện tích thiết diện, tam giác, xung quanh) | Phụ thuộc hình dạng tìm được ở bước trước | lop11-179.c, of:2019-tn19-101-tn38 |
| C.GT.HINH-CHIEU (hình chiếu, ảnh song song, quỹ tích) | Ba mẫu, ba cách khác nhau | lop11-161.c, lop11-183.c, lop11-267 |
| C.GT.DONG-QUY (đồng quy, thẳng hàng, cố định) | Một mẫu | lop11-244.c |
| C.TT.KHOI có góc hoặc khoảng cách gián tiếp | Cách dựng góc và đường cao tuỳ dữ kiện | of:2023-tn23-101-tn44, lop11-187.a |
| Cực trị trên hình khối (A.CUC-TRI) | Cách lập hàm / đánh giá tuỳ đề | tt:thainguyen2-p3-phaniiicau1 |

## Ý trong nhãn tay mà bảng không đoán đúng
- C.DAI: lop11-244.d, lop11-261._, of:2019-tn19-101-tn27._, of:2024-tn24-101-tn4._, tt:ams2-tln6._
- C.DT.TG: tt:thainguyen2-p3-phaniiicau1._
- C.DT.THIET-DIEN: lop11-179.c
- C.DT.XQ-TP: of:2019-tn19-101-tn38._
- C.GOC.DT-DT: lop11-115.b, c7:pnl-p14-trcnghimc10._, tt:hanoi-tn11._
- C.GOC.DT-MP: lop11-040.b, lop11-061.b, tt:bacgiang2-tn7._
- C.GT.DIEM: lop11-159.a, lop11-159.b, lop11-246._
- C.GT.DONG-QUY: lop11-244.c
- C.GT.HINH-CHIEU: lop11-161.c, lop11-183.c, lop11-267._
- C.GT.HINH-GI: lop11-297.b
- C.GT.TUYEN: lop11-108.a, lop11-175.b, lop11-272._
- C.KC.CHEO: lop11-042.b, lop11-051.c, lop11-189.b, thithu-vinhphuclan2-p8-phniiic1._
- C.KC.DIEM-MP: lop11-006.c
- C.MC.NGOAI: c7:cdtnmchc-p8-vd5cho._
- C.SS.DT-MP: lop11-286._
- C.SS.MP-MP: lop11-296.a, lop11-297.d
- C.TT.KHOI: lop11-002.a, lop11-187.a, c7:cdqhvgtk-p519-c66choh._, c7:cdqhvgtk-p523-c74choh._, of:2023-tn23-101-tn44._
- C.TT.TI-SO: c7:nnd-p7-btptrcnghimc13._
- C.VEC: tt:chuyenthaibinh-p1-phanicau3._

Phủ: 120 / 161 ý có V, G (hình khối, lý thuyết, tròn xoay) được ít nhất một dòng đoán đúng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo: 42 luật rút từ 150 nhãn tay v1.01 | (BA) Celine |
