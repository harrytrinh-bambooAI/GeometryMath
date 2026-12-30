# Thiết kế thao tác hình không gian
Phiên bản: v1.02 · 2026-12-31 · (Designer) Dom · thẻ K-GEOH3D2, K-GEOH3D54
Nguồn: `PLAN-HINH-3D.md` (30/12/2026); ảnh bản chạy thật đợt 1 `hank-h12/*.png` (30/12/2026 20:50); mã `app/web/src/shared/viewer` và `styles/tokens.css` theme C (đọc 30/12/2026); 10 ảnh màn bản dựng 29/12. Bản mẫu bấm được: `mock/index.html`. Khi hai nơi lệch nhau, tệp này thắng.

## 1. Người dùng và việc chính
Học sinh lớp 9–12, phần lớn mở lần đầu trên điện thoại, đang có một đề trước mặt. Việc chính: nhìn ra hình, vẽ thêm đường phụ, đo để kiểm suy nghĩ của mình. Không phải học một phần mềm dựng hình.

## 2. Vấn đề của màn hiện tại
| # | Bằng chứng | Vấn đề | Cách chữa |
|---|---|---|---|
| 1 | `may-4-matphang.png`, `dt-4-matphang.png` | Bật "Mặt phẳng" xong, khung hình không nói phải chạm ba điểm | Dòng hướng dẫn luôn có trên khung, đếm bước |
| 2 | `dt-2-lambai.png`, `dt-5-do.png` | Điện thoại chỉ có biểu tượng; "Điểm" là chấm tròn, "Mặt phẳng" là hình bình hành, không đoán được | Mọi công cụ có chữ, thanh cuộn ngang |
| 3 | `dt-2-lambai.png` | Ba nút góc nhìn chiếm góc phải rộng 108 px trên khung 358 px | Một nút khối lập phương mở bảng góc nhìn |
| 4 | `may-5-do.png` | Đo xong, vật cũ và mặt phẳng cũ vẫn tô; muốn bỏ một thứ chỉ có "Xóa hết" | Chọn vật nào xóa vật đó, hoàn tác, danh sách vật đã vẽ |
| 5 | `may-5-do.png`, cạnh nhau: "Đặt lại" và "Xóa hết" | "Đặt lại" chỉ đổi góc nhìn nhưng đọc như xóa bài | Đổi tên "Góc nhìn ban đầu", chuyển vào bảng góc nhìn |
| 6 | `may-1-tuhoc.png`, `dt-1-tuhoc.png` | Sáu thẻ hình mẫu chỉ có chữ | Thẻ có hình vẽ từ chính khối đó |
| 7 | `may-2-lambai.png` | Không có dấu hiệu nào cho biết thứ gì kéo được | Vòng tròn tím quanh điểm kéo được; không vòng thì không kéo |
| 8 | `dt-2-lambai.png` | Thanh điều hướng app 96 px và tab 80 px làm khung hình còn 455 px | Màn làm bài trên điện thoại ẩn thanh điều hướng, có nút quay lại |
| 9 | Bản chạy thật: `390-3`, `390-4`, `1024-4`, `1366-4` | Bảng "Hình" và "Vật đã vẽ" đè lên hình: kéo thanh trượt mà không thấy hình đổi | Không bảng nào nằm trên khung hình (mục 12) |
| 10 | Bản chạy thật: `390-2` | Thẻ "SA = a" đè nhãn B | Số đo và dữ kiện thành một hàng dưới khung |
| 11 | Bản chạy thật: `390-1`, `1024-1` | Thanh trên hai hàng; công cụ cụt ở mép phải mà không có dấu hiệu | Một nút "Hình" gộp hai bảng; nút › khi còn công cụ |

## 3. Mô hình thao tác: chọn vật trước
Chạm vật nào thì vật đó sáng cam và vào khay "Đang chọn"; thanh công cụ chỉ còn những thứ dùng được với nhóm vừa chọn.

**Vì sao không chọn công cụ trước:** (1) học sinh nhìn vào cạnh SB, không nhìn vào chữ "Trung điểm"; (2) khoảng 35 công cụ rút còn 2–7 nút hợp lệ nên không thể chọn sai kiểu vật; (3) không còn trạng thái "đang cầm công cụ" bị quên, lỗi gốc của vấn đề 1.

**Vẫn có đường đi từ công cụ** cho em đã biết tên việc cần làm: khi chưa chọn gì, thanh dưới là các nhóm. Bấm "Góc qua ba điểm" thì hình dẫn từng bước và chỉ nhận đúng loại vật. Hai đường dùng chung một danh mục và cùng một lệnh dựng.

