# Kết quả chạy TC-LEGO, lượt 2 (màn "Soạn đề bằng chat")
Phiên bản: v1.00 · 2026-12-26 · (Tester) Anna · thẻ K-GEOUX29

## 1. Tóm tắt
| Phần | Số ca | Pass | Pass* | Fail | Blocked |
|---|---|---|---|---|---|
| 1. Chạy lại 6 ca trượt vòng 1 | 6 | 4 | 1 | 1 | 0 |
| 2. Ca Vừa / Thấp | 26 | 19 | 5 | 2 | 0 |
| 3. Ca mới R2 | 11 | 6 | 1 | 4 | 0 |
| **Tổng** | **43** | **29** | **7** | **7** | **0** |

Pass* = đạt về ý nghĩa nhưng kỳ vọng của ca đã cũ, hoặc một vế được thay bằng cách kiểm khác (ghi ở bảng).
10 bug vòng 1: **10 / 10 đã sửa** (BUG-LEGO-08 sửa phần "không hỏi", còn một lỗi con là BUG-LEGO-11).
Bug mới: Chặn 0 · Nặng 0 · Vừa 5 (13, 14, 16, 17, 18) · Nhẹ 7 (11, 12, 15, 19, 20, 21, 22).

**Môi trường.** Worktree `geo-input-lego`, mã app ở `b1c2028`, jar và web build lại trước khi chạy; profile dev, `geo_e2e`, cổng 54329 / 6389 / 8080 / 5173; Chromium không cửa sổ (chưa chạy WebKit / thiết bị thật). Phần 1–3 AI giả lập; phần 4 `claude-sonnet-5-6`. Đã tắt stack, bốn cổng trống.
**Dữ liệu đổi giữa chừng:** kho nạp 2.716 mục ở phần 1–4; lượt chạy lại cuối (R2-06, 07, 09, 10, khoảng 05:41) nạp ra **3.057 mục** vì nhóm dữ liệu vừa thêm lô (cd6, lop11d6) trong cùng worktree. Kết luận của bốn ca đó không đổi.

**Bằng chứng:** `artifacts/GEO/evidence/lego-r2/<mã ca>/` (`checks.json` từng điểm kiểm, `http.json` không kèm token, ảnh khoanh đỏ và chữ trên màn). Script: `_env/` (p1…p5.mjs, ai.mjs, ai6.mjs). Đã quét: không có khoá AI, không có token.

## 2. Phần 1: sáu ca trượt của vòng 1
| Ca | Kết quả | Thư mục | Ghi chú |
|---|---|---|---|
| TC-LEGO-004 | Pass | TC-LEGO-004 | 4 nút đều viền ở 390 / 1024 / 1440 |
| TC-LEGO-012 | Pass* | TC-LEGO-012 | Giả lập báo lỗi, không lưu làm lời giải; GV khác không thấy gì; gọi lại được. Kỳ vọng cũ cần sửa |
| TC-LEGO-036 | Pass | TC-LEGO-036 | 500 và mất mạng đều có "Thử lại", lưu đúng một bản |
| TC-LEGO-037 | Fail | TC-LEGO-037, 037-gan-trung | Gần trùng: đạt. Trùng y hệt: đã hỏi trước, nhưng "Vẫn lưu bài mới" không lưu (BUG-LEGO-11) |
| TC-LEGO-041 | Pass | TC-LEGO-041 | Ô chưa chắc có viền đứt |
| TC-LEGO-058 | Pass | TC-LEGO-058 | 7 trạng thái x 3 bề rộng, không cuộn ngang, kể cả mở lời giải ở 390 |

