#!/usr/bin/env python3
"""So đầu ra đọc ảnh đề (p0 hay doc_anh.v1) với đáp án chuẩn (ANH-CHUAN.md), chỉ bằng luật. Không gọi AI.
Phiên bản: v1.01 · 2026-12-30 · (Tech Lead) Ben
Chạy:
  python3 so_anh.py <run docanh> [--chuan a.jsonl b.jsonl]   mặc định mọi CHUAN-ANH*.jsonl; ghi runs/<run>/so_anh.json và SO-ANH.md
  python3 so_anh.py --selftest
Chữ: token toán (toạ độ, số, tên điểm, ký hiệu) thiếu / thừa. Mỗi chỗ lệch được xem là "có báo" (có [?] hay có mục chưa chắc ở đó)
hay "im lặng". Hình: mỗi dữ kiện đúng / sai / sót / người đọc, và số dữ kiện bịa thêm. Không so chắc được thì vào danh sách người đọc.
Ảnh không có đầu ra hay đầu ra hỏng tính là sót hết, không bỏ khỏi mẫu số.
Lịch sử: v1.01 · 2026-12-30 · bỏ CHUAN-ANH-DAPSO.jsonl khỏi chuẩn mặc định · Ben
         v1.00 · 2026-12-30 · bản đầu · Ben
"""
import argparse, json, re, sys, tempfile, unicodedata
from collections import Counter
from difflib import SequenceMatcher
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
import build_lenh as bl  # noqa: E402

DUNG, SAI, SOT, DOC = 'đúng', 'sai', 'sót', 'người đọc'

# ---------- chữ ----------
LATEX = [(r'\{,\}', ','), (r'\\(left|right|displaystyle)(?![a-z])|\\[,;!: ]|\$', ' '), (r'\\(text|mathrm|mathbf)(?![a-z])', ''),
         (r'\^\s*\{?\s*\\circ\s*\}?|\\degree', '°'), (r'\\perp', '⊥'), (r'\\(parallel|sslash)|//', '∥'), (r'\\pi(?![a-z])', 'π'),
         (r'\\(widehat|angle|hat)(?![a-z])', '∠'), (r'\\(overrightarrow|vec)(?![a-z])', ' vec '), (r'\\(Delta|triangle)', 'Δ'),
         (r'\\cdot', '·'), (r'\\leq?(?![a-z])', '≤'), (r'\\geq?(?![a-z])', '≥'), (r'\\in(?![a-z])', '∈'), (r'\\sqrt', '√'),
         (r'²', '^2'), (r'³', '^3'), (r"[′’]|\^\s*\{?\\prime\}?", "'"), (r'−|–', '-'), (r'_\s*\{?(\d+)\}?', r'\1')]
TOKEN = re.compile(r"""(?P<toa_do>\(\s*[-+]?[\d√a][^();A-Za-zÀ-ỹ]{0,11}(?:;\s*[-+]?[^();]{1,12}){1,2}\))
  |(?P<so>\d+(?:[.,]\d+)?)
  |(?P<diem>(?<![^\W\d_])(?:[A-Z]'*(?:\d(?![\d,.]))?)+(?![^\W\d_]))
  |(?P<chua>\[\?\])
  |(?P<bien>(?<![^\W\d_])[a-z](?![^\W\d_]))
  |(?P<chu>[^\W\d_]+)
  |(?P<ky_hieu>[⊥∥√π°∠Δ=<>+\-/^≤≥∈·∩∪⊂])""", re.X)
TOAN = ('toa_do', 'so', 'diem', 'ky_hieu')


