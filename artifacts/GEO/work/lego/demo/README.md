# Demo tương tác: chọn / gõ để ra đề
Phiên bản: v1.00 · 2026-12-25 · (Dev FE) Will · thẻ K-GEOCAT16

## Chạy
- Xem: mở `index.html` (không cần mạng, không cần máy chủ) hoặc xem `demo.mp4`.
- Dựng lại dữ liệu khi `materials/input/final` hoặc `items` đổi: `python3 build_data.py`.
- Quay lại video + 4 ảnh, kèm các mốc kiểm: `node record.mjs` (Chromium headless của `app/e2e`, ffmpeg).

## Phần chạy thật
- 1.472 mục đề, nhãn chốt; mọi số bài, số dạng đều đếm từ kho.
- Đọc câu gõ: chuyển từ `tools/parse_query.py` sang JS, mẫu regex lấy thẳng từ `taxonomy.json`. `record.mjs` so JS với Python mỗi lần quay.
- Hỏi tiếp: Hình trước, sau đó lớp chia kho còn lại đều nhất (`nav_sim.py`); dừng khi còn ≤ 5 dạng hoặc đã hỏi 4 câu. Chưa rõ câu hỏi thì vẫn hỏi, vì chưa thành dạng.
- Gợi ý ba bậc lùi: (H, D, Q, C), dưới 3 bài thì thêm (H, Q, C), rồi (H, C). Dữ kiện thêm, số đo, hành động chỉ dùng để xếp hạng, không loại bài.
- Ghép ý: câu lấy nguyên từ đề khác trong kho; thứ tự theo số cặp ý liền nhau (logic `build_chain.py` đếm lại trên nhãn chốt, nên số khác `CHAIN.md`).
- Lời giải gốc: hiện đúng chữ trong kho, cắt ở 1.500 ký tự, bỏ dòng quảng cáo / số điện thoại, nhãn đỉnh hình vẽ ở đầu và ký tự phông hỏng.

## Chưa làm
- Đổi giá trị + kết quả đẹp; AI viết lời giải; vẽ hình; đếm giáo viên kiểm (0/3 là khung mẫu, ngưỡng 3 là tạm).
- Máy kiểm ý ghép đúng / sai bằng toạ độ. Cảnh báo hiện có chỉ dựa vào nhãn và tên điểm.
- Chuỗi ý cho Oxyz và cho đề Đúng / Sai. Không lưu bài đã ghép.

## Giới hạn
- Ví dụ chuẩn (đáy tam giác cân): theo nhãn chốt không có bài khớp đủ, nên gợi ý là bài khác đáy (bậc 2). Có một bài đúng dạng nhưng nhãn đáy đang ghi "tam giác thường": `l11d3-139` (AB = AC, góc BAC = 120°).
- Khoảng một nửa lời giải gốc là chữ thô rút từ PDF: căn, phân số, mũ góc vỡ. Công thức đề để nguyên dạng `$...$`.
- Cây nhãn không tách "đi qua ba điểm" nên câu Oxyz ra cả nhóm viết phương trình mặt phẳng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo | (Dev FE) Will |
