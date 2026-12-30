#!/usr/bin/env python3
"""Lập bộ đo T7: thêm bài thật cho MỌI dạng tới khi T4 + T6 + T7 = 30 bài hoặc kho hết. PLAN-AI-SOAN-DE.md mục B11.
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben
Chạy (chỉ đọc CSDL dev, không gọi AI):
  python3 lap_t7.py            -> BENCH-T7.jsonl, PHIEU-T7.jsonl (H001…)
  python3 lap_t7.py --check    chọn lại rồi so từng byte; thoát 0 khi giống hệt
  python3 lap_t7.py --do       in số liệu và các bảng của BO-T7.md (từng dạng, bảy lô, bài bị loại, bài gần trùng)
  python3 lap_t7.py selftest   mọi điều kiện trên tệp đã ghi (luật một bài: xem thêm lap_t6.py selftest)
Điều kiện một bài (ly_do) và luật gần trùng (trung) dùng nguyên của lap_t6.py. Dạng khan bài chọn trước. Trong một dạng, ưu tiên
lần lượt: lời giải chép trọn từ tài liệu, nhãn chắc, bài hỏi chủ yếu về dạng đó, tổ hợp hình / đáy / quan hệ chưa có (tính cả
bài T4, T6 của dạng), hình còn ít, loại câu ít, lô nguồn ít, rồi thứ tự băm.
Lịch sử: v1.00 · 2026-12-30 · bản đầu · Ben
"""
import sys
from collections import Counter

sys.dont_write_bytecode = True
import lap_t4 as t4  # noqa: E402
import lap_t6 as t6  # noqa: E402
import bench_select as bs  # noqa: E402

SEED = 'geo-bench-t7-v1'
DU, SO_LO = 30, 7
CU = ('100', 'T3', 'T4C', 'T4', 'T6')
t4.BO['t7'] = ('H', 'test', DU)


def tron(it):
    """Lời giải chép trọn từ tài liệu."""
    return it['solution_source'] == 'nguon' and it['origin'] == 'source'


def cac_dang(K):
    return sorted({c for i in K for c in t4.dang_cua(i['y'])}, key=lambda c: ('CO'.index(c[0]), c))


def doc_cu(K):
    """-> (bài các bộ trước, mã đã dùng, dấu chữ của chúng)."""
    by = {i['code']: i for i in K}
    B = {t: t4.doc(f'BENCH-{t}.jsonl') for t in CU}
    cu = {b['code'] for t in CU for b in B[t]} | bs.BAI_MAU
    return B, cu, [t6.dau_chu(by[c]) for c in sorted(cu) if c in by]


def chon(K):
    B, cu, da = doc_cu(K)
    by = {i['code']: i for i in K}
    co_san = [by[b['code']] | {'dang_chinh': b['dang_chinh']} for t in ('T4', 'T6') for b in B[t]]
    pool = {i['code']: i | {'hs': t4.h(SEED, i['code'])} for i in K if i['code'] not in cu and not t6.ly_do(i)}
    co = Counter(c for i in pool.values() for c in set(t4.dang_cua(i['y'])))
    out, bo_trung = [], []
    for d in sorted(cac_dang(K), key=lambda d: (co[d], d)):
        truoc = [i for i in co_san if i['dang_chinh'] == d]
        lay = []
        while len(truoc) + len(lay) < DU:
            ung = [i for i in pool.values() if d in t4.dang_cua(i['y'])]
            if not ung:
                break
            dem = [Counter(f(i) for i in truoc + lay) for f in (lambda i: t4.to_hop(i['labels']), lambda i: i['format'], lambda i: bs.lot(i['code']))]
            hinh = Counter(i['labels'].get('H') for i in out + lay)
            it = min(ung, key=lambda i: (not tron(i), bool(i['labels'].get('unsure')), 2 * t4.dang_cua(i['y']).count(d) < len(i['y']),
                                         dem[0][t4.to_hop(i['labels'])], hinh[i['labels'].get('H')] // 3 if i['labels'].get('H') else 0,
                                         dem[1][i['format']], dem[2][bs.lot(i['code'])], i['hs']))
            del pool[it['code']]
            dau = t6.dau_chu(it)
            if t := t6.trung(dau, da):
                bo_trung.append((d, it['code'], *t))
                continue
            da.append(dau)
            lay.append(it | {'dang_chinh': d})
        out += lay
    return out, bo_trung


