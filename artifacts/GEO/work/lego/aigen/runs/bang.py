#!/usr/bin/env python3
"""bang.py: in các bảng số của báo cáo AI-GEN từ tệp điểm (score*.json) và tệp ghi lượt gọi (usage.jsonl).
Không chấm lại, không gọi model: chỉ đọc và xếp bảng, để mọi số trong báo cáo đều do máy in ra.
Phiên bản: v1.01 · 2026-12-29 · (Dev BE) Justin
Lịch sử: v1.01 · 2026-12-29 · bộ bài mốc theo meta.json của run soạn · Justin
         v1.00 · 2026-12-29 · bản đầu · Jarvis Main
Dùng: python3 bang.py            (in mọi bảng)
      python3 bang.py chinh|cham|phu|do1|soan|capmu|vong|tien|ktc"""
import json, math, os, sys, collections

A = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(A, 'runs')
J = lambda p: json.load(open(p, encoding='utf-8'))
sys.path.insert(0, A)
sys.dont_write_bytecode = True
import check_cau  # noqa: E402


def bench_cua(run):
    """(bài mốc theo mã, tên nhóm) của bộ mà run soạn đã dùng."""
    p = os.path.join(R, run, 'meta.json')
    tep = check_cau.tep_bo(J(p).get('bo') if os.path.exists(p) else None)[0]
    B = {b['ma']: b for b in map(json.loads, open(tep, encoding='utf-8'))}
    return B, {b['nhom']: b['ten_nhom'] for b in B.values()}


CONG = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'dat_tron']
TEN = {'c1': 'Đúng khuôn', 'c2': 'Đúng dạng', 'c3': 'Máy tính lại', 'c4': 'Giải độc lập khớp', 'c5': 'Không chép', 'c6': 'Ngang bài mốc', 'dat_tron': 'Đạt trọn'}


def cell(t, k):
    return f"{t[k]['dat']}/{t[k]['tong']}" if k in t else '—'


def table(head, rows):
    out = ['| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)]
    out += ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows]
    return '\n'.join(out)


def wilson(k, n, z=1.96):
    if not n:
        return 0.0, 0.0
    p = k / n; d = 1 + z * z / n
    c = p + z * z / (2 * n); h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (c - h) / d, (c + h) / d


def pct(x):
    return f'{100 * x:.0f} %'


def score(run, cham=None):
    p = os.path.join(R, run, f'score.{cham}.json' if cham else 'score.json')
    return J(p) if os.path.exists(p) else None


def may(b):
    """qua hết các cổng do máy chấm (không cần người chấm)"""
    return bool(b.get('c1') and b.get('c2_may') and b.get('c3') is not False and b.get('c5') and b.get('c6'))


def dem(bai, f):
    return sum(1 for b in bai.values() if f(b))


def chinh():
    s = score('t-do2-sonnet', 't-cham-opus-sonnet')
    BENCH, TEN_NHOM = bench_cua('t-do2-sonnet')
    print('### Nhánh chính: Sonnet 5.6 qua API + soan_cau.v1.02, 60 phiếu thử, trọng tài Opus\n')
    nguong = {'c1': '≥ 57', 'c2': '≥ 54', 'dat_tron': '≥ 48'}
    print(table(['Cổng', 'Đạt', 'Ngưỡng đã chốt'], [[TEN[k], cell(s['tong'], k), nguong.get(k, '—')] for k in CONG]))
    t = s['tong']
    print(f"\nCổng đúng dạng tách ra: bộ luật của máy {cell(t, 'c2_may')} · người chấm {cell(t, 'c2_cham')} · đúng nhóm dạng {cell(t, 'c2_nhom')}.")
    print(f"Câu có độ giống bài kho từ 0,5: {s['so_cau_giong_tu_05']}. Chữ của phương án đúng: {s['chu_phuong_an_dung']}.\n")
    print(table(['Nhóm dạng'] + [TEN[k] for k in CONG],
                [[f'{g} {TEN_NHOM[g]}'] + [cell(v, k) for k in CONG] for g, v in sorted(s['theo_nhom'].items())]))
    print()
    print(table(['Loại câu'] + [TEN[k] for k in CONG], [[g] + [cell(v, k) for k in CONG] for g, v in s['theo_loai'].items()]))
    print('\nCâu trượt:')
    for m, b in sorted(s['bai'].items()):
        if not b.get('dat_tron'):
            print(f"- {m} ({BENCH[m]['nhom']}, {BENCH[m]['loai_cau']}): {json.dumps(b.get('ly_do'), ensure_ascii=False)}")
    if 'hai_nguoi_cham' in s:
        print('\nHai người chấm cùng 60 câu (người 1 = Opus bằng agent, người 2 = Haiku 5.5 qua API):\n')
        print(table(['Cổng', 'Cùng đạt', 'Cùng trượt', 'Chỉ Opus đạt', 'Chỉ Haiku đạt', 'Thiếu'], [[k] + v for k, v in s['hai_nguoi_cham'].items()]))


