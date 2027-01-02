# Khung màn S5: tự luận trong đề
Phiên bản: v1.00 · 02/01/2027 · (Designer) Heather · thẻ K-GEOEX114 · cho Dev FE · Story: US-DT-A05, US-DT-B06, US-DT-D03 (bản 2)
Nguồn: `AI-SOAN-DEVREADY.md` v1.00 mục 4 · `AI-SOAN-STORY.md` v1.00 · `KE-HOACH.md` v1.05 mục 3 · `UX-DE-THI.md` v1.04 · đọc mã `app/web/src/features/{dethi,s5e4}` (không chạy app, chưa có mock HTML).

## 0. Dùng chung
- Phong cách, token, ô chạm ≥ 44 px, công thức dài (`.dt-text`), màu không đứng một mình: theo `UX-DE-THI.md` mục 1. Không đặt mã màu rời.
- Dùng lại: `MathText`, `ErrorNotice`, `vnTime`, `FeatureGate`, `.card .btn .btn.ghost .chip .empty .alert .s5e4-field`, `<dialog>` kiểu `SubmitDialog`.
- Chữ có mã `MSG-DT-…` lấy nguyên từ DEVREADY. Chữ trong ngoặc kép không có mã là **chữ đề xuất** (DQ-1).
- Công tắc chụp bài (BR-B06-1) tắt: không có nút ảnh, không có lối vào chấm tự luận mới, đề có tự luận không giao được.
- Số thập phân hiện dấu phẩy (`1,50`); ô nhập nhận cả `,` và `.`; `inputmode="decimal"`.

## 1. US-DT-A05 · Thang điểm theo bước trong màn soạn đề (thầy cô)
Chỗ đặt: màn duyệt đề `/gv/ra-de/:id` (`LibraryReview.tsx`), mỗi thẻ câu tự luận thêm khối "Thang điểm". Màn chọn câu `/gv/ra-de/thu-vien` thêm loại "Tự luận" vào bộ lọc và giỏ đề.

### 1.1 Bố cục
```
>= 1024 px                                        390 px: một cột, cùng thứ tự
┌ Câu 4 · Tự luận · 2,00 điểm   [Thang chưa duyệt] ┐
│ Đề bài (MathText)                                │
│ ▸ Lời giải mẫu        (mở sẵn nếu câu "AI soạn") │
│ Thang điểm theo bước                             │
│  1 [Tiêu chí ...................] [0,50] [↑][↓][Bỏ]
│  2 [Tiêu chí ...................] [0,50] [↑][↓][Bỏ]
│  3 [Tiêu chí ...................] [1,00] [↑][↓][Bỏ]
│ [+ Thêm tiêu chí]          Tổng 2,00 / 2,00  ✓ đủ│
│ [Dựng lại từ lời giải]   [Lưu, duyệt sau] [Duyệt thang]
└──────────────────────────────────────────────────┘
```
- 390 px: ô tiêu chí chiếm cả dòng; điểm và ↑ ↓ Bỏ xuống dòng dưới.
- Câu `AI soạn` (BR-A05-5): lời giải nằm **cạnh** thang (hai cột từ 1024 px, dưới 1024 px thì ngay trên thang, mở sẵn); nút ghi "Duyệt lời giải và thang".
- Đầu trang duyệt đề thêm dòng "Còn {n} câu chưa duyệt thang" + nút "Tới câu chưa duyệt thang".

Đánh đổi: sửa ngay trong thẻ câu (thấy đề và lời giải cùng lúc, trang dài hơn) thay vì hộp thoại riêng (gọn nhưng che đề).

