#!/usr/bin/env python3
"""Dựng chữ lệnh gửi model và dữ liệu vào cho các phép đo AI soạn đề. Không gọi AI.
Phiên bản: v1.00 · 2026-12-29 · (Tech Lead) Ben
Chạy:
  python3 build_lenh.py build      prompts/<lệnh>.md -> prompts/out/<lệnh>.system.txt (điền {{VI_DU}}, {{BANG_MA}})
  python3 build_lenh.py in --phep-do do1|do2|cham --tap dev|test|all --run <run_id> [--lenh <lệnh>] [--tu <run soạn>]
                                   -> runs/<run_id>/meta.json và runs/<run_id>/in/<ma>.json
  python3 build_lenh.py selftest   thoát 0 khi mẫu đúng, tin người dùng không lộ bài mốc, lệnh không còn chỗ chèn
do1 = giải bài mốc (cham_cau) · do2 = soạn theo phiếu (soan_cau) · cham = giải câu AI soạn (cham_cau, cần --tu).
Lịch sử: v1.00 · 2026-12-29 · bản đầu · Ben
"""
import argparse, copy, hashlib, json, math, re, sys, tempfile
from pathlib import Path

import check_cau

HERE = Path(__file__).resolve().parent
PROMPTS, OUT, RUNS = HERE / 'prompts', HERE / 'prompts' / 'out', HERE / 'runs'
BENCH, PHIEU = HERE / 'BENCH-100.jsonl', HERE / 'PHIEU-100.jsonl'
SCHEMA = {'soan_cau.v1': 'cau.v1.schema.json', 'soan_cau.p0': 'cau.v1.schema.json', 'cham_cau.v1': 'cham.v1.schema.json'}
LENH = {'do1': ['cham_cau.v1'], 'do2': ['soan_cau.v1', 'soan_cau.p0'], 'cham': ['cham_cau.v1']}
TEN_LOAI = {'TN': 'trắc nghiệm 4 phương án', 'DS': 'đúng / sai 4 mệnh đề', 'TLN': 'trả lời ngắn', 'TL': 'tự luận'}
LOP_NHAN = 'MHDQKEXACPO'  # bỏ V, G: nhãn của lời giải, người chấm không gắn
FACETS = {f['id']: f for f in check_cau.TAX['facets']}
CHU_THE = FACETS['E']['subject_nodes']
TEN = {n[0]: n[1] for f in FACETS.values() for n in f['nodes']} | {s[0]: 'nằm ở / ' + s[1] for s in CHU_THE}


def sha(b):
    return hashlib.sha256(b if isinstance(b, bytes) else b.encode()).hexdigest()


def rows(path):
    return [json.loads(l) for l in path.read_text(encoding='utf-8').splitlines() if l.strip()]


# ---------- phần cố định (system) ----------
def vi_du():
    return json.loads((PROMPTS / 'vi_du.v1.json').read_text(encoding='utf-8'))['cau']


def bang_ma():
    out = []
    for k in LOP_NHAN:
        out.append(f"{k} · {FACETS[k]['name']}")
        out += [f'{n[0]}: {n[1]}' for n in FACETS[k]['nodes']]
        if k == 'E':
            out.append('S · nơi điểm / đường phụ nằm (phần tử thứ hai của cặp E)')
            out += [f'{c}: {t}' for c, t in CHU_THE]
        out.append('')
    return '\n'.join(out).strip()


def render(lenh):
    s = (PROMPTS / f'{lenh}.md').read_text(encoding='utf-8')
    s = re.sub(r'\A<!--.*?-->\s*', '', s, flags=re.S)
    if '{{VI_DU}}' in s:
        s = s.replace('{{VI_DU}}', '\n'.join(json.dumps(v['cau'], ensure_ascii=False, separators=(',', ':')) for v in vi_du()))
    if '{{BANG_MA}}' in s:
        s = s.replace('{{BANG_MA}}', bang_ma())
    return s.strip() + '\n'


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    for lenh in SCHEMA:
        s = render(lenh)
        (OUT / f'{lenh}.system.txt').write_text(s, encoding='utf-8')
        # ước lượng thô 2,5 ký tự một token cho tiếng Việt lẫn LaTeX; số thật lấy từ usage của API
        print(f'{lenh}: {len(s)} ký tự · ~{round(len(s) / 2.5)} token (ước lượng) · sha256 {sha(s)}')