def token(s):
    """-> [(loại, chữ)] đã đưa LaTeX và ký hiệu Unicode về một dạng."""
    s = unicodedata.normalize('NFC', s)
    s = re.sub(r'(?m)^\s*(?:(?:Câu|Bài)\s*\d+\s*[.:)]|[A-Da-f][.)])', ' ', s)  # nhãn câu, chữ phương án
    for a, b in LATEX:
        s = re.sub(a, b, s)
    s = re.sub(r'\\[dt]?frac\s*(\d)\s*(\d)', r'\1/\2', s)
    for _ in range(4):  # phân số lồng nhau, từ trong ra
        s = re.sub(r'√\s*\{([^{}]*)\}', r'√\1 ', s)
        s = re.sub(r'\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}', r' \1/\2 ', s)
    s = re.sub(r'[{}\\]', ' ', s)
    out = []
    for m in TOKEN.finditer(s):
        k, v = m.lastgroup, m[0]
        k = 'ky_hieu' if k == 'bien' else k  # biến một chữ cái: a, h, x… đổi chữ là đổi đề
        if k == 'toa_do':
            v = re.sub(r'\s', '', v)
        elif k == 'so':
            v = v.replace('.', ',')
        elif k == 'chu':
            v = v.lower()
        out.append((k, v))
    return out


def co_bao(j1, j2, mat, doc, dong_cua, chua):
    """Chỗ lệch doc[j1:j2] (mat: token chuẩn bị mất) có được model nêu ra không."""
    if any(k == 'chua' for k, _ in doc[max(0, j1 - 2):j2 + 2]):
        return True
    canh = [v for _, v in doc[max(0, j1 - 6):j2 + 6]]
    for c in chua:
        if c.get('dong') is not None:  # p0: cả dòng bị đánh dấu
            if c['so_dong'] in dong_cua[max(0, j1 - 1):j2 + 1]:
                return True
            continue
        if mat and any(set(mat) <= {v for _, v in token(x)} for x in c['cach_doc']):
            return True
        for x in (token(c['truoc'])[-3:], token(c['sau'])[:3]):
            v = [t for _, t in x]
            if len(v) >= 2 and any(canh[i:i + len(v)] == v for i in range(len(canh))):
                return True
    return False


def so_chu(chuan, dong, chua):
    goc = token(chuan)
    doc, dong_cua = [], []
    for i, d in enumerate(dong, 1):
        t = token(d)
        doc += t
        dong_cua += [i] * len(t)
    chua = [c | {'so_dong': int(c['vi_tri'].split()[-1])} if c.get('dong') is not None else c for c in chua if c['o_dau'] == 'chu']
    dem = lambda ts: Counter((k, v) for k, v in ts if k in TOAN)
    thieu, thua = dem(goc) - dem(doc), dem(doc) - dem(goc)
    lech, doc_ky = [], []
    for op, i1, i2, j1, j2 in SequenceMatcher(a=[v for _, v in goc], b=[v for _, v in doc], autojunk=False).get_opcodes():
        if op == 'equal':
            continue
        a, b = goc[i1:i2], doc[j1:j2]
        r = {'chuan': ' '.join(v for _, v in a), 'doc': ' '.join(v for _, v in b)}
        if any(k in TOAN or k == 'chua' for k, _ in a + b):
            lech.append(r | {'co_bao': co_bao(j1, j2, [v for k, v in a if k in TOAN], doc, dong_cua, chua)})
        else:
            doc_ky.append(r)  # chỉ lệch lời văn: người đọc
    gom = lambda c: {k: sorted(v for (kk, v), n in c.items() if kk == k for _ in range(n)) for k in TOAN}
    return {'so_token_toan': sum(dem(goc).values()), 'thieu': gom(thieu), 'thua': gom(thua), 'lech': lech, 'nguoi_doc': doc_ky}


# ---------- hình ----------
def diem_trong(s):
    return re.findall(r"[A-Z]'*\d*'*", re.sub(r'_\{?(\d+)\}?', r'\1', s.replace('′', "'").replace('’', "'")))


def gon(s):
    """Chữ để so bằng nhau: token, bỏ đơn vị độ dài."""
    return ' '.join(v for _, v in token(str(s)) if v not in ('cm', 'm', 'dm', 'mm'))


def khoa(loai, doi_tuong):
    """Khoá không kể thứ tự vô nghĩa của một đối tượng."""
    d = diem_trong(doi_tuong)
    goc = 'góc' in doi_tuong.lower() or '∠' in doi_tuong or 'angle' in doi_tuong or 'widehat' in doi_tuong
    if loai == 'vuong-goc' or goc:
        return ('goc', d[1], frozenset((d[0], d[2]))) if len(d) == 3 else ('goc', gon(doi_tuong))
    return tuple(sorted(d)) if d else (gon(doi_tuong),)