### 1.2 Hành vi
- Mở lần đầu: thang nháp do máy chủ trả (BR-A05-3), chip "Thang chưa duyệt". Không có trạng thái "đang nghĩ", không lượt AI.
- Tổng tính ngay khi gõ: "Tổng {x} / {d} · thiếu {y}" hoặc "· thừa {y}". Lệch thì dòng tổng kiểu vàng. Nút không khoá; bấm Duyệt hoặc Lưu khi lệch: `MSG-DT-60` trong `alert` của khối, tiêu điểm vào đó, không gọi API.
- Lỗi tại ô: "Điểm là bội của 0,25, lớn hơn 0." · "Nhập nội dung tiêu chí."
- "+ Thêm tiêu chí" khoá khi đã có min(10, điểm câu / 0,25) dòng, ghi "Tối đa {k} tiêu chí." "Bỏ" khoá khi còn 1 dòng.
- Bỏ, thêm, đổi thứ tự **không** tự chia lại điểm. "Dựng lại từ lời giải" hỏi trước: "Thay thang đang có bằng thang dựng từ lời giải?"
- Sửa chữ thang đã duyệt: chip về "chưa duyệt" ngay khi gõ.
- Đề, lời giải, đáp án hoặc điểm câu đổi (BR-A05-4): chip "Thang chưa duyệt" + dòng "Câu vừa đổi. Thầy cô xem lại thang rồi duyệt."
- Rời trang khi có sửa chưa lưu: hỏi "Thang chưa lưu. Rời trang?"
- "Duyệt bộ đề" khi còn thang chưa duyệt: `MSG-DT-59` mỗi câu một dòng, hiện cùng các thông báo chặn khác, kèm nút tới câu.

### 1.3 Trạng thái
| Trạng thái | Màn hiện | Được làm gì |
|---|---|---|
| Rỗng: đề không có câu | `MSG-DT-25` | Thêm / bỏ câu |
| Rỗng: câu không tách được bước | 1 tiêu chí bằng cả điểm câu + "Lời giải không tách được bước." | sửa, thêm |
| Đang tải | khung xám trong khối | đợi |
| Đang lưu / duyệt | nút ghi "Đang lưu…", khối khoá | đợi |
| Lỗi tải / lưu | `ErrorNotice` + Thử lại, giữ chữ đã gõ | thử lại |
| Hết giờ (yêu cầu quá hạn chờ, phiên hết hạn) | quá hạn chờ: như lỗi, giữ chữ; 401: đăng nhập lại, báo thang chưa lưu | thử lại |
| Chưa duyệt | chip vàng "Thang chưa duyệt" | sửa, duyệt |
| Đã duyệt | chip "Đã duyệt thang" + tên, giờ | sửa (về chưa duyệt) |
| Chưa chấm | không áp dụng ở màn soạn | |
| Lệch tổng | dòng tổng vàng, `MSG-DT-60` khi bấm | sửa |
| Sửa ở nơi khác (409 STALE) | `MSG-DT-48`, đọc lại đề | sửa lại |
| Đề đã duyệt / đã giao / đã công bố | thang chỉ đọc dạng danh sách; ghi vào bị `MSG-DT-42` | chỉ xem |
| Giao đề khi công tắc chụp bài tắt | `MSG-DT-23`, không có "Giao cho lớp" | duyệt, xuất tệp |

### 1.4 Dữ liệu × giao diện
| Khối | Có | Vắng / rỗng | Quá dài | Mất sau khi có | Không quyền |
|---|---|---|---|---|---|
| Lời giải mẫu | `details` | "Câu này chưa có lời giải." + 1 tiêu chí cả điểm | cuộn dọc trong thẻ, công thức cuộn ngang trong khung | sửa câu làm mất lời giải: giữ thang, về chưa duyệt | đề người khác: "Không tìm thấy bộ đề." |
| Dòng tiêu chí | 1–10 dòng | không xảy ra (luôn ≥ 1) | `textarea` tự cao, tối đa 500 ký tự (DQ-2) | bỏ câu khỏi đề: bỏ cả thang | học sinh: 403 |
| Điểm câu | 2,00 | chưa đặt điểm: "Đặt điểm câu trước khi chia thang." | không có | đổi điểm: thang về chưa duyệt | |
| Loại "Tự luận" ở giỏ đề | số câu, điểm mỗi câu; tổng 10 (`MSG-DT-02`) | kho không có: mục lọc ghi "0" | không có | câu bị kho loại: như câu trắc nghiệm | |