# ---------- tin người dùng ----------
def user_soan(phieu, so_buoc):
    codes = [c for c in phieu['dang'].values() if c]
    for y in phieu['y']:
        codes += [y['A'], y['C'], y['O'], *y['P']]
    codes += phieu['du_kien'] + [c for cap in phieu['diem_phu'] for c in cap] + phieu['dac_diem']
    nghia = '\n'.join(f'{c}: {TEN[c]}' for c in dict.fromkeys(c for c in codes if c))
    return (f'<phieu>\n{json.dumps(phieu, ensure_ascii=False, sort_keys=True)}\n</phieu>\n'
            f'<giai_nghia>\n{nghia}\n</giai_nghia>\n<so_buoc>{so_buoc}</so_buoc>')


def user_cham(c):
    """c: câu theo khuôn cau.v1. Chỉ đọc lop, loai_cau, de, y[].id, y[].noi_dung, lua_chon."""
    out = [f"Lớp: {c['lop']}", f"Loại câu: {c['loai_cau']} ({TEN_LOAI[c['loai_cau']]})", f"Đề: {c['de']}"]
    out += [f"{y['id']}) {y['noi_dung']}" for y in c['y'] if y['id'] != '_']
    out += [f'{chu}. {x}' for chu, x in zip('ABCD', c['lua_chon'], strict=True)] if c['loai_cau'] == 'TN' else []
    # ý id '_' mà vẫn có chữ: người chấm phải thấy, nếu không thì chấm thiếu đề
    out += [c['y'][0]['noi_dung']] if c['y'][0]['id'] == '_' and c['y'][0]['noi_dung'].strip() else []
    return '<de_bai>\n' + '\n'.join(out) + '\n</de_bai>'


def tins(phep_do, bench, phieu, tu=None):
    """-> ({ma: user}, bo_qua)"""
    if phep_do == 'do2':
        by = {p['phieu']: p for p in phieu}
        return {b['ma']: user_soan(by[b['ma']], b['so_buoc']) for b in bench}, []
    if phep_do == 'do1':
        cau = {
            b['ma']: {'lop': b['lop'], 'loai_cau': b['loai_cau'], 'de': b['de'],
                      'y': [{'id': p['id'], 'noi_dung': next((t['text'] for t in b['y_chu'] or [] if t['id'] == p['id']), '')} for p in b['y']],
                      'lua_chon': [re.sub(r'^[A-D][.)]\s*', '', x if isinstance(x, str) else x['text']) for x in b['lua_chon'] or []]}
            for b in bench}
        return {ma: user_cham(c) for ma, c in cau.items()}, []
    users, bo_qua = {}, []
    for b in bench:
        try:
            users[b['ma']] = user_cham(json.loads((tu / 'out' / f"{b['ma']}.json").read_text(encoding='utf-8')))
        except FileNotFoundError:
            bo_qua.append({'ma': b['ma'], 'ly_do': 'không có tệp out'})
        except (ValueError, KeyError, TypeError, IndexError, AttributeError) as e:
            bo_qua.append({'ma': b['ma'], 'ly_do': f'out hỏng: {type(e).__name__}: {e}'[:200]})
    return users, bo_qua


