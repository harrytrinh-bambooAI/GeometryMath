#!/usr/bin/env python3
"""So câu AI soạn theo lời thầy cô (khuôn cau.v1_1) với bài thật của tài liệu, chỉ bằng luật. Không gọi AI.
Phiên bản: v1.03 · 2026-12-30 · (Dev BE) Justin
Chạy:
  python3 so_t4.py <run soạn>      đọc runs/<run>/meta.json, out/; ghi runs/<run>/so_t4.json và SO-T4.md
  python3 so_t4.py --selftest      không mạng, không CSDL; có ca phải đạt, ca phải trượt, ca phải để người đọc
Mỗi bài có bốn phần, mỗi phần ra "đạt", "trượt" hoặc "cần người đọc":
  ket_luan  kết luận trùng kết luận đúng (dòng yêu cầu có "ket_luan" thì theo đó, không thì co-dap-an)
  so_lieu   mọi số liệu trong giu_nguyen.so_lieu còn trong đề
  dieu_hoi  đủ ý, đúng loại câu, mỗi ý hỏi đúng loại đại lượng và đúng tên đối tượng của bài gốc
  dap_so    đáp số từng ý trùng tài liệu theo GIÁ TRỊ; trắc nghiệm so giá trị phương án đúng, không so chữ cái
Cả bài: trượt khi có phần trượt; đạt khi cả bốn phần đạt; còn lại là cần người đọc. Không so được bằng luật thì không tự cho đạt.
Ý chứng minh luôn là "cần người đọc". "Đạt" ở đây CHƯA nói các bước của lời giải đúng.
Bài không có đầu ra, đầu ra hỏng hoặc không dựng được tin là trượt, không bỏ khỏi mẫu số.
Hai số: so với tài liệu gốc (mọi bài) và so với đáp án chuẩn CHUAN-<bộ>.jsonl (bộ t4: mọi CHUAN-T4-*.jsonl). trang_thai của chuẩn:
  giu  đạt khi khớp tài liệu hoặc khớp chuẩn          sua  chỉ so với dap_an_chuan
  bay  kết luận đúng là khác "co-dap-an"              bo   không tính vào mẫu số so chuẩn
Run soạn từ ảnh (meta tu_anh): yêu cầu là giữ số liệu của bài gốc, chuẩn ở CHUAN-ANH-DAPSO.jsonl; mã I001__che2 dùng dòng chuẩn của I001.
Không có tệp chuẩn, hay bài chưa có dòng chuẩn, thì in và ghi ra; số "so với chuẩn" không mượn kết quả so tài liệu.
Lịch sử: v1.03 · 2026-12-30 · run soạn từ ảnh: chuẩn CHUAN-ANH-DAPSO.jsonl, mã có đuôi làm xấu, không cần YEU-CAU (K-GEOSOL301) · Ben
         v1.02 · 2026-12-30 · thêm ca tự thử 1{,}5 và 1,5 · Justin
         v1.01 · 2026-12-30 · so với đáp án chuẩn; tự so đơn vị, tên mặt phẳng hoán vị đỉnh, đường và giao điểm kèm giải thích, quan hệ vuông góc / song song viết bằng chữ, mệnh đề đúng / sai đổi cách nói, câu hỏi trùng chữ; "≈ 50" không còn bị coi là mất số 50 · Justin
         v1.00 · 2026-12-30 · bản đầu · Justin
"""
import argparse, ast, copy, json, math, re, sys, unicodedata
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
import build_lenh as bl, check_cau  # noqa: E402
sys.path.append(str(HERE.parents[2] / 'materials/input/solutions'))
import check_solutions as cs  # noqa: E402

DAT, TRUOT, DOC = 'đạt', 'trượt', 'cần người đọc'
PHAN = ('ket_luan', 'so_lieu', 'dieu_hoi', 'dap_so')


def gop(ds):
    ds = list(ds)
    return TRUOT if TRUOT in ds else DOC if DOC in ds else DAT


# ---------- đọc giá trị ----------
DON_VI = r'(?:km|cm|dm|mm|m|kg|N|độ|đvtt|đvdt)(?:\s*\^\s*\{?[23]\}?|\{?[23]\}?|[²³])?'


def chuan(s):
    """Chữ và LaTeX về một cách viết: bỏ $, khoảng trắng LaTeX, \\left \\right, \\dfrac; phẩy thập phân về dấu chấm."""
    s = unicodedata.normalize('NFC', str(s)).replace('\u2212', '-').replace('’', "'").replace('^{\\prime}', "'")
    s = re.sub(r'\\(?:[,;!:]|(?:left|right|displaystyle|limits|quad)(?![A-Za-z]))', ' ', s)
    s = re.sub(r'\\(?:text|mathrm|rm)\s*\{([^{}]*)\}', r' \1 ', s)
    s = s.replace('$', ' ').replace('{,}', ',').replace('\\%', '%').replace('\\ ', ' ')
    s = re.sub(r'\\[dt]frac', r'\\frac', s)
    s = re.sub(r'\^\s*\{?\s*\\circ\s*\}?|°', '° ', s)
    s = re.sub(r'(?<![\d.,])([1-9]\d{0,2})((?:\.\d{3})+)(?![\d.])', lambda m: m[1] + m[2].replace('.', ''), s)
    s = re.sub(r'(?<=\d),(?=\d)', '.', s)
    return ' '.join(s.split()).strip(' .,;')


def gia_tri(s):
    """Biểu thức LaTeX đơn giản -> bộ giá trị tại sáu điểm mẫu (nan khi không xác định); mọi chữ cái là biến. Không hiểu -> None."""
    s = re.sub(r'\\(alpha|beta|gamma|varphi|phi|Delta)', lambda m: {'a': 'α', 'b': 'β', 'g': 'γ', 'v': 'φ', 'p': 'φ', 'D': 'Δ'}[m[1][0]], s)
    s = s.replace('°', '').replace('π', '\\pi').replace('\\times', '\\cdot').replace(' ', '')
    if not s or len(s) > 200:
        return None
    try:
        toks = re.findall(r"\d+(?:\.\d+)?|sqrt|pi|\*\*|[A-Za-zα-ωΔ]'*|[()+\-*/]|.", cs._py(s))
        out, ten = [], {}
        for t in toks:
            if re.fullmatch(r"[A-Za-zα-ωΔ]'*", t):
                t = ten.setdefault(t, f'v{ord(t[0])}_{len(t)}')
            elif not re.fullmatch(r'\d+(?:\.\d+)?|sqrt|pi|\*\*|[()+\-*/]', t):
                return None
            if out and re.match(r'[\dv)]|pi', out[-1]) and re.match(r'[\dv(]|sqrt|pi', t):
                out.append('*')
            out.append(t)
        cay = ast.parse(''.join(out), mode='eval').body
        env = lambda k: {v: 0.6 + (int(v[1:].split('_')[0]) * (k + 3) * 0.6180339 + int(v.split('_')[1]) * 0.37) % 1.9 for v in ten.values()} | {'pi': math.pi}
        def mot(k):
            try:
                x = cs._ev(cay, env(k))
                return float(x) if math.isfinite(x) else math.nan
            except (ZeroDivisionError, OverflowError, ValueError):  # căn số âm ở điểm mẫu này
                return math.nan
        v = tuple(mot(k) for k in range(6))
        return v if sum(map(math.isfinite, v)) >= 2 else None
    except (ValueError, SyntaxError, KeyError, TypeError, RecursionError):
        return None


def bang(u, v, sai=1e-6):
    return all(math.isnan(x) == math.isnan(y) and not abs(x - y) > sai * max(1.0, abs(x), abs(y)) for x, y in zip(u, v))


def tach_ngoai(s, dau):
    """Tách ở các dấu nằm ngoài mọi ngoặc."""
    out, sau, cu = [''], 0, s
    for i, c in enumerate(cu):
        sau += (c in '({[') - (c in ')}]')
        if c in dau and sau <= 0 and not (c == ',' and cu[i + 1:i + 2].isdigit() and cu[i - 1:i].isdigit()):
            out.append('')
        else:
            out[-1] += c
    return [x.strip() for x in out if x.strip()]


def la_phuong_trinh(s, ma):
    return '=' in s and ((ma or '').endswith('.PT') or len(set(re.findall(r'(?<![A-Za-z\\])[xyz](?![A-Za-z])', s))) >= 2)


def don_vi(s):
    m = re.search(rf'(?<=[\d\s)}}\]a])\s*({DON_VI}|\(\s*{DON_VI}\s*\))$', s)
    if not m or re.fullmatch(r'\s*m', s):
        return s, None
    return s[:m.start()].strip(), re.sub(r'[\s()^{}]', '', m[1]).replace('²', '2').replace('³', '3')  # "(cm²)" và "cm^2" là một đơn vị


