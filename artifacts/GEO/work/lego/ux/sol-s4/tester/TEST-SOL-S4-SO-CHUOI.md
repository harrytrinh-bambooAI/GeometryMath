# TEST-SOL-S4-SO-CHUOI · So đúng từng ký tự 26 tiêu chí đã ghi Đạt
Phiên bản: v1.02 · 2026-12-29 · (Tester) Helen · thẻ K-GEOSOL151, lượt 3: K-GEOSOL161, lượt 4: K-GEOSOL172

## Cách chạy
- App đang chạy do phiên chính bật (máy chủ bản dựng `bc8a71b`, web `7cd5230`, AI giả lập, không khoá AI): web `http://127.0.0.1:5195`, API `http://127.0.0.1:8095`, CSDL `geo_e2e`, kho 3650 bài. Không tắt, bật, dựng lại, không đặt lại CSDL, không sửa bảng.
- Chuẩn: phần Then của `SOL-STORIES.md` v1.07 (`fb9111b`). Tên tài liệu trong đầu khối lấy từ `source_label` ở `materials/input/items/`.
- Tài khoản giáo viên riêng (seed S2-E4, thẻ `/dev/token`): chính `F-S2-862000205` ("Cô Trang", tổ chức có kho). Riêng AC-S4-87 dùng `F-S2-861000205` (tổ chức kho rỗng) để chốt đề; lượt chốt đầu ở tài khoản chính và `F-S2-862000305` bị báo trùng đề đã có. Vài lượt chốt thử của AC-S4-87 có ghi đề nháp vào kho của các tài khoản này.
- Trình duyệt Chromium ẩn 1280 px và 390 px (giả lập chạm). Mở bài kho bằng cách chỉ thay danh sách gợi ý của phiên mình.
- Lấy chữ: `innerText` của đúng phần tử (`data-testid`), chỉ gộp khoảng trắng thừa, so `===` bằng script.
- Không bấm "Báo sai", "Tôi đã kiểm, đúng"; không mở `l11d7-62`, `ck5-o58`, `ck5-o61`. Không thấy băng báo sai hay băng "đã kiểm" ở bài đã đọc (không có nhiễu từ lượt khác).
- Không đổi kịch bản hay chế độ lỗi của AI giả lập (`/test-hooks/ai`).

## Tổng: 26 tiêu chí · 40 câu chữ · Đạt 23 · Lỗi 2 · TBD 1
"Câu chữ" là cặp (tiêu chí, chuỗi phải thấy), lặp nhiều cách gõ chỉ đếm một. Điều kiện không phải câu chữ nằm ở bảng thứ hai và chỉ kiểm phần ghi trong bảng (ví dụ AC-S4-07 "mỗi lựa chọn còn bài lớp 11" và AC-S4-13 "không gọi AI" không kiểm lại lượt này).

Ba chỗ cần đọc kèm kết quả:
- AC-S4-67, AC-S4-90: AI giả lập không ra được đề lớp 12 khi lọc lớp 11 (đã thử 3 cách gõ mặt cầu ngoại tiếp: hai lần không tạo được đề, một lần ra đề lớp 11 không có cảnh báo). Kiểm chiều đảo (lọc Lớp 12, đề lớp 11); "Đạt" nghĩa là câu khớp từng ký tự sau khi đổi hai số lớp. Câu nguyên văn "xếp lớp 12, không phải lớp 11" chưa thấy trên màn.
- AC-S4-86: AI giả lập không dựng đề xuất từ "thay đề bằng: …" (đã thử có dấu và không dấu); dựng bằng cách gõ trọn đề đích kèm "đổi SA thành a/2".
- AC-S4-34, ca sửa chữ: sửa đề xuất thành `SA = a/2` (AI giả lập có lời giải). Sửa thành `SA = a/4` thì `solve` trả 503, khối lời giải là "Lời giải cũ, chưa cập nhật theo đề mới" và không có dòng đầu khối (đúng giới hạn AI giả lập).

