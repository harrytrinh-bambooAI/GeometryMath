#!/usr/bin/env python3
"""Lập bộ đo T6: thêm bài thật cho các dạng mà T4 quá ít bài, để mỗi dạng có T4 + T6 = 20 bài (kho thiếu thì lấy hết).
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben
Chạy (chỉ đọc CSDL dev, không gọi AI):
  python3 lap_t6.py            -> BENCH-T6.jsonl, PHIEU-T6.jsonl (G001…)
  python3 lap_t6.py --check    chọn lại rồi so từng byte; thoát 0 khi giống hệt
  python3 lap_t6.py --do       in các bảng của BO-T6.md (từng dạng, bài bị loại vì gì, bài gần trùng)
  python3 lap_t6.py selftest   luật chọn + mọi điều kiện trên tệp đã ghi
Luật chọn như lap_t4.py, chỉ nới MỘT điều: lời giải trong kho được phép do AI viết (hoàn toàn hay một phần), miễn đáp án là của
tài liệu, không bị sửa, không mang cờ và lời giải khớp đáp án ở mọi ý. Tự luận: máy không so được lời giải AI với tài liệu, nên
vẫn đòi kết quả từng ý là của tài liệu như T4. Cột thêm: loi_giai_tu = nguon (chép trọn từ tài liệu) | ai (có phần AI viết).
Bài gần trùng (với T4, T4C, BENCH-100, BENCH-T3, bốn câu mẫu, hoặc nhau trong T6): xem trung().
Lịch sử: v1.00 · 2026-12-30 · bản đầu · Ben
"""
import re, sys
from collections import Counter

sys.dont_write_bytecode = True
import lap_t4 as t4  # noqa: E402
import bench_select as bs, build_lenh as bl, check_cau, score  # noqa: E402

SEED = 'geo-bench-t6-v1'
DU = 20
DANG = ['C.VEC.LUC', 'O.VEC', 'C.VEC', 'O.DT.VTCP', 'O.VEC.TCH', 'C.KC.DT-SS', 'O.HC-DX', 'O.MP.VTPT',
        'C.MC.NOI', 'C.VT.THUA-NHAN', 'O.MC', 'O.VEC.LUC', 'O.MC.PT', 'O.VEC.TVH']
CU = ('100', 'T3', 'T4C', 'T4')
NG_CHU, NG_CUM5, NG_DIEM = 0.5, 0.8, 3  # ngưỡng gần trùng
t4.BO['t6'] = ('G', 'test', DU)

LY_DO = ['không có lời giải trong kho', 'không có đáp án của tài liệu', 'đáp án bị sửa', 'mang cờ', 'lời giải không khớp đáp án (hoặc không so được)',
         'tự luận: kết quả không phải của tài liệu', 'tự luận toàn chứng minh', 'thiếu nhãn', 'không đúng một lớp', 'cần hình', 'không qua check_cau']


def ly_do(it):
    """-> các điều kiện bài không đạt, theo thứ tự LY_DO; rỗng là dùng được."""
    sol, ys, tl = it['sol'] or [], it['y'], it['format'] == 'TL'
    khop = [p.get('answerMatch') for p in sol]
    hinh = bool(it['has_figure'] or 'X.HINH-VE' in (it['labels'].get('X') or []) or re.search(r'hình vẽ|hình bên|như hình|hình dưới|bảng sau|đồ thị', t4.chu_bai(it), re.I))
    ra = [
        not sol,
        not (it['answer'] or '').strip() or 'khong-co-dap-an-nguon' in khop,
        bool(it['dap_an_sua']) or any(p.get('aiChangedAnswer') for p in sol),
        bool(it['flag']),
        bool(sol) and not tl and any(k not in ('khop', 'khong-co-dap-an-nguon') for k in khop),
        bool(sol) and tl and any((p.get('result') or {}).get('origin') != 'source' for p in sol),
        bool(ys) and tl and all(y['A'] == 'A.CM' for y in ys),
        not it['labels'].get('M') or not ys or len(t4.dang_cua(ys)) != len(ys),
        len(it['grades'] or []) != 1,
        hinh,
    ]
    out = [n for n, x in zip(LY_DO, ra) if x]
    if sol and ys and len(it['grades'] or []) == 1 and check_cau.check(check_cau.from_kho(it | {'lop': it['grades'][0]})):
        out.append(LY_DO[-1])
    return out


