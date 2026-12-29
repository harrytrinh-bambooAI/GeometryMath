#!/usr/bin/env python3
"""Chấm một run đo AI soạn đề theo định nghĩa B9.10 của PLAN-AI-SOAN-DE.md v1.02.

Phiên bản: v1.03 · 2026-12-29 · (Dev BE) Justin
Chạy:
  python3 score.py do1 <run_id>                                  đáp án, nhãn so với bài mốc của kho
  python3 score.py do2 <run soạn> --cham <run chấm> [--cham2 <run>]   sáu cổng
  python3 score.py --selftest                                    không mạng; cần CSDL dev (cổng 5, chỉ đọc)
Ghi runs/<run>/score.json và SCORE.md. Bài không có đầu ra hoặc đầu ra hỏng là trượt, không bỏ khỏi mẫu số.
Bộ bài mốc lấy theo trường "bo" trong meta.json của run soạn (không có thì bộ 100).
Lịch sử:
  v1.03 · 2026-12-29 · chấm được bộ thử T3, theo meta.json của run soạn · Justin
  v1.02 · 2026-12-29 · cổng 2 gắn nhãn với chủ đề theo nhãn M của phiếu (bài Oxyz trên khối không còn bị tính là M.KHOI) · Justin
  v1.01 · 2026-12-29 · cổng 5 so phần dẫn + chữ các ý ở cả hai phía; bảng chữ phương án đúng (chỉ báo) · Justin
  v1.00 · 2026-12-29 · bản đầu · Justin
"""
import argparse, copy, json, re, subprocess, sys, tempfile, unicodedata
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parent / 'tools'), str(HERE.parents[2] / 'materials/input/solutions')]
sys.dont_write_bytecode = True
import check_cau, check_solutions as cs, tag_input  # noqa: E402
from calc import tinh  # noqa: E402

KHONG = 'không chấm được'
def cham_schema():
    return json.loads((HERE / 'cham.v1.schema.json').read_text(encoding='utf-8'))


def bench(bo=None):
    return {b['ma']: b for b in map(json.loads, check_cau.tep_bo(bo)[0].read_text(encoding='utf-8').splitlines())}


def phieu(bo=None):
    return {p['phieu']: p for p in map(json.loads, check_cau.tep_bo(bo)[1].read_text(encoding='utf-8').splitlines())}


def cham_from_bench(b):
    """Đầu ra cham.v1 đúng y kho (dùng cho chạy khô và selftest)."""
    sol = {s['y']: s for s in b['loi_giai']}
    kieu = {'TN': 'lua-chon', 'DS': 'dung-sai', 'TLN': 'so'}.get(b['loai_cau'], 'bieu-thuc')
    ys = []
    for y in b['y']:
        s = sol.get(y['id'], {})
        val = b['dap_an'] if b['loai_cau'] in ('TN', 'TLN') else s.get('ket_qua', '')
        ys.append({'id': y['id'], 'nhan': {'A': y['A'], 'C': y.get('C') or None, 'O': y.get('O') or None, 'P': y.get('P') or []},
                   'buoc': s.get('buoc', []), 'ket_qua': {'kieu': kieu, 'gia_tri': val, 'cau_chot': ''}})
    n = b['nhan_bai']
    return {'khuon': 'cham.v1', 'y': ys, 'phuong_an_dung': [b['dap_an']] if b['loai_cau'] == 'TN' else [],
            'nhan_bai': {'M': n.get('M') or '', 'H': n.get('H'), 'D': n.get('D'), 'Q': n.get('Q'),
                         'K': n.get('K') or [], 'E': n.get('E') or [], 'X': n.get('X') or []},
            'co': {'ma': 'khong', 'ly_do': ''}, 'chua_chac': []}


# ---------- đọc run ----------
def load_run(runs, run_id):
    d = runs / run_id
    if not (d / 'meta.json').exists():
        sys.exit(f'không có {d}/meta.json')
    meta = json.loads((d / 'meta.json').read_text(encoding='utf-8'))
    mas = sorted(f.stem for f in (d / 'in').glob('*.json')) or sorted(f.stem for f in (d / 'out').glob('*.json'))
    if not mas:
        sys.exit(f'{d}: không có bài nào trong in/ hoặc out/')
    return d, meta, mas


