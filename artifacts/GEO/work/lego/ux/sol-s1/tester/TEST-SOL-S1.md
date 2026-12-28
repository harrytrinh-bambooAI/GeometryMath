# TEST-SOL-S1 · Bấm thử màn lời giải chia bước trên app thật
Phiên bản: v1.00 · 2026-12-28 · (Tester) Anna · thẻ K-GEOSOL77

## Cách chạy
- App chạy cục bộ (`app/scripts/e2e.sh`, CSDL e2e, nạp kho: 3.466 bài, 3.465 lời giải, 0 dòng bị từ chối), worktree `geo-input-lego`, HEAD lúc chạy `c1e2765`/`e5dff52`.
- Spec khám phá tạm, đã xoá sau khi chạy. Chromium 1280 (20 bài), WebKit iPad (2 bài). Ảnh là khối chi tiết bài `s2e4-lego-detail`, đường dẫn: thư mục này, `<mã bài>.png`.
- Trong lúc chạy, dữ liệu `items/lop11.jsonl`, `items/lop11d6.jsonl` được người khác sửa (chưa commit): đáp án `lop11-119` và `l11d6-89`. Đã nạp lại và chụp lại 2 bài (`*-retest.png`).
- Số bước theo thẻ nguồn, thứ tự `sid`, thẻ kết quả: so bằng script với `solutions/source|ai` (gộp theo ý). Tất cả 20 bài khớp.

## Bảng 18 bài
Cột: 1 dòng đầu khối · 2 băng cảnh báo · 3 thẻ nguồn / số bước · 4 công thức, chữ · 5 kết quả không lặp, không lộ nội bộ · 6 dễ hiểu nhầm. NX = nhận xét (mục dưới).

| # | Mã bài (ảnh `.png` cùng tên) | 1 | 2 | 3 (Từ tài liệu + AI soạn) | 4 | 5 | 6 | Phán quyết |
|--|--|--|--|--|--|--|--|--|
| 1 | lop11c7-ttsv-p15-vd16 | Đạt | Đạt (toàn tài liệu) | Đạt 9+0 | Đạt | Đạt | Đạt | Đạt |
| 2 | thithu-2025-haugiang1-tn4 | Đạt | Đạt (toàn AI) | Đạt 0+3 | Đạt | Đạt | Đạt | Đạt |
| 3 | l11d4-15 (+ `-webkit`) | Đạt | Đạt (ý d) | Đạt 8+5 | Đạt | Đạt | NX-05 | Đạt |
| 4 | lop11-056 | Đạt | Đạt (ý a) | Đạt 9+4 | Đạt | Đạt | NX-01 | Đạt, có nhận xét nặng |
| 5 | ck5-t1 | Đạt | Đạt (một ý) | Đạt 1+3, thứ tự đúng | Đạt | Đạt | NX-07 | Đạt |
| 6 | l11d3-11 | Đạt | Đạt (ý c) | Đạt 13+4 | Đạt | Đạt | NX-06 | Đạt |
| 7 | lop11-119 (+ `-retest`) | Đạt | Đạt (toàn AI) | Đạt 0+9 | Đạt | **Lỗi** BUG-S1-01 | NX-08 | **Lỗi** (đã sửa dữ liệu, retest đạt) |
| 8 | cd6-kn33-22 | Đạt | Đạt | Đạt 5+0 | Đạt | Đạt ("chứng minh" một lần) | Đạt | Đạt |
| 9 | oxyz-064 | Đạt | Đạt | Đạt 7+0 | Đạt | Đạt | NX-02 | Đạt, có nhận xét nặng |
| 10 | l11d6-89 (+ `-retest`) | Đạt | Đạt | Đạt 2+0 | Đạt | Đạt | NX-03 | Đạt, có nhận xét nặng |
| 11 | thithu-2025-thanhhoa2-p7-phaniicau2 | Đạt | Đạt (ý d) | Đạt 3+6 | Đạt | Đạt | Đạt | Đạt |
| 12 | lop11-196 (TN có hình) | Đạt | Đạt | Đạt 2+0 | Đạt | Đạt | NX-07 | Đạt |
| 13 | l11d6-35 (dài, 32 bước) | Đạt | Đạt | Đạt 32+0 | Đạt | Đạt | NX-09 | Đạt |
| 14 | ck5-g1 (`cases`, + `-webkit`) | Đạt | Đạt | Đạt 7+0 | Đạt | Đạt | NX-07 | Đạt |
| 15 | l11d7-17 (lô d7) | Đạt | Đạt | Đạt 5+0 | Đạt | Đạt | Đạt | Đạt |
| 16 | lop11c7-cdqhvgtk-p124-c21chot (chép PDF) | Đạt (đúng PO-99: nhãn trang 124, lời giải trang 125) | Đạt | Đạt 4+0 | **Lỗi** BUG-S1-03 | Đạt | Đạt | **Lỗi** |
| 17 | thithu-2025-phuyen-p2-phaniicau2 (AI đợt 1, `de-mau-thuan`) | Đạt | Đạt (toàn AI) | Đạt 0+14 | Đạt | Đạt | NX-10 | Đạt |
| 18 | oxyz-027 (Oxyz tự luận) | Đạt | Đạt | Đạt 6+0 | **Lỗi** BUG-S1-04 | Đạt | NX-07 | **Lỗi** |

