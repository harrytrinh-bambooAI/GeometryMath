#!/usr/bin/env python3
"""Dựng chữ lệnh gửi model và dữ liệu vào cho các phép đo AI soạn đề. Không gọi AI.
Phiên bản: v1.04 · 2026-12-30 · (Tech Lead) Ben
Chạy:
  python3 build_lenh.py build      mọi prompts/<lệnh>.md -> prompts/out/<lệnh>.system.txt (điền {{VI_DU}}, {{BANG_MA}})
  python3 build_lenh.py in --phep-do do1|do2|cham --tap dev|test|all --run <run_id> [--lenh <lệnh>] [--tu <run soạn>] [--vi-tri] [--bo t3|t4c|thi]
                                   -> runs/<run_id>/meta.json và runs/<run_id>/in/<ma>.json
  python3 build_lenh.py selftest   thoát 0 khi mẫu đúng, tin người dùng không lộ bài mốc, lệnh không còn chỗ chèn
do1 = giải bài mốc (cham_cau) · do2 = soạn theo phiếu (soan_cau) · cham = giải câu AI soạn (cham_cau, cần --tu).
Tệp lệnh: <soan_cau|cham_cau>.vM.NN.md, mỗi bản một tệp. Sửa lệnh = chép bản mới nhất sang số kế tiếp rồi sửa ở đó;
build từ chối dựng lại một bản đã có run dùng mà chữ khác đi. --lenh bỏ trống thì lấy bản số lớn nhất.
--vi-tri (chỉ do2): phiếu trắc nghiệm mang thêm vi_tri_dung, rải đều A–D; cần bản lệnh có nói tới trường này.
--bo t3 (t4c, thi): dùng BENCH-T3 / PHIEU-T3 (T4C, THI-GIAI) và ghi "bo" vào meta.json; bỏ trống là bộ 100. cham không cần --bo (theo run soạn).
Lịch sử: v1.04 · 2026-12-30 · bộ t4c, thi (thi chỉ cho do1); tự thử tin của hai bộ này · Ben
         v1.03 · 2026-12-29 · in --bo: chọn bộ bài mốc; cham theo bộ của run soạn · Justin
         v1.02 · 2026-12-29 · in --vi-tri: giao sẵn chữ của phương án đúng cho phiếu trắc nghiệm · Ben
         v1.01 · 2026-12-29 · tên lệnh theo vM.NN, chọn bản mới nhất, khoá bản đã có run · Ben
         v1.00 · 2026-12-29 · bản đầu · Ben
"""
import argparse, copy, hashlib, json, math, re, sys, tempfile
from pathlib import Path

import check_cau

HERE = Path(__file__).resolve().parent
PROMPTS, OUT, RUNS = HERE / 'prompts', HERE / 'prompts' / 'out', HERE / 'runs'
BENCH, PHIEU = HERE / 'BENCH-100.jsonl', HERE / 'PHIEU-100.jsonl'
HO = {'do1': 'cham_cau', 'do2': 'soan_cau', 'cham': 'cham_cau'}
SCHEMA = {'soan_cau': 'cau.v1.schema.json', 'cham_cau': 'cham.v1.schema.json'}
TEN_LENH = re.compile(r'(soan_cau|cham_cau)\.(?:v(\d+)\.(\d\d)|p0)')
TEN_LOAI = {'TN': 'trắc nghiệm 4 phương án', 'DS': 'đúng / sai 4 mệnh đề', 'TLN': 'trả lời ngắn', 'TL': 'tự luận'}
LOP_NHAN = 'MHDQKEXACPO'  # bỏ V, G: nhãn của lời giải, người chấm không gắn
FACETS = {f['id']: f for f in check_cau.TAX['facets']}
CHU_THE = FACETS['E']['subject_nodes']
TEN = {n[0]: n[1] for f in FACETS.values() for n in f['nodes']} | {s[0]: 'nằm ở / ' + s[1] for s in CHU_THE}


def sha(b):
    return hashlib.sha256(b if isinstance(b, bytes) else b.encode()).hexdigest()


def rows(path):
    return [json.loads(l) for l in path.read_text(encoding='utf-8').splitlines() if l.strip()]


