# Báo cáo lời giải từng bước
Phiên bản: v1.02 · 2026-12-28 16:05 (giờ chạy) · sinh tự động bởi check_solutions.py (ghi đè mỗi lần chạy)

Lỗi định dạng: 0 · cảnh báo: 0 · dòng đã so: 1305 · NOSOL: 443

## Độ phủ toàn kho (mỗi bài đúng một nhóm, ưu tiên từ trên xuống)

| Nhóm | Số bài | Số câu hỏi (ý đã gắn nhãn) |
|---|---|---|
| Có bước từ nguồn (source/) | 242 | 298 |
| Có bước AI (ai/) | 1063 | 1805 |
| Chỉ có chuỗi `solution` cũ, chưa tách bước | 2159 | 3317 |
| Chưa có gì | 2 | 8 |
| **Tổng** | 3466 | 5428 |
| Trong đó (đã đếm ở trên): NOSOL (nguồn không có lời giải, chờ AI) | 1 | 4 |

Bài có cả source/ lẫn ai/: 0 (tính vào nhóm source/).

## AI: khớp đáp án nguồn theo đợt

Khớp lần đầu (tỉ lệ chính thức): 768/772 bài máy so được. Mỗi bài đúng một cột; "khớp lần đầu" tính theo `first_final` nếu có, không thì `final`.

| Tệp | Khớp lần đầu | Khớp sau giải lại | Lệch | Không so máy | Tổng |
|---|---|---|---|---|---|
| ai/b1.jsonl | 78 | 2 | 0 | 0 | 80 |
| ai/b10.jsonl | 24 | 0 | 0 | 0 | 24 |
| ai/b2.jsonl | 119 | 1 | 0 | 0 | 120 |
| ai/b3.jsonl | 110 | 1 | 0 | 0 | 111 |
| ai/b4.jsonl | 113 | 0 | 0 | 7 | 120 |
| ai/b5.jsonl | 120 | 0 | 0 | 0 | 120 |
| ai/b6.jsonl | 107 | 0 | 0 | 8 | 115 |
| ai/b7.jsonl | 3 | 0 | 0 | 117 | 120 |
| ai/b8.jsonl | 7 | 0 | 0 | 112 | 119 |
| ai/b9.jsonl | 73 | 0 | 0 | 42 | 115 |
| ai/redo1.jsonl | 8 | 0 | 0 | 1 | 9 |
| ai/redo2.jsonl | 6 | 0 | 0 | 4 | 10 |
| **Tổng** | 768 | 4 | 0 | 291 | 1063 |

## Bài có first_final, cần người soát (4)

- thithu-2025-ninhbinh2-tln3 (ai/b1.jsonl) · lần đầu: lech · sau giải lại: khop
- thithu-2025-namdinhhk2-ds4 (ai/b1.jsonl) · lần đầu: lech · sau giải lại: khop
- t4-td5-ds4 (ai/b2.jsonl) · lần đầu: lech · sau giải lại: khop
- thithu3-84 (ai/b3.jsonl) · lần đầu: lech · sau giải lại: khop

## Bài theo cờ

- `de-mau-thuan` (20): thithu-2025-phuyen-p2-phaniicau2, t4-td6-tn7, oxd5-95, oxd5-96, oxd5-132, oxd5-151, oxd5-32, oxd5-51, oxd5-53, oxd5-65, l11d4-44, l11d4-45, l11d4-108, l11d4-114, l11d7-55, oxd3-64, oxd5-68, oxd5-71, oxd5-74, oxd5-83
- `de-thieu-du-kien` (7): l11d3-5, l11d3-103, l11d4-37, l11d4-110, oxd3-77, oxd5-116, oxd3-6
- `nghi-dap-an-nguon-sai` (20): thithu-2025-haugiang1-ds2, t4-td4-ds2, t4-td4-ds3, t4-td4-tln3, thithu3-83, l11d4-58, oxd3-3, l11d3-31, l11d3-62, l11d3-84, l11d4-218, l11d7-46, l11d7-93, l11d9-16, oxd3-42, oxd5-122, oxd5-142, oxd5-30, thithu-2025-haugiang2-tln6, oxd3-55
- `nhieu-dap-an` (11): thithu-2025-ninhbinh2-tln3, t4-td5-ds4, thithu3-84, l11d8-19, l11d3-135, l11d4-9, l11d5-37, oxd5-0, oxd5-69, oxd5-72, thithu-2025-soctrang-ds3
- `phu-thuoc-lam-tron` (2): thithu-2025-namdinhhk2-ds4, l11d7-85

## So với đáp án nguồn (lô × dạng)