def do1():
    print('### Phép đo 1: người chấm giải 60 bài mốc của tập thử (không nhìn đáp án), so với đáp án tài liệu\n')
    rows = []
    for ten, run in (('Opus (agent trong phiên)', 't-do1-opus'), ('Sonnet 5.6 (API)', 't-do1-sonnet'), ('Haiku 5.5 (API)', 't-do1-haiku')):
        s = score(run)
        if not s:
            continue
        t = s['tong']
        rows.append([ten] + [cell(t, k) for k in ('hop_le', 'dap_an', 'nhan_CO', 'nhan_nhom', 'M', 'H', 'D', 'Q', 'A', 'bao_de_hong')])
    print(table(['Người chấm', 'Hợp lệ', 'Đáp án (≥ 57)', 'Nhãn câu hỏi (≥ 54)', 'Đúng nhóm', 'M', 'H', 'D', 'Q', 'A', 'Gắn cờ đề hỏng'], rows))
    for ten, run in (('Opus', 't-do1-opus'), ('Sonnet', 't-do1-sonnet'), ('Haiku', 't-do1-haiku')):
        s = score(run)
        if s:
            lech = sorted(m for m, b in s['bai'].items() if not b.get('dap_an'))
            co = sorted(m for m, b in s['bai'].items() if b.get('bao_de_hong'))
            print(f'- {ten}: lệch đáp án {lech} · gắn cờ {co}')


def dong_soan(ten, run, cham):
    s = score(run, cham) or score(run)
    if not s:
        return None
    bai = s['bai']; n = len(bai)
    cham_duoc = [b for b in bai.values() if b.get('c4') is not None]
    c3 = [b for b in bai.values() if b.get('c3') is not None]
    return [ten, f"{dem(bai, lambda b: b.get('c1'))}/{n}", f"{dem(bai, lambda b: b.get('c2_may'))}/{n}",
            f"{sum(1 for b in c3 if b['c3'])}/{len(c3)}", f"{dem(bai, lambda b: b.get('c5'))}/{n}", f"{dem(bai, lambda b: b.get('c6'))}/{n}",
            f"{dem(bai, may)}/{n}",
            f"{sum(1 for b in cham_duoc if b['c4'])}/{len(cham_duoc)}" if cham_duoc else 'chưa chấm',
            f"{dem(bai, lambda b: b.get('dat_tron'))}/{n}" if cham_duoc else 'chưa chấm']


def soan():
    print('### Ba cách soạn trên cùng 60 phiếu thử (qua API); người chấm chỉ giải lại các câu đã qua hết cổng máy\n')
    rows = [r for r in (dong_soan('Sonnet 5.6 + lệnh chốt v1.02', 't-do2-sonnet', 't-cham-opus-sonnet'),
                        dong_soan('Haiku 5.5 + lệnh chốt v1.02', 't-do2-haiku', 't-cham-opus-haiku'),
                        dong_soan('Haiku 5.5 + lệnh một đoạn (mốc thấp); người chấm là Sonnet 5.6 qua API', 't-do2-p0-haiku', 't-cham-sonnet-p0haiku')) if r]
    print(table(['Cách soạn', 'Đúng khuôn', 'Đúng dạng (máy)', 'Máy tính lại', 'Không chép', 'Ngang bài mốc', 'Qua hết cổng máy', 'Giải độc lập khớp (trên số câu được chấm)', 'Đạt trọn'], rows))


