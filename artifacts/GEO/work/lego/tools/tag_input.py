#!/usr/bin/env python3
"""Gắn nhãn category bằng keyword (taxonomy.json) cho kho input.
Phiên bản: v1.00 · 2026-12-25 · (BA) Kane
Chạy: python3 tag_input.py [--debug ID]  -> materials/input/tags/<lô>.jsonl
Lịch sử: v1.00 · 2026-12-25 · bản đầu · Kane
"""
import json, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
GEO = HERE.parents[2]
ITEMS = GEO / 'materials/input/items'
TAGS = GEO / 'materials/input/tags'
LOTS = ['official', 'thithu', 'lop11', 'lop11c7', 'oxyz']
TAX = json.loads((HERE.parent / 'taxonomy.json').read_text())
FAC = {f['id']: f for f in TAX['facets']}
PAT = {n[0]: [re.compile(p) for p in n[2]] for f in TAX['facets'] for n in f['nodes'] if len(n) > 2}

# ---------- chuẩn hoá chữ ----------
SUBS = [(unicodedata.normalize('NFC', a), b) for a, b in [
    (r'\\(left|right|displaystyle)(?![a-z])', ''), (r'\\[,;!:]|\\q?quad|~', ' '), (r'\$', ''),
    (r'\\(mathrm|text|mathbf|mathit)\s*\{([^{}]*)\}', r'\2'),
    (r'\\perp|\\bot', '⊥'), (r'\\parallel|//|\\\|', '∥'),
    (r'\^\s*\{?\s*\\circ\s*\}?|(?<=\d)\^\{?0\}?', '°'), (r'\\[dt]frac', r'\\frac'),
    (r'\\widehat\s*\{([^{}]*)\}', r'góc \1'),
    (r'\\(?:overrightarrow|vec)\s*\{([^{}]*)\}', r'vec(\1)'), (r'\\vec\s*([a-z])', r'vec(\1)'),
    (r'\\alpha', 'α'), (r'\\beta', 'β'), (r'\\(var)?phi', 'φ'), (r'\\in(?![a-z])', '∈'), (r'\\cap', '∩'),
    (r'\\(triangle|delta(?= *[a-z]{3}))', 'tam giác '), (r'\^\s*\{?\\prime\}?|’|′', "'"),
    (r"(?<![\\a-z])([a-d]{1})_\{?1\}?(?![0-9])", r"\1'"),
    (r'toạ', 'tọa'), (r'véctơ|véc tơ|vec-tơ|véc-tơ', 'vectơ'), (r'côsin', 'cosin'),
    (r'\bmp ?(?=\()', 'mặt phẳng '), (r'\bmp\b', 'mặt phẳng'), (r'\bs ?\. ?(?=[abcd]{3})', 's.'),
    (r'\s+', ' '),
]]

def norm(s):
    s = unicodedata.normalize('NFC', s or '').lower()
    for a, b in SUBS:
        s = re.sub(a, b, s)
    return s.strip()

# ---------- given / ask ----------
def sentences(stem):
    out = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-ZĐÂÔƠƯÁÀẢ(])|\n+', stem.strip()) if s.strip()]
    merged = []
    for s in out:  # câu dặn làm tròn / đơn vị nhập vào câu trước
        if merged and re.match(r'\(?\s*(kết quả|làm tròn|đơn vị|viết kết quả|\(làm)', s, re.I):
            merged[-1] += ' ' + s
        else:
            merged.append(s)
    return merged or ['']

def split_scopes(stem):
    ss = sentences(stem)
    last, head = ss[-1], ss[:-1]
    m = list(re.finditer(r'(?<=[,;:] )(tính|hỏi)\b|\b(Tính|Hỏi|Khi đó|Chứng minh)\b', last))
    if m and m[-1].start() > 0:
        head = head + [last[:m[-1].start()]]
        last = last[m[-1].start():]
    return ' '.join(head), last, ss

# ---------- khớp mẫu ----------
def first(node, text):
    """vị trí khớp sớm nhất của node trong text, None nếu không khớp"""
    pos = [m.start() for p in PAT.get(node, []) for m in [p.search(text)] if m]
    return min(pos) if pos else None