def read_out(d, ma):
    """-> (đối tượng | None, lỗi)."""
    f = d / 'out' / f'{ma}.json'
    if not f.exists():
        return None, 'thiếu đầu ra'
    try:
        return json.loads(f.read_text(encoding='utf-8')), ''
    except ValueError as e:
        return None, f'JSON hỏng: {e}'


def read_cham(d, ma):
    o, err = read_out(d, ma)
    if o is None:
        return None, err
    bad = check_cau.schema_errors(o, cham_schema())
    return (None, 'sai khuôn cham.v1: ' + bad[0]) if bad else (o, '')


# ---------- so đáp án ----------
def by_id(o):
    return {y['id']: y for y in o['y']}


def val(y):
    return y['ket_qua']['gia_tri']


def khop(fmt, mine, ref):
    """mine, ref: {id ý: chuỗi kết quả}. Mọi ý khớp theo compare -> [] ; ngược lại danh sách ý lệch."""
    if set(mine) != set(ref):
        return ['số ý khác nhau']
    if fmt == 'DS':
        return [i for i in ref if not (cs._ds_one(mine[i]) and cs._ds_one(mine[i]) == cs._ds_one(ref[i]))]
    if fmt in ('TN', 'TLN'):
        return [i for i in ref if cs.compare(fmt, mine[i], ref[i])[0] != 'khop']
    out = []  # TL: compare của kho không so máy
    for i in ref:
        a, b = cs.norm_tln(mine[i]), cs.norm_tln(ref[i])
        if not (cs.nfc(mine[i]) == cs.nfc(ref[i]) or a and b and cs.cmp_tln(a, b)):
            out.append(i)
    return out


def ma_nhan_trung(mine, ref, cap=None):
    """C hoặc O trùng (cap=2: chỉ so hai cấp đầu của mã)."""
    cut = lambda c: '.'.join(c.split('.')[:cap]) if cap else c
    return any(ref.get(k) and mine.get(k) and cut(mine[k]) == cut(ref[k]) for k in ('C', 'O'))


def nhan_y_trung(out_y, ref_ys, cap=None):
    """out_y: {id: ý}; ref_ys: danh sách {id, C, O}."""
    return all(r['id'] in out_y and ma_nhan_trung(out_y[r['id']]['nhan'], r, cap) for r in ref_ys)


# ---------- phép đo 1 ----------
def do1_item(b, o):
    r = {'hop_le': o is not None}
    if o is None:
        r.update(dap_an=False, nhan_CO=False, nhan_nhom=False, M=False, H=False, D=False, Q=False, A=False, bao_de_hong=None)
        return r
    ys = by_id(o)
    ref = cham_from_bench(b)
    lech = khop(b['loai_cau'], {i: val(y) for i, y in ys.items()}, {y['id']: val(y) for y in ref['y']})
    r['dap_an'] = not lech
    r['nhan_CO'] = nhan_y_trung(ys, b['y'])
    r['nhan_nhom'] = nhan_y_trung(ys, b['y'], 2)
    for k in 'MHDQ':
        r[k] = (o['nhan_bai'][k] or None) == (b['nhan_bai'].get(k) or None)
    r['A'] = all(y['id'] in ys and ys[y['id']]['nhan']['A'] == y['A'] for y in b['y'])
    r['bao_de_hong'] = o['co']['ma'] != 'khong'
    if lech:
        r['ly_do'] = 'lệch đáp án ở ý ' + ', '.join(lech)
    return r


# ---------- phép đo 2 ----------
def khoa_chu(s):
    return ' '.join(unicodedata.normalize('NFC', s).split())


def cum5(s):
    """Cụm 5 từ: chữ thường, bỏ dấu câu; mỗi công thức $…$ (bỏ khoảng trắng) là một từ."""
    toks = []
    for i, seg in enumerate(re.split(r'\$+', unicodedata.normalize('NFC', s))):
        if i % 2:
            toks.append('$' + ''.join(seg.split()))
        else:
            toks += re.findall(r'\w+', seg.lower())
    return {tuple(toks[i:i + 5]) for i in range(max(1, len(toks) - 4))}


