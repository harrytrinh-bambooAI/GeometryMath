# REVIEW-AI6M — soát độc lập lời giải tự luận AI đợt b7: 30 bài (K-GEOSOL43)
Phiên bản: v1.00 · 2026-12-28

(QC) Tiara. Phạm vi: 30 bài trong `solutions/worklist/qc-ai-r6-tl.ids.json`, lời giải `solutions/ai/b7.jsonl`. Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.

## Tóm tắt
- Đã soát 30/30 bài, 71 ý, 261 bước.
- 49 ý có đáp số: tính lại bằng python/sympy trước khi xem lời giải AI, khớp 49/49.
- 15 ý chứng minh: kiểm mệnh đề bằng toạ độ, đúng 15/15.
- 7 ý dựng giao tuyến / giao điểm / thiết diện: kiểm bằng toạ độ 200 cấu hình ngẫu nhiên, đúng 7/7.
- Không có bước sai toán, không có kết quả sai.
- Không bài nào trong 30 bài có trường `answer` / `solution` không rỗng trong `items/` nên không có đáp án nguồn để so thêm. `final` đủ mọi ý ở 30/30.

| Verdict | Số bài | Tỉ lệ |
|---|---|---|
| nặng | 0 | 0,0% |
| vừa | 0 | 0,0% |
| nhẹ | 1 | 3,3% |
| đạt | 29 | 96,7% |

## Bảng 30 bài
Cột "Ý (số / CM / dựng)": tổng số ý, rồi số ý có đáp số đã tính lại / số ý chứng minh kiểm bằng toạ độ / số ý dựng hình kiểm bằng toạ độ.

| # | id | Ý (số / CM / dựng) | QC ra so với AI | verdict | bước lỗi | mô tả + phép kiểm |
|---|---|---|---|---|---|---|
| 1 | `lop11-002` | 3 (3 / 0 / 0) | V=√3a³/3; d=a√3/2; cos=2√19/19; khớp | đạt | — | chân K trên DM, cos(KA,KS) |
| 2 | `lop11-003` | 2 (2 / 0 / 0) | V=a³√6/4; 30°; khớp | đạt | — | pháp tuyến mặt bên |
| 3 | `lop11-026` | 2 (2 / 0 / 0) | V=a³√3/12; sin=2√57/19; khớp | đạt | — | sin góc đường – mặt |
| 4 | `lop11-031` | 3 (3 / 0 / 0) | a√3/4; arccos 1/4; a√30/5; khớp | đạt | — | khoảng cách, góc hai mặt |
| 5 | `lop11-032` | 2 (2 / 0 / 0) | a³√21/14; 3a√19/19; khớp | đạt | — | khoảng cách chéo nhau |
| 6 | `lop11-033` | 4 (4 / 0 / 0) | a√21/7; √5/5; arccos √6/4; a√21/7; khớp | đạt | — | toạ độ |
| 7 | `lop11-034` | 4 (4 / 0 / 0) | a√2/3; 3√5/10; arccos 5/11; a√2/3; khớp | đạt | — | toạ độ |
| 8 | `lop11-035` | 2 (1 / 1 / 0) | d=a√6/2; (SBC)⊥(SAB) đúng | đạt | — | pháp tuyến vuông góc |
| 9 | `lop11-036` | 2 (2 / 0 / 0) | a³√3/24; a√3/4; khớp | đạt | — | dựng H trung điểm B′C′, AA′=a |
| 10 | `lop11-040` | 2 (1 / 1 / 0) | 45°; SO⊥đáy đúng | đạt | — | tích vô hướng SO với AC, BD |
| 11 | `lop11-041` | 3 (2 / 1 / 0) | d=a; V=a³√3/3; CD⊥SD đúng | đạt | — | toạ độ |
| 12 | `lop11-045` | 2 (2 / 0 / 0) | a³√2/3; a√6/3; khớp | đạt | — | toạ độ |
| 13 | `lop11-053` | 3 (2 / 1 / 0) | a³√3/6; 2a√13/13; (SDM)⊥(SAB) đúng | đạt | — | pháp tuyến, khoảng cách chéo |
| 14 | `lop11-054` | 2 (2 / 0 / 0) | a³√3/3; a√3/2; khớp | đạt | — | toạ độ |
| 15 | `lop11-015` | 2 (1 / 1 / 0) | 30°; AC⊥(SBD) đúng | đạt | — | SA=√21 thử lại |
| 16 | `lop11-016` | 2 (1 / 1 / 0) | 60°; (SBD)⊥(SAC) đúng | đạt | — | SA=2√6 |
| 17 | `lop11-017` | 2 (1 / 1 / 0) | arccos(27√2/52)≈42,75°; khớp | đạt | — | SC=26, AB=27 |
| 18 | `lop11-018` | 2 (1 / 1 / 0) | arctan(√6/2)≈50,77°; khớp | đạt | — | toạ độ |
| 19 | `lop11-019` | 2 (1 / 1 / 0) | arctan√2≈54,74°; AB⊥SC đúng | đạt | — | tích vô hướng |
| 20 | `lop11-187` | 2 (2 / 0 / 0) | a³√6/6; a√78/26; khớp | đạt | — | khoảng cách chéo |
| 21 | `lop11c7-hnams-p1-c4` | 3 (3 / 0 / 0) | ab/√(a²+b²) (a, b); abc/√(a²b²+b²c²+c²a²); khớp | đạt | — | a, b, c ký hiệu; hai mặt song song |
| 22 | `l11d3-14` | 2 (0 / 0 / 2) | IJ; EF; khớp | đạt | — | 200 tứ diện ngẫu nhiên: E, F thuộc hai mặt, nằm trên đoạn |
| 23 | `l11d3-16` | 2 (0 / 0 / 2) | OE; P, Q; khớp | đạt | — | 200 cấu hình: E ngoài đoạn CD, P, Q trên cạnh BC, BD |
| 24 | `l11d3-18` | 3 (0 / 0 / 3) | I; hình thang CDEM; tứ giác AMPF, SP=SC/3; khớp | nhẹ | `l11d3-18#a/s4`, `l11d3-18#c/s4` | Menelaus, không nêu I ngoài đoạn BN và P trong đoạn SC. 200 cấu hình: đồng phẳng, I=2D−C, SP/SC=1/3 |
| 25 | `l11d3-19` | 2 (0 / 2 / 0) | hai mệnh đề đúng | đạt | — | 200 cấu hình: S,I,J,G và S,K,L thẳng hàng |
| 26 | `l11d3-23` | 2 (0 / 2 / 0) | hai mệnh đề đúng | đạt | — | 200 cấu hình: HK∥BC, BH∥SA |
| 27 | `l11d3-32` | 2 (2 / 0 / 0) | 60°; a√15/15; khớp | đạt | — | toạ độ |
| 28 | `l11d3-104` | 3 (2 / 1 / 0) | arctan(√15/3)≈52,24°; 3a√345/46; (SAB)⊥(SOH) đúng | đạt | — | toạ độ |
| 29 | `l11d3-80` | 3 (2 / 1 / 0) | arctan(√2/2)≈35,26°; 45°; BD⊥(SAC) đúng | đạt | — | toạ độ |
| 30 | `l11d4-192` | 1 (1 / 0 / 0) | 21a³; khớp | đạt | — | tích hỗn tạp |

