# Soát 122 yêu cầu T6 (G001–G122) bằng giải mù (K-GEOSOL285)

Phiên bản: v1.01 · 2026-12-30

Tệp: `GIAI-MU-T6.jsonl` (bài giải, commit 3e8bc125, trước khi mở bài gốc) · `CHUAN-T6.jsonl` (đáp án chuẩn đề nghị khoá). Không đưa tệp này cho người viết lệnh AI.

## Cách làm
- Giải chỉ từ lời yêu cầu. Bài phải tính thì tính bằng sympy trên toạ độ; bài đọc hệ số, chiếu lên trục hoặc mặt toạ độ, đẳng thức vectơ thì đọc trực tiếp. Sau commit mới mở `BENCH-T6.jsonl` và ghi chú của Tiara, Anna. Bài giải mù không sửa lại.
- Bản mù trùng từng chữ với `YEU-CAU-T6.jsonl` (so bằng script).
- 9 câu đúng sai được ghép theo nội dung từng ý rồi mới so; `CHUAN-T6.jsonl` ghi theo thứ tự ý trong yêu cầu và ghi rõ ý tương ứng của tài liệu.

## Số khớp / lệch
| Kết quả | Số bài | Mã |
|---|---|---|
| Khớp tài liệu | 121 | còn lại |
| Lệch, tài liệu thiếu một đáp số | 1 | G001 b |
| Tài liệu ghi đáp số sai | 0 | |
| Không giải được, thiếu dữ kiện, mâu thuẫn | 0 | |

Lỗi của người giải mù: 0 bài. Lô này không có ý chứng minh.