def hits(facet, text):
    return {n[0]: p for n in FAC[facet]['nodes'] for p in [first(n[0], text)] if p is not None}

def pick_m(text, topic):
    if topic == 'oxyz':
        return 'M.OXYZ'
    for n in ['M.OXYZ', 'M.KHOI', 'M.TRON-XOAY', 'M.LY-THUYET']:
        if first(n, text) is not None:
            return n
    return None

H_FAM = {'CHOP': 'CHOP', 'CHOP-CUT': 'CHOP', 'TUDIEN': 'TUDIEN', 'LT': 'LT', 'HOP': 'HOP',
         'TRU': 'TRU', 'NON': 'NON', 'CAU': 'CAU'}
def pick_h(text):
    h = hits('H', text)
    if not h:
        return None
    round_ = ('H.TRU', 'H.NON', 'H.CAU')
    solid = {k: v for k, v in h.items() if k not in round_} or h  # đa diện thắng khối tròn xoay
    lead = min(solid, key=lambda k: (solid[k], -k.count('.')))
    fam = H_FAM[lead.split('.')[1]]
    cand = [k for k in solid if H_FAM[k.split('.')[1]] == fam]
    order = [n[0] for n in FAC['H']['nodes']]
    return max(cand, key=lambda k: (k.count('.'), k == 'H.CHOP-CUT', k in ('H.HOP.CN', 'H.HOP.LP'), -solid[k], -order.index(k)))

def base_kind(h):
    if h in ('H.CHOP.TG', 'H.TUDIEN', 'H.LT.TG'):
        return 'TG'
    if h in ('H.CHOP.TUG', 'H.LT.TUG') or (h or '').startswith('H.HOP'):
        return 'TUG'
    if h in ('H.CHOP.NG', 'H.LT.NG'):
        return 'NG'
    return None

D_ORDER = ['D.TG.VUONG-CAN', 'D.TG.DEU', 'D.TG.VUONG', 'D.TG.CAN', 'D.TUG.THANG-VUONG', 'D.TUG.VUONG',
           'D.TUG.CN', 'D.TUG.THOI', 'D.TUG.BH', 'D.TUG.THANG', 'D.TUG.THUONG', 'D.NG', 'D.TG.THUONG']
D_DEFAULT = {'H.CHOP.TG': 'D.TG.THUONG', 'H.TUDIEN': 'D.TG.THUONG', 'H.LT.TG': 'D.TG.THUONG',
             'H.CHOP.TUG': 'D.TUG.THUONG', 'H.HOP.LP': 'D.TUG.VUONG', 'H.HOP.CN': 'D.TUG.CN',
             'H.HOP': 'D.TUG.BH', 'H.LT.TUG': 'D.TUG.THUONG', 'H.CHOP.NG': 'D.NG', 'H.LT.NG': 'D.NG'}
def pick_d(h, text):
    kind = base_kind(h)
    for n in D_ORDER:
        if kind and n.split('.')[1] != kind:
            continue
        if first(n, text) is not None:
            return n
    return None

Q_CHOP = ['Q.DEU', 'Q.TD-VUONG', 'Q.CHAN.DINH', 'Q.CHAN.CANH', 'Q.CHAN.TRONG', 'Q.CB-BANG']
Q_PRISM = ['Q.XIEN.HC', 'Q.DUNG']
Q_CHOP_LAST = ['Q.KHAC']
def pick_q(h, text):
    if h in ('H.HOP.LP', 'H.HOP.CN') or (h and h.startswith(('H.LT', 'H.HOP')) and re.search(r'đứng|lăng trụ (tam giác |tứ giác |lục giác )?đều', text)):
        order = ['Q.DUNG']
    elif h and h.startswith(('H.LT', 'H.HOP')):
        order = Q_PRISM
    elif h:
        order = Q_CHOP + Q_CHOP_LAST
    else:
        order = Q_CHOP + Q_PRISM
    for n in order:
        if first(n, text) is not None:
            return n
    return None

C_GROUPS = ['C.MC', 'C.TT', 'C.KC', 'C.GOC', 'C.DT', 'C.VG', 'C.SS', 'C.GT', 'C.DAI', 'C.VEC', 'C.VT']
def pick_c(text):
    h = hits('C', text)
    if not h:
        return None
    for g in C_GROUPS:
        fam = [k for k in h if k == g or k.startswith(g + '.')]
        if fam:
            kids = [k for k in fam if k != g]
            return min(kids, key=lambda k: h[k]) if kids else g
    return None

