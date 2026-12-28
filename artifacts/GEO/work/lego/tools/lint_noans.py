#!/usr/bin/env python3
"""lint_noans.py v1.01 · 2026-12-28 · (Delivery Lead) Jarvis Main
v1.01 (LESSONS L-05): thêm mẫu thứ hai — bài trống đáp án thuộc tệp ĐỀ THI (tên tệp bắt đầu `de-` hoặc `NN-de-`),
kể cả khi cả tệp chưa bài nào có đáp án: đề thi thường in bảng khoá ở trang cuối.
Bắt mẫu lỗi lặp (REVIEW-D8, REVIEW-D9-11): bài TN/TLN/DS trống đáp án trong khi bài khác CÙNG TỆP có đáp án
→ thường là đáp án nằm ở bảng khoá cuối tệp mà BA bỏ sót.
Bài đã được QC xác nhận 'none' (solfix/*.jsonl status none) thì bỏ qua.
Dùng: python3 lint_noans.py [--lot lop11d12]   · exit 1 nếu còn bài nghi.
"""
import argparse, collections as C, glob, json, os, re, sys
BASE = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'materials', 'input')
ap = argparse.ArgumentParser(); ap.add_argument('--lot'); a = ap.parse_args()
ok = set()
for f in glob.glob(os.path.join(BASE, 'solfix', '*.jsonl')):
    for l in open(f, encoding='utf-8'):
        try: r = json.loads(l)
        except Exception: continue
        if r.get('status') == 'none': ok.add(r.get('id'))
by = C.defaultdict(list)
for f in glob.glob(os.path.join(BASE, 'items', '*.jsonl')):
    for l in open(f, encoding='utf-8'):
        if l.strip(): r = json.loads(l); by[r['file']].append(r)
sus = []
for f, rows in by.items():
    has = [r for r in rows if r.get('answer') not in (None, '', [], {})]
    for r in rows:
        if r['format'] in ('TN', 'TLN', 'DS') and r.get('answer') in (None, '', [], {}) and (has or re.match(r'(\d+-)?de-', os.path.basename(f))) and r['id'] not in ok:
            if not a.lot or r['lot'] == a.lot: sus.append((r['lot'], r['id'], f))
for s in sus: print('NGHI', *s)
print('bài nghi thiếu đáp án:', len(sus))
sys.exit(1 if sus else 0)
