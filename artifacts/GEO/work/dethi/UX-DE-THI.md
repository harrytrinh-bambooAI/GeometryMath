# Khung màn đề thi bản 1
Phiên bản: v1.04 · 2026-12-31 · (Designer) Heather, (PO) Mia · thẻ K-GEOEX11, K-GEOEX22, K-GEOEX24
Nguồn: `M1-STORY.md` v1.05, `KE-HOACH.md` v1.04 mục 5, 7, 8, `UOC-LUONG-M1.md` mục 3, mã `app/web/src` (đọc 31/12/2026). Bản mẫu bấm được: `mock/index.html` (chọn màn và trạng thái ở thanh đen; đường dẫn `#s=<màn>&st=<trạng thái>&clean=1`). Khi mock và tệp này lệch nhau, tệp này thắng. Gồm T2a (mục 2, 3), T2b (mục 4), T3 (mục 5, 6), T1 chọn câu và duyệt đề (mục 7, mock `mock/t1.html`; nguồn thêm: `M1-STORY.md` v1.06, màn `features/s5e2`).

## 1. Dùng chung cho mọi màn
**Đường dẫn và điều hướng.** Em: `/hs/bai-kiem-tra` (danh sách), `/hs/bai-kiem-tra/:id` (một màn, đổi theo trạng thái máy chủ trả). Menu em: "Bài cần làm", biểu tượng `check`, nhãn Thử nghiệm, chỉ hiện khi công tắc `quiz` bật. Mã nên nằm ở `features/dethi/`; `data-testid` bắt đầu `dt-`.

**Cờ.** `shared/flags/flags.ts`: `allows` đang đòi bật chấm ảnh cho mọi tính năng, phải thêm `need: 'quiz'` độc lập (F04-SC2). Tắt: ẩn menu, mở thẳng thì `FeatureGate` hiện "Tính năng chưa bật" (F04-FC1).

**Dùng lại**
| Thứ | Đường dẫn | Dùng ở đâu |
|---|---|---|
| Công thức | `shared/math/MathText.tsx` | đề, phương án, ý |
| Lỗi + Thử lại | `shared/ui/ErrorNotice.tsx` | mọi lỗi tải |
| Giờ Việt Nam | `shared/time/vnTime.ts` | mọi mốc giờ |
| Cổng cờ | `shared/flags/useFeatures.tsx` | route |
| `.card .btn .btn.ghost .chip .empty .alert` | `styles/base.css` | mọi màn |
| Token | `styles/tokens.css` | không đặt mã màu rời (mock chép theme C để mở được một mình) |
| Cách giữ nháp, khoá lũy đẳng, gửi lại mỗi 1,5–3 giây | `features/s5e4/submit/draft.ts`, `SubmitPage.tsx` | màn làm bài |
| Ẩn thanh điều hướng `.shell:has(…) > .rail` | `shared/viewer/h3d.css` | màn đang làm |

**Công thức dài (bắt buộc).** `math.css` đặt `.katex { white-space: nowrap }`, nên ở 390 công thức dài sẽ đẩy rộng trang. Trong màn đề thêm:
`.dt-text { min-width: 0; overflow-wrap: anywhere } .dt-text .math { display: inline-block; max-width: 100%; overflow-x: auto; overflow-y: hidden; vertical-align: middle }`
và mọi cột lưới dùng `minmax(0, 1fr)`. Mock dùng MathML thay KaTeX để không tải gì từ mạng.

**Ô chạm** ≥ 44 × 44 px (`--touch`), kể cả với chuột. **Màu không đứng một mình**: trạng thái luôn có chữ hoặc dấu.

## 2. Danh sách bài của em (`list`)
Phủ: B01-SC1, B02-SC5, B02-SC3 (đường vào), F04-SC1.

**Bố cục.** Một cột thẻ, rộng tối đa 1000 px.
- 390: thẻ xếp dọc (tên + nhãn, dòng lớp và hạn, dòng phụ, nút rộng hết thẻ); thanh điều hướng ở đáy.
- 768 / 1280: thẻ hai cột (chữ trái, nút phải); thanh dọc bên trái như app.

**Thứ tự.** Đang làm, chưa làm (hạn gần trước), chưa mở, đã nộp, đã công bố, không làm (mới trước).

| Trạng thái bài | Nhãn | Dòng phụ | Nút |
|---|---|---|---|
| Chưa mở | Chưa mở | MSG-DT-04 | Xem |
| Đã mở, chưa bắt đầu | Chưa làm | hạn, số phút, số câu | Mở bài |
| Đang làm | Đang làm (`chip` màu chính) | "Còn {n} phút." | Làm tiếp |
| Đã nộp, chờ công bố | Đã nộp (xanh) | MSG-DT-08 | Xem |
| Đã công bố | Đã công bố (xanh) | không ghi điểm ở danh sách | Xem kết quả |
| Quá hạn, không làm | Không làm (vàng) | MSG-DT-10 | Xem |

| Dữ liệu | Màn hiện |
|---|---|
| Đang tải | 3 khung xám, `role="status"` "Đang tải danh sách bài" |
| Lỗi | `ErrorNotice` + Thử lại |
| Trống | "Em chưa có bài nào được giao." |
| Tên dài (120 ký tự) | xuống dòng, không cắt |

**Bàn phím, trình đọc màn hình.** Danh sách là `ul/li`, tên bài là `h2`. Tên nút cho máy đọc kèm tên bài, ví dụ `aria-label="Làm tiếp: Kiểm tra 15 phút: Khối đa diện"`.

## 3. Màn làm bài (`take`)
Phủ: B02-SC1…SC7, FC1; B03-SC1…SC5, FC1, FC2; B04-SC2 (chữ chờ công bố), B04 (MSG-DT-13 ở màn khác); D01 (nhập ba loại câu).