### 1.5 Thành phần, a11y, testid
| Thành phần | Vai · tên đọc được | `data-testid` |
|---|---|---|
| Khối thang | `group` "Thang điểm câu {n}" | `dt-rub-{n}` |
| Chip trạng thái | chữ | `dt-rub-state-{n}` |
| Lời giải | `details` "Lời giải mẫu câu {n}" | `dt-rub-solution-{n}` |
| Nội dung tiêu chí | `textbox` "Tiêu chí {i} câu {n}" | `dt-rub-text-{n}-{i}` |
| Điểm tiêu chí | `textbox` "Điểm tiêu chí {i} câu {n}" | `dt-rub-pts-{n}-{i}` |
| Đổi thứ tự / bỏ | `button` "Đưa tiêu chí {i} lên" / "xuống" / "Bỏ tiêu chí {i}" | `dt-rub-up-{n}-{i}`, `dt-rub-down-{n}-{i}`, `dt-rub-del-{n}-{i}` |
| Thêm, dựng lại | `button` | `dt-rub-add-{n}`, `dt-rub-rebuild-{n}` |
| Tổng | `status` (đọc khi rời ô điểm) | `dt-rub-sum-{n}` |
| Lưu / duyệt | `button` | `dt-rub-save-{n}`, `dt-rub-approve-{n}` |
| Lỗi khối | `alert` | `dt-rub-error-{n}` |
| Tới câu chưa duyệt | `button` | `dt-rub-next` |
| Giỏ đề | ô "Số câu cần: Tự luận", "Điểm mỗi câu: Tự luận" | `dt-need-tl`, `dt-pts-tl` |

Thứ tự tab: lời giải → từng dòng (tiêu chí → điểm → ↑ → ↓ → Bỏ) → Thêm → Dựng lại → Lưu → Duyệt. Thêm dòng: tiêu điểm vào ô mới. Bỏ dòng: vào dòng kế. Đổi thứ tự: tiêu điểm đi theo dòng.

## 2. US-DT-B06 · Chụp bài tự luận (học sinh, 390 px, iPhone)
Nằm trong màn làm bài bản 1 (`TakeView.tsx`), không phải trang riêng, đồng hồ luôn thấy. Nén, gỡ metadata, chấm độ rõ, tải ngay, nháp IndexedDB: dùng lại `s5e4/submit` (`prepare`, `logic.ts`, `draft.ts`), tách thành phần dùng chung.

### 2.1 Bố cục
```
Câu tự luận (390)                       "Bài viết" · <dialog> toàn màn
┌ ‹ Tên bài          [Còn 12 phút] ┐    ┌ Bài viết · 3/10 trang      [Đóng] ┐
│ Đã lưu · 2 câu chưa làm          │    │ Không ghi họ tên lên bài.         │
│ [1✓][2✓][3][4✎]                  │    │ ┌────┐ Trang 1 · Đã gửi           │
│ Câu 4 · Tự luận · 2,00 điểm      │    │ │ảnh │ Cho câu: [4✓][5 ]          │
│ Đề bài                           │    │ └────┘ [↑][↓][Chụp lại][Xoá]      │
│ Bài viết cho câu này:            │    │ ┌────┐ Trang 2 · Đang gửi…        │
│  [ảnh tr.1][ảnh tr.2]            │    │ │ảnh │ ⚠ hơi mờ                   │
│ [   Chụp trang mới            ]  │    │ └────┘ Cho câu: [4✓][5✓] …        │
│ [Chọn ảnh có sẵn][Xem các trang] │    │ [Chụp trang mới][Chọn ảnh có sẵn] │
├ [‹ Trước]  [Nộp bài]   [Sau ›]   ┤    └───────────────────────────────────┘
└──────────────────────────────────┘
```
- Chụp từ câu nào thì trang **tự gắn câu đó**; đổi ở "Bài viết". Đánh đổi: nhanh cho đa số (một câu một trang), trang chung hai câu cần thêm một chạm.
- "Một trang đã dùng cho câu khác": trên màn câu có "Dùng trang đã chụp" (mở "Bài viết").
- Hai nút, hai ô tệp: "Chụp trang mới" (`accept="image/*,.heic,.heif"`, `capture="environment"`), "Chọn ảnh có sẵn" (cùng `accept`, không `capture`, `multiple`). `SubmitPage.tsx` hiện chỉ có ô `capture` nên trên iPhone không chọn được ảnh trong máy.
- Máy tính bảng / máy tính: giữ dán và kéo thả như `usePasteImage`.