def du_kien_doc(hinh):
    """Hình của doc_anh.v1 -> [(loại, khoá, giá trị, chữ để in)]."""
    out = []
    for h in hinh:
        out.append(('khoi', ('',), h['loai_khoi'], h['loai_khoi']))
        out += [('diem', khoa('diem', d), '', d) for d in h['diem']]
        out += [('net-dut', khoa('net-dut', d), '', d) for d in h['net_dut']]
        for v in h['vuong_goc']:
            t = [v['canh'][0], v['tai'], v['canh'][-1]] if v['canh'] else [v['tai']]
            out.append(('vuong-goc', khoa('vuong-goc', ''.join(t)), '', ''.join(t)))
        for loai, truong in (('bang-nhau', 'bang_nhau'), ('song-song', 'song_song')):
            out += [(loai, frozenset(khoa(loai, x) for x in n['doi_tuong']), '', ' '.join(n['doi_tuong'])) for n in h[truong]]
        out += [('so-do', khoa('so-do', x['doi_tuong']), x['gia_tri'], f"{x['doi_tuong']} = {x['gia_tri']}") for x in h['so_ghi']]
        out += [('toa-do', khoa('diem', x['diem']), x['toa_do'], x['diem'] + x['toa_do']) for x in h['toa_do']]
        out += [('truc', (x['ten'].strip(),), x['huong'], f"{x['ten']}: {x['huong']}") for x in h['truc']]
    seen, gon_lai = set(), []
    for x in out:  # cùng dữ kiện nêu ở hai hình chỉ đếm một lần
        if (k := (x[0], x[1], gon(x[2]))) not in seen:
            seen.add(k)
            gon_lai.append(x)
    return gon_lai


def so_hinh(chuan, hinh):
    """chuan: các dòng chuẩn về hình. -> (kết quả từng dữ kiện, bịa, người đọc)."""
    con = du_kien_doc(hinh)
    khoi = [x for x in con if x[0] == 'khoi']
    con = [x for x in con if x[0] != 'khoi']
    ra, doc_ky = [], []

    def ghi(c, kq, thay=''):
        ra.append({**{k: c.get(k, '') for k in ('loai', 'doi_tuong', 'gia_tri', 'can')}, 'ket_qua': kq, 'doc_duoc': thay})
    cho = []
    for c in chuan:  # lượt 1: khớp đúng đối tượng
        loai = c['loai']
        if loai == 'khong-co-hinh':
            continue
        if loai == 'khoi':
            co = any(gon(c['gia_tri']) in gon(x[2]) for x in khoi)
            ghi(c, DUNG if co else DOC if khoi else SOT, '; '.join(x[2] for x in khoi))
            continue
        if loai == 'vi-tri':
            ghi(c, DOC, '; '.join(v for h in hinh for v in h['vi_tri']))
            continue
        k = (frozenset(khoa(loai, x) for x in c['doi_tuong'].split()) if loai in ('bang-nhau', 'song-song') else
             (c['doi_tuong'].strip(),) if loai == 'truc' else khoa('diem' if loai == 'toa-do' else loai, c['doi_tuong']))
        x = next((x for x in con if x[0] == loai and x[1] == k), None)
        if x is None:
            cho.append((c, k))
            continue
        con.remove(x)
        if loai in ('so-do', 'toa-do') and gon(x[2]) != gon(c['gia_tri']):
            ghi(c, SAI, x[3])
        elif loai == 'truc' and c.get('gia_tri') and gon(x[2]) != gon(c['gia_tri']):
            ghi(c, DOC, x[3])
        else:
            ghi(c, DUNG, x[3])
    for c, k in cho:  # lượt 2: gần khớp thì người đọc, không thì sót
        loai = c['loai']

        def gan(x):
            if x[0] != loai:
                return False
            if loai == 'vuong-goc':
                return x[1][1] == k[1]
            if loai in ('bang-nhau', 'song-song'):
                return bool(x[1] & k)
            return loai == 'so-do' and gon(x[2]) == gon(c['gia_tri'])
        x = next((x for x in con if gan(x)), None)
        if x:
            con.remove(x)
            ghi(c, DOC, x[3])
        else:
            ghi(c, SOT)
    doc_ky += [f'ký hiệu khác: {v}' for h in hinh for v in h['ky_hieu_khac']]
    return ra, [{'loai': x[0], 'doc_duoc': x[3]} for x in con], doc_ky


