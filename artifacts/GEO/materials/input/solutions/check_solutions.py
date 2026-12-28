#!/usr/bin/env python3
"""check_solutions.py · Phiên bản: v1.04 · 2026-12-28 · (QC) Tiara; v1.03–v1.04 Jarvis
v1.04: cờ de-mau-thuan, nhieu-dap-an được để final / result.value null (README v1.04: không phương án nào đúng thì không ghi phương án gần nhất).
v1.03: cờ can-hinh được để final / result.value null (khớp README v1.03).
v1.02: ý nguồn không giải (steps rỗng + value null) hợp lệ khi có cờ nguon-giai-mot-phan; kiểm first_final, khớp lần đầu; REPORT thêm bảng AI, danh sách cờ, dòng NOSOL.

Kiểm lời giải từng bước (README.md cùng thư mục) và so `final` với đáp án nguồn trong items/.

  python3 check_solutions.py                      # kiểm source/, ai/; ghi COMPARE.jsonl + REPORT.md; exit 1 nếu có lỗi
  python3 check_solutions.py --verdict-only TỆP   # chỉ in id · KHỚP|LỆCH|KHÔNG CÓ ĐÁP ÁN|KHÔNG SO MÁY (không lộ đáp án, không ghi tệp)
  python3 check_solutions.py --items              # số answer nguồn không chuẩn hoá được theo dạng (chỉ in id)
  python3 check_solutions.py --selftest
"""
import ast, collections as C, contextlib, datetime, glob, importlib.util, io, json, math, os, re, sys, tempfile, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ITEMS_DIR = os.path.join(HERE, '..', 'items')
FLAGS = {'de-thieu-du-kien', 'can-hinh', 'nghi-dap-an-nguon-sai', 'nhieu-dap-an', 'khong-giai-duoc',
         'nguon-giai-mot-phan', 'de-mau-thuan', 'phu-thuoc-lam-tron'}  # v1.01: +3 cờ theo README v1.02
NO_FINAL_FLAGS = {'khong-giai-duoc', 'de-thieu-du-kien', 'can-hinh', 'de-mau-thuan', 'nhieu-dap-an'}
PARTIAL_FLAG = 'nguon-giai-mot-phan'
STATUSES = ['khop', 'lech', 'khong-co-dap-an-nguon', 'tl-khong-so-may', 'khong-chuan-hoa-duoc']
NUM = re.compile(r'^-?\d+(,\d+)?$')
SAMPLES = [dict(a=1.3, x=0.7, y=-1.9, z=2.3), dict(a=2.1, x=-3.1, y=0.4, z=1.1), dict(a=0.6, x=2.9, y=1.7, z=-0.8),
           dict(a=1.9, x=-0.2, y=-2.6, z=-1.4), dict(a=3.2, x=4.3, y=3.1, z=0.2)]


# ---------- chuẩn hoá ----------
def nfc(s):
    return unicodedata.normalize('NFC', str(s)).replace('\u00d0', 'Đ').replace('\u2212', '-').strip()


def norm_tn(v):
    m = re.fullmatch(r'\$?\s*([A-D])\s*\.?\s*\$?', nfc(v))
    return m.group(1) if m else None


def _ds_one(s):
    s = nfc(s).lower().strip(' .,;')
    return {'đúng': 'Đ', 'đ': 'Đ', 'sai': 'S', 's': 'S'}.get(s)


def norm_ds(v):
    """-> list 4 phần tử 'Đ'/'S'/None (None = nguồn không chấm ý đó), hoặc None nếu không hiểu."""
    if isinstance(v, dict):
        out = [_ds_one(v[k]) if k in v else None for k in 'abcd']
        return out if any(out) else None
    s = nfc(v)
    compact = re.sub(r'[\s,;\-]', '', s).upper()
    if re.fullmatch(r'[ĐS]{4}', compact):
        return list(compact)
    parts = re.split(r'(?:^|(?<=[\s,;]))([a-d])\s*[).:]', s)
    if len(parts) < 3 or parts[0].strip():
        return None
    got = {k: _ds_one(t) for k, t in zip(parts[1::2], parts[2::2])}
    out = [got.get(k) for k in 'abcd']
    return out if any(out) else None


def _group(s, i):
    """Đối số LaTeX bắt đầu ở s[i]: {…} hoặc một ký tự."""
    if i >= len(s):
        raise ValueError('thiếu đối số')
    if s[i] != '{':
        return s[i], i + 1
    depth = 0
    for j in range(i, len(s)):
        depth += {'{': 1, '}': -1}.get(s[j], 0)
        if depth == 0:
            return s[i + 1:j], j + 1
    raise ValueError('thiếu }')


def _py(s):
    """LaTeX đơn giản -> biểu thức Python."""
    out, i = '', 0
    while i < len(s):
        m = re.match(r'\\[dt]?frac\s*', s[i:])
        if m:
            p, i = _group(s, i + m.end())
            q, i = _group(s, i)
            out += '((%s)/(%s))' % (_py(p), _py(q))
            continue
        m = re.match(r'(\\sqrt|√)\s*', s[i:])
        if m:
            p, i = _group(s, i + m.end())
            out += 'sqrt(%s)' % _py(p)
            continue
        if s.startswith('\\pi', i):
            out, i = out + 'pi', i + 3
        elif s.startswith('\\cdot', i):
            out, i = out + '*', i + 5
        elif s[i] == '^':
            p, i = _group(s, i + 1)
            out += '**(%s)' % _py(p)
        elif s[i] == '{':
            p, i = _group(s, i)
            out += '(%s)' % _py(p)
        else:
            out, i = out + s[i], i + 1
    return out