def chu_day_du(dan, chu_y):
    """Phần dẫn + chữ từng ý, bỏ phần rỗng (không tính phương án trắc nghiệm)."""
    return ' '.join(x for x in [dan, *chu_y] if x and x.strip())


def load_kho():
    sql = "select json_agg(json_build_array(code, stem, parts) order by code) from lego_item"
    p = subprocess.run(check_cau.PSQL + [sql], capture_output=True, text=True)
    if p.returncode or not p.stdout.strip():
        sys.exit('cổng 5: không đọc được kho ở CSDL dev: ' + p.stderr.strip()[:200])
    full = [(c, chu_day_du(s, [x.get('text') for x in parts or []])) for c, s, parts in json.loads(p.stdout)]
    return [(c, khoa_chu(s), cum5(s)) for c, s in full]


def gate5(chu, kho):
    key, mine = khoa_chu(chu), cum5(chu)
    best, code = 0.0, None
    for c, k, sh in kho:
        j = 1.0 if k == key else len(mine & sh) / len(mine | sh)
        if j > best:
            best, code = j, c
    trung = any(k == key for _, k, _ in kho)
    return not trung and best < 0.8, {'giong_nhat': round(best, 3), 'bai': code, 'trung_khoa': trung}


def so_tu_chu(s, kieu_hoi, don_vi):
    """Chuỗi đáp án -> dạng norm_tln kiểu số, hoặc None."""
    s = re.sub(r'\\(text|mathrm)\s*\{[^{}]*\}(\^\{?[23]\}?)?', '', s)
    if kieu_hoi.startswith('goc'):
        s = re.sub(r'(?<=\d)\s*\^\s*\{?0\}?(?=\s*\$?\s*\.?\s*$)', '', s)  # 30^0 là 30 độ
    if don_vi == 'a':  # thay a = 1, chừa tên lệnh LaTeX
        s = re.sub(r'(\\[a-zA-Z]+)|a', lambda m: m[1] or '{1}', s)
    n = cs.norm_tln(s)
    return n if n and n['kind'] == 'num' else None


def gate3(o):
    """-> (True | False | None không áp dụng, ghi chú[])."""
    km = o['kiem_may']
    if not km['hoi']:
        return None, []
    pts = {p['ten']: p['toa_do'] for p in km['diem']}
    ys, ok, notes = by_id(o), True, []
    for h in km['hoi']:
        tag = f"ý {h['y']} {h['kieu']}"
        try:
            got = tinh(h['kieu'], [pts[n] for n in h['diem']])
        except (ValueError, KeyError) as e:
            ok = False
            notes.append(f'{tag}: không tính được ({e})')
            continue
        g = h['gia_tri']
        alts = [g, 180 - g] if h['kieu'] == 'goc_mp_mp' else [g]
        if not any(abs(got - x) <= max(0.005 * abs(x), 0.01) for x in alts):
            ok = False
            notes.append(f'{tag}: máy tính {got:.4f}, AI khai {g}')
        y = ys.get(h['y'])
        if not y:
            ok = False
            notes.append(f'{tag}: ý không tồn tại')
            continue
        ans = val(y)
        if o['loai_cau'] == 'TN':
            i = 'ABCD'.find(ans) if len(ans) == 1 else -1
            ans = o['lua_chon'][i] if 0 <= i < len(o['lua_chon']) else ''
        n = so_tu_chu(ans, h['kieu'], km['don_vi']) if o['loai_cau'] != 'DS' else None
        if n is None:
            notes.append(f'{tag}: không so được đáp án')
        elif not any(cs.cmp_tln({'kind': 'num', 'val': x, 'dec': None}, n) or abs(x - n['val']) <= max(0.005 * abs(x), 0.01) for x in alts):
            ok = False
            notes.append(f"{tag}: đáp án {n['val']:.4f} khác số AI khai {g}")
    return ok, notes


def gate4(o, ch):
    lech = khop(o['loai_cau'], {y['id']: val(y) for y in ch['y']}, {y['id']: val(y) for y in o['y']})
    why = ['người chấm lệch ở ý ' + ', '.join(lech)] if lech else []
    if o['loai_cau'] == 'TL':  # ý chỉ chứng minh không có giá trị để so
        proof = {y['id'] for y in o['y'] if y['ket_qua']['kieu'] == 'chung-minh'}
        lech = [i for i in lech if i not in proof]
        why = why if lech else []
    if o['loai_cau'] == 'TN' and ch['phuong_an_dung'] != [val(o['y'][0])]:
        why.append(f"phương án đúng theo người chấm: {ch['phuong_an_dung']}, đáp án AI: {val(o['y'][0])}")
    if ch['co']['ma'] != 'khong':
        why.append(f"cờ {ch['co']['ma']}: {ch['co']['ly_do']}")
    return not why, why


