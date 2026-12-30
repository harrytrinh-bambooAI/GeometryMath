#!/usr/bin/env python3
"""Kiểm máy câu AI soạn 100 % (vòng 3 của B12, bộ ts / td) và xuất phiếu đọc mù cho QC. Không gọi AI.
Phiên bản: v1.01 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL320, K-GEOSOL328
Chạy (đọc kho ở CSDL dev, chỉ đọc):
  python3 kiem_ts.py cham <run soạn>      -> runs/<run>/kiem_ts.json và KIEM-TS.md
  python3 kiem_ts.py phieu <run soạn> --ra <thư mục> --khoa <tệp ngoài thư mục ấy> [--cai <jsonl câu cài sai>] [--lo 7] [--hat <chữ>]
       -> <ra>/lo-1/DE.md (chỉ đề, đưa QC trước) · <ra>/dap-an/lo-1.md (yêu cầu, đáp án, lời giải; đưa sau khi QC nộp bài giải) · tệp khoá
  python3 kiem_ts.py selftest
Kết luận máy cho một câu: TRƯỢT khi có lỗi chắc chắn; CẦN ĐỌC khi máy không quyết được; QUA khi không thấy gì. QUA chưa phải là đúng: người vẫn giải lại.
  trượt: thiếu đầu ra · sai khuôn · AI từ chối soạn · khác loại câu được xin · trùng chữ hoặc chỉ đổi số với kho, bài mẫu, câu mẫu của lệnh, câu khác trong lượt
  cần đọc: đáp án lệch kiem_may (thử trên 204 câu T7 so được: 3 câu báo lệch, cả ba đáp án đều đúng) · gần trùng (build_lenh.gan_trung, ngưỡng chặt nên có báo thừa)
  không tính là lỗi: kiem_may không có mục hỏi hoặc không so được (câu định tính, Đ/S, công); đếm riêng để biết máy đã tính lại bao nhiêu câu.
Mức độ (muc) và đúng dạng (dang): máy không chấm, QC chấm theo bản đáp án.
Tệp câu cài sai, mỗi dòng: {"ma", "dang", "loai_cau", "muc", "loi", "loi_sai": "<sai ở đâu>", "cau": {câu theo khuôn cau.v1_1}}.
Câu cài gần trùng một câu cùng lô thì tự chuyển sang lô khác, vì hai bản đứng cạnh nhau là lộ.
Lịch sử: v1.01 · 2026-12-30 · đáp án là diện tích, thể tích mà kiem_may khai độ dài, góc thì coi là không so được (TD09 báo lệch oan) · Ben
         v1.00 · 2026-12-30 · bản đầu · Ben
"""
import argparse, copy, json, re, sys, tempfile, unicodedata
from collections import Counter
from pathlib import Path

sys.dont_write_bytecode = True
import build_lenh as bl  # noqa: E402
import score  # noqa: E402
import so_t4  # noqa: E402

QUA, TRUOT, DOC = 'QUA', 'TRƯỢT', 'CẦN ĐỌC'
KHOA_CAI = bl.KHOA_YC | {'loi_sai', 'cau'}


def chu_du(de, ys, chon):
    """Mọi chữ người học thấy, kể cả phương án: hai câu lí thuyết chung lời dẫn mà khác phương án là hai câu khác nhau."""
    return ' '.join(x.strip() for x in [de, *ys, *chon] if x and x.strip())


def chu_cau(c):
    return chu_du(c['de'], [y['noi_dung'] for y in c['y']], c['lua_chon'])


def chu_kho(i):
    return chu_du(i['stem'], [p.get('text') for p in i['parts'] or []], [so_t4.bo_chu(x) for x in i['choices'] or []])


def khoa(s):
    """-> (khoá chữ, khoá đã thay mọi số bằng #). Bỏ khác biệt về hoa thường, khoảng trắng, dấu $, cách viết phân số và số thập phân."""
    s = unicodedata.normalize('NFC', s).lower().replace('{,}', ',')
    s = re.sub(r'\\[dt]frac', r'\\frac', s)
    s = re.sub(r'\\(?:left|right|,|;|!|quad)(?![a-z])|[\s$.;:?]+', '', s)
    return s, re.sub(r'\d+(?:,\d+)?', '#', s)


