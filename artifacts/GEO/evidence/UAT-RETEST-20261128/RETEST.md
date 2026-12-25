Phiên bản: v1.0 · 2026-11-28 22:04

# Test lại 16 lỗi UAT sau khi bật AI thật (Tester, thẻ UAT-RETEST)

Môi trường: web http://127.0.0.1:5176, API http://127.0.0.1:8092, đăng nhập GV `GQ7KX2MTB4HN`, Playwright 1920x1080. Tester không sửa code. Script ở `/Users/harry/.claude/jobs/74cc88b7/tmp/retest/` (ngoài repo).
Tổng: **Hết lỗi 2 (UAT-09, UAT-10) · Còn lỗi 13 · Chặn 1 (UAT-08)**. Mã nguồn web/API đang chạy dường như chưa có bản sửa nào cho các lỗi giao diện: chỉ phần "AI thật" (UAT-10) thay đổi. Giả định này chưa kiểm bằng git, độ tin cậy trung bình.

Bằng chứng AI thật: chat chỉnh nháp 8,6 s (log `POST .../chat/messages 200 8627ms`), dựng hình 18 s, tải ảnh 5 s rồi lỗi. Nội dung đáp khác câu mẫu mock.

| Mã | Lỗi tóm tắt | Bước đã làm | Kết quả thấy | Trạng thái | Ảnh |
|---|---|---|---|---|---|
| UAT-01 | Dán đề xong không sửa được | Thêm đề, Dán chữ, dán đề owner, gõ thêm và xoá (Ctrl+End, gõ, Backspace), rồi bấm Dựng hình | Trước Dựng hình: sửa được (255 → 260 ký tự, ô sửa được). Sau Dựng hình: thanh bước hiện "Đã xác nhận chữ", ô chuyển thành `readOnly=true`, gõ không đổi nội dung, không có nút "Sửa đề" (chỉ có "Dựng lại"). Ảnh `uat-01-retest-after-build.png` | **Còn lỗi** (sau khi dựng thì bị khoá) | uat-01-retest.png, uat-01-retest-after-build.png |
| UAT-02 | Tải ảnh báo "không xác nhận được ảnh"; yêu cầu AI đọc ảnh | Tải ảnh PNG chữ đề (tự render từ đề owner) qua ô chọn tệp, 2 lần | Máy chủ gọi AI (PUT .../image 500 sau 5,2 s và 5,8 s). Log: `StreamReadException: Unrecognized token 'Mình'` = AI trả lời bằng lời, không phải JSON, máy chủ không parse được rồi 500. UI: ô tải ảnh biến mất, không có chữ đề, không có thông báo lỗi | **Còn lỗi** | uat-02-retest.png |
| UAT-03 | Đề giao tuyến không dựng được hình | Dán đề owner, Dựng hình, 2 lần | Chạy 18 s (có gọi AI) rồi "Lỗi · Máy không dựng được hình", "Máy chưa dựng được hình từ đề này". Báo lỗi đúng, nhưng không dựng được. Log vẫn có `PlaneEngine plane.unsupported shape=unknown`. Chỉ thử 1 đề (không đủ 5 đề) | **Còn lỗi** | uat-03-retest.png |
| UAT-04 | Một số bài trong "Đề của tôi" không mở xem được | /gv/de-cua-toi, bấm thẻ "Bài 1…" | URL không đổi, không mở chi tiết, không có nút Xem/Sửa; chỉ còn "Chọn để giao" | **Còn lỗi** | uat-04-retest.png |
| UAT-05 | Bản ghi thừa "(đề trống)" và trùng | Đếm thẻ; mở Thêm đề rồi rời; dựng lại đề giống 2 lần; thử tải ảnh | Mở rồi rời: không thêm thẻ (đã hết một nửa lỗi). Dựng cùng đề lần 2, 3: mỗi lần thêm 1 thẻ "Bài 1" (2 → 3 → 4, trùng). Tải ảnh (lỗi UAT-02) sinh thêm 2 "(đề trống)". Không thấy cách xoá nháp | **Còn lỗi** | uat-05-retest.png |
| UAT-06 | Nhãn sai "hình do AI dựng", nút giao vẫn bật | Xem nhãn thẻ ở /gv/de-cua-toi sau dựng lỗi | Mọi thẻ dựng lỗi vẫn ghi "Cần xem lại · hình do AI dựng", nút "Chọn để giao" bật | **Còn lỗi** | uat-06-retest.png |
| UAT-07 | Văn bản dồn thành đoạn, cần bullet | Xem "Nháp hiện tại" (chỉnh nháp), đề ở Đề của tôi / Kho của tôi / Trình chiếu, khung bài giảng | Đề "1. 2. 3." vẫn thành 1 đoạn ở nháp, chi tiết đề, trình chiếu; bài giảng "Ba việc cần làm: (1)(2)(3)" vẫn một đoạn. Không thấy ul/ol ở các vùng này | **Còn lỗi** | uat-07-retest.png |
| UAT-08 | Phương án tích hợp AI (kế hoạch) | Tìm bản phương án trong repo/evidence | Không phải lỗi chạy được: là việc lập phương án chờ owner duyệt; chưa thấy tệp phương án. Một phần (c) chat chỉnh nháp dùng AI thật đã chạy (xem UAT-09). Ảnh = ảnh chat | **Chặn** (Cần: PO/Jarvis – trình phương án cho owner duyệt) | uat-08-retest.png |
| UAT-09 | Chat chỉnh nháp không ra đề xuất | Draft 01a222a9-c4fc…, gửi "Thêm mặt phẳng (α) song song (ABCD)…", 2 lần; Nhận; Hoàn tác | Phản hồi 8–10 s, đề xuất cụ thể trước → sau (thêm câu 4 / thêm vào phần dẫn) kèm "Chưa chắc: …", Nhận cập nhật nháp, Hoàn tác được. Log chat không còn `plane.unsupported`. Còn nhẹ: đề xuất chỉ là chữ, chưa có thay đổi hình; nhãn "Máy chưa kiểm" | **Hết lỗi** (lưu ý: chưa có "dựng thêm vào hình") | uat-09-retest.png |
| UAT-10 | Bật AI thật Anthropic Sonnet | Dùng hành vi: chat 8,6 s, dựng 18 s, tải ảnh 5 s; `/actuator/health` UP. Không đọc khoá, không đọc log khởi động có provider | Máy chủ gọi AI thật, nội dung khác câu mock. Chưa kiểm dòng log provider/model và grep repo (ngoài phạm vi chặn đọc khoá) | **Hết lỗi** (theo hành vi) | uat-10-retest.png |
| UAT-11 | Dán ảnh clipboard (Ctrl/Cmd+V) | Thêm đề, Tải ảnh, giả lập sự kiện paste có PNG lên body, ô tải và window | Không phản ứng (`defaultPrevented=false`, không xem trước, không gọi API), không có dòng gợi ý "Có thể dán ảnh" | **Còn lỗi** | uat-11-retest.png, uat-11-retest-paste.png |
| UAT-12 | Bài giảng từ từ khoá chưa có hình | HKG-01, bấm từ khoá ở Gợi ý 1 | Khung "Góc giữa đường thẳng và mặt phẳng" chỉ có chữ, 0 svg/img/canvas | **Còn lỗi** | uat-12-retest.png |
| UAT-13 | Nhãn chờ soát không có nút Soát ngay | Như UAT-12, vai GV | Dòng "Nội dung đang chờ giáo viên soát", chỉ có nút "Đóng". Chưa test vai HS/403 vì chưa có nút | **Còn lỗi** | uat-13-retest.png |
| UAT-14 | Tiêu đề thẻ Kho của tôi bị cắt cụt | /gv/kho-de-cua-toi | Thẻ vẫn "Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song", cụt giữa câu, không "…", không `title` | **Còn lỗi** | uat-14-retest.png |
| UAT-15 | Đề chưa có lời giải không có nút thêm | Chi tiết đề trong Kho của tôi | Chỉ có "Đề xuất vào Kho chung" (tắt), "Soát lời giải", "Trình chiếu"; không có "Tạo lời giải bằng AI" / "Tự viết lời giải" | **Còn lỗi** | uat-15-retest.png |
| UAT-16 | Trình chiếu: đề một đoạn, placeholder phẳng, hỏi đáp AI, Che lời giải | Mở Trình chiếu đề UAT-03, bấm Hỏi đáp AI | Vẫn "Hình phẳng của đề" cho đề Không gian; đề một đoạn; "Hỏi AI về đề này (bản thử dùng AI giả lập)" không có ô nhập; "Chưa có lời giải" tắt (Che lời giải/Hiện bước kế chưa test được vì UAT-15) | **Còn lỗi** | uat-16-retest.png, uat-16-retest-hoidap.png |

