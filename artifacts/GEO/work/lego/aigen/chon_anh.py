#!/usr/bin/env python3
"""Chọn 200 ảnh đo B11 -> CHON-ANH.jsonl. Phiên bản: v1.00 · 2026-12-30 · (Delivery Lead) Jarvis Main
Luật: mọi bài bắt buộc hình có đáp án đúng (ảnh cần cắt tay vẫn lấy, QC cắt), còn lại rút ngẫu nhiên có hạt giống từ ảnh tu-dong
có hình, chia đều theo sách và loại hình; 60 chỉnh / 140 cuối. Bài bắt buộc: 1/3 vào chỉnh.
"""
import json, random, collections, re
rd = lambda f: [json.loads(l) for l in open(f)]
BO = {'ck5-w27', 'l11d12-38', 'oxd5-29', 'lop11-290', 'ck5-w10', 'ck5-w39', 'ck5-o6', 'l11d14-18'}
import lap_t4 as t4
K = {i['code']: i for i in t4.kho()[0]}
coma = lambda m: m in K and t4.dang_cua(K[m]['y'])
cat = {r['ma']: r for r in rd('CAT-ANH.jsonl')}; lo = {r['ma']: r for r in rd('LOAI-HINH.jsonl')}
r = random.Random('b11-anh')
bb = sorted(m for m in lo if lo[m]['vai_tro'] == 'bat-buoc' and m not in BO and coma(m))
g = collections.defaultdict(list)
for m in sorted(lo):
    if lo[m]['vai_tro'] == 'ho-tro' and m not in BO and cat[m]['trang_thai'] == 'tu-dong' and cat[m].get('co_hinh') and coma(m):
        g[re.match(r'[a-z]+\d*', m)[0], lo[m]['loai_hinh']].append(m)
for v in g.values(): r.shuffle(v)
ht = []
while len(ht) < 200 - len(bb):
    for k in sorted(g):
        if g[k] and len(ht) < 200 - len(bb): ht.append(g[k].pop())
r.shuffle(bb); r.shuffle(ht)
n = len(bb) // 3
chinh = set(bb[:n] + ht[:60 - n])
out = [{'ma': f'I{i:03}', 'code': m, 'anh': f'cat-anh/ro/{m}.png', 'tap': 'chinh' if m in chinh else 'cuoi'} for i, m in enumerate(sorted(chinh) + sorted(set(bb + ht) - chinh), 1)]
open('CHON-ANH.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in out))
print(len(out), 'bắt buộc', len(bb), 'thiếu mã dạng', [m for m in lo if lo[m]['vai_tro'] == 'bat-buoc' and not coma(m)], collections.Counter(lo[x['code']]['loai_hinh'] for x in out), collections.Counter(re.match(r'[a-z]+\d*', x['code'])[0] for x in out))
print('cắt tay', [x['code'] for x in out if cat[x['code']]['trang_thai'] != 'tu-dong'])
