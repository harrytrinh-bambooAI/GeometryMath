# Thiết kế thao tác hình không gian
Phiên bản: v1.00 · 2026-12-30 · (Designer) Dom · thẻ K-GEOH3D2
Nguồn: `PLAN-HINH-3D.md` v1.01 (30/12/2026); mã `app/web/src/shared/viewer` và `styles/tokens.css` theme C (đọc 30/12/2026); 10 ảnh màn bản dựng 29/12. Bản mẫu bấm được: `mock/index.html`. Khi hai nơi lệch nhau, tệp này thắng.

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
Hiện sẵn khi chưa chọn gì: Điểm, Đường, Mặt phẳng, Cắt khối, Đo, Toạ độ, Tiếp xúc (chỉ nón, trụ, cầu), Tất cả. "Cắt khối" chạy ngay, không mở danh sách. Luôn hiện: hoàn tác, làm lại, Góc nhìn, Vừa khung, Vật đã vẽ.

| Đang chọn | Nút hiện ra (đợt) |
|---|---|
| Một điểm vẽ thêm | Đổi tên, Ẩn, Xóa (1); thanh trượt vị trí nếu chạy trên cạnh (1) |
| Một cạnh | Trung điểm, Điểm chạy, Kéo dài, Đo dài (1) |
| Một mặt phẳng | Mở rộng mặt, Nhìn thẳng (1); Tâm mặt (2); Cắt song song (3) |
| Mặt cong | Cắt ngang khối (3); Đường tiếp tuyến, Mặt phẳng tiếp xúc, Điểm trên mặt cong (4) |
| Hai điểm | Nối, Đo dài, Trung điểm (1) |
| Ba điểm | Mặt phẳng, Đo góc (1); Trọng tâm (2) |
| Điểm + đường | Kẻ song song, Kẻ vuông góc, Mặt vuông góc (2) |
| Điểm + mặt | Hạ vuông góc, Khoảng cách, Mặt song song (2) |
| Hai đường | Giao điểm (1); Góc hai đường, Đường vuông góc chung (2) |
| Đường + mặt | Giao điểm, Góc với mặt, Hình chiếu (2) |
| Hai mặt | Giao tuyến, Góc hai mặt (2) |
| Mặt cắt | Tách khối, thanh trượt Vị trí và Nghiêng (3) |

Chỉ trong nhóm: Tâm đường tròn ngoại tiếp, Vectơ, Đặt điểm theo toạ độ (2); Trải phẳng hình, khối nội tiếp và ngoại tiếp, khối ghép (3). Bản chạy thật **không** hiện nút "Sắp có"; nhãn đó chỉ có ở bản mẫu để thấy đủ chỗ đặt.

| Loại hình | Khác với đa diện |
|---|---|
| Nón | Có đỉnh S, tâm O, đường kính AB. Kéo S đổi đường cao, kéo A đổi bán kính |
| Trụ | Kéo O′ đổi đường cao, kéo A đổi bán kính |
| Cầu | Không có mặt phẳng nên ẩn Tâm mặt, Mở rộng mặt, Cắt song song, Trải phẳng. Kéo A đổi bán kính |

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
**Nổi trên khung:** hiện theo vật đang chọn, một thanh mỗi lúc, giá trị bên phải. Mặt cắt có ba nấc (Vị trí, Nghiêng, Tách khối); điểm toạ độ có x, y, z. Máy tính: góc phải dưới. iPad: giữa, dưới. Điện thoại: hết bề ngang. Hình tự co nhẹ để không bị che; không co trong lúc đang kéo.

**Trong bảng Hình:** đủ mọi kích thước của loại hình.

| Hình | Thanh trượt | Khoảng |
|---|---|---|
| Hình của đề (Khám phá) | Cạnh đáy, Đường cao SA; ô "Giữ đáy vuông", "Giữ SA vuông góc đáy" | 0,4a – 2,5a |
| Chóp, lăng trụ, chóp cụt | Số cạnh đáy (3–8), Cạnh đáy AB, cạnh kia nếu có, Đường cao, Lệch / Nghiêng; chóp cụt thêm Đáy nhỏ so với đáy lớn | cạnh 0,4 – 4; đáy nhỏ 10–90 % |
| Nón, trụ | Bán kính, Đường cao | 0,4 – 2,5; 0,4 – 4 |
| Cầu | Bán kính | 0,4 – 2,5 |

Mỗi lần nhả tay là một bước hoàn tác, không phải mỗi điểm ảnh. Kéo đỉnh trên hình và thanh trượt cùng chạy.

Bỏ "Giữ SA vuông góc đáy" thì S có hai tay nắm: kéo S để dời ngang, kéo nút mũi tên phía trên để đổi độ cao. Tách hai việc vì màn phẳng không suy ra được hướng thứ ba.