## Loại lỗi lặp lại
- Một kiểu duy nhất, cùng một bài (`l11d3-18`, ý a và c): dùng Menelaus (ngoài SGK lớp 11) dạng tỉ số không định hướng mà không nêu vị trí của điểm cần tìm. Tệp vá có sẵn cách thay bằng đường trung bình.

## Ghi nhận thêm (không tính lỗi, không có dòng vá)
- `l11d3-14#b/s1` thu hẹp "M, N không trùng các đầu mút". Công thức EF vẫn đúng ở đầu mút, trừ trường hợp suy biến M ≡ N ≡ A.
- Góc và khoảng cách đều trình bày bằng hình học lớp 11; bước hiển thị không dùng vectơ pháp tuyến, phương trình mặt phẳng và không nhắc chuyện nội bộ. Toạ độ hoá chỉ nằm ở `check.note`, trường này có "VTPT": nếu màn hình giáo viên hiện `check.note` thì cần ẩn.

## Nghi đề gõ lệch
- Không có. Không bài nào cần mở trang nguồn để quyết định verdict. `l11d3-23` có giả thiết IA = 2IS mà hai ý đều không dùng; lần đối ảnh K-GEOSOL30 chỉ thấy lệch số câu, nên không coi là gõ lệch.

## Nhận định
Đủ tin để hiện cho giáo viên với nhãn "AI soạn", điều kiện: giữ nhãn trên từng bước và nút báo sai, nên áp 2 dòng vá của `l11d3-18`; kết luận chỉ áp cho 30 bài không cờ này, 6 bài có cờ do QC khác soát.

## Cách kiểm
- Đáp số: toạ độ hoá với a = 1 (hộp chữ nhật giữ a, b, c ký hiệu), sympy.
- Chứng minh, thiết diện: tích vô hướng / pháp tuyến / đồng phẳng; bài tổng quát (tứ diện, hình chóp đáy hình bình hành) thử 200 cấu hình ngẫu nhiên.
- Căn cứ và lập luận của từng bước: soát bằng đọc.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo: soát 30 bài tự luận đợt b7 | (QC) Tiara |
