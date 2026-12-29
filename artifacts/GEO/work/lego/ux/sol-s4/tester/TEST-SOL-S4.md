# TEST-SOL-S4 · Lọc theo lớp, dấu "AI soạn", icon nguồn và hai lô bài mới trên app thật
Phiên bản: v1.04 · 2026-12-29 · (Tester) Anna · thẻ K-GEOSOL171 (lượt 4, mục J), K-GEOSOL160 (lượt 3, mục I), K-GEOSOL132 (lượt đầu), K-GEOSOL138 (thử lại lần 1, mục G), K-GEOSOL150 (thử lại lần 2, mục H)

## Cách chạy
- Bản đóng băng: jar `anna-app/geo-server-0.1.0-SNAPSHOT.jar` (máy chủ tại `8168773`), web `anna-app/dist-e2e` (`5da3493`). Không dựng lại.
- Bật bằng bản chép `app/scripts/e2e.sh` (đổi đường dẫn jar / web, thư mục `app`, bỏ phần Playwright để giữ máy chủ chạy; đã xoá), `GEO_E2E_SKIP_BUILD=1`, cổng 8095 / 5195, CSDL `geo_e2e` 54329, Redis 6389, không khoá AI (AI giả lập).
- Nạp kho qua `/test-hooks/lego/import`: **3650 bài**, 3650 lời giải, 3650 lớp, 29 đáp án in, 0 dòng bị từ chối.
- Chromium ẩn 1280 px và 390 px (giả lập chạm). Phán quyết theo màn thật và phản hồi API thật. Mở đúng bài kho bằng cách chỉ thay danh sách gợi ý của phiên; bài, lời giải, lưu, chốt là máy chủ thật.
- FX-S9 và AC21 sửa bảng `lego_item_grade` trên `geo_e2e`, đã trả lại giá trị cũ.
- Mã AC ghi tắt: `AC07` = `AC-S4-07`.

## Tổng: 103 mục · Đạt 93 · Lỗi 6 · TBD 4
4 lỗi (BUG-S4-01…04); một lỗi có thể làm nhiều mục trượt.

## A. Lọc theo lớp (33 mục)
| AC | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| AC07 | phiên mới gõ "lớp 11" | thẻ Lớp 11 + câu hỏi hình; không "chưa nhận ra"; cả 8 lựa chọn hình còn bài lớp 11 (đếm qua API) | Đạt | A07-lop11 |
| AC08 | "thể tích khối chóp lớp 11" | thẻ Lớp 11 + Hình chóp; 12/12 dòng gợi ý lớp 11 | Đạt | A08-chop-lop11 |
| AC09 | "toán 12" | thẻ Lớp 12; các hình đưa ra đều có bài lớp 12; chóp tứ giác + chân đường cao tại đỉnh: không đưa chủ đề chỉ của lớp 11 | Đạt | A09-toan12, A09-chu-de-lop12 |
| AC10 | "mặt cầu ngoại tiếp hình chóp, khối 11" | đúng câu 0 bài, thẻ còn, 3 nút đúng thứ tự, không dòng gợi ý | Đạt | A10-0-bai |
| AC11 | bấm "Bỏ lọc lớp" | thẻ lớp mất, 12 gợi ý "Lớp 12 · chương trình cũ", thẻ khác giữ | Đạt | A11-bo-loc |
| AC12 | đang Lớp 11 gõ "lớp 12" | còn một thẻ Lớp 12, danh sách đổi (4 bài) | Đạt | A12-doi-lop12 |
| AC13 | đang có danh sách gõ "lớp 10" | đúng câu; thẻ, danh sách không đổi; không nút Lớp 10 | Đạt | A13-lop10 |
| AC14 | "… cạnh 12" và "… cạnh 11" | không có thẻ lớp | Đạt | — |
| AC15 | Tạo mới khi lọc lớp 11, chốt, tìm lại lớp 11 và 12 | bản lưu thẻ Lớp 11; có ở lớp 11, không có ở lớp 12 (0 bài) | Đạt | B15-ban-luu-lop11 |
| AC16 | "KHOI 11" | thẻ Lớp 11 | Đạt | A16-KHOI11 |
| AC17 | đang có thẻ lớp, gõ "lớp 11 và 12" | gỡ thẻ, đúng câu, hỏi tiếp hình | Đạt | A17-11va12 |
| AC18 | "hình chóp" rồi bấm nút "Lớp 11" | thêm thẻ Lớp 11, câu đang hỏi còn nguyên (cùng tầng, cùng chữ); giới hạn 4 câu không nhìn được trên màn | Đạt | A18-bam-Lop11 |
| AC19 | bấm thẻ lớp | menu Lớp 11 / Lớp 12 / Bỏ điều kiện này; bỏ thì hai nút hiện lại | Đạt | A19-menu-the-lop |
| AC20 | lăng trụ đáy hình thang, khoảng cách chéo nhau, lớp 11 | 1 bài khớp đủ + 1 bài nới "Khác đáy", cả hai lớp 11 | Đạt | A20-noi-lop11 |
| AC21 | bài `grades` = [] không xuất hiện khi lọc | kho thật không có bài []; sửa bảng lớp trên `geo_e2e` không đổi chỉ mục lọc đang nạp trong bộ nhớ, nên không dựng được. Người gỡ: Dev BE cấp bộ dữ liệu tạm | TBD | — |
| AC22 | gõ tiếp điều kiện không nói lớp | thẻ Lớp 11 giữ, danh sách 12 bài lớp 11 | Đạt | — |
| AC23 | 0 bài, bấm "Đổi điều kiện" | không gọi API, con trỏ vào ô trao đổi, thẻ giữ | Đạt | — |
| AC24 | 0 bài, bấm "Tạo mới với AI" (đáy cân, lớp 12) | tạo được đề; AI giả lập không cho thấy lời gọi, đọc mã thấy điều kiện gửi AI có "G.12 = Lớp 12" | Đạt | A67-de-khac-lop |
| AC46 | Oxyz mặt cầu, lớp 11 | đúng hai nút, không "Tạo mới với AI" | Đạt | A46-oxyz-0-bai |
| AC57 | câu đầu "lớp 10", rồi "hình chóp" | đúng câu, không "chưa nhận ra", không thẻ; tìm tiếp được | Đạt | A57-lop10-dau |
| AC58 | 6 câu bỏ lọc (bỏ lọc lớp 11 … không cần lọc lớp) | 6/6 gỡ thẻ, thẻ khác giữ; 4 bài lớp 12 trở lại tập (đếm nút 285 + 4) | Đạt | — |
| AC59 | "thể tích khối chóp, không lấy bài lớp 12" + 6 cách nói | 7/7 ra thẻ Lớp 11, không dòng nào chỉ lớp 12 | Đạt | A59-khong-lay-lop12 |
| AC60 | "trừ lớp 11" | thẻ đổi thành Lớp 12 | Đạt | A60-tru-lop11 |
| AC61 | "không lấy lớp 11, không lấy lớp 12" | không thẻ lớp | Đạt | — |
| AC62 | "không lấy bài lớp 10" | thẻ và danh sách không đổi | Đạt | — |
| AC63 | "không phải lớp 11 mà lớp 12" | chỉ thẻ Lớp 12 | Đạt | A63-khong-phai |
| AC64 | câu đầu "lớp 11 và 12" | đúng câu + câu hỏi hình, không thẻ | Đạt | A64-cau-dau |
| AC65 | "lớp 11 với 12" | như AC64 | Đạt | — |
| AC66 | "khối 12 mặt đều / mặt / cạnh" | 3/3 không thẻ lớp (app trả "chưa nhận ra hình nào") | Đạt | — |
| AC67 | lọc lớp 12, Tạo mới ra đề đáy cân (lớp 11) | ô trao đổi có đúng dòng báo "xếp lớp 11, không phải lớp 12"; đề dùng được. Bản nháp không có thẻ lớp (NX-01) | Đạt | A67-de-khac-lop |
| AC68 | đề AI "Lớp 11, 12" hoặc không tính được lớp | AI giả lập chỉ có đề đáy cân / đáy vuông (đều lớp 11). Người gỡ: Dev BE thêm kịch bản giả lập | TBD | — |
| AC72 | chỉ còn bài lớp 11 do thầy cô tự lưu | không dựng được tập "kho 0 bài lớp 11, có bài tự lưu" qua màn với AI giả lập. Người gỡ: Dev BE cấp dữ liệu dựng | TBD | — |
| AC73 | qua bước "Chỉnh đề" | không còn hai nút lớp | Đạt | A73-buoc2 |

