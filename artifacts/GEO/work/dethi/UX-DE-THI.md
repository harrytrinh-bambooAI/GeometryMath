# Khung màn đề thi bản 1
Phiên bản: v1.02 · 2026-12-31 · (Designer) Heather · thẻ K-GEOEX11
Nguồn: `M1-STORY.md` v1.05, `KE-HOACH.md` v1.04 mục 5, 7, 8, `UOC-LUONG-M1.md` mục 3, mã `app/web/src` (đọc 31/12/2026). Bản mẫu bấm được: `mock/index.html` (chọn màn và trạng thái ở thanh đen; đường dẫn `#s=<màn>&st=<trạng thái>&clean=1`). Khi mock và tệp này lệch nhau, tệp này thắng. Gồm T2a (mục 2, 3), T2b (mục 4), T3 (mục 5, 6). T1 (chọn câu, duyệt đề) không nằm trong tệp này.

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

## Bản đồ tiêu chí cần màn
| Story | Phủ ở mục | Không có màn / bản sau |
|---|---|---|
| B01 | 4 (SC1, SC4, SC5, FC1) | SC2, SC3, FC2–FC4: bản 2 |
| B02 | 2, 3 (SC1–SC7, FC1) | |
| B03 | 3 (SC1–SC5, FC1, FC2) | |
| B04 | 3.1, 3.6, 6 (chữ chờ, chữ khoá) | SC1, SC7, FC1 và cổng khoá là máy chủ |
| D02 | 3.3 (nhập), 5 (chấm), 6 (tạm tính) | SC1–SC9 là hàm so; SC4, SC5, SC7: bản 2 |
| E01 | 5 | SC2: bản 2 |
| E02 | 6 (SC1, SC2, SC5, FC1) | SC3, SC4, FC2: bản 2 |
| F04 | 1, 4 | SC4–SC6: bản 2 |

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

## Câu mở cho PO (không chặn việc; đang dùng mặc định)
| DQ | Màn | Câu hỏi | Mặc định | Ai chốt |
|---|---|---|---|---|
| DQ-1 | làm bài | Mất mạng lúc bấm nộp có được sửa tiếp không? | được, tới hạn riêng | (PO) Mia |
| DQ-2 | làm bài | Câu "Hết giờ còn câu chưa gửi" có nêu mốc + 120 giây cho em không? | có | (PO) Mia |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-31 | Số phút ô giao 1–300 (PO-92); hết giờ không còn nút "Nộp bài" (PO-96) | (PO) Mia |
| v1.01 | 2026-12-31 | T2b giao bài, T3 kết quả thầy và em, bản đồ tiêu chí, số kiểm mock | (Designer) Heather |
| v1.00 | 2026-12-31 | T2a: danh sách bài của em, màn làm bài, chữ khoá | (Designer) Heather |