### 3.1 Trước khi làm, sau khi làm (một thẻ ở giữa, rộng ≤ 520 px, giống nhau ở ba cỡ)
| Trạng thái | Nội dung | Nút | Tiêu chí |
|---|---|---|---|
| Chưa tới giờ | lớp, giờ mở, hạn; MSG-DT-04. Không có số phút, số câu | ‹ Bài cần làm | B01-SC1 |
| Chưa bắt đầu | lớp, giờ mở, hạn, thời gian làm, số câu; dòng giải thích | Bắt đầu | B02-SC1 |
| Sát hạn (hạn còn ít hơn số phút) | thêm "Hạn nộp là 09:00 nên em chỉ còn khoảng 5 phút." | Bắt đầu | B03-SC2 |
| Đang tải / lỗi | khung xám / `ErrorNotice` | Thử lại | |
| Đã nộp | MSG-DT-08, giờ nộp, MSG-DT-09 | Về Bài cần làm | B02-SC3, B04-SC2 |
| Đã nộp, đã rút công bố (bản 2) | MSG-DT-19 | | E02-SC3 |
| Hết giờ | MSG-DT-07, giờ công bố | | B03-SC4 |
| Hết giờ, còn câu chưa gửi | MSG-DT-07 + MSG-DT-06 + "Còn {n} câu chưa gửi được. Có mạng trước {hạn riêng + 120 giây} thì câu đó vẫn được tính." Quá mốc: "{n} câu chọn lúc mất mạng không kịp gửi. Bài tính theo bản máy chủ đã nhận." | Thử gửi lại | B03-SC5, FC1 |
| Đã công bố | "Điểm và lời giải đã có." | Xem kết quả | E02 |
| Quá hạn, không làm | MSG-DT-10, giờ xem được đề | | B02 |

### 3.2 Đang làm
Ẩn thanh điều hướng và đầu trang của app. Một câu một màn.

```
390                                  1280
┌──────────────────────────────┐     ┌───────────────────────────────┬──────────┐
│‹ Tên bài…        [Còn 7 phút]│     │‹ Tên bài · Đã lưu       [Còn 7 phút]     │
│  Đã lưu · 4 câu chưa làm     │     ├───────────────────────────────┼──────────┤
│ (dải báo: mất mạng, sắp hết) │     │        Câu 1 (≤ 720 px)       │ 5 câu    │
│[1✓][2][3½][4][5]  cuộn ngang │     │        đề, phương án          │ [1][2]…  │
│ Câu 1 · loại · điểm          │     │                               │ chú giải │
│ đề, phương án (cuộn dọc)     │     │                               │ Nộp bài  │
│[‹ Câu trước][Nộp bài][Sau ›] │     │     [‹ Câu trước] [Câu sau ›] │          │
└──────────────────────────────┘     └───────────────────────────────┴──────────┘
```
768 giống 390, lề rộng hơn, ba nút đáy gom giữa. Từ 1024 px: bỏ dải số, thêm cột phải 300 px (lưới số 5 cột, Nộp bài).
390×664: thanh trên 56 px, dải số 56 px, thanh đáy 60 px; vùng đề còn khoảng 490 px và cuộn được.

**Vì sao một câu một màn:** ĐS có 4 ý và 8 nút, cuộn cả đề trên điện thoại dễ bấm nhầm câu và khó biết câu nào sót. Đánh đổi: muốn xem lại nhiều câu phải bấm số.

### 3.3 Component mới
| Tên | Vai, tên đọc được (selector) | `data-testid` | Hành vi |
|---|---|---|---|
| `QuizTopBar` | nút "Thoát về Bài cần làm"; `timer` "Thời gian còn lại" | `dt-exit`, `dt-clock`, `dt-save` | Thoát không cần hỏi vì đã lưu; đồng hồ vẫn chạy |
| `QuestionNav` | `navigation` "Chọn câu"; nút "Câu 3, chưa đủ ý / đã làm / chưa làm", câu đang xem `aria-current="step"` | `dt-q-{n}` | ✓ đã làm, ½ viền đứt = ĐS thiếu ý (vẫn tính chưa làm), viền đậm = đang xem; câu đang xem tự cuộn vào dải |
| `ChoiceQuestion` | `radiogroup` "Phương án câu {n}", 4 `radio` | `dt-opt-{A..D}` | Thẻ cả dòng, cao ≥ 52 px; không chọn sẵn; "Bỏ chọn" để trống lại; phím mũi tên đổi trong nhóm; không đảo A–D |
| `TrueFalseQuestion` | mỗi ý một `radiogroup` gắn `aria-labelledby` vào chữ của ý; `radio` "Đúng", "Sai" | `dt-tf-{a..d}-{dung,sai}` | Dưới 768: hai nút dưới chữ, chia đôi; từ 768: bên phải, 200 px |
| `ShortAnswerQuestion` | ô "Đáp số câu {n}"; `group` "Phím ký hiệu": "căn bậc hai", "pi", "chữ a", "phân số", "dấu trừ", "dấu phẩy" | `dt-ans`, `dt-key-{sqrt,pi,a,slash,minus,comma}` | `inputmode="decimal"`, `maxlength=40`, tắt tự sửa chữ. Phím chèn `√ π a / - ,` tại con trỏ, giữ tiêu điểm trong ô (`preventDefault` ở `pointerdown`). Yêu cầu làm tròn ghi ngay trên ô |
| `SubmitDialog` | `dialog` (tên = câu hỏi); "Huỷ", "Nộp bài" | `dt-submit`, `dt-confirm`, `dt-cancel` | Dùng `<dialog>`, tiêu điểm vào "Huỷ", Esc = Huỷ, đóng thì về nút đã bấm |

Bàn phím điện thoại mở: thanh đáy không dính, ô và hàng phím `scrollIntoView` để cả hai nằm trên bàn phím. Hàng phím đặt ngay dưới ô, không ghim đáy màn.