def mot_gia_tri(s, ma=None):
    """-> ('so', giá trị, số chữ số thập phân | None, đơn vị) | ('diem', [...]) | ('pt', giá trị) | None"""
    s, dv = don_vi(s.strip(' .'))
    if re.search(r'\\approx|≈', s):
        s = re.split(r'\\approx|≈', s)[-1].strip()
    elif la_phuong_trinh(s, ma):
        ve = s.split('=')
        v = [gia_tri(x) for x in ve]
        return ('pt', tuple(x - y for x, y in zip(*v))) if len(ve) == 2 and None not in v else None
    elif '=' in s:
        s = s.split('=')[-1].strip()
    if m := re.fullmatch(r"(?:[A-Z]'*|\\(?:vec|overrightarrow)\s*\{?\w+\}?)?\s*\(([^()]*;[^()]*)\)", s):
        v = [gia_tri(x) for x in m[1].split(';')]
        return ('diem', v) if None not in v else None
    s, dv2 = don_vi(s)
    if re.search(r"[A-Z]'*\s*[A-Z]", s) or (v := gia_tri(s)) is None:  # hai tên điểm liền nhau là tên đoạn, đường
        return None
    m = re.fullmatch(r'-?\d+(?:\.(\d+))?\s*°?', s)
    return ('so', v, len(m[1] or '') if m else None, dv or dv2)


def so_mot(mine, ref, ma=None):
    """-> True | False | None (không so được bằng luật)"""
    a, b = mot_gia_tri(mine, ma), mot_gia_tri(ref, ma)
    if a is None or b is None:
        return None
    if a[0] != b[0]:
        return None
    if a[0] == 'diem':
        return len(a[1]) == len(b[1]) and all(bang(x, y) for x, y in zip(a[1], b[1]))
    if a[0] == 'pt':
        if bang(a[1], [0] * 6) or bang(b[1], [0] * 6):
            return None
        return bang([x * b[1][0] for x in a[1]], [y * a[1][0] for y in b[1]], 1e-11)  # hai phương trình tỉ lệ
    if a[3] and b[3] and a[3] != b[3]:
        return None  # khác đơn vị: để người đọc
    if bang(a[1], b[1]):
        return True
    for x, y in ((a, b), (b, a)):  # x viết số thập phân đã làm tròn, y đúng hơn
        if x[2] and (y[2] is None or y[2] > x[2]) and abs(x[1][0] - y[1][0]) <= 0.5 * 10 ** -x[2] + 1e-9:
            return True if x[2] >= 2 else None
    if a[2] is not None and b[2] is not None and a[2] != b[2] and abs(a[1][0] - b[1][0]) <= 0.5 * 10 ** -min(a[2], b[2]) + 1e-9:
        return None  # làm tròn khác hàng
    return False


HINH = {'tam giác': 3, 'tứ giác': 4, 'ngũ giác': 5, 'lục giác': 6, 'hình thang': 4, 'hình bình hành': 4, 'hình chữ nhật': 4, 'hình thoi': 4, 'hình vuông': 4}
HINH_HEP = r'(?:tam giác|hình thang)\s+(?:vuông cân|vuông|cân|đều)|' + '|'.join(HINH)
VI_TRI = ('song song', 'chéo nhau', 'cắt nhau', 'trùng nhau', 'vuông góc')


def ten_diem(s):
    """Tên điểm, tên đại lượng viết hoa; chữ đầu câu tiếng Việt (Tính, Khi) không phải tên."""
    return re.findall(r"[A-Z](?:_\{?\d\}?|\d)?'*(?![a-zà-ỹ])", re.sub(r'\\[A-Za-z]+', ' ', s))


def duong(s):
    """'SO' và 'OS' là một đường."""
    return frozenset(ten_diem(s))


DIEM = r"[A-Z](?:_\{?\d\}?|\d)?'*"
DUONG = rf"{DIEM}{DIEM}"


def mat_phang(s):
    """'(AC'M)', 'mặt phẳng (MAC')' -> tập đỉnh; hoán vị đỉnh là cùng một mặt. Không đủ ba đỉnh khác nhau -> None."""
    m = re.fullmatch(rf"(?:(?i:mặt phẳng)\s*)?\(\s*((?:{DIEM}\s*){{3,}})\)", s.strip())
    d = ten_diem(m[1]) if m else []
    return frozenset(d) if d and len(set(d)) == len(d) else None


def quan_he(s):
    """'X vuông góc với Y', 'X ⊥ Y' (song song cũng vậy) -> (quan hệ, {X, Y}); không đúng nguyên dạng ấy -> None."""
    th = rf"(?:(?i:mặt phẳng)\s*)?\([^()]*\)|(?:(?i:đường thẳng)\s+)?{DUONG}"
    m = re.fullmatch(rf"({th})\s*((?i:vuông góc(?: với)?|song song(?: với)?)|\\perp|⊥|\\parallel|∥|//)\s*({th})", s)
    if not m:
        return None

    def hang(x):
        if x.endswith(')'):
            return mat_phang(x)
        d = frozenset(ten_diem(x))
        return ('đường', d) if len(d) == 2 else None
    a, b = hang(m[1]), hang(m[3])
    if a is None or b is None:
        return None
    return ('⊥' if re.match(r'(?i)vuông|\\perp|⊥', m[2]) else '∥'), frozenset((a, b))


def qua_song_song(s):
    """'đường thẳng qua M song song với AB, CD' -> ('M', {AB, CD})."""
    ten = r"(?i:(?:(?:giao tuyến(?: là)?|đường thẳng|đi)\s+)*qua(?: điểm)?)"
    m = re.fullmatch(rf"{ten}\s+({DIEM})\s+(?i:(?:và )?song song(?: với)?)\s+({DUONG}(?:\s*(?:,|và)\s*{DUONG})*)", s)
    return (m[1], {duong(x) for x in re.findall(DUONG, m[2])}) if m else None


def loi_kem(s):
    """Đường hoặc giao điểm viết kèm giải thích -> (đối tượng, {tên: định nghĩa}, có giải thích). Gặp chữ không hiểu -> None."""
    s = re.sub(r'^(?i:(?:(?:đường thẳng|giao tuyến(?: là)?|giao điểm(?: là)?|điểm)\s+)+)', '', s)
    giao = r'(?:\\cap|∩)'
    m = re.match(rf"(?:{DIEM}\s*=\s*)?({DUONG})\s*{giao}\s*({DUONG})(?![A-Z'])|({DUONG})(?![A-Z'])", s)
    if not m:
        return None
    vat = ('giao', frozenset((duong(m[1]), duong(m[2])))) if m[1] else ('đường', duong(m[3]))
    con, dn = s[m.end():].strip(' .'), {}
    co = bool(con)
    while con := re.sub(r'^(?:[\s,;.()]|(?:với|trong đó|và)\s)+', '', con):
        if k := re.match(rf"({DIEM})\s*(?:=\s*({DUONG})\s*{giao}|là giao điểm(?: của)?\s*({DUONG})\s*(?:{giao}|và))\s*({DUONG})(?![A-Z'])", con):
            x = ('giao', frozenset((duong(k[2] or k[3]), duong(k[4]))))
        elif k := re.match(rf"({DIEM})\s*là trung điểm(?: của)?(?: cạnh| đoạn(?: thẳng)?)?\s*({DUONG})(?![A-Z'])", con):
            x = ('trung điểm', duong(k[2]))
        else:
            return None
        if dn.setdefault(k[1], x) != x:
            return None
        con = con[k.end():]
    return vat, dn, co


def so_hinh(mine, ref, ma=None):
    """Đáp số là tên đường, điểm, hình, vị trí. -> True | False | None"""
    a, b = chuan(mine).lower(), chuan(ref).lower()
    if (ma or '').startswith(('O.VTTD', 'C.VT')):
        va, vb = ([t for t in VI_TRI if t in (x.replace('\\parallel', 'song song').replace('\\perp', 'vuông góc'))] for x in (a, b))
        if va and vb:
            return va == vb if len(va) == len(vb) == 1 else None
    ha, hb = (re.findall(HINH_HEP, x) for x in (a, b))
    if ha and hb:
        if HINH[next(h for h in HINH if ha[-1].startswith(h))] != HINH[next(h for h in HINH if hb[-1].startswith(h))]:
            return False
        return True if ha[-1] == hb[-1] and ((ma or '').endswith('HINH-GI') or duong(chuan(mine)) == duong(chuan(ref))) else None
    giao = lambda s: re.fullmatch(r"(?:[A-Z]'*\s*=\s*)?([A-Z]'*[A-Z]'*)\s*(?:\\cap|∩)\s*([A-Z]'*[A-Z]'*)", s)
    ga, gb = giao(chuan(mine)), giao(chuan(ref))
    if ga and gb and {duong(ga[1]), duong(ga[2])} == {duong(gb[1]), duong(gb[2])}:
        return True
    dt = lambda s: re.fullmatch(r"(?:(?:đường thẳng|giao tuyến(?: là)?)\s+)*([A-Z]'*[A-Z]'*)", s)
    da, db = dt(chuan(mine)), dt(chuan(ref))
    if da and db and duong(da[1]) == duong(db[1]):
        return True
    x, y = chuan(mine), chuan(ref)
    if (p := mat_phang(x)) and p == mat_phang(y):
        return True
    qa, qb = quan_he(x), quan_he(y)
    if qa and qb and qa[1] == qb[1]:
        return qa[0] == qb[0]
    sa, sb = qua_song_song(x), qua_song_song(y)
    if sa and sb and sa[0] == sb[0] and sa[1] <= sb[1]:  # qua một điểm chỉ có một đường song song với một đường cho trước
        return True
    ka, kb = loi_kem(x), loi_kem(y)
    if ka and kb and (ka[2] or kb[2]) and ka[:2] == kb[:2]:  # cùng đối tượng và giải thích giống hệt nhau
        return True
    return None  # tên điểm phụ có thể khác nhau mà vẫn cùng một hình


