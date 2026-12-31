# Khung màn đề thi bản 1
Phiên bản: v1.00 · 2026-12-31 · (Designer) Heather · thẻ K-GEOEX11
Nguồn: `M1-STORY.md` v1.05, `KE-HOACH.md` v1.04 mục 5, 7, 8, `UOC-LUONG-M1.md` mục 3, mã `app/web/src` (đọc 31/12/2026). Bản mẫu bấm được: `mock/index.html` (chọn màn và trạng thái ở thanh đen; đường dẫn `#s=<màn>&st=<trạng thái>&clean=1`). Khi mock và tệp này lệch nhau, tệp này thắng. Phần này là **T2a**; giao bài (T2b) và kết quả (T3) thêm ở phiên bản sau.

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
| Hết giờ | chuyển thẻ 3.1 "Hết giờ" | | khoá nhập ngay | B03-SC4, FC1 |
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

## Câu mở cho PO (không chặn việc; đang dùng mặc định)
| DQ | Màn | Câu hỏi | Mặc định | Ai chốt |
|---|---|---|---|---|
| DQ-1 | làm bài | Mất mạng lúc bấm nộp có được sửa tiếp không? | được, tới hạn riêng | (PO) Mia |
| DQ-2 | làm bài | Câu "Hết giờ còn câu chưa gửi" có nêu mốc + 120 giây cho em không? | có | (PO) Mia |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-31 | T2a: danh sách bài của em, màn làm bài, chữ khoá | (Designer) Heather |