A_ORDER = ['A.CUC-TRI', 'A.CM', 'A.DUNG', 'A.MENH-DE', 'A.TINH']
def pick_a(text):
    for n in A_ORDER:
        if first(n, text) is not None:
            return n
    return None

O_TIERS = [['O.CUC-TRI'], ['O.MP.PT', 'O.DT.PT', 'O.MC.PT'], ['O.KC'], ['O.GOC'], ['O.HC-DX'], ['O.VTTD'],
           ['O.MP.VTPT', 'O.DT.VTCP', 'O.MC.DOC'], ['O.VEC.TCH', 'O.VEC.TVH', 'O.VEC.TOADO'],
           ['O.MC', 'O.MP', 'O.DT'], ['O.VEC']]
def pick_o(text):
    h = hits('O', text)
    for tier in O_TIERS:
        c = [k for k in tier if k in h]
        if c:
            return min(c, key=lambda k: h[k])
    return None

# ---------- tên điểm ----------
V = r"[a-z]'?"
def names_of(text, h):
    m = re.search(r"\b([a-z])\.([a-h]{3,6})\b(?!')", text)
    if m and m[1] not in m[2]:
        return {'apex': m[1], 'base': m[2]}
    m = re.search(r"\b([a-h]{3,6})\.((?:[a-h]'){3,6})", text)
    if m:
        return {'base': m[1], 'top': m[2]}
    m = re.search(r"\b([a-d]{3,4})\.([e-q]{3,4})\b", text)
    if m and len(m[1]) == len(m[2]):  # ABC.DEF, ABCD.MNPQ
        return {'base': m[1], 'top': ''.join(c + "'" for c in m[2])}
    m = re.search(r"tứ diện (đều )?([a-z]{4})\b", text)
    if m and len(set(m[2])) == 4:
        w = m[2]; a = 's' if 's' in w else w[0]
        p = re.search(r"\b([a-d])([a-d]) ?(?:⊥|vuông góc(?: với)?) ?(?:mặt phẳng )?\(([a-d]{3})\)", text)
        if p:
            a = p[1] if p[1] not in p[3] else p[2]
        return {'apex': a, 'base': w.replace(a, '')}
    return {}

def pts(s):
    return re.findall(V, s)

def classify(obj, nm):
    """obj = chuỗi đỉnh -> ('seg'|'face', loại) với loại: BEN, DAY, CHEO, CAO, MAT-BEN, MAT-DAY, MAT-CHEO, PHU, KHAC"""
    p = pts(obj)
    base, apex, top = list(nm.get('base', '')), nm.get('apex'), pts(nm.get('top', ''))
    if not base:
        return 'KHAC'
    n = len(base)
    adj = lambda a, b: n == 3 or (abs(a - b) in (1, n - 1))
    idx = lambda x: base.index(x[0])
    known = set(base) | set(top) | ({apex} if apex else set())
    if any(x not in known for x in p):
        if len(p) == 2 and apex in p:
            return 'CAO'
        return 'PHU' if len(p) >= 3 else 'KHAC'
    if apex:
        rest = [x for x in p if x != apex]
        if len(p) == 2:
            if apex in p:
                return 'BEN'
            return 'DAY' if adj(idx(p[0]), idx(p[1])) else 'CHEO'
        if apex not in p:
            return 'MAT-DAY'
        if len(rest) == 2:
            return 'MAT-BEN' if adj(idx(rest[0]), idx(rest[1])) else 'MAT-CHEO'
        return 'PHU'
    if top:
        low = [x for x in p if "'" not in x]; up = [x for x in p if "'" in x]
        if len(p) == 2:
            if not up or not low:
                return 'DAY' if adj(idx(p[0]), idx(p[1])) else 'CHEO'
            if p[0][0] == p[1][0]:
                return 'BEN'
            return 'CHEO-BEN' if adj(idx(p[0]), idx(p[1])) else 'KHAC'  # đường chéo mặt bên
        if not up or not low:
            return 'MAT-DAY'
        if len(p) == 4 and {x[0] for x in low} == {x[0] for x in up} and len(low) == 2:
            return 'MAT-BEN' if adj(idx(low[0]), idx(low[1])) else 'MAT-CHEO'
        return 'PHU'
    return 'KHAC'