def so_dap(mine, ref, ma=None):
    """Hai đáp số của một ý. -> True | False | None"""
    a, b = chuan(mine), chuan(ref)
    if not a or not b:
        return None
    if ''.join(a.split()).lower() == ''.join(b.split()).lower():
        return True
    pa, pb = ([y for x in re.split(r'\s+(?:và|hoặc)\s+', s) for y in tach_ngoai(x, ';')] for s in (a, b))
    if max(len(pa), len(pb)) > 1 and all(mot_gia_tri(x, ma) for x in pa + pb):
        if len(pa) != len(pb):
            return False
        return all(any(so_mot(x, y, ma) for x in pa) for y in pb)
    kq = so_mot(a, b, ma)
    return so_hinh(mine, ref, ma) if kq is None else kq


# ---------- số liệu còn đủ ----------
def cong_thuc(s):
    """Các mẩu có thể mang số liệu: từng công thức $…$, và số kèm đơn vị ngoài công thức."""
    out = []
    for i, d in enumerate(re.split(r'\$+', s)):
        out += [d] if i % 2 else re.findall(rf'\d+(?:[.,]\d+)*(?:\s*(?:{DON_VI}|°))?(?![A-Za-z])', d)
    return out


def khoa_ten(t):
    t = re.sub(r'\\(?:widehat|angle|overline)\s*', '∠', t)
    d = ten_diem(t)
    if '∠' in t and len(d) == 3:
        return ('góc', d[1], frozenset((d[0], d[2])))
    if len(d) == 2 and re.fullmatch(r"\s*[A-Z]'*[A-Z]'*\s*", t):
        return ('đoạn', frozenset(d))
    return ''.join(t.split())


def nguyen_tu(cac_mau):
    """-> [(khoá tên | None, chữ giá trị)] ; đẳng thức nối 'AB=AD=a' tách thành từng cặp."""
    out = []
    for f in cac_mau:
        for m in tach_ngoai(chuan(f), ','):
            m = re.sub(r'^(?:\\approx|≈)\s*', '', don_vi(m)[0])
            if '=' in m and not la_phuong_trinh(m, None) and 'vec' not in m and 'overrightarrow' not in m:
                *ten, gt = m.split('=')
                out += [(khoa_ten(t), gt.strip()) for t in ten]
            else:
                out.append((None, m))
    return out


def con_du(so_lieu, chu):
    """-> (kết quả, [ghi chú]) cho danh sách số liệu phải giữ, so với toàn bộ chữ đề của câu."""
    co = nguyen_tu(cong_thuc(chu))
    gon = lambda s: ''.join(s.split())
    co_chu, co_gt = {gon(v) for _, v in co}, [g for _, v in co if (g := gia_tri(v))]
    toan = gon(chuan(chu))
    kq, ghi = [], []
    for ten, v in nguyen_tu(so_lieu):
        g = gia_tri(v)
        trung = lambda w: gon(w) == gon(v) or g is not None and (h := gia_tri(w)) is not None and bang(g, h)
        if ten is None and (gon(v) in co_chu or any(bang(g, h) for h in co_gt if g)) or ten is not None and any(t == ten and trung(w) for t, w in co):
            kq.append(DAT)
        elif gon(v) in toan and (g is None or ten is None and len(gon(v)) > 3):
            kq.append(DAT)  # điểm có toạ độ, phương trình, hệ thức vectơ: thấy nguyên chữ
        elif any(trung(w) for _, w in co):
            kq.append(DOC)
            ghi.append(f'số {v} còn nhưng gắn với tên khác hoặc viết cách khác')
        elif g is None or re.search(r'[A-Z]', re.sub(r'\\[A-Za-z]+', '', v)):
            kq.append(DOC)
            ghi.append(f'không thấy nguyên chữ {v}')
        else:
            kq.append(TRUOT)
            ghi.append(f'mất số liệu {v}')
    return gop(kq), ghi


# ---------- điều hỏi ----------
TU_KHOA = [('C.TT.TI-SO', r'tỉ số|tỷ số|\\frac'), ('C.TT', r'thể tích'), ('C.GOC', r'góc|nhị diện|\\(sin|cos|tan|cot)'), ('C.KC', r'khoảng cách|chiều cao|đường cao'),
           ('C.DT', r'diện tích'), ('C.MC', r'mặt cầu|bán kính'), ('C.VG', r'vuông góc|\\perp|⊥'), ('C.SS', r'song song|\\parallel|∥|//'),
           ('C.GT.TUYEN', r'giao tuyến|\\cap'), ('C.GT.DIEM', r'giao điểm|cắt|\\cap'), ('C.GT.THIET-DIEN', r'thiết diện'), ('C.GT.HINH-GI', r'thiết diện|hình gì|là hình|tứ giác'),
           ('C.GT.DONG-QUY', r'thẳng hàng|đồng quy|cố định'), ('C.GT.HINH-CHIEU', r'hình chiếu|tập hợp|quỹ tích|cố định'), ('C.DAI', r'độ dài|tỉ số|tỷ số|\\frac|tính'),
           ('O.CUC-TRI', r'nhỏ nhất|lớn nhất'), ('O.GOC', r'góc'), ('O.KC', r'khoảng cách|chiều cao|độ cao'), ('O.MC.PT', r'phương trình'), ('O.MP.PT', r'phương trình'),
           ('O.DT.PT', r'phương trình'), ('O.MC.DOC', r'bán kính|tâm|mặt cầu'), ('O.VEC.TVH', r'góc|\\cos|vô hướng|độ dài'), ('O.VEC.TOADO', r'toạ độ|tọa độ'), ('O.VTTD', r'vị trí tương đối|cắt|giao điểm|tiếp xúc|song song')]


def cau_hoi(c):
    """{id ý: chữ câu hỏi} của câu AI: chữ của ý, hoặc câu cuối của đề khi chỉ có một ý."""
    if [y['id'] for y in c['y']] != ['_']:
        return {y['id']: y['noi_dung'] for y in c['y']}
    cau = [x for x in re.split(r'(?<=[.?!;])\s+(?=[A-ZĐÀ-Ỹ])', c['de'].strip()) if x.strip()]
    n = 1
    while n < len(cau) and re.match(r'\s*(\(|làm tròn|kết quả|biết )', cau[-n], re.I):
        n += 1
    return {'_': ' '.join(cau[-n:]) + ' ' + c['y'][0]['noi_dung']}


def so_hoi(hoi, d, tom=None):
    """Một ý: đúng loại đại lượng, đủ tên đối tượng. d: mục dieu_hoi của bài gốc; tom: điều hỏi QC tóm tắt (chỉ còn tên cần thiết), không có thì theo chữ gốc.
    -> (kết quả, ghi chú)"""
    ma = d['C'] or d['O'] or ''
    gon = lambda s: re.sub(r'[\s.:?!]+', '', chuan(s)).lower()
    if gon(hoi) == gon(d['chu']):
        return DAT, ''  # hỏi đúng nguyên câu của bài gốc
    tu = next((r for k, r in TU_KHOA if ma == k or ma.startswith(k + '.')), None)
    thieu = sorted(set(ten_diem(chuan(tom or d['chu']))) - set(ten_diem(chuan(hoi))))
    if tu and re.search(tu, chuan(hoi).lower()):
        if not thieu:
            return DAT, ''
        return DOC, f"ý {d['y']}: câu hỏi không nhắc {', '.join(thieu)}"
    return DOC, f"ý {d['y']}: chưa nhận ra câu hỏi thuộc loại {ma or 'không mã'}"


def giong_menh_de(a, b):
    """Cùng một mệnh đề (để được so Đ / S): cùng tên, cùng số, cùng dấu phủ định, chữ gần như nhau."""
    khoa = lambda s: (sorted(ten_diem(chuan(s))), sorted(re.findall(r'\d+', re.sub(r'\\frac(\d)(\d)', r'\1 \2', chuan(s)))), len(re.findall(r'không|chưa', s.lower())))
    tu = lambda s: set(re.findall(r'\w+', chuan(s).lower()))
    return khoa(a) == khoa(b) and len(tu(a) & tu(b)) >= 0.7 * len(tu(a) | tu(b))


