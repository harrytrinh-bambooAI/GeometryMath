# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.01 · 2026-12-30
Người thử: (QC) Anna · thẻ K-GEOH3D36 (lượt hai; lượt một K-GEOH3D22) · mã thử: `18d6fb95` (máy chủ và bộ xem), cảnh thật của 90 đề.

## 1. Kết luận: CHƯA KÍN
L1, L2, L3 của lượt một đã đóng thật. Còn hai đường lách mới.

| Đường | Mức dễ | Phạm vi | Em được gì | Ca màn |
|---|---|---|---|---|
| L5 ổ khoá thành phép thử đoán | Vừa: chỉ dùng nút trên màn, phải có số để đoán | Khám phá: "Đặt theo đề" 36/43 đề đo được; thanh trượt 12/43 | biết số đang đoán có đúng đáp số không | `HKN-16: Đặt theo đề…` |
| L6 nháp sửa tay | Khó: cần công cụ nhà phát triển | ít nhất 3 đề (HKN-03, 08, 79), đề độ dài | đáp số làm tròn (`0,71a`) | `HKN-03: nháp sửa tay…` |

Cả hai ca đánh dấu `test.fail` kèm mã K-GEOH3D36: đang đỏ đúng như mô tả; sửa xong thì ca "đạt ngoài dự kiến" và phải bỏ dòng đánh dấu.
L5 có hai nhánh (bảng và thanh trượt); ca màn chỉ canh nhánh bảng, nhánh thanh trượt mới thử bằng phép vét.
`lock-asked.ui.spec.ts`: Chromium và WebKit, 38/38 đúng kỳ vọng (34 đạt, 4 đỏ đã đánh dấu). Kịch bản chặn nhầm không tính ở đây.

Đợt 1 chỉ coi là kín với: đo trên hình của đề bằng công cụ trên màn (đỉnh, đoạn, mặt phẳng, điểm chia, điểm chạy, giao điểm), bảng "Hình", mục "Số đo", DOM, hoàn tác và khoá lại.

## 2. Đường lách còn mở
### L5 (vừa) · Ổ khoá bật nghĩa là đoán trúng · HKN-16, d(O, (SBC)) = 2,4 cm
1. "Khám phá", chạm A rồi B, bảng ghi `AB =`, gõ `2,64`, "Thêm". Đo dài AB: hiện `2,64 cm`.
2. Làm lại, gõ `2,4`. Đo dài AB: 🔒. Vậy 2,4 là đáp số.

AB là số em vừa gõ, không phải đại lượng đề hỏi; khoá nó không giấu thêm gì mà chỉ xác nhận phép đoán. Góc cũng vậy: HKG-01 (45°) đặt góc ASC = 45 thì 🔒, = 52 thì hiện `52°`.
Thanh trượt cùng kiểu: kéo tới đúng một vạch thì số đo đang hiện đổi thành 🔒 (HKN-26: "Cạnh đáy" ×2, góc BAB′ khoá, đáp số 45°).
Đáp số sách giáo khoa ít lựa chọn (30/45/60/90°, a√2/2, a√3/2, a√6/3…) nên thử được trong vài phút.
Nguyên nhân: sửa L2 bằng cách so GIÁ TRỊ đáp số với mọi số đo trên hình đã đổi (`model.ts`, hàm `concealed`).
Gợi ý (chưa thử): bài còn khoá thì trên hình đã đổi khoá mọi số đo trừ dữ kiện đề cho, không phụ thuộc đáp số. Khi đó ổ khoá không còn mang tin.
Đề dính qua bảng (36): HKG-01, HKG-06, HKN-01, HKN-02, HKN-03, HKN-04, HKN-05, HKN-06, HKN-07, HKN-08, HKN-09, HKN-10, HKN-11, HKN-12, HKN-13, HKN-14, HKN-15, HKN-16, HKN-17, HKN-20, HKN-22, HKN-23, HKN-25, HKN-26, HKN-27, HKN-28, HKN-29, HKN-32, HKN-33, HKN-35, HKN-36, HKN-45, HKN-50, HKN-79, HKN-80, HKN-83.
Đề dính qua thanh trượt (12): HKG-06, HKN-01, HKN-02, HKN-05, HKN-07, HKN-16, HKN-26, HKN-28, HKN-30, HKN-35, HKN-45, HKN-79.

