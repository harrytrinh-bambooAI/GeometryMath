# Thử đợt 1 màn dựng hình không gian
Phiên bản: v1.00 · 2026-12-31 · (Tester) Helen · thẻ K-GEOH3D58

**CHƯA NÊN xin duyệt bật.** Phép toán và công cụ chạy tốt, nhưng trên điện thoại còn hai lỗi mức cao mà học sinh gặp ngay: mở "Lời giải" thì hình và thanh công cụ đè lên chữ (L1); chạm vào mặt đang thấy thì chọn mặt khuất phía sau (L2). Sửa L1, L2 (nên kèm L3, L4) rồi xin duyệt.

Ô của bảng: **Đạt** 135 · **Lỗi** 21 · **Chưa có** 18 · chưa thử (?) 38 · không áp dụng (–) 39. Trong bảng: Đ = đạt, L + số = lỗi ở mục 2, C = chưa có.

## 0. Bản đã thử
- Bản HEAD tách riêng, cổng 54375 / 6435 / 8535 / 5535, cờ `geo.h3d = 1`, không gọi AI. Chromium, khổ 390×844 và 1366×768.
- Bấm thử: mã app `6345147e` (ca thử lấy ở `5a0006c4`). Trong lúc thử có `a00ddcad` (K-GEOH3D59) vá L11, L12 lộ đáp số: đã build lại `564b7c75`, chạy lại `h3d-*`, `lock-asked`, `measure` trên Chromium: 133/133 đạt.
- "Đ" nghĩa là đạt ở cả hai khổ. Số được so với số tự tính (công thức tay, script vectơ riêng trên toạ độ đỉnh), không lấy số của app làm chuẩn.

## 1. Thao tác × hình
| Thao tác | Chóp | Tứ diện | Lăng trụ | Hộp | Nón | Trụ | Cầu | Oxyz |
|---|---|---|---|---|---|---|---|---|
| Phóng to, thu nhỏ | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Xoay, lật, nhìn các phía | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Di chuyển điểm trên cạnh (kéo) | Đ | Đ | Đ | Đ | Đ | Đ | Đ | ? |
| Kéo đỉnh, đổi kích thước, hoàn tác | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Đổi loại hình, kiểu đáy | Đ | ? | ? | ? | ? | ? | ? | – |
| Đổi tên, ẩn, xoá, hoàn tác | Đ | Đ | Đ | Đ | Đ | Đ | Đ | ? |
| Tải lại trang còn nguyên (Khám phá) | L4 | L4 | L4 | L4 | L4 | L4 | L4 | Đ |
| Nối điểm, vẽ thêm đoạn | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Trung điểm | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Chia tỉ lệ | L8 | L8 | L8 | L8 | ? | ? | ? | C |
| Giao điểm, giao tuyến | Đ | Đ | Đ | Đ | – | – | – | ? |
| Mở rộng cạnh, mặt | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Mở rộng hai mặt phẳng cắt nhau | Đ | Đ | Đ | Đ | – | – | – | C |
| Mặt phẳng qua ba điểm | Đ | Đ | Đ | Đ | ? | ? | ? | C |
| Cắt khối, kéo mặt cắt | Đ | Đ | Đ | Đ | Đ | Đ | Đ | – |
| Tách khối, trải phẳng hình | C | C | C | C | C | C | C | – |
| Chạm chọn đúng mặt đang thấy | L2 | L2 | L2 | L2 | – | – | – | – |
| Chọn cạnh bên ở góc nhìn mở đầu | Đ | Đ | L2 | L3 | – | – | – | – |
| Đo độ dài, khoảng cách | Đ | Đ | Đ | Đ | Đ | Đ | Đ | Đ |
| Góc ba điểm | Đ | Đ | Đ | Đ | Đ | Đ | – | C |
| Góc đường-đường, đường-mặt, mặt-mặt | Đ | Đ | Đ | Đ | – | – | – | Đ |
| Song song, vuông góc, hình chiếu | Đ | Đ | Đ | Đ | ? | ? | ? | ? |
| Đường cao, trung tuyến, phân giác, trung trực | Đ | Đ | Đ | Đ | ? | ? | ? | C |
| Trọng tâm, trực tâm | Đ | Đ | Đ | Đ | ? | ? | ? | C |
| Đường tròn nội tiếp, ngoại tiếp | Đ | Đ | Đ | Đ | ? | ? | ? | C |
| Mặt cầu ngoại tiếp, nội tiếp | Đ | Đ | Đ | Đ | C | C | – | ? |
| Đường sinh, đường tròn song song, cung | – | – | – | – | Đ | Đ | Đ | – |
| Tiếp tuyến, mặt phẳng tiếp xúc tại điểm | – | – | – | – | Đ | Đ | Đ | – |
| Tiếp tuyến từ điểm ngoài | – | – | – | – | ? | ? | L6 | – |
| Thể tích, diện tích | Đ | Đ | Đ | Đ | Đ | Đ | Đ | C |
| Toạ độ điểm (nhập, đọc, khoảng cách) | ? | ? | ? | ? | ? | ? | ? | Đ |

