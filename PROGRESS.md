# PROGRESS · GeometryMath (GEO) · cập nhật 2026-12-25 19:19 (phân loại Lego: nhãn chốt + demo XONG)
Mục tiêu: phân loại category kiểu Lego + cấu trúc biến thiên + lời giải đi kèm, theo `artifacts/GEO/work/lego/BAI-TOAN-PHAN-LOAI.md` v1.02.
Worktree `.claude/worktrees/geo-input-lego`, nhánh `worktree-geo-input-lego`, CHƯA push (H-01).

Đã xong (phiên chính chạy lại mọi lệnh kiểm):
- Thiết kế: `work/lego/CATEGORY-TREE.md` v1.08 (§12 thắng mục trước), `taxonomy.json` v1.05, `TAG-SCHEMA.md` v1.02.
- Kho 1.472 mục (check_input exit 0; 1.315 có đáp án). Nhãn máy `materials/input/tags/`; nhãn người đọc `read/read1..6.jsonl`.
- NHÃN CHỐT `materials/input/final/`: `python3 artifacts/GEO/work/lego/tools/merge_labels.py --eval gold3` exit 0; khớp gold3 92,1–99,1 % mọi lớp. Nguồn lời giải: 606 đề gốc, 866 cần AI.
- `NAV-SIM.md` v1.03 trên nhãn chốt: 464 dạng; 2,5 lượt hỏi; ba bậc lùi 61,0 → 74,4 → 89,5 %.
- DEMO `work/lego/demo/`: index.html (mở thẳng), demo.mp4 137,8 giây. Chạy lại: `cd artifacts/GEO/work/lego/demo && python3 build_data.py && node record.mjs`.

Đang dở: không.

Bước tiếp theo (theo thứ tự giá trị):
1. Chờ Harry xem demo → nhận phản hồi luồng tương tác.
2. Sửa nhãn Đáy 6 mục lop11d3 (l11d3-59, 63, 68, 77, 131, 136: "đáy đều" bị gắn tam giác thường) + cho "cân" nhận "vuông cân" / "đều" khi lùi bậc.
3. Làm sạch lời giải gốc: 285/606 là chữ thô PDF vỡ công thức; 18 lạc đề; 35 chưa đánh giá.
4. Máy tính thử "giá trị thay được + kết quả đẹp" (`params`); AI viết lời giải có nhãn; máy kiểm ý ghép.
5. Nợ khác: độ khó Oxyz; 37 lỗi luật (REVIEW-LEGO v1.01); 14 mục đợt 3 đề gõ lỗi; 7 đáp án kho nghi sai (CATEGORY-TREE §12.8); 110 mục đợt 3 chưa có đáp án; bộ câu gõ tự do mới (hiện 55 % độc lập); 9 mục thiếu nhãn Miền.

Board Harry (.claude/boards/OWNER.md): H-01 (push dữ liệu đề), H-03 (ngưỡng số giáo viên kiểm lời giải, tạm 3). Quyết định: .claude/DECISIONS.md.
Rủi ro: mọi người gắn nhãn đều là agent, chưa có giáo viên Toán soát; đợt 3 gõ lại từ ảnh chưa soát; bản quyền đề (nội bộ).
