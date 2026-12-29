#!/usr/bin/env python3
"""Lập hai bộ phủ dạng của kho: T4C (chỉnh lệnh, 120 phiếu) và THI-GIAI (200 bài thật để AI giải với đáp án bị che). PLAN-AI-SOAN-DE.md mục B10; thước chuẩn là đáp án TÀI LIỆU (lời Harry 30/12).
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben
Chạy (chỉ đọc CSDL dev, không gọi AI):
  python3 lap_t4.py           -> BENCH-T4C.jsonl, PHIEU-T4C.jsonl (D001..D120), THI-GIAI.jsonl (F001..F200)
  python3 lap_t4.py --check   chọn lại rồi so từng byte với ba tệp đang có; thoát 0 khi giống hệt
  python3 lap_t4.py --do      đo độ phủ trên chính các tệp đã ghi; thoát 0 khi mọi điều kiện của bộ đều đạt
Hạt giống SEED cố định: kho chưa đổi (cùng vân tay kho) thì chạy lại ra y hệt.
Bài được dùng: solution_source = 'nguon' và mọi bước chép từ tài liệu; có đáp án in trong tài liệu, không phải đáp án tính lại;
không cờ; đủ nhãn mảng và câu hỏi; qua check_cau. Trắc nghiệm, đúng / sai, trả lời ngắn: lời giải khớp đáp án ở mọi ý.
Tự luận: mọi ý có kết quả của tài liệu, và có ít nhất một ý không phải chứng minh (bài toàn chứng minh không có đáp án để so).
Mã nào thiếu bài thì ít phiếu hơn, KHÔNG bù bằng bài lời giải AI.
Bậc của bài: 1 có hình vẽ · 2 lời giải 1 bước · 3 nhãn còn chỗ ngờ. T4C cần nhãn chắc nên lấy bài không bậc trước, bậc 3 chỉ
để phủ mã khan. THI-GIAI cần đề đọc được bằng chữ nên cấm bậc 1; bậc 2, 3 dùng như bài thường vì chỉ so đáp án.
Thứ tự chọn: T4C phủ chỉ tiêu (59 mã đo dưới 5 lần), THI-GIAI phủ chỉ tiêu, rồi cả hai lấp đủ số.
Bộ thử T4 300 phiếu dừng theo trọng tâm mới của B10 (30/12 00:28), không lập.
Trường thêm so với BENCH cũ (chỉ ở tệp bài mốc; phiếu giữ nguyên khuôn vì phiếu được gửi nguyên cho model):
  chuong_trinh_cu  true: bài lớp 12 chương trình cũ        noi: [bậc], rỗng là bài thường
Lịch sử: v1.00 · 2026-12-30 · bản đầu · Ben
"""
import hashlib, json, re, subprocess, sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
import bench_select as bs, check_cau, score  # noqa: E402

SEED = 'geo-bench-t4-v1'
PSQL = check_cau.PSQL[:1] + ['-X', '-w'] + check_cau.PSQL[1:]
GROUPS = bs.GROUPS + [('G11', 'Mặt cầu gắn với đa diện', ['C.MC'], None)]
NOI = {1: 'có hình vẽ', 2: 'lời giải 1 bước', 3: 'nhãn còn chỗ ngờ'}
# loại câu: DS, TLN nâng lên 40 (tối thiểu của B10), 220 phiếu còn lại chia TN : TL theo tỉ lệ kho 1883 : 891
# loại câu của THI-GIAI theo tỉ lệ kho 1883 : 891 : 463 : 413, DS giảm vì kho ít bài đúng / sai có đáp án tài liệu mà đề không cần hình
BO = {'t4c': {'dau': 'D', 'tap': 'dev', 'loai': {'TN': 44, 'TL': 48, 'TLN': 16, 'DS': 12}, 'ma': 5, 'cam': set(), 'nhu_thuong': set()},
      'thi': {'dau': 'F', 'tap': 'thi', 'loai': {'TN': 106, 'TL': 50, 'TLN': 26, 'DS': 18}, 'ma': 5, 'cam': {1}, 'nhu_thuong': {2, 3}}}

