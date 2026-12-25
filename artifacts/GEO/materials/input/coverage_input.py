#!/usr/bin/env python3
"""Độ phủ input theo nút taxonomy (gắn nhãn THÔ bằng keyword, chưa phải phân loại chính thức).
Phiên bản: v1.02 · 2026-12-25 · Jarvis (v1.02: bỏ '_' như AC_1; v1.01: nhận tên đoạn có phẩy giữa như A'C — Celine phát hiện).
Đơn vị đếm = câu hỏi (mỗi ý của bài nhiều ý là 1 câu hỏi; đúng/sai 4 ý = 4).
hhkg: nút = (loại hình × đại lượng) theo taxonomy.json của workbench; oxyz: nhóm tạm (chưa có taxonomy lớp 12).
Dùng: python3 coverage_input.py [--min 10] [--tax <taxonomy.json>] [--md <out.md>]"""
import argparse, glob, json, os, re
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
TAX = "/Users/harry/IdeaProjects/GeometryMathSupport/.claude/worktrees/workbench/artifacts/GEO/work/workbench/taxonomy.json"

SOLID = [  # thứ tự ưu tiên: cụ thể trước
    ("LAP-PHUONG", r"lập phương"), ("HOP", r"hình hộp"), ("LT-XIEN", r"lăng trụ(?! đứng)(?! tam giác đều)(?! tứ giác đều)(?! đều)"),
    ("LT-DUNG", r"lăng trụ (đứng|tam giác đều|tứ giác đều|đều)"), ("TU-DIEN", r"tứ diện"),
    ("CHOP-DEU", r"chóp (tứ giác|tam giác)? ?đều|chóp đều"), ("CHOP-TG", r"chóp [A-Z]\.?[A-Z]{3}\b|chóp tam giác"),
    ("CHOP-TU-GIAC", r"chóp [A-Z]\.?[A-Z]{4}\b|chóp tứ giác"), ("NON", r"hình nón|khối nón"), ("TRU", r"hình trụ|khối trụ"), ("CAU", r"mặt cầu|khối cầu|hình cầu"),
]
ASK = [  # (đại lượng, regex trên câu hỏi)
    ("KC-CHEO-NHAU", r"khoảng cách giữa (hai )?đường thẳng|khoảng cách giữa (?:[A-Z]'?){2,3} và (?:[A-Z]'?){2,3}(?! ?\))|chéo nhau"),
    ("KC-DT-MP", r"khoảng cách giữa (đường thẳng )?(?:[A-Z]'?){2} và (mặt phẳng|mp|\()|khoảng cách giữa hai mặt phẳng"),
    ("KC-DIEM-MP", r"khoảng cách từ"),
    ("GOC-NHI-DIEN", r"góc nhị diện|góc giữa (hai )?mặt phẳng|góc giữa \([A-Z' ]+\) và \("),
    ("GOC-DT-MP", r"góc giữa (đường thẳng )?(?:[A-Z]'?){2} và (mặt phẳng|mp|mặt đáy|đáy|\()|góc tạo bởi (?:[A-Z]'?){2} (với|và) (mặt|đáy|\()"),
    ("GOC-2DT", r"góc giữa (hai )?đường thẳng|góc giữa (?:[A-Z]'?){2} và (?:[A-Z]'?){2}"),
    ("TT-TI-SO", r"tỉ số thể tích|tỉ số .*thể tích"), ("THE-TICH-Q", r"thể tích"),
    ("MC-NGOAI-TIEP", r"mặt cầu ngoại tiếp|bán kính mặt cầu"), ("DT-XQ-TP", r"diện tích (xung quanh|toàn phần)"),
    ("THIET-DIEN-Q", r"thiết diện"), ("GIAO-TUYEN-Q", r"giao tuyến"), ("GIAO-DIEM", r"giao điểm"),
    ("CM-SONG-SONG", r"(chứng minh|cmr).*(song song|∥|//)|song song với"),
    ("CM-VUONG-GOC", r"(chứng minh|cmr).*(vuông góc|⊥)"), ("TI-SO-THALES", r"tỉ số"),
    ("DO-DAI-DOAN", r"độ dài|tính (cạnh|đoạn)|chiều cao"), ("HINH-BIEU-DIEN", r"hình biểu diễn|phép chiếu song song"),
]
OXYZ = [
    ("PT-MAT-CAU", r"mặt cầu"), ("KC-OXYZ", r"khoảng cách"), ("GOC-OXYZ", r"góc|cos"),
    ("PT-DUONG-THANG", r"phương trình (tham số |chính tắc )?(của )?đường thẳng|đường thẳng .*(đi qua|vuông góc|song song)"),
    ("PT-MAT-PHANG", r"phương trình (tổng quát )?(của )?mặt phẳng|mặt phẳng .*(đi qua|chứa|vuông góc|song song)"),
    ("VI-TRI-TUONG-DOI", r"vị trí tương đối|cắt nhau|chéo nhau|song song|vuông góc"),
    ("HINH-CHIEU-DOI-XUNG", r"hình chiếu|đối xứng"), ("CUC-TRI-OXYZ", r"(giá trị )?(lớn nhất|nhỏ nhất)"),
    ("UNG-DUNG-THUC-TE", r"máy bay|ra-?đa|drone|flycam|camera|toà nhà|tòa nhà|căn phòng|thực tế|vệ tinh"),
    ("VECTO-TOA-DO", r"vectơ|vecto|tọa độ|toạ độ|trọng tâm|trung điểm"),
]