| Lô | Dạng | origin | Khớp | Lệch | Không có đáp án | TL không so | Không chuẩn hoá | Tổng |
|---|---|---|---|---|---|---|---|---|
| cuoikyd5 | TN | ai | 1 | 0 | 0 | 0 | 0 | 1 |
| lop11 | TL | ai | 0 | 0 | 0 | 29 | 0 | 29 |
| lop11 | TL | source | 0 | 0 | 0 | 8 | 0 | 8 |
| lop11 | TN | ai | 18 | 0 | 0 | 0 | 0 | 18 |
| lop11c7 | TL | ai | 0 | 0 | 0 | 1 | 0 | 1 |
| lop11c7 | TN | ai | 54 | 0 | 3 | 0 | 0 | 57 |
| lop11c7 | TN | source | 4 | 0 | 0 | 0 | 0 | 4 |
| lop11d10 | TN | ai | 2 | 0 | 0 | 0 | 0 | 2 |
| lop11d12 | TL | source | 0 | 0 | 0 | 3 | 0 | 3 |
| lop11d14 | TN | ai | 1 | 0 | 0 | 0 | 0 | 1 |
| lop11d3 | DS | ai | 40 | 0 | 29 | 0 | 0 | 69 |
| lop11d3 | TL | ai | 0 | 0 | 0 | 12 | 0 | 12 |
| lop11d4 | DS | ai | 0 | 0 | 6 | 0 | 0 | 6 |
| lop11d4 | TL | ai | 0 | 0 | 0 | 5 | 0 | 5 |
| lop11d4 | TL | source | 0 | 0 | 0 | 13 | 0 | 13 |
| lop11d4 | TLN | ai | 0 | 0 | 16 | 0 | 0 | 16 |
| lop11d4 | TLN | source | 1 | 0 | 0 | 0 | 0 | 1 |
| lop11d4 | TN | ai | 46 | 0 | 59 | 0 | 0 | 105 |
| lop11d4 | TN | source | 2 | 0 | 0 | 0 | 0 | 2 |
| lop11d5 | DS | ai | 1 | 0 | 0 | 0 | 0 | 1 |
| lop11d5 | TL | ai | 0 | 0 | 0 | 1 | 0 | 1 |
| lop11d5 | TL | source | 0 | 0 | 0 | 3 | 0 | 3 |
| lop11d5 | TLN | ai | 0 | 0 | 4 | 0 | 0 | 4 |
| lop11d5 | TLN | source | 1 | 0 | 0 | 0 | 0 | 1 |
| lop11d5 | TN | ai | 4 | 0 | 0 | 0 | 0 | 4 |
| lop11d7 | DS | ai | 10 | 0 | 12 | 0 | 0 | 22 |
| lop11d7 | TL | ai | 0 | 0 | 0 | 9 | 0 | 9 |
| lop11d7 | TLN | ai | 14 | 0 | 5 | 0 | 0 | 19 |
| lop11d7 | TN | ai | 28 | 0 | 9 | 0 | 0 | 37 |
| lop11d8 | DS | ai | 1 | 0 | 0 | 0 | 0 | 1 |
| lop11d8 | TLN | ai | 3 | 0 | 0 | 0 | 0 | 3 |
| lop11d8 | TN | ai | 27 | 0 | 0 | 0 | 0 | 27 |
| lop11d9 | DS | ai | 4 | 0 | 0 | 0 | 0 | 4 |
| lop11d9 | TLN | ai | 3 | 0 | 0 | 0 | 0 | 3 |
| lop11d9 | TN | ai | 6 | 0 | 0 | 0 | 0 | 6 |
| lop12d4 | TN | ai | 1 | 0 | 0 | 0 | 0 | 1 |
| lop12d5 | TN | source | 4 | 0 | 0 | 0 | 0 | 4 |
| official | DS | source | 5 | 0 | 0 | 0 | 0 | 5 |
| official | TLN | source | 10 | 0 | 0 | 0 | 0 | 10 |
| official | TN | ai | 24 | 0 | 0 | 0 | 0 | 24 |
| official | TN | source | 120 | 0 | 0 | 0 | 0 | 120 |
| oxyzd3 | DS | ai | 49 | 0 | 26 | 0 | 1 | 76 |
| oxyzd5 | TL | ai | 0 | 0 | 0 | 2 | 0 | 2 |
| oxyzd5 | TLN | ai | 0 | 0 | 5 | 0 | 0 | 5 |
| oxyzd5 | TN | ai | 115 | 0 | 2 | 0 | 12 | 129 |
| thithu | DS | ai | 22 | 0 | 0 | 0 | 0 | 22 |
| thithu | DS | source | 8 | 0 | 0 | 0 | 0 | 8 |
| thithu | TLN | ai | 56 | 0 | 0 | 0 | 0 | 56 |
| thithu | TLN | source | 21 | 0 | 0 | 0 | 0 | 21 |
| thithu | TN | ai | 98 | 0 | 4 | 0 | 0 | 102 |
| thithu | TN | source | 39 | 0 | 0 | 0 | 0 | 39 |
| thithu3 | DS | ai | 7 | 0 | 6 | 0 | 0 | 13 |
| thithu3 | TLN | ai | 13 | 0 | 6 | 0 | 0 | 19 |
| thithu3 | TN | ai | 31 | 0 | 27 | 0 | 0 | 58 |
| thithu4 | DS | ai | 15 | 0 | 0 | 0 | 0 | 15 |
| thithu4 | TLN | ai | 21 | 0 | 0 | 0 | 0 | 21 |
| thithu4 | TN | ai | 57 | 0 | 0 | 0 | 0 | 57 |
| **Tổng** |  |  | 987 | 0 | 219 | 86 | 13 | 1305 |

## Danh sách lệch (0)

(không có)

## Không chuẩn hoá được (13)

- oxd5-95 (ai, TN)
- oxd5-96 (ai, TN)
- oxd5-132 (ai, TN)
- oxd5-151 (ai, TN)
- oxd5-32 (ai, TN)
- oxd5-51 (ai, TN)
- oxd5-53 (ai, TN)
- oxd5-65 (ai, TN)
- oxd5-68 (ai, TN)
- oxd5-71 (ai, TN)
- oxd5-72 (ai, TN)
- oxd3-6 (ai, DS)
- oxd5-83 (ai, TN)

## Lỗi định dạng (0)

(không có)
