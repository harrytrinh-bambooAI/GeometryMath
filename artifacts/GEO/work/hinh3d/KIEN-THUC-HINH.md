# Rà kiến thức hình học cho công cụ vẽ hình không gian
Phiên bản: v1.00 · 2026-12-30 · (BA) Celine · thẻ K-GEOH3D5

## 0. Đọc trước
- **Kết quả chính (mục 4):** sau đợt 4 của `PLAN-HINH-3D.md` v1.03, vẽ trọn được **36/60** bài lấy ngẫu nhiên; 15 trong 36 bài đó học sinh phải tự tính kích thước từ giả thiết.
- **Nguồn:** 889 bài SGK, sách bài tập (`BAI-*.jsonl`); 3.650 bài kho (`materials/input/items`); bảng tra cứu thuật ngữ cuối 4 tập SGK Kết nối tri thức lớp 11, 12; PLAN v1.03, TECH v1.00, UX và mã `app/web/src/shared/viewer` ngày 30/12/2026.
- **Cột "Số bài":** `S` = sách (trên 889), `K` = kho (trên 3.650). Đếm số **bài** có từ khoá (đề và lời giải). Sau đó là kết quả soát tay: `10/10` = mẫu 10 bài khớp (hạt giống 20261230) đúng cả 10; `gđ` = gần đúng, chưa soát.
- **Cột "Đáp ứng":** `CÓ` = đang chạy; `Đ1`…`Đ4` = đợt trong PLAN; `GHÉP` = làm được bằng công cụ khác, chưa có nút riêng; `THIẾU` = chưa đợt nào có.
- **"Trang"** là số trang in trong SGK Kết nối tri thức; `11.1` = lớp 11 tập 1. Mã dạng `sbt11-b10-vd1` là mã bài trong tệp sách.
- **Cấp hai:** kho không có sách cấp hai. Mọi dòng ghi "lớp 6–9" dựa vào hiểu biết chung, **chưa có nguồn**, không có số đếm.
- **Chưa có sách lớp 10** (vectơ, hệ thức lượng, toạ độ trong mặt phẳng).
- `MVP.md` để hình phẳng ngoài phạm vi. Đường trong tam giác, tứ giác, đường tròn ở đây là dựng **trên một mặt của khối**.

## 1. Bảng khái niệm

### 1.1 Điểm đặc biệt
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì trên hình | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Trung điểm | 7–12 | sbt11-4.2 | S146 K1051 · 10/10 | đặt trên cạnh, đoạn | Điểm | CÓ |
| Điểm chia đoạn theo tỉ số; điểm tuỳ ý trên cạnh | 8–12 | sgk 11.1 tr.91 (Thalès) | gđ | đặt M với AM = 2MC, kéo M | Điểm, kéo | CÓ; kéo Đ1 |
| Điểm đối xứng qua điểm (trên phần kéo dài) | 8–12 | l11d12-61 | S0 K48 · 10/10 | lấy E đối xứng A qua D | chưa có; kéo trên đường mở rộng chỉ gần đúng | THIẾU |
| Trọng tâm tam giác | 7–12 | sbt11-4.18 | S40 K259 · 10/10 | dựng G, nối SG | Trọng tâm | Đ2 |
| Trọng tâm tứ diện | 11–12 | sgk 12.1 (vectơ) | gđ | dựng G của bốn đỉnh | Trọng tâm (`centroid of`) | Đ2 |
| Trực tâm | 7–11 | sbt11-7.7 | S6 K20 · 10/10 | hạ H trong tam giác | Trực tâm | Đ2 |
| Giao điểm hai đường | 6–12 | sbt11-b10-vd1 | S62 K273 · 10/10 (gồm cả dòng sau) | tìm O = AC ∩ BD | Đường | CÓ |
| Giao điểm đường và mặt phẳng | 11–12 | sgk 11.1 tr.84 | gộp ở trên | tìm I = d ∩ (P) | Giao đường–mặt | Đ2 |
| Đổi tên điểm cho khớp đề | 7–12 | mọi bài | gđ | đổi M thành K | Đổi tên (UX) | Đ1 (PLAN chưa ghi rõ) |

### 1.2 Đường trong tam giác và tứ giác (trên mặt của khối)
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Đường cao của tam giác, của khối | 7–12 | sbt11-b27-vd2; chiều cao khối: 11.2 tr.55 | "đường cao" S13 K176 · 10/10; "chiều cao" S13 K212 · 10/10 | hạ đường cao, thấy kí hiệu vuông góc | Đường cao | Đ2 |
| Đường trung tuyến | 7–12 | sbt11ct1-4-2 | S4 K61 · 10/10 | nối đỉnh với trung điểm | Trung tuyến / GHÉP | CÓ ghép; Đ2 |
| Đường phân giác của góc | 7–12 | sbt11ct1-4-2 | S1 K6 · 7/7 | kẻ phân giác, chân phân giác | Phân giác | Đ2 |
| Đường trung trực của đoạn | 7–11 | sgk 11.2 tr.34 (mặt phẳng) | "trung trực" S1 K41 · 10/10, gồm cả mặt phẳng | kẻ trung trực trong một mặt | Trung trực | Đ2 |
| Đường trung bình | 8–12 | sbt11-b11-vd1 | S23 K120 · 10/10 | nối hai trung điểm | Đoạn | CÓ |
| Đường chéo | 6–12 | sbt11-b10-vd1 | S17 K69 · 9/10 | nối, lấy tâm đáy | Đoạn, Đường | CÓ |
| Tam giác cân, đều, vuông; Pythagore; đồng dạng | 7–9 | chưa có nguồn | gđ | nhận ra, đo cạnh, góc | Độ dài, Góc | CÓ |
| Hình bình hành, thoi, chữ nhật, vuông, thang (đáy) | 8–12 | sbt11-b10-vd1 | gđ | chọn đúng loại đáy | Kiểu đáy | Đ1 |

