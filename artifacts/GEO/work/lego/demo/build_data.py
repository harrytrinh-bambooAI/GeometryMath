#!/usr/bin/env python3
"""Sinh data.js (window.LEGO_DATA) cho trang demo từ nhãn chốt + đề + taxonomy.
Phiên bản: v1.00 · 2026-12-25 · (Dev FE) Will
Chạy: python3 build_data.py   (chạy lại mỗi khi materials/input/final hoặc items đổi)
Mẫu regex, bộ đọc câu gõ lấy trực tiếp từ tools/tag_input.py + tools/parse_query.py (chỉ import, không sửa).
"""
import collections, datetime, json, re, sys
from pathlib import Path
sys.dont_write_bytecode = True  # không ghi __pycache__ vào tools/
HERE = Path(__file__).resolve().parent
LEGO = HERE.parent
INP = LEGO.parents[1] / 'materials/input'
sys.path.insert(0, str(LEGO / 'tools'))
import tag_input as T
import parse_query as P

SOL_MAX = 1500
# CATEGORY-TREE §12.8: người đọc nghi đáp án kho sai, chưa kiểm
SUSPECT = {'oxyz-081', 'oxyz-044', 'oxyz-068', 'thithu-2025-haugiang2-tln6', 'lop11-162', 'lop11-119', 'lop11c7-tt-p102-c41'}
AD = re.compile(r'https?://|www\.|facebook|zalo|\bweb:|\.com\b|0\d{3}[ .]?\d{3}[ .]?\d{3}', re.I)  # quảng cáo / số điện thoại lẫn trong chữ PDF

def load(d):
    # chỉ các lô đã chốt (có tệp trong final/)
    return {r['id']: r for f in sorted((INP / d / c.name) for c in (INP / 'final').glob('*.jsonl')) for r in map(json.loads, filter(str.strip, f.read_text().splitlines()))}

def clean_sol(s):
    """-> (lời giải gọn, là chữ thô PDF?, bị cắt?)"""
    raw = 'chữ thô' in s[:160] or bool(re.search('[\ue000-\uf8ff\U0001d400-\U0001d7ff]', s))
    s = re.sub(r'^\s*\[Lời giải của nguồn[^\]]*\]', '', s)
    s = re.sub('[\ue000-\uf8ff]', '', s)  # mảnh dấu ngoặc của phông Symbol, trình duyệt chỉ hiện ô vuông
    lines = [re.sub(r'[ \t\f]+', ' ', l).strip() for l in s.split('\n')]
    lines = [l for l in lines if l and not AD.search(l)]
    if raw:  # nhãn đỉnh của hình vẽ (S, H, A B…) rơi lên đầu lời giải
        head = 1 if lines and re.match(r'(lời giải|hướng dẫn)[ .:]*$', lines[0], re.I) else 0
        while len(lines) > head + 1 and len(lines[head]) <= 3:
            del lines[head]
    s = '\n'.join(lines)
    return s[:SOL_MAX].rstrip(), raw, len(s) > SOL_MAX

def patterns():
    """mọi regex Python mà bộ đọc câu gõ dùng; JS dịch \\b, \\w sang chữ Việt rồi biên dịch"""
    return {
        'node': {n: [p.pattern for p in ps] for n, ps in T.PAT.items() if ps},
        'subs': [list(x) for x in T.SUBS], 'abbr': [list(x) for x in P.ABBR], 'phrase': [list(x) for x in P.PHRASE],
        'one': {'ASK': P.ASK, 'QTY': P.QTY, 'CLAUSE': T.CLAUSE, 'VERB': T.VERB, 'LIST': T.LIST, 'FILL': T.FILL, 'TAM_BD': T.TAM_BD, 'FACE': T.FACE, 'WORD': T.WORD},
    }

