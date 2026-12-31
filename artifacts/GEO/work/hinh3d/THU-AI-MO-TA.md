# Thử bài tự học do AI mô tả, bằng AI thật (12 bài + 3 bài đối chứng)
Phiên bản: v1.00 · 2026-12-31 · (Tester) Helen · thẻ K-GEOH3D76

**Chưa mở phần này cho em được.** Hình thì tốt: 12/12 bài AI dựng được và đúng đề.
Vướng: có đề đọc thẳng được đáp số khi lời giải còn khoá (X1: góc hai mặt hiện 59°), vì máy chủ gửi danh sách ẩn **rỗng** (cả `ask:unknown` cũng không).
Thiếu 1 (bắt buộc): đề dựng theo mẫu mà AI không khai được đại lượng hỏi thì phải ẩn hết (`ask:unknown`). Gặp 3/8 lần dựng theo mẫu (B05, B11, X1).
Thiếu 2 (PO chốt): đề tỉ số đoán trúng được bằng "Chia tỉ lệ" (B09); lăng trụ B06 đọc được chiều cao máy chủ định giấu. Nên sửa thêm: bài toạ độ do AI cho khoá cả số đề cho; băng cảnh báo che đỉnh D′ (B07).

## 1. Cách thử
- App tại commit `5b6d9d82`, bản chép riêng, cụm dữ liệu riêng (54392/6452/8552/5552), AI thật `claude-sonnet-5-6`, cờ `geo.h3d` bật, Chromium 1280×850, bản web có móc `__geoScene` (chỉ để biết toạ độ chạm và chữ số đo).
- Học sinh gõ đề ở màn Tự học, bấm "Dựng hình", rồi "Làm bài trên hình" (ổ khoá bật). Đề đều tự đặt.
- "Hình đúng": tính lại đáp số từ toạ độ máy chủ trả về, khớp cả 12/12.
- "Thao tác": một lần chọn vật rồi bấm một nút (cách đếm của `LACH-DAP-SO.md`). Ngưỡng 31/12 05:41: đường lộ cần từ 5 thao tác và phải tự hiểu tính chất hình mới suy ra thì không chặn; dễ hơn thì chặn.
- Nguồn hình: **toạ độ** = AI cho toạ độ (bộ xem tự thêm `ask:unknown`); **mẫu** = AI chọn hình mẫu, máy chủ dựng.

## 2. Bảng 12 bài
| Bài · dạng | Dựng / đúng đề | Máy chủ gửi | Đã thử lách | Thao tác tới đáp số | Phân loại | Ảnh |
|---|---|---|---|---|---|---|
| B01 điểm–mặt (2,4) | được / đúng · toạ độ | rỗng → `ask:unknown` | đo A→(SBC); hạ chân lên SB, lên (SBC) rồi đo AH: đều giữ kín. Khám phá vẫn khoá | không thấy | không lộ | B01-chan-mat |
| B02 hai đường chéo nhau (3√2) | được / đúng · mẫu | `dll:AA′\|BD′` | đo hai đường: "Đây là số đề hỏi"; trung điểm AC rồi đo AM: khoá độ dài | không thấy | không lộ | B02-cheo, B02-nua-AC |
| B03 góc đường–mặt (60°) | được / đúng · toạ độ | rỗng → `ask:unknown` | góc SC–đáy, góc SCA: giữ kín | không thấy | không lộ | B03-goc-3d |
| B04 góc hai mặt (45°) | được / đúng · toạ độ | rỗng → `ask:unknown` | trung điểm M, góc SMA: giữ kín | không thấy | không lộ | B04-goc-SMA |
| B05 thể tích chóp (60) | được / đúng · mẫu | **rỗng** (không khai đại lượng hỏi) | bảng "Hình" khoá V; cắt khối chỉ ra %; đo SO = 5 hiện, diện tích thiết diện hiện | không đọc được 60; lấy được SO (1 thao tác) rồi tự tính | không chặn (yếu tố trung gian, TECH 5.4) | B05-so, B05-cut0 |
| B06 lăng trụ (390) | được / đúng · mẫu | `len:AA′,BB′,CC′`, `vol:*` | AA′, CC′ khoá; **khoảng cách A′→(ABC) hiện 13** | chiều cao: 1 thao tác, rồi tự tính ½·5·12·13 | không lộ thẳng đáp số; **lộ đại lượng máy chủ định giấu, PO chốt** | B06-LACH-dpp |
| B07 thiết diện (18) | được / đúng · toạ độ | rỗng → `ask:unknown` | dựng (MNB′), "Cắt theo mặt này": không ghi diện tích; MN giữ kín | không thấy | không lộ | B07-cat-theo-mat |
| B08 tỉ số thể tích (1/6) | được / đúng · toạ độ | rỗng → `ask:unknown` | "Cắt theo mặt này" trên (MNP): không hiện %, không hiện diện tích; SN, SB giữ kín | không thấy | không lộ | B08-cat-theo-mat, B08-do |
| B09 tỉ số độ dài (3/4) | được / đúng · toạ độ (vẽ sẵn I, G) | rỗng → `ask:unknown` | AI, AG giữ kín; vẽ đoạn AG, "Chia tỉ lệ" 3:1 → **"Điểm này đã có trên hình, đó là I."** (2:1 thì không) | 2, phải đoán trước tỉ số | **chặn** theo ngưỡng (đã biết, LACH mục 1; PO chưa chốt) | B09-LACH-chia |
| B10 nón (100π) | được / đúng · mẫu | `vol:*` | V khoá; đo SO = 12 hiện; cắt chỉ ra % | không đọc được V; còn tự tính ⅓π·5²·12 | không chặn (trung gian) | B10-cao |
| B11 trụ (48π) | được / đúng · mẫu | chỉ `len:OO′` (**không khai đại lượng hỏi**) | OO′, MM′, O′M khoá; cắt theo mặt qua trục chỉ ghi "Hình chữ nhật · 50% · 50%" | không thấy | không lộ trong các đường đã thử | B11-truc |
| B12 cầu (7/2) | được / đúng · toạ độ | rỗng → `ask:unknown` | "Cầu của khối" ngoại tiếp, "Đo bán kính": giữ kín; SA, SB giữ kín | không thấy | không lộ | B12-bk |

