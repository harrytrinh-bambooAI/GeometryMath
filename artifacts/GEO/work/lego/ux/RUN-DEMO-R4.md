# Kết quả kiểm trước demo, lượt 4: nhãn "Sắp có" / "Thử nghiệm" và ba hành vi máy chủ mới
Phiên bản: v1.00 · 2026-12-26 · (Tester) Anna · thẻ K-GEODEMO9

## 1. Kết luận
**25 Đạt · 1 Trượt · 0 Chặn trên 26 ca.** Ca trượt là D2: "đừng ra bài trắc nghiệm" bị bỏ qua, gợi ý đầu vẫn là trắc nghiệm (BUG-LEGO-30). C3 đạt đúng quy tắc máy chủ nhưng trên màn người báo sai không bấm được "đúng" (BUG-LEGO-29). Khi quay hoặc giới thiệu: đừng nói kho loại được bài trắc nghiệm.

**Môi trường.** Worktree `geo-input-lego`, mã `c272742`, jar và `web/dist-e2e` có sẵn (không tệp nguồn nào mới hơn); profile dev, CSDL `geo_e2e`, cổng 54329 / 6389 / 8080 / 5173; Chromium không cửa sổ 1440 px; **AI giả lập**. Kho Lego 3057 mục. Đã `stack-down.sh`, bốn cổng trống. Không sửa mã, không commit.

**Bằng chứng.** `artifacts/GEO/evidence/demo-r4/<ca>/`: ảnh `.png` khoanh đỏ, chữ trên màn `.txt`, `checks.json`, `http.json`. Script: `/Users/harry/.claude/jobs/74cc88b7/tmp/anna/` (ngoài repo).

## 2. Bảng 26 ca
| Ca | Nội dung (mục NOT-READY) | Kết quả | Thấy gì | Ảnh (trong `demo-r4/`) |
|---|---|---|---|---|
| A01 | 1 · Tổng quan `/hs`, `/gv` | Đạt | Lối tắt lời thường, không mã nội bộ / số màn; 6 + 8 lối tắt mở được | `A01/` |
| A02 | 2 · "Giao bài" sau chốt đề | Đạt | Nhãn "Sắp có", `aria-disabled`, chú giải; bấm cưỡng bức + Enter không đổi màn, không gọi ghi | `A02/giao-bai.png` |
| A03 | 3 · "Đề xuất vào Kho chung" | Đạt | Như A02 | `A03/kho-chung.png` |
| A04 | 4 · "Sửa lời giải" | Đạt | Như A02 | `A04/sua-loi-giai.png` |
| A05 | 5 · Thẻ "Dựng tay" | Đạt | Nhãn "Sắp có", khoá, bấm không có gì xảy ra | `A05/dung-tay.png` |
| A06 | 6 · Nhập tệp có lý thuyết | Đạt | "Phần lý thuyết hiện chưa được hỗ trợ", không còn chữ "chặng"; đoạn lý thuyết không thành mục (không có nhãn, đúng đề xuất) | `A06/ly-thuyet.png` |
| A07 | 7 · Liên kết đăng nhập bằng mã người dùng | Đạt | Có ở màn giáo viên và Vào lớp; bấm tới màn đăng nhập, có "Tạo tài khoản" | `A07/` |
| A08 | 8 · Bài hình phẳng | Đạt | Không liên kết nào trên 13 trang học sinh đã duyệt; gõ thẳng mã giả ra câu báo, không trắng | `A08/` |
| A09 | 9 · Hình mẫu | Đạt | Không liên kết nào (giáo viên 28 trang, học sinh 13 trang) | `A09/` |
| A10 | 10 · Nhãn lời giải | Đạt | Như A08 | `A10/` |
| A11 | 11 · Danh sách soát lời giải | Đạt | Không mục / liên kết tới danh sách; gõ thẳng thì màn chạy (đúng "giữ nguyên") | `A11/` |
| A12 | 12 · Lịch sử hỏi đáp lớp | Đạt | Không liên kết nào; gõ thẳng không trắng | `A12/` |
| A13 | 13 · Soạn đề từ tài liệu | Đạt | Như A12 | `A13/` |
| A14 | 14 · Lỗi sai của lớp | Đạt | Không liên kết nào, kể cả giáo viên đang có bài chấm thật; không chỗ nào trong mã web dẫn tới | `A14/`, `A14-du-lieu/` |
| A15 | 15 · Rubric, Bài chấm, Hàng chờ, Nộp bài, Kết quả | Đạt | Cờ bật: 5 mục "Thử nghiệm", mở được. Cờ tắt (khởi động lại máy chủ): ẩn mục, gõ thẳng ra "Tính năng chưa bật" | `A15/`, `A15-co-tat/` |
| A16 | 16 · AI đề xuất điểm | Đạt | Bài có đề xuất AI thật sự (giả lập) hiện nhãn "Thử nghiệm"; tắt riêng cờ AI chấm thì "Tính năng chưa bật" | `A16/`, `A16-co-ai-tat/` |
| A17 | 17 · Dòng "Đang dùng câu trả lời mẫu" | Đạt | Có ở 8 màn AI đã mở (giáo viên 4, học sinh 4), không có ở Kho đề. Chưa kiểm chiều "AI thật thì không hiện" | `A17/` |
| A18 | 18 · Lối song song có dòng ghi chú | Đạt | Đủ 5 màn: Bộ bài, Xem nhanh, Theo dõi, Thông báo (em nhận), Trợ lý · Thông báo (thầy cô soạn) | `A18/` |
| B1 | "bài khác" | Đạt | "hình chóp, tính thể tích" (166 bài): 12 bài kế, không trùng, màn đổi theo | `B1/` |
| B2 | "xem thêm" | Đạt | 12 bài kế nữa, không trùng hai trang trước. Danh sách 29 bài thì trang cuối còn 5 (đúng) | `B2/` |
| B3 | Không gọi AI | Đạt | `ai_call_log` không tăng sau hai lệnh | `B3/` |
| C1 | Báo sai → 0/3 + cảnh báo | Đạt | Đang 2/3, báo sai thì 0/3, còn đúng sau tải lại; giáo viên khác thấy và bấm kiểm lại được | `C1/` |
| C2 | Đủ 3 lượt đúng thì gỡ | Đạt | 1/3, 2/3 vẫn cảnh báo; lượt 3 gỡ, nhãn "đã được 3 thầy cô kiểm"; người thứ năm mở không thấy "4/3" (nút đã khoá) | `C2/` |
| C3 | Người báo đổi sang "đúng" một mình | Đạt (ghi chú) | Cảnh báo chưa gỡ, 1/3. Đổi bằng lệnh API mà màn dùng, vì nút trên màn bị khoá (BUG-LEGO-29) | `C3/` |
| D1 | "chóp tứ giác đều, không cần bài thực tế" | Đạt | Sau khi trả lời "tính thể tích": 12 gợi ý không có bài thực tế; đối chứng xin bài thực tế thì Louvre đứng đầu | `D1/` |
| D2 | "đừng ra bài trắc nghiệm" | **Trượt** | 3 bài đầu đều trắc nghiệm, không có lời báo là chưa lọc được (BUG-LEGO-30) | `D2/` |