def chain(items, final):
    """logic build_chain.py trên NHÃN CHỐT: cặp C liền nhau trong bài nhiều ý, bỏ Oxyz và Đúng/Sai"""
    allp, frame = collections.Counter(), collections.defaultdict(collections.Counter)
    n = 0
    for i, t in final.items():
        if len(t['parts']) < 2 or not items[i].get('parts') or t['M'] == 'M.OXYZ' or items[i].get('format') == 'DS':
            continue
        n += 1
        for a, b in zip(t['parts'], t['parts'][1:]):
            if a['C'] and b['C']:
                allp[f"{a['C']}>{b['C']}"] += 1
                frame[f"{t['H']}|{t['Q']}"][f"{a['C']}>{b['C']}"] += 1
    return {'items': n, 'all': allp, 'frame': frame}

def main():
    items, final = load('items'), load('final')
    missing = set(items) ^ set(final)
    if missing:
        sys.exit(f'LỖI: items và final lệch {len(missing)} mục, ví dụ {sorted(missing)[:5]}')
    out = []
    for i, it in items.items():
        t = final[i]
        r = {'id': i, 'src': it.get('source_label') or '', 'fmt': it.get('format'), 'stem': it['stem'], 'ans': it.get('answer'),
             'M': t['M'], 'H': t['H'], 'D': t['D'], 'Q': t['Q'], 'K': t['K'], 'E': sorted({e[0] for e in t['E']}), 'names': t['names'],
             'parts': [{k: p.get(k) for k in ('id', 'A', 'C', 'P', 'O')} for p in t['parts']], 'ss': t['solution_source'], 'sol': t['sol']}
        texts = {p['id']: p['text'] for p in it.get('parts') or []}
        for p in r['parts']:
            p['t'] = texts.get(p['id'])
        if not texts:  # câu hỏi nằm trong đề: tách khung / câu hỏi như bộ gắn nhãn
            head, last, _ = T.split_scopes(it['stem'])
            if head.strip():
                r['stem'], r['parts'][0]['t'] = head.strip(), last.strip()
        if it.get('choices'):
            r['choices'] = it['choices']
        if it.get('has_figure'):
            r['fig'] = 1
        if i in SUSPECT or 'nghi sai' in (it.get('note') or ''):
            r['bad'] = 1
        if t['solution_source'] == 'nguon':
            s, raw, cut = clean_sol(it.get('solution') or '')
            r.update(s=s, raw=int(raw), cut=int(cut))
        out.append(r)
    qs = [json.loads(l) for l in (LEGO / 'QUERY-SET.jsonl').read_text().splitlines() if l.strip().startswith('{')]
    canon = T.TAX['canonical_example']
    texts = [q['q'] for q in qs] + [canon['stem']]
    data = {
        'built': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'taxonomy': T.TAX['version'],
        'facets': {f['id']: {'name': f['name'], 'nodes': [n[:2] for n in f['nodes']]} for f in T.TAX['facets'] if f['id'] in 'MHDQKEACPO'},
        'canonical': canon, 'items': out, 'chain': chain(items, final), 'rx': patterns(),
        'vocab': sorted(set(P.vocab().values())),
        'check': [{'q': q, 'py': P.parse(q)} for q in texts],  # record.mjs so JS với Python
    }
    js = 'window.LEGO_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('\u2028', ' ').replace('\u2029', ' ') + ';\n'
    (HERE / 'data.js').write_text(js)
    mb = len(js.encode()) / 1e6
    c = collections.Counter(r['ss'] for r in out)
    print(f"data.js {mb:.2f} MB · {len(out)} mục · lời giải gốc {c['nguon']} (chữ thô PDF {sum(r.get('raw', 0) for r in out)}, cắt {sum(r.get('cut', 0) for r in out)}) · cần AI {c['ai']}")
    print(f"chuỗi: {data['chain']['items']} bài nhiều ý, {sum(data['chain']['all'].values())} cặp · thiếu Miền {sum(r['M'] is None for r in out)} mục")
    stale = sum(final[i]['solution_source'] == 'ai' and len(it.get('solution') or '') >= 300 for i, it in items.items())
    if stale:
        print(f'LƯU Ý: {stale} mục nhãn "ai" nhưng items đã có lời giải ≥ 300 ký tự (sơ lược / lạc đề / final chưa chạy lại); demo theo nhãn final')
    if mb > 6:
        sys.exit('LỖI: data.js vượt 6 MB')

if __name__ == '__main__':
    main()
