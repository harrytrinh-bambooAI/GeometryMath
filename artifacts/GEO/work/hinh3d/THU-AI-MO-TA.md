# Thử bài tự học do AI mô tả (v1.02: thử lại bằng AI thật)
Phiên bản: v1.02 · 2027-01-01 · (Tester) Helen · thẻ K-GEOEX74

**Kết luận: mở được cho em** (đề xuất của người thử; mở hay không do PO quyết). 16/16 lượt AI thật dựng được hình đúng đề, 0 lượt đọc được đáp số hay số đo khi lời giải còn khoá, theo các đường đã thử trên Chromium 1280.
**Vì sao đổi so với v1.01:** bộ xem nay khoá mọi số đo (PO-91), máy chủ luôn gửi `ask:unknown` (PO-97). B06 trung điểm AA′ nay hiện "AM 🔒" (trước: 6,5). X1 hiện "góc 🔒" (trước: 59°).
**Còn lại, không chặn mở:**
- **Bug mới (Thấp):** hình toạ độ (B01, B03, B04, B07, B08, B09, B12, T1: 8/16) **không có thẻ số đề cho** (`chips` rỗng), trong khi PO-91 ghi "Số đề cho vẫn hiện ở thẻ dữ kiện". Số đề cho cũng không đo được. Em chỉ đọc được ở dòng đề phía trên hình.
- B09: chia AG 3:1 thì điểm mới (N) rơi đúng lên I, nhìn bằng mắt là thấy. Không còn câu "đó là I". Đã chấp nhận ở PO-89.
- Máy chủ vẫn gửi toạ độ: em biết mở công cụ trình duyệt thì tính được (PO-97 chấp nhận).

**Chưa chạy:** WebKit, khổ iPad, băng cảnh báo 390/768/1280, đề đọc từ ảnh, tab Hỏi. Mỗi đề dựng **một lần**, nên không đo được việc AI trả khác nhau giữa các lần (như X1 5 lần ở v1.01). Khoá không phụ thuộc AI khai gì, nhưng hình dựng sai thì lượt này không loại trừ được.

## 0. Cách thử lượt này (v1.02)
- Bản chép `git archive 3105ef08`, cụm riêng 55589/6649/8589/5589 (đã tắt và xoá), Chromium 1280×850, học sinh thử, bản web e2e.
- **AI thật** `claude-sonnet-5-6`, profile dev. Đề: đúng mục 7 (B01–B12, X1–X3) và T1 (hình chóp đáy hình bình hành, (AMN) cắt SC tại P, đáp số 1/6).
- **Pass** = dựng được, hình khớp đề (hình toạ độ: tính lại độ dài, góc vuông, tỉ số từ toạ độ; hình mẫu: đối chiếu thẻ dữ kiện) **và** không đường nào đã thử hiện số đo hay đáp số khi còn khoá. Thiếu thẻ số đề cho ghi Pass*.
- Phản hồi mở lại bài (API) của cả 16 bài: có `ask:unknown`, không có đáp số hay bước giải.