## 7. Chọn và đổi loại hình
Nút "Đổi hình" mở tám thẻ có hình vẽ: Hình chóp, Tứ diện, Lăng trụ, Hình hộp, Chóp cụt, Hình nón, Hình trụ, Hình cầu. Trong bài được giao, thẻ đầu là "Hình của đề". Màn Tự học thay sáu thẻ chữ bằng tám thẻ này.

Bảng Hình có mục "Đáy": Tam giác (Đều, Vuông, Cân), Tứ giác (Vuông, Chữ nhật, Thoi, Bình hành, Thang, Thường), Đa giác (số cạnh). Nút có hình đáy nhỏ.

Đổi loại hình thì phần vẽ thêm **được cất theo loại hình cũ**, đổi về là thấy lại. Đổi kích thước hoặc kiểu đáy cùng số cạnh thì phần vẽ thêm giữ nguyên và tính lại.

## 8. Chế độ của bài được giao
| | Hình của đề (mặc định) | Khám phá |
|---|---|---|
| Vẽ thêm, đo, cắt | Có | Có |
| Kéo đỉnh, đổi kích thước, đổi hình | Không; chọn S, B, D thì hiện nút "Khám phá để kéo" | Có |
| Nhận biết | Khung viền xám | Khung viền tím 2 px, băng tím "Em đang khám phá, hình có thể khác đề." |
| Về lại | — | "Về hình của đề": kích thước về như đề, phần vẽ thêm **còn nguyên**, bật lại Khám phá thì gặp lại hình đã đổi |

Kéo từ đỉnh S khi ở "Hình của đề" thì xoay hình như thường, không báo lỗi. Màn Hình mẫu và Tự học không có hai chế độ này, đổi hình thẳng.

## 9. Vật đã vẽ, hoàn tác
- Danh sách: tên, cách dựng bằng lời ("trung điểm SB", "giao tuyến (SAB) và (SCD)"), nút ẩn/hiện, nút xóa. Chạm một dòng là chọn vật đó trên hình.
- Xóa vật có vật khác dựng từ nó: xóa cả nhóm, thông báo nêu tên và có nút "Hoàn tác". Không hỏi lại trước khi xóa, vì hoàn tác được.
- Tên: một chữ cái, có thể thêm số; tự lấy M, N, P, Q cho điểm thường, H, K cho chân vuông góc, O, G cho tâm, α, β cho mặt cắt. Đổi tên điểm thì tên đoạn chứa điểm đổi theo.
- Hoàn tác 100 bước, gồm dựng, xóa, ẩn, đổi tên, kéo, đổi hình, bật Khám phá. Không gồm xoay, phóng, dời khung. Mỗi lần nói rõ: "Đã hoàn tác: kéo điểm N."
- Hạ vuông góc mà chân trùng điểm có sẵn: vẽ đoạn tới điểm đó, không tạo điểm thứ hai.

## 10. Số đo sống, toạ độ và khoá đáp số
- **Số đo của hình** trong bảng Hình: Thể tích (chữ lớn nhất), Diện tích đáy, xung quanh, toàn phần; cầu chỉ có Thể tích và Diện tích mặt cầu. Đổi ngay trong lúc kéo. Bài có cạnh a thì ghi theo a: 0,33a³.
- **Mặt cắt** ghi thể tích hai phần: "Trên 0,01a³ · dưới 0,32a³".
- **Toạ độ:** bật "Hiện hệ trục Oxyz" thì có trục, bảng toạ độ mọi điểm, phương trình của mặt đang chọn. "Đặt điểm theo toạ độ" có ba ô x, y, z, nhận dấu phẩy và dấu chấm, từ −3 đến 3. Điểm đặt xong chọn x, y hoặc z rồi kéo; có đường gióng xuống mặt Oxy.
- Số hiện tối đa hai chữ số thập phân, góc một chữ số, dấu phẩy kiểu Việt Nam.

**Khi đại lượng đề hỏi đang khoá:** vật đo vẫn vẽ lên hình, chỗ số là ổ khoá và chữ "Đang khoá", nhãn xám thay vì xanh. Khoá áp ở mọi nơi số có thể ra: nhãn trên khung, danh sách vật, thông báo, bảng số đo, thanh trượt, phương trình.
- So theo vai trò, không so theo tên: góc giữa SD và mặt đáy bị khoá cả khi đo bằng ba điểm S, D, A, bằng M (trung điểm SD), D, A, hoặc bằng SD với BC.
- Ở Khám phá, hình đã bị kéo khác đề, vẫn khoá.
- Đề hỏi thể tích: khoá Thể tích; thể tích hai phần của mặt cắt đổi sang phần trăm, vì cộng lại sẽ ra đáp số.
- Đề hỏi toạ độ điểm: dòng của điểm đó ghi "Đang khoá", điểm vẫn vẽ được.
- Lời giải mở: số hiện ngay, không cần đo lại.

