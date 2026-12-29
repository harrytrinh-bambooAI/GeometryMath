#!/usr/bin/env python3
"""vitri.py <run soạn> [run chấm]: đếm chữ của phương án đúng ở câu trắc nghiệm và so với vi_tri_dung của phiếu.
Phiên bản: v1.00 · 2026-12-29 · (Delivery Lead) Jarvis Main · công cụ đo phụ, không thuộc sáu cổng."""
import json, os, re, sys, collections
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
run = sys.argv[1]; cham = sys.argv[2] if len(sys.argv) > 2 else None
d = f'{A}/runs/{run}'
dem, khop, tong_co, lech, tt_khop, tt_tong, tt_lech = collections.Counter(), 0, 0, [], 0, 0, []
for f in sorted(os.listdir(f'{d}/out')):
    ma = f[:-5]; o = json.load(open(f'{d}/out/{f}'))
    if o.get('loai_cau') != 'TN': continue
    chu = str(o['y'][0]['ket_qua'].get('gia_tri')); dem[chu] += 1
    ph = json.loads(re.search(r'<phieu>\s*(\{.*?\})\s*</phieu>', json.load(open(f'{d}/in/{f}'))['user'], re.S).group(1))
    if 'vi_tri_dung' in ph:
        tong_co += 1
        if chu == ph['vi_tri_dung']: khop += 1
        else: lech.append(f"{ma}: phiếu {ph['vi_tri_dung']}, AI {chu}")
    if cham and os.path.exists(f'{A}/runs/{cham}/out/{f}'):
        c = json.load(open(f'{A}/runs/{cham}/out/{f}')); tt_tong += 1
        pa = c.get('phuong_an_dung') or []
        if pa == [chu]: tt_khop += 1
        else: tt_lech.append(f"{ma}: AI {chu}, trọng tài {pa}")
print(f'{run}: câu TN {sum(dem.values())} · chữ đúng', dict(sorted(dem.items())))
if tong_co: print(f'  đúng chữ phiếu ghi: {khop}/{tong_co}', lech)
if cham: print(f'  trọng tài thấy đúng một phương án và trùng chữ: {tt_khop}/{tt_tong}', tt_lech)
