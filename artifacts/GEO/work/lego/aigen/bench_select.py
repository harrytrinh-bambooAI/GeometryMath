#!/usr/bin/env python3
"""Chọn bộ bài mốc để đo AI soạn đề (BENCH-100) từ kho đang nạp ở CSDL dev.
Phiên bản: v1.01 · 2026-12-29 · (Dev BE) Justin
Chạy: python3 bench_select.py [--check]   -> BENCH-100.jsonl, PHIEU-100.jsonl (cùng thư mục)
  python3 bench_select.py --bo t3 [--check]  -> BENCH-T3.jsonl, PHIEU-T3.jsonl: bộ thử mới 60 bài (C001..C060),
      không lấy bài nào của BENCH-100 và 4 bài mẫu trong lệnh; ưu tiên dạng mịn BENCH-100 chưa có (PLAN B9.12).
      Bài kho đổi sang khuôn cau.v1 mà không qua check_cau (ví dụ hai phương án trùng chữ) thì không làm ứng viên.
  --check : không ghi tệp; chọn lại rồi so với BENCH-100.jsonl đang có (kỳ vọng giống hệt).
Chỉ đọc CSDL (127.0.0.1:54329, geo_dev). Không gọi AI. Hạt giống cố định nên chạy lại ra đúng danh sách cũ
chừng nào kho chưa đổi.
Điều kiện một bài được làm mốc (lời Harry 29/12: chỉ bài đã có sẵn đề và lời giải):
  lời giải chép từ tài liệu ở mọi bước, không cờ; loại câu máy so được đáp án (TN, DS, TLN) và mọi ý đã khớp;
  không dùng đáp án tính lại; thuộc chương trình hiện hành (không mang dấu "lớp 12, chương trình cũ");
  nhãn dạng không còn chỗ ngờ; lời giải xếp loại đầy đủ;
  đề không dựa vào hình vẽ.
Lịch sử: v1.01 · 2026-12-29 · --bo t3: bộ thử T3 · Justin
         v1.00 · 2026-12-29 · bản đầu · Jarvis
"""
import hashlib, json, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
SEED = 'geo-bench-100-v1'
PSQL = ['/opt/homebrew/bin/psql', '-h', '127.0.0.1', '-p', '54329', '-U', 'geo', '-d', 'geo_dev', '-qtA', '-c']

# 10 nhóm dạng: (mã nhóm, tên, các nút cấp 1 của "câu hỏi" C hoặc "Oxyz" O, (DS, TLN, TN) cần lấy)
GROUPS = [
    ('G01', 'Thể tích', ['C.TT'], (2, 3, 5)),
    ('G02', 'Góc', ['C.GOC'], (2, 3, 5)),
    ('G03', 'Khoảng cách', ['C.KC'], (3, 3, 4)),
    ('G04', 'Giao tuyến, thiết diện', ['C.GT'], (1, 1, 8)),
    ('G05', 'Độ dài, tỉ số', ['C.DAI'], (0, 3, 7)),
    ('G06', 'Quan hệ vuông góc', ['C.VG'], (2, 2, 6)),
    ('G07', 'Quan hệ song song', ['C.SS'], (0, 0, 10)),
    ('G08', 'Diện tích, vectơ trong khối, vị trí tương đối', ['C.DT', 'C.VEC', 'C.VT'], (1, 3, 6)),
    ('G09', 'Oxyz: phương trình, điểm và vectơ, vị trí', ['O.MP', 'O.DT', 'O.MC', 'O.VEC', 'O.VTTD', 'O.HC-DX'], (3, 4, 3)),
    ('G10', 'Oxyz: khoảng cách, góc, cực trị', ['O.KC', 'O.GOC', 'O.CUC-TRI'], (2, 5, 3)),
]
PER_GROUP, DEV_PER_GROUP = 10, 4

SEED_T3 = 'geo-bench-t3-v1'
# (DS, TLN, TN) của bộ T3, mỗi nhóm 6 bài; cộng DS 11, TLN 18, TN 31
T3_QUOTA = {'G01': (2, 1, 3), 'G02': (0, 3, 3), 'G03': (3, 2, 1), 'G04': (1, 1, 4), 'G05': (0, 3, 3),
            'G06': (1, 1, 4), 'G07': (0, 0, 6), 'G08': (0, 3, 3), 'G09': (2, 2, 2), 'G10': (2, 2, 2)}
BAI_MAU = {'lop11c7-pnl-p15-trcnghimc19', 'oxyz-060', 'thithu-2025-gialai10-p4-phaniiicau1', 'l11d3-41'}  # prompts/vi_du.v1.json