Luật chọn:
1. Chạm thêm vật thì ghép vào nhóm. Nếu nhóm mới không có công cụ nào, vật vừa chạm thành lựa chọn mới. Không có ngõ cụt.
2. Chạm lại vật đang chọn, hoặc dấu × trên nhãn, thì bỏ chọn. Chạm chỗ trống thì bỏ chọn hết.
3. Dựng xong, vật mới tự được chọn, nên nối thao tác được: trung điểm M, chạm D, bấm "Nối".
4. Nhiều vật cùng loại chồng dưới ngón tay: chọn vật gần mắt, khay có nút "Chọn vật phía sau" để đổi lần lượt.
5. Thứ tự ưu tiên khi chạm: điểm, đường, mặt phẳng vẽ thêm, mặt của khối, mặt cong.
6. Công cụ không áp dụng được cho loại hình đang mở thì không hiện.

## 4. Nhóm công cụ
**Đợt 1**, khi chưa chọn gì: Điểm, Đường, Giao điểm, Mặt phẳng, Đo dài, Đo góc, Mở rộng; bấm là vào từng bước. Từ đợt 2 vẫn một hàng, không gom nhóm; thứ tự theo `SOAT-UX.md` mục 3. "Cắt khối" chạy ngay, không mở danh sách. Luôn hiện: hoàn tác, làm lại, Hình, Góc nhìn, Vừa khung.

| Đang chọn | Nút hiện ra (đợt) |
|---|---|
| Một điểm vẽ thêm | Đổi tên, Ẩn, Xóa (1); thanh trượt vị trí nếu chạy trên cạnh (1) |
| Một đỉnh, khi đang Khám phá | Kéo tự do; bật rồi thì có thêm Lên xuống (1) |
| Một đỉnh, khi ở Hình của đề | Khám phá để kéo (1) |
| Một cạnh | Trung điểm, Điểm chạy, Chia tỉ lệ, Đo dài, Mở rộng (1) |
| Một mặt phẳng | Mở rộng mặt, Nhìn thẳng (1); Tâm mặt (2); Cắt song song (3) |
| Mặt cong | Cắt ngang khối (3); Điểm trên mặt (4); nón, trụ thêm **Điểm trên đường tròn đáy** (4) |
| Điểm trên mặt cong | Đường sinh, Nối, Mặt tiếp xúc, Tiếp tuyến tại điểm, Đường tròn song song đáy (4) |
| Hai điểm cùng một đường tròn đáy | Thêm Đo cung (4) |
| Hai điểm | Nối, Đo dài, Trung điểm (1) |
| Ba điểm | Mặt phẳng, Đo góc (1); Trọng tâm (2) |
| Điểm + đường | Kẻ song song, Kẻ vuông góc, Mặt vuông góc (2) |
| Điểm + mặt | Hạ vuông góc, Khoảng cách, Mặt song song (2) |
| Hai đường | Giao điểm (1); Góc hai đường, Đường vuông góc chung (2) |
| Đường + mặt | Giao điểm, Góc với mặt, Hình chiếu (2) |
| Hai mặt | Giao tuyến, Góc hai mặt (2) |
| Mặt cắt | Tách khối, thanh trượt Vị trí và Nghiêng (3) |

Chỉ trong nhóm: Tâm đường tròn ngoại tiếp, Vectơ, Đặt điểm theo toạ độ (2); Trải phẳng hình, khối nội tiếp và ngoại tiếp, khối ghép (3). Công cụ đợt sau không hiện. Bản mẫu mở mặc định ở đợt 1; tab Lời giải có nút xem trước đợt 2, 3.

| Loại hình | Khác với đa diện |
|---|---|
| Nón | Có đỉnh S, tâm O, bán kính OM. Kéo S đổi đường cao, kéo M đổi bán kính |
| Trụ | Kéo O′ đổi đường cao, kéo M đổi bán kính |
| Cầu | Không có mặt phẳng nên ẩn Tâm mặt, Mở rộng mặt, Cắt song song, Trải phẳng. Kéo M đổi bán kính |

**Điểm trên đường tròn đáy** (nón, trụ): đứng ngay sau "Điểm trên mặt" khi chọn mặt cong. Dùng để dựng đường sinh, thiết diện qua trục, đo cung. Mỗi lần bấm đặt một điểm ở chỗ khác trên đường tròn đáy dưới, tự lấy tên và tự được chọn. Điểm chỉ chạy quanh đường tròn, kéo hướng nào cũng không rời. Muốn điểm ở lưng chừng thì dùng "Điểm trên mặt". Khối cầu không có nút này.

## 5. Cử chỉ
Chỗ đặt ngón tay lúc bắt đầu quyết định việc xảy ra. Đã bắt đầu thì không đổi giữa chừng.