### 3.4 Trạng thái × dữ liệu khi đang làm
| Trạng thái | Dòng trên cùng | Dải báo | Được làm gì | Tiêu chí |
|---|---|---|---|---|
| Bình thường | Đã lưu · {n} câu chưa làm | không | tất cả; tự lưu ≤ 3 giây | B03-SC1 |
| Đang lưu | Đang lưu… | không | tất cả | |
| Mất mạng | Chưa gửi được | MSG-DT-06 (vàng, `role="alert"`, đọc một lần) | làm tiếp; đáp án vào IndexedDB | B03-SC3 |
| Có mạng lại | Đã lưu | "Đã có mạng. Đã gửi lại {n} câu." tự tắt sau 4 giây | | B03-SC3 |
| Máy chủ lỗi khi lưu | Chưa lưu được | "Chưa lưu được. Bài vẫn ở trên máy này, đang thử lại." | làm tiếp, tự thử lại | |
| Công tắc bị tắt giữa chừng (404) | Chưa gửi được | như trên | giữ bản đang gõ, bật lại thì gửi | F04 |
| Sắp hết giờ (≤ 5 phút) | đồng hồ nền vàng, `mm:ss` | ≤ 1 phút: "Sắp hết giờ. Hết giờ máy tự nộp bài." | tất cả | B03 |
| Hết giờ | chuyển thẻ 3.1 "Hết giờ" | | khoá nhập ngay, đóng hộp hỏi nộp, không còn nút "Nộp bài"; máy tự gửi phần còn giữ (PO-96) | B03-SC4, FC1 |
| Máy khác đã nộp (409) | chuyển thẻ "Đã nộp" | MSG-DT-09 | | B02-FC1 |
| Máy khác đang làm | tải lại đáp án khi quay lại cửa sổ; bản lưu sau thắng | | | B02-SC4 |
| Đóng app, mở lại | còn đúng phút, đáp án còn | | | B03-SC1, SC2 |

**Đồng hồ không gây hoảng.** Trên 5 phút chỉ ghi "Còn {n} phút" (làm tròn lên), nền xám. Từ 5 phút: `mm:ss`, nền vàng. Không đỏ, không nhấp nháy, không tiếng, không hộp bật lên. Trình đọc màn hình chỉ được báo ở mốc 5 phút và 1 phút (`aria-live="polite"`); `timer` để `aria-live="off"`. Tính theo giờ máy chủ + `performance.now()`, không theo giờ máy em (B03-FC2).

### 3.5 Nộp bài
- Còn câu chưa làm: MSG-DT-05 "Em còn {n} câu chưa làm. Nộp bài?". Đủ câu: "Em đã làm đủ {m} câu. Nộp bài?". Dưới cả hai: "Nộp rồi không sửa được." (B02-SC2)
- Lệnh nộp mang **toàn bộ đáp án** (B02-SC6). Đang gửi: nút ghi "Đang nộp…", khoá bấm lại. Máy chủ trả "đã nộp" lần hai vẫn là thành công (B02-SC7).
- Mất mạng khi nộp: **không** ghi "Đã nộp". Dải MSG-DT-06 thêm "**Bài chưa nộp.** Máy đang chờ mạng để nộp.", tự gửi lại; em vẫn sửa được, lần gửi lại lấy đáp án mới nhất. Quá hạn riêng: chuyển "Hết giờ, còn câu chưa gửi".
- Chuyển câu: tiêu điểm vào tiêu đề "Câu {n}" (`tabindex="-1"`). Không có phím tắt một chữ (dễ đụng ô nhập).

### 3.6 Chữ khoá ở phần khác của app (B04)
Mọi màn nhận 409 + MSG-DT-13 hiện đúng chữ đó trong `ErrorNotice` kiểu vàng, kèm nút "Quay lại bài kiểm tra"; **không** giữ nội dung cũ trên màn. Riêng gọi nền (thông báo, cài đặt) thì im, không hiện lỗi đỏ. Mock: `take` → "Màn khác bị khoá". Câu không có lời giải (MSG-DT-20) thuộc màn kết quả (T3).

**Đăng xuất / máy dùng chung:** nháp khoá theo tài khoản + bài, tính vào câu hỏi `LOGOUT_ASK` và bị xoá khi đăng xuất, như `countDrafts` / `clearAllDrafts` trong `AreaLayout.tsx`.

## 4. Thầy cô giao bài (`assign`, T2b)
Phủ: B01-SC1, SC4, SC5, FC1; F04-SC2, FC1. Đường dẫn `/gv/bai-co-cham` (đang có).

**Sửa bắt buộc ở route.** `features/s5e4/index.tsx` đang bọc cả trang và mục menu bằng cờ `grading`. F04-SC2 đòi giao được khi `quiz` bật, `grading` tắt: trang hiện khi **một trong hai** cờ bật. Cả hai bật: `tablist` "Loại bài" gồm "Trắc nghiệm", "Bài viết tay" (phần sau là `GradedPage.tsx` giữ nguyên). Một cờ bật: chỉ phần đó, không có tab.

**Bố cục.** Thẻ form, dưới là "Đề đã giao" (cùng kiểu thẻ với mục 2). 390: form một cột. 768 và 1280: hai cột, trang rộng tối đa 960 px như `.s5e4-page`. Không dùng bảng cho danh sách đã giao (khỏi cuộn ngang ở 390).

**Ô nhập** (dùng `label` + `input`/`select` như `.s5e4-field`; tên đọc được = nhãn)
| Ô | `data-testid` | Mặc định và luật | Lỗi tại ô (`aria-invalid`, `aria-describedby`) |
|---|---|---|---|
| Đề đã duyệt | `dt-set` | chỉ đề đã duyệt; dòng phụ "{n} câu · tổng 10 điểm" | gọi API với đề nháp: MSG-DT-03 |
| Lớp | `dt-class` | lớp của mình, không có lớp lưu trữ | |
| Giờ mở | `dt-open` | `datetime-local`, giờ Việt Nam | "Giờ mở phải trước hạn nộp." |
| Hạn nộp | `dt-due` | như trên | "Hạn nộp phải sau bây giờ." |
| Thời gian làm (phút) | `dt-minutes` | điền theo đề, sửa được, 1–300 (PO-92) | "Nhập số phút từ 1 đến 300." |