## 3. Bug mới
### BUG-LEGO-30 · Vừa · "đừng ra bài trắc nghiệm" bị bỏ qua mà không nói
- Tái hiện: đăng nhập giáo viên, `/gv/soan-de`, gõ "đừng ra bài trắc nghiệm", rồi "chóp tứ giác đều, tính thể tích" (gõ gộp một câu cũng vậy).
- Mong đợi: gợi ý đầu không phải trắc nghiệm, hoặc ít nhất nói rõ kho chưa lọc theo loại câu (như đã làm với mức độ).
- Thực tế: đầu danh sách `ck5-v17`, `ck5-v2`, `ck5-v40` đều là trắc nghiệm (`lego_item.format = TN`, có A/B/C/D); `suggestionNote` trống. Cả trang 12 bài có 7 bài TN.
- Nguyên nhân đọc được: `LegoParser.NEGATED` / `NEG_OBJ` không có "trắc nghiệm"; chỉ bài thực tế được xếp theo ý phủ định (`LegoSessionService.ranked`). Contract §8 cũng chỉ hứa "thực tế".

### BUG-LEGO-29 · Nhẹ · Người đã báo sai không đổi được sang "đúng" trên màn
- Tái hiện: mở bản nháp có lời giải AI, bấm "Báo sai".
- Mong đợi (FE-BE-CONTRACT §7): người báo bấm "Tôi đã kiểm, đúng" được, tính một lượt, cờ chưa gỡ.
- Thực tế: nút "Tôi đã kiểm, đúng" bị khoá, sau tải lại vẫn khoá (`ItemPanel.tsx` truyền `mine !== null` vào `canConfirm`). Bấm nhầm "Báo sai" thì không rút được trên màn. Chiều ngược lại (đã "đúng" đổi sang "sai") thì được.
- Ảnh: `C3/2-nut-dung-bi-khoa.png`.

## 4. Ghi chú môi trường (không tính bug sản phẩm)
`app/e2e/demo/stack-up.sh` reset CSDL nhưng không nạp kho Lego: `/gv/soan-de` trả 500 "Hệ thống gặp lỗi" (log: "kho Lego chưa nạp"). Phải chạy thêm nạp kho (`--geo.lego.import=true` trên `geo_e2e`) sau khi bật; lượt này đã nạp rồi mới kiểm. Nên thêm bước đó vào `stack-up.sh` trước lần quay sau.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-26 | Lượt 4: 18 mục NOT-READY, "bài khác", gỡ cảnh báo báo sai, câu phủ định; BUG-LEGO-29, 30 | (Tester) Anna |