| Việc | Chuột | Cảm ứng | Bàn phím |
|---|---|---|---|
| Xoay | Kéo từ bất cứ đâu không có tay nắm | Kéo một ngón | Mũi tên |
| Dời khung | Kéo chuột phải, hoặc Shift + kéo | Hai ngón cùng dời | Shift + mũi tên |
| Phóng, thu | Lăn chuột, nút + − | Chụm hai ngón, hoặc + − trong Góc nhìn | + và − |
| Chọn vật | Bấm | Chạm | Bảng Hình, mục "Chọn vật bằng tên" |
| Kéo điểm, đỉnh | Kéo từ vòng tròn tím | Như chuột | Thanh trượt của vật đang chọn |
| Dời mặt cắt | Kéo nút tròn tím có mũi tên | Như chuột | Thanh trượt Vị trí |
| Hoàn tác, làm lại | Nút; Ctrl/Cmd+Z, thêm Shift | Nút | Ctrl/Cmd+Z, thêm Shift |
| Bỏ chọn, thôi | Bấm chỗ trống | Chạm chỗ trống | Esc |
| Xóa | Nút Xóa | Nút Xóa | Delete |

Luật chống tranh nhau:
- Dưới 6 px là chạm, từ 6 px là kéo.
- Vùng bắt tay nắm: 17 px với chuột, 26 px với ngón tay. Hai tay nắm gần nhau thì lấy cái gần ngón tay hơn.
- Thân mặt phẳng cắt **không** kéo được, chỉ nút tròn. Nếu không, học sinh muốn xoay sẽ làm lệch mặt cắt.
- Đang kéo mà đặt ngón thứ hai: trả vật về chỗ cũ, chuyển sang phóng.
- Đang làm từng bước: chạm là chọn, kéo là xoay; tay nắm tạm tắt.
- Không dùng nhấn giữ hoặc chạm đúp, vì học sinh không tự tìm ra.
- Hướng kéo gần trùng hướng nhìn thì vật đứng yên và báo câu ở mục 11.
- Kéo hít nhẹ vào 1/4, 1/3, 1/2, 2/3, 3/4 trên cạnh và bội 0,5 của kích thước.

## 6. Thanh trượt
**Quyết định v1.01:** thanh trượt không nổi trên khung hình nữa. Nổi theo vật vẫn che một phần ba khung ở 390 và che đỉnh D ở 1366. Hai chỗ đặt, theo việc:
- **Kích thước của khối:** trong bảng Hình, mục Kích thước. Bảng nằm ngoài khung nên kéo thanh nào cũng thấy cả hình.
- **Vị trí của vật đang chọn** (điểm chạy; đợt 3 thêm mặt cắt): ngay hàng đầu thanh công cụ, cạnh nhãn vật. Hàng này cao cố định nên khung hình không nhảy.

| Hình | Thanh trượt | Khoảng |
|---|---|---|
| Hình của đề (Khám phá) | Cạnh đáy, Đường cao | 0,4 – 2,5 lần |
| Chóp, lăng trụ, chóp cụt | Số cạnh đáy (3–8), Cạnh đáy AB, cạnh kia nếu có, Đường cao, Lệch / Nghiêng; chóp cụt thêm Đáy nhỏ so với đáy lớn | cạnh 0,4 – 4; đáy nhỏ 10–90 % |
| Nón, trụ | Bán kính, Đường cao | 0,4 – 2,5; 0,4 – 4 |
| Cầu | Bán kính | 0,4 – 2,5 |

- Bài còn khoá: ghi tỉ lệ so với lúc đầu, "×1,75", không ghi kích thước. Lời giải mở hoặc hình mẫu: ghi số thật.
- Đang kéo mà hình sắp ra ngoài khung thì hình thu lại ngay, không đợi nhả tay. Nhả tay mà hình thấp hơn 40 % khung thì phóng lại cho vừa.
- Mỗi lần nhả tay là một bước hoàn tác.
- Kéo đỉnh mặc định là đổi kích thước và giữ tính chất của hình. Chọn đỉnh rồi bật "Kéo tự do" thì đỉnh dời ngang; bật thêm "Lên xuống" thì chỉ đổi độ cao.

## 7. Chọn và đổi loại hình
Bảng Hình, mục "Đổi hình", có tám thẻ hình vẽ: Hình chóp, Tứ diện, Lăng trụ, Hình hộp, Chóp cụt, Hình nón, Hình trụ, Hình cầu. Bấm thẻ thì khối đổi ngay trên khung, bảng vẫn mở để thử thẻ khác. Trong bài được giao và bài tự học, mục này chỉ có khi đang Khám phá, thẻ đầu là "Của đề". Trang Tự học, phần "Hoặc chọn một hình mẫu", thay sáu thẻ chữ bằng tám thẻ này và mở màn Hình mẫu.

Dưới các thẻ là "Đáy", mỗi nút một hình nhỏ: △ đều, △ vuông, △ cân, Vuông, Chữ nhật, Thoi, Bình hành, Thang, Thường, Đa giác.

Đổi loại hình thì phần vẽ thêm **được cất theo loại hình cũ**, đổi về là thấy lại. Đổi kích thước hoặc kiểu đáy cùng số cạnh thì phần vẽ thêm giữ nguyên và tính lại.