Không có ô giờ công bố (bản 1): dòng chỉ đọc "Điểm và lời giải công bố lúc {hạn + 2 phút} (hạn nộp + 2 phút)", đổi theo ô hạn (B01-SC4). Dưới đó ghi: giao rồi chưa sửa được; giới hạn đăng nhập bằng tên (B02).
Nút "Giao bài" (`dt-assign`) khoá khi thiếu ô hoặc đang gửi.

| Trạng thái × dữ liệu | Màn hiện |
|---|---|
| Đang tải / lỗi | khung xám / `ErrorNotice` + Thử lại; lỗi lúc giao thì giữ nguyên chữ đã nhập |
| Chưa có đề duyệt | "Chưa có đề nào đã duyệt." + "Sang Ra đề" |
| Chưa có lớp | "Thầy cô chưa có lớp nào. Tạo lớp ở mục Lớp học để bắt đầu." (chữ của `ResultsPage`) |
| Chưa giao bài nào | "Thầy cô chưa giao đề nào." |
| Đề đang giao lớp khác | `dialog` MSG-DT-16, nút "Huỷ" (tiêu điểm) và "Vẫn giao" (`dt-assign-anyway`) (B01-SC5) |
| Giao xong | `role="status"` "Đã giao cho lớp {lớp}…"; bài lên đầu danh sách |

Thẻ bài đã giao: tên đề, lớp, mở, hạn, công bố, "{n} đã nộp · {m} đang làm · {k} học sinh", nhãn Chưa mở / Đang mở / Đã công bố, nút "Xem kết quả" (tên đọc được kèm đề và lớp).

## 5. Kết quả của thầy cô (`tresult`, T3)
Phủ: E01-SC1, SC3, FC1; D02-SC10, FC1, FC3, FC4 (phần màn). Đường dẫn `/gv/bai-co-cham/de/:id`.

**Bố cục.** Đầu trang: tên, lớp, hạn, công bố; 3 số đếm; nút "Làm mới" như `ResultsPage.tsx`. Rồi khối "Chờ thầy cô ({n})" (chỉ khi có), rồi bảng điểm, chú giải.
- 390: mỗi em một thẻ (tên, tổng, trạng thái, hàng ô câu đánh số, tự xuống dòng).
- 768 / 1280: bảng em × câu, cột "Học sinh" dính trái; nhiều câu thì **chỉ khung bảng** cuộn ngang (`role="region"` "Bảng điểm", `tabindex="0"`), trang không cuộn ngang.
- Thứ tự theo danh sách lớp. Không sắp theo điểm, không hạng (PO-04). Tỉ lệ đúng từng câu (E01-SC2) và nút rút công bố là bản 2.

**Trạng thái em:** Chưa bắt đầu · Đang làm · Đã nộp · Đã nộp (hết giờ) · Đã nộp · nộp muộn · Không làm. Chưa nộp thì cột Tổng là "—", không ghi 0 (E01-SC1).

**Ô câu** (`dt-cell-{em}-{câu}`, tên đọc được "Câu {n}: …"): ✓ đúng · ✗ sai · ◐ kèm điểm (ĐS một phần) · ? chờ thầy cô · — chưa làm · "·" chưa nộp. Chỉ ô **trả lời ngắn sai hoặc chờ** (và ô thầy đã chấm, để đổi lại) là nút, 44 × 44.

**Hộp chấm** (`dialog` "{em} · câu {n}"): đề, chữ em gõ, đáp án, máy kết luận, điểm câu; "Đúng" (`dt-grade-ok`), "Sai" (`dt-grade-no`), "Đóng". Đã chấm trước đó thì ghi "{ai} chấm {kết quả} lúc {giờ}". Lưu xong: đóng, `role="status"` "Đã chấm … Tổng tính lại: {x}", tiêu điểm về ô vừa mở. Lỗi: giữ hộp, `ErrorNotice`. Ô trống không có nút (D02-FC3).

| Trạng thái × dữ liệu | Màn hiện |
|---|---|
| Đang tải / lỗi | khung xám / `ErrorNotice` + Thử lại |
| Chưa ai nộp | bảng vẫn có đủ em, tổng "—", "Chưa em nào nộp bài." |
| Lớp chưa có học sinh | "Lớp chưa có học sinh nào đang hoạt động." |
| Không phải lớp mình (NOT_FOUND) | "Không tìm thấy bài này." |
| Còn câu chờ | tổng kèm nhãn "tạm tính" (D02-FC1); hết chờ thì bỏ |
| Tên dài | xuống dòng trong cột tối đa 180 px |

## 6. Kết quả của em (`result`, T3)
Phủ: E02-SC1, SC2, SC5, FC1; A03-SC2; B04-SC2, FC9 (phần màn). Cùng đường dẫn `/hs/bai-kiem-tra/:id` khi đã công bố.

**Bố cục** một cột, rộng tối đa 1000 px, giống nhau ở ba cỡ: thẻ điểm → hàng số câu (bấm để tới câu; dấu ✓ ✗ ◐ ? —) → mỗi câu một thẻ. 390 có thanh điều hướng đáy; 768 / 1280 thanh dọc trái.

**Thẻ câu:** "Câu {n}" (`h2`), nhãn kết quả có dấu **và** chữ, điểm "x / y"; đề (`MathText` trong `.dt-text`); TN: "Em chọn D · Đáp án C" + 4 phương án; ĐS: từng ý "Em chọn … · Đáp án …"; TLN: "Em trả lời … · Đáp án …"; lời giải trong `details` "Lời giải" + nhãn nguồn ("AI soạn" khi do AI).

