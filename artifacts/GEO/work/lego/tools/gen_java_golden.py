#!/usr/bin/env python3
"""Sinh tệp đối chiếu cho LegoParserTest / LegoNavigatorTest (BE-3) từ bản Python.
Phiên bản: v1.03 · 2026-12-29 · (Dev BE) Justin
Chạy: python3 gen_java_golden.py  -> app/server/src/test/resources/lego/{parser,navigator}-golden.jsonl

Dùng lại parse_query.parse / match / under và nav_sim.entropy / NEED (đọc bằng ast vì nav_sim chạy là ghi NAV-SIM.md).
Phần luật điều hướng / ba bậc lùi mà hai tool không có sẵn hàm (TECH-LEGO-UX §3(b)-(c), demo/index.html) viết ở đây;
LegoNavigator.java phải khớp đúng tệp này. Nhãn: materials/input/final, mọi mục của lô đã chốt.
Lịch sử: v1.03 · 2026-12-29 · bộ "lop" thêm bản không dấu và câu PO-118 · Justin ‖ v1.02 · 2026-12-29 · bộ "lop" không vào ca điều hướng · Justin ‖ v1.01 · 2026-12-29 · bộ câu "lop" (lớp lọc, PO-110) · Justin ‖ v1.00 · 2026-12-25 · bản đầu · Justin
"""
import ast, collections, json, math, random, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
import parse_query as P

ROOT = HERE.parents[4]
OUT = ROOT / 'app/server/src/test/resources/lego'
tree = ast.parse((HERE / 'nav_sim.py').read_text())
NS = {'collections': collections, 'math': math}
keep = [n for n in tree.body if (isinstance(n, ast.FunctionDef) and n.name == 'entropy')
        or (isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == 'NEED')]
exec(compile(ast.Module(body=keep, type_ignores=[]), 'nav_sim', 'exec'), NS)

ITEMS = sorted((json.loads(l) for f in (HERE.parents[2] / 'materials/input/final').glob('*.jsonl')
                for l in f.read_text().splitlines() if l.strip()), key=lambda r: r['id'])
NAMES = {n[0] for f in P.T.TAX['facets'] for n in f['nodes']}
TIERS = [[], ['D'], ['D', 'Q']]
MAX_ASK, MAX_FORMS, MIN_ITEMS = 4, 5, 3

def has_kids(c):
    return any(n.startswith(c + '.') for n in NAMES)

def normalise(sel):
    """Oxyz chỉ khớp theo Miền và Dạng Oxyz."""
    if sel.get('M') == 'M.OXYZ':
        return {k: v for k, v in sel.items() if k in ('M', 'O', 'A')}
    return sel

def part_hit(p, sel):
    return all(k not in sel or P.under(p.get(k), sel[k]) for k in ('C', 'O')) and ('P' not in sel or sel['P'] in (p.get('P') or []))

def find(sel, drop=()):
    keys = {k: v for k, v in sel.items() if k in ('M', 'H', 'D', 'Q') and k not in drop}
    ask = any(k in sel for k in 'COP')
    return [t for t in ITEMS if P.match(t, keys) and (not ask or any(part_hit(p, sel) for p in t['parts']))]

def pool(sel):
    best = None
    for tier, drop in enumerate(TIERS, 1):
        real = [k for k in drop if k in sel]
        items = find(sel, real)
        if best is None or len(items) > len(best[1]):
            best = (tier, items)
        if len(items) >= MIN_ITEMS:
            break
    return best