## 8. Chế độ của bài được giao và bài tự học
| | Hình của đề (mặc định) | Khám phá |
|---|---|---|
| Vẽ thêm, đo, cắt | Có | Có |
| Kéo đỉnh, đổi kích thước, đổi hình | Không; chọn một đỉnh thì hiện nút "Khám phá để kéo" | Có |
| Nhận biết | Khung viền xám | Nút "Khám phá" và viền khung màu tím; khi hình đã đổi, hàng số đo có thẻ "Khác đề", dữ kiện của đề gạch ngang |
| Về lại | — | Bấm "Hình của đề": kích thước về như đề, phần vẽ thêm **còn nguyên**, bật lại Khám phá thì gặp lại hình đã đổi |

Kéo từ đỉnh S khi ở "Hình của đề" thì xoay hình như thường, không báo lỗi. **Bài tự học theo đúng luật này**, vì cũng có lời giải đang khoá: đổi hình nằm trong Khám phá. Chỉ màn Hình mẫu, nơi không có đề, là đổi thẳng và không có hai chế độ.

Bật, tắt Khám phá không vào hoàn tác. Hoàn tác không tự đổi chế độ.

## 9. Vật đã vẽ, hoàn tác
- Danh sách: tên, cách dựng bằng lời ("trung điểm SB", "giao tuyến (SAB) và (SCD)"), nút ẩn/hiện, nút xóa. Chạm một dòng là chọn vật đó trên hình.
- Xóa vật có vật khác dựng từ nó: xóa cả nhóm, thông báo nêu tên và có nút "Hoàn tác". Không hỏi lại trước khi xóa, vì hoàn tác được.
- Tên: một chữ cái, có thể thêm số; tự lấy M, N, P, Q cho điểm thường, H, K cho chân vuông góc, O, G cho tâm, α, β cho mặt cắt. Đổi tên điểm thì tên đoạn chứa điểm đổi theo.
- Hoàn tác 100 bước, gồm dựng, xóa, ẩn, đổi tên, kéo, đổi hình. Không gồm xoay, phóng, dời khung, bật tắt Khám phá. Mỗi lần nói rõ: "Đã hoàn tác: kéo điểm N."
- Hạ vuông góc mà chân trùng điểm có sẵn: vẽ đoạn tới điểm đó, không tạo điểm thứ hai.

## 10. Số đo sống, toạ độ và khoá đáp số
- **Số đo của hình** trong bảng Hình: Thể tích (chữ lớn nhất), Diện tích đáy, xung quanh, toàn phần; cầu chỉ có Thể tích và Diện tích mặt cầu. Đổi ngay trong lúc kéo. Bài có cạnh a thì ghi theo a: 0,33a³.
- **Mặt cắt** ghi hai dòng: tên và diện tích thiết diện; hai phần theo phần trăm thể tích, "Trên 12,5% · dưới 87,5%". Hình tròn, elip luôn ghi theo π; số làm tròn có dấu ≈ (`SOAT-UX.md` mục 3).
- **Toạ độ:** nút "Trục Oxyz" nằm trong bảng Góc nhìn. Bật thì có trục; đợt 2 thêm bảng toạ độ mọi điểm, phương trình của mặt đang chọn. "Đặt điểm theo toạ độ" có ba ô x, y, z, nhận dấu phẩy và dấu chấm, từ −3 đến 3. Điểm đặt xong chọn x, y hoặc z rồi kéo; có đường gióng xuống mặt Oxy.
- Số hiện tối đa hai chữ số thập phân, góc một chữ số, dấu phẩy kiểu Việt Nam.

**Khi đại lượng đề hỏi đang khoá:** vật đo vẫn vẽ lên hình, chỗ số là ổ khoá và chữ "Đang khoá", nhãn xám thay vì xanh. Khoá áp ở mọi nơi số có thể ra: nhãn trên khung, danh sách vật, thông báo, bảng số đo, thanh trượt, phương trình.
- So theo vai trò, không so theo tên: góc giữa SD và mặt đáy bị khoá cả khi đo bằng ba điểm S, D, A, bằng M (trung điểm SD), D, A, hoặc bằng SD với BC.
- Ở Khám phá, hình đã bị kéo khác đề, vẫn khoá.
- Đề hỏi thể tích: khoá Thể tích; thể tích hai phần của mặt cắt đổi sang phần trăm, vì cộng lại sẽ ra đáp số.
- Đề hỏi toạ độ điểm: dòng của điểm đó ghi "Đang khoá", điểm vẫn vẽ được.
- Lời giải mở: số hiện ngay, không cần đo lại.

## 11. Câu chữ
**Lần đầu mở** (tự chuyển khi em làm đúng, có "Bỏ qua", chỉ hiện một lần): "Thử 1/3 · Kéo vào chỗ trống để xoay hình." → "Thử 2/3 · Chạm vào cạnh SB." → "Thử 3/3 · Bấm Trung điểm."

Dòng hướng dẫn nằm ở hàng đầu thanh công cụ, không nằm trên khung hình.

