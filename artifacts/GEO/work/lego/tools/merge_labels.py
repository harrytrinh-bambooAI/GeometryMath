#!/usr/bin/env python3
"""Phiên bản: v1.00 · 2026-12-25 · Jarvis.
Ghép nhãn chốt (CATEGORY-TREE §12.7): nhãn máy tags/ cho M, H, D, Q, K, X, A + nhãn người đọc read/ cho C, P, O, E.
Ghi materials/input/final/<lô>.jsonl. Exit 0 khi mọi mục items có nhãn chốt và mọi mã hợp lệ. `--eval gold3` in độ khớp với bộ nhãn tay."""
import json, glob, sys, pathlib, collections
ROOT = pathlib.Path(__file__).resolve().parents[3]; INP = ROOT / 'materials/input'
tax = json.load(open(ROOT / 'work/lego/taxonomy.json', encoding='utf-8'))
F = {f['id']: {x[0] for x in f['nodes']} for f in tax['facets']}
def load(p): return {json.loads(l)['id']: json.loads(l) for l in open(p, encoding='utf-8') if l.strip()}
items = {}; lot = {}
for f in sorted(glob.glob(str(INP / 'items/*.jsonl'))):
    for i, d in load(f).items(): items[i] = d; lot[i] = pathlib.Path(f).stem
tags = {}
for f in glob.glob(str(INP / 'tags/*.jsonl')): tags.update(load(f))
read = {}
for f in glob.glob(str(INP / 'read/read*.jsonl')): read.update(load(f))
out = collections.defaultdict(list); err = []; diff = collections.Counter(); n = collections.Counter()
for i, it in items.items():
    t = tags.get(i); r = read.get(i)
    if not t: err.append(f'{i}: thiếu nhãn máy'); continue
    d = json.loads(json.dumps(t)); d['src'] = {'M,H,D,Q,K,X,A': 'may'}
    if r:
        rp = {p['id']: p for p in r['parts']}
        if it['topic'] != 'oxyz':
            n['E'] += 1; diff['E'] += sorted({e[0] for e in d.get('E') or []}) != sorted({e[0] for e in r.get('E') or []})
            d['E'] = r.get('E') or []
        for p in d['parts']:
            q = rp.get(p['id'])
            if not q: err.append(f"{i}#{p['id']}: người đọc thiếu ý"); continue
            if it['topic'] == 'oxyz':
                n['O'] += 1; diff['O'] += p.get('O') != q.get('O'); p['O'] = q.get('O')
            else:
                n['C'] += 1; diff['C'] += p.get('C') != q.get('C'); p['C'] = q.get('C'); p['P'] = sorted(q.get('P') or [])
            if q.get('unsure'): p['unsure'] = q['unsure']
        d['src']['C,P,O,E'] = 'nguoi-doc'; d['sol'] = r.get('sol')
        if r.get('note'): d['note_read'] = r['note']
    else:
        d['src']['C,P,O,E'] = 'may'; err.append(f'{i}: thiếu nhãn người đọc')
    s = (it.get('solution') or '').strip()
    if d.get('sol') in (None, 'khong') and len(s) >= 300: d['sol'] = 'co-chua-danh-gia'
    if d.get('sol') is None: d['sol'] = 'khong' if not s else 'so-luoc'
    d['solution_source'] = 'nguon' if d['sol'] in ('day-du', 'co-chua-danh-gia') else 'ai'
    for p in d['parts']:
        for k in ('A', 'C', 'O'):
            if p.get(k) and p[k] not in F[k]: err.append(f"{i}#{p['id']}: mã {k} {p[k]}")
    out[lot[i]].append(d)
(INP / 'final').mkdir(exist_ok=True)
for k, rows in out.items():
    with open(INP / 'final' / f'{k}.jsonl', 'w', encoding='utf-8') as f:
        for d in rows: f.write(json.dumps(d, ensure_ascii=False) + '\n')
tot = sum(len(v) for v in out.values())
print(f'nhãn chốt: {tot} / {len(items)} mục · lỗi {len(err)}'); [print(' ', e) for e in err[:20]]
print('máy đổi sang người đọc:', {k: f'{diff[k]}/{n[k]}' for k in n})
print('nguồn lời giải:', dict(collections.Counter(d['solution_source'] for v in out.values() for d in v)), '· sol:', dict(collections.Counter(d['sol'] for v in out.values() for d in v)))
if '--eval' in sys.argv:
    g = load(INP / sys.argv[sys.argv.index('--eval') + 1] / (sys.argv[sys.argv.index('--eval') + 1] + '.jsonl'))
    fin = {d['id']: d for v in out.values() for d in v}; N = collections.Counter(); OK = collections.Counter()
    def c(k, a, b):
        if a is None and b is None: return
        N[k] += 1; OK[k] += a == b
    for i, gd in g.items():
        fd = fin[i]; ox = gd['M'] == 'M.OXYZ'
        for k in 'MHDQ': c(k, fd.get(k), gd.get(k))
        if not ox:
            c('K', sorted(fd.get('K') or []), sorted(gd.get('K') or [])); c('E', sorted({e[0] for e in fd.get('E') or []}), sorted({e[0] for e in gd.get('E') or []}))
        fp = {p['id']: p for p in fd['parts']}
        for p in gd['parts']:
            q = fp.get(p['id'], {})
            for k in 'ACO': c(k, q.get(k), p.get(k))
            if (p.get('C') or '').startswith(('C.GOC', 'C.KC')): c('P', sorted(q.get('P') or []), sorted(p.get('P') or []))
    print('độ khớp nhãn chốt với', sys.argv[sys.argv.index('--eval') + 1], ':', ' · '.join(f'{k} {100*OK[k]/N[k]:.1f}% ({N[k]})' for k in 'MHDQKAECOP' if N[k]))
sys.exit(1 if err else 0)
