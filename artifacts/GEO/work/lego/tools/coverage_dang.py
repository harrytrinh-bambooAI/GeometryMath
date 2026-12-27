#!/usr/bin/env python3
"""coverage_dang.py v1.01 · 2026-12-28 (v1.01: danh mục dạng cố định DANG-BASE.jsonl; dạng mới đếm riêng, vào danh mục khi ≥ 3 câu) · (Delivery Lead) Jarvis Main

Đếm câu hỏi theo DẠNG ĐỀ trên toàn kho (materials/input/items + nhãn final/ hoặc tags/).
Dạng HHKG = (H, D, Q) × C (CATEGORY-TREE.md §dạng đề); dạng Oxyz = O.
Một câu hỏi = một ý (part) đã gắn nhãn.

Dùng:
  python3 coverage_dang.py                 # in tóm tắt
  python3 coverage_dang.py --gap out.jsonl # ghi danh sách dạng < MIN (thiếu bao nhiêu)
  python3 coverage_dang.py --min 10 --check  # exit 1 nếu còn dạng < MIN

"có đáp án" = mục có answer từ nguồn cho ý đó hoặc có solution chép từ nguồn.
"""
import argparse, collections as C, glob, json, os, sys

BASE = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'materials', 'input')


def load():
    items = {}
    for f in sorted(glob.glob(os.path.join(BASE, 'items', '*.jsonl'))):
        for line in open(f, encoding='utf-8'):
            if line.strip():
                r = json.loads(line)
                items[r['id']] = r
    tags = {}
    for sub in ('tags', 'final'):  # final ghi đè tags
        for f in sorted(glob.glob(os.path.join(BASE, sub, '*.jsonl'))):
            for line in open(f, encoding='utf-8'):
                try:
                    r = json.loads(line)
                except Exception:
                    continue
                if 'parts' in r and ('H' in r or 'O' in r):
                    tags[r['id']] = r
    return items, tags


def has_answer(it, pid):
    a = it.get('answer')
    if isinstance(a, dict):
        if a.get(pid) not in (None, '', []):
            return True
    elif a not in (None, '', [], {}):
        return True
    return bool(it.get('solution'))


def dang_key(t, p):
    if t.get('H') is None:
        return ('OXYZ', p.get('O') or 'O.?')
    return ('HHKG', t.get('H'), t.get('D'), t.get('Q'), p.get('C'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--min', type=int, default=10)
    ap.add_argument('--gap')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--base', default=os.path.join(os.path.dirname(__file__), '..', 'DANG-BASE.jsonl'))
    ap.add_argument('--promote', type=int, default=3, help='dạng mới có ≥ N câu thì vào danh mục')
    a = ap.parse_args()
    items, tags = load()
    base = set()
    if a.base and os.path.exists(a.base):
        base = {tuple(json.loads(l)) for l in open(a.base, encoding='utf-8') if l.strip()}
    n = C.Counter(); n_ans = C.Counter()
    for i, t in tags.items():
        it = items.get(i)
        if not it:
            continue
        for p in t['parts']:
            k = dang_key(t, p)
            n[k] += 1
            if has_answer(it, p.get('id')):
                n_ans[k] += 1
    untagged = len(set(items) - set(tags))
    tot = sum(n.values())
    newk = {k: v for k, v in n.items() if base and k not in base}
    inlist = {k for k in base} | {k for k, v in newk.items() if v >= a.promote}
    for k in inlist:
        n.setdefault(k, 0)
    below = {k: n[k] for k in inlist if n[k] < a.min} if base else {k: v for k, v in n.items() if v < a.min}
    print(f'mục {len(items)} · chưa gắn nhãn {untagged} · câu hỏi {tot} · có đáp án/lời giải {sum(n_ans.values())}')
    for scope in ('HHKG', 'OXYZ'):
        ks = [k for k in (inlist if base else n) if k[0] == scope]
        b = [k for k in ks if n[k] < a.min]
        print(f'{scope}: {len(ks)} dạng · {sum(n[k] for k in ks)} câu · dạng < {a.min}: {len(b)} · còn thiếu {sum(a.min - n[k] for k in b)} câu')
    if base:
        out = {k: v for k, v in newk.items() if v < a.promote}
        print(f'danh mục: {len(inlist)} dạng ({len(base)} gốc + {len(inlist) - len(base)} dạng mới đủ {a.promote} câu) · dạng mới ngoài danh mục: {len(out)} dạng, {sum(out.values())} câu (vẫn trong kho)')
    print(f'dạng dày nhất: {max(n.values()) if n else 0} câu; tổng nếu mọi dạng ≥ {a.min}: {tot + sum(a.min - v for v in below.values())}')
    if a.gap:
        with open(a.gap, 'w', encoding='utf-8') as fo:
            for k, v in sorted(below.items(), key=lambda kv: (kv[1], [str(x) for x in kv[0]])):
                fo.write(json.dumps({'dang': list(k), 'co': v, 'co_dap_an': n_ans[k], 'thieu': a.min - v}, ensure_ascii=False) + '\n')
        print('đã ghi', a.gap, len(below), 'dạng')
    if a.check and below:
        sys.exit(1)


if __name__ == '__main__':
    main()
