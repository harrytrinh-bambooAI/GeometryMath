# Ca kiểm luồng "Tạo mới với AI" bản mới (`cau-v1`) · K-GEOSOL228, K-GEOSOL236, K-GEOSOL238, K-GEOSOL241, K-GEOSOL246, K-GEOSOL249, K-GEOSOL255
Phiên bản: v1.06 · 2026-12-29 22:41 · (QC) Tiara

Nguồn hành vi và chữ: `SOL-PROVENANCE-PO.md` v1.27, PO-128 đến PO-134 (cao nhất; PO-134 thay câu chữ luật loại câu; hoàn tác đổi đáp số theo PO-115 điểm 2; các mục sau bổ sung, thay một phần PO-128). Q7, Q8 đã được PO-133 xác nhận (mục 5). Lỗi mã: `REVIEW-CHANG-2.md` v1.03 (phần 2: R-11 đến R-14; mục 4.2: R-19 đến R-26). Nguồn kỹ thuật: `DESIGN-CHANG-2.md` v1.00 (chữ khác PO-128 thì PO-128 thắng). Web: commit `7dfaba58` (chữ ô đáp số theo PO-129 điểm 5), `e5b1e3ef` (ba nút tạo theo `actions`, PO-132 điểm 2). Tên kịch bản, cách gọi móc, điều kiện dữ liệu: `BAN-GIAO-CAU-V1.md` (Dev BE bàn giao cùng bản sửa).
Trạng thái: bản v1.06 cho lượt chạy ba (mục 7); chờ QC lead duyệt.

## 1. Phạm vi và điều kiện chạy

- Phạm vi: nút "Tạo mới với AI" của màn Lego (giáo viên), qua API và qua màn. Không kiểm chặng 3 (sửa từng phần), không đo chất lượng lệnh, không gọi AI thật.
- Máy chủ chạy ở máy dev, AI giả lập (mặc định; không đặt khoá AI), công tắc `GEO_LEGO_CREATE_FLOW=cau-v1` (`geo.lego.create-flow`), đổi công tắc thì khởi động lại. Kiểm commit đang chạy trước khi bắt đầu.
- Tài khoản: giáo viên thử của S2-E4, mỗi ca một giáo viên riêng (`teacherLib`, tổ chức `ORG_LIB`), khai ở `app/e2e/tests/s2e4/s2e4.ts`, dữ liệu `app/db/seed/e2e/860_s2e4_core.sql`; đăng nhập bằng `tokenFor` / `signIn` cùng thư mục. Tệp này không ghi mật khẩu hay token.
- API: `POST /api/v1/teacher/lego/sessions` · `…/{id}/messages` (chữ gõ) · `PUT …/{id}/layers` (chọn trên thẻ) · `POST …/{id}/create` · `GET …/{id}`. Màn: `/gv/soan-de` (mở lại phiên: `?p=<id>`).
- AI giả lập: đặt kịch bản bằng `POST /test-hooks/ai` (`userId`, `scenario`), xoá bằng `POST /test-hooks/ai/reset` sau mỗi ca. Đếm lượt soạn / chấm bằng `GET /test-hooks/ai/calls?userId=` (cột `prompt_version`).
- **Phiên không gõ** = chỉ chọn trên thẻ, chưa gửi tin nào. **Phiên có gõ** = đã gửi ít nhất một tin ở ô trao đổi.
- **Điều kiện chuẩn (ĐKC):** phiên không gõ, chọn hình chóp, đáy tam giác cân, cạnh bên vuông góc đáy.
- Mọi ca tạo được nháp đều đọc trong phản hồi: `draft.gen` có mặt, `draft.machine`, `draft.machineNote`; trên màn đọc nhãn (`s2e4-lego-machine`) và các dòng dưới nhãn (`s2e4-lego-machine-note`).

### 1.1 Giới hạn của bản thử

- Chưa dò trùng giữa các câu AI vừa soạn (PO-130 điểm 3): dò trùng chỉ so với kho. Một thầy cô tạo nhiều lần cùng điều kiện có thể gặp hai câu cùng phần dẫn; Tester ghi nhận, không tính là lỗi ở chặng này. So với nháp là việc chặng sau.
- Đáp án dài quá 100 ký tự thì ô đáp số để trống, không cắt chữ, không thêm chuỗi; đáp án đọc ở lời giải (PO-131 điểm 4).
- Bấm "Dừng" rồi không làm gì thì máy chủ không biết, đề về sau vẫn được gắn (PO-131 điểm 6).
- Đề về muộn bị bỏ vẫn mất tiền AI của lượt đó; luồng cũ (`cu`) vẫn ghi đè như trước (PO-131 điểm 6).
- **Tạo "về muộn":** đặt `delayMs=30000` (mức tối đa) cho giáo viên của ca, không đặt kịch bản; lượt soạn và lượt chấm mỗi lượt chờ 30 giây nên có khoảng 60 giây để thao tác trong phiên. Trên màn, nút "Dừng" hiện sau 20 giây. Xong ca đặt `delayMs=0` hoặc reset.
- Bài chương trình cũ (hình trụ, nón, mặt cầu ngoại tiếp) vẫn tạo được nhưng luôn "Cần xem lại" vì chưa đo (PO-130 điểm 5).

## 2. Bảng ca kiểm

