#!/usr/bin/env python3
"""Lập danh sách ảnh cho các run đọc ảnh B11. Phiên bản: v1.01 · 2026-12-30 · (Delivery Lead) Jarvis Main
  python3 lap_run_anh.py chinh|cuoi   -> <RAW>/cat-anh/ds-<tap>-{ro,xau,hinh}.jsonl {ma, anh}; ảnh hình riêng ở cat-anh/hinh/
chinh: 60 ảnh rõ, 40 ảnh xấu (mỗi kiểu 5 bài, mức 1,2,2,3,3), 20 hình không kèm chữ.
cuoi: 140 ảnh rõ, 20 bài x 19 kiểu xấu (thang THANG, nặng hơn anh.py vì mức cũ chưa làm AI đọc sai), 80 hình không kèm chữ. Rút có hạt giống; bài làm xấu phải có hình.
Lịch sử: v1.01 · thang làm xấu nặng hơn cho bộ cuối · v1.00 · bản đầu
"""
import json, random, sys, glob
from pathlib import Path
from PIL import Image
import anh
RAW = anh.raw_dir() / 'cat-anh'
rd = lambda f: [json.loads(l) for l in open(f)]
tap = sys.argv[1]
# mỗi bậc là chuỗi phép: thu (tỉ lệ), mo (bán kính), rung (dài), toi (hệ số sáng), nen (chất lượng JPEG), hoặc phép có sẵn của anh.py (kiểu, mức)
THANG = {'thu1': [('thu', .3)], 'thu2': [('thu', .22)], 'thu3': [('thu', .16)], 'thu4': [('thu', .12)],
         'mo1': [('mo', 3.5)], 'mo2': [('mo', 5)], 'mo3': [('mo', 7)],
         'rung1': [('rung', 15)], 'rung2': [('rung', 23)], 'rung3': [('rung', 33)],
         'toi1': [('toi', .18)], 'toi2': [('toi', .1)], 'toi3': [('toi', .05)],
         'nen1': [('nen', 7)], 'nen2': [('nen', 3)],
         'dt1': [('nghieng', 2), ('bong', 1), ('thu', .5), ('mo', .8), ('nen', 30)], 'dt2': [('nghieng', 2), ('bong', 2), ('thu', .35), ('mo', 1), ('nen', 20)],
         'dt3': [('nghieng', 3), ('bong', 2), ('thu', .25), ('mo', 1), ('nen', 15)], 'che2': [('che', 2)]}


def xau_thang(tep, ma, ten, ra):
    from io import BytesIO
    import hashlib, numpy as np
    from PIL import ImageFilter
    hat = int(hashlib.sha256(f'{ma}|{ten}'.encode()).hexdigest()[:8], 16)
    im, q, ts = Image.open(tep).convert('RGB'), None, {}
    for k, v in THANG[ten]:
        if k == 'thu': im = im.resize((max(1, round(im.width * v)), max(1, round(im.height * v))), Image.BILINEAR)
        elif k == 'mo': im = im.filter(ImageFilter.GaussianBlur(v))
        elif k == 'rung':
            a = np.asarray(im, np.float32); b = np.pad(a, ((v, v), (v, v), (0, 0)), mode='edge'); acc = np.zeros_like(a); g = random.Random(hat).uniform(0, np.pi)
            for t in np.linspace(-(v - 1) / 2, (v - 1) / 2, v):
                x, y = round(t * np.cos(g)), round(t * np.sin(g)); acc += b[v + y:v + y + im.height, v + x:v + x + im.width]
            im = Image.fromarray((acc / v).astype(np.uint8))
        elif k == 'toi': im = Image.fromarray((np.asarray(im, np.float32) * v + np.random.default_rng(hat).normal(0, 8, (im.height, im.width, 1))).clip(0, 255).astype(np.uint8))
        elif k == 'nen': q = v
        else: im, ts[k], _ = anh.lam_xau(im, k, v, hat)
    p = Path(ra) / f'{ma}__{ten}.{"jpg" if q else "png"}'; im.save(p, **({'quality': q} if q else {}))
    return {'ma': ma, 'kieu': ten[:-1], 'muc': int(ten[-1]), 'tep': str(p), 'hat': hat, 'tham_so': {'phep': THANG[ten], **ts}}


ch = [c for c in rd('CHON-ANH.jsonl') if c['tap'] == tap]
hop = {r['ma']: r for f in glob.glob('HOP-HINH-?.jsonl') for r in rd(f)}
r = random.Random('b11-xau-' + tap)
ro = lambda c: str(RAW / 'ro' / (c['code'] + '.png'))
tot = [c for c in ch if not hop[c['ma']]['hong']]
co = [c for c in tot if hop[c['ma']]['hop']]
ghi = lambda t, R: (RAW / f'ds-{tap}-{t}.jsonl').write_text(''.join(json.dumps(x) + '\n' for x in R)) and print(tap, t, len(R))
ghi('ro', [{'ma': c['ma'], 'anh': ro(c)} for c in tot])
(RAW / 'xau').mkdir(exist_ok=True); (RAW / 'hinh').mkdir(exist_ok=True)
if tap == 'chinh':
    viec = [(c, k, m) for k in anh.KIEU for c, m in zip(r.sample(co, 5), (1, 2, 2, 3, 3))]
else:
    viec = [(c, t[:-1], int(t[-1])) for c in r.sample(co, 20) for t in THANG]
X, S = [], []
for c, k, m in viec:
    d = anh.xau_mot(ro(c), c['code'], k, m, RAW / 'xau') if tap == 'chinh' else xau_thang(ro(c), c['ma'], f'{k}{m}', RAW / 'xau')
    X.append({'ma': f"{c['ma']}__{k}{m}", 'anh': d['tep']}); S.append(d | {'ma': X[-1]['ma']})
ghi('xau', X); (RAW / f'xau-{tap}.jsonl').write_text(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in S))
H = []
for c in sorted(r.sample(co, min(len(co), 20 if tap == 'chinh' else 80)), key=lambda c: c['ma']):
    im = Image.open(ro(c)).convert('RGB'); x0, y0, x1, y1 = hop[c['ma']]['hop']
    p = RAW / 'hinh' / f"{c['ma']}.png"; im.crop((max(0, x0 - 6), max(0, y0 - 6), min(im.width, x1 + 6), min(im.height, y1 + 6))).save(p); H.append({'ma': c['ma'], 'anh': str(p)})
ghi('hinh', H)