Xem thêm ngoài 18: `oxyz-023` (Oxyz đúng/sai) đạt cả 5 mục; `oxyz-033` (tự luận, cờ nghi đáp án) đạt mục 1–5, xem NX-04.

Băng chép nguyên văn:
- Toàn tài liệu: `Lời giải theo đề gốc`
- Toàn AI: `Lời giải của AI — cần thầy cô kiểm lại`
- Trộn nhiều ý: `Có phần AI soạn (ý d) — thầy cô kiểm lại các bước gắn thẻ "AI soạn"` (tương tự ý a, ý c)
- Bước AI chèn trong bài một ý (ck5-t1): `Có phần AI soạn — thầy cô kiểm lại các bước gắn thẻ "AI soạn"`; dòng đầu khối có "· có bước AI bổ sung".

## Lỗi
| Mã | Mức | Bài · ảnh | Mô tả | Kỳ vọng theo | Trạng thái |
|--|--|--|--|--|--|
| BUG-S1-01 | vừa | lop11-119 · `lop11-119.png` | Ô "Đáp số" hiện `AD, BE, CF (theo lời giải nguồn)`: lộ ghi chú nội bộ, sai đáp án (đề không có D, E, F), trái với kết quả `HA, HB, HC` của khối AI ngay dưới | không hiện thông tin nội bộ (mục 5 brief); PO-86 | Dữ liệu đã được sửa trong cây làm việc (chưa commit), retest đạt `lop11-119-retest.png` |
| BUG-S1-02 | vừa | 13 bài trong `items/`, ví dụ `lop11-180`, `cd6-tl90-79`, `lop11c7-tt-p102-c41` | Trường đáp số còn ghi chú kiểu `(theo nguồn…)`, `(lời giải nguồn chỉ tính…)`, `có vẻ lỗi in`; cùng loại với BUG-S1-01. Tìm bằng quét chữ, CHƯA xem trên màn từng bài | như trên | Mở, giao đội dữ liệu |
| BUG-S1-03 | nhẹ | lop11c7-cdqhvgtk-p124-c21chot · `lop11c7-cdqhvgtk-p124-c21chot.png` | Tên nguồn cụt chữ đề: `… trang 124, Câu 21: Cho t`, hiện ở dòng đầu khối và dòng "Nguồn". Quét: 41 nhãn cùng dạng `Câu N: …` | PO-86 / PO-99 (`source_label` là tên nguồn) | Mở, dữ liệu |
| BUG-S1-04 | vừa | oxyz-027 · `oxyz-027.png`, ý a bước 2 | Trong `cases` có phân số `\dfrac`, hai dòng đè nhau: mẫu số "2" của `t = 1/2` chạm tử số "17" của `t = 17/6` | BR hiển thị công thức (mục 4 brief) | Mở. Gợi ý Dev FE: giãn hàng `cases` (KaTeX `\arraystretch`) |