| Lúc | Dòng hướng dẫn |
|---|---|
| Chưa chọn gì | Chạm vật trên hình để vẽ tiếp, hoặc chọn công cụ để được chỉ từng bước. |
| Chọn một đỉnh hoặc điểm | Chạm thêm một điểm để nối. |
| Chọn một cạnh, một mặt | Chọn việc cần làm, hoặc chạm thêm vật. |
| Chọn điểm chạy, mặt cắt | Nhường chỗ cho thanh trượt; điện thoại chỉ có nhãn và thanh trượt |
| Từng bước | Đo góc · 2/3: chạm đỉnh của góc (điểm ở giữa). |

| Tình huống | Câu báo |
|---|---|
| Hai đường chéo nhau | Hai đường này chéo nhau nên không có giao điểm. Em xoay hình để nhìn rõ hơn. |
| Hai đường song song | Hai đường này song song nên không cắt nhau. |
| Đường song song mặt | Đường này song song với mặt phẳng nên không có giao điểm. |
| Hai mặt song song | Hai mặt này song song nên không cắt nhau. |
| Ba điểm thẳng hàng | Ba điểm này thẳng hàng nên chưa tạo được mặt phẳng. Em chọn thêm một điểm nằm ngoài đường thẳng đó. |
| Điểm đã nằm trên mặt | A đã nằm trên mặt (ABCD) rồi. |
| Trùng điểm có sẵn | Điểm này đã có trên hình, đó là O. |
| Chạm trượt khi làm từng bước | Chưa trúng. Em chạm đỉnh của góc (điểm ở giữa) trên hình. |
| Hướng khó kéo | Hướng này khó kéo. Em xoay hình một chút rồi kéo tiếp. |
| Đại lượng đề hỏi | Đây là đại lượng đề hỏi. Giá trị sẽ hiện khi lời giải mở. |
| Tên trùng | Tên A đã có trên hình. Em chọn tên khác. |
| Toạ độ sai | Mỗi ô cần một số, ví dụ 1 hoặc 0,5. |
| Toạ độ quá lớn | Số lớn quá nên điểm ra ngoài khung. Em nhập từ −3 đến 3. |

Câu thứ nhất, thứ hai, câu ba điểm thẳng hàng, câu trùng điểm và câu đại lượng đề hỏi thay cho MSG-GEO-23, `parallel`, 25, 26, 24 trong `messages.ts`; BA cập nhật từ điển. Thông báo hiện đè lên hàng đầu thanh công cụ, hoặc đáy bảng khi bảng đang mở, không bao giờ đè khung hình; thường 4 giây, báo lỗi 6 giây. Dựng xong một vật thì **không** báo gì, vì vật đã hiện và được chọn; chỉ đọc cho trình đọc màn hình.

## 12. Bố cục
**Luật gốc: không bảng, thẻ, thông báo nào nằm trên khung hình.** Ngoại lệ là các nút góc phải và bảng Góc nhìn khi đang mở.

Thứ tự từ trên xuống: đề bài, thanh trên, khung hình, hàng số đo (chỉ khi có), thanh công cụ.
- **Thanh trên, một hàng ở mọi cỡ:** Hình của đề | Khám phá, hoàn tác, làm lại, **Hình**. Nút "Vật đã vẽ" và "Oxyz" rời khỏi đây: vật đã vẽ là một mục trong bảng Hình, trục Oxyz vào bảng Góc nhìn.
- **Hàng số đo:** dữ kiện của đề, "Khác đề", số đo mới nhất trước; cuộn ngang. Ở 390 bỏ dữ kiện của đề vì đề ngay phía trên đã ghi.
- **Thanh công cụ:** hàng đầu 44–46 px (nhãn vật + thanh trượt, hoặc hướng dẫn), hàng hai là công cụ. Còn công cụ ở bên phải thì có nút › 44 px trên nền mờ dần, bấm để cuộn; hết thì nút ẩn. Công cụ đang bật tự cuộn vào chỗ thấy được.

| Cỡ | Khi mở bảng Hình |
|---|---|
| Từ 601 | Bảng chiếm **cột phải**, che Gợi ý chứ không che hình; đóng thì Gợi ý trở lại. Cột 320 px, dưới 1100 là 290 px. Mọi mục xếp dọc: Kích thước, Đổi hình, Đáy, Số đo, Vật đã vẽ. Khung hình không đổi cỡ. Bật Khám phá thì bảng tự mở |
| Đến 600 | Bảng **thế chỗ** thanh công cụ, hàng số đo và hàng Gợi ý / Lời giải / Hỏi; bốn thẻ: Kích thước, Đổi hình, Số đo, Vật. Đề thu còn một dòng. Bảng cao 330 px, màn thấp thì bảng co trước, khung hình giữ tối thiểu 41 % chiều cao màn. Bật Khám phá không tự mở bảng |
| Gợi ý, Lời giải, Hỏi ở 390 | Cùng khe và cùng cách thay chỗ như bảng Hình, có nút đóng |
| Đến 720, màn làm bài, tự học, hình mẫu | Ẩn thanh điều hướng của app; đầu trang có nút quay lại |
| Hình mẫu từ 601 | Bảng là cột phải, mở sẵn; đóng thì khung hình rộng hết màn |
| Trình chiếu (`s2e7`) | Ẩn thanh công cụ, chạm một vật mới hiện; chữ trên hình 24 px, nét 4 px; không có hướng dẫn lần đầu |
| Chỉ xem | Chỉ có Góc nhìn, Vừa khung, phóng thu |

