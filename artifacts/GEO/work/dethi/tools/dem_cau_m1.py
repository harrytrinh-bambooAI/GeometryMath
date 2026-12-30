#!/usr/bin/env python3
"""Đếm câu còn dùng được cho bản mock 1 (M1-STORY.md mục 6). Phiên bản: v1.00 · (BA) Celine.
Chạy từ gốc repo: python3 artifacts/GEO/work/dethi/tools/dem_cau_m1.py
Chỉ đọc, không ghi tệp."""
import collections as C, glob, json, os, sys
sys.dont_write_bytecode = True
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../materials')
sys.path.insert(0, os.path.join(M, 'input/solutions'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_solutions as cs
from so_dap_so_m1 import java_value

BAD_FLAGS = {'nghi-dap-an-nguon-sai', 'de-mau-thuan', 'nhieu-dap-an', 'de-thieu-du-kien', 'khong-giai-duoc', 'can-hinh'}
FMT = [('TN', 'một đáp án'), ('DS', 'đúng/sai'), ('TLN', 'trả lời ngắn')]
TOPIC = {'M.KHOI': 'khối đa diện', 'M.OXYZ': 'Oxyz', 'M.TRON-XOAY': 'tròn xoay', 'M.LY-THUYET': 'lý thuyết', None: 'không nhãn'}


def rows(pattern):
    for f in sorted(glob.glob(os.path.join(M, pattern))):
        with open(f, encoding='utf-8') as fh:
            for line in fh:
                if line.strip():
                    yield json.loads(line)


def empty(v):
    return v in (None, '', {}, [])


def library():
    items = cs.load_items()
    topic = {r['id']: r.get('M') for r in rows('input/final/*.jsonl')}
    sol = {}
    for folder in ('ai', 'source'):  # source đè ai, như app (BR-S1-04)
        for r in rows(f'input/solutions/{folder}/*.jsonl'):
            if not r['id'].startswith('_') and 'parts' in r:
                sol.setdefault(r['id'], {})[folder] = r
    lech = {r['id'] for r in rows('input/solutions/COMPARE.jsonl') if r['status'] == 'lech'}
    total, ok, why, any_why, extra = C.Counter(), C.Counter(), C.Counter(), C.Counter(), C.Counter()
    by_topic = C.Counter()
    for i, it in items.items():
        fmt = it['format']
        if fmt == 'TL':
            continue
        total[fmt] += 1
        s = sol.get(i, {})
        chosen = s.get('source') or s.get('ai') or {}
        bad = []
        if it.get('has_figure') and not it.get('figure_file'):
            bad.append('1 cần hình, thiếu tệp hình')
        if i in lech or any(x.get('flag') in BAD_FLAGS for x in s.values()):
            bad.append('2 đáp án lệch / đề tự mâu thuẫn / cờ chặn')
        if (fmt == 'TN' and len(it.get('choices') or []) != 4) or (fmt == 'DS' and len(it.get('parts') or []) != 4):
            bad.append('3 thiếu phương án / thiếu ý')
        src, ai = it.get('answer'), chosen.get('final')
        from_src = not empty(src)
        if fmt == 'TN':
            key = (cs.norm_tn(src) if from_src else None) or (cs.norm_tn(ai) if ai else None)
        elif fmt == 'DS':
            a = (cs.norm_ds(src) if from_src else None) or [None] * 4
            b = (cs.norm_ds(ai) if ai else None) or [None] * 4
            merged = [x or y for x, y in zip(a, b)]
            key = merged if all(merged) else None
            from_src = from_src and all(a)
        else:
            key = (cs.norm_tln(src) if from_src else None) or (cs.norm_tln(ai) if ai else None)
        if key is None:
            bad.append('4 không có đáp án máy đọc được')
        if bad:
            why[(bad[0], fmt)] += 1
            for b in bad:
                any_why[(b, fmt)] += 1
            continue
        ok[fmt] += 1
        by_topic[(topic.get(i), fmt)] += 1
        extra[('cần hình, có tệp nhưng app chưa hiện được (mặc định bản 1: loại nốt)', fmt)] += bool(it.get('has_figure'))
        extra[('đáp án chỉ do AI (nguồn không ghi đủ)', fmt)] += not from_src
        extra[('lời giải do AI soạn (cả bài hoặc một phần)', fmt)] += 'ai' in s and ('source' not in s or s['source'].get('flag') == 'nguon-giai-mot-phan')
        extra[('chưa có lời giải', fmt)] += not s
        if fmt == 'TLN':
            extra[('đề yêu cầu làm tròn', fmt)] += 'làm tròn' in it['stem'].lower()
            raw = src if not empty(src) and cs.norm_tln(src) else ai
            extra[('đáp án: hàm Java AnswerCompare không đọc được nguyên văn', fmt)] += java_value(str(raw)) is None
    print('== THƯ VIỆN (không tính tự luận) ==')
    print('loại | tổng | còn dùng được')
    for f, name in FMT:
        print(f'{name} | {total[f]} | {ok[f]}')
    print(f'cộng | {sum(total.values())} | {sum(ok.values())}')
    for title, c in (('loại (tính một lần, lý do đầu tiên)', why), ('mọi lý do (một câu có thể nhiều)', any_why), ('trong số còn dùng được', extra)):
        print(f'\n{title}: lý do | một đáp án | đúng/sai | trả lời ngắn | cộng')
        for k in sorted({k for k, _ in c}):
            v = [c[(k, f)] for f, _ in FMT]
            print(f'{k} | {v[0]} | {v[1]} | {v[2]} | {sum(v)}')
    print('\nchuyên đề | một đáp án | đúng/sai | trả lời ngắn | cộng')
    for t, name in TOPIC.items():
        v = [by_topic[(t, f)] for f, _ in FMT]
        print(f'{name} | {v[0]} | {v[1]} | {v[2]} | {sum(v)}')


def bank():
    count, bad = C.Counter(), C.Counter()
    for f in sorted(glob.glob(os.path.join(M, 'de-thi/ngan-hang/*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        for it in d if isinstance(d, list) else d.get('items') or d.get('cau'):
            t = it['loai_cau']
            if t == 'tu-luan':
                continue
            good = not empty(it.get('dap_an'))
            if t == 'tn4':
                good = good and len(it.get('lua_chon') or []) == 4 and sum(bool(x['dung']) for x in it['lua_chon']) == 1
            elif t == 'dung-sai':
                good = good and len(it.get('y') or []) == 4
            else:
                good = good and cs.norm_tln(it['dap_an']) is not None
            (count if good else bad)[(it['chu_de'], t)] += 1
    print('\n== NGÂN HÀNG MÁY SINH (không tính tự luận) ==')
    print('chủ đề | một đáp án | đúng/sai | trả lời ngắn | cộng')
    types = ('tn4', 'dung-sai', 'tra-loi-ngan')
    for topic in sorted({k for k, _ in count}):
        v = [count[(topic, t)] for t in types]
        print(f'{topic} | {v[0]} | {v[1]} | {v[2]} | {sum(v)}')
    v = [sum(n for (_, t), n in count.items() if t == x) for x in types]
    print(f'cộng còn dùng được | {v[0]} | {v[1]} | {v[2]} | {sum(v)}')
    print(f'bị loại | {sum(bad.values())}')


if __name__ == '__main__':
    library()
    bank()