SQL = r"""
select coalesce(json_agg(row_to_json(t)), '[]') from (
 select i.code, i.format, g.grades, g.legacy, i.stem, i.parts, i.choices, i.answer, i.labels, i.source_label, i.has_figure, i.solution_source,
        exists (select 1 from lego_answer_printed a where a.item_code = i.code) as dap_an_sua,
        i.content_hash as item_hash, s.version_key, s.parts as sol, s.origin, s.flag,
        (select json_agg(json_build_object('id', ip.part_id, 'A', ip.a, 'C', nullif(ip.c,''), 'O', nullif(ip.o,''), 'P', ip.p,
                'form', json_build_object('m', f.m, 'h', f.h, 'd', f.d, 'q', f.q, 'c', f.c, 'o', f.o)) order by ip.ord)
           from lego_item_part ip left join lego_form f on f.id = ip.form_id where ip.item_code = i.code) as y
 from lego_item i
 left join lego_item_solution s on s.item_code = i.code
 left join lego_item_grade g on g.item_code = i.code
 order by i.code) t
"""


def h(*p):
    return hashlib.sha256('|'.join(p).encode()).hexdigest()


def doc(ten):
    return [json.loads(l) for l in (HERE / ten).read_text(encoding='utf-8').splitlines()]


def kho():
    p = subprocess.run(PSQL + [SQL], capture_output=True, text=True, check=True, stdin=subprocess.DEVNULL)
    K = json.loads(p.stdout)
    van_tay = h(*(json.dumps([i['code'], i['item_hash'], i['version_key'], i['labels'], i['y']], sort_keys=True) for i in K))
    return K, van_tay


# ---------- mã và tổ hợp: một cách đếm cho bài kho lẫn phiếu ----------
def ma_cua(dang, ys):
    return {c for c in [dang.get(k) for k in 'MHDQ'] + [y[k] for y in ys or [] for k in 'CO'] if c}


def to_hop(dang):
    return tuple(dang.get(k) for k in 'HDQ')


def ma_kho(i): return ma_cua(i['labels'], i['y'])
def ma_phieu(p): return ma_cua(p['dang'], p['y'])


def nhom(ys):
    """Như bs.group_of, thêm nhóm mặt cầu."""
    tops = [t for t in (bs.top(y['C'] or y['O']) for y in ys) if t]
    cnt = Counter(tops)
    dau = next(t for t in tops if cnt[t] == max(cnt.values()))
    return next(g for g in GROUPS if dau in g[2])


# ---------- bài dùng được ----------
def bac(it):
    """-> None (không dùng được) hoặc danh sách bậc nới; [] là bài thường."""
    ys = it['y']
    if it['solution_source'] != 'nguon' or it['origin'] != 'source' or not (it['answer'] or '').strip() or it['dap_an_sua']:
        return None
    if it['flag'] or not it['sol'] or not it['labels'].get('M') or not ys or any(not (y['C'] or y['O']) for y in ys):
        return None
    if len(it['grades'] or []) != 1 or check_cau.check(check_cau.from_kho(it | {'lop': it['grades'][0]})):
        return None
    if it['format'] == 'TL':
        if any((p.get('result') or {}).get('origin') != 'source' for p in it['sol']) or all(y['A'] == 'A.CM' for y in ys):
            return None
    elif any(p.get('answerMatch') != 'khop' for p in it['sol']):
        return None
    out = []
    if it['has_figure'] or 'X.HINH-VE' in (it['labels'].get('X') or []) or \
            re.search(r'hình vẽ|hình bên|như hình|hình dưới|bảng sau|đồ thị', it['stem'], re.I):
        out.append(1)
    if bs.n_steps(it) < 2:
        out.append(2)
    if it['labels'].get('unsure'):
        out.append(3)
    return out


