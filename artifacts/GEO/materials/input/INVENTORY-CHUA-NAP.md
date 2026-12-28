# Kiểm kê bài đã gõ / đã soạn chưa có trong bộ đề (GEO)
Phiên bản: v1.00 · 2026-12-29 · (BA) Kane · K-GEOSOL103

## Kết quả
- Tìm thấy **203 bài** đã gõ nhưng không có trong `items/`, cộng 2 bài lẻ. Không soạn mới, không gõ thêm từ PDF.
- **Đưa vào đợt này: 67 bài = 84 câu hỏi** (lô `bosung1`, mọi bài có lời giải chép từ nguồn; 65 bài có đáp án).
- Kho `items/`: 3.466 → **3.533 bài** (5.446 → 5.530 câu hỏi). App **chưa nạp** `bosung1` vì lô chưa chốt nhãn (xem "Việc còn lại").
- Chờ lời giải: 128 bài = 143 câu hỏi, lưu ở `cho/CHO-LOI-GIAI.jsonl`.

## Bảng theo nhóm (đơn vị: bài / câu hỏi)
Lý do bị để ngoài của sáu lô d7–d12: công cụ dựng lô bỏ bài mà mọi ý thuộc dạng đã có từ 10 câu trở lên, hoặc bị coi là trùng (riêng d10 và 3 bài ở d7 có lọc tay).

| Nơi tìm thấy | Đã gõ | Đã có trong kho | Ngoài kho | Vào `bosung1` | Chờ: chỉ có đáp án | Chờ: không đáp án, không lời giải | Trùng (soát lần hai) | Đáp án nguồn sai |
|---|---|---|---|---|---|---|---|---|
| `/tmp/celine-d7.CZV0Lz/stage.jsonl` (d7) | 199 | 127 | 72 | 6 / 11 | 46 / 58 | 17 / 20 | 3 | 0 |
| `/tmp/kane-d8.kpVHYY/src/` (d8) | 133 | 90 | 43 | 18 / 18 | 13 / 13 | 10 / 10 | 1 | 1 |
| `/tmp/kane9-b*.py` (d9) | 42 | 29 | 13 | 11 / 20 | 0 | 1 / 1 | 1 | 0 |
| `/tmp/celine_d10/build.py` (d10) | 36 | 7 | 29 | 7 / 10 | 19 / 19 | 3 / 3 | 0 | 0 |
| `/tmp/kane-d11/raw.jsonl` (d11) | 94 | 63 | 31 | 17 / 17 | 13 / 13 | 0 | 1 | 0 |
| `/tmp/kane-d12/raw.jsonl` (d12) | 129 | 114 | 15 | 8 / 8 | 3 / 3 | 3 / 3 | 1 | 0 |
| **Cộng** | **633** | **430** | **203** | **67 / 84** | **94 / 106** | **34 / 37** | **7** | **1** |

"Đã có trong kho" gồm cả bài trùng với lô khác.

### Bài lẻ và các nhóm không có bài nào đủ điều kiện
| Nơi tìm | Số bài | Vì sao để ngoài | Đủ điều kiện | Thiếu gì |
|---|---|---|---|---|
| Nháp d6, `data41.py` "Câu 27" (chóp S.ABC, AH là đường cao của SAB) | 1 | không rõ | chưa | ý d chưa có đáp án; giả thiết chép theo lời giải |
| `/tmp/p.jsonl` `cd6-ct200-64` | 1 | trùng `cd6-ct131-64` | không | |
| Lô d13 (`data10k/CANDIDATES-d13.csv`), d14 (`CANDIDATES-d14.csv`) | 4 và 6 câu dẫn "không gõ" | chưa bao giờ gõ đầy đủ | không | phải gõ từ PDF (ngoài phạm vi) |
| Lô d3–d6, thithu4, cd6, cuoikyd5 (biên bản `INPUT-D*.md`) | đã bỏ 7–63 mục mỗi đợt | biên bản ghi lý do là trùng | không | |
| `git log -p` trên `items/` | 0 id bị xoá | | | |
| `items/` so với `tags/`, `final/` (25 lô cũ) | 0 bài lệch: đủ nhãn và đã chốt | | | |
| Lời giải ở `solutions/{source,ai,fix}` không thuộc bài nào trong `items/` | 0 (3.466 id đều khớp) | | | |
| `solutions/retired/` | 0 id ngoài kho | là bản lời giải bị thay của bài đang có | | |

