#!/usr/bin/env python3
"""So hai run mô tả bài trên cùng yêu cầu: bản lệnh mới có đổi kết quả của bản cũ không. Không gọi AI.
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL328
Chạy: python3 so_mota.py <run cũ> <run mới>     thoát 0 khi không có chỗ khác phải đọc
Phải đọc: thiếu đầu ra, sai khuôn, đổi phạm vi, đổi so_lieu, đổi loại câu, đổi số ý, đổi việc có hỏi lại, số trong du_kien khác nhau. Mã hình, mã câu hỏi chỉ đếm.
Bộ pv: so thêm phạm vi của run mới với CHUAN-PV.jsonl.
Lịch sử: v1.00 · 2026-12-30 · bản đầu · Ben
"""
import json, re, sys
from collections import Counter

sys.dont_write_bytecode = True
import build_lenh as bl  # noqa: E402
import score  # noqa: E402

XEM = {'phạm vi': lambda m: 'ngoài' if m['ngoai_pham_vi'].strip() else 'trong', 'so_lieu': lambda m: m['so_lieu'], 'loại câu': lambda m: m['loai_cau'],
       'số ý': lambda m: len(m['hoi']), 'hỏi lại': lambda m: bool(m['can_hoi']),
       'số trong dữ kiện': lambda m: sorted(set(re.findall(r'\d+(?:[.,]\d+)?', ' '.join(m['du_kien']).replace('{,}', ','))))}
DEM = {'mã hình': lambda m: m['dang'], 'mã câu hỏi': lambda m: [h['gan_nhat'] for h in m['hoi']]}


def main(cu, moi):
    A, B = (score.load_run(bl.RUNS, r) for r in (cu, moi))
    co = lambda r: {f.stem for f in (r[0] / 'out').glob('*.json')}
    chung, n, dem = sorted(co(A)), 0, Counter()
    for ma in chung:
        (a, _), (b, loi) = score.read_out(A[0], ma), score.read_out(B[0], ma)
        e = [loi] if b is None else bl.check_cau.schema_errors(b, bl.khuon_mo_ta())[:2]
        if a is None or bl.check_cau.schema_errors(a, bl.khuon_mo_ta()):
            print(f'{ma}: bản cũ hỏng, không so')
            continue
        if not e:
            e = [f'{t} {f(a)} -> {f(b)}' for t, f in XEM.items() if f(a) != f(b)]
            dem.update(t for t, f in DEM.items() if f(a) != f(b))
            dem.update(['giống'] if not e else [])
        if e:
            n += 1
            print(f"{ma}: {' · '.join(e)}" + (f" · nêu: {b['ngoai_pham_vi'] or [v['mo_ta'] for v in b['van_de']]}" if b else ''))
    if B[1].get('bo') == 'pv':
        ch = {r['ma']: r['pham_vi'] for r in bl.rows(bl.HERE / 'CHUAN-PV.jsonl')}
        sai = [ma for ma in chung if (b := score.read_out(B[0], ma)[0]) and XEM['phạm vi'](b) != {'trong': 'trong', 'ngoai': 'ngoài'}[ch[ma]]]
        n += len(sai)
        print(f'phạm vi so với CHUAN-PV: sai {len(sai)} {sai}')
    print(f'{cu} -> {moi}: {len(chung)} yêu cầu, giống {dem["giống"]}, phải đọc {n} · chỉ đếm: ' + ' · '.join(f'{t} đổi {dem[t]}' for t in DEM))
    return n


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(1 if main(*sys.argv[1:]) else 0)
