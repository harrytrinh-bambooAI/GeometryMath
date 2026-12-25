# PROGRESS · GeometryMath (GEO) · cập nhật 26/12/2026 06:36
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

## Lượt 26/12/2026 06:36 (Harry 26/12: lời đọc video, khoá ở retail, kho 3.000, AI thật, sửa lỗi sót)
- ĐÃ GIAO Harry: demo v1.03 (AI thật + lời đọc Google). Khoá AI còn hiệu lực; khoá TTS ở `<repo chính>/.claude/secrets/` (ngoài git).
- ĐÃ COMMIT (mới nhất e460b52): kho 17 lô, 3.057 mục, không trùng 3.021, check_input lỗi 0; bug vòng 2 BUG-LEGO-11…21 của Justin + Will (504d07b; verify 421 đơn vị + 335/335 tích hợp, web-build đạt, e2e 86/86, AI giả lập); dữ liệu sửa qua 3 vòng soát độc lập (REVIEW-D456, -R2, -R3; FIX-D456-kane v1.02, FIX-D456-celine v1.00): vòng 3 còn 1 nặng / 100 mẫu, đã sửa (91b3d3e); nhãn gắn lại (e460b52).
- CHƯA COMMIT trong cây làm việc (chờ `make verify`): K-GEOUX36 Justin (5 nút mới C.VEC.LUC, O.VEC.LUC, C.KC.DT-SS, C.VT.THUA-NHAN, E.DINH-VE-THEM; taxonomy v1.06; chuẩn hoá ngoặc lớn; nav_sim / eval_gold; read9, 10, 12; final 6 lô; golden; `make test` 422 ca theo Justin) · K-GEODATA25 Tiara (REVIEW-NUT-MOI.md v1.00; sửa 14 dòng lực + 5 dòng nút khác ở read1, 3, 4, 6, 9, 10) · K-GEOUX35 Will phần A (nối staleSolution / suspect, e2e 90/90 theo Will).
- Đang chạy: K-GEOUX35 Will phần B — quay demo v1.04 bằng AI thật (giữ cụm CSDL).
- Bước tiếp: (1) Will xong → xem ảnh + khung video, ffprobe, quét khoá → `cd app && unset GEO_AI_PROVIDER GEO_AI_API_KEY && make lego-sync && make up && make verify; make down && make web-build && make e2e ARGS="--project=api --project=ui-chromium tests/s2e4 tests/s2e3 tests/theme"; make down` → commit chung Justin + Tiara + Will → gửi Harry v1.04; (2) Tester chạy lại BUG-LEGO-11…21 trên app thật + AI thật; (3) QC sửa kỳ vọng TC-LEGO-009, 012, 013, 022, 024, 028, 037, 050, 054; (4) còn hở dữ liệu: 72 mục trắc nghiệm trống đáp án ở lô Kane, 147 mục d4 nguồn không có lời giải, 5 mục oxyzd5 nghi nguồn sai (oxd5-30, 32, 51, 65, 68), cd6-tl90-79 (nguồn 2a, đúng a√2), t4-td4-ds2 ý d, ck5-w27; 56 lời giải mới chép chưa soát; quy ước góc hai vectơ chưa chốt; (5) 7 dạng mỏng → H-07.
- Sự cố nhỏ 26/12: Tiara dọn tệp tạm bằng `rm -f /tmp/tiara_*` (mẫu quá rộng, ngoài thư mục tạm của việc); không mất tệp dự án.
- Quyết định mới (DECISIONS 26/12): đáp án nguồn gạch chân / tô màu là đáp án nguồn; vẫn cho "Báo sai" khi đủ người kiểm; trần đề từ ảnh 4.000; lời giải rút gọn không tính là lời giải nguồn; dừng tải tự động toanmath.
- Thẻ Harry còn mở: H-01 (push), H-03 (ngưỡng kiểm, tạm 3), H-06 (lưu ảnh, tạm lưu), H-07 (nguồn đề cho dạng mỏng).
