#!/usr/bin/env python3
"""Phân xử cổng đúng dạng và rút mẫu QC (PLAN-AI-SOAN-DE.md v1.09, mục B9.12).

Phiên bản: v1.00 · 2026-12-29 · (Tech Lead) Ben
Chạy (mặc định <ra> = runs/<run soạn>/phanxu):
  python3 phanxu.py goi  <run soạn> --cham <run chấm> [--ra <thư mục>]     gói mù cho người phân xử: <ra>/in/
  python3 phanxu.py tinh <run soạn> --cham <run chấm> [--ra <thư mục>]     đọc <ra>/out/, ghi KET-QUA.json, PHAN-XU.md
  python3 phanxu.py mau  <run soạn> --cham <run chấm> --qc <thư mục> [--ra <thư mục>] [--hat-giong <chuỗi>]
  python3 phanxu.py --selftest                              không mạng; cần CSDL dev (cổng 5, chỉ đọc), ghi ở thư mục tạm
Số thô tính bằng chính các hàm của score.py. Không ghi tệp khoá đáp án: mã của phiếu được tính lại mỗi lần chạy.
Lịch sử:
  v1.00 · 2026-12-29 · bản đầu · (Tech Lead) Ben
"""
import argparse, contextlib, io, json, random, sys, tempfile, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True
import score, build_lenh, check_cau  # noqa: E402

PHIEN_BAN = 'v1.00'
HAT_GIONG = '20261229-T3'
KHAC = 'KHAC'
RONG = 'không gắn mã nào của lớp này'


def ghi(f, data):
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')


# ---------- số thô + chỗ lệch ----------
def cho_lech(may, ys_cham, p):
    """may: nhãn máy của bài; ys_cham: {id ý: ý của trọng tài}; p: phiếu.
    -> (chỗ lệch[], id các ý không khớp phía trọng tài)."""
    lech = [{'id': f'bai:{k}', 'y': None, 'lop': k, 'phieu': p['dang'].get(k), 'kia': may.get(k), 'ben': 'máy'}
            for k in 'MHDQ' if may.get(k) != p['dang'].get(k)]
    truot = []
    for r in p['y']:
        mine = ys_cham.get(r['id'])
        if mine and score.ma_nhan_trung(mine['nhan'], r):
            continue
        truot.append(r['id'])
        lech += [{'id': f"y:{r['id']}:{k}", 'y': r['id'], 'lop': k, 'phieu': r[k],
                  'kia': mine['nhan'].get(k) if mine else None, 'ben': 'trọng tài'} for k in 'CO' if r.get(k)]
    return lech, truot


def nap(runs, run_id, cham, kho=None):
    """Chấm thô từng câu như score.score_do2 (không ghi gì), kèm chỗ lệch của câu cần phân xử."""
    d, meta, mas = score.load_run(runs, run_id)
    cd, mc, _ = score.load_run(runs, cham)
    if mc.get('nguon_run') != run_id:
        sys.exit(f"run chấm {cham} có nguon_run={mc.get('nguon_run')!r}, không phải {run_id!r}")
    B, P, kho, bai = score.bench(meta.get('bo')), score.phieu(meta.get('bo')), kho or score.load_kho(), {}
    for m in mas:
        o, err = score.read_out(d, m)
        ch, cherr = score.read_cham(cd, m)
        r = score.do2_item(o, err, ch, cherr, None, B[m], P[m], kho)
        x = bai[m] = {'r': r, 'o': o, 'nhom': B[m]['nhom'], 'loai_cau': B[m]['loai_cau'], 'lech': None}
        if r['c1'] and r['c2'] is not True:
            if ch is None:  # không có nhãn trọng tài để tranh chấp: không phân xử được, câu giữ trượt
                print(f'CẢNH BÁO {m}: người chấm {cherr}; không phân xử, câu giữ trượt', file=sys.stderr)
                continue
            parts = [{'id': y['id'], 'text': y['noi_dung']} for y in o['y'] if y['id'] != '_']
            may = score.nhan_may(P[m], o['de'], parts, o['lua_chon'], o['loai_cau'])
            x['lech'], x['y_truot'] = cho_lech(may, score.by_id(ch), P[m])
    return d, bai


