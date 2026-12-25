#!/usr/bin/env python3
"""Kiểm nhãn máy: đủ id, mã hợp lệ, lớp bắt buộc có giá trị hoặc unsure, ví dụ chuẩn 9/9. In tỉ lệ từng lớp.
Phiên bản: v1.02 · 2026-12-25 · (BA) Kane (v1.02: đủ id theo items lúc chạy; v1.01: E chủ thể null, D không bắt buộc ở Oxyz, P so theo tập)
Chạy: python3 check_tags.py [--nodes]   (exit 0 = đạt)
"""
import json, sys, collections
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import tag_input as T

errors = []
codes = {f: {n[0] for n in v['nodes']} for f, v in T.FAC.items()}
subjects = {n[0] for n in T.FAC['E']['subject_nodes']}
items = {i['id']: i for _, L in T.load() for i in L}
rows = []
for lot in T.LOTS:
    f = T.TAGS / f'{lot}.jsonl'
    rows += [json.loads(l) for l in f.read_text().splitlines()] if f.exists() else []
ids = [r['id'] for r in rows]
if len(ids) != len(items) or set(ids) != set(items) or len(set(ids)) != len(ids):
    errors.append(f'id lệch: {len(ids)} dòng, thiếu {len(set(items)-set(ids))}, thừa {len(set(ids)-set(items))}')

stat = collections.defaultdict(collections.Counter)   # lớp -> ok/default/unsure
count = collections.defaultdict(collections.Counter)  # lớp -> node -> số mục

def check(layer, val, uns_key, r, required):
    for v in val if isinstance(val, list) else [val]:
        if v is None:
            continue
        code = v[0] if isinstance(v, list) else v
        if code not in codes[layer] or (isinstance(v, list) and v[1] not in subjects and not (v[1] is None and v[0] in T.NO_SUBJECT)):
            errors.append(f"{r['id']} {layer} mã lạ {v}")
    if required:
        if val in (None, []) and uns_key not in r['unsure']:
            errors.append(f"{r['id']} {uns_key} trống mà không ghi unsure")
        kind = 'unsure' if uns_key in r['unsure'] else 'default' if layer in r['default'] else 'ok'
        stat[layer][kind] += 1

for r in rows:
    M = r['M']
    check('M', M, 'M', r, True)
    check('H', r['H'], 'H', r, M in ('M.KHOI', 'M.TRON-XOAY'))
    h = r['H'] or ''
    check('D', r['D'], 'D', r, M != 'M.OXYZ' and h.startswith(('H.CHOP', 'H.LT', 'H.HOP', 'H.TUDIEN')))
    check('Q', r['Q'], 'Q', r, M == 'M.KHOI')
    for layer in ('K', 'E', 'X'):
        check(layer, r[layer], layer, r, False)
    it = items.get(r['id'], {})
    want = [p['id'] for p in it.get('parts') or []] or ['_']
    if [p['id'] for p in r['parts']] != want:
        errors.append(f"{r['id']} parts lệch")
    for p in r['parts']:
        k = f"parts.{p['id']}."
        check('A', p['A'], k + 'A', r, True)
        check('C', p['C'], k + 'C', r, M != 'M.OXYZ')
        check('O', p['O'], k + 'O', r, M == 'M.OXYZ')
        check('P', p['P'], k + 'P', r, (p['C'] or '').startswith(('C.GOC', 'C.KC')))
        if p['V'] or p['G']:
            errors.append(f"{r['id']} V/G phải để []")
    for layer in ('M', 'H', 'D', 'Q'):
        if r[layer]:
            count[layer][r[layer]] += 1
    for layer in ('A', 'C', 'P', 'O'):
        vs = set()
        for p in r['parts']:
            vs |= set(p[layer]) if layer == 'P' else {p[layer]} - {None}
        count[layer].update(vs)
    count['K'].update(set(r['K'])); count['X'].update(set(r['X']))
    count['E'].update({e[0] for e in r['E']}); count['E'].update({e[1] for e in r['E'] if e[1]})

# ví dụ chuẩn
ex = T.TAX['canonical_example']
got = T.tag({'id': 'canon', 'stem': ex['stem'], 'parts': [], 'choices': [], 'format': 'TL', 'topic': 'hhkg'})
# 9 lớp theo bảng CATEGORY-TREE §2.2 (K không có trong expect -> K.KHONG theo bảng)
want = {k: v for k, v in ex['expect'].items() if k != 'parts'} | {'K': ['K.KHONG']}
want |= {x: ex['expect']['parts'][0][x] for x in ('A', 'C', 'P')}
have = got | {x: got['parts'][0][x] for x in ('A', 'C', 'P')}
passed = 0
for k, v in want.items():
    same = sorted(have[k]) == sorted(v) if k == 'P' else have[k] == v
    passed += same
    if not same:
        errors.append(f'canonical {k}: mong {v}, ra {have[k]}')

print(f'mục: {len(rows)} · câu hỏi: {sum(len(r["parts"]) for r in rows)} · ví dụ chuẩn: {passed}/{len(want)}')
print(f'{"lớp":4}{"áp dụng":>9}{"gắn được %":>12}{"default %":>11}{"unsure %":>10}')
for layer in 'M H D Q A C P O'.split():
    s = stat[layer]; n = sum(s.values()) or 1
    print(f'{layer:4}{sum(s.values()):>9}{100*s["ok"]/n:>12.1f}{100*s["default"]/n:>11.1f}{100*s["unsure"]/n:>10.1f}')
unsure_items = sum(bool(r['unsure']) for r in rows)
print(f'mục có ít nhất 1 unsure: {unsure_items} ({100*unsure_items/max(len(rows),1):.1f} %)')
if '--nodes' in sys.argv:
    for layer in 'M H D Q K E A C P O X'.split():
        print(f'\n[{layer}]')
        codes_l = [n[0] for n in T.FAC[layer]['nodes']] + ([n[0] for n in T.FAC['E']['subject_nodes']] if layer == 'E' else [])
        print('  ' + ' · '.join(f'{c} {count[layer][c]}' for c in codes_l))
for e in errors[:20]:
    print('LỖI', e)
print(f'số lỗi: {len(errors)}')
sys.exit(1 if errors else 0)