| Trạng thái × dữ liệu | Màn hiện | Tiêu chí |
|---|---|---|
| Chờ công bố | chỉ MSG-DT-08; không dựng khung điểm rỗng | B04-SC2, E02-FC1 |
| Đã rút công bố (bản 2) | MSG-DT-19 | E02-SC3 |
| Đã công bố | đủ như trên | E02-SC1 |
| Tạm tính | tổng + nhãn "tạm tính" + MSG-DT-12; câu chờ: MSG-DT-11, không ghi đúng / sai, không ghi điểm câu | E02-SC2 |
| Câu không có lời giải | MSG-DT-20, không có khung trống | E02-SC5 |
| Em không làm | "Em không làm bài này nên không có điểm.", đề + đáp án, "Chưa làm" | E02 |
| Đang tải / lỗi | khung xám / `ErrorNotice` | |

## 7. Thầy cô chọn câu và duyệt đề (T1: F1, F2)
Phủ: A01-SC1, SC3, FC1, FC2; A02-SC3, SC4, SC5, FC1, FC2; A03-SC1, SC2, FC1, FC2; F04-SC1, FC1. Mock: `mock/t1.html` (`#s=pick|review|menu&st=…&clean=1`).

### 7.1 Đường dẫn, công tắc, luồng
| Đường | Màn | Công tắc `quiz` bật | Tắt |
|---|---|---|---|
| `/gv/ra-de` | chọn nguồn + lập đề | hàng "Nguồn câu": "Ngân hàng (theo ma trận)", "Thư viện" | không có hàng nguồn, màn đúng như hôm nay |
| `/gv/ra-de/thu-vien` (mới, có `?de={id}` khi sửa đề nháp) | chọn câu thư viện | mở | "Tính năng chưa bật" (MSG-DT-31) |
| `/gv/ra-de/:id` | duyệt đề | thêm đáp án, ô kiểm, nhãn AI, tên nguồn | đúng như hôm nay; đề thư viện vẫn mở xem được, không có "Thêm / bỏ câu" |

Menu: "Ra đề" luôn có (đã có từ trước); "Bài chấm" hiện khi `grading` hoặc `quiz` bật (mục 4); em thấy "Bài cần làm" khi `quiz` bật (mục 1). Thư viện không thêm mục menu (PO-93: theo công tắc làm đề).

```
Ra đề ─┬─ Ngân hàng → form ma trận (giữ nguyên) → "Lắp đề" ───────────────┐
       └─ Thư viện → lọc → "Thêm vào đề" → "Tạo đề nháp" ────────────────┤
                       ↑ thiếu / thừa câu, lỗi ô → ở lại, giữ câu đã chọn  ↓
                       └──────── "Thêm / bỏ câu" ◄──── Duyệt đề (nháp) → "Duyệt bộ đề" → Đã duyệt → "Giao cho lớp"
                                                        lỗi: tổng ≠ 10, còn câu AI chưa kiểm → ở lại, vẫn nháp
```

### 7.2 Chọn câu thư viện
```
390                                  1280
┌ ‹ Ra đề ─────────────────┐        ┌ ‹ Ra đề · [Ngân hàng][Thư viện] ───────────────┐
│ [Ngân hàng][Thư viện]    │        │ 2.194 câu dùng được…  ▸ Vì sao bị loại          │
│ 2.194 câu dùng được      │        │ [Chuyên đề][Loại câu][Tìm trong đề]│ Đề đang lập │
│ [Chuyên đề] [Loại câu]   │        │ Tìm thấy 351 câu                   │ Tên, phút   │
│ [Tìm trong đề]           │        │ ┌ câu ──────────── [Thêm vào đề] ┐ │ TN  cần×điểm│
│ ┌ thẻ câu ─────────────┐ │        │ └────────────────────────────────┘ │ ĐS, TLN     │
│ │ … [Thêm vào đề]      │ │        │ …                                  │ Tổng x / 10 │
│ └──────────────────────┘ │        │ [Xem thêm 20 câu]                  │[Tạo đề nháp]│
│ Đã chọn 3 · 3,5/10 [Xem đề]│      └────────────────────────────────────┴─────────────┘
└──────────────────────────┘
```
Từ 1024 px: cột "Đề đang lập" 320 px, dính trên. Dưới 1024: thanh dính đáy (trên thanh điều hướng), "Xem đề" mở `dialog` cả màn chứa đúng nội dung cột đó.

**Thẻ câu:** mã câu, loại, chuyên đề, "mức: chưa gắn", tên nguồn; chữ đề, 4 phương án A–D (đúng thứ tự kho) hoặc 4 ý a–d. Nhãn "Đáp án AI" (vàng) khi đáp án dựa vào AI; "Lời giải AI soạn" (xám) khi chỉ lời giải do AI. **Không hiện đáp án ở danh sách** (kho không cho đọc hàng loạt); đáp án xem ở màn duyệt.

**Đề đang lập:** "Tên đề", "Thời gian làm (phút)" (1–300, mặc định 45), mỗi loại một hàng: "Số câu cần", "Điểm mỗi câu" (mặc định TN 0,25 · ĐS 1 · TLN 0,5), "đã chọn m" + trạng thái chữ: "Đủ" / "Thiếu {n}" / "Thừa {n}"; danh sách câu đã chọn (nút "Bỏ câu {mã}"); "Tổng điểm x / 10" tính theo câu đã chọn; dòng "{n} câu đáp án AI, phải kiểm trước khi duyệt". "Số câu cần" = 0 và chọn 0 thì hàng ghi "Không dùng".

