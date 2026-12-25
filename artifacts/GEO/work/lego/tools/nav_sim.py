#!/usr/bin/env python3
"""Mô phỏng luồng hỏi giáo viên từng lớp trên kho nhãn máy -> NAV-SIM.md
Phiên bản: v1.04 · 2026-12-26 · (BA) Kane, Jarvis, (Dev BE) Justin · chạy sau tag_input.py (v1.04: chỉ đọc lô đã chốt trong final/) (v1.03: LEGO_LABELS=final chạy trên nhãn chốt) (v1.01: +mục f gợi ý ba bậc lùi)
"""
import json, math, collections
from pathlib import Path
HERE = Path(__file__).resolve().parent
LEGO = HERE.parent
import os
TAGS = HERE.parents[2] / 'materials/input' / os.environ.get('LEGO_LABELS', 'tags')  # LEGO_LABELS=final → chạy trên nhãn chốt
TAX = json.loads((LEGO / 'taxonomy.json').read_text())
CHOT = {f.stem for f in (HERE.parents[2] / 'materials/input/final').glob('*.jsonl')}  # chỉ lô đã chốt, như merge_labels.py
rows = [json.loads(l) for f in sorted(TAGS.glob('*.jsonl')) if f.stem in CHOT for l in f.read_text().splitlines()]
KEY = ('H', 'D', 'Q', 'C')
NEED = {'D': 'H', 'Q': 'H', 'P': 'C'}

khoi = [r for r in rows if r['M'] == 'M.KHOI']
all_parts = [(r, p) for r in khoi for p in r['parts']]
Qs = [{'H': r['H'] or '—', 'D': r['D'] or '—', 'Q': r['Q'] or '—', 'C': p['C'],
       'P': '+'.join(p['P']) or '—', 'id': r['id'] + ('' if p['id'] == '_' else '#' + p['id'])}
      for r, p in all_parts if p['C']]
form = lambda q: tuple(q[k] for k in KEY)
forms = collections.defaultdict(list)
for q in Qs:
    forms[form(q)].append(q['id'])

def entropy(S, f):
    c = collections.Counter(q[f] for q in S); n = len(S)
    return -sum(v / n * math.log2(v / n) for v in c.values())

def allowed(asked):
    return [f for f in ('H', 'D', 'Q', 'C', 'P') if f not in asked and (f not in NEED or NEED[f] in asked)]

def greedy_order(first):
    """thứ tự tĩnh: mỗi bước lấy lớp có entropy có điều kiện cao nhất trên toàn kho"""
    asked, groups, out = [], [Qs], []
    while allowed(asked):
        score = {f: sum(len(g) / len(Qs) * entropy(g, f) for g in groups) for f in allowed(asked)}
        f = first if not asked else max(score, key=score.get)
        out.append((f, score[f])); asked.append(f)
        groups = [sub for g in groups for sub in split(g, f)]
        out[-1] += (sum(len(g) / len(Qs) * len({form(q) for q in g}) for g in groups),)
    return out

def split(g, f):
    d = collections.defaultdict(list)
    for q in g:
        d[q[f]].append(q)
    return list(d.values())

def ask_count(target, first, limit=5):
    """số lượt hỏi tới khi còn <= limit dạng; thứ tự thích nghi theo tập còn lại"""
    S, asked, n = Qs, [], 0
    while len({form(q) for q in S}) > limit:
        cand = [f for f in allowed(asked) if len({q[f] for q in S}) > 1]
        for f in allowed(asked):  # lớp chỉ còn 1 giá trị: bỏ qua, không hỏi
            if f not in cand and not (not asked and f == first):
                asked.append(f)
        if not asked and first:
            f = first
        else:
            cand = [f for f in allowed(asked) if len({q[f] for q in S}) > 1]
            if not cand:
                if not allowed(asked):
                    break
                continue
            f = max(cand, key=lambda x: entropy(S, x))
        asked.append(f); n += 1
        S = [q for q in S if q[f] == target[f]]
    return n