# ---------- các bản lệnh ----------
def lenh_co(ho=None):
    """Tên mọi bản lệnh có tệp nguồn (của một họ), bản số nhỏ trước; p0 đứng đầu."""
    ten = [f.name[:-3] for f in PROMPTS.glob('*.md')]
    if la := [t for t in ten if not TEN_LENH.fullmatch(t)]:
        sys.exit(f'tên tệp lệnh phải dạng soan_cau.v1.01.md: {la}')
    return sorted((t for t in ten if ho in (None, t.split('.')[0])), key=lambda t: [int(x or -1) for x in TEN_LENH.fullmatch(t).groups()[1:]])


def lenh_da_chay(runs=RUNS):
    """{(tên lệnh, system_sha256): run} của mọi run đang có."""
    metas = [json.loads(f.read_text(encoding='utf-8')) for f in runs.glob('*/meta.json')]
    return {(m['lenh'], m['system_sha256']): m['run_id'] for m in metas if 'system_sha256' in m}


def kiem_khoa(lenh, s, da_chay):
    cu = [run for (t, h), run in da_chay.items() if t == lenh and h != sha(s)]
    if cu:
        sys.exit(f'{lenh} đã có run dùng ({cu[0]}) mà chữ lệnh khác đi: chép sang số phiên bản mới rồi sửa ở đó')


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
    ban = {lenh: render(lenh) for lenh in lenh_co()}
    da_chay = lenh_da_chay()
    for lenh, s in ban.items():
        kiem_khoa(lenh, s, da_chay)
    for lenh, s in ban.items():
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


def rai_vi_tri(mas):
    """{ma: chữ của phương án đúng}: xếp theo sha256 của mã rồi xoay vòng A–D, nên đều, tất định, không theo thứ tự mã."""
    return {ma: 'ABCD'[i % 4] for i, ma in enumerate(sorted(mas, key=lambda m: sha(m.encode())))}


def tins(phep_do, bench, phieu, tu=None, vi_tri=False):
    """-> ({ma: user}, bo_qua)"""
    if phep_do == 'do2':
        by = {p['phieu']: p for p in phieu}
        chu = rai_vi_tri([b['ma'] for b in bench if by[b['ma']]['loai_cau'] == 'TN']) if vi_tri else {}
        them = {ma: {'vi_tri_dung': c} for ma, c in chu.items()}
        return {b['ma']: user_soan(by[b['ma']] | them.get(b['ma'], {}), b['so_buoc']) for b in bench}, []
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


