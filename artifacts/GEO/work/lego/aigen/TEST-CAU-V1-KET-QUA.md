# Kết quả TEST-CAU-V1, lượt 1 (TC-CAU-01 đến 30) · K-GEOSOL242
Phiên bản: v1.00 · 29/12/2026 17:52 · (Tester) Anna

## Điều kiện chạy

- Bản app thử do phiên điều phối bật: mã commit `f6304cc7`, máy chủ `http://127.0.0.1:8095`, web `http://127.0.0.1:5195`, công tắc `GEO_LEGO_CREATE_FLOW=cau-v1`, AI giả lập (`gia-lap-1`), CSDL `geo_e2e`, kho 3.650 bài.
- Bộ ca: TEST-CAU-V1 **v1.02** (không phải v1.03).
- Xác nhận luồng mới: lượt tạo của TC-CAU-01 ghi `soan_cau.v1.03` và `cham_cau.v1.01` ở `/test-hooks/ai/calls`.
- Tài khoản: giáo viên thử `teacherLib(nn, làn 3)` của S2-E4, mỗi ca một người (làn 4, 5 cho vài phép thử thêm ở TC-06, TC-14).
- ĐKC đặt bằng `PUT …/layers {H.CHOP, D.TG.CAN, Q.CHAN.DINH}`. Trình duyệt chạy ẩn (chromium).
- Bằng chứng thô (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-cau/`, gồm `TC-CAU-nn.json` (phản hồi), `TC-CAU-nn-*.png` (ảnh màn), `ui-drafts.json`, `ui-errors.json`, `ui-misc.json` (chữ đọc trên màn). Ảnh chưa đóng khung, mũi tên.

## Kết quả

Đạt 23 · Lỗi 2 · Chặn 5 / 30

| Mã | Kết quả | Bằng chứng | Ghi chú |
|---|---|---|---|
| TC-CAU-01 | Đạt | `POST create` 200, `machine=ok`, `gen=true`, đáp án "A", 4 phương án, ghi chú đúng một dòng "Máy tính lại đúng đáp số, …"; 1 soạn 1 chấm. Màn: `TC-CAU-01.json`, `TC-CAU-01-1.png` | |
| TC-CAU-02 | Đạt | `cau:khong-may`: `machine=ok`, một dòng "… Câu này máy không tính lại được, thầy cô nên xem kỹ."; màn khớp. `TC-CAU-02-1.png` | |
| TC-CAU-03 | Đạt | Gõ xin đúng sai: 4 ý a–d, đáp án "a) Đ; b) S; c) Đ; d) S", `ok`, dòng "… chưa kiểm từng mệnh đề." rồi câu báo chữ gõ; màn khớp. `TC-CAU-03-1.png` | |
| TC-CAU-04 | Đạt | Gõ xin trả lời ngắn: đáp án "45", không phương án, `ok`, câu báo chữ gõ ở cuối. `TC-CAU-04-1.png` | |
| TC-CAU-05 | Đạt | Gõ "tự luận": `review`, "Câu tự luận: máy chưa kiểm được phần lập luận." + câu báo chữ gõ; nhãn "Cần xem lại". `TC-CAU-05-1.png` | |
| TC-CAU-06 | Lỗi | Thẻ câu hỏi `C.VG.DT-MP`, không gõ: 200, `machine=ok`, đề trắc nghiệm 4 phương án. Thử thêm `C.VG`, `C.VG.DT-DT`, `C.VG.MP-MP`, `C.SS.DT-MP`, `C.GT.HINH-GI`: đều trắc nghiệm. `TC-CAU-06.json`, `TC-CAU-06-1.png` | BUG-CAU-01 |
| TC-CAU-07 | Đạt | Gõ "SA = a√3/2": câu báo có ở trao đổi và dòng cuối; nút "Chỉnh đề" bấm được (con trỏ vào ô nhập). Phiên thứ hai: gõ khi chỉnh nháp rồi tạo lại, cũng có ở hai nơi. Không thấy câu cũ. `TC-CAU-07.json`, `TC-CAU-07-chinh.png` | |
| TC-CAU-08 | Đạt | `cau:sai-may`: `review`, chỉ dòng "Máy tính lại không khớp đáp số."; 2 soạn 1 chấm. `TC-CAU-08-1.png` | |
| TC-CAU-09 | Đạt | `cau:lech`: "AI giải lại ra đáp án khác."; `cau:lech-b`: "… ở ý b." + câu báo chữ gõ; mỗi phiên 2 soạn 2 chấm. `TC-CAU-09-1.png`, `-2.png` | |
| TC-CAU-10 | Đạt | 4 cờ cho 4 dòng đúng nguyên văn, đều "Cần xem lại", không hiện mã cờ. `TC-CAU-10-1.png` đến `-4.png` | |
| TC-CAU-11 | Đạt | `cau:cham-loi`: 200, 1 soạn + 2 chấm lỗi, "Chưa cho AI giải lại được để đối chiếu."; không báo lỗi đỏ. `TC-CAU-11-1.png` | |
| TC-CAU-12 | Đạt | `cau:trung`: "Đề gần giống bài ck5-v34 đã có trong kho."; 2 soạn 1 chấm. `TC-CAU-12-1.png` | |
| TC-CAU-13 | Đạt | `cau:chua-chac`: dòng máy tính lại + 3 dòng "AI còn chưa chắc: …", mục thứ tư không hiện, mỗi dòng một hàng. `TC-CAU-13-1.png` | Đúng hành vi bản này |
| TC-CAU-14 | Đạt | 4 phiên đầu `ok`, 2 soạn; `sai-may-roi-hong` / `-roi-loi`: `review`, 1 chấm, chỉ dòng máy tính lại. Một lượt bấm thêm đúng 1 nháp (0 → 1). `TC-CAU-14.json` | |
| TC-CAU-15 | Đạt | `hong-khuon` 503, `mode=error` 503, `mode=timeout` 504; đúng câu "Chưa tạo được đề. …"; không có nháp, thẻ giữ nguyên; bỏ kịch bản bấm lại được. `TC-CAU-15-*.png` | Sau câu có "(mã yêu cầu: …)" và nút "Thử lại" |
| TC-CAU-16 | Đạt | `cau:tu-choi`: đúng câu, 2 soạn 0 chấm, không nháp. `TC-CAU-16-tu-choi.png` | |
| TC-CAU-17 | Đạt | `cau:sai-day`: "AI đã ra đề hai lần vẫn sai điều kiện (cần đáy Tam giác cân, đề ra đáy Hình vuông) …"; không nháp. `TC-CAU-17-sai-day.png` | |
| TC-CAU-18 | Lỗi | API đúng: 409 "Chưa hỗ trợ tạo bài toạ độ, …", 0 lượt AI, không nháp. Màn: phiên `M.OXYZ` có bài gợi ý vẫn hiện nút "Tạo mới với AI" bấm được; bấm ra câu 409. `TC-CAU-18.png`, `TC-CAU-18-bam.png` | BUG-CAU-02 |
| TC-CAU-19 | Chặn | Phần `cau-v1` đạt: đúng câu chờ, nút tạo ẩn trong lúc chờ, 1 soạn 1 chấm, xong thì câu chờ mất (`TC-CAU-19-cho.png`). Phần công tắc `cu` chưa chạy | Đã thử: chạy phần `cau-v1`; công tắc chỉ đọc lúc khởi động, Tester không được khởi động lại · Cần: phiên điều phối bật bản công tắc `cu` |
| TC-CAU-20 | Đạt | Băng "Lời giải của AI — cần thầy cô kiểm lại", "AI soạn 100%", nhãn đạt; `aiComposed=true`, `solutionOrigin=ai`; tải lại y như cũ. `TC-CAU-20.png` | |
| TC-CAU-21 | Chặn | Không chạy | Đã thử: tìm móc đổi công tắc khi đang chạy, không thấy (giá trị đọc lúc khởi động) · Cần: phiên điều phối bật bản công tắc `cu` |
| TC-CAU-22 | Chặn | Phần nháp từ kho đạt: "Dùng bài" `cd6-kn36-43` ra "Máy chưa kiểm", không có "kiểm bằng máy" (`TC-CAU-22-kho.png`). Phần nháp A của luồng cũ chưa chạy | Đã thử: phần kho; nháp A chỉ tạo được khi công tắc `cu` · Cần: phiên điều phối chạy `cu` rồi `cau-v1` trên cùng CSDL |
| TC-CAU-23 | Đạt | 390×844, "tự luận" + `cau:chua-chac`: đủ 5 dòng, không cắt, không chồng, `scrollWidth=390`, không mở trao đổi. `TC-CAU-23-view.png` | |
| TC-CAU-24 | Chặn | Đã soát 33 bản chữ trên màn của TC-CAU-01 đến 19: không thấy tên kịch bản, tên trường, mã nhãn, mã cờ, mã HTTP, tên model, vết ngăn xếp, LaTeX trơ hay câu tiếng Anh. Ca đòi gom cả 31, 33, 35 | Đã thử: soát 01–19 · Cần: lượt sau chạy TC-CAU-31, 33, 35 rồi soát nốt. Câu báo lỗi có kèm "(mã yêu cầu: …)", PO xem có chấp nhận không |
| TC-CAU-25 | Đạt | 5 kịch bản trộn: đều 503 "Chưa tạo được đề. …", 0 chấm, không nháp, thẻ giữ nguyên; màn khớp. `TC-CAU-25-*.png` | |
| TC-CAU-26 | Đạt | `sai-day` ra câu sai điều kiện, `tu-choi` ra câu từ chối; không câu chung, không nháp. `TC-CAU-26-*.png` | |
| TC-CAU-27 | Đạt | (a) một dòng máy tính lại; (b) thêm "AI giải lại ra đáp án khác."; (c) thêm "Chưa cho AI giải lại được …"; 2 soạn, không quá 2 chấm. `TC-CAU-27-1.png` đến `-3.png` | |
| TC-CAU-28 | Đạt | Đạt: "Đáp số: B"; cần xem lại: "Đáp số (cần thầy cô kiểm): A" (ô kiểu chưa kiểm); sau "Chốt đề" giữ nguyên chữ. `TC-CAU-28-*-nhap.png`, `-chot.png` | |
| TC-CAU-29 | Chặn | Không chạy | Đã thử: công tắc đọc lúc khởi động; tên kịch bản luồng cũ Dev mới đoán · Cần: phiên điều phối bật `cu` rồi `cau-v1`; Dev BE xác nhận `s2e3:solve-wrong`, `s2e3:build-error` |
| TC-CAU-30 | Đạt | Gõ "lớp 10": trả lời "Kho chưa có bài lớp 10: …"; tạo được nháp; câu báo chữ gõ ở trao đổi và dòng cuối; không thêm câu về lớp. `TC-CAU-30.json`, `TC-CAU-30-1.png` | Lớp ghi trong phiếu (11 / 12) không quan sát được qua app bản này |

## Bug mới

### BUG-CAU-01 · Chọn thẻ câu hỏi chứng minh không ra được tự luận (TC-CAU-06) · mức Vừa

- Bước: phiên mới, không gõ; đặt Hình chóp, đáy Tam giác cân, chân đường cao tại đỉnh; chọn thêm thẻ câu hỏi "Đường thẳng vuông góc mặt phẳng" (`C.VG.DT-MP`); bấm "Tạo mới với AI".
- Mong đợi (PO-128 điểm 1): ra câu tự luận, "Cần xem lại", dòng "Câu tự luận: máy chưa kiểm được phần lập luận.".
- Thực tế: ra trắc nghiệm, "Đáp số: đã kiểm bằng máy". Gõ "chứng minh đường thẳng vuông góc mặt phẳng" thì ra tự luận đúng.
- Nguyên nhân khả dĩ (đọc mã, chưa chứng minh): `CauPhieu.loaiCau` chỉ xét `layers["A"]` chứa `A.CM`, nhưng lớp `A` không hiện thành thẻ (`SHOWN` không có `A`) và `PUT …/layers` với `A.CM` trả 400 "Nhãn không có trong danh mục".
- Cần PO chốt: thẻ nào được tính là "câu hỏi chứng minh".

### BUG-CAU-02 · Màn bài toạ độ Oxyz có bài gợi ý vẫn mời "Tạo mới với AI" (TC-CAU-18) · mức Vừa

- Bước: phiên mới, gõ "bài toạ độ Oxyz viết phương trình mặt phẳng"; ở màn bài gợi ý, xem hàng nút dưới đề; bấm "Tạo mới với AI".
- Mong đợi: màn không mời tạo mới cho bài toạ độ.
- Thực tế: nút hiện và bấm được; bấm thì báo "Chưa hỗ trợ tạo bài toạ độ, thầy cô xem bài trong Kho đề". Không tốn lượt AI, không sinh nháp.
- Nguyên nhân khả dĩ: phản hồi phiên trả `actions=["tao-moi"]` cho phiên Oxyz có bài gợi ý (chỉ nhánh 0 bài loại trừ Oxyz); `Suggestions.tsx` hiện nút theo đó.
- Lưu ý: PO-115 điểm 1 nêu rõ màn 0 bài; màn có bài gợi ý theo chữ của TC-CAU-18. Có thể đã có từ trước BE-3.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 17:52 | Lượt 1, TC-CAU-01 đến 30 trên bản BE-3 (K-GEOSOL242) | (Tester) Anna |
