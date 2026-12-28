#!/usr/bin/env python3
"""make_batch.py · Phiên bản: v1.00 · 2026-12-28 · Jarvis
Cắt một đợt bài cho AI giải từ worklist/ai.jsonl và ghi bản "mù" (không có đáp án, không có lời giải)
để AI giải độc lập. Bỏ qua bài đã nằm trong đợt trước (ai-b*.jsonl).
Dùng: python3 make_batch.py <tên đợt> <số bài> <lô1,lô2,...> [--no-answer-ok]
Ghi: ai-<tên>.jsonl (id) + ai-<tên>.blind.jsonl (đề, không đáp án).
"""
import json, glob, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
name, n, lots = sys.argv[1], int(sys.argv[2]), sys.argv[3].split(',')
any_ans = '--no-answer-ok' in sys.argv
used = set()
for f in glob.glob(os.path.join(HERE, 'ai-*.jsonl')):
    if f.endswith('.blind.jsonl'): continue
    used |= {json.loads(l)['id'] for l in open(f, encoding='utf-8') if l.strip()}
items = {}
for f in glob.glob(os.path.join(HERE, '..', '..', 'items', '*.jsonl')):
    for l in open(f, encoding='utf-8'):
        if l.strip():
            d = json.loads(l); items[d['id']] = d
pick = []
for lot in lots:
    for l in open(os.path.join(HERE, 'ai.jsonl'), encoding='utf-8'):
        r = json.loads(l)
        if r['lot'] != lot or r['id'] in used or (not r['has_answer'] and not any_ans): continue
        if len(pick) < n: pick.append(r); used.add(r['id'])
KEEP = ('id', 'lot', 'format', 'grade', 'topic', 'source_label', 'stem', 'parts', 'choices', 'has_figure', 'figure_file')
with open(os.path.join(HERE, f'ai-{name}.jsonl'), 'w', encoding='utf-8') as o, \
     open(os.path.join(HERE, f'ai-{name}.blind.jsonl'), 'w', encoding='utf-8') as b:
    for r in pick:
        o.write(json.dumps({'id': r['id'], 'lot': r['lot'], 'format': r['format'], 'has_answer': r['has_answer']}, ensure_ascii=False) + '\n')
        b.write(json.dumps({k: items[r['id']].get(k) for k in KEEP}, ensure_ascii=False) + '\n')
import collections
print(f'ai-{name}: {len(pick)} bài', dict(collections.Counter((r['lot'], r['format']) for r in pick)))
