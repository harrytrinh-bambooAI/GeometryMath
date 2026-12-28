# Kiểm kê bài đã gõ / đã soạn chưa có trong bộ đề (GEO)
Phiên bản: v1.03 · 2026-12-29 · (BA) Kane · K-GEOSOL103, K-GEOSOL108, K-GEOSOL115, K-GEOSOL119

## K-GEOSOL119: số liệu cuối của hai lô (đã chốt nhãn; thắng số ở các mục dưới)
| Lô | Bài | Câu hỏi | Lời giải chép từ tài liệu | Lời giải AI | Lớp 11 / 12 |
|---|---|---|---|---|---|
| `bosung1` | 64 | 81 | 63 (`source/cu-bosung1`) | 1 (`ai/bosung1`: bs1-40, do "AI & TOANMATH" ghi trong tài liệu) | 63 / 1 |
| `bosung2` | 120 | 129 | 21 (`source/cu-bosung2`) | 99 (`ai/bosung2`) | 118 / 2 |

Kho `items/`: **3.650 bài, 5.656 câu hỏi**. Cả hai lô có `final/`. Chưa nạp app.

- **Rút:** `bs2-37` (trùng `l11d4-146`); `cho/` đánh dấu `rut`.
- **Hình đã cắt:** `lop11/fig/bs2-57.png`, `bs2-63.png` (nằm trong `materials/input-raw/` ở checkout chính, ngoài git). Các bài `has_figure` khác của hai lô chưa cắt.

### Bài có cờ (7)
| Bài | Cờ | Ghi chú |
|---|---|---|
| bs2-6 | `nghi-dap-an-nguon-sai` | tài liệu in D (4a), đúng ra B (8a); giữ D |
| bs2-7 | `nghi-dap-an-nguon-sai` | tài liệu in A, tính ra C; giữ A |
| bs2-17 | `nghi-dap-an-nguon-sai` | tài liệu in A, lời giải ra D; giữ A |
| bs2-75 | `nghi-dap-an-nguon-sai` | đề in 8, tính ra 24; giữ 8 (PO-114 mục 3, còn một câu chờ Harry) |
| bs2-73 | `de-mau-thuan` | đề ghi "khối lăng trụ" trong bài khối chóp; giữ chữ nguồn |
| bs2-74 | `phu-thuoc-lam-tron` | kết quả 0,21, lần giải đầu 0,2 |
| bs2-118 | `nhieu-dap-an` | `final` null, hai đáp số ghi ở `result.text` |

### Dòng vá QC
- Áp: bs2-0 / 10 / 19 (thêm một bước ghi chú nhãn `ai` sau lời giải nguồn; chữ nguồn giữ nguyên để qua kiểm nguyên văn), bs2-6 (cờ + note), bs2-37, bs2-57, bs2-63, bs2-64 (trang 3, chữ "bằng nhau"), bs2-69, bs2-74, bs2-118.
- Không áp: đổi `answer` của bs2-6, 7, 17, 75 (giữ đáp án tài liệu: Harry 29/12, PO-114 mục 3); sửa bước của bs2-7 (chữ nguồn, đã có cờ); sửa chữ đề bs2-73 (cờ và lời giải đã nêu, sửa đề thì hai thứ đó mất căn cứ).


## K-GEOSOL115: số liệu hiện tại (sau commit 8417712)
| Mục | Số |
|---|---|
| Kho `items/` | 3.651 bài (5.657 câu hỏi) |
| Lô `bosung1` | 64 bài |
| Lô `bosung2` | 121 bài: 21 lời giải chép từ tài liệu + 100 lời giải AI soạn |
| Bài còn chờ lời giải | 0 |
| Dòng trong `cho/CHO-LOI-GIAI.jsonl` | 100, đều có `"da_vao_kho": true` (đã ở `items/bosung2.jsonl` cùng id; KHÔNG nối lần nữa) |
| Tag lớp `grade/GRADE.jsonl` | 3.651 / 3.651 bài |

Còn lại: soát độc lập và nhãn người đọc cho hai lô (QC), chốt lô `merge_labels.py`, chạy lại `tag_grade.py`, nạp app. Các mục bên dưới là số liệu tại thời điểm từng đợt.

