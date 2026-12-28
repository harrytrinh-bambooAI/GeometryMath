#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""merge_ai_parts.py · Phiên bản: v1.02 · 2026-12-28 · (BA) Celine · K-GEOSOL62, K-GEOSOL71

Chèn phần do AI soạn (worklist/ai-cu<N>.out.jsonl) vào đúng dòng source/cu-<lô>.jsonl.

  python3 merge_ai_parts.py                 # chạy thử với worklist/ai-cu2.out.jsonl: in việc sẽ làm, KHÔNG ghi
  python3 merge_ai_parts.py --write         # ghi source/cu-*.jsonl và gỡ bài đã đủ ý khỏi worklist/legacy-ai.jsonl
  python3 merge_ai_parts.py --out TỆP ...   # tệp đầu vào khác (ví dụ worklist/ai-cu1.out.jsonl)

Ba kiểu dòng đầu vào (trường "kind"; không có thì coi là "y-thieu"):
- "y-thieu": {id, part, steps:[{text}], result:{value,text}, check:{method,note}, confidence?, note?, hold?, flag?, flag_note?}
  Chỉ chèn vào ý đang rỗng (steps: [] và result.value: null). Bước mới s1, s2… nhãn "ai"; result nhãn "ai".
- "bo-sung": {id, part, insert:[{before_first:true | after_sid:"sN", anchor?, text}], check, confidence?, note?, own?, src?}
  Thêm bước nhãn "ai" vào TRƯỚC bước đầu hoặc ngay SAU bước sN (sN tính theo các bước đang có trước khi chèn; "anchor" = đoạn đầu
  của bước sN để chắc đúng chỗ). Nhiều bước cùng chỗ giữ thứ tự khai. Đánh lại sid liên tục. KHÔNG đụng result.
- "skip": {id, part?, reason, own?, src?, flag?, flag_note?}: không chèn gì; chỉ gắn cờ / note nếu có.
Luật chung:
- Chữ và thứ tự của bước nhãn source, result nhãn source, chep_de: không đổi (script tự so trước khi ghi). Bước nhãn ai có từ trước: không đổi chữ.
- Ý đã có bước nhãn source mà đầu vào là "y-thieu": từ chối (lỗi). Chạy lại lần hai không đổi gì.
- "hold": true: không chèn, bài của nó ở lại legacy-ai.jsonl.
- Bài đủ mọi ý: bỏ cờ nguon-giai-mot-phan, ghép final (đúng/sai: chuỗi Đ/S; tự luận: "a) …; b) …"). Còn ý rỗng: giữ cờ, final null.
- "flag" (ví dụ nghi-dap-an-nguon-sai): gắn khi bài đã đủ ý và chưa có cờ khác; "flag_note" nối vào note cấp bài.
- origin cấp bài và check.method giữ nguyên ("source", "copy"); phần soát của AI ở check.ai = {by, date, method, note, confidence};
  note cấp bài thêm "ý … do AI soạn (ngày)" hoặc "ý …: bước s… do AI bổ sung (ngày)".
- Lúc ghi: đọc lại tệp từ đĩa, chỉ thay đúng các dòng của các bài trong đầu vào (dòng đó phải còn y như lúc tính); dòng khác giữ từng byte.
  Ghi bằng tệp tạm rồi đổi tên.

Lịch sử:
  v1.02 · 2026-12-28 · kiểu "bo-sung" (chèn bước giữa các bước nguồn) và "skip"; đọc lại tệp lúc ghi; mặc định đợt cu2 · (BA) Celine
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
    """Phần nhãn source của một dòng: chữ + thứ tự bước, kết quả, chep_de (không kể sid)."""
    return [(p['part'], [s['text'] for s in p['steps'] if s.get('origin') == 'source'],
             p['result'] if p['result'].get('origin') == 'source' and p['result'].get('value') is not None else None,
             p.get('chep_de')) for p in row['parts']]


def is_empty(p):
    return p['steps'] == [] and p['result'].get('value') is None


def renum(steps):
    for k, s in enumerate(steps):
        s['sid'] = 's%d' % (k + 1)
    return steps


def do_insert(base, ins):
    """base: các bước đang có (sid liên tục). -> (bước mới, lỗi)"""
    idx = {s['sid']: s for s in base}
    after, head = C.defaultdict(list), []
    for x in ins:
        st = {'sid': '', 'origin': 'ai', 'text': x['text']}
        if x.get('before_first'):
            head.append(st)
        elif x.get('after_sid') in idx:
            if x.get('anchor') and not idx[x['after_sid']]['text'].startswith(x['anchor']):
                return None, 'bước %s không còn khớp anchor %r' % (x['after_sid'], x['anchor'][:20])
            after[x['after_sid']].append(st)
        else:
            return None, 'không có bước %r để chèn sau' % x.get('after_sid')
    out = head
    for s in base:
        out = out + [dict(s)] + after[s['sid']]
    return renum(out), None


