# Schema nhãn category (dùng chung cho nhãn máy `tags/` và nhãn tay `gold/`)
Phiên bản: v1.03 · 2026-12-26 · Jarvis (Delivery Lead), (Dev BE) Justin · node lấy từ `taxonomy.json` cùng thư mục

Mỗi mục input (`materials/input/items/<lô>.jsonl`) ↔ đúng 1 dòng JSON, cùng `id`:
```json
{"id":"lop11-055","M":"M.KHOI","H":"H.CHOP.TG","D":"D.TG.VUONG-CAN","Q":"Q.CHAN.DINH",
 "K":["K.DAI"],"E":[["E.TRUNG-DIEM","S.CANH-DAY"]],"X":[],
 "names":{"apex":"S","base":"ABC"},
 "parts":[{"id":"a","A":"A.CM","C":"C.VG.DT-MP","P":[],"O":null,"V":[],"G":[]},
          {"id":"b","A":"A.TINH","C":"C.KC.CHEO","P":["P.MAT-BEN","P.DAY"],"O":null,"V":["V.SS","V.CAO-TG"],"G":["G.KC-VE-DIEM-MP"]}],
 "default":["D"],"unsure":[],"note":""}
```
Luật:
- Mục không có `parts` trong input → `parts` có đúng 1 phần tử, `id` = `"_"` (câu hỏi là câu cuối của stem).
- Lớp không áp dụng → `null` (lớp đơn) hoặc `[]` (lớp nhiều giá trị). M.OXYZ: H, D, Q = null; mỗi part có `O`, còn `C` = null. Miền khác: `O` = null.
- v1.01: E.GIAO, E.MP-PHU, E.DOI-XUNG (v1.03: thêm E.DINH-VE-THEM) ghi cặp `[mã E, null]`. M.OXYZ có cờ X.TDH thì H được có giá trị (D, Q vẫn null). `P` là danh sách đã sắp theo mã, không lặp.
- v1.02: trường tuỳ chọn `by` = {tên lớp: "signal"} cho lớp được quyết bằng tín hiệu (CATEGORY-TREE §12.2).
- `default`: tên các lớp lấy giá trị mặc định theo luật (không có chữ khớp).
- `unsure`: tên các lớp (hoặc `"parts.a.C"`) không gắn được / không chắc. Lớp bắt buộc không gắn được thì để `null` và ghi vào `unsure`.
- `V`, `G`: nhãn máy để `[]`; nhãn tay điền khi mục có lời giải.
- Mọi mã phải có trong `taxonomy.json` (E: cặp [mã E, mã S]). Không tự đặt mã mới; thiếu node thì ghi `note` = `"THIEU-NODE: <mô tả>"`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-25 | Tạo | Jarvis |
| v1.01 | 2026-12-25 | E không chủ thể ghi null; Oxyz trên hình khối được ghi H; P sắp theo mã | Jarvis |
| v1.02 | 2026-12-25 | +trường `by` | Jarvis |
| v1.03 | 2026-12-26 | +E.DINH-VE-THEM không chủ thể; node mới C.VEC.LUC, O.VEC.LUC, C.KC.DT-SS, C.VT.THUA-NHAN (taxonomy v1.06, K-GEOUX36) | (Dev BE) Justin |