# ---------- goi ----------
def nghia(ma):
    return RONG if ma is None else build_lenh.TEN.get(ma, ma)


def goi_cau(m, o, lech):
    """Gói mù: chỉ đề và bảng mã; không lời giải, đáp án, hay ứng viên của bên nào."""
    cho = []
    for c in lech:
        lop = build_lenh.FACETS[c['lop']]
        cho.append({'id': c['id'], 'pham_vi': f"ý {c['y']}" if c['y'] else 'cả bài', 'lop_nhan': c['lop'],
                    'ten_lop_nhan': lop['name'], 'luat_lop_nhan': lop['rule'],
                    'ung_vien': [{'ma': x, 'nghia': nghia(x)} for x in sorted({c['phieu'], c['kia']}, key=lambda x: (x is None, x or ''))],
                    'bang_ma': [{'ma': n[0], 'nghia': nghia(n[0])} for n in lop['nodes']]})
    return {'ma': m, 'lop': o['lop'], 'loai_cau': o['loai_cau'], 'de': o['de'],
            'y': [{'id': y['id'], 'noi_dung': y['noi_dung']} for y in o['y']], 'lua_chon': o['lua_chon'], 'cho_lech': cho}


def goi(runs, run_id, cham, ra, kho=None):
    _, bai = nap(runs, run_id, cham, kho)
    can = {m: x for m, x in bai.items() if x['lech'] is not None}
    for f in (ra / 'in').glob('*.json'):  # gói cũ của lần dựng trước
        if f.stem not in can:
            f.unlink()
    for m, x in can.items():
        ghi(ra / 'in' / f'{m}.json', goi_cau(m, x['o'], x['lech']))
    ghi(ra / 'DANH-SACH.json', {'phien_ban': PHIEN_BAN, 'nguon_run': run_id, 'run_cham': cham, 'ma': sorted(can)})
    dem = lambda ben: sum(c['ben'] == ben for x in can.values() for c in x['lech'])
    print(f"cần phân xử: {len(can)} câu ({', '.join(sorted(can))})")
    print(f"chỗ lệch phía máy: {dem('máy')} · phía trọng tài: {dem('trọng tài')}")
    print(f'gói ở {ra}/in, câu trả lời ghi vào {ra}/out')
    return sorted(can)


# ---------- tinh ----------
def doc_chon(f):
    """-> {id chỗ lệch: mục trả lời}. Id trả lời hai lần khác nhau thì bỏ (trượt)."""
    try:
        chon, hong = {}, set()
        for c in json.loads(f.read_text(encoding='utf-8'))['chon']:
            if 'ma' not in c:
                continue
            if c['id'] in chon and chon[c['id']]['ma'] != c['ma']:
                hong.add(c['id'])
            chon[c['id']] = c
        return {k: v for k, v in chon.items() if k not in hong}
    except (OSError, ValueError, KeyError, TypeError) as e:
        print(f'CẢNH BÁO {f.stem}: thiếu hoặc hỏng câu trả lời ({type(e).__name__}); tính trượt', file=sys.stderr)
        return {}


def phan_xu(lech, y_truot, chon):
    """-> (câu qua, từng chỗ lệch kèm lựa chọn và qua / trượt)."""
    cho = []
    for c in lech:
        a = chon.get(c['id'])
        cho.append({'id': c['id'], 'ma_phieu': c['phieu'], 'ben_kia': c['ben'], 'ma_ben_kia': c['kia'],
                    'co_tra_loi': a is not None, 'chon': a and a['ma'], 'ma_khac': a and a.get('ma_khac'),
                    'qua': a is not None and a['ma'] != KHAC and a['ma'] == c['phieu']})
    qua = (all(x['qua'] for x in cho if x['ben_kia'] == 'máy')
           # một ý qua khi trùng phiếu ở ít nhất một trong C, O; ý không có chỗ lệch nào thì không qua được
           and all(any(x['qua'] for x in cho if x['id'] in (f'y:{i}:C', f'y:{i}:O')) for i in y_truot))
    return qua and bool(cho), cho