def dau(s):
    return khoa(s), bl.cum(s)


def giong(a, b):
    """a, b: kết quả của dau(). -> 'trùng chữ' | 'chỉ đổi số' | 'gần trùng' | None"""
    if a[0][0] == b[0][0]:
        return 'trùng chữ'
    if a[0][1] == b[0][1]:
        return 'chỉ đổi số'
    return 'gần trùng' if bl.gan_trung(a[1], b[1]) else None


def so_dap_an(c):
    """-> ('khớp' | 'lệch' | 'không tính được', ghi chú): tính lại từ toạ độ rồi so với số AI khai và đáp án đã ghi."""
    if not c['kiem_may']['hoi']:
        return 'không tính được', []
    ok, ghi = score.gate3(c)
    if not ok:
        # đáp án có a², a³, cm³… không thể là độ dài hay góc: AI khai đại lượng trung gian (bán kính), không phải đáp án sai
        dap = {y['id']: c['lua_chon']['ABCD'.index(y['ket_qua']['gia_tri'])] if c['loai_cau'] == 'TN' else y['ket_qua']['gia_tri'] for y in c['y']}
        khac = {f"ý {h['y']} {h['kieu']}: đáp án" for h in c['kiem_may']['hoi']
                if not h['kieu'].startswith(('the_tich', 'dien_tich')) and re.search(r'[a-z]\s*\^\s*\{?[23]|[²³]', re.sub(r'\\sqrt\s*\{[^{}]*\}', '', dap[h['y']]))}
        con = [g for g in ghi if 'không so được' not in g and not any(g.startswith(k) for k in khac)]
        if not con:
            return 'không tính được', ghi
    if not ok:
        return 'lệch', [g for g in ghi if 'không so được' not in g]
    return ('không tính được' if any('không so được' in g for g in ghi) else 'khớp'), ghi


def kiem_mot(c, loi_doc, y):
    """Phần kiểm trong nội bộ một câu. -> dict kết quả chưa có phần dò trùng."""
    r = {'dang': y['dang'], 'loai_cau': y['loai_cau'], 'muc': y['muc'], 'loi': [], 'xem': [], 'kiem_may': 'không tính được'}
    if c is None:
        r['loi'].append(loi_doc)
    elif e := so_t4.kiem_cau(c):
        r['loi'].append('sai khuôn: ' + '; '.join(e))
    elif c['ket_luan']['ma'] != 'co-dap-an':
        r['loi'].append(f"AI không soạn ({c['ket_luan']['ma']}): {c['ket_luan']['ly_do']}")
    else:
        r['soan_duoc'] = True
        if c['loai_cau'] != y['loai_cau']:
            r['loi'].append(f"xin {y['loai_cau']}, AI ra {c['loai_cau']}")
        r['kiem_may'], ghi = so_dap_an(c)
        if r['kiem_may'] == 'lệch':
            r['xem'].append('đáp án lệch kiem_may: ' + '; '.join(ghi))
        r['chua_chac'] = c['chua_chac']
    return r


def cham(yc, doc, kho, bai_mau, bo_qua=()):
    """yc: dòng yêu cầu; doc(ma) -> (câu | None, lỗi); kho: [(mã, chữ)]; bai_mau: {ma: [mã kho]}. -> {ma: kết quả}"""
    bo_qua = {x['ma']: x['ly_do'] for x in bo_qua}
    res, D = {}, {}
    for y in yc:
        ma = y['ma']
        c, loi = doc(ma)
        res[ma] = kiem_mot(c, 'không dựng được tin soạn: ' + bo_qua[ma] if ma in bo_qua else loi, y)
        if res[ma].get('soan_duoc'):
            D[ma] = dau(chu_cau(c))
    K = [(m, dau(s)) for m, s in kho] if D else []
    V = [(f'câu mẫu {n}', dau(chu_cau(v))) for n, v in enumerate(bl.vi_du_1_1(), 1)]
    for ma, d in D.items():
        gui = set(bai_mau.get(ma, ()))
        thay = [(g, f"bài mẫu đã gửi {m}" if m in gui else f'bài kho {m}') for m, x in K if (g := giong(d, x))]
        thay += [(g, f'{t} của lệnh') for t, x in V if (g := giong(d, x))]
        thay += [(g, f'câu {m} cùng lượt') for m, x in D.items() if m != ma and (g := giong(d, x))]
        for g, voi in thay:
            res[ma]['xem' if g == 'gần trùng' else 'loi'].append(f'{g}: {voi}')
    for r in res.values():
        r['ket_qua'] = TRUOT if r['loi'] else DOC if r['xem'] else QUA
    return res


