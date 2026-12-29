#!/usr/bin/env python3
"""Sinh bảng vàng cho CauPhieuTest, CauKhuonTest, CauMayTest, CauSoDapAnTest, CauTrungTest (BE-2).
Phiên bản: v1.00 · 2026-12-29 · (Dev BE) Justin
Chạy: python3 gen_java_golden_cau.py  -> app/server/src/test/resources/lego/aigen/{so-dap-an,may-tinh,cong,trung,tin-cham}.jsonl

Mọi kết quả lấy từ chính hàm của score.py, calc.py, check_cau.py, build_lenh.py, check_solutions.py (không chép luật).
Không gọi AI, không đọc CSDL. Dữ liệu run chỉ lấy đúng bốn run nêu ở RUNS_VANG; kho cho cổng 4 đọc từ materials/input/items.
Lịch sử: v1.00 · 2026-12-29 · bản đầu · Justin
"""
import copy, json, sys
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import score as S  # noqa: E402  (score tự thêm đường dẫn tới check_solutions)
import build_lenh, calc, check_cau  # noqa: E402

cs = S.cs
ROOT = HERE.parents[4]
OUT = ROOT / 'app/server/src/test/resources/lego/aigen'
INPUT = ROOT / 'artifacts/GEO/materials/input'
RUNS_VANG = {'t-do2-sonnet': 't-cham-sonnet-sonnet', 't-do2-p0-haiku': 't-cham-sonnet-p0haiku'}

# dạng đáp án thêm tay: phân số, căn, a^3, độ, ≈, điểm, phương trình, chuỗi rác
TAY = [
    '5', '-2', '1,5', '1.5', '0,50', '$\\dfrac{1}{3}$', '\\frac{a^3}{6}', '$\\dfrac{a^3\\sqrt{2}}{6}$', '√3', '\\sqrt3', '2√3a^3', 'a^3',
    '$a^3$', '3a', '2a(a+1)', '\\dfrac{a\\sqrt3}{2}', '$60^\\circ$', '60°', '45^{\\circ}', '4 cm', '12 m', '3 cm^3', '8 cm²',
    '(dm$^3$)', '5 (cm)', '7 (theo nguồn trang 3)', '≈1,15a', '\\approx 2,45', '$V \\approx 12,5$', 'x ≈ 3', '$V=\\dfrac{a^3}{3}$',
    'S = 4\\pi', '2\\pi a^2', '4\\cdot\\sqrt{2}', 'M(1;2;3)', '$(0;-1;\\sqrt2)$', 'I(a;0;0)', '(x;1;2)', '1;2', '2x-y+z-3=0',
    '$4x - 2y + 2z = 6$', 'x+y+z=1', 'z = 0', '\\left(\\dfrac{1}{2}\\right)a', '1{,}25', '12,', '12.', '', 'abc', 'vô nghiệm', 'a b', 'xy',
    '1/0', '\\sqrt{-1}', '2^13', '2^{-1}', '-2^2', '007', '00', '.5', '5.', '1e3', '3e', '((2)', '{a', '\\frac12', '\\sqrt', 'sqrt', 'pi', 'a\\pi',
    '5 %', '3**2', '2(3)', 'SA', 'b', '1,2,3', '- 3', '+4', '--4', '90 độ', '$\\dfrac{4}{3}\\pi a^3$', '\\mathrm{m}^3', '  7  ', '0', '\u22125',
]
CAP_TAY = [
    ('TLN', '\\dfrac{1}{3}', '0,33'), ('TLN', '0,33', '\\dfrac{1}{3}'), ('TLN', '0,34', '\\dfrac{1}{3}'), ('TLN', '1,41', '\\sqrt2'),
    ('TLN', '\\sqrt2', '1,41'), ('TLN', '1,155a', '≈1,15a'), ('TLN', '2a', '≈1,15a'), ('TLN', 'a^2+a', '≈1,15a'), ('TLN', '1,15', '≈1,15a'),
    ('TLN', '\\dfrac{a^3}{3}', 'a^3/3'), ('TLN', '\\dfrac{a^3}{2}', 'a^3/3'), ('TLN', '3', 'a^3/3'), ('TLN', 'a^3/3', '3'),
    ('TLN', 'M(1;2;3)', '(1;2;3)'), ('TLN', '(1;2)', '(1;2;3)'), ('TLN', '(1;2;4)', '(1;2;3)'), ('TLN', '(a;0;0)', '(1;0;0)'),
    ('TLN', '4x-2y+2z=6', '2x-y+z=3'), ('TLN', '2x-y+z=4', '2x-y+z=3'), ('TLN', 'x+y=1', '2x-y+z=3'), ('TLN', '5', '2x-y+z=3'),
    ('TLN', '12,5', '12,50'), ('TLN', '12,504', '12,50'), ('TLN', '12,51', '12,50'), ('TLN', '', '5'), ('TLN', '5', ''), ('TLN', 'abc', '5'),
    ('TN', 'B', '$B.$'), ('TN', 'b', 'B'), ('TN', 'AB', 'A'), ('TN', ' C ', 'C'), ('TN', 'D', 'A'),
    ('DS', 'Đ', 'Đ'), ('DS', 'ĐSĐS', 'đ,s,đ,s'), ('DS', 'a) Đúng; b) Sai; c) Đúng; d) Sai', 'ĐSĐS'), ('DS', 'ĐSĐĐ', 'ĐSĐS'),
    ('DS', 'a) Đúng', 'ĐSĐS'), ('DS', 'xx a) Đ', 'ĐSĐS'), ('DS', 'Đ', 'S'), ('TL', '5', '5'), ('XX', '5', '5'),
]


