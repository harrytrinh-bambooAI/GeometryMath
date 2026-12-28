# QC kiểm lại phần đã áp từ REVIEW-CU1 và REVIEW-CHEP1
Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara · K-GEOSOL74

Bản kiểm: HEAD 60bf47b (`git show`), đối chiếu bản trước khi áp 0326a71. `check_verbatim.py` chạy lại: 2.149/2.149, lỗi 0.

## Tóm tắt
| Mục | Đơn vị | đạt | nhẹ | nặng |
|---|---|---|---|---|
| 1. 20 dòng rejected | 20 | 18 | 0 | 2 |
| 2. ranh giới ý (18 + 3 ý kiến) | 21 | 19 | 1 | 1 |
| 3. mẫu 40 + 17 dòng rác | 57 | 55 | 2 | 0 |
| 4. đối ảnh PDF | 5 | 5 | 0 | 0 |
| 5. 21 cờ nghi đáp án | 21 | 19 | 2 | 0 |

- Đồng ý cả 20 dòng rejected về thao tác; hai dòng `oxyz-033` kéo theo lỗi mới (bước ra toạ độ sai, không cờ). Tôi rút đề nghị cũ về `l11d6-61#b`: s3 đúng là lập luận bác ý b.
- Ngoài bảng: `oxyz-064` nguồn và kho cùng sai (đúng 6,5), trước đó tôi ghi "chưa tính lại".
- Số đơn vị đếm theo danh sách việc là 124, không phải 95 ghi trên thẻ (mục 5 và phần rác tính riêng từng dòng).
- Tệp đề nghị sửa: `solutions/fix/REVIEW-CU2.jsonl`, 9 dòng.