## B. Dấu đầu khối, nhãn nguồn, cảnh báo đáp án (30 mục)
| AC | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| AC25 | E1 lop11c7-ttsv-p15-vd16 | "Từ tài liệu: …, trang 15", trang không lặp | Đạt | D-lop11c7-ttsv-p15-vd16 |
| AC26 | E4 ck5-t1 (trộn) | "… trang 12 · có bước AI bổ sung" + băng | Đạt | D-ck5-t1 |
| AC27 | E2 haugiang1-tn4 (AI) | "AI soạn", không "100%", "Khớp đáp án của đề" | Đạt | D-thithu-2025-haugiang1-tn4 |
| AC28 | E6 lop11c7-htt-p8-c13 | "AI soạn", icon AI ở kết quả, không ô đáp án, không "Khớp" | Đạt | D-lop11c7-htt-p8-c13 |
| AC29 | E11 l11d4-15 | đầu khối trộn, icon đúng origin từng bước, không "Khớp" | Đạt | D-l11d4-15 |
| AC30 | "Tạo mới với AI" | một chip "AI soạn 100%" ở đầu khối lời giải, `aiComposed` true | Đạt | B30-ai-soan-100 |
| AC31 | chốt rồi mở lại bản lưu, bấm 1 lượt "đã kiểm, đúng" | "AI soạn 100%" còn trước và sau (1/3 lượt) | Đạt | B31-sau-chot, B31-mo-lai |
| AC32 | sửa đề / đáp án | sửa chữ đề xuất rồi nhận: false; đổi đáp số ở "Chỉnh nháp": Soạn đề vẫn "AI soạn 100%". Sửa lời giải: nút "Sắp có" | **Lỗi** BUG-S4-02 | BUG-S4-02-soan-de-van-60-100 |
| AC33 | nhận nguyên văn "đổi SA = a/2" | vẫn "AI soạn 100%" | Đạt | B33-nhan-nguyen-van |
| AC34 | đổi đáp số 80°; sửa chữ đề xuất (SA = a/4) rồi nhận | cả hai `aiComposed` false; đổi đáp số ghi "AI soạn"; đổi chữ thì lời giải thành "Lời giải cũ" | Đạt | B34-doi-dap-so, B34b-sua-chu |
| AC35 | nháp false (đề dán), nhận nguyên văn đề xuất | vẫn false, "AI soạn" | Đạt | B35-nhan-van-false |
| AC36 | GET items/haugiang1-tn4 | `aiComposed` false | Đạt | — |
| AC47 | nhận nguyên văn rồi hoàn tác | 100% trước và sau | Đạt | B47-hoan-tac |
| AC48 | đổi đáp số rồi hoàn tác | đầu khối "AI soạn", không 100% (đúng AC); đáp số không về, xem F1 | Đạt | B34-doi-dap-so |
| AC49 | sửa chữ đề xuất rồi hoàn tác | "AI soạn 100%" hiện lại, đáp số 60° | Đạt | B49-hoan-tac |
| AC50 | nháp có lời giải AI, `aiComposed` false | đầu khối "AI soạn", không trống | Đạt | B35-nhan-van-false |
| AC51 | dán nguyên đề, Tạo mới, chốt | nháp và bản chốt "AI soạn", không 100% | Đạt | B51-dan-de, B51b-chot |
| AC52 | nháp AI chưa chia bước | chỉ dấu đầu khối, 0 bước, 0 icon, đoạn không bị cắt | Đạt | B30-ai-soan-100 |
| AC53 | E1 | "Từ tài liệu", không băng "cần kiểm lại" | Đạt | D-lop11c7-ttsv-p15-vd16 |
| AC54 | E17 lop11-278 | "AI soạn" + băng cần kiểm | Đạt | D-lop11-278 |
| AC55 | "Dùng bài" E1, chốt | nhãn bản lưu `nguon`, "Đã lưu vào Kho của tôi" | Đạt | B55-luu-lop11c7-ttsv-p15-vd16 |
| AC56 | "Dùng bài" E17, chốt | nhãn bản lưu `ai` | Đạt | B55-luu-lop11-278 |
| AC41 | E12 bs2-75 | đáp án 8; "AI ra khác… Lời giải: 24 · Đề: 8"; "Nghi đáp án của đề sai"; không dòng "Đáp án in"; nút dùng bài bấm được | Đạt | D-bs2-75 |
| AC42 | E7 ck5-t1b | B, "Khớp đáp án của đề" + "Nghi đáp án của đề sai" | Đạt | D-ck5-t1b |
| AC43 | E9 namdinhhk2-ds4 | "Đáp án tuỳ cách làm tròn"; ý d "AI đã đổi đáp án…"; không hiện giá trị cũ ở dòng trạng thái | Đạt | D-thithu-2025-namdinhhk2-ds4 |
| AC44 | E15 bs2-118 | bài hiện, "có thể có nhiều đáp án", nêu cả hai đáp số, không "Khớp"; dòng so là "Chưa so bằng máy" (bài tự luận, BR-S2-01), xem NX-02 | Đạt | D-bs2-118 |
| AC45 | E8 haugiang1-ds2 | đúng câu "Đáp án in…", ý b "Khớp đáp án tính lại", không thêm "Nghi…" | Đạt | D-thithu-2025-haugiang1-ds2 |
| AC74 | E13 bs2-6 | D, "Khớp" + một dòng "Nghi đáp án của đề sai" | Đạt | D-bs2-6 |
| AC75 | E14 bs2-74 | 0,21; "tuỳ cách làm tròn" + "AI đã đổi đáp án…" | Đạt | D-bs2-74 |
| AC76 | E16 bs1-40 | "AI soạn", không 100%, không "in trong tài liệu", icon AI, "Chưa so bằng máy" | Đạt | D-bs1-40 |

## C. Thẻ lớp và icon nguồn (13 mục)
| AC | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| AC01 | thẻ lớp E1, E2 | "Lớp 11", "Lớp 12", màu trung tính | Đạt | D-lop11c7-ttsv-p15-vd16 |
| AC02 | E3 thithu3-12 | "Lớp 12 · chương trình cũ" | Đạt | D-thithu3-12 |
| AC03 | dòng gợi ý | thẻ từng dòng khớp `grades` / `gradesLegacy` của phản hồi | Đạt | A08-chop-lop11 |
| AC04 | FX-S9: E1 = [11,12] (sửa trên `geo_e2e`, đã trả lại) | một thẻ "Lớp 11, 12" | Đạt | A04-lop-11-12 |
| AC05 | FX-S9: E2 = [] | không thẻ, không chữ thay | Đạt | A05-khong-the |
| AC06 | 390 px, thẻ "chương trình cũ" | không tràn ngang (0 px) | Đạt | E7-thithu3-12-390 |
| AC37 | icon E4 | s1–s3 icon AI, s4 và kết quả icon tài liệu, không chữ | Đạt | D-ck5-t1 |
| AC38 | E5 và E1 | E5 chú giải cả hai + băng "(ý a, b)"; E1 chỉ "Từ tài liệu" | Đạt | D-cd6-bgss52-213 |
| AC39 | nhãn icon | nhãn "AI soạn" / "Từ tài liệu"; hai hình khác nhau (tia sáng / tờ giấy) | Đạt | E7-ck5-t1-390 |
| AC40 | 390 px chạm icon | chạm không đổi gì, không tràn ngang | Đạt | E7-ck5-t1-390 |
| AC69 | lưu nguyên E18 cd6-tl126-85, tìm với lớp 11 | bản lưu `[11]`, có trong danh sách lọc lớp 11 | Đạt | B69-ban-luu-lop11 |
| AC70 | lưu nguyên l11d14-40 | bản lưu thẻ "Lớp 12 · chương trình cũ" | Đạt | B70-ban-luu-lop12cu |
| AC71 | bản lưu có từ trước đợt sửa | không có dữ liệu cũ trong `geo_e2e` (mỗi lượt đặt lại). Người gỡ: Dev BE cấp dữ liệu cũ | TBD | — |

## D. Bài hai lô mới và bài nêu tên (17 mục)
Mỗi bài: đề, hình, thẻ lớp, đáp án, lời giải, cảnh báo. 6 bài ngẫu nhiên lấy từ bosung1 / bosung2 (seed 132). Số icon mỗi ý = số bước + kết quả, đúng `origin` trong dữ liệu; 0 `.katex-error`, không tràn ngang. Tính đúng toán của lời giải không kiểm.

| Mã bài | Thẻ lớp | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| bs1-40 | Lớp 11 | AI soạn, đáp số 3 ý (máy chưa kiểm), 3 ý icon AI, không cảnh báo | Đạt | D-bs1-40 |
| bs2-6 | Lớp 11 | Từ tài liệu trang 85; D khớp; "Nghi đáp án của đề sai" | Đạt | D-bs2-6 |
| bs2-7 | Lớp 11 | Từ tài liệu trang 98; A khớp; "Nghi đáp án của đề sai" | Đạt | D-bs2-7 |
| bs2-17 | Lớp 11 | Từ tài liệu trang 109; A khớp; "Nghi đáp án của đề sai" | Đạt | D-bs2-17 |
| bs2-74 | Lớp 11 | AI soạn; 0,21; "làm tròn"; "AI đã đổi đáp án…" | Đạt | D-bs2-74 |
| bs2-75 | Lớp 11 | AI soạn; đề 8, lời giải 24; "Nghi đáp án của đề sai" | Đạt | D-bs2-75 |
| bs2-118 | Lớp 11 | AI soạn; không ô đáp số; hai kết quả; "nhiều đáp án" | Đạt | D-bs2-118 |
| bs2-57 | Lớp 11 | AI soạn; "≈ 2,6 m³"; đề nói "Hình vẽ dưới đây" nhưng **không có hình** | **Lỗi** BUG-S4-04 | BUG-S4-04-bs2-63-khong-co-hinh, D-bs2-57 |
| bs2-63 | Lớp 11 | AI soạn; A khớp; đề hỏi "hình trong hình vẽ có bao nhiêu mặt" nhưng **không có hình** | **Lỗi** BUG-S4-04 | BUG-S4-04-bs2-63-khong-co-hinh, D-bs2-63 |
| l11d14-40 | Lớp 12 · chương trình cũ | Từ tài liệu trang 479; A khớp | Đạt | D-l11d14-40 |
| cd6-tl126-85 | Lớp 11 | Từ tài liệu trang 126; hai ý, "Chưa so bằng máy" | Đạt | D-cd6-tl126-85 |
| bs2-3 | Lớp 12 · chương trình cũ | (ngẫu nhiên) Từ tài liệu; 5813 khớp | Đạt | D-bs2-3 |
| bs1-47 | Lớp 11 | (ngẫu nhiên) Từ tài liệu; B khớp | Đạt | D-bs1-47 |
| bs2-29 | Lớp 11 | (ngẫu nhiên) AI soạn; D khớp | Đạt | D-bs2-29 |
| bs1-24 | Lớp 11 | (ngẫu nhiên) Từ tài liệu; D khớp | Đạt | D-bs1-24 |
| bs1-50 | Lớp 11 | (ngẫu nhiên) Từ tài liệu; C khớp | Đạt | D-bs1-50 |
| bs1-2 | Lớp 11 | (ngẫu nhiên) Từ tài liệu; hai ý, "Chưa so bằng máy" | Đạt | D-bs1-2 |

## E. Màn hẹp 390 px (7 mục)
| # | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| E1 | ô nhập và thanh dưới | ô nhập, nút Gửi trong màn đầu; không tràn ngang | Đạt | E1-o-nhap-390 |
| E2 | hai nút lớp | hàng riêng, bấm được | Đạt | E2-hai-nut-lop-390 |
| E3 | thẻ lớp | "Lớp 11" trong "Tôi hiểu là" | Đạt | E3-the-lop-390 |
| E4 | câu trả lời lớp 10 | hiện ngoài khối gấp, trong màn | Đạt | E4-lop10-390 |
| E5 | 0 bài | câu + 3 nút; phải cuộn một chút mới thấy nút (thanh nhập che) | Đạt | E5-0-bai-390 |
| E6 | tin báo đề AI khác lớp | nằm trong "Trao đổi" đang gấp ("Xem trao đổi"); bản nháp không có dòng nào, thầy cô không thấy. Đúng AC67 (dòng ở ô trao đổi); PO đã đổi luật (điểm 13, đang sửa), xem NX-03 | Đạt | E6-bao-khac-lop-390-man-dau, E6b-bao-khac-lop-390-ca-trang |
| E7 | khối lời giải có icon (ck5-t1, l11d14-30, thithu3-12) | icon, chú giải, thẻ lớp đúng; không tràn trang | Đạt | E7-ck5-t1-390, E7-l11d14-30-390 |

## F. Ba điểm mới chỉ được đọc mã (3 mục)
| # | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| F1 | CR-S4-17: nhận đổi đáp số 60° → 80°, bấm "Hoàn tác", chốt | **Tái hiện được**: màn vẫn 80°, API 80°, chốt xong vẫn 80°; đầu khối "AI soạn" | **Lỗi** BUG-S4-01 | BUG-S4-01-hoan-tac-van-80, BUG-S4-01-sau-chot-80 |
| F2 | CR-S4-26: nháp AI, đổi đáp số ở "Chỉnh nháp", quay lại "Soạn đề" | **Tái hiện được**: Soạn đề vẫn 60° và "AI soạn 100%", chốt theo 60° (thử ở "Chỉnh nháp"; "Soát lời giải" chưa thử) | **Lỗi** BUG-S4-02 | F2a-chinh-nhap, BUG-S4-02-soan-de-van-60-100, F2c-sau-chot |
| F3 | CR-S4-12 a: "bài khác" rồi bấm "Lớp 11" | **Tái hiện được**: danh sách trùng đúng trang 2 của "… lớp 11" (bs1-58…), bỏ qua 12 bài khớp nhất | **Lỗi** BUG-S4-03 | BUG-S4-03-nut-lop-ra-trang-2 |