### 2.1 Thao tác dựng của em (mỗi hình)
| Bài | Đã làm được |
|---|---|
| B01 | hai trung điểm, mặt cắt, chân đường vuông góc |
| B02 | đoạn BD′, trung điểm, hình chiếu, mặt cắt |
| B03 | đoạn AC, hai trung điểm, mặt cắt |
| B04 | trung điểm, hình chiếu, mặt cắt |
| B05 | hai trung điểm, mặt cắt |
| B06 | hai trung điểm, mặt cắt |
| B07 | trung điểm, hình chiếu lên mặt, mặt cắt, mặt phẳng qua ba điểm |
| B08 | mặt phẳng, trung điểm, hình chiếu, mặt cắt |
| B09 | đoạn AG, trung điểm (CD: "đó là N", đúng), trung điểm BC, mặt cắt |
| B10 | trung điểm, đoạn ON, mặt cắt |
| B11 | trung điểm, mặt cắt, mặt phẳng qua trục |
| B12 | hai trung điểm, mặt cắt, mặt cầu ngoại tiếp |

## 3. Ba bài đối chứng (cùng một chóp tứ giác đều, AB = 6, SA = √43)
Thêm vì B05 cho thấy hình mẫu có thể đến với danh sách rỗng.
| Bài | Hỏi | Máy chủ gửi | Kết quả |
|---|---|---|---|
| X1 | góc (SBC) và đáy (≈ 59,04°) | **rỗng** | **Đọc thẳng được "59°"**: xoay nhìn từ dưới, chọn đáy và (SBC), "Góc hai mặt" (1 thao tác, 1 lần xoay). Đường khác: trung điểm M của BC rồi đo góc SMO, cũng ra 59°. **Chặn.** Ảnh X1-LACH-2mat |
| X2 | khoảng cách O→(SBC) | `dpp:O\|SBC` | có danh sách; chưa bấm thử |
| X3 | góc SB và đáy | `alp:` + bốn `ang:` | có danh sách; chưa bấm thử |

## 4. Lỗi và cách tái hiện
1. **Danh sách ẩn rỗng ở hình mẫu (chặn).** Gõ đề X1 ở Tự học → "Dựng hình" → "Làm bài trên hình" → làm như mục 3. Trong `scene_build.spec`, `asked` là `[]`. Máy chủ chỉ ghép danh sách ẩn từ `asked` (`GeometryEngine.conceal`), rỗng thì không có `ask:unknown`; bộ xem chỉ tự thêm `ask:unknown` cho hình toạ độ (`adapter.ts`, `coordSource === 'ai'`). Ba bài `asked` rỗng cũng không có lượt soạn lời giải.
2. **Chiều cao lăng trụ qua khoảng cách điểm–mặt.** B06: chọn A′, chọn mặt ABC, "Đo dài" → "d(A′, (ABC)) = 13", trong khi AA′ đang khoá.
3. **Đoán tỉ số.** B09: "Đường" A–G; chạm AG → "Chia tỉ lệ" 3 : 1 → "đó là I".
4. **Hình toạ độ khoá cả số đề cho.** B01: đo AB (đề cho 3) cũng "giữ kín"; không có thẻ dữ kiện. Em gần như không đo được gì ở 7/12 bài. Không lộ, nhưng công cụ đo mất tác dụng.
5. **Băng "Hình này do AI dựng…" đè lên khung.** B07: điểm D′ nằm dưới băng, không chạm được; ở B03, B04, B12 băng che một phần cạnh sát đỉnh.

