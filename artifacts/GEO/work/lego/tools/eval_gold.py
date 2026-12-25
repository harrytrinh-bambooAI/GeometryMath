#!/usr/bin/env python3
"""Đo độ đúng nhãn máy (tags/) so với nhãn tay (gold/gold.jsonl) trên 150 id.
Phiên bản: v1.02 · 2026-12-26 · (BA) Kane, (Dev BE) Justin
Chạy: python3 eval_gold.py [--gold gold|gold2|gold3] [--list LỚP] [--tags THƯ_MỤC]   (luôn exit 0: đo, không phải cổng)
LỚP: M H D Q K X E-loai E-cap A C P O
Cách đếm: lớp đơn = mục/ý mà tay hoặc máy có giá trị; K, E, X = cả 150 mục (so tập, E so đa tập);
P = ý mà tay hoặc máy không rỗng (so tập). "cha-con" = lệch chỉ vì một bên là mã cha của bên kia.
Lịch sử: v1.02 · 2026-12-26 · chỉ đọc nhãn của lô đã chốt (final/) · Justin
         v1.01 · 2026-12-25 · --gold; gold2/gold3 bỏ K, E ở mục Oxyz; gold3 cấm --list · Kane
         v1.00 · 2026-12-25 · bản đầu · Kane
"""
import json, sys, collections
from pathlib import Path
GEO = Path(__file__).resolve().parents[3]
INPUT = GEO / 'materials/input'
args = sys.argv[1:]
TAGS = Path(args[args.index('--tags') + 1]) if '--tags' in args else INPUT / 'tags'

load = lambda p: [json.loads(l) for l in p.read_text().splitlines() if l.strip()]
GOLD = args[args.index('--gold') + 1] if '--gold' in args else 'gold'
if GOLD == 'gold3' and '--list' in args:
    sys.exit('gold3 là bộ đo: không được --list')
gold = {r['id']: r for r in load(INPUT / f'{GOLD}/{GOLD}.jsonl')}
SKIP_OXYZ = () if GOLD == 'gold' else ('K', 'E-loai', 'E-cap')  # gold2, gold3 để K, E rỗng ở Oxyz
CHOT = {f.stem for f in (INPUT / 'final').glob('*.jsonl')}  # chỉ lô đã chốt, như merge_labels.py
tags = {r['id']: r for f in sorted(TAGS.glob('*.jsonl')) if f.stem in CHOT for r in load(f)}

fmt = lambda v: '∅' if v in (None, (), []) else v if isinstance(v, str) else '+'.join(v)
kin = lambda a, b: bool(a and b and (a.startswith(b + '.') or b.startswith(a + '.')))
pairs = {l: [] for l in 'M H D Q K X E-loai E-cap A C P O'.split()}   # lớp -> [(id, tay, máy)]
missing = [i for i in gold if i not in tags]
for i, g in gold.items():
    t = tags.get(i)
    if not t:
        continue
    for l in 'MHDQ':
        if g[l] or t[l]:
            pairs[l].append((i, g[l], t[l]))
    skip = g['M'] == 'M.OXYZ' and bool(SKIP_OXYZ)
    for l in ('X',) if skip else ('K', 'X'):
        pairs[l].append((i, tuple(sorted(set(g[l]))), tuple(sorted(set(t[l])))))
    norm = lambda E: tuple(sorted(f'{e}/{s or "-"}' for e, s in E))
    if not skip:
        pairs['E-loai'].append((i, tuple(sorted({e for e, _ in g['E']})), tuple(sorted({e for e, _ in t['E']}))))
        pairs['E-cap'].append((i, norm(g['E']), norm(t['E'])))
    tp = {str(p['id']): p for p in t['parts']}
    for p in g['parts']:
        q = tp.get(str(p['id']), {})
        key = i if p['id'] == '_' else f"{i}#{p['id']}"
        for l in 'ACO':
            if p[l] or q.get(l):
                pairs[l].append((key, p[l], q.get(l)))
        if p['P'] or q.get('P'):
            pairs['P'].append((key, tuple(sorted(set(p['P']))), tuple(sorted(set(q.get('P') or [])))))

if '--list' in args:
    l = args[args.index('--list') + 1]
    for i, g, m in pairs[l]:
        if g != m:
            print(f'{i}\t{fmt(g)} <- {fmt(m)}')
    sys.exit(0)

print(f'{GOLD} {len(gold)} mục · thiếu trong tags {len(missing)}')
print(f'{"lớp":8}{"số so":>6}{"khớp %":>8}{"cha-con":>8}')
conf = {}
for l, rows in pairs.items():
    bad = [(g, m) for _, g, m in rows if g != m]
    pc = sum(isinstance(g, str) and isinstance(m, str) and kin(g, m) for g, m in bad)
    print(f'{l:8}{len(rows):>6}{100 * (len(rows) - len(bad)) / max(len(rows), 1):>8.1f}{pc:>8}')
    conf[l] = collections.Counter((fmt(g), fmt(m)) for g, m in bad)
if GOLD == 'gold3':
    sys.exit(0)  # bộ đo: chỉ in bảng %, không lộ nội dung
print('\nCặp lệch nhiều nhất (nhãn tay <- nhãn máy)')
for l, c in conf.items():
    if c:
        print(f'[{l}] ' + ' · '.join(f'{g} <- {m} ({n})' for (g, m), n in c.most_common(8)))