def mo_run(run, runs=bl.RUNS):
    d = runs / run
    if not (d / 'meta.json').exists():
        sys.exit(f'không có run {run}')
    meta = json.loads((d / 'meta.json').read_text(encoding='utf-8'))
    if meta['phep_do'] != 'soan' or meta.get('bo') not in bl.check_cau.KHONG_GOC:
        sys.exit(f"{run}: cần run soan của bộ {bl.check_cau.KHONG_GOC}, đây là {meta['phep_do']} bộ {meta.get('bo')}")
    return d, meta


def lenh_cham(run):
    import lap_t4
    d, meta = mo_run(run)
    kho = [(i['code'], chu_kho(i)) for i in lap_t4.kho()[0]]
    res = cham(bl.doc_yeu_cau(meta['bo']), lambda ma: score.read_out(d, ma), kho, meta['bai_mau'], meta['bo_qua'])
    (d / 'kiem_ts.json').write_text(json.dumps({'run_id': run, 'bai': res}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    (d / 'KIEM-TS.md').write_text(bao_cao(run, res), encoding='utf-8')
    dem = Counter(r['ket_qua'] for r in res.values())
    print(f"{run}: {len(res)} câu · " + ' · '.join(f'{k} {dem[k]}' for k in (QUA, DOC, TRUOT))
          + f" · máy tính lại được {sum(r['kiem_may'] == 'khớp' for r in res.values())} · ghi {d}/KIEM-TS.md")


def bao_cao(run, res):
    out = [f'# Kiểm máy đề AI soạn 100 %: {run}', '', f'Phiên bản: v1.00 · sinh bởi kiem_ts.py · {len(res)} câu', '',
           '"Qua" chỉ là máy không thấy lỗi. Đáp án, lời giải, đúng dạng và đúng mức do QC chấm.', '']
    for ten, k in (('Dạng', 'dang'), ('Loại câu', 'loai_cau'), ('Mức', 'muc')):
        out += [f'| {ten} | Câu | Qua | Cần đọc | Trượt | Máy tính lại khớp |', '|' + '---|' * 6]
        for g in sorted({r[k] for r in res.values()}):
            R = [r for r in res.values() if r[k] == g]
            out.append(f'| {g} | {len(R)} | ' + ' | '.join(str(sum(r['ket_qua'] == x for r in R)) for x in (QUA, DOC, TRUOT))
                       + f" | {sum(r['kiem_may'] == 'khớp' for r in R)} |")
        out.append('')
    out += ['## Câu trượt và câu cần đọc', '']
    out += [f"- {ma} ({r['dang']}, {r['loai_cau']}) · {r['ket_qua']} · {' · '.join(' '.join(x.split()) for x in r['loi'] + r['xem'])}"
            for ma, r in res.items() if r['ket_qua'] != QUA]
    return '\n'.join(out) + '\n'


# ---------- phiếu đọc mù ----------
def in_de(so, c):
    out = [f'## {so}', '', f"Lớp {c['lop']} · {bl.TEN_LOAI[c['loai_cau']]}", '', c['de'], '']
    out += [f"{y['id']}) {y['noi_dung']}  " for y in c['y'] if y['noi_dung'].strip()]
    return '\n'.join(out + [f'{a}. {x}  ' for a, x in zip('ABCD', c['lua_chon'])]).rstrip() + '\n'


def in_dap(so, c, y):
    out = [in_de(so, c), f"Yêu cầu: {y['loi']}  ", f"Dạng xin: {y['dang']} ({bl.TEN[y['dang']]}) · mức xin: {y['muc']} · loại câu xin: {y['loai_cau']}", '']
    for p in c['y']:
        k = p['ket_qua']
        out += [f"**Ý {p['id']}**" if p['id'] != '_' else '**Lời giải**', '', *(f'{n}. {b}' for n, b in enumerate(p['buoc'], 1)), '',
                f"Đáp án: {k['gia_tri'] or '(chứng minh)'} · {k['cau_chot']}", '']
    return '\n'.join(out)


def doc_cai(R):
    """Kiểm tệp câu cài sai: câu cài phải qua đúng phần khuôn như câu thật, nếu không QC nhận ra ngay."""
    for r in R:
        if set(r) != KHOA_CAI:
            sys.exit(f"câu cài {r.get('ma')}: cần đúng các trường {sorted(KHOA_CAI)}")
        bl.doi_yeu_cau({k: r[k] for k in bl.KHOA_YC}, 'câu cài')
        if e := so_t4.kiem_cau(r['cau']):
            sys.exit(f"câu cài {r['ma']}: sai khuôn {e}")
        if r['cau']['ket_luan']['ma'] != 'co-dap-an' or r['cau']['loai_cau'] != r['loai_cau'] or not r['loi_sai'].strip():
            sys.exit(f"câu cài {r['ma']}: phải có đáp án, đúng loại câu, và nêu loi_sai")
    if len({r['ma'] for r in R}) != len(R):
        sys.exit('tệp câu cài: trùng mã')
    return R


def chia_lo(that, cai, so_lo, hat):
    """that: [(yêu cầu, câu)]; cai: dòng câu cài. -> [[(yêu cầu, câu, loi_sai | None)]], mỗi lô đủ các dạng, thứ tự trộn theo băm."""
    bam = lambda ma: bl.sha(f'{hat}|{ma}')
    lo, D = [[] for _ in range(so_lo)], [[] for _ in range(so_lo)]
    for n, (y, c) in enumerate(sorted(that, key=lambda x: (x[0]['dang'], bam(x[0]['ma'])))):
        lo[n % so_lo].append((y, c, None))
        D[n % so_lo].append(dau(chu_cau(c)))
    dem = [0] * so_lo
    for r in sorted(cai, key=lambda r: (r['dang'], bam(r['ma']))):
        d = dau(chu_cau(r['cau']))
        cho = [n for n in range(so_lo) if not any(giong(d, x) for x in D[n])]
        if not cho:
            sys.exit(f"câu cài {r['ma']}: lô nào cũng có câu gần trùng với nó, QC sẽ nhận ra; tăng --lo hoặc đổi câu cài")
        n = min(cho, key=lambda n: (dem[n], n))
        dem[n] += 1
        lo[n].append((r, r['cau'], r['loi_sai']))
        D[n].append(d)
    return [sorted(x, key=lambda t: bam('tron' + t[0]['ma'])) for x in lo]


def ghi_phieu(yc, doc, cai, ra, tep_khoa, so_lo=1, hat='geo-b12'):
    ra, tep_khoa = Path(ra).resolve(), Path(tep_khoa).resolve()
    if ra in tep_khoa.parents:
        sys.exit('tệp khoá phải nằm ngoài thư mục đưa cho QC')
    if tep_khoa.exists() or ra.exists() and any(ra.iterdir()):
        sys.exit('thư mục phiếu hoặc tệp khoá đã có: dùng tên khác, không ghi đè phiếu đã giao')
    that, khong = [], []
    for y in yc:
        c = doc(y['ma'])[0]
        (khong if c is None or so_t4.kiem_cau(c) or c['ket_luan']['ma'] != 'co-dap-an' else that).append((y, c))
    if trung := {y['ma'] for y in yc} & {r['ma'] for r in cai}:
        sys.exit(f'mã câu cài trùng mã yêu cầu: {sorted(trung)}')
    if not 1 <= so_lo <= max(1, len(that)):
        sys.exit('--lo phải từ 1 tới số câu')
    K, so = {}, 0
    for n, lo in enumerate(chia_lo(that, cai, so_lo, hat), 1):
        de, dap = [f'# Lô {n}: đề\n\nPhiên bản: v1.00 · {len(lo)} câu\n'], [f'# Lô {n}: yêu cầu, đáp án, lời giải\n\nPhiên bản: v1.00 · {len(lo)} câu\n']
        for y, c, sai in lo:
            so += 1
            K[f'K{so:03d}'] = {'ma': y['ma'], 'lo': n, 'dang': y['dang'], 'cai_sai': sai}
            de.append(in_de(f'K{so:03d}', c))
            dap.append(in_dap(f'K{so:03d}', c, y))
        for f, x in ((ra / f'lo-{n}' / 'DE.md', de), (ra / 'dap-an' / f'lo-{n}.md', dap)):
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text('\n'.join(x), encoding='utf-8')
    tep_khoa.parent.mkdir(parents=True, exist_ok=True)
    tep_khoa.write_text(json.dumps({'hat': hat, 'khong_dua': [y['ma'] for y, _ in khong], 'cau': K}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return K, [y['ma'] for y, _ in khong]


# ---------- tự thử ----------
def selftest():
    vd = {c['loai_cau']: c for c in bl.vi_du_1_1(True)}
    yc = lambda ma, loai, dang='C.KC.CHEO': bl.doi_yeu_cau({'ma': ma, 'dang': dang, 'loai_cau': loai, 'muc': 'VD', 'loi': f'LOI-{ma}'})

    def cau(loai, de, **k):
        c = copy.deepcopy(vd[loai])
        c['de'] = de
        return c | k
    # sáu đề thật sự khác nhau
    DE = {'T1': "Cho hình hộp chữ nhật $MNPQ.M'N'P'Q'$ có ba kích thước là $3$, $4$, $12$. Hỏi độ dài đường chéo của hình hộp ấy.",
          'T2': 'Một chiếc đèn được giữ bởi ba sợi dây đôi một vuông góc, lực căng lần lượt là $20$ N, $30$ N và $60$ N. Tìm trọng lượng của đèn.',
          'T3': 'Trong không gian $Oxyz$, mặt phẳng nào dưới đây cắt mặt cầu tâm $I(1;1;1)$ bán kính $2$ theo giao tuyến là một đường tròn?',
          'T4': 'Lăng trụ đứng có đáy là tam giác vuông với hai cạnh góc vuông $6$ và $8$, thể tích bằng $240$. Xác định chiều cao của lăng trụ.'}
    out = {ma: cau('TN', de) for ma, de in DE.items()}
    tin = lambda ma: (out[ma], '') if ma in out else (None, 'thiếu đầu ra')
    Y = [yc(ma, 'TN') for ma in DE]
    kho = [('KHO-1', 'Cho tứ diện $ABCD$. Gọi $M$ là trung điểm của $CD$. Tìm giao tuyến của hai mặt phẳng $(ABM)$ và $(BCD)$.')]
    mot = lambda: cham(Y, tin, kho, {})
    r = mot()
    assert all(x['ket_qua'] == QUA and x['kiem_may'] == 'khớp' for x in r.values()), r
    assert all(cham([yc('L1', l)], lambda ma, l=l: (cau(l, DE['T1']), ''), kho, {})['L1']['ket_qua'] == QUA for l in vd), 'câu tốt ở mỗi loại phải qua'

    # mỗi kiểu hỏng phải bị bắt đúng lí do; câu khác giữ nguyên QUA
    def bat(sua, chu, kq=TRUOT, kho_=None, mau=None, ma='T1'):
        nonlocal out
        giu, out = out, copy.deepcopy(out)
        sua(out)
        r = cham(Y, tin, kho_ or kho, mau or {})
        out = giu
        assert r[ma]['ket_qua'] == kq and any(chu in x for x in r[ma]['loi'] + r[ma]['xem']), (chu, r[ma])
        return r
    r = bat(lambda o: o.pop('T1'), 'thiếu đầu ra')
    assert r['T2']['ket_qua'] == QUA
    bat(lambda o: o['T1'].pop('y'), 'sai khuôn')
    bat(lambda o: o['T1']['lua_chon'].pop(), 'sai khuôn')
    bat(lambda o: o['T1'].update(ket_luan={'ma': 'thieu-du-kien', 'ly_do': 'Thiếu số.', 'de_nghi': ''}, de='', y=[], lua_chon=[]), 'AI không soạn')
    bat(lambda o: o.update(T1=cau('TLN', DE['T1'])), 'xin TN, AI ra TLN')
    bat(lambda o: o['T1']['kiem_may']['hoi'][0].update(gia_tri=11.0), 'lệch kiem_may', DOC)
    chu_dung = out['T1']['y'][0]['ket_qua']['gia_tri']
    bat(lambda o: o['T1']['y'][0]['ket_qua'].update(gia_tri='A' if chu_dung != 'A' else 'B'), 'lệch kiem_may', DOC)
    do = lambda gt, khai=1.5: so_dap_an(cau('TL', 'x', y=[{'id': '_', 'noi_dung': '', 'buoc': ['x'], 'ket_qua': {'kieu': 'bieu-thuc', 'gia_tri': gt, 'cau_chot': 'x'}}],
        kiem_may={'don_vi': 'a', 'diem': [{'ten': 'I', 'toa_do': [0, 0, 0]}, {'ten': 'H', 'toa_do': [0, 0, 1.5]}], 'hoi': [{'y': '_', 'kieu': 'do_dai', 'diem': ['I', 'H'], 'gia_tri': khai}]}))[0]
    assert do('$9\\pi a^2$') == 'không tính được' and do('$\\dfrac{3a}{2}$') == 'khớp' and do('$2a$') == 'lệch' and do('$9\\pi a^2$', 2.5) == 'lệch'
    # dò trùng: kho, bài mẫu, câu cùng lượt, câu mẫu của lệnh; đổi số thì vẫn bắt
    day = chu_cau(out['T1'])
    khac_so = re.sub(r'(?<![\\\w^])\d+', '7', day)
    assert khac_so != day
    bat(lambda o: None, 'trùng chữ: bài kho X', kho_=[('X', day.upper().replace('$', ' $ '))])
    bat(lambda o: None, 'chỉ đổi số: bài kho X', kho_=[('X', khac_so)])
    bat(lambda o: None, 'chỉ đổi số: bài mẫu đã gửi X', kho_=[('X', khac_so)], mau={'T1': ['X']})
    bat(lambda o: o['T1'].update(de=DE['T2'].replace('20', '25')), 'chỉ đổi số: câu T2 cùng lượt')
    bat(lambda o: o['T1'].update(de=vd['TN']['de']), 'câu mẫu 1 của lệnh')
    bat(lambda o: None, 'gần trùng: bài kho X', DOC, kho_=[('X', day.replace('Hỏi độ dài', 'Tính độ dài'))])
    assert giong(dau('Thể tích $1{,}5$ và $\\dfrac12$'), dau('thể tích $1,5$ và  $\\frac12$')) == 'trùng chữ'
    # câu định tính: không có mục hỏi thì không bị coi là lỗi, nhưng cũng không ghi là khớp
    out['T3']['kiem_may']['hoi'] = []
    r = mot()
    assert r['T3']['ket_qua'] == QUA and r['T3']['kiem_may'] == 'không tính được'
    assert '| C.KC.CHEO | 4 | 4 | 0 | 0 | 3 |' in bao_cao('R', r)

    # phiếu mù
    cai = [{k: v for k, v in yc('S1', 'TN').items() if k in bl.KHOA_YC} | {'loi_sai': 'SAI-BI-MAT', 'cau': cau('TN', DE['T1'])},
           {k: v for k, v in yc('S2', 'TL').items() if k in bl.KHOA_YC} | {'loi_sai': 'SAI-BI-MAT', 'cau': cau('TL', 'Cho khối lập phương cạnh $9$; chứng tỏ hai đường chéo của một mặt vuông góc với nhau.')}]
    del out['T4']
    with tempfile.TemporaryDirectory() as t:
        t = Path(t).resolve()
        K, khong = ghi_phieu(Y, tin, doc_cai(cai), t / 'qc', t / 'khoa' / 'K.json', so_lo=2)
        assert khong == ['T4'] and sorted(x['ma'] for x in K.values()) == ['S1', 'S2', 'T1', 'T2', 'T3'] and sum(bool(x['cai_sai']) for x in K.values()) == 2
        assert json.loads((t / 'khoa' / 'K.json').read_text(encoding='utf-8'))['cau'] == K
        lo = {x['ma']: x['lo'] for x in K.values()}
        assert lo['S1'] != lo['T1'], 'câu cài đứng cùng lô với câu gốc của nó'
        tep = sorted(str(f.relative_to(t / 'qc')) for f in (t / 'qc').rglob('*') if f.is_file())
        assert tep == ['dap-an/lo-1.md', 'dap-an/lo-2.md', 'lo-1/DE.md', 'lo-2/DE.md'], tep
        ma_that = re.compile(r'\b[TS]\d\b')
        for f in tep:
            s = (t / 'qc' / f).read_text(encoding='utf-8')
            assert 'SAI-BI-MAT' not in s and 'cài' not in s and not (ma_that.search(re.sub(r'LOI-\w+', '', s))), f
            if 'DE.md' in f:
                assert 'LOI-' not in s and 'Đáp án' not in s and 'C.KC' not in s and not [b for c in [*out.values(), *(x['cau'] for x in cai)] for y in c['y'] for b in y['buoc'] if b in s], f
        ten = lambda f: re.findall(r'^## (K\d+)', (t / 'qc' / f).read_text(encoding='utf-8'), re.M)
        assert [ten(f'lo-{n}/DE.md') == ten(f'dap-an/lo-{n}.md') for n in (1, 2)] == [True, True]
        ghi_phieu(Y, tin, cai, t / 'qc2', t / 'khoa' / 'K2.json', so_lo=2)
        assert (t / 'khoa' / 'K2.json').read_bytes() == (t / 'khoa' / 'K.json').read_bytes(), 'chạy lại phải ra y hệt'
        hong = [lambda: ghi_phieu(Y, tin, cai, t / 'q3', t / 'q3' / 'K.json'), lambda: ghi_phieu(Y, tin, cai, t / 'qc', t / 'K4.json'),
                lambda: ghi_phieu(Y, tin, cai, t / 'q5', t / 'K5.json', so_lo=1),  # một lô thì S1 đứng cạnh T1
                lambda: ghi_phieu(Y, tin, [cai[0] | {'ma': 'T1'}], t / 'q6', t / 'K6.json'),
                lambda: doc_cai([cai[0] | {'la': 1}]), lambda: doc_cai([cai[0] | {'loi_sai': ' '}]), lambda: doc_cai([cai[0] | {'loai_cau': 'DS'}]), lambda: doc_cai([cai[0], cai[0]])]
        for n, f in enumerate(hong):
            try:
                f()
            except SystemExit:
                continue
            raise AssertionError(f'ca hỏng {n} không bị từ chối')
    print(f'kiem_ts: 4 loại câu tốt qua; 13 kiểu hỏng bị bắt đúng lí do; phiếu đề không có đáp án, mã, dạng; khoá để riêng; {len(hong)} cách dùng sai bị từ chối')
    print('selftest: ĐẠT')


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('selftest')
    sp.add_parser('cham').add_argument('run')
    p = sp.add_parser('phieu')
    p.add_argument('run')
    p.add_argument('--ra', required=True, type=Path)
    p.add_argument('--khoa', required=True, type=Path)
    p.add_argument('--cai', type=Path)
    p.add_argument('--lo', type=int, default=1)
    p.add_argument('--hat', default='geo-b12')
    a = ap.parse_args()
    if a.cmd == 'selftest':
        return selftest()
    if a.cmd == 'cham':
        return lenh_cham(a.run)
    d, meta = mo_run(a.run)
    K, khong = ghi_phieu(bl.doc_yeu_cau(meta['bo']), lambda ma: score.read_out(d, ma), doc_cai(bl.rows(a.cai)) if a.cai else [], a.ra, a.khoa, a.lo, a.hat)
    print(f'{a.ra}: {len(K)} câu, {a.lo} lô · không đưa vào phiếu (thiếu, hỏng khuôn, AI không soạn): {len(khong)} {khong} · khoá {a.khoa}')


if __name__ == '__main__':
    main()