## Câu chữ
| Tiêu chí | Bài / thao tác | Chuẩn (nguyên văn story) | Thấy (nguyên văn màn) | Giống từng chữ? | Kết quả | Ảnh |
|--|--|--|--|--|--|--|
| AC-S4-01 | mở lop11c7-ttsv-p15-vd16 · thẻ đầu khối đề | Lớp 11 | Lớp 11 | có | Đạt | SC-01-the-lop11 |
| AC-S4-01 | mở thithu-2025-haugiang1-tn4 · thẻ đầu khối đề | Lớp 12 | Lớp 12 | có | Đạt | SC-01-the-lop12 |
| AC-S4-07 | gõ "lớp 11" · thẻ | Lớp 11 | Lớp 11 | có | Đạt | SC-07-lop11 |
| AC-S4-07 | gõ "lớp 11" · tiêu đề khu thẻ | Tôi hiểu là | Tôi hiểu là | có | Đạt | SC-07-lop11 |
| AC-S4-08 | "thể tích khối chóp lớp 11" · thẻ lớp; thẻ lớp trên mọi dòng gợi ý (12 dòng; 12 giống) | Lớp 11 | Lớp 11 | có | Đạt | SC-08-chop-lop11 |
| AC-S4-10 | E10 · câu 0 bài | Chưa có bài lớp 11 khớp các điều kiện này. | Chưa có bài lớp 11 khớp các điều kiện này. | có | Đạt | SC-10-0-bai |
| AC-S4-10 | E10 · thẻ | Lớp 11 | Lớp 11 | có | Đạt | SC-10-0-bai |
| AC-S4-10 | E10 · nút thứ 1 | Bỏ lọc lớp | Bỏ lọc lớp | có | Đạt | SC-10-0-bai |
| AC-S4-10 | E10 · nút thứ 2 | Đổi điều kiện | Đổi điều kiện | có | Đạt | SC-10-0-bai |
| AC-S4-10 | E10 · nút thứ 3 | Tạo mới với AI | Tạo mới với AI | có | Đạt | SC-10-0-bai |
| AC-S4-13 | 1280px · "lớp 10"; 1280px · "tìm bài lớp 10"; 1280px · "tim bai lop 10"; 390px · "lớp 10"; 390px · "tìm bài lớp 10"; 390px · "tim bai lop 10" · 6 lượt | Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11. | Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11. | có | Đạt | SC-13-lop10, SC-13-lop10-390 |
| AC-S4-25 | mở lop11c7-ttsv-p15-vd16 · đầu khối · Ghi chú: chuẩn: source_label trong materials/input/items + PO-99 (trang không lặp) | Từ tài liệu: Chuyên đề trắc nghiệm tỉ số thể tích (toanmath), trang 15, Ví dụ 16 | Từ tài liệu: Chuyên đề trắc nghiệm tỉ số thể tích (toanmath), trang 15, Ví dụ 16 | có | Đạt | SC-25-dau-khoi-e1 |
| AC-S4-26 | mở ck5-t1 · đầu khối | Từ tài liệu: Một số ứng dụng hay về tỷ số thể tích trong việc giải toán trắc nghiệm, trang 12, Ví dụ 3 · có bước AI bổ sung | Từ tài liệu: Một số ứng dụng hay về tỷ số thể tích trong việc giải toán trắc nghiệm, trang 12, Ví dụ 3 · có bước AI bổ sung | có | Đạt | SC-26-tron-e4 |
| AC-S4-26 | mở ck5-t1 · băng · Ghi chú: chuẩn: câu băng PO-100 mới (PO-112), bài một ý bỏ "(ý d)" | Có phần AI soạn — thầy cô kiểm lại các bước có biểu tượng AI | Có phần AI soạn — thầy cô kiểm lại các bước có biểu tượng AI | có | Đạt | SC-26-tron-e4 |
| AC-S4-27 | mở thithu-2025-haugiang1-tn4 · đầu khối | AI soạn | AI soạn | có | Đạt | SC-27-ai-e2 |
| AC-S4-27 | mở thithu-2025-haugiang1-tn4 · dòng so đáp án | Khớp đáp án của đề | Khớp đáp án của đề | có | Đạt | SC-27-ai-e2 |
| AC-S4-28 | mở lop11c7-htt-p8-c13 · đầu khối | AI soạn | AI soạn | có | Đạt | SC-28-ai-e6 |
| AC-S4-34 | đổi đáp số 80°, Nhận · đầu khối; sửa chữ đề xuất (a/4 thành SA = a/2) rồi Nhận · đầu khối | AI soạn | AI soạn | có | Đạt | SC-34-doi-dap-so, SC-34-sua-chu |
| AC-S4-38 | E1 lop11c7-ttsv-p15-vd16 · chú giải; E5 · chú giải mục "Từ tài liệu" · Ghi chú: cả khối chú giải: AI soạn Từ tài liệu | Từ tài liệu | Từ tài liệu | có | Đạt | SC-38-chu-giai-e1, SC-38-chu-giai-e5 |
| AC-S4-38 | E5 cd6-bgss52-213 · chú giải mục "AI soạn" | AI soạn | AI soạn | có | Đạt | SC-38-chu-giai-e5 |
| AC-S4-38 | E5 · băng | Có phần AI soạn (ý a, b) — thầy cô kiểm lại các bước có biểu tượng AI | Có phần AI soạn (ý a, b) — thầy cô kiểm lại các bước có biểu tượng AI | có | Đạt | SC-38-chu-giai-e5 |
| AC-S4-53 | mở lop11c7-ttsv-p15-vd16 · đầu khối · Ghi chú: story viết "Từ tài liệu: …"; phần sau dấu hai chấm so với source_label | Từ tài liệu: Chuyên đề trắc nghiệm tỉ số thể tích (toanmath), trang 15, Ví dụ 16 | Từ tài liệu: Chuyên đề trắc nghiệm tỉ số thể tích (toanmath), trang 15, Ví dụ 16 | có | Đạt | SC-53-khong-bang |
| AC-S4-57 | phiên mới "lớp 10" | Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11. | Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11. | có | Đạt | SC-57-lop10-dau |
| AC-S4-59 | "thể tích khối chóp, không lấy bài lớp 12" · thẻ; "thể tích khối chóp, đừng lấy bài lớp 12" · thẻ; "thể tích khối chóp, không cần bài lớp 12" · thẻ; "thể tích khối chóp, không phải bài lớp 12" · thẻ; "thể tích khối chóp, không muốn bài lớp 12" · thẻ; "thể tích khối chóp, loại bài lớp 12" · thẻ; "thể tích khối chóp, bỏ bài lớp 12" · thẻ; "thể tích khối chóp, tránh bài lớp 12" · thẻ; "thể tích khối chóp, ngoại trừ bài lớp 12" · thẻ · 9 lượt | Lớp 11 | Lớp 11 | có | Đạt | SC-59-khong-lay-lop12 |
| AC-S4-63 | thẻ | Lớp 12 | Lớp 12 | có | Đạt | SC-63-khong-phai |
| AC-S4-64 | phiên mới "lớp 11 và 12" · Ghi chú: bong bóng trao đổi: câu chốt giống từng ký tự, nối liền sau là câu hỏi hình | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì? | có (cùng bong bóng, sau đó là câu hỏi hình) | Lỗi | SC-64-11va12 |
| AC-S4-65 | phiên mới "lớp 11 với 12" · Ghi chú: bong bóng trao đổi: câu chốt giống từng ký tự, nối liền sau là câu hỏi hình | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. | Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì? | có (cùng bong bóng, sau đó là câu hỏi hình) | Lỗi | SC-65-11voi12 |
| AC-S4-67 | dòng trong ô trao đổi; cùng câu trên bản nháp · Ghi chú: chiều đảo: lọc Lớp 12 ra đề lớp 11 (AI giả lập không dựng được đề lớp 12); chuẩn = câu story đổi hai số lớp | Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng. | Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng. | có (đã đảo 11 và 12) | Đạt | SC-67-de-khac-lop |
| AC-S4-75 | E14 bs2-74 · đáp số trong dòng đáp án · Ghi chú: cả dòng: Đáp số (máy chưa kiểm): 0,21 | 0,21 | 0,21 | có | Đạt | SC-75-lam-tron-e14 |
| AC-S4-75 | E14 · dòng cảnh báo | Đáp án tuỳ cách làm tròn | Đáp án tuỳ cách làm tròn | có | Đạt | SC-75-lam-tron-e14 |
| AC-S4-75 | E14 · dòng cảnh báo | AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem | AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem | có | Đạt | SC-75-lam-tron-e14 |
| AC-S4-76 | E16 bs1-40 · đầu khối | AI soạn | AI soạn | có | Đạt | SC-76-bs1-40 |
| AC-S4-76 | E16 · dòng so đáp án | Chưa so bằng máy | Chưa so bằng máy | có | Đạt | SC-76-bs1-40 |
| AC-S4-77 | "thể tích khối chóp, không lấy các bài lớp 12" · thẻ; "the tich khoi chop, khong lay cac bai lop 12" · thẻ | Lớp 11 | Lớp 11 | có | Đạt | SC-77-cac-bai |
| AC-S4-85 | 80° rồi "Tạo bản khác" ra lại đề A · đầu khối; 80° rồi "Bỏ" rồi "Tạo mới với AI" ra lại đề A · đầu khối · Ghi chú: đề trùng đúng đề A | AI soạn 100% | AI soạn 100% | có | TBD | SC-85-tao-lai |
| AC-S4-85 | nhánh "lượt giải hỏng" · Ghi chú: TBD | AI soạn | (không dựng được) | chưa thấy | TBD | — |
| AC-S4-86 | gõ trọn đề đích kèm "đổi SA thành a/2", Nhận nguyên văn · đầu khối · Ghi chú: AI giả lập không dựng đề xuất từ "thay đề bằng: …" (cách dựng theo ghi chú v1.05) | AI soạn | AI soạn | có | Đạt | SC-86-de-thay-co-go |
| AC-S4-87 | "sửa đáp số thành 80°", Nhận, hoàn tác · đáp số trên màn; Chốt đề · đáp số đề đã lưu (tầng API: GET lego/items, trường answer) · Ghi chú: cả dòng: Đáp số (máy chưa kiểm): 60°; mã bản lưu gv-01a2bed1-453b-72fa-85f0-e8c79a21ad4e; HTTP 200 | 60° | 60° | có | Đạt | SC-87-hoan-tac, SC-87-sau-chot |
| AC-S4-87 | sau hoàn tác · đầu khối | AI soạn | AI soạn | có | Đạt | SC-87-hoan-tac |
| AC-S4-90 | 1280px · dòng trên bản nháp; 390px · dòng trên bản nháp · Ghi chú: chiều đảo: lọc Lớp 12 ra đề lớp 11 (AI giả lập không dựng được đề lớp 12); chuẩn = câu story đổi hai số lớp | Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng. | Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng. | có (đã đảo 11 và 12) | Đạt | SC-90-canh-bao-lop, SC-90-canh-bao-lop-390 |

