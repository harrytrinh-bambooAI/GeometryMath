#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""merge_ai_parts.py · Phiên bản: v1.05 · 2026-12-28 · (BA) Celine · K-GEOSOL62, K-GEOSOL71, K-GEOSOL78, K-GEOSOL84

Chèn phần do AI soạn (worklist/ai-cu<N>.out.jsonl) vào đúng dòng source/cu-<lô>.jsonl.

  python3 merge_ai_parts.py                 # chạy thử với worklist/ai-cu2.out.jsonl: in việc sẽ làm, KHÔNG ghi
  python3 merge_ai_parts.py --write         # ghi source/cu-*.jsonl và gỡ bài đã đủ ý khỏi worklist/legacy-ai.jsonl
  python3 merge_ai_parts.py --out TỆP ...   # tệp đầu vào khác (ví dụ worklist/ai-cu1.out.jsonl)

Năm kiểu dòng đầu vào (trường "kind"; không có thì coi là "y-thieu"):
- "y-thieu": {id, part, steps:[{text}], result:{value,text}, check:{method,note}, confidence?, note?, hold?, flag?, flag_note?}
  Chỉ chèn vào ý đang rỗng (steps: [] và result.value: null). Bước mới s1, s2… nhãn "ai"; result nhãn "ai".
- "bo-sung": {id, part, insert:[{before_first:true | after_sid:"sN", anchor?, text}], check, confidence?, note?, own?, src?}
  Thêm bước nhãn "ai" vào TRƯỚC bước đầu hoặc ngay SAU bước sN (sN tính theo các bước đang có trước khi chèn; "anchor" = đoạn đầu
  của bước sN để chắc đúng chỗ). Nhiều bước cùng chỗ giữ thứ tự khai. Đánh lại sid liên tục. KHÔNG đụng result,
  trừ khi dòng có "set_value": "X" (đáp án đã được QC / PO cho đổi): chỉ đổi result.value của ý đó và ghép lại final,
  chữ result.text giữ nguyên; chỉ nhận khi bài đang mang cờ nghi-dap-an-nguon-sai (cờ được giữ).
- "ket-qua-ai": {id, part, steps:[{text}], result:{value,text}, check, confidence?, note?}: ý mà kết quả tài liệu in đã được
  tính lại ra giá trị khác (bài phải đang mang cờ nghi-dap-an-nguon-sai, cờ được giữ). Câu kết luận của tài liệu đang nằm ở
  result.text (text_src cut-head / cut-tail) được chuyển thành BƯỚC nhãn source, nguyên văn, ở đầu / ngay sau bước source cuối
  (đúng vị trí trong chuỗi gốc, nên phép ghép nguyên văn không đổi); các bước AI trong "steps" chưa có thì nối vào cuối ý;
  result thành {origin: "ai", value, text} (không còn text_src). sid được đánh lại.
- "sua-chu-ai": {id, part, old_text, new_text, why}: đổi chữ của MỘT bước nhãn ai (khớp nguyên văn old_text) thành new_text;
  không đụng bước nhãn source, result, sid. Được xử lí trước mọi kiểu khác; đã là new_text thì bỏ qua.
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
  v1.05 · 2026-12-28 · kiểu "sua-chu-ai" (sửa lời một bước AI, có old_text / new_text làm sổ) · (BA) Celine
  v1.04 · 2026-12-28 · kiểu "ket-qua-ai": câu kết của tài liệu thành bước source, kết quả tính lại nhãn ai · (BA) Celine
  v1.03 · 2026-12-28 · "set_value" cho dòng bo-sung (đổi result.value theo QC, giữ chữ và cờ) · (BA) Celine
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