def jsonl(path):
    return [json.loads(l) for l in Path(path).read_text(encoding='utf-8').splitlines() if l.strip()]


def chuan(n):
    """norm_tln -> dạng so được ở Java."""
    if n is None:
        return None
    k = n['kind']
    if k == 'num':
        return {'kind': k, 'val': n['val'], 'dec': n['dec'], 'var': n.get('var', False)}
    return {'kind': k, 'val': [chuan(x) for x in n['val']] if k == 'point' else list(n['val'])}


def cau_run(run, ma):
    return json.loads((HERE / 'runs' / run / 'out' / f'{ma}.json').read_text(encoding='utf-8'))


def cham_run(run, ma):
    o, _ = S.read_cham(HERE / 'runs' / run, ma)
    return o


def cong(o, ch=None):
    """Kết quả cổng 1, 2, 3 của một câu."""
    errs = check_cau.check(o)
    r = {'luat': [k for k, _ in errs]}
    if any(k == 'R01' for k, _ in errs):
        return r
    ok, notes = S.gate3(o)
    r['may'] = ok
    r['may_ghi_chu'] = len(notes)
    r['may_khop_dap_an'] = bool(o['kiem_may']['hoi']) and not any(
        'không so được' in n or 'không tính được' in n or 'không tồn tại' in n for n in notes)
    if ch is not None:
        dat, why = S.gate4(o, ch)
        r['giai'] = dat
        r['giai_lech'] = []
        for w in why:
            if w.startswith('người chấm lệch ở ý '):
                r['giai_lech'] = [x for x in w[len('người chấm lệch ở ý '):].split(', ') if x != 'số ý khác nhau']
    return r


def cau_thu(kieu_hoi, diem, gia_tri, dap_an, fmt='TLN', don_vi='so', chon=()):
    """Câu nhỏ đúng khuôn cho các ca sát ngưỡng."""
    ten = 'ABCDEFGH'[:len(diem)]
    return {'khuon': 'cau.v1', 'loai_cau': fmt, 'lop': 11, 'de': 'Cho các điểm trong không gian. Tính đại lượng được hỏi.',
            'y': [{'id': '_', 'noi_dung': '', 'nhan': {'A': 'A.TINH', 'C': 'C.TT.KHOI', 'O': None, 'P': []}, 'buoc': ['Tính.'],
                   'ket_qua': {'kieu': 'lua-chon' if fmt == 'TN' else 'bieu-thuc', 'gia_tri': dap_an, 'cau_chot': ''}}],
            'lua_chon': list(chon), 'nhan_bai': {'M': 'M.KHOI', 'H': None, 'D': None, 'Q': None, 'K': [], 'E': [], 'X': []},
            'kiem_may': {'don_vi': don_vi, 'diem': [{'ten': t, 'toa_do': list(p)} for t, p in zip(ten, diem)],
                         'hoi': [{'y': '_', 'kieu': kieu_hoi, 'diem': list(ten), 'gia_tri': gia_tri}]}, 'chua_chac': []}