### 1.3 Đường tròn (trên mặt của khối)
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Đường tròn ngoại tiếp tam giác, hình vuông | 9–12 | sgk 11.2 (hình chóp đều) | S2 K54 · 8/10 (2 bài là mặt cầu) | dựng tâm, đường tròn | Đường tròn ngoại tiếp | Đ2 |
| Đường tròn nội tiếp | 9–12 | l11d6-68 | S0 K12 · 10/10 | dựng tâm, đường tròn | Đường tròn nội tiếp | Đ2 |
| Dây cung | 9, 12 | t4-td3-tn6 | S7 K19 · 1/10 (đa số là "dây" thực tế) | nối hai điểm trên đường tròn | Điểm trên mặt cong, Đoạn | Đ4 |
| Tiếp tuyến của đường tròn, mặt cầu | 9, 12 | sgk 11.2 tr.84 là tiếp tuyến đồ thị | S0 K9 · 3/9 (6 bài là đồ thị hàm số) | kẻ tiếp tuyến từ điểm | Tiếp tuyến | Đ4 |
| Góc ở tâm, góc nội tiếp, cung | 9 | chưa có nguồn | gđ | đo góc ba điểm | Góc | CÓ góc; cung THIẾU |

### 1.4 Quan hệ song song
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Hai đường thẳng song song, cắt nhau, chéo nhau | 11 | sgk 11.1 tr.78 | song song S15 K28 · 10/10; chéo nhau S22 K48 · 10/10 | nhận vị trí, kẻ đường song song | Song song | Đ2 |
| Đường thẳng song song với mặt phẳng | 11 | sgk 11.1 tr.84 | S47 K140 · 4/10 đúng đường–mặt, còn lại mặt–mặt | kiểm, dựng | Song song | Đ2 |
| Hai mặt phẳng song song; định lí Thalès | 11 | tr.88, 91 | S53 K96 · 10/10 | dựng mặt qua điểm, song song mặt | Mặt song song | Đ2 |
| Mặt phẳng song song với hai đường thẳng | 11 | sbt11ct1-cc-tl4 | gđ | dựng mặt qua M, song song a và b | hai đường song song rồi mặt qua ba điểm | GHÉP (Đ2) |
| Đồng phẳng, thẳng hàng, đồng quy | 11 | tr.72, 81 | đồng phẳng S11 K25, thẳng hàng S20 K49, đồng quy S5 K28 · đều 10/10 | mở rộng đường, mặt để thấy | Mở rộng, Mặt | CÓ |

### 1.5 Quan hệ vuông góc
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Hai đường thẳng vuông góc | 11 | sgk 11.2 tr.29 | S87 K705 · 10/10 | thấy góc vuông, dựng | Vuông góc | Đ2 |
| Đường thẳng vuông góc mặt phẳng | 11 | tr.31 | S185 K1254 · 8/10 (2 bài là mặt–mặt) | hạ, dựng đường vuông góc | Vuông góc | Đ2 |
| Hai mặt phẳng vuông góc | 11 | tr.44 | S33 K254 · 10/10 | dựng mặt vuông góc | Vuông góc + mặt ba điểm | GHÉP (Đ2) |
| Mặt phẳng trung trực của đoạn | 11–12 | tr.34 | S1 K16 · 10/10 | dựng mặt, lấy giao với trục | trung điểm + mặt vuông góc đường | GHÉP (Đ2); đề xuất một chạm |
| Đường vuông góc chung | 11 | tr.57 (đoạn tr.53–57) | S7 K41 · 10/10 | vẽ đoạn vuông góc với cả hai đường | chỉ đo được số, không vẽ đoạn | THIẾU |
| Mặt phẳng phân giác (của góc nhị diện) | ngoài SGK | không thấy | S0 K0 | chia đôi góc nhị diện | không | THIẾU (không làm, mục 3) |

### 1.6 Giao và thiết diện
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Giao tuyến của hai mặt phẳng | 11 | sgk 11.1 tr.73 | S90 K223 · 10/10 | tìm và kẻ giao tuyến | Giao hai mặt | Đ2 |
| Thiết diện (mặt cắt) của khối đa diện | 11–12 | sbt11ct1-2-mau4 | S1 K204 · 10/10 | dựng mặt qua ba điểm | Mặt phẳng | CÓ; kéo mặt Đ3 |
| Thiết diện của nón, trụ, cầu; thiết diện qua trục | 9, 12 | chưa có trong SGK lớp 12 bộ này | gđ | cắt khối, đọc hình cắt | Thiết diện mặt cong | Đ4 |

