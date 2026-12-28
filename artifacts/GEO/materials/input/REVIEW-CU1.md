# QC soát độc lập lời giải cũ đã tách bước (cu-)
Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara · K-GEOSOL61

Bản soát: commit c2ac663 (2.096 dòng cu-, 12.689 bước). Phần A chạy thêm trên bản đĩa lúc 18:55 (2.152 dòng, 12.982 bước, Kane đang ghi). B–E chỉ tính trên c2ac663; 56 dòng Kane chép thêm từ PDF sau đó CHƯA soát.

## Tóm tắt
| Phần | Kết quả |
|---|---|
| A nguyên văn | c2ac663: 2.094 đạt / 2 lỗi. Đĩa 18:55: 2.150 đạt / 2 lỗi (cùng 2 bài) |
| B chia ý | 23 bài lẫn ý (15 nặng, 6 vừa, 2 nhẹ) trên 624 bài nhiều ý |
| C mẫu 100 bài | đạt 87 · nhẹ 8 · nặng 5 |
| D nội dung | 13 bài kết luận nguồn khác đáp án kho; 8 bài trùng kho nhưng nghi sai; 1 lạc đề; 2 lập luận sai rõ; 35 + 1 sơ lược |
| E 36 cảnh báo | đều do `final` = đáp án kho không phải số thập phân; không phải lỗi tách bước |

Tệp đề nghị sửa: `solutions/fix/REVIEW-CU1.jsonl`, 404 dòng (nặng 75, vừa 50, nhẹ 279).

| Loại | Số dòng theo mức |
|---|---|
| buoc-rac | nang 2 · vua 5 · nhe 3 |
| buoc-vun | nang 0 · vua 0 · nhe 121 |
| ket-luan-khac-dap-an | nang 13 · vua 0 · nhe 0 |
| khac | nang 44 · vua 1 · nhe 153 |
| lac-de | nang 1 · vua 0 · nhe 0 |
| mat-chu-nguon | nang 0 · vua 2 · nhe 0 |
| sai-y | nang 15 · vua 6 · nhe 2 |
| so-luoc | nang 0 · vua 36 · nhe 0 |

## A. Kiểm nguyên văn độc lập (`solutions/check_verbatim.py` v1.00)
Cách kiểm: chuỗi cũ = `items.solution` chồng `solfix/` như `LegoImportService`; mỗi đoạn nhãn `source` là một đoạn liên tục, đúng thứ tự, không chồng; mọi khoảng hở được phân loại. `--selftest` 9/9. Không dùng mã `split_legacy.py`.

| Loại khoảng hở (c2ac663) | Số ký tự |
|---|---|
| [hình vẽ trong nguồn] | 4.824 |
| nhãn ý | 3.174 |
| dòng tóm tắt đúng/sai trùng đáp án kho | 736 |
| số thứ tự mục | 232 |
| dấu câu | 155 |
| ghi chú vẽ hình | 107 |
| tiêu đề "Lời giải" | 54 |
| Đ/S trơ trùng giá trị một ý (không buộc đúng ý) | 40 |
| MẤT CHỮ (LỖI) | 24 |
| tiền tố nguồn · tiêu đề câu | 17 · 6 |

- Lỗi: `l11d3-10`, `t4-on6-ds2` mất câu "+ Đáp án a đúng." (ý a trống).
- `result.text` nhãn `source` không đánh dấu `text_src` và không có trong chuỗi cũ: 0. Số ý / tên ý khớp items: 0 lỗi.
- `result` nhãn `source` nhưng sinh từ đáp án (`text_src: answer`): 1.794 ý, có đánh dấu nên không tính lỗi.
- Bản đĩa có trường mới `chep_de` (README v1.07): lệnh kiểm coi là chữ nguồn giữ riêng (1.128 ký tự), vẫn kiểm nguyên văn.
- Giới hạn: bài chép PDF (9 bài ở c2ac663, 65 ở đĩa) chỉ so với `legacy-chep.jsonl`, chưa ai đối ảnh PDF trong lần soát này.