S_MAP = {'BEN': 'S.CANH-BEN', 'DAY': 'S.CANH-DAY', 'CHEO': 'S.CHEO-DAY', 'CAO': 'S.DUONG-CAO',
         'MAT-BEN': 'S.MAT-BEN', 'MAT-CHEO': 'S.MAT-BEN', 'MAT-DAY': 'S.MAT-DAY', 'PHU': 'S.KHAC', 'CHEO-BEN': 'S.KHAC', 'KHAC': 'S.KHAC'}

OBJ = r"\(?((?:[a-z]'?){2,4})\)?(?![a-zà-ỹ0-9])"
FILL = r"(?: |của |các |lần lượt |cạnh |đoạn thẳng |đoạn |đường thẳng |tam giác |mặt phẳng |mặt bên |mặt |hai |ba |bên |đáy (?=\(?[a-z]{2}))*"
SEP = r"(?: ?[,;] ?| và | , và )"
LIST = FILL + r"(" + OBJ.replace('(', '(?:', 0) + r"(?:" + SEP + FILL + OBJ + r")*)"
def obj_list(tail):
    tail = re.sub(r"^ ?[a-z]'? (?=của )", ' ', tail)  # "trọng tâm g của tam giác sac"
    m = re.match(LIST, tail)
    return re.findall(r"(?<![a-zà-ỹ])\(?((?:[a-z]'?){2,4})\)?(?![a-zà-ỹ0-9'])", re.sub(FILL.rstrip('*') + '+', ' ', m[1])) if m else []

STOP = {'và', 'là', 'sao', 'cho', 'các', 'của', 'sa o'}
def extract_e(text, nm):
    out, seen = [], []
    def add(code, obj):
        s = S_MAP[classify(obj, nm)] if obj else 'S.KHAC'
        if (code, obj) not in seen or not obj:
            seen.append((code, obj)); out.append([code, s])
    face_or_base = lambda obj: obj
    for code in ['E.TRUNG-DIEM', 'E.TRONG-TAM', 'E.TRUC-TAM']:
        for p in PAT[code]:
            for m in p.finditer(text):
                objs = obj_list(text[m.end():])
                for o in objs or ['']:
                    add(code, o)
    for p in PAT['E.TAM']:
        if p.search(text):
            out.append(['E.TAM', 'S.MAT-DAY']); break  # node TAM = tâm đáy / tâm mặt
    for m in re.finditer(r"(?:hình chiếu (?:vuông góc )?của (?:điểm )?[a-rt-z]'? (?:trên|lên|xuống)|(?:kẻ|dựng) [a-z]{2} ?(?:⊥|vuông góc(?: với)?))", text):
        o = obj_list(text[m.end():]); add('E.HINH-CHIEU', o[0] if o else '')
    for m in re.finditer(r"([a-z]'?)([a-z]'?) ?= ?(?:\d|\\frac\{\d\}\{\d\}) ?\.? ?([a-z]'?)([a-z]'?)\b", text):
        a, b = m[1] + m[2], m[3] + m[4]
        common = set(pts(a)) & set(pts(b))
        if common:
            ends = [x for x in pts(a) + pts(b) if x not in common]
            add('E.TI-SO', ''.join(ends[:2]) if len(ends) >= 2 else '')
    for m in re.finditer(r"(?:thuộc|trên) (?:các )?(?:cạnh|đoạn thẳng|đoạn|miền trong|mặt)(?: bên| đáy)?", text):
        for o in obj_list(text[m.end():]) or ['']:
            if ('E.TI-SO', o) not in seen:
                add('E.DIEM-THUOC', o)
    for code in ['E.DOI-XUNG', 'E.GIAO', 'E.MP-PHU']:
        if any(p.search(text) for p in PAT[code]):
            add(code, '')
    return out