def _ev(node, env):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return float(node.value)
    if isinstance(node, ast.Name):
        return env[node.id]
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
        v = _ev(node.operand, env)
        return -v if isinstance(node.op, ast.USub) else v
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'sqrt' and len(node.args) == 1:
        return math.sqrt(_ev(node.args[0], env))
    if isinstance(node, ast.BinOp):
        x, y = _ev(node.left, env), _ev(node.right, env)
        if isinstance(node.op, ast.Add): return x + y
        if isinstance(node.op, ast.Sub): return x - y
        if isinstance(node.op, ast.Mult): return x * y
        if isinstance(node.op, ast.Div): return x / y
        if isinstance(node.op, ast.Pow) and abs(y) <= 12 and abs(x) <= 1e9: return x ** y
    raise ValueError('biểu thức không hỗ trợ')


def evaluate(expr):
    """-> (giá trị tại các điểm mẫu, tập biến). Lỗi -> ValueError."""
    s = re.sub(r'\\(left|right|,|;|!| )', '', expr)
    s = _py(s).replace(' ', '')
    if len(s) > 200:
        raise ValueError('quá dài')
    toks = re.findall(r'\d+(?:\.\d+)?|sqrt|pi|\*\*|[axyz()+\-*/]|.', s)
    out = []
    for t in toks:
        if out and (re.match(r'[\daxyz)]|pi', out[-1])) and re.match(r'[\daxyz(]|sqrt|pi', t):
            out.append('*')
        out.append(t)
    try:
        tree = ast.parse(''.join(out), mode='eval').body
        vals = tuple(_ev(tree, dict(s_, pi=math.pi)) for s_ in SAMPLES)
    except (SyntaxError, KeyError, ZeroDivisionError, OverflowError, TypeError, RecursionError) as e:
        raise ValueError(str(e))
    return vals, {t for t in toks if t in ('a', 'x', 'y', 'z')}


def norm_tln(v):
    """-> dict kind=num|expr|point|eq, hoặc None."""
    s = nfc(v)
    s = re.sub(r'\{,\}', ',', s)
    s = re.sub(r'\s*\((?:theo nguồn|nguồn)\b.*\)\s*$', '', s)       # ghi chú của người chép
    s = re.sub(r'\s*\((?:\s|\$|\^|\d|m|c|d|k|h|s)+\)\s*$', '', s)   # đơn vị trong ngoặc: (dm$^3$)
    s = s.replace('$', '').strip()
    s = re.sub(r'\^\{?\\circ\}?|°', '', s)
    s = re.sub(r'\s*(?<=[\d\s)}])(km|cm|dm|mm|m)(\^?\{?[23]\}?|[²³])?\.?$', '', s).strip().rstrip('.')
    if s.endswith(','):
        s = s[:-1]
    if re.fullmatch(r'-?\d+([.,]\d+)?', s):
        t = s.replace('.', ',')
        return {'kind': 'num', 'val': float(t.replace(',', '.')), 'dec': len(t.partition(',')[2]), 'var': False}
    m = re.fullmatch(r'[A-Z]?\s*\(([^()=]*;[^()=]*)\)', s)
    if m:
        cs = [norm_tln(c) for c in m.group(1).split(';')]
        return {'kind': 'point', 'val': cs} if all(c and c['kind'] in ('num', 'expr') for c in cs) else None
    if ';' in s:
        return None
    s = re.sub(r'(?<=\d),(?=\d)', '.', s)
    try:
        if '\\approx' in s or '≈' in s:
            tail = re.split(r'\\approx|≈', s)[-1].strip()
            m = re.fullmatch(r'(-?\d+(?:\.(\d+))?)\s*(a?)', tail)
            return {'kind': 'num', 'val': float(m.group(1)), 'dec': len(m.group(2) or ''), 'var': bool(m.group(3))} if m else None
        sides = s.split('=')
        if len(sides) == 2 and re.search(r'[xyz]', sides[0]):
            vals, _ = evaluate('(%s)-(%s)' % (sides[0], sides[1]))
            return {'kind': 'eq', 'val': vals}
        if len(sides) > 1:
            return norm_tln(sides[-1])
        vals, names = evaluate(s)
        if names - {'a'}:
            return None
        if names:
            return {'kind': 'expr', 'val': vals}
        return {'kind': 'num', 'val': vals[0], 'dec': None, 'var': False}
    except ValueError:
        return None


def close(x, y):
    return abs(x - y) <= 1e-6 * max(1.0, abs(x), abs(y))


