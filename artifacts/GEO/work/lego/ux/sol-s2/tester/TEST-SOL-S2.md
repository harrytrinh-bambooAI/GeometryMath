# TEST-SOL-S2 · Trạng thái khớp đáp án, cảnh báo và lượt kiểm trên app thật
Phiên bản: v1.00 · 2026-12-28 · (Tester) Anna · thẻ K-GEOSOL98

## Cách chạy
- App chạy cục bộ theo `app/scripts/e2e.sh` (bản chép tạm chỉ đổi đường dẫn jar / web, đã xoá), CSDL `geo_e2e` cổng 54329, Redis 6389; worktree `geo-input-lego`.
- **HEAD kiểm: `48fb3f7` (SAU commit sửa lỗi K-GEOSOL99)**; jar dựng lại 23:15, `git status --short app/server` sạch lúc dựng; web `dist-e2e` dựng 23:05 (commit 48fb3f7 không đụng `app/web`). Lượt quét A/B/D/E đầu chạy jar `85cf32f` rồi chạy lại trên jar mới; mọi phán quyết theo jar mới.
- Nạp kho: 3.466 bài, đáp án in 29 dòng (0 bị từ chối), lời giải 0 bị từ chối.
- Spec khám phá tạm (đã xoá). Chỉ thay **danh sách gợi ý** của phiên để mở đúng bài; bài, lời giải, lượt kiểm, "Dùng bài", chốt đề, API học sinh đều là máy chủ thật. Chromium 1280 px và 390 px.
- Trạng thái từng ý tự tính bằng script từ `items/`, `solutions/source|ai`, `solfix/ANSWER-PRINTED.jsonl` và luật của `check_solutions.py`, không lấy theo màn.
- Ảnh ở thư mục này: `<mã bài>.png` (khối lời giải), `D390-<mã bài>.png`, `C…png`, `BUG-…png`.

## Tổng: 45 mục · Đạt 43 · Lỗi 2 · TBD 0

## A. Trạng thái so khớp và dòng cảnh báo (26 bài)
Chung cho cả 26: dòng cảnh báo nằm ngay dưới băng tiêu đề (cách 12 px), trước bước đầu, đúng một lần; không lộ chữ nội bộ (quét chữ ngoài công thức), API không có `first_final`; 0 `.katex-error`, không tràn khung.

| # | Mã bài | Trạng thái thấy trên màn | Dòng cảnh báo | Phán quyết |
|--|--|--|--|--|
| 1 | thithu-2025-haugiang1-ds2 | a, c, d "Khớp đáp án của đề"; b "Khớp đáp án tính lại" | Đáp án in: a) Đúng, b) Sai, c) Sai, d) Đúng | Đạt |
| 2 | l11d3-105 | a, c "tính lại"; b, d "của đề" | Đáp án in: Đ, Đ, S, Đ | Đạt |
| 3 | l11d6-89 | Khớp đáp án tính lại | Đáp án in: B | Đạt |
| 4 | l11d7-93 | Khớp đáp án tính lại | Đáp án in: 0,65 | Đạt |
| 5 | oxyz-064 | Khớp đáp án tính lại | Đáp án in: 6,9 | Đạt |
| 6 | lop11-056 | a, b "Chưa so bằng máy" | Đáp án in: a) chứng minh; b) 8a√2/33 | Đạt |
| 7 | cd6-tl90-79 | 3 ý "Chưa so bằng máy" | Đáp án in: a) 2a; … | Đạt, NX-03 |
| 8 | oxd5-28 | Chưa so bằng máy | Đáp án in: −10 | Đạt |
| 9 | oxyz-033 | 3 ý "Chưa so bằng máy" | Nghi đáp án của đề sai | Đạt |
| 10 | ck5-t1b | Khớp đáp án của đề | Nghi đáp án của đề sai | Đạt |
| 11 | l11d11-22 | Khớp đáp án của đề | Nghi đáp án của đề sai | Đạt |
| 12 | l11d12-56 | Khớp đáp án của đề | Nghi đáp án của đề sai | Đạt |
| 13 | l11d14-0 | Khớp đáp án của đề | Nghi đáp án của đề sai | Đạt |
| 14 | l11d4-108 | Đề không có đáp án để so | Đề tự mâu thuẫn | Đạt |
| 15 | l11d4-44 | Đề không có đáp án để so | Đề tự mâu thuẫn | Đạt |
| 16 | oxd3-64 | 4 ý "Đề không có đáp án để so" | Đề tự mâu thuẫn | Đạt |
| 17 | ck5-o42 | Chưa so bằng máy | Đề có thể có nhiều đáp án | Đạt |
| 18 | l11d5-37 | Đề không có đáp án để so | Đề có thể có nhiều đáp án | Đạt |
| 19 | l11d3-135 | 4 ý "Đề không có đáp án để so" | Đề có thể có nhiều đáp án | Đạt |
| 20 | l11d7-85 | Đề không có đáp án để so | Đáp án tuỳ cách làm tròn | Đạt |
| 21 | thithu3-scan-thanh-hoa-p2II2 | 4 ý "Khớp đáp án của đề" | Đáp án tuỳ cách làm tròn | Đạt |
| 22 | thithu-2025-ninhbinh2-tln3 | "AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem", không hiện giá trị cũ | Đề có thể có nhiều đáp án | Đạt |
| 23 | t4-td5-ds4 | a, b, c "Khớp"; chỉ d "AI đã đổi đáp án…" | Đề có thể có nhiều đáp án | Đạt |
| 24 | thithu-2025-haugiang1-tn4 | Khớp đáp án của đề | không | Đạt |
| 25 | lop11-009 (tự luận, tự chọn) | a, b "Chưa so bằng máy" | không | Đạt |
| 26 | lop11c7-htt-p8-c13 (không đáp án, tự tìm) | Đề không có đáp án để so | không | Đạt |