## G. Thử lại lần 1 (máy chủ 38037e2 + web 3fcdf38)
Cách chạy: như trên, bản đóng băng HEAD `3954b76` (md5 6d70b063…), kho 3650 bài, 0 dòng bị từ chối, AI giả lập, Chromium ẩn 1280 / 390 px.

**Lưu ý bản dựng (NX-05):** jar đóng băng thiếu `lego/GRADE-MAP.json` nên mọi `POST /lego/sessions` trả 500 (`ExceptionInInitializerError` ở `LegoGrades`), màn "Soạn đề" không dùng được. Đã thử trên BẢN CHÉP jar được thêm đúng tệp đó lấy từ commit `3954b76` (mã không đổi); jar gốc không sửa. `pom.xml` có khai tệp này, nên nghi do lúc dựng (chưa xác định); cần dựng lại và kiểm trước khi giao bản này đi.

Tổng thử lại: 36 mục · Đạt 33 · Lỗi 1 · TBD 2

### G-A. Hai lỗi cũ (2 mục)
| Mục | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| BUG-S4-01 | đáp số 60°, "sửa đáp số thành 80°", Nhận, Hoàn tác, Chốt đề | màn và API về 60°, `aiComposed` false, đầu khối "AI soạn"; chốt được (giáo viên tổ chức kho rỗng để không vướng "trùng"), màn sau chốt ghi 60° | Đạt | R1-BUG-S4-01-hoan-tac, R1-BUG-S4-01-sau-chot |
| BUG-S4-03 | "thể tích khối chóp", "bài khác", bấm "Lớp 11" | danh sách trùng đúng trang đầu của phiên mới "thể tích khối chóp lớp 11" (bs1-0, bs1-2, …) | Đạt | R1-AC84-nut |

### G-B. Tiêu chí mới AC-S4-77…96 (20 mục)
| Mục | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| AC77 | "thể tích khối chóp, không lấy các bài lớp 12" + không dấu | thẻ Lớp 11 + Hình chóp + Thể tích; 12/12 dòng lớp 11 | Đạt | R1-AC77, R1-AC77b |
| AC78 | "không phải là lớp 12"; "không lấy lớp 12, lớp 11 thôi" | thẻ Lớp 11 | Đạt | R1-AC78, R1-AC78b |
| AC79 | từ thẻ Lớp 12: "bỏ lớp 12"; "bỏ các bài lớp 12" | mất thẻ lớp; thẻ Lớp 11 | Đạt | R1-AC79, R1-AC79b |
| AC80 | "các loại bài lớp 12" + không dấu | thẻ Lớp 12 | Đạt | R1-AC80, R1-AC80b |
| AC81 | "bỏ lọc lớp và tìm hình trụ" + không dấu; "không lọc lớp nữa"; "bo loc lop di" | 4/4 mất thẻ lớp; hai câu đầu có thẻ Hình trụ | Đạt | R1-AC81, b, c, d |
| AC82 | 6 câu "tru" / "lang tru" không dấu | 6/6 đúng thẻ như tiêu chí | Đạt | R1-AC82-1…6 |
| AC83 | trang 2, "tìm bài lớp 10" / "tim bai lop 10" / "không lấy bài lớp 10" | thẻ, 12 bài, trang giữ nguyên cả 3; hai câu đầu có "Kho chưa có bài lớp 10…"; câu "không lấy bài lớp 10" **không có câu này** | **Lỗi** BUG-S4-05 | R1-AC83, R1-AC83b, R1-AC83c, R1-BUG-S4-05-khong-co-cau-lop-10 |
| AC84 | trang 2, bấm nút "Lớp 11" / gõ "lớp 11" / "lop 11" | 3/3 danh sách ở trang đầu | Đạt | R1-AC84-nut, -go, -khongdau |
| AC85 | nháp AI, đổi đáp số 80°, nhận, "Tạo bản khác" ra lại đúng đề (lặp: Bỏ rồi "Tạo mới") | 60°, "AI soạn 100%". Nhánh "lượt giải hỏng" không dựng được với AI giả lập (chỉ kiểm nhánh giải được) | Đạt | R1-AC85-tao-lai |
| AC86 | AI giả lập không dựng đề xuất từ "thay đề bằng: …" (trả câu hỏi lại). Thử cùng luật: gõ trọn đề đích kèm "đổi SA thành a/2", nhận nguyên văn | đề bằng đúng chữ đã gõ; `aiComposed` false | Đạt | R1-AC86-de-thay-co-go |
| AC87 | "sửa đáp số thành 80°", nhận, Hoàn tác, chốt | 60°, "AI soạn", chốt 60°. Câu không dấu "sua dap so thanh 80°": AI giả lập không hiểu (chỉ nhận chữ có dấu), chưa kiểm được | Đạt | R1-BUG-S4-01-hoan-tac, -sau-chot |
| AC88 | "Dùng bài" `lop11-056`, E1, E2 | "Từ tài liệu · có bước AI bổ sung"; "Từ tài liệu"; "AI soạn"; `solutionOrigin` mixed / source / ai; bản nháp không có tên tài liệu, trang | Đạt | R1-AC88-tron, -tailieu, -ai |
| AC89 | 390 px, "bỏ lọc lớp" + "bo loc lop" | câu hỏi hình hiện đúng 1 lần; không "chưa nhận ra" | Đạt | R1-AC89-390, R1-AC89b-390 |
| AC90 | lọc Lớp 12, "Tạo mới với AI" (ra đề lớp 11), 1280 và 390 | đúng câu "Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng.", dưới tiêu đề "Bản nháp", trên chữ đề, màu cảnh báo, không cần mở trao đổi; bản nháp không có thẻ lớp | Đạt | R1-AC90-canh-bao-1280, -390 |
| AC91 | tải lại; bỏ thẻ lớp; đổi thẻ cho khớp (Lớp 11); bỏ nháp | còn sau tải lại (cả hai cỡ); ba cách đều mất dòng; tin trong trao đổi còn | Đạt | R1-AC91-sau-tai-lai-*, R1-AC91-mat-* |
| AC92 | nạp kho với tệp lớp 10 dòng (bản sao ở thư mục tạm), chạy bằng jar `--geo.lego.import=true` vào `geo_e2e` thay `make lego-import` (cấm maven) | thoát mã 1, "3640 bài của kho không có dòng lớp trong tệp: giữ lớp cũ"; lọc Lớp 11 vẫn 12/12 dòng lớp 11 | Đạt | R1-AC92-loc-lop11-sau-nap |
| AC93 | đang mở bài kho lớp 11, AI tạo trả đúng chữ đề đó | AI giả lập không trả được chữ đề của bài kho nào; chưa thấy ca tự động mang tên này. Người gỡ: Dev BE thêm kịch bản giả lập / ca API | TBD | — |
| AC94 | đề AI không tính được lớp từ nhãn, chữ đề đọc ra lớp 12 | AI giả lập chỉ dựng đề lớp 11 từ nhãn; chưa thấy ca tự động mang tên này. Người gỡ: Dev BE | TBD | — |
| AC95 | "hình trụ, bỏ lớp"; "bỏ lớp sơn trên hình trụ" | mất thẻ lớp; thẻ Lớp 11 còn | Đạt | R1-AC95, R1-AC95b |
| AC96 | "khối 12 mặt cầu" | thẻ Lớp 12, 12 gợi ý | Đạt | R1-AC96 |

### G-C. PO-120, PO-119 điểm 3 (4 mục)
| Mục | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| PO-120.1a | "bo de lop 12" | thẻ Lớp 12 | Đạt | R1-C-bode12 |
| PO-120.1b | "bo cau hoi lop 11" | thẻ Lớp 11 | Đạt | R1-C-bocauhoi11 |
| PO-120.2 | đang Lớp 12, "loại bỏ lớp 12" | thẻ Lớp 11 | Đạt | R1-C-loaibo |
| AC44 | mở `bs2-118` | "Chưa so bằng máy", "nhiều đáp án"; không "Đề không có đáp án để so", không khớp đáp án | Đạt | R1-C-D-bs2-118 |

### G-D. Hồi quy (10 mục)
| Mục | Thử gì | Thấy gì | Phán quyết | Ảnh (.png) |
|--|--|--|--|--|
| AC07 | "lớp 11" | thẻ Lớp 11 + câu hỏi hình | Đạt | R1-D-lop11 |
| AC13 | "thể tích khối chóp lớp 11" rồi "lớp 10" | đúng câu; thẻ, danh sách giữ | Đạt | R1-D-lop10 |
| AC17 | "lớp 11" rồi "lớp 11 và 12" | gỡ thẻ, "Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp." | Đạt | R1-D-11va12 |
| AC30 | "Tạo mới với AI" | "AI soạn 100%", `aiComposed` true | Đạt | R1-D-ai-soan-100 |
| AC33 | nhận nguyên văn "đổi SA thành a/2" | vẫn "AI soạn 100%" | Đạt | R1-D-sua-de-ai-soan |
| AC37 | `ck5-t1`: icon từng bước | 3 icon AI, 2 icon tài liệu; không lỗi công thức | Đạt | R1-C-D-ck5-t1 |
| AC01 | thẻ lớp trên bài E1 | "Lớp 11" | Đạt | R1-C-D-lop11c7-ttsv-p15-vd16 |
| bosung1 | `bs1-47` | Lớp 11; lời giải theo đề gốc; khớp đáp án | Đạt | R1-C-D-bs1-47 |
| bosung2 | `bs2-6` | Lớp 11; khớp + "Nghi đáp án của đề sai" | Đạt | R1-C-D-bs2-6 |
| E1 | ô nhập ở 390 px | ô nhập và nút Gửi trong màn đầu; rộng trang 390 | Đạt | R1-D-o-nhap-390 |

## H. Thử lại lần 2 (máy chủ bc8a71b + web 7cd5230)
Cách chạy: app do phiên chính bật (web 5195, API 8095, CSDL `geo_e2e`, kho 3650 bài, AI giả lập); Chromium ẩn 1280 / 390 px; không tắt, bật, dựng lại, không đặt lại CSDL. Tài khoản giáo viên riêng (nạp sẵn, tổ chức có kho): `00000000-0000-7000-8002-000862003804` (làn chính); lượt kiểm mục 21 và hồi quy dùng thêm `…000862003801`, `…802`, `…803`, `…805`. Mở đúng bài kho bằng cách chỉ thay danh sách gợi ý của phiên mình. Ảnh tên `R2-<mục>-…png`.

Tổng thử lại lần 2: 29 mục · Đạt 26 · Lỗi 1 · TBD 2

