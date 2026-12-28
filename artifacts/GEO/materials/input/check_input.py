#!/usr/bin/env python3
"""Kiểm input đề thật. Phiên bản: v1.09 (thêm lô lop11d13) · trước v1.08 (thêm lô lop11d12) · trước v1.07 (thêm lô cd6) · trước v1.06 (thêm lô lop11d6) · trước v1.05 (thêm lô lop11d5, lop12d5, oxyzd5) · trước v1.04 (lô lop11d4, lop12d4) · v1.03 · 2026-12-26 (v1.03: thêm lô thithu4; v1.02: thêm lô thithu3, lop11d3, oxyzd3; v1.01: thêm đếm trùng nội dung).
exit 0: mọi dòng items/*.jsonl hợp lệ, mọi tệp gốc trong manifest tồn tại + khớp sha256.
In thống kê theo lô / topic / format / năm."""
import csv, glob, hashlib, json, os, re, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.environ.get("GEO_INPUT_RAW", "/Users/harry/IdeaProjects/GeometryMathSupport/artifacts/GEO/materials/input-raw")
LOTS = {"official", "thithu", "lop11", "oxyz", "lop11c7", "thithu3", "lop11d3", "oxyzd3", "thithu4", "lop11d4", "lop12d4", "cuoikyd5", "lop11d5", "lop12d5", "oxyzd5", "lop11d6", "cd6", "lop11d7", "lop11d8", "lop11d9", "lop11d10", "lop11d11", "lop11d12", "lop11d13", "lop11d14"}
REQ = ["id", "lot", "file", "source_label", "grade", "topic", "format", "stem", "answer", "has_figure", "extract"]
TOPIC = {"hhkg", "oxyz"}
FMT = {"TN", "DS", "TLN", "TL"}
errs = []


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


files = set()
for m in sorted(glob.glob(os.path.join(HERE, "manifest", "*.csv"))):
    for i, r in enumerate(csv.DictReader(open(m, encoding="utf-8")), 2):
        p = os.path.join(RAW, r.get("file", ""))
        if not r.get("url"):
            errs.append(f"{os.path.basename(m)}:{i} thiếu url")
        if not os.path.isfile(p):
            errs.append(f"{os.path.basename(m)}:{i} không có tệp {r.get('file')}")
        elif sha(p) != r.get("sha256"):
            errs.append(f"{os.path.basename(m)}:{i} sha256 lệch {r.get('file')}")
        files.add(r.get("file"))

ids, st, seen = set(), Counter(), Counter()
by = {k: Counter() for k in ("lot", "topic", "format", "year", "answer")}
for j in sorted(glob.glob(os.path.join(HERE, "items", "*.jsonl"))):
    for i, line in enumerate(open(j, encoding="utf-8"), 1):
        if not line.strip():
            continue
        where = f"{os.path.basename(j)}:{i}"
        try:
            d = json.loads(line)
        except Exception as e:
            errs.append(f"{where} JSON lỗi {e}")
            continue
        miss = [k for k in REQ if k not in d]
        if miss:
            errs.append(f"{where} thiếu {miss}")
            continue
        if d["id"] in ids:
            errs.append(f"{where} trùng id {d['id']}")
        ids.add(d["id"])
        if d["lot"] not in LOTS: errs.append(f"{where} lot sai {d['lot']}")
        if d["topic"] not in TOPIC: errs.append(f"{where} topic sai {d['topic']}")
        if d["format"] not in FMT: errs.append(f"{where} format sai {d['format']}")
        if d["file"] not in files: errs.append(f"{where} file không có trong manifest {d['file']}")
        if not str(d["stem"]).strip(): errs.append(f"{where} stem rỗng")
        if d["format"] == "TN" and len(d.get("choices") or []) != 4: errs.append(f"{where} TN cần 4 choices")
        if d["format"] == "DS" and len(d.get("parts") or []) != 4: errs.append(f"{where} DS cần 4 parts")
        if d.get("figure_file") and not os.path.isfile(os.path.join(RAW, d["figure_file"])):
            errs.append(f"{where} không có ảnh hình {d['figure_file']}")
        key = re.sub(r"[^0-9a-zà-ỹ]", "", re.sub(r"\\[a-zA-Z]+", "", str(d["stem"]).lower()))[:160]
        seen[key] += 1
        for k in ("lot", "topic", "format", "year"):
            by[k][d.get(k)] += 1
        by["answer"]["có đáp án" if d["answer"] not in (None, "") else "không đáp án"] += 1

dup = sum(n - 1 for n in seen.values() if n > 1)
print(f"tệp gốc: {len(files)} · câu/bài: {len(ids)} · trùng nội dung: {dup} · không trùng: {len(ids) - dup}")
for k, c in by.items():
    print(f"  {k}: " + ", ".join(f"{a}={b}" for a, b in sorted(c.items(), key=lambda x: str(x[0]))))
for e in errs[:50]:
    print("LỖI", e)
print(f"lỗi: {len(errs)}")
sys.exit(1 if errs else 0)
