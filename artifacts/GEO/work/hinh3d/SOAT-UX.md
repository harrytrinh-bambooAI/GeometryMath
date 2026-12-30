# Soát giao diện dựng hình 3D trước khi xin duyệt bật
Phiên bản: v1.01 · 2026-12-31 · (Designer) Dom · thẻ K-GEOH3D54; trạng thái sửa: (Dev FE) Will · thẻ K-GEOH3D56

**Nguồn:** `UX-HINH-3D.md` v1.01, `PLAN-HINH-3D.md` v1.04, `TECH-HINH-3D.md` v1.06 mục 5.5b; ảnh của Will `will-h51/`; mã `app/web/src/shared/viewer` ở `6e120f70`.
**Cách soát:** dựng bản HEAD riêng, bật cờ `geo.h3d = 1`, trình duyệt Chromium không giao diện, 390×844 và 1366×768. Chụp 87 ảnh, đo vùng chạm, chữ tràn, vị trí thông báo; thử từng nấc thanh trượt. Ảnh ở `T/dom-h54/s/` (T = `/Users/harry/.claude/jobs/74cc88b7/tmp`), không đưa vào git.
**Chưa soát:** 1024, bàn phím ảo, Safari iPhone, ngón tay thật, màn trình chiếu.

## 1. Kết luận
Chưa nên xin duyệt ngay. Không có lỗi Chặn, có **8 lỗi Nặng** và 12 lỗi Nhẹ. Sửa U-01 đến U-08 trước khi xin duyệt; lỗi Nhẹ có thể làm sau.

Mức: **Chặn** = không làm được việc chính; **Nặng** = làm được nhưng sai, hiểu nhầm hoặc mất nhiều lần thử; **Nhẹ** = khó chịu, có đường đi khác.

| Mục | Kết luận | Lý do |
|---|---|---|
| a. Nút "Điểm trên đường tròn đáy" | **Sửa**, giữ nút, tên và chỗ đặt | Cần để dựng đường sinh, thiết diện qua trục, đo cung; thả tay lên đúng vành thì khó. Nhưng điểm kéo được ra khỏi đường tròn (U-02) và ở 390 tên bị khuất (U-10) |
| b. Bảng "Đặt theo đề" | **Sửa** | Ô chọn **không** cắt chữ: chữ dài nhất 110 px, ô rộng 238 px ở 390 và 180 px ở 1366. Sai ở thẻ "Khác đề" (U-01), câu báo lỗi và nút Thêm (U-06) |
| c. Thanh mặt cắt | **Sửa** | Mỗi thanh 108×44 px, đủ chỗ chạm. Nón, trụ, cầu chỉ dùng được 22–48 % thanh Vị trí (U-03). Chữ xuống dòng xấu và số diện tích lẫn hai kiểu (U-05) |
| d. Thông báo ở 390 | **Sửa** | Che dấu × của thẻ đang chọn, che số đo vừa tạo, đè khung hình 33 px (U-04) |
| e. Thanh công cụ cuộn ngang | **Sửa** thứ tự; cách báo "còn nữa" **đạt** | Có nút › và nút cuối bị cắt nửa nên em biết còn công cụ. Nhưng Đo, Cắt khối nằm ngoài tầm mắt (U-07) và không có nút quay lại (U-09) |
| f. Câu cạnh ổ khoá | **Sửa** | Câu dễ hiểu nhưng không nói vì sao khoá; tắt sau 5 giây và chạm ổ khoá không hiện lại (U-08) |
| g1. Không gian Oxyz | **Đạt**, sửa nhỏ | Nhập, báo lỗi đúng chỗ, đọc phương trình đều rõ. Còn U-13, U-14, U-15 |
| g2. Nón, trụ, cầu | **Sửa** | Nét bao, nét khuất, chọn mặt cong đúng. Lỗi nằm ở U-02, U-03; lệch UX ở mục 4 |