SQL = r"""
select coalesce(json_agg(row_to_json(t)), '[]') from (
 select i.code, i.format, g.grades[1] as lop, i.stem, i.parts, i.choices, i.answer, i.labels, i.source_label,
        i.content_hash as item_hash, s.version_key, s.parts as sol,
        (select json_agg(json_build_object('id', ip.part_id, 'ord', ip.ord, 'A', ip.a, 'C', nullif(ip.c,''), 'O', nullif(ip.o,''),
                'P', ip.p, 'form', json_build_object('m', f.m, 'h', f.h, 'd', f.d, 'q', f.q, 'c', f.c, 'o', f.o)) order by ip.ord)
           from lego_item_part ip left join lego_form f on f.id = ip.form_id where ip.item_code = i.code) as y
 from lego_item i
 join lego_item_solution s on s.item_code = i.code
 join lego_item_grade g on g.item_code = i.code
 where s.origin = 'source' and s.flag is null and not i.has_figure
   and i.format in ('TN','DS','TLN')
   and not g.legacy and cardinality(g.grades) = 1
   and jsonb_array_length(i.labels->'unsure') = 0
   and i.labels->>'sol' = 'day-du'
   and not exists (select 1 from lego_answer_printed a where a.item_code = i.code)
   and not exists (select 1 from jsonb_array_elements(s.parts) p where coalesce(p->>'answerMatch','') <> 'khop')
   and not exists (select 1 from jsonb_array_elements(s.parts) p, jsonb_array_elements(p->'steps') st where st->>'origin' <> 'source')
   and not (i.labels->'X') ? 'X.HINH-VE'
   and i.stem !~* '(hình vẽ|hình bên|như hình|hình dưới|bảng sau|đồ thị)'
   and length(i.stem) between 60 and 1200
   and (select sum(jsonb_array_length(p->'steps')) from jsonb_array_elements(s.parts) p) >= 2
 order by i.code) t
"""


def h(*parts):
    return hashlib.sha256('|'.join(parts).encode()).hexdigest()


def top(code):
    return '.'.join(code.split('.')[:2]) if code else None


def group_of(it):
    """Nhóm của bài = nút cấp 1 xuất hiện nhiều nhất ở các ý (hoà thì lấy ý đứng trước)."""
    tops = [top(p.get('C') or p.get('O')) for p in it['y']]
    tops = [t for t in tops if t]
    if not tops:
        return None
    cnt = Counter(tops)
    best = max(cnt.values())
    first = next(t for t in tops if cnt[t] == best)
    return next((g[0] for g in GROUPS if first in g[2]), None)


def fine_key(it):
    f = it['y'][0]['form'] or {}
    return (f.get('h'), f.get('d'), f.get('q'), it['y'][0].get('C') or it['y'][0].get('O'))


def lot(code):
    return code.split('-')[0]


def pick(cands, n, used_fine, used_lot):
    """Lấy n bài theo thứ tự băm; ưu tiên dạng mịn chưa có và mỗi lô nguồn không quá 3 bài; thiếu thì nới dần."""
    out = []
    for cap_fine, cap_lot in ((1, 3), (2, 4), (99, 99)):
        for it in cands:
            if len(out) == n:
                return out
            if it in out:
                continue
            if used_fine[fine_key(it)] >= cap_fine or used_lot[lot(it['code'])] >= cap_lot:
                continue
            out.append(it)
            used_fine[fine_key(it)] += 1
            used_lot[lot(it['code'])] += 1
    return out


def load_pool():
    """-> (mọi bài đủ điều kiện, {nhóm: bài})"""
    raw = subprocess.run(PSQL + [SQL], capture_output=True, text=True, check=True).stdout
    pool = json.loads(raw)
    by = defaultdict(list)
    for it in pool:
        g = group_of(it)
        if g:
            by[g].append(it)
    return pool, by