def next_step(sel, asked):
    sel = normalise(sel)
    tier, items = pool(sel)
    rows = [(t, p) for t in items for p in t['parts'] if part_hit(p, sel)]
    forms = {(t['H'], t['D'], t['Q'], p['C'] or p['O']) for t, p in rows if p['C'] or p['O']}
    out = {'tier': tier, 'items': len(items), 'forms': len(forms), 'layer': None, 'options': []}
    m = sel.get('M')
    layers = ['O'] if m == 'M.OXYZ' else ['C'] if m == 'M.LY-THUYET' else ['H', 'C'] if m == 'M.TRON-XOAY' else ['H', 'D', 'Q', 'C', 'P']
    ask = 'O' if m == 'M.OXYZ' else 'C'
    S = [{'H': t['H'] or '—', 'D': t['D'] or '—', 'Q': t['Q'] or '—', 'C': p['C'] or '—', 'O': p['O'] or '—',
          'P': '+'.join(p.get('P') or []) or '—', 't': t, 'p': p} for t, p in rows if p[ask]]
    cand = []
    for k in layers:
        need = NS['NEED'].get(k)
        if k in asked or (need and need not in sel) or (k in sel and not has_kids(sel[k])) or (k == 'P' and 'C' in sel and has_kids(sel['C'])):
            continue
        cnt = collections.Counter()
        for code, item in {(v, q['t']['id']) for q in S for v in ((q['p'].get('P') or []) if k == 'P' else [q[k]]) if v != '—'}:
            if k not in sel or P.under(code, sel[k]):
                cnt[code] += 1
        if len(cnt) > 1:
            cand.append((k, sorted(cnt.items(), key=lambda x: (-x[1], x[0]))))
    if len(asked) >= MAX_ASK or not cand or len(forms) <= MAX_FORMS:
        return out
    best = next((c for c in cand if c[0] == 'H'), None) or max(cand, key=lambda c: round(NS['entropy'](S, c[0]), 9))
    out['layer'], out['options'] = best[0], [list(o) for o in best[1]]
    return out

def suggest(sel):
    sel = normalise(sel)
    out, seen = [], set()
    for tier, drop in enumerate(TIERS, 1):
        if tier > 1 and (len(out) >= MIN_ITEMS or not any(k in sel for k in drop)):
            continue
        found = []
        for t in find(sel, drop):
            if t['id'] in seen:
                continue
            plus = sum(e in {x for x, _ in t['E']} for e in sel.get('E', [])) + sum(k in t['K'] for k in sel.get('K', []))
            plus += any(p.get('A') == sel.get('A') and part_hit(p, sel) for p in t['parts']) if sel.get('A') else 0
            found.append((-(plus * 10 + (2 if t['solution_source'] == 'nguon' else 0)), t['id']))
        for _, i in sorted(found):
            seen.add(i)
            out.append([i, tier])
    return out

# PO-110: câu nói lớp (và số đo không phải lớp)
GRADE_QUERIES = ['lớp 11', 'toán 12', 'khối 11', 'LỚP 12', 'lop 11', 'toan 12', 'khoi 11', 'thể tích khối chóp lớp 11',
                 'mặt cầu ngoại tiếp hình chóp, khối 11', 'lớp 11 và 12', 'toán 11, 12', 'lớp 10',
                 'hình chóp đáy hình vuông cạnh 12', 'cạnh bằng 11', 'khối 12 mặt đều', 'thể tích khối 12,5', 'lớp 11A có 12 bạn',
                 # PO-116 điểm 1 (bỏ lọc / phủ định), CR-S4-06, 07, NG-1
                 'không lấy bài lớp 12', 'thể tích khối chóp, không lấy bài lớp 12', 'trừ lớp 11', 'khong lay lop 12',
                 'không phải lớp 11 mà lớp 12', 'bỏ lọc lớp 11', 'bỏ lớp', 'không phải lớp 10', 'không lấy lớp 11 và 12',
                 'lớp 11 với 12', 'lớp 11 đến 12', 'lớp 11 tới 12', 'lớp 11 lẫn 12', 'lớp 11 + 12',
                 'khối 12 mặt', 'khối 12 cạnh', 'thể tích khối 12 lít', 'khối 10 mặt', 'khối 12 mặt cầu ngoại tiếp',
                 'thể tích khối trụ lớp 12', 'lớp 10.', 'tìm bài lớp 10',
                 # PO-118 điểm 1-4 (CR-S4-15, 18, 19, 20)
                 'lăng trụ lớp 11', 'thể tích khối lăng trụ lớp 12', 'hình trụ lớp 12', 'trừ lớp 12', 'tìm bài trừ lớp 12',
                 'lăng trụ, trừ lớp 12', 'tru lop 12', 'tim bai tru lop 12',
                 'không lấy các bài lớp 12', 'không lấy đề lớp 12', 'không phải là lớp 12', 'loại lớp 12', 'loại bỏ lớp 12',
                 'bỏ các bài lớp 12', 'bỏ lớp 12', 'không muốn lấy bài tập lớp 11', 'đừng lấy đề thi khối 12', 'tránh chọn câu hỏi toán 11',
                 'các loại bài lớp 12', 'bộ đề lớp 12', 'thể tích khối chóp, không lấy các bài lớp 12',
                 'không lấy lớp 12, lớp 11 thôi', 'bỏ lọc lớp và tìm hình trụ', 'không lọc lớp nữa', 'bỏ lọc lớp giúp tôi',
                 'đừng lọc lớp', 'không cần lọc lớp nhé', 'bỏ lớp sơn trên hình trụ', 'bài tập lớp 10', 'hình học lớp 10',
                 'đề thi lớp 10', 'không lấy bài lớp 10',
                 # R-31
                 'ko lấy bài lớp 12']