def make_in(phep_do, tap, run, lenh=None, tu=None, runs=RUNS):
    lenh = lenh or LENH[phep_do][0]
    if lenh not in LENH[phep_do]:
        sys.exit(f'phép đo {phep_do} chỉ dùng lệnh {LENH[phep_do]}')
    if (phep_do == 'cham') != bool(tu):
        sys.exit('--tu bắt buộc với cham và chỉ dùng cho cham')
    if tu and not (runs / tu / 'out').is_dir():
        sys.exit(f'run {tu} chưa có thư mục out')
    d = runs / run
    if any((d / 'out').glob('*')):
        sys.exit(f'run {run} đã có kết quả trong out/, dùng run_id khác')
    system = OUT / f'{lenh}.system.txt'
    if not system.exists() or system.read_text(encoding='utf-8') != render(lenh):
        sys.exit(f'{system.name} chưa dựng hoặc cũ hơn nguồn, chạy: python3 build_lenh.py build')
    bench = [b for b in rows(BENCH) if tap in ('all', b['tap'])]
    users, bo_qua = tins(phep_do, bench, rows(PHIEU), runs / tu if tu else None)
    (d / 'in').mkdir(parents=True, exist_ok=True)
    for f in (d / 'in').glob('*.json'):
        f.unlink()
    for ma, u in users.items():
        (d / 'in' / f'{ma}.json').write_text(json.dumps({'ma': ma, 'user': u}, ensure_ascii=False), encoding='utf-8')
    meta = {'run_id': run, 'phep_do': phep_do, 'lenh': lenh, 'system_file': f'prompts/out/{lenh}.system.txt',
            'schema_file': SCHEMA[lenh], 'tap': tap, 'nguon_run': tu, 'system_sha256': sha(system.read_bytes()),
            'bench_key': sha(BENCH.read_bytes())}
    if phep_do == 'cham':
        meta['bo_qua'] = bo_qua
    (d / 'meta.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')
    return d, meta