### 2.2 Xem trước khi dùng
Ảnh lớn (chạm để phóng to), nút "Dùng ảnh này" (`.btn`), "Chụp lại" (`.btn.ghost`). Ảnh mờ hoặc tối: dải vàng `role="alert"`, nút chính đổi thành "Chụp lại", nút phụ "Vẫn dùng ảnh này" (BR-B06-5: không chặn nộp. Khác màn s5e4 cũ đang khoá nút Nộp).

| Kiểm | Chữ | Ngưỡng đề xuất, Dev đo trước khi chốt |
|---|---|---|
| Mờ | "Ảnh trang {n} hơi mờ. Em chụp lại trang này nhé." | `clarityScore` < 0,50 (`MIN_CLARITY`, `CLARITY_K` = 200 đang có) |
| Tối | "Ảnh trang {n} hơi tối. Em chụp lại ở chỗ sáng hơn nhé." | độ sáng trung bình ảnh xám < 70 / 255 trên bản thu 400 px |

Cách đo: đội tự chụp ≥ 30 ảnh (nét, mờ, tối, bóng tay che, bút chì nhạt) trên iPhone thật và một máy Android, người gắn nhãn; chọn ngưỡng sao cho ảnh đọc được bị nhắc nhầm ≤ 10 %, ghi bảng số. Cả mờ và tối: hiện hai dòng.

### 2.3 Nộp, mất mạng, hết giờ
- Câu tự luận tính "đã làm" khi có ≥ 1 trang gắn.
- Hộp nộp: còn câu tự luận chưa có ảnh thì `MSG-DT-61` nêu số câu; câu trắc nghiệm chưa làm giữ dòng của bản 1; dưới cùng "Nộp rồi không sửa được." Nút "Huỷ" (tiêu điểm), "Nộp bài".
- Còn trang chưa gắn câu: thêm dòng "Trang {các trang} chưa gắn câu nào." (DQ-3).
- Mất mạng: ảnh lưu trên máy trước, rồi mới gửi; trang ghi "Chờ mạng"; dải "Mất kết nối. Bài của em đã lưu trên máy và sẽ gửi lại khi có mạng."; tự gửi lại mỗi 1,5–3 giây, cùng khoá lũy đẳng. Vẫn chụp thêm, xoá, đổi thứ tự được.
- Nộp khi còn trang chưa gửi xong: **không** ghi "Đã nộp"; ghi "Bài chưa nộp. Còn {n} trang đang gửi.", gửi xong hết mới nộp.
- Hết giờ: khoá thêm / xoá / đổi ngay, đóng camera, hộp xem trước và hộp nộp. Trang chụp trước giờ hết mà chưa gửi được: gửi tiếp tới hạn riêng + 120 giây như đáp án trắc nghiệm (DQ-4). Quá mốc: "{n} trang không kịp gửi." Không xoá ảnh trên máy cho tới khi máy chủ xác nhận nhận hoặc em bấm "Xoá ảnh trên máy".
- Đăng xuất: ảnh chờ gửi tính vào câu hỏi `LOGOUT_ASK` và bị xoá, như `countDrafts` / `clearAllDrafts`. Kho nháp mới phải nối vào hai hàm này.
- Lần đầu mở "Bài viết": "Ảnh chỉ em và thầy cô của lớp xem được. Không ghi họ tên, số điện thoại lên bài." **Không** dùng lại thông báo riêng tư của màn s5e4 cũ vì nó nói ảnh được AI đọc; S5 không dùng AI.

