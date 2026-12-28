# TEST-SOL-S4 · Lọc theo lớp, dấu "AI soạn", icon nguồn và hai lô bài mới trên app thật
Phiên bản: v1.00 · 2026-12-29 · (Tester) Anna · thẻ K-GEOSOL132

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

## Lỗi
### BUG-S4-01 (vừa) · Hoàn tác đổi đáp số không đưa đáp số cũ về (= CR-S4-17)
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