## Mọi chỗ lệch
| Mã | Giải mù | Tài liệu | Lỗi ở đâu | Đề nghị |
|---|---|---|---|---|
| G001 b | 6a√13/13 và 3a√10/10 | 6a√13/13 | **Tài liệu.** Đề hỏi hai khoảng cách, dòng đáp án chỉ ghi một | `sua`: thêm d(BB',(ACC'A')) = 3a√10/10 |

Lời giải tay của G001 b nằm ở `ly_do` trong `CHUAN-T6.jsonl`.

Khác cách ghi, không tính là lệch:

| Mã | Giải mù | Tài liệu | Vì sao cùng đúng |
|---|---|---|---|
| G027 | (1; −1; 1) | (−1; 1; −1) | Hai vectơ đối nhau, cùng chỉ phương |
| G039 | (1; 0; 2) | (−1; 0; −2) | Hai vectơ đối nhau, cùng chỉ phương |
| G033 | (−1; 2; 1) | P(1; −4; −5) | Cả hai điểm thuộc d; tài liệu ứng với t = −2 |
| G015 | AD | A'D' | Hai vectơ bằng nhau |

Bốn bài này sẽ bị chấm trượt oan nếu lệnh chấm so chữ. Điều kiện nhận nằm ở `ly_do`.

## Các chỗ nghi của Tiara (G001–G061) và Anna (G062–G122)
| Mã | Đồng ý? | Ghi chú |
|---|---|---|
| G001 b | Đồng ý | Giải mù ra cùng số 3a√10/10 trước khi đọc ghi chú |
| G004 | Đồng ý | Tài liệu có hai phương án bằng nhau (a/√2 và √2a/2). Yêu cầu chỉ hỏi bán kính nên không ảnh hưởng |
| G008 | Đồng ý | Phải nói E, F, G, H nằm trên A, B, C, D thì FH = BD mới chắc |
| G012, G016, G019, G020 | Đồng ý | Bốn đẳng thức nêu đủ, mỗi bài chỉ một đẳng thức thoả câu hỏi |
| G024, G028, G043, G050, G054 | Đồng ý | Thứ tự ý đã đảo, đáp án khớp khi ghép theo nội dung |
| G015 | Đồng ý | Nhận AD, BC, A'D', B'C' |
| G069 | Đồng ý | Hai phương án của tài liệu trùng nhau, yêu cầu không kèm phương án |
| G088 | Đồng ý | Đơn vị công là J, tài liệu ghi N. Chấm theo số 200 |
| G100 | Đồng ý | M(5; −4; 6), giá trị đúng là 47, không phải 57 |
| G119 | Đồng ý | Theo chiều u trúng ở 46,13 km, vượt tầm 30 km. Theo chiều ngược lại trúng sau 40 s, cách bệ 20 km. Câu "trong tầm bắn" trong yêu cầu là dữ kiện cần, không được bỏ |
| G076, G077, G084, G085, G094, G097, G107 | Đồng ý | Các lựa chọn nêu đủ, chỉ một lựa chọn đúng |
| G087 | Đồng ý | Ba lực bằng nhau thì F1 duy nhất; đề gốc không nói, yêu cầu có nói |
| G116 | Đồng ý | Cần quay đúng 90°, tổng 16 + 5π + 5 + 1 ≈ 37,7 |
| "Hình 40", "Hình 2.15" (G087, G094) | Đã hết | Bản gộp `YEU-CAU-T6.jsonl` không còn nhắc hình |
| Anna: không thấy đáp án sai trong G062–G122 | Đồng ý | Giải mù khớp cả 61 bài |

## Yêu cầu phải sửa
Không có. Không yêu cầu nào thiếu dữ kiện hay mâu thuẫn. Một chỗ nên biết, không bắt buộc sửa: G093 ghi công thức A = F.MN trong khi M cũng là tên điểm cuối (đề gốc viết y như vậy). Vật đi từ O đến M nên vẫn ra 7 J.

## Bài gần trùng
So trên đề gốc: G040 trùng nguyên dữ kiện với G036. Bộ T6 không có bài nào trùng chữ hoặc trùng `item_hash` với các tệp `BENCH*.jsonl` khác, cũng không trùng bộ số (chỉ dò bài có từ 5 số trở lên).

| Cặp hoặc nhóm | Mức trùng | Đề nghị |
|---|---|---|
| G036 và G040 | Trùng hẳn: cùng phương trình, cùng câu hỏi, cùng đáp số | `bo` G040 |
| G016 và G020 | Cùng hình, cùng câu hỏi, cùng đẳng thức đúng, ba trong bốn đẳng thức giống nhau | `bo` G020 |
| G036 và G037 | Cùng vectơ chỉ phương (−1; 2; 1), khác điểm và khác dạng phương trình | Giữ cả hai |
| G025 và G035 | Đường gần giống nhau, một bài hỏi vectơ, một bài hỏi điểm | Giữ cả hai |
| G042, G047, G055 (chiếu lên Ox); G041, G053, G056 (chiếu lên mặt toạ độ) | Cùng dạng, khác số | Giữ |
| G069–G074, G078, G079, G081, G082 | 10 bài cùng đọc vectơ pháp tuyến từ phương trình, khác số | Giữ. Khi báo số nên nói rõ: 10 bài này gần như đo một việc |
| G025–G027, G029–G031, G036–G039 | 10 bài cùng đọc vectơ chỉ phương từ phương trình, khác số | Giữ, ghi chú như trên |
| G065, G066; G077, G084; G088, G093, G096; G098, G104; G097, G106; G062, G122 | Cùng dạng, khác số hoặc khác bối cảnh | Giữ |

Ghi chú của Tiara viết "G036 – G040 trùng hoàn toàn" là nói cặp G036 và G040, không phải cả năm bài. G037, G038, G039 có dữ kiện khác.

Bỏ hai bài thì còn 120 bài tính điểm: dạng vectơ chỉ phương còn 17, dạng vectơ trong khối (C.VEC) còn 16.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 122 bài giải mù, 121 khớp, 1 sửa (G001 b), 2 đề nghị bỏ (G020, G040) | (QC) Alice |
| v1.01 | 2026-12-30 | 30/12/2026 02:01: Jarvis tính tay lại G001 b, đồng ý; đồng ý bỏ G020, G040. KHOÁ T6 | (Delivery Lead) Jarvis Main |
