# Giáo viên ra đề bằng chat trên nền phân loại Lego
Phiên bản: v1.00 · 2026-12-25 · (PO) Mia · thẻ K-GEOUX2 (việc viết phạm vi tính năng) · trạng thái: **phạm vi và story sơ bộ, chờ Dom (Designer) dựng UI; BA viết AC sau**

Nguồn: `../BAI-TOAN-PHAN-LOAI.md` v1.03 (§3, §4, §8, §9, §10) · `../CATEGORY-TREE.md` v1.08 (§12 thắng các mục trước) · `../NAV-SIM.md` · `../demo/README.md` v1.00 · `PO-DECISIONS.md` (sổ quyết định PO ở gốc repo) · `PRODUCT-MASTER.md`, `MVP.md` (21/11).

## 1. Mục tiêu, người dùng, ngoài phạm vi

**Mục tiêu.** Giáo viên nói (gõ) hoặc chụp đề mình muốn, hệ thống nói lại nó hiểu gì, đưa bài có sẵn hoặc tạo bài mới, giáo viên chỉnh bằng chat rồi "Chốt đề". Mọi bài đã chốt nằm đúng dạng trong kho, lần sau tìm lại được.

**Đo được.**
| Chỉ số | Mức tối thiểu | Mục tiêu | Đọc ở đâu |
|---|---|---|---|
| Số lượt trả lời từ câu đầu tới khi thấy bài | ≤ 4 | trung bình ≤ 2,5 (số mô phỏng trên kho) | nhật ký phiên ra đề |
| Phiên kết thúc bằng "Chốt đề" | đo được | đặt mục tiêu sau lần thử với giáo viên thật | nhật ký phiên ra đề |
| Category hệ thống hiểu bị giáo viên sửa | đo theo từng lớp | ≤ 10 % (ứng với độ đúng 90–95 % Harry đặt) | nhật ký phiên ra đề |

Việc ghi nhật ký phiên thuộc US-LEGO-01 (story "gõ điều kiện, thấy hệ thống hiểu gì"). Chưa có đường cơ sở. Số đo hiện có trên câu gõ tự do chỉ đạt 55 % đúng mọi lớp trên câu chưa thấy, nên bước "nói lại + cho sửa" là bắt buộc.

**Người dùng.** Giáo viên Toán THPT / THCS, web trên máy tính (điện thoại để xem nhanh). Học sinh không vào màn này.

**Ngoài phạm vi bản đầu.**
| Ngoài | Người dùng thấy gì |
|---|---|
| Nói bằng giọng | Không có nút micro |
| Ảnh bài làm của học sinh, ảnh nhiều đề, file docx / pdf | Ô tải ảnh ghi "một ảnh đề bài"; nạp tệp vẫn ở màn cũ |
| Trò chuyện ngoài việc ra đề | Hệ thống đáp "Ở đây thầy cô chỉ ra đề hình học" và đưa lại các nút |
| Chat tạo bài Oxyz (hình học toạ độ lớp 12) | Nói rõ "Chưa hỗ trợ chỉnh bài toạ độ, thầy cô xem bài trong Kho đề" |
| Vẽ hình 3D cho dạng engine (bộ tính hình) chưa dựng được | Khung hình ghi "Chưa dựng được hình"; bài vẫn lưu, nhãn "Cần xem lại" |
| Giao bài, đề theo ma trận, xuất PDF | Dùng màn đã có, mở từ bài đã chốt |

**Màn hiện có để dùng lại** (Designer quyết bố cục): Thêm đề `/gv/them-de` (dán chữ, tải ảnh), Chỉnh nháp `/gv/chinh-nhap` (chat, đề xuất trước / sau, Nhận / Bác, Hoàn tác), Kho đề `/gv/kho-de`, Đề của tôi và Kho chung `/gv/kho-de-cua-toi`, Soát lời giải `/gv/soat-loi-giai`.

## 2. Kịch bản từng bước

**Luật chung mọi nhánh.**
- Mỗi lượt trả lời của hệ thống có ba phần: "Tôi hiểu là" (các thẻ category, bấm vào sửa được), kết quả, và 2–4 nút. Chat tự do chỉ dùng để đổi category hoặc đổi đề, không phải hỏi đáp chung (giữ nguyên tắc "điều hướng" của §3).
- Hỏi mỗi lượt một câu: Hình trước, sau đó lớp chia kho còn lại đều nhất; dừng hỏi khi còn ≤ 5 dạng hoặc đã hỏi 4 câu.
- "Dạng" là khoá Hình × Đáy × Quan hệ vuông góc × Câu hỏi.