out = ['# NAV-SIM: mô phỏng hỏi giáo viên trên kho thật', 'Phiên bản: v1.03 · 2026-12-25 · (BA) Kane, Jarvis · sinh bằng `LEGO_LABELS=final python3 tools/nav_sim.py` trên ' + str(len(rows)) + ' mục (thư mục nhãn: ' + TAGS.name + '), không sửa tay', '']
w = out.append
w(f'Kho: {len(khoi)} bài M.KHOI, {len(all_parts)} câu hỏi; dùng {len(Qs)} câu có nhãn C ({len(all_parts)-len(Qs)} câu thiếu C bị loại). Giá trị trống của H, D, Q ghi "—" và tính như một giá trị.')

w('\n## a. Số dạng đề = (H, D, Q) × C')
n = len(forms)
w(f'Tổng **{n} dạng**, trung bình {len(Qs)/n:.1f} câu / dạng.\n\n| Cỡ dạng | Số dạng | % dạng | Số câu | % câu |\n|---|---:|---:|---:|---:|')
for name, lo, hi in [('≥ 10 câu', 10, 10**9), ('3–9 câu', 3, 9), ('1–2 câu', 1, 2)]:
    g = [v for v in forms.values() if lo <= len(v) <= hi]
    s = sum(map(len, g))
    w(f'| {name} | {len(g)} | {100*len(g)/n:.0f} | {s} | {100*s/len(Qs):.0f} |')
w('\n### Top 30 dạng\n| # | H | D | Q | C | Số câu | Ví dụ |\n|---:|---|---|---|---|---:|---|')
for i, (k, v) in enumerate(sorted(forms.items(), key=lambda x: (-len(x[1]), x[0]))[:30], 1):
    w(f'| {i} | {k[0]} | {k[1]} | {k[2]} | {k[3]} | {len(v)} | {v[0]} |')

w('\n## b. Thứ tự hỏi tham lam theo entropy (H trước D, Q; C trước P)')
for door, first in [('Cửa hình (hỏi H trước)', 'H'), ('Cửa câu hỏi (hỏi C trước)', 'C')]:
    w(f'\n**{door}**\n\n| Lượt | Lớp | Entropy (bit) | Số dạng còn lại trung bình |\n|---:|---|---:|---:|')
    for i, (f, h, left) in enumerate(greedy_order(first), 1):
        w(f'| {i} | {f} | {h:.2f} | {left:.1f} |')

w('\n## c. Số lượt hỏi để còn ≤ 5 dạng (mỗi câu thật làm đích một lần, thứ tự thích nghi)')
w('| Cửa | Trung bình | p50 | p90 | Lớn nhất | % câu cần > 4 lượt |\n|---|---:|---:|---:|---:|---:|')
sim = {}
for door, first in [('Hình trước', 'H'), ('Câu hỏi trước', 'C'), ('Tự do (entropy)', None)]:
    r = sorted(ask_count(q, first) for q in Qs)
    sim[door] = r
    w(f'| {door} | {sum(r)/len(r):.2f} | {r[len(r)//2]} | {r[int(.9*(len(r)-1))]} | {r[-1]} | {100*sum(x > 4 for x in r)/len(r):.1f} |')

w('\n## d. Node lá mỏng (< 10 mục) và node dày (> 25 %)')
w('Đếm theo mục; % tính trên số mục mà lớp đó có giá trị.\n')
w('| Lớp | Lá < 10 mục (số) | Node > 25 % |\n|---|---|---|')
for f in TAX['facets']:
    fid = f['id']
    if fid not in ('M', 'H', 'D', 'Q', 'E', 'A', 'C', 'P', 'O'):
        continue
    codes = [x[0] for x in f['nodes']]
    cnt, base = collections.Counter(), 0
    for r in rows:
        if fid in ('M', 'H', 'D', 'Q'):
            vs = {r[fid]} - {None}
        elif fid == 'E':
            vs = {e[0] for e in r['E']}
        elif fid == 'P':
            vs = {x for p in r['parts'] for x in p['P']}
        else:
            vs = {p[fid] for p in r['parts']} - {None}
        base += bool(vs); cnt.update(vs)
    leaf = [c for c in codes if not any(o.startswith(c + '.') for o in codes)]
    thin = ', '.join(f'{c} ({cnt[c]})' for c in leaf if cnt[c] < 10) or '—'
    fat = ', '.join(f'{c} ({100*cnt[c]/base:.0f} %)' for c in codes if cnt[c] > .25 * base) or '—'
    w(f'| {fid} ({base}) | {thin} | {fat} |')