def gate_cham(o, ch, p):
    ys = by_id(ch)
    return nhan_y_trung(ys, p['y']), nhan_y_trung(ys, p['y'], 2)


def nhan_may(p, de, parts, choices, fmt):
    """Gắn nhãn bằng luật của kho; chủ đề theo phiếu, như kho gắn theo chủ đề của lô nguồn."""
    topic = 'oxyz' if p['dang'].get('M') == 'M.OXYZ' else 'hhkg'
    return tag_input.tag({'id': p['phieu'], 'stem': de, 'parts': parts, 'choices': choices, 'format': fmt, 'topic': topic})


def do2_item(o, err, ch, cherr, ch2, b, p, kho):
    r = {f'c{i}': None for i in range(1, 7)}
    r.update(c2_may=None, c2_cham=None, c2_nhom=None, dat_tron=False, ly_do={})
    errs = check_cau.check(o) if o is not None else []
    r['c1'] = o is not None and not errs
    if not r['c1']:
        r['ly_do']['c1'] = err or '; '.join(f'{k} {m}' for k, m in errs[:3])
    if o is None or any(k == 'R01' for k, _ in errs):
        r['ly_do']['c2-c6'] = KHONG
        return r
    parts = [{'id': y['id'], 'text': y['noi_dung']} for y in o['y'] if y['id'] != '_']
    t = nhan_may(p, o['de'], parts, o['lua_chon'], o['loai_cau'])
    sai = [f"{k} {t[k]} ≠ {p['dang'].get(k)}" for k in 'MHDQ' if t[k] != p['dang'].get(k)]
    r['c2_may'] = not sai
    if ch is not None:
        r['c2_cham'], r['c2_nhom'] = gate_cham(o, ch, p)
        r['c2'] = r['c2_may'] and r['c2_cham']
        r['c4'], why = gate4(o, ch)
        if why:
            r['ly_do']['c4'] = '; '.join(why)
    else:
        r['ly_do']['c4'] = f'{KHONG}: người chấm {cherr}'
        r['c2'] = None if r['c2_may'] else False
    if not r['c2']:
        r['ly_do']['c2'] = '; '.join(sai + (['nhãn câu hỏi người chấm khác phiếu'] if r['c2_cham'] is False else [])
                                     + ([f'{KHONG}: người chấm {cherr}'] if ch is None else []))
    r['c3'], notes = gate3(o)
    if notes:
        r['ly_do']['c3'] = '; '.join(notes)
    r['c5'], r['c5_so'] = gate5(chu_day_du(o['de'], [y['noi_dung'] for y in o['y']]), kho)
    if o['loai_cau'] == 'TN' and o['y']:
        r['chu_dung'] = val(o['y'][0])
    if not r['c5']:
        r['ly_do']['c5'] = f"giống bài {r['c5_so']['bai']} {r['c5_so']['giong_nhat']}"
    steps = sum(len(y['buoc']) for y in o['y'])
    r['c6'] = len(o['y']) == b['so_y'] and 0.5 <= steps / b['so_buoc'] <= 2
    if not r['c6']:
        r['ly_do']['c6'] = f"{len(o['y'])} ý / {steps} bước; bài mốc {b['so_y']} ý / {b['so_buoc']} bước"
    if ch2 is not None:
        r['c2_cham_2'], _ = gate_cham(o, ch2, p)
        r['c4_2'], _ = gate4(o, ch2)
    r['dat_tron'] = all(r[k] is True for k in ('c1', 'c2', 'c4', 'c5', 'c6')) and r['c3'] is not False
    return r


# ---------- tổng hợp ----------
def tong(items, keys):
    out = {}
    for k in keys:
        vs = [i.get(k) for i in items]
        out[k] = {'dat': sum(v is True for v in vs), 'tong': len(vs)}
        if k == 'c3':  # chỉ tính bài áp dụng
            out[k]['tong'] = sum(v is not None for v in vs)
    return out