**Truy vết 8 ý của Harry (§10).**
| Ý §10 | Nhánh |
|---|---|
| 1. Áp vào UI/UX hệ thống đã xây, Dom review | Mục 1 "Màn hiện có", US-LEGO-09 |
| 2. Đọc ảnh bằng Sonnet | E |
| 3. Chat để đọc, xác nhận, chỉnh, thêm câu | A, D |
| 4. Hiểu theo category, gợi ý + lựa chọn bước tiếp | A, mục 3 |
| 5. Khớp thì đưa bài và kết quả | B |
| 6. Không khớp thì "tạo mới với AI" | C |
| 7. Kết quả cuối vào dạng tương ứng, chưa có thì tạo | F |
| 8. Demo trên hệ thống thật | US-LEGO-09 |

Chuỗi quay demo đề nghị: A → C → D → F → gõ lại câu ở A → B → G, rồi E.

### A. Gõ điều kiện, hệ thống nói lại
- **Giáo viên:** "Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC."
- **Hệ thống:** Tôi hiểu là: [Hình chóp tam giác, đỉnh S] [Đáy: tam giác cân] [SA ⊥ (ABC)] [H, K: trung điểm hai cạnh bên]. Thầy cô chưa nói muốn hỏi gì. Trong các bài gần dạng này hay hỏi:
  [Góc giữa hai mặt phẳng] [Khoảng cách] [Thể tích] [Xem bài khớp ngay]
- **Giáo viên:** "Góc giữa (AHK) và (ABC)."
- **Hệ thống:** Tôi hiểu thêm: [Câu hỏi: góc giữa mặt phẳng và mặt đáy]. → chuyển sang B (có bài khớp đủ) hoặc C (không có).
  [Xem kết quả] [Sửa điều tôi hiểu] [Thêm dữ kiện]

Ca sai: câu không nhận ra category nào → "Tôi chưa nhận ra hình nào" + [Hình chóp] [Lăng trụ] [Hộp / lập phương] [Trụ, nón, cầu]. Không tự đoán.

### B. Khớp đủ → đưa bài và lời giải theo nguồn
"Khớp đủ" = trùng cả 4 khoá của dạng. Kho hiện tại **không có** bài khớp đủ ví dụ chuẩn (0 bài khớp đủ, 13 bài khác đáy), nên hội thoại dưới xảy ra sau khi bài tạo ở C đã được chốt.
- **Giáo viên:** (gõ lại câu ở A, kèm "góc giữa (AHK) và (ABC)")
- **Hệ thống:** Có 1 bài khớp đủ dạng này: "Cho hình chóp S.ABC có AB = AC = a, góc BAC = 120°, SA ⊥ (ABC), SA = a√3/2. H, K là trung điểm SB, SC. Tính góc giữa (AHK) và (ABC)." Đáp số: 60°. **Lời giải của AI — cần thầy cô kiểm lại.**
  [Dùng bài này] [Chỉnh đề] [Xem lời giải từng bước] [Xem bài khác cùng dạng]

Nguồn lời giải hiển thị: "Lời giải theo đề gốc" (kho có lời giải đầy đủ) · "Lời giải của AI — cần thầy cô kiểm lại" · "Lời giải đã được N thầy cô kiểm".

### C. Không khớp đủ → nói thiếu gì
Ba bậc lùi (nới dần điều kiện để luôn còn bài để xem): bậc 1 trùng Hình, Đáy, Quan hệ, Câu hỏi; bậc 2 bỏ Đáy (khi bậc 1 có dưới 3 bài); bậc 3 chỉ còn Hình và Câu hỏi.
- **Hệ thống:** Chưa có bài khớp đủ. Thiếu: **đáy tam giác cân**. Có 13 bài cùng Hình, SA ⊥ đáy, hỏi góc với mặt đáy nhưng đáy khác. Gần nhất: [thẻ bài, ghi rõ "Khác: đáy tam giác vuông"].
  [Dùng bài gần nhất] [Tạo mới với AI] [Đổi điều kiện]
