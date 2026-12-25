# PROGRESS · GeometryMath (GEO) · cập nhật 26/12/2026 05:56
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

## Lượt 26/12/2026 05:56 (Harry 26/12: lời đọc video, khoá ở retail, kho 3.000, AI thật, sửa lỗi sót)
- ĐÃ GIAO Harry: demo v1.03 trên app thật bằng AI thật Sonnet + lời đọc Google (`artifacts/GEO/work/lego/demo/lego-app-demo-v1.03.mp4`, 4:39; commit 31631f6). Khoá AI còn hiệu lực; khoá TTS ở `<repo chính>/.claude/secrets/` (ngoài git); TTS miễn phí 1 triệu ký tự / tháng, mới dùng ~15 nghìn.
- App đã commit (b1c2028, 89f74cc): AI thật chạy được (`GEO_AI_PROVIDER=anthropic`; demo `GEO_DEMO_REAL_AI=1`); kho chỉ nạp lô có trong `final/`; `make lego-sync`; verify 419 đơn vị + 330/330 tích hợp trên kho 3.057 mục; web-build 184 ca; e2e 83/83 (kho 2.716, AI giả lập).
- Kho: 17 lô, 3.057 mục, không trùng 3.021, check_input lỗi 0, đã chốt nhãn hết (read7–12) → qua mốc 3.000 về SỐ. Chất lượng 9 lô mới (1.585 bài) đang sửa: REVIEW-D6.md, REVIEW-D456.md (sai nặng 4,4 % mẫu); Kane đã sửa 6 lô (ab3cea6, FIX-D456-kane.md), Celine chép lại nguyên văn cd6 (a7121a1).
- Vòng 2 Tester (RUN-LEGO-R2.md, commit trước 89f74cc): 10/10 bug cũ đã sửa; bug mới BUG-LEGO-11…22 (Vừa 5, Nhẹ 7).
- CHƯA commit trong cây làm việc: K-GEOUX34 Will (bug giao diện vòng 2; web-build 189 ca theo Will; e2e chưa chạy) — chờ Justin xong rồi phiên chính chạy `make verify` + `make web-build` + `make e2e ARGS="--project=api --project=ui-chromium tests/s2e4 tests/s2e3 tests/theme"` rồi commit chung. Will đọc các trường Justin đang thêm: `myVerdict`, `solutionStale`, `cells[].suspect`, `maxChars`, `duplicate.exact` → kiểm tên khớp FE-BE-CONTRACT.
- Đang chạy: K-GEOUX33 Justin (bug máy chủ + prompt AI vòng 2; giữ cụm CSDL) · K-GEODATA18 Tiara (soát độc lập vòng 2 các mục Kane sửa → REVIEW-D456-R2.md) · K-GEODATA19 Celine (sửa thithu4 + cd6 theo QC → FIX-D456-celine.md; có đổi `parts` vài mục → cần QC gắn lại rồi `make lego-sync`).
- Bước tiếp: (1) nghiệm thu Justin + Will như trên, commit; (2) sau Celine: QC gắn lại mục đổi `parts`, `make lego-sync`, verify, commit; (3) theo REVIEW-D456-R2: sửa tiếp / soát độc lập lô Celine; đáp án oxyzd5 còn trống; (4) mở dạng mới trong taxonomy: vectơ lực (32 mục), vị trí thừa nhận, KC hai đường song song, đỉnh vẽ thêm; chốt quy ước góc hai vectơ; (5) QC sửa kỳ vọng TC-LEGO-009, 012, 013, 022, 024, 028, 037, 050, 054; 54/65 ca TC-LEGO chưa có test tự động; (6) quay lại demo sau khi sửa bug (phụ đề không đè nội dung); (7) 7 dạng mỏng chưa tăng → H-07.
- Quyết định mới (DECISIONS 26/12): dừng tải tự động toanmath; lời giải rút gọn không tính là lời giải nguồn; vẫn cho "Báo sai" khi đã đủ người kiểm; trần đề từ ảnh 4.000; ca kiểm IP bỏ qua bảng `lego_item`.
- Thẻ Harry còn mở: H-01 (push), H-03 (ngưỡng kiểm, tạm 3), H-06 (lưu ảnh, tạm lưu), H-07 (nguồn đề khi trang cấm tải tự động).