| Số | Tiêu chí | Bài / thao tác | Chuẩn | Thấy | Kết quả | Ảnh (.png) |
|--|--|--|--|--|--|--|
| 1 | AC97 | mở bs2-63; lặp bs2-57 | thấy dòng báo ngay trên chữ đề. — dòng báo (BR-S4-16): "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." | bs2-63: "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (detail, ngay trên chữ đề: có); bs2-57: "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (detail, ngay trên chữ đề: có); so === true | Đạt | R2-01-bs2-63-mo-bai, R2-01-bs2-57-mo-bai |
| 2 | AC98 | lop11-056: mở bài, "Dùng bài này" | không có dòng báo, cả khi mở bài lẫn trên bản nháp. | mở bài: không có dòng báo; bản nháp: không có dòng báo | Đạt | R2-02-lop11-056-mo-bai, R2-02-lop11-056-ban-nhap |
| 3 | AC99 | bs2-63: "Dùng bài này", chưa đổi chữ đề | bản nháp có dòng báo ngay trên chữ đề. — dòng báo (BR-S4-16): "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." | "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (draft, ngay trên chữ đề: có) | Đạt | R2-03-bs2-63-ban-nhap |
| 4 | AC100 | (a) bs2-63 nháp: "Thêm ý: Tính thể tích khối chóp." rồi "Nhận"; (b) bs1-0 nháp: "đổi AB thành 3a" rồi "Nhận" (đề AI viết lại) | dòng báo không còn. (suy từ "còn giữ nguyên chữ đề đó". Riêng hoàn tác về đúng chữ đề gốc, bỏ qua khác biệt khoảng trắng, thì dòng báo hiện lại: PO-120 điểm 5) | (a) sau Nhận 0 dòng báo (đề đổi: true), Hoàn tác về đề gốc thì 1 dòng báo; (b) đề đổi: true, sau Nhận 0 dòng báo | Đạt | R2-04-bs2-63-sua-de, R2-04-bs2-63-hoan-tac, R2-04-bs1-0-ai-viet-lai |
| 5 | AC101 | phiên gợi ý thật "thể tích khối, làm tròn, lớp 11", "bài khác" 48 lần tới khi có bs2-57 (bs2-63 không lên được gợi ý vì không có nhãn hình) | thẻ không có dòng báo. | thẻ: "Móng băng hay còn được gọi là móng nền, móng nhà chính là những kết cấu kỹ thuật cơ bản nh…"; dòng báo trong thẻ: 0; chữ "app chưa hiện hình" trong thẻ: không | Đạt | R2-05-the-goi-y-bs2-57 |
| 6 | AC103 | 390 px, bs2-63: mở bài rồi "Dùng bài này", không bấm mở gì thêm | không bấm mở thêm gì vẫn thấy dòng báo ngay trên chữ đề (không nằm trong "Trao đổi" hay phần gấp), không tràn ngang. | mở bài: "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (detail, ngay trên chữ đề: có), trong phần gấp: không, trang 390/390; bản nháp: "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (draft, ngay trên chữ đề: có), phần gấp: không, trang 390/390 | Đạt | R2-06-bs2-63-mo-bai-390, R2-06-bs2-63-ban-nhap-390 |
| 7 | AC102 | bs2-63: mở bài, "Dùng bài này"; đếm ảnh / khung ảnh / ảnh vỡ | không có ảnh, khung ảnh hay ảnh vỡ nào của tài liệu; chỉ có dòng báo. | mở bài: img/figure/canvas 0, ảnh vỡ 0, thẻ img cả trang 0; bản nháp: 0, 0, 0; lượt gọi tệp hình: 0; dòng báo 1 và 1 | Đạt | R2-01-bs2-63-mo-bai, R2-03-bs2-63-ban-nhap |
| 8 | AC104 | bs1-0 (có cờ, chưa có tệp hình; đề có "hình vẽ": không): mở bài, "Dùng bài này" | vẫn có dòng báo ở cả hai chỗ. Áp cho mọi bài có cờ, không phân loại bài "dựa vào hình" hay "tham khảo". — dòng báo (BR-S4-16): "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." | mở bài: "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (detail, ngay trên chữ đề: có); bản nháp: "Đề gốc có hình vẽ; app chưa hiện hình của tài liệu." (draft, ngay trên chữ đề: có) | Đạt | R2-08-bs1-0-mo-bai, R2-08-bs1-0-ban-nhap |
| 9 | AC62 | thẻ Lớp 11 (gõ "thể tích khối chóp lớp 11") rồi gõ câu có dấu và không dấu | thẻ "Lớp 11", danh sách, thứ tự và trang không đổi; thấy "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.". | "không lấy bài lớp 10": "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; thẻ/danh sách/trang giữ nguyên (12 bài) · "khong lay bai lop 10": "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; thẻ/danh sách/trang giữ nguyên (12 bài) | Đạt | R2-09-khong-lay-lop-10-codau, R2-09-khong-lay-lop-10-khongdau |
| 10 | AC83 | trang 2 của "chứng minh đường thẳng vuông góc với mặt phẳng hình chóp", gõ 4 câu (mỗi câu một phiên) | các thẻ, 12 bài đang xem và số trang giữ nguyên; thấy "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11." với cả ba câu, kể cả dạng "không lấy bài lớp 10". | "tìm bài lớp 10": "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; thẻ/danh sách/trang giữ nguyên (12 bài) · "tim bai lop 10": "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; thẻ/danh sách/trang giữ nguyên (12 bài) · "không lấy bài lớp 10": "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; thẻ/danh sách/trang giữ nguyên (12 bài) · "khong lay bai lop 10": "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11."; thẻ/danh sách/trang giữ nguyên (12 bài) | Đạt | R2-10-trang2-lop10-1, R2-10-trang2-lop10-2, R2-10-trang2-lop10-3, R2-10-trang2-lop10-4 |
| 11 | AC105 | mỗi câu một phiên mới: bo de lop 12, bo cau hoi lop 11, bo bai tap lop 12; đối chứng có dấu "bỏ đề lớp 12" | hiểu là "bộ …" nên LỌC đúng lớp nêu trong câu: lần lượt thẻ "Lớp 12", "Lớp 11", "Lớp 12". Bản có dấu "bỏ đề lớp 12" vẫn LOẠI lớp 12 (thẻ "Lớp 11"). | "bo de lop 12" → "Lớp 12" · "bo cau hoi lop 11" → "Lớp 11" · "bo bai tap lop 12" → "Lớp 12" · "bỏ đề lớp 12" → "Lớp 11" | Đạt | R2-11-bo-1, R2-11-bo-2, R2-11-bo-3, R2-11-bo-4 |
| 12 | AC106 | đang có thẻ "Lớp 12" (gõ "lớp 12"), rồi gõ có dấu và không dấu | LOẠI lớp 12, thấy thẻ "Lớp 11" (không phải chỉ bỏ lọc như "bỏ lớp 12" ở AC-S4-79). | trước Lớp 12; "loại bỏ lớp 12" → "Lớp 11" · trước Lớp 12; "loai bo lop 12" → "Lớp 11" | Đạt | R2-12-loai-bo-1, R2-12-loai-bo-2 |
| 13 | AC107 | lop11-056 "Dùng bài" → "Chốt đề" → mở bản lưu ở "Tìm đề" (gõ "S.ABC đáy đều chứng minh vuông góc lớp 11") | đầu khối lời giải theo nguồn từng bước của bài kho: "Từ tài liệu · có bước AI bổ sung", không phải "AI soạn". | đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; so === true; API solutionOrigin mixed | Đạt | R2-13-ban-luu-mo |
| 14 | AC136 | bản lưu trên: "Dùng bài này" | đầu khối trên bản nháp là "Từ tài liệu · có bước AI bổ sung", cùng đầu khối đã thấy khi mở bản lưu ở "Tìm đề". | đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; so === true; cùng đầu khối lúc mở: true | Đạt | R2-14-ban-luu-dung-bai |
| 15 | AC109 | lop11-056: "Dùng bài này" | đầu khối "Từ tài liệu · có bước AI bổ sung", băng vàng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; không còn chữ "Lời giải của AI". | đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải" (lớp CSS "ai", màu rgb(28, 28, 30)); chữ "Lời giải của AI" trên bản nháp: không có | Đạt | R2-15-lop11-056-dung-bai |
| 16 | AC110 | bản nháp lop11-056 ở 390 px | đọc được trọn câu "Có bước AI soạn — thầy cô kiểm lại cả lời giải" (được xuống dòng). | băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; khung 316×63 px, mép phải 353/390, scrollWidth/clientWidth 312/312, white-space normal, trang rộng 390 | Đạt | R2-16-bang-390 |
| 17 | AC111 | lop11c7-ttsv-p15-vd16: "Dùng bài này" | đầu khối "Từ tài liệu", băng xanh "Lời giải theo đề gốc". | đầu khối "Từ tài liệu"; băng "Lời giải theo đề gốc" (lớp CSS "nguon", màu rgb(28, 28, 30)) | Đạt | R2-17-lop11c7-ttsv-p15-vd16 |
| 18 | AC112 | thithu-2025-haugiang1-tn4: "Dùng bài này" | đầu khối "AI soạn", băng vàng "Lời giải của AI — cần thầy cô kiểm lại". | đầu khối "AI soạn"; băng "Lời giải của AI — cần thầy cô kiểm lại" (lớp CSS "ai", màu rgb(28, 28, 30)) | Đạt | R2-18-thithu-2025-haugiang1-tn4 |
| 19 | AC113 | FX-S10: gõ đề hình chóp + câu hỏi góc, "Tạo mới với AI" | đầu khối "AI soạn 100%", băng vàng "Lời giải của AI — cần thầy cô kiểm lại". | đầu khối "AI soạn 100%"; băng "Lời giải của AI — cần thầy cô kiểm lại" (lớp CSS "ai", màu rgb(28, 28, 30)); API aiComposed true | Đạt | R2-19-ai-soan-100 |
| 20 | AC114 | bản nháp lop11-056 ("Dùng bài này"), bấm "Báo sai" | đầu khối giữ nguyên, băng đổi thành "Có thầy cô báo sai, cần kiểm lại". | trước: đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; bộ đếm "0/3 thầy cô đã kiểm"; sau: đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có thầy cô báo sai, cần kiểm lại"; bộ đếm "0/3 thầy cô đã kiểm" | Đạt | R2-20-truoc-bao-sai, R2-20-sau-bao-sai |
| 21 | AC115 | l11d7-62 (trộn): 3 tài khoản bấm "Tôi đã kiểm, đúng", tài khoản thứ tư "Dùng bài này" | đầu khối giữ nguyên, băng "Lời giải đã được N thầy cô kiểm" thay câu của bảng. | đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Lời giải đã được 3 thầy cô kiểm"; bộ đếm "null"; N=3 | Đạt | R2-21-du-3-luot |
| 22 | AC116 | bản nháp trên (đủ 3 lượt), bấm "Báo sai" | băng "Có thầy cô báo sai, cần kiểm lại", không phải "Lời giải đã được N thầy cô kiểm". | đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có thầy cô báo sai, cần kiểm lại"; bộ đếm "0/3 thầy cô đã kiểm" | Đạt | R2-22-du-luot-va-bao-sai |
| 23 | AC117 | lop11-056: mở bài ở "Tìm đề" (không "Dùng bài") | băng vẫn là "Có phần AI soạn … thầy cô kiểm lại các bước có biểu tượng AI" (PO-100, câu theo PO-112), không phải câu của bản nháp. | đầu khối "Từ tài liệu: 18 de on tap kiem tra cuoi ki 2 toan 11 nam 2023 2024 70 tn 30 tl, Câu 3, trang 79 · có bước AI bổ sung"; băng "Có phần AI soạn (ý a, b) — thầy cô kiểm lại các bước có biểu tượng AI" (lớp CSS "ai", màu rgb(28, 28, 30)) | Đạt | R2-23-lop11-056-mo-bai |
| 24 | AC120 | "Tạo mới với AI" với thẻ chỉ có câu hỏi "Mặt cầu gắn với đa diện" (C.MC) | "Lớp 12 · chương trình cũ". | không dựng được đề theo Given: (1) "Tạo bài hình chóp … đáy tam giác đều" + "Tính bán kính mặt cầu" và (2) "hình chóp, tính bán kính mặt cầu": AI giả lập lỗi, màn "Chưa tạo được bài, thử lại" (503); (3) đáy tam giác cân + C.MC: ra đề có 2 ý lớp 11 (chứng minh vuông góc, góc giữa hai mặt phẳng), không phải "ý duy nhất". Lý do TBD: AI giả lập chỉ có đề mẫu đáy tam giác cân / hình vuông kèm sẵn ý lớp 11; có ca tự động `LegoGradeSaidTest.bareParentCodes` (không chạy trong lượt này). Phụ trách: Dev BE (thêm mẫu giả lập một ý bán kính mặt cầu) | **TBD** | R2-24-khong-tao-duoc-de-mc |
| 25 | AC121 | bản lưu từ đề giả lập mang câu hỏi C.MC, đề có 2 ý lớp 11; mở ở "Tìm đề" | "Lớp 11, 12", không còn là bài không có lớp. | thẻ lớp "Lớp 11, 12" (API grades [11,12]); chưa tính là Đạt vì Given dựa trên bài của AC-S4-120 chưa dựng được, không tách được lớp 11 đến từ ý thêm hay từ hình. Lý do TBD: phụ thuộc mục 24; có ca tự động `LegoGradeSaidTest.bareParentCodes` (không chạy trong lượt này). Phụ trách: Dev BE | **TBD** | R2-25-ban-luu-the-lop, R2-25-de-ai-gia-lap-co-hai-y |
| 26 | (mục G) công thức dài ở 390 px | bản nháp lop11-056, 390 px: đo 53 công thức và khối lời giải | cuộn ngang trong khối đọc được hết công thức, cả trang không cuộn ngang (đề bài K-GEOSOL150) | 7 công thức vượt mép khung (nhiều nhất 153 px); khối lời giải overflow-x auto, scrollWidth/clientWidth 468/314, cuộn tới cuối (154 px) thấy hết phần cuối cả 7; trang 390/390 | Đạt | R2-26-cong-thuc-390, R2-26-khoi-cuon-dau-390, R2-26-khoi-cuon-cuoi-390 |
| 27 | Hồi quy 1 | "Tìm đề" → mở bài → "Dùng bài này" → sửa đề → "Nhận" → "Hoàn tác" → "Chốt đề" (bs1-0: tự luận 2 ý, "đổi AB thành 3a"; đối chứng bs2-63: "Thêm ý: …") | sửa được, hoàn tác về đúng đề gốc, chốt được | bs1-0: đề đổi true, hoàn tác về gốc true, "Chốt đề" MỜ, không chốt được; bs2-63: đổi true, về gốc true, chốt được | **Lỗi** | R2-27-bs1-0-hoan-tac, R2-27-bs2-63-hoan-tac, R2-27-bs2-63-chot, R2-27-bs1-0-chot-mo |
| 28 | Hồi quy 2 | "Tạo mới với AI" → "sửa đáp số thành 80°" → "Nhận" → "Chốt đề" | tạo, nhận đề xuất, chốt được | "Đáp số (máy chưa kiểm): 60°" → "Đáp số (máy chưa kiểm): 80°"; sau chốt: đã lưu, "Đã lưu vào "Kho của tôi" Mới, chờ soát Đề đã chốt …", còn "80°": true | Đạt | R2-28-ai-nhan-chot |
| 29 | Hồi quy 3 | "hình chóp tứ giác đều thể tích": "Lớp 11" → bỏ lọc (thẻ Lớp → "Bỏ điều kiện này"; màn không có nút tên "Bỏ lọc lớp") → "Lớp 12" → bỏ lọc | lọc đúng lớp, bỏ lọc thì về danh sách ban đầu | chưa lọc: 12 thẻ/khớp 42; bs1-0 "Lớp 11", bs1-2 "Lớp 11", bs1-3 "Lớp 11" · Lớp 11: 12 thẻ/khớp 39; bs1-0 "Lớp 11", bs1-2 "Lớp 11", bs1-3 "Lớp 11" · bỏ lọc: 12 thẻ/khớp 42; bs1-0 "Lớp 11", bs1-2 "Lớp 11", bs1-3 "Lớp 11" · Lớp 12: 3 thẻ/khớp 3; l12d4-15 "Lớp 12 · chương trình cũ", l12d4-16 "Lớp 12 · chương trình cũ", official-2017-tn17-101-tn31 "Lớp 12 · chương trình cũ" · bỏ lọc 2: 12 thẻ/khớp 42; bs1-0 "Lớp 11", bs1-2 "Lớp 11", bs1-3 "Lớp 11" | Đạt | R2-29-lop11, R2-29-lop12, R2-29-bo-loc |