## B. Chia ý (624 bài nhiều ý, 1.781 ý)
- Ý rỗng: 37 bài, 46 ý (đều có cờ `nguon-giai-mot-phan` và nằm trong `legacy-ai.jsonl`). Nhiều ý trong số này KHÔNG thiếu ở nguồn mà bị dồn sang ý khác: giao AI soạn sẽ tạo lời giải trùng.
- Sai ý (đã đọc): cd6-bgss102-176, cd6-bgss52-213, cd6-cd174-56, cd6-cd244-277, cd6-cd246-278, cd6-ss103-151, cd6-ss112-134, cd6-ss47-126, l11d3-11, l11d3-114, l11d3-119, l11d3-63, l11d3-7, l11d6-58, l11d6-61, l11d6-63, lop11-059, t4-on1-ds2, t4-on2-ds2, t4-on3-ds2, t4-on5-ds2, t4-on8-ds2, t4-on9-ds2.
  - Nặng: cd6-bgss102-176, cd6-bgss52-213, cd6-cd174-56, cd6-cd244-277, cd6-cd246-278, cd6-ss103-151, cd6-ss112-134, cd6-ss47-126, l11d3-114, l11d3-63, l11d3-7, l11d6-63, lop11-059, t4-on3-ds2, t4-on9-ds2.
- Chỉ chép lại mệnh đề kèm Đ/S: 31 ý ở 24 bài (đếm bằng script độ trùng chữ với đề). Kane đã chuyển 22 ý thành ý thiếu ở bản đĩa.
- Phần dẫn chung dồn vào ý a: 12 bài (script; đây là đặc điểm nguồn, không tính lỗi).
- Nhãn ý đứng ngay trước đoạn mà khác tên ý: 0 (21 trường hợp máy báo đều là dòng tóm tắt).
- Người soạn tự nêu: `l11d6-63`, `l11d3-63` đúng là sai ý (nặng); `l11d3-114` đúng (s13–s14 thuộc ý b); `l11d6-58` nhẹ (s5 thuộc ý c); `l11d12-41` không sai ý (nguồn chỉ có một câu mỗi ý); `oxyz-042` ý b không phải lời giải mà là câu hỏi chép lại.

## C. Mẫu 100 bài (seed 20261228; phân tầng TN 43, TL 37, TLN 12, DS 8; 18 lô)
Đạt 87 · nhẹ 8 · nặng 5. Đọc bản rút gọn (bước dài cắt giữa, tối đa 5 bước mỗi bài), không đối PDF.
- Nặng: `t4-on10-ds2`, `thithu-2025-chuyenthaibinh-p4-phaniicau4` (thiếu ý), `l11d12-11`, `l12d4-31` (result là bước giữa), `lop11-119` (lập luận sai).
- Nhẹ: `lop11c7-pnl-p160-ngsaic14`, `cd6-cd216-50`, `cd6-tl132-88`, `lop11-257`, `lop11-190`, `t4-ct4-c10`, `t4-ct2-c11`, `lop11-256`.

Đếm máy trên cả kho:
| Dấu hiệu | Số |
|---|---|
| bước dưới 15 ký tự | 128 |
| bước trên 600 ký tự | 2 |
| công thức vỡ (`$`, ngoặc, begin/end lệch) | 0 |
| bước ngắt giữa câu | 64 |
| bước rác (chép đề, "Chọn X", "xem trang PDF"; mẫu khớp máy) | 13 |
| `result.text` là bước giữa, không phải kết luận | 123 ý, trong đó 34 ý cả `value` cũng là bước giữa (nặng) |

