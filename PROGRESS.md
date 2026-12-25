# PROGRESS · GeometryMath (GEO) · cập nhật 26/12/2026 05:41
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

## Lượt 26/12/2026 05:41 (Harry 26/12: lời đọc video, khoá ở retail, kho 3.000, AI thật, sửa lỗi sót)
- ĐÃ GIAO Harry: demo v1.03 quay trên app thật bằng AI thật Sonnet + lời đọc Google (`artifacts/GEO/work/lego/demo/lego-app-demo-v1.03.mp4`, 4:39; commit 31631f6). Khoá AI còn hiệu lực; khoá TTS ở `<repo chính>/.claude/secrets/` (ngoài git); hạn mức TTS 1 triệu ký tự / tháng, mới dùng ~15 nghìn.
- App (commit b1c2028): AI thật chạy được (`GEO_AI_PROVIDER=anthropic`; demo: `GEO_DEMO_REAL_AI=1`), số đo ở `ux/AI-REAL-R1.md` v1.01; kho chỉ nạp lô có trong `final/`; `make lego-sync`; verify 419 đơn vị + 330/330 tích hợp, web-build 184 ca, e2e 83/83 (đều AI giả lập).
- Kho: 3.057 mục, không trùng 3.021 (check_input lỗi 0) → QUA MỐC 3.000 về số. 9 lô mới (1.585 bài): thithu4, lop11d4, lop12d4, cuoikyd5, lop11d5, lop12d5, oxyzd5, lop11d6, cd6. Nhãn lần hai đủ cả 9 lô (read7–12). Đã `make lego-sync`: chốt 17 lô, 3.057 mục — `final/` của lop11d6, cd6, cuoikyd5 + 2 tệp golden CHƯA commit, chờ `make verify` (cụm CSDL đang do Anna dùng).
- CHẤT LƯỢNG kho mới chưa đạt: REVIEW-D456.md (QC Tiara, 160 mục mẫu) sai nặng 4,4 %, sai nhẹ 6 %; REVIEW-D6.md lời giải rút gọn sai 8/30. Quyết định: lời giải rút gọn không tính là lời giải nguồn.
- Đang chạy: K-GEOUX29 Anna (RUN-LEGO-R2, phần 1–3 xong, còn phần AI thật) · K-GEODATA16 Celine (chép lại nguyên văn lời giải cd6, rà thithu4 / cuoikyd5) · K-GEODATA17 Kane (sửa mục sai theo REVIEW-D456 ở 6 lô, 233 mục "chưa chép").
- Bước tiếp: (1) Anna xong → `cd app && unset GEO_AI_PROVIDER GEO_AI_API_KEY && make up && make verify; make down` → commit final + golden; (2) bug của RUN-LEGO-R2 + 4 lỗi thấy khi quay demo (AI hỏi lại "khối nào", đọc ảnh tự sửa lỗi in, lời giải lẫn chữ Unicode trần, ô TRƯỚC trống) → Justin / Will; (3) Celine sửa t4-on8-ds2 + lỗi nhẹ thithu4 theo REVIEW-D456; 2 mục cd6 gộp ý (cd244-277, cd246-278), tl90-79a đáp án nghi sai; (4) QC soát độc lập lại sau khi sửa; (5) mở dạng mới: vectơ lực (32 mục), vị trí thừa nhận, KC hai đường song song, đỉnh vẽ thêm; quy ước góc hai vectơ; (6) 7 dạng mỏng chưa tăng (lập phương ×4, hộp chữ nhật, LT tứ giác VG, chóp tứ giác KC song song) → H-07.
- Thẻ Harry còn mở: H-01 (push), H-03 (ngưỡng kiểm, tạm 3), H-06 (lưu ảnh, tạm lưu), H-07 (nguồn đề khi trang cấm tải tự động).
