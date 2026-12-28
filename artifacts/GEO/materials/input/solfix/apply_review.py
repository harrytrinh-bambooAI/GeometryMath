#!/usr/bin/env python3
"""Áp tệp vá đề (jsonl: id, field, value, page, status, evidence) vào ../items/*.jsonl.
Phiên bản: v1.00 · 2026-12-28
Dùng: apply_review.py <tệp vá> [<tệp vá> ...] [--dry-run]
Chỉ áp dòng status "fix"; giữ thứ tự dòng và thứ tự khoá; chỉ ghi lại dòng có đổi. exit 1 nếu id/field sai."""
import argparse, glob, json, os, sys

ITEMS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "items")
FIELDS = {"format", "stem", "parts", "choices", "answer", "solution", "has_figure", "note", "page", "source_label"}


def short(v, n=90):
    s = v if isinstance(v, str) else json.dumps(v, ensure_ascii=False)
    return s if len(s) <= n else s[: n // 2] + " … " + s[-n // 2 :]


def show(rid, field, old, new):
    if field == "parts":
        o = {p["id"]: p["text"] for p in old or []}
        for p in new:
            if o.get(p["id"]) != p["text"]:
                print(f"{rid} · parts.{p['id']} · {short(o.get(p['id']))} → {short(p['text'])}")
        for k in o.keys() - {p["id"] for p in new}:
            print(f"{rid} · parts.{k} · BỎ {short(o[k])}")
    else:
        print(f"{rid} · {field} · {short(old)} → {short(new)}")


ap = argparse.ArgumentParser()
ap.add_argument("patches", nargs="+")
ap.add_argument("--dry-run", action="store_true")
a = ap.parse_args()

files, where, errs = {}, {}, []
for f in sorted(glob.glob(os.path.join(ITEMS, "*.jsonl"))):
    files[f] = open(f, encoding="utf-8").read().split("\n")
    for i, line in enumerate(files[f]):
        if line.strip():
            where[json.loads(line)["id"]] = (f, i)

n, dirty = 0, set()
for p in a.patches:
    for line in open(p, encoding="utf-8"):
        if not line.strip():
            continue
        r = json.loads(line)
        if r["status"] != "fix":
            continue
        if r["id"] not in where or r["field"] not in FIELDS:
            errs.append(f"{r['id']} · {r['field']}: id không có hoặc field lạ")
            continue
        f, i = where[r["id"]]
        d = json.loads(files[f][i])
        if r["field"] in d and d[r["field"]] == r["value"]:
            continue
        show(r["id"], r["field"], d.get(r["field"]), r["value"])
        d[r["field"]] = r["value"]
        files[f][i] = json.dumps(d, ensure_ascii=False)
        dirty.add(f)
        n += 1

for e in errs:
    print("LỖI", e)
if errs:
    sys.exit(1)
if not a.dry_run:
    for f in dirty:
        with open(f, "w", encoding="utf-8") as out:
            out.write("\n".join(files[f]))
print(f"{n} thay đổi còn lại" if a.dry_run else f"đã áp {n} thay đổi")
