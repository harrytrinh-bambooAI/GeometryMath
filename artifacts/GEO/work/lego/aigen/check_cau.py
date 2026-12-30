#!/usr/bin/env python3
"""Kiểm một câu theo khuôn cau.v1 (cau.v1.schema.json) + luật máy; đổi bài kho sang khuôn để thử độ phủ.
Phiên bản: v1.07 · 2026-12-30 · (Tech Lead) Ben
Chạy:
  python3 check_cau.py --selftest        tự thử: câu đúng qua, 8 kiểu câu hỏng bị bắt đúng luật
  python3 check_cau.py --bench           đổi 100 bài mốc (BENCH-100.jsonl) sang khuôn rồi kiểm
  python3 check_cau.py --bench --bo t3  như trên với bộ thử T3 (BENCH-T3.jsonl); t4c, t4, t6, t7 cũng vậy
  python3 check_cau.py --kho             đổi MỌI bài kho đang nạp ở CSDL dev sang khuôn rồi kiểm (chỉ đọc)
  python3 check_cau.py <tệp.jsonl>       kiểm tệp kết quả AI soạn, mỗi dòng một câu
Không gọi AI. Thoát 0 khi không có lỗi.
Luật máy (ngoài khuôn):
  R01 đúng khuôn (kiểu, trường bắt buộc, không trường lạ)   R02 đề 20–2000 ký tự; dấu $ chẵn ở mọi chuỗi
  R03 đúng luật của loại câu (TN 1 ý + 4 phương án + A–D; DS 4 ý a–d + Đ/S; TLN 1 ý; TL 1–6 ý)
  R04 mỗi ý có ít nhất 1 bước, bước không rỗng, cả bài không quá 40 bước
  R05 mã nhãn có trong taxonomy.json                         R06 mỗi ý có nhãn C hoặc O
  R07 có giá trị kết quả (trừ ý chỉ chứng minh)              R08 phần kiem_may tự khớp (tên điểm, 3 toạ độ)
Lịch sử: v1.07 · 2026-12-30 · bộ t8 (BENCH-T8 hoặc BO-T8.jsonl), ts, td chỉ có yêu cầu, không có bài gốc (K-GEOSOL320) · Ben
         v1.06 · 2026-12-30 · thêm bộ anh (BENCH-ANH, K-GEOSOL301) · Ben
         v1.05 · 2026-12-30 · bộ kiểm khuôn nhận boolean (khuôn đọc ảnh) · Ben
         v1.05 · 2026-12-30 · thêm bộ t7 · Ben
         v1.04 · 2026-12-30 · thêm bộ t6 · Ben
         v1.03 · 2026-12-30 · ca tự thử: chữ có 1{,}5 hay 1,5 đều đạt, gia_tri kiểu "so" chỉ nhận 1,5 · Justin
         v1.02 · 2026-12-30 · thêm bộ t4c, t4 · Ben
         v1.01 · 2026-12-29 · chọn bộ bài mốc: tep_bo, --bench --bo t3 · Justin
         v1.00 · 2026-12-29 · bản đầu · Jarvis
"""
import copy, json, re, subprocess, sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCHEMA = json.loads((HERE / 'cau.v1.schema.json').read_text(encoding='utf-8'))
TAX = json.loads((HERE.parent / 'taxonomy.json').read_text(encoding='utf-8'))
CODES = {n[0] for f in TAX['facets'] for n in f['nodes']}
PSQL = ['/opt/homebrew/bin/psql', '-h', '127.0.0.1', '-p', '54329', '-U', 'geo', '-d', 'geo_dev', '-qtA', '-c']
NUM = re.compile(r'^-?\d+(,\d+)?$')
TYPES = {'string': str, 'integer': int, 'number': (int, float), 'boolean': bool, 'array': list, 'object': dict, 'null': type(None)}


def schema_errors(v, s, path='$'):
    """Bộ kiểm nhỏ cho đúng các từ khoá mà khuôn dùng."""
    if 'anyOf' in s:
        return [] if any(not schema_errors(v, o, path) for o in s['anyOf']) else [f'{path}: không khớp kiểu nào']
    t = s.get('type')
    if t and (not isinstance(v, TYPES[t]) or (t in ('integer', 'number') and isinstance(v, bool))):
        return [f'{path}: cần {t}']
    out = []
    if 'enum' in s and v not in s['enum']:
        out.append(f'{path}: giá trị lạ {v!r}')
    if t == 'object':
        out += [f'{path}: thiếu {k}' for k in s.get('required', []) if k not in v]
        out += [f'{path}: trường lạ {k}' for k in v if k not in s['properties']]
        for k, sub in s['properties'].items():
            if k in v:
                out += schema_errors(v[k], sub, f'{path}.{k}')
    if t == 'array':
        for i, x in enumerate(v):
            out += schema_errors(x, s['items'], f'{path}[{i}]')
    return out


