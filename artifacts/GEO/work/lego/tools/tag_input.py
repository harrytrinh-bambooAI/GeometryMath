#!/usr/bin/env python3
"""Gắn nhãn category bằng keyword (taxonomy.json) cho kho input.
Phiên bản: v1.02 · 2026-12-25 · (BA) Kane
Chạy: python3 tag_input.py [--debug ID]  -> materials/input/tags/<lô>.jsonl
Lịch sử: v1.02 · 2026-12-25 · luật taxonomy v1.04 (LY-THUYET, CUC-TRI mọi bước, K scope all, Oxyz K/E rỗng), sửa theo gold+gold2, tín hiệu · Kane
         v1.01 · 2026-12-25 · luật taxonomy v1.02 (O bỏ O.TT, X.TDH, E không chủ thể, tứ diện, P mới, A, K, D.KHONG) · Kane
         v1.00 · 2026-12-25 · bản đầu · Kane
"""
import json, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
GEO = HERE.parents[2]
ITEMS = GEO / 'materials/input/items'
TAGS = GEO / 'materials/input/tags'
LOTS = sorted(f.stem for f in ITEMS.glob('*.jsonl'))  # mọi lô có lúc chạy
TAX = json.loads((HERE.parent / 'taxonomy.json').read_text())
FAC = {f['id']: f for f in TAX['facets']}
DOT = r'(?:[^.%s]|\.(?=[a-z0-9]))'  # dấu chấm trong S.ABCD, 0.5 không kết câu
def compile_pat(p):
    return re.compile(p.replace('[^.]', DOT % '').replace('[^.;]', DOT % ';'))
PAT = {n[0]: [compile_pat(p) for p in n[2]] for f in TAX['facets'] for n in f['nodes'] if len(n) > 2}