### Mười bug cũ
| Bug | Nội dung | Kết luận | Kiểm ở |
|---|---|---|---|
| 01 | Lượt AI hỏng khoá bài cho mọi người | Đã sửa (lời giải dùng chung giữ theo quyết định; câu báo thất bại không còn được lưu) | TC-012. Không dựng được lượt giả lập thành công cho bài kho để xem việc dùng chung |
| 02 | Thêm thể tích: đáp số thiếu ý, thừa câu | Đã sửa (`60°; V = a³/8`, đổi SA thì `45°; V = a³√3/24`, tính tay đúng) | BUG-02 |
| 03 | Đáp số bài AI đã lưu tô xanh | Đã sửa (nền vàng, "máy chưa kiểm") | BUG-03 |
| 04 | 390 px cuộn ngang khi mở lời giải | Đã sửa | TC-058 |
| 05 | "Tạo mới" mở nháp cũ kèm đề xuất | Đã sửa (không còn đề xuất chờ; cùng mã nháp, và phiên cũ cũng mất đề xuất đó) | BUG-05 |
| 06 | Nút đầu tô đậm khi không nhận ra hình | Đã sửa | TC-004 |
| 07 | Lỗi 500 không có "Thử lại" | Đã sửa | TC-036 |
| 08 | Trùng y hệt không hỏi | Đã sửa (đã hỏi); còn BUG-LEGO-11 | TC-037 |
| 09 | Ô chưa chắc không viền đứt | Đã sửa | TC-041 |
| 10 | Hiện chữ "[hình vẽ trong nguồn]" | Đã sửa (ghi chú mờ) | BUG-10 |

## 3. Phần 2: 26 ca Vừa / Thấp
| Ca | Kết quả | Ghi chú |
|---|---|---|
| 003, 005 | Pass | Đổi Hình thì bỏ lớp con, tải lại còn; gõ không dấu hiểu đúng |
| 009 | Pass* | AI lỗi: thẻ đúng, không dải lỗi. Chỉ gõ câu 1 thì màn hỏi đại lượng, không có danh sách, giống hệt khi AI chạy |
| 013 | Pass* | Dải lỗi + Thử lại, đề vẫn hiện. Vế "thử lại thành công" kiểm bằng phản hồi giả ở trình duyệt |
| 016 | **Fail** | 390 px không thấy "Chưa có bài nào gần điều kiện này" (BUG-LEGO-12) |
| 017 | Pass | |
| 022 | Pass | Phải chạy máy chủ với `GEO_AI_TIMEOUT=60s`; mặc định giả lập 10 s thì trả 504 trước khi kịp hiện "Dừng" |
| 023 | Pass | 409 đúng câu |
| 024 | Pass | Lần 21 trả 429, header `Retry-After: 3569`; câu chữ chỉ ghi "thử lại sau" |
| 028 | Pass* | Cảnh báo, Giữ lại, Vẫn bỏ đạt. Lời giải không trống mà được soạn lại (thiết kế mới) |
| 030, 031, 032 | Pass | Tin 31 bị từ chối "đã đủ 30 lượt chat" |
| 038, 039 | Pass | Không sinh bản thứ hai; hai truy vấn ra cùng một bài |
| 042 | Pass | Sửa thành tam giác đều thì gợi ý theo đáy đều |
| 048 | Pass | Ảnh 4000x3000 được thu về cạnh ≤ 2.576; ảnh nhỏ giữ nguyên byte |
| 049 | Pass | GV khác nhận 404; phản hồi của chủ không chứa GPS. API không có đường đọc lại byte ảnh |
| 050 | Pass* | Chưa đưa được bài vào Kho chung từ màn này, nên 4 giáo viên tự tạo cùng một bản: 1/3, 2/3, rồi "đã được 3 thầy cô kiểm" |
| 051, 053 | Pass | |
| 054 | Pass* | "Sửa lời giải (sắp có)" mờ; "Báo sai" nay bấm được và có phản hồi (kỳ vọng cũ) |
| 057, 061 | Pass | |
| 064 | **Fail** | Tiêu đề bài ở "Kho của tôi" hiện LaTeX thô (BUG-LEGO-13) |
| 065 | Pass | |