| Bấm "Tạo đề nháp" khi | Kết quả |
|---|---|
| không có câu | MSG-DT-25 |
| loại nào thiếu | MSG-DT-01 với ô = tên loại, mỗi loại một dòng |
| loại nào thừa | MSG-DT-36 |
| thiếu tên / phút sai | MSG-DT-37 / MSG-DT-32, tại ô |
| tổng ≠ 10 | **vẫn tạo nháp**, chặn lúc duyệt (A02-FC1); ô tổng ghi "chưa bằng 10" |

Ngân hàng: form ma trận hiện có, không thêm ô; thiếu câu vẫn là lỗi của máy chủ (MSG-DT-01); 1–8 mã giữ nguyên (chọn một mã lúc giao). Đang có câu thư viện đã chọn mà bấm "Ngân hàng": không đổi, hiện MSG-DT-21 (nút `aria-disabled="true"`, vẫn bấm được để đọc lý do). Đề ngân hàng đã lắp không có nút thêm câu thư viện.

### 7.3 Duyệt đề
```
390                                  1280 (nội dung ≤ 960 px)
┌ ‹ Ra đề ─────────────────┐        ┌ ‹ Ra đề ──────────────────────────────────────┐
│ Tên đề   [Máy lắp/Nháp]  │        │ Tên đề  [chip]                  [Thêm / bỏ câu]│
│ 5 câu · 10 / 10 điểm     │        │ 5 câu · 10 / 10 điểm · còn 1 câu AI [Tới câu] │
│ Còn 1 câu AI [Tới câu]   │        │ ┌ Câu 1 · loại · điểm · nguồn ───────────────┐│
│ [Mã 101][102]… (ngân hàng)│       │ │ đề, phương án (✓ Đáp án đúng)              ││
│ ┌ Câu 1 ───────────────┐ │        │ │ ⚠ MSG-DT-14   [ ] Tôi đã kiểm đáp án       ││
│ │ đề, đáp án, ô kiểm   │ │        │ └────────────────────────────────────────────┘│
│ └──────────────────────┘ │        │ …                                             │
│ [Duyệt bộ đề] (dính đáy) │        │ (dính đáy)                      [Duyệt bộ đề] │
└──────────────────────────┘        └───────────────────────────────────────────────┘
```
- Đáp án: TN phương án đúng có "✓ Đáp án đúng" (chữ, không chỉ màu); ĐS mỗi ý "Đáp án: Đúng / Sai"; TLN "Đáp án: …" + hàng chỉ đọc "Làm tròn: Có / Không" và "Số chữ số thập phân: n" (chữ thường, không phải ô nhập khoá).
- Câu đáp án AI: khối vàng MSG-DT-14 + ô "Tôi đã kiểm đáp án" (không đánh sẵn). Đánh dấu là lưu ngay; lưu xong ghi "Đã kiểm: {tên}, {giờ}". Đề nháp bỏ dấu được. Lưu lỗi: ô trở về như cũ + `ErrorNotice`. Câu có đáp án của tài liệu không có ô (A02-SC5). Với ĐS, ghi rõ ý nào do AI: "(AI giải)".
- Nút: đề ngân hàng giữ "Thay câu" và các tab mã; đề thư viện ẩn "Thay câu", có "Bỏ câu" và "Thêm / bỏ câu" (về 7.2, giữ tên, điểm, câu đã chọn, dấu đã kiểm của câu còn lại).
- "Duyệt bộ đề" **không khoá trước**: bấm khi chưa đạt thì hiện `alert` ở đầu trang và đưa tiêu điểm vào đó: MSG-DT-02 (tổng), MSG-DT-15 (n câu AI; kèm "Tới câu chưa kiểm"), cả hai nếu cả hai. Đang gửi: "Đang duyệt…", khoá. 
- Đã duyệt: chip "Giáo viên đã duyệt" + giờ; ô kiểm thành chữ "Đã kiểm: …"; mất "Thay câu", "Bỏ câu", "Thêm / bỏ câu"; hiện "Giao cho lớp" (→ `/gv/bai-co-cham`, khi `quiz` bật) và khung xuất DOCX / PDF như cũ.
- Đề có câu tự luận hoặc câu cần hình: trên đầu ghi MSG-DT-23 / MSG-DT-24 (kiểu vàng, kèm số câu), không có "Giao cho lớp"; vẫn duyệt và xuất file như hôm nay.

### 7.4 Component mới (selector)
| Tên | Vai, tên đọc được | `data-testid` |
|---|---|---|
| `SourceSwitch` | `group` "Nguồn câu"; nút `aria-pressed` "Ngân hàng (theo ma trận)", "Thư viện" | `dt-src-bank`, `dt-src-lib` |
| `LibraryFilters` | `combobox` "Chuyên đề", "Loại câu"; `searchbox` "Tìm trong đề" (gửi sau 400 ms ngừng gõ) | `dt-f-topic`, `dt-f-type`, `dt-f-q` |
| `ExcludedSummary` | `details` "Vì sao bị loại" | `dt-excluded` |
| `LibraryQuestionCard` | `article` tên "Câu {mã}"; nút "Thêm vào đề: {mã}" / "Đã có trong đề" (khoá) | `dt-lib-{mã}`, `dt-add-{mã}` |
| `DraftTray` | `region` "Đề đang lập"; ô "Tên đề", "Thời gian làm (phút)", "Số câu cần: {loại}", "Điểm mỗi câu: {loại}"; "Tạo đề nháp" (đang sửa: "Lưu đề nháp") | `dt-tray`, `dt-name`, `dt-minutes`, `dt-need-{tn,ds,tln}`, `dt-pts-{tn,ds,tln}`, `dt-create` |
| `TrayBar` (<1024) | nút "Xem đề" mở `dialog` "Đề đang lập" | `dt-tray-open` |
| `AnswerCheck` | `checkbox` "Tôi đã kiểm đáp án câu {n}" (chữ hiện: "Tôi đã kiểm đáp án"), `aria-describedby` là MSG-DT-14 | `dt-checked-{n}` |
| `ApproveBar` | nút "Duyệt bộ đề" (giữ `s5e2-duyet`), "Tới câu chưa kiểm" | `s5e2-duyet`, `dt-next-unchecked` |