Ghi chú ảnh: uat-08-retest.png là bản sao uat-09-retest.png, uat-10-retest.png là bản sao uat-09-retest.png (chứng cứ AI thật), uat-13-retest.png trùng nội dung với uat-12 (cùng khung bài giảng).

## Dữ liệu đã tạo khi test (đề/nháp trong DB local)
Nháp từ dựng lỗi (cùng đề owner): `01a222a9-c4fc-72e9-b955-ffa34596196f`, `01a222a9-6156-7329-bcec-ac9035fec98a`, `01a222ab-8c2d…` (từ tải ảnh), `01a222aa-d462-739e-b336-5c0c457868d3` (từ tải ảnh), cùng 2 nháp "Bài 1" lúc 21:57 và 21:58. Thẻ "Chọn để giao": 4 → 6. "(đề trống)" thêm 2 (21:59). Draft 01a222a9-c4fc đã Nhận rồi Hoàn tác 1 lượt chat (gồm đề xuất thứ 2 chưa nhận). Chưa xoá gì.

Số lượt gọi AI thật: dựng 3, ảnh 2, chat 2 (tổng khoảng 7, trong ngân sách).

## Phát hiện mới (ngoài 16 mục, không mở rộng)
- N-1 (nặng): `PUT /problem-drafts/{id}/image` trả 500 khi AI trả lời không phải JSON (`Unrecognized token 'Mình'`); nên bắt lỗi parse thành thông báo rõ. UI không báo gì và ô tải ảnh biến mất (liên quan UAT-02).
- N-2: Chỉ tải ảnh (thất bại) cũng tạo bản ghi "(đề trống)" mới (UAT-05).
- N-3: Màn Thêm đề giữ trạng thái đề cũ khi vào lại; "Thêm đề khác" mở sang tab Tải ảnh (mặc định tab ảnh), không phải tab Dán chữ.
- N-4: Trong ô nháp có "(thê" do thao tác gõ thử của Tester (không phải lỗi hệ thống) nằm trong draft 01a222a9-c4fc.

## Lịch sử
- v1.0 · 2026-11-28 22:04 · bản đầu · Tester (agent)