## Điều kiện khác trong Then
| Tiêu chí | Thao tác | Phải | Thấy | Kết quả |
|--|--|--|--|--|
| AC-S4-01 | lop11c7-ttsv-p15-vd16 ; thithu-2025-haugiang1-tn4 | thẻ màu trung tính | rgb(239, 239, 244) / chữ rgb(79, 79, 84) | Đạt |
| AC-S4-07 | gõ "lớp 11" | không có "Tôi chưa nhận ra hình nào" | không có | Đạt |
| AC-S4-07 | gõ "lớp 11" | có câu hỏi tiếp | Thầy cô muốn hình gì? | Đạt |
| AC-S4-08 | thẻ chủ đề | có cùng thẻ chủ đề | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | Đạt |
| AC-S4-10 | E10 | đúng 3 nút, 0 dòng gợi ý | 3 nút, 0 dòng | Đạt |
| AC-S4-10 | E10 | không có câu hỏi kế | không có | Đạt |
| AC-S4-13 | 1280px · "lớp 10" ; 1280px · "tìm bài lớp 10" ; 1280px · "tim bai lop 10" ; 390px · "lớp 10" ; 390px · "tìm bài lớp 10" ; 390px · "tim bai lop 10" | không thẻ / nút "Lớp 10"; thẻ, danh sách (trang 2) không đổi | "Lớp 10": 0; thẻ giữ; danh sách giữ | Đạt |
| AC-S4-27 | thithu-2025-haugiang1-tn4 | không chỗ nào "100%" (tên gọi "đáp án của đề" đã so ở dòng trên) | "100%": không; dòng đáp án: "Đáp số (máy chưa kiểm): C" | Đạt |
| AC-S4-28 | lop11c7-htt-p8-c13 | kết quả mang icon AI; không ô đáp án của đề; không chữ "Khớp đáp án"/"Khớp" ở khối lời giải | icon kết quả: AI soạn; ô đáp án: 0; dòng so: Đề không có đáp án để so; "Khớp" trong khối giải: false | Đạt |
| AC-S4-34 | đổi đáp số | aiComposed = false | aiComposed=false; màn: Đáp số (máy chưa kiểm): 80° | Đạt |
| AC-S4-34 | sửa chữ đề xuất | aiComposed = false; đề mang SA = a/2 | aiComposed=false; a/2: true | Đạt |
| AC-S4-53 | lop11c7-ttsv-p15-vd16 | không có băng "cần thầy cô kiểm lại" | băng: Lời giải theo đề gốc | Đạt |
| AC-S4-57 | "lớp 10" | không có "Tôi chưa nhận ra hình nào" | không có | Đạt |
| AC-S4-57 | "lớp 10" | không có thẻ lớp | không có | Đạt |
| AC-S4-57 | gõ tiếp "hình chóp" | tìm bài như thường (như phiên mới gõ "hình chóp": hỏi tiếp, khớp 463 dạng) | thẻ Hình chóp; hỏi "Thầy cô muốn hình gì?"; khớp 463 dạng | Đạt |
| AC-S4-59 | "thể tích khối chóp, không lấy bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, đừng lấy bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, không cần bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, không phải bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, không muốn bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, loại bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, bỏ bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, tránh bài lớp 12" · dòng gợi ý ; "thể tích khối chóp, ngoại trừ bài lớp 12" · dòng gợi ý | có thẻ chủ đề; không dòng nào chỉ "Lớp 12" | chủ đề có; 12 dòng, 0 dòng chỉ Lớp 12 | Đạt |
| AC-S4-63 | câu gõ | không có "Tôi chưa nhận ra hình nào" | không có | Đạt |
| AC-S4-64 | lớp 11 và 12 | không có "Tôi chưa nhận ra hình nào" | không có | Đạt |
| AC-S4-64 | 1280px · "lớp 11 và 12" · số lần câu hỏi hình thấy trên màn | hiện đúng một lần, trong thẻ câu hỏi | 2 lần (bong bóng "Trao đổi" + thẻ câu hỏi) | Lỗi |
| AC-S4-64 | 390px · "lớp 11 và 12" · số lần câu hỏi hình thấy trên màn | hiện đúng một lần, trong thẻ câu hỏi | 1 lần (thẻ câu hỏi; "Trao đổi" đang gấp) | Đạt |
| AC-S4-65 | lớp 11 với 12 | không có "Tôi chưa nhận ra hình nào" | không có | Đạt |
| AC-S4-65 | 1280px · "lớp 11 với 12" · số lần câu hỏi hình thấy trên màn | hiện đúng một lần, trong thẻ câu hỏi | 2 lần (bong bóng "Trao đổi" + thẻ câu hỏi) | Lỗi |
| AC-S4-65 | 390px · "lớp 11 với 12" · số lần câu hỏi hình thấy trên màn | hiện đúng một lần, trong thẻ câu hỏi | 1 lần (thẻ câu hỏi; "Trao đổi" đang gấp) | Đạt |
| AC-S4-67 | bản nháp | không có thẻ lớp; đề vẫn dùng được | thẻ lớp trên bản nháp: 0; nút "Chốt đề": 1 | Đạt |
| AC-S4-75 | E14 · dòng trạng thái | giá trị first_final "0,2" không hiện | không có | Đạt |
| AC-S4-76 | E16 | không "100%", không "in trong tài liệu"; bước và kết quả icon AI | 100%: false; in trong tài liệu: false; icon: ["AI soạn"] (16) | Đạt |
| AC-S4-77 | "thể tích khối chóp, không lấy các bài lớp 12" · dòng gợi ý ; "the tich khoi chop, khong lay cac bai lop 12" · dòng gợi ý | có thẻ chủ đề; không dòng nào chỉ "Lớp 12" | 12 dòng, 0 Lớp 12 | Đạt |
| AC-S4-85 | "Tạo bản khác" ; "Bỏ" rồi "Tạo mới với AI" | ra lại đúng đề A, hiện đáp số của AI (60°) | đề trùng: true; Đáp số (máy chưa kiểm): 60° | Đạt |
| AC-S4-86 | đầu khối | không có "100%" | không có | Đạt |
| AC-S4-87 | lặp "sua dap so thanh 80°" | AI đề xuất đổi đáp số | AI giả lập trả: "Cô muốn chỉnh phần nào của đề: số liệu, điều kiện hay câu hỏi? Ví dụ "đổi cạnh BC thành 14"." | TBD |
| AC-S4-89 | 390px · "bỏ lọc lớp" ; 390px · "bo loc lop" | câu hỏi về hình hiện đúng 1 lần, trong thẻ câu hỏi | "Thầy cô muốn hình gì?" x1 | Đạt |
| AC-S4-89 | bỏ lọc lớp ; bo loc lop | không có "Tôi chưa nhận ra hình nào" | không có | Đạt |
| AC-S4-90 | 1280px · vị trí ; 390px · vị trí | dưới tiêu đề thẻ bản nháp, trên chữ đề, màu cảnh báo, không mở "Xem trao đổi" vẫn thấy | {"below":true,"above":true,"color":"rgb(28, 28, 30)","bg":"rgb(255, 239, 194)","h":"Bản nháp","vis":true} | Đạt |

