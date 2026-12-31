#!/usr/bin/env python3
"""K-GEOEX57: chỉnh hậu kỳ trên <shots>/log.json theo bảng soát SOAT-VIDEO-3D (chạy lại bao nhiêu lần cũng được, sau shots.py).
    python3 v6-3d.post.py <shots>"""
import json, pathlib, re, sys

logf = pathlib.Path(sys.argv[1]) / "log.json"
log = json.loads(logf.read_text())
HOLD = {"e6": 2.5, "f5": 2.5, "m2": 3.0}  # giữ kết quả lâu hơn (#9, #10, #24)
LEAD = {"c3": 2.0, "d4": 2.0}             # lời đi sau thao tác (#19, #20)
TEXT = {"Độ dài chính xác": "Độ dài SA"}  # màn hình hiện số thập phân (#8)
# phóng to vùng kết quả chữ nhỏ (#8, #16): mã câu -> (tỉ lệ, chỗ đặt x, y, bề rộng cắt tối đa)
ZOOM = {c: (1.8, 100, 150, 250) for c in ("i1", "i2", "i3", "i4", "i5")}
ZOOM |= {c: (1.6, 110, None, 320) for c in ("l2", "l4", "l5", "l6", "l7")}
RECT = re.compile(r'<rect x="([\d.-]+)" y="([\d.-]+)" width="([\d.-]+)" height="([\d.-]+)" rx="10" fill="none"')
for info in log.values():
    for i, c in enumerate(info["cues"]):
        code = c["code"]
        if code in HOLD:
            c["hold"] = HOLD[code]
        if code in LEAD:
            c["lead"] = LEAD[code]
        for n in c.get("notes", []):
            for a, b in TEXT.items():
                n["svg"] = n["svg"].replace(a, b)
        c.pop("zoom", None)
        if code in ZOOM and c.get("notes"):
            scale, ox, oy, wmax = ZOOM[code]
            note = c["notes"][-1]  # chú thích sau thao tác = khung quanh kết quả
            x, y, w, h = (int(float(v)) for v in RECT.search(note["svg"]).groups())
            x, y = max(0, x), max(0, y)
            w, h = min(w, wmax, 1440 - x), min(h, 1080 - y)
            oy2 = oy if oy is not None else int(1000 - h * scale)
            c["zoom"] = [[x, y, w, h, scale, max(0.0, note["on"] - c["start"]), ox, oy2]]
        if code == "m2":
            info["last"] = i
logf.write_text(json.dumps(log, ensure_ascii=False, indent=1))