def dong(items):
    goc = {i['code']: i for i in items}
    return [b | {'loi_giai_tu': 'nguon' if tron(goc[b['code']]) else 'ai'} for b in t4.dong('t7', items)]


def chia_lo(rows):
    """Bảy lô mã liền nhau, hơn kém nhau nhiều nhất một bài."""
    q, r = divmod(len(rows), SO_LO)
    out, a = [], 0
    for n, ten in enumerate('abcdefg'[:SO_LO]):
        b = a + q + (n < r)
        out.append((ten, rows[a:b]))
        a = b
    return out


def in_bang(K, van_tay):
    items, bo_trung = chon(K)
    bench = dong(items)
    B, cu, _ = doc_cu(K)
    truoc = Counter(b['dang_chinh'] for t in ('T4', 'T6') for b in B[t])
    them = Counter(b['dang_chinh'] for b in bench)
    da_t7 = {b['code'] for b in bench}
    ld = {i['code']: t6.ly_do(i) for i in K if i['code'] not in cu}
    bo = {c for _, c, *_ in bo_trung}
    s = lambda c: ', '.join(f'{k} {v}' for k, v in sorted(c.items())) or '—'
    dang = cac_dang(K)
    sau = {d: truoc[d] + them[d] for d in dang}
    mat = Counter(c for b in B['T4'] + B['T6'] + bench for c in set(t4.dang_cua(b['y'])))
    print(f'kho {len(K)} bài · vân tay {van_tay[:16]} · đã ở bộ khác {len(cu)} · chưa dùng và đạt điều kiện {sum(not x for x in ld.values())}'
          f' · gần trùng bỏ {len(bo_trung)} · T7 {len(bench)} bài')
    print(f'loại câu {s(Counter(b["loai_cau"] for b in bench))} · lời giải {s(Counter(b["loi_giai_tu"] for b in bench))}'
          f' · lớp {s(Counter(b["lop"] for b in bench))} · mảng {s(Counter(b["nhan_bai"]["M"] for b in bench))}'
          f' · chương trình cũ {sum(b["chuong_trinh_cu"] for b in bench)} · nhãn ngờ {sum(b["nhan_ngo"] for b in bench)}')
    print(f'dạng {len(dang)} · sau T7 từ 11: {sum(v >= 11 for v in sau.values())} (trước {sum(truoc[d] >= 11 for d in dang)})'
          f' · từ 30: {sum(v >= 30 for v in sau.values())} · dưới 11: ' + ', '.join(f'{d} {sau[d]}' for d in dang if sau[d] < 11))
    print('\n| Lô | Mã đầu | Mã cuối | Số bài | Loại câu |\n|---|---|---|---|---|')
    for ten, rows in chia_lo(bench):
        print(f'| {ten} | {rows[0]["ma"]} | {rows[-1]["ma"]} | {len(rows)} | {s(Counter(b["loai_cau"] for b in rows))} |')
    print('\n| Dạng | Nghĩa | Trong kho | Trước (T4+T6) | T7 | Sau | Có mặt (T4+T6+T7) | Kho hết | Loại câu T7 | Lời giải T7 | Ở bộ khác | Không đạt | Gần trùng | Lấy cho dạng khác |')
    print('|' + '---|' * 14)
    for d in dang:
        kho = [i['code'] for i in K if d in t4.dang_cua(i['y'])]
        cua = [b for b in bench if b['dang_chinh'] == d]
        print(f'| {d} | {t4.TEN[d]} | {len(kho)} | {truoc[d]} | {them[d]} | {sau[d]} | {mat[d]} | {"hết" if sau[d] < DU else "—"}'
              f' | {s(Counter(b["loai_cau"] for b in cua))} | {s(Counter(b["loi_giai_tu"] for b in cua))}'
              f' | {sum(c in cu for c in kho)} | {sum(bool(ld.get(c)) for c in kho)} | {sum(c in bo for c in kho)}'
              f' | {sum(c in da_t7 for c in kho) - them[d]} |')
    chua = [x for x in ld.values() if x]
    print(f'\nbài chưa dùng bị loại {len(chua)} · theo điều kiện đầu tiên: {s(Counter(x[0] for x in chua))}'
          f' · chỉ vướng đúng một điều: {s(Counter(x[0] for x in chua if len(x) == 1))}')
    print('\n| Dạng chọn | Bài bỏ | Gần với | Độ giống |\n|---|---|---|---|')
    for d, c, voi, j in bo_trung:
        print(f'| {d} | {c} | {voi} | {j:.2f} |')