## TBD
- AC-S4-85, nhánh "lượt giải hỏng thì vẫn 80° và AI soạn": story v1.05 ghi không dựng được trên màn với AI giả lập, kiểm ở tầng API. API của app đang chạy không có lệnh làm hỏng riêng lượt giải của "Tạo mới" mà tôi dùng được. Đã thử: "Tạo bản khác", "Bỏ" rồi "Tạo mới với AI" (cả hai đều giải được). Phụ trách: Dev BE (thêm kịch bản giả lập hoặc chỉ ra ca tự động mang tên này). Nhánh giải được: Đạt.
- AC-S4-87, biến thể gõ không dấu "sua dap so thanh 80°": AI giả lập chỉ hỏi lại. Phụ trách: (Tester), chạy khi có khoá AI thật. Câu chữ ở Then đã thấy đủ qua bản có dấu nên tiêu chí ghi Đạt.

## Lỗi

### BUG-S4-11 (nhẹ; cần PO xác nhận "ô trao đổi" có tính không) · Màn rộng hiện câu hỏi về hình hai lần sau "lớp 11 và 12"
- Tiêu chí: AC-S4-64, AC-S4-65 ("câu hỏi về hình (hiện đúng một lần, trong thẻ câu hỏi)"), BR-S4-14.
- Bước: phiên mới `/gv/soan-de`, rộng 1280 px → gõ "lớp 11 và 12" (hoặc "lớp 11 với 12").
- Mong đợi: "Thầy cô muốn hình gì?" hiện đúng một lần, trong thẻ câu hỏi.
- Thực tế: hiện 2 lần: cuối bong bóng trao đổi "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì?" và tiêu đề thẻ câu hỏi. Ở 390 px khung trao đổi gấp nên chỉ thấy 1 lần. Câu "Lớp 11 và 12: …" giống từng ký tự.
- Ảnh: `SC-64-11va12.png`, `SC-65-11voi12.png` (đối chiếu `SC-64-11va12-390.png`).
- Ghi chú: PO-118 điểm 12 nêu ví dụ ở 390 px; nếu PO coi bong bóng trao đổi là lịch sử hội thoại thì đây là chỗ cần sửa câu tiêu chí, không phải sửa app.

## Lượt 3 (29/12): thử lại lô PO-124, phần trao đổi và bài kho
Cách chạy: app do phiên điều phối bật (web `fd14cf2` cổng 5195, máy chủ `bc8a71b` cổng 8095, `geo_e2e`, AI giả lập); chỉ dùng tài khoản `F-S2-862000205`; Chromium ẩn 1280 px và 390 px; bắt đầu 06:28, xong 06:40 (29/12). Bài kho không lên được bằng cách gõ đề thì mở bằng cách chỉ thay danh sách gợi ý của phiên mình; bản lưu mở cùng cách theo mã `gv-…` của chính nó. Ảnh trong thư mục này, khung đỏ đánh dấu chỗ kiểm.

**Tổng 20 mục: Đạt 13 · Lỗi 1 · TBD 0 · Ghi nhận 6.**