def strings(c):
    yield c['de']
    yield from c['lua_chon']
    for y in c['y']:
        yield y['noi_dung']
        yield from y['buoc']
        yield y['ket_qua']['cau_chot']


def check(c):
    """-> danh sách (mã luật, mô tả). Rỗng = đạt."""
    e = [('R01', m) for m in schema_errors(c, SCHEMA)]
    if e:
        return e
    if not 20 <= len(c['de']) <= 2000:
        e.append(('R02', f"đề dài {len(c['de'])} ký tự"))
    if any(s.replace('\\$', '').count('$') % 2 for s in strings(c)):
        e.append(('R02', 'dấu $ lẻ'))
    fmt, ys, ids = c['loai_cau'], c['y'], [y['id'] for y in c['y']]
    kinds = {y['ket_qua']['kieu'] for y in ys}
    if fmt == 'TN':
        ch = c['lua_chon']
        if ids != ['_'] or len(ch) != 4 or len(set(ch)) != 4 or not all(x.strip() for x in ch):
            e.append(('R03', 'TN cần 1 ý và 4 phương án khác nhau'))
        elif any(re.match(r'^[A-D][.)]\s', x) for x in ch):
            e.append(('R03', 'phương án không ghi chữ A. B. C. D.'))
        if kinds != {'lua-chon'} or ys[0]['ket_qua']['gia_tri'] not in 'ABCD' or len(ys[0]['ket_qua']['gia_tri']) != 1:
            e.append(('R03', 'TN cần kết quả lua-chon A–D'))
    elif fmt == 'DS':
        if ids != ['a', 'b', 'c', 'd'] or not all(y['noi_dung'].strip() for y in ys) or c['lua_chon']:
            e.append(('R03', 'DS cần 4 mệnh đề a–d, không có phương án'))
        if kinds != {'dung-sai'} or any(y['ket_qua']['gia_tri'] not in ('Đ', 'S') for y in ys):
            e.append(('R03', 'DS cần kết quả Đ hoặc S ở từng mệnh đề'))
    elif fmt == 'TLN':
        if ids != ['_'] or c['lua_chon'] or not kinds <= {'so', 'bieu-thuc'}:
            e.append(('R03', 'TLN cần 1 ý, kết quả là số hoặc biểu thức'))
    else:
        want = ['_'] if len(ys) == 1 and ids == ['_'] else list('abcdef')[:len(ys)]
        if not 1 <= len(ys) <= 6 or ids != want or c['lua_chon'] or kinds & {'lua-chon', 'dung-sai'}:
            e.append(('R03', 'TL cần 1–6 ý theo thứ tự, không có phương án'))
    for y in ys:
        k = y['ket_qua']
        if k['kieu'] == 'so' and not NUM.match(k['gia_tri']):
            e.append(('R03', f"ý {y['id']}: kết quả kiểu số phải dạng 12 hoặc 1,5"))
        if not y['buoc'] or not all(b.strip() for b in y['buoc']):
            e.append(('R04', f"ý {y['id']}: thiếu bước"))
        n = y['nhan']
        bad = [x for x in [n['A'], n['C'], n['O'], *n['P']] if x and x not in CODES]
        if bad:
            e.append(('R05', f"ý {y['id']}: mã lạ {bad}"))
        if not (n['C'] or n['O']):
            e.append(('R06', f"ý {y['id']}: thiếu nhãn câu hỏi"))
        if k['kieu'] != 'chung-minh' and not k['gia_tri'].strip():
            e.append(('R07', f"ý {y['id']}: thiếu giá trị kết quả"))
    if sum(len(y['buoc']) for y in ys) > 40:
        e.append(('R04', 'quá 40 bước'))
    nb = c['nhan_bai']
    bad = [x for x in [nb['M'], nb['H'], nb['D'], nb['Q'], *nb['K'], *nb['X'], *[p[0] for p in nb['E'] if p]] if x and x not in CODES]
    if bad:
        e.append(('R05', f'nhãn bài: mã lạ {bad}'))
    km = c['kiem_may']
    names = [p['ten'] for p in km['diem']]
    if len(names) != len(set(names)) or any(len(p['toa_do']) != 3 for p in km['diem']):
        e.append(('R08', 'điểm trùng tên hoặc không đủ 3 toạ độ'))
    for hq in km['hoi']:
        if hq['y'] not in ids or any(d not in names for d in hq['diem']):
            e.append(('R08', f"mục hỏi {hq['kieu']} trỏ tới ý hoặc điểm chưa khai"))
    return e