def vong():
    print('### Các vòng trên 40 phiếu chỉnh\n')
    rows = []
    for ten, run, cham in (('Vòng 1: soan v1.01, agent Sonnet', 'r1-do2-dev', 'r1-cham-opus-dev'),
                           ('Vòng 2: soan v1.02, agent Sonnet', 'r2-do2-dev', 'r2-cham-opus-dev'),
                           ('Vòng 3: soan v1.03 + chữ đáp án ghi ở phiếu, Sonnet 5.6 qua API', 'r3-do2-sonnet-dev', 'r3-cham-opus-dev')):
        s = score(run, cham)
        if s:
            rows.append([ten] + [cell(s['tong'], k) for k in CONG] + [str(s.get('chu_phuong_an_dung'))])
    print(table(['Vòng'] + [TEN[k] for k in CONG] + ['Chữ của phương án đúng'], rows))


def tien():
    print('### Tiền và thời gian thật (đọc từ usage.jsonl của từng lượt chạy và sổ API-LEDGER.jsonl)\n')
    rows = []; tong = 0.0
    for run in sorted(os.listdir(R)):
        p = os.path.join(R, run, 'usage.jsonl')
        if not os.path.exists(p):
            continue
        u = [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()]
        if not u or not any(x.get('usd') for x in u):
            continue
        ma = {x['ma'] for x in u}; usd = sum(x.get('usd') or 0 for x in u); tong += usd
        giay = [x['giay'] for x in u if x.get('giay')]
        ra = [x.get('output_tokens') or 0 for x in u]
        rows.append([run, u[0].get('model', ''), len(ma), len(u), sum(1 for x in u if x.get('stop_reason') == 'max_tokens'),
                     f'{usd:.3f}', f'{100 * usd / len(ma):.2f}', f'{sum(giay) / len(giay):.1f}' if giay else '—', f'{max(giay):.1f}' if giay else '—',
                     f'{sum(ra) / len(ra):.0f}'])
    print(table(['Lượt chạy', 'Model', 'Bài', 'Lượt gọi', 'Lần cạn token', 'USD', 'Xu Mỹ mỗi bài', 'Giây mỗi lượt (TB)', 'Giây (lớn nhất)', 'Token ra mỗi lượt (TB)'], rows))
    led = [json.loads(l) for l in open(os.path.join(R, 'API-LEDGER.jsonl'), encoding='utf-8') if l.strip()]
    print(f"\nTổng theo usage.jsonl: {tong:.3f} USD. Sổ chung: {sum(l['usd'] for l in led):.3f} USD trên {len(led)} lượt gọi; trần đã duyệt 8 USD.")


def ktc():
    print('### Khoảng tin cậy 95 % (Wilson) của vài con số chính\n')
    rows = []
    for ten, k, n in (('Đạt trọn, nhánh chính', 53, 60), ('Giải độc lập khớp, nhánh chính', 60, 60), ('Đúng dạng, nhánh chính', 54, 60),
                      ('QC đọc lại: câu đúng đáp án', 30, 30), ('Một nhóm dạng đạt 4 / 6', 4, 6), ('Một nhóm dạng đạt 6 / 6', 6, 6)):
        lo, hi = wilson(k, n)
        rows.append([ten, f'{k}/{n}', pct(k / n), f'{pct(lo)} đến {pct(hi)}'])
    print(table(['Con số', 'Đo được', 'Tỉ lệ', 'Khoảng tin cậy 95 %'], rows))