## Bảng từng đơn vị
| Mục | Đơn vị | Mức | Ghi chú |
|---|---|---|---|
| 1 | `t4-on2-ds2#b` | đạt | đồng ý: lập luận của d (BC⊥SB) nằm trong cùng một công thức $…$ với b, không cắt được mà giữ nguyên văn; d l |
| 1 | `t4-on8-ds2#a` | đạt | đồng ý: như l11d3-11: câu “Nên đáp án A, C đúng” kết luận gộp, không tách được lập luận riêng cho c |
| 1 | `l11d3-11#a` | đạt | đồng ý: nguồn kết luận gộp “Nên đáp án A, C đúng” sau lập luận của a, không có lập luận riêng cho c ở đoạn đ |
| 1 | `l11d6-61#b` | đạt | đồng ý: phép tính 13/54 ở s3 là lập luận của b (bác a³/27); ý c của nguồn chỉ có một câu “Đúng: vì …” và đã  |
| 1 | `l11d3-114#a/result` | đạt | đồng ý: là câu “Vậy …” của nguồn, chỉ còn một lời ghi thêm phía sau (Trường hợp $BC,MN,PQ$ song son) |
| 1 | `oxyz-033#a/result` | nặng | đồng ý không đổi result, nhưng bước s8 ra toạ độ sai so đề mà không có cờ (tệp vá) |
| 1 | `oxyz-033#b/result` | nặng | đồng ý không đổi result, nhưng bước s8 ra toạ độ sai so đề mà không có cờ (tệp vá) |
| 1 | `ck5-o57#d/s5` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `ck5-w4#/s6` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `l12d5-8#/s7` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `oxyz-079#/s4` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `oxyz-084#/s6` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `oxd5-16#/s3` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `thithu-2025-gialai10-p4-phaniicau4#a/s1` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `t4-cd2-c17#/s6` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `t4-cd4-c21#/s8` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `t4-kn4-c16#/s9` | đạt | đồng ý: là câu kết luận (hoặc bước duy nhất) của ý, giữ riêng |
| 1 | `lop11-283#/s4` | đạt | đồng ý: giữa hai nửa câu có “[hình vẽ trong nguồn]” đã bỏ: gộp sẽ không còn là chuỗi con nguyên văn |
| 1 | `l11d6-114#c/s4` | đạt | đồng ý: câu trước đã trọn ý (nguồn thiếu dấu chấm / là tiêu đề), không phải câu bị ngắt |
| 1 | `parts[""] sau dòng 6` | đạt | đồng ý: đề nghị tuỳ chọn: khung “Lưu ý” là ghi chú ngoài lời giải, đứng sau “Chọn B.”; thêm vào chỉ làm câu  |
| 2 | `l11d3-7` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `t4-on3-ds2` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `t4-on9-ds2` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-bgss102-176` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-bgss52-213` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `l11d6-63` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `l11d3-63` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-cd174-56` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-ss103-151` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `lop11-059` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-cd244-277` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-cd246-278` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-ss47-126` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `cd6-ss112-134` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `t4-on5-ds2` | nhẹ | đúng ý; ý d mở đầu giữa câu |
| 2 | `t4-on1-ds2` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `l11d3-119` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `l11d6-58` | đạt | chữ của từng ý nằm đúng ý của đề; ý trống là ý nguồn không viết riêng |
| 2 | `l11d3-7` dẫn chung ở ý a | đạt | chấp nhận được theo README v1.07; a chưa có câu kết Sai, nên để AI thêm một bước `ai` |
| 2 | `t4-on3-ds2` dẫn chung ở ý a | đạt | như trên |
| 2 | `oxyz-042` ý a | nặng | chỉ đặt toạ độ, G sai, không ra IG; đề nghị rút, AI soạn lại |
| 3 | mẫu 1 `l11d4-131#/s1` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 2 `l11d4-197#/s4` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 3 `ck5-o6#/s6` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 4 `l11d5-85#a/result` | đạt | result là kết luận của ý |
| 3 | mẫu 5 `ck5-v80#/s7` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 6 `lop11c7-tt-p93-vd78#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 7 `oxyz-025#c/s3` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 8 `lop11-252#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 9 `lop11-107#b/result` | đạt | result là kết luận của ý |
| 3 | mẫu 10 `lop11-203#/result` | đạt | result là kết luận của ý |
| 3 | mẫu 11 `l12d4-59#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 12 `lop11-204#/result` | đạt | result là kết luận của ý |
| 3 | mẫu 13 `l11d6-151#b/s3` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 14 `cd6-cdss290-195#b/result` | đạt | result là kết luận của ý |
| 3 | mẫu 15 `oxyz-059#d/s1` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 16 `l11d6-16#c/result` | đạt | result là kết luận của ý |
| 3 | mẫu 17 `l12d4-0#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 18 `l11d14-29#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 19 `ck5-v66#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 20 `l11d4-138#/s5` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 21 `l11d5-104#/s5` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 22 `lop11-131#b/result` | đạt | result là kết luận của ý |
| 3 | mẫu 23 `lop11-052#b/s5` | nhẹ | gộp nhiều khẳng định thành một bước khó đọc |
| 3 | mẫu 24 `l11d6-16#a/s6` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 25 `lop11-127#c/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 26 `l11d6-32#a/s6` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 27 `ck5-o51#/result` | đạt | result là kết luận của ý |
| 3 | mẫu 28 `lop11-103#c/result` | đạt | result là kết luận của ý |
| 3 | mẫu 29 `l11d4-178#/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 30 `ck5-o57#d/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 31 `l11d6-101#/s9` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 32 `lop11c7-pnl-p160-ngsaic14#a/s2` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 33 `l11d6-49#b/result` | đạt | result là kết luận của ý |
| 3 | mẫu 34 `lop11-066#b/s6` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 35 `l11d6-156#d/s6` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 36 `lop11-198#/result` | đạt | result là kết luận của ý |
| 3 | mẫu 37 `oxyz-065#/s1` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | mẫu 38 `ck5-o19#b/result` | đạt | result là kết luận của ý |
| 3 | mẫu 39 `lop11-052#b/s6` | nhẹ | gộp nhiều khẳng định thành một bước khó đọc |
| 3 | mẫu 40 `l11d12-0#a/s5` | đạt | gộp đúng một mạch lập luận, chữ còn đủ |
| 3 | rác `l11d3-63#a` | đạt | không phải lập luận |
| 3 | rác `l11d6-63#a` | đạt | không phải lập luận |
| 3 | rác `l11d6-63#b` | đạt | không phải lập luận |
| 3 | rác `l11d6-63#c` | đạt | không phải lập luận |
| 3 | rác `l11d6-63#d` | đạt | không phải lập luận |
| 3 | rác `t4-on5-ds2#b` | đạt | không phải lập luận |
| 3 | rác `oxyz-042#a` | đạt | không phải lập luận |
| 3 | rác `l11d3-10#a` | đạt | không phải lập luận |
| 3 | rác `t4-on6-ds2#a` | đạt | không phải lập luận |
| 3 | rác `oxyz-015#` | đạt | không phải lập luận |
| 3 | rác `oxyz-016#` | đạt | không phải lập luận |
| 3 | rác `oxyz-055#` | đạt | không phải lập luận |
| 3 | rác `oxyz-056#` | đạt | không phải lập luận |
| 3 | rác `thithu3-35#` | đạt | không phải lập luận |
| 3 | rác `ck5-v8#` | đạt | không phải lập luận |
| 3 | rác `ck5-v10#` | đạt | không phải lập luận |
| 3 | rác `ck5-v82#` | đạt | không phải lập luận |
| 4 | `lop11c7-cdqhvgtk-p514-c53tht` | đạt | trang 514: 3 dòng khớp Câu 53 |
| 4 | `lop11c7-kddtt4-p388-c35choh` | đạt | trang 388–389: khớp, đã có dòng k=1/6 |
| 4 | `lop11c7-cdmtxmnt-p53-c35choh` | đạt | trang 54: khớp, công thức đã bọc $ |
| 4 | `thithu-kontum-p3-phniiic1` | đạt | bài chép mới thứ 66, trang 16: khớp, đáp số 2 |
| 4 | `t4-cd6-c16` | đạt | trang PDF 87–88 (xem ảnh): in “Trả lời: 1,” cụt, lời giải ra 3/2; đổi 1,5 đúng |
| 5 | `ck5-t1b` | đạt | note nêu đúng hai kết luận. Cho PO: kho B sai; đúng C (1/2). Đã tính |
| 5 | `lop11-028` | đạt | note nêu đúng hai kết luận. Cho PO: kho và nguồn sai; đúng a√6/3. Đã tính |
| 5 | `lop11-056` | đạt | note nêu đúng hai kết luận. Cho PO: kho 8a√22/33 (PO-92) đúng theo QC trước; nguồn in thiếu √11 |
| 5 | `lop11c7-kpnlq1-p399-c14choh` | đạt | note nêu đúng hai kết luận. Cho PO: đề hỏi côsin, nguồn 1/2 (B); kho C là 60°. Chưa tính |
| 5 | `l11d11-5` | đạt | note nêu đúng hai kết luận. Cho PO: nguồn đúng a³√34/6; không phương án nào khớp, đề hoặc phương án sai. Đã tính |
| 5 | `l11d11-22` | đạt | note nêu đúng hai kết luận. Cho PO: nguồn a³√6/4 (D), kho C. Chưa tính |
| 5 | `l11d11-51` | đạt | note nêu đúng hai kết luận. Cho PO: đúng B (5a³√15/3). Đã tính |
| 5 | `l11d12-56` | đạt | note nêu đúng hai kết luận. Cho PO: nguồn 1/2 (C), kho D. Chưa tính |
| 5 | `l11d12-62` | đạt | note nêu đúng hai kết luận. Cho PO: nguồn 24√3 (C), kho D. Chưa tính |
| 5 | `l11d14-0` | đạt | note nêu đúng hai kết luận. Cho PO: đúng D (16πa²); kho B sai. Đã tính |
| 5 | `l11d4-205` | đạt | note nêu đúng hai kết luận. Cho PO: kho C đúng (a³√3/2); nguồn tính nhầm AH. Đã tính |
| 5 | `l11d4-260` | đạt | note nêu đúng hai kết luận. Cho PO: ngũ giác (A); kho B sai. Đã soát ở CU1 |
| 5 | `l11d6-89` | đạt | note nêu đúng hai kết luận. Cho PO: đúng C theo ghi chú kho; chưa tính |
| 5 | `l11d8-6` | đạt | note nêu đúng hai kết luận. Cho PO: nguồn 27V/2 (B), kho C. Chưa tính |
| 5 | `l11d8-13` | đạt | note nêu đúng hai kết luận. Cho PO: đúng A (1/6); kho C sai. Đã tính |
| 5 | `l12d5-23` | đạt | note nêu đúng hai kết luận. Cho PO: đúng A (a³√3); kho C sai. Đã tính |
| 5 | `oxyz-044` | nhẹ | note thiếu chỗ sai / giá trị. Cho PO: kho 3150 nghi sai (khoảng -10); chưa tính lại |
| 5 | `oxyz-064` | đạt | note nêu đúng hai kết luận. Cho PO: đúng 6,5; kho 6,9 sai. Đã tính |
| 5 | `oxyz-068` | nhẹ | note thiếu chỗ sai / giá trị. Cho PO: ý a đúng là x=±2; kho ±1 sai. Đã tính |
| 5 | `oxyz-081` | đạt | note nêu đúng hai kết luận. Cho PO: đúng a²=120; kho 20 sai. Đã tính |
| 5 | `t4-on10-tln3` | đạt | note nêu đúng hai kết luận. Cho PO: đúng khoảng 25,7°; kho 64,3 sai. Đã tính |

## Cách lấy mẫu
`random.Random(7474).sample(…, 40)` trên 291 dòng `applied` có `how` là gộp bước / gộp câu / đặt lại `result.text`.

## Chưa kiểm
- 251 dòng `applied` loại trên nằm ngoài mẫu; các loại `applied` khác (trừ ranh giới ý) chưa đọc lại.
- Ảnh trang `lop11c7-cdbtvmck-p8-bt2tn` (không đổi so lần trước).
- Toán của các bài ghi "Chưa tính" ở mục 5.
- Bước `ai` do BA Celine đang ghi; hiển thị trên app.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Kiểm lại lần đầu | (QC) Tiara |