def dat_tron(r, c2):
    """Đúng công thức của score.do2_item, thay c2."""
    return r['c1'] and c2 is True and all(r[k] is True for k in ('c4', 'c5', 'c6')) and r['c3'] is not False


def tinh_ket_qua(run_id, cham, ra, bai):
    cau, qua_c2, dt = {}, {}, {}
    for m, x in sorted(bai.items()):
        r, qua = x['r'], False
        assert dat_tron(r, r['c2']) == r['dat_tron'], f'{m}: công thức đạt trọn lệch score.py'
        if x['lech'] is not None:
            qua, cho = phan_xu(x['lech'], x['y_truot'], doc_chon(ra / 'out' / f'{m}.json'))
            for c in cho:
                if not c['co_tra_loi']:
                    print(f"CẢNH BÁO {m}: chưa trả lời chỗ lệch {c['id']}; tính trượt", file=sys.stderr)
            cau[m] = {'nhom': x['nhom'], 'loai_cau': x['loai_cau'], 'qua': qua, 'cho_lech': cho}
        qua_c2[m] = r['c2'] is True or qua
        dt[m] = dat_tron(r, qua_c2[m])

    def tong(mas):
        return {'tong': len(mas), 'c2': {'tho': sum(bai[m]['r']['c2'] is True for m in mas), 'chinh_thuc': sum(qua_c2[m] for m in mas)},
                'dat_tron': {'tho': sum(bai[m]['r']['dat_tron'] for m in mas), 'chinh_thuc': sum(dt[m] for m in mas)}}

    nhom = lambda k: {g: tong([m for m in bai if bai[m][k] == g]) for g in sorted({x[k] for x in bai.values()})}
    return {'phien_ban': PHIEN_BAN, 'tao_luc': time.strftime('%Y-%m-%d %H:%M'), 'nguon_run': run_id, 'run_cham': cham,
            'tong': tong(list(bai)), 'theo_nhom': nhom('nhom'), 'theo_loai': nhom('loai_cau'), 'cau_phan_xu': cau,
            'dat_tron_chinh_thuc': sorted(m for m in bai if dt[m])}


def md_ket_qua(k):
    so = lambda t, c: f"{t[c]['tho']}/{t['tong']} | {t[c]['chinh_thuc']}/{t['tong']}"
    ten = lambda x: RONG if x is None else x
    md = [f"# Phân xử cổng đúng dạng: {k['nguon_run']} (chấm {k['run_cham']})", '',
          f"Phiên bản: {PHIEN_BAN} · tạo lúc {k['tao_luc']} bởi phanxu.py", '', '## Tổng',
          *score.table(['Phạm vi', 'Đúng dạng thô', 'Đúng dạng chính thức', 'Đạt trọn thô', 'Đạt trọn chính thức'],
                       [[g, so(t, 'c2'), so(t, 'dat_tron')] for g, t in
                        [('Tất cả', k['tong']), *k['theo_nhom'].items(), *k['theo_loai'].items()]]),
          '', f"## Câu được phân xử ({len(k['cau_phan_xu'])})"]
    rows = [[m, v['nhom'], v['loai_cau'], 'QUA' if v['qua'] else 'TRƯỢT', c['id'], ten(c['ma_phieu']), c['ben_kia'], ten(c['ma_ben_kia']),
             'thiếu' if not c['co_tra_loi'] else f"KHAC ({c['ma_khac']})" if c['chon'] == KHAC else ten(c['chon']),
             'qua' if c['qua'] else 'trượt']
            for m, v in k['cau_phan_xu'].items() for c in v['cho_lech']]
    md += score.table(['Câu', 'Nhóm', 'Loại', 'Kết quả câu', 'Chỗ lệch', 'Mã phiếu', 'Bên kia', 'Mã bên kia', 'Người phân xử chọn', 'Chỗ'], rows)
    return '\n'.join(md + ['', f"## Đạt trọn chính thức ({len(k['dat_tron_chinh_thuc'])})", ', '.join(k['dat_tron_chinh_thuc'])]) + '\n'