# ---------- đổi một bài kho sang khuôn ----------
KIEU_TL = {'A.CM': 'chung-minh', 'A.DUNG': 'xac-dinh', 'A.MENH-DE': 'xac-dinh'}


def from_kho(it):
    """it: {format, lop, stem, parts, choices, answer, labels, y:[{id,A,C,O,P}], sol:[{part,steps,result}]}"""
    fmt = it['format']
    text = {p['id']: p.get('text', '') for p in (it.get('parts') or [])}
    sol = {(p.get('part') or '_'): p for p in it['sol']}
    ys = []
    for p in it['y']:
        sp = sol.get(p['id'], {})
        res = sp.get('result') or {}
        val = res.get('value') or sp.get('answer') or ''
        if fmt == 'TN':
            kieu, val = 'lua-chon', (it.get('answer') or val)
        elif fmt == 'DS':
            kieu = 'dung-sai'
        elif fmt == 'TLN':
            val = it.get('answer') or val
            kieu = 'so' if NUM.match(val or '') else 'bieu-thuc'
        else:
            kieu = KIEU_TL.get(p['A'], 'bieu-thuc')
        ys.append({'id': p['id'], 'noi_dung': text.get(p['id'], ''),
                   'nhan': {'A': p['A'], 'C': p.get('C') or None, 'O': p.get('O') or None, 'P': p.get('P') or []},
                   'buoc': [s['text'] for s in sp.get('steps', [])],
                   'ket_qua': {'kieu': kieu, 'gia_tri': val or '', 'cau_chot': res.get('text') or ''}})
    L = it['labels']
    return {'khuon': 'cau.v1', 'loai_cau': fmt, 'lop': it['lop'], 'de': it['stem'], 'y': ys,
            'lua_chon': [re.sub(r'^[A-D][.)]\s*', '', c if isinstance(c, str) else c.get('text', '')) for c in (it.get('choices') or [])],
            'nhan_bai': {'M': L.get('M') or '', 'H': L.get('H'), 'D': L.get('D'), 'Q': L.get('Q'),
                         'K': L.get('K') or [], 'E': L.get('E') or [], 'X': L.get('X') or []},
            'kiem_may': {'don_vi': 'so', 'diem': [], 'hoi': []}, 'chua_chac': []}


BO = {None: '100', 't3': 'T3', 't4c': 'T4C', 't4': 'T4', 't6': 'T6', 't7': 'T7', 'bay': 'BAY', 'pv': 'PV', 'anh': 'ANH', 't8': 'T8', 'ts': 'TS', 'td': 'TD'}  # tên bộ (--bo, meta.json) -> đuôi tên tệp; None là bộ 100 bài

KHONG_GOC = ('ts', 'td')  # đề AI soạn 100 %: chỉ có YEU-CAU-<bộ>.jsonl


def tep_bo(bo=None):
    """-> (tệp bài mốc, tệp phiếu) của một bộ."""
    if bo not in BO:
        sys.exit(f'không có bộ {bo!r}, chỉ có: {[b for b in BO if b]}')
    if bo in KHONG_GOC:
        sys.exit(f'bộ {bo} không có bài gốc, chỉ có YEU-CAU-{BO[bo]}.jsonl')
    if bo == 't8' and (f := HERE / 'BO-T8.jsonl').exists():  # tên tệp theo thẻ K-GEOSOL320
        return f, HERE / 'PHIEU-T8.jsonl'
    return HERE / f'BENCH-{BO[bo]}.jsonl', HERE / f'PHIEU-{BO[bo]}.jsonl'


def bench_items(bo=None):
    for line in tep_bo(bo)[0].read_text(encoding='utf-8').splitlines():
        b = json.loads(line)
        yield b['code'], {'format': b['loai_cau'], 'lop': b['lop'], 'stem': b['de'], 'parts': b['y_chu'], 'choices': b['lua_chon'],
                          'answer': b['dap_an'], 'labels': b['nhan_bai'], 'y': b['y'],
                          'sol': [{'part': s['y'], 'steps': [{'text': t} for t in s['buoc']], 'result': {'value': s['ket_qua'], 'text': ''}}
                                  for s in b['loi_giai']]}