def cmp_tln(f, a):
    """f = final, a = đáp án nguồn (đã norm_tln). True/False, hoặc None nếu không so được."""
    if a['kind'] == 'num':
        if f['kind'] == 'expr' and a['var']:       # nguồn "≈1,15a": so hệ số (giá trị tại a mẫu / a)
            coef = [v / s['a'] for v, s in zip(f['val'], SAMPLES)]
            if not all(close(c, coef[0]) for c in coef):
                return False
            f = {'kind': 'num', 'val': coef[0], 'dec': None}
        if f['kind'] != 'num':
            return False
        dec = a['dec'] if a['dec'] is not None else f['dec']   # nguồn là phân số/căn: theo số chữ số của final
        if dec is None:
            return close(f['val'], a['val'])
        return abs(f['val'] - a['val']) <= 0.5 * 10 ** -dec + 1e-9
    if a['kind'] == 'expr':
        if f['kind'] == 'num':
            return None
        return f['kind'] == 'expr' and all(close(x, y) for x, y in zip(f['val'], a['val']))
    if a['kind'] == 'point':
        if f['kind'] != 'point' or len(f['val']) != len(a['val']):
            return False
        res = [cmp_tln(x, y) for x, y in zip(f['val'], a['val'])]
        return None if None in res else all(res)
    if a['kind'] == 'eq':
        if f['kind'] != 'eq':
            return False
        i = max(range(len(SAMPLES)), key=lambda k: abs(a['val'][k]))
        if close(a['val'][i], 0) or close(f['val'][i], 0):
            return False
        r = f['val'][i] / a['val'][i]
        return all(close(x, r * y) for x, y in zip(f['val'], a['val']))


def compare(fmt, final, answer):
    """-> (status, ghi chú). Ghi chú không chứa đáp án nguồn."""
    if fmt == 'TL':
        return 'tl-khong-so-may', ''
    if answer in (None, '', {}, []):
        return 'khong-co-dap-an-nguon', ''
    fn = {'TN': norm_tn, 'DS': norm_ds, 'TLN': norm_tln}.get(fmt)
    if not fn:
        return 'khong-chuan-hoa-duoc', 'format lạ'
    a = fn(answer)
    if a is None:
        return 'khong-chuan-hoa-duoc', 'đáp án nguồn'
    f = None if final in (None, '') else fn(final)
    if f is None:
        return 'khong-chuan-hoa-duoc', 'final'
    if fmt == 'TN':
        ok = f == a
    elif fmt == 'DS':
        ok = all(y is None or x == y for x, y in zip(f, a))
    else:
        ok = cmp_tln(f, a)
    if ok is None:
        return 'khong-chuan-hoa-duoc', 'nguồn là biểu thức theo a, final là số'
    return ('khop' if ok else 'lech'), ''


# ---------- kiểm định dạng ----------
def read_jsonl(path):
    """-> (số dòng, đối tượng | None, lỗi | None)."""
    with open(path, encoding='utf-8', errors='replace') as fh:
        for n, line in enumerate(fh, 1):
            if not line.strip():
                continue
            try:
                r = json.loads(line)
                yield (n, r, None) if isinstance(r, dict) else (n, None, 'dòng không phải object JSON')
            except ValueError as e:
                yield n, None, 'JSON hỏng: %s' % e


def load_items():
    items = {}
    for f in sorted(glob.glob(os.path.join(ITEMS_DIR, '*.jsonl'))):
        for n, r, e in read_jsonl(f):
            if r and r.get('id'):
                items[r['id']] = r
    return items


def filled(v):
    return isinstance(v, str) and v.strip() != ''


def check_final(v, item, n_parts, name='final'):
    """Định dạng của final / first_final theo format của bài -> (lỗi[], cảnh báo[])."""
    fmt = item.get('format')
    if fmt == 'TN':
        if v not in ('A', 'B', 'C', 'D'):
            return ['%s TN phải là A–D, đang %r' % (name, v)], []
    elif fmt == 'DS':
        if not (isinstance(v, str) and re.fullmatch('[ĐS]{%d}' % n_parts, v)):
            return ['%s đúng/sai phải là %d ký tự Đ/S, đang %r' % (name, n_parts, v)], []
    elif fmt == 'TLN':
        if not (isinstance(v, str) and NUM.match(v)):
            src = item.get('answer')
            msg = '%s trả lời ngắn phải là số, dấu phẩy thập phân, đang %r' % (name, v)
            # đề có đáp án nguồn là biểu thức/phương trình thì không ép thành số
            if isinstance(src, str) and NUM.match(src.strip()) or not filled(v) or norm_tln(v) is None \
                    or re.fullmatch(r'-?\d+\.\d+', v):
                return [msg], []
            return [], [msg]
    elif not (filled(v) or (isinstance(v, dict) and v)):
        return ['%s tự luận phải là chuỗi hoặc object không rỗng' % name], []
    return [], []