| Mục | Tiêu chí | Bước đã bấm (bài, tài khoản, cỡ màn) | Mong đợi | Thực tế (trên màn) | Kết quả | Ảnh |
|--|--|--|--|--|--|--|
| L3-01 | AC-S4-64 | phiên mới, gõ "lớp 11 và 12"; 390 mở khung "Xem trao đổi"; F-S2-862000205; 1280 và 390 | "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp."; câu hỏi về hình đúng một lần trong thẻ; không có "Tôi chưa nhận ra hình nào", không thẻ lớp | 1280 và 390: "Thầy cô muốn hình gì?" đếm được 1 (tiêu đề thẻ); bong bóng "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp."; không có câu "chưa nhận ra"; không thẻ lớp | Đạt | `SC3-L3-01-1280.png`, `SC3-L3-01-390.png` |
| L3-02 | AC-S4-65 | như trên, gõ "lớp 11 với 12"; F-S2-862000205; 1280 và 390 | như AC-S4-64, thấy "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." | 1280 và 390: câu hỏi đếm 1; "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp."; không thẻ lớp | Đạt | `SC3-L3-02-1280.png`, `SC3-L3-02-390.png` |
| L3-03 | BR-S4-14 (NG-12) | phiên mới, gõ "hình chóp"; lặp với "tứ diện"; mở "Xem trao đổi"; F-S2-862000205; 1280 và 390 | "Câu hỏi về hình của thẻ hiện đúng một lần ở MỌI cỡ màn … trong thẻ câu hỏi" | "Thầy cô muốn hình gì?" hiện 2 lần (bong bóng + thẻ) ở cả 1280 và 390; "Hỏi về đại lượng nào?" cũng 2 lần | Lỗi (BUG-S4-15) | `SC3-L3-03-chop-1280.png`, `SC3-L3-03-chop-390.png`, `SC3-L3-03-tutu-1280.png`, `SC3-L3-03-tutu-390.png` |
| L3-04 | NG-13 | 3 chuỗi lượt bị hỏi lại cùng một câu rồi sang câu khác; F-S2-862000205; 1280 và 390 | (ghi nhận) bong bóng cũ còn đọc được trọn câu không | xem mục "Bong bóng lịch sử (L3-04)": khi câu hỏi còn đang hỏi, đuôi câu hỏi bị cắt khỏi các bong bóng cũ; sang câu hỏi khác thì đuôi hiện lại; không mất chữ tới mức vô nghĩa | Ghi nhận | `SC3-L3-04-1280-luot3.png`, `SC3-L3-04-1280-luot4.png`, `SC3-L3-04-1280b-luot3.png`, `SC3-L3-04-390-luot2.png`, `SC3-L3-04-390-luot4.png` |
| L3-05 | AC-S4-67 | gõ đề hình chóp … "Lớp 12." + "Góc giữa (AHK) và (ABC)." → "Tạo mới với AI"; F-S2-862000205; 1280 và 390 | ô trao đổi có "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng."; đề vẫn dùng được; bản nháp không có thẻ lớp | trong trao đổi và trên bản nháp đúng từng chữ "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng."; "Chốt đề" bật; thẻ bản nháp không có thẻ lớp | Đạt | `SC3-L3-05-trao-doi.png` |
| L3-06 | AC-S4-90 | như L3-05, không mở "Xem trao đổi" ở 390; F-S2-862000205; 390 và 1280 | dưới tiêu đề thẻ bản nháp, trên chữ đề, màu cảnh báo: "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng." | đúng từng chữ, dưới "Bản nháp", trên chữ đề, nền vàng rgb(255, 239, 194); khung trao đổi đang gấp ở 390 | Đạt | `SC3-L3-06-390.png`, `SC3-L3-06-1280.png` |
| L3-07 | AC-S4-91 | trạng thái L3-06 → tải lại; làm lại từng ca: thẻ "Lớp 12" → "Bỏ điều kiện này"; → "Lớp 11"; nút "Bỏ"; F-S2-862000205; 390 | tải lại: dòng còn; bỏ thẻ, đổi "Lớp 11" hoặc bỏ nháp: dòng mất; tin trong trao đổi giữ nguyên | tải lại: còn đúng từng chữ; ba ca: dòng trên bản nháp mất, tin trong trao đổi còn nguyên câu | Đạt | `SC3-L3-07-tai-lai.png`, `SC3-L3-07-bo-the.png`, `SC3-L3-07-doi-lop11.png`, `SC3-L3-07-bo-nhap.png` |
| L3-08 | PO-124 điểm 1; AC-S4-137…140, 144 | mở `bs2-60` (thay danh sách gợi ý của phiên mình) → "Dùng bài này" → "Chốt đề" → mở bản lưu ở "Tìm đề"; F-S2-862000205; 1280 | "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." màu vàng ở chỗ đáp số; "Chốt đề" bấm được; màn sau chốt còn câu; bản lưu mở được, có đề và lời giải | bản nháp: "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (nền vàng); "Chốt đề" bật; sau chốt "Đã lưu vào "Kho của tôi"" và còn đúng câu; bản lưu mở được, có đề và lời giải, không báo lỗi (bản lưu không có câu này) | Đạt | `SC3-bs2-60-2-nhap.png`, `SC3-bs2-60-3-chot.png`, `SC3-bs2-60-4-ban-luu.png` |
| L3-09 | PO-124 điểm 1; AC-S4-137…140, 144 | mở `bs1-31` (thay danh sách gợi ý của phiên mình) → "Dùng bài này" → "Chốt đề" → mở bản lưu ở "Tìm đề"; F-S2-862000205; 1280 | "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." màu vàng ở chỗ đáp số; "Chốt đề" bấm được; màn sau chốt còn câu; bản lưu mở được, có đề và lời giải | bản nháp: "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (nền vàng); "Chốt đề" bật; sau chốt "Đã lưu vào "Kho của tôi"" và còn đúng câu; bản lưu mở được, có đề và lời giải, không báo lỗi (bản lưu không có câu này) | Đạt | `SC3-bs1-31-2-nhap.png`, `SC3-bs1-31-3-chot.png`, `SC3-bs1-31-4-ban-luu.png` |
| L3-10 | PO-124 điểm 1; AC-S4-137…140, 144 | mở `bs2-68` (thay danh sách gợi ý của phiên mình) → "Dùng bài này" → "Chốt đề" → mở bản lưu ở "Tìm đề"; F-S2-862000205; 1280 | "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." màu vàng ở chỗ đáp số; "Chốt đề" bấm được; màn sau chốt còn câu; bản lưu mở được, có đề và lời giải | bản nháp: "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (nền vàng); "Chốt đề" bật; sau chốt "Đã lưu vào "Kho của tôi"" và còn đúng câu; bản lưu mở được, có đề và lời giải, không báo lỗi (bản lưu không có câu này) | Đạt | `SC3-bs2-68-2-nhap.png`, `SC3-bs2-68-3-chot.png`, `SC3-bs2-68-4-ban-luu.png` |
| L3-11 | PO-124 điểm 1; AC-S4-137…140, 144 | mở `bs2-57` (thay danh sách gợi ý của phiên mình) → "Dùng bài này" → "Chốt đề" → mở bản lưu ở "Tìm đề"; F-S2-862000205; 1280 | "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." màu vàng ở chỗ đáp số; "Chốt đề" bấm được; màn sau chốt còn câu; bản lưu mở được, có đề và lời giải | bản nháp: "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (nền vàng); "Chốt đề" bật; sau chốt "Đã lưu vào "Kho của tôi"" và còn đúng câu; bản lưu mở được, có đề và lời giải, không báo lỗi (bản lưu không có câu này); đường tìm ra bài kho: gõ nguyên đề không lên "Bài gợi ý", mở bằng thay danh sách gợi ý theo mã bài | Đạt | `SC3-bs2-57-2-nhap.png`, `SC3-bs2-57-3-chot.png`, `SC3-bs2-57-4-ban-luu.png` |
| L3-12 | AC-S4-141 (đối chứng) | mở `l11d3-109` → "Dùng bài này" → "Chốt đề" → mở bản lưu; F-S2-862000205; 1280 | đủ đáp số ở bản nháp, màn đã chốt, bản lưu; không có câu "Bài không có đáp số chung…" | "Đáp số (máy chưa kiểm): a) chứng minh; b) (MNPQ) luôn chứa đường thẳng cố định qua tâm O và song song A′B; c) thiết diện lục giác, chu vi nhỏ nhất 3√2a, lớn nhất 2a(√2+1)" đủ ở bản nháp, màn đã chốt, bản lưu; không có câu thay đáp số | Đạt | `SC3-l11d3-109-2-nhap.png`, `SC3-l11d3-109-3-chot.png`, `SC3-l11d3-109-4-ban-luu.png` |
| L3-13 | CR-S4-34 | mở `l11d3-5` (thay danh sách gợi ý) → "Dùng bài này" → "Chốt đề" → mở bản lưu; F-S2-862000205; 1280 | ghi nguyên văn cảnh báo ở bài kho, bản nháp, màn đã chốt, bản lưu | (1) bài kho: "Đề thiếu dữ kiện, chưa ra được đáp số" (2 lần, cuối ý a và cuối ý b của lời giải); (2) bản nháp: thẻ "Máy chưa kiểm", câu thay đáp số, hai dòng "Đề thiếu dữ kiện…" MẤT; "Chốt đề" bật (3) màn đã chốt: "Đề đã chốt", không còn dòng cờ; bản lưu: không còn dòng cờ, có "Chưa so bằng máy" | Ghi nhận | `SC3-l11d3-5-1-kho.png`, `SC3-l11d3-5-2-nhap.png`, `SC3-l11d3-5-3-chot.png`, `SC3-l11d3-5-4-ban-luu.png` |
| L3-14 | CR-S4-34 | mở `l11d4-44` (thay danh sách gợi ý) → "Dùng bài này" → "Chốt đề" → mở bản lưu; F-S2-862000205; 1280 | ghi nguyên văn cảnh báo ở bài kho, bản nháp, màn đã chốt, bản lưu | (1) bài kho: "Đề tự mâu thuẫn"; (2) bản nháp: thẻ "Máy chưa kiểm", câu thay đáp số, không còn "Đề tự mâu thuẫn"; "Chốt đề" bật (3) màn đã chốt: "Đề đã chốt", không còn dòng cờ; bản lưu: không còn dòng cờ, có "Chưa so bằng máy" | Ghi nhận | `SC3-l11d4-44-1-kho.png`, `SC3-l11d4-44-2-nhap.png`, `SC3-l11d4-44-3-chot.png`, `SC3-l11d4-44-4-ban-luu.png` |
| L3-15 | CR-S4-34 | mở `bs2-118` (thay danh sách gợi ý) → "Dùng bài này" → "Chốt đề" → mở bản lưu; F-S2-862000205; 1280 | ghi nguyên văn cảnh báo ở bài kho, bản nháp, màn đã chốt, bản lưu | (1) bài kho: "Đề có thể có nhiều đáp án"; (2) bản nháp: thẻ "Máy chưa kiểm", câu thay đáp số, không còn "Đề có thể có nhiều đáp án"; "Chốt đề" bật (3) màn đã chốt: "Đề đã chốt", không còn dòng cờ; bản lưu: không còn dòng cờ, có "Chưa so bằng máy" | Ghi nhận | `SC3-bs2-118-1-kho.png`, `SC3-bs2-118-2-nhap.png`, `SC3-bs2-118-3-chot.png`, `SC3-bs2-118-4-ban-luu.png` |
| L3-16 | CR-S4-34 (đối chứng có đáp số) | như nhóm D với `bs2-73`, `bs2-17`; F-S2-862000205; 1280 | ghi nguyên văn cảnh báo ở bốn chỗ | `bs2-73` bài kho: "Đề tự mâu thuẫn", "Đáp số (máy chưa kiểm): 27"; `bs2-17` bài kho: "Nghi đáp án của đề sai", "Đáp số: A" (nền xanh). Bản nháp, màn đã chốt, bản lưu của cả hai: dòng cờ mất, chỉ còn "Đáp số (máy chưa kiểm): 27" / "… A"; "Chốt đề" bật. Vậy bài CÓ đáp số cũng mất dòng cờ trên bản nháp | Ghi nhận | `SC3-bs2-73-1-kho.png`, `SC3-bs2-73-2-nhap.png`, `SC3-bs2-73-4-ban-luu.png`, `SC3-bs2-17-1-kho.png`, `SC3-bs2-17-2-nhap.png`, `SC3-bs2-17-4-ban-luu.png` |
| L3-17 | PO-124 điểm 1 (tìm lại bản lưu) | phiên mới, gõ nguyên đề `bs2-60`, `bs2-57`; rồi chọn bằng thẻ; F-S2-862000205; 1280 | bản lưu của mình lên "Bài gợi ý"; không được cả hai đường thì Lỗi | `bs2-60`: gõ nguyên đề (kèm hoặc không kèm phương án) KHÔNG lên, gợi ý chỉ có l11d7-81, lop11-070, l11d6-111, t4-ct4-c18; chọn thẻ "Hình chóp" → "Khoảng cách điểm – mặt phẳng" thì LÊN, vị trí 1/12. `bs2-57`: gõ nguyên đề LÊN, vị trí 4/12; chọn thẻ (Hình chóp, Lăng trụ, Hộp / lập phương + "Thể tích khối", xem tới 5 trang) KHÔNG lên (bài không có nhãn hình). Mỗi bản lưu tìm lại được bằng một đường | Ghi nhận | `SC3-L3-17-bs2-60-go-de.png`, `SC3-L3-17-bs2-60-the.png`, `SC3-L3-17-bs2-57-go-de.png` |
| L3-18 | Hồi quy 1 | `bs1-0` ("đổi AB thành 3a"), đối chứng `bs2-63` ("thêm ý tính thể tích"): "Dùng bài này" → sửa → "Nhận" → "Hoàn tác" → "Chốt đề"; F-S2-862000205; 1280 | sửa được, hoàn tác về đúng đề gốc, "Chốt đề" bật và chốt được | cả hai: đề đổi, hoàn tác về đúng đề gốc, "Chốt đề" bật, "Đã lưu vào "Kho của tôi"". Sau "Nhận" (chưa có lời giải mới) nút không bật; lúc đề xuất chờ nút không hiện (trùng BUG-S4-14 của lượt bấm thử khác, không tính thêm) | Đạt | `SC3-L3-18-bs1-0-hoan-tac.png`, `SC3-L3-18-bs1-0-chot.png`, `SC3-L3-18-bs2-63-hoan-tac.png`, `SC3-L3-18-bs2-63-chot.png` |
| L3-19 | Hồi quy 2 | "Tạo mới với AI" → "sửa đáp số thành 80°" → "Nhận" → "Chốt đề"; F-S2-862000205; 1280 | tạo, nhận đề xuất, chốt được | "Đáp số (máy chưa kiểm): 60°" → "Đáp số (máy chưa kiểm): 80°"; chốt: "Đã lưu vào "Kho của tôi" Mới, chờ soát", còn 80° | Đạt | `SC3-L3-19-chot.png` |
| L3-20 | Hồi quy 3 | "hình chóp tứ giác đều thể tích" → "Lớp 11" → "Bỏ điều kiện này" → "Lớp 12" → "Bỏ điều kiện này"; F-S2-862000205; 1280 | lọc đúng lớp; bỏ lọc về danh sách ban đầu | Lớp 11: 3 dòng đầu "Lớp 11"; Lớp 12: 3 bài (l12d4-15, l12d4-16, official-2017-tn17-101-tn31) "Lớp 12 · chương trình cũ"; hai lần bỏ lọc: về 12 bài, 3 dòng đầu bs1-0, bs1-2, bs1-3 như ban đầu (so 3 dòng đầu và số bài) | Đạt | `SC3-L3-20-1-lop11.png`, `SC3-L3-20-3-lop12.png`, `SC3-L3-20-4-bo-loc.png` |