**BUG-S4-05: đã sửa** (mục 9, 10: cả bản có dấu và không dấu đều trả đúng câu, thẻ / 12 bài đang xem giữ nguyên).

Ghi chú AC-S4-108 (không tính vào 29 mục): không dựng được trên màn (nút "Sửa lời giải" mờ, "Sắp có"); có ca tự động `LegoStepSolutionIT.differentSavedSolutionHasOwnOrigin` (không chạy trong lượt này).

**Cờ còn lại trên `geo_e2e` sau lượt này:** `lop11-056` bị báo sai (mục 20; AC-S4-114 đòi đúng bản nháp này, bấm sau khi Helen đã ghi xong lượt), `l11d7-62` đủ 3 lượt "đúng" rồi bị báo sai (mục 21, 22). Băng "Có thầy cô báo sai, cần kiểm lại" hiện ở mọi bài cùng đề cùng lời giải. `ck5-o58`, `ck5-o61` không đụng.

Hai dòng TBD của mục G (v1.01): AC-S4-93, AC-S4-94 **giữ TBD**: AI giả lập của bản dựng này vẫn chỉ có đề mẫu chóp đáy tam giác cân / hình vuông (lớp 11), không trả được đúng chữ đề một bài kho (AC93) hay đề đọc ra lớp 12 (AC94). Phụ trách: Dev BE (kịch bản giả lập / ca API).

### Lỗi mới (lượt 2)
#### BUG-S4-06 (vừa, cần PO xác nhận phạm vi) · Bài tự luận nhiều ý "Dùng bài" xong thì "Chốt đề" mờ
- Bước: gõ "thể tích khối chóp tứ giác đều" → mở `bs1-0` → "Dùng bài này".
- Mong đợi: chốt được đề lấy nguyên từ kho đã có lời giải theo đề gốc (hoặc màn nói rõ còn thiếu gì và có cách làm tiếp).
- Thực tế: "Chốt đề" mờ ngay, cả trước lẫn sau khi sửa đề rồi hoàn tác. Màn ghi "Máy không tính lại được. Thầy cô xem kỹ lời giải trước khi chốt." nhưng không chốt được. "Tạo lời giải với AI" (API `solve` 200, AI giả lập) không đổi gì, nút vẫn mờ. Bản nháp và `GET …/items/bs1-0` đều `answer` = null (đáp số nằm ở từng ý); web chỉ cho chốt khi có `answer` và `solution`. `lop11-056` (có đáp số chung), `bs2-63` chốt được.
- Phạm vi: không tìm thấy tiêu chí SOL-S4 nêu thẳng; điều kiện nút có từ K-GEOUX16 (26/12), không phải do bản sửa lượt này. Chưa đếm bao nhiêu bài kho không có đáp số chung. Chưa thử với AI thật.
- Ảnh: `R2-27-bs1-0-hoan-tac.png`, `R2-27-bs1-0-chot-mo.png`, `R2-27-bs1-0-sau-tao-loi-giai.png`.

### Nhận xét (lượt 2)
- NX-06 390 px: công thức dài cuộn được nhưng cả khối lời giải cuộn chung (chữ thường trôi theo) và không có dấu hiệu nào cho biết còn cuộn ngang.
- NX-07 Màn không có nút tên "Bỏ lọc lớp"; bỏ lọc bằng thẻ "Lớp …" → "Bỏ điều kiện này" hoặc gõ chữ.
- NX-08 Mục 5 dùng `bs2-57` thay `bs2-63`: `bs2-63` không có nhãn hình nên không lên được danh sách gợi ý thật.

## I. Lượt 3 (29/12): thử lại lô PO-124, phần bản lưu

Cách chạy: app do phiên điều phối bật 06:24 (web `fd14cf2` cổng 5195, máy chủ `bc8a71b` cổng 8095, CSDL `geo_e2e` mới đặt lại, kho 3.650 bài, AI giả lập); Chromium ẩn 1280 px (lượt này không chạy 390 px); không tắt, bật, dựng lại. Tài khoản `00000000-0000-7000-8002-000862003801…805` (ghi tắt …801…805). Giờ chạy 06:28 – 06:34. Mở bài / bản lưu bằng cách chỉ thay danh sách gợi ý của phiên mình bằng đúng mã; mã `gv-` lấy từ tìm kiếm thật. Ảnh tên `R3-…png`.

**Đạt 19 · Lỗi 2 · TBD 1 · Ghi nhận 2** (22 mục; "Ghi nhận" là hai ý (c), (d) nằm trong I-20, không tính vào Đạt / Lỗi)