# ---------- tự thử ----------
def tinh(kieu, P):
    """Tính lại độc lập với calc.py, chỉ ba kiểu mà bốn câu mẫu dùng."""
    sub = lambda p, q: [q[i] - p[i] for i in range(3)]
    dot = lambda u, v: sum(a * b for a, b in zip(u, v))
    cross = lambda u, v: [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    ln = lambda u: math.sqrt(dot(u, u))
    if kieu == 'goc_dt_dt':
        u, v = sub(P[0], P[1]), sub(P[2], P[3])
        return math.degrees(math.acos(abs(dot(u, v)) / ln(u) / ln(v)))
    if kieu == 'kc_diem_mp':
        n = cross(sub(P[1], P[2]), sub(P[1], P[3]))
        return abs(dot(sub(P[1], P[0]), n)) / ln(n)
    if kieu == 'kc_dt_dt':
        n = cross(sub(P[0], P[1]), sub(P[2], P[3]))
        return abs(dot(sub(P[0], P[2]), n)) / ln(n)
    raise AssertionError(f'chưa viết phép tính cho {kieu}')


def chuoi(v):
    if isinstance(v, str):
        yield v
    elif isinstance(v, (list, dict)):
        for x in (v.values() if isinstance(v, dict) else v):
            yield from chuoi(x)


def nhiem(b, khoa):
    """Bản sao bài mốc với các trường cấm bị thay bằng dấu vết; tin người dùng phải không đổi."""
    b = copy.deepcopy(b)
    for k in khoa:
        assert k in b, k
        b[k] = 'DAU-VET'
    return b


def selftest():
    bench, phieu = rows(BENCH), rows(PHIEU)
    codes = {b['code'] for b in bench}
    assert len(bench) == len(phieu) == 100

    # 1. bốn câu mẫu
    vd = vi_du()
    assert [v['cau']['loai_cau'] for v in vd] == ['TN', 'DS', 'TLN', 'TL']
    dap = {'TN': ('_', 60), 'DS': ('d', math.sqrt(6)), 'TLN': ('_', math.sqrt(3)), 'TL': ('b', math.sqrt(3) / 2)}
    n_hoi = 0
    for v in vd:
        c = v['cau']
        assert v['code'] not in codes, v['code']
        assert check_cau.check(c) == [], (v['code'], check_cau.check(c))
        P = {p['ten']: p['toa_do'] for p in c['kiem_may']['diem']}
        assert c['kiem_may']['hoi'], v['code']
        for h in c['kiem_may']['hoi']:
            that = tinh(h['kieu'], [P[t] for t in h['diem']])
            assert abs(that - h['gia_tri']) < 1e-4, (v['code'], that, h)
            assert h['y'] == dap[c['loai_cau']][0] and abs(that - dap[c['loai_cau']][1]) < 1e-4, (v['code'], that)
            n_hoi += 1
    by = {v['cau']['loai_cau']: v['cau'] for v in vd}
    # nối số vừa tính với đáp án ghi trong câu
    assert by['TN']['lua_chon']['ABCD'.index(by['TN']['y'][0]['ket_qua']['gia_tri'])] == '$60^\\circ$'
    assert by['DS']['y'][3]['ket_qua']['gia_tri'] == 'S' and 'bằng $6$' in by['DS']['y'][3]['noi_dung']
    assert by['TLN']['y'][0]['ket_qua']['gia_tri'] == f'{math.sqrt(3):.2f}'.replace('.', ',')
    assert by['TL']['y'][1]['ket_qua']['gia_tri'] == '$\\dfrac{a\\sqrt3}{2}$'
    print(f'mẫu: 4 câu ngoài bộ mốc, qua check_cau; {n_hoi} mục kiem_may tính lại khớp đáp án')

    # 2. chữ lệnh
    for lenh in SCHEMA:
        s = (OUT / f'{lenh}.system.txt').read_text(encoding='utf-8')
        assert s == render(lenh), f'{lenh}: chưa build lại'
        assert '{{' not in s and '<!--' not in s, lenh
        assert not [c for c in codes | {v['code'] for v in vd} if c in s], lenh
        for b in bench:  # lệnh không được mang sẵn đề bài mốc
            assert b['de'] not in s, (lenh, b['ma'])
    kinds = json.loads((HERE / 'cau.v1.schema.json').read_text())['properties']['kiem_may']['properties']['hoi']['items']['properties']['kieu']['enum']
    assert len(kinds) == 11 and all(k in render(l) for k in kinds for l in ('soan_cau.v1', 'soan_cau.p0'))
    assert all(n[0] in render('cham_cau.v1') for k in LOP_NHAN for n in FACETS[k]['nodes'])
    print('lệnh: 3 tệp hết chỗ chèn, không có mã hay đề bài mốc; đủ 11 kiểu hỏi, đủ bảng mã')

    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        doc = lambda d: {f.stem: json.loads(f.read_text(encoding='utf-8'))['user'] for f in (d / 'in').glob('*.json')}

        # 3. do2: không lộ bài mốc
        ten = '\n'.join(TEN.values())
        for lenh in LENH['do2']:
            u2 = doc(make_in('do2', 'all', 'T2-' + lenh, lenh, runs=t)[0])
            assert len(u2) == 100
            for b in bench:
                u = u2[b['ma']]
                for s in (x for k in ('de', 'y_chu', 'lua_chon', 'loi_giai') for x in chuoi(b[k])):
                    # tên mã trong bảng nhãn là chữ chung ("phép chiếu song song"), không phải chữ của bài mốc
                    lo = next((s[i:i + 25] for i in range(len(s) - 24) if s[i:i + 25] in u and s[i:i + 25] not in ten), None)
                    assert lo is None, (b['ma'], lo)
                assert not [c for c in codes if c in u], b['ma']
        ban = [nhiem(b, ['code', 'de', 'y_chu', 'lua_chon', 'dap_an', 'loi_giai', 'nguon', 'nhan_bai', 'y']) for b in bench]
        assert tins('do2', ban, phieu)[0] == u2
        print('do2: 100 tin cho mỗi lệnh; không trùng 25 ký tự với bài mốc, không mã bài, đổi mọi chữ bài mốc thì tin không đổi')

        # 4. do1: có đủ đề, không lộ đáp án hay lời giải
        u1 = doc(make_in('do1', 'all', 'T1', runs=t)[0])
        assert len(u1) == 100
        ban = [nhiem(b, ['code', 'dap_an', 'loi_giai', 'nguon', 'nhan_bai', 'so_buoc', 'nhom', 'ten_nhom']) for b in bench]
        assert tins('do1', ban, phieu)[0] == u1, 'tin phụ thuộc đáp án / lời giải / nhãn'
        for b in bench:
            u = u1[b['ma']]
            assert b['de'] in u and all(p['text'] in u for p in b['y_chu'] or []), b['ma']
            assert (b['loai_cau'] == 'TN') == ('\nD. ' in u), b['ma']
            assert not [c for c in codes if c in u] and b['nguon'] not in u, b['ma']
            goc = '\n'.join(chuoi([b['de'], b['y_chu'], b['lua_chon']]))
            for s in (x for p in b['loi_giai'] for x in p['buoc']):
                assert s not in u or s in goc, (b['ma'], s)
        print('do1: 100 tin đủ chữ đề; đổi đáp án, lời giải, nhãn thì tin không đổi; không chứa bước lời giải')

        # 5. cham từ run giả: 3 câu tốt, 1 tệp hỏng, còn lại thiếu
        (t / 'S' / 'out').mkdir(parents=True)
        ma = {b['code']: b['ma'] for b in bench}
        gia = {}
        for f in ('TN', 'DS', 'TLN'):
            code, it = next((c, i) for c, i in check_cau.bench_items() if i['format'] == f)
            c = check_cau.from_kho(it)
            for y in c['y']:
                y['buoc'] = [f'BUOC-LO {s}' for s in y['buoc']]
                y['ket_qua'].update(gia_tri='GIA-TRI-LO', cau_chot='CHOT-LO')
            c['chua_chac'] = ['CHUA-CHAC-LO']
            gia[ma[code]] = c
            (t / 'S' / 'out' / f'{ma[code]}.json').write_text(json.dumps(c, ensure_ascii=False), encoding='utf-8')
        hong = next(b['ma'] for b in bench if b['ma'] not in gia)
        (t / 'S' / 'out' / f'{hong}.json').write_text('{"khuon": "cau.v1", "de"', encoding='utf-8')
        d, meta = make_in('cham', 'all', 'C', tu='S', runs=t)
        uc = doc(d)
        assert set(uc) == set(gia) and len(meta['bo_qua']) == 97 and meta['nguon_run'] == 'S'
        for m, u in uc.items():
            assert '-LO' not in u and gia[m]['de'] in u and u == u1[m], m
            assert gia[m]['nhan_bai']['M'] not in u, m
        print('cham: 3 tin từ run giả không chứa bước, giá trị, nhãn; 97 tệp thiếu hoặc hỏng ghi vào bo_qua')

    # 6. khuôn chấm
    khuon = json.loads((HERE / 'cham.v1.schema.json').read_text(encoding='utf-8'))
    mau = {'khuon': 'cham.v1', 'y': [{'id': '_', 'nhan': {'A': 'A.TINH', 'C': 'C.TT.KHOI', 'O': None, 'P': []}, 'buoc': ['$V=a^3$.'],
                                      'ket_qua': {'kieu': 'lua-chon', 'gia_tri': 'B', 'cau_chot': 'Chọn B.'}}],
           'phuong_an_dung': ['B'], 'nhan_bai': {'M': 'M.KHOI', 'H': 'H.HOP.LP', 'D': 'D.TUG.VUONG', 'Q': 'Q.DUNG', 'K': ['K.DAI'],
                                                 'E': [['E.GIAO', None]], 'X': []},
           'co': {'ma': 'khong', 'ly_do': ''}, 'chua_chac': []}
    assert check_cau.schema_errors(mau, khuon) == []
    assert check_cau.schema_errors(mau | {'co': {'ma': 'la', 'ly_do': ''}}, khuon) and check_cau.schema_errors(mau | {'x': 1}, khuon)
    print('khuôn cham.v1: ví dụ khớp, giá trị lạ và trường lạ bị bắt')
    print('selftest: ĐẠT')


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('build')
    sp.add_parser('selftest')
    p = sp.add_parser('in')
    p.add_argument('--phep-do', required=True, choices=list(LENH))
    p.add_argument('--tap', required=True, choices=['dev', 'test', 'all'])
    p.add_argument('--run', required=True)
    p.add_argument('--lenh', choices=list(SCHEMA))
    p.add_argument('--tu')
    a = ap.parse_args()
    if a.cmd == 'in':
        d, meta = make_in(a.phep_do, a.tap, a.run, a.lenh, a.tu)
        print(f"{d}: {len(list((d / 'in').glob('*.json')))} tin · lệnh {meta['lenh']} · bỏ qua {len(meta.get('bo_qua', []))}")
    else:
        {'build': build, 'selftest': selftest}[a.cmd]()


if __name__ == '__main__':
    main()