### 1.7 Góc
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Góc ba điểm | 6–11 | mọi sách | gđ | chạm ba điểm | Góc | CÓ |
| Góc giữa hai đường thẳng (cả chéo nhau) | 11–12 | 11.2 tr.28 | S8 K90 · 10/10 | dời song song rồi đo | đường song song + góc ba điểm | THIẾU nút riêng (PLAN đợt 2 không ghi đường–đường) |
| Góc giữa đường thẳng và mặt phẳng | 11–12 | 11.2 tr.41 | S54 K535 · 6/10 (4 bài là mặt–mặt) | thấy hình chiếu rồi đo | Góc đường–mặt | Đ2 |
| Góc giữa hai mặt phẳng | 11–12 | 11.2 tr.44 | S27 K146 · 10/10 | chọn hai mặt | Góc mặt–mặt | Đ2 |
| Góc nhị diện, góc phẳng nhị diện (có thể tù) | 11 | 11.2 tr.47 | S18 K132 · 10/10 | chọn cạnh và hai nửa mặt, thấy góc phẳng | góc mặt–mặt chỉ cho góc ≤ 90° | THIẾU |

### 1.8 Khoảng cách, hình chiếu, phép chiếu
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Khoảng cách hai điểm | 6–12 | sbt12cd-35 | S1 K12 · 10/10 ("khoảng cách giữa hai…") | đo | Độ dài | CÓ |
| Từ điểm đến đường thẳng | 11–12 | 11.2 tr.55 | S3 K27 · 10/10 | đo, thấy đoạn vuông góc | Độ dài (điểm + đường) | CÓ |
| Từ điểm đến mặt phẳng | 11–12 | 11.2 tr.55; 12.2 tr.38 | S26 K267 · 10/10 | đo, thấy chân H | Độ dài (điểm + mặt) | CÓ |
| Đường–mặt, mặt–mặt song song | 11 | 11.2 tr.56 | gđ | đo | Độ dài | CÓ (chỉ số) |
| Hai đường thẳng chéo nhau | 11 | 11.2 tr.53–57 | S16 K190 · 9/10 | đo | Độ dài (hai đường) | CÓ số; đoạn THIẾU |
| Phép chiếu vuông góc, hình chiếu | 11–12 | 11.2 tr.38–39 | S56 K520 · 10/10 | dựng chân H, hình chiếu đoạn | Hình chiếu | Đ2 |
| Phép chiếu song song | 11 | 11.1 tr.96 | S18 K27 · 10/10 | chiếu điểm theo phương cho trước | đường song song + giao đường–mặt | GHÉP (Đ2) |
| Hình biểu diễn của hình không gian | 11 | 11.1 tr.98 | S13 K9 · 10/10 | nhận hình vẽ đúng | xoay, góc nhìn | GHÉP; không làm công cụ vẽ (mục 3) |
| Hình chiếu trục đo, hình chiếu phối cảnh, bản vẽ | 11 chuyên đề | chuyên đề 11, CĐ3, tr.52–81 | gđ | dựng ba hình chiếu | góc nhìn trước, trên, trái | THIẾU (không làm) |

### 1.9 Khối đa diện
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Hình chóp, chóp đều | 8, 11–12 | 11.1 tr.75 | S215 K1434 · gđ | dựng, đổi đáy, kéo đỉnh | Kiểu đáy, thanh trượt | CÓ mẫu; Đ1 |
| Tứ diện, tứ diện đều | 11–12 | 11.1 tr.76 | S97 K395 · gđ | dựng theo cạnh | chóp đáy tam giác; tứ diện | Đ1; Đ3 |
| Lăng trụ, lăng trụ đứng, đều | 7, 11–12 | 11.1 tr.92; 11.2 tr.49–50 | S60 K501 · gđ | dựng | Kiểu đáy | Đ1 |
| Lăng trụ xiên, hộp xiên | 11–12 | 11.1 tr.93 | gđ | dựng theo chân đường cao | Hình xiên | Đ3 |
| Hình hộp, hộp chữ nhật, lập phương | 5–12 | 11.1 tr.93 | S117 K504 · gđ | dựng | Kiểu đáy | CÓ mẫu; Đ1 |
| Hình chóp cụt đều | 11 | 11.2 tr.52, 61 | S13 K52 · 10/10 | dựng, đo | Hình cụt | Đ3 |
| Khối bát diện, khối đa diện đều | ngoài SGK hiện hành | bs2-50 | bát diện S0 K2 · 2/2; đa diện đều S0 K0 | dựng | hai chóp chung đáy | THIẾU (không làm riêng) |
| Khối đa diện ghép, chia khối | 11–12 | l11d13-11 | S0 K50 · 10/10 ("khối đa diện") | tách khối, gọi tên phần | Mặt cắt tách khối | Đ3 |
| Lăng trụ cụt (cột cao khác nhau) | ngoài SGK | sgk12-b16-vdg1 | gđ | dựng ba cạnh bên khác độ cao | điểm trên cạnh lăng trụ + mặt ba điểm | GHÉP (Đ2) |

