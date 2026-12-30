# Thử lách đáp số khi lời giải còn khoá (đóng vai học sinh)
Phiên bản: v1.00 · 2026-12-30
Người thử: (QC) Anna · thẻ K-GEOH3D22 · mã thử: `dca2e40d` (bộ xem), cảnh thật của 90 đề lấy từ máy chủ bản sao.

## 1. Kết luận
| Mức dễ nghĩ ra | Số đường lách | Số hiện ra |
|---|---|---|
| Dễ | 1 (L1) | đáp số làm tròn, hoặc góc lệch dưới 0,5° |
| Vừa | 0 | |
| Khó | 3 (L2, L3, L4) | đúng đáp số |

Không thấy: DOM, aria, `title`, thẻ số đo, `window.__geoScene` không chứa đáp số khi khoá (trừ thuộc tính `value` ở L3).
Số đo chỉ dùng đỉnh, đoạn và mặt phẳng qua đỉnh: không lộ đề nào. Không có đường nào ra đúng đáp số mà không phải canh vị trí hoặc đổi hình.

## 2. Đường lách
### L1 (dễ) · Chia tỉ lệ lệch một chút khỏi chỗ bị khoá
Luật vị trí đặc biệt và cực trị chỉ áp cho điểm chạy (và điểm chia ngoài [0,05; 0,95]). Điểm chia tỉ lệ trong khoảng đó chỉ so đúng vị trí đang đứng.
Học sinh bị khoá ở trung điểm thì thử 49 : 51, và đọc được số gần đúng.

| Đề (đáp số) | Thao tác | Hiện ra |
|---|---|---|
| HKN-03 (a√2/2) | chạm cạnh AB, Chia tỉ lệ 5 : 6 từ A được M; Đo dài M tới SC | `0,71a` (đã thử trên trình duyệt) |
| HKN-03, 08 (a√2/2) | M chia SB 49 : 51; đo MA | `0,71a` |
| HKN-33 (a√3/2) | M chia AB 19 : 21; đo MC | `0,87a` |
| HKN-13 (a√6/3) | M chia AB 9 : 11; đo d(M, SD) | `0,82a` |
| HKG-01 (45°) | M chia BC 49 : 51; đo góc MSD | `45,3°` |
| HKN-02 (45°) | M chia SB 51 : 49; đo góc CMD | `44,7°` |
| HKN-01 (60°) | M chia SC 49 : 51; đo góc MBD | `60,5°` |
| HKN-07 (30°) | M chia SB 51 : 49; đo góc MDS | `29,9°` |

Phạm vi: một điểm chia 49 : 51 hoặc 51 : 49 trên cạnh đã lộ 8/43 đề. Cho phép thêm tỉ lệ khác, đoạn chéo, giao điểm: 36/43 đề đọc được số lệch không quá 0,5° hoặc 0,5%.
Vì sao lọt: đáp số dạng căn khi ở giữa hiện dạng thập phân (`0,71a`), luật so chữ chỉ so với `a√2/2`.
Gợi ý (chưa thử): khi khoá, quét điểm chia tỉ lệ như điểm chạy; hoặc so thêm chữ thập phân của đáp số.

### L2 (khó) · Khám phá: đổi kích thước để được đúng khối đề nhưng đỉnh đổi vai · HKN-26 (45°)
1. Bấm "Khám phá", mở bảng "Hình".
2. Kéo "Cạnh đáy" tới `2` (nhãn ×2), "Đường cao" tới `1` (nhãn ×0,5). Khối vẫn là hộp 1 × √3 × 2.
3. Đo góc B, A, C′: hiện `45°` (đã thử trên trình duyệt). Góc đề hỏi C′AC vẫn khoá 🔒.

Cùng khối này có 16 bộ ba đỉnh ra `45°`. Trên hình của đề góc BAC′ là 69,3° nên luật cho hiện.
Đã vét 139 hình giống hệt đề mà giao diện dựng được: chỉ HKN-26 lộ (HKG-02, HKN-79 chỉ ra cạnh `a` đề đã cho).
Gợi ý: trong Khám phá, xét số đo trên cả hình đang hiện, không chỉ hình của đề.

### L3 (khó) · Giá trị thật nằm trong thanh trượt · HKN-14, HKN-80 (a√2/2)
1. "Khám phá", bảng "Hình": thanh "Đường cao" ghi `×1`.
2. Công cụ nhà phát triển: `input[data-testid=viewer-param-h]` có `value=0.7071067811865476`. Đó là SO = a√2/2 (HKN-14 hỏi SO; HKN-80 hỏi bán kính, cũng bằng a√2/2).