## Nhận xét (không tự phán lỗi vì SOL-S1 không quy định)
Nên xử lý trước khi phát hành (NX-01…04): thẻ "Từ tài liệu" và dải xanh đi cùng hai đáp số khác nhau, không có cảnh báo. PO-87 (SOL-S2, chưa làm) là chỗ cảnh báo lệch. Có 22 lời giải tài liệu mang cờ `nghi-dap-an-nguon-sai`; cờ có trong phản hồi API nhưng màn chưa hiện.
- NX-01 lop11-056 ý b: dòng kết quả `8a√22/33 · Vậy d = … = 8a√2/33.` gắn "Từ tài liệu"; bước 8, 9 ghi √2, ô đáp số ghi √22 (Tester tính lại OK = 2a√22/33, tài liệu in thiếu). Giá trị `8a√22/33` không có trong tài liệu nhưng mang thẻ "Từ tài liệu".
- NX-02 oxyz-064: `Kết quả: 6,5 · Đáp án: 6,9` gắn "Từ tài liệu"; bước 7 ra ≈ 6,9; ô đáp số 6,5 tô xanh, "Lời giải theo đề gốc". 6,5 là số do QC tính lại.
- NX-03 l11d6-89: sau khi đáp số đổi B → C, màn hiện `Đáp số: C` (xanh), `Kết quả: B · Chọn đáp án B` và "Khớp đủ" / "Lời giải theo đề gốc" (`l11d6-89-retest.png`). Thầy cô không biết tin cái nào; bước 2 của tài liệu ("cả ba khẳng định đều đúng") là chỗ sai.
- NX-04 oxyz-033: bước 8 của ý a, b ra toạ độ khác dòng kết quả (ví dụ bước ghi `A3(2;4;−3)`, kết quả `A3(2;4;3)`; bước ghi `A5(−2;4;−3)`, kết quả `A5(2;−4;3)`), tất cả cùng thẻ "Từ tài liệu". Đề ý c hỏi điểm `M` nhưng đề chỉ có `A`.
- NX-05 l11d4-15: đề dùng điểm P và (MNP), lời giải tài liệu ý b, c dùng E và (MNE) mà không giới thiệu E.
- NX-06 l11d3-11: ý a kết bằng "Nên đáp án A, C đúng" (tài liệu) trong khi ý c ghi AI soạn: thầy cô có thể hiểu ý c cũng từ tài liệu. Ý d bước 3 in `√(a²+b²)` thay cho `√(a²+x²)` (lỗi in của tài liệu hoặc lỗi chép, chưa đối PDF).
- NX-07 Dòng kết quả lặp ý (không lặp nguyên văn): `A · A. 30°`, `B · Chọn B`, `C · Chọn đáp án C`, `Đ · Đúng`, `Bắn trúng · Do đó viên đạn … bắn trúng …`.
- NX-08 Bài toàn AI vẫn có dòng cuối `Nguồn: <tài liệu>` (nguồn của đề), có thể bị hiểu là nguồn lời giải.
- NX-09 l11d6-35 ý a bước 16: `√(HA'²+HK²) = (a/4)² + (5a√3/12)² = a√61/6`, thiếu dấu căn ở vế giữa; bước 17 lại ra `a√21/3`. Chưa đối PDF để biết do tài liệu hay do chép. Tất cả mang thẻ "Từ tài liệu".
- NX-10 phuyen ý b bước 2: `\vec{A'D'}` vẽ mũi tên ngắn, lệch (nên `\overrightarrow`, dữ liệu). Cờ `de-mau-thuan` không hiện trên màn (thuộc S2).

## Kiểm chung
- Học sinh gọi API chi tiết bài `l11d4-15`: **403** `FORBIDDEN` (giáo viên 200), chạy ở cả chromium và webkit. Đạt.
- WebKit (`l11d4-15`, `ck5-g1`): cùng chữ, cùng số bước, công thức hiển thị; khác duy nhất là xuống dòng do khung hẹp hơn (hàng nút xuống 2 dòng). Đạt.
- Toàn bộ 20 bài: không lộ mã LaTeX thô, không `.katex-error`, không thấy tràn ngang khung; không thấy `note`, tên tệp `.jsonl`, tên model, "QC", "bản mù" trong khối.

## Chưa kiểm
- Đối chiếu chữ lời giải với PDF gốc; tính đúng toán của các lời giải (chỉ nhắc chỗ thấy khi đọc ảnh).
- Nút "Tôi đã kiểm, đúng", "Báo sai", "Dùng bài này"; điện thoại (iPhone, Pixel); thẻ gợi ý.
- 18 bài còn lại chưa chạy trên WebKit.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|--|--|--|--|
| v1.00 | 2026-12-28 | Tạo: 18 bài + 2 bài xem thêm, 4 lỗi, 10 nhận xét | (Tester) Anna |