- **Giáo viên:** bấm [Tạo mới với AI].
- **Hệ thống:** Bản nháp (AI soạn): đề như ở B, ba ý gợi ý nối nhau: a) chứng minh BC ⊥ (SAM) với M là trung điểm BC; b) tính góc giữa (AHK) và (ABC); đáp số 60°. Máy đã tính lại: khớp. **Lời giải của AI — cần thầy cô kiểm lại.**
  [Chốt đề] [Chỉnh đề] [Tạo bản khác] [Bỏ]

Ca sai: máy tính lại không khớp hoặc không kiểm được → nhãn "Cần xem lại" và nói rõ chỗ chưa chắc. AI quá giờ hoặc lỗi → "Chưa tạo được bài, thử lại", giữ nguyên điều kiện.

### D. Chỉnh đề bằng chat
Sau mỗi lệnh: hiện **trước / sau**, máy tính lại đáp số, chờ [Nhận] hoặc [Bác]; luôn có [Hoàn tác]. Không tự lưu.
- **Giáo viên:** "Đổi SA thành a/2."
- **Hệ thống:** Trước: SA = a√3/2, đáp số 60°. Sau: SA = a/2, đáp số 45°. Lời giải viết lại theo số mới.
  [Nhận] [Bác] [Gợi ý số khác cho đáp số đẹp]
- **Giáo viên:** "Thêm ý tính khoảng cách từ A đến (SBC)."
- **Hệ thống:** Ghép được, không cần thêm dữ kiện. Đề thành a) chứng minh BC ⊥ (SAM) → b) khoảng cách từ A đến (SBC) = a√2/4 → c) góc. Ý a là tiền đề cho b.
  [Nhận] [Bác] [Đặt ý mới ở cuối]
- **Giáo viên:** "Bỏ ý a."
- **Hệ thống:** Ý b đang dùng kết quả ý a, bỏ thì học sinh mất gợi ý.
  [Vẫn bỏ] [Giữ lại]
- **Giáo viên:** "Hỏi côsin của góc thay vì số đo góc." → đổi cách hỏi, đáp số √2/2, chờ [Nhận].

Ca sai: đổi thứ tự làm ý sau đứng trước ý tiền đề → không cho, nói lý do. Ghép không được → "Không ghép được" + lý do (thiếu dữ kiện nào, hoặc mâu thuẫn gì). Số làm hình suy biến hoặc đáp số xấu → cảnh báo, đề xuất bộ số khác; giáo viên vẫn giữ được số của mình.

### E. Tải ảnh chụp đề
- **Giáo viên:** tải một ảnh JPG / PNG ≤ 5 MB.
- **Hệ thống:** (Sonnet đọc) Đề tôi đọc được: "…" ; chỗ chưa chắc được tô. Tôi hiểu là: [thẻ category]. Thầy cô soát giúp trước khi tôi tìm bài.
  [Đúng, tìm bài] [Sửa chữ] [Tải ảnh khác]
- **Giáo viên:** "SA bằng a, không phải 2a." → sửa văn bản đề, đọc lại category, hỏi xác nhận lần nữa → A / B / C.

Ca sai: ảnh mờ hoặc không phải đề hình → "Không đọc được đề trong ảnh" + [Tải ảnh khác] [Tự gõ đề]. Ảnh quá 5 MB, sai định dạng → báo ngay, không gửi.

### F. Chốt đề → vào đúng dạng
- **Giáo viên:** bấm [Chốt đề].
- **Hệ thống:** Đã lưu vào "Đề của tôi", dạng: Chóp tam giác · đáy tam giác cân · SA ⊥ đáy · góc với mặt đáy.
  [Giao bài] [Đề xuất vào Kho chung] [Tạo bài tương tự] [Ra đề mới]
- Chưa có dạng: "Dạng này chưa có trong kho. Tôi tạo dạng mới, trạng thái **Mới, chờ soát**."
- Dữ kiện không thuộc nút category nào (ví dụ "trực tâm của mặt bên" nếu cây chưa có): tạo nút đề xuất, cùng trạng thái, không tự gộp vào nút gần giống.
- Đề có nhiều ý hỏi: bài hiện ở dạng của **từng** ý, chỉ là một bản ghi.

Ca sai: còn chỗ ảnh chưa xác nhận hoặc nhãn "Cần xem lại" → vẫn lưu được, giữ nhãn. Trùng gần y hệt bài đã có → hỏi [Dùng bài đã có] [Vẫn lưu bài mới]. Lưu lỗi → giữ bản nháp.