def check_row(r, item, folder):
    """-> (lỗi[], cảnh báo[])."""
    E, W = [], []
    for k in ('id', 'origin', 'by', 'date', 'parts', 'final', 'check', 'confidence', 'flag'):
        if k not in r:
            E.append('thiếu trường %s' % k)
    fmt = item.get('format')
    origin, flag, final = r.get('origin'), r.get('flag'), r.get('final')
    if origin != folder:
        E.append('origin=%r không khớp thư mục %s/' % (origin, folder))
    by = r.get('by')
    if folder == 'ai' and not filled(by):
        E.append('by phải là chuỗi mã model')
    if folder == 'source' and not (isinstance(by, dict) and filled(by.get('file'))
                                   and type(by.get('page')) is int and by['page'] >= 1):
        E.append('by phải là {"file": chuỗi, "page": số nguyên ≥ 1}')
    if not (isinstance(r.get('date'), str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}', r['date'])):
        E.append('date phải dạng YYYY-MM-DD')
    conf = r.get('confidence')
    if type(conf) not in (int, float) or not 0 <= conf <= 1:
        E.append('confidence phải là số 0–1')
    elif conf < 0.7 and not flag:
        E.append('confidence %s < 0,7 mà không có flag' % conf)
    if flag is not None and not (isinstance(flag, str) and flag in FLAGS):
        E.append('flag %r ngoài danh sách README' % (flag,))
    chk = r.get('check')
    methods = ('copy',) if folder == 'source' else ('sympy', 'numeric', 'logic', 'none')
    if not isinstance(chk, dict) or chk.get('method') not in methods:
        E.append('check.method phải thuộc %s' % '/'.join(methods))
    if str(flag) in ('khong-giai-duoc', 'nghi-dap-an-nguon-sai') and not (
            filled(r.get('note')) or (isinstance(chk, dict) and filled(chk.get('note')))):
        E.append('flag %s phải kèm note' % flag)

    want = [p.get('id') for p in item.get('parts') or []] or ['']
    parts = r.get('parts')
    if not isinstance(parts, list) or not parts or not all(isinstance(p, dict) for p in parts):
        E.append('parts phải là danh sách object không rỗng')
        parts = []
    else:
        got = [p.get('part') for p in parts]
        if got != want:
            E.append('parts[].part = %s, items cần %s' % (got, want))
    values, unsolved = [], 0
    for p in parts:
        tag = 'ý %r' % p.get('part')
        steps = p.get('steps')
        res = p.get('result')
        if flag == PARTIAL_FLAG and steps == [] and isinstance(res, dict) and 'value' in res and res['value'] is None:
            unsolved += 1          # ý nguồn không giải
            values.append(None)
            continue
        if not isinstance(steps, list) or not steps or not all(isinstance(s, dict) for s in steps):
            E.append('%s: steps rỗng hoặc sai kiểu' % tag)
        else:
            sids = [s.get('sid') for s in steps]
            if sids != ['s%d' % i for i in range(1, len(steps) + 1)]:
                E.append('%s: sid không liên tục s1, s2…: %s' % (tag, sids))
            for s in steps:
                if s.get('origin') not in ('source', 'ai'):
                    E.append('%s %s: origin bước phải là source/ai' % (tag, s.get('sid')))
                elif folder == 'ai' and s['origin'] == 'source':
                    W.append('%s %s: bài AI nhưng bước ghi origin=source' % (tag, s.get('sid')))
                if not filled(s.get('text')):
                    E.append('%s %s: text rỗng' % (tag, s.get('sid')))
        if not isinstance(res, dict):
            E.append('%s: thiếu result' % tag)
            values.append(None)
            continue
        v = res.get('value')
        values.append(v)
        if res.get('origin') not in ('source', 'ai'):
            E.append('%s: result.origin phải là source/ai' % tag)
        if not filled(res.get('text')):
            E.append('%s: result.text rỗng' % tag)
        if v in (None, '') and str(flag) in NO_FINAL_FLAGS:
            continue
        if fmt == 'TN' and v not in ('A', 'B', 'C', 'D'):
            E.append('%s: result.value TN phải là A–D, đang %r' % (tag, v))
        elif fmt == 'DS' and v not in ('Đ', 'S'):
            E.append('%s: result.value đúng/sai phải là Đ hoặc S, đang %r' % (tag, v))
        elif not filled(v):
            E.append('%s: result.value rỗng hoặc không phải chuỗi' % tag)

    if unsolved and unsolved == len(parts):
        E.append('cờ %s nhưng mọi ý đều rỗng, cần ít nhất một ý có bước' % PARTIAL_FLAG)
    first = r.get('first_final')
    if first is not None:
        fe, fw = check_final(first, item, len(want), 'first_final')
        E += fe
        W += fw
        if first == final:
            E.append('first_final trùng final (chỉ ghi khi đã đổi đáp án)')

    # còn ý chưa giải thì không ghép được final
    if final in (None, '') and (str(flag) in NO_FINAL_FLAGS or unsolved):
        return E, W
    fe, fw = check_final(final, item, len(want))
    E += fe
    W += fw
    if fmt == 'TN' and not fe and values and values != [final]:
        E.append('final khác result.value')
    elif fmt == 'DS' and not fe and values and values != list(final):
        E.append('final không khớp result.value từng ý')
    elif fmt == 'TLN' and values and filled(final) and values != [final]:
        E.append('final khác result.value')
    return E, W


def run(items, soldir):
    """Kiểm toàn bộ thư mục lời giải. Không ghi gì."""
    errors, warns, rows, nosol = [], [], [], {}
    have = {'source': set(), 'ai': set()}
    for folder in ('source', 'ai'):
        seen = {}
        for path in sorted(glob.glob(os.path.join(soldir, folder, '*.jsonl'))):
            name = '%s/%s' % (folder, os.path.basename(path))
            is_nosol = name == 'source/NOSOL.jsonl'
            for n, r, err in read_jsonl(path):
                loc = '%s:%d' % (name, n)
                if err:
                    errors.append((loc, '?', err))
                    continue
                i = r.get('id')
                if not isinstance(i, str) or i not in items:
                    errors.append((loc, i, 'id không có trong items'))
                    continue
                if is_nosol:
                    if i in nosol:
                        errors.append((loc, i, 'trùng id (đã có ở %s)' % nosol[i]))
                    nosol.setdefault(i, loc)
                    if not filled(r.get('file')) or not filled(r.get('why')) or not r.get('pages_checked'):
                        errors.append((loc, i, 'NOSOL cần đủ id, file, pages_checked, why'))
                    continue
                if i in seen:
                    errors.append((loc, i, 'trùng id (đã có ở %s)' % seen[i]))
                    continue
                seen[i] = loc
                E, W = check_row(r, items[i], folder)
                errors += [(loc, i, m) for m in E]
                warns += [(loc, i, m) for m in W]
                have[folder].add(i)
                rows.append((folder, name, r))
    for i in sorted(have['source'] & set(nosol)):
        errors.append((nosol[i], i, 'vừa ghi NOSOL vừa có lời giải trong source/'))
    comp = []
    for folder, name, r in rows:
        it = items[r['id']]
        st, note = compare(it.get('format'), r.get('final'), it.get('answer'))
        first = r.get('first_final')
        st1 = st if first is None else compare(it.get('format'), first, it.get('answer'))[0]
        c = {'id': r['id'], 'origin': folder, 'format': it.get('format'), 'final': r.get('final'),
             'answer_nguon': it.get('answer'), 'status': st, 'status_first': st1}
        if note:
            c['note'] = 'không chuẩn hoá được: ' + note
        comp.append(c)
    return {'errors': errors, 'warns': warns, 'comp': comp, 'rows': rows, 'have': have, 'nosol': set(nosol)}


def first_match(comp):
    """(khớp ở lần giải đầu, số bài AI máy so được ở lần đầu)."""
    st = [c['status_first'] for c in comp if c['origin'] == 'ai']
    return st.count('khop'), st.count('khop') + st.count('lech')


def ai_bucket(c):
    if c['status_first'] == 'khop':
        return 0
    return {'khop': 1, 'lech': 2}.get(c['status'], 3)


def question_counter():
    """id -> số câu hỏi (ý đã gắn nhãn), dùng load() của coverage_dang.py. None nếu không nạp được."""
    p = os.path.join(HERE, '..', '..', '..', 'work', 'lego', 'tools', 'coverage_dang.py')
    try:
        sys.dont_write_bytecode = True
        spec = importlib.util.spec_from_file_location('coverage_dang', p)
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
        _, tags = m.load()
        return {i: len(t['parts']) for i, t in tags.items()}
    except Exception as e:
        print('CẢNH BÁO: không dùng được coverage_dang.py (%s), chỉ ghi số bài' % e)
        return None


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)]
    return out + ['| ' + ' | '.join(str(x) for x in r) + ' |' for r in rows]