| Mục | Tiêu chí | Bước đã bấm (bài, tài khoản) | Mong đợi | Thực tế (chữ trên màn) | Kết quả | Ảnh (.png) |
|--|--|--|--|--|--|--|
| I-01 | AC137 | "Dùng bài này" `bs1-0` (tk …804) | nút "Chốt đề" bật. | "Chốt đề" bật; không có đề xuất chờ; bản nháp có lời giải | Đạt | R3-I01-bs1-0-nut-bat |
| I-02 | AC138 | bản nháp trên, bấm "Chốt đề" | đề được lưu. | "Đã lưu vào "Kho của tôi"" · "Đề đã chốt"; tìm ở "Tìm đề" ra được bản lưu | Đạt | R3-I02-bs1-0-da-luu |
| I-03 | AC139 | chỗ ô đáp số trên bản nháp `bs1-0` | màu vàng như "máy chưa kiểm", đúng chữ "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." | "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải."; nền vàng rgb(255,239,194), viền trái rgb(138,83,0), đúng bằng màu ô "Đáp số (máy chưa kiểm):" | Đạt | R3-I03-bs1-0-cau-vang |
| I-04 | AC140 | màn sau chốt `bs1-0` | thấy "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." | "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (cùng màu vàng) | Đạt | R3-I04-bs1-0-sau-chot |
| I-05 | AC141 | "Dùng bài này" `lop11-056` → "Chốt đề" (tk …804) | vẫn hiện đáp số, không có câu "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." ở cả hai màn. | "Đáp số (máy chưa kiểm): a) chứng minh; b) 8a√22/33" ở bản nháp và ở màn sau chốt; không có câu "Bài không có đáp số chung …" ở cả hai | Đạt | R3-I05-lop11-056-ban-nhap, R3-I05-lop11-056-da-chot |
| I-06 | AC142 | `bs1-0` "Dùng bài này" → nhắn "đổi AB thành 3a", chưa bấm "Nhận" (tk …801) | "Chốt đề" mờ. | Không có nút "Chốt đề" nào trên màn (không phải nút mờ): khi đề xuất đang chờ, khối bản nháp chỉ còn đề và câu "Bài không có đáp số chung …", dưới là khối đề xuất "Nhận / Sửa tay / Bác / Hoàn tác". Không chốt được | **Lỗi** | R3-I06-de-xuat-cho-nut-mo |
| I-07 | AC143 | tiếp đó bấm "Nhận" (đề đổi, lời giải thành cũ, bản nháp không còn lời giải) | "Chốt đề" mờ. | "Chốt đề" mờ; "Lời giải cũ, chưa cập nhật theo đề mới" · "Tạo lại lời giải cho đề mới rồi mới chốt được đề." | Đạt | R3-I07-sau-nhan-doi-de |
| I-08 | AC144 | mở bản lưu của I-02 ở "Tìm đề" (tk …804; mã `gv-` lấy từ tìm kiếm thật) | mở được, có đề và lời giải, không báo lỗi. | Mở được, có đề và lời giải, đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc", không báo lỗi. Ô đáp số: KHÔNG có ô nào và không có câu nào (đề xong là tới "Từ tài liệu") | Đạt | R3-I08-bs1-0-ban-luu-tim-de |
| I-09 | AC145 | "Kho của tôi" → thẻ bài vừa lưu → "Soát lời giải" | mở được, có đề và lời giải, không báo lỗi. | Mở được, không báo lỗi. Trang chi tiết chỉ có đề (nhãn "Cần xem lại", "AI soạn"; "Hãy duyệt lời giải trước"), KHÔNG có lời giải, không có ô đáp số, không có câu nào; lời giải xem được sau khi bấm "Soát lời giải" ("Lời giải · v1"), trang đó cũng không có câu "Bài không có đáp số chung …" (xem NX-09) | Đạt | R3-I09-bs1-0-kho-cua-toi, R3-I09-bs1-0-kho-soat-loi-giai |
| I-10 | AC146 | `lop11-021` "Dùng bài này" → "sửa đáp số thành 80°" → "Nhận" → "Chốt đề" → mở bản lưu ở "Tìm đề" (tk …802) | "Đáp số (máy chưa kiểm):" (màu vàng) cùng số mới. | "Đáp số (máy chưa kiểm): 80°", màu vàng | Đạt | R3-I10-lop11-021-doi-dap-so, R3-I10-lop11-021-ban-luu-tim-de |
| I-11 | AC147 | khối lời giải của bản lưu I-10 | đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc" (không đổi vì đáp số mới). | đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc" | Đạt | R3-I11-lop11-021-ban-luu-khoi-loi-giai |
| I-12 | AC148 | `lop11c7-ttsv-p15-vd16` chốt nguyên văn (tk …803) → mở bản lưu ở "Tìm đề" | ô đáp số ghi "Đáp số (máy chưa kiểm):". | "Đáp số (máy chưa kiểm): C" (vàng) | Đạt | R3-I12-vd16-ban-luu |
| I-13 | AC149 | bản lưu của `thithu-2025-haugiang1-tn4` (tk …803): chủ nhân bấm "Tôi đã kiểm, đúng"; thử tk …801, …802, …804 mở cùng mã; thử bản lưu `vd16` (không có nút kiểm) | ô đáp số vẫn ghi "Đáp số (máy chưa kiểm):". | Chỉ lên được "1/3 thầy cô đã kiểm", nút mờ ngay sau đó; tài khoản khác gọi mã bản lưu → 404. Không dựng được "đủ lượt" trên màn. Ở 1/3 nhãn vẫn "Đáp số (máy chưa kiểm): C". Ca đơn vị đang phủ: `PO-124 điểm 2: đáp số của bản lưu gv- luôn là "máy chưa kiểm"; bài kho giữ nguyên` (`app/web/src/features/s2e4/lego/logic.test.ts:394`, không chạy trong lượt này). Gỡ: Dev BE (dữ liệu đủ lượt kiểm cho một bản lưu) hoặc PO nhận ca đơn vị | TBD | R3-I13-haugiang-chu-nhan-kiem-1-luot |
| I-14 | AC150 | mở bài kho `lop11-021` ở "Tìm đề"; đối chứng bài kho có đáp số `lop11c7-ttsv-p15-vd16` | nhãn đáp số như trước khi có luật này. | `lop11-021`: không có ô đáp số (bài không có đáp số chung), như trước. `vd16`: "Đáp số: C" (xanh), không có "máy chưa kiểm" | Đạt | R3-I14-kho-lop11-021, R3-I14-kho-lop11c7-ttsv-p15-vd16 |
| I-15 | AC155 | `lop11-056` chốt nguyên văn → mở bản lưu ở "Tìm đề" (tk …804) | băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải", không có chữ "biểu tượng AI". | đầu khối "Từ tài liệu · có bước AI bổ sung"; băng "Có bước AI soạn — thầy cô kiểm lại cả lời giải"; không có chữ "biểu tượng AI" trong cả khối | Đạt | R3-I15-lop11-056-ban-luu-bang |
| I-16 | AC156 | bản lưu nguyên văn `lop11c7-ttsv-p15-vd16` (tk …803) | đầu khối "Từ tài liệu", băng "Lời giải theo đề gốc". | đầu khối "Từ tài liệu"; băng "Lời giải theo đề gốc" | Đạt | R3-I16-vd16-ban-luu-bang |
| I-17 | AC157 | bản lưu nguyên văn `thithu-2025-haugiang1-tn4` (tk …803) | đầu khối "AI soạn", băng "Lời giải của AI — cần thầy cô kiểm lại". | đầu khối "AI soạn"; băng "Lời giải của AI — cần thầy cô kiểm lại" | Đạt | R3-I17-haugiang-ban-luu |
| I-18 | AC158 | cuối khối lời giải của bản lưu I-15 | giữ dòng "Nguồn: Đề thầy cô đã lưu". | "Nguồn: Đề thầy cô đã lưu" | Đạt | R3-I18-lop11-056-ban-luu-nguon |
| I-19 | AC159 | `lop11-056` "Dùng bài này" → "sửa đáp số thành 80°" → "Sửa tay" thành "a) chứng minh; b) 5a" → "Nhận" → "Chốt đề" → "Tìm đề" (tk …801) | đầu khối vẫn "Từ tài liệu · có bước AI bổ sung". Ca tự động `LegoStepSolutionIT.changedAnswerKeepsOriginOfItem`. | đầu khối "Từ tài liệu · có bước AI bổ sung" (băng "Có bước AI soạn — …"); "Đáp số (máy chưa kiểm): a) chứng minh; b) 5a". (Gõ thẳng "sửa đáp số ý b thành 5a" thì AI giả lập hỏi lại "Cô muốn chỉnh phần nào của đề…", nên đi đường "Sửa tay") | Đạt | R3-I19-lop11-056-sua-tay, R3-I19-lop11-056-doi-dap-so-da-chot, R3-I19-lop11-056-ban-luu-sau-doi |
| I-20 | AC160 | (a) "Dùng bài này" `lop11-056`; (b) "Tạo mới với AI" (đề S.ABC tam giác cân, góc (AHK)-(ABC)); (c) chốt đề (b), mở bản lưu, "Dùng bài này"; (d) "Tạo mới" → "sửa đáp số thành 80°" → "Nhận" | không có thẻ vàng "AI soạn (giả lập)"; thẻ này chỉ hiện trên bản nháp do "Tạo mới với AI" tạo ra (đối chứng). | (a) không có thẻ: đúng. (b) có thẻ "AI soạn (giả lập)": đúng. GHI NHẬN (c): mở bản lưu ở "Tìm đề" không có thẻ, bấm "Dùng bài này" thì bản nháp CÓ thẻ vàng "AI soạn (giả lập)". GHI NHẬN (d): sau "Nhận" thẻ MẤT, đầu khối đổi "AI soạn 100%" thành "AI soạn" | Đạt | R3-I20-a-bai-kho-khong-co-the, R3-I20-b-tao-moi-co-the, R3-I20-c-ban-luu-dung-bai, R3-I20-d-tao-moi-doi-dap-so |
| I-21 | NG (soát lần 4) | bản lưu `gv-` của `lop11-056` (I-15) → "Dùng bài này" → đổi đáp số thành "b) 7a" (chữ đề giữ nguyên) → "Chốt đề" → mở lại ở "Tìm đề" và "Kho của tôi". Đối chứng: "Dùng bài này" bài kho `lop11-056`, "b) 9a" (rồi "11a"), "Chốt đề" (tk …804) | Đáp số mới được ghi, hoặc app nói rõ là không ghi | Màn sau chốt: "Đã lưu vào "Kho của tôi"" · "Đề đã chốt" · "Bài lấy nguyên từ kho nên không cộng thêm vào số bài của dạng." và "Đáp số (máy chưa kiểm): a) chứng minh; b) 7a". Mở lại ở "Tìm đề": đáp số CŨ "b) 8a√22/33". Không sinh bản lưu thứ hai (2 thẻ trước và sau; tìm kiếm vẫn 1 mã `gv-`). "Kho của tôi": chi tiết không hiện đáp số; "Soát lời giải" ghi "Đề ghi a) chứng minh; b) 7a". Đối chứng: "Trùng gần y hệt một bài đã có" · "Đề này đã lưu rồi nên không lưu thêm.", chỉ có nút "Dùng bài đã có"; nhưng "Đề ghi" ở "Soát lời giải" đổi thành 9a, rồi 11a | **Lỗi** | R3-I21-ban-nhap-dap-so-moi, R3-I21-sau-chot, R3-I21-mo-lai-tim-de, R3-I21-kho-cua-toi, R3-I21-kho-soat-loi-giai, R3-I21-doi-chung-bai-kho-chot, R3-I21-doi-chung-11a-bao-khong-luu, R3-I21-truoc-chot-11a, R3-I21-sau-chot-11a |
| I-22 | NG-14 | (a) bản lưu I-10 → "Dùng bài này"; (b) "Tạo mới" → "sửa đáp số thành 80°" → "Nhận" → "Chốt đề" → bản lưu ở "Tìm đề" → "Dùng bài này" (tk …805) | Số thầy cô tự gõ không mang nhãn "Đáp số:" trơn (PO-124 điểm 2) | (a) bản nháp: "Đáp số (máy chưa kiểm): 80°". (b) bản nháp sau "Nhận", màn sau chốt, "Tìm đề", bản nháp sau "Dùng bài": cả bốn nơi "Đáp số (máy chưa kiểm): 80°". Không nơi nào ghi "Đáp số:" trơn. Chưa thử được trường hợp phiên bản lời giải "đã kiểm" (AI giả lập chỉ cho "chưa kiểm") | Đạt | R3-I22-a-lop11-021-dung-bai-ban-nhap, R3-I22-b1-nhan-tren-ban-nhap, R3-I22-b2-sau-chot, R3-I22-b3-ban-luu-tim-de, R3-I22-b4-dung-bai-ban-nhap |

### Lỗi của lượt 3

