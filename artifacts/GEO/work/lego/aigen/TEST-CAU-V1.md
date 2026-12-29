# Ca kiểm luồng "Tạo mới với AI" bản mới (`cau-v1`) · K-GEOSOL228
Phiên bản: v1.00 · 2026-12-29 15:27 · (QC) Tiara

Nguồn hành vi và chữ: `SOL-PROVENANCE-PO.md` v1.21, PO-128 (cao nhất). Nguồn kỹ thuật: `DESIGN-CHANG-2.md` v1.00 (chữ khác PO-128 thì PO-128 thắng). Web: commit `d0061127`.
Trạng thái: chưa chạy ca nào; chờ Dev BE nối luồng và QC lead duyệt.

## 1. Phạm vi và điều kiện chạy

- Phạm vi: nút "Tạo mới với AI" của màn Lego (giáo viên), qua API và qua màn. Không kiểm chặng 3 (sửa từng phần), không đo chất lượng lệnh, không gọi AI thật.
- Máy chủ chạy ở máy dev, AI giả lập (mặc định; không đặt khoá AI), công tắc `GEO_LEGO_CREATE_FLOW=cau-v1` (`geo.lego.create-flow`), đổi công tắc thì khởi động lại. Kiểm commit đang chạy trước khi bắt đầu.
- Tài khoản: giáo viên thử của S2-E4, mỗi ca một giáo viên riêng (`teacherLib`, tổ chức `ORG_LIB`), khai ở `app/e2e/tests/s2e4/s2e4.ts`, dữ liệu `app/db/seed/e2e/860_s2e4_core.sql`; đăng nhập bằng `tokenFor` / `signIn` cùng thư mục. Tệp này không ghi mật khẩu hay token.
- API: `POST /api/v1/teacher/lego/sessions` · `…/{id}/messages` (chữ gõ) · `PUT …/{id}/layers` (chọn trên thẻ) · `POST …/{id}/create` · `GET …/{id}`. Màn: `/gv/soan-de` (mở lại phiên: `?p=<id>`).
- AI giả lập: đặt kịch bản bằng `POST /test-hooks/ai` (`userId`, `scenario`), xoá bằng `POST /test-hooks/ai/reset` sau mỗi ca. Đếm lượt soạn / chấm bằng `GET /test-hooks/ai/calls?userId=` (cột `prompt_version`).
- **Phiên không gõ** = chỉ chọn trên thẻ, chưa gửi tin nào. **Phiên có gõ** = đã gửi ít nhất một tin ở ô trao đổi.
- **Điều kiện chuẩn (ĐKC):** phiên không gõ, chọn hình chóp, đáy tam giác cân, cạnh bên vuông góc đáy.
- Mọi ca tạo được nháp đều đọc trong phản hồi: `draft.gen` có mặt, `draft.machine`, `draft.machineNote`; trên màn đọc nhãn (`s2e4-lego-machine`) và các dòng dưới nhãn (`s2e4-lego-machine-note`).

## 2. Bảng ca kiểm