## 2. Lỗi Nặng, sửa trước khi xin duyệt
| Mã | Màn, cỡ | Bằng chứng | Sửa thế nào | Trạng thái | Commit |
|---|---|---|---|---|---|
| U-01 | Hình mẫu, mọi cỡ | `390-given-2`, `1366-given-4`: vừa hiện "Đã đặt hình theo đề." vừa có thẻ đỏ "Khác đề". Hình mẫu không có đề mà kéo thanh nào cũng ra thẻ này. `Figure3DViewer.tsx:596-600` chỉ xét `base.k !== 'given'` | Thẻ "Khác đề" chỉ hiện khi bài có đề (không phải hình mẫu). Hình mẫu: không có thẻ, khung hình không co 32 px | Đã sửa | `0ba4947c` |
| U-02 | Nón, trụ | Kéo điểm vừa đặt trên đường tròn đáy: độ cao từ 0 thành 1,24 (`b-rim-keo`). `surfaceTools.ts:84` tạo điểm `onSurface` thường | Điểm tạo bằng nút này chỉ chạy quanh đường tròn: khi kéo giữ `v = 1`, chỉ đổi `u`. Điểm tạo bằng "Điểm trên mặt" giữ như cũ. Kiểm: kéo lên 96 px, độ cao vẫn 0 | Đã sửa | `0ba4947c` |
| U-03 | Mặt cắt trên nón, trụ, cầu | Quãng thật sự chạy của thanh Vị trí: nón 51–73, trụ 51–75, cầu 26–74 trên thang 0–100; chóp và lăng trụ 2–98. Ở 390 còn khoảng 24 px để kéo, ngoài quãng đó nút trượt đứng yên. `stage4.ts:110-113` lấy tâm ± 2 lần kích thước khối | Với mặt cong, hai đầu thanh = hai mặt phẳng tiếp xúc khối theo hướng pháp tuyến đang có. Kiểm: nón, trụ, cầu chạy được 2–98 như chóp; mặt cắt mới nằm ở 50 | Đã sửa | `0ba4947c` |
| U-04 | Mọi thông báo, 390 | Thông báo x 106–285, thẻ "Điểm O" tới x 111 nên dấu × bị che (`390-vuong-goc-tai-O`). Bài khoá: y 555–638 đè hàng số đo và 33 px khung hình (`390-khoa-asked`). Rộng 179 px nên câu ngắn cũng ba dòng, do `left: 50%` (`viewer.css`, `h3d.css:67`) | Khi bảng đóng, đưa câu báo **vào** hàng đầu thanh công cụ, thế chỗ câu hướng dẫn hoặc tên thiết diện; thẻ đang chọn đứng yên bên trái. Chữ 13 px, hàng cao 44–62 px. Khi bảng mở: `left: 8px; right: 8px`. Kiểm: khung câu báo không giao với `.gv-stage`, `.gv-chips`, `.h3d-picked` | Đã sửa | `0ba4947c` |
| U-05 | Tên thiết diện, mọi cỡ | Cùng nón: `S = 1,77`; cầu `4π`; trụ `9π/4`; kéo một nấc là đổi kiểu. 1,77 chính là 9π/16 nhưng `exact()` chỉ nhận mẫu số tới 12. 390: "… 87,5% và ⏎ 12,5%" (`390-khoa-cat`, `b-cat-nghieng`). Không biết phần nào 12,5 % | Theo mục 3 | Đã sửa | `0ba4947c` |
| U-06 | "Đặt theo đề", 390 và 1366 | Báo lỗi "Dữ kiện này không khớp…" cùng màu xám với câu đạt, `role="status"` (`GivenPanel.tsx`). "Thêm" rớt xuống hàng riêng; ở 390 danh sách dữ kiện nằm dưới mép bảng (`390-given-type`, `390-given-4`) | Hàng 1: "SA =", ô nhập co giãn (`flex: 1`), "Thêm" màu chính. Hàng 2: a, √, °. Câu báo ngay dưới: lỗi thì `--red`, `role="alert"`, viền ô đỏ; đạt thì `--grn` có dấu ✓. Danh sách dữ kiện ngay dưới câu báo; "Mọi cạnh bằng nhau" xuống cuối. "Chân đường cao" ghi một dòng, ô chọn ở dòng dưới nếu hẹp | Đã sửa | `0ba4947c` |
| U-07 | Thanh công cụ, 390 | Chưa chọn gì: thấy trọn 3/9 (Điểm, Đường, Giao điểm). Chọn mặt SBC: 3/9, "Cắt song song" đứng thứ 7. Hai mặt: "Đo dài" đứng trước "Giao tuyến" | Thứ tự ở mục 3 | Đã sửa | `0ba4947c` |
| U-08 | Bài còn khoá | Chạm ổ khoá: không có gì hiện ra (thử thật). Câu giải thích chỉ nằm trong `title` (`Figure3DViewer.tsx:706`), điện thoại không xem được. Số đo mới nằm cuối hàng, bị cắt ở 390 (`390-khoa-sau`) | Thẻ có ổ khoá là `button`, vùng chạm 44 px, tên "góc SDA, đang khoá"; chạm thì hiện lại câu giải thích. Số đo mới nhất đứng đầu hàng như UX mục 12. Câu chữ ở mục 3 | Đã sửa | `0ba4947c` |