#### BUG-S4-12 (đề nghị mức Cao) · Chốt lại bản lưu của mình chỉ đổi đáp số: màn báo đã lưu, bản lưu vẫn giữ đáp số cũ (I-21)
- Bước: `lop11-056` "Dùng bài này" → "Chốt đề" → mở bản lưu ở "Tìm đề" → "Dùng bài này" → "sửa đáp số thành 80°" → "Sửa tay" thành "a) chứng minh; b) 7a" → "Nhận" → "Chốt đề" → mở lại bản lưu ở "Tìm đề".
- Mong đợi: bản lưu mang đáp số mới, hoặc app nói rõ là không ghi.
- Thực tế: "Đã lưu vào "Kho của tôi"" · "Đề đã chốt", màn đã chốt hiện "b) 7a"; "Tìm đề" vẫn "Đáp số (máy chưa kiểm): a) chứng minh; b) 8a√22/33" (API `GET …/items/gv-…` cũng trả đáp số cũ); không có bản lưu thứ hai; "Soát lời giải" của "Kho của tôi" lại ghi "Đề ghi … b) 7a". Hai nơi lệch nhau. Trùng điểm "Lỗi có từ trước" ở REVIEW-CODE-S4 (`LegoSaveService.java:119-139`), nay đã thấy trên màn.
- Ảnh: R3-I21-sau-chot, R3-I21-mo-lai-tim-de, R3-I21-kho-soat-loi-giai.

#### BUG-S4-13 (đề nghị mức Vừa) · App nói "không lưu thêm" nhưng đáp số trong "Kho của tôi" vẫn bị ghi đè (I-21, đường đối chứng)
- Bước: đã có bản lưu `lop11-056` → "Dùng bài này" bài kho `lop11-056` → đổi đáp số thành "b) 11a" → "Nhận" → "Chốt đề" (không bấm gì thêm) → mở "Soát lời giải" của bản lưu cũ.
- Mong đợi: "Đề này đã lưu rồi nên không lưu thêm." thì bài đã lưu giữ nguyên.
- Thực tế: "Đề ghi" đổi từ "b) 9a" thành "b) 11a" (lần trước đó đổi từ 7a thành 9a), trong khi "Tìm đề" vẫn đáp số gốc. Hộp hỏi trùng không cho cách nào lưu đáp số mới (chỉ có "Dùng bài đã có").
- Ảnh: R3-I21-doi-chung-11a-bao-khong-luu, R3-I21-truoc-chot-11a, R3-I21-sau-chot-11a.

#### BUG-S4-14 (đề nghị mức Thấp) · Còn đề xuất chờ thì "Chốt đề" biến mất, không phải mờ (I-06)
- Bước: `bs1-0` "Dùng bài này" → nhắn "đổi AB thành 3a", chưa bấm "Nhận".
- Mong đợi (AC-S4-142, PO-124 điểm 1): nút "Chốt đề" mờ.
- Thực tế: không có nút "Chốt đề" trên màn. Ý chính (không chốt được) vẫn đạt; chọn một: Dev FE hiện nút mờ, hoặc BA sửa chữ tiêu chí.
- Ảnh: R3-I06-de-xuat-cho-nut-mo.

### Nhận xét lượt 3
- NX-09: bản lưu `bs1-0` ở "Tìm đề" ghi "Từ tài liệu" / "Lời giải theo đề gốc", còn "Kho của tôi" và "Soát lời giải" gắn "AI soạn" ("v1 · AI soạn"). Một lời giải, hai nguồn. Trang chi tiết "Kho của tôi" cũng không hiện lời giải lẫn đáp số (AC-S4-145 ghi "có đề và lời giải": đang tính Đạt vì xem được qua "Soát lời giải"; PO / BA soát).

## J · Lượt bấm 4 (bản cuối d7d9587) · K-GEOSOL171

App thử đang bật (web 5195, API 8095, AI giả lập, kho 3.650 bài, đặt lại 07:52). Chromium ẩn 1280 px. Ảnh `R4-<mục>-….png` cùng thư mục.

**Tổng: 17 mục · Đạt 15 · Lỗi 0 · TBD 0 · Ghi nhận 2.** Ngoài 17 mục: 1 lỗi mới BUG-S4-16 (đề nghị Vừa), thấy khi bấm J-07 và J-10; 2 ý ghi nhận NX-10, NX-11.

| Mục | Tiêu chí | Bước | Mong đợi | Thấy gì | Kết quả | Ảnh (R4-) |
|--|--|--|--|--|--|--|
| J-01 | AC181 | `lop11-021` "Dùng bài này", đổi đáp số 80°, "Chốt đề"; mở bản lưu ở "Tìm đề", "Dùng bài" | Bản nháp ghi "Đáp số (máy chưa kiểm):" 80° | Đúng: "Đáp số (máy chưa kiểm): 80°" (nút trên màn tên "Dùng bài này") | Đạt | J01-a, b, c, d |
| J-02 | AC182 | Bản nháp J-01, không đổi gì, "Chốt đề" | Màn sau chốt ghi "Đáp số (máy chưa kiểm):", không có "Chưa lưu thay đổi" | Đúng: nhãn kèm 80°, không câu báo | Đạt | J02-sau-chot |
| J-03 | AC172 | Mở lại bản lưu, "Dùng bài", đổi đáp số 70°, "Nhận", "Chốt đề" | Đúng câu báo, nguyên văn | Câu báo khớp nguyên văn story, kèm "(mã yêu cầu: …)"; API save 409 | Đạt | J03-cau-bao |
| J-04 | AC175 | Xem màn ngay sau J-03 | Vẫn ở bản nháp, số mới còn; không sang "đã chốt" | Bản nháp còn 70°, không có khối "Đề đã chốt" | Đạt | J04-ban-nhap-giu-70 |
| J-05 | AC176 | Mở lại bản lưu ở "Tìm đề" | Vẫn số cũ | 80° | Đạt | J05-tim-de-van-80 |
| J-06 | NỢ-SOL-S4-22 | Sau J-03: "Kho của tôi", "Soát lời giải" | Ghi sự thật | Dòng "Đề ghi" ghi **70°** (số bị từ chối) trong khi "Tìm đề" là 80°. Câu báo ("có thể đã đổi, thầy cô kiểm lại") tả đúng điều thấy. Hệ quả mới: BUG-S4-16 | Ghi nhận | J06-a, b |
| J-07 | Hướng dẫn của câu báo | Từ bản nháp bị từ chối: nhắn "thêm ý tính khoảng cách", "Sửa tay" thành "d) Xác định giao tuyến của (SAB) và (SCD).", "Nhận", "Chốt đề" | Lưu thành bản mới; "Tìm đề" có cả hai | Lưu được (`added: true`); "Tìm đề" có bản cũ (80°) và bản mới (4 ý) | Đạt | J07-a, b, d, e, f |
| J-08 | AC177 | "Dùng bài" bản lưu của mình, không đổi, "Chốt đề" | Chốt như thường, không câu báo | "Đã lưu vào "Kho của tôi"" · "Đề đã chốt", không câu báo | Đạt | J08-chot-khong-doi |
| J-09 | AC178, BUG-S4-12 | (a) lưu `lop11-056`, "Dùng bài này" lại bài kho, "Chốt đề"; (b) mở bản lưu, đổi đáp số "b) 7a" ("Sửa tay"), "Nhận", "Chốt đề" | (a) "Đề này đã lưu rồi nên không lưu thêm."; (b) câu báo, "Tìm đề" giữ số cũ | (a) đúng câu; (b) đúng câu báo, bản nháp còn "b) 7a", "Tìm đề" vẫn "a) chứng minh; b) 8a√22/33". BUG-S4-12 không còn | Đạt | J09-a, b, c |
| J-10 | Ca tự động vừa vấp | Đã có bản lưu 80° của `lop11-021`; "Dùng bài này" lại bài kho; nhắn 80° rồi 70° | Ghi sự thật | Xem "Sự thật J-10" bên dưới | Ghi nhận (lỗi: BUG-S4-16) | J10-a, b-80, c-70 |
| J-11 | AC183 | "Tạo mới với AI", đổi đáp số 80°, "Nhận" | Bản nháp ghi "Đáp số (máy chưa kiểm):" | Đúng, 80° | Đạt | J11-doi-dap-so |
| J-12 | AC160 | (a) nháp bài kho `lop11-056`; (b) "Tạo mới với AI"; (c) đề (b) sau đổi đáp số | Thẻ "AI soạn (giả lập)" khi và chỉ khi "AI soạn 100%" | (a) đầu khối "Từ tài liệu · có bước AI bổ sung", không thẻ; (b) "AI soạn 100%", có thẻ; (c) đầu khối "AI soạn", thẻ mất | Đạt | J12-a, b, c |
| J-13 | AC142 | `bs1-0` "Dùng bài này", nhắn "đổi AB thành 3a" | Đề xuất chờ: không có "Chốt đề" | Không có nút "Chốt đề" | Đạt | J13-khong-co-nut-chot |
| J-14 | AC144 | Chốt `bs1-0` nguyên trạng; mở bản lưu ở "Tìm đề" | Mở được, đề + lời giải, không ô đáp số, không lỗi | Đúng; không ô đáp số, không lỗi, mọi lời gọi API 2xx | Đạt | J14-tim-de-mo-ban-luu |
| J-15 | AC145 | Mở bản lưu từ "Kho của tôi", rồi "Soát lời giải" | Mở được, có đề; lời giải xem được; không lỗi | Đúng (chi tiết "Kho của tôi" chỉ có đề; lời giải nằm ở "Soát lời giải", NX-09 vẫn còn) | Đạt | J15-a, b |
| J-16 | Hồi quy | Bản nháp `bs1-0` và màn sau chốt | Có câu "Bài không có đáp số chung — …" | Cả hai màn đều có, đúng chữ | Đạt | J16-a, b |
| J-17 | Hồi quy | "Tạo mới với AI", "Chốt đề"; tìm lại ở "Tìm đề" | Chốt bình thường; bản lưu hiện và mở được | "Đề đã chốt" (dạng mới, chờ soát); bản lưu hiện ở "Tìm đề", mở được, 60° | Đạt | J17-a, b |

### Cách bấm và giới hạn
- Tài khoản: dải TC 400–499 chưa được gieo (mở phiên trả 500, log: khoá ngoại `lego_session_org_id_owner_user_id_fkey`); dùng người dùng gieo sẵn TC 33–36 và 40. Làn 1 của TC 40 và 34 đã có bản lưu của phiên khác trước khi bấm (không phải của lượt này); J-10 bấm lại trên TC 36 làn 0 sạch.
- Mở bài kho: thay danh sách gợi ý của phiên như lượt 3. Mở bản lưu: J-01…J-05 theo cách đó; J-07, J-08, J-09 (b) gõ chữ đề ở "Tìm đề" rồi bấm thẻ (đường của thầy cô).
- J-07: AI giả lập không soạn lại được lời giải cho ý "khoảng cách đến (SBC)" ("Đã nhận đề xuất nhưng chưa soạn lại được lời giải…", "Chốt đề" mờ) nên đổi ý thêm bằng "Sửa tay" sang câu giả lập giải được.