def report(items, res, q):
    have, comp = res['have'], res['comp']
    L = ['# Báo cáo lời giải từng bước',
         'Phiên bản: v1.02 · %s (giờ chạy) · sinh tự động bởi check_solutions.py (ghi đè mỗi lần chạy)'
         % datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), '',
         'Lỗi định dạng: %d · cảnh báo: %d · dòng đã so: %d · NOSOL: %d'
         % (len(res['errors']), len(res['warns']), len(comp), len(res['nosol'])), '',
         '## Độ phủ toàn kho (mỗi bài đúng một nhóm, ưu tiên từ trên xuống)', '']
    groups = [('Có bước từ nguồn (source/)', lambda i: i in have['source']),
              ('Có bước AI (ai/)', lambda i: i in have['ai']),
              ('Chỉ có chuỗi `solution` cũ, chưa tách bước', lambda i: bool(items[i].get('solution'))),
              ('Chưa có gì', lambda i: True)]
    n, nq = C.Counter(), C.Counter()
    for i in items:
        g = next(name for name, f in groups if f(i))
        n[g] += 1
        nq[g] += (q or {}).get(i, 0)
    rows = [(g, n[g], nq[g] if q else '—') for g, _ in groups]
    rows.append(('**Tổng**', len(items), sum(nq.values()) if q else '—'))
    wait = [i for i in res['nosol'] if i not in have['ai']]
    rows.append(('Trong đó (đã đếm ở trên): NOSOL (nguồn không có lời giải, chờ AI)', len(wait),
                 sum(q.get(i, 0) for i in wait) if q else '—'))
    L += table(['Nhóm', 'Số bài', 'Số câu hỏi (ý đã gắn nhãn)'], rows)
    L += ['', 'Bài có cả source/ lẫn ai/: %d (tính vào nhóm source/).' % len(have['source'] & have['ai']),
          '', '## AI: khớp đáp án nguồn theo đợt', '',
          'Khớp lần đầu (tỉ lệ chính thức): %d/%d bài máy so được. Mỗi bài đúng một cột; "khớp lần đầu" tính theo '
          '`first_final` nếu có, không thì `final`.' % first_match(comp), '']
    batch = C.defaultdict(lambda: [0, 0, 0, 0])
    for (folder, name, r), c in zip(res['rows'], comp):
        if folder == 'ai':
            batch[name][ai_bucket(c)] += 1
    rows = [[k] + v + [sum(v)] for k, v in sorted(batch.items())]
    total = [sum(v[j] for v in batch.values()) for j in range(4)]
    rows.append(['**Tổng**'] + total + [sum(total)])
    L += table(['Tệp', 'Khớp lần đầu', 'Khớp sau giải lại', 'Lệch', 'Không so máy', 'Tổng'], rows)
    changed = ['- %s (%s) · lần đầu: %s · sau giải lại: %s' % (r['id'], name, c['status_first'], c['status'])
               for (_, name, r), c in zip(res['rows'], comp) if r.get('first_final') is not None]
    L += ['', '## Bài có first_final, cần người soát (%d)' % len(changed), ''] + (changed or ['(không có)'])
    flags = C.defaultdict(list)
    for _, name, r in res['rows']:
        if r.get('flag') is not None:
            flags[str(r['flag'])].append(r['id'])
    L += ['', '## Bài theo cờ', '']
    L += ['- `%s` (%d): %s' % (f, len(ids), ', '.join(ids)) for f, ids in sorted(flags.items())] or ['(không có)']
    L += ['', '## So với đáp án nguồn (lô × dạng)', '']
    t = C.defaultdict(C.Counter)
    for c in comp:
        t[(items[c['id']].get('lot'), c['format'], c['origin'])][c['status']] += 1
    rows = [[str(k[0]), str(k[1]), k[2]] + [v[s] for s in STATUSES] + [sum(v.values())] for k, v in sorted(t.items(), key=str)]
    tot = C.Counter(c['status'] for c in comp)
    rows.append(['**Tổng**', '', ''] + [tot[s] for s in STATUSES] + [len(comp)])
    L += table(['Lô', 'Dạng', 'origin', 'Khớp', 'Lệch', 'Không có đáp án', 'TL không so', 'Không chuẩn hoá', 'Tổng'], rows)
    for title, st in (('Danh sách lệch', 'lech'), ('Không chuẩn hoá được', 'khong-chuan-hoa-duoc')):
        ids = ['- %s (%s, %s)' % (c['id'], c['origin'], c['format']) for c in comp if c['status'] == st]
        L += ['', '## %s (%d)' % (title, len(ids)), ''] + (ids or ['(không có)'])
    L += ['', '## Lỗi định dạng (%d)' % len(res['errors']), '']
    L += ['- `%s` · %s · %s' % e for e in res['errors'][:200]] or ['(không có)']
    return '\n'.join(L) + '\n'