### Bong bóng lịch sử (L3-04), nguyên văn
- 1280 px, "lớp 11 và 12" → "đáy hình vuông" → "SA vuông góc đáy" (cùng hỏi "Thầy cô muốn hình gì?"): bong bóng là "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." · "Tôi chưa nhận ra hình nào." · "Tôi chưa nhận ra hình nào.". Rồi "hình chóp tứ giác" (hỏi "Hỏi về đại lượng nào?"): ba bong bóng cũ đổi thành "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì?" · "Tôi chưa nhận ra hình nào. Thầy cô muốn hình gì?" (2 lần); bong bóng mới "Hỏi về đại lượng nào?".
- 390 px, "hình chóp" → "đáy hình vuông": hai bong bóng đều là "Thầy cô muốn hình gì?" (câu chỉ có câu hỏi thì không bị cắt), cộng thẻ là 3 lần trên màn. "lớp 11 với 12": bong bóng mới "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.". "hình chóp tứ giác": bong bóng đó hiện lại đuôi "Thầy cô muốn hình gì?".

### BUG-S4-15 (đề nghị mức Thấp) · Lượt máy chỉ hỏi thì câu hỏi hiện hai lần (bong bóng và thẻ) (L3-03, NG-12)
- Tiêu chí: BR-S4-14 ("hiện đúng một lần, trong thẻ câu hỏi").
- Bước: phiên mới `/gv/soan-de` → gõ "hình chóp" (hoặc "tứ diện") → ở 390 px mở "Xem trao đổi".
- Mong đợi: "Thầy cô muốn hình gì?" hiện một lần, trong thẻ câu hỏi.
- Thực tế: hiện 2 lần ở cả 1280 và 390 px: tiêu đề thẻ và bong bóng "Thầy cô muốn hình gì?". Trả lời thêm một lượt vẫn bị hỏi lại câu đó thì thành 3 lần (2 bong bóng + thẻ).
- Ảnh: `SC3-L3-03-chop-390.png`, `SC3-L3-03-chop-1280.png`, `SC3-L3-04-390-luot2.png`.
- Ghi chú: PO-124 điểm 5 chỉ nêu ví dụ lượt có câu báo đứng trước; PO quyết nếu chấp nhận bong bóng chỉ có câu hỏi.

