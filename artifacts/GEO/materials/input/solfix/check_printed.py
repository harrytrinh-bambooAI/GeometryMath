#!/usr/bin/env python3
"""Kiểm ANSWER-PRINTED.jsonl (PO-107, SOL-PROVENANCE-PO.md v1.03).
Phiên bản: v1.00 · 2026-12-28

ANSWER-PRINTED.jsonl: mỗi bài ĐÃ ĐỔI đáp án theo tính lại (PO-92, PO-95) một dòng
{"id", "printed": đáp án in trong tài liệu (cả bài), "parts": các ý đã đổi; bài một ý [""]}.
Đáp án đang dùng = items/*.jsonl (các sổ sửa đáp án đã được apply_review.py chồng vào đó).
Nguồn đáp án in: dòng note của REVIEW-PO92.jsonl; oxd5-28 lấy kết quả in trong lời giải (PDF tr.158).

Dùng: check_printed.py  → exit 0 và in số dòng; exit 1 và in mã bài khi sai.

Lịch sử: v1.00 · 2026-12-28 · tạo (K-GEOSOL93, (BA) Kane)
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def norm(s):
    return re.sub(r"[\s,;.$]", "", s)


def tf(s):
    return dict(re.findall(r"([a-d])\)\s*(Đúng|Sai)", s))


items = {}
for path in glob.glob(os.path.join(HERE, "..", "items", "*.jsonl")):
    with open(path, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                d = json.loads(line)
                items[d["id"]] = d

errs, seen, n = [], set(), 0
with open(os.path.join(HERE, "ANSWER-PRINTED.jsonl"), encoding="utf-8") as f:
    for no, line in enumerate(f, 1):
        if not line.strip():
            continue
        n += 1
        try:
            r = json.loads(line)
            rid, printed, parts = r["id"], r["printed"], r["parts"]
            assert isinstance(rid, str) and isinstance(printed, str) and isinstance(parts, list)
            assert parts and all(isinstance(p, str) for p in parts)
        except Exception:
            errs.append(f"dòng {no}: không phải JSON đủ id / printed / parts: {line.strip()[:120]}")
            continue
        if rid in seen:
            errs.append(f"{rid}: trùng id")
        seen.add(rid)
        d = items.get(rid)
        if d is None:
            errs.append(f"{rid}: không có trong items/")
            continue
        ids = [p["id"] for p in d.get("parts") or []]
        if len(ids) > 1:
            if len(set(parts)) != len(parts) or not set(parts) <= set(ids):
                errs.append(f"{rid}: parts {parts} không khớp các ý {ids}")
        elif parts != [""]:
            errs.append(f'{rid}: bài một ý phải để parts [""], đang là {parts}')
        cur = d.get("answer") or ""
        if not printed.strip():
            errs.append(f"{rid}: printed rỗng")
        elif norm(printed) == norm(cur):
            errs.append(f"{rid}: printed bằng đáp án đang dùng (ghi nhầm)")
        elif d.get("format") == "DS":
            a, b = tf(printed), tf(cur)
            diff = sorted(k for k in b if a.get(k) != b[k])
            if set(a) != set(b) or diff != sorted(parts):
                errs.append(f"{rid}: ý khác nhau giữa đáp án in và đang dùng là {diff}, parts ghi {parts}")

for e in errs:
    print("LỖI", e)
print(f"{n} dòng, {len(errs)} lỗi")
sys.exit(1 if errs else 0)