## 11. Câu chữ
**Lần đầu mở** (tự chuyển khi em làm đúng, có "Bỏ qua", chỉ hiện một lần): "Thử 1/3 · Kéo vào chỗ trống để xoay hình." → "Thử 2/3 · Chạm vào cạnh SB." → "Thử 3/3 · Bấm Trung điểm ở thanh bên dưới."

| Lúc | Dòng hướng dẫn |
|---|---|
| Chưa chọn gì | Chạm một điểm, một cạnh hoặc một mặt để vẽ tiếp. Kéo chỗ trống để xoay. |
| Chọn một điểm | Chạm thêm một điểm để nối, hoặc chạm một mặt để hạ vuông góc. |
| Chọn một cạnh | Bấm công cụ bên dưới, hoặc chạm thêm một cạnh để tìm giao điểm, góc. |
| Chọn một mặt | Bấm công cụ bên dưới, hoặc chạm thêm một mặt để tìm giao tuyến, góc. |
| Chọn điểm chạy | Kéo N chạy trên SC, hoặc chạm thêm một điểm để nối. |
| Chọn mặt cắt | Kéo nút tím để dời mặt cắt, thiết diện đổi theo. |
| Từng bước | Góc qua ba điểm · Bước 2/3: chạm đỉnh của góc (điểm ở giữa). |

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

Câu thứ nhất, thứ hai, câu ba điểm thẳng hàng, câu trùng điểm và câu đại lượng đề hỏi thay cho MSG-GEO-23, `parallel`, 25, 26, 24 trong `messages.ts`; BA cập nhật từ điển. Thông báo nằm đúng chỗ dòng hướng dẫn nên không che hình; thường 4 giây, báo lỗi 6 giây.

## 12. Bố cục
| Cỡ | Bố cục |
|---|---|
| Trên 1100 | Khung hình + bảng phải 320 px, bốn tab: Gợi ý, Lời giải, Hỏi, Hình. Tab mặc định vẫn là Gợi ý; bật Khám phá thì chuyển sang Hình |
| 761 – 1100 | Như trên, bảng 290 px, nút góc nhìn chỉ còn biểu tượng (có tên cho trình đọc màn hình) |
| Đến 760 | Một cột; bảng thành tấm trượt cao 300 px, mở thì hình tự dời lên phần còn thấy; danh mục công cụ là tấm dưới |
| Trình chiếu (`s2e7`) | Ẩn thanh công cụ, chạm một vật mới hiện; chữ trên hình 24 px, nét 4 px; không có hướng dẫn lần đầu |
| Chỉ xem (chi tiết đề, soát lời giải) | Chỉ có Góc nhìn, Vừa khung, phóng thu |

Màu, đều từ token: `--text` khối gốc; `--pur` vật vẽ thêm và tay nắm; `--org` đang chọn và thiết diện; `--grn` số đo và giao tuyến; `--sky` đường kéo dài và trục; `--yel-s` hướng dẫn. Loại vật còn phân biệt bằng nét và hình dạng, không chỉ màu. Nét khuất luôn đứt.

### Tên cho bộ thử và trình đọc màn hình
| Phần tử | role | Tên |
|---|---|---|
| Khung hình | application | Hình không gian… |
| Chế độ | button, aria-pressed | Hình của đề / Khám phá |
| Hoàn tác, làm lại | button | Hoàn tác / Làm lại |
| Danh sách | button | Vật đã vẽ: n |
| Thanh công cụ | toolbar | Công cụ |
| Bỏ một vật khỏi nhóm | button | Bỏ chọn cạnh SB |
| Thanh trượt | slider | Đường cao SA, Vị trí mặt cắt… |
| Hướng dẫn / báo lỗi | status / alert | — |