Số đã đối chiếu (mọi số khớp): độ dài, sáu loại khoảng cách, góc ba điểm, góc đường-đường / đường-mặt / mặt-mặt, nhị diện của chóp; thể tích và diện tích 7 hình, 9 kiểu đáy chóp; thiết diện; chân đường cao, trung tuyến, phân giác, trọng tâm, trực tâm, tâm nội / ngoại tiếp; cầu nội / ngoại tiếp; đường sinh, cung; tiếp tuyến và mặt tiếp xúc (vuông góc bán kính); toạ độ Oxyz (√17, √11, 2√3, 2/3, 4/3, √5, 4, góc hai mặt 90°); giao điểm hai trung tuyến.

Ghi chú cho ô "C": Oxyz chỉ nhập được điểm, vectơ, đường, mặt phẳng (bằng phương trình), mặt cầu. Gõ `(ABC)`, "trung điểm AB", "mặt phẳng qua A, B, C" đều không nhận; chọn ba, bốn điểm chỉ ra khoảng cách của hai điểm cuối, không có diện tích, thể tích tứ diện (ảnh `anh/L5-oxyz.png`).

## 2. Lỗi
Ảnh nằm trong `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h58/anh/`.

| # | Mức | Bước tái hiện | Mong đợi | Thực tế | Ảnh |
|---|---|---|---|---|---|
| L1 | Cao | 390, cờ bật, HKG-01 đã mở lời giải, chạm "Lời giải" | Lời giải thế chỗ thanh công cụ, có nút đóng (UX mục 12) | Hình và thanh công cụ dính đè lên lời giải, che "Bước 1"; chỉ còn khe khoảng 180 px để đọc; không có nút đóng | `L1-loi-giai-390.png` (ba ảnh đầu) |
| L2 | Cao | Lăng trụ, góc nhìn mở đầu, chạm trong mặt trước BCC′B′ tại 4 chỗ | Chọn BCC′B′ (mặt gần mắt, UX mục 3 luật 4) | 3/4 chỗ chọn ABB′A′ hoặc ACC′A′ ở phía sau; tâm mặt trúng cạnh khuất AA′. Chóp: chạm tâm SAB chọn SAB (khuất), không chọn SBC | `L2-cham-mat-truoc-lang-tru.png`, `L2b-lang-tru-mac-dinh.png` |
| L3 | Vừa | Hình hộp, góc nhìn mở đầu, chạm cạnh AA′ | Chọn cạnh AA′ | AA′ và CC′ chồng nhau trên màn, C′ nằm đúng trên AA′: chạm ra điểm C′ (ở cả hai khổ) | `L3-hop-canh-che.png` |
| L4 | Vừa | `/hs/kham-pha/pyramid`: đổi đáy chữ nhật 3×2, cao 4, dựng M, mặt (ABM), đo SC; tải lại | Còn nguyên | Mất hết, về chóp vuông 2×2; không báo trước. Bài được giao thì còn; Oxyz còn. TECH 7.4 chỉ yêu cầu lưu theo bài, nên PO quyết | `L4a-truoc-tai-lai.png`, `L4b-sau-tai-lai.png` |
| L5 | Vừa (chưa có) | Oxyz: nhập A, B, C rồi tìm mặt phẳng (ABC), trung điểm, thể tích ABCD; chọn hai mặt phẳng cắt nhau | Dựng và đọc được | Không có phép nào; hai mặt chỉ báo "cắt nhau" và góc, không vẽ giao tuyến | `L5-oxyz.png` |
| L6 | Vừa | Cầu: điểm trên mặt, "Điểm ngoài cầu", chọn điểm đó và mặt cầu, "Tiếp tuyến từ điểm" | Thấy đường tiếp tuyến | Chỉ sinh tiếp điểm H (đúng: OH = 2, OH vuông góc O′H), không vẽ đoạn O′H | `L6-tiep-tuyen-khong-co-duong.png` |
| L7 | Vừa | 390: chọn S, A, B rồi tìm "Đo góc"; chọn A, C tìm "Đo khoảng cách" | Thấy nút | Nút nằm ngoài khung, phải bấm ›; "Chọn vật phía sau" (cách chữa L2) cũng khuất ở 390 | `L7-nut-khuat-390.png` |
| L8 | Thấp | Chọn cạnh SB, "Chia tỉ lệ" | Ra ô tỉ số | Hiện bảng cũ đè lên hình, phải bấm "Chia tỉ lệ" lần nữa. Kết quả 1:2 đúng | `L8-chia-ti-le.png` |
| L9 | Thấp | Chọn điểm chạy | Thanh trượt "Vị trí" (UX mục 6) | Không có; vẫn kéo được. Đã biết: SOAT-UX U-11, để đợt sau | `L9-diem-chay-khong-thanh-truot.png` |