| Mã | Tên | Mức | Tiền điều kiện (AI giả lập trả) | Bước | Kết quả mong đợi | Kiểm bằng | Nguồn |
|---|---|---|---|---|---|---|---|
| TC-CAU-01 | Không nói loại câu ra trắc nghiệm, nhãn đạt có máy tính lại | Cao | ĐKC. Mặc định: câu TN hợp lệ, có phép máy tính lại đúng, chấm khớp | Bấm Tạo mới với AI | Đề có đúng 4 phương án A đến D; đáp án là một chữ. `machine=ok`. Nhãn xanh "Đáp số: đã kiểm bằng máy". Dưới nhãn đúng một dòng "Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy." Không có câu báo chữ gõ. 1 lượt soạn, 1 lượt chấm | cả hai | PO-128 điểm 1, 4 |
| TC-CAU-02 | Nhãn đạt, không có phép tính để máy tính lại | Cao | ĐKC. `cau:khong-may` (kiem_may rỗng), chấm khớp | Tạo | `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy"; dòng "AI giải lại độc lập ra cùng đáp án. Câu này máy không tính lại được, thầy cô nên xem kỹ." Không có dòng nói máy tính lại đúng | cả hai | PO-128 điểm 4 |
| TC-CAU-03 | Đúng / sai ra bốn mệnh đề, dòng riêng của câu đúng / sai | Cao | Phiên có gõ câu xin câu đúng sai về chóp đáy tam giác cân. Mặc định DS có phép máy tính lại | Gửi tin, bấm Tạo | Đề có 4 ý a) b) c) d); đáp án dạng Đ / S cho đủ 4 ý. `machine=ok`. Dòng "AI giải lại độc lập ra cùng đáp án. Máy chỉ tính lại được số liệu, chưa kiểm từng mệnh đề." Dòng cuối là câu báo chữ gõ (như TC-CAU-07). Không có dòng nói máy tính lại đúng đáp số | cả hai | PO-128 điểm 4, 2; thiết kế 3.2 |
| TC-CAU-04 | Trả lời ngắn ra đáp số dạng số | Cao | Phiên có gõ câu xin trả lời ngắn. Mặc định TLN, chấm khớp | Gửi tin, bấm Tạo | Đề không có phương án A đến D, không chia ý; `answer` là một số. Nhãn đạt, một trong hai dòng đạt của TC-CAU-01 / 02, dòng cuối là câu báo chữ gõ | cả hai | PO-128 điểm 1, 2 |
| TC-CAU-05 | Gõ tự luận ra tự luận, luôn cần xem lại | Cao | Phiên có gõ "tự luận" (kèm ĐKC). Mặc định TL hợp lệ, chấm khớp hết | Gửi tin, bấm Tạo | Đề tự luận, không có phương án. `machine=review`, nhãn vàng "Cần xem lại"; dưới nhãn có "Câu tự luận: máy chưa kiểm được phần lập luận." và dòng cuối là câu báo chữ gõ. Các dòng không lặp lại chữ Cần xem lại ở đầu | cả hai | PO-128 điểm 1, 4 |
| TC-CAU-06 | Chọn câu hỏi chứng minh (không gõ) ra tự luận | Cao | ĐKC, chọn thêm câu hỏi chứng minh trên thẻ. Mặc định TL | Bấm Tạo | Ra tự luận, `machine=review`; dòng "Câu tự luận: máy chưa kiểm được phần lập luận." Không có câu báo chữ gõ | cả hai | PO-128 điểm 1; thiết kế 3.2 |
| TC-CAU-07 | Số liệu gõ tay chưa được dùng, báo ở hai nơi | Cao | Phiên có gõ "SA = a√3/2" (kèm ĐKC). Mặc định TN | Gửi tin, bấm Tạo; xem ô trao đổi và dưới nhãn | Ô trao đổi có tin mới, và dòng CUỐI dưới nhãn, cùng nguyên văn "Đề được soạn theo các điều kiện đã chọn. Số liệu hoặc yêu cầu riêng thầy cô gõ có thể chưa được dùng; thầy cô xem lại đề, cần thì bấm \"Chỉnh đề\" để sửa." Nút Chỉnh đề có và bấm được. Câu cũ của bản thiết kế (mục 3.5) không xuất hiện | cả hai | PO-128 điểm 2 |
| TC-CAU-08 | Máy tính lại không khớp | Cao | ĐKC. `cau:sai-may` (cả hai lần toạ độ sai, chấm khớp) | Tạo | Vẫn có nháp; `machine=review`, nhãn "Cần xem lại"; dòng "Máy tính lại không khớp đáp số." Không lộ số máy tính được. 2 lượt soạn | cả hai | PO-128 điểm 4; thiết kế 2.1, 5.5 |
| TC-CAU-09 | AI giải lại ra đáp án khác (câu một ý và nhiều ý) | Cao | (1) ĐKC, `cau:lech` (luôn lệch). (2) phiên gõ xin câu đúng sai, `cau:lech-b` (chỉ ý b lệch, cả hai lần) | Tạo ở từng phiên | (1) "Cần xem lại", dòng "AI giải lại ra đáp án khác." (2) dòng "AI giải lại ra đáp án khác ở ý b." và dòng cuối là câu báo chữ gõ. Mỗi phiên 2 soạn, 2 chấm, nháp vẫn có | cả hai | PO-128 điểm 4; thiết kế 2.1 |
| TC-CAU-10 | Bốn cờ của lượt giải lại | Vừa | ĐKC, mỗi phiên một kịch bản: `cau:co-thieu`, `cau:co-mau-thuan`, `cau:co-nhieu`, `cau:co-lam-tron` (cả hai lần) | Tạo ở 4 phiên | Cả bốn "Cần xem lại", lần lượt đúng dòng: "AI giải lại thấy đề có thể thiếu dữ kiện." / "AI giải lại thấy các dữ kiện của đề mâu thuẫn nhau." / "AI giải lại thấy có thể có nhiều đáp án đúng." / "AI giải lại thấy đáp án có thể đổi theo cách làm tròn." Không hiện mã cờ | cả hai | PO-128 điểm 4 |
| TC-CAU-11 | Không cho AI giải lại được | Cao | ĐKC. `cau:cham-loi` (lượt chấm lỗi cả hai lần gọi) | Tạo | Vẫn có nháp, "Cần xem lại", dòng "Chưa cho AI giải lại được để đối chiếu." 1 lượt soạn, 2 lượt chấm. Không báo lỗi đỏ | cả hai | PO-128 điểm 4; thiết kế 2.1, 6.3 |
| TC-CAU-12 | Đề gần giống bài trong kho | Cao | ĐKC. `cau:trung` (đề trùng một bài kho biết mã, cả hai lần) | Tạo | "Cần xem lại", dòng "Đề gần giống bài <mã bài> đã có trong kho." với `<mã bài>` thay bằng đúng mã bài đã cấy. 2 lượt soạn | cả hai | PO-128 điểm 4; thiết kế 5.4 |
| TC-CAU-13 | Điều AI chưa chắc và nhiều lý do nối nhau | Vừa | ĐKC. `cau:chua-chac` (kiem_may sai cả hai lần và chua_chac có 4 mục) | Tạo | "Cần xem lại"; có "Máy tính lại không khớp đáp số." và "AI còn chưa chắc: …" (phần sau dấu hai chấm là nội dung mục, tối đa 3 mục, mục thứ 4 không hiện). Mỗi lý do đọc được tách bạch thành hàng riêng, không dính chữ | cả hai | PO-128 điểm 4; thiết kế 4 |
| TC-CAU-14 | Soạn lại một lần rồi đạt, và lần hai hỏng thì giữ câu lần một | Cao | ĐKC, mỗi phiên một kịch bản: `cau:hong-khuon-1`, `cau:lech-1`, `cau:sai-day-1`, `cau:tu-choi-1`, `cau:sai-may-roi-hong` | Tạo ở 5 phiên | Bốn phiên đầu: `machine=ok`, nhãn "Đáp số: đã kiểm bằng máy", không còn vết lần hỏng, đúng 2 lượt soạn. Phiên thứ năm: nháp lấy câu lần 1, "Cần xem lại", dòng "Máy tính lại không khớp đáp số." Mỗi lượt bấm không quá 2 lượt soạn, 2 lượt chấm; chỉ sinh một nháp | API | thiết kế 2.1; PO-128 điểm 4 |
| TC-CAU-15 | AI hỏng hai lần, lỗi gọi hoặc hết giờ | Cao | ĐKC, ba phiên: `cau:hong-khuon`, `mode=error`, `mode=timeout` | Ghi lại điều kiện trên thẻ, bấm Tạo | Câu báo "Chưa tạo được đề. Các điều kiện đã chọn vẫn còn, thầy cô bấm tạo lại." HTTP 503 hoặc 504; không có nháp mới; điều kiện trên thẻ y như trước; bỏ kịch bản rồi bấm lại thì tạo được | cả hai | PO-128 chữ đã chốt; thiết kế 2.1, 6.3 |
| TC-CAU-16 | AI từ chối hai lần | Cao | ĐKC. `cau:tu-choi` | Bấm Tạo | Câu báo "AI không soạn được đề với yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại." Không tạo nháp; điều kiện còn nguyên; 2 lượt soạn, 0 lượt chấm | cả hai | PO-128 chữ đã chốt |
| TC-CAU-17 | Sai hình hoặc đáy đã chọn hai lần | Cao | ĐKC. `cau:sai-day` | Bấm Tạo | Câu báo bắt đầu bằng "AI đã ra đề hai lần vẫn sai điều kiện (…)" với phần trong ngoặc là điều kiện bị sai, bằng tiếng Việt. Không tạo nháp; điều kiện còn nguyên | cả hai | PO-128 chữ đã chốt; thiết kế 2.1 |
| TC-CAU-18 | Bài toạ độ Oxyz vẫn chặn | Cao | Phiên chọn mảng Oxyz (M.OXYZ) | Xem màn; gọi `POST …/create` thẳng | Màn không mời tạo mới cho bài toạ độ; API trả 409 với câu chặn đang dùng ở `LegoSessionService.create` (giữ nguyên chữ cũ); không có lượt gọi AI, không có nháp | cả hai | PO-128 điểm 3 |
| TC-CAU-19 | Chữ chờ | Vừa | ĐKC, `delayMs=5000` | Bấm Tạo, chụp màn lúc đang chờ | Hiện "AI đang soạn và kiểm đề, thường khoảng nửa phút, có khi lâu hơn…"; nút đang khoá, bấm lại không sinh lượt thứ hai; xong thì chữ chờ mất | màn | PO-128 chữ đã chốt |
| TC-CAU-20 | Nhãn đạt vẫn giữ băng và dấu AI | Cao | Nháp đạt của TC-CAU-01 | Xem khối lời giải và đầu bản nháp; tải lại trang | Băng "Lời giải của AI — cần thầy cô kiểm lại" và dấu "AI soạn 100%" còn nguyên bên cạnh nhãn "Đáp số: đã kiểm bằng máy"; `aiComposed=true`, `solutionOrigin=ai`; sau tải lại nhãn và các dòng y như cũ | cả hai | PO-128 chữ đã chốt; PO-111, PO-121 |
| TC-CAU-21 | Công tắc `cu` về luồng cũ | Cao | Khởi động lại với `GEO_LEGO_CREATE_FLOW=cu`; ĐKC, AI giả lập luồng cũ | Bấm Tạo | Ra đề tự luận như trước; `draft` không có `gen`; không có lượt `soan_cau`, `cham_cau`; nhãn là "Đáp số: đã kiểm chứng", "Cần xem lại" hoặc "Máy chưa kiểm" như cũ, không bao giờ là nhãn đã kiểm bằng máy; không có câu báo chữ gõ | cả hai | PO-128 điểm 1, chữ đã chốt; thiết kế 10.1 |
| TC-CAU-22 | Nháp cũ vẫn hiện như cũ sau khi bật luồng mới | Cao | Tạo nháp A ở TC-CAU-21 (công tắc `cu`), ghi nhãn và dòng dưới nhãn; khởi động lại với `cau-v1` | Mở lại phiên của A; mở thêm một nháp "Dùng bài này" từ kho | Nhãn, dòng dưới nhãn, băng của A y như đã ghi ("Đáp số: đã kiểm chứng" khi đạt, không có dòng dưới nhãn đạt); nháp từ kho không mang nhãn đã kiểm bằng máy | cả hai | PO-128 chữ đã chốt; thiết kế 4 |
| TC-CAU-23 | Màn hẹp 390 px đọc được các dòng dưới nhãn | Vừa | Cỡ 390×844. Phiên gõ "tự luận", `cau:chua-chac` (nhiều lý do + câu báo chữ gõ) | Tạo; cuộn tới nhãn, không mở ô trao đổi | Đọc đủ mọi dòng dưới nhãn, gồm câu báo chữ gõ ở cuối, không bị cắt, không chồng nút, không cuộn ngang | màn | PO-128 điểm 2 |
| TC-CAU-24 | Không lọt chữ kỹ thuật, mã lỗi, tiếng Anh | Vừa | Gom ảnh và phản hồi của TC-CAU-01 đến 19 | Soát mọi chữ thầy cô thấy (nhãn, dòng, tin trao đổi, câu báo, đề, lời giải) | Không có tên kịch bản, tên trường (`kiem_may`, `gen`), mã nhãn (ví dụ `A.MENH-DE`), mã cờ, mã lỗi HTTP, tên model, vết ngăn xếp hay câu tiếng Anh. Công thức hiện đúng, không trơ lệnh LaTeX | màn | PO-128 điểm 4 |

## 3. Độ phủ

### 3.1 PO-128

| Điểm / chữ | Ca |
|---|---|
| Điểm 1: mặc định trắc nghiệm; gõ tự luận / chọn chứng minh | 01, 05, 06, 21 |
| Điểm 2: chữ gõ, câu báo hai nơi | 07 (và 03, 04, 05, 09, 23) |
| Điểm 3: Oxyz giữ chặn | 18 |
| Điểm 4: nhãn đạt và ba dòng đạt | 01, 02, 03 |
| Điểm 4: các dòng cần xem lại | 05, 08, 09, 10, 11, 12, 13 |
| Băng và dấu AI | 20 |
| Chữ chờ | 19 |
| Ba câu báo không ra đề | 15, 16, 17 |
| Nháp khác giữ nhãn cũ | 21, 22 |

### 3.2 Bảng "Sau lần soạn thứ hai" (thiết kế 2.1)

| Tình huống | Ca |
|---|---|
| Vẫn không có câu đúng khuôn | 15, 16 |
| Vẫn trái hình / đáy | 17 |
| Đúng khuôn, trượt cổng 2, 3, 4 | 08, 09, 10, 12 |
| Lần 1 đúng khuôn, lần 2 hỏng | 14 (phiên thứ năm) |
| Lượt chấm lỗi API | 11 |

Không viết ca, và lý do:
- Trần 150 giây và ngưỡng còn dưới 45 giây thì không soạn lại: cần điều khiển đồng hồ, khó làm đúng từ ngoài; để Dev kiểm ở ca đơn vị / tích hợp.
- Chốt đề, sửa rồi hoàn tác: đã có ở thiết kế 7.3, không đổi chữ nào của PO-128.
- Số đo chất lượng câu, AI thật, thử khói: ngoài phạm vi thẻ.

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

Đã có sẵn, cần chạy được với hai việc mới: `mode=error`, `mode=timeout`, `delayMs`, `/test-hooks/ai/calls`. Kịch bản "lần 1" đếm theo lượt gọi của làn, không nhìn chữ tin (thiết kế 7.3).

Hai điều phải đúng để ca chạy được:
- `LegoViews.Draft` phải trả `gen`; thiếu thì web hiện nhãn cũ.
- Thiết kế mục 4 ghi nối các dòng bằng dấu cách, nhưng web (`machineLines`) tách hàng theo ký tự xuống dòng. Máy chủ cần nối bằng `\n`, nếu không câu báo chữ gõ không thành dòng cuối riêng (TC-CAU-05, 07, 13, 23).

## 5. Câu hỏi cho PO

| # | Câu hỏi | Tạm chọn trong bộ ca |
|---|---|---|
| Q1 | "Phiên có chữ gõ" tính mọi tin đã gửi, kể cả tin chỉ chọn điều kiện hoặc chỉ gõ tự luận, hay chỉ tin có số liệu / yêu cầu chưa vào phiếu? | Mọi tin đã gửi (TC-CAU-03, 04, 05) |
| Q2 | Lần 1 trái hình / đáy, lần 2 hỏng khuôn hoặc lỗi gọi: báo câu sai điều kiện hay câu "Chưa tạo được đề"? Tương tự một lần từ chối cộng một lần hỏng | Chưa viết ca; tạm: câu "Chưa tạo được đề" |
| Q3 | Hết giờ hoặc lỗi ở lượt soạn lại khi đã có câu lần 1: thầy cô có cần biết gì thêm ngoài lý do của câu lần 1? | Không; chỉ lý do câu lần 1 (TC-CAU-14) |
| Q4 | Máy tính lại trượt ở lần 2 thì còn cho AI giải lại không (ảnh hưởng số dòng lý do)? | Ca chỉ đòi có dòng máy tính lại, không cấm thêm dòng khác |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu: 24 ca, độ phủ PO-128, 19 kịch bản AI giả lập, 4 câu hỏi PO (K-GEOSOL228) | (QC) Tiara |