## 4. Phần 3: ca mới
| Mã | Kiểm gì | Kết quả | Ghi chú |
|---|---|---|---|
| R2-01 | "Báo sai": bộ đếm, nhãn, tải lại | **Fail** | Đếm 1/3 về 0/3, nhãn AI giữ, nút khoá "Đã báo sai": đạt. Tải lại thì quên (BUG-LEGO-15) |
| R2-01b | Báo sai khi đã đủ 3 người kiểm | Pass* | API nhận, nhãn về AI. Trên màn không còn nút "Báo sai": cần PO chốt |
| R2-02 | Lý do dưới nhãn "Cần xem lại" | Pass | Có câu lý do; sau khi chốt thì không hiện nữa |
| R2-03 | Đề từ ảnh 2.575 ký tự | Pass | Không bị cắt; chỉnh và nhận đề xuất được |
| R2-04 | Đề từ ảnh 4.691 ký tự | Pass | Cảnh báo, nút mờ, API chặn, khung sửa ghi 4691/4000; cắt còn 3.900 thì chạy |
| R2-05 | Ý "a." "b." | Pass | Tách đúng 2 ý, "cạnh a. Gọi M" không bị tách |
| R2-06 | Ví dụ chuẩn "… chân đường cao ở đỉnh đáy …" | **Fail** | Thẻ Quan hệ "Chưa có" (BUG-LEGO-16). Gợi ý vẫn hợp lý, xem dưới |
| R2-07 | Tìm bài lô mới | Pass | Mở được và gợi ý ra `t4-`, `l11d4-`, `ck5-`, `oxd5-` |
| R2-08 | 10 bài lô mới ngẫu nhiên (seed 29) | Pass | Công thức dựng đúng, không LaTeX thô; lời giải theo đề gốc đọc được; bài không có lời giải ghi rõ |
| R2-09 | Bài kho + "thêm câu tính thể tích" + Nhận | **Fail** | Lời giải và đáp số biến mất (BUG-LEGO-14) |
| R2-10 | "chóp đều tứ giác" | **Fail** | Hiểu thành đáy tam giác đều (BUG-LEGO-17) |

**Năm bài đầu của R2-06** đều là chóp tam giác có cạnh bên vuông góc đáy, có hỏi góc hai mặt phẳng, gắn "Khác đáy" (đúng vì không bài nào đáy cân khớp đủ; dòng "Thiếu: đáy tam giác cân"). Kho 2.716: `lop11-075`, `lop11-169`, `oxyz-073`, `t4-cd1-c14`, `t4-cd10-c12`. Kho 3.057: `lop11-075`, `cd6-cd244-277`, `l11d6-132`, `l11d6-162`, `l11d6-164`. "Có trung điểm" chỉ dùng xếp hạng, không phải bài nào cũng có.

## 5. Bug mới
Tài khoản: giáo viên thử của seed s2e4. "Ví dụ chuẩn" = hai câu "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC." rồi "Góc giữa (AHK) và (ABC)."

### BUG-LEGO-11 · Nhẹ · Trùng y hệt: "Vẫn lưu bài mới" không lưu gì, báo lý do sai
- Tái hiện: chốt ví dụ chuẩn; "Ra đề mới", tạo lại, "Chốt đề", bấm "Vẫn lưu bài mới".
- Mong đợi: thêm một bản, hoặc không đưa nút này ra khi trùng y hệt. Thực tế: `added=false`, màn ghi "Bài lấy nguyên từ kho nên không cộng thêm vào số bài của dạng." (`TC-LEGO-037/ui-van-luu.png`).

### BUG-LEGO-12 · Nhẹ · Điện thoại: không có bài nào gần mà màn chỉ ghi "Chưa có bài khớp đủ"
- Tái hiện: 390 px, gửi "hình trụ, khoảng cách giữa hai đường thẳng chéo nhau".
- Mong đợi: "Chưa có bài nào gần điều kiện này." Thực tế: câu đó chỉ nằm trong "Xem trao đổi" đang thu; thẻ kết quả ghi "Chưa có bài khớp đủ." (`TC-LEGO-016/ui-390.png`).

### BUG-LEGO-13 · Vừa · "Kho của tôi": tiêu đề bài hiện LaTeX thô
- Tái hiện: chốt ví dụ chuẩn, mở /gv/kho-de-cua-toi.
- Mong đợi: công thức dựng như phần xem trước bên dưới. Thực tế: "Cho hình chóp $S.ABC$ có đáy $ABC$ … $\wid……" (`TC-LEGO-039/ui-kho.png`).