def merge_row(row, adds, fmt):
    """-> (dòng mới | None nếu không đổi, lỗi[], số ý chèn, số ý bổ sung)"""
    new, err = copy.deepcopy(row), []
    parts = {p['part']: p for p in new['parts']}
    done, same, sup = [], [], []                    # ý thiếu vừa chèn · đã có từ trước · bổ sung vừa chèn (kèm sid mới)
    for a in adds:
        kind = a.get('kind', 'y-thieu')
        if kind == 'skip':
            same.append(a)
            continue
        p = parts.get(a['part'])
        if p is None:
            err.append('không có ý %r' % a['part'])
        elif kind == 'bo-sung':
            texts = [x['text'] for x in a['insert']]
            have = [s for s in p['steps'] if s['origin'] == 'ai' and s['text'] in texts]
            if not texts or not all(t.strip() for t in texts) or len(set(texts)) != len(texts):
                err.append('ý %r: insert rỗng / trùng' % a['part'])
            elif len(have) == len(texts):           # đã chèn: dựng lại để chắc đúng chỗ
                base = renum([dict(s) for s in p['steps'] if not (s['origin'] == 'ai' and s['text'] in texts)])
                again, e = do_insert(base, a['insert'])
                if e or again != p['steps']:
                    err.append('ý %r: các bước bổ sung đã có nhưng sai chỗ (%s)' % (a['part'], e))
                else:
                    same.append(a)
            elif have:
                err.append('ý %r: mới có một phần bước bổ sung' % a['part'])
            elif not p['steps']:
                err.append('ý %r rỗng, không có bước nguồn để bổ sung' % a['part'])
            else:
                steps, e = do_insert(p['steps'], a['insert'])
                if e:
                    err.append('ý %r: %s' % (a['part'], e))
                else:
                    p['steps'] = steps
                    sup.append((a, [s['sid'] for s in steps if s['origin'] == 'ai' and s['text'] in texts]))
        else:
            steps = [{'sid': 's%d' % (k + 1), 'origin': 'ai', 'text': s['text']} for k, s in enumerate(a['steps'])]
            if not steps or not all(s['text'].strip() for s in steps) or not a['result'].get('text') or a['result'].get('value') in (None, ''):
                err.append('ý %r: đầu vào thiếu bước / kết quả' % a['part'])
            elif is_empty(p):
                p['steps'] = steps
                p['result'] = {'origin': 'ai', 'value': a['result']['value'], 'text': a['result']['text']}
                done.append(a)
            elif p['steps'] == steps and p['result'].get('origin') == 'ai':
                same.append(a)
            else:
                err.append('ý %r đã có lời giải (nguồn hoặc AI khác): không chèn' % a['part'])
    if err:
        return None, err, 0, 0
    complete = not any(is_empty(p) for p in new['parts'])
    notes = []
    if done:
        notes.append('ý %s do AI soạn (%s)' % (', '.join(a['part'] for a in done), DATE))
    for a, sids in sup:
        notes.append('%sbước %s do AI bổ sung (%s)' % ('ý %s: ' % a['part'] if a['part'] else '', ', '.join(sids), DATE))
    notes += ['%s%s' % ('ý %s: ' % a['part'] if a['part'] else '', a['note']) for a in done + [x for x, _ in sup] if a.get('note')]
    flags = [a for a in adds if a.get('flag')] if complete else []
    if flags:
        if new.get('flag') in (None, PARTIAL):
            new['flag'] = flags[0]['flag']
        notes += [a['flag_note'] for a in flags if a.get('flag_note')]
    elif complete and new.get('flag') == PARTIAL:
        new['flag'] = None
    notes = [n for n in notes if n not in (new.get('note') or '')]
    if notes:
        new['note'] = '; '.join(([new['note']] if new.get('note') else []) + notes)
    worked = done + [x for x, _ in sup]
    if worked:
        chk = dict(new.get('check') or {})
        prev = chk.get('ai') or {}
        cn = ([prev['note']] if prev.get('note') else []) + [
            '%s (%s): %s' % (('ý %s' % a['part'] if a['part'] else 'bài') + (' bổ sung' if a.get('kind') == 'bo-sung' else ''),
                             a['check']['method'], a['check'].get('note', '')) for a in worked]
        ms = ([prev['method']] if prev.get('method') else []) + [a['check']['method'] for a in worked]
        cf = ([prev['confidence']] if 'confidence' in prev else []) + [a['confidence'] for a in worked if 'confidence' in a]
        chk['ai'] = {'by': BY, 'date': DATE, 'method': min(ms, key=lambda m: RANK.get(m, 0)), 'note': '; '.join(cn)}
        if cf:
            chk['ai']['confidence'] = min(cf)
        new['check'] = chk
    if complete and done:
        values = [p['result']['value'] for p in new['parts']]
        ids = [p['part'] for p in new['parts']]
        if fmt == 'DS' or (fmt is None and all(v in ('Đ', 'S') for v in values)):
            new['final'] = ''.join(values)
        elif ids == ['']:
            new['final'] = values[0]
        else:
            new['final'] = '; '.join('%s) %s' % z for z in zip(ids, values))
    if new == row:
        return None, [], 0, 0
    if source_view(new) != source_view(row):
        return None, ['phần nhãn source bị đổi'], 0, 0
    old_ai = [[s['text'] for s in p['steps'] if s['origin'] == 'ai'] for p in row['parts']]
    ins_t = {x['text'] for a, _ in sup for x in a['insert']}
    now_ai = [[s['text'] for s in p['steps'] if s['origin'] == 'ai' and s['text'] not in ins_t] for p in new['parts']]
    if any(o and o != n for o, n in zip(old_ai, now_ai)):
        return None, ['bước nhãn ai có từ trước bị đổi'], 0, 0
    return new, [], len(done), len(sup)