| Mã | Tên | Mức | Tiền điều kiện (AI giả lập trả) | Bước | Kết quả mong đợi | Kiểm bằng | Nguồn |
|---|---|---|---|---|---|---|---|
| TC-CAU-01 | Không nói loại câu ra trắc nghiệm, nhãn đạt có máy tính lại | Cao | ĐKC. Mặc định: câu TN hợp lệ, có phép máy tính lại đúng, chấm khớp | Bấm Tạo mới với AI | Đề có đúng 4 phương án A đến D; đáp án là một chữ. `machine=ok`. Nhãn xanh "Đáp số: đã kiểm bằng máy". Dưới nhãn đúng một dòng "Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy." Không có câu báo chữ gõ. 1 lượt soạn, 1 lượt chấm | cả hai | PO-128 điểm 1, 4 |
| TC-CAU-02 | Nhãn đạt, không có phép tính để máy tính lại | Cao | ĐKC. `cau:khong-may` (kiem_may rỗng), chấm khớp | Tạo | `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy"; dòng "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ." Không có dòng nói máy tính lại đúng | cả hai | PO-128 điểm 4 |
| TC-CAU-03 | Đúng / sai ra bốn mệnh đề, dòng riêng của câu đúng / sai | Cao | Phiên có gõ câu xin câu đúng sai về chóp đáy tam giác cân. Mặc định DS có phép máy tính lại | Gửi tin, bấm Tạo | Đề có 4 ý a) b) c) d); đáp án dạng Đ / S cho đủ 4 ý. `machine=ok`. Dòng "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề." Dòng cuối là câu báo chữ gõ (như TC-CAU-07). Không có dòng nói máy tính lại đúng đáp số | cả hai | PO-128 điểm 4, 2; thiết kế 3.2; PO-129 điểm 1 |
| TC-CAU-04 | Trả lời ngắn ra đáp số dạng số | Cao | Phiên có gõ câu xin trả lời ngắn. Mặc định TLN, chấm khớp | Gửi tin, bấm Tạo | Đề không có phương án A đến D, không chia ý; `answer` là một số. Nhãn đạt, một trong hai dòng đạt của TC-CAU-01 / 02, dòng cuối là câu báo chữ gõ | cả hai | PO-128 điểm 1, 2; PO-129 điểm 1 |
| TC-CAU-05 | Gõ tự luận ra tự luận, luôn cần xem lại | Cao | Phiên có gõ "tự luận" (kèm ĐKC). Mặc định TL hợp lệ, chấm khớp hết | Gửi tin, bấm Tạo | Đề tự luận, không có phương án. `machine=review`, nhãn vàng "Cần xem lại"; dưới nhãn có "Câu tự luận: máy chưa kiểm được phần lập luận." và dòng cuối là câu báo chữ gõ. Các dòng không lặp lại chữ Cần xem lại ở đầu | cả hai | PO-128 điểm 1, 4; PO-129 điểm 1 |
| TC-CAU-06 | Thẻ câu hỏi không đổi loại câu; gõ yêu cầu chứng minh mới ra tự luận | Cao | Hai phiên, cùng ĐKC. (1) không gõ, chọn thêm thẻ câu hỏi "Đường thẳng vuông góc mặt phẳng" (`C.VG.DT-MP`). (2) gõ "chứng minh đường thẳng vuông góc mặt phẳng". Mặc định theo `loai_cau` | (1) Bấm Tạo. (2) Gửi tin, bấm Tạo | (1) Đề trắc nghiệm 4 phương án A đến D, `machine=ok`, không có dòng "Câu tự luận: máy chưa kiểm được phần lập luận.", không có câu báo chữ gõ. (2) Đề tự luận, không có phương án, `machine=review`, nhãn "Cần xem lại", có dòng "Câu tự luận: máy chưa kiểm được phần lập luận.", dòng cuối là câu báo chữ gõ (cũng có ở ô trao đổi) | cả hai | PO-132 điểm 1; PO-134 luật loại câu (thay câu chữ PO-128 điểm 1); PO-129 điểm 1 |
| TC-CAU-07 | Số liệu gõ tay chưa được dùng, báo ở hai nơi | Cao | Phiên có gõ "SA = a√3/2" (kèm ĐKC). Mặc định TN. Phiên thứ hai: phiên không gõ đã có nháp | Gửi tin, bấm Tạo; xem ô trao đổi và dưới nhãn. Phiên thứ hai: khi đang chỉnh bản nháp gõ một tin rồi bấm tạo lại | Ô trao đổi có tin mới, và dòng CUỐI dưới nhãn, cùng nguyên văn "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa." Nút Chỉnh đề có và bấm được. Câu cũ của bản thiết kế (mục 3.5) không xuất hiện. Phiên thứ hai: nháp tạo lại cũng có câu báo ở cả hai nơi (tin gõ khi đang chỉnh nháp cũng tính) | cả hai | PO-128 điểm 2; PO-129 điểm 1 |
| TC-CAU-08 | Máy tính lại không khớp | Cao | ĐKC. `cau:sai-may` (cả hai lần toạ độ sai, chấm khớp) | Tạo | Vẫn có nháp; `machine=review`, nhãn "Cần xem lại"; dòng "Máy tính lại không khớp đáp số." Không lộ số máy tính được. 2 lượt soạn; câu được giữ có được AI giải lại (ít nhất 1, không quá 2 lượt chấm); giải lại ra cùng đáp án nên dưới nhãn chỉ có một dòng đó, không thêm dòng đạt | cả hai | PO-128 điểm 4; thiết kế 2.1, 5.5; PO-129 điểm 4 |
| TC-CAU-09 | AI giải lại ra đáp án khác (câu một ý và nhiều ý) | Cao | (1) ĐKC, `cau:lech` (luôn lệch). (2) phiên gõ xin câu đúng sai, `cau:lech-b` (chỉ ý b lệch, cả hai lần) | Tạo ở từng phiên | (1) "Cần xem lại", dòng "AI giải lại ra đáp án khác." (2) dòng "AI giải lại ra đáp án khác ở ý b." và dòng cuối là câu báo chữ gõ. Mỗi phiên 2 soạn, 2 chấm, nháp vẫn có | cả hai | PO-128 điểm 4; thiết kế 2.1 |
| TC-CAU-10 | Bốn cờ của lượt giải lại | Vừa | ĐKC, mỗi phiên một kịch bản: `cau:co-thieu`, `cau:co-mau-thuan`, `cau:co-nhieu`, `cau:co-lam-tron` (cả hai lần) | Tạo ở 4 phiên | Cả bốn "Cần xem lại", lần lượt đúng dòng: "AI giải lại thấy đề có thể thiếu dữ kiện." / "AI giải lại thấy các dữ kiện của đề mâu thuẫn nhau." / "AI giải lại thấy có thể có nhiều đáp án đúng." / "AI giải lại thấy đáp án có thể đổi theo cách làm tròn." Không hiện mã cờ | cả hai | PO-128 điểm 4 |
| TC-CAU-11 | Không cho AI giải lại được | Cao | ĐKC. `cau:cham-loi` (lượt chấm lỗi cả hai lần gọi) | Tạo | Vẫn có nháp, "Cần xem lại", dòng "Chưa cho AI giải lại được để đối chiếu." 1 lượt soạn, 2 lượt chấm. Không báo lỗi đỏ | cả hai | PO-128 điểm 4; thiết kế 2.1, 6.3 |
| TC-CAU-12 | Đề gần giống bài trong kho | Cao | ĐKC. `cau:trung` (đề trùng một bài kho biết mã, cả hai lần) | Tạo | "Cần xem lại", dòng "Đề gần giống bài <mã bài> đã có trong kho." với `<mã bài>` thay bằng đúng mã bài đã cấy. 2 lượt soạn; câu được giữ có được AI giải lại (ít nhất 1 lượt chấm) | cả hai | PO-128 điểm 4; thiết kế 5.4; PO-129 điểm 4 |
| TC-CAU-13 | Điều AI chưa chắc ra một câu chung, nhiều lý do nối nhau | Vừa | ĐKC. `cau:chua-chac` (kiem_may sai cả hai lần và chua_chac có 4 mục) | Tạo | "Cần xem lại"; "Máy tính lại không khớp đáp số." rồi ĐÚNG MỘT dòng "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải." dù AI ghi 4 mục. Không còn "AI còn chưa chắc:"; không chữ nào của 4 mục xuất hiện ở dưới nhãn, ô trao đổi hay phản hồi `draft` (ví dụ "Số đo góc lấy theo độ."). Mỗi dòng là một hàng riêng, không dính chữ | cả hai | PO-131 điểm 1, 3; thiết kế 4 |
| TC-CAU-14 | Soạn lại một lần rồi đạt, và lần hai hỏng thì giữ câu lần một | Cao | ĐKC, mỗi phiên một kịch bản: `cau:hong-khuon-1`, `cau:lech-1`, `cau:sai-day-1`, `cau:tu-choi-1`, `cau:sai-may-roi-hong`, `cau:sai-may-roi-loi`, `cau:sai-may-roi-het-gio` | Tạo ở 7 phiên | Bốn phiên đầu: `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy", không còn vết lần hỏng, đúng 2 lượt soạn. Phiên thứ năm đến thứ bảy (lần soạn lại hỏng khuôn / lỗi gọi / quá giờ): nháp lấy câu lần 1, "Cần xem lại", có 1 lượt chấm cho câu lần 1, dưới nhãn chỉ có dòng "Máy tính lại không khớp đáp số.", không có gì nói về lượt hỏng, không báo lỗi đỏ Mỗi lượt bấm không quá 2 lượt soạn, 2 lượt chấm; chỉ sinh một nháp | API | thiết kế 2.1; PO-128 điểm 4; PO-129 điểm 3, 4 |
| TC-CAU-15 | AI hỏng hai lần, lỗi gọi hoặc hết giờ | Cao | ĐKC, ba phiên: `cau:hong-khuon`, `mode=error`, `mode=timeout` | Ghi lại điều kiện trên thẻ, bấm Tạo | Câu báo "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại." HTTP 503 hoặc 504; không có nháp mới; điều kiện trên thẻ y như trước; bỏ kịch bản rồi bấm lại thì tạo được | cả hai | PO-128 chữ đã chốt; thiết kế 2.1, 6.3 |
| TC-CAU-16 | AI từ chối hai lần | Cao | ĐKC. `cau:tu-choi` | Bấm Tạo | Câu báo "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại." Không tạo nháp; điều kiện còn nguyên; 2 lượt soạn, 0 lượt chấm | cả hai | PO-128 chữ đã chốt |
| TC-CAU-17 | Sai hình hoặc đáy đã chọn hai lần | Cao | ĐKC. `cau:sai-day` | Bấm Tạo | Câu báo bắt đầu bằng "AI đã ra đề hai lần vẫn sai điều kiện (…)" với phần trong ngoặc là điều kiện bị sai, bằng tiếng Việt. Không tạo nháp; điều kiện còn nguyên | cả hai | PO-128 chữ đã chốt; thiết kế 2.1 |
| TC-CAU-18 | Bài toạ độ: không có nút tạo mới nào (cả "Tạo bản khác", "Tạo bài tương tự") ở mọi màn, API vẫn chặn | Cao | Ba phiên: (1) miền Oxyz (`M.OXYZ`) còn bài khớp đủ; (2) miền Oxyz, điều kiện ra 0 bài; (3) không chọn miền, chỉ giữ một thẻ câu hỏi nhóm O. Điều kiện và mã bài theo BAN-GIAO-CAU-V1.md mục (e) | Xem màn ở từng phiên; đọc `actions`, `gradeEmpty.actions` ở `GET` phiên; gọi `POST …/create` thẳng. Riêng phiên (1): bấm "Dùng bài này" để mở nháp từ bài kho, xem màn và `actions`; rồi "Chốt đề", xem màn đã lưu và `actions`; gọi `POST …/create` thẳng ở cả hai trạng thái | Cả ba phiên KHÔNG có nút "Tạo mới với AI" (ẩn hẳn, không phải khoá), kể cả khi còn bài khớp đủ; `actions` và `gradeEmpty.actions` không có `tao-moi` ở mọi trạng thái. Nháp đang mở từ bài kho KHÔNG có "Tạo bản khác" (vẫn có "Chỉnh đề", "Chốt đề"). Màn đã lưu KHÔNG có "Tạo bài tương tự", nút chính (tô đậm) là "Ra đề mới". Không nút chính nào trỏ vào nút đã ẩn. Màn 0 bài ghi "Thầy cô đổi điều kiện.", không còn "hoặc tạo đề mới". API trả 409 với câu "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề"; 0 lượt gọi AI; nháp, đề đã lưu và thẻ còn nguyên | cả hai | PO-133 điểm 1; PO-132 điểm 2; PO-128 điểm 3; PO-130 điểm 4 |
| TC-CAU-19 | Chữ chờ | Vừa | ĐKC, `delayMs=5000`. Phiên thứ hai: công tắc `cu`, cùng `delayMs` | Bấm Tạo, chụp màn lúc đang chờ | Hiện "AI đang soạn và kiểm đề, thường khoảng nửa phút, có khi lâu hơn…"; nút đang khoá, bấm lại không sinh lượt thứ hai; xong thì chữ chờ mất. Luồng cũ (phiên thứ hai) hiện đúng cùng câu chờ đó | màn | PO-128 chữ đã chốt; PO-129 điểm 6 |
| TC-CAU-20 | Nhãn đạt vẫn giữ băng và dấu AI | Cao | Nháp đạt của TC-CAU-01 | Xem khối lời giải và đầu bản nháp; tải lại trang | Băng "Lời giải của AI — cần thầy cô kiểm lại" và dấu "AI soạn 100%" còn nguyên bên cạnh nhãn "Đáp số: đã kiểm bằng máy"; `aiComposed=true`, `solutionOrigin=ai`; sau tải lại nhãn và các dòng y như cũ | cả hai | PO-128 chữ đã chốt; PO-111, PO-121 |
| TC-CAU-21 | Công tắc `cu` về luồng cũ | Cao | Khởi động lại với `GEO_LEGO_CREATE_FLOW=cu`; ĐKC, AI giả lập luồng cũ | Bấm Tạo | Ra đề tự luận như trước; `draft` không có `gen`; không có lượt `soan_cau`, `cham_cau`; nhãn là "Đáp số: đã kiểm chứng", "Cần xem lại" hoặc "Máy chưa kiểm" như cũ, không bao giờ là nhãn đã kiểm bằng máy; không có câu báo chữ gõ | cả hai | PO-128 điểm 1, chữ đã chốt; thiết kế 10.1 |
| TC-CAU-22 | Nháp cũ vẫn hiện như cũ sau khi bật luồng mới | Cao | Tạo nháp A ở TC-CAU-21 (công tắc `cu`), ghi nhãn và dòng dưới nhãn; khởi động lại với `cau-v1` | Mở lại phiên của A; mở thêm một nháp "Dùng bài này" từ kho | Nhãn, dòng dưới nhãn, băng của A y như đã ghi ("Đáp số: đã kiểm chứng" khi đạt, không có dòng dưới nhãn đạt); nháp từ kho không mang nhãn đã kiểm bằng máy | cả hai | PO-128 chữ đã chốt; thiết kế 4 |
| TC-CAU-23 | Màn hẹp 390 px đọc được các dòng dưới nhãn | Vừa | Cỡ 390×844. Phiên gõ "tự luận", `cau:chua-chac` (nhiều lý do + câu báo chữ gõ) | Tạo; cuộn tới nhãn, không mở ô trao đổi | Đọc đủ mọi dòng dưới nhãn, gồm đúng một dòng "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải." đứng sau các lý do và trước câu báo chữ gõ ở cuối; không bị cắt, không chồng nút, không cuộn ngang | màn | PO-128 điểm 2; PO-131 điểm 1 |
| TC-CAU-24 | Không lọt chữ kỹ thuật, mã lỗi, tiếng Anh | Vừa | Gom ảnh và phản hồi của TC-CAU-01 đến 19, 31, 33, 35, 39 đến 42, 44, 45, 47 đến 49, 51, 52, 55 đến 57 | Soát mọi chữ thầy cô thấy (nhãn, dòng, tin trao đổi, câu báo, đề, lời giải) | Không có tên kịch bản, tên trường (`kiem_may`, `gen`), mã nhãn (ví dụ `A.MENH-DE`), mã cờ, mã lỗi HTTP, tên model, vết ngăn xếp hay câu tiếng Anh. Không có nội dung ghi chú riêng của AI (`chua_chac`) hay chữ nội bộ "phiếu", "người soát". Công thức hiện đúng, không trơ lệnh LaTeX. NGOẠI LỆ cho phép: đuôi "(mã yêu cầu: …)" ở câu báo lỗi. Đã soát ở lượt 1: 01 đến 19 (bản chữ cũ). Còn chờ soát: màn của 31, 33, 35, 39 đến 42, 44, 45, 47 đến 49, 51, 52, 55 đến 57; soát lại 06, 13, 18, 23 vì màn đổi | màn | PO-132 điểm 3; PO-128 điểm 4; PO-131 điểm 1 |
| TC-CAU-25 | Hai lần hỏng khác kiểu ra câu chung | Cao | ĐKC, mỗi phiên một kịch bản: `cau:sai-day-roi-hong`, `cau:hong-roi-sai-day`, `cau:sai-day-roi-loi`, `cau:tu-choi-roi-hong`, `cau:tu-choi-roi-sai-day` | Ghi lại điều kiện trên thẻ, bấm Tạo ở 5 phiên | Cả năm phiên báo "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại." Không hiện câu sai điều kiện hay câu AI từ chối. Không tạo nháp (câu sai hình / đáy không thành nháp dù lần kia hỏng); điều kiện còn nguyên; 0 lượt chấm | cả hai | PO-129 điểm 2 |
| TC-CAU-26 | Hai lần cùng một lý do ra câu riêng | Cao | ĐKC, hai phiên: `cau:sai-day`, `cau:tu-choi` | Bấm Tạo ở 2 phiên | Phiên sai đáy: câu bắt đầu "AI đã ra đề hai lần vẫn sai điều kiện (…)". Phiên từ chối: "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại." Cả hai không hiện câu "Chưa tạo được đề…", không tạo nháp | cả hai | PO-129 điểm 2; PO-128 chữ đã chốt |
| TC-CAU-27 | Máy tính lại trượt ở lần soạn thứ hai vẫn cho AI giải lại | Cao | ĐKC, ba phiên: (a) `cau:sai-may` (giải lại ra cùng), (b) `cau:sai-may-lech` (giải lại ra khác), (c) `cau:sai-may-cham-loi` (lượt chấm lỗi mọi lần) | Tạo ở 3 phiên; đếm lượt ở `/test-hooks/ai/calls` | Cả ba có nháp, "Cần xem lại", 2 lượt soạn, có gọi chấm (không quá 2 lượt chấm). (a) chỉ một dòng "Máy tính lại không khớp đáp số.". (b) có "Máy tính lại không khớp đáp số." và "AI giải lại ra đáp án khác.". (c) có "Máy tính lại không khớp đáp số." và "Chưa cho AI giải lại được để đối chiếu.". Không báo lỗi đỏ | cả hai | PO-129 điểm 4 |
| TC-CAU-28 | Chữ ô đáp số của nháp luồng mới theo hai trạng thái | Cao | Công tắc `cau-v1`, ĐKC, hai phiên: mặc định (đạt) và `cau:sai-may` (cần xem lại) | Tạo; đọc ô đáp số ở bản nháp; chốt đề; đọc lại ở màn sau chốt | Phiên đạt: "Đáp số:". Phiên cần xem lại: "Đáp số (cần thầy cô kiểm):", ô giữ kiểu chưa kiểm, không hiện "Đáp số (máy chưa kiểm):". Màn sau chốt cùng chữ như bản nháp | màn | PO-129 điểm 5 |
| TC-CAU-29 | Nháp cũ và trạng thái Máy chưa kiểm giữ chữ ô đáp số cũ | Vừa | Công tắc `cu`, kịch bản luồng cũ cho một nháp đạt, một nháp "Cần xem lại" và một nháp "Máy chưa kiểm"; rồi khởi động lại với `cau-v1` | Đọc ô đáp số ở bản nháp và màn sau chốt, trước và sau khi đổi công tắc | Nháp đạt ghi "Đáp số:". Hai nháp còn lại ghi "Đáp số (máy chưa kiểm):", không bao giờ ghi "Đáp số (cần thầy cô kiểm):"; sau đổi công tắc không đổi | màn | PO-129 điểm 5; PO-130 điểm 2 |
| TC-CAU-30 | Gõ "lớp 10" rồi tạo mới không bị chặn | Vừa | Công tắc `cau-v1`, ĐKC, mặc định TN, bài khuôn không phải lớp 10 | Gửi tin "lớp 10", đọc trả lời; bấm Tạo | Trả lời lúc gõ: "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11." Bấm Tạo không bị chặn, có nháp theo lớp 11 / 12 (lớp của bài khuôn, không có thì 11). Câu báo "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa." ở ô trao đổi và dòng cuối dưới nhãn; không có câu báo nào thêm về lớp | cả hai | PO-129 điểm 7, 1 |
| TC-CAU-31 | Máy tính lại được số liệu nhưng không so được với đáp án | Cao | ĐKC. `cau:khong-so-duoc` (phép tính khai khớp, đáp án cuối không so được bằng máy, chấm khớp). Hai phiên: trắc nghiệm (mặc định) và gõ xin trả lời ngắn | Tạo; đọc nhãn, dòng dưới nhãn, ô đáp số | `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy", ô "Đáp số:". Dòng "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa so được với đáp án, thầy cô nên xem kỹ." đúng từng chữ. Không có dòng "Câu này máy không tính lại được", không có "Máy tính lại đúng đáp số". Phiên trả lời ngắn: dòng cuối là câu báo chữ gõ | cả hai | PO-130 điểm 1 |
| TC-CAU-32 | Chỉ chọn "Lớp 12" không bao giờ ra phiếu Oxyz | Cao | Phiên không gõ, chỉ chọn "Lớp 12". Kho có cả bài Oxyz và bài không Oxyz khớp (điều kiện và mã bài theo BAN-GIAO-CAU-V1.md mục (e)). Mặc định. Cần móc xem phiếu (mục 4) | Bấm Tạo ở 5 phiên; sau mỗi lần đọc phiếu gần nhất | Cả 5 phiên có nháp. Không phiếu nào có miền `M.OXYZ` hay mã câu hỏi `O.*`; bài khuôn không phải bài Oxyz. Đề trên màn không phải đề toạ độ | cả hai | PO-130 điểm 4; R-01 |
| TC-CAU-33 | Chỉ giữ một thẻ câu hỏi nhóm O: không nút, gọi thẳng bị chặn, ở cả hai công tắc | Cao | Phiên không chọn miền, chỉ chọn một thẻ câu hỏi toạ độ (nhóm O). Hai lần chạy: công tắc `cau-v1` và `cu` | Xem màn; gọi `POST …/create` thẳng | Không có nút "Tạo mới với AI"; `actions` không có `tao-moi`. API 409 với đúng câu "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề". Không có nháp, không có lượt gọi AI; thẻ đã chọn còn nguyên. Cả hai công tắc như nhau | cả hai | PO-132 điểm 2; PO-130 điểm 4; R-01 |
| TC-CAU-34 | Màn 0 bài khi giữ thẻ nhóm O không mời tạo mới | Vừa | Phiên chọn thẻ nhóm O kèm điều kiện làm kho ra 0 bài (không chọn miền; điều kiện theo BAN-GIAO-CAU-V1.md mục (e)) | Xem màn 0 bài | Không có nút "Tạo mới với AI"; câu mời đúng từng chữ "Thầy cô đổi điều kiện.", không còn vế "hoặc tạo đề mới" | màn | PO-132 điểm 2; PO-130 điểm 4 |
| TC-CAU-35 | Điều kiện chỉ khớp bài chương trình cũ (hình trụ) | Cao | (1) Phiên không gõ, chọn hình trụ: mọi bài khớp là chương trình cũ (điều kiện và mã bài theo BAN-GIAO-CAU-V1.md mục (e)). (2) Điều kiện chương trình cũ không khớp bài nào (không có bài khuôn; theo BAN-GIAO-CAU-V1.md mục (e)). Mặc định, chấm khớp | Bấm Tạo ở từng phiên | Có nháp, không báo "không tạo được". `machine=review`, nhãn "Cần xem lại", ô "Đáp số (cần thầy cô kiểm):". Dòng "Dạng bài này thuộc chương trình cũ và chưa được thử kỹ với AI soạn, thầy cô nên xem kỹ." đúng từng chữ. Không có dòng của nhãn đạt | cả hai | PO-130 điểm 5 |
| TC-CAU-36 | Điều kiện khớp cả bài thường lẫn bài chương trình cũ | Cao | Phiên không gõ, điều kiện khớp cả hai loại bài (điều kiện và mã bài theo BAN-GIAO-CAU-V1.md mục (e)). Mặc định. Cần móc xem phiếu (mục 4) | Bấm Tạo ở 5 phiên; đọc phiếu gần nhất và dòng dưới nhãn | Cả 5 lần bài khuôn không phải chương trình cũ; nhãn "Đáp số: đã kiểm bằng máy"; không có dòng "Dạng bài này thuộc chương trình cũ và chưa được thử kỹ với AI soạn, thầy cô nên xem kỹ." | cả hai | PO-130 điểm 5 |
| TC-CAU-37 | Đã gõ "không tự luận" thì không ra tự luận | Vừa | ĐKC, chọn thêm thẻ `C.VG.DT-MP`. Mặc định theo `loai_cau` | Gửi tin "không tự luận", bấm Tạo | Đề trắc nghiệm có 4 phương án A đến D; không có dòng "Câu tự luận: máy chưa kiểm được phần lập luận."; câu báo chữ gõ ở cuối. Riêng thẻ không làm ra tự luận (TC-CAU-06), nên ca này bắt lỗi ở chữ gõ: thấy chữ "tự luận" mà bỏ qua chữ "không" | cả hai | R-06; PO-128 điểm 1; PO-132 điểm 1 |
| TC-CAU-38 | Trần chờ cấu hình ngắn không làm hỏng lượt soạn | Vừa | Khởi động với `GEO_AI_TIMEOUT=5s`, công tắc `cau-v1`; ĐKC, mặc định, `delayMs=15000`. Xong thì trả cấu hình về cũ | Bấm Tạo | Sau khi chờ vẫn có nháp như TC-CAU-01; không hiện "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại."; 1 lượt soạn | cả hai | R-04; thiết kế 2.1 |
| TC-CAU-39 | Đề về muộn sau khi đổi điều kiện thì bị bỏ | Cao | ĐKC, phiên đã có một nháp A (đã lưu vào "Của tôi"); đặt `delayMs=30000` | Ghi số nháp ở `GET /api/v1/teacher/problem-drafts`. Bấm Tạo; trong lúc chờ đổi đáy trên thẻ (`PUT …/layers`); chờ lượt cũ xong; `GET` phiên, tải lại màn | Phiên có tin trợ lý "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." đúng từng chữ, một lần, hiện ở ô trao đổi. Không có nháp mới ở "Của tôi" (số nháp không đổi); nháp đang mở vẫn là A (đề, lời giải, đáp số, dấu đã lưu không đổi); điều kiện là điều kiện MỚI. 1 lượt soạn, 1 lượt chấm | cả hai | PO-131 điểm 6; R-11 |
| TC-CAU-40 | Đề về muộn sau khi đổi nháp đang mở (đổi bài, sửa đề, đổi đáp số) | Cao | Ba phiên, mỗi phiên đã có nháp A; `delayMs=30000` | Bấm Tạo, sau 20 giây bấm "Dừng", rồi (a) "Dùng bài này" một bài kho; (b) "Chỉnh đề" sửa một số trong đề của A, lưu; (c) gõ "sửa đáp số thành 80°" và nhận đề xuất. Chờ đủ 60 giây kể từ lúc bấm Tạo (ở (c) tính thêm thời gian chờ của chat), tải lại | Cả ba: việc vừa làm còn nguyên (bài kho / đề đã sửa / đáp số 80°), không nhảy sang nháp AI; không thêm nháp ở "Của tôi" ngoài nháp do chính thao tác sinh ra; có tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại.". Phiên (b) giữ cùng mã nháp mà chữ đề đã đổi: vẫn phải bỏ | cả hai | PO-131 điểm 6; R-11 |
| TC-CAU-41 | Đề về muộn sau khi thầy cô gửi tin mới | Cao | ĐKC, phiên chưa có nháp; `delayMs=30000` | Bấm Tạo (API), trong 20 giây đầu gửi "bài này cho tiết chiều" ở `…/messages`; chờ cả hai xong | Phiên giữ nguyên: không có nháp, "Của tôi" không thêm; tin vừa gõ còn; có tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." | API | PO-131 điểm 6; R-11 |
| TC-CAU-42 | Hai lượt tạo cùng chạy: lượt xong trước được gắn | Cao | ĐKC, phiên chưa có nháp, mở hai tab; `delayMs=30000` | Tab 1 bấm Tạo; khi `/test-hooks/ai/calls` đã có 1 lượt, đặt `delayMs=1000`; trong 20 giây tab 2 bấm Tạo; chờ cả hai xong; tải lại hai tab | Nháp của tab 2 (xong trước) được gắn và còn nguyên sau khi tab 1 xong. "Của tôi" chỉ thêm đúng 1 nháp. Đúng một tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." (của lượt tab 1). Cả hai tab tải lại hiện cùng một nháp | cả hai | PO-131 điểm 6; R-11 |
| TC-CAU-43 | Đối chứng: bấm Dừng rồi không làm gì thì đề vẫn được gắn | Cao | ĐKC, phiên chưa có nháp; `delayMs=30000` | Bấm Tạo, sau 20 giây bấm "Dừng", không làm gì; sau 60 giây tải lại `?p=<id>` | Có nháp AI gắn vào phiên, nhãn như TC-CAU-01, "Của tôi" thêm 1; KHÔNG có tin đề về muộn. Ghi nhận là giới hạn đã chốt, không báo lỗi | màn | PO-131 điểm 6 (giới hạn); R-11 |
| TC-CAU-44 | Chạm trần 20 nháp mỗi giờ: báo trước khi gọi AI (cau-v1) | Cao | Công tắc `cau-v1`, giáo viên riêng chưa có nháp nào trong 1 giờ; ĐKC đã chọn. Tạo sẵn 19 nháp bằng `POST /api/v1/teacher/problem-drafts` `{"source":"text","statement":"Trần TC44 số <i>"}` (chữ khác nhau, không gọi AI) | (1) Bấm Tạo khi đang có 19 nháp. (2) Reset móc AI, bấm Tạo lần nữa (đang đủ 20) | (1) Tạo được (biên dưới trần). (2) HTTP 429 có Retry-After, câu "Bạn thêm đề hơi nhanh, thử lại sau"; `/test-hooks/ai/calls` của lượt (2) = 0; không thêm nháp; nháp đang mở và điều kiện giữ nguyên | cả hai | PO-131 điểm 7; R-12 |
| TC-CAU-45 | Chạm trần 20 nháp mỗi giờ: luồng cũ cũng báo trước khi gọi AI | Cao | Khởi động `GEO_LEGO_CREATE_FLOW=cu`; giáo viên riêng khác; tạo sẵn 20 nháp như TC-CAU-44; ĐKC | Bấm Tạo | 429, câu "Bạn thêm đề hơi nhanh, thử lại sau"; 0 lượt gọi AI (mọi `prompt_version`); không thêm nháp; điều kiện giữ nguyên. Trả công tắc về `cau-v1` | cả hai | PO-131 điểm 7; R-12 |
| TC-CAU-46 | Trần đầy trong lúc đang soạn: kiểm lúc lưu vẫn chặn | Vừa | Giáo viên riêng có 19 nháp; ĐKC; `delayMs=30000` | Bấm Tạo; trong lúc chờ tạo nháp thứ 20 qua API; chờ lượt xong | 429, câu "Bạn thêm đề hơi nhanh, thử lại sau"; đúng 20 nháp, không có nháp AI; phiên giữ nguyên. Không kiểm số lượt gọi AI (đã gọi trước khi đầy) | API | PO-131 điểm 7 (kiểm lúc lưu vẫn giữ); R-12 |
| TC-CAU-47 | Nháp đạt mà AI có ghi chưa chắc thì không hiện gì thêm | Vừa | ĐKC. `cau:dat-chua-chac` (MỚI: mọi cổng đạt, `chua_chac` có 2 mục) | Tạo | `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy"; dưới nhãn chỉ một dòng đạt như TC-CAU-01. Không có dòng "AI còn có chỗ chưa chắc về câu này, thầy cô nên xem kỹ đề và lời giải.", không có nội dung mục; băng "Lời giải của AI — cần thầy cô kiểm lại" vẫn còn | cả hai | PO-131 điểm 2 |
| TC-CAU-48 | Lệch nhiều ý thì nối tên ý trong một dòng | Vừa | Phiên gõ xin câu đúng sai. `cau:lech-ab` (MỚI: chấm lệch ý a và b, cả hai lần) | Gửi tin, bấm Tạo | "Cần xem lại"; đúng một dòng "AI giải lại ra đáp án khác ở ý a, b."; không có hai dòng riêng từng ý; dòng cuối là câu báo chữ gõ | cả hai | PO-131 điểm 3 |
| TC-CAU-49 | Đáp án quá 100 ký tự thì ô đáp số để trống | Vừa | Phiên gõ "tự luận". `cau:dap-an-dai` (MỚI: đáp án ghép các ý dài trên 100 ký tự) | Gửi tin, bấm Tạo; đọc ô đáp số, lời giải; chốt đề | Có nháp "Cần xem lại", ô đáp số trống: không có chữ bị cắt giữa chừng, không có câu báo thêm; lời giải đủ bước và đọc được đáp án; chốt đề không lỗi | cả hai | PO-131 điểm 4 |
| TC-CAU-50 | Thầy cô tự đổi đáp số thì nháp mất dấu AI đã kiểm; hoàn tác về đáp số cũ nhưng không còn "AI soạn 100%" | Cao | Nháp đạt như TC-CAU-01 (`gen`, "AI soạn 100%") | Gõ "sửa đáp số thành 80°", nhận đề xuất; đọc nhãn, ô, dấu; tải lại; bấm hoàn tác MỘT lần; đọc lại; tải lại | Sau đổi: `draft.gen` không còn, `aiComposed=false`, mất "AI soạn 100%", nhãn "Máy chưa kiểm", ô "Đáp số (máy chưa kiểm):" ghi 80°, không còn dòng kiểm cũ; tải lại y như vậy. Sau một lần hoàn tác: đáp số và lời giải đúng bản trước (không còn 80°), `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy" và dòng dưới nhãn như trước khi đổi, `gen` trở lại; `aiComposed` VẪN false: dấu đầu khối là "AI soạn", KHÔNG có "100%"; băng "Lời giải của AI — cần thầy cô kiểm lại" còn; tải lại y như vậy | cả hai | PO-115 điểm 2 (và ví dụ 2b); PO-114 điểm 1; PO-131 điểm 5; BAN-GIAO mục (d) |
| TC-CAU-51 | Hết lượt chấm ngay ở lần soạn 1 thì không soạn lần 2 | Vừa | ĐKC. `cau:cham-hong-roi-lech` (soạn hợp lệ; lượt chấm gọi đầu sai khuôn, gọi sau ra lệch) | Tạo; đếm lượt | Đúng 1 lượt soạn, 2 lượt chấm; giữ câu lần 1: nháp "Cần xem lại", có "AI giải lại ra đáp án khác.", KHÔNG có "Chưa cho AI giải lại được để đối chiếu."; không báo lỗi đỏ | API | R-13; PO-133 điểm 3 |
| TC-CAU-52 | Không còn đủ giờ thì không soạn lại | Vừa | Khởi động `GEO_LEGO_CREATE_REDO_MS=200000` (lớn hơn trần 150 giây); ĐKC; ba phiên `cau:hong-khuon-1`, `cau:lech-1`, `cau:sai-may`. Xong trả cấu hình | Bấm Tạo ở 3 phiên; đếm lượt | Cả ba đúng 1 lượt soạn. Phiên 1: không có nháp, câu "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại.", 0 lượt chấm. Phiên 2: nháp "Cần xem lại" với "AI giải lại ra đáp án khác.". Phiên 3: nháp "Cần xem lại" với "Máy tính lại không khớp đáp số.", 1 lượt chấm | API | R-13 (cùng khối soạn lại); bản soát 2.4; PO-129 điểm 4 |
| TC-CAU-53 | Tạo có ghi chú kèm lượt bấm | Vừa | ĐKC, phiên không gõ | `POST …/create` `{"note":"SA = a√3/2"}`. Phiên thứ hai: `note` 2001 ký tự | Phiên 1: nháp có câu "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa." ở ô trao đổi và dòng cuối dưới nhãn. Phiên 2: 400 "Ghi chú tối đa 2000 ký tự", 0 lượt gọi AI, không có nháp | API | Bản soát 2.4 (tạo có note); PO-129 điểm 1 |
| TC-CAU-54 | Tạo lại ra trùng chữ đề với nháp đang mở không sinh nháp đôi và không giữ kiểm cũ | Vừa | Phiên gõ "trả lời ngắn", lần đầu `cau:sai-may` | Tạo; reset móc; bấm tạo lại cùng điều kiện; tải lại | "Của tôi" chỉ có một nháp cho đề đó; sau lượt hai nhãn "Đáp số: đã kiểm bằng máy", không còn dòng "Máy tính lại không khớp đáp số."; lời giải là của lượt hai; "AI soạn 100%" còn; không có tin đề về muộn | cả hai | Bản soát 2.4 (trùng chữ đề); PO-131 điểm 6 (đối chứng) |
| TC-CAU-55 | Đổi điều kiện rồi đổi lại như cũ trong lúc chờ: đề về muộn vẫn bị bỏ | Cao | ĐKC, phiên đã có nháp A; `delayMs=30000` | Ghi số nháp ở "Của tôi". Bấm Tạo; trong lúc chờ đổi đáy trên thẻ (`PUT …/layers`) rồi đổi lại đúng đáy tam giác cân; chờ lượt tạo xong; `GET` phiên, tải lại màn | Kết quả bị bỏ dù điều kiện cuối giống hệt lúc bấm: ô trao đổi có đúng một tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại."; số nháp không đổi; nháp đang mở vẫn là A (đề, lời giải, đáp số không đổi); điều kiện bằng điều kiện lúc bấm. 1 lượt soạn, 1 lượt chấm | cả hai | PO-133 điểm 4; PO-131 điểm 6; R-11 |
| TC-CAU-56 | Phiên toạ độ: màn bài gần nhất và màn 0 bài khi lọc lớp không có nút | Cao | Hai phiên Oxyz: (1) không bài khớp đủ, chỉ có bài gần nhất; (2) lọc lớp làm ra 0 bài. Điều kiện và mã bài theo BAN-GIAO-CAU-V1.md mục (e) | Xem màn ở từng phiên; đọc `actions`, `gradeEmpty.actions` | Cả hai không có nút "Tạo mới với AI" dù không có bài khớp đủ; `actions` và `gradeEmpty.actions` không có `tao-moi`. Nút chính (tô đậm): phiên (1) là "Dùng bài", phiên (2) là "Bỏ lọc lớp"; các nút khác (Đổi điều kiện, dùng bài gợi ý) vẫn bấm được. Màn 0 bài không còn vế "hoặc tạo đề mới" | cả hai | PO-133 điểm 1; PO-132 điểm 2 |
| TC-CAU-57 | Đối chứng: phiên không toạ độ vẫn còn đủ ba nút tạo | Cao | Phiên hình không gian (không Oxyz, không thẻ nhóm O), điều kiện ra 0 bài. Mặc định. Điều kiện theo BAN-GIAO-CAU-V1.md mục (e) | Xem màn 0 bài; bấm "Tạo mới với AI"; xem nháp; bấm "Chốt đề"; xem màn đã lưu; bấm "Tạo bài tương tự" | Màn 0 bài có nút "Tạo mới với AI", câu "Thầy cô đổi điều kiện, hoặc tạo đề mới." còn nguyên; bấm thì ra nháp. Nháp đang mở có nút "Tạo bản khác". Màn đã lưu có "Tạo bài tương tự" và đó là nút chính; bấm thì ra nháp mới. Không lần nào bị 409 | cả hai | PO-133 điểm 1; PO-132 điểm 2 (chỉ ẩn ở phiên toạ độ) |
| TC-CAU-58 | "Không tự luận" thắng "chứng minh": ra trắc nghiệm, gõ trước hay sau đều vậy | Cao | Ba phiên mới, cùng ĐKC, mặc định theo `loai_cau`. (1) một tin "chứng minh đường thẳng vuông góc mặt phẳng, không tự luận". (2) tin "không tự luận", sau đó tin "chứng minh đường thẳng vuông góc mặt phẳng". (3) một tin "chứng minh đường thẳng vuông góc mặt phẳng, không tự luận, không trắc nghiệm" | Ở từng phiên: gửi tin, bấm Tạo; đọc đề, `loai_cau` ở phiếu gần nhất (móc xem phiếu) và dòng dưới nhãn | Cả ba phiên: đề trắc nghiệm đúng 4 phương án A đến D, đáp án một chữ; không chia ý, không có dòng "Câu tự luận: máy chưa kiểm được phần lập luận."; dòng cuối dưới nhãn là câu báo chữ gõ (như TC-CAU-07). Ghi kết quả riêng từng phiên | cả hai | PO-133 điểm 2; R-06; PO-129 điểm 1 |
| TC-CAU-59 | Từ chối tự luận mà nói loại khác thì theo loại đó; gõ lại "tự luận" thì ra tự luận | Cao | Hai phiên mới, cùng ĐKC, mặc định theo `loai_cau`. (1) tin "chứng minh đường thẳng vuông góc mặt phẳng, không tự luận, cho câu đúng sai". (2) tin "chứng minh đường thẳng vuông góc mặt phẳng, không tự luận, trả lời ngắn" | Ở từng phiên: gửi tin, bấm Tạo, đọc đề. Phiên (1) gửi thêm tin "tự luận", bấm tạo lại (`POST …/create`), đọc đề mới | Phiên (1): 4 mệnh đề a) b) c) d), đáp án Đ / S, không có phương án A đến D. Sau tin "tự luận": đề tự luận, `machine=review`, có dòng "Câu tự luận: máy chưa kiểm được phần lập luận.". Phiên (2): câu trả lời ngắn, đáp án là số, không phương án, không chia ý | cả hai | PO-133 điểm 2; PO-128 điểm 1 |
| TC-CAU-60 | Tải lại trang hoặc đọc phiên trong lúc chờ: đề vẫn được gắn | Cao | `delayMs=30000`. (1) ĐKC, phiên chưa có nháp. (2) phiên không toạ độ đang mở nháp từ bài kho (điều kiện và mã bài theo BAN-GIAO-CAU-V1.md mục (e)) | (1) Bấm Tạo trên màn; khoảng 10 giây sau bấm tải lại trang, rồi gọi `GET` phiên 2 lần trong lúc còn chờ; không bấm gì thêm; sau 70 giây kể từ lúc bấm Tạo tải lại. (2) Bấm "Tạo bản khác", tải lại trang trong lúc chờ, sau 70 giây tải lại | Cả hai phiên: đề AI soạn được gắn vào phiên (phiên 2 thay nháp bài kho), có "AI soạn 100%" và nhãn kiểm; "Của tôi" có đề đó đúng 1 lần; ô trao đổi KHÔNG có tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." 1 lượt soạn, 1 lượt chấm mỗi phiên, tải lại không sinh lượt mới | cả hai | PO-133 điểm 4; PO-131 điểm 6; R-11 |
| TC-CAU-61 | Đơn vị "cm" không phải "chứng minh"; "cmr", "chứng tỏ" là chứng minh | Cao | Công tắc `cau-v1`. Mỗi dòng của bảng một phiên mới: chọn thẻ ĐKC, gửi tin, bấm Tạo, đọc phiếu (`GET /test-hooks/ai/phieu?userId=`), chỉ nhận phiếu khi `soan_cau` vừa tăng | Chạy các dòng 61.1 đến 61.7 ở mục 2.1 | `loaiCau` đúng cột "Ra" từng dòng. Chỉ chấm `loaiCau`: nháp báo sai điều kiện (hình nêu trong tin khác hình giả lập) không làm ca trượt. Dòng ra TL mà có nháp thì có "Câu tự luận: máy chưa kiểm được phần lập luận." | API (móc xem phiếu) | R-19, R-20; PO-134 (kể cả "chứng tỏ", "cmr"); PO-128 điểm 1 |
| TC-CAU-62 | Phủ định "chứng minh" và "ko / k tự luận" không được ra tự luận | Cao | Công tắc `cau-v1`. Mỗi dòng của bảng một phiên mới: chọn thẻ ĐKC, gửi tin, bấm Tạo, đọc phiếu (`GET /test-hooks/ai/phieu?userId=`), chỉ nhận phiếu khi `soan_cau` vừa tăng | Chạy các dòng 62.1 đến 62.14 ở mục 2.1. Dòng 62.9: mở thêm màn, đọc đề | `loaiCau` đúng cột "Ra" từng dòng. Dòng 62.9 trên màn: đề 4 phương án A đến D, không có dòng "Câu tự luận: máy chưa kiểm được phần lập luận." | API (móc xem phiếu); màn ở 62.9 | R-21, R-22; PO-133 điểm 2; PO-134 (chứng minh bị phủ định); PO-128 điểm 1 |
| TC-CAU-63 | Yêu cầu mới nhất quyết định tự luận: bảy ví dụ của PO | Cao | Công tắc `cau-v1`. Mỗi dòng của bảng một phiên mới: chọn thẻ ĐKC, gửi tin, bấm Tạo, đọc phiếu (`GET /test-hooks/ai/phieu?userId=`), chỉ nhận phiếu khi `soan_cau` vừa tăng. Dòng có hai tin thì gửi lần lượt rồi mới bấm Tạo | Chạy các dòng 63.1 đến 63.7 ở mục 2.1. Dòng 63.1 mở thêm màn | `loaiCau` đúng cột "Ra" từng dòng. Dòng 63.1 trên màn: đề trắc nghiệm 4 phương án, câu báo chữ gõ là dòng cuối dưới nhãn | API (móc xem phiếu); màn ở 63.1 | PO-134 điểm 2 và bảng 7 ví dụ; PO-129 điểm 1 |
| TC-CAU-64 | Tin nói thêm ý, tin chỉ tính / tìm / xác định, loại câu nói rõ | Vừa | Công tắc `cau-v1`. Mỗi dòng của bảng một phiên mới: chọn thẻ ĐKC, gửi tin, bấm Tạo, đọc phiếu (`GET /test-hooks/ai/phieu?userId=`), chỉ nhận phiếu khi `soan_cau` vừa tăng. Dòng có hai tin thì gửi lần lượt rồi mới bấm Tạo | Chạy các dòng 64.1 đến 64.8 ở mục 2.1 | `loaiCau` đúng cột "Ra" từng dòng | API (móc xem phiếu) | PO-134 luật loại câu (bốn gạch đầu dòng) |
| TC-CAU-65 | Phủ định mức cũ ở tin sau thì bỏ mức đó | Thấp | Công tắc `cau-v1`. Mỗi dòng của bảng một phiên mới: chọn thẻ ĐKC, gửi tin, bấm Tạo, đọc phiếu (`GET /test-hooks/ai/phieu?userId=`), chỉ nhận phiếu khi `soan_cau` vừa tăng. Hai phiên, mỗi phiên hai tin | (1) "bài khó", rồi "đừng khó quá". (2) "bài dễ", rồi "không dễ quá". Đối chứng (3) "bài khó" rồi "mức trung bình" | (1) `mucDo` khác `dai`. (2) `mucDo` khác `ngan`. (3) `mucDo=vua`. Ghi giá trị thật của (1), (2); mức cụ thể phải ra là câu hỏi Q10 | API (móc xem phiếu) | R-25; R-03 |
| TC-CAU-66 | Đổi thẻ câu hỏi sau khi gõ chứng minh không ra "chứng minh khoảng cách" | Vừa | Phiên mới, ĐKC, mặc định. Gõ "chứng minh BC vuông góc (SAB)" (thẻ `C.VG.DT-MP` hiện) | Đổi thẻ câu hỏi sang khoảng cách điểm đến mặt phẳng (`C.KC.DIEM-MP`); bấm Tạo; đọc thẻ và phiếu | Màn chỉ còn thẻ câu hỏi mới. `maCauHoi` có `C.KC.DIEM-MP`, không có `C.VG.DT-MP`; `loaiCau=TL` (đổi thẻ không đổi loại câu). Không ý nào ghép hành động chứng minh (`A.CM`) với câu hỏi khoảng cách; phiếu chưa có hành động (mục 4) thì vế này Chặn, Dev kiểm bằng ca đơn vị có đủ `A` và `C` (có và không có bài khuôn hai ý) | cả hai | R-23 (R-05); PO-134 (thẻ câu hỏi không đổi loại câu) |
| TC-CAU-67 | Phiên toạ độ kèm hình: thẻ Miền "Oxyz" hiện, xoá được, nút tạo trở lại | Cao | Công tắc `cau-v1`, mặc định. Ba phiên mới. (A) gõ "trong không gian Oxyz cho hình chóp S.ABCD đáy hình vuông, viết phương trình mặt phẳng (SBC)". (B) bấm chọn miền Oxyz, rồi gõ "hình chóp S.ABCD đáy hình vuông, tính thể tích". (C) tin như (A) | (A) xoá thẻ câu hỏi `O.MP.PT`, xem màn, gọi `POST …/create`; rồi xoá thẻ Miền. (B) xem màn, gọi `POST …/create`; rồi xoá thẻ Miền. (C) xoá thẻ Miền trước, khi thẻ `O` còn; xem màn, gọi `POST …/create`; rồi xoá thẻ `O`. Ở (A), (B) sau khi nút hiện thì bấm Tạo và tải lại | (A) sau xoá câu hỏi: thẻ Miền "Oxyz" hiện cùng thẻ Hình, Đáy (miền không tự đổi), không có nút "Tạo mới với AI", API 409 "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề". (B) thẻ Miền "Oxyz" hiện dù đã có hình, không nút, API 409. Xoá thẻ Miền ở (A), (B): miền suy từ hình (không còn Oxyz, tải lại không trở lại), thẻ Hình, Đáy còn, nút hiện lại, bấm ra nháp, phiếu `mien` khác `M.OXYZ`. (C) còn thẻ nhóm O thì vẫn không nút và 409; xoá nốt thẻ `O` thì không còn thẻ toạ độ nào và nút hiện | cả hai | PO-134 điểm 4; R-24; PO-130 điểm 4 |
| TC-CAU-68 | Trả lời chat cũ về sau lúc bấm tạo không làm bỏ đề mới | Cao | Phiên đã có nháp A từ ĐKC; `delayMs=30000` (áp cho cả lượt chat, mục 4). Hai phiên | Gửi tin chỉnh đề "sửa đáp số thành 80°"; sau 20 giây bấm "Dừng", bấm "Tạo bản khác" (câu trả lời cũ về trong lúc chờ). Phiên 1: không bấm gì thêm, chờ 90 giây, tải lại. Phiên 2: khi đề xuất cũ hiện ra thì bấm "Nhận" trước khi lượt tạo xong, chờ, tải lại | Phiên 1: đề mới được gắn, có "AI soạn 100%" và nhãn kiểm; KHÔNG có tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại."; đề xuất cũ không tự sửa đề mới; tin thầy cô còn trong ô trao đổi. Phiên 2: đề mới bị bỏ, đúng một tin trên; nháp đang mở vẫn là A với đáp số 80° | cả hai | PO-134 điểm 3; R-26; PO-131 điểm 6 |
| TC-CAU-69 | Chốt đề trong lúc chờ AI soạn đề khác thì bỏ lượt soạn | Vừa | Phiên đã có nháp A từ ĐKC; `delayMs=30000` | Ghi số đề ở "Của tôi". Bấm "Tạo bản khác"; sau 20 giây bấm "Dừng", bấm "Chốt đề"; chờ đủ 70 giây kể từ lúc bấm tạo; tải lại, `GET` phiên | A vẫn là đề đang mở và đã chốt (đề, đáp số, lời giải không đổi); không có nháp mới, số đề ở "Của tôi" không tăng; ô trao đổi (hoặc tin trong `GET` phiên) có đúng một tin "Đề AI soạn xong muộn nên không được đưa vào, vì bản nháp hoặc điều kiện đã đổi trong lúc chờ. Thầy cô cần đề khác thì bấm tạo lại." | cả hai | PO-134 điểm 1; PO-133 điểm 4 |

### 2.1 Bảng câu gõ của TC-CAU-61 đến 64 (cột "Ra" là `loaiCau` ở phiếu)

| Dòng | Thầy cô gõ | Ra |
|---|---|---|
| 61.1 | "hình hộp chữ nhật kích thước 3, 4, 5 (cm), tính thể tích" | `TN` |
| 61.2 | "tính thể tích hình chóp theo cm^3" | `TN` |
| 61.3 | "hình chóp có cạnh a cm, tính thể tích" | `TN` |
| 61.4 | "đáp án làm tròn đến cm" | `TN` |
| 61.5 | "cmr SA vuông góc với mp (ABC)" | `TL` |
| 61.6 | "chứng tỏ BC vuông góc SA" | `TL` |
| 61.7 | "chứng minh BC vuông góc SA" (đối chứng) | `TL` |
| 62.1 | "đừng lấy câu chứng minh" | `TN` |
| 62.2 | "không lấy bài chứng minh" | `TN` |
| 62.3 | "không làm chứng minh" | `TN` |
| 62.4 | "không có phần chứng minh" | `TN` |
| 62.5 | "không phải là bài chứng minh" | `TN` |
| 62.6 | "không chọn dạng chứng minh" | `TN` |
| 62.7 | "không dùng câu hỏi chứng minh" | `TN` |
| 62.8 | "chứng minh thì không cần" | `TN` |
| 62.9 | "chứng minh BC vuông góc SA, ko tự luận" | `TN` |
| 62.10 | "ko tự luận" | `TN` |
| 62.11 | "ko cần tự luận" | `TN` |
| 62.12 | "k tự luận" | `TN` |
| 62.13 | "khong tu luan" (đối chứng) | `TN` |
| 62.14 | "tự luận" (đối chứng) | `TL` |
| 63.1 | "chứng minh BC vuông góc SA", rồi tin sau "tính thể tích khối chóp" | `TN` |
| 63.2 | "chứng minh BC vuông góc SA và tính thể tích khối chóp" | `TL` |
| 63.3 | "tính thể tích khối chóp", rồi tin sau "chứng minh BC vuông góc SA" | `TL` |
| 63.4 | "chứng minh BC vuông góc SA", rồi tin sau "thêm ý b tính thể tích" | `TL` |
| 63.5 | "chứng minh BC vuông góc SA", rồi tin sau "mức khó" | `TL` |
| 63.6 | "tự luận, chứng minh BC vuông góc SA", rồi tin sau "tính thể tích khối chóp" | `TL` |
| 63.7 | "chứng minh BC vuông góc SA, không tự luận" | `TN` |
| 64.1 | "chứng minh BC vuông góc SA" rồi "và tính thể tích khối chóp" | `TL` |
| 64.2 | "chứng minh BC vuông góc SA" rồi "rồi tính thể tích khối chóp" | `TL` |
| 64.3 | "chứng minh BC vuông góc SA" rồi "ý b: tính thể tích khối chóp" | `TL` |
| 64.4 | "chứng minh BC vuông góc SA" rồi "câu b tính thể tích khối chóp" | `TL` |
| 64.5 | "chứng minh BC vuông góc SA" rồi "tìm góc giữa SC và mặt đáy" | `TN` |
| 64.6 | "chứng minh BC vuông góc SA" rồi "xác định khoảng cách từ A đến mặt phẳng (SBC)" | `TN` |
| 64.7 | "chứng minh BC vuông góc SA" rồi "cho câu đúng sai" | `DS` |
| 64.8 | "tính thể tích khối chóp, không chứng minh" | `TN` |

"Viết phương trình" cũng là lời yêu cầu theo PO-134 nhưng dễ kéo phiên thành toạ độ (mất nút tạo), nên để Dev kiểm ở ca đơn vị.

## 3. Độ phủ

### 3.1 PO-128

| Điểm / chữ | Ca |
|---|---|
| Điểm 1: mặc định trắc nghiệm; gõ tự luận / gõ yêu cầu chứng minh; thẻ không đổi loại câu (PO-132) | 01, 05, 06, 21 |
| Điểm 2: chữ gõ, câu báo hai nơi | 07 (và 03, 04, 05, 09, 23) |
| Điểm 3: Oxyz giữ chặn | 18 |
| Điểm 4: nhãn đạt và ba dòng đạt | 01, 02, 03 |
| Điểm 4: các dòng cần xem lại | 05, 08, 09, 10, 11, 12, 13 (dòng chưa chắc theo PO-131 điểm 1) |
| Băng và dấu AI | 20 |
| Chữ chờ | 19 |
| Ba câu báo không ra đề | 15, 16, 17 |
| Nháp khác giữ nhãn cũ | 21, 22 |

### 3.1b PO-129

| Điểm | Ca |
|---|---|
| 1: mọi tin đã gửi đều tính, kể cả tin gõ khi chỉnh nháp | 03, 04, 05, 07, 30 |
| 2: hai lần cùng lý do / trộn hai kiểu hỏng | 26 (và 16, 17) / 25 |
| 3: lượt soạn lại hỏng hoặc lỗi thì không thêm gì | 14 (phiên 5, 6, 7) |
| 4: giải lại câu được giữ | 08, 12, 14, 27. Nhánh "không còn giờ": 52 |
| 5: chữ ô đáp số | 28, 29 |
| 6: chữ chờ cả hai luồng | 19 |
| 7: gõ "lớp 10" | 30 |

### 3.1c PO-130

| Điểm | Ca |
|---|---|
| 1: máy không so được với đáp án, chuỗi mới, nhãn vẫn đạt | 31 |
| 2: chữ ô đáp số của nháp luồng cũ | 29 |
| 3: chưa dò trùng giữa các câu AI soạn | Không viết ca; ghi ở mục 1.1 |
| 4: không bốc bài Oxyz, chặn thẻ nhóm O, màn 0 bài | 18, 32, 33, 34 |
| 5: bài chương trình cũ | 35, 36 |

### 3.1c2 PO-131

| Điểm | Ca |
|---|---|
| 1: một câu chung thay ghi chú của AI | 13, 23, 24 |
| 2: nháp đạt không hiện ghi chú | 47 |
| 3: lệch nhiều ý; không còn mỗi mục một dòng | 48, 13 (và 09) |
| 4: đáp án quá 100 ký tự để trống ô | 49 |
| 5: đổi đáp số tay mất `gen` | 50 |
| 6: đề về muộn | 39, 40, 41, 42, 43 (đối chứng), 54, 55 (đổi rồi đổi lại) |
| 7: trần nháp trước khi gọi AI | 44, 45, 46 |

### 3.1c3 PO-132

| Điểm | Ca |
|---|---|
| 1: thẻ không đổi loại câu; chữ gõ "chứng minh" ra tự luận | 06, 37 |
| 2: ẩn nút ở mọi màn phiên toạ độ, câu rút gọn, API 409 | 18, 33, 34, 56; đối chứng 57 |
| 3: đuôi "(mã yêu cầu: …)" | 24 |

### 3.1c4 PO-133

| Điểm | Ca |
|---|---|
| 1: ẩn cả ba nút tạo ở phiên toạ độ, kể cả còn bài khớp đủ, nháp từ bài kho, màn đã lưu | 18, 56; đối chứng 57 |
| 2: "không tự luận" thắng "chứng minh" (gõ trước / sau; từ chối cả hai loại) | 58 (và 37) |
| 2: nói loại khác thì theo loại đó; gõ lại "tự luận" | 59 |
| 3: hết lượt chấm thì không soạn lần 2 | 51 |
| 4: đổi rồi đổi lại vẫn bỏ / tải lại không tính là đổi | 55 / 60 (đối chứng thêm: 43) |

### 3.1c5 PO-134 và PO-115 điểm 2

| Điểm | Ca |
|---|---|
| PO-134 điểm 1: chốt đề trong lúc chờ | 69 |
| PO-134 điểm 2: yêu cầu mới nhất, một tin có cả hai, bảy ví dụ | 63, 64 (và 61, 62) |
| PO-134 điểm 3: trả lời chat cũ không làm bỏ đề; bấm "Nhận" sau khi bấm tạo thì bỏ | 68 |
| PO-134 điểm 4: thẻ Miền "Oxyz", xoá thẻ Miền / thẻ câu hỏi, còn thẻ nhóm O | 67 (đối chứng 18, 33) |
| PO-115 điểm 2: hoàn tác đổi đáp số không còn "100%" | 50 |

### 3.1d Lỗi của bản soát mã (R-01 đến R-14, R-19 đến R-26)

| Lỗi | Thấy được qua app | Kiểm ở đâu và điều cần kiểm |
|---|---|---|
| R-01 bài khuôn Oxyz | Có (cần móc xem phiếu để chắc) | TC-CAU-32, 33 |
| R-02 miền của bài khuôn bị bỏ qua | Không, chỉ trong phiếu | R-02: kiểm ở ca đơn vị hoặc ca tích hợp của Dev: không chọn miền và hình thì phiếu lấy miền của bài khuôn (câu hỏi `C.VT` ra `M.LY-THUYET`, không ra `M.KHOI` với hình rỗng) |
| R-03 đọc sai mức độ khi đổi ý | Không, chỉ trong phiếu | R-03: kiểm ở ca đơn vị của Dev: "bài dễ" rồi "mức trung bình" ra `vua`; "dễ", "khó", "dễ" lấy lần nhắc sau cùng |
| R-04 trần 90 giây ở cổng | Có (hiện câu báo lỗi thay vì nháp) | TC-CAU-38; Dev kiểm thêm ở ca tích hợp: thử lại sau lỗi mạng vẫn đủ hạn 90 giây |
| R-05 tự luận nhiều ý, câu hỏi chọn đặt vào ý a | Không: AI giả lập không soạn theo phiếu | R-05: kiểm ở ca đơn vị của Dev: khuôn `lop11-001`, chọn `C.KC.DIEM-MP`, gõ "tự luận": lựa chọn vào ý đang khớp, không thành ý a "chứng minh khoảng cách" |
| R-06 "không tự luận" vẫn ra tự luận | Có (chỉ qua chữ gõ, sau PO-132) | TC-CAU-37, 58 |
| R-07 luỹ thừa phân số của số âm | Chỉ với dữ liệu dàn dựng, rất hiếm | R-07: kiểm ở ca đơn vị của Dev: đáp án `(-8)^{1/3}`, khai 1, tính 1 không được thành đạt, hoặc ghi rõ là khác biệt chấp nhận được |
| R-08 thiếu ca ngay dưới ngưỡng trùng 0,8 | Không (chất lượng ca đơn vị) | R-08: kiểm ở ca đơn vị của Dev: thêm ca 15 / 19 cụm (0,789) |
| R-09 ca hạn 90 giây không chạm trần cổng | Không (chất lượng ca đơn vị) | R-09: kiểm ở ca tích hợp của Dev: đi qua cổng với trần ngắn hơn thời gian trả lời |
| R-10 `ghiChu` mang giá trị đáp án | Không, chỉ ở nhật ký | R-10: kiểm ở ca đơn vị của Dev: `ghiChu` chỉ có tên ý, kiểu, loại lỗi, không có số đáp án |
| R-11 lượt về muộn ghi đè | Có | TC-CAU-39 đến 43, 55, 60 |
| R-12 trần kiểm sau khi gọi AI | Có | TC-CAU-44, 45, 46 |
| R-13 soạn lại khi hết lượt chấm | Có (đếm lượt gọi) | TC-CAU-51, 52 |
| R-14 lưu nháp không nguyên tử | Không: cần gây lỗi giữa các lần ghi | Mục 3.3 |
| R-19 đơn vị "cm" đọc thành chứng minh | Có (móc xem phiếu) | TC-CAU-61 |
| R-20 "cmr", "chứng tỏ" | Có (móc xem phiếu) | TC-CAU-61 |
| R-21 phủ định chứng minh | Có (móc xem phiếu) | TC-CAU-62 |
| R-22 "ko / k tự luận" | Có (móc xem phiếu) | TC-CAU-62; Dev đối chiếu thêm bản Python |
| R-23 A.CM còn giữ sau khi đổi thẻ | Một phần: hành động chưa có trong phiếu | TC-CAU-66; ca đơn vị của Dev |
| R-24 phiên toạ độ không còn thẻ | Có | TC-CAU-67 |
| R-25 phủ định mức cũ | Có (móc xem phiếu) | TC-CAU-65 |
| R-26 trả lời chat cũ về muộn | Có (cần chat chịu `delayMs`) | TC-CAU-68 |

### 3.2 Bảng "Sau lần soạn thứ hai" (thiết kế 2.1)

| Tình huống | Ca |
|---|---|
| Vẫn không có câu đúng khuôn | 15, 16, 25 |
| Vẫn trái hình / đáy | 17, 26 |
| Đúng khuôn, trượt cổng 2, 3, 4 | 08, 09, 10, 12, 27 |
| Lần 1 đúng khuôn, lần 2 hỏng | 14 (phiên thứ năm, sáu) |
| Lượt chấm lỗi API | 11 |
| Hết lượt chấm, hết giờ soạn lại | 51, 52 |

Không viết ca, và lý do:
- Trần 150 giây một lần bấm: cần điều khiển đồng hồ; để Dev kiểm. Ngưỡng còn dưới 50 giây thì không soạn lại: kiểm qua cấu hình ở TC-CAU-52, đúng con số 50 giây thì Dev kiểm.
- Chốt đề, sửa rồi hoàn tác: đã có ở thiết kế 7.3, không đổi chữ nào của PO-128.
- Số đo chất lượng câu, AI thật, thử khói: ngoài phạm vi thẻ.

### 3.3 Để Dev kiểm (ca đơn vị / tích hợp; không thấy được hoặc không dàn dựng được qua app)

| Mã / nhánh | Điều cần kiểm |
|---|---|
| R-14 | Gây lỗi ở bước ghi phiên và bước xoá dấu đã lưu: không còn đề nằm lại ở "Của tôi", không có nháp mang dấu đã lưu của đề trước |
| R-11 (phần đua) | Hai lượt cùng vào khối ghi một lúc: chỉ một lượt được gắn; lượt bị bỏ không để lại dòng `problem_draft` |
| Dùng bài khuôn | Kho không rỗng: phiếu theo đúng bài khuôn |
| Phương án đúng lệch phiếu | Câu vẫn nhận, đáp án theo chữ AI trả, nhật ký không nêu chữ nào của đề |
| Người chấm trả khác bộ ý | Thiếu / thừa ý không được thành đạt |
| Đáp án đúng 100 và 101 ký tự | 100 giữ nguyên, 101 để trống |
| Lời giải quá 30 bước hoặc bước quá 2.000 ký tự | Gộp và cắt không làm hỏng công thức, không lỗi lưu |
| Nhật ký không chứa đề, đáp án | Soát mọi `log.` của `LegoCauService` trên một lượt đạt và một lượt hỏng |

## 4. Cần Dev BE chuẩn bị

Kịch bản AI giả lập (`MockLegoReplies`, việc `soan_cau` / `cham_cau`). Mặc định không kịch bản: câu mẫu hợp lệ theo `loai_cau`, `vi_tri_dung`, đúng hình / đáy đã chọn; TN và DS có phép máy tính lại đúng; chấm khớp.

1. `cau:khong-may`: kiem_may rỗng, chấm khớp.
2. `cau:sai-may`: toạ độ sai cả hai lần, chấm khớp.
3. `cau:lech`: chấm luôn lệch.
4. `cau:lech-b`: câu DS, chấm chỉ lệch ý b, cả hai lần.
5. `cau:lech-1`: chấm lệch lần đầu.
6. `cau:co-thieu`: chấm trả cờ thiếu dữ kiện.
7. `cau:co-mau-thuan`: cờ dữ kiện mâu thuẫn.
8. `cau:co-nhieu`: cờ nhiều đáp án đúng.
9. `cau:co-lam-tron`: cờ đổi theo làm tròn.
10. `cau:cham-loi`: lượt chấm lỗi mọi lần.
11. `cau:trung`: đề trùng chữ một bài kho cố định, ghi rõ mã bài.
12. `cau:chua-chac`: kiem_may sai, chua_chac có 4 mục tiếng Việt.
13. `cau:hong-khuon`: hỏng khuôn cả hai lần.
14. `cau:hong-khuon-1`: hỏng lần đầu.
15. `cau:sai-may-roi-hong`: lần 1 đúng khuôn nhưng máy lệch, lần 2 hỏng khuôn.
16. `cau:sai-day`: trái đáy đã chọn cả hai lần.
17. `cau:sai-day-1`: trái đáy lần đầu.
18. `cau:tu-choi`: lượt soạn bị từ chối cả hai lần.
19. `cau:tu-choi-1`: từ chối lần đầu.
20. MỚI ở v1.01 · `cau:sai-day-roi-hong`: lần 1 trái đáy, lần 2 hỏng khuôn.
21. MỚI ở v1.01 · `cau:hong-roi-sai-day`: lần 1 hỏng khuôn, lần 2 trái đáy.
22. MỚI ở v1.01 · `cau:sai-day-roi-loi`: lần 1 trái đáy, lượt soạn lại lỗi gọi.
23. MỚI ở v1.01 · `cau:tu-choi-roi-hong`: lần 1 từ chối, lần 2 hỏng khuôn.
24. MỚI ở v1.01 · `cau:tu-choi-roi-sai-day`: lần 1 từ chối, lần 2 trái đáy.
25. MỚI ở v1.01 · `cau:sai-may-lech`: toạ độ sai cả hai lần, chấm lệch.
26. MỚI ở v1.01 · `cau:sai-may-cham-loi`: toạ độ sai cả hai lần, lượt chấm lỗi mọi lần.
27. MỚI ở v1.01 · `cau:sai-may-roi-loi`: lần 1 đúng khuôn nhưng máy lệch, lượt soạn lại lỗi gọi; chấm khớp.
28. MỚI ở v1.02 · `cau:khong-so-duoc`: phép tính khai khớp nhưng đáp án cuối không so được bằng máy, theo `loai_cau` (TN và TLN); chấm khớp.

TC-CAU-29 dùng kịch bản luồng cũ sẵn có cho "Cần xem lại" và "Máy chưa kiểm"; Dev BE ghi tên kịch bản khi bàn giao.

Đã bàn giao ở BE-3: 27 kịch bản trên (tên lớp mã là `MockCauReplies`), thêm `cau:sai-may-roi-het-gio`; `cau:trung` dùng bài `ck5-v34`.

Cần thêm, MỚI ở v1.03:

29. MỚI ở v1.03 · `cau:dat-chua-chac`: mọi cổng đạt, chấm khớp, `chua_chac` có 2 mục tiếng Việt (TC-CAU-47).
30. MỚI ở v1.03 · `cau:lech-ab`: câu DS, chấm lệch ý a và b cả hai lần (TC-CAU-48).
31. MỚI ở v1.03 · `cau:dap-an-dai`: câu TL đúng khuôn, đáp án ghép các ý dài trên 100 ký tự (TC-CAU-49).
32. MỚI ở v1.03 · `cau:cham-hong-roi-lech`: soạn hợp lệ; lượt chấm thứ nhất sai khuôn, thứ hai ra lệch (TC-CAU-51).
- MỚI ở v1.03 · giáo viên thử cho TC 41 đến 54: `860_s2e4_core.sql` hiện sinh TC 1 đến 40, cần nới tới ít nhất 54.
- MỚI ở v1.03 · xác nhận "sửa đáp số thành …" (AI giả lập chat) chạy được trên nháp của luồng `cau-v1` (TC-CAU-40, 50), và `delayMs` đọc theo từng lượt gọi (TC-CAU-42).
- Trần nháp không cần móc mới: đưa giáo viên tới trần bằng `POST /api/v1/teacher/problem-drafts`. Chạy lại TC-CAU-44 đến 46 trong cùng 1 giờ thì phải nạp lại dữ liệu hoặc đổi làn.

Móc và dữ liệu MỚI ở v1.02 (chưa giả định là đã có):

- MỚI ở v1.02 · móc chỉ có ở profile dev và test, ví dụ `GET /test-hooks/ai/phieu?userId=`: trả phiếu gần nhất app vừa gửi lượt soạn (`loai_cau`, miền, mã hình, mã câu hỏi, mức độ, mã bài khuôn, bài khuôn có phải chương trình cũ); không chứa đề, lời giải hay đáp án (TC-CAU-32, 36).
- MỚI ở v1.02 · dữ liệu kho ở máy kiểm: "Lớp 12" khớp cả bài Oxyz và bài không Oxyz; một điều kiện hình trụ chỉ khớp bài chương trình cũ; một điều kiện chương trình cũ không khớp bài nào; một điều kiện khớp cả hai loại; một bộ thẻ nhóm O cho 0 bài. Dev BE ghi điều kiện và mã bài khi bàn giao (TC-CAU-32, 34, 35, 36).
- MỚI ở v1.02 · `delayMs` (đang chặn trên 30 giây) phải áp cho lượt `soan_cau`, và đặt `GEO_AI_TIMEOUT=5s` không được cắt hai việc mới (TC-CAU-38, đỏ cho tới khi sửa R-04).

Đã có sẵn, cần chạy được với hai việc mới: `mode=error`, `mode=timeout`, `delayMs`, `/test-hooks/ai/calls`. Kịch bản "lần 1" đếm theo lượt gọi của làn, không nhìn chữ tin (thiết kế 7.3).

Hai điều phải đúng để ca chạy được:
- `LegoViews.Draft` phải trả `gen`; thiếu thì web hiện nhãn cũ.
- Thiết kế mục 4 ghi nối các dòng bằng dấu cách, nhưng web (`machineLines`) tách hàng theo ký tự xuống dòng. Máy chủ cần nối bằng `\n`, nếu không câu báo chữ gõ không thành dòng cuối riêng (TC-CAU-05, 07, 13, 23).

Cần thêm, MỚI ở v1.04:

- MỚI ở v1.04 · giáo viên thử cho TC 55 đến 57: nới `860_s2e4_core.sql` tới ít nhất 57.
- MỚI ở v1.04 · điều kiện ghi rõ khi bàn giao: phiên Oxyz có bài gợi ý, 0 bài, chỉ có bài gần nhất, 0 bài khi lọc lớp (TC-CAU-18, 56); phiên không toạ độ ra 0 bài (TC-CAU-57). Trường hợp nào kho máy kiểm không dựng được thì ghi ra để ca đó Chặn đúng lý do.
- MỚI ở v1.04 · đề về muộn (TC-CAU-55, Q8): máy chủ phải nhận ra "đã có thay đổi" kể cả khi điều kiện cuối giống lúc bấm; so nội dung trước và sau là không đủ.

Cần thêm, MỚI ở v1.05:

- Tên mọi kịch bản AI giả lập, cách gọi móc (kể cả móc xem phiếu), tên kịch bản luồng cũ cho TC-CAU-29, điều kiện dữ liệu và mã bài của từng màn: lấy ở `BAN-GIAO-CAU-V1.md` khi chạy, không lấy theo tên tạm ở mục này.
- MỚI ở v1.05 · điều kiện chọn thẻ và mã bài cho phiên 2 của TC-CAU-60 (không toạ độ, có bài kho mở được thành nháp) ở mục (e); giáo viên thử tới TC 60 (đủ cho 58 đến 60).
- MỚI ở v1.05 · cần đúng để ca đạt (Dev BE đang sửa theo PO-133): `actions` không có `tao-moi` ở phiên toạ độ cả khi còn bài khớp đủ, ở nháp đang mở và màn đã lưu (TC-CAU-18); mở màn, tải lại hay `GET` phiên không làm đổi dấu thay đổi của phiên (TC-CAU-60).

Cần thêm, MỚI ở v1.06:

- MỚI ở v1.06 · AI giả lập chat phải chịu `delayMs` (30 giây) và đề xuất vẫn về sau khi bấm "Dừng" (TC-CAU-68); chưa được thì ca Chặn.
- MỚI ở v1.06 · móc xem phiếu trả thêm hành động của từng ý (TC-CAU-66); chưa có thì vế đó Chặn.
- MỚI ở v1.06 · giáo viên thử: bàn giao hiện có TC 1 đến 60. Nới tới 69, hoặc Tester nạp lại dữ liệu và dùng lại giáo viên 1 đến 9 (mỗi người tối đa 20 nháp mỗi giờ; 61 đến 64 nhiều dòng, chia nhiều giáo viên).

## 5. Câu hỏi cho PO

| # | Câu hỏi | Tạm chọn ở v1.00 | Trả lời (TẠM) |
|---|---|---|---|
| Q1 | "Phiên có chữ gõ" tính mọi tin đã gửi, kể cả tin chỉ chọn điều kiện hoặc chỉ gõ tự luận, hay chỉ tin có số liệu / yêu cầu chưa vào phiếu? | Mọi tin đã gửi (TC-CAU-03, 04, 05) | Điểm 1: tính mọi tin đã gửi, đúng như tạm chọn; bấm nút, chọn thẻ không tính |
| Q2 | Lần 1 trái hình / đáy, lần 2 hỏng khuôn hoặc lỗi gọi: báo câu sai điều kiện hay câu "Chưa tạo được đề"? Tương tự một lần từ chối cộng một lần hỏng | Chưa viết ca; tạm: câu "Chưa tạo được đề" | Điểm 2: câu riêng chỉ khi cả hai lần cùng lý do; trộn thì "Chưa tạo được đề…" (TC-CAU-25, 26) |
| Q3 | Hết giờ hoặc lỗi ở lượt soạn lại khi đã có câu lần 1: thầy cô có cần biết gì thêm ngoài lý do của câu lần 1? | Không; chỉ lý do câu lần 1 (TC-CAU-14) | Điểm 3: không thêm gì về lượt hỏng (TC-CAU-14) |
| Q4 | Máy tính lại trượt ở lần 2 thì còn cho AI giải lại không (ảnh hưởng số dòng lý do)? | Ca chỉ đòi có dòng máy tính lại, không cấm thêm dòng khác | Điểm 4: vẫn cho AI giải lại; ra khác thì thêm dòng, ra cùng thì một dòng, không giải được thì thêm "Chưa cho AI giải lại được để đối chiếu." (TC-CAU-27) |
| Q5 | Chữ ô đáp số của nháp luồng cũ (PO-129 điểm 5 đọc được hai nghĩa) | Theo cách web đang làm (TC-CAU-29) | PO-130 điểm 2: nháp cũ đạt "Đáp số:", chưa đạt hoặc chưa kiểm "Đáp số (máy chưa kiểm):"; không đổi mã |
| Q6 | Đã gõ "không tự luận" mà đang chọn câu hỏi chứng minh thì ra loại câu nào (R-06)? | Trắc nghiệm, mặc định của PO-128 điểm 1 (TC-CAU-37) | PO-132 điểm 1: thẻ không đổi loại câu, nên phần về thẻ đã hết. Đã trả lời, PO-133 điểm 2 (TẠM): gõ "chứng minh … không tự luận" ra trắc nghiệm; nói loại khác thì theo loại đó (TC-CAU-58, 59) |
| Q7 | Hết lượt chấm ở lần 1 (R-13): dừng và giữ câu lần 1 cùng lý do lệch? | Theo gợi ý sửa của Tech Lead (TC-CAU-51) | Đã trả lời, phiên điều phối chốt tạm 29/12/2026 17:46: không soạn lần 2, giữ câu lần 1 ở "Cần xem lại" kèm lý do đang có (TC-CAU-51). Đã trả lời, PO-133 điểm 3 (TẠM) xác nhận |
| Q8 | Đề về muộn: thầy cô đổi điều kiện rồi đổi lại như cũ trong lúc chờ thì gắn hay bỏ? | Chưa viết ca | Đã trả lời, phiên điều phối chốt tạm 29/12/2026 17:46: bất kỳ thay đổi nào giữa lúc bấm và lúc xong đều tính, kết quả bị bỏ kèm câu báo của PO-131 điểm 6 (TC-CAU-55). Đã trả lời, PO-133 điểm 4 (TẠM) xác nhận; thêm: mở màn, tải lại không tính là thay đổi (TC-CAU-60) |
| Q9 | "cm" đứng đầu câu trước đối tượng (ví dụ "cm BC vuông góc SA"), "kg tự luận", "hok tự luận": có phải "chứng minh" / "không" không? PO-134 chỉ nêu "chứng tỏ", "cmr" | Chưa viết dòng, không chấm | Chưa trả lời |
| Q10 | "bài khó" rồi "đừng khó quá" ra mức nào (và "bài dễ" rồi "không dễ quá")? | TC-CAU-65 chỉ đòi bỏ mức bị phủ định | Chưa trả lời |

## 6. Lượt hai chạy gì

Tổng 40 ca. Cần bản app đã sửa theo PO-131, PO-132 và PO-133, kèm `BAN-GIAO-CAU-V1.md` (ghi commit trước khi chạy).

| Nhóm | Số ca (mã TC-CAU) | Gồm |
|---|---|---|
| Lỗi ở lượt 1 | 2 | 06, 18 |
| Chặn ở lượt 1 | 5 | 19, 21, 22, 24, 29 |
| Đổi kết quả mong đợi sau v1.02 (trong 01 đến 30) | 3 | 13, 14, 23 (06, 18, 24 cũng đổi, đã đếm ở trên) |
| Chưa chạy lần nào | 30 | 31 đến 60 (58, 59, 60 mới ở v1.05) |

| Công tắc cần | Ca (TC-CAU) | Ghi chú |
|---|---|---|
| Chỉ bản `cu` | 21, 45 | |
| Cả `cu` và `cau-v1`, cùng CSDL | 19, 22, 29, 33 | 22 và 29: tạo nháp ở `cu` trước rồi mới bật `cau-v1`, không nạp lại dữ liệu ở giữa; 29 đọc ô đáp số trước và sau khi đổi |
| Chỉ `cau-v1` | 34 ca còn lại | 38 thêm `GEO_AI_TIMEOUT=5s`; 52 thêm `GEO_LEGO_CREATE_REDO_MS=200000`; xong trả cấu hình |

Thứ tự gợi ý để đỡ khởi động lại: phần `cu` (19, 21, 22, 29, 33, 45), rồi `cau-v1` (phần còn lại của các ca đó và mọi ca khác), cuối cùng 38, 52; 24 soát sau cùng. Cần bản `cu`: 6 ca (19, 21, 22, 29, 33, 45). 18 đổi ở v1.05 (đã tính trong lỗi ở lượt 1).

## 7. Lượt ba chạy gì

Tổng 37 ca của tệp này. Cần bản app đã sửa theo R-19 đến R-26 và PO-134 (ghi commit trước khi chạy). Các ca Tester đang báo lỗi ở lượt hai do phiên điều phối cộng thêm.

| Nhóm | Số ca | Mã TC-CAU |
|---|---|---|
| Ca mới | 9 | 61, 62, 63, 64, 65, 66, 67, 68, 69 |
| Ca đổi | 1 | 50 |
| Cũ, chịu mã đọc câu gõ | 14 | 03, 04, 05, 06, 07, 09, 23, 30, 31, 37, 48, 49, 58, 59 |
| Cũ, chịu mã dấu phiên | 7 | 39, 40, 41, 42, 43, 55, 60 |
| Cũ, chịu mã quyền tạo | 6 | 18, 32, 33, 34, 56, 57 |

Phải mở màn (33 ca): 03, 04, 05, 06, 07, 09, 18, 23, 30, 31, 32, 33, 34, 37, 39, 40, 42, 43, 48, 49, 50, 55, 56, 57, 58, 59, 60, 62, 63, 66, 67, 68, 69.
Chỉ API / móc xem phiếu (4 ca): 41, 61, 64, 65.
Công tắc: `cau-v1` cho tất cả; riêng 33 chạy thêm ở `cu`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.06 | 2026-12-29 | Theo PO-134, PO-115 điểm 2 và R-19 đến R-26: sửa TC-CAU-50 (hoàn tác không còn "100%"), nguồn TC-CAU-06; thêm TC-CAU-61 đến 69 và bảng câu gõ 2.1; độ phủ, 3 việc Dev cần, Q9, Q10, mục 7 Lượt ba chạy gì (K-GEOSOL255) | (QC) Tiara |
| v1.05 | 2026-12-29 | Theo PO-133: sửa TC-CAU-18 (thêm "Tạo bản khác", "Tạo bài tương tự", màn đã lưu), 56, 57; thêm 58, 59, 60; điều kiện dữ liệu ở 18, 32, 34, 35, 36, 56, 57 trỏ BAN-GIAO-CAU-V1.md; độ phủ PO-133, Q6 đến Q8 đã trả lời, lượt hai 40 ca (K-GEOSOL249) | (QC) Tiara |
| v1.04 | 2026-12-29 | Theo PO-132 và Q7, Q8: sửa TC-CAU-06, 18, 24, 33, 34, 37, 51; thêm 55, 56, 57; độ phủ PO-132, mục 6 Lượt hai chạy gì, 3 việc Dev cần MỚI, trả lời Q7, Q8 (K-GEOSOL246) | (QC) Tiara |
| v1.03 | 2026-12-29 | Theo PO-131 và bản soát mã phần 2: thêm TC-CAU-39 đến 54; sửa 13, 14, 23, 24; thêm giới hạn và cách tạo đề về muộn (1.1), độ phủ PO-131 và R-11 đến R-14, mục 3.3 Để Dev kiểm, 4 kịch bản và dữ liệu MỚI, Q7, Q8 (K-GEOSOL241) | (QC) Tiara |
| v1.02 | 2026-12-29 | Theo PO-130 và bản soát mã: thêm TC-CAU-31 đến 38; sửa 18, 24, 29; thêm mục 1.1 giới hạn, độ phủ PO-130 và R-01 đến R-10, kịch bản 28, móc xem phiếu và dữ liệu kho MỚI, Q5, Q6 (K-GEOSOL238) | (QC) Tiara |
| v1.01 | 2026-12-29 | Theo PO-129: thêm TC-CAU-25 đến 30; sửa 07, 08, 12, 14, 19 (tin gõ khi chỉnh nháp, giải lại câu được giữ, lượt soạn lại lỗi, chữ chờ luồng cũ); ghi nguồn PO-129 ở 03, 04, 05; thêm độ phủ PO-129, 8 kịch bản MỚI (20 đến 27), câu trả lời cạnh 4 câu hỏi PO (K-GEOSOL236) | (QC) Tiara |
| v1.00 | 2026-12-29 | Bản đầu: 24 ca, độ phủ PO-128, 19 kịch bản AI giả lập, 4 câu hỏi PO (K-GEOSOL228) | (QC) Tiara |