### BUG-LEGO-14 · Vừa · Nhận đề xuất mà AI không soạn lại được lời giải: lời giải và đáp số biến mất, không báo
- Tái hiện (AI giả lập): mở `l11d3-69` bằng "Dùng bài này", gửi "thêm câu tính thể tích", "Nhận".
- Mong đợi: giữ lời giải cũ cho các ý cũ, hoặc nói rõ đã bỏ lời giải vì sao. Thực tế: `solution=null`, `answer=null`, không dải lỗi; câu dưới nhãn lại ghi "Thầy cô xem kỹ lời giải trước khi chốt" trong khi không còn lời giải; còn nút "Tạo lời giải với AI" (`R2-09/ui-sau-nhan.png`).
- Với AI thật (một lượt, nháp AI tạo) lời giải được soạn lại đúng; lỗi lộ khi lượt soạn lại thất bại.

### BUG-LEGO-15 · Nhẹ · "Báo sai" không còn dấu sau khi tải lại
- Tái hiện: nháp có lời giải AI, "Báo sai", tải lại. Thực tế: nút "Báo sai" bật lại, mất dòng "Đã ghi báo sai" (`R2-01/ui-sau-tai-lai.png`). Máy chủ vẫn giữ lượt báo.

### BUG-LEGO-16 · Vừa · Không hiểu "chân đường cao ở đỉnh đáy"
- Tái hiện: "hình chóp tam giác, đáy tam giác cân, chân đường cao ở đỉnh đáy, có trung điểm, tính góc giữa hai mặt phẳng". Cũng không hiểu "chân đường cao tại đỉnh đáy", "chân đường cao trùng với một đỉnh của đáy".
- Mong đợi: Quan hệ = "Chân đường cao tại một ĐỈNH đáy". Thực tế: "Chưa có". "cạnh bên vuông góc với đáy" và "SA vuông góc đáy" thì hiểu (`R2-06/ui.png`).

### BUG-LEGO-17 · Vừa · "chóp đều tứ giác" thành đáy tam giác đều
- Tái hiện: "bài nào có hình chóp đều tứ giác rồi hỏi góc giữa cạnh bên với đáy không".
- Mong đợi: chóp tứ giác, đáy vuông. Thực tế: Hình "Hình chóp", Đáy "Tam giác đều", bài đầu ra chóp tam giác đều. Gõ "chóp tứ giác đều" thì đúng. Luật đọc chữ gán, AI không sửa (`R2-10/ui.png`, `AI-1/cau-3.png`).

### BUG-LEGO-18 · Vừa · Đọc ảnh tự sửa lỗi in của đề mà không báo (AI thật)
- Tái hiện: tải `work/lego/demo/de-anh-v103.jpg` (đề in "bàng").
- Mong đợi: chép đúng chữ trong ảnh, hoặc tô chỗ đã sửa. Thực tế: thành "bằng", độ tin 0,99, không đánh dấu (`AI-6/doc.png`). Lần này sửa đúng, nhưng cùng cơ chế có thể đổi dữ kiện mà giáo viên không biết. Một ảnh khác ("điểm I của thuộc đoạn AC") thì được giữ nguyên.

### BUG-LEGO-19 · Nhẹ · Thêm ý: ô "TRƯỚC · bản nháp hiện tại" để trống
- Tái hiện (AI thật): nháp bất kỳ, "thêm câu tính thể tích khối chóp S.ABC". Đề xuất `before=""` (`AI-2/de-1-de-xuat.png`). Nên ghi "(thêm mới)" hoặc ẩn ô.

### BUG-LEGO-20 · Nhẹ · Đáp số và lời giải AI thật lẫn công thức dựng với chữ trần
- Thực tế: cùng một dòng có "a / 2", "(a√3 / 2) / 2" lẫn căn và mũ đã dựng; đề thì dựng đẹp (`AI-2/de-1-sau-nhan.png`).

### BUG-LEGO-21 · Nhẹ · Chữ "Điền đáp số:" của tờ đề lọt vào đề (AI thật)
- Tái hiện: ảnh Câu 16 có ô điền (`_env/pdf/anh1.jpg`); đề đọc kết thúc "… (làm tròn kết quả đến hàng phần trăm)? Điền đáp số:".