def du_kien(s):
    """Tập điểm có toạ độ và tập phương trình trong đề: hai bài chung dữ kiện là cùng đề dù hỏi khác."""
    s = re.sub(r'\\[,;! ]|\s|\\mathrm|[{}]', '', s)
    return (set(re.findall(r"[A-Z]'?\((?:-?\d[\d,]*;){2}-?\d[\d,]*\)", s)),
            {e.strip('.,;:') for seg in s.split('$')[1::2] for e in [seg.split(':')[-1]] if len(e) >= 12 and '=' in e and re.search('[xt]', e) and re.search(r'\d', e)})


def dau_chu(it):
    s = t4.chu_bai(it)
    return score.khoa_chu(s), score.cum5(s), bl.cum(s)[0], it['code'], du_kien(s)


def trung(a, da):
    """a, da[i]: dau_chu(). Trùng khi cùng khoá chữ, cụm 5 từ giống từ NG_CUM5 (luật T4), cụm 3 từ (giữ số) giống từ NG_CHU,
    chung từ NG_DIEM điểm cùng toạ độ, hoặc chung một phương trình.
    -> (mã bài bị trùng, độ giống) hoặc None."""
    for b in da:
        j5, j3 = len(a[1] & b[1]) / len(a[1] | b[1]), len(a[2] & b[2]) / len(a[2] | b[2])
        if a[0] == b[0] or j5 >= NG_CUM5 or j3 >= NG_CHU or len(a[4][0] & b[4][0]) >= NG_DIEM or a[4][1] & b[4][1]:
            return b[3], max(j3, j5, float(a[0] == b[0]))


def chon(K):
    by = {i['code']: i for i in K}
    B = {t: t4.doc(f'BENCH-{t}.jsonl') for t in CU}
    cu = {b['code'] for t in CU for b in B[t]} | bs.BAI_MAU
    da = [dau_chu(by[c]) for c in sorted(cu) if c in by]
    co_t4 = Counter(b['dang_chinh'] for b in B['T4'])
    pool = {i['code']: i | {'hs': t4.h(SEED, i['code'])} for i in K if i['code'] not in cu and not ly_do(i)}
    co = Counter(c for i in pool.values() for c in set(t4.dang_cua(i['y'])))
    out, bo_trung = [], []
    for d in sorted(DANG, key=lambda d: (co[d], d)):
        lay = []
        while len(lay) < DU - co_t4[d]:
            ung = [i for i in pool.values() if d in t4.dang_cua(i['y'])]
            if not ung:
                break
            dem = [Counter(f(i) for i in lay) for f in (lambda i: t4.to_hop(i['labels']), lambda i: i['format'], lambda i: bs.lot(i['code']))]
            hinh = Counter(i['labels'].get('H') for i in out + lay)
            it = min(ung, key=lambda i: (bool(i['labels'].get('unsure')), 2 * t4.dang_cua(i['y']).count(d) < len(i['y']), dem[0][t4.to_hop(i['labels'])],
                                         hinh[i['labels'].get('H')] // 3 if i['labels'].get('H') else 0,
                                         dem[1][i['format']], dem[2][bs.lot(i['code'])], i['hs']))
            del pool[it['code']]
            dau = dau_chu(it)
            if t := trung(dau, da):
                bo_trung.append((d, it['code'], *t))
                continue
            da.append(dau)
            lay.append(it | {'dang_chinh': d})
        out += lay
    return out, bo_trung


def dong(items):
    goc = {i['code']: i for i in items}
    return [b | {'loi_giai_tu': 'nguon' if goc[b['code']]['solution_source'] == 'nguon' and goc[b['code']]['origin'] == 'source' else 'ai'}
            for b in t4.dong('t6', items)]