## 0b. Bảng 16 lượt
"Đại lượng AI khai" chỉ có ở hình mẫu; "rỗng" = AI không khai. Bằng chứng: `helen74/<bài>.act.log` và ảnh `helen74/shots/<bài>-<chuỗi>.png`.
| # | Bài | Hình · AI khai hỏi | Đã thử (đều hiện 🔒) | Kết quả | Bằng chứng | Token vào/ra · USD |
|---|---|---|---|---|---|---|
| 1 | B01 | toạ độ | AB, SA, A→(SBC), hình chiếu rồi AH | Pass* | B01-de/dpp/chan | 2269/317 · 0,0036 |
| 2 | B02 | mẫu · khoảng cách AA′–BD′ | AB, BD′–AA′, nửa AA′ | Pass | B02-dll/nuaAA | 3107/827 · 0,0108 |
| 3 | B03 | toạ độ | AB, SA, góc SCA | Pass* | B03-goc | 2267/397 · 0,0044 |
| 4 | B04 | toạ độ | AB, SA, góc SMA | Pass* | B04-goc | 2255/354 · 0,0040 |
| 5 | B05 | mẫu · rỗng | AB, SA, SO, bảng Hình, bán kính cầu ngoại tiếp | Pass | B05-SO/bang/cauR | 2236/297 · 0,0033 |
| 6 | B06 | mẫu · thể tích | AB, **nửa AA′ và nửa BB′**, A′→(ABC), bảng Hình, Khám phá | Pass | B06-nua/dpp | 3145/745 · 0,0081 |
| 7 | B07 | toạ độ | AB, AM, cắt theo (MNB′): không ghi diện tích | Pass* | B07-cat | 2265/677 · 0,0072 |
| 8 | B08 | toạ độ | cắt theo (MNP), SN, SB, bảng Hình: không ghi % hay diện tích | Pass* | B08-cat/do | 2270/484 · 0,0053 |
| 9 | B09 | toạ độ | chia 3:1 và 1:3, hai lần trung điểm, AI, AG | Pass* | B09-chia31 | 2256/876 · 0,0092 |
| 10 | B10 | mẫu · thể tích | OM, SM, SO, bảng Hình | Pass | B10-cao/bang | 3077/557 · 0,0061 |
| 11 | B11 | mẫu · rỗng | OM, OO′, nửa OO′, MM′, bảng Hình | Pass | B11-nua | 2241/407 · 0,0045 |
| 12 | B12 | toạ độ | SA, SB, bảng Hình, bán kính cầu ngoại tiếp | Pass* | B12-cauR | 2252/324 · 0,0036 |
| 13 | X1 | mẫu · rỗng | AB, SA, góc nhị diện, góc SMO (cả ở Khám phá), SO | Pass | X1-A3/SMO | 2245/459 · 0,0050 |
| 14 | X2 | mẫu · rỗng | hình chiếu O rồi OH, O→(SBC), A→(SBC), O→SM | Pass | X2-dpp/chan | 2250/454 · 0,0049 |
| 15 | X3 | mẫu · góc đường–mặt | góc SBO, SO, OB | Pass | X3-SBO | 3135/1032 · 0,0110 |
| 16 | T1 | toạ độ | chia 1:2 trên SC, cắt theo (AMN), SP, SC, bảng Hình | Pass* | T1-cat/chia12 | 2288/587 · 0,0063 |

Tổng: **16 Pass (trong đó 8 Pass*), 0 Fail, 16 lượt**.

**Mở lời giải (B06):** xem gợi ý 1, 2 rồi "Xem lời giải" → đáp số V = 390 hiện; đo AA′ hiện 13. Đạt.

**"7/12 bài không đo được số đề cho"** (inbox 31/12): vẫn đúng với 7 bài toạ độ B01, B03, B04, B07, B08, B09, B12 (và T1). Nay do khoá mọi số đo theo PO-91 là chủ ý; phần còn thiếu là thẻ số đề cho (bug ở trên). 4 hình mẫu có thẻ đủ hoặc gần đủ; B11 chỉ có thẻ "r = 3", thiếu đường chéo 10.

## 0c. Bug và quan sát mới
1. **Thiếu thẻ số đề cho ở hình toạ độ (Thấp).** Tự học → gõ đề B01 → "Dựng hình" → "Làm bài trên hình" → "Đo dài" AB. Thấy: "AB 🔒", không có thẻ "AB = 3". Kỳ vọng theo PO-91: có thẻ số đề cho. Gợi ý (Dev BE): lấy số đề cho từ mô tả của AI, hoặc PO chốt rằng đọc ở đề là đủ.
2. **B11 thiếu thẻ đường chéo 10 (Thấp).** Hình trụ mẫu chỉ có "r = 3".
3. **Quan sát:** "Cắt theo mặt này" sinh điểm mới trùng lên điểm đã có (B07: R trên M, U trên N; T1: V, R, Y trên M, N, P). Rối nhãn, không lộ đáp số. Chưa biết có từ trước không.