### 1.10 Khối tròn xoay và mặt cầu
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Hình nón, hình trụ; bán kính, đường cao, đường sinh | 9, 12 | chưa có nguồn SGK cấp hai; đề thi 12 | nón S0 K47; trụ S2 K58 (gđ); đường sinh K16 · 10/10 | dựng, đổi r, h; kẻ đường sinh | Khối tròn | Đ1; đường sinh Đ4 |
| Hình nón cụt | 9 | chưa có nguồn | S0 K0 | dựng | không | THIẾU |
| Mặt cầu, khối cầu (gốc ở tâm khối) | 9, 12 | 12.2 tr.54 | S45 K310 · gđ | dựng, đổi R | Khối cầu | Đ1 |
| Đường tròn lớn, kinh độ, vĩ độ | 9, 12 | 12.2 (sgk12-b17-vd5) | kinh độ S2 K2 · 4/4; đường tròn lớn K1 · 1/1 | đặt điểm trên cầu, vẽ cung | Điểm trên mặt cong, đường tròn lớn | Đ4; đo độ dài cung THIẾU |
| Vật thể, khối tròn xoay do quay hình phẳng (tích phân) | 12 | 12.2 tr.22–24 | "quay quanh" S2 K12 · 9/10 | quay miền phẳng quanh trục | không | THIẾU |

### 1.11 Nội tiếp, ngoại tiếp, tiếp xúc
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Mặt cầu ngoại tiếp chóp, tứ diện, lăng trụ; tâm cầu | 12 (đề thi) | không có trong SGK bộ này | S0 K95 · 10/10 | dựng trục đường tròn đáy, tìm tâm, thấy cầu | TECH chỉ có cầu ngoại tiếp lập phương | Đ3 (PLAN ghi tên, TECH chưa có kiểu vật) |
| Mặt cầu nội tiếp | 12 | l12d4-25 | S0 K6 · 2/6 (4 bài là "nội tiếp trong cầu") | tìm tâm, thấy cầu | như trên | Đ3 (như trên) |
| Trụ, nón, lăng trụ nội tiếp, ngoại tiếp nhau | 12 | l11d14-22 | S0 K16 · 10/10 | đặt khối trong khối | Khối ghép, nội tiếp | Đ3 (như trên) |
| Trục đường tròn ngoại tiếp đáy | 11–12 | lời giải đề thi | gđ | kẻ đường qua tâm, vuông góc đáy | đường tròn + đường vuông góc | GHÉP (Đ2) |
| Tiếp xúc, tiếp diện (mặt phẳng tiếp xúc) | 9, 12 | oxd3-52 | tiếp xúc S0 K38 · 10/10; tiếp diện K1 · 1/1 | đặt cầu chạm mặt phẳng | Mặt phẳng tiếp xúc | Đ4; với cầu trong Oxyz THIẾU |

### 1.12 Thể tích và diện tích
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Thể tích khối chóp, lăng trụ, hộp, chóp cụt, khối tròn | 5–12 | 11.2 tr.61 | S64 K864 · gđ | đọc, đổi kích thước | Số đo sống | Đ1; cụt Đ3 |
| Thể tích phần khối (tứ diện con, khối sau khi cắt) | 11–12 | sbt11-on-43 | gđ | chọn phần, đọc thể tích | Tách khối | Đ3 (chỉ phần do mặt cắt tạo ra) |
| Tỉ số thể tích | 12 | sbt11-7.38 | S1 K79 · 10/10 | so hai phần | Tỉ số thể tích | Đ3 |
| Diện tích xung quanh, toàn phần, mặt, thiết diện | 5–12 | sbt11ct-3-mau4 | xq/tp S2 K42; "diện tích" S11 K326 · gđ | đọc | Số đo sống | Đ1; thiết diện Đ3 |

### 1.13 Vectơ
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Vectơ trong không gian, bằng nhau, đối, độ dài | 12 | 12.1 tr.46 | S208 K490 · gđ | vẽ mũi tên giữa hai điểm | Vectơ | Đ2 |
| Tổng, hiệu, tích với số; quy tắc hình hộp | 12 | 12.1 | gđ | thấy vectơ tổng | PLAN, TECH chưa tả phép toán | THIẾU |
| Tích vô hướng, góc giữa hai vectơ | 12 | 12.1 tr.55–56 | S7 K7 · gđ | đo góc, đọc giá trị | Góc ba điểm | GHÉP; giá trị tích THIẾU |
| Tích có hướng | 12 | 12.2 tr.30 | S1 K2 · 3/3 | thấy vectơ vuông góc | không | THIẾU |
| Hợp lực, trọng lực, lực căng | 12 | sbt12cd-c2s3-vd8 | S14 K50 · 8/10 | vẽ các vectơ lực cùng gốc | ghép cạnh hình hộp | GHÉP, khó (cần vectơ từ toạ độ) |