Xem thêm: `l11d14-30` (khớp, công thức dài, dùng ở mục D).

## B. Cờ chặn đáp số (6 bài)
| # | Mã bài | Lý do thay kết quả | Khớp / lệch | Các bước | Ô "Đáp số" đầu bài | Phán quyết |
|--|--|--|--|--|--|--|
| 27 | l11d3-103 | 3 ý | không | 8 bước | không | Đạt, NX-04 |
| 28 | l11d3-5 | 2 ý | không | 8 | không | Đạt, NX-04 |
| 29 | l11d4-110 | 4 ý | không | 10 | không | Đạt |
| 30 | l11d4-37 | có | không | 4 | không | Đạt |
| 31 | oxd3-6 | 4 ý | không | 13 | **có: a) Sai b) Đúng c) Đúng d) Sai** | **Lỗi** BUG-S2-01 |
| 32 | oxd3-77 | 4 ý | không | 7 | không | Đạt |

## C. Nút và lượt kiểm trên bản chia bước
C(4), C(6) làm sau cùng, nạp kho **hai lần liên tiếp**, trên `48fb3f7`.

| # | Mục | Kết quả | Phán quyết |
|--|--|--|--|
| 33 | (1) "Tôi đã kiểm, đúng" | tn4: 0/3 → 1/3, nút khoá; gửi lại bằng API vẫn 1; tải lại vẫn 1/3 | Đạt |
| 34 | (2) "Báo sai" | 3 bài: băng đổi "Có thầy cô báo sai, cần kiểm lại", bộ đếm 0/3 | Đạt |
| 35 | (3) 3 giáo viên khác kiểm đúng sau lần báo sai | lop11-056: sau 1, 2 lượt còn cảnh báo; lượt 3 gỡ: "Lời giải đã được 3 thầy cô kiểm" | Đạt, NX-02 |
| 36 | (4) Nạp kho 2 lần rồi mở lại | bài kho còn nguyên cảnh báo (ds2, l11d3-105), lượt 1/3 (tn4) và 3 lượt (lop11-056); không nhân đôi; nháp và bài đã lưu (mở bằng phiên Soạn đề) còn cảnh báo | Đạt |
| 37 | (5) "Dùng bài" nhiều lần | 2 lần trước nạp + 1 lần sau nạp: cùng nháp, sổ lời giải đúng 1 phiên bản | Đạt |
| 38 | (6) Bản đã lưu / nháp từ bài bị báo sai | Màn Soạn đề: nháp và phiên đã chốt giữ cảnh báo. **"Kho của tôi" và "Soát lời giải" của bài đã lưu: không có cảnh báo** | **Lỗi** BUG-S2-02 |
| 39 | (7) Cảnh báo không khoá nút | "Dùng bài" bấm được; chốt đề bài đang bị báo sai thành công (200). Không có ý "lệch" thật trong kho nên chưa thử trên ý lệch | Đạt |
| 40 | (8) Học sinh | API: xem 2 bài, mở phiên, gửi lượt kiểm đều 403, không có trường nào; mở `/gv/soan-de` chỉ thấy "Bạn không có quyền…" (`C8-hoc-sinh.png`) | Đạt |

## D. Màn hẹp 390 px (4 bài)
| # | Mã bài (`D390-…`) | Tràn ngang trang | Cảnh báo / trạng thái | Nút (bấm thử) | Phán quyết |
|--|--|--|--|--|--|
| 41 | cd6-tl90-79 | không (390/390) | xuống dòng, đọc đủ | Dùng bài: được | Đạt, NX-05 |
| 42 | thithu-2025-haugiang1-ds2 | không | đọc đủ | Đúng, Báo sai, Dùng bài: được | Đạt, NX-05 |
| 43 | oxyz-033 | không | đọc đủ | Dùng bài: được | Đạt, NX-05 |
| 44 | l11d14-30 (công thức dài) | không | đọc đủ | Dùng bài: được | Đạt, NX-05 |

