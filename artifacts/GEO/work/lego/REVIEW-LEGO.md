# Soát độc lập cây category Lego · bảng lỗi (K-GEOCAT5)
Phiên bản: v1.01 · 2026-12-25 · (QC) Helen

Nguồn soát: `taxonomy.json` v1.03 (trường `rule`), `CATEGORY-TREE.md` v1.02, `TAG-SCHEMA.md` v1.01, 100 mục trong `materials/input/gold2/sample_ids.txt`. Số trong cột bằng chứng là số thứ tự trong 100 mục; "#1 = lop11-005".

## A. §5.2–5.3 ghép / gỡ và §6 độ khó (phản ví dụ trên đề thật)

| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| L01 | Nặng | §5.3 "tính góc, tỉ số: cần đủ tỉ lệ các cạnh" sai với tỉ số bất biến affine: đề không có số đo nào vẫn giải được. Luật sẽ báo thiếu dữ kiện. | #35 lop11c7-kda-p59-dng81loi1c2 (4/5); #15 lop11-178 (k = 2/3); #22 lop11-249 (QC/QA = 3); #37 lop11c7-kddtt4-p398-c46cho (5/4) | Tách nhóm "tỉ số độ dài / diện tích / thể tích": không cần số đo khi mọi điểm cho bằng tỉ số hoặc song song |
| L02 | Nặng | §5.2 kiểm 5 đòi "chứng minh phải đúng", loại mệnh đề sai. Đề Đúng/Sai và trắc nghiệm mệnh đề cố ý có ý sai. | #78 haugiang1-ds2 (b, c Sai); #89 mh25-ds4 (b Sai); #81 ninhbinh3-p3 (d Sai) | Kiểm đúng/sai chỉ áp cho A.CM; A.MENH-DE cho phép sai, ghi đáp án Đ/S |
| L03 | Nặng | §5.2 kiểm 2 "mọi điểm trong câu hỏi phải có trong khung hoặc khối dữ kiện" loại câu hỏi tự định nghĩa điểm (giao điểm cần tìm, điểm mới ở ý b, c). | #16 lop11-184 b (P, I); #21 lop11-243 (E, Q, I, G); #9 lop11-094 b (E, M) | Khối câu hỏi được khai báo điểm do chính nó tạo ra; kiểm 2 chỉ xét điểm tham chiếu |
| L04 | Nặng | §6 cho "Q.KHAC +1" làm câu công thức một bước thành TH / VD vì "chiều cao bằng …" thuộc Q.KHAC. | #65 tn18-101-tn15 (V = 1/3·a²·2a → 1 điểm, TH); #70 tn22-101-tn8 (V = 1/3·10·3 → Q.KHAC + K.TT = 2, VD) | Không cộng Q.KHAC khi Q là "cho sẵn chiều cao"; K.TT không cộng khi đại lượng cho sẵn là thành phần công thức |
| L05 | Nặng | §6 không có tín hiệu cho Oxyz (H, D, Q, E, P, C đều trống, chỉ còn A.CUC-TRI và K): câu vận dụng cao ra NB / TH. | #87 tn23-101-tn49 → 0 điểm (NB); #88 tn24-101-tn49 → 1 điểm (TH); #73 bacgiang2-tln6 → 1 điểm (TH) | Bảng điểm riêng cho Oxyz theo O, số điều kiện đồng thời, tham số, câu ≥ 40 |
| L06 | Vừa | §6 cho NB với bài khoảng cách điểm – mặt phải dựng hình chiếu (C.KC.DIEM-MP không nằm trong nhóm dựng hình phụ). | #60 ninhbinh3-p4-phaniiicau4, #44 pnl-p163-trlingnc8, #4a lop11-031: đều 0 điểm | Cộng 1 cho C.KC.DIEM-MP khi điểm không phải chân đường cao |
| L07 | Nặng | §5.3 và §5.2 không có luật cho A.CUC-TRI (hình chưa xác định, đại lượng thay đổi): "cần hình xác định" sai. | #53 chuyenhalong-p4 (thể tích lớn nhất, P Q R S thay đổi); #64 vinhphuc1-tln4 (chi phí nhỏ nhất, kích thước tự do) | Với CUC-TRI: cần ràng buộc còn đúng ≥ 1 bậc tự do, không đòi hình xác định |
| L08 | Vừa | §5.2 kiểm 6 và gỡ khối (§5.3) không thực hiện được từ schema: nhãn câu hỏi không lưu đối tượng được hỏi; E không lưu theo ý (taxonomy ghi E `level=item+part`, TAG-SCHEMA không có E trong part). | #10 lop11-101 a, b cùng (C, P) khác đối tượng chỉ phân biệt bằng P; #9, #12 E chỉ dùng cho một ý | Thêm `parts[].obj` (danh sách điểm) và `parts[].E` |
| L09 | Vừa | §5 và §6 không định nghĩa khoá "dạng đề" cho Oxyz: (H, D, Q) × C đều null. | 28/100 mục Oxyz (#73–#100) | Khoá Oxyz = O (× K nếu cần) |

Kiểm 4 (lộ đáp số): không tìm thấy phản ví dụ trong 100 mục. Kiểm 1, 3 (độ dài / diện tích / thể tích cần một độ dài): ngoài L01, L07 không tìm thấy phản ví dụ.

## B. Luật mơ hồ / mâu thuẫn

| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| L10 | Nặng | M: "node đầu tiên khớp thì dừng" (KHOI trước LY-THUYET) mâu thuẫn với "không tên đỉnh và không số đo cụ thể → LY-THUYET". Tham số chữ có là "số đo cụ thể" không (K coi a, r, R là K.DAI)? | #19 lop11-200; #29 dvdc-p232-cau19; #68 tn21-101-tn19 | Xét LY-THUYET trước KHOI, nêu rõ tham số chữ; hoặc bỏ node và dùng cờ |
| L11 | Nặng | A: "Ưu tiên CUC-TRI > … > TINH" mâu thuẫn với "ý gộp lấy yêu cầu CUỐI" ở dạng "tìm cực trị rồi tính T". | #73, #88, #95, #96 | Ghi rõ: cực trị ở điều kiện hoặc bước trung gian vẫn là A.CUC-TRI (O.CUC-TRI) |
| L12 | Nặng | K: trường `scope=given` (chỉ stem khi có parts) mâu thuẫn với "K.KHONG chỉ khi đề không có độ dài…": số đo cho ở ý b bị mất, kéo theo §5.3 báo thiếu. | #6 lop11-055, #8 lop11-085 | K và E ghi theo ý (part) hoặc scope = all |
| L13 | Vừa | Oxyz: §7 nói chỉ dùng chung M, A, X (không E, P) nhưng taxonomy E `scope=all` không loại Oxyz, K không loại Oxyz, TAG-SCHEMA chỉ nói H, D, Q, C. §7 còn nhắc O.TT, O.TDH đã bỏ ở §11.2. (gold2 làm theo §7: K, E rỗng) | #85 (hình chiếu I), #95–#97 (M thuộc mặt), #92 (cho góc 120°) | Thêm `required_when` / `excluded_when` cho K, E; sửa §7 |
| L14 | Vừa | A trắc nghiệm: chỉ xét lựa chọn "mệnh đề" hoặc "giá trị / tọa độ / phương trình"; lựa chọn là đối tượng (mặt phẳng, đường, cặp điểm) hoặc tên hình không thuộc loại nào. | #18 lop11-197, #51, #58; #20, #24, #25 ("thiết diện là hình gì": DUNG / MENH-DE / TINH) | Thêm: chọn đối tượng thỏa quan hệ → A.MENH-DE; "là hình gì" → A.DUNG |
| L15 | Vừa | Q: "ghi theo chữ đề, không suy luận" không có node cho SA = SC, SB = SD (đáy hình thoi, chân tại O). | #57 gialai10-p2-phanicau12 | Cho phép cặp cạnh bên bằng nhau → Q.CHAN.TRONG, ghi thành luật trong `rule` |
| L16 | Vừa | Q hộp / lăng trụ thường: Q.KHONG, Q.XIEN, Q.KHAC cùng đúng. | #18 lop11-197 (Q.KHONG hay Q.XIEN); #47 pnl-p82 (cho 3 góc 60°: Q.XIEN hay Q.KHAC) | Nêu thứ tự: cho số đo góc / cạnh → Q.XIEN; không cho gì → Q.KHONG |
| L17 | Vừa | Tam diện vuông / tứ diện: "đỉnh = đầu mút ngoài đáy của đoạn vuông góc" không xác định khi ba cạnh đôi một vuông góc; P của (OBC), (ABC) không quyết được. D mặc định TG.THUONG dù mặt OBC vuông cân. | #30, #45 | Quy định đỉnh chung O là đỉnh ưu tiên; (ABC) = P.DAY |
| L18 | Vừa | D của tứ diện không chỉ định "đáy": góc vuông ở một mặt có ghi D.TG.VUONG không. | #11, #50 (góc CBD = 90°) | Nêu: D của tứ diện chỉ ghi khi đề gọi mặt đó là đáy, hoặc ngược lại |
| L19 | Vừa | E chủ thể: "đoạn chứa đỉnh chóp → S.CANH-BEN" sai với đoạn nối đỉnh S và điểm phụ (không phải cạnh). E.HINH-CHIEU không nói chủ thể là điểm được chiếu hay đường nhận. | #9 lop11-094 (M trên SE); #43 (G trung điểm SF); #7 (H, K trên SC, SD) | "Đoạn đỉnh – đỉnh đáy → cạnh bên; đoạn chứa điểm phụ → S.KHAC"; hình chiếu: chủ thể = đường / mặt nhận |
| L20 | Vừa | E: điểm chỉ dùng để tả vị trí chân đường cao (đã nằm trong Q) có ghi E không; ảnh hưởng điểm §6. | #33 (trung điểm A'C'), #72 (trọng tâm H) | Nêu rõ; đề xuất: ghi khi điểm có tên, §6 không cộng nếu đã tính ở Q |
| L21 | Vừa | P không có luật cho đường chéo của mặt bên (A'B, CD') và cạnh của đáy trên. | #47, #49 | Đường chéo mặt bên → P.MAT-BEN (hoặc node riêng); đáy trên → P.DAY |
| L22 | Nhẹ | E.TI-SO và E.DIEM-THUOC chồng nhau ở "lấy M thuộc cạnh sao cho …". | #14, #22 | "Có tỉ số / độ dài xác định → TI-SO; tùy ý → DIEM-THUOC" |
| L23 | Nhẹ | D của hộp cho AB = AD và góc BAD: mặc định D.TUG.BH hay D.TUG.THOI theo số đo. | #47 | Nêu có suy từ cạnh bằng nhau hay không |
| L24 | Nhẹ | X.THAM-SO "a√b/c, tính T = …": gần mọi đáp số chứa a√b đều khớp. (gold2 chỉ gắn khi hỏi biểu thức hệ số T = …, a+b+c) | #1–#6 so với #73, #77 | Định nghĩa lại: đề yêu cầu tính biểu thức của hệ số đáp số |

## C. Node thiếu, trùng nghĩa, quá rộng

| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| L25 | Vừa | Thiếu node diện tích mặt cầu đứng một mình (C.MC là "gắn đa diện", C.DT.XQ-TP phải ép). | #68 tn21-101-tn19 | C.DT.CAU hoặc mở rộng C.DT.XQ-TP |
| L26 | Vừa | Thiếu node lực / vectơ trong bài thực tế không tọa độ; đề cũng không có M, H phù hợp. | #55 chuyenthaibinh-p5-phaniiicau4 | C.VEC.LUC hoặc nêu đưa vào C.VEC |
| L27 | Vừa | Oxyz thiếu node khoảng cách hai điểm / chuyển động trên đường thẳng (thời gian, đoạn trong phạm vi). O.KC không gồm điểm – điểm. | #89 mh25-ds4 c, d; #76 (đang để O.VEC.TVH) | Thêm O.KC điểm – điểm; O.DT.CHUYEN-DONG |
| L28 | Nhẹ | Khối tròn xoay sinh từ hình phẳng bất kỳ không có node H (ép H.GHEP). | #61 pbcht-tln3 | H.TRON-XOAY.KHAC |
| L29 | Vừa | C.GT.THIET-DIEN ("dựng, hình dạng") trùng C.GT.HINH-GI ("thiết diện là hình gì"). | #20, #24, #25 | THIET-DIEN chỉ dựng; hình dạng → HINH-GI |
| L30 | Vừa | C.TT.TI-SO trùng C.TT.CAT ở "mặt phẳng chia khối, tính tỉ số hai phần". | #35, #37 | Ghi thứ tự ưu tiên CAT / TI-SO trong `rule` |
| L31 | Vừa | H.GHEP không nằm trong `required_when` của D nên mất đáy của khối chóp cụt tứ giác đều; H.GHEP tranh chấp H.CHOP-CUT; M.KHOI hay M.TRON-XOAY không rõ. | #13 lop11-134, #71 tn25-101-tln6 | Giữ H theo khối chính (CHOP-CUT), thêm cờ X.GHEP |
| L32 | Vừa | D.KHONG ("không cho đáy") chồng D.TG.THUONG khi đáy có tên nhưng chỉ cho diện tích. | #70 tn22-101-tn8 | D.KHONG chỉ khi không có tên đỉnh đáy |

Node quá rộng: với 100 mục này không tìm thấy thêm ngoài các mục trên.

## D. Ví dụ chuẩn §2.2 và tính nhất quán tài liệu

| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| L33 | Vừa | `canonical_example` ghi P = ["P.MAT-PHU","P.DAY"], trái luật "P sắp theo mã" (đúng: P.DAY, P.MAT-PHU). Ví dụ schema P = ["P.MAT-BEN","P.DAY"] cũng sai thứ tự. | `taxonomy.json` canonical_example; TAG-SCHEMA ví dụ part b | Sửa hai ví dụ |
| L34 | Nhẹ | `canonical_example.expect` thiếu K nên ca kiểm "9/9 lớp" không kiểm K.KHONG mà §2.2 nêu. Các lớp còn lại của §2.2 đi đúng theo luật hiện hành. | `taxonomy.json` | Thêm `"K": ["K.KHONG"]` |
| L35 | Nhẹ | Số node ở bảng §2 lệch taxonomy: D 15/16, C 39/38, P 5/7, O 20/18, G 12/14 (tài liệu/thực tế). §7 vẫn ghi 20 node O. | đếm `facets[].nodes` | Sinh bảng bằng script |
| L36 | Nhẹ | §11 thắng §2–§9 nhưng thân chưa sửa: §3 còn "mặc định H → D → Q → C" dù §11.3 đã đổi thành Hình → Câu hỏi. | `CATEGORY-TREE.md` §3 so §11.3 | Gộp §11 vào thân, bỏ đoạn cũ |

## Lỗi mới (vòng gold3)

Nguồn: `taxonomy.json` v1.04, `CATEGORY-TREE.md` v1.04, 100 mục trong `materials/input/gold3/sample_ids.txt` (số "#n" là số thứ tự trong danh sách này). Không lặp lỗi L01–L36.

| Mã | Mức | Lỗi | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|
| L37 | Nặng | A: "Format DS → A.MENH-DE cho mọi ý" mâu thuẫn với luật v1.04 "có lớn nhất / nhỏ nhất ở bất kỳ bước nào → A.CUC-TRI". Hai người gắn sẽ ra hai nhãn; lọc "bài cực trị" hoặc "bài đúng/sai" đều sót. | #77 thithu-2025-hatinh-ds4 d ("độ dài ngắn nhất của đường dây … lớn hơn 9,5"); gold3 ghi A.CUC-TRI | Ghi rõ thứ tự: DS → MENH-DE luôn thắng; cực trị thể hiện ở C / O (O.CUC-TRI) |
| L38 | Vừa | A: luật cực trị bắt theo chữ "ngắn nhất" cả khi đó là định nghĩa khoảng cách điểm – mặt, không có đại lượng nào thay đổi. | #57 thithu-2025-hungyen-tln6 ("con đường ngắn nhất từ một mặt bên đến tâm đáy") | "Ngắn nhất từ điểm đến mặt / đường cố định" → A.TINH + C.KC |
| L39 | Vừa | D: bắt buộc với H.LT nhưng không có node cho "lăng trụ đều" không nói đáy mấy cạnh; D.KHONG định nghĩa cho công thức tổng quát. | #26 lop11c7-cdbtvmck-p8-bt2tn | Cho D = null + unsure, hoặc thêm D.CHUA-RO |
| L40 | Vừa | C: góc giữa hai vectơ trong hình khối: ưu tiên GOC > VEC, nhưng các node C.GOC chỉ nói đường và mặt (góc vectơ có thể tù, khác góc hai đường). | #61 thithu-2025-namdinhhk2-tln4 | "Góc / tích vô hướng giữa hai vectơ → C.VEC" |
| L41 | Vừa | H, D: vật thể thực tế không gọi tên hình nhưng là một lăng trụ (nhìn theo mặt bên): H.GHEP, H.LT.TUG hay H.HOP.CN đều có lý. | #62 thithu-2025-nghean1-p4-phaniiicau6 (bể bơi đáy nghiêng); gold3 ghi H.LT.TUG + D.TUG.THANG-VUONG | Thêm luật: một khối duy nhất → H theo khối toán học của lời giải; từ hai khối → H.GHEP |
| L42 | Vừa | C: cực trị chi phí không có node đại lượng; phải ép về diện tích. | #64 thithu-2025-tiengiang-p4-phaniiicau6 | Luật: đại lượng cực trị quy đổi (chi phí, vật liệu) → node của đại lượng hình học sinh ra nó; hoặc thêm C.THUC-TE.CHI-PHI |
| L43 | Vừa | E.MP-PHU định nghĩa "qua … song song / vuông góc …", không nói mặt phẳng cho bằng ba điểm hoặc chỉ "qua một cạnh" để cắt khối. | #19 lop11-207 (qua một cạnh, gắn MP-PHU); #33 lop11c7-kda-p56-dng6c5 ((MA'D) cắt, không gắn) | "Mặt phẳng được đặt tên để cắt khối → MP-PHU khi không xác định bởi 3 điểm có sẵn"; ghi rõ trong `rule` |
| L44 | Nhẹ | O: hình chiếu của đường thẳng lên mặt phẳng: ưu tiên "viết phương trình > hình chiếu" đẩy về O.DT.PT, lọc theo dạng hình chiếu sẽ sót. | #88 official-2021-tn21-101-tn45 | Đối tượng là ảnh chiếu / đối xứng → O.HC-DX kể cả khi đáp án là phương trình |
| L45 | Nhẹ | E: điểm trên tia kéo dài cạnh (CE = a) không nằm trên cạnh; TI-SO và DIEM-THUOC đều không đúng nghĩa. | #10 lop11-100 | Mở rộng E.TI-SO: "điểm trên đường thẳng chứa cạnh theo tỉ số / độ dài" |
| L46 | Nhẹ | X.TDH "Oxyz đặt trên hình khối" không nói công trình thực tế (nhà kho, toà nhà) có tính không; cờ này quyết việc H được ghi. | #74 thithu-2025-chuyenhungvuong-p4-phaniiicau4; #77 thithu-2025-hatinh-ds4 | Ghi: đề đặt tên hình khối / đỉnh khối → TDH |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-25 | +Lỗi mới vòng gold3: L37–L46 (1 nặng, 6 vừa, 3 nhẹ) | (QC) Helen |
| v1.00 | 2026-12-25 | Bản soát đầu: 36 lỗi | (QC) Helen |