w('\n## e. Phân bố C: H.TUDIEN so với H.CHOP.TG')
d = {h: collections.Counter(q['C'] for q in Qs if q['H'] == h) for h in ('H.TUDIEN', 'H.CHOP.TG')}
tot = {h: sum(c.values()) for h, c in d.items()}
share = lambda h, c: 100 * d[h][c] / max(tot[h], 1)
cs = sorted(set(d['H.TUDIEN']) | set(d['H.CHOP.TG']), key=lambda c: -(share('H.TUDIEN', c) + share('H.CHOP.TG', c)))
w(f'| C | TUDIEN % (n={tot["H.TUDIEN"]}) | CHOP.TG % (n={tot["H.CHOP.TG"]}) |\n|---|---:|---:|')
for c in cs[:15]:
    w(f'| {c} | {share("H.TUDIEN", c):.1f} | {share("H.CHOP.TG", c):.1f} |')
tvd = sum(abs(share('H.TUDIEN', c) - share('H.CHOP.TG', c)) for c in cs) / 2
grp = lambda h, g: 100 * sum(v for k, v in d[h].items() if k.startswith(g)) / max(tot[h], 1)
w('\nTheo nhóm lớn: ' + ' · '.join(f'{g[2:]} {grp("H.TUDIEN", g):.0f}/{grp("H.CHOP.TG", g):.0f} %' for g in ['C.GT', 'C.SS', 'C.VG', 'C.GOC', 'C.KC', 'C.TT']) + ' (tứ diện / chóp tam giác).')
w(f'\nKhoảng cách phân bố (total variation) = **{tvd:.0f} %** (0 % = giống hệt). Đề xuất: ' + ('TÁCH (giữ hai node), dùng chung kho câu hỏi.' if tvd > 20 else 'có thể GỘP.'))
w('\n## f. Gợi ý ba bậc lùi (CATEGORY-TREE §11.3)')
w('Mỗi câu thật làm đích một lần; bài mẫu = bài KHÁC (đếm theo mục, không tính chính bài đó) có ít nhất 1 câu khớp. Bậc sau bao gồm bậc trước.\n')
w('| Bậc | Khoá khớp | % câu có ≥ 3 bài mẫu | % câu có 1–2 | % câu có 0 | Trung vị số bài |\n|---:|---|---:|---:|---:|---:|')
tier_out = []
for i, keys in enumerate([('H', 'D', 'Q', 'C'), ('H', 'Q', 'C'), ('H', 'C')], 1):
    idx = collections.defaultdict(set)
    for q in Qs:
        idx[tuple(q[k] for k in keys)].add(q['id'].split('#')[0])
    ns = sorted(len(idx[tuple(q[k] for k in keys)]) - 1 for q in Qs)
    pct = lambda f: 100 * sum(map(f, ns)) / len(ns)
    tier_out.append(round(pct(lambda n: n >= 3), 1))
    w(f'| {i} | ({", ".join(keys)}) | {pct(lambda n: n >= 3):.1f} | {pct(lambda n: 0 < n < 3):.1f} | {pct(lambda n: n == 0):.1f} | {ns[len(ns) // 2]} |')
print('ba bậc lùi, % câu >= 3 bài mẫu:', tier_out)

w('\n## Lịch sử\n| Phiên bản | Ngày | Thay đổi | Ai |\n|---|---|---|---|\n| v1.03 | 2026-12-25 | Sinh lại trên NHÃN CHỐT final/ (1.472 mục, máy + người đọc) | Jarvis |\n| v1.02 | 2026-12-25 | Sinh lại trên nhãn máy v1.02 (taxonomy v1.05, K-GEOCAT7) | Kane |\n| v1.01 | 2026-12-25 | Sinh lại trên nhãn máy v1.01 (taxonomy v1.03); +mục f ba bậc lùi | Kane |\n| v1.00 | 2026-12-25 | Sinh lần đầu trên nhãn máy v1.00 (taxonomy v1.01) | Kane |')
(LEGO / 'NAV-SIM.md').write_text('\n'.join(out) + '\n')
print(n, 'dạng;', {k: (round(sum(v)/len(v), 2), v[int(.9*(len(v)-1))]) for k, v in sim.items()})