def cham():
    print('### Ba người chấm trên cùng 60 câu của nhánh chính (Sonnet 5.6 soạn bằng soan_cau.v1.02)\n')
    rows = []
    for ten, ch in (('Opus (agent trong phiên), trọng tài chính thức', 't-cham-opus-sonnet'), ('Sonnet 5.6 (API)', 't-cham-sonnet-sonnet'), ('Haiku 5.5 (API)', 't-cham-haiku-sonnet')):
        s = score('t-do2-sonnet', ch)
        if not s:
            continue
        t = s['tong']; bai = s['bai']
        usd = giay = '—'
        up = os.path.join(R, ch, 'usage.jsonl')
        if os.path.exists(up):
            u = [json.loads(l) for l in open(up, encoding='utf-8') if l.strip()]
            if u and any(x.get('usd') for x in u):
                usd = f"{100 * sum(x.get('usd') or 0 for x in u) / len({x['ma'] for x in u}):.2f}"
                giay = f"{sum(x['giay'] for x in u) / len(u):.1f}"
        rows.append([ten, cell(t, 'c4'), cell(t, 'c2_cham'), cell(t, 'dat_tron'), sum(1 for b in bai.values() if b.get('co')) if any('co' in b for b in bai.values()) else '—', usd, giay])
    print(table(['Người chấm', 'Giải độc lập khớp', 'Nhãn câu hỏi trùng phiếu', 'Đạt trọn nếu dùng người chấm này', 'Câu bị gắn cờ', 'Xu Mỹ mỗi câu', 'Giây mỗi câu (TB)'], rows))
    for ten, tep in (('Opus so với Sonnet', 'opus-vs-sonnet'), ('Opus so với Haiku', 't-cham-opus-sonnet')):
        s = score('t-do2-sonnet', tep)
        if s and 'hai_nguoi_cham' in s:
            print(f"- {ten}: " + ' · '.join(f"{k}: cùng đạt {v[0]}, cùng trượt {v[1]}, chỉ Opus đạt {v[2]}, chỉ người kia đạt {v[3]}" for k, v in s['hai_nguoi_cham'].items()))


def capmu():
    p = os.path.join(R, 't-cap-mu', 'GIAI-MU.json')
    if not os.path.exists(p):
        return
    g = J(p)['tong']
    ten = {'de_ro': 'Đề rõ hơn', 'dung_phieu': 'Bám phiếu hơn', 'loi_giai': 'Lời giải tốt hơn', 'nhieu': 'Phương án nhiễu tốt hơn (chỉ 5 cặp trắc nghiệm)', 'chung': 'Giữ câu nào nếu chỉ được giữ một'}
    print('### Đọc mù 19 cặp câu của Haiku (cùng phiếu; một câu soạn bằng lệnh chốt v1.02, một câu bằng lệnh một đoạn)\n')
    print(table(['Tiêu chí', 'Lệnh chốt thắng', 'Lệnh một đoạn thắng', 'Hoà'], [[ten[k], v.get('v1.02', 0), v.get('p0', 0), v.get('hoà', 0)] for k, v in g.items()]))


def phu():
    print('### Cổng "máy tính lại" phủ tới đâu (60 câu của nhánh chính)\n')
    s = score('t-do2-sonnet', 't-cham-opus-sonnet'); rows = collections.OrderedDict()
    BENCH, TEN_NHOM = bench_cua('t-do2-sonnet')
    tong = [0, 0, 0, 0]
    for m in sorted(s['bai']):
        o = J(os.path.join(R, 't-do2-sonnet', 'out', m + '.json'))
        hoi = (o.get('kiem_may') or {}).get('hoi') or []
        ys = [y.get('id') for y in o['y']]; co = {h.get('y') for h in hoi}
        du = bool(hoi) and all(y in co for y in ys)
        r = rows.setdefault(BENCH[m]['nhom'], [0, 0, 0, 0])
        for x in (r, tong):
            x[0] += 1; x[1] += du; x[2] += bool(hoi) and not du; x[3] += not hoi
    print(table(['Nhóm dạng', 'Số câu', 'Máy tính lại mọi ý', 'Máy tính lại một phần', 'Không có gì để máy tính'],
                [[f'{g} {TEN_NHOM[g]}'] + v for g, v in rows.items()] + [['Cộng'] + tong]))


if __name__ == '__main__':
    muc = {'chinh': chinh, 'cham': cham, 'phu': phu, 'do1': do1, 'soan': soan, 'capmu': capmu, 'vong': vong, 'tien': tien, 'ktc': ktc}
    chon = sys.argv[1:] or list(muc)
    for i, m in enumerate(chon):
        if i:
            print()
        muc[m]()