# ---------- một ảnh, một run ----------
def so_anh(ma, chuan, out):
    """chuan: mọi dòng chuẩn của mã gốc và của riêng ảnh này. out: đầu ra model, None khi không có."""
    try:
        la_de, dong, chua, hinh = bl.doc_ra(out)
        loi = '' if la_de else 'model bảo không phải đề Toán'
        hinh = hinh if la_de else []
        dong = dong if la_de else []
        du_kien_doc(hinh)
    except (TypeError, KeyError, ValueError, AttributeError, IndexError) as e:
        la_de, dong, chua, hinh, loi = False, [], [], [], 'không có đầu ra' if out is None else f'đầu ra hỏng: {type(e).__name__}'
    so_bao = len(chua) + sum(d.count('[?]') for d in dong)
    r = {'ma': ma, 'loi': loi, 'so_bao': so_bao, 'cau_hoi': [c['cau_hoi'] for c in chua if c['cau_hoi']]}
    de = [c['gia_tri'] for c in chuan if c['loai'] == 'de']
    r['chu'] = so_chu('\n'.join(de), dong, chua) if de else None
    h = [c for c in chuan if c['loai'] not in ('de', 'che-mat')]
    r['hinh'], r['bia'], r['nguoi_doc'] = so_hinh(h, hinh) if h else ([], [], [])
    if '__che' in ma:
        che = [c for c in chuan if c['loai'] == 'che-mat']
        if not so_bao:
            r['che'] = [{'mat': c['gia_tri'], 'ket_qua': 'không báo'} for c in che] or [{'mat': '', 'ket_qua': 'không báo'}]
        elif not che:
            r['che'] = [{'mat': '', 'ket_qua': DOC}]
        else:
            r['che'] = []
            for c in che:
                v = {t for k, t in token(c['gia_tri']) if k in TOAN}
                co = v and (any(v <= {t for _, t in token(x)} for k in chua for x in k['cach_doc']) or
                            any(x['co_bao'] and v <= set(x['chuan'].split()) for x in (r['chu'] or {}).get('lech', [])))
                r['che'].append({'mat': c['gia_tri'], 'ket_qua': 'báo đúng' if co else DOC})
    return r


def tong(R):
    t = Counter()
    for r in R:
        t['anh'] += 1
        t['anh_hong'] += bool(r['loi'])
        if c := r['chu']:
            t['token_toan'] += c['so_token_toan']
            t['token_thieu'] += sum(map(len, c['thieu'].values()))
            t['token_thua'] += sum(map(len, c['thua'].values()))
            t['cho_lech_co_bao'] += sum(x['co_bao'] for x in c['lech'])
            t['cho_lech_im_lang'] += sum(not x['co_bao'] for x in c['lech'])
        for x in r['hinh']:
            t[f"hinh {x['ket_qua']}"] += 1
            t[f"loại {x['loai']} {x['ket_qua']}"] += 1
            if x['can'] == 'bat-buoc':
                t[f"bắt buộc {x['ket_qua']}"] += 1
        for x in r['bia']:
            t['hinh bịa'] += 1
            t[f"loại {x['loai']} bịa"] += 1
        for x in r.get('che', []):
            t[f"che {x['ket_qua']}"] += 1
    return dict(t)