Ô chạm ≥ 44 px; chữ đề theo luật công thức dài ở mục 1 (`.dt-text`). Thêm / bỏ câu báo qua `role="status"` "Đã thêm câu {mã}. Đề có {n} câu."; tiêu điểm ở nguyên nút.

### 7.5 Ma trận dữ liệu × giao diện
| Khối | Có | Trống / vắng | Đang tải | Lỗi | Quá dài | Mất sau khi có | Không quyền / tắt |
|---|---|---|---|---|---|---|---|
| Nguồn "Thư viện" | bấm được | kho chưa nạp (kể cả thiếu tệp so đáp án): mờ, ghi "Kho chưa nạp" | mờ, "Đang tải" | ở danh sách | không có | công tắc tắt giữa chừng: 404 → "Tính năng chưa bật", câu đã chọn còn giữ trên máy | tắt: ẩn hàng nguồn |
| Số loại theo lý do | "2.194 câu dùng được (một đáp án 1.523, đúng / sai 320, trả lời ngắn 351)"; loại: cần hình 497, đáp án lệch hoặc đề mâu thuẫn 68, sai số phương án / ý 0, không có đáp án máy đọc 0 | lý do bằng 0 vẫn ghi | theo danh sách | theo danh sách | không có | nạp lại kho: số đổi theo máy chủ | như trên |
| Danh sách câu | 20 câu, "Xem thêm 20 câu", "Tìm thấy {n} câu" | "Không có câu nào khớp bộ lọc." (MSG-DT-38), giữ bộ lọc, nút "Xoá bộ lọc" | 3 khung xám | `ErrorNotice` + Thử lại, giữ bộ lọc và giỏ | chữ xuống dòng; công thức cuộn trong khung; không cắt đề | câu trong giỏ bị kho loại: khi tạo, máy chủ từ chối; thẻ ghi "Câu này không còn dùng được, bỏ ra rồi chọn câu khác" (MSG-DT-39) | GV khác: chỉ thấy đề của mình |
| Giỏ đề | đủ / thiếu / thừa bằng chữ | "Chưa chọn câu nào." | nút "Đang tạo…" | `ErrorNotice`, giữ nguyên | > 30 câu: danh sách cuộn trong cột | tải lại trang: khôi phục từ `sessionStorage` theo tài khoản; đăng xuất thì xoá | như nguồn |
| Màn duyệt | đủ đáp án, ô kiểm | đề 0 câu: "Đề không có câu nào." (MSG-DT-25) + "Thêm / bỏ câu"; không câu AI: không có dòng đếm, không ô | khung xám | `ErrorNotice`; duyệt khi máy khác đã duyệt: tải lại, hiện "Đã duyệt" | tên đề 120 ký tự xuống dòng; 50 câu: thanh duyệt vẫn dính | kho sửa câu sau khi chép: đề giữ bản chép (A01-SC2), màn không đổi | đề người khác: "Không tìm thấy bộ đề." |

**Chữ.** Dùng MSG-DT-01, 02, 14, 15, 21, 23, 24, 25, 31, 32. Chữ mới, PO đã đặt mã (`M1-STORY.md` v1.07 mục 1): 36 "Loại "{loại}" thừa {n} câu. Thầy cô bỏ bớt hoặc tăng số câu cần." · 37 "Nhập tên đề." · 38, 39 như bảng trên.

**Việc API màn này cần** (đề xuất cho B2–B4, chưa có trong `API-M1.md`): liệt kê thư viện (lọc, trang, tổng, số loại theo lý do, cờ đáp án AI, không trả đáp án); tạo và **sửa** đề nháp thư viện (tên, phút, câu, điểm); đọc đề kèm đáp án, cờ AI theo câu / ý, tên nguồn; đánh dấu / bỏ dấu đã kiểm (người, giờ).

## Bản đồ tiêu chí cần màn
| Story | Phủ ở mục | Không có màn / bản sau |
|---|---|---|
| A01 | 7.1, 7.2 (SC1, SC3, FC1, FC2) | SC2, SC4: máy chủ (bản chép, thứ tự A–D) |
| A02 | 7.3 (SC3, SC4, SC5, FC1, FC2) | SC1, SC2, FC3, FC4: bản 2 |
| A03 | 7.2 (SC1, FC1, FC2), 7.3 (SC2) | SC3: nạp kho; lọc L1–L4 ở máy chủ |
| B01 | 4 (SC1, SC4, SC5, FC1) | SC2, SC3, FC2–FC4: bản 2 |
| B02 | 2, 3 (SC1–SC7, FC1) | |
| B03 | 3 (SC1–SC5, FC1, FC2) | |
| B04 | 3.1, 3.6, 6 (chữ chờ, chữ khoá) | SC1, SC7, FC1 và cổng khoá là máy chủ |
| D02 | 3.3 (nhập), 5 (chấm), 6 (tạm tính) | SC1–SC9 là hàm so; SC4, SC5, SC7: bản 2 |
| E01 | 5 | SC2: bản 2 |
| E02 | 6 (SC1, SC2, SC5, FC1) | SC3, SC4, FC2: bản 2 |
| F04 | 1, 4, 7.1 | SC4–SC6, FC2: bản 2 |

## Kiểm bản mẫu (31/12)
49 trạng thái và 3 câu khác loại, chụp ở 390×844, 390×664, 768×1024, 1280×800 (208 ảnh, Chromium): trang tràn ngang 0, ô chạm dưới 44 px 0, gọi mạng 0, lỗi JS 0. Chưa thử trên máy thật, Safari, trình đọc màn hình, bàn phím ảo. Mock dùng MathML, app dùng KaTeX: Dev FE phải tự kiểm công thức dài ở 390.