## 3. Quy định để sửa một lượt
**Thứ tự công cụ (U-07).** Dựng vật quen thuộc và đo đứng trước; sửa tên, ẩn, xóa đứng cuối.
| Đang chọn | Thứ tự |
|---|---|
| Chưa chọn, chóp và lăng trụ | Điểm, Đường, Đo dài, Đo góc, Cắt khối, Mặt phẳng, Giao điểm, Mở rộng, Cầu của khối |
| Chưa chọn, nón và trụ | Điểm trên mặt, Cắt khối, Đường, Đo dài, Đo góc, Mặt phẳng, Điểm, Giao điểm, Mở rộng |
| Chưa chọn, cầu | Như nón và trụ, bỏ Mở rộng |
| Một mặt | Cắt song song, Tâm mặt, Đường cao, Trung tuyến, Phân giác, Tâm tam giác, Đường tròn, Nhìn thẳng, Mở rộng, Chọn vật phía sau |
| Hai mặt | Giao tuyến, Góc hai mặt, Nhị diện, Khoảng cách |
| Điểm và mặt | Hình chiếu, Khoảng cách, Đường vuông góc, Mặt song song, Cắt qua điểm, Đối xứng |
| Hai đường | Giao điểm, Góc hai đường, Khoảng cách, Vuông góc chung |
| Điểm vừa dựng trên nón, trụ | Đường sinh, Nối, Mặt tiếp xúc, Tiếp tuyến tại điểm, Đường tròn song song đáy, Khoảng cách, Đổi tên, Ẩn, Xóa |

"Đo dài" đổi thành "Khoảng cách" khi nhóm chọn có mặt phẳng hoặc hai đường; "Đo khoảng cách" cũng ghi "Khoảng cách".

**Tên thiết diện (U-05).** Hai dòng cố định; ở 390 nằm bên phải thẻ "Mặt phẳng (P)", nên bỏ được một hàng:
- Dòng 1: `Thiết diện MNPQ · S = a²/4` ; mặt cong: `Hình tròn · S = 9π/16`.
- Dòng 2: `Trên 12,5% · dưới 87,5%`. Mặt cắt đứng, không phân được trên dưới: `Hai phần 50% · 50%`. Phần trăm một chữ số thập phân.

**Số diện tích thiết diện (U-05).**
| Hình | Ghi gọn được | Không gọn |
|---|---|---|
| Hình tròn, elip trọn | Luôn có π: `4π`, `9π/16` (mẫu số tới 100) | `≈ 0,44π` |
| Đa giác, hình bị đáy cắt mất một phần | `1`, `a²/4`, `√3` | `≈ 1,23` |

Lý do: sách giáo khoa để π trong đáp số; luôn có π thì số không đổi kiểu khi kéo; dấu ≈ cho em biết là số làm tròn. Chỉ áp cho diện tích thiết diện; độ dài giữ thập phân theo DQ-4.

**Câu cạnh ổ khoá (U-08).** Luật khoá giữ nguyên, chỉ đổi chữ. BA cập nhật MSG-GEO-24 trong từ điển.
| Lúc | Đang ghi | Đổi thành |
|---|---|---|
| Đúng số đề hỏi | Đây là đại lượng đề hỏi. Giá trị sẽ hiện khi lời giải mở. | Đây là số đề hỏi, em tự tính nhé. Số sẽ hiện khi lời giải mở. |
| Khoá góc | Lời giải còn khoá nên chưa đo được góc. Độ dài vẫn đo được. | Số đo góc đang khoá để em tự tính. Em vẫn đo được độ dài. |
| Khoá độ dài | Lời giải còn khoá nên chưa đo được độ dài. Góc vẫn đo được. | Độ dài đang khoá để em tự tính. Em vẫn đo được góc. |
| Khoá cả hai | Lời giải còn khoá nên chưa đo được góc và độ dài. | Góc và độ dài đang khoá để em tự tính. Số sẽ hiện khi lời giải mở. |
| Bảng Số đo | Bài còn khóa nên chưa hiện thể tích, diện tích: từ tỉ lệ có thể suy ra đáp số. … | Thể tích và diện tích của khối sẽ hiện khi lời giải mở. |