### 2.4 Trạng thái
| Trạng thái | Màn hiện | Được làm gì |
|---|---|---|
| Rỗng | "Chưa có ảnh bài viết cho câu này." + hai nút | chụp, chọn |
| Đang xử lý ảnh (đang tải) | ô xám "Đang xử lý ảnh…" | làm câu khác |
| Đang gửi / chờ mạng / đã gửi | chữ trên từng trang | xoá, đổi |
| Lỗi gửi (máy chủ) | "Chưa gửi được. Ảnh vẫn ở trên máy này." + Thử lại | tiếp tục |
| Lỗi đọc ảnh / HEIC không mở được | "Máy không đọc được ảnh này. Em chụp lại nhé." | chụp lại |
| Quá 10 trang, tệp > 8 MB, PDF hoặc loại khác | `MSG-DT-62`, các trang cũ còn | xoá bớt, chọn lại |
| Đủ 10 trang | nút chụp / chọn khoá + `MSG-DT-62` | chụp lại, xoá |
| Máy hết chỗ lưu | "Máy em hết chỗ lưu, hãy nộp các trang đã chụp hoặc xoá bớt ảnh" | nộp, xoá |
| Chưa cho phép camera | hệ điều hành tự hỏi; huỷ thì về màn câu, không báo lỗi | chọn ảnh có sẵn |
| Hết giờ | như 2.3; ghi vào bị `MSG-DT-09` | chỉ xem |
| Đã nộp, chưa chấm | thẻ "Đã nộp" + "Xem ảnh đã nộp" (chỉ đọc) + "Chờ thầy cô chấm." | xem |
| Đã công bố | màn kết quả, xem 3.6 | xem |
| Công tắc tắt | không có nút ảnh; API 404; bị tắt giữa chừng: giữ ảnh trên máy, "Chưa gửi được" | |

### 2.5 Dữ liệu × giao diện
| Khối | Có | Vắng | Quá dài / nhiều | Mất sau khi có | Không quyền |
|---|---|---|---|---|---|
| Ảnh nhỏ ở màn câu | số trang + ảnh | dòng rỗng | cuộn ngang trong khung, trang không cuộn ngang | xoá trang cuối của câu: câu về "chưa làm" | em khác: 404 |
| Danh sách trang | ảnh, trạng thái, câu, nút | "Chưa có trang nào." | 10 trang cuộn dọc trong hộp; ảnh ngang xoay đúng chiều | mất nháp máy (đổi máy, xoá dữ liệu): hiện trang máy chủ đã nhận, báo số trang đó | thầy cô lớp khác: 404 |
| Nút chọn câu | mỗi câu tự luận một nút bật / tắt | đề không có tự luận: không có khối ảnh | > 6 câu: tự xuống dòng | bỏ hết câu của một trang: "Chưa gắn câu" | |

### 2.6 iPhone, a11y, testid
- `100dvh`, đệm `env(safe-area-inset-bottom)` cho thanh đáy; chụp xong về đúng câu, đúng chỗ cuộn; iOS có thể nạp lại trang khi mở camera nên câu đang xem và ảnh phải khôi phục từ nháp.
- HEIC trên iPhone thật: **TBD** (chưa có máy thử, AC-B06-06), không ghi đạt.
- Đổi thứ tự bằng nút ↑ ↓ (bắt buộc); kéo thả là thêm, không thay nút.

| Thành phần | Vai · tên đọc được | `data-testid` |
|---|---|---|
| Khối ảnh của câu | `group` "Bài viết câu {n}" | `dt-photo-q-{n}` |
| Chụp / chọn | `button` "Chụp trang mới", "Chọn ảnh có sẵn" | `dt-photo-take`, `dt-photo-pick` |
| Ô tệp (ẩn) | | `dt-photo-file-camera`, `dt-photo-file-library` |
| Mở "Bài viết" | `button` "Xem các trang, {k} trang" | `dt-photo-open` |
| Hộp | `dialog` "Bài viết" | `dt-photo-sheet`, `dt-photo-close`, `dt-photo-count` |
| Xem trước | `dialog` "Xem ảnh vừa chụp" | `dt-photo-preview`, `dt-photo-use`, `dt-photo-retake-preview` |
| Cảnh báo mờ / tối | `alert` | `dt-photo-blur-{p}`, `dt-photo-dark-{p}` |
| Một trang | `listitem` "Trang {p}" | `dt-photo-page-{p}`, `dt-photo-status-{p}` |
| Gắn câu | `button` `aria-pressed` "Trang {p} cho câu {n}" | `dt-photo-assign-{p}-{n}` |
| Thao tác | `button` "Đưa trang {p} lên/xuống", "Chụp lại trang {p}", "Xoá trang {p}" | `dt-photo-up-{p}`, `dt-photo-down-{p}`, `dt-photo-retake-{p}`, `dt-photo-del-{p}` |
| Dải mạng, lỗi | `alert` / `status` | `dt-photo-net`, `dt-photo-error` |
| Hộp nộp | dùng `SubmitDialog` | `dt-submit`, `dt-confirm`, `dt-cancel`, `dt-photo-missing` |