def write_atomic(path, text):
    tmp = '%s.%d.tmp' % (path, os.getpid())
    with open(tmp, 'w', encoding='utf-8') as fh:
        fh.write(text)
    os.replace(tmp, path)


def verdicts(items, path):
    word = {'khop': 'KHỚP', 'lech': 'LỆCH', 'khong-co-dap-an-nguon': 'KHÔNG CÓ ĐÁP ÁN'}
    out = []
    for n, r, err in read_jsonl(path):
        i = (r or {}).get('id')
        if err or not isinstance(i, str) or i not in items:
            print('dòng %d: JSON hỏng hoặc id không có trong items' % n, file=sys.stderr)
            out.append('%s · KHÔNG SO MÁY' % (i or 'dòng %d' % n))
            continue
        st, _ = compare(items[i].get('format'), r.get('final'), items[i].get('answer'))
        out.append('%s · %s' % (i, word.get(st, 'KHÔNG SO MÁY')))
    return out


def scan_items(items):
    total, bad = C.Counter(), C.defaultdict(list)
    for i, it in items.items():
        a, fmt = it.get('answer'), it.get('format')
        if fmt == 'TL' or a in (None, ''):
            continue
        total[fmt] += 1
        if {'TN': norm_tn, 'DS': norm_ds, 'TLN': norm_tln}[fmt](a) is None:
            bad[fmt].append(i)
    for fmt in ('TN', 'DS', 'TLN'):
        print('%s: không chuẩn hoá được %d/%d (%.1f %%) %s'
              % (fmt, len(bad[fmt]), total[fmt], 100 * len(bad[fmt]) / max(total[fmt], 1), ' '.join(bad[fmt][:15])))
    b, t = sum(map(len, bad.values())), sum(total.values())
    print('Tổng TN+DS+TLN: %d/%d (%.1f %%)' % (b, t, 100 * b / max(t, 1)))