**Căn hình:** mỗi khi khung đổi cỡ, đổi khối, nhả thanh trượt, bấm "Vừa khung": hình vừa phần khung trừ lề 32 trên, 34 dưới, hai bên 30 (390) hoặc 60. Sau đó xét khung chữ của **mọi nhãn đỉnh**: chạm nút góc phải hoặc mép khung thì dời trái, chưa đủ thì thu nhỏ từng 4 %. Học sinh tự xoay hoặc phóng thì không căn lại.

Đo trên bản mẫu, khung hình / hình của đề theo chiều cao màn khi bảng mở: 390×844 là 47 % / 44 %; 390×664 (có thanh trình duyệt) 41 % / 39 %; 1024 là 58 % / 56 %; 1366 là 57 % / 55 %. Khối dẹt hoặc rộng hơn cao (hộp, cầu, đa giác) bị chặn bởi bề ngang 390 nên thấp hơn, nhưng luôn trọn trong khung.

Màu, đều từ token: `--text` khối gốc; `--pur` vật vẽ thêm và tay nắm; `--org` đang chọn và thiết diện; `--grn` số đo và giao tuyến; `--sky` đường kéo dài và trục. Riêng Oxyz: mỗi vật một màu, vật đang chọn thì nét dày. Loại vật còn phân biệt bằng nét và hình dạng, không chỉ màu. Nét khuất luôn đứt.

### Tên cho bộ thử và trình đọc màn hình
| Phần tử | role | Tên |
|---|---|---|
| Khung hình | application | Hình không gian… |
| Chế độ | button, aria-pressed | Hình của đề / Khám phá |
| Hoàn tác, làm lại | button | Hoàn tác / Làm lại |
| Mở, đóng bảng | button, aria-pressed | Bảng Hình |
| Thẻ trong bảng ở 390 | tab | Kích thước, Đổi hình, Số đo, Vật n |
| Cuộn công cụ | button | Xem thêm công cụ |
| Thanh công cụ | toolbar | Công cụ hình |
| Bỏ một vật khỏi nhóm | button | Bỏ chọn cạnh SB |
| Thanh trượt | slider | Đường cao, Vị trí trên SC… |
| Hướng dẫn / báo lỗi | status / alert | — |

## 13. Trạng thái × dữ liệu
| Khối | Có dữ liệu | Rỗng | Đang tải | Lỗi | Khoá hoặc không quyền | Dài, nhiều |
|---|---|---|---|---|---|---|
| Khung hình | Hình, chữ, tay nắm | "Đề này chưa có hình." + nút "Chọn hình mẫu" | Khung chấm + "Đang dựng hình…" | "Chưa tải được hình." + "Thử lại" | Chỉ xem: không tay nắm | Trên 12 điểm: chữ 14 px |
| Khay đang chọn | Nhãn từng vật | "Chưa chọn vật nào" | — | — | Ẩn khi chỉ xem | Cuộn ngang |
| Thanh công cụ | Nút hợp với nhóm | "Chạm thêm vật để có công cụ." | — | Báo lỗi, không tạo gì, giữ lựa chọn | Ẩn khi chỉ xem | Nút › để cuộn |
| Nhãn số đo | "SC = 1,73a" | Không hiện | — | Vật gốc mất: ẩn nhãn | Ổ khoá, không số | Cuộn ngang trong hàng số đo, mới nhất đứng đầu |
| Vật đã vẽ | Danh sách | "Chưa có gì. Chạm vào hình để bắt đầu vẽ thêm." | — | "chưa có trên hình này", dòng mờ | "Đang khoá" | Cuộn trong bảng |
| Số đo của hình | Bốn dòng | — | — | — | "Đang khoá" + câu giải thích | — |
| Toạ độ | Bảng điểm | Chưa bật hệ trục: chỉ có ô bật | — | Lỗi dưới ba ô, giữ số đã nhập | Dòng điểm đề hỏi "Đang khoá" | Cuộn trong bảng |
| Lưu phần vẽ thêm | Tự lưu, không báo | — | — | "Phần vẽ thêm chưa lưu được. Em cứ làm tiếp, hệ thống sẽ thử lại." | — | — |

## 14. Nghiệm thu đợt 1
Chạy ở 1366×768, 1024×768 và 390×844 cảm ứng; mỗi mục có một ca tự động.