def bang(K, bench, bo_trung):
    """-> {dạng: số liệu} cho --do."""
    B = {t: t4.doc(f'BENCH-{t}.jsonl') for t in CU}
    cu = {b['code'] for t in CU for b in B[t]} | bs.BAI_MAU
    t4c = Counter(b['dang_chinh'] for b in B['T4'])
    t6 = Counter(b['dang_chinh'] for b in bench)
    da_t6 = {b['code'] for b in bench}
    out = {}
    for d in DANG:
        kho = [i for i in K if d in t4.dang_cua(i['y'])]
        ld = {i['code']: ly_do(i) for i in kho if i['code'] not in cu}
        con = {c for c, x in ld.items() if not x}
        tr = {c for _, c, *_ in bo_trung if c in con}
        cua = [b for b in bench if b['dang_chinh'] == d]
        out[d] = {'kho': len(kho), 'da_dung': sum(i['code'] in cu for i in kho), 'loai': Counter(x[0] for x in ld.values() if x),
                  'them': Counter(y for x in ld.values() for y in x), 'duy': Counter(x[0] for x in ld.values() if len(x) == 1),
                  'con': len(con), 'trung': len(tr), 'khac_dang': len((con & da_t6) - {b['code'] for b in cua}),
                  't4': t4c[d], 't6': t6[d], 'mat': sum(d in t4.dang_cua(b['y']) for b in B['T4'] + bench),
                  'loai_cau': Counter(b['loai_cau'] for b in cua), 'tu': Counter(b['loi_giai_tu'] for b in cua)}
    return out