def tinh(runs, run_id, cham, ra, md, kho=None):
    _, bai = nap(runs, run_id, cham, kho)
    k = tinh_ket_qua(run_id, cham, ra, bai)
    ghi(ra / 'KET-QUA.json', k)
    md.write_text(md_ket_qua(k), encoding='utf-8')
    t = k['tong']
    for ten, c in (('đúng dạng', 'c2'), ('đạt trọn', 'dat_tron')):
        print(f"{ten}: thô {t[c]['tho']}/{t['tong']} · chính thức {t[c]['chinh_thuc']}/{t['tong']}")
    print(f'ghi {ra}/KET-QUA.json, {md}')
    return k


# ---------- mau ----------
def rut_mau(mas, nhom, hat_giong=HAT_GIONG, moi_nhom=3, tong=30):
    """mas: mã đạt trọn; nhom: {mã: nhóm dạng} -> (lô 1, lô 2)."""
    xao = sorted(mas)
    random.Random(hat_giong).shuffle(xao)
    chon, dem = [], {}
    for m in xao:
        if dem.get(nhom[m], 0) < moi_nhom:
            chon.append(m)
            dem[nhom[m]] = dem.get(nhom[m], 0) + 1
    chon = chon[:tong]
    chon = sorted(chon + [m for m in xao if m not in chon][:tong - len(chon)])
    return chon[0::2], chon[1::2]


def mau(run_id, cham, ra, qc, bench, hat_giong=HAT_GIONG):
    f = ra / 'KET-QUA.json'
    if not f.exists():
        sys.exit(f'chưa có {f}: chạy chế độ tinh trước')
    k = json.loads(f.read_text(encoding='utf-8'))
    if (k['nguon_run'], k['run_cham']) != (run_id, cham):
        sys.exit(f"{f} là của {k['nguon_run']} / {k['run_cham']}, không phải {run_id} / {cham}")
    lo1, lo2 = rut_mau(k['dat_tron_chinh_thuc'], {m: b['nhom'] for m, b in bench.items()}, hat_giong)
    ghi(qc / 'DANH-SACH.json', {'phien_ban': PHIEN_BAN, 'nguon_run': run_id,
                                'cach_chon': f'mỗi nhóm dạng 3 câu đạt trọn chính thức (nhóm thiếu thì bù), rút ngẫu nhiên với hạt giống {hat_giong}',
                                'lo_1': lo1, 'lo_2': lo2})
    print(f'rút {len(lo1) + len(lo2)} câu từ {len(k["dat_tron_chinh_thuc"])} câu đạt trọn: lô 1 {len(lo1)}, lô 2 {len(lo2)} -> {qc}/DANH-SACH.json')
    return lo1, lo2