def make_in(phep_do, tap, run, lenh=None, tu=None, runs=RUNS, vi_tri=False, bo=None):
    lenh = lenh or lenh_co(HO[phep_do])[-1]
    if lenh not in lenh_co(HO[phep_do]):
        sys.exit(f'phép đo {phep_do} chỉ dùng lệnh {lenh_co(HO[phep_do])}')
    if (phep_do == 'cham') != bool(tu):
        sys.exit('--tu bắt buộc với cham và chỉ dùng cho cham')
    if vi_tri and 'vi_tri_dung' not in render(lenh):
        sys.exit(f'--vi-tri cần bản lệnh có nói tới vi_tri_dung, {lenh} thì không')
    if tu and not (runs / tu / 'out').is_dir():
        sys.exit(f'run {tu} chưa có thư mục out')
    d = runs / run
    if any((d / 'out').glob('*')):
        sys.exit(f'run {run} đã có kết quả trong out/, dùng run_id khác')
    system = OUT / f'{lenh}.system.txt'
    if not system.exists() or system.read_text(encoding='utf-8') != render(lenh):
        sys.exit(f'{system.name} chưa dựng hoặc cũ hơn nguồn, chạy: python3 build_lenh.py build')
    if tu:  # run chấm dùng đúng bộ của run soạn
        nguon = runs / tu / 'meta.json'
        bo_nguon = json.loads(nguon.read_text(encoding='utf-8')).get('bo') if nguon.exists() else None
        if bo and bo != bo_nguon:
            sys.exit(f'--bo {bo} khác bộ của run soạn {tu} ({bo_nguon or "100"})')
        bo = bo_nguon
    tep_bench, tep_phieu = check_cau.tep_bo(bo)
    if phep_do != 'do1' and tep_phieu is None:
        sys.exit(f'bộ {bo} là bài thật để giải, chỉ dùng cho do1')
    bench = [b for b in rows(tep_bench) if tap in ('all', b['tap'])]
    users, bo_qua = tins(phep_do, bench, rows(tep_phieu) if tep_phieu else [], runs / tu if tu else None, vi_tri)
    (d / 'in').mkdir(parents=True, exist_ok=True)
    for f in (d / 'in').glob('*.json'):
        f.unlink()
    for ma, u in users.items():
        (d / 'in' / f'{ma}.json').write_text(json.dumps({'ma': ma, 'user': u}, ensure_ascii=False), encoding='utf-8')
    meta = {'run_id': run, 'phep_do': phep_do, 'lenh': lenh, 'system_file': f'prompts/out/{lenh}.system.txt',
            'schema_file': SCHEMA[HO[phep_do]], 'tap': tap, 'nguon_run': tu, 'system_sha256': sha(system.read_bytes()),
            'bench_key': sha(tep_bench.read_bytes())}
    if bo:
        meta['bo'] = bo
    if vi_tri:
        meta['vi_tri'] = True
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
    for lenh in lenh_co():
        dau = re.match(r'<!-- (\S+) · Phiên bản: (v\d+\.\d\d) · .*?Lịch sử: (v\d+\.\d\d) · .*?-->', (PROMPTS / f'{lenh}.md').read_text(encoding='utf-8'))
        assert dau and dau[2] == dau[3], f'{lenh}: thiếu dòng phiên bản, hoặc lệch với Lịch sử'
        assert lenh in (f'{dau[1]}.{dau[2]}', 'soan_cau.p0'), f'{lenh}: tên tệp lệch dòng phiên bản {dau[2]}'
        s = (OUT / f'{lenh}.system.txt').read_text(encoding='utf-8')
        assert s == render(lenh), f'{lenh}: chưa build lại'
        assert '{{' not in s and '<!--' not in s, lenh
        assert not [c for c in codes | {v['code'] for v in vd} if c in s], lenh
        for b in bench:  # lệnh không được mang sẵn đề bài mốc
            assert b['de'] not in s, (lenh, b['ma'])
    kinds = json.loads((HERE / 'cau.v1.schema.json').read_text())['properties']['kiem_may']['properties']['hoi']['items']['properties']['kieu']['enum']
    assert len(kinds) == 11 and all(k in render(l) for k in kinds for l in lenh_co('soan_cau'))
    assert all(n[0] in render(l) for l in lenh_co('cham_cau') for k in LOP_NHAN for n in FACETS[k]['nodes'])
    moi = lenh_co('soan_cau')[-1]
    kiem_khoa(moi, 'x', {(moi, sha('x')): 'R', ('soan_cau.khac', sha('y')): 'R2'})
    try:
        kiem_khoa(moi, 'x', {(moi, sha('y')): 'R'})
    except SystemExit:
        pass
    else:
        raise AssertionError('bản lệnh đã có run mà vẫn cho ghi đè')
    print(f'lệnh: {len(lenh_co())} tệp đúng tên theo phiên bản, hết chỗ chèn, không có mã hay đề bài mốc; đủ 11 kiểu hỏi, đủ bảng mã')

    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        doc = lambda d: {f.stem: json.loads(f.read_text(encoding='utf-8'))['user'] for f in (d / 'in').glob('*.json')}

        # 3. do2: không lộ bài mốc
        ten = '\n'.join(TEN.values())
        for lenh in lenh_co('soan_cau'):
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

        # 3b. --vi-tri: chỉ phiếu trắc nghiệm có trường, rải đều, chạy lại như cũ, tắt cờ thì tin không đổi
        by = {p['phieu']: p for p in phieu}
        cat = lambda u: json.loads(u.split('<phieu>\n')[1].split('\n</phieu>')[0])
        byte = lambda d: {f.name: f.read_bytes() for f in (d / 'in').glob('*.json')}
        for tap in ('dev', 'test', 'all'):
            tat, m_tat = make_in('do2', tap, f'V0-{tap}', moi, runs=t)
            bat, m_bat = make_in('do2', tap, f'V1-{tap}', moi, runs=t, vi_tri=True)
            assert 'vi_tri' not in m_tat and m_bat['vi_tri'] is True
            assert byte(bat) == byte(make_in('do2', tap, f'V2-{tap}', moi, runs=t, vi_tri=True)[0])
            u0, uv = doc(tat), doc(bat)
            assert set(u0) == set(uv) == {b['ma'] for b in bench if tap in ('all', b['tap'])}
            chu = []
            for b in bench:
                if (ma := b['ma']) not in uv:
                    continue
                assert u0[ma] == user_soan(by[ma], b['so_buoc']) and 'vi_tri_dung' not in u0[ma], ma
                if by[ma]['loai_cau'] != 'TN':
                    assert uv[ma] == u0[ma], ma
                    continue
                q = cat(uv[ma])
                chu.append(q.pop('vi_tri_dung'))
                assert q == by[ma] and uv[ma].split('</phieu>')[1] == u0[ma].split('</phieu>')[1], ma
            dem = [chu.count(c) for c in 'ABCD']
            assert sum(dem) == len(chu) > 0 and max(dem) - min(dem) <= 1, (tap, dem)
            assert chu != ['ABCD'[i % 4] for i in range(len(chu))], tap
            print(f'vi_tri {tap}: {len(chu)} phiếu trắc nghiệm, A/B/C/D = {dem}; phiếu khác và lúc tắt cờ không đổi')
        for phep_do, lenh in (('do2', 'soan_cau.v1.02'), ('do2', 'soan_cau.p0'), ('do1', None)):
            try:
                make_in(phep_do, 'dev', 'V-SAI', lenh, runs=t, vi_tri=True)
            except SystemExit as e:
                assert 'vi_tri_dung' in str(e.code), e.code
            else:
                raise AssertionError(f'{phep_do} {lenh}: bật --vi-tri mà không bị từ chối')
            assert not (t / 'V-SAI').exists()
        print('vi_tri: lệnh không nói tới vi_tri_dung (v1.02, p0, cham_cau) bị từ chối, không để lại run')

        # 4. do1: có đủ đề, không lộ đáp án hay lời giải
        assert make_in('do2', 'dev', 'T3', runs=t)[1]['lenh'] == moi != 'soan_cau.p0'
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

    # 5b. bộ thử khác (--bo t3): đọc đúng tệp, meta ghi bộ, run chấm theo bộ của run soạn
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        b3, p3 = (rows(x) for x in check_cau.tep_bo('t3'))
        assert len(b3) == len(p3) == 60 and not {b['code'] for b in b3} & (codes | {v['code'] for v in vd})
        d, meta = make_in('do2', 'test', 'S3', moi, runs=t, vi_tri=True, bo='t3')
        assert meta['bo'] == 't3' and meta['bench_key'] == sha(check_cau.tep_bo('t3')[0].read_bytes())
        assert {f.stem for f in (d / 'in').glob('*.json')} == {b['ma'] for b in b3}
        for lenh in lenh_co():
            s = render(lenh)
            assert not [b['ma'] for b in b3 if b['code'] in s or b['de'] in s], lenh
        assert 'bo' not in make_in('do2', 'dev', 'S100', runs=t)[1]
        (d / 'out').mkdir()
        ma0, c = b3[0]['ma'], check_cau.from_kho(next(check_cau.bench_items('t3'))[1])
        (d / 'out' / f'{ma0}.json').write_text(json.dumps(c, ensure_ascii=False), encoding='utf-8')
        dc, mc = make_in('cham', 'all', 'C3', tu='S3', runs=t)
        assert mc['bo'] == 't3' and [f.stem for f in (dc / 'in').glob('*.json')] == [ma0] and len(mc['bo_qua']) == 59
        for tu, bo in (('S100', 't3'),):
            (t / tu / 'out').mkdir()
            try:
                make_in('cham', 'all', 'C-SAI', tu=tu, runs=t, bo=bo)
            except SystemExit as e:
                assert 'bộ' in str(e.code), e.code
            else:
                raise AssertionError('--bo khác bộ của run soạn mà không bị từ chối')
    print('bộ t3: 60 tin, meta ghi bộ, lệnh không mang đề T3; run chấm theo bộ của run soạn')

    # 5c. bộ chỉnh t4c: đủ tin, không lộ bài mốc, phiếu gửi đi không mang trường riêng của tệp bài mốc
    ten = '\n'.join(TEN.values())
    cu = {b['code'] for x in (None, 't3') for b in rows(check_cau.tep_bo(x)[0])} | {v['code'] for v in vd}
    for bo, n, tap in (('t4c', 120, 'dev'),):
        b4, p4 = (rows(x) for x in check_cau.tep_bo(bo))
        assert len(b4) == len(p4) == n and {b['tap'] for b in b4} == {tap} and not {b['code'] for b in b4} & cu
        cu |= {b['code'] for b in b4}
        with tempfile.TemporaryDirectory() as t:
            d, meta = make_in('do2', tap, 'S', moi, runs=Path(t), vi_tri=True, bo=bo)
            u4 = {f.stem: json.loads(f.read_text(encoding='utf-8'))['user'] for f in (d / 'in').glob('*.json')}
            assert meta['bo'] == bo and set(u4) == {b['ma'] for b in b4}
        for b in b4:
            u = u4[b['ma']]
            assert b['code'] not in u and 'chuong_trinh_cu' not in u and f"<so_buoc>{b['so_buoc']}</so_buoc>" in u, b['ma']
            for s in (x for k in ('de', 'y_chu', 'lua_chon', 'loi_giai') for x in chuoi(b[k])):
                assert not [i for i in range(len(s) - 24) if s[i:i + 25] in u and s[i:i + 25] not in ten], b['ma']
            assert not [l for l in lenh_co() if b['de'] in render(l) and len(b['de']) > 60], b['ma']
        print(f'bộ {bo}: {n} tin, không lộ mã bài hay chữ bài mốc, không trùng bộ khác')

    # 5d. bộ thi (bài thật, đáp án bị che): đổi đáp án, lời giải, nhãn thì tin không đổi; không dùng để soạn
    bt = rows(check_cau.tep_bo('thi')[0])
    assert len(bt) == 200 and not {b['code'] for b in bt} & cu
    with tempfile.TemporaryDirectory() as t:
        d, meta = make_in('do1', 'all', 'S', runs=Path(t), bo='thi')
        ut = {f.stem: json.loads(f.read_text(encoding='utf-8'))['user'] for f in (d / 'in').glob('*.json')}
        try:
            make_in('do2', 'all', 'S2', runs=Path(t), bo='thi')
        except SystemExit as e:
            assert 'do1' in str(e.code), e.code
        else:
            raise AssertionError('bộ thi mà vẫn cho soạn')
    assert meta['bo'] == 'thi' and set(ut) == {b['ma'] for b in bt} and all(b['de'] in ut[b['ma']] and b['code'] not in ut[b['ma']] for b in bt)
    assert tins('do1', [nhiem(b, ['code', 'dap_an', 'loi_giai', 'nguon', 'nhan_bai', 'so_buoc', 'nhom', 'ten_nhom']) for b in bt], [])[0] == ut
    print('bộ thi: 200 tin đủ chữ đề, không phụ thuộc đáp án, lời giải hay nhãn; bị từ chối ở do2')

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
    p.add_argument('--phep-do', required=True, choices=list(HO))
    p.add_argument('--tap', required=True, choices=['dev', 'test', 'all'])
    p.add_argument('--run', required=True)
    p.add_argument('--lenh', choices=lenh_co())
    p.add_argument('--tu')
    p.add_argument('--vi-tri', action='store_true')
    p.add_argument('--bo', choices=[b for b in check_cau.BO if b])
    a = ap.parse_args()
    if a.cmd == 'in':
        d, meta = make_in(a.phep_do, a.tap, a.run, a.lenh, a.tu, vi_tri=a.vi_tri, bo=a.bo)
        print(f"{d}: {len(list((d / 'in').glob('*.json')))} tin · lệnh {meta['lenh']} · bỏ qua {len(meta.get('bo_qua', []))}")
    else:
        {'build': build, 'selftest': selftest}[a.cmd]()


if __name__ == '__main__':
    main()