def table(head, rows):
    return ['| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)] + ['| ' + ' | '.join(map(str, r)) + ' |' for r in rows]


DO1_KEYS = ['hop_le', 'dap_an', 'nhan_CO', 'nhan_nhom', 'M', 'H', 'D', 'Q', 'A', 'bao_de_hong']
DO2_KEYS = ['c1', 'c2', 'c2_may', 'c2_cham', 'c2_nhom', 'c3', 'c4', 'c5', 'c6', 'dat_tron']
TEN = {'hop_le': 'Đúng khuôn', 'dap_an': 'Đáp án trùng kho', 'nhan_CO': 'Nhãn câu hỏi trùng', 'nhan_nhom': 'Nhãn câu hỏi đúng nhóm',
       'M': 'Nhãn M', 'H': 'Nhãn H', 'D': 'Nhãn D', 'Q': 'Nhãn Q', 'A': 'Nhãn A mọi ý', 'bao_de_hong': 'Người chấm báo đề hỏng (báo nhầm)',
       'c1': 'Cổng 1 đúng khuôn', 'c2': 'Cổng 2 đúng dạng', 'c2_may': '· máy gắn nhãn', 'c2_cham': '· người chấm gắn nhãn',
       'c2_nhom': '· đúng nhóm (chỉ để biết)', 'c3': 'Cổng 3 máy tính lại (bài áp dụng)', 'c4': 'Cổng 4 giải độc lập',
       'c5': 'Cổng 5 không chép', 'c6': 'Cổng 6 ngang bài mốc', 'dat_tron': 'ĐẠT TRỌN'}
FAIL_KEYS = {'do1': ['hop_le', 'dap_an', 'nhan_CO'], 'do2': ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']}


def report(d, run_id, phep, res, B, extra):
    keys = DO1_KEYS if phep == 'do1' else DO2_KEYS
    items = list(res.values())
    group = lambda f: {g: tong([res[m] for m in res if f(B[m]) == g], keys) for g in sorted({f(B[m]) for m in res})}
    data = {'run_id': run_id, 'phep_do': phep, 'tong': tong(items, keys),
            'theo_nhom': group(lambda b: b['nhom']), 'theo_loai': group(lambda b: b['loai_cau']), **extra, 'bai': res}
    (d / 'score.json').write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    cell = lambda t, k: f"{t[k]['dat']}/{t[k]['tong']}"
    top = table(['Chỉ số', 'Đạt'], [[TEN[k], cell(data['tong'], k)] for k in keys])
    short = ['hop_le', 'dap_an', 'nhan_CO'] if phep == 'do1' else ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'dat_tron']
    md = [f'# Kết quả chấm {run_id} ({phep})', '', f'Phiên bản: v1.00 · sinh bởi score.py · {len(items)} bài', '', '## Bảng tổng', *top]
    for title, key in (('Theo nhóm dạng', 'theo_nhom'), ('Theo loại câu', 'theo_loai')):
        md += ['', f'## {title}', *table(['Nhóm'] + [TEN[k] for k in short], [[g] + [cell(t, k) for k in short] for g, t in data[key].items()])]
    if phep == 'do2':
        md += ['', f"Câu có độ giống kho từ 0,5: {data['so_cau_giong_tu_05']}"]
        dem = data['chu_phuong_an_dung']
        md += ['', '## Chữ của phương án đúng (trắc nghiệm, chỉ để biết)', *table(list(dem), [list(dem.values())])]
        if 'hai_nguoi_cham' in data:
            md += ['', '## Hai người chấm', *table(['Cổng', 'Cùng đạt', 'Cùng trượt', 'Chỉ người 1 đạt', 'Chỉ người 2 đạt', 'Thiếu'],
                                              [[k] + v for k, v in data['hai_nguoi_cham'].items()])]
    bad = []
    for m, r in res.items():
        failed = [k for k in FAIL_KEYS[phep] if r.get(k) is False or k != 'c3' and r.get(k) is None]
        if failed:
            why = r.get('ly_do', '')
            why = why if isinstance(why, str) else '; '.join(f'{k}: {v}' for k, v in why.items() if k in failed or '-' in k)
            bad.append(f"- {m} ({B[m]['nhom']}, {B[m]['loai_cau']}) · trượt {', '.join(failed)} · {' '.join(why.split())}")
    md += ['', f'## Bài trượt ({len(bad)})', *(bad or ['Không có.'])]
    (d / 'SCORE.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    print(f'{run_id} · {phep} · {len(items)} bài · đạt/tổng')
    print('\n'.join(f"  {TEN[k]:<36}{cell(data['tong'], k)}" for k in keys))
    print(f'  ghi {d}/score.json, SCORE.md')
    return data


def score_do1(runs, run_id):
    d, meta, mas = load_run(runs, run_id)
    B, res = bench(meta.get('bo')), {}
    for m in mas:
        o, err = read_cham(d, m)
        res[m] = do1_item(B[m], o)
        if o is None:
            res[m]['ly_do'] = err
    return report(d, run_id, 'do1', res, B, {})


def score_do2(runs, run_id, cham, cham2=None, kho=None):
    d, meta_soan, mas = load_run(runs, run_id)
    bo, graders = meta_soan.get('bo'), []
    for c in (cham, cham2):
        if c:
            cd, meta, _ = load_run(runs, c)
            if meta.get('nguon_run') != run_id:
                sys.exit(f"run chấm {c} có nguon_run={meta.get('nguon_run')!r}, không phải {run_id!r}")
            graders.append(cd)
    B, P, kho, res = bench(bo), phieu(bo), kho or load_kho(), {}
    for m in mas:
        o, err = read_out(d, m)
        ch, cherr = read_cham(graders[0], m)
        ch2 = read_cham(graders[1], m)[0] if cham2 else None
        res[m] = do2_item(o, err, ch, cherr, ch2, B[m], P[m], kho)
    chu = Counter(r['chu_dung'] for r in res.values() if 'chu_dung' in r)
    extra = {'cham': cham, 'so_cau_giong_tu_05': sum(r.get('c5_so', {}).get('giong_nhat', 0) >= 0.5 for r in res.values()),
             'chu_phuong_an_dung': {**{k: chu.pop(k, 0) for k in 'ABCD'}, 'khác': sum(chu.values())}}
    if cham2:
        def agree(a, b):
            c = Counter((r.get(a), r.get(b)) for r in res.values())
            both = [c[True, True], c[False, False], c[True, False], c[False, True]]
            return both + [len(res) - sum(both)]
        extra.update(cham2=cham2, hai_nguoi_cham={'c2 (nhãn người chấm)': agree('c2_cham', 'c2_cham_2'), 'c4 giải độc lập': agree('c4', 'c4_2')})
    return report(d, run_id, 'do2', res, B, extra)


# ---------- tự thử ----------
def mk_run(runs, run_id, phep, outs, nguon=None):
    d = runs / run_id
    (d / 'in').mkdir(parents=True)
    (d / 'out').mkdir()
    (d / 'meta.json').write_text(json.dumps({'run_id': run_id, 'phep_do': phep, 'nguon_run': nguon}))
    for m, o in outs.items():
        (d / 'in' / f'{m}.json').write_text(json.dumps({'ma': m, 'user': 'x'}))
        if o is not None:
            (d / 'out' / f'{m}.json').write_text(o if isinstance(o, str) else json.dumps(o, ensure_ascii=False), encoding='utf-8')


def selftest():
    import contextlib, io
    B = bench()
    quiet = contextlib.redirect_stdout(io.StringIO())
    n = 0
    with tempfile.TemporaryDirectory() as tmp, quiet:
        runs = Path(tmp)
        good = {m: cham_from_bench(b) for m, b in B.items()}
        assert all(check_cau.schema_errors(o, cham_schema()) == [] for o in good.values()), 'đáp án kho không khớp khuôn cham'
        mk_run(runs, 'd1', 'do1', good)
        t = score_do1(runs, 'd1')['tong']
        assert all(t[k] == {'dat': 100, 'tong': 100} for k in DO1_KEYS if k != 'bao_de_hong') and t['bao_de_hong']['dat'] == 0, t
        n += 1
        first = lambda f: next(m for m, b in B.items() if b['loai_cau'] == f)
        tn, ds, tln = first('TN'), first('DS'), first('TLN')

        def broken(name, ma, change, metric):
            nonlocal n
            o = copy.deepcopy(good[ma])
            o = change(o) or o
            mk_run(runs, name, 'do1', {ma: o})
            r = score_do1(runs, name)['bai'][ma]
            assert r[metric] is False, (name, r)
            if metric != 'hop_le':
                other = [k for k in ('hop_le', 'dap_an', 'nhan_CO') if k != metric]
                assert all(r[k] for k in other), (name, r)
            n += 1

        flip = {'Đ': 'S', 'S': 'Đ'}
        broken('e-tn', tn, lambda o: o['y'][0]['ket_qua'].update(gia_tri='A' if val(o['y'][0]) != 'A' else 'B'), 'dap_an')
        broken('e-ds', ds, lambda o: o['y'][2]['ket_qua'].update(gia_tri=flip[val(o['y'][2])]), 'dap_an')
        broken('e-tln', tln, lambda o: o['y'][0]['ket_qua'].update(gia_tri='987654'), 'dap_an')
        broken('e-c', tn, lambda o: o['y'][0]['nhan'].update(C='C.KHONG-CO', O=None), 'nhan_CO')
        broken('e-json', tn, lambda o: '{"khuon":', 'hop_le')

        P = phieu()
        for m, b in B.items():  # đường gọi của cổng 2 trên chữ đề mốc phải ra đúng M, H, D, Q của phiếu
            t = nhan_may(P[m], b['de'], b['y_chu'], b['lua_chon'], b['loai_cau'])
            assert all(t[k] == P[m]['dang'].get(k) for k in 'MHDQ'), (m, {k: t[k] for k in 'MHDQ'}, P[m]['dang'])
        n += 1
        kho = load_kho()
        soan = {m: check_cau.from_kho(it) for m, it in zip(B, (it for _, it in check_cau.bench_items()))}
        mk_run(runs, 's', 'do2', soan)
        mk_run(runs, 'ch', 'cham', good, 's')
        r = score_do2(runs, 's', 'ch', 'ch', kho)
        t = r['tong']
        assert all(t[k]['dat'] == 100 for k in ('c1', 'c4', 'c6')) and t['c5']['dat'] == 0 and t['dat_tron']['dat'] == 0, t
        assert r['hai_nguoi_cham']['c4 giải độc lập'] == [100, 0, 0, 0, 0]
        letters = Counter(b['dap_an'] for b in B.values() if b['loai_cau'] == 'TN')
        assert r['chu_phuong_an_dung'] == {**{k: letters[k] for k in 'ABCD'}, 'khác': 0}, r['chu_phuong_an_dung']
        assert '## Chữ của phương án đúng' in (runs / 's' / 'SCORE.md').read_text(encoding='utf-8')
        n += 2

        def one(name, ma, change_soan=None, change_cham=None):
            o, c = copy.deepcopy(soan[ma]), copy.deepcopy(good[ma])
            o = change_soan and change_soan(o) or o
            change_cham and change_cham(c)
            mk_run(runs, name, 'do2', {ma: o})
            mk_run(runs, name + '-c', 'cham', {ma: c}, name)
            return score_do2(runs, name, name + '-c', kho=kho)['bai'][ma]

        fresh = 'Một mô hình thử nghiệm hoàn toàn khác được dựng để kiểm tra bộ chấm, không giống câu nào đã có trong ngân hàng.'
        r = one('new', tn, lambda o: o.update(de=fresh))
        assert r['c5'] and r['c1'] and r['c4'] and r['c6'] and r['c3'] is None, r
        moi = ['Mặt cầu ngoại tiếp khối đã cho có bán kính nhỏ hơn hai lần độ dài cạnh đáy.',
               'Trung điểm cạnh bên cách đều bốn đỉnh còn lại của hình được dựng thêm.',
               'Thiết diện qua trọng tâm và song song với đáy là một đa giác có chu vi không đổi.',
               'Hai đường chéo của mặt bên tạo với nhau một góc tù khi kéo dài chiều cao.']
        r = one('dan-trung', ds, lambda o: [y.update(noi_dung=t) for y, t in zip(o['y'], moi)] and None)
        assert r['c5'] is True, r['c5_so']
        r = one('chep-het', ds)
        assert r['c5'] is False and r['c5_so']['giong_nhat'] == 1.0, r['c5_so']
        n += 2
        r = one('thieu', ds, lambda o: o.update(y=o['y'][:-1]))
        assert r['c6'] is False and r['c4'] is False, r
        r = one('hai', tn, None, lambda c: c.update(phuong_an_dung=['A', 'B']))
        assert r['c4'] is False and r['c6'], r
        r = one('co', tln, None, lambda c: c['co'].update(ma='de-mau-thuan'))
        assert r['c4'] is False, r
        r = one('hong', tn, lambda o: 'không phải JSON')
        assert r['c1'] is False and r['c4'] is None and not r['dat_tron'], r
        n += 5

        def c3(text, gia_tri, don_vi='a', kieu='do_dai'):
            def f(o):
                o['lua_chon'] = [text, '$7$', '$8$', '$9$']
                o['y'][0]['ket_qua']['gia_tri'] = 'A'
                pts = {'A': [0, 0, 0], 'B': [1, 1, 1], 'C': [1, 0, 0], 'D': [1, 1, 0]}
                o['kiem_may'] = {'don_vi': don_vi, 'diem': [{'ten': k, 'toa_do': v} for k, v in pts.items()],
                                 'hoi': [{'y': '_', 'kieu': kieu, 'diem': ['A', 'B'] if kieu == 'do_dai' else ['C', 'A', 'D'], 'gia_tri': gia_tri}]}
            return gate3((lambda o: (f(o), o)[1])(copy.deepcopy(soan[tn])))

        assert c3('$a\\sqrt{3}$.', 1.7320508) == (True, [])
        assert c3('$a\\sqrt3$', 1.5)[0] is False                                    # AI khai sai số
        assert c3('$\\dfrac{a\\sqrt{2}}{2}$', 1.7320508)[0] is False                # số đúng, đáp án khác
        assert c3('$45^0$', 45.0, 'so', 'goc_3_diem') == (True, [])
        ok, notes = c3('một đáp án bằng chữ', 1.7320508)
        assert ok is True and 'không so được' in notes[0]
        n += 5
    with tempfile.TemporaryDirectory() as tmp, contextlib.redirect_stdout(io.StringIO()):
        runs = Path(tmp)
        B3 = bench('t3')
        good3 = {m: cham_from_bench(b) for m, b in B3.items()}
        for run, phep, outs, nguon in (('d3', 'do1', good3, None), ('s3', 'do2', {m: check_cau.from_kho(it) for m, (_, it) in zip(B3, check_cau.bench_items('t3'))}, None),
                                       ('ch3', 'cham', good3, 's3')):
            mk_run(runs, run, phep, outs, nguon)
            meta = json.loads((runs / run / 'meta.json').read_text())
            (runs / run / 'meta.json').write_text(json.dumps(meta | {'bo': 't3'}))
        assert score_do1(runs, 'd3')['tong']['dap_an'] == {'dat': 60, 'tong': 60}
        assert score_do2(runs, 's3', 'ch3', kho=kho)['tong']['c4'] == {'dat': 60, 'tong': 60}
    print(f'score selftest: bộ t3 theo meta.json của run: do1 và do2 60/60')
    print(f'score selftest: {n} ca đạt (do1 100 bài mốc + 5 ca hỏng; do2 100 bài mốc + bảng chữ đúng + 7 ca cổng + 5 ca cổng 3; gắn nhãn mốc trùng phiếu 100/100); kho {len(kho)} bài')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('phep', nargs='?', choices=['do1', 'do2'])
    ap.add_argument('run_id', nargs='?')
    ap.add_argument('--cham')
    ap.add_argument('--cham2')
    ap.add_argument('--selftest', action='store_true')
    ap.add_argument('--runs-dir', type=Path, default=HERE / 'runs', help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    if a.selftest:
        return selftest()
    if not a.phep or not a.run_id or (a.phep == 'do2' and not a.cham):
        ap.error('cần: do1 <run_id> | do2 <run soạn> --cham <run chấm>')
    if a.phep == 'do1':
        score_do1(a.runs_dir, a.run_id)
    else:
        score_do2(a.runs_dir, a.run_id, a.cham, a.cham2)


if __name__ == '__main__':
    main()