## D. Lời giải có khớp đề và đáp án
### D1. 20 bài từng chấm lạc đề
- Còn lạc đề: 1 (`lop11-235`).
- Lập luận sai rõ, nên rút: 2 (`lop11-119`, `lop11-125`).
- Hết lạc đề: 17. Trong đó `lop11-011` còn một bước lấy từ đề khác, `lop11-023` còn sơ lược.
### D1. 93 bài từng chấm sơ lược
- Còn sơ lược: 35. Thiếu ý đã khai: 3 (`cd6-cd66-224`, `lop11-165`, `lop11-130`). Không còn: 55.
- Danh sách còn sơ lược (gồm cả `lop11-023` ở trên): cd6-bgss52-213, ck5-t1, ck5-t2, l11d12-14, l11d14-5, l11d5-30, l11d5-98, l11d6-89, l11d6-90, l11d8-63, l12d4-59, lop11-008, lop11-009, lop11-023, lop11-024, lop11-064, lop11-080, lop11-135, lop11-138, lop11-149, lop11-257, lop11-276, lop11c7-knttvcs-p112-cau2, oxyz-015, oxyz-042, t4-ct2-c5, t4-on10-ds2, t4-on3-tn3, t4-on9-ds2, thithu-2025-binhphuoc2-p3-phaniicau4, thithu-2025-chuyenthaibinh-p4-phaniicau4, thithu-2025-chuyenthaibinh-p5-phaniiicau4, thithu-2025-gialai10-p5-phaniiicau6, thithu-2025-haiduong-p1-phanicau1, thithu-2025-quangninh-p2-phaniicau2, thithu-kontum-p3-phniiic1.
### D2. Kết luận của nguồn khác đáp án kho (13 bài)
| Bài | Bằng chứng |
|---|---|
| `l11d11-5` | nguồn ra a³√34/6; kho D (a³) |
| `l11d11-22` | bước cuối a³√6/4; kho C (3a³√3/4) |
| `l11d11-51` | bước cuối 5a³√15/3 (B); kho A |
| `l11d12-56` | bước cuối V'/V=1/2, nguồn ghi 'Chọn C'; kho D (1/4) |
| `l11d12-62` | bước cuối 24√3, nguồn ghi 'Chọn C'; kho D (8√3) |
| `ck5-t1b` | bước cuối V'/V=1/2 (C); kho B (1/8) |
| `l11d8-6` | bước cuối 27V/2 (B); kho C (9V/4) |
| `l11d8-13` | max=1/6 (A); kho C (√3/12); đoạn Cách 2 dừng ở =2 |
| `l12d5-23` | bước cuối a³√3 (A); kho C (a³√3/3) |
| `l11d4-205` | bước cuối 3√3a³/8; kho C (a³√3/2) |
| `l11d4-260` | bước cuối 'ngũ giác MNKPH' (A); kho B (Tứ giác) |
| `t4-cd6-c16` | bước cuối d=3/2; kho ghi '1,' (cụt) |
| `oxyz-081` | bước cuối a²=120; kho 20 |

- Chưa được ghi trong `items.note`: `ck5-t1b`, `l11d4-260`, `t4-cd6-c16`. 10 bài còn lại đã có ghi chú nhưng app vẫn sẽ hiện đáp án kho cạnh các bước ra số khác.
- DS: 316 ý có chữ Đ/S của nguồn ở đầu / cuối ý, lệch với `value`: 0.
- Cách tìm: 1.161 bài TN/TLN, so chuỗi rồi so giá trị số ở 2 bước cuối, đọc tay ứng viên; quét thêm mọi "Chọn X". Giới hạn: phương án bằng chữ mà chuỗi đáp án có xuất hiện ở 2 bước cuối thì chưa đọc.
### D3. Trùng kho nhưng nghi hoặc biết là sai (8 bài)
`l11d14-0`, `l11d6-89`, `lop11c7-tt-p102-c41`, `oxyz-068`, `oxyz-044`, `t4-on10-tln3`, `lop11-028`, `oxyz-064` (bài cuối chỉ theo ghi chú, chưa tính lại).
- Ngoài ra nhiều bài `items.note` ghi "nguồn in sai" (ký hiệu nhầm) được chép nguyên văn: đúng luật nguyên văn, nhưng giáo viên sẽ thấy lỗi in.

## E. 36 cảnh báo "final trả lời ngắn phải là số"
Cả 36 đều có `final` trùng `items.answer`.
| Nguyên nhân | Số | Đề xuất |
|---|---|---|
| đáp số là biểu thức chứa a | 16 | hợp lệ theo README v1.01; hạ cảnh báo khi `final == answer` |
| số kèm đơn vị / độ | 6 | chuẩn hoá `final` thành số, đơn vị để ở `result.text` |
| đáp số là phương trình mặt cầu | 5 | thực chất tự luận: PO/BA đổi `format` ở items |
| phân số / căn chưa đổi thập phân | 5 | đổi thập phân nếu đề yêu cầu làm tròn, nếu không thì giữ |
| ghi cả dạng đúng lẫn xấp xỉ | 4 | giữ giá trị xấp xỉ theo yêu cầu đề |

Cách app chấm ô trả lời ngắn với biểu thức: chưa kiểm.

## Chưa kiểm
- 56 dòng chép từ PDF thêm sau c2ac663 (chưa đối ảnh, chưa soát B–D).
- 1.996 bài ngoài mẫu: chỉ kiểm bằng máy phần ranh giới bước; không giải lại toán.
- Hiển thị trên app (import, màn giáo viên).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát lần đầu A–E | (QC) Tiara |
