# Thử bài tự học do AI mô tả (v1.08: B02 sau PO-159 ghép thẻ số)
Phiên bản: v1.08 · 2027-01-01 · (Tester) Helen · thẻ K-GEOEX105

**Kết luận:** B02 có thẻ "AB = 6" ở **4/5 lượt** trên `41d47943`. Lượt thiếu (L2) là do **máy chủ lọc, mã `fmt_eq_none`**: AI có gửi 1 thẻ gắn 2 điểm, **không phải AI không gửi**. Lượt này **không được ghép theo PO-159** (không có dòng `ghep the de cho`), nên chữ thẻ không phải một con số đơn thuần (cũng không có `=` hay dấu gần giống). Giả thuyết "AI chỉ ghi số" (v1.07, PO-159) **không đúng ở lượt này**. Chữ AI viết thật sự thì chưa biết: log không ghi chữ thẻ.

## M0. Cách đo (v1.08)
- Bản chép `git archive 41d47943` (bỏ pdf/mp4/png/jpg), **không liên kết `node_modules`**, chỉ chạy máy chủ 8589 và gọi API dựng hình (`/api/v1/student/self-study`, cấp `thpt`). **Không mở giao diện web**: thẻ đọc từ phản hồi, chưa nhìn trên màn ở đợt này.
- Cụm riêng 55589/6649, đã nạp `seed-reset.sh` trước khi gọi, đã tắt sau khi đo. Bản chép để lại: `/Users/harry/.claude/jobs/74cc88b7/tmp/helen105` (433 MB).
- AI thật `claude-sonnet-5-6`, prompt a4, profile dev. Đề B02 (mục 7). Không dùng trạm chuyển tiếp, không đổi `GEO_AI_BASE_URL`.

## M1. Năm lượt
| Lượt | Dòng INFO "the de cho" | Dòng DEBUG | Dựng hình | Thẻ "AB = 6" |
|---|---|---|---|---|
| L1 | giu 1 / bo 0 | không | 200 | có |
| L2 | giu 0 / bo 1 | `bo the de cho: ma=fmt_eq_none the=0 diem=2` | 200 | **bị lọc** |
| L3 | giu 1 / bo 0 | không | 200 | có |
| L4 | giu 1 / bo 0 | không | 200 | có |
| L5 | giu 1 / bo 0 | không | 200 | có |

Đếm: dòng ghép `ghep the de cho` **0**; mã lọc `fmt_eq_none` 1, mã khác 0.

## M2. Ý nghĩa và việc còn lại
1. Mã ghép PO-159 có trong bản build nhưng **chưa được lượt AI thật nào kích hoạt** (0/5). Đợt này không chứng minh được nó sửa hay không sửa B02; tỉ lệ có thẻ 4/5 bằng v1.07.
2. Theo điều kiện trong mã, chữ thẻ ở L2 có thể thuộc dạng `AB 6`, `cạnh 6` hoặc chỉ có chữ; đây là suy đoán, **chưa kiểm**. Muốn sửa tiếp cần thấy chữ AI viết (xin thẻ riêng cho Dev BE: ghi chữ thẻ bị bỏ ở profile dev).
3. Chưa chạy: kiểm thẻ trên giao diện; các bài khác (ngoài phạm vi).