## Lệnh đã dùng để tìm
- `git log --all -p --format= -- artifacts/GEO/materials/input/items`: lấy mọi id từng bị xoá dòng, so với id hiện có.
- So id `items/` với `tags/`, `final/`, `solutions/*` bằng Python.
- `find /private/tmp` và `/private/tmp/claude-501/`: tệp `.jsonl`, `.py` nháp; nội dung script gõ được đối chiếu thêm với nhật ký phiên con ở `~/.claude/projects/…geo-input-lego/*/subagents/`.
- Chạy lại script gõ d8, d9, d10 với hàm `add` giả (không ghi tệp kho) để dựng lại danh sách đã gõ.
- Quét chuỗi đề (bắt đầu "Cho", "Trong không gian", "Một") trong nháp d5, d6, d14, thithu4 và các thư mục `geo*`, `kane*`, `celine*`, so 6-gram với kho.

## Cách khử trùng
Máy: 6-gram của đề + ý, cùng dãy số. Lần hai: độ giống chữ đề và tập phương án, rồi đọc tay các cặp nghi. Đã loại 7 bài lần hai (cùng bài viết khác câu chữ, ví dụ hộp 330 ml, kim tự tháp Louvre).

## Nhóm "chờ lời giải" (`cho/CHO-LOI-GIAI.jsonl`)
- 128 bài: 94 chỉ có đáp án, 34 không có gì. `app` và các lệnh kiểm không đọc tệp này.
- 22 bài giống một bài trong kho từ 0,6 trở lên (trường `gan_nhat`), **chưa soát tay**; phải khử trùng trước khi đưa vào.

## Lưu ý cho QC về `bosung1`
- Chưa soát độc lập so với trang PDF; chữ gõ từ ảnh ở các lượt d7–d12.
- Chưa cắt ảnh hình (`figure_file` trống), giống các lô trước.
- Một bài d10 (chóp đáy hình bình hành, M trung điểm SC, SN = 2NB): nguồn ghi lời giải "tham khảo do AI & TOANMATH thực hiện".
- `bs1-1` có ghi chú "nguồn in sai" (lời giải viết "V = 4a^2", đúng là S_ABCD).
- `bs1-61`: đáp án trả lời ngắn không phải số (`a√3/2`), `check_solutions` cảnh báo, không lỗi.
- Loại khỏi đợt: d8 "Tổng hợp khối đa diện" 1 bài nguồn in đáp án A nhưng lời giải ra phương án C.

## Việc còn lại để bài mới vào app (phiên chính giao QC)
1. Người đọc lần hai gắn nhãn cho 67 bài (nhãn máy ở `tags/bosung1.jsonl`), soát đề và đáp án với trang PDF.
2. Chốt lô: `python3 artifacts/GEO/work/lego/tools/merge_labels.py bosung1` để sinh `final/bosung1.jsonl`; sau đó chạy lại các bản sinh từ kho (ví dụ `gen_java_golden.py`) và nạp lại app.
3. Tệp tạm trong `/tmp` sẽ mất khi máy dọn; bài đủ điều kiện đã nằm trong `items/`, bài chờ đã nằm trong `cho/`.

## Lịch sử
- v1.00 · 2026-12-29 · (BA) Kane · bản đầu: kiểm kê, đưa 67 bài vào lô `bosung1`.