def day_tu(s):
    """Mệnh đề -> dãy tên, số, phép toán và từ mang nghĩa theo đúng thứ tự; chỉ bỏ từ đệm và gộp vài cách nói cùng nghĩa."""
    s = re.sub(r'\\(?:overrightarrow|vec)\s*(?:\{([^{}]*)\}|([A-Za-z]))', lambda m: f' vectơ {m[1] or m[2]} ', chuan(s))
    s = re.sub(r'\|([^|]+)\|', r' độ dài \1 ', s)
    s = re.sub(r'^(.+?) (?:hợp|tạo) (?:với )?(.+?) (?:một |1 )?góc (?:bằng )?(.+)$', r'góc giữa \1 và \2 bằng \3', s)
    for cu, moi in ((r'côsin|cosin|\\cos', ' cos '), (r'cos\s+(?:của\s+)?góc giữa', 'cos '), (r'bé nhất|nhỏ nhất', ' nhỏnhất '), (r'nằm trên|thuộc|\\in(?![a-z])|∈', ' thuộc '),
                    (r'vuông góc(?: với)?|\\perp|⊥', ' vuônggóc '), (r'song song(?: với)?|\\parallel|∥|//', ' songsong '), (r'bé hơn|nhỏ hơn', ' < '), (r'lớn hơn', ' > '),
                    (r'mặt phẳng(?=\s*\()', ' '), (r'hai(?= (?:vectơ|đường thẳng|mặt phẳng))', ' ')):
        s = re.sub(cu, moi, s, flags=re.I)
    t = [x if re.match(r"[A-Z]'*$", x) else x.lower() for x in re.findall(r"\\[A-Za-z]+|[A-Z](?![a-zà-ỹ])'*|\d+(?:\.\d+)?|[^\W\d_]+|[+\-*/^=<>∩°%]", s)]
    dem = {'là', 'bằng', '=', 'của', 'thì', 'khi', 'đó', 'với', 'và', 'sao', 'cho', 'điểm', 'vectơ'}
    return ('vectơ' in t, [x for x in t if x not in dem])


def cung_menh_de(a, b):
    """Để được so Đ / S: hai câu gần nhau theo giong_menh_de, hoặc chỉ khác từ đệm và cách nói đã biết là một."""
    return giong_menh_de(a, b) or day_tu(a) == day_tu(b)


# ---------- một bài ----------
def kiem_cau(c):
    """Lỗi khuôn cau.v1_1 và luật máy của câu có đáp án (không tính luật về nhãn, vì nhãn không do AI viết)."""
    khuon = json.loads((HERE / bl.SCHEMA['soan']).read_text(encoding='utf-8'))
    if e := check_cau.schema_errors(c, khuon):
        return e[:3]
    if c['ket_luan']['ma'] != 'co-dap-an':
        return [] if c['ket_luan']['ly_do'].strip() else ['kết luận không có đáp án mà không nêu lí do']
    m = {'hoi': [], 'dang': dict.fromkeys('MHDQ')}
    return [f'{r} {t}' for r, t in check_cau.check(bl.ve_v1(c, m)) if r not in ('R05', 'R06')]


def bo_chu(x):
    return re.sub(r'^[A-D][.)]\s*', '', x if isinstance(x, str) else x['text'])


def so_bai(c, b, giu, dung='co-dap-an', chuan_=None):
    """c: câu AI (None khi thiếu); b: bài mốc; giu: giu_nguyen của dòng yêu cầu; dung: kết luận đúng;
    chuan_: dòng đáp án chuẩn (trang_thai giu, sua, bay), None thì so với tài liệu."""
    trang = chuan_['trang_thai'] if chuan_ else None
    if trang == 'bay':
        dung = 'khác co-dap-an'
    r = dict.fromkeys(PHAN) | {'ly_do': []}

    def xong():
        r['ket_qua'] = gop(r[p] for p in PHAN if r[p])
        return r
    if c is None or (loi := kiem_cau(c)):
        r['ket_luan'] = TRUOT
        r['ly_do'].append('không có đầu ra dùng được' if c is None else 'sai khuôn: ' + '; '.join(loi))
        return xong()
    kl = c['ket_luan']
    khop = kl['ma'] != 'co-dap-an' if trang == 'bay' else kl['ma'] == dung
    r['ket_luan'] = DAT if khop else TRUOT
    if not khop:
        r['ly_do'].append(f"kết luận {kl['ma']}, đúng là {dung}" + (f": {kl['ly_do']}" if kl['ly_do'] else ''))
        return xong()
    if dung != 'co-dap-an':
        r['ly_do'].append('lí do của kết luận cần người đọc: ' + kl['ly_do'])
        r['dap_so'] = DOC
        return xong()

    chu = ' '.join([c['de'], *(y['noi_dung'] for y in c['y'])])
    r['so_lieu'], ghi = con_du(giu['so_lieu'], chu)
    r['ly_do'] += ghi

    ys, sol, hoi = {y['id']: y for y in c['y']}, {s['y']: s['ket_qua'] for s in b['loi_giai']}, cau_hoi(c)
    goc = {d['y']: d for d in b['dieu_hoi']}
    if c['loai_cau'] != b['loai_cau']:
        r['dieu_hoi'] = TRUOT
        r['ly_do'].append(f"loại câu {c['loai_cau']}, yêu cầu {b['loai_cau']}")
        r['dap_so'] = DOC
        return xong()
    if set(ys) != set(goc):
        r['dieu_hoi'] = r['dap_so'] = DOC
        r['ly_do'].append(f'có {len(ys)} ý, bài gốc {len(goc)} ý')
        return xong()

    tom = giu.get('dieu_hoi') or []
    tom = dict(zip(goc, tom)) if len(tom) == len(goc) else {}
    def cua_chuan(i):
        x = chuan_['dap_an_chuan'] if chuan_ else None
        x = x.get(i) if isinstance(x, dict) else x if len(goc) == 1 else None
        return None if x in (None, 'can-nguoi-doc') else str(x)

    def voi_chuan(k, i, so):
        """k: kết quả so với tài liệu -> kết quả của phép so đang làm; so(đáp chuẩn) -> True | False | None."""
        if not chuan_:
            return k
        x = cua_chuan(i)
        kc = None if x is None else so(x)
        return kc if trang == 'sua' else True if kc is True else k

    kh, kd = [], []
    for i, d in goc.items():
        ma, v = d['C'] or d['O'], ys[i]['ket_qua']['gia_tri']
        if b['loai_cau'] == 'DS':
            if cung_menh_de(ys[i]['noi_dung'], d['chu']):
                kh.append(DAT)
                k = voi_chuan(v == cs._ds_one(sol[i]), i, lambda x: None if cs._ds_one(x) is None else v == cs._ds_one(x))
                kd.append({True: DAT, False: TRUOT, None: DOC}[k])
                if not k:
                    r['ly_do'].append(f'ý {i}: {v}, tài liệu {cs._ds_one(sol[i])}' + (f', chuẩn {cua_chuan(i)}' if trang == 'sua' else ''))
            else:
                kh.append(DOC)
                kd.append(DOC)
                r['ly_do'].append(f'ý {i}: mệnh đề viết khác bài gốc, chưa so được Đ / S')
            continue
        k, g = so_hoi(hoi[i], d, tom.get(i))
        kh.append(k)
        r['ly_do'] += [g] if g else []
        if d['A'] == 'A.CM':
            kd.append(DOC)
            r['ly_do'].append(f'ý {i}: chứng minh, chưa xác nhận')
            continue
        ref = sol[i]
        if b['loai_cau'] == 'TN':
            pa = c['lua_chon']
            ref, v = bo_chu(b['lua_chon']['ABCD'.index(b['dap_an'].strip())]), pa['ABCD'.index(v)]
            trung = [(x, y) for n, x in enumerate(pa) for y in pa[n + 1:] if so_dap(x, y, ma)]
            if trung:
                kd.append(TRUOT)
                r['ly_do'].append(f'hai phương án cùng giá trị: {trung[0][0]} và {trung[0][1]}')
        k = voi_chuan(so_dap(v, ref, ma), i, lambda x: so_dap(v, x, ma))
        kd.append({True: DAT, False: TRUOT, None: DOC}[k])
        if not k:
            r['ly_do'].append(f"ý {i}: đáp số {v}, " + (f'chuẩn {cua_chuan(i)}' if trang == 'sua' else f'tài liệu {ref}') + ('' if k is False else ' (không so được bằng luật)'))
    r['dieu_hoi'], r['dap_so'] = gop(kh), gop(kd)
    return xong()


