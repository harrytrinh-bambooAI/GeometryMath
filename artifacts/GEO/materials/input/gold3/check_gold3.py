#!/usr/bin/env python3
"""Cổng kiểm gold3 · Phiên bản: v1.00 · 2026-12-25 · (QC) Helen. Exit 0 khi đạt."""
import json, sys, pathlib
d = pathlib.Path(__file__).resolve().parent
ids = (d / 'sample_ids.txt').read_text().split()
items = {}
for f in ['official', 'thithu', 'lop11', 'lop11c7', 'oxyz']:
    for l in (d.parent / 'items' / f'{f}.jsonl').read_text().splitlines():
        o = json.loads(l); items[o['id']] = o
tax = json.loads((d.parents[2] / 'work/lego/taxonomy.json').read_text())
codes = {f['id']: {n['id'] if isinstance(n, dict) else n[0] for n in f['nodes']} for f in tax['facets']}
subjects = {'S.CANH', 'S.CANH-BEN', 'S.CANH-DAY', 'S.CHEO-DAY', 'S.DUONG-CAO', 'S.KHAC', 'S.MAT', 'S.MAT-BEN', 'S.MAT-DAY'}
rows = [json.loads(l) for l in (d / 'gold3.jsonl').read_text().splitlines() if l.strip()]
err = []
if len(rows) != 100 or len(ids) != 100 or [r['id'] for r in rows] != ids:
    err.append(f'id / thứ tự không khớp sample_ids.txt ({len(rows)} dòng)')
def chk(i, facet, v):
    if v is not None and v not in codes[facet]:
        err.append(f'{i}: mã {v} không có ở lớp {facet}')
for r in rows:
    i = r['id']
    want = [str(p['id']) for p in (items[i].get('parts') or [])] or ['_']
    if [p['id'] for p in r['parts']] != want:
        err.append(f'{i}: part không khớp items {want}')
    for k in 'MHDQ':
        chk(i, k, r[k])
    for k in ('K', 'X'):
        for v in r[k]: chk(i, k, v)
    for e, s in r['E']:
        chk(i, 'E', e)
        if s is not None and s not in subjects: err.append(f'{i}: chủ thể {s} lạ')
        if (e in ('E.GIAO', 'E.MP-PHU', 'E.DOI-XUNG')) != (s is None): err.append(f'{i}: chủ thể của {e} sai quy ước')
    for p in r['parts']:
        for k in ('A', 'C', 'O'): chk(i, k, p[k])
        for k in ('P', 'V', 'G'):
            for v in p[k]: chk(i, k, v)
        if p['P'] != sorted(set(p['P'])): err.append(f'{i}: P chưa sắp / lặp')
        if r['M'] == 'M.OXYZ':
            if not p['O'] or p['C'] is not None: err.append(f'{i}: Oxyz phải có O, C = null')
        else:
            if p['O'] is not None or not p['C']: err.append(f'{i}: ngoài Oxyz phải có C, O = null')
            if p['P'] and not p['C'].startswith(('C.GOC', 'C.KC')): err.append(f'{i}: P chỉ cho góc / khoảng cách')
    if r['M'] == 'M.OXYZ' and (r['D'] or r['Q'] or r['K'] or r['E']):
        err.append(f'{i}: Oxyz phải có D, Q = null, K = E = []')
print('\n'.join(err) if err else f'OK: {len(rows)} dòng, unsure {sum(bool(r["unsure"]) for r in rows)} mục')
sys.exit(1 if err else 0)