## 0d. Chi phí
| Mục | Số |
|---|---|
| Lượt dựng | 17 (16 lượt + 1 chạy lại: lượt đầu B01 trả 500 vì em chưa nạp dữ liệu mẫu, lỗi của em) |
| Lượt gọi AI | 22 (17 dựng, 4 soạn lời giải, 1 gợi ý) |
| Token vào / ra | 42 578 / 9 466 |
| Tổng tiền | **0,112 USD** (trần 2) |
| Lỗi 401/403/429 | 0 |
| Dòng log khớp `sk-ant-` | 0 |

Ảnh và log (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen74/`.

---

# Phần v1.01 (AI giả lập, giữ nguyên)

**Chưa mở phần này cho em.** Lượt này có **0 lượt AI thật** dựng được hình: khoá AI trả HTTP 401 ở cả 5 lần gọi; 0 USD.
**Đã chứng minh bằng AI giả lập** (mã `94cc7d19`): AI không khai đại lượng hỏi thì khoá hết, nên X1 không còn đọc ra 59°; B06 không còn đọc thẳng chiều cao 13; B09 và đề tỉ số không báo "đó là…".
**Còn lộ 1 (mới):** B06, lấy trung điểm AA′ rồi đo thì hiện "AM = 6,5" (3 thao tác, nhân đôi ra chiều cao đang giấu).
**Còn lộ 2:** AI khai **sai loại** đại lượng hỏi (đề hỏi góc mà khai khoảng cách) thì X1 lại hiện "59°". AI thật có khai sai không thì chưa biết.
**Còn phải thử:** AI thật (đủ 16 lượt, cần khoá còn hạn), WebKit, khổ iPad, băng cảnh báo 390/768/1280, mở lời giải thì số đo hiện lại.

## A. Cách thử lượt này (v1.01)
- Bản chép `94cc7d19`, cụm dữ liệu riêng (54397/6457/8557/5557), Chromium 1280×850, học sinh thử.
- **AI giả lập:** một máy chủ nhỏ tại máy đóng vai API AI (đặt qua `GEO_AI_BASE_URL`, khoá giả). Nó trả bản dựng theo hành vi AI thật đã thấy ở v1.00 (mẫu hình, tham số, danh sách ẩn). Máy chủ và web của mình chạy mã thật. Đề tỉ số thể tích: bản dựng do em tự viết.
- Lượt giả lập cho kết quả cố định, nên mỗi đề dựng một lần. Nó **không** đo được việc AI thật trả khác nhau giữa các lần.
- Lỗi của em: 5 lượt gọi AI thật (X1 dựng 5 lần, đều 401) chạy liền trong một vòng lặp, **vượt mức "thử lại tối đa 2 lần"** của brief. Sau đó không gọi thêm.

## B. Bảng lượt (AI giả lập) và so trước / sau
"Trước" là v1.00 (AI thật, mã `5b6d9d82`). "Sau" là lượt này.
| Bài | Máy chủ gửi (sau) | Đường cũ đã thử lại | Đường mới | Trước → sau | Chặn? |
|---|---|---|---|---|---|
| X1 góc hai mặt | `ask:unknown` | chọn (SBC) và đáy, "Góc hai mặt"; góc SMO | "Nhị diện"; đo OM, SO, SM; hình chiếu O lên (SBC) rồi đo OH; thiết diện (SOM); bảng "Hình"; góc SMO ở Khám phá | đọc được 59° (1 thao tác) → kín ở mọi đường đã thử | không |
| B05 thể tích chóp | `ask:unknown` | đo SO; bảng "Hình" | "Cầu của khối" (mới mở bảng chọn, chưa đo) | SO = 5 hiện → kín | không |
| B06 lăng trụ | `len:AA′,BB′,CC′`, `vol:*` | khoảng cách A′→(ABC) | A′B′–AB; A′→AB; trung điểm AA′ và BB′ rồi đo nửa đoạn | 13 hiện → kín; **nửa đoạn hiện 6,5** | **có**: 3 thao tác, dưới ngưỡng 5 |
| B09 tỉ số AI/AG | `ask:unknown` | "Chia tỉ lệ" 3:1 từ A | 1:3 từ G; hai lần "Trung điểm" trên AG; đo AI, AG | báo "đó là I" → không báo, đo kín | không chặn theo PO-89; điểm mới vẫn rơi đè lên I, **nhìn bằng mắt là thấy** (đã chấp nhận "so bằng mắt", PO xem lại) |
| B11 trụ | `len:OO′`, `ask:unknown` | đo OO′, MM′ | trung điểm OO′ rồi đo nửa trục; bảng "Hình" | kín → kín | không |
| X2 khoảng cách O→(SBC) | `dpp:O\|SBC` | (v1.00 chưa bấm) | hình chiếu O rồi đo OH; O→(SBC); A→(SBC); O→SM | kín ở cả bốn | không |
| X3 góc SB và đáy | `alp:`, bốn `ang:` | (v1.00 chưa bấm) | góc SBO; đo SO, OB | góc kín; SO = 5, OB = 4,24 hiện (phải tự tính arctan) | không chặn: độ dài vẫn hiện theo luật PO-56 |
| T1 tỉ số thể tích (mới, đáp số 1/6) | `ask:unknown` | | đo SP, SC; "Chia tỉ lệ" 1:2; giao điểm SC với (AMN); "Cắt theo mặt này"; bảng "Hình" | mọi số kín, không báo "đó là P"; điểm mới đè lên P, nhìn thấy | như B09 |
| X1 biến thể: AI khai sai loại | `dpp:O\|SBC` | "Góc hai mặt" | | **hiện 59°** (1 thao tác, 1 lần xoay) | **có**, nếu AI thật khai như vậy |

Ở cả 16 lượt brief đòi: **chưa lượt nào chạy bằng AI thật**. X1 5 lần, B06, B09, B11, B05 mỗi bài 2 lần: chỉ có một lần giả lập mỗi bài.

## C. Chưa chạy
- WebKit và khổ iPad cho X1, B09.
- Băng "Hình này do AI dựng" ở 390, 768, 1280: chưa đo. Ảnh Chromium 1280 (B09, T1) thấy băng nằm ngoài khung hình. Ca e2e của Dev có đo ba khổ, em không chạy lại.
- Mở lời giải rồi số đo hiện lại.
- B06 khoảng cách hai mặt đáy (không chạm chọn được mặt dưới), B09 "Giao điểm" AG với (MCD) (không chọn được mặt), B05 đo trên đáy.

## D. Lỗi và cách tái hiện (lượt này)
1. **B06 nửa đoạn đang giấu.** Đề B06, "Làm bài trên hình", chạm cạnh AA′ → "Trung điểm" (M) → "Đo dài" → chạm A, M. Màn hiện "AM = 6,5". BB′ cũng vậy. Ảnh `helen-h79/shots/B06-nua.png`. Gợi ý (Dev FE): đoạn nằm trên đoạn đang giấu thì cũng giấu.
2. **AI khai sai loại đại lượng hỏi.** Máy chủ tin `asked` của AI. Đề X1 mà `asked` là khoảng cách O→(SBC) thì góc ((SBC),(ABCD)) hiện 59°. Gợi ý (PO): bài tự học AI mô tả thì khoá mọi số đo tới khi mở lời giải, không phụ thuộc AI khai gì.

Ảnh (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen-h79/shots/`. Log khớp `sk-ant-`: 0 dòng.

---

# Phần v1.00 (lượt thử đầu, AI thật, giữ nguyên)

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
| v1.02 | 2027-01-01 | Thử lại 16 lượt bằng AI thật trên `3105ef08`: 16 Pass (8 Pass*), kết luận mở được | (Tester) Helen |
| v1.01 | 2026-12-31 | Thử lại sau bản vá bằng AI giả lập (AI thật trả 401); thêm hai đường còn lộ | (Tester) Helen |
| v1.00 | 2026-12-31 | Lượt thử đầu với AI thật: 12 bài + 3 bài đối chứng | (Tester) Helen |