def select():
    pool, by = load_pool()
    chosen = []
    for gid, gname, _, (n_ds, n_tln, n_tn) in GROUPS:
        cands = sorted(by[gid], key=lambda it: h(SEED, it['code']))
        used_fine, used_lot = Counter(), Counter()
        got = []
        for fmt, n in (('DS', n_ds), ('TLN', n_tln), ('TN', n_tn)):
            got += pick([c for c in cands if c['format'] == fmt], n, used_fine, used_lot)
        if len(got) < PER_GROUP:  # thiếu loại câu nào thì bù bằng bài còn lại của nhóm
            got += pick([c for c in cands if c not in got], PER_GROUP - len(got), used_fine, used_lot)
        if len(got) != PER_GROUP:
            sys.exit(f'{gid}: chỉ chọn được {len(got)}/{PER_GROUP}')
        order = sorted(got, key=lambda it: h(SEED, 'split', it['code']))
        dev = {it['code'] for it in order[:DEV_PER_GROUP]}
        for it in got:
            chosen.append((gid, gname, 'dev' if it['code'] in dev else 'test', it, len(by[gid])))
    return pool, chosen


def n_steps(it):
    return sum(len(p['steps']) for p in it['sol'])


def bench_row(i, gid, gname, split, it, pool_n):
    steps = n_steps(it)
    return {
        'ma': f'B{i:03d}', 'code': it['code'], 'nhom': gid, 'ten_nhom': gname, 'tap': split,
        'loai_cau': it['format'], 'lop': it['lop'], 'so_y': len(it['y']), 'so_buoc': steps,
        'do_dai_loi_giai': 'ngan' if steps <= 3 else ('vua' if steps <= 7 else 'dai'),
        'co_nhom': pool_n, 'nguon': it['source_label'],
        'item_hash': it['item_hash'], 'version_key': it['version_key'],
        'de': it['stem'], 'y_chu': it['parts'], 'lua_chon': it['choices'], 'dap_an': it['answer'],
        'nhan_bai': {k: it['labels'].get(k) for k in ('M', 'H', 'D', 'Q', 'K', 'E', 'X')},
        'y': [{k: p[k] for k in ('id', 'A', 'C', 'O', 'P')} | {'dang': p['form']} for p in it['y']],
        'loi_giai': [{'y': p['part'] or '_', 'buoc': [s['text'] for s in p['steps']],
                      'ket_qua': (p.get('result') or {}).get('value')} for p in it['sol']],
    }


def phieu_row(b):
    """Phiếu đặt bài: CHỈ nhãn dạng của bài mốc, không có chữ đề, đáp án hay lời giải."""
    return {
        'phieu': b['ma'], 'lop': b['lop'], 'loai_cau': b['loai_cau'], 'so_y': b['so_y'],
        'dang': {k: b['nhan_bai'][k] for k in ('M', 'H', 'D', 'Q')},
        'y': [{k: p[k] for k in ('id', 'A', 'C', 'O', 'P')} for p in b['y']],
        'du_kien': b['nhan_bai']['K'], 'diem_phu': b['nhan_bai']['E'],
        'dac_diem': [x for x in (b['nhan_bai']['X'] or []) if x != 'X.HINH-VE'],
        'do_dai_loi_giai': b['do_dai_loi_giai'],
    }


def dump(rows):
    return ''.join(json.dumps(r, ensure_ascii=False, sort_keys=True) + '\n' for r in rows)


def select_t3():
    """-> ([(nhóm, tên, bài, cỡ nhóm)], [(nhóm, chữ bù, số dạng mới, số dạng đã gặp)])"""
    import check_cau
    bench = [json.loads(l) for l in (HERE / 'BENCH-100.jsonl').read_text(encoding='utf-8').splitlines()]
    used = {b['code'] for b in bench} | BAI_MAU
    seen = {fine_key({'y': [b['y'][0] | {'form': b['y'][0]['dang']}]}) for b in bench}
    _, by = load_pool()
    hong = {it['code'] for items in by.values() for it in items
            if it['code'] not in used and check_cau.check(check_cau.from_kho(it))}
    print(f'loại vì không qua khuôn cau.v1: {sorted(hong)}')
    used |= hong
    chosen, info = [], []
    for gid, gname, _, _ in GROUPS:
        cands = sorted((it for it in by[gid] if it['code'] not in used), key=lambda it: h(SEED_T3, it['code']))
        used_fine, used_lot = Counter(), Counter()
        got = []

        def take(fmts, n):  # dạng chưa gặp trước, thiếu mới lấy dạng BENCH-100 đã có
            out = []
            for old in (False, True):
                out += pick([c for c in cands if c['format'] in fmts and (fine_key(c) in seen) == old and c not in got + out],
                            n - len(out), used_fine, used_lot)
            return out

        for fmt, n in zip(('DS', 'TLN', 'TN'), T3_QUOTA[gid]):
            got += take((fmt,), n)
        bu = ''
        if len(got) < 6:
            thieu = [f'{fmt} thiếu {n - sum(c["format"] == fmt for c in got)}'
                     for fmt, n in zip(('DS', 'TLN', 'TN'), T3_QUOTA[gid]) if sum(c['format'] == fmt for c in got) < n]
            them = take(('DS', 'TLN', 'TN'), 6 - len(got))
            got += them
            bu = f"{', '.join(thieu)} -> bù {dict(Counter(c['format'] for c in them))}"
        if len(got) != 6:
            sys.exit(f'{gid}: chỉ chọn được {len(got)}/6')
        old = sum(fine_key(c) in seen for c in got)
        chosen += [(gid, gname, it, len(cands)) for it in got]
        info.append((gid, bu, len(got) - old, old))
    return chosen, info