### 1.14 Toạ độ và phương trình (Oxyz)
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Hệ trục Oxyz, toạ độ điểm, vectơ | 12 | 12.1 tr.60–63 | "Oxyz" S192 K754 · gđ | xem toạ độ, đặt điểm | Toạ độ | Đ2 |
| Không gian Oxyz trống (không có khối) | 12 | mọi bài Oxyz | gđ | đặt điểm của đề trên trục | TECH: nền phải là một khối | THIẾU |
| Toạ độ ngoài khoảng −3 đến 3 | 12 | UX mục "Toạ độ" | S155/218, K445/708 bài có bộ ba số vượt 3 (đếm máy, gđ) | nhập (800; 500; 7) | ô nhập chỉ nhận −3…3 | THIẾU |
| Phương trình mặt phẳng, vectơ pháp tuyến | 12 | 12.2 tr.30–33 | S42 K65 (pt), S34 K99 (pháp tuyến) · gđ | nhập phương trình, thấy mặt | chỉ **xem** phương trình mặt đang chọn | xem Đ2; nhập THIẾU |
| Phương trình đường thẳng, vectơ chỉ phương | 12 | 12.2 tr.41–46 | S30 K60 (pt), S32 K95 (chỉ phương) · gđ | nhập đường, xét vị trí tương đối | không | THIẾU |
| Phương trình mặt cầu | 12 | 12.2 tr.54 | S22 K62 · gđ | nhập tâm, bán kính | cầu chỉ đặt ở gốc | xem Đ2; nhập THIẾU |
| Mặt phẳng cắt mặt cầu theo đường tròn | 12 | oxd3-56 | S0 K9 · 5/9 | thấy đường tròn giao | Thiết diện mặt cong | Đ4; cầu đặt tuỳ ý THIẾU |

### 1.15 Biến hình, di động, quỹ tích, cực trị
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Đối xứng qua điểm, trục, mặt phẳng | 8, 11–12 | oxd3-69 | S0 K48 · 10/10 | lấy ảnh đối xứng | không | THIẾU |
| Phép biến hình phẳng (tịnh tiến, quay, vị tự) | 11 chuyên đề | chuyên đề 11, CĐ1 | S0 K0 | hình phẳng | không | ngoài phạm vi |
| Điểm di động, "M thay đổi trên cạnh" | 9–12 | sbt11-4.39 | "di động, di chuyển" S13 K124 · 9/10 (gồm chuyển động) | kéo M, xem hình đổi | Điểm tuỳ ý, kéo | CÓ điểm; kéo Đ1 |
| Quỹ tích, tập hợp điểm | 9–12 | sgk12-b17-vd3 | S2 K11 · 10/10 | để lại vết khi kéo | không | THIẾU |
| Giá trị lớn nhất, nhỏ nhất | 9–12 | sbt11-7.40 | S7 K183 · 10/10 | kéo, theo dõi số đo | số đo sống | Đ1 (chỉ khi số đó không bị khoá) |

### 1.16 Bài thực tế
| Khái niệm | Lớp | Nguồn | Số bài · soát | Học sinh làm gì | Công cụ | Đáp ứng |
|---|---|---|---|---|---|---|
| Vật thật quy về khối (kim tự tháp, bể, lều, mái, phòng) | 7–12 | sbt11-4.11 | S54 K213 · 10/10 | chọn khối gần đúng, đổi kích thước | Khối, thanh trượt | Đ1, Đ3 |
| Cắt, gấp, gò từ tấm bìa, tôn; trải phẳng | 9–12 | sbt11-7.40 | S4 K7 · 10/10 | gấp tấm phẳng thành khối, khoét góc | Trải hình | Đ3 (chiều khối→phẳng; khoét góc THIẾU) |
| Đường đi ngắn nhất trên mặt khối | 9–12 | oxd5-37 | S0 K6 · 6/6 | trải phẳng, kẻ đoạn thẳng | Trải hình | Đ3; kẻ đoạn trên hình trải chưa ghi |
| Ra-đa, máy bay, định vị (Oxyz đơn vị km) | 12 | sgk12-b8-vd5 | gđ | đặt điểm, đường bay, mặt cầu phủ sóng | Oxyz | THIẾU (mục 1.14) |
| Khung nhà, cấu kiện trong ảnh | 11 | sgk11-7.4 | gđ | đọc hình cho sẵn | không | không làm |

## 2. Danh sách THIẾU, xếp theo số bài bị ảnh hưởng
Số bài = `S + K`; các dòng chồng nhau, không cộng dồn.