# ---------- chuẩn hoá chữ ----------
SUBS = [(unicodedata.normalize('NFC', a), b) for a, b in [
    (r'\\(left|right|middle|bigg?[lrm]?|displaystyle)(?![a-z])', ''), (r'\\[,;!:]|\\q?quad|~', ' '), (r'\$', ''),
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
    if first('D.KHONG', text) is not None:  # công thức tổng quát
        return 'D.KHONG'
    if kind == 'TUG' and re.search(r'không (là hình thang|song song)', text):
        return 'D.TUG.THUONG'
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
    if 'Q.CHAN.CANH' in order and re.search(r"(tam giác |\()s(ac|bd)\b\)?[^.]{0,60}(nằm trong (mặt phẳng|mp) vuông góc|⊥ ?\(abcd|vuông góc (với )?(mặt )?(phẳng )?đáy)", text):
        return 'Q.CHAN.TRONG'
    for n in order:
        if first(n, text) is not None:
            return n
    return None

C_GROUPS = ['C.MC', 'C.TT', 'C.KC', 'C.GOC', 'C.DT', 'C.VG', 'C.SS', 'C.GT', 'C.DAI', 'C.VEC', 'C.VT']
def pick_c(text, cm=False):
    h = hits('C', text)
    if not h:
        return None
    if 'C.GT.HINH-GI' in h:  # "thiết diện là hình gì" -> hình gì
        h.pop('C.GT.THIET-DIEN', None)
    if not cm:  # "tìm giao tuyến / giao điểm ... song song": đại lượng là giao, song song chỉ là dữ kiện
        if any(k.startswith('C.GT.') for k in h) and any(k.startswith(('C.SS', 'C.VG')) for k in h):
            h = {k: v for k, v in h.items() if not k.startswith(('C.SS', 'C.VG'))}
    if 'C.VEC.LUC' in h:  # bài lực: "độ dài hợp lực", "lực đồng quy" vẫn là bài hợp lực / cân bằng
        h = {k: v for k, v in h.items() if not k.startswith('C.DAI') and k != 'C.GT.DONG-QUY'}
    for g in C_GROUPS:
        fam = [k for k in h if k == g or k.startswith(g + '.')]
        if fam:
            kids = [k for k in fam if k != g]
            for top in ('C.GT.HINH-CHIEU', 'C.GT.DONG-QUY', 'C.GT.HINH-GI', 'C.KC.DT-SS', 'C.KC.SS'):
                if top in kids:
                    return top
            return min(kids, key=lambda k: h[k]) if kids else g
    return None

A_ORDER = ['A.CUC-TRI', 'A.CM', 'A.DUNG', 'A.MENH-DE', 'A.TINH']
CLAUSE = r"(?:[.;] |\brồi\b|\btừ đó\b|(?:,| và) (?=(?:hãy )?(?:tính|chứng minh|tìm|xác định|dựng)\b))"
VERB = r"\b(tính(?! chất)|chứng minh|chứng tỏ|cmr|tìm|xác định|dựng|là hình gì)\b"
SHAPE_CHOICES = re.compile(r'hình (thang|bình hành|chữ nhật|thoi|vuông)|(tứ|ngũ|lục|tam) giác')
WHICH_REL = re.compile(r'(đường thẳng|mặt phẳng|mặt|hai điểm|cặp \w+) nào[^?]{0,80}(song song|vuông góc|⊥|∥|chéo|cắt)|(song song|vuông góc|⊥|∥)[^?]{0,60}(nào (sau đây|dưới đây|trong))')

def pick_a(text, fmt=None):
    cl = [c for c in re.split(CLAUSE, text) if c]
    cmd = [c for c in cl if re.search(VERB, c)]
    if len(cmd) > 1:  # ý gộp hai hành động -> yêu cầu cuối
        a = pick_a(cmd[-1], fmt)
        if a:
            return a
    menh_de = re.search('mệnh đề|khẳng định|phát biểu|kết luận', text)
    for n in A_ORDER:
        # trắc nghiệm chỉ là mệnh đề khi lựa chọn là mệnh đề
        if menh_de if (fmt == 'TN' and n == 'A.MENH-DE') else first(n, text) is not None:
            return n
    return None

O_TIERS = [['O.VEC.LUC'], ['O.CUC-TRI'], ['O.MP.PT', 'O.DT.PT', 'O.MC.PT'], ['O.KC'], ['O.GOC'], ['O.HC-DX'], ['O.VTTD'],
           ['O.MP.VTPT', 'O.DT.VTCP', 'O.MC.DOC'], ['O.VEC.TCH', 'O.VEC.TVH'], ['O.VEC.TOADO'],
           ['O.MC', 'O.MP', 'O.DT'], ['O.VEC']]
def pick_o(text):
    h = hits('O', re.sub(r'hệ (trục )?(tọa độ|toạ độ)( đề[- ]?các)?( oxyz)?', ' ', text))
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
            return 'CAO' if set(p) & set('oh') else 'PHU'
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
         'MAT-BEN': 'S.MAT-BEN', 'MAT-CHEO': 'S.MAT-BEN', 'MAT-DAY': 'S.MAT-DAY', 'PHU': 'S.KHAC', 'CHEO-BEN': 'S.MAT-BEN', 'KHAC': 'S.KHAC'}

OBJ = r"\(?((?:[a-z]'?){2,4})\)?(?![a-zà-ỹ0-9])"
FILL = r"(?: |của |các |lần lượt |cạnh |đoạn thẳng |đoạn |đường thẳng |tam giác |mặt phẳng |mặt bên |mặt |hai |ba |bên |đáy (?=\(?[a-z]{2}))*"
SEP = r"(?: ?[,;] ?| và | , và )"
LIST = FILL + r"(" + OBJ.replace('(', '(?:', 0) + r"(?:" + SEP + FILL + OBJ + r")*)"
def obj_list(tail):
    tail = re.sub(r"^ ?[a-z]'? (?=của )", ' ', tail)  # "trọng tâm g của tam giác sac"
    m = re.match(LIST, tail)
    return re.findall(r"(?<![a-zà-ỹ])\(?((?:[a-z]'?){2,4})\)?(?![a-zà-ỹ0-9'])", re.sub(FILL.rstrip('*') + '+', ' ', m[1])) if m else []

STOP = {'và', 'là', 'sao', 'cho', 'các', 'của', 'sa o'}
NO_SUBJECT = ('E.DOI-XUNG', 'E.GIAO', 'E.MP-PHU', 'E.DINH-VE-THEM')
TAM_BD = r"(?:[a-z] ?= ?ac ?∩ ?bd|(?:[a-z] là )?giao điểm (?:của )?(?:hai đường chéo )?ac (?:và|với) bd)"
def extract_e(text, nm, free=False, d=None):
    """free = tứ diện không phân cạnh bên / đáy"""
    out, seen, ratio_segs = [], [], set()
    def add(code, obj):
        s = S_MAP[classify(obj, nm)] if obj else 'S.KHAC'
        if free and obj and set(pts(obj)) <= set(nm.get('base', '')) | {nm.get('apex')}:
            s = 'S.CANH' if len(pts(obj)) == 2 else 'S.MAT'
        if code in NO_SUBJECT:
            s = None
        if (code, obj) not in seen or not obj:
            seen.append((code, obj)); out.append([code, s])
    face_or_base = lambda obj: obj
    for code in ['E.TRUNG-DIEM', 'E.TRONG-TAM', 'E.TRUC-TAM']:
        for p in PAT[code]:
            for m in p.finditer(text):
                objs = obj_list(text[m.end():])
                for o in objs or ['']:
                    add(code, o)
    if d in ('D.TUG.THANG', 'D.TUG.THANG-VUONG', 'D.TUG.THUONG'):  # giao hai đường chéo không phải tâm
        tam_text, giao_text = re.sub(TAM_BD, ' ', text), text
    else:
        tam_text, giao_text = text, re.sub(TAM_BD, ' ', text)
    for p in PAT['E.TAM']:
        if p.search(tam_text):
            out.append(['E.TAM', 'S.MAT' if free else 'S.MAT-DAY']); break  # node TAM = tâm đáy / tâm mặt
    for m in re.finditer(r"(?:hình chiếu (?:vuông góc )?của (?:điểm )?[a-rt-z]'? (?:trên|lên|xuống)|(?:kẻ|dựng) [a-z]{2} ?(?:⊥|vuông góc(?: với)?))", text):
        o = obj_list(text[m.end():])
        if re.match(r" ?\(?(abcd?|a'b'c'd?')\)?", text[m.end():].replace(' mặt phẳng', '')) and 'hình chiếu' in m[0]:
            continue  # chân đường cao của đỉnh lên mặt đáy: đã nằm trong Q
        two = re.search(r"\b([a-z]), ?([a-z]) (lần lượt )?là (các )?$", text[:m.start()])
        for x in (o[:2] if two and len(o) > 1 else o[:1] or ['']):
            add('E.HINH-CHIEU', x)
    for m in re.finditer(r"([a-z]'?)([a-z]'?) ?= ?(?:\d|\\frac ?\{?\d\}? ?\{?\d\}?) ?\.? ?([a-z]'?)([a-z]'?)\b", text):
        a, b = m[1] + m[2], m[3] + m[4]
        common = set(pts(a)) & set(pts(b))
        if common:
            ends = [x for x in pts(a) + pts(b) if x not in common]
            ratio_segs.update((a, b))
            add('E.TI-SO', ''.join(ends[:2]) if len(ends) >= 2 else '')
    for m in re.finditer(r"(?:thuộc|∈|lần lượt (?:nằm )?trên|trên (?:các )?tia|(?:thuộc|trên) (?:các )?(?:cạnh|đoạn thẳng|đoạn|miền trong|mặt)(?: bên| đáy)?)", text):
        for o in obj_list(text[m.end():]) or ([] if m[0] == '∈' else ['']):
            if ('E.TI-SO', o) not in seen and o not in ratio_segs:
                add('E.DIEM-THUOC', o)
    verts = set(''.join(pts(nm.get('base', '')))) | set(nm.get('apex') or '')
    for m in re.finditer(r"\b([a-z])([a-z]) ?= ?([a-z])\2\b", text):  # AM = CM
        if m[2] not in verts and m[1] in verts and m[3] in verts and 'sao cho' in text:
            add('E.TRUNG-DIEM', m[1] + m[3]); ratio_segs.add(m[1] + m[3])
    for m in re.finditer(r"\\frac\{([a-z])([a-z])\}\{([a-z])([a-z])\} ?=", text):
        a, b = m[1] + m[2], m[3] + m[4]
        common = set(a) & set(b)
        if len(common) == 1 and not common <= verts:
            seg = ''.join(x for x in a + b if x not in common)[:2]
            ratio_segs.add(seg); add('E.TI-SO', seg)
    done = {frozenset(o) for c, o in seen if o and (c == 'E.TI-SO' or c == 'E.TRUNG-DIEM')}
    done |= {frozenset(x) for x in ratio_segs}
    if done:
        for c, o in [x for x in seen if x[0] == 'E.DIEM-THUOC' and x[1] and frozenset(x[1]) in done]:
            s_ = S_MAP[classify(o, nm)]
            if free and set(pts(o)) <= verts:
                s_ = 'S.CANH'
            if [c, s_] in out:
                out.remove([c, s_])
    for code in ['E.DOI-XUNG', 'E.GIAO', 'E.MP-PHU', 'E.DINH-VE-THEM']:
        if any(p.search(giao_text if code == 'E.GIAO' else text) for p in PAT[code]):
            add(code, '')
    return out

def td_free(r):
    return r['H'] == 'H.TUDIEN' and r['Q'] not in ('Q.CHAN.DINH', 'Q.TD-VUONG')

FACE = r"\(((?:[a-z]'?){3,6})\)|(?<=mặt phẳng )((?:[a-z]'?){3,4})(?![a-zà-ỹ0-9'])"
WORD = r"mặt đáy|mặt bên|cạnh bên|cạnh đáy|đáy(?! (là|lớn|nhỏ|bằng))"
def objects(q, nm):
    """đối tượng mặt / đường của câu hỏi (bỏ điểm): [(vị trí, 'face'|'line'|'word', chữ)]"""
    q = re.sub(r"\b(?:[a-z]\.)?[a-h]{3,4}\.(?:[a-h]'){3,4}|\b[a-z]\.[a-h]{3,6}(?![a-z'])|\d ?(?:cm|dm|km|m)\b",
               lambda m: ' ' * len(m[0]), q)
    out = []
    for m in re.finditer(r"\[ ?([a-z]'?) ?, ?([a-z]'?[a-z]'?) ?, ?([a-z]'?) ?\]", q):  # nhị diện [S,BD,C]
        out += [(m.start(), 'face', m[1] + m[2]), (m.start() + 1, 'face', m[3] + m[2])]
    q = re.sub(r"\[[^\]]*\]", lambda m: ' ' * len(m[0]), q)
    for m in re.finditer(FACE, q):
        out.append((m.start(), 'face', m[1] or m[2]))
    q = re.sub(FACE, lambda m: ' ' * len(m[0]), q)
    for m in re.finditer(WORD, q):
        out.append((m.start(), 'word', m[0]))
    letters = set(''.join(pts(nm.get('base', '')))) | set((nm.get('apex') or '')) | set('hkmnpqoigefj')
    for m in re.finditer(r"(?<![a-zà-ỹ0-9\\_.])([a-z]'?)([a-z]'?)(?![a-zà-ỹ0-9'{(])", q):
        a, b = m[1], m[2]
        if a[0] in letters and b[0] in letters and a != b:
            out.append((m.start(), 'line', a + b))
    return sorted(out)

def p_code(kind, obj, r):
    nm = r['names']
    if kind == 'word':
        return 'P.MAT-BEN' if 'bên' in obj else 'P.DAY'
    base, apex, top = pts(nm.get('base', '')), nm.get('apex'), pts(nm.get('top', ''))
    if not base:
        return 'P.DAY' if re.fullmatch('abcd?', obj) else 'P.KHAC'
    p = pts(obj)
    known = set(base) | set(top) | ({apex} if apex else set())
    if any(x not in known for x in p):
        return 'P.MAT-PHU'
    if td_free(r):
        return 'P.MAT-TD'
    n = len(base)
    ix = lambda x: [y[0] for y in base].index(x[0])
    adj = lambda a, b: n == 3 or abs(ix(a) - ix(b)) in (1, n - 1)
    if apex:
        rest = [x for x in p if x != apex]
        if apex not in p:
            return 'P.DAY'
        if len(rest) == 1:
            return 'P.MAT-BEN'
        if len(rest) == 2:
            return 'P.MAT-BEN' if adj(*rest) else 'P.MAT-CHEO'
        return 'P.MAT-PHU'
    if top:
        low = [x for x in p if "'" not in x]; up = [x for x in p if "'" in x]
        if not low or not up:
            return 'P.DAY'
        cols = {x[0] for x in p}
        if len(p) == 2:  # cạnh bên, đường chéo mặt bên, đường chéo khối
            return 'P.MAT-BEN' if len(cols) == 1 or adj(*p) else 'P.MAT-CHEO'
        if {x[0] for x in low} == {x[0] for x in up}:  # mặt chứa cạnh bên: mặt bên hoặc mặt chéo
            if len(low) == 2:
                return 'P.MAT-BEN' if adj(*low) else 'P.MAT-CHEO'
        if len(p) == 3 and len(cols) == 2:  # (AA'C)
            a, b = [next(x for x in p if x[0] == c) for c in sorted(cols)]
            return 'P.MAT-BEN' if adj(a, b) else 'P.MAT-CHEO'
        return 'P.MAT-XIEN'
    return 'P.KHAC'

def extract_p(q, nm, r):
    return sorted({p_code(k, o, r) for _, k, o in objects(q, nm)})

def by_objects(c, q, nm):
    """đại lượng cha (góc / khoảng cách giữa hai đối tượng): loại con suy từ loại đối tượng"""
    m = re.search(r"(góc (giữa|tạo bởi)|khoảng cách (giữa|từ))(.*)", q)
    if not m and len(q) > 40:
        return None
    t = m[4] if m else q  # ý chỉ liệt kê đối tượng: "AB và B'C'"
    o = [('face' if k == 'word' and 'cạnh' not in x else 'line' if k == 'word' else k) for _, k, x in objects(t, nm)][:2]
    point = re.match(r" ?(?:điểm )?[a-z]'? (?:đến|tới) ", t)
    if c == 'C.KC' and point and o:
        return 'C.KC.DIEM-MP' if o[0] == 'face' else 'C.KC.DIEM-DT'
    if len(o) < 2:
        return None
    faces = o.count('face')
    if c == 'C.GOC':
        return ['C.GOC.DT-DT', 'C.GOC.DT-MP', 'C.GOC.MP-MP'][faces]
    return 'C.KC.SS' if faces else 'C.KC.CHEO'

# ---------- tín hiệu (build_signals.py): bằng chứng phụ khi lớp chưa quyết được ----------
SIG_MIN_RATIO, SIG_MIN_SUPPORT = 0.8, 12
SIG_ON_DEFAULT = True  # True = tín hiệu được thay cả default
def by_signal(layer, text, ok=lambda code: True):
    best = None
    for s in TAX.get('signals', []):
        code, _, ratio = s['nodes'][0]
        if s['layer'] == layer and ratio >= SIG_MIN_RATIO and s['support'] >= SIG_MIN_SUPPORT and ok(code) \
                and (not best or ratio > best[1]) and compile_pat(s['pattern']).search(text):
            best = (code, ratio)
    return best[0] if best else None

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
    rawall = ' '.join([stem_raw] + [p['text'] for p in parts])
    if r['M'] in (None, 'M.KHOI', 'M.TRON-XOAY') and not re.search(r'[$\d]|\b[A-Z]{2,}|[A-Z]\.[A-Z]', rawall):
        r['M'] = 'M.LY-THUYET'
        unsure[:] = []
    M = r['M']
    r['X'] = [n[0] for n in FAC['X']['nodes'] if first(n[0], every) is not None]
    if it.get('has_figure') and 'X.HINH-VE' not in r['X']:
        r['X'].append('X.HINH-VE')
    if M != 'M.OXYZ' and 'X.TDH' in r['X']:
        r['X'].remove('X.TDH')
    khoi = M == 'M.KHOI'
    if M == 'M.OXYZ' and 'X.TDH' in r['X']:
        r['H'] = pick_h(stem) or pick_h(every)
    if M in ('M.KHOI', 'M.TRON-XOAY'):
        h = pick_h(given) or pick_h(stem) or pick_h(every + ' ' + choices)
        if h in ('H.TRU', 'H.NON', 'H.CAU'):  # đa diện nội tiếp / ngoại tiếp nêu ở câu hỏi thắng khối tròn xoay
            k = pick_h(stem)
            if k and k not in ('H.TRU', 'H.NON', 'H.CAU'):
                h = k
        if re.search(r'khoét|phần trụ rỗng|quay (hình phẳng|miền)', every):
            h = 'H.GHEP'
        if h in ('H.CHOP', None) and re.search(r'khối chóp|hình chóp', every):
            if re.search(r'đáy (là |\w+ )?(là )?(một )?hình (vuông|chữ nhật|thoi|bình hành|thang)', every):
                h = 'H.CHOP.TUG'
            elif re.search(r'đáy (\w+ )?(là )?(một )?tam giác', every):
                h = 'H.CHOP.TG'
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
            m = re.search(r'góc ([a-z]{3}) ?= ?90°', every)
            if not d and base_kind(h) == 'TG' and m and set(m[1]) <= set(nm.get('base', '')) | set(nm.get('apex') or ''):
                d = 'D.TG.VUONG'
            if d in (None, 'D.TUG.BH') and h == 'H.HOP' and re.search(r"\bab ?= ?(aa' ?= ?)?ad\b", every) and re.search(r'góc bad', every):
                d = 'D.TUG.THOI'
            if not d and h in D_DEFAULT:
                d = D_DEFAULT[h]; default.append('D')
            r['D'] = d
            if not d:
                unsure.append('D')
        if khoi:
            q = pick_q(h, given) or pick_q(h, whole)
            if not q:
                perp = re.search(r'⊥|vuông góc|hình chiếu|đường cao|chiều cao', given if not parts else stem)
                if h and (h.startswith('H.LT') or h.startswith('H.HOP')) and re.search(r'\d ?°|\d+°|= ?\d*a|bằng \d*a\b', every) and not re.search('hình chiếu|đứng|đều', whole):
                    q = 'Q.XIEN'; default.append('Q')
                elif not perp or h.startswith(('H.LT', 'H.HOP')) and not re.search('hình chiếu|đứng|đều', whole):
                    q = 'Q.KHONG'; default.append('Q')
                else:
                    unsure.append('Q')
            if h in ('H.HOP.LP', 'H.HOP.CN'):
                q = 'Q.DUNG'
                if q in unsure:
                    unsure.remove('Q')
            r['Q'] = q
        r['E'] = extract_e(every, nm, td_free(r), r['D'])
    if M != 'M.OXYZ':  # v1.04: K xét cả đề lẫn ý hỏi; Oxyz: K, E = []
        r['K'] = [n[0] for n in FAC['K']['nodes'] if first(n[0], every) is not None] or ['K.KHONG']
    cuc_tri = not parts and first('A.CUC-TRI', stem) is not None
    f_tn = it.get('format') == 'TN'
    for pid, q in asks:
        p = {'id': pid, 'A': None, 'C': None, 'P': [], 'O': None, 'V': [], 'G': []}
        tagp = f'parts.{pid}.'
        if it.get('format') == 'DS':
            p['A'] = 'A.MENH-DE'
        else:
            f = it.get('format')
            p['A'] = pick_a(q, f) or (pick_a(norm(ss[-1])) or pick_a(stem) if parts else None)
            if cuc_tri:
                p['A'] = 'A.CUC-TRI'
            elif f == 'TN' and p['A'] in (None, 'A.TINH', 'A.DUNG') and SHAPE_CHOICES.search(choices) and 'thiết diện' in every:
                p['A'] = 'A.DUNG'
            elif f == 'TN' and p['A'] in (None, 'A.TINH') and WHICH_REL.search(stem):
                p['A'] = 'A.MENH-DE'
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
            ctx = [q, choices] + ctx[1:]
            p['O'] = next((o for o in map(pick_o, ctx) if o), None)
            if p['A'] == 'A.CUC-TRI':
                p['O'] = 'O.CUC-TRI'
            if p['O'] in (None, 'O.VEC.TOADO') and re.search(r'hình chiếu|đối xứng', q if parts else stem):
                p['O'] = 'O.HC-DX'
            if first('O.VEC.LUC', every) is not None:
                p['O'] = 'O.VEC.LUC'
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
                p['C'] = pick_c(c, p['A'] == 'A.CM')
                if p['C']:
                    used = c; break
            if p['C'] in ('C.GOC', 'C.KC', 'C.TT'):  # chỉ ra đại lượng cha: tìm loại con ở ngữ cảnh rộng hơn
                for c in ctx[1:] + ([] if parts else [norm(' '.join(ss[-2:]))]):
                    k = pick_c(c)
                    if k and k.startswith(p['C'] + '.'):
                        p['C'], used = k, c
                        break
            if p['C'] in ('C.GOC', 'C.KC'):
                p['C'] = by_objects(p['C'], used, r['names']) or by_objects(p['C'], q, r['names']) or p['C']
            if p['C'] == 'C.TT':
                p['C'] = 'C.TT.KHOI'
            if p['C'] == 'C.MC' and r['H'] in (None, 'H.CAU'):
                if 'thể tích' in used:
                    p['C'] = 'C.TT.KHOI'
                elif 'diện tích' in used:
                    p['C'] = 'C.DT.XQ-TP'
            if p['C'] == 'C.MC' and re.search(r'nội tiếp (trong )?(một )?(mặt|khối|hình) cầu', every):
                p['C'] = 'C.MC.NGOAI'
            if p['C'] == 'C.GT.THIET-DIEN' and f_tn and SHAPE_CHOICES.search(choices):
                p['C'] = 'C.GT.HINH-GI'
            if p['C'] in (None, 'C.VEC', 'C.DAI') and first('C.VEC.LUC', every) is not None:
                p['C'] = 'C.VEC.LUC'
            if not p['C']:
                unsure.append(tagp + 'C')
            elif p['C'].startswith(('C.GOC', 'C.KC')):
                nm = r['names']
                eq = lambda c: re.sub(r"\b[a-z]'?[a-z]'? ?= ?(?=\d|a\b|\\)[^,.; ]*", ' ', c)
                p['P'] = next((x for x in (extract_p(eq(c), nm, r) for c in [q, used] + ([norm(ss[-1])] if parts else [norm(' '.join(ss[-2:]))])) if x), [])
                if not p['P']:
                    p['P'] = ['P.KHAC']; unsure.append(tagp + 'P')
        r['parts'].append(p)
    text = norm(rawall)
    weak = lambda l: l in unsure or SIG_ON_DEFAULT and l in default
    fits = {'H': lambda c: True, 'D': lambda c: c.split('.')[1] == base_kind(r['H']),
            'Q': lambda c: (c in Q_PRISM) == (r['H'] or '').startswith(('H.LT', 'H.HOP'))}
    for layer, need in (('H', M == 'M.KHOI'), ('D', base_kind(r['H']) is not None), ('Q', M == 'M.KHOI')):
        code = need and weak(layer) and by_signal(layer, text, fits[layer])
        if code:
            r[layer] = code
            r.setdefault('by', {})[layer] = 'signal'
            default[:] = [x for x in default if x != layer]
            unsure[:] = [x for x in unsure if x != layer]
    for p in r['parts']:
        k = f"parts.{p['id']}.C"
        code = k in unsure and by_signal('C', dict(asks)[p['id']])
        if code:
            p['C'], p['by'] = code, 'signal'
            unsure.remove(k)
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
    (TAGS / '_VERSION.txt').write_text(f"Phiên bản: v1.02 · 2026-12-25\nSinh bởi tag_input.py + taxonomy.json {TAX['version']}\n")
    print('đã gắn', n, 'mục ->', TAGS)

if __name__ == '__main__':
    main()