def questions(d):
    stem = d.get("stem") or ""
    parts = d.get("parts") or []
    if parts:
        return [(stem, (p.get("text") if isinstance(p, dict) else str(p)) or "") for p in parts]
    return [(stem, stem)]


def clean(t):
    t = t.replace("\\perp", "⊥").replace("\\parallel", "∥").replace("\\left", "").replace("\\right", "")
    t = re.sub(r"\\(mathrm|text|operatorname)\{([^}]*)\}", r"\2", t)
    t = re.sub(r"[\$\\{}_]", "", t).replace("′", "'").replace("’", "'")
    return re.sub(r"\s+", " ", t)


def first(rules, text):
    text = clean(text)
    for k, rx in rules:
        if re.search(rx, text, re.I):
            return k
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--min", type=int, default=10)
    ap.add_argument("--tax", default=TAX)
    ap.add_argument("--md")
    a = ap.parse_args()
    tax = json.load(open(a.tax, encoding="utf-8"))
    g11 = [n for n in tax["nodes"] if n["tier"] == "dai_luong" and n["code"].startswith("GEO.G11")]
    nodes = {}
    for n in g11:
        p = n["code"].split(".")
        nodes[n["code"]] = (p[5], p[6], n["name"])
    cnt, oxy, unk = Counter(), Counter(), Counter()
    by_pair = Counter()
    for f in glob.glob(os.path.join(HERE, "items", "*.jsonl")):
        for line in open(f, encoding="utf-8"):
            if not line.strip():
                continue
            d = json.loads(line)
            for stem, q in questions(d):
                if d["topic"] == "oxyz":
                    oxy[first(OXYZ, q) or first(OXYZ, stem) or "KHAC"] += 1
                    continue
                s = first(SOLID, stem) or first(SOLID, q) or "?"
                k = first(ASK, q) or "?"
                by_pair[(s, k)] += 1
    # khớp nút taxonomy: loại hình + đại lượng (đại lượng taxonomy chứa khoá ASK, ví dụ THE-TICH-Q ~ TT-KHOI)
    alias = {"THE-TICH-Q": {"TT-KHOI", "THE-TICH-Q", "CHIEU-CAO"}, "CM-SONG-SONG": {"CM-SONG-SONG-DT", "CM-DT-SONG-SONG-MP"},
             "DT-XQ-TP": {"DT-XQ", "DT-TP", "DT-XQ-TP"}, "MC-NGOAI-TIEP": {"MC-NGOAI-TIEP", "DT-MC"}, "DO-DAI-DOAN": {"DO-DAI-DOAN", "DUONG-CHEO"}}
    rows = []
    used = set()
    for code, (solid, q, name) in sorted(nodes.items()):
        c = sum(v for (s, k), v in by_pair.items() if s == solid and (k == q or q in alias.get(k, ())))
        rows.append((c, code, name))
    for (s, k), v in by_pair.items():
        if not any(s == sol and (k == q or q in alias.get(k, ())) for sol, q, _ in nodes.values()):
            unk[(s, k)] += v
    under = [r for r in rows if r[0] < a.min]
    total = sum(by_pair.values())
    out = [f"# Độ phủ input theo nút (THÔ) · min = {a.min}", "",
           f"- Câu hỏi hhkg: {total} · nút G11: {len(rows)} · đạt ≥ {a.min}: {len(rows) - len(under)} · dưới min: {len(under)} · thiếu tổng (để đạt min): {sum(a.min - r[0] for r in under)}",
           f"- Câu hỏi oxyz: {sum(oxy.values())} theo nhóm tạm: " + ", ".join(f"{k}={v}" for k, v in oxy.most_common()),
           "", "| Câu hỏi có | Nút | Tên |", "|---:|---|---|"]
    out += [f"| {c} | `{code}` | {name} |" for c, code, name in sorted(rows)]
    out += ["", "## Cặp (loại hình, đại lượng) ngoài 84 nút (ứng viên nút mới hoặc nhãn thô sai)", "| Số | Loại hình | Đại lượng |", "|---:|---|---|"]
    out += [f"| {v} | {s} | {k} |" for (s, k), v in unk.most_common(25)]
    txt = "\n".join(out)
    print(txt)
    if a.md:
        open(a.md, "w", encoding="utf-8").write("Phiên bản: v1.02 · 2026-12-25 · sinh bởi coverage_input.py\n\n" + txt + "\n")


if __name__ == "__main__":
    main()