| # | Thiếu | Bài ảnh hưởng | Đề xuất đợt | Một chạm hay ghép |
|---|---|---|---|---|
| T1 | Cảnh Oxyz trống và toạ độ ngoài −3…3 (khung tự co theo số) | khoảng 940 (Oxyz S192 + K754, gđ); vượt 3: ít nhất 600 | 2 (làm cùng "toạ độ") | nền mới "chỉ có trục"; tự co tỉ lệ |
| T2 | Dựng hình theo giả thiết: góc, cạnh bên, mặt vuông góc đáy, chân đường cao | khoảng 300 bài cho góc bằng số độ (S30 K274, gđ); 15/36 bài vẽ được ở mục 4 phải tự tính | 1 (chân S) và 2 (góc) | một bảng "Đặt theo đề": chọn chân S, nhập cạnh bên hoặc góc, hình tự tính |
| T3 | Nhập mặt phẳng, đường thẳng, mặt cầu bằng phương trình; cầu đặt ở tâm bất kì | 261 (S86 K175: hợp của ba loại phương trình, gđ) | 2 (mặt, đường), 4 (cầu) | một chạm: ba mẫu ô nhập |
| T4 | Tâm và mặt cầu ngoại tiếp (và nội tiếp) chóp, tứ diện, lăng trụ | 95 ngoại tiếp + 6 nội tiếp | 3, TECH bổ sung kiểu vật | một chạm: chọn khối → tâm, trục đáy, cầu |
| T5 | Góc nhị diện (chọn cạnh, hiện góc phẳng, cho góc tù) | 150 (S18 K132) | 2 | một chạm: chạm cạnh rồi hai mặt |
| T6 | Góc giữa hai đường thẳng | 98 (S8 K90) | 2 | một chạm, tự dời song song và vẽ góc |
| T7 | Đoạn vuông góc chung (vẽ đoạn, hai chân) | 48 đề/lời giải nhắc; khoảng cách chéo nhau 206 | 2 | một chạm từ công cụ Độ dài đang có |
| T8 | Điểm đối xứng và điểm chia ngoài | 48 | 2 | một chạm "Đối xứng qua" (điểm; sau đó đường, mặt) |
| T9 | Phép toán vectơ (tổng, hiệu, k·u), giá trị tích vô hướng, tích có hướng | trong 698 bài có vectơ, chưa tách được | 2 | ghép trước; một chạm cho tổng |
| T10 | Phép chiếu song song một chạm | 45 (S18 K27) | 3 | ghép được từ đợt 2; nút riêng sau |
| T11 | Vết điểm khi kéo (quỹ tích) | 13 | 3 | bật/tắt "để vết" |
| T12 | Khối tròn xoay do quay hình phẳng | 14 | sau đợt 4 | chỉ làm mẫu quay tam giác, hình chữ nhật, nửa đường tròn |
| T13 | Trải phẳng: gấp ngược, khoét góc, kẻ đường trên hình trải | trải phẳng 11, đường ngắn nhất 6 | 3 (kẻ đoạn); khoét góc sau | kẻ đoạn trên hình trải |
| T14 | Đo độ dài cung trên đường tròn lớn | 5 (kinh, vĩ độ và đường tròn lớn) | 4 | ghép thêm vào đo |
| T15 | Hình nón cụt | 0 trong dữ liệu; có ở lớp 9 (chưa có nguồn) | 3, cùng chóp cụt | một chạm, thêm một nhánh khối |

### Xét riêng theo yêu cầu
| Mục | Số bài | Kết luận |
|---|---|---|
| Đường vuông góc chung | 48 | Làm, đợt 2, một chạm (T7). Đã đo được số nên phần thêm nhỏ |
| Mặt phẳng trung trực | 17 | Làm, đợt 2, một chạm (ghép từ trung điểm và mặt vuông góc đường) |
| Phân giác của góc nhị diện (mặt phẳng phân giác) | 0 | **Không làm:** không có bài nào, không thấy trong thuật ngữ SGK |
| Tâm cầu ngoại tiếp chóp | 95 | Làm, đợt 3, một chạm (T4) |
| Chóp cụt và nón cụt | 65 và 0 | Chóp cụt giữ đợt 3; nón cụt làm kèm, chi phí thấp |
| Bát diện | 2 | **Không làm riêng:** không có trong SGK hiện hành; ghép hai chóp đáy vuông |
| Phép chiếu song song | 45 | Đợt 2 ghép được; nút riêng đợt 3. Ghi vào PLAN vì là nội dung SGK lớp 11 |
| Trải phẳng | 11 | Giữ đợt 3; thêm kẻ đoạn trên hình trải |
| Điểm di động | 137 | Đợt 1 đáp ứng bằng kéo |
| Cực trị | 190 | Số đo sống là đủ. **Không làm** nút "tìm giá trị lớn nhất": giải hộ học sinh và lộ đáp số |

### Không làm, kèm lí do
| Mục | Lí do |
|---|---|
| Vẽ hình biểu diễn bằng tay, hình chiếu trục đo, phối cảnh, bản vẽ kĩ thuật | công cụ vẽ kĩ thuật khác loại; góc nhìn trước, trên, trái đủ để quan sát |
| Phép biến hình phẳng, đồ thị và tiếp tuyến của hàm số | không phải hình không gian |
| Khung nhà, ảnh công trình | đề cho sẵn hình, học sinh chỉ đọc |
| Đa diện đều (12, 20 mặt) | 0 bài |

## 3. Đề nghị sửa PLAN và TECH (BA đề xuất; PO quyết, Ben soát kĩ thuật)
1. Đợt 2 thêm: cảnh Oxyz trống, bỏ giới hạn −3…3, nhập phương trình mặt phẳng và đường thẳng, góc đường–đường, góc nhị diện, đoạn vuông góc chung, điểm đối xứng, "Đặt theo đề".
2. Đợt 3: định nghĩa kiểu vật "mặt cầu dựng thêm" (tâm, bán kính) và khối nội tiếp, ngoại tiếp; hiện `SolidSpec` chỉ có cầu ở gốc và cầu ngoại tiếp lập phương.
3. Đợt 1: ghi rõ "đổi tên điểm" (đã có trong UX).

