#!/usr/bin/env python3
"""Kiểm gold.jsonl theo TAG-SCHEMA v1.01 + taxonomy.json v1.02. Exit 0 khi đạt.
Phiên bản: v1.01 · 2026-12-25 · (BA) Celine"""
import json, sys, collections, pathlib

GOLD = pathlib.Path(__file__).resolve().parent
INPUT = GOLD.parent
TAX = INPUT.parent.parent / "work/lego/taxonomy.json"

facets = {f["id"]: f for f in json.load(open(TAX))["facets"]}
codes = {k: {n[0] for n in f["nodes"]} for k, f in facets.items()}
subjects = {n[0] for n in facets["E"]["subject_nodes"]}
items = {}
for lot in "official thithu lop11 lop11c7 oxyz".split():
    for line in open(INPUT / f"items/{lot}.jsonl"):
        o = json.loads(line)
        items[o["id"]] = o

ids = (GOLD / "sample_ids.txt").read_text().split()
rows = [json.loads(l) for l in open(GOLD / "gold.jsonl") if l.strip()]
err, count = [], collections.defaultdict(collections.Counter)
got = [r["id"] for r in rows]
if len(ids) != 150: err.append(f"sample_ids có {len(ids)} id, cần 150")
if got != ids:
    err.append(f"id lệch sample_ids: {len(got)} dòng, thiếu {sorted(set(ids)-set(got))[:5]}, "
               f"thừa {sorted(set(got)-set(ids))[:5]}, trùng {len(got)-len(set(got))}, hoặc sai thứ tự")

def chk(i, facet, value):
    for v in value if isinstance(value, list) else [value]:
        if v is None: continue
        if v not in codes[facet]: err.append(f"{i}: mã {v} không có ở lớp {facet}")
        else: count[facet][v] += 1

KEYS = {"id", "M", "H", "D", "Q", "K", "E", "X", "names", "parts", "default", "unsure", "note"}
for r in rows:
    i = r.get("id")
    if set(r) - {"rev"} != KEYS: err.append(f"{i}: trường sai {set(r) ^ KEYS}"); continue
    if i not in items: err.append(f"{i}: không có trong items"); continue
    it = items[i]
    want = [str(p["id"]) for p in it.get("parts") or []] or ["_"]
    have = [str(p["id"]) for p in r["parts"]]
    if have != want: err.append(f"{i}: part {have} != items {want}")
    for f in ("M", "H", "D", "Q", "K", "X"): chk(i, f, r[f])
    if not r["M"]: err.append(f"{i}: thiếu M")
    for e, s in r["E"]:
        chk(i, "E", e)
        if e in ("E.GIAO", "E.MP-PHU", "E.DOI-XUNG"):
            if s is not None: err.append(f"{i}: {e} không có chủ thể")
        elif s not in subjects: err.append(f"{i}: chủ thể {s} lạ")
    ox = r["M"] == "M.OXYZ"
    if ox and (r["D"] or r["Q"]): err.append(f"{i}: Oxyz mà D/Q khác null")
    if ox and r["H"] and "X.TDH" not in r["X"]: err.append(f"{i}: Oxyz có H mà thiếu X.TDH")
    for p in r["parts"]:
        tag = f"{i}.{p['id']}"
        for f in ("A", "C", "P", "O", "V", "G"): chk(tag, f, p[f])
        if not p["A"]: err.append(f"{tag}: thiếu A")
        if p["P"] != sorted(set(p["P"])): err.append(f"{tag}: P chưa sắp theo mã / lặp")
        if p["P"] and not (p["C"] or "").startswith(("C.GOC", "C.KC")): err.append(f"{tag}: P chỉ cho C.GOC*, C.KC*")
        if ox and (not p["O"] or p["C"]): err.append(f"{tag}: Oxyz cần O và C=null")
        if not ox and p["O"]: err.append(f"{tag}: không phải Oxyz mà có O")
        if not ox and not p["C"] and f"parts.{p['id']}.C" not in r["unsure"]:
            err.append(f"{tag}: C null mà không ghi unsure")
        if it.get("format") == "DS" and p["A"] != "A.MENH-DE": err.append(f"{tag}: format DS phải A.MENH-DE")

for f in "M H D Q K E A C P O X V G".split():
    print(f"== {f} " + " · ".join(f"{k} {v}" for k, v in count[f].most_common()))
n_parts = sum(len(r["parts"]) for r in rows)
print(f"mục {len(rows)} · part {n_parts} · có V/G {sum(any(p['V'] or p['G'] for p in r['parts']) for r in rows)} · "
      f"THIEU-NODE {sum('THIEU-NODE' in r['note'] for r in rows)} · MO-HO {sum('MO-HO' in r['note'] for r in rows)}")
for e in err: print("LỖI", e)
print(f"lỗi {len(err)}")
sys.exit(1 if err else 0)