def extract_p(q, nm):
    found = []
    for m in re.finditer(r"mặt đáy|mặt bên|cạnh bên|cạnh đáy|đáy(?! (là|lớn|nhỏ|bằng))|\(((?:[a-z]'?){3,6})\)", q):
        w = m[0]
        if w.startswith('('):
            k = classify(m[2], nm)
            if not nm.get('base'):
                if re.fullmatch('abcd?', m[2]):
                    k = 'MAT-DAY'
                else:
                    continue
            code = {'MAT-DAY': 'P.DAY', 'MAT-BEN': 'P.MAT-BEN', 'MAT-CHEO': 'P.MAT-CHEO', 'PHU': 'P.MAT-PHU'}.get(k, 'P.KHAC')
        else:
            code = 'P.MAT-BEN' if 'bên' in w else 'P.DAY'
        found.append((m.start(), code))
    if nm.get('base'):
        rest = re.sub(r"\((?:[a-z]'?){3,6}\)|\b(?:[a-z]\.)?[a-h]{3,4}\.(?:[a-h]'){3,4}|\b[a-z]\.[a-h]{3,6}", lambda m: ' ' * len(m[0]), q)
        letters = set(nm['base']) | {nm.get('apex')} | set('hkmnpqoigef')
        for m in re.finditer(r"(?<![a-zà-ỹ0-9\\_])([a-z]'?)([a-z]'?)(?![a-zà-ỹ0-9'{(])", rest):
            a, b = m[1], m[2]
            if a[0] in letters and b[0] in letters and a != b:
                k = classify(a + b, nm)
                found.append((m.start(), {'BEN': 'P.MAT-BEN', 'CHEO-BEN': 'P.MAT-BEN', 'DAY': 'P.DAY', 'CHEO': 'P.DAY', 'CAO': 'P.MAT-PHU'}.get(k, 'P.MAT-PHU')))
    out = []
    for _, c in sorted(found):
        if c not in out:
            out.append(c)
    return out

