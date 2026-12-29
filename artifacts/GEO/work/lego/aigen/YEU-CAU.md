# Yêu cầu bằng lời cho 68 bài T4C (K-GEOSOL263)

Phiên bản: v1.01 · 2026-12-30

Dữ liệu: `YEU-CAU-T4C.jsonl` (68 dòng, lập từ `BENCH-T4C.jsonl`). Kiểm: `python3 kiem_yeu_cau.py`.

## Luật viết
1. Đủ mọi dữ kiện, quan hệ hình học, số ý và điều hỏi để đáp số duy nhất; đủ dữ kiện hơn ngắn gọn.
2. Nêu loại câu và lớp; bài chương trình cũ ghi "chương trình cũ".
3. Diễn đạt lại bằng lời thầy cô; không trùng quá 12 chữ liền với đề gốc.
4. Không đáp số, không phương án A-D, không cách giải. Câu đúng / sai nêu bốn mệnh đề, không nói mệnh đề nào đúng. Câu trắc nghiệm mà nội dung nằm ở các khẳng định (D045, D049) thì nêu bốn điều cần xét, không chữ cái, đảo thứ tự.
5. Kiểu gõ: 41 đủ dấu, 17 viết tắt, 10 không dấu.
6. Công thức viết bằng ký tự thường (√, °, ⊥), không LaTeX.
7. `giu_nguyen.so_lieu` chép từ bài gốc, trừ "77" (số hình vẽ, D028) và "OA = a" (D027). `dieu_hoi`, `quan_he` là bản tóm tắt để người chấm đối chiếu; không gửi cho AI soạn.

## 3 mẫu tốt
- D001: "Dùng hình hộp ABCD.A'B'C'D'. Lấy M ở chính giữa cạnh AB, rồi cho mặt phẳng qua M, A', C' cắt BC tại điểm N. Hỏi k = MN/A'C' bằng bao nhiêu." (đủ điểm, đủ mặt cắt, không lộ giá trị)
- D027: nêu hai ý theo đúng thứ tự, mỗi ý một khoảng cách, bỏ dữ kiện rác.
- D043: "tỉ số thể tích khối nhỏ trên khối lớn" (chốt chiều tỉ số vì không còn phương án để suy ra).

## 3 mẫu hỏng
- D001: "Cho hình hộp, mặt phẳng (MA'C') cắt BC tại N, tính MN/A'C'." Thiếu M là trung điểm AB: đáp số không xác định.
- D045: "Hỏi khẳng định nào sai về hình chóp đáy hình thoi." Không nêu bốn điều cần xét: AI tự đặt khẳng định khác, không so được.
- D017: "... c) AA' hợp AH góc 60° là sai, đúng ra 45°." Lộ đáp án.

## Bài gốc có vấn đề (không sửa bộ bài)
Đề nghị loại khỏi số chấm hoặc để người đọc phân xử:

| Mã | Vấn đề | Trong yêu cầu đã làm gì |
|---|---|---|
| D015 | Ý b dùng điểm P, D và ý d dùng điểm E không được định nghĩa: không giải duy nhất được. **Không đo được** | Giữ nguyên chữ, không bịa |
| D066 | Đáp án tài liệu 45° **sai**: MN song song và cùng hướng AC, góc giữa AC (1;1;0) và AD' (0;1;1) là 60° | Giữ đề; chấm theo 60° nếu người duyệt đồng ý |
| D068 | Mâu thuẫn: M cách tâm (S) 8/3, không phải 4, nên M không thuộc mặt cầu. Đáp số 2/5 chỉ đúng khi lấy pháp tuyến theo IM và bỏ bán kính. **AI phát hiện mâu thuẫn là đúng** | Giữ nguyên số |

Đã phải bổ sung hoặc bớt để đáp số duy nhất:

| Mã | Vấn đề | Trong yêu cầu đã làm gì |
|---|---|---|
| D011 | Đề không nói m/n tối giản, T không duy nhất | Thêm "tối giản" |
| D012 | Không nói lỗ trụ cao bao nhiêu; đáp án ý a chỉ gọi tên góc, không có số đo (tính được tan = 4 ở đáy lớn) | Thêm "lỗ xuyên suốt, cùng trục"; ý a không so được bằng số |
| D014 | Đáp án dùng điểm E không định nghĩa (hiểu là E = IK ∩ AC) | Không đổi đề |
| D027 | "OA = a" với O không định nghĩa, trái đáy hình vuông, không dùng | Bỏ |
| D029 | Ký hiệu nhị diện "(A';AB;A)" sai | Ghi [A', AB, C] |
| D038 | Khối "AMNPQBCD" có Q không định nghĩa | Ghi AMNPBCD |
| D043 | Không còn phương án thì chiều tỉ số không xác định | Thêm "nhỏ trên lớn" (có gợi ý nhẹ: tỉ số < 1) |
| D063 | Đề không cho hướng trục Ox, Oy: (3;4;3) hay (4;3;3) đều đúng | Thêm Ox theo chiều rộng, Oy theo chiều dài |
| D036 | Câu hỏi "CB' song song với" dựa vào phương án | Hỏi "mặt phẳng qua M và hai đỉnh" (gợi ý nhẹ) |

Lỗi chữ không ảnh hưởng đáp số: D022 (thiếu dấu phẩy trên ở C'), D035 ("hai hình vuông" trong khi đề cho hình bình hành).

## Tự soát 20 bài
Hạt giống: `random.Random(263).sample(mã, 20)`.
Mã: D001 D017 D018 D021 D029 D030 D033 D034 D035 D040 D041 D043 D044 D048 D049 D055 D057 D058 D061 D068.

Kết quả: **20 / 20 khớp tài liệu** (D068 khớp theo đường mặt phẳng, kèm mâu thuẫn bán kính ở trên).

Giới hạn: đây **không phải soát mù**. Người soát đã đọc đề gốc và đáp án khi viết, nên con số này chỉ xác nhận yêu cầu chứa đủ dữ kiện theo người viết. Muốn chắc cần một người / agent khác giải chỉ từ `yeu_cau`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 68 yêu cầu, luật viết, bài gốc có vấn đề, tự soát 20 bài | (QC) Tiara |
| v1.01 | 2026-12-30 | 30/12/2026 00:58: D012 ý a ghi rõ "mặt đáy lớn" theo bài giải mù của QC Alice | (Delivery Lead) Jarvis Main |