### Sự thật J-10 (nguyên văn)
1. "Dùng bài này" lại bài kho: bản nháp ghi "Bài không có đáp số chung — thầy cô xem kết quả trong lời giải." (không hiện 80° của bản lưu).
2. Nhắn "sửa đáp số thành 80°": máy trả "Tôi chưa rõ ý. Cô muốn chỉnh phần nào của đề: số liệu, điều kiện hay câu hỏi?", không có đề xuất.
3. Nhắn "sửa đáp số thành 70°": "Tôi đề xuất một thay đổi, thầy cô xem trước và sau.", đề xuất ghi "TRƯỚC · đáp số đề ghi 80°", "SAU · đề xuất 70°", trong khi bản nháp ngay trên ghi không có đáp số chung.

#### BUG-S4-16 (đề nghị mức Vừa) · Xin đổi đáp số sang đúng số "đề ghi" ngầm thì máy trả "Tôi chưa rõ ý" dù màn đang ghi số khác
- Bước (đường thầy cô): `lop11-021` "Dùng bài này" → "sửa đáp số thành 80°" → "Nhận" → "Chốt đề" → "Tìm đề" mở bản lưu → "Dùng bài này" → "sửa đáp số thành 70°" → "Nhận" → "Chốt đề" (bị từ chối, đúng) → mở lại bản lưu, "Dùng bài này" (màn ghi 80°) → "sửa đáp số thành 70°".
- Mong đợi: có đề xuất 80° → 70°.
- Thực tế: "Tôi chưa rõ ý. Cô muốn chỉnh phần nào của đề: số liệu, điều kiện hay câu hỏi?", không đề xuất; đổi sang số khác (60°) thì được. Cùng kiểu ở J-10: xin 80° trên bài kho dùng lại cũng "chưa rõ ý".
- Nguyên nhân đọc từ mã (chỉ để tham khảo): `DraftChatService.send` so đáp số xin đổi với `statedAnswer` của sổ đề ("Đề ghi": giá trị do lần lưu trước hoặc lần chốt bị từ chối để lại, NỢ-SOL-S4-22), không so với đáp số trên bản nháp; trùng thì bỏ đề xuất và dùng câu hỏi lại chung.
- Ảnh: R4-BUG16-a-ban-luu-70, R4-J10-b-80, R4-J10-c-70.

### Nhận xét lượt 4
- NX-10: "Soát lời giải", dòng "AI giải" hiện mã LaTeX thô màu đỏ `\dfrac{a\sqrt2}{2}$` (ảnh R4-J06-b). Đáp số bản mới ở J-07 cũng được API trả là `SF$` (thừa dấu `$`).
- NX-11: mở bản lưu bằng cách thay danh sách gợi ý (phiên không có nhãn lọc), đổi đề rồi "Chốt đề" thì báo "Thầy cô chọn hình trước khi chốt đề" mà màn không có chỗ chọn hình. Đi đúng đường "Tìm đề" bằng chữ thì lưu được; chưa tìm thấy đường thầy cô nào dẫn tới, chưa tính lỗi.

## Lỗi
### BUG-S4-01 (vừa) · Hoàn tác đổi đáp số không đưa đáp số cũ về (= CR-S4-17)
- **Trạng thái (thử lại lần 1): Đã sửa, thử lại Đạt** (mục G-A).
- Bước: Soạn đề → gõ "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC." → "Góc giữa (AHK) và (ABC)." → "Tạo mới với AI" (đáp số 60°) → gõ "sửa đáp số thành 80°" → "Nhận" → "Hoàn tác" → "Chốt đề".
- Thấy: sau hoàn tác màn và API vẫn 80°, nút Hoàn tác mờ (hết bước) nên không lấy lại được 60°; chốt xong đề lưu 80°. Lời giải bên dưới vẫn kết luận 60°.
- Đúng ra: về đáp số 60° (PO-115 điểm 2: hoàn tác là về bản trước).
- Tiêu chí bị trái: BR-S4-06 / PO-115 điểm 2 (phần "bản đang hiện"). AC48 chỉ đòi dấu "AI soạn" nên phần dấu đạt.
- Ảnh: `BUG-S4-01-hoan-tac-van-80.png`, `BUG-S4-01-sau-chot-80.png`.

### BUG-S4-02 (vừa) · Đổi đáp số ở "Chỉnh nháp" thì "Soạn đề" không biết, vẫn "AI soạn 100%" (= CR-S4-26)
- Bước: tạo nháp AI như BUG-S4-01 → mở `/gv/chinh-nhap/<nháp>` → "sửa đáp số thành 80°" → "Gửi" → "Nhận" → quay lại phiên Soạn đề → "Chốt đề".
- Thấy: "Chỉnh nháp" ghi "Đề ghi: 80° · AI giải: 60°"; "Soạn đề" vẫn "Đáp số: 60°" và "AI soạn 100%", chốt theo 60°. Thay đổi thầy cô đã nhận bị mất ở bản chốt. Câu đề xuất còn ghi đáp số cũ là "(chưa ghi)" dù Soạn đề đang hiện 60°.
- Đúng ra: Soạn đề hiện 80°, đầu khối "AI soạn".
- Tiêu chí bị trái: AC32, BR-S4-05, BR-S4-06, PO-114 điểm 1.
- Ảnh: `F2a-chinh-nhap.png`, `BUG-S4-02-soan-de-van-60-100.png`.

### BUG-S4-03 (nhẹ) · Bấm nút "Lớp 11" sau "bài khác" thì ra trang 2 (= CR-S4-12 a)
- **Trạng thái (thử lại lần 1): Đã sửa, thử lại Đạt** (mục G-A).
- Bước: "thể tích khối chóp" → "bài khác" → bấm nút "Lớp 11".
- Thấy: danh sách bắt đầu từ bs1-58, trùng trang 2 của "thể tích khối chóp lớp 11"; 12 bài khớp nhất (bs1-0, bs1-2, …) không thấy.
- Đúng ra: đổi điều kiện lọc thì về trang đầu.
- Tiêu chí bị trái: không có AC nêu thẳng; trái ý BR-S4-02 / 03 (lọc cứng trên danh sách gợi ý). Phần nút thẻ khác có từ trước (theo bản soát mã).
- Ảnh: `BUG-S4-03-nut-lop-ra-trang-2.png`.

### BUG-S4-04 (vừa, cần PO xác nhận phạm vi) · Bài có hình cắt từ tài liệu không hiện hình
- Bước: mở `bs2-63` (hoặc `bs2-57`).
- Thấy: đề "Hình đa diện trong hình vẽ có bao nhiêu mặt?" mà không có hình nào; thầy cô không làm và không kiểm được đáp án. Dữ liệu có `figure_file` (`lop11/fig/bs2-63.png`); phản hồi API không có trường hình.
- Đúng ra: hiện hình, hoặc báo bài cần hình chưa hiện được.
- Tiêu chí bị trái: không có trong SOL-S4. Màn Soạn đề chưa có chức năng hiện hình cho bất kỳ bài kho nào (không phải do đợt này); kho có 597 bài đánh dấu `has_figure`, chưa đếm bài nào có tệp hình.
- Ảnh: `BUG-S4-04-bs2-63-khong-co-hinh.png`.

### BUG-S4-05 (nhẹ, lỗi MÁY CHỦ) · "không lấy bài lớp 10" không được trả câu "Kho chưa có bài lớp 10…"
- Bước: "thể tích khối chóp lớp 11" (hoặc "chứng minh đường thẳng vuông góc với mặt phẳng hình chóp" rồi "bài khác") → gõ "không lấy bài lớp 10" (hoặc "khong lay bai lop 10").
- Thấy: thẻ, danh sách, trang giữ nguyên (đúng), nhưng trả lời là `Mời thầy cô xem bài gợi ý. Muốn xem tiếp, thầy cô gõ "bài khác". Thầy cô muốn hình gì?`. Phản hồi `POST …/messages` (200) mang đúng câu đó ở tin `assistant`, nên lỗi ở máy chủ, không phải màn.
- Đúng ra: "Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11." ("tìm bài lớp 10" thì có).
- Tiêu chí bị trái: AC-S4-62, AC-S4-83 (PO-118 điểm 4, ví dụ 4). Lượt v1.00 ghi AC62 Đạt do chỉ so thẻ và danh sách, chưa so câu trả lời. Ca `gradeTenKeepsActionAndPage` trong `LegoGradeIT` cũng chỉ so thẻ và danh sách.
- Ảnh: `R1-BUG-S4-05-khong-co-cau-lop-10.png`.

Lỗi đã biết (CR-S4-15, 18–25): không mở lại; trong các câu đã thử không gặp.

## Nhận xét
- NX-01 AC67 viết "đề có thẻ Lớp …" nhưng bản nháp không có thẻ lớp; PO đã ghi nhận (PO điểm 13 thêm dòng trên bản nháp). Nên sửa câu AC.
- NX-02 AC44 đòi "Đề không có đáp án để so" cho bs2-118, còn BR-S2-01 xếp bài tự luận là "Chưa so bằng máy" trước. Màn theo BR-S2-01. BA sửa AC.
- NX-03 390 px: dòng báo đề khác lớp bị gấp trong "Trao đổi". `SOL-PROVENANCE-PO.md` hiện đã có luật mới (điểm 13); bản đóng băng chưa có. Thử lại ở lượt sau.
- NX-04 Sau khi "Bỏ lọc lớp", tin cuối trong trao đổi vẫn là "Chưa có bài lớp 11 …" dù danh sách đã có bài.

## Chưa kiểm
- TBD: AC21, AC68, AC71, AC72 (lí do và người gỡ ở bảng).
- AC31 mới bấm 1/3 lượt "đã kiểm, đúng" (bản riêng, cần 3 thầy cô).
- "Soát lời giải" cho CR-S4-26; đề từ ảnh; WebKit / iPad / iPhone thật; AI thật.
- AC24: nội dung lời gọi AI chỉ xác nhận bằng đọc mã.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|--|--|--|--|
| v1.00 | 2026-12-29 | Tạo: 103 mục, Đạt 93, Lỗi 6, TBD 4; 4 lỗi, 4 nhận xét | (Tester) Anna |
| v1.01 | 2026-12-29 | Thử lại lần 1 (mục G): 36 mục, Đạt 33, Lỗi 1 (BUG-S4-05), TBD 2 (AC93, AC94); BUG-S4-01, 03 đã sửa; NX-05 jar thiếu GRADE-MAP.json (K-GEOSOL138) | (Tester) Anna |
| v1.02 | 2026-12-29 | Thử lại lần 2 (mục H): 29 mục, Đạt 26, Lỗi 1, TBD 2; BUG-S4-05 đã sửa; lỗi mới BUG-S4-06; NX-06…08 (K-GEOSOL150) | (Tester) Anna |
| v1.03 | 2026-12-29 | Lượt 3 (mục I): 22 mục, Đạt 19, Lỗi 2, TBD 1, Ghi nhận 2; lỗi mới BUG-S4-12 (chốt lại bản lưu mất đáp số mới), 13, 14; NX-09 (K-GEOSOL160) | (Tester) Anna |
| v1.04 | 2026-12-29 | Lượt bấm 4 (mục J), bản d7d9587: 17 mục, Đạt 15, Lỗi 0, TBD 0, Ghi nhận 2; lỗi mới BUG-S4-16; NX-10, NX-11 (K-GEOSOL171) | (Tester) Anna |