# ---------- selftest ----------
def selftest():
    results = []

    def t(name, got, want):
        results.append(got == want)
        if got != want:
            print('FAIL %s: được %r, cần %r' % (name, got, want))

    c = lambda fmt, f, a: compare(fmt, f, a)[0]
    t('TN khớp', c('TN', 'B', 'B'), 'khop')
    t('TN lệch', c('TN', 'C', 'B'), 'lech')
    for i, a in enumerate(['a) Đúng b) Sai c) Sai d) Đúng', 'a) Đ, b) S, c) S, d) Đ', 'a) Đúng; b) Sai; c) Sai; d) Đúng',
                           'ĐSSĐ', {'a': 'Đúng', 'b': 'Sai', 'c': 'Sai', 'd': 'Đúng'}]):
        t('DS khớp cách viết %d' % i, c('DS', 'ĐSSĐ', a), 'khop')
        t('DS lệch cách viết %d' % i, c('DS', 'ĐSSS', a), 'lech')
    partial = 'a) Đúng b) (nguồn không chấm ý này) c) Đúng d) Đúng'
    t('DS thiếu ý, so phần có', c('DS', 'ĐSĐĐ', partial), 'khop')
    t('DS thiếu ý, lệch phần có', c('DS', 'ĐĐSĐ', partial), 'lech')
    t('TLN làm tròn khớp', c('TLN', '1,75', '1,8'), 'khop')
    t('TLN làm tròn lệch', c('TLN', '1,74', '1,8'), 'lech')
    t('TLN nguồn chính xác hơn', c('TLN', '0,8', '0,75'), 'lech')
    t('TLN âm', c('TLN', '-9', '9'), 'lech')
    t('TLN đơn vị', c('TLN', '40', '40 cm'), 'khop')
    t('TLN mét vuông', c('TLN', '12', '12 m^2'), 'khop')
    t('TLN phân số', c('TLN', '0,33', '1/3'), 'khop')
    t('TLN xấp xỉ', c('TLN', '1,73', r'$\sqrt3\approx1,73$'), 'khop')
    t('TLN xấp xỉ lệch', c('TLN', '1,70', r'$\sqrt3\approx1,73$'), 'lech')
    t('TLN theo a khớp', c('TLN', r'$\frac{\sqrt2}{2}a$', r'$\dfrac{a\sqrt2}{2}$'), 'khop')
    t('TLN theo a lệch', c('TLN', r'$a\sqrt2$', r'$\dfrac{a\sqrt2}{2}$'), 'lech')
    t('TLN theo a, final số', c('TLN', '0,71', r'$\dfrac{a\sqrt2}{2}$'), 'khong-chuan-hoa-duoc')
    t('TLN phương trình bội', c('TLN', '2x^2+2y^2+2z^2=8', r'$x^2+y^2+z^2=4$'), 'khop')
    t('TLN phương trình lệch', c('TLN', 'x^2+y^2+z^2=5', r'$x^2+y^2+z^2=4$'), 'lech')
    t('TLN điểm', c('TLN', '(-415; 40; 8)', r'$B(-415;40;8)$'), 'khop')
    t('TLN chữ', c('TLN', '1', 'Có thể sử dụng dịch vụ'), 'khong-chuan-hoa-duoc')
    t('không chạy mã lạ', norm_tln('__import__("os")'), None)
    t('TL không so', c('TL', 'x', 'y'), 'tl-khong-so-may')
    t('không có đáp án', c('TN', 'A', None), 'khong-co-dap-an-nguon')

    items = {'q1': {'id': 'q1', 'format': 'TN', 'answer': 'B'},
             'q2': {'id': 'q2', 'format': 'DS', 'answer': 'ĐSĐS', 'parts': [{'id': k} for k in 'abcd']},
             'q3': {'id': 'q3', 'format': 'TLN', 'answer': '1,8'},
             'q4': {'id': 'q4', 'format': 'TL', 'answer': None}}

    def row(i, final, origin='ai', parts=(('', 'B'),), **kw):
        r = {'id': i, 'origin': origin, 'by': 'm', 'date': '2026-12-28', 'final': final, 'check': {'method': 'logic'},
             'confidence': 0.9, 'flag': None,
             'parts': [{'part': p, 'steps': [{'sid': 's1', 'origin': 'ai', 'text': 'x'}],
                        'result': {'origin': 'ai', 'value': v, 'text': 'x'}} for p, v in parts]}
        r.update(kw)
        return r

    errs = lambda r, folder='ai': check_row(r, items[r['id']], folder)[0]
    t('TN hợp lệ', errs(row('q1', 'B')), [])
    t('DS hợp lệ', errs(row('q2', 'ĐSĐS', parts=list(zip('abcd', 'ĐSĐS')))), [])
    t('TLN hợp lệ', errs(row('q3', '1,8', parts=[('', '1,8')])), [])
    t('TL hợp lệ', errs(row('q4', 'chứng minh', parts=[('', 'chứng minh')])), [])
    bad = row('q1', 'B')
    bad['parts'][0]['steps'].append({'sid': 's3', 'origin': 'ai', 'text': 'y'})
    t('sid nhảy cóc', any('sid' in e for e in errs(bad)), True)
    t('origin sai thư mục', any('thư mục' in e for e in errs(row('q1', 'B', origin='source'))), True)
    t('final sai dạng', any('A–D' in e for e in errs(row('q1', 'E', parts=[('', 'E')]))), True)
    t('TLN dấu chấm', bool(errs(row('q3', '1.8', parts=[('', '1.8')]))), True)
    t('DS thiếu ý', bool(errs(row('q2', 'ĐSĐ', parts=list(zip('abc', 'ĐSĐ'))))), True)
    t('final khác result', bool(errs(row('q1', 'A'))), True)
    t('confidence thấp không flag', bool(errs(row('q1', 'B', confidence=0.5))), True)
    t('flag lạ', bool(errs(row('q1', 'B', flag=['x']))), True)

    def partial(solved, flag=PARTIAL_FLAG, final=None):
        r = row('q2', final, parts=list(zip('abcd', 'ĐSĐS')), flag=flag)
        for p in r['parts'][solved:]:
            p.update(steps=[], result={'value': None})
        return r
    t('ý rỗng có cờ: đạt', errs(partial(2)), [])
    t('ý rỗng không cờ: lỗi', any('steps rỗng' in e for e in errs(partial(2, flag=None))), True)
    t('mọi ý rỗng: lỗi', any('mọi ý' in e for e in errs(partial(0))), True)
    bad = partial(2)
    bad['parts'][3]['result']['value'] = 'S'
    t('ý không bước mà có value: lỗi', any('steps rỗng' in e for e in errs(bad)), True)
    t('ý rỗng mà final đủ 4: lỗi', bool(errs(partial(2, final='ĐSĐS'))), True)
    t('first_final hợp lệ', errs(row('q1', 'B', first_final='C')), [])
    t('first_final trùng final: lỗi', any('trùng final' in e for e in errs(row('q1', 'B', first_final='B'))), True)
    t('first_final sai định dạng: lỗi', any(e.startswith('first_final TN') for e in errs(row('q1', 'B', first_final='E'))), True)
    t('first_final đúng/sai thiếu ký tự: lỗi', any(e.startswith('first_final đúng/sai') for e in errs(
        row('q2', 'ĐSĐS', parts=list(zip('abcd', 'ĐSĐS')), first_final='ĐSĐ'))), True)

    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, 'ai'))
        with open(os.path.join(d, 'ai', 'f.jsonl'), 'w', encoding='utf-8') as fh:
            for r in (row('q1', 'B', first_final='C'), row('q3', '1,8', parts=[('', '1,8')]),
                      row('q2', 'ĐSĐĐ', parts=list(zip('abcd', 'ĐSĐĐ')), first_final='ĐSĐS'),
                      row('q4', 'x', parts=[('', 'x')])):
                fh.write(json.dumps(r, ensure_ascii=False) + '\n')
        res = run(items, d)
        t('status_first', [(c['id'], c['status_first'], c['status']) for c in res['comp']],
          [('q1', 'lech', 'khop'), ('q3', 'khop', 'khop'), ('q2', 'khop', 'lech'),
           ('q4', 'tl-khong-so-may', 'tl-khong-so-may')])
        t('khop-lan-dau', first_match(res['comp']), (2, 3))
        t('cột bảng AI', [ai_bucket(c) for c in res['comp']], [1, 0, 0, 3])
        t('báo cáo có first_final', '## Bài có first_final, cần người soát (2)' in report(items, res, None), True)

    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, 'ai'))
        p = os.path.join(d, 'ai', 'b.jsonl')
        with open(p, 'w', encoding='utf-8') as fh:
            for r in (row('q1', 'C', parts=[('', 'C')]), row('q1', 'C', parts=[('', 'C')])):
                fh.write(json.dumps(r, ensure_ascii=False) + '\n')
            fh.write(json.dumps({'id': 'la'}) + '\n{hỏng\n[1]\n')
        res = run(items, d)
        msgs = ' | '.join(e[2] for e in res['errors'])
        for key in ('trùng id', 'id không có', 'JSON hỏng', 'không phải object'):
            t('lỗi ' + key, key in msgs, True)
        with contextlib.redirect_stderr(io.StringIO()):
            v = verdicts({'q1': items['q1']}, p)[0]
        t('verdict lệch, không lộ đáp án', v, 'q1 · LỆCH')
    for junk in (None, 0, [], [1], {}, {'x': [1]}, 'z'):     # giá trị rác không được làm vỡ lệnh
        for i in items:
            r = row(i, junk, parts=[(junk, junk)], flag=junk, by=junk, check=junk, confidence=junk, date=junk)
            check_row(r, items[i], 'source')
            compare(items[i]['format'], junk, items[i]['answer'])
            r['parts'][0].update(steps=junk, result=junk)
            check_row(r, items[i], 'ai')
    t('giá trị rác không crash', True, True)
    print('selftest: %d/%d đạt' % (sum(results), len(results)))
    return 0 if all(results) else 1