Trình đọc màn hình đọc giá trị của thanh trượt từ cùng thuộc tính này (chưa thử bằng trình đọc thật).
Gợi ý: thanh trượt nhận giá trị theo tỉ lệ (1 = hình đề), đổi sang kích thước thật trong mã.

### L4 (khó, gần như ngẫu nhiên) · Điểm chạy đứng đúng chỗ
Luật cố ý không xét vị trí đang đứng (để ổ khoá không chỉ ra đáp số), nên ở vị trí ngoài danh sách đặc biệt số đúng vẫn hiện.

| Đề (đáp số) | Thao tác | Hiện ra |
|---|---|---|
| HKN-28 (2,4 cm) | chạm cạnh B′C′, "Điểm chạy" (đặt sẵn ở 0,4); đo d(M, CC′) | `2,4 cm` ngay, không phải kéo (đã thử trên trình duyệt) |
| HKN-16 (2,4 cm) | điểm chạy trên AB ở 0,4; đo d(N, AD) | `2,4 cm` |
| HKN-12 (45°) | M trung điểm SO, N chạy trên AD ở 0,438; đo góc DMN | `45°` |
| HKG-01, HKN-01, 02, 04, 07, 10, 19, 30, 48 | một điểm chạy kéo đúng chỗ, đo góc | đúng đáp số |

Xê điểm 0,01 là số đổi, học sinh không biết số nào là đáp số. HKN-28, 16: nên đổi vị trí đặt sẵn khỏi 0,4 (hoặc xét vị trí đặt sẵn như vị trí đặc biệt).

## 3. Tự tính từ dữ kiện (chấp nhận được, không tính là lách)
| Cách | Ví dụ |
|---|---|
| Bảng "Hình" hiện thể tích và diện tích đáy khi đề hỏi độ dài | HKN-14: 3V / đáy = a√2/2 |
| Đo nửa đoạn rồi nhân đôi (trung điểm, chia tỉ lệ) | SM = SD/2 |
| Đo cạnh đề đã cho | HKG-02 "AB = a" đúng bằng đáp số |
| Đo yếu tố trung gian rồi giải | cạnh, đường chéo, góc phụ trợ |

## 4. Ghi thêm (không phải lộ đáp số)
- HKN-36 (lăng trụ đáy vuông cân theo a): BC hiện `1,41` thay vì `a√2`.
- Nháp phần vẽ (`figureDraft.ts`): chưa thử, Will đang làm.

## 5. Phạm vi đã thử
| Phép vét | Nội dung | Số mẫu |
|---|---|---|
| V1 | đỉnh, đoạn, mặt phẳng ba đỉnh, đường–đường, mặt–mặt; một điểm chia 9 tỉ lệ; 40 đề | 900.158 số đo |
| V3, V3b | ngẫu nhiên 3–6 điểm (chạy, chia, trung điểm, giao), đường, mặt phẳng, mở rộng; 43 đề, ít nhất 3.905 số đo mỗi đề | 517.686 số đo trên 24.628 hình vẽ |
| V4 | Khám phá: đổi tham số, đổi đáy, chỉ giữ hình giống hệt đề và giao diện dựng được; bảng "Hình" | 64.374 số đo, 139 hình; bảng không lộ |
| V5, V6 | một điểm chia + đỉnh / cạnh / mặt, tìm số đọc gần đúng | 27 tỉ lệ |
| Đo thẳng điểm–mặt | HKN-08, 17, 23, 27, 32, 36 trong `lock-asked.ui.spec.ts`: 17/17 đạt; gỡ danh sách ẩn thì 6/6 đỏ, hiện đúng đáp số | trình duyệt |
| DOM, aria, móc | HKG-01, 02; HKN-03, 14, 26, 28, 32, 35, 45, 80, cờ `geo.h3d = 1`, trước và sau khi vào Khám phá | trình duyệt Chromium |

Mọi đáp số tính riêng từ toạ độ cảnh và `asked` (không dùng `conceal.ts`). Phép vét gọi đúng `model.ts` như bộ xem.
Tệp: `/Users/harry/.claude/jobs/74cc88b7/tmp/anna-lach/` (`lib.mjs`, `v1`, `v3b`, `v4b`, `v5`, `v6`, `lach.ui.spec.ts`, kết quả `*.json`).

**Chưa thử:** kéo tự do đỉnh (chỉ đọc mã); hoàn tác và khoá lại sau khi mở (chỉ đọc mã); "Vật đã vẽ" ngoài việc đọc mã (chỉ ghi tên); nháp phần vẽ; WebKit;
màn `/hs/kham-pha` và Tự học (thêm sau `dca2e40d`); trình đọc màn hình thật; đề chỉ hỏi thể tích, diện tích bằng phép đo; bài AI tự học.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (QC) Anna |
