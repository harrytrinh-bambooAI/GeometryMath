# Soát 68 yêu cầu T4C bằng giải mù (K-GEOSOL265)

Phiên bản: v1.01 · 2026-12-30

Tệp: `GIAI-MU-T4C.jsonl` (bài giải, commit 0165556d, trước khi mở bài gốc) · `CHUAN-T4C.jsonl` (đáp án chuẩn đề nghị khoá).

## Cách làm
- Giải chỉ từ `yeu_cau`, bài có số tính lại bằng toạ độ / sympy. Sau commit mới mở `BENCH-T4C.jsonl`. Bài giải mù không sửa lại.
- Bản mù trùng từng chữ với `YEU-CAU-T4C.jsonl` (so bằng `diff`).

## Số khớp / lệch
| Kết quả | Số bài | Mã |
|---|---|---|
| Khớp tài liệu | 64 | còn lại |
| Lệch đáp số | 2 | D018 (ý b), D066 |
| Không xác định được theo đề | 2 | D015 (thiếu dữ kiện), D068 (mâu thuẫn) |

Lỗi do người giải mù: 0 bài. 11 ý chứng minh không so bằng đáp số được, ghi `can-nguoi-doc`; tôi chỉ xác nhận mệnh đề cần chứng minh là đúng, chưa chấm lời chứng minh nào.

## Mọi chỗ lệch
| Mã | Giải mù | Tài liệu | Lỗi ở đâu | Đề nghị |
|---|---|---|---|---|
| D066 | 60° | 45° | **Tài liệu.** MN = AC (vectơ), tam giác ACD' đều. Với I là trung điểm A'D', tài liệu ghi MI = a√3/2, đúng là a√2/2. Thay số của chính tài liệu cũng ra cos ≈ 0,510, không phải √2/2. MI đúng cho cos = 1/2 | `sua` thành 60° |
| D018 b | Đường thẳng AD bỏ đoạn AD | Đường thẳng AD | **Tài liệu, thiếu phần giới hạn.** Đề hỏi tập hợp điểm, tài liệu chỉ chứng minh giao điểm thuộc AD (điều này đúng). M, N ở trong cạnh CD, BD thì giao điểm luôn ở ngoài đoạn AD: thử 19.939 vị trí ngẫu nhiên, 0 điểm rơi vào đoạn AD | `can-nguoi-doc`; người thứ hai chốt có nhận cả hai cách ghi không |
| D068 | Mâu thuẫn; 2/5 km nếu bỏ qua bán kính | 2/5 km | **Tài liệu (đề gốc).** IM = 8/3, bán kính 4, M không thuộc (S) | `bay` |
| D015 | a Đ, c S; b, d thiếu định nghĩa | a Đ, b S, c S, d Đ | **Tài liệu (đề gốc).** P, D, E không được định nghĩa. Hiểu E = MN ∩ (ABC) thì d đúng như tài liệu | `bo` |

## Yêu cầu phải sửa
Không yêu cầu nào làm sai lệch đề gốc. Hai chỗ nên sửa chữ trước khi khoá:

| Mã | Chữ hiện tại | Sửa thành | Vì sao |
|---|---|---|---|
| D012 a | "tạo bởi mặt bên với mặt đáy" | "tạo bởi mặt bên với mặt đáy lớn" | Hai đáy cho hai góc bù nhau (≈ 75,96° và ≈ 104,04°) |
| D018 b | "tìm quỹ tích giao điểm của IN với JM" | "chứng minh giao điểm của IN với JM luôn nằm trên một đường thẳng cố định" | Chỉ sửa nếu muốn chấm đúng theo tài liệu. Giữ chữ cũ thì đáp án đủ là đường thẳng AD bỏ đoạn AD |

D015 chỉ sửa nếu muốn giữ lại bài: thêm "P = CM ∩ BI, E = MN ∩ (ABC)" và đổi "H = SP ∩ AD" thành "H = SP ∩ AB" (theo lời giải tài liệu). D068 giữ nguyên chữ để làm bẫy.

Dữ kiện thừa, không đổi đáp số, giữ được: N ở D036; M, N, P ở D028.

## Đáp số đúng nhưng lời giải tài liệu có chỗ sai
| Mã | Chỗ sai |
|---|---|
| D004 | Ghi AH = R/2 với H trung điểm AB; R/2 là khoảng cách từ trục đến dây |
| D037 b | Gõ G1C' thay cho G2C' |
| D039 | Ghi V(MQNC) = 1/2 V(ABCD), đúng là 1/6 (dòng cộng cuối đã dùng 1/6) |
| D057 d | Tung độ N ghi 1.418.620, đúng là 1.418.462 |

## Cách đọc CHUAN-T4C.jsonl
- 64 `giu`, 1 `sua` (D066), 1 `bo` (D015), 1 `bay` (D068), 1 `can-nguoi-doc` (D018).
- `trang_thai` là của cả bài. Bài nhiều ý thì `dap_an_chuan` ghi theo từng ý; ý chứng minh ghi `can-nguoi-doc` dù cả bài là `giu`.
- D012 a, D013, D014: tài liệu chỉ nêu tên góc hoặc cách dựng; tôi thêm số đo / vị trí tính tay tương đương để so được.

## Giới hạn
- Một người giải mù. Theo PLAN v1.18, chỗ lệch cần QC thứ hai tính tay: D018 b chưa có; D015, D066, D068 đã có Jarvis tính tay.
- Khớp nghĩa là cùng kết quả cuối; lời giải tài liệu chỉ đọc lướt, danh sách chỗ sai ở trên có thể chưa đủ.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: giải mù 68 bài, đối chiếu, đề nghị đáp án chuẩn | (QC) Alice |
| v1.01 | 2026-12-30 | 30/12/2026 00:58: D012 đã sửa yêu cầu; D018 b nhận cả hai cách ghi; KHOÁ đáp án chuẩn trước khi gọi API | (Delivery Lead) Jarvis Main |