### G. Lời giải AI được giáo viên kiểm
- **Hệ thống:** (trên bài có lời giải AI) "Lời giải của AI — cần thầy cô kiểm lại. 0/3 thầy cô đã kiểm."
  [Tôi đã kiểm, đúng] [Sửa lời giải] [Báo sai]
- Giáo viên sửa → thành phiên bản mới, người khác xác nhận đúng **bản đó**; đếm lại từ 1.
- Đủ 3 giáo viên khác nhau cùng một bản, không ai báo sai → bản đó thay bản AI, nhãn "Lời giải đã được 3 thầy cô kiểm".

Ca sai: một người bấm hai lần chỉ tính 1. Có báo sai → dừng thay thế, giữ nhãn AI cho tới khi bản mới đủ ngưỡng.

## 3. Lựa chọn bước tiếp theo (chuẩn hoá)

Tối đa 4 nút một lượt; nút đầu là đường đi được khuyên. Ngoài danh sách này, chỉ có nút chọn giá trị category (ví dụ [Đáy vuông] [Đáy đều]).

| Tên nút | Khi nào hiện |
|---|---|
| Xem kết quả | Đã đủ để tìm bài (≤ 5 dạng) nhưng chưa hiển thị |
| Sửa điều tôi hiểu | Mọi lượt có thẻ "Tôi hiểu là" mà chưa có đề |
| Thêm dữ kiện | Đã có hình, giáo viên còn muốn thu hẹp |
| Đổi điều kiện | Không khớp đủ |
| Dùng bài này / Dùng bài gần nhất | Có bài khớp đủ / chỉ có bài gần (ghi rõ khác gì) |
| Xem bài khác cùng dạng | Dạng có từ 2 bài |
| Xem lời giải từng bước | Đang xem một bài |
| Tạo mới với AI | Không khớp đủ, hoặc giáo viên đã xem mà không chọn bài nào |
| Chỉnh đề | Đang xem một bài hoặc bản nháp |
| Thêm ý hỏi | Đang chỉnh đề |
| Tạo bản khác | Bản nháp AI chưa chốt |
| Nhận / Bác | Sau mỗi đề xuất thay đổi |
| Hoàn tác | Sau khi đã Nhận ít nhất một thay đổi |
| Chốt đề | Đề đầy đủ (có ý hỏi, đáp số, lời giải), không còn đề xuất đang chờ |
| Giao bài · Đề xuất vào Kho chung · Tạo bài tương tự · Ra đề mới | Sau khi chốt |
| Tôi đã kiểm, đúng · Sửa lời giải · Báo sai | Bài đang mang lời giải AI |
| Bỏ | Bản nháp chưa chốt |

## 4. Story sơ bộ (→ BA tinh chỉnh)