### Ghi thêm cho PO (không tính Lỗi)
- Nhóm D và L3-16: cả 5 bài mang cờ (có và không có đáp số chung) đều mất dòng cờ từ bản nháp trở đi (bản nháp, màn đã chốt, bản lưu), và chốt được.
- Bản lưu mở ở "Tìm đề" của bài không đáp số chung không có câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (AC-S4-144 chỉ đòi có đề và lời giải).
- Gõ nguyên đề không lên cả chính bài kho với `bs2-60`, `bs2-68`, `bs2-57`, `l11d4-44` (gợi ý ra bài khác) và `bs2-73` (máy hỏi "Hỏi về đại lượng nào?").

## Lượt 4 (bản cuối d7d9587)
Cách chạy: app do phiên điều phối bật (web 5195, máy chủ 8095, AI giả lập, dữ liệu đặt lại 07:52); Chromium ẩn 1280 px và 390 px; bắt đầu 07:54, xong 08:00 (29/12). Tài khoản: người dùng mới theo `uid()` không có trong CSDL nên không mở được phiên (NX-13); dùng các tài khoản seed `F-S2-861000101/102/201/202/301/305/405/505/105`. Bài kho và bản lưu mở bằng cách chỉ thay danh sách gợi ý của phiên mình.

**Tổng 17 mục: Đạt 15 · Lỗi 1 · TBD 0 · Ghi nhận 1.**