def sat_nguong():
    """Sai số của cổng 2: 0,5 % (số lớn) và 0,01 (số nhỏ), cả hai phía."""
    for dai, cac in ((1, (0.9899, 0.9901, 1.0099, 1.0101)), (100, (99.50, 99.51, 100.50, 100.51))):
        for g in cac:
            yield f'nguong-{dai}-{g}', cau_thu('do_dai', [(0, 0, 0), (dai, 0, 0)], g, str(g).replace('.', ','))
    o = [(0, 0, 0), (1, 0, 0)]
    yield 'dap-an-lech', cau_thu('do_dai', o, 1, '2')
    yield 'theo-a', cau_thu('do_dai', o, 1, '$a$', don_vi='a')
    yield 'theo-a-mac', cau_thu('do_dai', o, 1, '$\\dfrac{2a}{2}$', don_vi='a')
    yield 'don-vi-chu', cau_thu('do_dai', o, 1, '1\\text{ cm}')
    yield 'khong-so-duoc', cau_thu('do_dai', o, 1, 'vô nghiệm')
    yield 'tn', cau_thu('do_dai', o, 1, 'B', 'TN', chon=['$2$', '$1$', '$3$', '$4$'])
    yield 'tn-sai-chu', cau_thu('do_dai', o, 1, 'A', 'TN', chon=['$2$', '$1$', '$3$', '$4$'])
    goc = [(1, 0, 0), (0, 0, 0), (0, 1, 0)]
    yield 'goc-do', cau_thu('goc_3_diem', goc, 90, '$90^0$')
    mp = [(0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 0), (1, 0, 0), (0, 1, 1)]
    yield 'goc-bu', cau_thu('goc_mp_mp', mp, 135, '135°')
    yield 'goc-nhon', cau_thu('goc_mp_mp', mp, 45, '45^\\circ')


def cau_hong(tot):
    """Mỗi luật R01–R08 ít nhất một câu hỏng, sửa từ câu trắc nghiệm đã đạt."""
    def sua(f):
        c = copy.deepcopy(tot)
        f(c)
        return c
    y0 = lambda c: c['y'][0]
    yield 'R01-truong-la', sua(lambda c: c.update(la='x'))
    yield 'R01-kieu', sua(lambda c: c.update(lop=10))
    yield 'R01-thieu', sua(lambda c: c.pop('de'))
    yield 'R01-long', sua(lambda c: c['nhan_bai'].update(K='K.DAI'))
    yield 'R02-ngan', sua(lambda c: c.update(de='Đề ngắn.'))
    yield 'R02-do-la', sua(lambda c: c.update(de=c['de'] + ' $x'))
    yield 'R03-thieu-phuong-an', sua(lambda c: c['lua_chon'].pop())
    yield 'R03-trung-phuong-an', sua(lambda c: c['lua_chon'].__setitem__(1, c['lua_chon'][0]))
    yield 'R03-ghi-chu-cai', sua(lambda c: c['lua_chon'].__setitem__(0, 'A. $1$'))
    yield 'R03-chu-la', sua(lambda c: y0(c)['ket_qua'].update(gia_tri='E'))
    yield 'R04-khong-buoc', sua(lambda c: y0(c).update(buoc=[]))
    yield 'R04-qua-40', sua(lambda c: y0(c).update(buoc=['Bước.'] * 41))
    yield 'R05-ma-y', sua(lambda c: y0(c)['nhan'].update(C='C.KHONG-CO'))
    yield 'R05-ma-bai', sua(lambda c: c['nhan_bai'].update(E=[['E.KHONG-CO', None]]))
    yield 'R05-nhom-S', sua(lambda c: c['nhan_bai'].update(X=['S.CANH-BEN']))
    yield 'R06', sua(lambda c: y0(c)['nhan'].update(C=None, O=None))
    yield 'R07', sua(lambda c: y0(c)['ket_qua'].update(gia_tri=' '))
    yield 'R08-diem', sua(lambda c: c['kiem_may'].update(diem=[{'ten': 'A', 'toa_do': [0, 0]}], hoi=[]))
    yield 'R08-hoi', sua(lambda c: c['kiem_may']['hoi'].append({'y': '_', 'kieu': 'do_dai', 'diem': ['ZZ', 'TT'], 'gia_tri': 1.0}))