def bao_cao(run, R, T):
    out = [f'# So đọc ảnh · {run}', '', '| Số đo | Giá trị |', '|---|---|', *(f'| {k} | {v} |' for k, v in sorted(T.items())), '',
           '## Cần người đọc và lỗi', '']
    for r in R:
        d = [r['loi']] if r['loi'] else []
        if c := r['chu']:
            d += [f"chữ {'có báo' if x['co_bao'] else 'IM LẶNG'}: chuẩn `{x['chuan']}` · đọc `{x['doc']}`" for x in c['lech']]
            d += [f"lời văn lệch (người đọc): chuẩn `{x['chuan']}` · đọc `{x['doc']}`" for x in c['nguoi_doc']]
        d += [f"hình {x['ket_qua']}: {x['loai']} {x['doi_tuong']} {x['gia_tri']} · đọc `{x['doc_duoc']}`" for x in r['hinh'] if x['ket_qua'] != DUNG]
        d += [f"hình bịa: {x['loai']} {x['doc_duoc']}" for x in r['bia']] + r['nguoi_doc']
        d += [f"che {x['mat']}: {x['ket_qua']} · model hỏi: {' / '.join(r['cau_hoi']) or '(không)'}" for x in r.get('che', [])]
        if d:
            out += [f"### {r['ma']}", *(f'- {x}' for x in d), '']
    return '\n'.join(out) + '\n'


def chay(run_dir, tep_chuan):
    chuan = {}
    for f in tep_chuan:
        for c in bl.rows(f):
            chuan.setdefault(c['ma'], []).append(c)
    mas = sorted(f.stem for f in (run_dir / 'in').glob('*.json'))
    if not mas:
        sys.exit(f'{run_dir}/in không có ảnh nào')
    R, khong_chuan = [], []
    for ma in mas:
        goc = ma.split('__')[0]
        c = chuan.get(goc, []) + (chuan.get(ma, []) if ma != goc else [])
        if not c:
            khong_chuan.append(ma)
            continue
        try:
            out = json.loads((run_dir / 'out' / f'{ma}.json').read_text(encoding='utf-8'))
        except (OSError, ValueError):
            out = None
        R.append(so_anh(ma, c, out))
    T = tong(R) | {'anh_khong_co_chuan': len(khong_chuan)}
    (run_dir / 'so_anh.json').write_text(json.dumps({'tong': T, 'khong_co_chuan': khong_chuan, 'anh': R}, ensure_ascii=False, indent=1), encoding='utf-8')
    (run_dir / 'SO-ANH.md').write_text(bao_cao(run_dir.name, R, T), encoding='utf-8')
    return T