# CR-S4-15: mỗi câu có dấu có thêm bản không dấu
GRADE_QUERIES = list(dict.fromkeys(GRADE_QUERIES + [P.strip_accents(q.lower()) for q in GRADE_QUERIES]))

def jsonl(path):
    return [json.loads(l) for l in Path(path).read_text().splitlines() if l.strip().startswith('{')]

def main():
    sets = [('query-set', [r['q'] for r in jsonl(HERE.parent / 'QUERY-SET.jsonl')]),
            ('query-dev', [r['q'] for r in jsonl(HERE / 'query_dev.jsonl')])]
    sets.append(('khong-dau', [P.strip_accents(q.lower()) for _, qs in sets for q in qs]))
    stems = sorted((i['id'], i['stem']) for i in P.ITEMS.values() if i.get('stem'))
    sets.append(('de-trong-kho', [s for _, s in random.Random(1225).sample(stems, 300)]))
    full = [' '.join([i.get('stem') or ''] + [p['text'] for p in i.get('parts') or []]) for _, i in sorted(P.ITEMS.items())]
    units = [t for t in full if 'cm³' in P.T.norm(t)][:10]  # ³ là chữ với Python, không phải với Java: từng lệch
    sets.append(('de-kem-y', units + random.Random(1225).sample(full, 100)))
    sets.append(('lop', GRADE_QUERIES))
    parsed = [{'set': n, 'q': q, 'layers': P.parse(q), 'wish': P.wishes(q)} for n, qs in sets for q in qs]

    sels = [('harry', {'M': 'M.KHOI', 'H': 'H.CHOP.TG', 'D': 'D.TG.CAN', 'Q': 'Q.CHAN.DINH', 'E': ['E.TRUNG-DIEM'], 'A': 'A.TINH', 'C': 'C.GOC.MP-MP'}),
            ('rong', {})]
    sels += [(f"{r['set']}#{i}", r['layers']) for i, r in enumerate(parsed) if r['set'] not in ('khong-dau', 'lop')]
    # bộ "lop" chỉ đối chiếu parser: bản Python không lọc lớp ở điều hướng (lọc lớp có ca Java riêng)
    rnd = random.Random(1225)
    for t in rnd.sample(ITEMS, 120):  # đích là bài thật: chọn ngẫu nhiên một phần nhãn
        p = rnd.choice(t['parts'])
        full = {'M': t['M'], 'H': t['H'], 'D': t['D'], 'Q': t['Q'], 'C': p['C'], 'O': p['O'], 'A': p.get('A'),
                'P': (p.get('P') or [None])[0], 'E': sorted({e for e, _ in t['E']}), 'K': t['K']}
        sels.append((t['id'], {k: v for k, v in full.items() if v and rnd.random() < 0.6}))

    nav = []
    for name, sel in sels:
        nav.append({'case': name, 'sel': sel, 'asked': [], 'next': next_step(sel, []), 'suggest': suggest(sel)})
    for name, sel in sels[:40]:  # đi tiếp: luôn bấm lựa chọn đầu
        sel, asked = dict(sel), []
        while (step := next_step(sel, asked))['layer'] and len(asked) <= MAX_ASK:
            sel[step['layer']] = step['options'][0][0]
            asked = asked + [step['layer']]
            nav.append({'case': f'{name}+{len(asked)}', 'sel': dict(sel), 'asked': asked, 'next': next_step(sel, asked), 'suggest': suggest(sel)})

    OUT.mkdir(parents=True, exist_ok=True)
    for name, rows in (('parser-golden', parsed), ('navigator-golden', nav)):
        (OUT / f'{name}.jsonl').write_text(''.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) + '\n' for r in rows))
    print('parser:', {n: len(q) for n, q in sets}, '· navigator:', len(nav))
    h = nav[0]
    print('ví dụ chuẩn: bậc 1 =', sum(t == 1 for _, t in h['suggest']), '· bậc 2 =', sum(t == 2 for _, t in h['suggest']),
          '· bậc 3 =', sum(t == 3 for _, t in h['suggest']), '·', {k: v for k, v in h['next'].items() if k != 'options'})

if __name__ == '__main__':
    main()