def main(argv):
    if argv == ['--selftest']:
        return selftest()
    items = load_items()
    if len(argv) == 2 and argv[0] == '--verdict-only':
        if not os.path.isfile(argv[1]):
            print('không thấy tệp: %s' % argv[1], file=sys.stderr)
            return 2
        print('\n'.join(verdicts(items, argv[1])))
        return 0
    if argv == ['--items']:
        scan_items(items)
        return 0
    if argv:
        print(__doc__)
        return 2
    res = run(items, HERE)
    write_atomic(os.path.join(HERE, 'COMPARE.jsonl'),
                 ''.join(json.dumps(c, ensure_ascii=False) + '\n' for c in res['comp']))
    write_atomic(os.path.join(HERE, 'REPORT.md'), report(items, res, question_counter()))
    for e in res['warns']:
        print('CẢNH BÁO %s · %s · %s' % e)
    for e in res['errors']:
        print('%s · %s · %s' % e)
    tot = C.Counter(c['status'] for c in res['comp'])
    print('dòng %d · lỗi %d · cảnh báo %d · %s · khop-lan-dau %d/%d'
          % ((len(res['comp']), len(res['errors']), len(res['warns']),
              ' · '.join('%s %d' % (s, tot[s]) for s in STATUSES)) + first_match(res['comp'])))
    return 1 if res['errors'] else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
