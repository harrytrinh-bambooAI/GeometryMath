#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""merge_ai_parts.py · Phiên bản: v1.01 · 2026-12-28 · (BA) Celine · K-GEOSOL62

Chèn các ý do AI soạn (worklist/ai-cu1.out.jsonl) vào đúng dòng source/cu-<lô>.jsonl.

  python3 merge_ai_parts.py                 # chạy thử: in việc sẽ làm, KHÔNG ghi
  python3 merge_ai_parts.py --write         # ghi source/cu-*.jsonl và gỡ bài đã đủ ý khỏi worklist/legacy-ai.jsonl
  python3 merge_ai_parts.py --out TỆP ...   # tệp đầu vào khác (mặc định worklist/ai-cu1.out.jsonl)

Mỗi dòng đầu vào: {id, part, steps:[{text}], result:{value,text}, check:{method,note}, confidence?, note?, hold?, flag?, flag_note?}
Luật:
- Chỉ chèn vào ý đang rỗng (steps: [] và result.value: null). Ý đã có bước nhãn source: từ chối (lỗi).
  Ý đã có đúng các bước AI này rồi: bỏ qua (chạy lại không đổi gì).
- Dòng có "hold": true không được chèn và bài của nó ở lại legacy-ai.jsonl.
- Bước mới: sid s1, s2… trong ý, origin "ai"; result.origin "ai". Không đụng bước / kết quả nhãn source, không đụng chep_de.
- Bài đủ mọi ý: bỏ cờ nguon-giai-mot-phan, ghép final (đúng/sai: chuỗi Đ/S theo thứ tự ý; tự luận: "a) …; b) …").
  Bài còn ý rỗng: giữ cờ, final null.
- origin cấp bài và check.method giữ nguyên ("source", "copy"); cách kiểm phần AI ghi ở
  check.ai = {by, date, method, note, confidence}; note cấp bài thêm "ý … do AI soạn (ngày)".
- "flag" ở dòng đầu vào (ví dụ nghi-dap-an-nguon-sai sau khi so máy báo lệch và đã giải lại): gắn cho bài khi bài đã đủ ý
  và chưa có cờ khác; "flag_note" nối vào note cấp bài. Áp được cả khi ý đã chèn từ lần chạy trước.
- Dòng không có ý nào được chèn / gắn cờ giữ nguyên từng byte. Ghi tệp bằng tệp tạm rồi đổi tên.

Lịch sử:
  v1.01 · 2026-12-28 · thêm flag / flag_note ở dòng đầu vào (bài lệch đáp án kho, giữ kết quả) · (BA) Celine
  v1.00 · 2026-12-28 · tạo cho đợt cu1 (40 ý của 37 bài) · (BA) Celine