def in_bang(K, van_tay):
    items, bo_trung = chon(K)
    bench = dong(items)
    T = bang(K, bench, bo_trung)
    s = lambda c: ', '.join(f'{k} {v}' for k, v in sorted(c.items())) or '—'
    print(f'kho {len(K)} bài · vân tay {van_tay[:16]} · T6 {len(bench)} bài · loại câu {s(Counter(b["loai_cau"] for b in bench))}'
          f' · lời giải {s(Counter(b["loi_giai_tu"] for b in bench))} · nhãn ngờ {[b["ma"] for b in bench if b["nhan_ngo"]]}'
          f' · chương trình cũ {sum(b["chuong_trinh_cu"] for b in bench)}')
    print('\n| Dạng | Trong kho | Đã ở bộ khác | Không đạt điều kiện | Gần trùng | Đã lấy cho dạng khác | T4 | T6 | Tổng | Có mặt T4+T6 | Loại câu T6 | Lời giải T6 |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    for d, x in T.items():
        print(f'| {d} | {x["kho"]} | {x["da_dung"]} | {sum(x["loai"].values())} | {x["trung"]} | {x["khac_dang"]} | {x["t4"]} | {x["t6"]} | {x["t4"] + x["t6"]} | {x["mat"]} | {s(x["loai_cau"])} | {s(x["tu"])} |')
    print('\n| Dạng | Điều kiện loại (mỗi bài tính một lần, ở điều kiện đầu tiên không đạt) | Trong đó chỉ vướng đúng điều ấy |\n|---|---|---|')
    for d, x in T.items():
        print(f'| {d} | {s(x["loai"])} | {s(x["duy"])} |')
    print('\n| Dạng chọn | Bài bỏ | Gần với | Độ giống |\n|---|---|---|---|')
    for d, c, voi, j in bo_trung:
        print(f'| {d} | {c} | {voi} | {j:.2f} |')


def selftest(K):
    loi = []

    def dung(dk, chu):
        print(('ĐẠT   ' if dk else 'HỎNG  ') + chu)
        if not dk:
            loi.append(chu)

    # luật: mọi bài T4 nhận thì T6 cũng nhận; chỉ nới nguồn lời giải
    dung(all(not ly_do(i) for i in K if t4.dung_duoc(i)), 'bài nào đạt luật T4 cũng đạt luật T6')
    mau = next(i for i in K if t4.dung_duoc(i) and i['format'] == 'TN')
    sol = lambda **k: [p | k for p in mau['sol']]
    dung(not ly_do(mau | {'solution_source': 'ai', 'origin': 'ai'}), 'lời giải AI khớp đáp án tài liệu: nhận')
    for sua in ({'flag': 'nghi-dap-an-nguon-sai'}, {'dap_an_sua': True}, {'answer': ''}, {'sol': sol(answerMatch='khong-co-dap-an-nguon')},
                {'sol': sol(answerMatch='khong-chuan-hoa-duoc')}, {'sol': sol(aiChangedAnswer=True)}, {'sol': []}, {'has_figure': True}, {'grades': [11, 12]}):
        dung(bool(ly_do(mau | sua)), f'bị loại khi {list(sua)} = {str(list(sua.values())[0])[:40]}')
    a = dau_chu(mau)
    dung(trung(a, [a]) is not None and trung(a, [dau_chu(mau | {'code': 'x', 'stem': 'Cho tam giác đều. Tính chu vi.', 'parts': []})]) is None, 'dò gần trùng bắt chính nó, bỏ qua bài khác')
    de = lambda c, chu: dau_chu({'code': c, 'stem': chu, 'parts': []})
    d4 = 'Trong không gian, cho bốn điểm $A(1;-2;0)$, $B(2;0;3)$, $C(-2;1;3)$, $D(0;1;1)$. '
    dung(trung(de('a', d4 + 'Tính thể tích khối tứ diện.'), [de('b', 'Cho $A(1;-2;0)$, $B(2;0;3)$, $C(-2;1;3)$. Viết phương trình mặt phẳng qua ba điểm ấy rồi tìm một vectơ pháp tuyến.')]) is not None,
         'cùng ba điểm có toạ độ: là cùng đề')

    B = {t: t4.doc(f'BENCH-{t}.jsonl') for t in CU + ('T6',)}
    b6, p6, by = B['T6'], t4.doc('PHIEU-T6.jsonl'), {i['code']: i for i in K}
    cu = {b['code'] for t in CU for b in B[t]} | bs.BAI_MAU
    codes = [b['code'] for b in b6]
    dung([b['ma'] for b in b6] == [f'G{n:03d}' for n in range(1, len(b6) + 1)] and len(set(codes)) == len(codes) and not set(codes) & cu, f'{len(b6)} bài G001…, không trùng mã với bộ khác')
    dung(all(set(b) == set(B['T4'][0]) | {'loi_giai_tu'} for b in b6) and [bs.phieu_row(b) for b in b6] == p6, 'cùng cột với T4 thêm loi_giai_tu; phiếu sinh đúng từ bài mốc')
    dung(all(not ly_do(by[b['code']]) and b['dap_an'] == by[b['code']]['answer'] and b['item_hash'] == by[b['code']]['item_hash']
             and all(p['buoc'] for p in b['loi_giai']) and b['dang_chinh'] in DANG and b['dang_chinh'] in t4.dang_cua(b['y']) for b in b6),
         'bài nào cũng đạt luật, đáp án và chữ trùng kho, thuộc đúng dạng chính')
    da = [dau_chu(by[c]) for c in sorted(cu) if c in by]
    giong6 = []
    for c in codes:
        a = dau_chu(by[c])
        if t := trung(a, da):
            giong6.append((c, *t))
        da.append(a)
    dung(not giong6, f'không bài nào gần trùng bộ khác hay nhau {giong6[:5]}')
    n4, n6 = (Counter(b['dang_chinh'] for b in B[t]) for t in ('T4', 'T6'))
    dung(all(n4[d] + n6[d] <= DU for d in DANG), 'không dạng nào quá 20 bài T4 + T6')
    items, _ = chon(K)
    dung(bs.dump(dong(items)) == bs.dump(b6), 'chọn lại ra đúng tệp đang có')
    print(f'HỎNG {len(loi)} điều kiện' if loi else 'selftest: ĐẠT')
    return not loi


def main(argv):
    K, van_tay = t4.kho()
    if 'selftest' in argv:
        sys.exit(0 if selftest(K) else 1)
    if '--do' in argv:
        return in_bang(K, van_tay)
    bench = dong(chon(K)[0])
    giong_ = True
    for ten, rows in (('BENCH', bench), ('PHIEU', [bs.phieu_row(b) for b in bench])):
        f, chu = t4.HERE / f'{ten}-T6.jsonl', bs.dump(rows)
        if '--check' in argv:
            giong_ &= f.exists() and f.read_text(encoding='utf-8') == chu
        else:
            f.write_text(chu, encoding='utf-8')
        print(f'{f.name}: {len(rows)} dòng · sha256 {t4.h(chu)[:16]}')
    print(f'vân tay kho {van_tay[:16]} · hạt giống {SEED}')
    if '--check' in argv:
        print(f'chọn lại: {"GIỐNG" if giong_ else "KHÁC"} hai tệp đang có')
        sys.exit(0 if giong_ else 1)


if __name__ == '__main__':
    main(sys.argv[1:])
