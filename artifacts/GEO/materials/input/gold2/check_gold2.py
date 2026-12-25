#!/usr/bin/env python3
"""Exit 0 khi gold2.jsonl đúng 100 id, đúng số part, mã đều có trong taxonomy, Oxyz có O."""
import glob, json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
INPUT = os.path.dirname(H)
tax = json.load(open(os.path.join(H, '../../../work/lego/taxonomy.json'), encoding='utf-8'))
NODES = {f['id']: {n[0] for n in f['nodes']} for f in tax['facets']}
SUBJ = {n[0] for f in tax['facets'] for n in f.get('subject_nodes', [])}
NO_SUBJ = {'E.GIAO', 'E.MP-PHU', 'E.DOI-XUNG'}
items = {}
for f in glob.glob(os.path.join(INPUT, 'items', '*.jsonl')):
    for line in open(f, encoding='utf-8'):
        if line.strip():
            d = json.loads(line); items[d['id']] = d
ids = open(os.path.join(H, 'sample_ids.txt')).read().split()
rows = [json.loads(l) for l in open(os.path.join(H, 'gold2.jsonl'), encoding='utf-8') if l.strip()]
err = []
if len(ids) != 100 or [r['id'] for r in rows] != ids:
    err.append(f'id/thứ tự không khớp sample_ids ({len(rows)} dòng)')
for r in rows:
    i = r['id']
    def bad(msg): err.append(f'{i}: {msg}')
    for k in ('M', 'H', 'D', 'Q'):
        if r[k] is not None and r[k] not in NODES[k]: bad(f'{k}={r[k]}')
    for k in ('K', 'X'):
        for v in r[k]:
            if v not in NODES[k]: bad(f'{k}={v}')
    for t, s in r['E']:
        if t not in NODES['E']: bad(f'E={t}')
        if (s is None) != (t in NO_SUBJ) or (s is not None and s not in SUBJ): bad(f'E chủ thể {t},{s}')
    want = [p.get('id') or p.get('label') for p in items.get(i, {}).get('parts') or []] or ['_']
    if [p['id'] for p in r['parts']] != want: bad('part không khớp items')
    for p in r['parts']:
        if p['A'] not in NODES['A']: bad(f"A={p['A']}")
        for k in ('C', 'O'):
            if p[k] is not None and p[k] not in NODES[k]: bad(f'{k}={p[k]}')
        for k in ('P', 'V', 'G'):
            for v in p[k]:
                if v not in NODES[k]: bad(f'{k}={v}')
        if p['P'] != sorted(set(p['P'])): bad('P chưa sắp / lặp')
        if p['P'] and not (p['C'] or '').startswith(('C.GOC', 'C.KC')): bad('P khi C không phải góc/khoảng cách')
        if r['M'] == 'M.OXYZ' and (p['O'] is None or p['C'] is not None): bad('Oxyz phải có O, C null')
        if r['M'] != 'M.OXYZ' and (p['O'] is not None or p['C'] is None): bad('không Oxyz: C bắt buộc, O null')
print('\n'.join(err) if err else f'OK {len(rows)}/100')
sys.exit(1 if err else 0)