**Mọi màn:** không tràn ngang; thanh trên một hàng; khi bảng mở, toàn bộ hình và mọi nhãn đỉnh nhìn thấy được, khung hình cao từ 40 % màn ở 390; vùng chạm từ 44 px; chữ từ 12 px, nội dung từ 14 px; 0 lỗi trang; mọi công cụ hiện chữ.

**Làm bài**
1. Mở lần đầu, chỉ theo dòng hướng dẫn, em tạo được trung điểm của SB trong ba thao tác.
2. Chạm SB: thanh dưới chỉ có Trung điểm, Điểm chạy, Chia tỉ lệ, Đo dài, Mở rộng.
3. Kéo điểm chạy: điểm không rời cạnh, góc nhìn không đổi, đoạn và số đo dựa trên nó đổi ngay.
4. Kéo chỗ trống: chỉ xoay. Chụm hai ngón: chỉ phóng và dời, không chọn vật nào.
5. Ở "Hình của đề", kéo từ S không đổi kích thước. Ở "Khám phá", kéo S đổi đường cao, thể tích đổi theo.
6. Bấm "Hình của đề": AB = SA = a, phần vẽ thêm còn đủ.
7. Hoàn tác rồi làm lại trả đúng trạng thái, cho cả kéo, xóa, đổi tên, đổi hình; chế độ Khám phá không đổi theo.
8. Kéo hết từng thanh trượt về hai đầu: hình luôn trọn trong khung, cả lúc đang kéo.
9. Mọi cách đo ra góc giữa SD và mặt đáy (mục 10) đều khoá, cả trước và sau khi kéo; chuỗi đáp số không có trong trang.
10. Sáu hướng nhìn và lật úp đúng; "Góc nhìn ban đầu" không xóa vật.

**Tự học và Hình mẫu**
11. Bài tự học: đổi hình chỉ có khi đang Khám phá. Hình mẫu: tám thẻ có hình; đổi được kiểu đáy và số cạnh 3–8.
12. Nón, trụ, cầu đúng nét bao và nét khuất ở mọi góc xoay; chạm chọn được mặt cong và mặt đáy.
13. Đổi bán kính, đường cao: thể tích và diện tích đúng công thức, sai số hiển thị không quá 0,01.
14. Đổi loại hình rồi đổi về: phần vẽ thêm trở lại.

**Trình chiếu, chỉ xem:** dùng cùng bộ xem, không hiện tay nắm khi chỉ xem; các màn này không đổi hành vi khác.

## 15. Quyết định và điểm mở
| Mã | Nội dung | Mặc định đang dùng | Ai chốt |
|---|---|---|---|
| DQ-1 | Điện thoại ẩn thanh điều hướng app ở màn làm bài | **Đã chốt:** ẩn, có nút quay lại | — |
| DQ-2 | Góc phụ với đáp số (góc DSA) và góc bằng do đối xứng (góc SBA) có khoá không | Chưa khoá, như luật hiện tại; bản mẫu cũng chưa khoá | PO, Ben |
| DQ-3 | Phần vẽ thêm lưu ở đâu, theo bài hay theo máy | Theo bài của từng em | Ben |
| DQ-4 | Ghi số theo căn (a√3) hay thập phân (1,73a) | Thập phân; dạng căn cần thêm việc ở phần toán | PO |
| DQ-5 | Công cụ đợt sau có hiện trước không | **Đã chốt:** không hiện | — |
| DQ-6 | Gốc toạ độ | Hình của đề: A; hình mẫu: tâm đáy; cầu: tâm cầu | PO |

Giới hạn của bản mẫu: hai khối đã tách không che nhau; chưa có màn trình chiếu, trạng thái tải và lỗi tải; chưa lưu; chỉ theme C; chưa có "Chia tỉ lệ"; "Kéo tự do" chỉ thử được với đỉnh S.

## 16. Bàn giao Hank (bố cục v1.01)
Tên lớp mới là đề xuất; hành vi và số đo là yêu cầu. Chỉ đụng nhánh có cờ `geo.h3d`.