def main_t3(argv):
    chosen, info = select_t3()
    bench = [bench_row(i + 1, gid, gname, 'test', it, n) | {'ma': f'C{i + 1:03d}'} for i, (gid, gname, it, n) in enumerate(chosen)]
    texts = {'BENCH-T3.jsonl': dump(bench), 'PHIEU-T3.jsonl': dump([phieu_row(b) for b in bench])}
    key = hashlib.sha256(texts['BENCH-T3.jsonl'].encode()).hexdigest()
    check = '--check' in argv
    same = True
    for name, text in texts.items():
        if check:
            same &= (HERE / name).exists() and (HERE / name).read_text(encoding='utf-8') == text
        else:
            (HERE / name).write_text(text, encoding='utf-8')
    for gid, bu, new, old in info:
        rows = [b for b in bench if b['nhom'] == gid]
        f = Counter(b['loai_cau'] for b in rows)
        print(f"{gid}: {len(rows)} bài (còn {rows[0]['co_nhom']}) · DS {f['DS']} · TLN {f['TLN']} · TN {f['TN']} "
              f"· dạng mới {new} · dạng đã gặp {old} · {len({lot(b['code']) for b in rows})} lô nguồn · {bu or 'không bù'}")
    print(f"tổng {len(bench)} · loại câu {dict(Counter(b['loai_cau'] for b in bench))} · bench_key {key[:16]}")
    if check:
        print(f'chọn lại: {"GIỐNG" if same else "KHÁC"} hai tệp đang có')
        sys.exit(0 if same else 1)


def main(argv):
    if '--bo' in argv:
        if argv[argv.index('--bo') + 1:][:1] != ['t3']:
            sys.exit('--bo chỉ nhận t3')
        return main_t3(argv)
    pool, chosen = select()
    bench = [bench_row(i + 1, *c) for i, c in enumerate(chosen)]
    phieu = [phieu_row(b) for b in bench]
    text_b, text_p = dump(bench), dump(phieu)
    key = hashlib.sha256(text_b.encode()).hexdigest()
    if '--check' in argv:
        old = (HERE / 'BENCH-100.jsonl').read_text(encoding='utf-8')
        same = old == text_b
        print(f'chọn lại: {"GIỐNG" if same else "KHÁC"} tệp đang có · bench_key {key[:16]}')
        sys.exit(0 if same else 1)
    (HERE / 'BENCH-100.jsonl').write_text(text_b, encoding='utf-8')
    (HERE / 'PHIEU-100.jsonl').write_text(text_p, encoding='utf-8')
    print(f'nhóm đủ điều kiện: {len(pool)} bài · chọn {len(bench)} · bench_key {key}')
    fmt = Counter(b['loai_cau'] for b in bench)
    print('loại câu:', dict(fmt), '· lớp:', dict(Counter(b['lop'] for b in bench)),
          '· tập:', dict(Counter(b['tap'] for b in bench)))
    print('số câu hỏi (ý):', sum(b['so_y'] for b in bench),
          '· độ dài lời giải:', dict(Counter(b['do_dai_loi_giai'] for b in bench)))
    for gid, gname, _, _ in GROUPS:
        rows = [b for b in bench if b['nhom'] == gid]
        f = Counter(b['loai_cau'] for b in rows)
        fine = len({tuple((b['y'][0]['dang'] or {}).get(k) for k in ('h', 'd', 'q')) + (b['y'][0]['C'] or b['y'][0]['O'],)
                    for b in rows})
        print(f"{gid} {gname}: {len(rows)} bài (nhóm đủ điều kiện {rows[0]['co_nhom']}) · TN {f['TN']} · DS {f['DS']} · TLN {f['TLN']} "
              f"· {fine} dạng mịn · {len({lot(b['code']) for b in rows})} lô nguồn")


if __name__ == '__main__':
    main(sys.argv[1:])
