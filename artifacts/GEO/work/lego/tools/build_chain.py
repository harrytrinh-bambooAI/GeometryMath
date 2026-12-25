#!/usr/bin/env python3
"""Đếm chuỗi tiền đề trên bài nhiều ý: (C ý trước -> C ý sau) theo khung (H, Q) -> ../CHAIN.md.
Phiên bản: v1.00 · 2026-12-25 · (BA) Kane
Chạy: python3 build_chain.py   (sau tag_input.py)
Lịch sử: v1.00 · 2026-12-25 · bản đầu · Kane
"""
import json, re, collections
from pathlib import Path
import tag_input as T

NAME = {n[0]: n[1].split(' (')[0] for f in T.TAX['facets'] for n in f['nodes']}
items = {i['id']: i for _, L in T.load() for i in L}
tags = [json.loads(l) for f in sorted(T.TAGS.glob('*.jsonl')) for l in f.read_text().splitlines() if l.strip()]

OBJ = r"(?<![A-Za-z\\])(?:[A-Z]'?){1,4}(?![A-Za-z{])"
def objects(raw):
    """tên điểm / đoạn / mặt trong phần công thức $...$"""
    math = ' '.join(re.findall(r'\$([^$]*)\$', raw))
    return {m for m in re.findall(OBJ, math)}
def points(objs):
    return {p for o in objs for p in re.findall(r"[A-Z]'?", o)}

multi = [(t, items[t['id']]) for t in tags if len(t['parts']) > 1 and items[t['id']].get('parts') and t['M'] != 'M.OXYZ']
n_ds = sum(it.get('format') == 'DS' for _, it in multi)
pairs = collections.Counter(); ex = collections.defaultdict(list); byframe = collections.defaultdict(collections.Counter)
use = collections.Counter(); total = 0
for t, it in multi:
    ds = it.get('format') == 'DS'
    stem_pts = points(objects(it.get('stem') or ''))
    seen_obj, new_pts = set(), set()
    for k, (p, raw) in enumerate(zip(t['parts'], it['parts'])):
        o = objects(raw['text'])
        if k and not ds:
            total += 1
            use['obj'] += bool({x for x in o if len(x.replace("'", '')) > 1} & seen_obj)
            use['newpt'] += bool(points(o) & new_pts)
        seen_obj |= {x for x in o if len(x.replace("'", '')) > 1}
        new_pts |= points(o) - stem_pts
    if ds:
        continue  # ý Đúng/Sai là các mệnh đề độc lập, không tính chuỗi
    for a, b in zip(t['parts'], t['parts'][1:]):
        if a['C'] and b['C']:
            key = (a['C'], b['C'])
            pairs[key] += 1
            if it['id'] not in ex[key]:
                ex[key].append(it['id'])
            byframe[(t['H'] or '-', t['Q'] or '-')][key] += 1

label = lambda c: f'{c} {NAME.get(c, "")}'.strip()
md = ['# CHAIN: câu nào hay đi sau câu nào (bài nhiều ý trong kho)',
      'Phiên bản: v1.00 · 2026-12-25 · (BA) Kane · sinh bởi `tools/build_chain.py` từ nhãn máy (C của ý liền trước -> ý liền sau)', '',
      f'- Bài nhiều ý (hình không gian, không Oxyz): {len(multi)}; trong đó Đúng/Sai {n_ds} bài **không** đưa vào chuỗi (ý độc lập). Còn {len(multi) - n_ds} bài, {sum(pairs.values())} cặp liền nhau.',
      f'- Ý sau (không phải ý đầu): {total}. Dùng lại **đoạn / mặt** đã gọi ở ý trước: {use["obj"]} = {100 * use["obj"] / max(total, 1):.1f} %. '
      f'Dùng lại **điểm do ý trước đặt thêm** (không có trong đề dẫn): {use["newpt"]} = {100 * use["newpt"] / max(total, 1):.1f} %.',
      '- Suy bằng tên điểm: là dấu hiệu có thể phụ thuộc, **chưa phải** chứng minh ý sau dùng kết quả ý trước. Nhãn C là nhãn máy.', '',
      '## 1. 40 cặp hay gặp nhất', '| # | Ý trước | Ý sau | Số cặp | Số bài | Ví dụ |', '|---:|---|---|---:|---:|---|']
for i, (key, n) in enumerate(pairs.most_common(40), 1):
    md.append(f'| {i} | {label(key[0])} | {label(key[1])} | {n} | {len(ex[key])} | {", ".join(ex[key][:3])} |')
md += ['', '## 2. Theo khung (H, Q), khung có từ 8 cặp, 5 cặp đầu mỗi khung', '| Khung H · Q | Tổng cặp | Cặp (số) |', '|---|---:|---|']
for frame, c in sorted(byframe.items(), key=lambda kv: -sum(kv[1].values())):
    if sum(c.values()) >= 8:
        md.append(f'| {frame[0]} · {frame[1]} | {sum(c.values())} | ' + ' · '.join(f'{a} → {b} ({n})' for (a, b), n in c.most_common(5)) + ' |')
md += ['', '## Lịch sử', '| Phiên bản | Ngày | Thay đổi | Ai |', '|---|---|---|---|', '| v1.00 | 2026-12-25 | Bản đầu (K-GEOCAT7) | (BA) Kane |']
(T.HERE.parent / 'CHAIN.md').write_text('\n'.join(md) + '\n')
print('\n'.join(md[3:6])); print('\n'.join(md[9:17]))