Thứ tự tab trong hộp: Đóng → từng trang (xem ảnh → câu → ↑ → ↓ → Chụp lại → Xoá) → Chụp → Chọn. Xoá trang hỏi "Xoá trang {p}?", xong tiêu điểm vào trang kế. Đóng hộp về nút đã mở. Ảnh có `alt` "Trang {p}".

## 3. US-DT-D03 · Chấm tay theo tiêu chí (thầy cô, 1280 px)
Lối vào: trang kết quả `/gv/bai-co-cham/de/:id` thêm khối "Tự luận": mỗi câu một dòng "Câu 4: đã chấm {a}/{b}" + nút "Chấm". Đường đề xuất `/gv/bai-co-cham/de/:id/tu-luan/:so?em=`. Không dùng lại route `/gv/cham/:id` (thang cả bài, có gợi ý AI); dùng lại kiểu ảnh + khung tiêu chí của `ReviewPage.tsx`, bỏ phím tắt một chữ.

### 3.1 Bố cục
```
┌ ‹ Kết quả · Câu [4 ▾] · Em [HS-1 ▾] 1/2 · Đã chấm 0/2          [‹ Em trước] [Em kế ›] ┐
│ ⚠ MSG-DT-63                                                                            │
├──────────────────────────────────────────────┬─────────────────────────────────────────┤
│ Ảnh bài (rộng còn lại)                       │ 440 px, cuộn riêng                      │
│ [Trang 1][Trang 2]  [−][+][Xoay]             │ ▸ Đề bài      ▾ Lời giải mẫu            │
│                                              │ 1. Tiêu chí ............ [    ] / 0,50  │
│            ảnh trang đang chọn               │    [0] [Đủ điểm]  Nhận xét [..........] │
│                                              │ 2. …                                    │
│ ▸ Trang không gắn câu này                    │ Điểm câu 1,50 / 2,00 · Tổng đề 8,50     │
│                                              │ [Cho 0 cả câu]  [Lưu]  [Lưu và em kế]   │
└──────────────────────────────────────────────┴─────────────────────────────────────────┘
```
Dưới 1024 px: một cột, ảnh trên, tiêu chí dưới, thanh Lưu dính đáy.

### 3.2 Hành vi
- Thang đúng bản đã duyệt cùng đề, chỉ đọc. Không gợi ý điểm, không lượt AI.
- Ô điểm **để trống** lúc đầu; trống khác 0. Câu của em tính "đã chấm" khi mọi tiêu chí có điểm; lưu thiếu được, ghi "Chấm dở".
- Điểm vượt tiêu chí, âm, không phải bội 0,25: lỗi tại ô "Điểm từ 0 đến {max}, bước 0,25.", không gửi. Không tự cắt về mức tối đa.
- "Đủ điểm" và "0" điền một chạm. "Cho 0 cả câu" hỏi xác nhận (BR-D03-5).
- "Lưu và em kế": lưu xong sang em kế **cùng câu**, tiêu điểm vào ô điểm đầu. Em cuối: ở lại, "Đã chấm xong câu {n}." + "Câu tự luận kế".
- Em trước / kế / đổi câu khi có sửa chưa lưu: hộp "Lưu / Bỏ thay đổi / Ở lại".
- Thứ tự theo danh sách lớp, chỉ em đã nộp (kể cả hết giờ, nộp muộn). Không xếp hạng.
- Tổng đề = trắc nghiệm máy chấm + tự luận; còn câu chờ thì ghi "tạm tính".