## 4. Lỗi Nhẹ và chỗ lệch UX v1.01
| Mã | Màn, cỡ | Bằng chứng | Sửa thế nào | Trạng thái | Commit |
|---|---|---|---|---|---|
| U-09 | Thanh công cụ, 390 | `b-cuon`: cuộn rồi thì không có dấu hiệu còn công cụ bên trái | Thêm nút ‹ "Công cụ trước" khi `scrollLeft ≥ 6` | Đã sửa | `0ba4947c` |
| U-10 | Thanh công cụ, 390 | Chọn mặt nón: thấy trọn 2/3, "Điểm tr…" bị cắt; tên dài một dòng | Công cụ không có biểu tượng: cho chữ hai dòng, rộng tối đa 108 px | Đã sửa | `0ba4947c` |
| U-11 | Điểm chạy, mọi cỡ | Chọn điểm chạy: 0 thanh trượt. UX mục 6 có thanh "Vị trí trên SB"; em dùng bàn phím không dời được điểm | Thêm thanh ở hàng đầu, cùng khe với mặt cắt. Bài khoá không ghi số | Để đợt sau | – |
| U-12 | Mở lần đầu | Không có ba bước "Thử 1/3…" của UX mục 11 | Làm sau khi bật cũng được; câu hướng dẫn hiện tại đủ để bắt đầu | Để đợt sau | – |
| U-13 | Oxyz, 390 | Mở "Ví dụ": khối nhập cao 408 px, khung hình bị đẩy xuống, bảng dưới còn 3 px (`390-ox-vidu`) | Đến 720: ví dụ thành một hàng cuộn ngang | Đã sửa | `0ba4947c` |
| U-14 | Oxyz, 390 | Câu lỗi đẩy khung hình xuống 52 px (`390-ox-loi`) | Câu lỗi thế chỗ hàng nút √ ² − khi đang lỗi, hoặc giữ sẵn một dòng | Đã sửa | `0ba4947c` |
| U-15 | Oxyz | Số trên trục 11 px (`oxyz.css`, `.ox-num`) | 12 px | Đã sửa | `0ba4947c` |
| U-16 | Tự học, 390 | Hình mẫu vẫn là bảy thẻ chữ; thiếu Chóp cụt so với UX mục 7 | Dùng lại hình nhỏ của bảng Hình. Chóp cụt: chờ PO xếp đợt | Để đợt sau | – |
| U-17 | Nón, trụ | Đo cung: chỉ có cung nhỏ cạnh O, cả đường tròn sáng cam, không rõ đoạn nào đang đo (`390-cone-cung`) | Tô xanh đúng đoạn cung PN trên đường tròn | Đã sửa | `0ba4947c` |
| U-18 | Nón, trụ | Điểm đã ở đường tròn đáy vẫn có "Đường tròn song song đáy" | Ẩn nút này vì kết quả trùng đường tròn đáy | Đã sửa | `0ba4947c` |
| U-19 | Mặt cắt | Nghiêng mặt cắt thì tên đổi thứ tự: NPQR thành RNPQ | Bắt đầu từ chữ nhỏ nhất, giữ chiều vòng | Đã sửa | `0ba4947c` |
| U-20 | Mọi màn | "khoá" và "khóa" lẫn nhau trong câu hiện ra | Dùng "khoá" như UX; BA thống nhất từ điển | Đã sửa | `0ba4947c` |

Chỗ lệch được nhận, đã ghi vào UX v1.02:
- Nón và trụ kéo bán kính bằng điểm M, không phải A: khớp quy ước đáy tâm O, bán kính OM.
- Oxyz tô vật theo màu riêng, vật đang chọn thì nét dày thay vì cam: nhiều vật cùng lúc cần phân biệt.
- Công cụ xếp một hàng theo thứ tự ở mục 3, không gom bảy nhóm: chọn vật trước đã rút còn 2–10 nút, gom nhóm thêm một lần chạm.

## 5. Kiểm lại sau khi sửa
1. 390: câu báo không giao thẻ đang chọn, hàng số đo, khung hình; thử "trùng điểm", "chéo nhau", "đang khoá".
2. Nón, trụ, cầu: thanh Vị trí chạy từ 2 đến 98; số diện tích hình tròn luôn có π ở mọi nấc.
3. Kéo điểm trên đường tròn đáy: không rời đường tròn; số đo cung đổi theo.
4. Hình mẫu: đặt AB = a, SA = a√3 không có "Khác đề". Bài được giao, Khám phá, kéo S: có "Khác đề".
5. Chạm ổ khoá: câu giải thích hiện lại; chuỗi đáp số vẫn không có trong trang.
6. Chưa kiểm được bằng máy: mở bàn phím ảo khi gõ "Đặt theo đề" trên điện thoại thật, xem ô nhập và cạnh đang chọn có bị che không.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Bản đầu, soát ở `6e120f70` | (Designer) Dom |
| v1.01 | 2026-12-31 | Thêm cột trạng thái, mã commit ở mục 2 và 4; 17 mục đã sửa (`0ba4947c`), U-11, U-12, U-16 để đợt sau. Câu MSG-GEO-24 mới chờ BA ghi vào từ điển | (Dev FE) Will |