## K-GEOSOL108: soát lại 128 bài chờ với tài liệu gốc (Harry 29/12)
| Nhóm | Số bài | Đang nằm ở đâu |
|---|---|---|
| 1. Tài liệu CÓ lời giải: chép nguyên văn, đã tách bước | 21 | `items/bosung2.jsonl` + `solutions/source/cu-bosung2.jsonl` |
| 2. Tài liệu chỉ có ĐÁP ÁN (`has_answer: true`) | 87 | `cho/CHO-LOI-GIAI.jsonl`, chờ AI giải |
| 3. Không đáp án, không lời giải (`has_answer: false`) | 13 | `cho/CHO-LOI-GIAI.jsonl`, chờ AI giải |
| Trùng thật, loại | 7 | không đưa vào |
| Cộng | 128 | |

- Đáp án mới tìm được ở bảng khoá mà đợt trước ghi "không có": 15 bài (cho-75, cho-76, cho-77, cho-78, cho-80, cho-81, cho-82, cho-83, cho-47, cho-48, cho-49, cho-50, cho-46, cho-62, cho-86). Cộng thêm cho-79, cho-84, cho-88, cho-89 có lời giải (đợt trước để trống đáp án).
- Trùng (bài chờ = bài giữ): cho-3 = l11d5-61, cho-4 = l11d5-62, cho-20 = t4-kn3-c4, cho-24 = l11d3-56, cho-28 = l11d6-69, cho-55 = cho-69, cho-87 = thithu-2025-hatinh-tn12. 22 bài giống từ 0,6 đã đọc tay; khác dạng TN / TLN thì giữ (theo tiền lệ QC K-GEOSOL107: cho-50, cho-64).
- Nghi đáp án nguồn sai, giữ nguyên đáp án đề, gắn cờ `nghi-dap-an-nguon-sai`: bs2-7 (cho-111, lời giải phải ra phương án C), bs2-17 (cho-121, lời giải ra phương án D).
- cho-49, cho-50 thuộc mã đề 100 (đợt trước ghi 101): đã sửa `source_label`.
- Nhóm 1: cho-79 → bs2-0, cho-84 → bs2-1, cho-85 → bs2-2, cho-88 → bs2-3, cho-89 → bs2-4, cho-109 → bs2-5, cho-110 → bs2-6, cho-111 → bs2-7, cho-112 → bs2-8, cho-113 → bs2-9, cho-114 → bs2-10, cho-115 → bs2-11, cho-116 → bs2-12, cho-117 → bs2-13, cho-118 → bs2-14, cho-119 → bs2-15, cho-120 → bs2-16, cho-121 → bs2-17, cho-122 → bs2-18, cho-124 → bs2-19, cho-125 → bs2-20.

### Cho đợt AI (BA Celine)
- Danh sách: `solutions/worklist/ai-bs2.jsonl` (100 bài) và bản mù `solutions/worklist/ai-bs2.blind.jsonl` (không đáp án). Id dạng `bs2-N`; `cho/` giữ `cho_id` để truy ngược.
- Bài trong `cho/` CHƯA nằm trong `items/`, nên KHÔNG chạy `make_batch.py` cho chúng; dùng thẳng hai tệp trên.
- Khi có lời giải: ghi `solutions/ai/bosung2.jsonl`; đồng thời nối dòng tương ứng từ `cho/` (bỏ `cho_id`) vào `items/bosung2.jsonl`, cập nhật `manifest/bosung2.csv`, chạy `tag_input.py` (chỉ giữ thay đổi của `tags/bosung2.jsonl`). Bài không đáp án thì AI giải cả đáp án.

### Việc còn lại
- QC: soát độc lập 21 lời giải vừa chép với trang PDF, gắn nhãn người đọc cho bosung2, rồi mới chốt lô (cùng bosung1).
- `grade/GRADE.jsonl` chưa có bài của bosung1 (64) và bosung2 (21): cần một thẻ gắn lớp.
- Lô bosung1 sau soát QC còn 64 bài (rút bs1-1, bs1-10, bs1-64).


## Kết quả đợt v1.00 (K-GEOSOL103, số liệu lúc đó)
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
- v1.03 · 2026-12-29 · (BA) Kane · K-GEOSOL119: áp vá hai QC theo PO-114, rút bs2-37, cắt 2 hình, chốt nhãn bosung1 / bosung2, gắn lại lớp.
- v1.02 · 2026-12-29 · (BA) Kane · K-GEOSOL115: 100 bài chờ đã có lời giải AI và vào `items/bosung2`, đánh dấu trong `cho/`; đã gắn lớp hai lô.
- v1.01 · 2026-12-29 · (BA) Kane · K-GEOSOL108: soát lại 128 bài, lô `bosung2` 21 bài, danh sách AI, áp REVIEW-BOSUNG1.
- v1.00 · 2026-12-29 · (BA) Kane · bản đầu: kiểm kê, đưa 67 bài vào lô `bosung1`.