| Mã | Vai · muốn · giá trị | Ca thành công | Ca thất bại | Ưu tiên |
|---|---|---|---|---|
| US-LEGO-01 (gõ, thấy hệ thống hiểu) | Giáo viên muốn gõ điều kiện và thấy hệ thống hiểu gì, để sửa ngay chỗ hiểu sai | Gõ câu ví dụ chuẩn → đủ thẻ Hình, Đáy, Quan hệ, Dữ kiện, hỏi đúng một câu kế; sửa thẻ thì kết quả đổi theo | Câu không có từ hình học → nói chưa hiểu, đưa nút chọn hình, không đoán | Must |
| US-LEGO-02 (nhận bài khớp) | Giáo viên muốn nhận bài khớp kèm lời giải ghi rõ nguồn, để dùng ngay mà biết tin tới đâu | Dạng có bài → bài, đáp số, lời giải, đúng một trong ba nhãn nguồn | Bài trong kho thiếu lời giải → ghi "chưa có lời giải" + [Tạo lời giải với AI], không để trống im lặng | Must |
| US-LEGO-03 (biết thiếu gì) | Giáo viên muốn biết kho thiếu gì và bài gần nhất khác ở đâu, để quyết định dùng hay tạo mới | Ví dụ chuẩn → nói thiếu "đáy tam giác cân", bài gần nhất ghi chỗ khác, có [Tạo mới với AI] | Cả ba bậc lùi không có bài → nói rõ, còn [Tạo mới với AI] và [Đổi điều kiện] | Must |
| US-LEGO-04 (tạo mới với AI) | Giáo viên muốn AI tạo bài đúng điều kiện, để không phải tự soạn | Bản nháp đủ đề, ý nối nhau, đáp số đẹp đã được máy tính lại, nhãn AI | Máy không kiểm được → nhãn "Cần xem lại"; AI lỗi → báo, giữ điều kiện, thử lại | Must |
| US-LEGO-05 (chỉnh bằng chat) | Giáo viên muốn đổi giá trị, cách hỏi, thêm / bớt / đổi thứ tự ý, để đề vừa lớp mình | "SA = a/2" → trước / sau, đáp số 45°, Nhận / Bác / Hoàn tác | Ghép mâu thuẫn hoặc đổi thứ tự phá tiền đề → từ chối kèm lý do, đề giữ nguyên | Must |
| US-LEGO-06 (chốt vào dạng) | Giáo viên muốn chốt đề và thấy nó nằm đúng dạng, để lần sau tìm lại | Chốt → vào "Đề của tôi" đúng dạng; chưa có dạng thì tạo "Mới, chờ soát"; gõ lại câu cũ ra đúng bài | Lưu lỗi → giữ nháp; trùng bài có sẵn → hỏi trước, không tạo bản trùng im lặng | Must |
| US-LEGO-07 (đọc ảnh đề) | Giáo viên muốn chụp đề giấy thay vì gõ công thức | Ảnh rõ → văn bản đề + category, tô chỗ chưa chắc, sửa qua chat rồi mới tìm | Ảnh mờ, không phải đề, quá 5 MB → báo cụ thể, cho gõ tay | Must (Harry nêu đích danh) |
| US-LEGO-08 (kiểm lời giải AI) | Giáo viên muốn xác nhận hoặc sửa lời giải AI, để đồng nghiệp dùng bản đã kiểm | Người thứ 3 xác nhận → đổi nhãn "đã được 3 thầy cô kiểm" | Có một báo sai, hoặc một người bấm lại → không đổi nhãn | Should (demo chỉ cần thấy nhãn và nút) |
| US-LEGO-09 (demo trên hệ thống thật) | Chủ sản phẩm muốn luồng chạy trong app đã xây, để quay demo thật | Đăng nhập giáo viên mẫu, từ rail vào màn ra đề, đi hết A → C → D → F → B, dữ liệu còn sau tải lại | Không có khoá AI thật → dùng bộ giả lập, màn ghi "AI giả lập"; không được trông như AI thật | Must |

Thứ tự làm: 01 → 02 → 03 → 06 → 04 → 05 → 07 → 09 → 08. Nếu thiếu thời gian, cắt US-LEGO-08 trước.

## 5. Quyết định PO (tất cả TẠM)

Các dòng này mới nằm trong tệp này, chưa chép vào `PO-DECISIONS.md` (brief cấm sửa).