# ---------- gắn 1 mục ----------
def tag(it):
    parts = it.get('parts') or []
    stem_raw = it.get('stem') or ''
    stem = norm(stem_raw)
    head, last, ss = split_scopes(stem_raw)
    if parts:
        given, asks = stem, [(p['id'], norm(p['text'])) for p in parts]
    else:
        given, asks = norm(head), [('_', norm(last))]
    every = ' '.join([stem] + [norm(p['text']) for p in parts])
    choices = norm(' ; '.join(it.get('choices') or []))
    default, unsure = [], []
    r = {'id': it['id'], 'M': pick_m(every, it.get('topic')), 'H': None, 'D': None, 'Q': None, 'K': [], 'E': [], 'X': [], 'names': {}, 'parts': []}
    if r['M'] is None:
        r['M'] = pick_m(choices, None)
        if r['M'] is None:
            unsure.append('M')
    M = r['M']
    r['X'] = [n[0] for n in FAC['X']['nodes'] if first(n[0], every) is not None]
    if it.get('has_figure') and 'X.HINH-VE' not in r['X']:
        r['X'].append('X.HINH-VE')
    khoi = M == 'M.KHOI'
    if M in ('M.KHOI', 'M.TRON-XOAY'):
        h = pick_h(given) or pick_h(stem) or pick_h(every + ' ' + choices)
        r['H'] = h
        if not h:
            unsure.append('H')
        nm = names_of(stem, h) or names_of(every, h)
        if h in ('H.CHOP', 'H.LT') and len(nm.get('base', '')) in (3, 4):
            h = r['H'] = h + ('.TG' if len(nm['base']) == 3 else '.TUG')
        r['names'] = nm
        # câu hỏi chứng minh không được dùng làm dữ kiện
        whole = stem if not re.search(r'chứng minh|chứng tỏ', norm(last)) or parts else given
        if h and h.split('.')[1] not in ('TRU', 'NON', 'CAU'):
            d = pick_d(h, given) or pick_d(h, whole)
            if not d and h in D_DEFAULT:
                d = D_DEFAULT[h]; default.append('D')
            r['D'] = d
            if not d:
                unsure.append('D')
        if khoi:
            q = pick_q(h, given) or pick_q(h, whole)
            if not q:
                perp = re.search(r'⊥|vuông góc|hình chiếu|đường cao|chiều cao', given if not parts else stem)
                if h and (h.startswith('H.LT') or h.startswith('H.HOP')) and not re.search('hình chiếu|đứng|đều', whole):
                    q = 'Q.XIEN'; default.append('Q')
                elif not perp:
                    q = 'Q.KHONG'; default.append('Q')
                else:
                    unsure.append('Q')
            r['Q'] = q
        ktext = given or stem
        r['K'] = [n[0] for n in FAC['K']['nodes'] if first(n[0], ktext) is not None] or ['K.KHONG']
        r['E'] = extract_e(every, nm)
    for pid, q in asks:
        p = {'id': pid, 'A': None, 'C': None, 'P': [], 'O': None, 'V': [], 'G': []}
        tagp = f'parts.{pid}.'
        if it.get('format') == 'DS':
            p['A'] = 'A.MENH-DE'
        else:
            p['A'] = pick_a(q) or (pick_a(norm(ss[-1])) or pick_a(stem) if parts else None)
            if not p['A'] and it.get('format') in ('TN', 'TLN'):
                p['A'] = 'A.TINH'; default.append('A')
            if not p['A']:
                unsure.append(tagp + 'A')
        # phạm vi câu hỏi, mở rộng dần khi câu cuối không đủ chữ
        ctx = [q]
        if not parts:
            ctx += [norm(' '.join(ss[-2:])), choices, stem]
        else:
            ctx += [stem]
        if M == 'M.OXYZ':
            if 'X.THUC-TE' in r['X']:
                p['O'] = 'O.TT'
            else:
                ctx = [q, choices] + ctx[1:]
                p['O'] = next((o for o in map(pick_o, ctx) if o), None)
            if not p['O']:
                unsure.append(tagp + 'O')
        else:
            used = q
            if p['A'] == 'A.MENH-DE' and not parts:
                ctx = [q, choices] + ctx[1:]
            if parts:
                ctx = [q]  # ý có chữ riêng; không mượn đại lượng của đề dẫn
                if it.get('format') != 'DS':
                    ctx += [norm(ss[-1]), stem]
            for c in ctx:
                p['C'] = pick_c(c)
                if p['C']:
                    used = c; break
            if p['C'] in ('C.GOC', 'C.KC', 'C.TT'):  # chỉ ra đại lượng cha: tìm loại con ở ngữ cảnh rộng hơn
                for c in ctx[1:] + ([] if parts else [norm(' '.join(ss[-2:]))]):
                    k = pick_c(c)
                    if k and k.startswith(p['C'] + '.'):
                        p['C'], used = k, c
                        break
            if not p['C']:
                unsure.append(tagp + 'C')
            elif p['C'].startswith(('C.GOC', 'C.KC')):
                nm = r['names']
                p['P'] = next((x for x in (extract_p(c, nm) for c in [q, used] + ([norm(ss[-1]), stem] if parts else [norm(' '.join(ss[-2:])), stem])) if x), [])
                if not p['P']:
                    p['P'] = ['P.KHAC']; unsure.append(tagp + 'P')
        r['parts'].append(p)
    r['default'] = sorted(set(default))
    r['unsure'] = unsure
    r['note'] = ''
    return r

def load():
    for lot in LOTS:
        yield lot, [json.loads(l) for l in (ITEMS / f'{lot}.jsonl').read_text().splitlines() if l.strip()]

def main():
    if '--debug' in sys.argv:
        want = sys.argv[sys.argv.index('--debug') + 1:]
        for _, items in load():
            for it in items:
                if it['id'] in want:
                    print(it['stem'], it.get('parts'), '\n', json.dumps(tag(it), ensure_ascii=False))
        return
    TAGS.mkdir(parents=True, exist_ok=True)
    n = 0
    for lot, items in load():
        # JSONL: mỗi dòng 1 mục; phiên bản ghi ở _VERSION.txt để tệp vẫn parse được
        (TAGS / f'{lot}.jsonl').write_text(''.join(json.dumps(tag(i), ensure_ascii=False) + '\n' for i in items))
        n += len(items)
    (TAGS / '_VERSION.txt').write_text(f"Phiên bản: v1.00 · 2026-12-25\nSinh bởi tag_input.py + taxonomy.json {TAX['version']}\n")
    print('đã gắn', n, 'mục ->', TAGS)

if __name__ == '__main__':
    main()