# ---------- tự thử ----------
def selftest():
    runs, run_id, cham = HERE / 'runs', 't-do2-sonnet', 't-cham-opus-sonnet'
    anh = lambda: {str(f): f.stat().st_mtime_ns for r in (run_id, cham) for f in (runs / r).rglob('*')}
    truoc, n, kho = anh(), 0, score.load_kho()

    def ok(cond, ten):
        nonlocal n
        assert cond, ten
        n += 1

    with tempfile.TemporaryDirectory() as tmp:
        ra, qc = Path(tmp) / 'px', Path(tmp) / 'qc'
        nuot = lambda: contextlib.redirect_stdout(io.StringIO())
        loi = io.StringIO()
        with nuot():
            mas = goi(runs, run_id, cham, ra, kho)
        ok(mas == ['B009', 'B045', 'B055', 'B059', 'B080', 'B081'], f'danh sách cần phân xử: {mas}')
        ok(sorted(f.stem for f in (ra / 'in').glob('*.json')) == mas, 'tệp gói')
        _, bai = nap(runs, run_id, cham, kho)
        cu = json.loads((runs / run_id / f'score.{cham}.json').read_text(encoding='utf-8'))['bai']
        ok(all((bai[m]['r']['c2'], bai[m]['r']['dat_tron']) == (cu[m]['c2'], cu[m]['dat_tron']) for m in cu) and set(cu) == set(bai),
           'số thô từng câu trùng tệp điểm đã commit')

        cam = {'buoc', 'ket_qua', 'gia_tri', 'kiem_may', 'dap_an', 'loi_giai', 'phieu', 'nhan', 'nhan_bai', 'co', 'ly_do',
               'phuong_an_dung', 'ben', 'ben_kia', 'kia', 'may', 'c2_may', 'c2_cham'}
        khoa = lambda x: (set(x) | {k for v in x.values() for k in khoa(v)} if isinstance(x, dict)
                          else {k for v in x for k in khoa(v)} if isinstance(x, list) else set())
        for m in mas:
            g = json.loads((ra / 'in' / f'{m}.json').read_text(encoding='utf-8'))
            chu = json.dumps(g, ensure_ascii=False)
            ok(set(g) == {'ma', 'lop', 'loai_cau', 'de', 'y', 'lua_chon', 'cho_lech'} and not khoa(g) & cam
               and all(set(y) == {'id', 'noi_dung'} for y in g['y']), f'{m}: gói có khoá lạ')
            ok(not any(s in chu for s in ('kiem_may', 'ket_qua', 'c2_may', 'c2_cham', 'trọng tài'))
               and not any(b in chu for y in bai[m]['o']['y'] for b in (json.dumps(s, ensure_ascii=False) for s in y['buoc']) if len(b) > 40),
               f'{m}: gói lộ')
            for c in g['cho_lech']:
                uv = [u['ma'] for u in c['ung_vien']]
                ok(len(uv) == 2 and uv == sorted(uv, key=lambda x: (x is None, x or '')), f'{m} {c["id"]}: thứ tự ứng viên {uv}')

        def chay(tra_loi):
            """tra_loi(chỗ lệch) -> mã chọn; None toàn bộ = không có tệp out."""
            for f in (ra / 'out').glob('*.json'):
                f.unlink()
            if tra_loi:
                for m in mas:
                    ghi(ra / 'out' / f'{m}.json', {'ma': m, 'chon': [{'id': c['id'], 'ma': tra_loi(c), 'ma_khac': None} for c in bai[m]['lech']]})
            with contextlib.redirect_stderr(loi):
                return tinh_ket_qua(run_id, cham, ra, bai)

        t = chay(lambda c: c['phieu'])['tong']
        ok(t['c2'] == {'tho': 54, 'chinh_thuc': 60} and t['dat_tron']['tho'] == 53, f'chọn mã phiếu: {t}')
        for ten, f in (('KHAC', lambda c: KHAC), ('thiếu tệp', None)):
            t = chay(f)['tong']
            ok(t['c2'] == {'tho': 54, 'chinh_thuc': 54} and t['dat_tron'] == {'tho': 53, 'chinh_thuc': 53}, f'{ten}: {t}')
        ok('thiếu hoặc hỏng câu trả lời' in loi.getvalue(), 'thiếu tệp phải cảnh báo')
        with nuot():
            chay(lambda c: c['phieu'])
            k = tinh(runs, run_id, cham, ra, ra / 'PHAN-XU.md', kho)
        ok((ra / 'PHAN-XU.md').read_text(encoding='utf-8').startswith('# Phân xử') and len(k['cau_phan_xu']) == 6, 'PHAN-XU.md')

        # "ít nhất một trong C, O"
        p = {'dang': {'M': 'M.OXYZ'}, 'y': [{'id': 'a', 'C': 'C.X', 'O': 'O.X'}]}
        lech, truot = cho_lech({'M': 'M.OXYZ'}, {'a': {'nhan': {'C': 'C.Y', 'O': None}}}, p)
        xu = lambda c, o: phan_xu(lech, truot, {'y:a:C': {'ma': c}, 'y:a:O': {'ma': o}})[0]
        ok([x['id'] for x in lech] == ['y:a:C', 'y:a:O'] and truot == ['a'], 'chỗ lệch hai lớp')
        ok(xu('C.X', None) and xu('C.Y', 'O.X') and not xu('C.Y', None) and not xu(KHAC, KHAC), 'ít nhất một trong C, O')
        lech2, truot2 = cho_lech({'M': 'M.KHOI'}, {'a': {'nhan': {'C': 'C.Y'}}}, p)
        ok(not phan_xu(lech2, truot2, {'bai:M': {'ma': 'M.KHOI'}, 'y:a:C': {'ma': 'C.X'}})[0], 'chỗ lệch phía máy phải trùng phiếu')

        # rút mẫu
        B = score.bench()
        nhom = {m: b['nhom'] for m, b in B.items()}
        with nuot():
            lo = mau(run_id, cham, ra, qc, B)
            lai = mau(run_id, cham, ra, qc, B)
        d = json.loads((qc / 'DANH-SACH.json').read_text(encoding='utf-8'))
        mau_cu = json.loads((runs / 't-qc30' / 'DANH-SACH.json').read_text(encoding='utf-8'))
        ok(lo == lai and set(d) == set(mau_cu) and (d['lo_1'], d['lo_2']) == lo, 'cùng hạt giống, đúng khoá')
        chon = lo[0] + lo[1]
        dat = k['dat_tron_chinh_thuc']
        du = {g: sum(nhom[m] == g for m in dat) for g in set(nhom.values())}
        ok(len(chon) == 30 == len(set(chon)) and set(chon) <= set(dat) and not set(lo[0]) & set(lo[1])
           and lo == (sorted(chon)[0::2], sorted(chon)[1::2]), 'hai lô')
        ok(all(sum(nhom[m] == g for m in chon) >= min(3, v) for g, v in du.items())
           and (any(v < 3 for v in du.values()) or all(sum(nhom[m] == g for m in chon) == 3 for g in du)), 'mỗi nhóm 3')
        # nhóm thiếu: G0 có 1 mã, còn lại bù theo thứ tự đã xáo
        gia = {f'm{i:02d}': f'G{1 + i % 9}' for i in range(54)} | {'z': 'G0'}
        xao = sorted(gia)
        random.Random(HAT_GIONG).shuffle(xao)
        dau = {g: [m for m in xao if gia[m] == g][:3] for g in set(gia.values())}
        co = [m for v in dau.values() for m in v]
        bu = [m for m in xao if m not in co][:2]
        a, b = rut_mau(list(gia), gia)
        ok(len(co) == 28 and sorted(a + b) == sorted(co + bu), 'bù nhóm thiếu')
        ok(sum(map(len, rut_mau(['z', 'm00'], gia))) == 2, 'không đủ 30 câu')
    ok(anh() == truoc, 'không ghi gì vào runs/')
    print(f'phanxu selftest: {n} ca đạt')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('che_do', nargs='?', choices=['goi', 'tinh', 'mau'])
    ap.add_argument('run_id', nargs='?')
    ap.add_argument('--cham')
    ap.add_argument('--ra', type=Path)
    ap.add_argument('--qc', type=Path)
    ap.add_argument('--hat-giong', default=HAT_GIONG)
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args(argv)
    if a.selftest:
        return selftest()
    if not a.che_do or not a.run_id or not a.cham or (a.che_do == 'mau' and not a.qc):
        ap.error('cần: goi|tinh|mau <run soạn> --cham <run chấm> (mau thêm --qc <thư mục>)')
    runs = HERE / 'runs'
    ra = a.ra or runs / a.run_id / 'phanxu'
    if a.che_do == 'goi':
        goi(runs, a.run_id, a.cham, ra)
    elif a.che_do == 'tinh':
        tinh(runs, a.run_id, a.cham, ra, (ra if a.ra else runs / a.run_id) / 'PHAN-XU.md')
    else:
        meta = score.load_run(runs, a.run_id)[1]
        mau(a.run_id, a.cham, ra, a.qc, score.bench(meta.get('bo')), a.hat_giong)


if __name__ == '__main__':
    main()