## Tự quyết (chỗ story chưa nói)
| # | Chọn | Lý do |
|---|---|---|
| TQ1 | Một câu một màn, dải số ngang; từ 1024 px thêm cột phải | ít bấm nhầm trên điện thoại |
| TQ2 | Đường dẫn `/hs/bai-kiem-tra`, menu "Bài cần làm" | khớp chữ ở B01-SC1 |
| TQ3 | Đồng hồ: phút tròn, từ 5 phút mới hiện giây; vàng, không đỏ | đỡ căng, vẫn đủ biết |
| TQ4 | Có "Bỏ chọn" ở câu một đáp án | radio không tự bỏ được, bỏ trống là trạng thái hợp lệ |
| TQ5 | Mất mạng lúc nộp: nói thẳng "Bài chưa nộp", không khoá bài | tránh em tưởng đã nộp |
| TQ6 | Chữ mới: dòng giải thích trước "Bắt đầu", sát hạn, hết giờ còn câu chưa gửi, đủ câu khi nộp, chưa lưu được | story không có MSG cho các ca này; PO sửa được |
| TQ7 | Thoát màn làm bài không hỏi lại | đã tự lưu |
| TQ8 | Hai loại bài thành hai tab trong "Bài chấm" | một chỗ giao bài, không thêm mục menu |
| TQ9 | Kết quả thầy ở 390 là thẻ, từ 768 là bảng | bảng 20 cột không đọc được trên điện thoại |
| TQ10 | Thầy đổi lại được quyết định đã chấm | bấm nhầm phải sửa được; story ghi người, giờ, trước / sau |
| TQ11 | Chữ mới ở màn giao và kết quả (lỗi ô, trống, không tìm thấy, em không làm) | story chỉ ghi "báo tại ô"; PO sửa được |

## Câu mở cho PO (đã chốt hết, 31/12)
| DQ | Màn | Câu hỏi | Mặc định | Ai chốt | Kết luận |
|---|---|---|---|---|---|
| DQ-1 | làm bài | Mất mạng lúc bấm nộp có được sửa tiếp không? | được, tới hạn riêng | (PO) Mia | Theo mặc định (PO-88). |
| DQ-2 | làm bài | Câu "Hết giờ còn câu chưa gửi" có nêu mốc + 120 giây cho em không? | có | (PO) Mia | Theo mặc định (PO-88). |
| DQ-3 | chọn câu | Bản 1 máy có tự lắp đề từ thư viện theo số câu không? | không, thầy chọn tay | (PO) Mia | **Chốt: không tự lắp** (PO-98). Thầy chọn tay; "máy lắp" chỉ còn ở ngân hàng. |
| DQ-4 | chọn câu | "Số câu cần" lệch số câu chọn thì chặn tạo nháp? | chặn (MSG-DT-01 / 36) | (PO) Mia | **Chốt: chặn** (PO-98), MSG-DT-01 (thiếu) / 36 (thừa). Web kiểm; "Số câu cần" không gửi, không lưu ở máy chủ; mở lại nháp thì điền bằng số câu đang có. Tổng ≠ 10 vẫn tạo nháp. |
| DQ-5 | chọn câu, duyệt | Đề nháp thư viện có được sửa (thêm, bỏ câu, điểm) sau khi tạo? Cần thêm API. | được; nếu không, tổng ≠ 10 phải lập lại từ đầu | (PO) Mia, Tech Lead Ben | **Chốt: được sửa** (PO-99): tên, phút, thêm / bỏ câu, điểm; chỉ đề thư viện còn nháp. Câu giữ lại còn dấu đã kiểm; bỏ rồi thêm lại thì kiểm lại. Công thêm: chưa ước (đề nghị Ben ước). |
| DQ-6 | duyệt | Công tắc tắt: đề thư viện nháp còn câu AI chưa kiểm không duyệt được (API đánh dấu 404)? | đúng, chờ bật lại | (PO) Mia | **Chốt: đúng** (PO-100). Công tắc tắt vẫn không duyệt được, hiện MSG-DT-15, chờ bật lại; "Thay câu" bị từ chối với đề thư viện. |
| DQ-7 | duyệt | Đề nháp có được bỏ dấu "đã kiểm"? | được | (PO) Mia | **Chốt: được** (PO-100), chỉ khi đề còn nháp; bỏ dấu thì xoá người, giờ đã lưu. |

**Kiểm mock T1 (31/12):** 22 trạng thái ở 390×844 và 1280×800 cùng hộp "Đề đang lập" ở 390 (45 ảnh, Chromium): trang tràn ngang 0, ô chạm dưới 44 px 0, gọi mạng 0, lỗi JS 0; đường bấm chọn câu → tạo nháp → duyệt bị chặn → đánh dấu → duyệt chạy được ở hai cỡ. Chưa thử 768, máy thật, Safari, trình đọc màn hình. Câu trong mock là 5 câu tự đặt. Chưa chạy `check_design_spec.py` (tệp này theo khung riêng, không theo mẫu `design_spec.md`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2026-12-31 | Chốt DQ-3…DQ-7 (PO-98…PO-100), cột Kết luận; MSG-DT-36…39 thành mã chính thức | (PO) Mia |
| v1.03 | 2026-12-31 | Thêm T1: chọn câu thư viện / ngân hàng, duyệt đề (mục 7), DQ-3…7, mock `t1.html` | (Designer) Heather |
| v1.02 | 2026-12-31 | Số phút ô giao 1–300 (PO-92); hết giờ không còn nút "Nộp bài" (PO-96) | (PO) Mia |
| v1.01 | 2026-12-31 | T2b giao bài, T3 kết quả thầy và em, bản đồ tiêu chí, số kiểm mock | (Designer) Heather |
| v1.00 | 2026-12-31 | T2a: danh sách bài của em, màn làm bài, chữ khoá | (Designer) Heather |