## 13. Trạng thái × dữ liệu
| Khối | Có dữ liệu | Rỗng | Đang tải | Lỗi | Khoá hoặc không quyền | Dài, nhiều |
|---|---|---|---|---|---|---|
| Khung hình | Hình, chữ, tay nắm | "Đề này chưa có hình." + nút "Chọn hình mẫu" | Khung chấm + "Đang dựng hình…" | "Chưa tải được hình." + "Thử lại" | Chỉ xem: không tay nắm | Trên 12 điểm: chữ 14 px |
| Khay đang chọn | Nhãn từng vật | "Chưa chọn vật nào" | — | — | Ẩn khi chỉ xem | Cuộn ngang |
| Thanh công cụ | Nút hợp với nhóm | "Chạm thêm một điểm, cạnh hoặc mặt, công cụ hợp sẽ hiện ở đây." | — | Báo lỗi, không tạo gì, giữ lựa chọn | Ẩn khi chỉ xem | Cuộn ngang, nút cuối ló một nửa |
| Nhãn số đo | "SC = 1,73a" | Không hiện | — | Vật gốc mất: ẩn nhãn | Ổ khoá, không số | Máy tính 5, điện thoại 2, còn lại "+3 số đo" |
| Vật đã vẽ | Danh sách | "Chưa có gì. Chạm vào hình để bắt đầu vẽ thêm." | — | "chưa có trên hình này", dòng mờ | "Đang khoá" | Cuộn trong bảng |
| Số đo của hình | Bốn dòng | — | — | — | "Đang khoá" + câu giải thích | — |
| Toạ độ | Bảng điểm | Chưa bật hệ trục: chỉ có ô bật | — | Lỗi dưới ba ô, giữ số đã nhập | Dòng điểm đề hỏi "Đang khoá" | Cuộn trong bảng |
| Lưu phần vẽ thêm | Tự lưu, không báo | — | — | "Phần vẽ thêm chưa lưu được. Em cứ làm tiếp, hệ thống sẽ thử lại." | — | — |

## 14. Nghiệm thu đợt 1
Chạy ở 1366×768, 1024×768 và 390×844 cảm ứng; mỗi mục có một ca tự động.

**Mọi màn:** không tràn ngang; vùng chạm từ 44 px; chữ từ 12 px, nội dung từ 14 px; 0 lỗi trang; mọi công cụ hiện chữ.

**Làm bài**
1. Mở lần đầu, chỉ theo dòng hướng dẫn, em tạo được trung điểm của SB trong ba thao tác.
2. Chạm SB: thanh dưới chỉ có Trung điểm, Điểm chạy, Kéo dài, Đo dài.
3. Kéo điểm chạy: điểm không rời cạnh, góc nhìn không đổi, đoạn và số đo dựa trên nó đổi ngay.
4. Kéo chỗ trống: chỉ xoay. Chụm hai ngón: chỉ phóng và dời, không chọn vật nào.
5. Ở "Hình của đề", kéo từ S không đổi kích thước. Ở "Khám phá", kéo S đổi đường cao, thể tích đổi theo.
6. "Về hình của đề": AB = SA = a, phần vẽ thêm còn đủ.
7. Hoàn tác rồi làm lại trả đúng trạng thái, cho cả kéo, xóa, đổi tên, bật Khám phá.
8. Mọi cách đo ra góc giữa SD và mặt đáy (mục 10) đều khoá, cả trước và sau khi kéo; chuỗi đáp số không có trong trang.
9. Sáu hướng nhìn và lật úp đúng; "Góc nhìn ban đầu" không xóa vật.

**Hình mẫu và Tự học**
10. Tám thẻ có hình; đổi được kiểu đáy và số cạnh 3–8.
11. Nón, trụ, cầu đúng nét bao và nét khuất ở mọi góc xoay; chạm chọn được mặt cong và mặt đáy.
12. Đổi bán kính, đường cao: thể tích và diện tích đúng công thức, sai số hiển thị không quá 0,01.
13. Đổi loại hình rồi đổi về: phần vẽ thêm trở lại.

**Trình chiếu, chỉ xem:** dùng cùng bộ xem, không hiện tay nắm khi chỉ xem; các màn này không đổi hành vi khác.

## 15. Quyết định và điểm mở
| Mã | Nội dung | Mặc định đang dùng | Ai chốt |
|---|---|---|---|
| DQ-1 | Điện thoại ẩn thanh điều hướng app ở màn làm bài | Ẩn, có nút quay lại | PO |
| DQ-2 | Góc phụ với đáp số (góc DSA) và góc bằng do đối xứng (góc SBA) có khoá không | Chưa khoá, như luật hiện tại; bản mẫu cũng chưa khoá | PO, Ben |
| DQ-3 | Phần vẽ thêm lưu ở đâu, theo bài hay theo máy | Theo bài của từng em | Ben |
| DQ-4 | Ghi số theo căn (a√3) hay thập phân (1,73a) | Thập phân; dạng căn cần thêm việc ở phần toán | PO |
| DQ-5 | Công cụ đợt sau có hiện trước không | Không hiện ở bản chạy thật | PO |
| DQ-6 | Gốc toạ độ | Hình của đề: A; hình mẫu: tâm đáy; cầu: tâm cầu | PO |

Giới hạn của bản mẫu: hai khối đã tách không che nhau; chưa có màn trình chiếu, trạng thái tải và lỗi tải; chưa lưu; mức sáng tối chỉ theo theme C.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu, theo kế hoạch v1.01 | (Designer) Dom |