def rows_cong():
    for run, run_cham in RUNS_VANG.items():
        for f in sorted((HERE / 'runs' / run / 'out').glob('*.json')):
            ch = cham_run(run_cham, f.stem)
            yield {'run': run, 'ma': f.stem, 'run_cham': run_cham if ch else None, **cong(cau_run(run, f.stem), ch)}
    for ten, c in sat_nguong():
        yield {'ca': ten, 'cau': c, **cong(c)}
    tn = next(o for f in sorted((HERE / 'runs/t-do2-sonnet/out').glob('*.json'))
              if (o := json.loads(f.read_text(encoding='utf-8')))['loai_cau'] == 'TN' and not check_cau.check(o))
    for ten, c in cau_hong(tn):
        yield {'ca': ten, 'cau': c, **cong(c)}
    # cổng 3: hai phương án đúng, không phương án nào, có cờ, thiếu ý, ý chứng minh của tự luận
    y = tn['y'][0]
    ch = {'khuon': 'cham.v1', 'y': [{'id': '_', 'nhan': y['nhan'], 'buoc': ['Giải.'], 'ket_qua': copy.deepcopy(y['ket_qua'])}],
          'phuong_an_dung': [y['ket_qua']['gia_tri']], 'nhan_bai': tn['nhan_bai'], 'co': {'ma': 'khong', 'ly_do': ''}, 'chua_chac': []}
    tl = next(b for b in (check_cau.from_kho(it) for _, it in check_cau.bench_items()) if b['loai_cau'] == 'DS')
    tl = copy.deepcopy(tl) | {'loai_cau': 'TL'}
    for i, v in enumerate(('', '\\dfrac{a}{2}', '2a', 'đường thẳng SA')):
        tl['y'][i]['ket_qua'].update(kieu='chung-minh' if i == 0 else 'bieu-thuc', gia_tri=v)
    cham_tl = copy.deepcopy(ch) | {'phuong_an_dung': [], 'y': [
        {'id': p['id'], 'nhan': p['nhan'], 'buoc': ['Giải.'], 'ket_qua': copy.deepcopy(p['ket_qua'])} for p in tl['y']]}
    cases = [('giai-dat', tn, ch), ('giai-hai-phuong-an', tn, ch | {'phuong_an_dung': ['A', 'B']}),
             ('giai-khong-phuong-an', tn, ch | {'phuong_an_dung': []}),
             ('giai-co', tn, ch | {'co': {'ma': 'de-thieu-du-kien', 'ly_do': 'thiếu cạnh'}}),
             ('giai-thieu-y', tn, ch | {'y': []}), ('tl-dat', tl, cham_tl)]
    for ten, i, v in (('tl-chung-minh-khac', 0, 'đã chứng minh'), ('tl-lech-b', 1, 'a'), ('tl-gia-tri-bang', 2, '\\dfrac{4a}{2}')):
        c2 = copy.deepcopy(cham_tl)
        c2['y'][i]['ket_qua']['gia_tri'] = v
        cases.append((ten, tl, c2))
    for ten, c, k in cases:
        yield {'ca': ten, 'cau': c, 'cham': k, **cong(c, k)}


def kho_items():
    out = []
    for f in (INPUT / 'final').glob('*.jsonl'):
        for it in jsonl(INPUT / 'items' / f.name):
            out.append((it['id'], it['stem'], [p if isinstance(p, str) else p.get('text') for p in it.get('parts') or []]))
    return [(c, S.khoa_chu(t), S.cum5(t)) for c, t in sorted((c, S.chu_day_du(s, p)) for c, s, p in out)]


def rows_trung():
    kho = kho_items()

    def hang(ten, chu, k=kho, **them):
        if 'kho' in them:  # ca kho một bài: Java cần chính chữ đem dò
            them['chu'] = chu
        dat, so = S.gate5(chu, k)
        return {'ca': ten, **them, 'dat': dat, 'giong_nhat': so['giong_nhat'], 'bai': so['bai'], 'trung_khoa': so['trung_khoa']}

    for f in sorted((HERE / 'runs/t-do2-sonnet/out').glob('*.json')):
        o = json.loads(f.read_text(encoding='utf-8'))
        yield hang(f.stem, S.chu_day_du(o['de'], [y['noi_dung'] for y in o['y']]), run='t-do2-sonnet', ma=f.stem)
    # kho một bài: độ giống đúng 0,8, ngay dưới, trùng khoá, chỉ khác khoảng trắng và hoa thường, công thức
    tu = [f't{i}' for i in range(20)]
    goc = ' '.join(tu[:13]) + ' với $SA = a$.'
    for ten, chu in (('trung-khoa', goc), ('khac-khoang-trang', goc.replace(' ', '  \n')), ('khac-hoa-thuong', goc.upper()),
                     ('khac-cong-thuc', goc.replace('$SA = a$', '$SA=a$')), ('khac-han', ' '.join(tu[14:]) + ' hình khác'),
                     ('ngan', 'ba từ thôi'), ('rong', '')):
        yield hang(ten, chu, [('k1', S.khoa_chu(goc), S.cum5(goc))], kho=goc)
    base = ' '.join(tu[:8])  # 4 cụm
    for ten, chu in (('dung-0.8', ' '.join(tu[:9])), ('duoi-0.8', ' '.join(tu[:10]))):
        yield hang(ten, chu, [('k1', S.khoa_chu(base), S.cum5(base))], kho=base)
    # ngay dưới ngưỡng thật: 15 / 19 cụm = 0,789
    dai = [f't{i}' for i in range(23)]
    rong = ' '.join(dai)
    yield hang('duoi-0.8-sat', ' '.join(dai[:19]), [('k1', S.khoa_chu(rong), S.cum5(rong))], kho=rong)