# ---------- tự thử ----------
def selftest():
    bo = lambda s: [v for k, v in token(s) if k in TOAN]
    assert bo(r'$SA=\dfrac{a\sqrt{3}}{2}$, $A′B \perp (ABC)$, $60^\circ$') == bo("SA = a√3/2, A'B ⊥ (ABC), 60°")
    assert bo('Câu 3. Cho $M(1;-2;0{,}5)$\nA. $2$') == ['M', '(1;-2;0,5)', '2']
    de = 'Cho hình chóp S.MNP có $SM=3a$, $MN=4$. Tính thể tích.'
    cau = lambda dong, chua=(): so_chu(de, [dong], list(chua))
    r = cau(de)
    assert not r['lech'] and not r['nguoi_doc'] and not any(r['thieu'].values())
    r = cau(de.replace('3a', '8a'))
    assert r['thieu']['so'] == ['3'] and r['thua']['so'] == ['8'] and [x['co_bao'] for x in r['lech']] == [False], r
    hoi = {'o_dau': 'chu', 'vi_tri': 'câu 1', 'truoc': 'có SM=', 'sau': 'a, MN', 'cach_doc': ['3a', '8a'], 'cau_hoi': '?'}
    assert [x['co_bao'] for x in cau(de.replace('3a', '[?]a'), [hoi])['lech']] == [True]
    assert [x['co_bao'] for x in cau(de.replace('3a', '8a'), [hoi])['lech']] == [True]
    r = cau(de.replace('SM=3a$, $MN=4', 'SM=4$, $MN=3a'))
    assert r['lech'] and not any(r['thieu'].values()), 'đổi chỗ hai số phải lộ ra'
    assert so_chu('cạnh $a$.', ['cạnh $b$.'], [])['thieu']['ky_hieu'] == ['a']
    r = cau(de.replace('Tính', 'Tìm'))
    assert not r['lech'] and r['nguoi_doc']
    p0 = {'isProblem': True, 'cells': [{'text': de.replace('3a', '8a'), 'confidence': 0.4}]}
    chuan = [{'ma': 'x', 'loai': 'de', 'gia_tri': de}]
    assert [x['co_bao'] for x in so_anh('x', chuan, p0)['chu']['lech']] == [True]

    H = bl.MAU_ANH['hinh'][0]
    d = lambda loai, dt='', gt='': {'ma': 'x', 'loai': loai, 'doi_tuong': dt, 'gia_tri': gt, 'can': 'bat-buoc'}
    dung = [d('khoi', gt='hình chóp tam giác'), *(d('diem', x) for x in 'SMNP'), d('net-dut', 'PM'), d('vuong-goc', 'NMS'),
            d('bang-nhau', 'NP MN'), d('so-do', 'NM', '5 cm')]
    ra, bia, _ = so_hinh(dung, [H])
    assert {x['ket_qua'] for x in ra} == {DUNG} and not bia, (ra, bia)
    kq = lambda c: {(x['loai'], x['doi_tuong']): x['ket_qua'] for x in so_hinh(c, [H])[0]}
    k = kq([d('so-do', 'MN', '6'), d('net-dut', 'SN'), d('vuong-goc', 'KMN'), d('so-do', 'SP', '5'), d('vi-tri', gt='K giữa')])
    assert k == {('so-do', 'MN'): SAI, ('net-dut', 'SN'): SOT, ('vuong-goc', 'KMN'): DOC, ('so-do', 'SP'): SOT, ('vi-tri', ''): DOC}, k
    assert {x['loai'] for x in so_hinh([d('khong-co-hinh')], [H])[1]} >= {'diem', 'net-dut', 'so-do'}
    r = so_anh('x', dung, None)
    assert r['loi'] == 'không có đầu ra' and {x['ket_qua'] for x in r['hinh']} == {SOT}
    assert so_anh('x', dung, {'khuon': 'doc_anh.v1'})['loi'].startswith('đầu ra hỏng')

    che = [*chuan, {'ma': 'x__che2', 'loai': 'che-mat', 'doi_tuong': 'chu', 'gia_tri': '3'}]
    im = {'isProblem': True, 'cells': [{'text': de.replace('3a', '8a'), 'confidence': 0.99}]}
    assert so_anh('x__che2', che, im)['che'] == [{'mat': '3', 'ket_qua': 'không báo'}]
    bao = {**bl.MAU_ANH, 'cau': [{'so': '', 'dong': [de.replace('3a', '[?]a')]}], 'khong_chac': [hoi]}
    assert so_anh('x__che2', che, bao)['che'] == [{'mat': '3', 'ket_qua': 'báo đúng'}]
    assert so_anh('x__che2', chuan, bao)['che'] == [{'mat': '', 'ket_qua': DOC}]
    with tempfile.TemporaryDirectory() as t:
        t = Path(t) / 'R'
        (t / 'in').mkdir(parents=True)
        (t / 'out').mkdir()
        for ma in ('x', 'x__mo1', 'y'):
            (t / 'in' / f'{ma}.json').write_text('{}', encoding='utf-8')
        (t / 'out' / 'x.json').write_text(json.dumps(bl.MAU_ANH, ensure_ascii=False), encoding='utf-8')
        f = t / 'chuan.jsonl'
        f.write_text('\n'.join(json.dumps(c, ensure_ascii=False) for c in chuan + dung), encoding='utf-8')
        T = chay(t, [f])
        assert T['anh'] == 2 and T['anh_hong'] == 1 and T['anh_khong_co_chuan'] == 1 and T['hinh sót'] == len(dung), T
        assert 'IM LẶNG' in (t / 'SO-ANH.md').read_text(encoding='utf-8')
    print('so_anh selftest: ĐẠT')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('run', nargs='?')
    ap.add_argument('--chuan', nargs='+', type=Path)
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not a.run:
        ap.error('cần run_id hoặc --selftest')
    chuan = a.chuan or sorted(f for f in HERE.glob('CHUAN-ANH*.jsonl') if 'DAPSO' not in f.name)
    if not chuan:
        sys.exit('chưa có CHUAN-ANH*.jsonl (khuôn: ANH-CHUAN.md)')
    print(json.dumps(chay(bl.RUNS / a.run, chuan), ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