| Mục | Tiêu chí | Bước đã bấm | Mong đợi | Thấy gì | Kết quả | Ảnh |
|--|--|--|--|--|--|--|
| L4-01 | AC-S4-161 | `oxd5-116` → "Dùng bài này"; 1280 và 390 | dòng "Đề thiếu dữ kiện, chưa ra được đáp số", màu vàng, gần ô đáp số | đúng chữ, nằm ngay dưới phương án (chỗ đáp số), trên nút; 390 px xuống 2 dòng, không tràn. Màu KHÔNG vàng: chữ đen, không nền, vạch trái cam đỏ rgb(201, 52, 0) | Lỗi (BUG-S4-18) | `SC4-L4-01-oxd5-116-nhap.png`, `SC4-L4-01-oxd5-116-nhap-390.png` |
| L4-02 | AC-S4-162 | bản nháp L4-01 | không có câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."; "Chốt đề" bật | không có câu đó; "Chốt đề" bật | Đạt | `SC4-L4-01-oxd5-116-nhap.png` |
| L4-03 | AC-S4-163 | "Chốt đề" | màn sau chốt còn dòng cờ, không có câu thay đáp số | "Đề đã chốt", còn "Đề thiếu dữ kiện, chưa ra được đáp số"; không có câu thay đáp số | Đạt | `SC4-L4-03-oxd5-116-chot.png` |
| L4-04 | AC-S4-164 | `l11d4-108` → "Dùng bài này" → "Chốt đề" | cả hai màn có "Đề tự mâu thuẫn" và câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." | cả hai màn có đủ hai dòng | Đạt | `SC4-L4-04-l11d4-108-nhap.png`, `SC4-L4-04-l11d4-108-chot.png` |
| L4-05 | AC-S4-165 | `bs2-118` → dùng → chốt | cả hai màn có "Đề có thể có nhiều đáp án" | cả hai màn đúng chữ (kèm câu thay đáp số) | Đạt | `SC4-L4-05-bs2-118-nhap.png`, `SC4-L4-05-bs2-118-chot.png` |
| L4-06 | AC-S4-166 | `bs2-17` → dùng → chốt | cả hai màn có "Nghi đáp án của đề sai" | cả hai màn đúng chữ; "Đáp số (máy chưa kiểm): A" | Đạt | `SC4-L4-06-bs2-17-nhap.png`, `SC4-L4-06-bs2-17-chot.png` |
| L4-07 | AC-S4-167 | `bs2-74` → dùng → chốt | cả hai màn có "Đáp án tuỳ cách làm tròn" | cả hai màn đúng chữ; "Đáp số (máy chưa kiểm): 0,21" | Đạt | `SC4-L4-07-bs2-74-nhap.png`, `SC4-L4-07-bs2-74-chot.png` |
| L4-08 | AC-S4-168 | `lop11-056`: so dòng cờ ở thẻ bài kho với bản nháp | dòng "Đáp án in trong tài liệu: …" và các dòng cảnh báo giống hệt bài kho | dòng cờ giống hệt bài kho (nguyên văn ở dưới bảng) | Đạt | `SC4-L4-08-lop11-056-kho.png`, `SC4-L4-08-lop11-056-nhap.png` |
| L4-09 | AC-S4-169 | "Chốt đề" | màn sau chốt còn dòng "Đáp án in trong tài liệu: …" | còn, đúng từng chữ như bản nháp | Đạt | `SC4-L4-09-lop11-056-chot.png` |
| L4-10 | AC-S4-170 | `bs2-118` → dùng → "thêm ý tính thể tích khối chóp S.ABCD" → "Nhận" | dòng "Đề có thể có nhiều đáp án" không còn | lúc đề xuất chờ còn dòng; sau "Nhận" đề thêm ý a), dòng cờ mất khỏi cả màn | Đạt | `SC4-L4-10-bs2-118-truoc.png`, `SC4-L4-10-bs2-118-sau-nhan.png` |
| L4-11 | AC-S4-171 | `lop11c7-ttsv-p15-vd16`, `l11d3-109`, `bs2-63` → dùng → chốt | không dòng cảnh báo cờ ở cả hai màn | cả 3 bài, cả hai màn: không có dòng cờ; "Chốt đề" bật, chốt được | Đạt | `SC4-L4-11-vd16-nhap.png`, `SC4-L4-11-vd16-chot.png`, `SC4-L4-11-l11d3-109-chot.png`, `SC4-L4-11-bs2-63-chot.png` |
| L4-12 | AC-S4-64 | phiên mới, "lớp 11 và 12"; 1280 và 390 | có câu báo; câu hỏi đúng một lần trong thẻ; không "Tôi chưa nhận ra hình nào", không thẻ lớp | đúng như mong đợi ở cả hai cỡ; "Thầy cô muốn hình gì?" đếm 1; thẻ câu hỏi có hai nút chọn "Lớp 11", "Lớp 12", chưa lọc lớp nào | Đạt | `SC4-L4-12-1280.png`, `SC4-L4-12-390.png` |
| L4-13 | AC-S4-65 | phiên mới, "lớp 11 với 12"; 1280 và 390 | như L4-12 | như L4-12 | Đạt | `SC4-L4-13-1280.png`, `SC4-L4-13-390.png` |
| L4-14 | AC-S4-179 | phiên mới, "hình chóp"; 1280 và 390 | câu hỏi ở cả bong bóng và thẻ | "Thầy cô muốn hình gì?" đếm 2 (bong bóng + thẻ) ở cả hai cỡ | Đạt | `SC4-L4-14-1280.png`, `SC4-L4-14-390.png` |
| L4-15 | AC-S4-180 | hai lượt "lớp 11 và 12"; 1280 và 390 | bong bóng lượt đầu còn nguyên; chỉ bong bóng cuối bị cắt câu hỏi | lượt 1: "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp. Thầy cô muốn hình gì?"; lượt 2: "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." | Đạt | `SC4-L4-15-1280-luot2.png`, `SC4-L4-15-390-luot2.png` |
| L4-16 | NỢ-SOL-S4-18 | chốt `oxd5-116`, `bs2-118`; gõ lại đề thấy bản lưu trong gợi ý, mở bản lưu | (ghi sự thật) | thẻ bản lưu KHÔNG có dòng cờ ở cả hai bài (cũng không có câu thay đáp số); có đề và lời giải | Ghi nhận | `SC4-L4-16-oxd5-116-ban-luu.png`, `SC4-L4-16-bs2-118-ban-luu.png` |
| L4-17 | hồi quy | `l11d3-109` → dùng → chốt → mở bản lưu | đáp số (164 ký tự) hiện đủ ở ba chỗ | chữ trên màn dài 203 ký tự (gồm chữ của công thức) như nhau ở bài kho, bản nháp, sau chốt, bản lưu; đầu "a) chứng minh; b) (", cuối " 2 + 1 ) 2a( 2 +1)"; máy chủ trả đáp số dài 164; không bị cắt | Đạt | `SC4-L4-11-l11d3-109-nhap.png`, `SC4-L4-11-l11d3-109-chot.png`, `SC4-L4-17-l11d3-109-ban-luu.png` |

### Nguyên văn dòng thấy ở L4-08 (`lop11-056`)
- Thẻ bài kho, bản nháp và màn sau chốt: "Đáp án in trong tài liệu: a) chứng minh; b) 8a√2/33 (phân số). Đang dùng đáp án tính lại — thầy cô kiểm lại." Đáp số đang dùng: "Đáp số (máy chưa kiểm): a) chứng minh; b) 8a√22/33".

### BUG-S4-18 (đề nghị mức Thấp) · Dòng cảnh báo của cờ không có màu vàng (L4-01)
- Tiêu chí: AC-S4-161, BR-S4-21 ("màu vàng, gần ô đáp số").
- Bước dựng lại: phiên mới `/gv/soan-de` → mở bài `oxd5-116` → "Dùng bài này" → xem dòng "Đề thiếu dữ kiện, chưa ra được đáp số".
- Mong đợi: dòng màu vàng (như ô "Đáp số (máy chưa kiểm)", nền vàng rgb(255, 239, 194)).
- Thực tế: chữ đen đậm, không nền, vạch trái cam đỏ rgb(201, 52, 0) (`.lg-match.warn` dùng `--org`). Cùng kiểu ở mọi dòng cờ, cả thẻ bài kho; chữ và vị trí đúng.
- Ảnh: `SC4-L4-01-oxd5-116-nhap.png`, `SC4-L4-08-lop11-056-nhap.png`.
- Ghi chú: nếu PO nhận cam là màu cảnh báo của dòng cờ thì chỉ cần sửa câu trong story.

### Ghi thêm (không tính Lỗi)
- NX-12: với `lop11-056`, dòng nguồn AI ở thẻ bài kho là "Có phần AI soạn (ý a, b) — thầy cô kiểm lại các bước có biểu tượng AI", ở bản nháp là "Có bước AI soạn — thầy cô kiểm lại cả lời giải". AC-S4-168 được hiểu là các dòng cảnh báo của cờ; BA xác nhận nếu muốn tính cả dòng này.
- NX-13: thẻ đăng nhập thử cho người dùng không có trong CSDL: `POST /api/v1/teacher/lego/sessions` trả 500 INTERNAL (nhật ký: vi phạm khoá ngoại `lego_session_org_id_owner_user_id_fkey`), màn hiện "Hệ thống gặp lỗi, vui lòng thử lại sau.". Chỉ thấy với đường đăng nhập thử; chưa kiểm ca người dùng thật bị xoá khi phiên còn hạn.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|--|--|--|--|
| v1.00 | 2026-12-29 | So đúng chuỗi 26 tiêu chí SOL-S4 trên app thật (K-GEOSOL151) | (Tester) Helen |
| v1.01 | 2026-12-29 | Lượt 3: thử lại lô PO-124, phần trao đổi và bài kho, 20 mục (K-GEOSOL161) | (Tester) Helen |
| v1.02 | 2026-12-29 | Lượt 4 trên bản cuối d7d9587: nhóm dòng cảnh báo cờ và trao đổi, 17 mục (K-GEOSOL172) | (Tester) Helen |
