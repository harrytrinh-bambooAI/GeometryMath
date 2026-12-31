#!/usr/bin/env python3
"""K-GEOEX57: chỉnh hậu kỳ trên <shots>/log.json theo bảng soát SOAT-VIDEO-3D (chạy lại bao nhiêu lần cũng được, sau shots.py).
    python3 v6-3d.post.py <shots>"""
import json, pathlib, re, sys

logf = pathlib.Path(sys.argv[1]) / "log.json"
log = json.loads(logf.read_text())
HOLD = {"e6": 2.5, "f5": 2.5, "m2": 3.0, "e2": 1.5, "l8": 1.5}  # giữ kết quả lâu hơn (#9, #10, #24)
# lời đi sau thao tác: đọc khi hình mới đã hiện (#19, #20, M1..M4)
LEAD = {"c3": 2.0, "d4": 2.0, "b8": 3.4, "b9": 2.4, "b10": 4.4, "c2": 3.4, "j7": 7.2, "e4": 5.0, "e5": 6.5, "e2": 2.5, "l8": 1.8}
# cuối cảnh (giây tính từ đầu câu): nới để thấy kết quả (M3, M4); h3 dừng trước khi thiết diện co thành vệt (M5)
END = {"e4": 11.6, "e5": 11.8, "h3": 4.5}


def mark(box, at, text):
    """Khung đỏ quanh box [x, y, w, h], chữ đỏ đặt tại at [x, y], mũi tên nối (cho cảnh giữ từ lượt đầu)."""
    x, y, w, h = box
    lx, ly = at
    lw = int(len(text) * 12.6) + 24
    clamp = lambda v, lo, hi: max(lo, min(hi, v))
    tx, ty = clamp(lx + lw / 2, x, x + w), clamp(ly + 21, y, y + h)
    fx, fy = clamp(tx, lx, lx + lw), clamp(ty, ly, ly + 42)
    d = ((tx - fx) ** 2 + (ty - fy) ** 2) ** 0.5 or 1
    ux, uy = (tx - fx) / d, (ty - fy) / d
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1080">'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="none" stroke="#d40000" stroke-width="4"/>'
            f'<line x1="{fx}" y1="{fy}" x2="{tx - ux * 12}" y2="{ty - uy * 12}" stroke="#d40000" stroke-width="4"/>'
            f'<polygon points="{tx},{ty} {tx - ux * 18 - uy * 9},{ty - uy * 18 + ux * 9} {tx - ux * 18 + uy * 9},{ty - uy * 18 - ux * 9}" fill="#d40000"/>'
            f'<rect x="{lx}" y="{ly}" width="{lw}" height="42" rx="8" fill="#fffdf2" stroke="#d40000" stroke-width="2"/>'
            f'<text x="{lx + lw / 2}" y="{ly + 29}" text-anchor="middle" fill="#d40000" font-size="24" font-weight="800" font-family="system-ui, sans-serif">{text}</text></svg>')


# mã câu -> (lúc hiện, tính từ đầu câu; [(khung, chỗ chữ, chữ)])
ADD = {"e2": (7.6, [([772, 450, 56, 50], [440, 300], "N chia SC theo 1:2")]),
       "e4": (9.2, [([748, 262, 38, 496], [850, 690], "Trung tuyến SO, chân là O")]),
       "e5": (10.2, [([522, 654, 56, 58], [170, 660], "Ô vuông ở chân H"), ([650, 420, 46, 60], [420, 340], "Đường cao SH")])}
TEXT = {"Độ dài chính xác": "Độ dài SA"}  # màn hình hiện số thập phân (#8)
# phóng to vùng kết quả chữ nhỏ (#8, #16): mã câu -> (tỉ lệ, chỗ đặt x, y, bề rộng cắt tối đa)
ZOOM = {c: (1.8, 100, 150, 250) for c in ("i1", "i2", "i3", "i4", "i5")}
ZOOM |= {c: (1.6, 110, None, 320) for c in ("l2", "l4", "l5", "l6", "l7", "l8")}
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
        c["notes"] = [n for n in c.get("notes", []) if not n.get("added")]
        if code in END:
            c["end"] = c["start"] + END[code]
        if code == "h3":  # khung "Thiết diện đã đổi" dời lên chỗ dừng hình
            c["notes"][-1].update(on=c["start"] + 4.2, off=c["start"] + 60)
        if code in ADD:
            t, marks = ADD[code]
            c["notes"] += [{"svg": mark(*m), "on": c["start"] + t, "off": c["start"] + 60, "added": True} for m in marks]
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