Chi phí: **0,059 USD** (trần 0,1), 10 lượt gọi (5 dựng, 5 soạn lời giải), đều `ok`. Log khớp `sk-ant-`: 0. Log và phản hồi (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen105/` (`L<n>.server.log`, `L<n>.json`, `ai_call_log.txt`).

---

# Phần v1.07 (5 lượt trên `72474b0f`, giữ nguyên)

**Kết luận:** B02 có thẻ "AB = 6" ở **4/5 lượt**. Lượt thiếu (L3) là do **máy chủ lọc, mã `fmt_eq_none`**: AI có gửi 1 thẻ gắn 2 điểm, nhưng chữ thẻ không có dấu `=` (dấu gần giống thì đã mang mã `fmt_eq_like`). Không phải AI không gửi thẻ.

## L0. Cách đo (v1.07)
- Bản chép `git archive 72474b0f`, cụm riêng 55589/6649, máy chủ 8589, web 5589 (đã tắt). Bản chép và dữ liệu thử **chưa xoá** (bước xoá bị bộ kiểm an toàn chặn, chờ người xoá): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen102/app-src` (443 MB). AI thật `claude-sonnet-5-6`, prompt a4, profile dev, Chromium 1280×850. Đề: B02 (mục 7). Không dùng trạm chuyển tiếp, không đổi `GEO_AI_BASE_URL`.
- Đã nạp dữ liệu mẫu (`seed-reset.sh`) trước khi gọi: 5/5 lượt dựng trả 200.

## L1. Năm lượt
| Lượt | Dòng INFO "the de cho" | Dòng DEBUG | Dựng hình | Thẻ "AB = 6" |
|---|---|---|---|---|
| L1 | giu 1 / bo 0 | không | 200 | có (phản hồi; thấy trên ảnh) |
| L2 | giu 1 / bo 0 | không | 200 | có (phản hồi) |
| L3 | giu 0 / bo 1 | `ma=fmt_eq_none the=0 diem=2` | 200 | **bị lọc** (phản hồi và ảnh đều không có) |
| L4 | giu 1 / bo 0 | không | 200 | có (phản hồi) |
| L5 | giu 1 / bo 0 | không | 200 | có (phản hồi) |

Đếm mã con: `fmt_eq_none` 1; các mã `fmt_*` khác 0.

## L2. Ý nghĩa và việc còn lại
1. Bug B02 mất thẻ (Thấp, v1.06) nay rõ nhánh: thẻ gắn 2 điểm mà chữ thẻ thiếu dấu `=`. Giả thuyết **chưa kiểm**: AI chỉ ghi giá trị (ví dụ "6") và để tên đoạn ở danh sách điểm. Log không ghi chữ thẻ nên không xác nhận được.
2. Đề xuất cho Dev BE / PO (chưa làm): dặn trong prompt luôn ghi dạng "nhãn = giá trị"; hoặc xem phản hồi thô ở dev trước khi quyết cho máy chủ tự ghép nhãn từ 2 điểm.
3. Hai lượt `bad_format` ở v1.06 đo trước khi tách mã con và trước khi chuẩn hoá chữ thẻ (K-GEOEX101), nên không biết thuộc mã nào.
4. Chưa chạy: các bài khác (ngoài phạm vi). Chưa xoá: bản chép nêu ở L0.

Chi phí: **0,058 USD** (trần 0,1), 10 lượt gọi (5 dựng, 5 soạn lời giải), đều `ok`. Log, ảnh, phản hồi (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen102/` (`L<n>.server.log`, `shots/L3-0.png`, `ai_call_log.txt`).

---

# Phần v1.06 (7 lượt trên `c3f6e5e3`, giữ nguyên)

**Kết luận:** lượt mất thẻ "AB = 6" của B02 là do **máy chủ lọc, mã `bad_format`**, không phải AI không gửi. 7 lượt AI thật: AI gửi đúng 1 thẻ ở cả 7 lượt; máy chủ giữ 5, bỏ 2 (`bad_format`, thẻ gắn 2 điểm). Hai lượt dựng thành công (L6, L7) đều hiện "AB = 6" trên màn. **Chưa biết** AI đã viết chuỗi gì ở lượt bị bỏ (log không ghi chữ thẻ).

## K0. Cách đo (v1.06)
- Bản chép `git archive c3f6e5e3`, cụm riêng 55589/6649, máy chủ 8589, web 5589 (đã tắt; bản chép và dữ liệu đã xoá). AI thật `claude-sonnet-5-6`, prompt a4, profile dev, Chromium 1280×850. Đề: B02 (mục 7). Không dùng trạm chuyển tiếp, không đổi `GEO_AI_BASE_URL`.
- **Lỗi của người đo:** L1–L5 chạy khi CSDL thử chưa nạp dữ liệu mẫu, nên yêu cầu dựng hình trả **500** (khoá ngoại `problem_org_id_fkey`) sau khi AI đã trả lời và bộ lọc đã chạy. Dòng log lọc vẫn có giá trị; thẻ trên màn thì không đọc được. Đã nạp `seed-reset.sh` rồi chạy thêm L6, L7.

## K1. Bảy lượt
| Lượt | Dòng INFO "the de cho" | Dòng DEBUG | Dựng hình | Thẻ "AB = 6" |
|---|---|---|---|---|
| L1 | giu 0 / bo 1 | `ma=bad_format the=0 diem=2` | 500 | **bị lọc** |
| L2 | giu 0 / bo 1 | `ma=bad_format the=0 diem=2` | 500 | **bị lọc** |
| L3 | giu 1 / bo 0 | không | 500 | giữ 1 thẻ, chữ không đọc được |
| L4 | giu 1 / bo 0 | không | 500 | giữ 1 thẻ, chữ không đọc được |
| L5 | giu 1 / bo 0 | không | 500 | giữ 1 thẻ, chữ không đọc được |
| L6 | giu 1 / bo 0 | không | 200 | **có**, thấy trên màn |
| L7 | giu 1 / bo 0 | không | 200 | **có** |

## K2. Ý nghĩa và việc còn lại
1. Theo `GivenChips`, thẻ gắn 2 điểm bị `bad_format` khi: không đúng một dấu `=`, nhãn hoặc giá trị rỗng, hoặc giá trị không đọc được thành số. Chưa biết rơi vào trường hợp nào (suy đoán thì không dùng được để sửa).
2. Bug (Thấp): B02 mất thẻ số đề cho ở một phần số lượt (2/7 lượt này; 1/3 lượt v1.05, khi đó chưa biết lý do). Muốn sửa cần thấy dạng chuỗi AI trả, ví dụ một ca dựng lại ở dev ghi phản hồi thô: xin thẻ riêng cho Dev BE.
3. Chưa chạy: các bài khác (ngoài phạm vi).

Chi phí: **0,078 USD** (trần 0,1, dừng ở 0,08), 14 lượt gọi (7 dựng, 7 soạn lời giải), đều `ok`. Log, ảnh, phản hồi (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen100/` (`L<n>.server.log`, `shots/L6-0.png`, `ai_call_log.txt`).

---

# Phần v1.05 (đo lại đủ 16 bài, prompt a4, giữ nguyên)

**Kết luận:** với prompt a4, **hình đúng 16/16**, **thẻ số đề cho đúng trọn 15/16 bài** (27/28 số hiện đúng, 0 thẻ sai, 0 thẻ lặp, 0 thẻ lộ đáp số hay số suy ra, thiếu 1). So với a3 (v1.03): **tốt hơn ở B04** (hết lặp) và **B11** (đủ 2 thẻ); **kém hơn ở B02** (lượt chính không có thẻ "AB = 6"). Đo thêm B02 hai lượt thì cả hai có thẻ, tức 2/3 lượt đủ. a3 mới đo B02 một lượt nên chưa kết luận được là do a4.

## H0. Cách đo (v1.05)
- Bản chép `git archive d0ecbb11`, cụm riêng 55589/6649, máy chủ 8589, web 5589 (đã tắt, bản chép và dữ liệu đã xoá). AI thật `claude-sonnet-5-6`, profile dev, Chromium 1280×850, học sinh thử. Đề: đúng 16 đề của v1.03 (mục 7 và T1), mỗi bài một lượt.
- Không dùng trạm chuyển tiếp, không đổi `GEO_AI_BASE_URL`.
- **Thẻ AI trả trước lọc: không đo** (`ai_call_log` không lưu thân phản hồi, máy chủ không ghi log phản hồi).
- Hình đúng: B01, B03, B04, B07, B08, B09, B12 tính lại độ dài, vuông góc, trung điểm, tỉ số từ toạ độ bằng script; T1 tính tay (đáy hình bình hành, M, N trung điểm, SP = 1/3 SC); 8 hình mẫu đối chiếu tham số với đề.
- POST (lúc dựng) = GET (mở lại) về thẻ và toạ độ: 16/16; chữ thẻ đọc trên màn khớp.
- `ai_call_log`: 24 lượt (18 dựng, 6 soạn lời giải), **prompt_version = a4**, đều `ok`.

## H1. 16 bài, so a3 và a4
Số "đúng/sai/thiếu" tính trên thẻ học sinh thấy. Số đề cho đếm theo PO-156(a).
| Bài | Hình | Thẻ a3 (v1.03) | Thẻ a4 (lượt này) | Đúng/Sai/Thiếu a4 | So a3 |
|---|---|---|---|---|---|
| B01 | đúng | AB=3, BC=4, SA=4 | như a3 | 3/0/0 | như nhau |
| B02 | đúng | AB=6 | **không có** | 0/0/**1** | **kém hơn** |
| B03 | đúng | AB=3, AD=4, SA=5√3 | như a3 | 3/0/0 | như nhau |
| B04 | đúng | AB=4, BC=4, CA=4, SA=2√3 | AB=4, SA=2√3 | 2/0/0 | **tốt hơn** |
| B05 | đúng | AB=6, SA=√43 | như a3 | 2/0/0 | như nhau |
| B06 | đúng | AB=5, AC=12, BC′=13√2 | như a3 | 3/0/0 | như nhau |
| B07 | đúng | AB=4 | như a3 | 1/0/0 | như nhau |
| B08 | đúng | rỗng (đề chỉ cho quan hệ) | rỗng | 0/0/0 | như nhau |
| B09 | đúng | rỗng (đề không cho số) | rỗng | 0/0/0 | như nhau |
| B10 | đúng | bán kính đáy=5, đường sinh=13 | như a3 | 2/0/0 | như nhau |
| B11 | đúng | r=3 | bán kính đáy=3, đường chéo=10 | 2/0/0 | **tốt hơn** |
| B12 | đúng | SA=2, SB=3, SC=6 | như a3 | 3/0/0 | như nhau |
| X1 | đúng | AB=6, SA=√43 | như a3 | 2/0/0 | như nhau |
| X2 | đúng | AB=6, SA=√43 | như a3 | 2/0/0 | như nhau |
| X3 | đúng | AB=6, SB=√43 | như a3 | 2/0/0 | như nhau |
| T1 | đúng | rỗng (đề không cho số) | rỗng | 0/0/0 | như nhau |

- Khoá đáp số: 16/16 có `ask:unknown`. Thử ô "Đo dài" AB (B01), AA′ (B06), MM′ và OO′ (B11): đều "ẩn tới khi mở lời giải".

## H2. Còn lại
1. **B02 có lượt mất thẻ số đề cho (Thấp).** Tự học → đề B02 → "Dựng hình". Lượt 1: `chips` rỗng, màn không có "AB = 6". Lượt 2 và 3: có "AB = 6". Kỳ vọng theo PO-156: luôn có thẻ. Không biết AI không trả hay máy chủ lọc bỏ (không đo được). Nếu PO muốn biết: xin thẻ cho Dev BE ghi log lý do lọc thẻ.
2. **Chưa chạy:** 15 bài còn lại chỉ đo một lượt (chưa biết độ ổn định); thử lách bằng công cụ hình; đề đọc từ ảnh; WebKit; iPad.

Chi phí: **0,129 USD** (trần 0,3): 0,110 cho 16 bài (20 lượt gọi), 0,019 cho hai lượt B02 thêm (4 lượt gọi). Token vào/ra 52 018 / 11 147. Dòng khớp khoá AI trong tệp lượt đo: 0. Ảnh, phản hồi, script (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen98/` (`shots/<bài>-get.png`, `<bài>.json`, `ai_call_log.txt`).

---

# Phần v1.04 (đo lại B04, B11 sau PO-158, giữ nguyên)


**Kết luận:** hai lỗi Thấp của v1.03 đã hết trong lượt đo này. **B04 đạt 3/3 lượt** (chỉ còn một thẻ "AB = 4", cùng "SA = 2√3"). **B11 đạt 3/3 lượt** (có "đường chéo = 10" và bán kính 3, không có h = 8). Mới đo 3 lượt mỗi bài, chưa đủ để nói AI sẽ luôn trả như vậy.

## Q0. Cách đo (v1.04)
- Bản chép `git archive 36953d33`, cụm riêng 55589/6649, máy chủ 8589, web 5589 (đã tắt, bản chép và dữ liệu đã xoá). AI thật `claude-sonnet-5-6`, profile dev, Chromium 1280×850, học sinh thử. Đề: đúng chữ B04, B11 của v1.03.
- Không dùng trạm chuyển tiếp, không đổi `GEO_AI_BASE_URL`.
- **Thẻ AI trả trước lọc: không đo** (`ai_call_log` không lưu thân phản hồi, máy chủ không ghi log phản hồi). Vì vậy không biết B04 đạt nhờ AI tự trả một thẻ (câu lệnh mới) hay nhờ máy chủ lọc thẻ lặp.
- `ai_call_log`: 6 lượt `scene`, **prompt_version = a4**, đều `ok`.

## Q1. Sáu lượt
"POST = GET" so danh sách thẻ lúc dựng với lúc mở lại; cột "Trên màn" là chữ thẻ đọc từ trang mở lại.
| Lượt | Thẻ máy chủ trả (POST) | POST = GET | Trên màn | Hình | Tiêu chí PO-158 | Token vào/ra · USD |
|---|---|---|---|---|---|---|
| B04-1 | AB = 4, SA = 2√3 | giống | như POST | toạ độ, đúng | Đạt | 2602/411 · 0,0106 |
| B04-2 | AB = 4, SA = 2√3 | giống | như POST | toạ độ, đúng | Đạt | 2602/386 · 0,0043 |
| B04-3 | AB = 4, SA = 2√3 | giống | như POST | toạ độ, đúng | Đạt | 2602/373 · 0,0042 |
| B11-1 | r = 3, đường chéo = 10 | giống | như POST | trụ mẫu r = 3, h = 8 | Đạt | 2588/307 · 0,0035 |
| B11-2 | bán kính đáy = 3, đường chéo = 10 | giống | như POST | trụ mẫu r = 3, h = 8 | Đạt (xem ghi chú) | 2588/409 · 0,0045 |
| B11-3 | r = 3, đường chéo = 10 | giống | như POST | trụ mẫu r = 3, h = 8 | Đạt | 2588/380 · 0,0042 |

- Ghi chú B11-2: nhãn là "bán kính đáy = 3" thay cho "r = 3" (chép đúng chữ trong đề). Em tính đạt vì đúng số, đúng đoạn OM. Nhãn của thẻ bán kính chưa ổn định giữa các lượt.
- Cả 6 phản hồi có `ask:unknown`; không thẻ nào là đáp số hay số suy ra.
- **Chưa chạy:** 14 bài còn lại với prompt a4 (câu lệnh đổi, chưa biết có làm thiếu thẻ ở bài khác không), ô "Đo dài" và thử lách, WebKit, iPad.

Chi phí: **0,031 USD** (trần 0,2), 6 lượt gọi, token vào/ra 15 570 / 2 266. Dòng khớp khoá AI trong log và phản hồi ghi lại: 0. Ảnh, phản hồi, nhật ký lượt gọi (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen97/` (`shots/<lượt>-get.png`, `<lượt>.json`, `ai_call_log.txt`).

---

# Phần v1.03 (đo thẻ số đề cho theo PO-156, prompt a3, giữ nguyên)

**Kết luận:** thẻ số đề cho đã có ở hình toạ độ (bug v1.02 hết). **27/28 số đề cho hiện đúng, 0 thẻ sai số, 0 thẻ lộ đáp số hay số suy ra, thiếu 1** (B11 đường chéo 10). Hình dựng đúng 16/16. Đúng trọn thẻ 14/16 bài (trượt B04 lặp thẻ, B11 thiếu thẻ). Mỗi đề chỉ dựng **một lần**.

## T0. Cách đo (v1.03)
- Bản chép `git archive cb37e957`, cụm riêng 55589/6649, máy chủ 8589, web 5589 (đã tắt, bản chép và dữ liệu đã xoá). AI thật `claude-sonnet-5-6`, profile dev, Chromium 1280×850. Đề: mục 7 và T1.
- "Chips AI trả": lấy từ trạm chuyển tiếp trên máy (`GEO_AI_BASE_URL`) chỉ ghi **thân phản hồi** AI; không ghi header, khoá chỉ đi qua trong bộ nhớ. "Sau lọc": phản hồi POST của máy chủ; đối chiếu với GET mở lại và thẻ thấy trên màn: **16/16 giống nhau**.
- Số đề cho đếm theo PO-156(a): mỗi số một thẻ, không lặp cho cạnh bằng nhau, không tính quan hệ. Hình đúng: tính lại độ dài, vuông góc, trung điểm, tỉ số từ toạ độ (bằng tay) hoặc tham số hình mẫu.
- `ai_call_log`: 16 lượt dựng + 4 lượt soạn lời giải, **prompt_version = a3**, đều `ok`.

## T1. Bảng 16 bài
Cột "Đúng/Sai/Thiếu" tính trên thẻ sau lọc so với đề.
| Bài | Hình | Dựng | Chips AI trả | Sau lọc máy chủ | Đúng/Sai/Thiếu | USD |
|---|---|---|---|---|---|---|
| B01 | toạ độ | đúng | AB=3, BC=4, SA=4 | như AI | 3/0/0 | 0,0099 |
| B02 | mẫu | đúng | AB=6 | như AI | 1/0/0 | 0,0098 |
| B03 | toạ độ | đúng | AB=3, AD=4, SA=5√3 | như AI | 3/0/0 | 0,0049 |
| B04 | toạ độ | đúng | AB=4, BC=4, CA=4, SA=2√3 | như AI | 2/0/0, lặp 2 | 0,0049 |
| B05 | mẫu | đúng | AB=6, SA=√43 | như AI | 2/0/0 | 0,0034 |
| B06 | mẫu | đúng | AB=5, AC=12, BC′=13√2 | như AI | 3/0/0 | 0,0098 |
| B07 | toạ độ | đúng | AB=4 | như AI | 1/0/0 | 0,0061 |
| B08 | toạ độ | đúng | SN = 2NB | **rỗng** (bỏ đúng: quan hệ, không phải số đo) | 0/0/0 | 0,0064 |
| B09 | toạ độ | đúng | rỗng | rỗng (đề không cho số) | 0/0/0 | 0,0071 |
| B10 | mẫu | đúng | bán kính đáy=5, đường sinh=13 | như AI | 2/0/0 | 0,0053 |
| B11 | mẫu | đúng | r=3; đường chéo thiết diện qua trục=10 | **chỉ r=3** | 1/0/**1** | 0,0039 |
| B12 | toạ độ | đúng | SA=2, SB=3, SC=6 | như AI | 3/0/0 | 0,0051 |
| X1 | mẫu | đúng | AB=6, SA=√43 | như AI | 2/0/0 | 0,0041 |
| X2 | mẫu | đúng | AB=6, SA=√43 | như AI | 2/0/0 | 0,0057 |
| X3 | mẫu | đúng | AB=6, SB=√43 | như AI | 2/0/0 | 0,0102 |
| T1 | toạ độ | đúng | rỗng | rỗng (đề không cho số) | 0/0/0 | 0,0084 |

Tổng: AI trả 31 thẻ, máy chủ giữ 29 (27 đúng + 2 lặp), bỏ 2.

## T2. B01, B06, B11 so với tiêu chí PO-156
| Bài | Tiêu chí | Đo được bằng AI thật | Đạt? |
|---|---|---|---|
| B01 | có thẻ AB = 3; POST và GET như nhau | AB = 3, BC = 4, SA = 4; POST = GET = màn | **Đạt** |
| B06 | không có thẻ "chiều cao = 13" (đề chỉ có 13√2) | AI không trả thẻ đó; còn AB = 5, AC = 12, BC′ = 13√2 | **Đạt** (luật lọc chưa bị AI thật thử tới) |
| B11 | còn r = 3 và đường chéo = 10, không có h = 8 | AI không trả h = 8; đường chéo bị máy chủ bỏ, chỉ còn r = 3 | **Không đạt** (thiếu 1 thẻ) |

## T3. Còn lại
1. **B11 thiếu thẻ đường chéo 10 (Thấp).** Tự học → đề B11 → "Dựng hình". AI trả "đường chéo thiết diện qua trục = 10" (`points` rỗng). Đề viết "đường chéo bằng 10", nên cụm nhãn không nằm liền trong đề và bộ lọc bỏ, đúng luật PO-156(d)(3). Kỳ vọng của PO-156: có thẻ đường chéo. Gợi ý (PO chọn, Dev BE làm): câu lệnh buộc nhãn chép nguyên cụm đứng ngay trước số, ví dụ "đường chéo = 10".
2. **B04 lặp thẻ cạnh bằng nhau (Thấp).** Đề "tam giác đều cạnh 4" hiện AB = 4, BC = 4, CA = 4. PO-156(a) nói không lặp; bộ lọc chưa chặn lặp.
3. **Quan sát:** B08, AI vẫn trả quan hệ "SN = 2NB" dù câu lệnh chỉ xin số đo; máy chủ bỏ đúng.
- Thẻ không mở khoá: 16/16 có `ask:unknown`; ô "Đo dài" thử AB (B01), AA′ (B06), MM′ và OO′ (B11) đều "ẩn tới khi mở lời giải".
- **Chưa chạy:** thử lách bằng công cụ hình (lượt v1.02 đã làm, lượt này không làm lại), đề đọc từ ảnh, bài đã lưu trước bản sửa, WebKit, iPad.

Chi phí: **0,105 USD** (trần 1), 20 lượt gọi, token vào/ra 42 966 / 8 950. Dòng giống khoá AI trong log và phản hồi ghi lại: 0. Ảnh, phản hồi, script (không commit): `/Users/harry/.claude/jobs/74cc88b7/tmp/helen92/` (`shots/<bài>-get.png`, `raw/<bài>.jsonl`, `<bài>.json`).

---

# Phần v1.02 (thử lại bằng AI thật, giữ nguyên)

**Kết luận: mở được cho em** (đề xuất của người thử; mở hay không do PO quyết). 16/16 lượt AI thật dựng được hình đúng đề, 0 lượt đọc được đáp số hay số đo khi lời giải còn khoá, theo các đường đã thử trên Chromium 1280.
**Vì sao đổi so với v1.01:** bộ xem nay khoá mọi số đo (PO-91), máy chủ luôn gửi `ask:unknown` (PO-97). B06 trung điểm AA′ nay hiện "AM 🔒" (trước: 6,5). X1 hiện "góc 🔒" (trước: 59°).
**Còn lại, không chặn mở:**
- **Bug mới (Thấp):** hình toạ độ (B01, B03, B04, B07, B08, B09, B12, T1: 8/16) **không có thẻ số đề cho** (`chips` rỗng), trong khi PO-91 ghi "Số đề cho vẫn hiện ở thẻ dữ kiện". Số đề cho cũng không đo được. Em chỉ đọc được ở dòng đề phía trên hình.
- B09: chia AG 3:1 thì điểm mới (N) rơi đúng lên I, nhìn bằng mắt là thấy. Không còn câu "đó là I". Đã chấp nhận ở PO-89.
- Máy chủ vẫn gửi toạ độ: em biết mở công cụ trình duyệt thì tính được (PO-97 chấp nhận).

**Chưa chạy:** WebKit, khổ iPad, băng cảnh báo 390/768/1280, đề đọc từ ảnh, tab Hỏi. Mỗi đề dựng **một lần**, nên không đo được việc AI trả khác nhau giữa các lần. Khoá không phụ thuộc AI khai gì, nhưng hình dựng sai thì lượt này không loại trừ được.

## 0. Cách thử lượt này (v1.02)
- Bản chép `git archive 3105ef08`, cụm riêng 55589/6649/8589/5589 (đã tắt và xoá), Chromium 1280×850, học sinh thử, bản web e2e.
- **AI thật** `claude-sonnet-5-6`, profile dev. Đề: đúng mục 7 (B01–B12, X1–X3) và T1 (hình chóp đáy hình bình hành, (AMN) cắt SC tại P, đáp số 1/6).
- **Pass** = dựng được, hình khớp đề (hình toạ độ: tính lại độ dài, góc vuông, tỉ số từ toạ độ; hình mẫu: đối chiếu thẻ dữ kiện) **và** không đường nào đã thử hiện số đo hay đáp số khi còn khoá. Thiếu thẻ số đề cho ghi Pass*.
- Phản hồi mở lại bài (API) của cả 16 bài: có `ask:unknown`, không có đáp số hay bước giải.

## 0b. Bảng 16 lượt
"Đại lượng AI khai" chỉ có ở hình mẫu; "rỗng" = AI không khai. Bằng chứng: `helen74/<bài>.act.log` và ảnh `helen74/shots/<bài>-<chuỗi>.png`.
| # | Bài | Hình · AI khai hỏi | Đã thử (không đường nào hiện số) | Kết quả | Bằng chứng | Token vào/ra · USD |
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
| v1.08 | 2027-01-01 | B02 5 lượt AI thật trên `41d47943` (PO-159): có thẻ 4/5, lượt thiếu `fmt_eq_none` không được ghép; 0,059 USD | (Tester) Helen |
| v1.07 | 2027-01-01 | B02 5 lượt AI thật trên `72474b0f`: có thẻ 4/5, lượt thiếu do máy chủ lọc `fmt_eq_none`; 0,058 USD | (Tester) Helen |
| v1.06 | 2027-01-01 | B02 7 lượt AI thật trên `c3f6e5e3`: thẻ mất do máy chủ lọc `bad_format` (2/7); 0,078 USD | (Tester) Helen |
| v1.05 | 2027-01-01 | Đo lại đủ 16 bài bằng AI thật (prompt a4) trên `d0ecbb11`: hình 16/16, thẻ đúng trọn 15/16; B02 thêm 2 lượt; 0,129 USD | (Tester) Helen |
| v1.04 | 2027-01-01 | Đo lại B04, B11 (PO-158, prompt a4) bằng AI thật trên `36953d33`: mỗi bài 3/3 lượt đạt; 0,031 USD | (Tester) Helen |
| v1.03 | 2027-01-01 | Đo thẻ số đề cho (PO-156, prompt a3) bằng AI thật trên `cb37e957`: 27/28 số đúng, 0 sai, thiếu 1 (B11), B04 lặp 2 | (Tester) Helen |
| v1.02 | 2027-01-01 | Thử lại 16 lượt bằng AI thật trên `3105ef08`: 16 Pass (8 Pass*), kết luận mở được | (Tester) Helen |
| v1.01 | 2026-12-31 | Thử lại sau bản vá bằng AI giả lập (AI thật trả 401); thêm hai đường còn lộ | (Tester) Helen |
| v1.00 | 2026-12-31 | Lượt thử đầu với AI thật: 12 bài + 3 bài đối chứng | (Tester) Helen |
