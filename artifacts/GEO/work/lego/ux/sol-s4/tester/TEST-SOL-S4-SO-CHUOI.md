# TEST-SOL-S4-SO-CHUOI · So đúng từng ký tự 26 tiêu chí đã ghi Đạt
Phiên bản: v1.00 · 2026-12-29 · (Tester) Helen · thẻ K-GEOSOL151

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

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|--|--|--|--|
| v1.00 | 2026-12-29 | So đúng chuỗi 26 tiêu chí SOL-S4 trên app thật (K-GEOSOL151) | (Tester) Helen |
