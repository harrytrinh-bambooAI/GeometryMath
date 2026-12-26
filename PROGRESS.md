# PROGRESS · GeometryMath (GEO) · cập nhật 26/12/2026 08:17
Mục tiêu: yêu cầu Harry 25/12 23:02 (`artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.03 §10): chat ra đề trên app thật, khớp / tạo mới với AI, đọc ảnh, lưu vào dạng, tạo dạng mới, quay demo bằng chính hệ thống. → Đã làm đủ với AI GIẢ LẬP.
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (H-01).

Đã xong (phiên chính chạy lại lệnh kiểm; commit mới nhất e48877d + commit demo v1.01):
- Tài liệu `artifacts/GEO/work/lego/ux/`: FEATURE-CHAT-RA-DE v1.00, TECH-LEGO-UX v1.00, mock v1.01, REVIEW-DOM v1.01, REVIEW-FONT v1.00, TC-LEGO v1.00 (65 ca), FE-BE-CONTRACT v1.00, RUN-LEGO-R1 v1.00 (39 ca Cao: 33 Pass, 6 Fail, 10 bug).
- Backend BE-0…5 + lô sửa bug (V880–V884, `/api/v1/teacher/lego`): `make verify` 415 đơn vị, 325/325 tích hợp.
- Frontend màn `/gv/soan-de` nối API thật + lô sửa bug: `make web-build` exit 0, 178 ca. e2e `tests/s2e4 tests/s2e3 tests/theme`: 82/82.
- Demo app thật: `artifacts/GEO/work/lego/demo/lego-app-demo-v1.01.mp4` (157 giây, AI giả lập ghi trên màn); lệnh quay lại ở `demo/README.md` §Quay lại.
- Phông theme mặc định: Be Vietnam Pro. 378 lời giải chép lại LaTeX.

Bước tiếp theo (chưa làm, theo ưu tiên):
1. Tester chạy lại 6 ca trượt (TC-LEGO-004, 012, 036, 037, 041, 058) + 26 ca Vừa / Thấp; QC sửa kỳ vọng 8 ca (RUN-LEGO-R1 §5; TC-012 theo DECISIONS 26/12 00:56).
2. Reporter e2e nhận mã `TC-LEGO-*` (hiện cảnh báo sai định dạng, không tính truy vết).
3. K-GEOUX10: e2e ghi cứng ngày 12/2026 (s3e2, s5e4/s5e5).
4. Soát độc lập diff backend lego (chưa ai soát); nút "Sửa lời giải", "Báo sai", "Giao bài", "Kho chung" còn là "(sắp có)" / thông báo; màn cho người soát nội dung; "Tạo lời giải" cho nháp riêng còn có thể gắn câu "Chưa soạn được…"; lỗi 500 ở solve / accept / check chưa có "Thử lại".
5. Khi Harry trả lời H-05: đo prompt `lego_*` với AI thật (Sonnet 5.6), quay demo AI thật.
LUÔN `unset GEO_AI_PROVIDER GEO_AI_API_KEY` trước lệnh chạy app. Chỉ cổng 54329 / 6389; một agent dùng cụm tại một thời điểm.

Board Harry (`.claude/boards/OWNER.md`): H-01 push dữ liệu đề · H-03 ngưỡng giáo viên kiểm (tạm 3) · H-04 mở rộng kho 3.000 (mặc định: bổ sung có mục tiêu) · H-05 AI thật hay giả lập (mặc định giả lập) · H-06 lưu ảnh đề (mặc định lưu).
Nợ dữ liệu: 866 bài chưa có lời giải; 157 chưa đáp án; ~283 lời giải chép lại chưa soát độc lập; SOLFIX-NOTES 21 mục nghi lệch; 6 nhãn Đáy lop11d3; l11d3-69 ý b; 5 đề ký hiệu toán ngoài `$`.

## Lượt 26/12/2026 07:45 (Harry 26/12 sáng: 3 video demo + hướng dẫn tính năng + nhãn tính năng chưa sẵn sàng; TẤT CẢ quay trên hệ thống thật, số liệu thật)
- Nền đã xong + commit (mới nhất 1191a32): kho 17 lô 3.057 bài (đều gợi ý được), 5 nút mới trong cây phân loại, dữ liệu qua 3 vòng soát độc lập; bug vòng 2 + vòng 3 đã sửa (8c1139f: verify 422 đơn vị + 341/341 tích hợp, e2e 92/92); Tester kiểm lại trên app thật (RUN-LEGO-R3 v1.01): sẵn cho giáo viên dùng thử.
- Bộ demo (thư mục `artifacts/GEO/demo/`): FEATURE-GUIDE.md v1.00 (61 tính năng: 32 sẵn sàng / 24 còn hạn chế / 5 chưa), NOT-READY.md, SCRIPT-V2-hoc-sinh.md (12 cảnh), SCRIPT-V3-thay-tro.md (11 cảnh) — commit 673d93f. Video 1 `GEO-demo-1-soan-de-AI-v1.05.mp4` (mở đầu Bamboo + kết; thân v1.04) — commit ca0dc24, ĐÃ GỬI Harry. Bộ khung slide dùng lại: `brand/attach.py` (README v1.00).
- Đã commit 10449dc (26/12/2026 08:17): nhãn "Sắp có" / "Thử nghiệm" + khoá 18 mục (NOT-READY v1.02), Tổng quan lời thường, cờ tính năng `GET /api/v1/account/features`, ca đầu-cuối dùng ngày tương đối. Lệnh kiểm phiên chính: verify 424 đơn vị + 344/344 tích hợp; web-build đạt; e2e TOÀN BỘ api + ui-chromium 1.242/1.242 (AI giả lập). Lưu ý: lượt e2e toàn bộ ghi đè ảnh trong `artifacts/GEO/evidence/FIX-UAT-UI-20261128` và `evidence/theme` → `git checkout --` hai thư mục đó trước khi commit.
- Đang chạy: K-GEODEMO6 Justin (giữ cụm CSDL): quy tắc gỡ cảnh báo báo sai + BUG-LEGO-28, l11d3-27 không hiện, câu phủ định, hạn nộp seed quá hạn → xong thì phiên chính chạy lại verify + e2e toàn bộ rồi COMMIT NGAY (Will chờ commit này mới quay) · K-GEODEMO7 Will: pha 1 viết `app/e2e/demo/v2-hoc-sinh.demo.ts`, `v3-thay-tro.demo.ts`, lời đọc; pha 2 quay video 2, 3 + quay lại thân video 1 trên app thật (AI thật ≤ 120 lệnh), gắn mở đầu / kết → `GEO-demo-1…v1.06.mp4`, `GEO-demo-2-hoc-sinh-v1.00.mp4`, `GEO-demo-3-thay-tro-v1.00.mp4`, `artifacts/GEO/demo/README.md`.
- Bước tiếp: (1) nghiệm thu Justin → commit; (2) nghiệm thu 3 video (ffprobe, âm lượng, tự xem khung, tính lại đáp số, quét khoá) → commit → gửi Harry; (3) BA cập nhật FEATURE-GUIDE lên v1.01 theo trạng thái sau khi gắn nhãn; (4) lời giải AI còn lẫn chữ thường 2/5 (Dev FE); (5) Tester kiểm nhãn "Sắp có" trên app thật.
- App thao tác hình: CÓ xem / xoay / phóng to / đổi số đo bằng ô / thêm điểm, đoạn, mặt phẳng / giao điểm hai đường / giao tuyến; CHƯA kéo tay co giãn, xem trước sửa đổi (học sinh), giao đường – mặt một thao tác, lưu / hoàn tác nét vẽ → không đưa vào video, ghi "Sắp có" (H-08).
- Thẻ Harry mở: H-01 (push), H-03 (ngưỡng kiểm, tạm 3), H-06 (lưu ảnh, tạm lưu), H-07 (nguồn đề dạng mỏng), H-08 (4 thao tác hình chưa có; 2 câu chữ slide Bamboo).
- Dữ liệu còn hở: 72 bài trắc nghiệm trống đáp án, 147 bài d4 nguồn không có lời giải, 8 bài nguồn nghi sai đáp án, 56 lời giải mới chép chưa soát.