## E. Nợ lượt trước
| # | Mục | Kết quả | Phán quyết |
|--|--|--|--|
| 45 | 8 bước AI "Lưu ý: … tài liệu chưa đúng …" (lop11-009 ý a, lop11-056 ý b, lop11-110 ý b, l11d14-5, l11d3-11 ý b, l11d6-89, oxyz-064, t4-on8-ds2 ý b) | đủ 8, đọc hiểu được, nói rõ bước trước sai chỗ nào; công thức dựng được; không chữ nội bộ | Đạt |

## Lỗi
### BUG-S2-01 (vừa) · oxd3-6: vẫn hiện "Đáp số" khi đề thiếu dữ kiện
- Bước: Soạn đề → mở bài `oxd3-6`.
- Thấy: ô "Đáp số (máy chưa kiểm): a) Sai b) Đúng c) Đúng d) Sai" ngay trên khối lời giải, trong khi cả 4 ý ghi "Đề thiếu dữ kiện, chưa ra được đáp số" và bước 4 ý d nói không kết luận được đúng hay sai. Ô này lấy đáp án của đề (`answer`), ý d "Sai" không có lời giải nào đỡ.
- Mong đợi: BR-S2-03, AC-SOL-S2-05 và PO-106: lý do thay cho đáp số, không hiện đáp số.
- Ảnh: `BUG-S2-01-oxd3-6.png`. 5 bài cờ chặn còn lại không có đáp án đề nên không lộ; bài cờ chặn nào có `answer` sẽ bị như vậy.

### BUG-S2-02 (vừa, cần PO xác nhận phạm vi) · bài đã lưu từ bài bị báo sai không còn cảnh báo ở "Kho của tôi"
- Bước: mở `thithu-2025-haugiang1-ds2` → "Báo sai" → "Dùng bài" → "Chốt đề" → "Xem trong Kho của tôi" → mở bài → "Soát lời giải".
- Thấy: hai màn chỉ có "Cần xem lại", "AI soạn"; không có "Có thầy cô báo sai". "Soát lời giải" vẫn có nút "Duyệt lời giải này".
- Mong đợi: PO-101 / PO-104 "bản đã lưu / nháp giữ nguyên cảnh báo". Máy chủ giữ đúng (mở lại phiên Soạn đề vẫn thấy); hai màn thư viện chưa hiện. Có thể hai màn này chưa bao giờ hiện cảnh báo (không thử trên bản trước S2).
- Ảnh: `C6-kho-cua-toi.png`, `C6-soat-loi-giai.png`.

## Nhận xét (đúng luật hiện có nhưng dễ hiểu nhầm)
- NX-01 Không còn ý "lệch" nào trong kho thật, nên câu "AI ra khác đáp án…" / "không khớp nhau" (AC-SOL-S2-02, 03) chưa được thấy trên dữ liệu thật.
- NX-02 lop11-056 sau 3 lượt kiểm: băng "Lời giải đã được 3 thầy cô kiểm" đi cùng dòng cảnh báo "Đang dùng đáp án tính lại — thầy cô kiểm lại". Người báo sai mở lại cũng không còn thấy mình đã báo sai (`myVerdict` null), nút "Báo sai" bấm được lại.
- NX-03 cd6-tl90-79: băng xanh "Lời giải theo đề gốc", không có nút kiểm / báo sai; ý a bước 4 "Từ tài liệu" vẫn ghi `d(SD,BC)=CD=2a`, bước 5 ra `a√2`, không bước nào nói bước 4 sai (khác 8 bài ở mục E). Thầy cô đọc dòng "đáp án in 2a" dễ tin bước 4. Đề xuất thêm bước "Lưu ý" (dữ liệu, PO).
- NX-04 Cờ thiếu dữ kiện áp cả bài: l11d3-103 ý a đã chứng minh xong, l11d3-5 ý b đã tính ra số, oxd3-6 ý a, b, c kết luận "Mệnh đề sai / đúng", nhưng mọi ý vẫn ghi "chưa ra được đáp số". Đúng BR-S2-03 nhưng trái với bước ngay trên.
- NX-05 390 px: công thức dài trong bước bị cắt ở mép phải và cuộn ngang được trong khối, nhưng không có dấu hiệu nào cho biết là cuộn được (cd6-tl90-79 bước 1, 4, 7, 10…).

## Chưa kiểm
- WebKit / iPad / iPhone; tính đúng toán của lời giải và đáp án in (chỉ đối với tệp dữ liệu, không đối PDF).
- Chuyển lượt kiểm từ bản một khối cũ sang bản chia bước (PO-101) và nạp bản lời giải đã đổi chữ (PO-104): cần dữ liệu kho cũ / sửa kho, ngoài phạm vi thẻ.
- Màn "Chỉnh nháp" với nháp từ bài bị báo sai (mới kiểm qua màn Soạn đề).
- S3 (báo sai từng bước): chưa làm, không tính.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|--|--|--|--|
| v1.00 | 2026-12-28 | Tạo: 45 mục, Đạt 43, Lỗi 2, TBD 0; 5 nhận xét | (Tester) Anna |