## 4. Thử thật trên 60 bài
**Cách lấy:** `random.seed(20261230)`. Sách: 3 bài mỗi tệp × 10 tệp. Kho: 6 bài mỗi nhóm × 5 nhóm (chóp, lăng trụ và hộp, khối tròn, Oxyz, còn lại). Không thay bài nào sau khi rút.

**Cách chấm:** `Được` = dựng được đúng hình của đề và mọi vật phụ cần dùng bằng công cụ sau đợt 4 (tính cả ghép). `Được*` = được nhưng học sinh phải tự tính kích thước hoặc kéo tới. `Một phần` = thiếu một vật then chốt, hoặc chỉ minh hoạ mượn được. `Không` = không dựng được hoặc không có gì để dựng. Đây là chấm trên giấy theo PLAN, chưa chạy (đợt 2–4 chưa viết).

| Kết quả | Sách (30) | Kho (30) | Tổng (60) |
|---|---|---|---|
| Được | 9 | 12 | 21 |
| Được* | 7 | 8 | 15 |
| **Vẽ trọn được** | **16** | **20** | **36 (60 %)** |
| Một phần | 4 | 8 | 12 |
| Không | 10 | 2 | 12 |

| # | Mã bài | Cần vẽ | Chấm | Lí do nếu không trọn |
|---|---|---|---|---|
| 1 | sbt11-4.31 | chóp đáy bình hành, mặt qua E song song đáy, giao tuyến | Được | |
| 2 | sbt11-b13-vd3 | lăng trụ, trung điểm, giao đường–mặt | Được | |
| 3 | sbt11-b13-vd2 | tứ diện, mặt qua E song song một mặt | Được | |
| 4 | sbt11ct1-cc-tn6 | hai đường song song và mặt phẳng trừu tượng | Một phần | chỉ mượn được cạnh khối |
| 5 | sbt11ct1-cc-tl4 | chóp đáy vuông, mặt qua M song song hai đường | Được* | tự tính vị trí S |
| 6 | sbt11ct1-3-1 | tứ diện, hai trọng tâm | Được | |
| 7 | sbt11-on-43 | lăng trụ tam giác đều, trung điểm, góc nhị diện | Được | góc này nhọn |
| 8 | sbt11-7.29 | chóp có mặt bên đều vuông góc đáy, khoảng cách | Được* | tự tính chân và chiều cao |
| 9 | sbt11-b22-vd3 | lăng trụ bát giác, góc hai cạnh | Được | ghép góc đường–đường |
| 10 | sbt11ct-cc-tn4 | chóp, hai hình chiếu của A | Được | |
| 11 | sbt11ct-3-mau2 | chóp đều mọi cạnh a, góc hai mặt | Được* | tự tính chiều cao |
| 12 | sbt11ct-cc-tn3 | tứ diện có chân đường cao là trực tâm | Được* | tự dựng trực tâm rồi kéo đỉnh |
| 13 | sbt12cd-15 | hộp theo toạ độ đỉnh | Không | Oxyz trống, toạ độ vượt 3 |
| 14 | sbt12cd-22 | hai điểm Oxyz | Không | toạ độ vượt 3 |
| 15 | sbt12cd-29 | hai điểm, vectơ | Không | toạ độ vượt 3 |
| 16 | sbt12cd2-c5s3-vd7 | mặt cầu tâm cho trước | Không | không đặt được cầu ở tâm bất kì |
| 17 | sbt12cd2-74 | hai đường theo phương trình | Không | không nhập được đường |
| 18 | sbt12cd2-c5s3-vd6 | cầu tâm I qua M | Không | không đặt được cầu ở tâm bất kì |
| 19 | sgk11-b12-vd3 | hai đường chéo nhau trừu tượng, mặt song song | Một phần | chỉ mượn được cạnh khối |
| 20 | sgk11-b10-vdg1 | giải thích giá ba chân | Không | không có gì để dựng |
| 21 | sgk11-4.9 | mệnh đề về ba đường thẳng | Một phần | chỉ mượn được cạnh khối |
| 22 | sgk11-on-13 | tứ diện đều, hai trung điểm, khối con | Được* | tự tính chiều cao |
| 23 | sgk11-b26-vd2 | hộp đứng đáy thoi, hai khoảng cách | Được | |
| 24 | sgk11-7.4 | khung nhà gỗ trong hình | Không | đọc hình cho sẵn |
| 25 | sgk12-b6-lt1 | lập phương, vectơ | Được | |
| 26 | sgk12-b8-vd5 | đường bay theo toạ độ km | Không | toạ độ hàng trăm |
| 27 | sgk12-b6-vd11 | tứ diện có hai cạnh cùng vuông góc AB, vectơ | Được* | tự đặt đỉnh cho vuông góc |
| 28 | sgk12-b14-vd8 | ba điểm, mặt phẳng | Không | Oxyz trống, toạ độ 4 |
| 29 | sgk12-b17-vd5 | hai điểm trên cầu theo kinh, vĩ độ, cung nối | Một phần | không đo được độ dài cung, đặt điểm theo góc chưa tả |
| 30 | sgk12-b16-vdg1 | ba cột cao 7, 6, 5 và mái | Được* | ghép từ lăng trụ, điểm chia tỉ lệ |
| 31 | l11d7-2 | chóp đáy vuông, các quan hệ | Được | |
| 32 | l11d7-52 | chóp mọi cạnh a, khoảng cách chéo | Được* | tự tính chiều cao |
| 33 | l11d12-9 | chóp bình hành, hai giao điểm | Được | |
| 34 | bs2-118 | đáy bình hành theo diện tích, chân đường cao | Được* | tự tính góc đáy và chân |
| 35 | bs2-40 | chóp tứ giác đều theo cạnh bên | Được* | tự tính cạnh đáy |
| 36 | cd6-tl161-115 | chóp, đường cao, góc đường–mặt | Được | |
| 37 | l11d5-9 | lập phương, góc hai đường | Được | ghép |
| 38 | l11d6-91 | lăng trụ, trọng tâm, điểm chia | Được | |
| 39 | l11d5-32 | lập phương, mặt qua C vuông góc BD | Được | |
| 40 | l11d6-38 | lập phương, khoảng cách chéo | Được | |
| 41 | l11d3-27 | lăng trụ, hình chiếu song song | Được | ghép |
| 42 | lop11-029 | lăng trụ xiên, chân là trọng tâm | Được* | tự tính độ lệch và chiều cao |
| 43 | l12d4-26 | tứ diện đều, cầu ngoại tiếp | Một phần | TECH chưa có cầu ngoại tiếp |
| 44 | l11d14-22 | lập phương, nón và trụ bên trong | Một phần | TECH chưa có khối nội tiếp |
| 45 | l12d4-6 | nón, thiết diện qua trục | Được* | tự đặt r = h |
| 46 | lop11c7-lvd-p59-rnluynln2c12 | chóp, cầu ngoại tiếp | Một phần | như bài 43 |
| 47 | l11d14-17 | trụ, A và B trên hai đáy với AB cho trước | Một phần | chỉ kéo gần đúng, không đặt theo độ dài |
| 48 | lop11c7-lvd-p47-nhm2b14 | chóp đều, cầu ngoại tiếp | Một phần | như bài 43 |
| 49 | oxd3-59 | mặt cầu tâm lệch gốc, điểm | Không | cầu tuỳ ý, toạ độ vượt 3 |
| 50 | ck5-o56 | cầu phủ sáng, đường đi | Không | cầu tuỳ ý |
| 51 | ck5-w26b | cabin hộp, điểm camera | Được* | tự tính cạnh, đặt điểm theo toạ độ |
| 52 | oxd3-85 | bốn điểm trên trục, trọng tâm | Một phần | không có cảnh trống, phải dựng đè lên khối khác |
| 53 | thithu-2025-chuyenhalong-p2-phanicau5 | hộp xiên theo ba vectơ | Được | |
| 54 | oxyz-052 | ba điểm, mặt phẳng, khoảng cách | Một phần | không có cảnh trống |
| 55 | ck5-w12b | ba lực cùng gốc | Được* | phải nghĩ ra cách ghép bằng cạnh hộp xiên |
| 56 | l11d5-97 | chóp cụt, đếm cạnh | Được | |
| 57 | l11d6-46 | chóp, hai hình chiếu | Được | |
| 58 | l11d12-61 | tứ diện đều, điểm đối xứng, mặt vuông góc | Một phần | không lấy được điểm đối xứng |
| 59 | t4-ct1-c17 | tứ diện đều, góc hai đường | Được* | tự tính chiều cao |
| 60 | bs1-26 | lăng trụ, trung điểm, quan hệ song song | Được | |