| # | Tệp | Thay đổi |
|---|---|---|
| 1 | `useH3d.tsx`, phần `bar` | Còn: Hình của đề, Khám phá, khoảng trống, Hoàn tác, Làm lại, Hình. Bỏ nút `objects`, `axes` và khối `h3d-banner`. Nút `params` mở, đóng bảng |
| 2 | `useH3d.tsx`, phần `side` | Một bảng thay cho `params` và `objects`: thứ tự Kích thước, Đổi hình, Đáy, Số đo, Vật đã vẽ. Ở ≤ 600 thêm bốn thẻ, chỉ hiện mục đang chọn; giữ thẻ khi đổi khối. Ở "Hình của đề", mục Kích thước là câu mời kèm nút Khám phá |
| 3 | `useH3d.tsx` | Bật Khám phá: từ 601 tự mở bảng, ≤ 600 không. Bỏ thông báo khi dựng xong, giữ báo lỗi, xóa, hoàn tác, đại lượng bị khoá |
| 4 | `Figure3DViewer.tsx` | Đưa `side` **ra khỏi** `.gv-stage`. Thêm prop `sheetHost?: HTMLElement \| null`: có thì `createPortal` vào đó, không có thì bảng là phần tử của `.gv-viewer` |
| 5 | `Figure3DViewer.tsx` | Khi bật cờ: `Chips` ra khỏi khung, thành hàng giữa khung và `dock`; thẻ "Khác đề" khi `stale`; bỏ `gv-selection` vì nhãn đã có ở `dock`; `gv-toast` ra khỏi khung, đè hàng đầu `dock` hoặc đáy bảng |
| 6 | `camera.ts` + `Figure3DViewer.tsx` | Hàm thuần `fitView(points, labels, obstacles, w, h, view)` theo đoạn "Căn hình" mục 12, có kiểm thử đơn vị; gọi khi khung đổi cỡ trên 20 px, đổi khối, nhả thanh trượt, Vừa khung. Đang kéo thanh mà điểm ra ngoài khung thì gọi ngay, không chạy hiệu ứng |
| 7 | `ToolDock.tsx` | Hàng đầu cao cố định: đang chọn thì nhãn + thanh trượt (điểm chạy) hoặc câu ngắn; từng bước thì câu + "Thôi". Không để hướng dẫn xuống hàng thứ hai. ≤ 600 đang chọn vật thì ẩn câu hướng dẫn |
| 8 | `ToolDock.tsx` | Nút › (`aria-label="Xem thêm công cụ"`) hiện khi `scrollWidth − clientWidth − scrollLeft ≥ 6`; công cụ `aria-pressed` tự cuộn vào chỗ thấy; đổi vật thì về đầu hàng |
| 9 | `ViewControls.tsx` | Thêm "Trục Oxyz" (`aria-pressed`) vào bảng Góc nhìn |
| 10 | `ParamPanel.tsx`, `panel.ts` | Kích thước lên trước Đổi hình; thẻ khối và nút đáy có hình vẽ (lấy từ `render.ts` với khung 120×92) |
| 11 | `h3d.css` | `.h3d-sheet` bỏ `position: absolute`, `max-height: 62%`. `.h3d-bar` không `flex-wrap`. ≤ 600: `.gv-stage { flex: 1 0 41dvh }`, bảng `flex: 0 1 330px; min-height: 0; overflow: auto`, có bảng thì ẩn `.h3d-dock` và hàng số đo |
| 12 | `e3/WorkspacePage.tsx` | Thêm ô rỗng `grid-area: panel` làm `sheetHost`. Từ 601 nó nằm trên `WorkspacePanel` cùng ô lưới; ≤ 600 có bảng thì ẩn `WorkspacePanel` |
| 13 | `e3` css | ≤ 600: `.e3-workspace` cao vừa màn (`100dvh`), xếp cột, `overflow: clip` (không dùng `hidden`: khi thanh trượt nhận tiêu điểm trang sẽ trượt ngang); bỏ `.e3-main { height: 62vh }`; có bảng thì đề còn một dòng |
| 14 | `e3` css | ≤ 720: `.shell:has(.e3-workspace) > .rail` và `.top` ẩn (cách làm như `lego.css`), áp cả `.e3-solo` của hình mẫu; `e3-head` có nút quay lại 44 px |
| 15 | `e3/FigurePages.tsx` | Hình mẫu: không có `sheetHost`; từ 601 `.gv-viewer` là lưới `1fr 300px`, bảng mở sẵn |

Kiểm lại sau khi làm: mở từng thẻ của bảng, kéo từng thanh về hai đầu ở 390×844, 390×664, 1024×768, 1366×768; tại mỗi trạng thái, bốn góc của mọi nhãn đỉnh phải trúng khung vẽ (`document.elementFromPoint`), không trúng phần tử khác. Bộ thử mẫu của tôi: `/Users/harry/.claude/jobs/74cc88b7/tmp/dom-h3d/t2.cjs`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-31 | Nhận nút "Điểm trên đường tròn đáy" và Đo cung; công cụ một hàng, không gom nhóm; mặt cắt ghi hai dòng, diện tích theo π; điểm bán kính tên M; màu trong Oxyz (K-GEOH3D54) | (Designer) Dom |
| v1.01 | 2026-12-30 | Bố cục mới cho 390, 1024, 1366: bảng không đè hình; thanh trên một hàng; thanh trượt rời khỏi khung hình; Tự học đổi hình trong Khám phá; Khám phá ngoài hoàn tác; Kéo tự do, Lên xuống; mục 16 bàn giao | (Designer) Dom |
| v1.00 | 2026-12-30 | Bản đầu, theo kế hoạch v1.01 | (Designer) Dom |