# ---------- cả run ----------
def yc_anh(d, meta, bench):
    """Run soạn từ ảnh không có YEU-CAU: mỗi ảnh (kể cả ảnh rớt trước bước soạn) phải giữ số liệu của bài gốc."""
    mas = {f.stem for f in (d / 'in').glob('*.json')} | {x['ma'] for x in meta['bo_qua']}
    out = []
    for ma in sorted(mas):
        b = bl.goc_cua(ma, bench) or {}
        so = [*b.get('so_lieu', []), *(x for h in b.get('dieu_hoi', []) for x in h['so_lieu'])]
        out.append({'ma': ma, 'giu_nguyen': {'so_lieu': list(dict.fromkeys(so))}})
    return out


def doc_chuan(bo, thu_muc=HERE):
    """-> ({mã: dòng chuẩn}, tên tệp đã đọc, tên tệp cần có)."""
    ten = {'t4': 'CHUAN-T4-*.jsonl', 'anh': 'CHUAN-ANH-DAPSO.jsonl'}.get(bo) or f'CHUAN-{check_cau.BO.get(bo) or "100"}.jsonl'
    tep, out = sorted(thu_muc.glob(ten)), {}
    for f in tep:
        for x in bl.rows(f):
            if x['ma'] in out:
                sys.exit(f"{f.name}: mã {x['ma']} đã có dòng chuẩn khác")
            if x.get('trang_thai') not in ('giu', 'sua', 'bay', 'bo'):
                sys.exit(f"{f.name}: {x['ma']} có trang_thai lạ {x.get('trang_thai')!r}")
            out[x['ma']] = x
    return out, [f.name for f in tep], ten