def kho_items():
    sql = """select coalesce(json_agg(row_to_json(t)), '[]') from (
      select i.code, i.format, g.grades[1] as lop, i.stem, i.parts, i.choices, i.answer, i.labels, s.parts as sol, s.flag,
        (select json_agg(json_build_object('id', ip.part_id, 'A', ip.a, 'C', nullif(ip.c,''), 'O', nullif(ip.o,''), 'P', ip.p) order by ip.ord)
           from lego_item_part ip where ip.item_code = i.code) as y
      from lego_item i join lego_item_solution s on s.item_code = i.code join lego_item_grade g on g.item_code = i.code
      order by i.code) t"""
    for it in json.loads(subprocess.run(PSQL + [sql], capture_output=True, text=True, check=True).stdout):
        yield it['code'] + (' (bài mang cờ ' + it['flag'] + ')' if it.get('flag') else ''), it


def report(pairs, title):
    tot, ok, by_fmt, rules, examples, flagged = 0, 0, Counter(), Counter(), {}, 0
    for code, c in pairs:
        tot += 1
        errs = check(c)
        flagged += bool(errs) and 'bài mang cờ' in code
        by_fmt[(c.get('loai_cau'), not errs)] += 1
        ok += not errs
        for r in {r for r, _ in errs}:
            rules[r] += 1
            if 'bài mang cờ' not in code or r not in examples:
                examples.setdefault(r, (code, next(m for rr, m in errs if rr == r)))
    print(f'{title}: {ok}/{tot} câu đạt' + (f' · trong {tot - ok} câu không đạt có {flagged} bài kho đang mang cờ' if tot - ok else ''))
    for f in ('TN', 'DS', 'TLN', 'TL'):
        if by_fmt[(f, True)] + by_fmt[(f, False)]:
            print(f'  {f}: {by_fmt[(f, True)]}/{by_fmt[(f, True)] + by_fmt[(f, False)]}')
    for r, n in sorted(rules.items()):
        print(f'  {r}: {n} câu · ví dụ {examples[r][0]}: {examples[r][1]}')
    return ok == tot


def selftest():
    good = from_kho(next(it for _, it in bench_items() if it['format'] == 'TN'))
    assert check(good) == [], check(good)
    def bad(rule, f):
        c = copy.deepcopy(good)
        f(c)
        got = {r for r, _ in check(c)}
        assert rule in got, (rule, got)
    bad('R01', lambda c: c.update(la='x'))
    bad('R01', lambda c: c.update(lop=10))
    bad('R02', lambda c: c.update(de=c['de'] + ' $x'))
    bad('R03', lambda c: c['lua_chon'].pop())
    bad('R03', lambda c: c['y'][0]['ket_qua'].update(gia_tri='E'))
    bad('R04', lambda c: c['y'][0].update(buoc=[]))
    bad('R05', lambda c: c['y'][0]['nhan'].update(C='C.KHONG-CO'))
    bad('R06', lambda c: c['y'][0]['nhan'].update(C=None, O=None))
    bad('R08', lambda c: c['kiem_may']['hoi'].append({'y': '_', 'kieu': 'do_dai', 'diem': ['A', 'B'], 'gia_tri': 1.0}))
    for viet in ('$1{,}5$', '$1,5$', '1,5'):  # số thập phân trong chữ: cách viết nào cũng đọc được
        c = copy.deepcopy(good)
        c['de'] += ' Cho ' + viet + '.'
        assert check(c) == [], (viet, check(c))
    so = copy.deepcopy(good)
    so.update(loai_cau='TLN', lua_chon=[])
    so['y'][0]['ket_qua'].update(kieu='so', gia_tri='1,5')
    assert 'R03' not in {r for r, _ in check(so)}, check(so)
    so['y'][0]['ket_qua']['gia_tri'] = '1{,}5'  # gia_tri là số trần, không mang cách viết LaTeX
    assert 'R03' in {r for r, _ in check(so)}
    ds = from_kho(next(it for _, it in bench_items() if it['format'] == 'DS'))
    assert check(ds) == [], check(ds)
    ds['y'][1]['ket_qua']['gia_tri'] = 'Đúng'
    assert 'R03' in {r for r, _ in check(ds)}
    print('selftest: câu đúng qua; 10 kiểu câu hỏng đều bị bắt đúng luật')


def main(argv):
    if '--selftest' in argv:
        return selftest()
    if '--bench' in argv:
        bo = argv[argv.index('--bo') + 1] if '--bo' in argv else None
        ok = report(((c, from_kho(it)) for c, it in bench_items(bo)), 'Bộ mốc đổi sang khuôn cau.v1')
    elif '--kho' in argv:
        ok = report(((c, from_kho(it)) for c, it in kho_items()), 'Cả kho đổi sang khuôn cau.v1')
    else:
        rows = [json.loads(l) for l in Path(argv[0]).read_text(encoding='utf-8').splitlines() if l.strip()]
        ok = report(((str(i + 1), r) for i, r in enumerate(rows)), f'Tệp {argv[0]}')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main(sys.argv[1:])