**Nếu làm thêm (ước tính trên chính 60 bài này, không phải số đo):** cầu và khối nội tiếp, ngoại tiếp (T4) thêm 4 bài (43, 44, 46, 48); Oxyz đủ (T1, T3) thêm tối đa 12 bài (13–18, 26, 28, 49, 50, 52, 54); điểm đối xứng thêm 1 (58). Tối đa khoảng 53/60.

## 5. Giới hạn và điều chưa chắc
- Số đếm theo từ khoá: bài nói cùng ý bằng chữ khác bị sót; kho có bài đại số lẫn vào (đồ thị, xác suất).
- Kho nghiêng về đề thi lớp 11, 12; không đại diện cho cấp hai và lớp 10.
- Số trang lấy từ bảng tra cứu cuối SGK qua nhận dạng chữ tự động, chưa mở từng trang để đối chiếu.
- 60 bài do một người chấm, chỉ đọc 330–420 ký tự đầu của đề, không đọc lời giải: vật phụ mà lời giải cần có thể nhiều hơn, nên 36/60 có thể còn cao.
- Giả định TẠM (độ tin cậy vừa): "tứ diện" ở đợt 3 và "đổi tên" ở đợt 1 sẽ làm; khối nội tiếp, ngoại tiếp chưa có kiểu vật trong TECH nên chưa tính là vẽ được.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: bảng khái niệm, 15 mục thiếu, thử 60 bài (36/60) | (BA) Celine |