def source_view(row, free=None):
    """Phần nhãn source của một dòng: dãy chữ nguồn theo thứ tự ghép (câu kết cut-head + bước source + câu kết cut-tail),
    kết quả, chep_de (không kể sid). free: {ý: 'value'} = được đổi result.value (set_value);
    {ý: 'all'} = result chuyển sang nhãn ai (ket-qua-ai), khi đó chỉ so dãy chữ nguồn."""
    free = free or {}
    out = []
    for p in row['parts']:
        r = p['result']
        src = r.get('origin') == 'source'
        pieces = [s['text'] for s in p['steps'] if s.get('origin') == 'source']
        if src and r.get('text_src') == 'cut-head':
            pieces = [r['text']] + pieces
        if src and r.get('text_src') == 'cut-tail':
            pieces = pieces + [r['text']]
        how = free.get(p['part'])
        res = None
        if src and r.get('value') is not None and how != 'all':
            res = {k: v for k, v in r.items() if not (k == 'value' and how == 'value')}
        out.append((p['part'], pieces, res, p.get('chep_de')))
    return out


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
    free, redo = {}, []                             # ý được đổi result · ý vừa đổi sang kết quả AI
    fixed = []                                      # bước AI vừa sửa chữ (dòng, sid)
    for a in adds:
        if a.get('kind') == 'sua-chu-ai':
            ai = [s for s in parts.get(a['part'], {'steps': []})['steps'] if s['origin'] == 'ai']
            hit = [s for s in ai if s['text'] == a['old_text']]
            now = [s for s in ai if s['text'] == a['new_text']]
            if len(hit) == 1 and not now and a['new_text'].strip():
                hit[0]['text'] = a['new_text']
                fixed.append((a, hit[0]['sid']))
            elif not (len(now) == 1 and not hit):
                err.append('ý %r: sua-chu-ai không thấy đúng một bước ai mang old_text' % a['part'])
    for a in adds:
        kind = a.get('kind', 'y-thieu')
        if kind == 'sua-chu-ai':
            continue
        if kind == 'skip':
            same.append(a)
            continue
        p = parts.get(a['part'])
        if p is None:
            err.append('không có ý %r' % a['part'])
        elif kind == 'ket-qua-ai':
            r, want = p['result'], {'origin': 'ai', 'value': a['result']['value'], 'text': a['result']['text']}
            have = {s['text'] for s in p['steps'] if s['origin'] == 'ai'}
            more = [s['text'] for s in a.get('steps', []) if s['text'] not in have]
            if r == want and not more:
                same.append(a)
            elif r.get('origin') != 'source' or new.get('flag') != 'nghi-dap-an-nguon-sai':
                err.append('ý %r: ket-qua-ai cần result nhãn source và cờ nghi-dap-an-nguon-sai' % a['part'])
            else:
                steps = [dict(s) for s in p['steps']]
                if r.get('text_src') == 'cut-head':
                    steps.insert(0, {'sid': '', 'origin': 'source', 'text': r['text']})
                elif r.get('text_src') == 'cut-tail':
                    last = max([k for k, s in enumerate(steps) if s['origin'] == 'source'], default=-1)
                    steps.insert(last + 1, {'sid': '', 'origin': 'source', 'text': r['text']})
                steps += [{'sid': '', 'origin': 'ai', 'text': t} for t in more]
                p['steps'] = renum(steps)
                p['result'] = want
                free[a['part']] = 'all'
                redo.append((a, [s['sid'] for s in p['steps'] if s['origin'] == 'ai' and s['text'] in more]))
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
    for a in adds:
        if 'set_value' in a and not err and free.get(a['part']) != 'all' and parts[a['part']]['result'].get('origin') == 'source':
            p = parts[a['part']]
            if p['result'].get('value') != a['set_value']:
                if new.get('flag') != 'nghi-dap-an-nguon-sai':
                    err.append('ý %r: set_value chỉ nhận khi bài mang cờ nghi-dap-an-nguon-sai' % a['part'])
                else:
                    p['result']['value'] = a['set_value']
                    free[a['part']] = 'value'
    if err:
        return None, err, 0, 0
    complete = not any(is_empty(p) for p in new['parts'])
    notes = []
    if done:
        notes.append('ý %s do AI soạn (%s)' % (', '.join(a['part'] for a in done), DATE))
    for a, sids in redo:
        notes.append('%skết quả do AI tính lại (%s)%s' % ('ý %s: ' % a['part'] if a['part'] else '', DATE,
                                                       ', thêm bước %s' % ', '.join(sids) if sids else ''))
    for a, sid in fixed:
        notes.append('%sbước %s: AI sửa lời dẫn (%s)' % ('ý %s: ' % a['part'] if a['part'] else '', sid, DATE))
    for a, sids in sup:
        notes.append('%sbước %s do AI bổ sung (%s)' % ('ý %s: ' % a['part'] if a['part'] else '', ', '.join(sids), DATE))
    notes += ['%s%s' % ('ý %s: ' % a['part'] if a['part'] else '', a['note']) for a in done + [x for x, _ in sup + redo] if a.get('note')]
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
    worked = done + [x for x, _ in sup + redo]
    if worked:
        chk = dict(new.get('check') or {})
        prev = chk.get('ai') or {}
        cn = ([prev['note']] if prev.get('note') else []) + [
            '%s (%s): %s' % (('ý %s' % a['part'] if a['part'] else 'bài') + (' bổ sung' if a.get('kind') == 'bo-sung' else ' tính lại' if a.get('kind') == 'ket-qua-ai' else ''),
                             a['check']['method'], a['check'].get('note', '')) for a in worked]
        ms = ([prev['method']] if prev.get('method') else []) + [a['check']['method'] for a in worked]
        cf = ([prev['confidence']] if 'confidence' in prev else []) + [a['confidence'] for a in worked if 'confidence' in a]
        chk['ai'] = {'by': BY, 'date': DATE, 'method': min(ms, key=lambda m: RANK.get(m, 0)), 'note': '; '.join(cn)}
        if cf:
            chk['ai']['confidence'] = min(cf)
        new['check'] = chk
    if complete and (done or free):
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
    if source_view(new, free) != source_view(row, free):
        return None, ['phần nhãn source bị đổi'], 0, 0
    ren = {a['old_text']: a['new_text'] for a, _ in fixed}
    old_ai = [[ren.get(s['text'], s['text']) for s in p['steps'] if s['origin'] == 'ai'] for p in row['parts']]
    ins_t = {x['text'] for a, _ in sup for x in a['insert']} | {s['text'] for a, sids in redo for s in parts[a['part']]['steps'] if s['sid'] in sids}
    now_ai = [[s['text'] for s in p['steps'] if s['origin'] == 'ai' and s['text'] not in ins_t] for p in new['parts']]
    if any(o and o != n for o, n in zip(old_ai, now_ai)):
        return None, ['bước nhãn ai có từ trước bị đổi'], 0, 0
    return new, [], len(done), len(sup) + len(redo) + len(fixed)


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