### 3.3 Công bố
| Tình huống | Thầy cô thấy | Em thấy |
|---|---|---|
| Còn câu chưa chấm, chưa tới giờ công bố | "Còn {n} câu tự luận chưa chấm." | "Đã nộp. Chờ thầy cô chấm." |
| Còn câu chưa chấm, đã tới giờ | `MSG-DT-63` | "chờ thầy cô", không điểm, đáp án, lời giải |
| Chấm hết, chưa tới giờ | "Đã chấm xong. Công bố lúc {giờ}." | chờ công bố |
| Chấm hết, đã tới giờ | "Đã công bố." | điểm và lời giải (DQ-5) |
| Sửa điểm sau công bố | "Bài đã công bố. Em sẽ thấy điểm mới." (DQ-6) | điểm mới |

### 3.4 Trạng thái
| Trạng thái | Màn hiện | Được làm gì |
|---|---|---|
| Rỗng: chưa em nào nộp | "Chưa em nào nộp bài." | về kết quả |
| Rỗng: em không có ảnh câu này | "Em không có ảnh cho câu này." | chấm, Cho 0 cả câu |
| Đang tải | khung xám hai cột | đợi |
| Đang tải ảnh / ảnh lỗi | khung xám / "Không tải được ảnh trang {p}." + Thử lại; vẫn chấm được | thử lại |
| Lỗi lưu | `ErrorNotice`, giữ điểm và nhận xét đã gõ, không sang em kế | thử lại |
| Hết giờ (quá hạn chờ, phiên hết hạn) | như lỗi lưu; 401: đăng nhập lại, báo điểm chưa lưu | thử lại |
| Em đang làm bài | không nằm trong hàng chấm; chọn thẳng đường dẫn: "Em chưa nộp bài." | sang em khác |
| Chưa chấm / chấm dở / đã chấm | nhãn chữ cạnh tên em | chấm |
| Đã công bố | dải "Đã công bố." | sửa (DQ-6) |
| Thầy cô khác | 404 "Không tìm thấy bài này." | |
| Người khác chấm cùng lúc | bản lưu sau thắng; hiện "{ai} chấm lúc {giờ}" (DQ-7) | |

### 3.5 Dữ liệu × giao diện
| Khối | Có | Vắng | Quá dài / nhiều | Mất sau khi có |
|---|---|---|---|---|
| Ảnh | các trang gắn câu | như 3.4; trang chưa gắn câu nào nằm ở mục "Trang không gắn câu này" | 10 trang: dải số trang cuộn ngang; phóng to, kéo trong khung | tệp mất trên kho: "Không tải được ảnh trang {p}." |
| Lời giải | mở sẵn | "Câu này chưa có lời giải." | cuộn trong cột phải | |
| Nhận xét | tuỳ chọn, theo tiêu chí | ô trống | tối đa 500 ký tự (DQ-2) | |
| Danh sách em | tên + trạng thái | như 3.4 | tên dài xuống dòng | em rời lớp sau khi nộp: vẫn chấm được (DQ-8) |

### 3.6 Em xem sau công bố (thẻ câu tự luận ở `StudentResultView.tsx`)
"Câu 4 · x / y điểm" · ảnh bài của em · từng tiêu chí: điểm / tối đa + nhận xét · `details` "Lời giải". Rỗng nhận xét thì không có dòng. Không ảnh: "Em không gửi ảnh cho câu này." testid `dt-essay-result-{n}`, `dt-essay-result-crit-{n}-{i}`.

### 3.7 a11y, testid
| Thành phần | Vai · tên đọc được | `data-testid` |
|---|---|---|
| Khối lối vào | `region` "Tự luận"; `button` "Chấm câu {n}" | `dt-essay-list`, `dt-essay-open-{n}`, `dt-essay-progress-{n}` |
| Chọn câu / em | `combobox` "Câu", "Học sinh" | `dt-essay-q`, `dt-essay-student` |
| Chuyển em | `button` "Em trước", "Em kế" | `dt-essay-prev`, `dt-essay-next` |
| Dải công bố | `status` | `dt-essay-release` |
| Ảnh | `tablist` "Trang bài làm"; `img` "Trang {p} của {em}" | `dt-essay-tab-{p}`, `dt-essay-img`, `dt-essay-zoom-in`, `dt-essay-zoom-out`, `dt-essay-rotate` |
| Điểm tiêu chí | `textbox` "Điểm tiêu chí {i}, tối đa {max}" | `dt-essay-pts-{i}`, `dt-essay-err-{i}` |
| Nút nhanh | `button` "Tiêu chí {i}: 0 điểm", "Tiêu chí {i}: đủ điểm" | `dt-essay-zero-{i}`, `dt-essay-full-{i}` |
| Nhận xét | `textbox` "Nhận xét tiêu chí {i}" | `dt-essay-note-{i}` |
| Tổng | `status` | `dt-essay-score`, `dt-essay-total` |
| Lưu | `button` | `dt-essay-save`, `dt-essay-save-next`, `dt-essay-zero-all` |
| Lỗi, hỏi rời | `alert` / `dialog` "Thay đổi chưa lưu" | `dt-essay-error`, `dt-essay-leave` |

