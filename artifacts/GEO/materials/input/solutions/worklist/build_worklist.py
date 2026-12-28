#!/usr/bin/env python3
"""build_worklist.py · Phiên bản: v1.00 · 2026-12-28 · Jarvis
Lập danh sách bài CHƯA có lời giải nguồn, chia 3 nhóm theo tệp gốc:
  src  = tệp gốc có phần lời giải / hướng dẫn giải (có thể chép)
  ai   = tệp gốc không có lời giải (AI giải, so với đáp án nguồn nếu có)
  scan = tệp gốc là ảnh quét, máy không đọc được chữ (xem tay)
Dùng: python3 build_worklist.py <input-raw dir>
Ghi: worklist/{src,ai,scan}.jsonl + in bảng đếm.
"""
import json, glob, os, re, subprocess, sys, collections
RAW = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
ITEMS = os.path.join(HERE, '..', '..', 'items')
PAT = re.compile(r'l[ờo]i\s*gi[ảa]i|h[ưu][ớo]ng\s*d[ẫa]n\s*(gi[ảa]i|ch[ấa]m)|HDG|đáp\s*án\s*chi\s*ti[ếe]t', re.I)
THIN = 40  # lời giải ngắn hơn 40 ký tự hoặc chỉ là ghi chú = chưa phải lời giải từng bước
cache = {}
def scan(path):
    if path in cache: return cache[path]
    full = os.path.join(RAW, path)
    if not os.path.exists(full):
        cache[path] = ('missing', 0, 0); return cache[path]
    try:
        txt = subprocess.run(['pdftotext', '-layout', full, '-'], capture_output=True, timeout=120).stdout.decode('utf-8', 'ignore')
    except Exception:
        txt = ''
    n = len(txt.strip())
    hits = len(PAT.findall(txt))
    cache[path] = ('scan' if n < 500 else 'text', n, hits); return cache[path]
groups = collections.defaultdict(list); stat = collections.Counter(); thin = []
for f in sorted(glob.glob(os.path.join(ITEMS, '*.jsonl'))):
    for l in open(f, encoding='utf-8'):
        l = l.strip()
        if not l: continue
        d = json.loads(l); s = d.get('solution')
        if s:
            if len(s) < THIN or s.lstrip().upper().startswith(('LƯU Ý', 'GHI CHÚ')):
                thin.append({'id': d['id'], 'lot': d['lot'], 'format': d['format'], 'answer': d.get('answer'), 'solution': s})
            continue
        kind, n, hits = scan(d['file'])
        g = 'scan' if kind in ('scan', 'missing') else ('src' if hits >= 1 else 'ai')
        groups[g].append({'id': d['id'], 'lot': d['lot'], 'file': d['file'], 'page': d.get('page'), 'format': d['format'],
                          'has_answer': d.get('answer') not in (None, '', []), 'sol_hits': hits, 'file_kind': kind})
        stat[(g, d['format'], d.get('answer') not in (None, '', []))] += 1
for g in ('src', 'ai', 'scan'):
    with open(os.path.join(HERE, g + '.jsonl'), 'w', encoding='utf-8') as o:
        for r in groups[g]: o.write(json.dumps(r, ensure_ascii=False) + '\n')
    files = {r['file'] for r in groups[g]}
    print(f'{g}: {len(groups[g])} bài · {len(files)} tệp · có đáp án nguồn {sum(r["has_answer"] for r in groups[g])}')
with open(os.path.join(HERE, 'thin.jsonl'), 'w', encoding='utf-8') as o:
    for r in thin: o.write(json.dumps(r, ensure_ascii=False) + '\n')
print(f'thin (lời giải nguồn quá ngắn / chỉ là ghi chú): {len(thin)} bài')
for g in ('src', 'ai', 'scan'):
    c = collections.Counter((r['lot']) for r in groups[g]); print(g, 'theo lô:', dict(c.most_common()))
    c = collections.Counter((r['format'], r['has_answer']) for r in groups[g]); print(g, 'theo dạng × có đáp án:', dict(c.most_common()))