### L6 (khó) · Nháp sửa tay: điểm khai "trung điểm" đặt lệch
1. HKN-03: đặt trung điểm M trên SB (khoá đúng: đo MA ra 🔒).
2. Công cụ nhà phát triển, `localStorage` khoá `geo.h3d.draft:…`: sửa `steps[0].def.u` thành `0.49`, tải lại trang.
3. Đo MA: hiện `0,71a` (đáp số a√2/2).

Vì sao lọt: `figureDraft.ts` nhận `src: 'mid'` với `u` bất kỳ; luật ẩn không coi điểm `mid` là điểm trượt.
Gợi ý (chưa thử): đọc nháp thì `mid` buộc `u = 0,5`. Ai dùng được công cụ nhà phát triển cũng tự tính được từ toạ độ nên để mức thấp.

## 3. Kiểm lại L1, L2, L3 và các hướng chưa thử ở lượt một
| Việc | Cách thử | Kết quả |
|---|---|---|
| L1 điểm chia lệch tỉ lệ | V5: một điểm chia 27 tỉ lệ, tìm đúng chữ đáp số làm tròn, mọi đề độ dài | 0 đề (trước: lộ). Đóng |
| L1 quét rộng | V1: 404.036 số đo, 43 đề, tỉ lệ 1:1, 49:51, 2:3, 1:9 (lượt một 900.158 mẫu, 9 tỉ lệ) | chỉ còn số gần đúng ở 49:51 / đoạn trùng hợp (đã chấp nhận) và cạnh `a` đề cho |
| L2 Khám phá đổi vai đỉnh | V4: 64.374 số đo, 139 hình giống hệt đề; HKN-26 góc BAC′ | khoá; chỉ còn cạnh `a` đề cho. Đóng |
| L3 thanh trượt mang giá trị thật | `ratioSliders` trên mọi đề độ dài | không thanh nào mang đáp số. Đóng |
| L4 điểm chạy đúng chỗ | đã chấp nhận | không tính |
| Đo lúc mở rồi khoá lại (hoàn tác giữ số đo cũ) | 27 đề, mức mô hình | khoá lại đúng; 2 trường hợp hiện là `AB = a` đề cho |
| Mục "Số đo" khi khoá | mọi đề, mức mô hình | chỉ hiện đúng chữ trong thẻ dữ kiện |
| "Đặt theo đề" dò đại lượng hỏi | đọc `given.ts` | từ chối trước khi nhìn tới số nhập; không lộ qua câu báo khớp / mâu thuẫn |
| "Đặt theo đề": tham số suy ra, thanh trượt, danh sách dữ kiện, hoàn tác | đọc `given.ts`, `GivenPanel.tsx`, `useH3d.tsx` | chỉ hiện chữ em đã gõ; thanh ứng với đại lượng hỏi bị giấu số (chưa thử trên trình duyệt) |
| "Chọn vật phía sau" | đọc mã | chỉ đổi vật đang chọn, số đo vẫn qua cùng luật |
| Nháp: tải lại, hai em chung máy | đọc `figureDraft.ts`, `draftPurge.ts` | nháp chỉ chứa phép dựng, không số đo, khoá theo người và bài |
| `/hs/kham-pha`, Tự học | đọc mã | hình mẫu không gắn đề; em tự dựng lại đề là đã chấp nhận |
| HKN-36 đỏ trên WebKit | chạy hai trình duyệt | ca viết sai, không lộ: thẻ dữ kiện đè đỉnh B trên iPad; đổi đối chứng sang B′C′ = `a√2` (commit `9a4bb9f7`) |

Ghi thêm (không phải lộ đáp số): trên iPad thẻ dữ kiện ở góc dưới trái che đỉnh B của HKN-36, chạm B không ăn.

**Chưa thử:** kéo tự do đỉnh trên màn rồi về "Hình của đề" (chỉ đọc mã); hai tài khoản thật trên một trình duyệt; trình đọc màn hình thật; bài AI tự học; công cụ đợt 2 trở đi.

Mọi đáp số tính riêng từ toạ độ cảnh và `asked` (không dùng `conceal.ts`). Kịch bản: `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-lach2/` (`v1`, `v4b`, `v5`, `v7` phép thử đoán, `v8`, `v10`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 2026-12-30 | K-GEOH3D36: L1–L3 đã đóng; thêm L5, L6; thử bảng "Đặt theo đề"; ca HKN-36 WebKit | (QC) Anna |
| v1.00 | 2026-12-30 | Bản đầu (K-GEOH3D22, mã `dca2e40d`): L1–L4; chi tiết trong git `6fcac9b1` | (QC) Anna |