def main(argv):
    do_write = '--write' in argv
    out = os.path.join(WL, 'ai-cu2.out.jsonl')
    if '--out' in argv:
        out = argv[argv.index('--out') + 1]
    rows = jl(out)
    hold = [r for r in rows if r.get('hold')]
    adds = C.defaultdict(list)
    for r in rows:
        if not r.get('hold'):
            adds[r['id']].append(r)
    dup = [k for k, n in C.Counter((r['id'], r.get('part'), r.get('kind', 'y-thieu')) for r in rows).items() if n > 1]
    fmt = {}
    for f in glob.glob(os.path.join(WL, 'ai-cu*.jsonl')):
        if not f.endswith(('.out.jsonl', '.blind.jsonl')):
            fmt.update({r['id']: r.get('format') for r in jl(f)})
    err = [('%s#%s' % k[:2], 'trùng trong đầu vào') for k in dup]
    seen, n_y, n_b, n_rows, full, plan = set(), 0, 0, 0, set(), {}
    for path in sorted(glob.glob(os.path.join(S, 'source', 'cu-*.jsonl'))):
        with open(path, encoding='utf-8') as f:
            lines = f.readlines()
        for line in lines:
            if not line.strip():
                continue
            row = json.loads(line)
            i = row['id']
            if i not in adds:
                continue
            seen.add(i)
            new, e, dy, db = merge_row(row, adds[i], fmt.get(i))
            err += [(i, x) for x in e]
            if not any(is_empty(p) for p in (new or row)['parts']):
                full.add(i)
            if new is not None:
                plan.setdefault(path, {})[i] = (line, json.dumps(new, ensure_ascii=False) + '\n')
                n_rows += 1
                n_y += dy
                n_b += db
                print('%s · %s · ý thiếu +%d · ý bổ sung +%d · final %s · cờ %s' % (os.path.basename(path), i, dy, db,
                                                                                 'có' if new['final'] else 'null', new.get('flag')))
    err += [(i, 'không tìm thấy dòng cu-') for i in adds if i not in seen]
    la_path = os.path.join(WL, 'legacy-ai.jsonl')
    la = jl(la_path)
    byai = {r['id'] for f in glob.glob(os.path.join(S, 'ai', 'cu-*.jsonl')) for r in jl(f)}
    held = {r['id'] for r in hold}
    keep = [a for a in la if a['id'] in held or not (a['id'] in full if a['scope'] == 'thieu-y' else a['id'] in byai)]
    wrote = False
    if do_write and not err:
        fresh = {}
        for path, mine in plan.items():                    # đọc lại từ đĩa ngay lúc ghi
            with open(path, encoding='utf-8') as f:
                lines = f.readlines()
            hit = 0
            for k, line in enumerate(lines):
                i = json.loads(line)['id'] if line.strip() else None
                if i in mine:
                    if line != mine[i][0]:
                        err.append((i, 'dòng trên đĩa vừa bị đổi bởi tiến trình khác: chạy lại'))
                    lines[k] = mine[i][1]
                    hit += 1
            if hit != len(mine):
                err.append((os.path.basename(path), 'thiếu dòng lúc ghi'))
            fresh[path] = lines
        if not err:
            for path, lines in fresh.items():
                write_atomic(path, lines)
            if len(keep) != len(la):
                write_atomic(la_path, [json.dumps(a, ensure_ascii=False) + '\n' for a in keep])
            wrote = True
    for i, e in err:
        print('LỖI', i, e)
    print('merge_ai_parts %s: đầu vào %d dòng (hold %d) · chèn %d ý thiếu, bổ sung %d ý, trên %d dòng cu- · legacy-ai %d → %d · lỗi %d'
          % ('ĐÃ GHI' if wrote else 'chạy thử (chưa ghi)', len(rows), len(hold), n_y, n_b, n_rows, len(la), len(keep), len(err)))
    return 1 if err else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