def rows_may_tinh():
    """Ghi lại đúng các ca của calc.selftest (22 ca số, 8 ca suy biến) cùng kết quả của calc.tinh."""
    goc, ghi = calc.tinh, []

    def theo_doi(kieu, diem):
        try:
            got = goc(kieu, diem)
        except ValueError:
            ghi.append({'kieu': kieu, 'diem': diem, 'loi': True})
            raise
        ghi.append({'kieu': kieu, 'diem': diem, 'gia_tri': got})
        return got

    calc.tinh = theo_doi
    try:
        with open('/dev/null', 'w') as null:
            cu, sys.stdout = sys.stdout, null
            try:
                calc.selftest()
            finally:
                sys.stdout = cu
    finally:
        calc.tinh = goc
    return ghi


def rows_so_dap_an():
    cap = []
    for run, run_cham in RUNS_VANG.items():
        for f in sorted((HERE / 'runs' / run / 'out').glob('*.json')):
            o, ch = cau_run(run, f.stem), cham_run(run_cham, f.stem)
            if ch:
                mine = {y['id']: y['ket_qua']['gia_tri'] for y in ch['y']}
                cap += [(o['loai_cau'], mine[y['id']], y['ket_qua']['gia_tri']) for y in o['y'] if y['id'] in mine]
    cap += CAP_TAY + [('TLN', s, s) for s in TAY]
    for fmt, fin, ans in dict.fromkeys(cap):
        yield {'loai': fmt, 'a': fin, 'b': ans, 'ket_qua': cs.compare(fmt, fin, ans)[0],
               'chuan_a': chuan(cs.norm_tln(fin)), 'chuan_b': chuan(cs.norm_tln(ans))}


def rows_tin_cham():
    y = lambda i, t: {'id': i, 'noi_dung': t}
    for ten, c in (('tl-hai-y', {'lop': 12, 'loai_cau': 'TL', 'de': 'Cho hình chóp.', 'y': [y('a', 'Chứng minh.'), y('b', 'Tính $d$.')], 'lua_chon': []}),
                   ('mot-y-co-chu', {'lop': 11, 'loai_cau': 'TLN', 'de': 'Cho hình hộp.', 'y': [y('_', 'Tính thể tích.')], 'lua_chon': []}),
                   ('mot-y-chu-trang', {'lop': 11, 'loai_cau': 'TL', 'de': 'Cho hình hộp.', 'y': [y('_', ' \u00a0 ')], 'lua_chon': []}),
                   ('tn', {'lop': 11, 'loai_cau': 'TN', 'de': 'Cho hình hộp.', 'y': [y('_', '')], 'lua_chon': ['$1$', '$2$', '$3$', '$4$']})):
        yield {'ca': ten, 'cau': c, 'tin': build_lenh.user_cham(c)}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, rows in (('so-dap-an', rows_so_dap_an()), ('may-tinh', rows_may_tinh()), ('cong', rows_cong()),
                       ('trung', rows_trung()), ('tin-cham', rows_tin_cham())):
        lines = [json.dumps(r, ensure_ascii=False, separators=(',', ':'), allow_nan=False) + '\n' for r in rows]
        (OUT / f'{name}.jsonl').write_text(''.join(lines), encoding='utf-8')
        print(f'{name}: {len(lines)} dòng')


if __name__ == '__main__':
    main()
