#!/usr/bin/env python3
"""Phiên bản: v1.00 · 2026-12-25 · Jarvis. Kiểm read<n>.jsonl (người gắn thứ hai, 4 lớp). Dùng: check_read.py <n>. Exit 0 khi đạt."""
import json, sys, pathlib, glob
D = pathlib.Path(__file__).resolve().parent; n = sys.argv[1]
tax = json.load(open(D.parents[2] / 'work/lego/taxonomy.json', encoding='utf-8'))
F = {f['id']: {x[0] for x in f['nodes']} for f in tax['facets']}
S = {x[0] for f in tax['facets'] if f['id'] == 'E' for x in f['subject_nodes']}
items = {}
for f in glob.glob(str(D.parent / 'items/*.jsonl')):
    for l in open(f, encoding='utf-8'):
        if l.strip(): it = json.loads(l); items[it['id']] = it
want = (D / f'batch{n}.txt').read_text().split()
rows = [json.loads(l) for l in open(D / f'read{n}.jsonl', encoding='utf-8') if l.strip()]
err = []
ids = [r['id'] for r in rows]
if sorted(ids) != sorted(want): err.append(f'id không khớp batch: có {len(ids)}, cần {len(want)}, thiếu {len(set(want)-set(ids))}, thừa {len(set(ids)-set(want))}')
for r in rows:
    it = items.get(r['id'])
    if not it: err.append(f"{r['id']}: không có trong items"); continue
    pid = [p['id'] for p in (it.get('parts') or [])] or ['_']
    if [p['id'] for p in r['parts']] != pid: err.append(f"{r['id']}: parts {[p['id'] for p in r['parts']]} ≠ {pid}")
    ox = it['topic'] == 'oxyz'
    for e in r.get('E') or []:
        if e[0] not in F['E'] or (e[1] is not None and e[1] not in S): err.append(f"{r['id']}: E {e}")
    for p in r['parts']:
        if ox:
            if p.get('O') not in F['O'] and 'O' not in (p.get('unsure') or []): err.append(f"{r['id']}#{p['id']}: O {p.get('O')}")
        else:
            if p.get('C') not in F['C'] and 'C' not in (p.get('unsure') or []): err.append(f"{r['id']}#{p['id']}: C {p.get('C')}")
            for x in p.get('P') or []:
                if x not in F['P']: err.append(f"{r['id']}#{p['id']}: P {x}")
print(f'lô {n}: {len(rows)} mục · lỗi {len(err)}'); [print(' ', e) for e in err[:30]]
sys.exit(1 if err else 0)