class Chon:
    """Chọn bài cho hai bộ; giữ danh sách đã lấy để không trùng mã bài lẫn chữ đề."""

    def __init__(self, K):
        cu = {b['code'] for t in ('BENCH-100.jsonl', 'BENCH-T3.jsonl') for b in doc(t)} | bs.BAI_MAU
        self.chu = {i['code']: self._chu(i) for i in K}
        self.da = [self.chu[c] for c in sorted(cu) if c in self.chu]
        self.pool = []
        for i in K:
            if i['code'] in cu or (b := bac(i)) is None:
                continue
            i.update(bac=b, ma=ma_kho(i), th=to_hop(i['labels']), g=nhom(i['y'])[0], hs=h(SEED, i['code']))
            self.pool.append(i)
        self.pool.sort(key=lambda i: i['hs'])

    @staticmethod
    def _chu(i):
        s = score.chu_day_du(i['stem'], [p.get('text') for p in i['parts'] or []])
        return score.khoa_chu(s), score.cum5(s)

    def lay(self, it, bo):
        """Thêm bài vào bộ; bài trùng chữ (khoá chữ, hoặc cụm 5 từ từ 0,8 như cổng 5) với bài đã lấy thì bỏ khỏi kho chọn."""
        self.pool.remove(it)
        k, m = self.chu[it['code']]
        if any(k == k2 or len(m & m2) >= 0.8 * len(m | m2) for k2, m2 in self.da):
            return False
        self.da.append((k, m))
        bo.append(it)
        return True

    def phu(self, bo, cau_hinh, can):
        """Tham lam: mỗi lượt lấy bài gỡ được nhiều chỉ tiêu còn thiếu nhất, chỉ tiêu càng khan bài càng nặng.
        can: {khoá: số cần}; khoá là mã, tổ hợp hoặc nhóm."""
        while True:
            thieu = {k: hut for k, n in can.items() if (hut := n - sum(k in khoa(i) for i in bo)) > 0}
            con_loai = Counter(cau_hinh['loai'])
            con_loai.subtract(i['format'] for i in bo)
            ung = [i for i in self.pool if con_loai[i['format']] > 0 and not cau_hinh['cam'] & set(i['bac'])]
            muc = lambda i: max(set(i['bac']) - cau_hinh['nhu_thuong'], default=0)
            co = {b: Counter(k for i in ung if muc(i) <= b for k in khoa(i)) for b in range(4)}
            diem = []
            for i in ung:
                # bài nới chỉ được tính cho chỉ tiêu mà các bậc thấp hơn không đủ bài
                b = muc(i)
                hop = [k for k in khoa(i) if k in thieu and (b == 0 or co[b - 1][k] < thieu[k])]
                if hop:
                    diem.append((-round(sum(thieu[k] / co[3][k] for k in hop), 9), b, i['hs'], i))
            if not diem:
                return thieu
            self.lay(min(diem, key=lambda d: d[:3])[3], bo)

    def lap(self, bo, cau_hinh, ti_le_mang, uu_tien=lambda i: 0):
        """Lấp đủ số theo loại câu: bậc thấp trước, mảng đang hụt so với kho trước, dạng mịn chưa có trước, rồi thứ tự băm."""
        for f, n in cau_hinh['loai'].items():
            while (dang_co := sum(i['format'] == f for i in bo)) < n:
                mang = Counter(i['labels']['M'] for i in bo if i['format'] == f)
                min_ = Counter(bs.fine_key(i) for i in bo)
                lo = Counter(bs.lot(i['code']) for i in bo)
                ung = [i for i in self.pool if i['format'] == f and not cau_hinh['cam'] & set(i['bac'])]
                if not ung:
                    sys.exit(f'hết bài {f}: mới có {dang_co}/{n}')
                self.lay(min(ung, key=lambda i: (max(set(i['bac']) - cau_hinh['nhu_thuong'], default=0), uu_tien(i), -round(ti_le_mang[f][i['labels']['M']] * n - mang[i['labels']['M']], 6),
                                                 min_[bs.fine_key(i)], lo[bs.lot(i['code'])] // 5, i['hs'])), bo)


def khoa(i):
    return i['ma'] | {i['th'], i['g']}


def chi_tieu(K):
    dem = Counter(c for i in K for c in ma_kho(i))
    th = Counter(to_hop(i['labels']) for i in K)
    return dem, {t: n for t, n in th.items() if n >= 10}, th


def chon(K):
    ma, _, _ = chi_tieu(K)
    cu = Counter(c for t in ('PHIEU-100.jsonl', 'PHIEU-T3.jsonl') for p in doc(t) for c in ma_phieu(p))
    yeu = {c for c in ma if cu[c] < 5}
    ti_le = {f: {m: n / sum(d.values()) for m, n in d.items()} for f in BO['t4c']['loai']
             for d in [Counter(i['labels'].get('M') for i in K if i['format'] == f)]}
    C, t4c, thi = Chon(K), [], []
    C.phu(t4c, BO['t4c'], {c: BO['t4c']['ma'] for c in yeu})
    C.phu(thi, BO['thi'], {c: BO['thi']['ma'] for c in ma})
    # T4C dồn vào mã yếu: bài chứa nhiều mã yếu đi trước
    C.lap(t4c, BO['t4c'], ti_le, lambda i: -min(2, len(i['ma'] & yeu)))
    C.lap(thi, BO['thi'], ti_le)
    return {'t4c': t4c, 'thi': thi}


def dong(bo, items):
    items = sorted(items, key=lambda i: (i['g'], ['DS', 'TLN', 'TN', 'TL'].index(i['format']), i['hs']))
    co = Counter(i['g'] for i in items)
    out = []
    for n, i in enumerate(items, 1):
        ten = next(g[1] for g in GROUPS if g[0] == i['g'])
        b = bs.bench_row(n, i['g'], ten, BO[bo]['tap'], i | {'lop': i['grades'][0]}, co[i['g']])
        out.append(b | {'ma': f"{BO[bo]['dau']}{n:03d}", 'chuong_trinh_cu': i['legacy'], 'noi': i['bac']})
    return out


# ---------- đo trên tệp đã ghi ----------
def do(K, van_tay):
    ma, th10, _ = chi_tieu(K)
    P = {t: doc(f'PHIEU-{t}.jsonl') for t in ('100', 'T3', 'T4C')}
    B = {t: doc(f'BENCH-{t}.jsonl') for t in P} | {'THI': doc('THI-GIAI.jsonl')}
    loi = []

    def dung(dk, chu):
        print(('ĐẠT   ' if dk else 'HỎNG  ') + chu)
        if not dk:
            loi.append(chu)

    dem = {t: Counter(c for p in P[t] for c in ma_phieu(p)) for t in P} | {'THI': Counter(c for b in B['THI'] for c in ma_cua(b['nhan_bai'], b['y']))}
    dem['cu'] = dem['100'] + dem['T3']
    yeu = {c for c in ma if dem['cu'][c] < 5}
    muc = lambda d: (sum(d[c] >= 5 for c in ma), sum(1 <= d[c] < 5 for c in ma), sum(not d[c] for c in ma))
    print(f'kho {len(K)} bài · vân tay {van_tay[:16]} · {len(ma)} mã · {len(th10)} tổ hợp hình, đáy, quan hệ từ 10 bài')
    for ten, d, bs_ in (('160 phiếu cũ', dem['cu'], B['100'] + B['T3']), ('T4C', dem['T4C'], B['T4C']), ('cũ + T4C', dem['cu'] + dem['T4C'], B['100'] + B['T3'] + B['T4C']),
                        ('THI-GIAI', dem['THI'], B['THI'])):
        print(f'{ten}: {len(bs_)} · mã từ 5 lần / 1–4 / 0 = {muc(d)} · tổ hợp lớn {len({to_hop(b["nhan_bai"]) for b in bs_} & set(th10))}/{len(th10)}'
              f' · loại câu {dict(Counter(b["loai_cau"] for b in bs_))}')
    dung(len(P['T4C']) == 120 and len(B['THI']) == 200, 'T4C đúng 120 phiếu, THI-GIAI đúng 200 bài')
    dung(not any(1 in b['noi'] for b in B['THI']), 'THI-GIAI không bài nào cần hình')
    codes = [b['code'] for t in B for b in B[t]]
    dung(len(codes) == len(set(codes)), f'{len(codes)} bài của bốn bộ không trùng mã')
    kc = [(b['ma'], score.khoa_chu(s), score.cum5(s)) for t in B for b in B[t] for s in [score.chu_day_du(b['de'], [y['text'] for y in b['y_chu'] or []])]]
    giong = [(a[0], b[0]) for n, a in enumerate(kc) for b in kc[:n] if a[0][0] in 'DF'
             and (a[1] == b[1] or len(a[2] & b[2]) >= 0.8 * len(a[2] | b[2]))]
    dung(not giong, f'không bài mới nào trùng chữ đề với bài khác {giong[:5]}')
    dung([bs.phieu_row(b) for b in B['T4C']] == P['T4C'] and all(p.keys() == P['T3'][0].keys() for p in P['T4C']), 'T4C: phiếu sinh đúng từ bài mốc, cùng trường với phiếu cũ')
    by = {i['code']: i for i in K}
    moi = [(b, by[b['code']]) for t in ('T4C', 'THI') for b in B[t]]
    dung(all(b['item_hash'] == i['item_hash'] and b['nhan_bai'][k] == i['labels'].get(k) for b, i in moi for k in 'MHDQ'), 'nhãn trên tệp trùng nhãn bài thật trong kho')
    dung(all(i['solution_source'] == 'nguon' and i['origin'] == 'source' and not i['dap_an_sua'] and b['dap_an'] == i['answer'] and b['dap_an'].strip()
             for b, i in moi), f'{len(moi)} bài mới đều có lời giải và đáp án của tài liệu, tệp bài mốc kèm đúng đáp án đó')
    het = {b['code'] for t in ('100', 'T3') for b in B[t]} | bs.BAI_MAU
    dd = Counter(c for i in K if i['code'] not in het and bac(i) is not None for c in ma_kho(i))
    ten = {n[0]: n[1] for f in check_cau.TAX['facets'] for n in f['nodes']}
    print('\n| Mã | Nghĩa | Kho | Dùng được | Bộ cũ | T4C | THI-GIAI |')
    for c in sorted(ma, key=lambda c: ('MHDQCO'.index(c[0]), c)):
        print(f'| {c}{" *" if c in yeu else ""} | {ten[c]} | {ma[c]} | {dd[c]} | {dem["cu"][c]} | {dem["T4C"][c]} | {dem["THI"][c]} |')
    print(f'\nMã yếu (*, {len(yeu)} mã đo dưới 5 lần) có dưới 5 phiếu ở T4C (mã: T4C / bài dùng được):',
          ', '.join(f'{c} {dem["T4C"][c]}/{dd[c]}' for c in sorted(yeu, key=lambda c: (dem['T4C'][c], c)) if dem['T4C'][c] < 5))
    print('Mã dưới 5 bài ở THI-GIAI:', ', '.join(f'{c} {dem["THI"][c]}/{dd[c]}' for c in sorted(ma, key=lambda c: (dem['THI'][c], c)) if dem['THI'][c] < 5))
    for t in ('T4C', 'THI'):
        b = B[t]
        print(f'{t}: nhóm {dict(sorted(Counter(x["nhom"] for x in b).items()))} · mảng {dict(Counter(x["nhan_bai"]["M"] for x in b))}'
              f' · lớp {dict(Counter(x["lop"] for x in b))} · chương trình cũ {sum(x["chuong_trinh_cu"] for x in b)}'
              f' · bậc {dict(Counter(NOI[n] for x in b for n in x["noi"]))} · tự luận có ý chứng minh {sum(any(y["A"] == "A.CM" for y in x["y"]) for x in b)}')
    print(f'HỎNG {len(loi)} điều kiện' if loi else 'ĐẠT mọi điều kiện')
    return not loi


def main(argv):
    K, van_tay = kho()
    if '--do' in argv:
        sys.exit(0 if do(K, van_tay) else 1)
    giong = True
    for bo, items in chon(K).items():
        bench = dong(bo, items)
        tep = {'THI-GIAI': bench} if bo == 'thi' else {f'BENCH-{bo.upper()}': bench, f'PHIEU-{bo.upper()}': [bs.phieu_row(b) for b in bench]}
        for ten, rows in tep.items():
            f, chu = HERE / f'{ten}.jsonl', bs.dump(rows)
            if '--check' in argv:
                giong &= f.exists() and f.read_text(encoding='utf-8') == chu
            else:
                f.write_text(chu, encoding='utf-8')
            print(f'{f.name}: {len(rows)} dòng · sha256 {h(chu)[:16]}')
    print(f'vân tay kho {van_tay[:16]} · hạt giống {SEED}')
    if '--check' in argv:
        print(f'chọn lại: {"GIỐNG" if giong else "KHÁC"} ba tệp đang có')
        sys.exit(0 if giong else 1)


if __name__ == '__main__':
    main(sys.argv[1:])