### BUG-LEGO-22 · Nhẹ (dữ liệu) · `cd6-cd244-277` ý e dính ý g
- Ý e: "… giữa hai đường thẳng $SA$ và $BC$. g| Tính thể tích của khối chóp $S.ABC$." Mục này có ghi chú "đề gộp ý g vào ý e" nhưng chữ hiển thị chưa sửa.

## 6. Ca cần QC sửa kỳ vọng / tiền đề
| Ca | Cần sửa |
|---|---|
| 009 | Một câu chưa có đại lượng thì màn hỏi, không có danh sách: thêm câu 2 hoặc bỏ vế danh sách |
| 012 | Theo quyết định 26/12: lời giải dùng chung; giả lập không có mẫu thì báo lỗi, không còn "Chưa soạn được…" + 0/3 |
| 013 | Bài kho không có mẫu giả lập thì "Thử lại" không bao giờ thành công; cần một bài kho có mẫu |
| 022 | Tiền đề: `GEO_AI_TIMEOUT` ≥ 30 s khi chạy giả lập |
| 024 | Chốt: thời gian chờ ở header hay phải có trong câu chữ |
| 028 | "Lời giải trống" đổi thành "lời giải được soạn lại"; thêm vế soạn lại thất bại |
| 037 | Tách "trùng y hệt" và "gần trùng"; chốt "Vẫn lưu bài mới" khi trùng y hệt |
| 050 | Cách cùng thấy một bản khi chưa đưa được vào Kho chung |
| 054 | "Báo sai" đã làm: viết ca mới (đếm, nhãn, tải lại, sau 3 người kiểm) |

## 7. Nhận xét AI thật
34 lượt gọi (trần 40), 0 lỗi, 106.026 token vào, 15.131 token ra, khoảng 0,31 USD theo `ai_call_log`.

| Mã | Làm gì | Nhận xét |
|---|---|---|
| AI-1 | 5 câu tự do | 3 câu tốt (chóp đáy chữ nhật; lăng trụ đứng đáy vuông; phương trình mặt cầu, 2,7–4 s). Xấu: câu "chóp đều tứ giác" sai hẳn hình (BUG-17). Câu "lều hình chóp": bỏ mất ý "thực tế", trả bài hình chóp thuần, kèm "Thầy cô muốn hình gì?". "loại dễ cho học sinh trung bình" không được dùng: bài đầu là bài có góc nhị diện 60°, không dễ |
| AI-2 | Đề mới chóp đáy cân (22,7 s) + thêm thể tích + Nhận (15 s) | Đề tốt, 3 ý nối nhau; tôi tính lại: AM = a/2, SM = a, AI = a/2, S = a²√3/8, góc 60°, V = a³/8 đều đúng. Lần này AI không hỏi lại "khối nào" (không tái hiện được, mới thử 1 lần). TRƯỚC trống (BUG-19), công thức lẫn (BUG-20) |
| AI-3 | Đề mới đáy vuông, SC = a√3 (17,6 s) + "đổi cạnh đáy thành 2a" | Đáp số a; 45°; 60° đúng. Câu chỉnh trả lời tốt: nói hình không tồn tại (AC = 2a√2 > SC) và đề nghị đổi luôn SC |
| AI-4 | Ảnh Câu 16 (PDF đề cuối kỳ Cánh diều) | Đọc đúng, giữ lỗi in "của thuộc"; lọt "Điền đáp số:" (BUG-21). Lời giải 1,75 đúng, lập luận chặt |
| AI-5 | Ảnh Câu đúng/sai (đề thi thử) | Đọc đúng, tách 4 ý. Đáp Sai, Đúng, Sai, Đúng đều đúng |
| AI-6 | Ảnh demo có lỗi in "bàng" | Tự sửa không báo (BUG-18) |

Nhãn máy của mọi bản AI giải đều là "Cần xem lại", có nói lý do.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Lượt 2: 6 ca chạy lại, 10 bug cũ, 26 ca Vừa / Thấp, 11 ca mới, 6 lượt AI thật | (Tester) Anna |
