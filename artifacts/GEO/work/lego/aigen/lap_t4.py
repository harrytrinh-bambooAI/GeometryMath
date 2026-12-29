#!/usr/bin/env python3
"""Lập hai bộ bài thật phủ đủ dạng của kho: T4 (đo, mỗi dạng 8 bài) và T4C (chỉnh lệnh, mỗi dạng 2 bài).
Dạng = một mã câu hỏi (lớp C, hoặc lớp O của mảng Oxyz) trong taxonomy đang có bài trong kho. PLAN-AI-SOAN-DE.md mục B10.
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben
Chạy (chỉ đọc CSDL dev, không gọi AI):
  python3 lap_t4.py           -> BENCH-T4 + PHIEU-T4 (E001…), BENCH-T4C + PHIEU-T4C (D001…), đuôi .jsonl
  python3 lap_t4.py --check   chọn lại rồi so từng byte với bốn tệp đang có; thoát 0 khi giống hệt
  python3 lap_t4.py --do      đo độ phủ trên chính các tệp đã ghi; thoát 0 khi mọi điều kiện của bộ đều đạt
Hạt giống SEED cố định: kho chưa đổi (cùng vân tay kho) thì chạy lại ra y hệt.
Bài được dùng: solution_source = 'nguon' và mọi bước chép từ tài liệu; có đáp án của tài liệu, không phải đáp án tính lại; không cờ;
đọc chữ là đủ (không cần hình); qua check_cau; không nằm trong BENCH-100, BENCH-T3, bốn câu mẫu của lệnh. Trắc nghiệm, đúng / sai,
trả lời ngắn: lời giải khớp đáp án ở mọi ý. Tự luận: mọi ý có kết quả của tài liệu và có ít nhất một ý không phải chứng minh
(bài toàn chứng minh không có đáp án để so).
Dạng thiếu bài thì ít bài hơn và được liệt kê; không bù bằng bài lời giải AI, không bù bằng dạng khác.
Thứ tự: dạng khan bài chọn trước; mỗi dạng lấy đủ T4 rồi tới T4C. Trong một dạng: nhãn chắc trước, bài hỏi chủ yếu về dạng đó trước,
tổ hợp hình / đáy / quan hệ chưa có trước, hình còn ít trong cả bộ trước, loại câu ít trước, lô nguồn ít trước, rồi thứ tự băm.
Trường thêm ở tệp bài mốc (phiếu giữ nguyên khuôn cũ vì được gửi nguyên cho model):
  dang_chinh       dạng mà bài được chọn cho
  gia_thiet        chữ đề phần cho trước           so_lieu   số đo trong gia_thiet, chép nguyên văn
  dieu_hoi         mỗi ý một mục: y, chu (câu hỏi hoặc mệnh đề), so_lieu trong câu đó, A, C, O
  chuong_trinh_cu  true: bài lớp 12 chương trình cũ    nhan_ngo  true: bài còn nhãn chưa chắc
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
BO = {'t4': ('E', 'test', 8), 't4c': ('D', 'dev', 2)}  # chữ đầu mã phiếu, tập, số bài mỗi dạng
TEN = {n[0]: n[1] for f in check_cau.TAX['facets'] for n in f['nodes']}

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
    return K, h(*(json.dumps([i['code'], i['item_hash'], i['version_key'], i['labels'], i['y']], sort_keys=True) for i in K))


def dang_cua(ys):
    return [y['C'] or y['O'] for y in ys or [] if y['C'] or y['O']]


def to_hop(nhan):
    return tuple(nhan.get(k) for k in 'HDQ')


def ma_cua(nhan, ys):
    return {nhan[k] for k in 'MHDQ' if nhan.get(k)} | set(dang_cua(ys))


def nhom(ys):
    """Như bs.group_of, thêm nhóm mặt cầu."""
    tops = [bs.top(c) for c in dang_cua(ys)]
    dau = next(t for t in tops if tops.count(t) == max(map(tops.count, tops)))
    return next(g for g in GROUPS if dau in g[2])


def dung_duoc(it):
    ys = it['y']
    if it['solution_source'] != 'nguon' or it['origin'] != 'source' or not (it['answer'] or '').strip() or it['dap_an_sua'] or it['flag']:
        return False
    if not it['labels'].get('M') or not ys or len(dang_cua(ys)) != len(ys) or len(it['grades'] or []) != 1:
        return False
    if it['has_figure'] or 'X.HINH-VE' in (it['labels'].get('X') or []) or \
            re.search(r'hình vẽ|hình bên|như hình|hình dưới|bảng sau|đồ thị', chu_bai(it), re.I):
        return False
    if check_cau.check(check_cau.from_kho(it | {'lop': it['grades'][0]})):
        return False
    if it['format'] == 'TL':
        return all((p.get('result') or {}).get('origin') == 'source' for p in it['sol']) and any(y['A'] != 'A.CM' for y in ys)
    return all(p.get('answerMatch') == 'khop' for p in it['sol'])


def chu_bai(it):
    return score.chu_day_du(it['stem'], [p.get('text') for p in it['parts'] or []])


# ---------- tách số liệu và điều hỏi ----------
DO = r'(bằng|cạnh|dài|cao|rộng|bán kính|đường kính|diện tích|thể tích|đường sinh|số đo)( là| đáy| bên)?\s*$'
CHU_SO = r'gấp (?:đôi|ba|bốn)|một nửa|một phần (?:hai|ba|tư|bốn)|hai phần ba|ba phần tư'
NHAN_SO = r"[A-Za-z]'*_(?:\{[^{}]*\}|\w)|\\(?:vec|overrightarrow)\s*\{?\s*[a-z]"  # chỉ số dưới của tên điểm, tên vectơ: không phải số đo


def so_lieu(s):
    """Số đo trong một đoạn chữ, chép nguyên văn theo thứ tự: công thức có chữ số hoặc có độ dài chữ (a, 2a, R = …), số ngoài công thức."""
    out = []
    doan = re.split(r'\$+', s)
    for i, seg in enumerate(doan):
        if i % 2:
            tran = re.sub(NHAN_SO, '', seg)
            truoc = doan[i - 1]  # chữ thường đứng một mình còn là tên đường thẳng: chỉ tính là số đo khi chữ trước nói về độ lớn
            gia_tri = re.sub(r'\\[A-Za-z]+', ' ', tran)
            if re.search(r'\d', gia_tri) or re.fullmatch(r"\s*[a-zRSV]\s*[.,]?\s*", tran) and re.search(DO, truoc, re.I) or re.search(r'=\s*[^=]*(?<![A-Za-z\\])[a-zRV](?![A-Za-z])', gia_tri):
                out.append(f'${seg}$')
        else:
            out += [m.group(0).strip() for m in re.finditer(rf'\d+(?:[.,]\d+)*(?:\s*(?:%|°|km|cm|dm|mm|m|kg|g|N|giây|phút|giờ|lít|ml|độ)\b[²³]?)?|{CHU_SO}', seg)]
    return out


def tach(it):
    y = {p['id']: p for p in it['y']}
    if it['parts']:
        gt, hoi = it['stem'], {p['id']: p['text'] for p in it['parts']}
    else:
        cau = [c for c in re.split(r'(?<=[.?!;])\s+(?=[A-ZĐÀ-Ỹ])|\n+', it['stem'].strip()) if c.strip()]
        # câu hỏi là câu cuối; câu cuối chỉ là yêu cầu làm tròn hay ghi chú trong ngoặc thì gộp câu đứng trước
        n = 1
        while n < len(cau) and re.match(r'\s*(\(|làm tròn|kết quả|biết rằng|biết )', cau[-n], re.I):
            n += 1
        gt, hoi = ' '.join(cau[:-n]), {'_': ' '.join(cau[-n:])}
    return {'gia_thiet': gt, 'so_lieu': so_lieu(gt),
            'dieu_hoi': [{'y': i, 'chu': c, 'so_lieu': so_lieu(c)} | {k: y[i][k] for k in 'ACO'} for i, c in hoi.items()]}


# ---------- chọn ----------
def chon(K):
    dang = sorted({c for i in K for c in dang_cua(i['y'])})
    cu = {b['code'] for t in ('BENCH-100.jsonl', 'BENCH-T3.jsonl') for b in doc(t)} | bs.BAI_MAU
    khoa = {i['code']: (score.khoa_chu(chu_bai(i)), score.cum5(chu_bai(i))) for i in K}
    da = [khoa[c] for c in sorted(cu) if c in khoa]
    pool = {i['code']: i | {'hs': h(SEED, i['code'])} for i in K if i['code'] not in cu and dung_duoc(i)}
    co = Counter(c for i in pool.values() for c in set(dang_cua(i['y'])))
    out = {bo: [] for bo in BO}
    for d in sorted(dang, key=lambda d: (co[d], d)):
        for bo, (_, _, can) in BO.items():
            lay = []
            while len(lay) < can:
                ung = [i for i in pool.values() if d in dang_cua(i['y'])]
                if not ung:
                    break
                dem = [Counter(f(i) for i in lay) for f in (lambda i: to_hop(i['labels']), lambda i: i['format'], lambda i: bs.lot(i['code']))]
                hinh = Counter(i['labels'].get('H') for i in out[bo] + lay)
                it = min(ung, key=lambda i: (bool(i['labels'].get('unsure')), 2 * dang_cua(i['y']).count(d) < len(i['y']), dem[0][to_hop(i['labels'])],
                                             hinh[i['labels'].get('H')] // 3 if i['labels'].get('H') else 0,
                                             dem[1][i['format']], dem[2][bs.lot(i['code'])], i['hs']))
                del pool[it['code']]
                k, m = khoa[it['code']]
                # trùng chữ đề với bài đã lấy (khoá chữ, hoặc cụm 5 từ từ 0,8 như cổng 5): bỏ hẳn
                if any(k == k2 or len(m & m2) >= 0.8 * len(m | m2) for k2, m2 in da):
                    continue
                da.append((k, m))
                lay.append(it | {'dang_chinh': d})
            out[bo] += lay
    return out


def dong(bo, items):
    chu, tap, _ = BO[bo]
    items = sorted(items, key=lambda i: ('CO'.index(i['dang_chinh'][0]), i['dang_chinh'], i['hs']))
    co = Counter(nhom(i['y'])[0] for i in items)
    out = []
    for n, i in enumerate(items, 1):
        g = nhom(i['y'])
        b = bs.bench_row(n, g[0], g[1], tap, i | {'lop': i['grades'][0]}, co[g[0]])
        out.append(b | tach(i) | {'ma': f'{chu}{n:03d}', 'dang_chinh': i['dang_chinh'], 'chuong_trinh_cu': i['legacy'], 'nhan_ngo': bool(i['labels'].get('unsure'))})
    return out


# ---------- đo trên tệp đã ghi ----------
def do(K, van_tay):
    B = {t: doc(f'BENCH-{t}.jsonl') for t in ('100', 'T3', 'T4C', 'T4')}
    P = {t: doc(f'PHIEU-{t}.jsonl') for t in B}
    loi = []

    def dung(dk, chu):
        print(('ĐẠT   ' if dk else 'HỎNG  ') + chu)
        if not dk:
            loi.append(chu)

    by = {i['code']: i for i in K}
    ma = Counter(c for i in K for c in ma_cua(i['labels'], i['y']))
    dang = sorted((c for c in ma if c[0] in 'CO'), key=lambda c: ('CO'.index(c[0]), c))
    th10 = {t for t, n in Counter(to_hop(i['labels']) for i in K).items() if n >= 10}
    print(f'kho {len(K)} bài · vân tay {van_tay[:16]} · {len(ma)} mã, trong đó {len(dang)} dạng (C, O) · {len(th10)} tổ hợp hình, đáy, quan hệ từ 10 bài')
    for ten, bo in (('160 phiếu cũ', ('100', 'T3')), ('T4C', ('T4C',)), ('T4', ('T4',)), ('cũ + T4', ('100', 'T3', 'T4'))):
        b = [x for t in bo for x in B[t]]
        d = Counter(c for x in b for c in ma_cua(x['nhan_bai'], x['y']))
        print(f'{ten}: {len(b)} bài · mã từ 5 lần / 1–4 / 0 = {sum(d[c] >= 5 for c in ma)} / {sum(1 <= d[c] < 5 for c in ma)} / {sum(not d[c] for c in ma)}'
              f' · dạng từ 5 lần {sum(d[c] >= 5 for c in dang)}/{len(dang)} · tổ hợp lớn {len({to_hop(x["nhan_bai"]) for x in b} & th10)}/{len(th10)}'
              f' · loại câu {dict(sorted(Counter(x["loai_cau"] for x in b).items()))}')
    het = {b['code'] for t in ('100', 'T3') for b in B[t]} | bs.BAI_MAU
    dd = Counter(c for i in K if i['code'] not in het and dung_duoc(i) for c in set(dang_cua(i['y'])))
    chinh = {t: Counter(b['dang_chinh'] for b in B[t]) for t in ('T4', 'T4C')}
    mat = {t: Counter(c for b in B[t] for c in set(dang_cua(b['y']))) for t in ('T4', 'T4C')}
    for t in ('T4', 'T4C'):
        can = BO[t.lower()][2]
        dung(all(chinh[t][d] == can for d in dang if dd[d] >= 30) and max(chinh[t].values()) == can, f'{t}: dạng nào kho còn từ 30 bài dùng được đều đủ {can} bài, không dạng nào quá')
        dung([bs.phieu_row(b) for b in B[t]] == P[t] and all(p.keys() == P['T3'][0].keys() for p in P[t]), f'{t}: phiếu sinh đúng từ bài mốc, cùng trường với phiếu cũ')
        dung(all(b['dang_chinh'] in dang_cua(b['y']) for b in B[t]), f'{t}: bài nào cũng có ý thuộc dạng chính của nó')
    codes = [b['code'] for t in B for b in B[t]]
    dung(len(codes) == len(set(codes)), f'{len(codes)} bài của bốn bộ không trùng mã')
    kc = [(b['ma'], score.khoa_chu(s), score.cum5(s)) for t in B for b in B[t] for s in [score.chu_day_du(b['de'], [y['text'] for y in b['y_chu'] or []])]]
    giong = [(a[0], b[0]) for n, a in enumerate(kc) for b in kc[:n] if a[0][0] in 'DE' and (a[1] == b[1] or len(a[2] & b[2]) >= 0.8 * len(a[2] | b[2]))]
    dung(not giong, f'không bài mới nào trùng chữ đề với bài khác {giong[:5]}')
    moi = [b for t in ('T4', 'T4C') for b in B[t]]
    dung(all(by[b['code']]['solution_source'] == 'nguon' and by[b['code']]['origin'] == 'source' and not by[b['code']]['dap_an_sua'] and b['dap_an'].strip()
             and b['dap_an'] == by[b['code']]['answer'] and b['item_hash'] == by[b['code']]['item_hash'] and all(p['buoc'] for p in b['loi_giai']) for b in moi),
         f'{len(moi)} bài mới có đáp án và lời giải từng ý của tài liệu, trùng kho')
    # tách không làm rơi chữ: giả thiết + điều hỏi đủ chữ đề; mọi chữ số của đề nằm trong số liệu, trừ chỉ số của tên điểm
    gon = lambda s: re.sub(r'\s+', '', s)
    chu_so = lambda s: sorted(re.findall(r'\d', re.sub(NHAN_SO, '', s)))
    rot = [b['ma'] for b in moi if gon(b['gia_thiet'] + ''.join(d['chu'] for d in b['dieu_hoi'])) != gon(b['de'] + ''.join(p['text'] for p in b['y_chu'] or []))]
    dung(not rot, f'tách giả thiết / điều hỏi không rơi chữ nào {rot[:8]}')
    rot = [b['ma'] for b in moi if any(chu_so(s) != chu_so(' '.join(sl)) for s, sl in [(b['gia_thiet'], b['so_lieu'])] + [(d['chu'], d['so_lieu']) for d in b['dieu_hoi']])]
    dung(not rot, f'mọi chữ số của đề đều nằm trong số liệu đã tách {rot[:8]}')
    khong = [b['ma'] for b in moi if not b['so_lieu'] and not any(d['so_lieu'] for d in b['dieu_hoi'])]
    print(f'bài không có số liệu nào (định tính): {len(khong)} {khong}')
    print(f'bài một ý mà giả thiết rỗng (cả đề là một câu hỏi): {sum(not b["gia_thiet"] for b in moi)}')
    print('\n| Dạng | Nghĩa | Bài trong kho | Bài dùng được | Bộ cũ | T4 (chọn cho dạng) | T4 (có mặt) | Tổ hợp hình / đáy / quan hệ ở T4 | T4C |')
    cu = Counter(c for t in ('100', 'T3') for b in B[t] for c in set(dang_cua(b['y'])))
    for d in dang:
        th = {to_hop(b['nhan_bai']) for b in B['T4'] if b['dang_chinh'] == d}
        print(f'| {d} | {TEN[d]} | {ma[d]} | {dd[d]} | {cu[d]} | {chinh["T4"][d]} | {mat["T4"][d]} | {"—" if d[0] == "O" else len(th)} | {chinh["T4C"][d]} |')
    for t in ('T4', 'T4C'):
        can = BO[t.lower()][2]
        print(f'\n{t} thiếu bài (dạng: có / cần, bài dùng được):', ', '.join(f'{d} {chinh[t][d]}/{can} ({dd[d]})' for d in dang if chinh[t][d] < can))
        b = B[t]
        print(f'{t}: mảng {dict(Counter(x["nhan_bai"]["M"] for x in b))} · lớp {dict(Counter(x["lop"] for x in b))} · chương trình cũ {sum(x["chuong_trinh_cu"] for x in b)}'
              f' · nhãn còn ngờ {[x["ma"] for x in b if x["nhan_ngo"]]} · tự luận có ý chứng minh {sum(any(y["A"] == "A.CM" for y in x["y"]) for x in b)}')
    x = Counter(c for b in B['T4'] for c in ma_cua(b['nhan_bai'], b['y']))
    print('\nMã hình, đáy, quan hệ, mảng dưới 5 lần ở T4:', ', '.join(f'{c} {x[c]} (kho {ma[c]})' for c in sorted(ma) if c[0] not in 'CO' and x[c] < 5))
    print(f'HỎNG {len(loi)} điều kiện' if loi else 'ĐẠT mọi điều kiện')
    return not loi


def main(argv):
    K, van_tay = kho()
    if '--do' in argv:
        sys.exit(0 if do(K, van_tay) else 1)
    giong = True
    for bo, items in chon(K).items():
        bench = dong(bo, items)
        for ten, rows in (('BENCH', bench), ('PHIEU', [bs.phieu_row(b) for b in bench])):
            f, chu = HERE / f'{ten}-{bo.upper()}.jsonl', bs.dump(rows)
            if '--check' in argv:
                giong &= f.exists() and f.read_text(encoding='utf-8') == chu
            else:
                f.write_text(chu, encoding='utf-8')
            print(f'{f.name}: {len(rows)} dòng · sha256 {h(chu)[:16]}')
    print(f'vân tay kho {van_tay[:16]} · hạt giống {SEED}')
    if '--check' in argv:
        print(f'chọn lại: {"GIỐNG" if giong else "KHÁC"} bốn tệp đang có')
        sys.exit(0 if giong else 1)


if __name__ == '__main__':
    main(sys.argv[1:])