"""
import collections as C
import copy
import glob
import json
import os
import sys

WL = os.path.dirname(os.path.abspath(__file__))
S = os.path.dirname(WL)
BY, DATE = 'claude-fable-5-2', '2026-12-28'
PARTIAL = 'nguon-giai-mot-phan'
RANK = {'none': 0, 'logic': 1, 'numeric': 2, 'sympy': 3}


def jl(path):
    with open(path, encoding='utf-8') as f:
        return [json.loads(l) for l in f if l.strip()]


def write_atomic(path, lines):
    tmp = path + '.tmp-merge'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    os.replace(tmp, path)


def source_view(row):
    """Phần nhãn source của một dòng (để chứng minh không đổi)."""
    return [(p['part'], [s for s in p['steps'] if s.get('origin') == 'source'],
             p['result'] if p['result'].get('origin') == 'source' and p['result'].get('value') is not None else None,
             p.get('chep_de')) for p in row['parts']]


def is_empty(p):
    return p['steps'] == [] and p['result'].get('value') is None


def merge_row(row, adds, fmt):
    """-> (dòng mới | None nếu không đổi, lỗi[], ý vừa chèn[])"""
    new, err, done, same = copy.deepcopy(row), [], [], []
    parts = {p['part']: p for p in new['parts']}
    for a in adds:
        p = parts.get(a['part'])
        steps = [{'sid': 's%d' % (k + 1), 'origin': 'ai', 'text': s['text']} for k, s in enumerate(a['steps'])]
        if p is None:
            err.append('không có ý %r' % a['part'])
        elif not steps or not all(s['text'].strip() for s in steps) or not a['result'].get('text') or a['result'].get('value') in (None, ''):
            err.append('ý %r: đầu vào thiếu bước / kết quả' % a['part'])
        elif is_empty(p):
            p['steps'] = steps
            p['result'] = {'origin': 'ai', 'value': a['result']['value'], 'text': a['result']['text']}
            done.append(a)
        elif p['steps'] == steps and p['result'].get('origin') == 'ai':
            same.append(a)                          # đã chèn từ lần chạy trước
        else:
            err.append('ý %r đã có lời giải (nguồn hoặc AI khác): không chèn' % a['part'])
    complete = not any(is_empty(p) for p in new['parts'])
    flags = [a for a in done + same if a.get('flag')] if complete else []
    if flags and new.get('flag') in (None, PARTIAL) and not err:
        new['flag'] = flags[0]['flag']
        for a in flags:
            if a.get('flag_note') and a['flag_note'] not in (new.get('note') or ''):
                new['note'] = ((new.get('note') or '') + '; ' if new.get('note') else '') + a['flag_note']
        if not done:
            return (new, [], []) if source_view(new) == source_view(row) else (None, ['phần nhãn source bị đổi'], [])
    if err or not done:
        return None, err, []
    if source_view(new) != source_view(row):
        return None, ['phần nhãn source bị đổi'], []
    names = ', '.join(a['part'] for a in done)
    old_note = new.get('note') or ''
    new['note'] = (old_note + '; ' if old_note else '') + 'ý %s do AI soạn (%s)' % (names, DATE)
    extra = ['ý %s: %s' % (a['part'], a['note']) for a in done if a.get('note')]
    if extra:
        new['note'] += '; ' + '; '.join(extra)
    chk = dict(new.get('check') or {})
    prev = chk.get('ai') or {}
    notes = ([prev['note']] if prev.get('note') else []) + ['ý %s (%s): %s' % (a['part'], a['check']['method'], a['check'].get('note', '')) for a in done]
    methods = ([prev['method']] if prev.get('method') else []) + [a['check']['method'] for a in done]
    confs = ([prev['confidence']] if 'confidence' in prev else []) + [a['confidence'] for a in done if 'confidence' in a]
    chk['ai'] = {'by': BY, 'date': DATE, 'method': min(methods, key=lambda m: RANK.get(m, 0)), 'note': '; '.join(notes)}
    if confs:
        chk['ai']['confidence'] = min(confs)
    new['check'] = chk
    if not any(is_empty(p) for p in new['parts']):
        values = [p['result']['value'] for p in new['parts']]
        ids = [p['part'] for p in new['parts']]
        if fmt == 'DS' or (fmt is None and all(v in ('Đ', 'S') for v in values)):
            new['final'] = ''.join(values)
        elif ids == ['']:
            new['final'] = values[0]
        else:
            new['final'] = '; '.join('%s) %s' % z for z in zip(ids, values))
        if new.get('flag') == PARTIAL:
            new['flag'] = None
            if flags:
                new['flag'] = flags[0]['flag']
                new['note'] += ''.join('; ' + a['flag_note'] for a in flags if a.get('flag_note'))
    return new, [], done


def main(argv):
    do_write = '--write' in argv
    out = os.path.join(WL, 'ai-cu1.out.jsonl')
    if '--out' in argv:
        out = argv[argv.index('--out') + 1]
    rows = jl(out)
    hold = [r for r in rows if r.get('hold')]
    adds = C.defaultdict(list)
    for r in rows:
        if not r.get('hold'):
            adds[r['id']].append(r)
    dup = [k for k, n in C.Counter((r['id'], r['part']) for r in rows).items() if n > 1]
    fmt = {}
    for f in glob.glob(os.path.join(WL, 'ai-cu*.jsonl')):
        if not f.endswith(('.out.jsonl', '.blind.jsonl')):
            fmt.update({r['id']: r.get('format') for r in jl(f)})
    err = [('%s#%s' % k, 'trùng trong đầu vào') for k in dup]
    seen, n_parts, n_rows, full, plan = set(), 0, 0, set(), []
    for path in sorted(glob.glob(os.path.join(S, 'source', 'cu-*.jsonl'))):
        with open(path, encoding='utf-8') as f:
            lines = f.readlines()
        changed = False
        for k, line in enumerate(lines):
            if not line.strip():
                continue
            row = json.loads(line)
            i = row['id']
            if i not in adds:
                continue
            seen.add(i)
            new, e, done = merge_row(row, adds[i], fmt.get(i))
            err += [(i, x) for x in e]
            cur = new or row
            if not any(is_empty(p) for p in cur['parts']):
                full.add(i)
            if new is not None:
                lines[k] = json.dumps(new, ensure_ascii=False) + '\n'
                changed = True
                n_rows += 1
                n_parts += len(done)
                print('%s · %s · chèn ý %s · final %s · cờ %s' % (os.path.basename(path), i, ','.join(a['part'] for a in done) or '(chỉ gắn cờ)',
                                                               'đã ghép' if new['final'] else 'null', new.get('flag')))
        if changed:
            plan.append((path, lines))
    err += [(i, 'không tìm thấy dòng cu-') for i in adds if i not in seen]
    for i, e in err:
        print('LỖI', i, e)
    la_path = os.path.join(WL, 'legacy-ai.jsonl')
    la = jl(la_path)
    byai = {r['id'] for f in glob.glob(os.path.join(S, 'ai', 'cu-*.jsonl')) for r in jl(f)}
    held = {r['id'] for r in hold}
    keep = [a for a in la if a['id'] in held or not (a['id'] in full if a['scope'] == 'thieu-y' else a['id'] in byai)]
    if do_write and not err:
        for path, lines in plan:
            write_atomic(path, lines)
        if len(keep) != len(la):
            write_atomic(la_path, [json.dumps(a, ensure_ascii=False) + '\n' for a in keep])
    print('merge_ai_parts %s: đầu vào %d ý (hold %d) · chèn %d ý vào %d dòng · legacy-ai %d → %d · lỗi %d'
          % ('ĐÃ GHI' if do_write and not err else 'chạy thử (chưa ghi)', len(rows), len(hold), n_parts, n_rows, len(la), len(keep), len(err)))
    return 1 if err else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