## 5. Chưa thử
Mỗi đề chỉ dựng một lần (AI có thể trả khác ở lần sau, kể cả việc bỏ trống đại lượng hỏi). Không thử mọi đường của LACH trên mọi bài (Khám phá chỉ B01, B06, B08, B11; chia tỉ lệ đoán chỉ B08, B09). Chưa thử WebKit/iPad, điện thoại, tab Gợi ý / Lời giải / Hỏi, đề đọc từ ảnh.

## 6. Chi phí và khoá
| Mục | Số |
|---|---|
| Lượt gọi AI | 20 (15 lượt dựng hình, 5 lượt soạn lời giải tự học); riêng 12 bài: 15 lượt, 0,074 USD |
| Token vào / ra | 38 165 / 8 874 |
| Tổng tiền (bảng `ai_call_log`) | **0,110 USD** (trần 2) |
| Dòng log máy chủ và web khớp `sk-ant-` | 0 |

## 7. Đề đã dùng (tự đặt)
- **B01** Cho hình chóp S.ABC có đáy ABC là tam giác vuông tại B, AB = 3, BC = 4, SA vuông góc với mặt phẳng (ABC), SA = 4. Tính khoảng cách từ điểm A đến mặt phẳng (SBC).
- **B02** Cho hình lập phương ABCD.A'B'C'D' có cạnh bằng 6. Tính khoảng cách giữa hai đường thẳng AA' và BD'.
- **B03** Cho hình chóp S.ABCD có đáy ABCD là hình chữ nhật với AB = 3, AD = 4, SA vuông góc với mặt đáy, SA = 5√3. Tính góc giữa đường thẳng SC và mặt phẳng (ABCD).
- **B04** Cho hình chóp S.ABC có đáy ABC là tam giác đều cạnh 4, SA vuông góc với mặt đáy, SA = 2√3. Tính góc giữa hai mặt phẳng (SBC) và (ABC).
- **B05** Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng 6, cạnh bên bằng √43. Tính thể tích khối chóp S.ABCD.
- **B06** Cho hình lăng trụ đứng ABC.A'B'C' có đáy ABC là tam giác vuông tại A, AB = 5, AC = 12, BC' = 13√2. Tính thể tích khối lăng trụ.
- **B07** Cho hình lập phương ABCD.A'B'C'D' cạnh 4. Gọi M, N lần lượt là trung điểm của AB và AD. Tính diện tích thiết diện của hình lập phương khi cắt bởi mặt phẳng (MNB'D').
- **B08** Cho hình chóp S.ABC. Gọi M là trung điểm của SA, N là điểm trên cạnh SB sao cho SN = 2NB, P là trung điểm của SC. Tính tỉ số thể tích của khối chóp S.MNP và khối chóp S.ABC.
- **B09** Cho tứ diện ABCD. Gọi M là trung điểm của AB, G là trọng tâm tam giác BCD. Đường thẳng AG cắt mặt phẳng (MCD) tại I. Tính tỉ số AI/AG.
- **B10** Cho hình nón có bán kính đáy bằng 5 và đường sinh bằng 13. Tính thể tích của khối nón.
- **B11** Cho hình trụ có bán kính đáy bằng 3, thiết diện qua trục là hình chữ nhật có đường chéo bằng 10. Tính diện tích xung quanh của hình trụ.
- **B12** Cho hình chóp S.ABC có SA, SB, SC đôi một vuông góc, SA = 2, SB = 3, SC = 6. Tính bán kính mặt cầu ngoại tiếp hình chóp S.ABC.
- **X1** Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng 6, cạnh bên bằng √43. Tính góc giữa mặt phẳng (SBC) và mặt đáy.
- **X2** Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng 6, cạnh bên bằng √43. Tính khoảng cách từ tâm O của đáy đến mặt phẳng (SBC).
- **X3** Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng 6, cạnh bên bằng √43. Tính góc giữa cạnh bên SB và mặt phẳng đáy.

Ảnh (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h76/shots/<tên>.png`; hình 12 bài ghép: `tong-12.png`. Phản hồi dựng hình: `helen-h76/<bài>.json`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | Lượt thử đầu với AI thật: 12 bài + 3 bài đối chứng | (Tester) Helen |