| Mã | Quyết định | Lý do | Tin cậy | Hoàn tác |
|---|---|---|---|---|
| PO-LEGO-01 | Bài đã chốt (kể cả dạng "Mới, chờ soát") chỉ người tạo và người soát nội dung thấy. Người khác thấy sau khi "Đề xuất vào Kho chung" được duyệt. | "Bổ sung vào dạng" không được thành đường đưa bài AI chưa soát cho cả cộng đồng; dùng lại hàng soát đã có. | Vừa | Đổi quyền xem; dữ liệu không đổi |
| PO-LEGO-02 | Bài AI tạo không tự vào Kho chung. | PO-03 (không tự duyệt), PO-30 (nội dung AI chỉ vào giáo trình khi giáo viên duyệt). | Cao | Thêm nút tự đề xuất |
| PO-LEGO-03 | Dạng / nút mới không tham gia câu hỏi điều hướng của người khác cho tới khi soát; soát thì gộp, đổi tên hoặc nhận. | Tránh cây category bị loạn vì nút trùng. | Vừa | Bật cho mọi người |
| PO-LEGO-04 | Giữ ảnh gốc theo bản nháp và bài, chỉ chủ sở hữu thấy, gỡ thông tin vị trí, xoá khi xoá nháp / bài / tài khoản; không bao giờ đi theo bài vào Kho chung. Màn ghi "Chỉ chụp đề bài, không chụp bài làm hay tên học sinh". | `PRODUCT-MASTER.md` ghi "giữ ảnh gốc"; PO-61 (không thu dữ liệu cá nhân); PO-64 (chưa thu ảnh bài làm). | Vừa | Đổi sang xoá ngay sau khi xác nhận chữ |
| PO-LEGO-05 | Giới hạn ảnh: một ảnh, JPG / PNG, ≤ 5 MB; lệnh chat ≤ 2.000 ký tự. | Trùng giới hạn màn Thêm đề đang chạy. | Cao | Sửa hằng số |
| PO-LEGO-06 | Lời giải AI chưa kiểm: hiện ngay cho giáo viên, câu "Lời giải của AI — cần thầy cô kiểm lại" không tắt được, kèm hai nhãn sẵn có (máy: "Đã kiểm chứng" / "Cần xem lại"; người: "AI soạn" / "Giáo viên đã duyệt"). Học sinh chỉ thấy theo giờ mở. | Lời Harry §9; giữ hai trục của PO-02; PO-22 (giờ mở áp mọi kênh). | Cao | Đổi câu chữ |
| PO-LEGO-07 | "Chốt đề" = giáo viên duyệt nội dung bài (nhãn "Giáo viên đã duyệt" cho đề), **không** tính là một lượt kiểm lời giải. | Chốt nhanh không có nghĩa đã đọc từng bước; ngưỡng 3 phải là kiểm thật. | Vừa | Cho tính người tạo là 1 lượt |
| PO-LEGO-08 | Chat chỉ đổi category và đề; luôn kết thúc bằng nút. | §3 "điều hướng, không chat tự do" và §10 ý 3 "chat để ra đề" cùng đúng theo cách này. | Vừa | Mở thêm hỏi đáp |
| PO-LEGO-09 | Đáp số đẹp và máy tính lại là điều kiện để mang "Đã kiểm chứng", không phải điều kiện để lưu; giáo viên giữ được số của mình. | §8 ý 6; PO-48 (sửa làm đổi dữ kiện thì "Cần xem lại", vẫn lưu được). | Cao | Chặn lưu khi số xấu |
| PO-LEGO-10 | Màn mới là cửa vào chính của "Thêm đề"; dùng lại chat trước / sau của Chỉnh nháp, không dựng bộ chat thứ hai; các màn cũ giữ nguyên đường vào. | Ít mã mới, không phá luồng đang có. PO-46 (AI nói rõ đổi gì, giáo viên nhận / bác / hoàn tác). | Vừa | Tách thành mục rail riêng |

**Đối chiếu `PO-DECISIONS.md`.** Không thấy chỗ nào phải đổi quyết định cũ. Hai điểm cần để mắt:
- PO-27 (giáo viên soạn bằng chat / ảnh, có bài tập, gợi ý, lời giải, xem trước) và PO-65 (đọc ảnh bằng Claude vision, tức model Claude đọc ảnh): khớp; Harry chỉ định thêm model Sonnet.
- PO-61 (không thu dữ liệu cá nhân, trong danh sách có "ảnh"): tôi hiểu là ảnh của người, ảnh đề bài thì PO-27 cho phép. Nếu Harry hiểu là cấm mọi ảnh thì **cần Harry quyết** (câu 3).

## 6. Câu cần Harry

1. **Bài thầy cô vừa chốt (nhất là bài AI tạo, dạng mới) thì giáo viên khác có thấy ngay không?** Cần anh xem: cách làm ở PO-LEGO-01.
   Cần anh trả lời: "thấy ngay" hoặc "soát rồi mới chung" · Mặc định nếu không trả lời: soát rồi mới chung, người tạo vẫn thấy ngay.
2. **Video demo dùng AI thật hay AI giả lập?** Đọc ảnh bằng Sonnet và "tạo mới với AI" cần khoá AI; hiện chưa có khoá nên app chạy bằng bộ giả lập trả lời soạn sẵn, không chứng minh được AI đọc đúng ảnh.
   Cần anh trả lời: "tôi đặt khoá" hoặc "quay giả lập" · Mặc định nếu không trả lời: quay giả lập, màn ghi rõ "AI giả lập".
3. **Có được lưu lại ảnh chụp đề bài không?** Ảnh chỉ người tải thấy, xoá khi xoá bài.
   Cần anh trả lời: "lưu" hoặc "đọc xong xoá" · Mặc định nếu không trả lời: lưu như PO-LEGO-04.
4. **Bao nhiêu thầy cô kiểm thì bản lời giải đó thay bản của AI?** (thẻ H-03, câu đang chờ trên bảng việc của anh)
   Cần anh trả lời: một con số · Mặc định nếu không trả lời: 3 giáo viên khác nhau, không ai báo sai.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo: phạm vi, kịch bản A–G, danh sách nút, US-LEGO-01…09, PO-LEGO-01…10, 4 câu cho Harry | (PO) Mia |