Đã biết, để đợt sau: U-12 (không có "Thử 1/3…"), U-16. L11, L12 (lộ đáp số HKN-50, L12 có cả khi cờ tắt): đã vá ở `a00ddcad`, ca màn đạt trên Chromium.

## 3. Ba kịch bản trọn (390)
| Kịch bản | Kết quả |
|---|---|
| HKG-01 được giao, từ mở tới lời giải | Đạt về số: SD = a√2, AD = a hiện; góc SDA khoá kèm câu báo; tải lại còn đoạn và số đo; mở bài thì hiện 45° (đúng) và lời giải 3 bước. Phần đọc lời giải vướng L1 |
| Tự dựng ở Khám phá (chóp đáy 3×2, cao 4) | V = 8, đáy 6, xung quanh 20,91, toàn phần 26,91, SC = 4,39 (đúng); hoàn tác 3, làm lại 3 đạt; **tải lại mất hết (L4)** |
| Bài toạ độ Oxyz | d(I, (P)) = 4 (đúng), mặt cầu R = 4 đọc được phương trình, tải lại còn đủ 3 vật |

## 4. Cờ tắt so với trước đợt hình 3D (`fdef0175`)
Chụp song song hai bản web trên cùng máy chủ: bài được giao, tự học, hình mẫu, khám phá, giáo viên "Xem như học sinh". **Không giống hệt trước**, ngoài luật khoá số đo còn:
1. Ba nút "Nhìn từ trước / Nhìn từ trên / Xoay tự do" thành nút khối "Góc nhìn" (390 chỉ có biểu tượng), thêm "Vừa khung", phóng / thu; cả màn giáo viên.
2. Nón, trụ, cầu vẽ khối tô bóng thay vì vài đường tròn.
3. Hình mẫu có vòng tím, kéo được đỉnh và bán kính.
4. Có nút "Đăng xuất" (thẻ khác: K-GEOH3D49). Ở 390 tiêu đề thành hai dòng, khung thấp hơn, hàng Gợi ý / Lời giải bị thanh dưới che nhiều hơn.
5. Luật khoá: góc trung gian SAD = 90° của HKG-01 nay cũng khoá.

Cần PO biết 1-3 trước khi phát hành, vì chúng tới học sinh dù chưa bật cờ.

## 5. Ca tự động (app `6345147e`, ca `5a0006c4`, không cho chạy lại)
| Nhóm | Đạt / chạy |
|---|---|
| `e2` api + Chromium | 21/21 |
| `e3` api + Chromium (gồm `h3d-*`) | 179/179 |
| `e6` + `logout.ui` api + Chromium | 102/102 |
| `h3d-*`, `lock-asked` WebKit | 122/123 |
| `e2`, `e3`, `e6` điện thoại (iPhone, Pixel) | 39/40 |
| **Tổng** | **463/465, 2 đỏ** |

Ca đạt gồm cả ca `test.fail` của lỗ L11, L12 (đỏ có đánh dấu ở bản đó).
- `lock-asked` "HKG-01: chuỗi dựng nhiều bước", WebKit: **chập chờn** (chạy lại nguyên bản 2/5 đạt; Chromium đạt). Số vẫn khoá khi phép đo chạy được; bước đo góc GSA đôi lúc không ghi nhận. QC xem lại nhịp của ca.
- TC-GEO-0345 (`phone.iphone.spec.ts`), đỏ 3/3: **kỳ vọng cũ**, còn đòi "góc SAD = 90°". TC-GEO-0332 đã sửa theo luật mới, bản iPhone thì chưa.

## 6. Dễ dùng: số lần chạm (390, từ lúc chưa chọn gì)
| Việc | Lần chạm | Chỗ phải đoán |
|---|---|---|
| Nối hai điểm | 3 | Không |
| Trung điểm | 2 | Không |
| Cắt khối | 1-2 | Nút bị cắt ở mép, chỉ thấy "Cắ" |
| Đo góc ba điểm | 4 + 1-2 lần › | Nút khuất; thứ tự chạm: đỉnh góc là điểm thứ hai |
| Khoảng cách | hai điểm 3 + ›; điểm-mặt 3 | Chạm mặt hay trúng mặt sau (L2) |
| Giao tuyến | 3 | Như trên |
| Đường cao | 5 (ba đỉnh, nút, chọn đỉnh) | Không có "đường cao" khi mới chọn một đỉnh và một mặt; phải dùng "Hình chiếu" |
| Kéo đỉnh | Hình mẫu: 1 lần kéo; bài được giao: bấm "Khám phá" rồi kéo | Vòng tím đủ rõ |

## 7. Chưa thử
Điện thoại thật, Safari thật, bàn phím ảo, trình đọc màn hình, độ mượt trên máy yếu (DO-MUOT ghi chưa đạt 16 ms); các ô "?"; trình chiếu; AI dựng hình; L1 trên Gợi ý và Hỏi; ca WebKit cho bản `564b7c75`.

Ảnh chọn để gửi chủ sản phẩm: `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h58/so.png`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu: thử trọn đợt, chưa nên xin duyệt | (Tester) Helen |
