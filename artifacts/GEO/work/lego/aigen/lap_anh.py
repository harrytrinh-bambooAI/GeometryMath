#!/usr/bin/env python3
"""Lập bộ đo ảnh: BENCH-ANH.jsonl, PHIEU-ANH.jsonl từ kho theo danh sách CHON-ANH.jsonl {ma, code, anh, tap}. PLAN mục B11.
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben
Chạy (chỉ đọc CSDL dev, không gọi AI):
  python3 lap_anh.py            ghi hai tệp, giữ mã I001… của danh sách
  python3 lap_anh.py selftest   dữ liệu giả, không CSDL
Dòng bài mốc cùng cột với T7; cách tách giả thiết, điều hỏi, số liệu dùng nguyên của lap_t4.py.
Lịch sử: v1.00 · 2026-12-30 · bản đầu · Ben
"""
import re, sys
from collections import Counter

sys.dont_write_bytecode = True
import bench_select as bs  # noqa: E402
import lap_t4 as t4  # noqa: E402


def dong(chon, K):
    """chon: các dòng CHON-ANH; K: bài kho. -> dòng bài mốc, theo thứ tự mã."""
    by = {i['code']: i for i in K}
    for k in ('ma', 'code'):
        if trung := [x for x, n in Counter(r[k] for r in chon).items() if n > 1]:
            sys.exit(f'CHON-ANH.jsonl trùng {k}: {trung}')
    if la := [r['ma'] for r in chon if not re.fullmatch(r'I\d{3,}', r['ma'])]:
        sys.exit(f'mã phải dạng I001: {la}')
    if thieu := [r['code'] for r in chon if r['code'] not in by]:
        sys.exit(f'không có trong kho: {thieu}')
    dang = {r['code']: t4.dang_cua(by[r['code']]['y']) for r in chon}
    if trong := [c for c, d in dang.items() if not d]:
        sys.exit(f'bài không có mã dạng (C, O): {trong}')
    co = Counter(t4.nhom(by[r['code']]['y'])[0] for r in chon)
    out = []
    for r in sorted(chon, key=lambda r: r['ma']):
        i, g = by[r['code']], t4.nhom(by[r['code']]['y'])
        b = bs.bench_row(0, g[0], g[1], r['tap'], i | {'lop': i['grades'][0]}, co[g[0]])
        nguyen = i['solution_source'] == 'nguon' and i['origin'] == 'source'
        out.append(b | t4.tach(i) | {'ma': r['ma'], 'dang_chinh': Counter(dang[r['code']]).most_common(1)[0][0],
                                     'chuong_trinh_cu': i['legacy'], 'nhan_ngo': bool(i['labels'].get('unsure')),
                                     'loi_giai_tu': 'nguon' if nguyen else 'ai'})
    return out


def ghi(rows, thu_muc=t4.HERE):
    for ten, ds in (('BENCH', rows), ('PHIEU', [bs.phieu_row(b) for b in rows])):
        chu = bs.dump(ds)
        (thu_muc / f'{ten}-ANH.jsonl').write_text(chu, encoding='utf-8')
        print(f'{ten}-ANH.jsonl: {len(ds)} dòng · sha256 {t4.h(chu)[:16]}')


def selftest():
    import json, tempfile
    from pathlib import Path
    import check_cau

    def bai(code):
        return {'code': code, 'format': 'TLN', 'grades': [11], 'legacy': False, 'stem': 'Cho hình lập phương cạnh $2$. Tính thể tích.',
                'parts': [], 'choices': [], 'answer': '8', 'labels': {'M': 'M.KHOI', 'H': 'H.HOP.LP', 'D': None, 'Q': None, 'K': [], 'E': [], 'X': []},
                'source_label': 'giả', 'solution_source': 'nguon', 'origin': 'source', 'item_hash': 'h', 'version_key': 'v',
                'y': [{'id': '_', 'A': 'A.TINH', 'C': 'C.TT.KHOI', 'O': None, 'P': [], 'form': None}],
                'sol': [{'part': None, 'steps': [{'text': '$V=8$.'}], 'result': {'value': '8'}}]}
    chon = [{'ma': 'I002', 'code': 'b', 'anh': 'b.png', 'tap': 'test'}, {'ma': 'I001', 'code': 'a', 'anh': 'a.png', 'tap': 'dev'}]
    R = dong(chon, [bai('a'), bai('b')])
    assert [(b['ma'], b['code'], b['tap']) for b in R] == [('I001', 'a', 'dev'), ('I002', 'b', 'test')]
    t7 = t4.HERE / 'BENCH-T7.jsonl'
    assert set(R[0]) == set(json.loads(t7.read_text(encoding='utf-8').split('\n', 1)[0])), 'khác cột với T7'
    assert R[0]['so_lieu'] and R[0]['dang_chinh'] == 'C.TT.KHOI'
    for hong in ([chon[0], chon[0]], [chon[0] | {'code': 'z'}], [chon[0] | {'ma': 'X1'}]):
        try:
            dong(hong, [bai('a'), bai('b')])
        except SystemExit:
            pass
        else:
            raise AssertionError(f'danh sách hỏng mà vẫn lập: {hong}')
    assert check_cau.tep_bo('anh')[0].name == 'BENCH-ANH.jsonl'
    with tempfile.TemporaryDirectory() as t:
        ghi(R, Path(t))
        assert len((Path(t) / 'PHIEU-ANH.jsonl').read_text(encoding='utf-8').splitlines()) == 2
    print('lap_anh selftest: ĐẠT')


if __name__ == '__main__':
    if 'selftest' in sys.argv:
        selftest()
    else:
        f = t4.HERE / 'CHON-ANH.jsonl'
        if not f.exists():
            sys.exit('chưa có CHON-ANH.jsonl {ma, code, anh, tap}')
        ghi(dong(t4.doc(f.name), t4.kho()[0]))