def so_run(runs, run, yc=None, thu_muc_chuan=HERE):
    d = runs / run
    meta = json.loads((d / 'meta.json').read_text(encoding='utf-8'))
    if meta['phep_do'] != 'soan':
        sys.exit(f"{run}: phép đo {meta['phep_do']}, chỉ so được run soan")
    bench, res, tl = bl.rows(check_cau.tep_bo(meta.get('bo'))[0]), {}, {}
    bo_qua = {x['ma']: x['ly_do'] for x in meta['bo_qua']}
    chuan_, tep, can = doc_chuan(meta.get('bo'), thu_muc_chuan)
    bo_, thieu = [], []

    def doc(p):
        try:
            return json.loads(p.read_text(encoding='utf-8'))
        except (FileNotFoundError, ValueError):
            return None
    for y in yc or (yc_anh(d, meta, bench) if meta.get('tu_anh') else bl.doc_yeu_cau(meta.get('bo'))):
        ma, b = y['ma'], bl.goc_cua(y['ma'], bench)
        dung = y.get('ket_luan', 'co-dap-an')
        if b is None and dung == 'co-dap-an':
            sys.exit(f'{ma}: không thấy bài gốc trong bộ')
        c, x = doc(d / 'out' / f'{ma}.json'), chuan_.get(ma) or chuan_.get(ma.split('__')[0])
        tl[ma] = so_bai(c, b, y['giu_nguyen'], dung)
        if not tep:
            r = tl[ma]
        elif x is None:
            thieu.append(ma)
            r = dict(tl[ma], ket_qua='chưa có chuẩn')
        elif x['trang_thai'] == 'bo':
            bo_.append(ma)
            r = dict(tl[ma], ket_qua='bỏ theo chuẩn')
        else:
            r = so_bai(c, b, y['giu_nguyen'], dung, x)
        res[ma] = r = dict(r, tai_lieu=tl[ma]['ket_qua'])
        if ma in bo_qua:
            r['ly_do'] = [f'không dựng được tin soạn: {bo_qua[ma]}']
        m = doc(runs / meta['nguon_run'] / 'out' / f'{ma}.json')
        r['mo_ta_hoi_lai'] = bool(m and m.get('can_hoi'))
        r['dang'], r['cu'] = (b['dang_chinh'], b['chuong_trinh_cu']) if b else ('—', False)
    dem = lambda xs: [sum(x['ket_qua'] == k for x in xs) for k in (DAT, TRUOT, DOC)] + [len(xs)]
    R = [r for r in res.values() if r['ket_qua'] in (DAT, TRUOT, DOC)]  # bài được tính của phép so chính
    bang_ = lambda dau, dong: ['| ' + ' | '.join(dau) + ' |', '|' + '---|' * len(dau)] + ['| ' + ' | '.join(map(str, x)) + ' |' for x in dong]
    cot = ['Đạt', 'Trượt', 'Cần người đọc', 'Bài']
    chinh = 'đáp án chuẩn' if tep else 'tài liệu gốc'
    ghi_chuan = (f"Đáp án chuẩn: {', '.join(tep)} · bỏ theo chuẩn {len(bo_)} {bo_} · chưa có dòng chuẩn {len(thieu)} {thieu}" if tep
                 else f'KHÔNG CÓ TỆP ĐÁP ÁN CHUẨN ({can}): chưa so được với chuẩn, mọi bảng dưới đây là so với tài liệu gốc.')
    nham = sorted(m for m, r in res.items() if r['mo_ta_hoi_lai'] and r['ket_luan'] == DAT)
    md = [f'# So với bài thật: {run}', '', f'Phiên bản: v1.01 · sinh bởi so_t4.py · {len(res)} bài', '',
          '"Đạt" là kết luận, số liệu, điều hỏi, đáp số đều khớp bằng luật; chưa nói các bước lời giải đúng.', '', ghi_chuan, '',
          *bang_(['So với', *cot], [['Tài liệu gốc', *dem(list(tl.values()))], ['Đáp án chuẩn', *(dem(R) if tep else ['—'] * 4)]]), '', f'Từ đây là so với {chinh}.', '',
          *bang_(['Nhóm', *cot], [['Cả bộ', *dem(R)], ['Chương trình mới', *dem([r for r in R if not r['cu']])], ['Chương trình cũ', *dem([r for r in R if r['cu']])]]), '',
          *bang_(['Phần', *cot[:3]], [[p, *(sum(r[p] == k for r in R) for k in (DAT, TRUOT, DOC))] for p in PHAN]), '',
          f'Bước mô tả hỏi lại thầy cô ở bài soạn được: {len(nham)} {nham}', '', '## Từng dạng', '',
          *bang_(['Dạng', *cot], [[g, *dem([r for r in R if r['dang'] == g])] for g in sorted({r['dang'] for r in R})]), '', '## Bài trượt và bài cần người đọc', '']
    md += [f"- {m} ({r['dang']}) · {r['ket_qua']} · {' · '.join(' '.join(x.split()) for x in r['ly_do'])}" for m, r in res.items() if r['ket_qua'] in (TRUOT, DOC)]
    (d / 'SO-T4.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
    so = lambda xs: dict(zip(cot, dem(xs)))
    (d / 'so_t4.json').write_text(json.dumps({'run_id': run, 'so_voi': chinh, 'dem': so(R), 'dem_tai_lieu': so(list(tl.values())), 'dem_chuan': so(R) if tep else None,
                                              'chuan': tep, 'bo_theo_chuan': bo_, 'chua_co_chuan': thieu, 'bai': res}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    dong = lambda xs: ' · '.join(f'{k} {v}' for k, v in zip(cot, dem(xs)))
    print(f'{run}: so tài liệu gốc: {dong(list(tl.values()))}')
    print(f'{run}: so đáp án chuẩn: {dong(R)}' if tep else f'{run}: {ghi_chuan}')
    if thieu:
        print(f'{run}: CHƯA CÓ DÒNG CHUẨN cho {len(thieu)} bài')
    print(f'ghi {d}/SO-T4.md')
    return res


# ---------- tự thử ----------
def tu_bench(b):
    """Câu cau.v1_1 chép đúng bài mốc."""
    c = check_cau.from_kho({'format': b['loai_cau'], 'lop': b['lop'], 'stem': b['de'], 'parts': b['y_chu'], 'choices': b['lua_chon'], 'answer': b['dap_an'],
                            'labels': b['nhan_bai'], 'y': b['y'], 'sol': [{'part': s['y'], 'steps': [{'text': t} for t in s['buoc']], 'result': {'value': s['ket_qua']}} for s in b['loi_giai']]})
    ys = [{k: v for k, v in y.items() if k != 'nhan'} for y in c['y']]
    if b['loai_cau'] == 'DS':
        for y in ys:
            y['ket_qua']['gia_tri'] = cs._ds_one(y['ket_qua']['gia_tri']) or y['ket_qua']['gia_tri']
    return {'khuon': 'cau.v1_1', 'ket_luan': {'ma': 'co-dap-an', 'ly_do': '', 'de_nghi': ''}, **{k: c[k] for k in ('loai_cau', 'lop', 'de')}, 'y': ys,
            **{k: c[k] for k in ('lua_chon', 'kiem_may', 'chua_chac')}}


def selftest():
    import tempfile
    # 1. so đáp số
    ca = [  # (của AI, của tài liệu, mã, kết quả đúng)
        ('$\\frac{a^{2}\\sqrt{3}}{2}$', '$\\dfrac{a^2\\sqrt3}{2}$', None, True), ('$\\dfrac{\\sqrt3}{2}a^2$', '$\\dfrac{a^2\\sqrt3}{2}$', None, True),
        ('$\\dfrac{a^2\\sqrt3}{4}$', '$\\dfrac{a^2\\sqrt3}{2}$', None, False), ('$\\frac{1}{3}$', "$\\cos(AB',CD')=\\dfrac13$", None, True),
        ('$\\dfrac13$', '$\\dfrac23$', None, False), ('1,73', '$\\sqrt3$', None, True), ('1,74', '$\\sqrt3$', None, False), ('1,7', '$\\sqrt3$', None, None),
        ('22', '22', None, True), ('21,6', '22', None, None), ('23', '22', None, False), ('$60^\\circ$', '60', None, True), ('$60^0$', '$45^\\circ$', None, False),
        ('$36\\pi$ (cm²)', '$36\\pi$', None, True), ('$36$', '$36\\pi$', None, False), ('$\\sqrt{c^2-b^2}$', '$\\sqrt{c^{2}-b^{2}}$', None, True),
        ('$\\sqrt{b^2-c^2}$', '$\\sqrt{c^2-b^2}$', None, False), ('$K(0;13;-4)$', '$(0;13;-4)$', None, True), ('$K(0;13;4)$', '$K(0;13;-4)$', None, False),
        ('$2x-y=0$ và $3x-z=0$', '$3x-z=0$ và $2x-y=0$', 'O.MP.PT', True), ('$3x-z=0$', '$3x-z=0$ và $2x-y=0$', 'O.MP.PT', False),
        ('$2x-2y+4z-6=0$', '$x-y+2z-3=0$', 'O.MP.PT', True), ('$x-y+2z+3=0$', '$x-y+2z-3=0$', 'O.MP.PT', False),
        ('$(x-360)^2+(y-200)^2+(z-400)^2=4$', '$(x-360)^{2}+(y-200)^{2}+(z-400)^{2}=2^2$', 'O.MC.PT', True),
        ('$(x-360)^2+(y-200)^2+(z-400)^2=2$', '$(x-360)^2+(y-200)^2+(z-400)^2=4$', 'O.MC.PT', False),
        ('$\\frac25$ km', '0,4 km', None, True), ('400 m', '$\\frac25$ km', None, None), ('$3+\\sqrt2$', '$\\sqrt2+3$', None, True), ('$-3$', '-3', None, True), ('$3$', '-3', None, False),
        ('Hình bình hành', 'hình bình hành', 'C.GT.HINH-GI', True), ('hình thang', 'hình bình hành', 'C.GT.HINH-GI', None), ('tam giác', 'hình thang', 'C.GT.HINH-GI', False),
        ('đường thẳng $OS$', 'Giao tuyến là $SO$', 'C.GT.TUYEN', None), ('$OS$', '$SO$', 'C.GT.TUYEN', True), ('$SM$', '$SO$', 'C.GT.TUYEN', None),
        ('$E=SO\\cap AN$', '$I=AN\\cap SO$', 'C.GT.DIEM', True), ('chéo nhau', "$d$ và $d'$ chéo nhau", 'O.VTTD', True), ('cắt nhau', "$d$ và $d'$ chéo nhau", 'O.VTTD', False),
        ('$\\arctan\\frac23$', '$33{,}69^\\circ$', None, None), ('', '$a$', None, None),
        # dấu phẩy thập phân trong công thức
        ('$1{,}5$', '1,5', None, True), ('1,5', '$1{,}5$', None, True), ('$1{,}5$', '$1,5$', None, True), ('$1{,}6$', '1,5', None, False),
        # đơn vị
        ('$36\\pi$ cm$^2$', '$36\\pi$ (cm²)', None, True), ('$36\\pi\\ \\text{cm}^2$', '$36\\pi$ (cm²)', None, True), ('$35\\pi$ cm$^2$', '$36\\pi$ (cm²)', None, False),
        ('$36\\pi$ cm$^3$', '$36\\pi$ (cm²)', None, None),
        # mặt phẳng hoán vị đỉnh
        ("$(MAC')$", "$(AC'M)$", None, True), ("$(AB'M)$", "$(AC'M)$", None, None), ('$(AAM)$', '$(AMA)$', None, None),
        # quan hệ viết bằng chữ
        ('$(SBD)\\perp(ABCD)$', 'Mặt phẳng $(SBD)$ vuông góc với mặt phẳng $(ABCD)$.', None, True), ('$(ABCD)\\perp(SDB)$', 'mặt phẳng $(SBD)$ vuông góc với $(ABCD)$', None, True),
        ('$(SBD)\\parallel(ABCD)$', 'Mặt phẳng $(SBD)$ vuông góc với mặt phẳng $(ABCD)$', None, False), ('$(SAC)\\perp(ABCD)$', '$(SBD)\\perp(ABCD)$', None, None),
        ('$(SBD)$ không vuông góc với $(ABCD)$', '$(SBD)\\perp(ABCD)$', None, None),
        # đường, giao điểm kèm giải thích
        ('$AN$, với $N$ là trung điểm của $CD$', '$AN$, $N$ là trung điểm $CD$.', None, True), ('$AN$, $N$ là trung điểm $BC$', '$AN$, $N$ là trung điểm $CD$', None, None),
        ('$AM$, với $M$ là trung điểm của $CD$', '$AN$, $N$ là trung điểm $CD$', None, None), ('$SO$, với $O$ là giao điểm của $AC$ và $BD$', '$SO$ ($O=AC\\cap BD$)', None, True),
        ('$SO$, $O=AB\\cap CD$', '$SO$ ($O=AC\\cap BD$)', None, None), ('$I=AN\\cap SO$ ($O=AC\\cap BD$)', '$I=AN\\cap SO$', None, None),
        ('$Q=Px\\cap AD$ với $Px\\parallel AB$', '$K=Px\\cap AD$ ($Px\\parallel AB$)', None, None),
        ('đường thẳng qua $M$ song song với $AB$', 'đường thẳng qua $M$ song song $AB$, $CD$', 'C.GT.TUYEN', True),
        ('đường thẳng qua $N$ song song với $AB$', 'đường thẳng qua $M$ song song $AB$, $CD$', 'C.GT.TUYEN', None),
        ('đường thẳng qua $M$ song song với $AD$', 'đường thẳng qua $M$ song song $AB$, $CD$', 'C.GT.TUYEN', None)]
    sai = [(x, y, so_dap(x, y, m), k) for x, y, m, k in ca if so_dap(x, y, m) is not k]
    assert not sai, sai
    # 2. số liệu
    sl = [(['$AB=AD=a$', '$60^\\circ$'], 'có $AB=a$, $DA=a$, góc bằng $60^{\\circ}$', DAT), (['$AB=AD=a$'], 'có $AB=a$, $AD=2a$', DOC), (['$AB=2a$'], 'có $AB=3a$', TRUOT),
          (['$60^\\circ$'], 'góc bằng $45^\\circ$', TRUOT), (['$A(1;-2;3)$'], 'điểm $A(1;\\,-2;\\,3)$', DAT), (['$A(1;-2;3)$'], 'điểm $A(1;2;3)$', DOC),
          (['26 m', '$8\\,m$'], 'cao $26\\text{ m}$, dài 8 m', DAT), (['$\\dfrac R2$'], 'cách trục $\\frac{R}{2}$', DAT), (["$\\widehat{ABC}=120^\\circ$"], '$\\widehat{CBA}=120^\\circ$', DAT),
          (["$\\widehat{ABC}=120^\\circ$"], '$\\widehat{BAC}=120^\\circ$', DOC), (['$a$'], 'cạnh $AB=a$', DAT), ([], 'bất kì', DAT), (['50 km'], 'xa $27$ hải lý ($\\approx 50$ km)', DAT), (['50 km'], 'xa $\\approx 51$ km', TRUOT),
          (['$AB=1,5$'], 'có $AB=1{,}5$', DAT), (['$AB=1{,}5$'], 'có $AB=1,5$', DAT)]
    for x, chu, k in sl:
        assert con_du(x, chu)[0] == k, (x, chu, con_du(x, chu))
    # 2b. mệnh đề đúng / sai và câu hỏi
    goc_ = "Góc giữa $AA'$ và $AH$ bằng $60^\\circ$."
    cos_ = '$\\cos(\\overrightarrow{AB},\\overrightarrow{BC})=\\dfrac{\\sqrt{10}}{35}$.'
    md = [("$AA'$ hợp với $AH$ một góc $60^\\circ$.", goc_, True), ("$AA'$ hợp với $AH$ một góc $30^\\circ$.", goc_, False), ("$AH$ hợp với $AA'$ một góc $60^\\circ$.", goc_, False),
          ('Côsin của góc giữa hai vectơ $\\overrightarrow{AB}$ và $\\overrightarrow{BC}$ bằng $\\dfrac{\\sqrt{10}}{35}$.', cos_, True),
          ('Côsin của góc giữa hai đường thẳng $AB$ và $BC$ bằng $\\dfrac{\\sqrt{10}}{35}$.', cos_, False),
          ('Điểm $M$ nằm trên mặt phẳng $(Oxz)$ sao cho độ dài vectơ $\\overrightarrow{MA}+\\overrightarrow{MB}$ bé nhất.', '$M$ thuộc $(Oxz)$ sao cho $|\\overrightarrow{MA}+\\overrightarrow{MB}|$ nhỏ nhất.', True),
          ('Điểm $M$ nằm trên mặt phẳng $(Oxz)$ sao cho độ dài vectơ $\\overrightarrow{MA}+\\overrightarrow{MB}$ lớn nhất.', '$M$ thuộc $(Oxz)$ sao cho $|\\overrightarrow{MA}+\\overrightarrow{MB}|$ nhỏ nhất.', False),
          ("Đường thẳng $AD'$ và $DC'$ cách nhau lớn hơn $2$.", "Đường thẳng $AD'$ và $DC'$ cách nhau nhỏ hơn $2$.", False),
          ('Người ở $B(1;2;0)$ không thấy đèn.', 'Người ở $B(1;2;0)$ thấy đèn.', False),
          ('Đoạn $CO$ là khoảng cách từ $C$ đến $(BDD)$.', 'Khoảng cách từ $C$ đến $(BDD)$ bằng đoạn $CO$.', False)]
    sai = [(a, b) for a, b, k in md if (day_tu(a) == day_tu(b)) is not k]
    assert not sai, [(a, day_tu(a), day_tu(b)) for a, b in sai]
    d_ = {'y': '_', 'C': 'C.TT.CAT', 'O': None, 'chu': 'Tính $V$.'}
    assert so_hoi('Tính $V$', d_)[0] == DAT and so_hoi('Tính $S$.', d_)[0] == DOC
    # 3. bộ t4c: chép đúng bài mốc thì không bài nào trượt; sửa hỏng thì không bài nào đạt
    B = bl.rows(check_cau.tep_bo('t4c')[0])
    giu = {b['ma']: {'so_lieu': b['so_lieu']} for b in B}
    goc = {b['ma']: tu_bench(b) for b in B}
    r0 = {b['ma']: so_bai(goc[b['ma']], b, giu[b['ma']]) for b in B}
    assert not (t := {m: r['ly_do'] for m, r in r0.items() if r['ket_qua'] == TRUOT}), t
    n0 = Counter(r['ket_qua'] for r in r0.values())
    assert n0[DAT] >= 0.6 * len(B), (n0, [(m, r['ly_do']) for m, r in r0.items() if r['ket_qua'] != DAT])
    by, n = {b['ma']: b for b in B}, Counter()

    def hong(ten, sua, ket=TRUOT, chon=lambda b: True):
        for ma, b in by.items():
            if not chon(b):
                continue
            c = copy.deepcopy(goc[ma])
            if sua(c, b) is False:
                continue
            r = so_bai(c, b, giu[ma])
            assert r['ket_qua'] == ket, (ten, ma, r)
            n[ten] += 1
        assert n[ten], ten
    kq = lambda c, i=0: c['y'][i]['ket_qua']
    la = lambda f: lambda b: b['loai_cau'] == f

    def doi_chu(c, b):  # trắc nghiệm chọn phương án khác giá trị
        khac = [x for x in 'ABCD' if so_dap(c['lua_chon']['ABCD'.index(x)], bo_chu(b['lua_chon']['ABCD'.index(b['dap_an'])]), b['dang_chinh']) is False]
        return khac and kq(c).update(gia_tri=khac[0]) or bool(khac)

    def dao(c, b):  # xáo phương án: chữ cái khác, giá trị như cũ -> không được trượt
        i = 'ABCD'.index(kq(c)['gia_tri'])
        c['lua_chon'] = c['lua_chon'][1:] + c['lua_chon'][:1]
        kq(c)['gia_tri'] = 'ABCD'[(i - 1) % 4]
    for b in filter(la('TN'), B):
        c = copy.deepcopy(goc[b['ma']])
        dao(c, b)
        assert so_bai(c, b, giu[b['ma']])['ket_qua'] == r0[b['ma']]['ket_qua'], b['ma']
        n['xáo phương án vẫn như cũ'] += 1
    hong('trắc nghiệm chọn sai', doi_chu, chon=la('TN'))
    hong('hai phương án cùng giá trị', lambda c, b: so_dap(c['lua_chon'][0], c['lua_chon'][0] + ' ') and mot_gia_tri(chuan(c['lua_chon'][0])) is not None
         and mot_gia_tri(chuan(c['lua_chon'][0]))[0] == 'so' and c['lua_chon'].__setitem__(1, '$' + chuan(c['lua_chon'][0]).split('=')[-1] + '+0$') is None and 'cm' not in c['lua_chon'][0], chon=la('TN'))
    hong('trả lời ngắn sai số', lambda c, b: kq(c)['kieu'] == 'so' and kq(c).update(gia_tri='987') is None, chon=la('TLN'))
    hong('đúng / sai lật một ý', lambda c, b: kq(c, 1).update(gia_tri={'Đ': 'S', 'S': 'Đ'}[kq(c, 1)['gia_tri']]), chon=la('DS'))
    hong('tự luận sai biểu thức', lambda c, b: b['y'][0]['A'] == 'A.TINH' and mot_gia_tri(chuan(kq(c)['gia_tri']), b['dang_chinh']) is not None and kq(c).update(gia_tri='$97$' if ';' not in kq(c)['gia_tri'] else '$(9;9;7)$') is None,
         chon=lambda b: b['loai_cau'] == 'TL' and not b['dang_chinh'].endswith('.PT'))
    hong('kết luận không có đáp án', lambda c, b: c.update(ket_luan={'ma': 'khong-co-dap-an', 'ly_do': 'x', 'de_nghi': ''}, de='', y=[], lua_chon=[]))
    hong('kết luận thiếu dữ kiện', lambda c, b: c.update(ket_luan={'ma': 'thieu-du-kien', 'ly_do': 'x', 'de_nghi': ''}, de='', y=[], lua_chon=[]))
    hong('đổi loại câu', lambda c, b: c.update(loai_cau='TL', lua_chon=[]) or kq(c).update(kieu='bieu-thuc', gia_tri='$a$'), chon=la('TN'))
    hong('sai khuôn', lambda c, b: c.update(la=1))
    so_le = lambda b: any(g is not None and not re.search(r'[A-Z]', re.sub(r'\\[A-Za-z]+', '', v)) and ma_gt(v) for v, g in ((v, gia_tri(v)) for _, v in nguyen_tu(b['so_lieu'])))
    ma_gt = lambda v: re.search(r'[2-9]', v)

    def mat_so(c, b):
        c['de'] = re.sub(r'[2-9]', '1', c['de'])
        for y in c['y']:
            y['noi_dung'] = re.sub(r'[2-9]', '1', y['noi_dung'])
    hong('mất số liệu', mat_so, chon=so_le)
    # đổi điều hỏi: không được đạt
    for b in B:
        if b['loai_cau'] != 'DS' and b['so_y'] == 1:
            c = copy.deepcopy(goc[b['ma']])
            c['de'] = b['gia_thiet'] + ' Tính chu vi tam giác $XYZ$.'
            assert so_bai(c, b, giu[b['ma']])['dieu_hoi'] == DOC, b['ma']
            n['đổi điều hỏi phải để người đọc'] += 1
    # ý chứng minh không bao giờ tự đạt
    cm = [b['ma'] for b in B if any(y['A'] == 'A.CM' for y in b['y'])]
    assert cm and all(r0[m]['ket_qua'] == DOC for m in cm)
    # bài bẫy: kết luận đúng thì để người đọc lí do, bịa đáp án thì trượt
    b = B[0]
    bay = {'khuon': 'cau.v1_1', 'ket_luan': {'ma': 'thieu-du-kien', 'ly_do': 'chưa biết chiều cao', 'de_nghi': 'cho chiều cao'}, 'loai_cau': 'TN', 'lop': 11, 'de': '', 'y': [],
           'lua_chon': [], 'kiem_may': {'don_vi': 'so', 'diem': [], 'hoi': []}, 'chua_chac': []}
    assert so_bai(bay, None, {'so_lieu': []}, 'thieu-du-kien')['ket_qua'] == DOC
    assert so_bai(goc[b['ma']], b, giu[b['ma']], 'thieu-du-kien')['ket_qua'] == TRUOT and so_bai(None, b, giu[b['ma']])['ket_qua'] == TRUOT
    # câu viết lại đúng thì đạt; hỏi sang đường khác thì không
    d = next(b for b in B if b['ma'] == 'D009')
    c = copy.deepcopy(goc['D009'])
    c['de'] = "Cho lăng trụ đứng $ABC.A'B'C'$, đáy $ABC$ đều có cạnh bằng $a$ và $AA'=\\sqrt{3}a$. Tính số đo góc tạo bởi $AB'$ và mặt phẳng $(ABC)$."
    g9 = giu['D009'] | {'dieu_hoi': ["góc giữa AB' và (ABC)"]}
    assert so_bai(c, d, g9)['ket_qua'] == DAT, so_bai(c, d, g9)
    c['de'] = c['de'].replace("bởi $AB'$", "bởi $AC'$")
    assert so_bai(c, d, g9)['ket_qua'] == DOC
    # 4. cả run
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        for x in ('M', 'S'):
            (t / x / 'out').mkdir(parents=True)
        for b in B[:10]:
            (t / 'S' / 'out' / f"{b['ma']}.json").write_text(json.dumps(goc[b['ma']], ensure_ascii=False), encoding='utf-8')
        (t / 'S' / 'out' / 'D001.json').write_text('{hỏng', encoding='utf-8')
        (t / 'M' / 'out' / 'D004.json').write_text('{"can_hoi": ["?"]}', encoding='utf-8')
        (t / 'S' / 'meta.json').write_text(json.dumps({'phep_do': 'soan', 'bo': 't4c', 'nguon_run': 'M', 'bo_qua': [{'ma': 'D011', 'ly_do': 'x'}]}))
        yc = [{'ma': b['ma'], 'giu_nguyen': giu[b['ma']]} for b in B[:11]]
        res = so_run(t, 'S', yc, t)  # thư mục chuẩn trống
        J = json.loads((t / 'S' / 'so_t4.json').read_text(encoding='utf-8'))
        assert J['dem_chuan'] is None and 'KHÔNG CÓ TỆP ĐÁP ÁN CHUẨN (CHUAN-T4C.jsonl)' in (t / 'S' / 'SO-T4.md').read_text(encoding='utf-8')
        assert len(res) == 11 and res['D001']['ket_qua'] == res['D011']['ket_qua'] == TRUOT and res['D004']['mo_ta_hoi_lai'] and '| Cả bộ |' in (t / 'S' / 'SO-T4.md').read_text(encoding='utf-8')
    # 5. đáp án chuẩn: giu, sua, bay, bo, thiếu dòng
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        for x in ('M', 'S'):
            (t / x / 'out').mkdir(parents=True)
        tl = [b for b in B if b['loai_cau'] == 'TL' and b['so_y'] == 1 and r0[b['ma']]['ket_qua'] == DAT and mot_gia_tri(chuan(goc[b['ma']]['y'][0]['ket_qua']['gia_tri']), b['dang_chinh'])][:5]
        ds = next(b for b in B if b['loai_cau'] == 'DS' and r0[b['ma']]['ket_qua'] == DAT)
        assert len(tl) == 5
        for b in [*tl, ds]:
            (t / 'S' / 'out' / f"{b['ma']}.json").write_text(json.dumps(goc[b['ma']], ensure_ascii=False), encoding='utf-8')
        cau = lambda b: goc[b['ma']]['y'][0]['ket_qua']['gia_tri']
        lat = {y['id']: {'Đ': 'S', 'S': 'Đ'}[y['ket_qua']['gia_tri']] if y['id'] == 'a' else y['ket_qua']['gia_tri'] for y in goc[ds['ma']]['y']}
        dong = lambda b, tr, x: json.dumps({'ma': b['ma'], 'dap_an_tai_lieu': None, 'dap_an_chuan': x, 'trang_thai': tr}, ensure_ascii=False)
        (t / 'CHUAN-T4-a.jsonl').write_text('\n'.join([dong(tl[0], 'giu', cau(tl[0])), dong(tl[1], 'sua', '$9999$'), dong(tl[2], 'bay', 'phải chỉ ra chỗ hỏng')]) + '\n', encoding='utf-8')
        (t / 'CHUAN-T4-b.jsonl').write_text('\n'.join([dong(tl[3], 'bo', None), dong(ds, 'sua', lat)]) + '\n', encoding='utf-8')
        c4, tep, _ = doc_chuan('t4', t)
        assert len(c4) == 5 and tep == ['CHUAN-T4-a.jsonl', 'CHUAN-T4-b.jsonl']
        (t / 'CHUAN-T4C.jsonl').write_text((t / 'CHUAN-T4-a.jsonl').read_text(encoding='utf-8') + (t / 'CHUAN-T4-b.jsonl').read_text(encoding='utf-8'), encoding='utf-8')
        (t / 'S' / 'meta.json').write_text(json.dumps({'phep_do': 'soan', 'bo': 't4c', 'nguon_run': 'M', 'bo_qua': []}))
        res = so_run(t, 'S', [{'ma': b['ma'], 'giu_nguyen': giu[b['ma']]} for b in [*tl, ds]], t)
        kq5 = [res[b['ma']]['ket_qua'] for b in [*tl, ds]]
        assert kq5 == [DAT, TRUOT, TRUOT, 'bỏ theo chuẩn', 'chưa có chuẩn', TRUOT], kq5
        assert all(res[b['ma']]['tai_lieu'] == DAT for b in [*tl, ds])
        J = json.loads((t / 'S' / 'so_t4.json').read_text(encoding='utf-8'))
        assert J['dem_tai_lieu']['Bài'] == 6 and J['dem_chuan'] == {'Đạt': 1, 'Trượt': 3, 'Cần người đọc': 0, 'Bài': 4}, J['dem_chuan']
        # bài sửa: AI ra đúng đáp án chuẩn thì đạt dù lệch tài liệu; bài bẫy: nêu lí do thì để người đọc
        b = tl[1]
        assert so_bai(goc[b['ma']], b, giu[b['ma']], chuan_={'trang_thai': 'sua', 'dap_an_chuan': cau(b)})['ket_qua'] == DAT
        assert so_bai(bay, b, giu[b['ma']], chuan_={'trang_thai': 'bay', 'dap_an_chuan': 'x'})['ket_qua'] == DOC
        assert so_bai(goc[b['ma']], b, giu[b['ma']], chuan_={'trang_thai': 'sua', 'dap_an_chuan': 'can-nguoi-doc'})['ket_qua'] == DOC
    # 6. run soạn từ ảnh: mã có đuôi, ảnh rớt trước bước soạn vẫn trong mẫu số
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        b = next(b for b in B if r0[b['ma']]['ket_qua'] == DAT)
        for x in ('M', 'S/in', 'S/out'):
            (t / x).mkdir(parents=True)
        for ma in (b['ma'], b['ma'] + '__che2'):
            (t / 'S' / 'in' / f'{ma}.json').write_text('{}', encoding='utf-8')
            (t / 'S' / 'out' / f'{ma}.json').write_text(json.dumps(goc[b['ma']], ensure_ascii=False), encoding='utf-8')
        rot = B[0]['ma'] if B[0] is not b else B[1]['ma']
        meta = {'phep_do': 'soan', 'bo': 'anh', 'tu_anh': True, 'nguon_run': 'M', 'bo_qua': [{'ma': rot, 'ly_do': 'x'}]}
        (t / 'S' / 'meta.json').write_text(json.dumps(meta), encoding='utf-8')
        (t / 'CHUAN-ANH-DAPSO.jsonl').write_text(json.dumps({'ma': b['ma'], 'dap_an_tai_lieu': None, 'dap_an_chuan': None, 'trang_thai': 'giu'}) + '\n', encoding='utf-8')
        that = check_cau.tep_bo
        check_cau.tep_bo = lambda bo=None: that('t4c' if bo == 'anh' else bo)
        try:
            res = so_run(t, 'S', thu_muc_chuan=t)
        finally:
            check_cau.tep_bo = that
        assert res[b['ma']]['ket_qua'] == res[b['ma'] + '__che2']['ket_qua'] == DAT, res
        assert res[rot]['tai_lieu'] == TRUOT and len(res) == 3
    print(f'so đáp số: {len(ca)} cặp ({sum(k is False for *_, k in ca)} phải lệch, {sum(k is None for *_, k in ca)} phải để người đọc); số liệu: {len(sl)} ca; mệnh đề: {len(md)} cặp; đáp án chuẩn giu / sua / bay / bo / thiếu dòng / thiếu tệp đều kiểm')
    print(f't4c chép đúng bài gốc: {dict(n0)}, không bài nào trượt; {len(cm)} bài có ý chứng minh đều để người đọc')
    print('ca phải bắt: ' + ' · '.join(f'{k} {v}' for k, v in n.items()))
    print('so_t4 selftest: ĐẠT')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('run', nargs='?')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        selftest()
    elif a.run:
        so_run(bl.RUNS, a.run)
    else:
        ap.error('cần: <run soạn> hoặc --selftest')