Thứ tự tab: thanh đầu → tab ảnh → nút phóng / xoay → đề, lời giải → mỗi tiêu chí (điểm → 0 → đủ → nhận xét) → Cho 0 → Lưu → Lưu và em kế. Enter trong ô điểm sang ô điểm kế.

## 4. Điểm mở (mặc định TẠM, Dev làm theo, không chờ)
| DQ | Màn | Câu hỏi | Mặc định đề xuất | Ai chốt |
|---|---|---|---|---|
| DQ-1 | cả ba | Nhiều chữ chưa có mã MSG (mờ, tối, mất mạng, thang vừa đổi, hộp hỏi) | Dùng chữ trong tệp này; BA cấp mã ở bản DEVREADY sau | BA |
| DQ-2 | A05, D03 | Trần chữ tiêu chí và nhận xét | 500 ký tự mỗi ô | BA |
| DQ-3 | B06, D03 | Trang không gắn câu nào | Cho nộp, nhắc trong hộp nộp; thầy cô thấy ở mục "Trang không gắn câu này" của mọi câu | PO |
| DQ-4 | B06 | BR-B06-6 cấm thêm trang sau hết giờ; trang đã chụp lúc mất mạng thì sao | Nhận tới hạn riêng + 120 giây như đáp án trắc nghiệm | PO |
| DQ-5 | D03 | Bản 1 công bố tự động, không có nút; AC-D03-04 viết "W công bố" | Không thêm nút. Đã tới giờ thì công bố ngay khi chấm xong câu cuối; API công bố (nếu thêm) trả 409 `MSG-DT-63` | PO |
| DQ-6 | D03 | Sửa điểm sau công bố | Được, như chấm trả lời ngắn bản 1; lịch sử điểm để D04 / phúc khảo | PO |
| DQ-7 | D03 | Hai người chấm cùng lúc | Bản lưu sau thắng (chỉ chủ bài giao chấm) | Tech Lead |
| DQ-8 | D03 | Em đã nộp rồi rời lớp; em không làm bài | Rời lớp: vẫn chấm. Không làm: không vào hàng chấm, không chặn công bố | PO |
| DQ-9 | B06 | Ngưỡng mờ và tối | Mục 2.2; Dev đo rồi ghi số | Dev |

## 5. Bản đồ tiêu chí
| Story | AC → mục |
|---|---|
| A05 | 01 → 1.2 · 02 → 1.2, 1.3 · 03 → 1.2 · 04 → 1.2 · 05 → 1.3 |
| B06 | 01 → 2.1, 2.3 · 02 → 2.4 · 03 → 2.3 · 04 → 0, 2.4 · 05 → 2.5 · 06 → 2.6 (TBD) |
| D03 | 01 → 3.1, 3.2 · 02 → 3.2 · 03 → 3.2 · 04 → 3.3 · 05 → 3.4 · 06 → 3.2 |

## Căn cứ quyết định
- Giữ cấu trúc và tiền tố `dt-` của đề thi bản 1; lấy phần chụp ảnh của s5e4 thay vì viết mới.
- Giả định: đường API thang, ảnh, chấm chưa đặc tả (DEVREADY mục 6), khung màn này không phụ thuộc tên đường.
- Độ tin cậy: khá. Chưa dựng mock, chưa đo bề rộng 390 px, chưa thử iPhone thật.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 02/01/2027 | Tạo: khung màn A05, B06, D03, trạng thái, testid, DQ-1…9 | (Designer) Heather |
