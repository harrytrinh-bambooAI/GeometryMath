# PROGRESS · GeometryMath (GEO) · cập nhật 26/12/2026 04:30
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

## Lượt 26/12/2026 04:30 (Harry 26/12: lời đọc video, khoá ở retail, kho 3.000, AI thật, sửa lỗi sót)
- Đã commit: Will video v1.02 có lời đọc + nợ giao diện (b23dd4c) · thithu4 311 bài (75c1d61, lời giải 218 ở 4743974) · d4 362 bài (5a1ab95) · cuoikyd5 261 bài (4743974) · d5 310 bài (5314074) · nhãn lần hai lô 7, 8, 9 (d240036, 10dfcf9). Kho: 2.716 mục, không trùng 2.683; đích 3.000.
- CHƯA commit: phần AI thật của Justin (K-GEOUX27, số đo ở `artifacts/GEO/work/lego/ux/AI-REAL-R1.md`) + golden sinh lại + `final/` tạm cho thithu4, lop11d4, lop12d4 — vì `make verify` đỏ khi kho có lô chưa chốt nhãn và ca kiểm ghi cứng số kho.
- Đang chạy: K-GEOUX30 Justin (kho chỉ nạp lô đã chốt, gỡ số ghi cứng, lệnh đồng bộ kho, 4 lỗi AI thật; giữ cụm CSDL; tệp thử `items/zz-thu.jsonl` là của Justin) · K-GEODATA9 Tiara (lô 10) · K-GEODATA10 Kane (lô d6) · K-GEODATA11 Celine (lô cd6).
- Sau khi Justin xong: phiên chính chạy `make verify` → commit → đồng bộ kho (gộp read7–10 vào final, mở 2 dạng mới: vectơ lực, vị trí thừa nhận; quy ước KC hai điểm = O.KC) → K-GEOUX29 Anna chạy lại 6 ca trượt + 26 ca Vừa / Thấp → quay lại demo AI thật + lời đọc khớp phụ đề (tools/narrate.py).
- Luật mới: không tải tự động từ toanmath (robots.txt cấm) → H-07. AI thật: `GEO_AI_PROVIDER=anthropic`, khoá chỉ qua biến; `make verify` / e2e vẫn unset để chạy giả lập.
- Thẻ Harry còn mở: H-01, H-03, H-06, H-07.