def selftest(K):
    loi = []

    def dung(dk, chu):
        print(('ĐẠT   ' if dk else 'HỎNG  ') + chu)
        if not dk:
            loi.append(chu)

    B, cu, da = doc_cu(K)
    b7, p7, by = t4.doc('BENCH-T7.jsonl'), t4.doc('PHIEU-T7.jsonl'), {i['code']: i for i in K}
    codes = [b['code'] for b in b7]
    dung([b['ma'] for b in b7] == [f'H{n:03d}' for n in range(1, len(b7) + 1)] and len(set(codes)) == len(codes) and not set(codes) & cu,
         f'{len(b7)} bài H001…, không trùng mã với BENCH-100, T3, T4C, T4, T6 và bài mẫu')
    dung(all(set(b) == set(B['T6'][0]) for b in b7) and [bs.phieu_row(b) for b in b7] == p7, 'cùng cột với T6; phiếu sinh đúng từ bài mốc')
    dung(all(not t6.ly_do(by[b['code']]) and b['dap_an'] == by[b['code']]['answer'] and b['item_hash'] == by[b['code']]['item_hash']
             and b['loi_giai_tu'] == ('nguon' if tron(by[b['code']]) else 'ai') and all(p['buoc'] for p in b['loi_giai'])
             and b['dang_chinh'] in t4.dang_cua(b['y']) for b in b7),
         'bài nào cũng đạt luật, đáp án và chữ trùng kho, thuộc đúng dạng chính')
    giong = []
    for c in codes:
        a = t6.dau_chu(by[c])
        if t := t6.trung(a, da):
            giong.append((c, *t))
        da.append(a)
    dung(not giong, f'không bài nào gần trùng bộ khác hay nhau {giong[:5]}')
    tong = Counter(b['dang_chinh'] for b in B['T4'] + B['T6'] + b7)
    dung(all(v <= DU for v in tong.values()), f'không dạng nào quá {DU} bài T4 + T6 + T7')
    # kho hết thật: dạng chưa đủ thì mọi bài đạt luật còn lại của dạng đều đã lấy hoặc gần trùng
    sot = [(d, i['code']) for d in cac_dang(K) if tong[d] < DU for i in K
           if d in t4.dang_cua(i['y']) and i['code'] not in cu and i['code'] not in codes and not t6.ly_do(i) and not t6.trung(t6.dau_chu(i), da)]
    dung(not sot, f'dạng chưa đủ {DU} thì kho không còn bài dùng được {sot[:5]}')
    lo = chia_lo(b7)
    co = [len(r) for _, r in lo]
    dung([b for _, r in lo for b in r] == b7 and max(co) - min(co) <= 1, f'bảy lô liền mã, cỡ {co}')
    items, _ = chon(K)
    dung(bs.dump(dong(items)) == bs.dump(b7), 'chọn lại ra đúng tệp đang có')
    print(f'HỎNG {len(loi)} điều kiện' if loi else 'selftest: ĐẠT')
    return not loi


def main(argv):
    K, van_tay = t4.kho()
    if 'selftest' in argv:
        sys.exit(0 if selftest(K) else 1)
    if '--do' in argv:
        return in_bang(K, van_tay)
    bench = dong(chon(K)[0])
    giong = True
    for ten, rows in (('BENCH', bench), ('PHIEU', [bs.phieu_row(b) for b in bench])):
        f, chu = t4.HERE / f'{ten}-T7.jsonl', bs.dump(rows)
        if '--check' in argv:
            giong &= f.exists() and f.read_text(encoding='utf-8') == chu
        else:
            f.write_text(chu, encoding='utf-8')
        print(f'{f.name}: {len(rows)} dòng · sha256 {t4.h(chu)[:16]}')
    print(f'vân tay kho {van_tay[:16]} · hạt giống {SEED}')
    if '--check' in argv:
        print(f'chọn lại: {"GIỐNG" if giong else "KHÁC"} hai tệp đang có')
        sys.exit(0 if giong else 1)


if __name__ == '__main__':
    main(sys.argv[1:])
