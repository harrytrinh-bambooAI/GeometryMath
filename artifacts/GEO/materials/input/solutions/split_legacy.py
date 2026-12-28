#!/usr/bin/env python3
"""split_legacy.py · Phiên bản: v1.02 · 2026-12-28 · (BA) Kane · K-GEOSOL56, K-GEOSOL60, K-GEOSOL67

Tách lời giải cũ (MỘT chuỗi: items.solution, chồng solfix/ như app) thành bước, GIỮ NGUYÊN VĂN.
Script chỉ CẮT; phần được bỏ nằm trong REMOVE (khai báo dưới), --check kiểm độc lập.

  python3 split_legacy.py                 # chạy thử, KHÔNG ghi gì
  python3 split_legacy.py --write         # ghi mọi source/cu-<lô>.jsonl + worklist/legacy-ai.jsonl, legacy-todo.jsonl
  python3 split_legacy.py --write --lot lop11d4   # chỉ ghi lô này (danh sách worklist vẫn tính đủ)
Dòng cu- đã có bước / kết quả nhãn `ai` không bao giờ bị ghi đè.
  python3 split_legacy.py --check         # bất biến nguyên văn + đủ 2.159 id (exit 1 nếu lỗi)
  python3 split_legacy.py --report
  python3 split_legacy.py --selftest

Tệp vào làm tay (worklist/):
  legacy-cuts.jsonl  {"id", "cuts": {"a": ["mấy chữ đầu của bước", …], …}, "ai": lí do, "missing": [ý]}
  legacy-chep.jsonl  {"id", "page", "parts": {"": [bước, …]}, "note"} (chép từ PDF)
  legacy-restate.jsonl  {"id", "parts": [ý chỉ chép lại mệnh đề / câu hỏi → coi là ý thiếu], "why"}
  legacy-rac.jsonl   {"id", "part", "texts": [câu nguồn không phải lập luận của ý: chép đề, “Chọn X” giữa bài…], "why"} → parts[].chep_de
  legacy-note.jsonl  {"id", "note", "flag"?} ghi chú soát / cờ thêm vào dòng cu- (không đổi chữ, không đổi value)
  legacy-rut.jsonl   {"id", "reason"} lời giải cũ lạc đề / lập luận sai: không sinh dòng cu-, giao AI toàn bài (bản rút: retired/cu-lac-de.jsonl)
"""
import collections as C, glob, json, os, re, sys
import check_solutions as cs

HERE = os.path.dirname(os.path.abspath(__file__))
INPUT = os.path.join(HERE, '..')
WL = os.path.join(HERE, 'worklist')
DATE = '2026-12-28'
LONG = 600      # bước dài hơn: thử cắt ở từ nối; vẫn dài thì gắn cờ soát
SHORT = 15

# ---------- phần KHÔNG phải lời giải: tên -> mẫu (mọi chỗ bỏ đều phải khớp một mẫu ở đây) ----------
REMOVE = {
    'tien-to-nguon': r'\[Lời giải của nguồn[^\]]*\]',
    'cho-hinh-ve': r'\[hình vẽ trong nguồn\]',
    'ghi-chu-ve-hinh': r'(?m)^[ \t]*(?:\+[ \t]*)?(?:Vẽ hình|Hình vẽ)(?:[ \t]+(?:đúng|cho|để|câu|ý|a|b|làm|được|\(chỉ cần hình chóp\)))*[ \t.]*$',
    'tieu-de': r'(?m)^[ \t]*(?:Câu \d+[.:][ \t]*)?(?:Lời giải|Hướng dẫn giải)[ \t]*[:.]?',
    'tom-tat-dung-sai': r'(?mi)^[ \t]*(?:(?:Đáp án|Trả lời|Đáp số)[ \t]*:?[ \t]*)?(?:\(?a\)[ \t]*:?[ \t]*(?:Đúng|Sai|ĐÚNG|SAI|Đ|S)[ \t]*[;,.\-–|]?[ \t]*)(?:\(?[b-f]\)[ \t]*:?[ \t]*(?:Đúng|Sai|ĐÚNG|SAI|Đ|S)[ \t]*[;,.\-–|]?[ \t]*){2,}(?=$)',
}
LABEL = r'(?:\([a-g]\)|[a-g]\)|Ý[ \t]+[a-g][ \t]*[:.)]?|(?m:^)[a-g]\.(?=[ \t]))'
NUMLABEL = r'(?:\([1-6]\)|(?<![\w,.;(])[1-6]\)|(?m:^)[1-6]\.(?=[ \t]))'
VERDICT = r'(?:(?:Chọn|Mệnh đề)[ \t]+)?(?:Đúng|Sai|ĐÚNG|SAI)(?![\wÀ-ỹ])'
CONCL = re.compile(r'(?:(?:→|⇒|\$\\(?:Rightarrow|to|longrightarrow)\$)[ \t]*)?(?:Vậy[ \t]+)?(?:Chọn|CHỌN|Đáp án|ĐÁP ÁN|Trả lời|Đáp số)'
                   r'(?:[ \t]+(?:đáp án|phương án|là))?[ \t]*:?[ \t]*(\$[^$\n]{1,40}\$|[A-D](?![\wÀ-ỹ])|ĐÚNG|SAI|Đúng|Sai|-?\d+(?:[.,]\d+)?)[ \t]*(?:[a-zA-Z²³°]{0,4})[ \t]*\.?')
# mẫu chỉ được bỏ trong khoảng hở giữa các bước (nhãn ý, dấu thừa, kết luận trơ của ý không có lập luận)
GAP_ONLY = {'ket-luan-tro-y': r'(?:\+[ \t]*)?Đáp án [a-d] (?:đúng|sai)', 'nhan-y': LABEL, 'nhan-y-cham': r'(?<![\w$\\])[a-g]\.(?=[ \t]|$)', 'nhan-so': NUMLABEL, 'ket-luan-tro': VERDICT, 'ket-luan-tro-chon': CONCL.pattern, 'dau-thua': r'[.;,:\-–•+*|]'}


def norm(s):
    return re.sub(r'\s+', '', s)


# ---------- nạp ----------
def jl(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding='utf-8') as f:
        return [json.loads(l) for l in f if l.strip()]


def load():
    items, lot = {}, {}
    for f in sorted(glob.glob(os.path.join(INPUT, 'items', '*.jsonl'))):
        for r in jl(f):
            items[r['id']] = r
            lot[r['id']] = os.path.basename(f)[:-6]
    fix = {}
    for f in sorted(glob.glob(os.path.join(INPUT, 'solfix', '*.jsonl'))):   # như LegoImportService.solfix
        for r in jl(f):
            if r.get('status') == 'ok' and r.get('solution') is not None:
                fix[r['id']] = r
    done = set()
    for d in ('source', 'ai'):
        for f in glob.glob(os.path.join(HERE, d, '*.jsonl')):
            b = os.path.basename(f)
            if not b.startswith('cu-') and b != 'NOSOL.jsonl':
                done |= {r['id'] for r in jl(f)}
    old = [i for i in items if i not in done]
    return items, lot, fix, old


def has_ai(row):
    return any(st.get('origin') == 'ai' for p in row['parts'] for st in p['steps']) \
        or any(p['result'].get('origin') == 'ai' for p in row['parts'])


def merge(new, disk):
    """Dòng sẽ ghi: dòng trên đĩa đã có phần `ai` thắng dòng sinh lại (kể cả khi lần này không sinh ra nó)."""
    keep = {r['id']: r for r in disk if has_ai(r)}
    out = [keep.pop(r['id'], r) for r in new]
    return out + list(keep.values()), sorted(r['id'] for r in disk if has_ai(r))


def effective(items, fix, i):
    return fix[i]['solution'] if i in fix else (items[i].get('solution') or '')


def garbled(s):
    """pdftotext vỡ: mỗi kí hiệu một dòng, hoặc còn kí tự vùng riêng."""
    L = [l.strip() for l in s.split('\n') if l.strip()]
    return any('\ue000' <= c <= '\uf8ff' for c in s) or (len(L) >= 15 and sum(len(l) <= 4 for l in L) / len(L) > 0.3)


# ---------- cắt ----------
def math_mask(s):
    """mask[i] = True nếu vị trí i nằm trong công thức $…$ hoặc \\begin…\\end."""
    mask, inside, depth, i = [False] * len(s), False, 0, 0
    while i < len(s):
        if s.startswith('\\$', i):
            i += 2
            continue
        if s[i] == '$':
            n = 2 if s.startswith('$$', i) else 1
            mask[i:i + n] = [True] * n
            inside = not inside
            i += n
            continue
        if s.startswith('\\begin{', i):
            depth += 1
        elif s.startswith('\\end{', i):
            depth = max(0, depth - 1)
        mask[i] = inside or depth > 0
        i += 1
    return mask


def removed_spans(s):
    out = []
    for name, rx in REMOVE.items():
        out += [(m.start(), m.end(), name) for m in re.finditer(rx, s)]
    return sorted(out)


def find_labels(s, ids, mask, gone):
    """-> {ý: (đầu nhãn, cuối nhãn)} theo thứ tự ids; ý không thấy nhãn thì vắng."""
    cand = C.defaultdict(list)
    rx = re.compile(r'(?:\(([a-f])\)|(?<![\w\\(])([a-f])\)|Ý[ \t]+([a-f])(?![\wÀ-ỹ])[ \t]*[:.)]?|(?m:^)[ \t]*([a-f])\.(?=[ \t]))')
    for m in rx.finditer(s):
        a = m.start()
        if mask[a] or any(x <= a < y for x, y, _ in gone):
            continue
        before = s[:a].rstrip(' \t')
        if re.search(r'(?i)(câu|ý|phần|theo|và|,)$', before):
            continue
        strong = before == '' or before.endswith(('\n', ']')) or bool(re.search(r'(?m)^[ \t]*[-+•*]$', before[-4:]))
        weak = before.endswith(('.', ';', ':', '$', '!', '?', ')'))
        if strong or weak:
            letter = next(g for g in m.groups() if g)
            cand[letter].append((0 if strong else 1, a, m.end()))
    if not cand and ids == list('abcdef'[:len(ids)]):
        for m in re.finditer(NUMLABEL, s):
            a = m.start()
            if mask[a] or any(x <= a < y for x, y, _ in gone):
                continue
            before = s[:a].rstrip(' \t')
            strong = before == '' or before.endswith('\n')
            weak = before.endswith(('.', ';', ':', '$')) and bool(re.match(r'[ \t]*[$A-ZĐ\\]', s[m.end():]))
            n = int(re.search(r'\d', m.group()).group())
            if (strong or weak) and n <= len(ids):
                cand[ids[n - 1]].append((0 if strong else 1, a, m.end()))
    got, cur = {}, 0
    for k in ids:
        c = [x for x in cand.get(k, []) if x[1] >= cur]
        if c:
            best = min(c)          # nhãn đầu dòng trước, rồi theo vị trí
            got[k] = (best[1], best[2])
            cur = best[2]
    return got


ABBR = re.compile(r'(?:\bTH[ \t]?\d|\bVd|\bVD|\bmp|\bđt|\bĐ|\bTh|\bGS|(?:^|\s)\(\d\))$')
CONNECT = r'(?:Suy ra|Do đó|Khi đó|Nên |Mà |Ta có|Ta được|Mặt khác|Vì |Do |Xét |Gọi |Vậy |Từ đó|Từ \$|Từ \(|Tương tự|Trong |Kẻ |Dựng |Hay |Lại có|Theo |Tam giác |Áp dụng |Đặt |Chọn )'


def sentences(s, a, b, mask):
    """Vị trí bắt đầu các câu trong s[a:b]."""
    cuts = [a]
    for m in re.compile(r'\n+|(?<=[.;?!])[ \t]+').finditer(s, a, b):
        p, q = m.start(), m.end()
        if mask[p] or q >= b:
            continue
        nl = '\n' in m.group()
        head, nxt = s[cuts[-1]:p].rstrip(), s[q]
        if nl:
            if head.endswith((':', ',', '=', '+', '(')) or (nxt.islower() and not head.endswith(('.', ';'))
                                                           and not re.match(r'[a-f]\)', s[q:q + 2])):
                continue
        else:
            if not (nxt.isupper() or nxt in '$\\-+•' or (nxt == '(' and s[q + 1:q + 2].isupper())):
                continue
            if ABBR.search(head) or re.search(r'(?:^|\s)[A-ZĐ]\.$', head):
                continue
        cuts.append(q)
    return cuts


def split_long(s, a, b, mask):
    if b - a <= 300:
        return [a]
    cuts = [a]
    for m in re.compile(r'(?<=[$\)\}\d.])[ \t]+(?=' + CONNECT + r')').finditer(s, a, b):
        q = m.end()
        if not mask[m.start()] and not mask[q] and q - cuts[-1] >= 60 and b - q >= 30:
            cuts.append(q)
    if b - a > LONG:       # vẫn dài: cắt trước dấu suy ra nằm ngoài công thức
        for m in re.compile(r'(?<=[$\)])[ \t]+(?=\$\\(?:Rightarrow|Leftrightarrow)\$|⇒|⇔)').finditer(s, a, b):
            q = m.end()
            if not mask[m.start()] and q - a >= 80 and all(abs(q - c) >= 120 for c in cuts) and b - q >= 60:
                cuts.append(q)
    return sorted(cuts)


def trim(s, a, b):
    while a < b and s[a].isspace():
        a += 1
    while b > a and s[b - 1].isspace():
        b -= 1
    return a, b


def meaningful(t):
    return bool(re.search(r'[\w$\\]', t))


def segment(s, a, b, mask):
    """Đoạn s[a:b] (một ý, không còn phần bỏ) -> danh sách bước (chuỗi con nguyên văn)."""
    starts = sentences(s, a, b, mask)
    spans = []
    for x, y in zip(starts, starts[1:] + [b]):
        for u, v in zip(*(lambda c: (c, c[1:] + [y]))(split_long(s, x, y, mask))):
            u, v = trim(s, u, v)
            if u < v:
                spans.append((u, v))
    spans = fold_fillers(s, spans)
    out = []
    carry = None
    for u, v in spans:
        if carry is not None:
            u, carry = carry, None
        t = s[u:v]
        short = len(t) < SHORT and not re.search(r'[=⇒⇔⊥∥<>]|\\(?:perp|parallel|Rightarrow|in|subset)', t) \
            and not CONCL.fullmatch(t) and not re.match(VERDICT, t)
        if t.endswith((':', ',')) or (short and not out):
            carry = u
        elif short and not CONCL.fullmatch(s[out[-1][0]:out[-1][1]]):
            out[-1] = (out[-1][0], v)
        else:
            out.append((u, v))
    if carry is not None:
        if out:
            out[-1] = (out[-1][0], spans[-1][1])
        else:
            out.append((carry, spans[-1][1]))
    return [s[u:v] for u, v in out if meaningful(s[u:v])]


FILLER = re.compile(r'(?:(?:Đúng|Sai|ĐÚNG|SAI)|Cách[ \t]+(?:\d|khác))[ \t]*[.:;,]?')   # “Chọn …” để build() chuyển sang result.text


def fold_fillers(s, spans):
    """“Đúng.”, “Cách 2.” đứng một mình không phải một bước: ghép vào bước sau (bước cuối: bước trước)."""
    out, carry = [], None
    for u, v in spans:
        u = u if carry is None else carry
        carry = None
        if FILLER.fullmatch(s[u:v]):
            carry = u
        else:
            out.append((u, v))
    if carry is not None:
        out = out[:-1] + [(out[-1][0], spans[-1][1])] if out else [(carry, spans[-1][1])]
    return out


def free_ranges(a, b, gone):
    cur = a
    for x, y, _ in gone:
        if y <= cur or x >= b:
            continue
        if x > cur:
            yield cur, x
        cur = max(cur, y)
    if cur < b:
        yield cur, b


class Skip(Exception):
    pass


def auto_parts(s, ids):
    """-> ({ý: [bước]}, ghi chú[]). Skip(lí do) nếu không chắc."""
    mask, gone, notes = math_mask(s), removed_spans(s), []
    if s.replace('\\$', '').count('$') % 2:
        raise Skip('lệch dấu $')
    if ids == ['']:
        return {'': [t for x, y in free_ranges(0, len(s), gone) for t in segment(s, x, y, mask)]}, notes
    lab = find_labels(s, ids, mask, gone)
    if not lab:
        raise Skip('không thấy nhãn ý')
    have = [k for k in ids if k in lab]
    pre = ''.join(s[x:y] for x, y in free_ranges(0, lab[have[0]][0], gone)).strip()
    bounds = {}
    for n, k in enumerate(have):
        end = lab[have[n + 1]][0] if n + 1 < len(have) else len(s)
        bounds[k] = [(lab[k][1], end)]
    idx = ids.index(have[0])
    if meaningful(pre):
        if idx == 0:
            bounds[have[0]].insert(0, (0, lab[have[0]][0]))
            notes.append('phần dẫn chung của nguồn nằm ở ý %s' % have[0])
        elif idx == 1 and len(pre) >= 40:
            bounds[ids[0]] = [(0, lab[have[0]][0])]
            notes.append('ý %s của nguồn không ghi nhãn' % ids[0])
        else:
            raise Skip('có chữ trước nhãn %s)' % have[0])
    idxs = [ids.index(k) for k in bounds]
    mid = [k for k in ids if k not in bounds and ids.index(k) < max(idxs) and ids.index(k) > min(idxs)]
    if mid:
        raise Skip('thiếu nhãn giữa: ' + ','.join(mid))
    out = {}
    for k in ids:
        out[k] = [t for a, b in bounds.get(k, []) for x, y in free_ranges(a, b, gone)
                  for t in segment(s, x, y, mask)]
    return out, notes


def seg_parts(s, ids, segs):
    """segs = [[ý, mấy chữ đầu của đoạn], …] theo thứ tự trong chuỗi nguồn; trong mỗi đoạn vẫn tách câu tự động."""
    mask, gone = math_mask(s), removed_spans(s)
    marks, cur = [], 0
    for k, head in segs:
        p = s.find(head, cur)
        if p < 0:
            raise Skip('không thấy đoạn đầu %r' % head)
        marks.append((p, k))
        cur = p + len(head)
    out = {k: [] for k in ids}
    for (p, k), (q, _) in zip(marks, marks[1:] + [(len(s), None)]):
        for x, y in free_ranges(p, q, gone):
            x, y = trim(s, x, y)
            t = re.sub(r'(?:^(?:%s|%s)[ \t]*)|(?:(?<=\s)(?:%s|%s)$)' % (LABEL, NUMLABEL, LABEL, NUMLABEL), '', s[x:y])
            t = re.sub(r'\s*(?:\+[ \t]*)?Đáp án a đúng\.\s*$', '', t)
            a = s.find(t, x)
            out[k] += segment(s, a, a + len(t), mask) if meaningful(t) else []
    return out


def cut_parts(s, ids, cuts):
    """Cắt theo mấy chữ đầu đặt tay (legacy-cuts.jsonl)."""
    mask, gone = math_mask(s), removed_spans(s)
    marks, cur = [], 0
    for k in ids:
        for head in cuts.get(k, []):
            p = s.find(head, cur)
            if p < 0:
                raise Skip('không thấy đoạn đầu %r' % head)
            marks.append((p, k))
            cur = p + len(head)
    out = {k: [] for k in ids}
    for (p, k), (q, _) in zip(marks, marks[1:] + [(len(s), None)]):
        for x, y in free_ranges(p, q, gone):
            x, y = trim(s, x, y)
            t = re.sub(r'(?:^%s[ \t]*)|(?:(?<=\s)%s)$' % (LABEL, LABEL), '', s[x:y]).strip()
            if meaningful(t):
                out[k].append(t)
    return out


# ---------- kết quả ----------
def answer_by_part(ans, ids):
    if isinstance(ans, dict):
        return {k: str(v) for k, v in ans.items()}
    if not ans:
        return {}
    if ids == ['']:
        return {'': ans.strip()}
    bits = re.split(r'(?:^|(?<=[;\n.]))[ \t]*([a-f])\)[ \t]*', ans)
    if len(bits) >= 3:
        return {k: v.strip().rstrip(';').strip() for k, v in zip(bits[1::2], bits[2::2]) if v.strip()}
    return {}


def concluding(t):
    return bool(re.match(r'(?:Vậy|Suy ra|Do đó|Kết luận|KL)\b', t))


def build(item, i, parts, notes, by_page, method_note, restate=()):
    """parts {ý: [bước]} -> (dòng | None, ý thiếu[])."""
    ids = list(parts)
    fmt = item['format']
    ans = item.get('answer')
    ds = cs.norm_ds(ans) if fmt == 'DS' else None
    per = answer_by_part(ans, ids) if fmt == 'TL' else {}
    text_of = {p.get('id'): p.get('text', '') for p in item.get('parts') or []}
    out, missing, values, flag, conf, warn = [], [], [], None, 0.9, []
    for n, k in enumerate(ids):
        steps = list(parts[k])
        if k:       # nhãn của chính ý đó còn dính đầu bước (nguồn ghi nhãn hai lần)
            steps = [re.sub(r'^(?:\(%s\)|%s\))[ \t]*' % (k, k), '', t) for t in steps]
        cut, where = None, None
        if steps and CONCL.fullmatch(steps[0]):
            cut, where = steps.pop(0), 'cut-head'
        elif steps and CONCL.fullmatch(steps[-1]):
            cut, where = steps.pop(), 'cut-tail'
        body = ''.join(steps)
        if k in restate:
            missing.append(k)
            values.append(None)
            res = {'origin': 'source', 'value': None, 'text': ''}
            if cut is not None:
                res.update(text=cut, text_src=where)
            out.append({'part': k, 'steps': [], 'chep_de': steps, 'result': res})
            continue
        bare = re.sub(r'(?:^\s*%s\s*[:.]?)' % VERDICT, '', body).strip(' .:;')
        if len(steps) == 0 or (len(steps) == 1 and (len(bare) < 4 or CONCL.fullmatch(steps[0]))):
            missing.append(k)
            values.append(None)
            out.append({'part': k, 'steps': [], 'result': {'origin': 'source', 'value': None, 'text': ''}})
            continue
        if fmt == 'TN':
            val = ans
            ch = item.get('choices')
            opt = ch.get(val) if isinstance(ch, dict) else \
                (ch[ord(val) - 65] if isinstance(ch, list) and len(ch) > ord(val) - 65 else None)
            if isinstance(opt, dict):
                opt = opt.get('text')
            text, src = (opt, 'answer') if opt else ('Chọn ' + val, 'answer')
        elif fmt == 'DS':
            j = 'abcdef'.index(k) if k else 0
            val = ds[j] if ds and j < len(ds) else None
            if val is None:
                flag, conf = 'de-mau-thuan', 0.7
                warn.append('ý %s: lời giải nguồn lệch mệnh đề trong kho, kho không chấm ý này' % k)
            text, src = {'Đ': 'Đúng', 'S': 'Sai'}.get(val, 'không chấm'), 'answer'
        elif fmt == 'TLN':
            val = str(ans).strip()
            val = val.rstrip(',')
            if ';' in val:
                flag, conf = 'nhieu-dap-an', 0.8
                warn.append('đề hỏi nhiều đáp số: ' + val)
                text, src, val = val, 'answer', None
            elif re.fullmatch(r'-?\d+\.\d+', val):
                val = val.replace('.', ',')
            if val is not None:
                text, src = val, 'answer'
        else:
            last = next((t for t in reversed(steps) if concluding(t)), steps[-1])
            val = per.get(k)
            src = 'answer'
            if not val:
                asked = text_of.get(k) or item.get('stem', '')
                if re.match(r'\s*(?:\$[^$]*\$\s*)?(?:Chứng minh|CMR|Chứng tỏ)', asked):
                    val = 'chứng minh'
                else:
                    val, src = last, 'step'
                    warn.append('đáp số lấy từ câu kết luận của nguồn (kho không có)')
            text = last if concluding(last) or val == 'chứng minh' else val
            src = 'step' if text in steps else src
        if cut is not None:
            text, src = cut, where
            m = CONCL.fullmatch(cut).group(1)
            if fmt == 'TN' and m in 'ABCD' and m != ans:
                flag, conf = 'nghi-dap-an-nguon-sai', 0.7
                warn.append('nguồn ghi chọn %s, khác đáp án trong kho' % m)
            if fmt == 'DS' and val and re.fullmatch('(?i)đúng|sai', m) and cs._ds_one(m) != val:
                flag, conf = 'nghi-dap-an-nguon-sai', 0.7
                warn.append('ý %s: nguồn ghi %s, khác đáp án trong kho' % (k, m))
        values.append(val)
        out.append({'part': k, 'steps': [{'sid': 's%d' % (x + 1), 'origin': 'source', 'text': t}
                                         for x, t in enumerate(steps)],
                    'result': {'origin': 'source', 'value': val, 'text': text, 'text_src': src}})
    if len(missing) == len(ids):
        return None, missing
    if not missing and None in values:
        final = None
    elif missing:
        flag, conf, final = 'nguon-giai-mot-phan', 0.8, None
    elif fmt == 'DS':
        final = ''.join(values)
    elif fmt == 'TL':
        final = ans if ans else values[0] if ids == [''] else '; '.join('%s) %s' % z for z in zip(ids, values))
    else:
        final = values[0]
    if any(len(st['text']) > LONG for p in out for st in p['steps']):
        conf = min(conf, 0.8)
        warn.append('có bước dài trên %d kí tự (nguồn không ngắt câu)' % LONG)
    by = {'file': item['file'], 'page': by_page}
    note = '; '.join(dict.fromkeys([method_note] + notes + warn))
    return {'id': i, 'origin': 'source', 'by': by, 'date': DATE, 'parts': out, 'final': final,
            'check': {'method': 'copy'}, 'confidence': conf, 'flag': flag, 'note': note}, missing


# câu trước dừng ở từ dẫn (chưa trọn câu): bước sau là phần còn lại của câu đó
LEAD = re.compile(r'(?:(?<![\wÀ-ỹ])(?:có|nên|là|được|đó|ra|khi|thì|ta|với|và|bằng|vì|hệ|trình|dạng|thiết|suy|Khi|Do)|CauChy-Schwarz)$')
FORWARD = re.compile(r'(?:Đặt|Gọi|Kẻ|Dựng|Đúng vì|Ta có|Khi đó|Xét)(?![\wÀ-ỹ])')
FINAL_WORD = re.compile(r'(?:Vậy|Kết luận|KL)(?![\wÀ-ỹ])')


def joined(a, b, src):
    """Hai bước liền nhau → một bước, vẫn là chuỗi con nguyên văn; None nếu giữa chúng có chữ khác."""
    if src is None:                     # bài chép từ PDF: không so với chuỗi cũ
        return a + '\n' + b
    m = re.search(re.escape(a) + r'\s*' + re.escape(b), src)
    return m.group() if m else None


REMARK = re.compile(r'(?:Làm tương tự|Tương tự|Trường hợp|Chú ý|Lưu ý|Nhận xét)(?![\wÀ-ỹ])')


def join_target(texts, n):
    """Bước n cần ghép → vị trí i (ghép i với i+1); None nếu giữ nguyên."""
    t, last = texts[n], len(texts) - 1
    if n < last and (LEAD.search(t.rstrip()) or texts[n + 1].startswith('′')):
        return n
    if len(t) >= SHORT or FINAL_WORD.match(t) or (n == last and concluding(t)):
        return None                     # câu kết luận ngắn giữ riêng để làm result.text
    forward = n == 0 or t.endswith((';', ',', ':')) or FORWARD.match(t)
    i = n if forward and n < last else n - 1
    return i if i >= 0 else None


def glue(steps, src):
    """Gộp bước vụn / bước ngắt giữa câu. Không đụng bước `ai`, không làm đổi sid của bước `ai`."""
    start = max((i + 1 for i, st in enumerate(steps) if st['origin'] == 'ai'), default=0)
    head, tail = steps[:start], [dict(st) for st in steps[start:]]
    n = 0
    while n < len(tail):
        i = join_target([st['text'] for st in tail], n)
        t = joined(tail[i]['text'], tail[i + 1]['text'], src) if i is not None else None
        if t is None:
            n += 1
            continue
        tail[i]['text'] = t
        del tail[i + 1]
        n = max(i - 1, 0)
    for k, st in enumerate(tail):
        st['sid'] = 's%d' % (start + k + 1)
    return head + tail


def set_result(p, ans_by_part):
    """Tự luận: result.text là KẾT LUẬN của ý, không phải bước giữa."""
    r, steps = p['result'], p['steps']
    if r.get('origin') != 'source' or r.get('text_src') not in ('step', 'answer') or not steps:
        return
    kho = ans_by_part.get(p['part'])
    proof = r.get('value') == 'chứng minh'
    last = steps[-1]
    pick = None
    if last['origin'] == 'source' and concluding(last['text']):
        pick = last['text']
    elif len(steps) > 1 and REMARK.match(last['text']):     # câu “Vậy …” đứng ngay trước một lời ghi thêm
        prev = steps[-2]
        if prev['origin'] == 'source' and FINAL_WORD.match(prev['text']):
            pick = prev['text']
    if pick is not None:
        r.update(text=pick, text_src='step')
    elif kho:
        r.update(value=kho, text=kho, text_src='answer')
    elif proof:
        r.update(text='chứng minh', text_src='answer')
    elif last['origin'] == 'source':
        r.update(value=last['text'], text=last['text'], text_src='step')


def finish(row, item, src, rac, extra):
    """Hậu xử lý một dòng cu- (chạy lại nhiều lần cho cùng kết quả)."""
    ids = [p['part'] for p in row['parts']]
    ans = item.get('answer')
    per = answer_by_part(ans, ids) if item['format'] == 'TL' else {}
    chep = src is None
    gone = {t for r in rac for t in r['texts']}
    for p in row['parts']:          # câu khai là rác rời khỏi bước, kể cả khi bộ cắt xếp nó sang ý khác
        hit = [st for st in p['steps'] if st['origin'] == 'source' and st['text'] in gone]
        if hit:
            p['steps'] = [st for st in p['steps'] if st not in hit]
            for n, st in enumerate(p['steps']):
                st['sid'] = 's%d' % (n + 1)
    for p in row['parts']:
        for r in rac:
            if r['part'] != p['part']:
                continue
            for t in r['texts']:
                if t in p.get('chep_de', []):
                    continue
                if not (src and t in src):
                    raise ValueError('legacy-rac: %s ý %r không thấy câu %r' % (row['id'], p['part'], t))
                p['chep_de'] = p.get('chep_de', []) + [t]
        p['steps'] = glue(p['steps'], None if chep else src)
        if not p['steps'] and p['result'].get('origin') == 'source':     # hết bước: ý thiếu
            p['result'] = {'origin': 'source', 'value': None, 'text': ''}
            row.update(flag='nguon-giai-mot-phan', final=None, confidence=min(row['confidence'], 0.8))
        elif item['format'] == 'TL':
            set_result(p, per)
    if item['format'] == 'TL' and not ans and row['final'] is not None:
        v = [p['result']['value'] for p in row['parts']]
        row['final'] = v[0] if ids == [''] else '; '.join('%s) %s' % z for z in zip(ids, v))
    for x in extra:
        if x.get('flag') and row['flag'] not in ('nguon-giai-mot-phan', x['flag']):
            row['flag'], row['confidence'] = x['flag'], min(row['confidence'], 0.7)
        if x['note'] not in row['note']:
            row['note'] += '; ' + x['note']
    return row


def finish_all(rows):
    """rows {lô: [dòng]} → áp finish cho mọi dòng."""
    items, _, fix, _ = load()
    chep = {r['id'] for r in jl(os.path.join(WL, 'legacy-chep.jsonl'))}
    rac, extra = C.defaultdict(list), C.defaultdict(list)
    for r in jl(os.path.join(WL, 'legacy-rac.jsonl')):
        rac[r['id']].append(r)
    for r in jl(os.path.join(WL, 'legacy-note.jsonl')):
        extra[r['id']].append(r)
    for v in rows.values():
        for r in v:
            i = r['id']
            finish(r, items[i], None if i in chep else effective(items, fix, i), rac[i], extra[i])


def set_order(row, order):
    if order:
        row['thu_tu_nguon'] = order    # nguồn trình bày các ý theo thứ tự này


def page_of(item, fix, i):
    for p in (fix.get(i, {}).get('page'), item.get('page')):
        if type(p) is int and p >= 1:
            return p
    return 1


def split_all():
    items, lot, fix, old = load()
    cuts = {r['id']: r for r in jl(os.path.join(WL, 'legacy-cuts.jsonl'))}
    chep = {r['id']: r for r in jl(os.path.join(WL, 'legacy-chep.jsonl'))}
    rows, ai, todo, how = C.defaultdict(list), [], [], {}
    restate = {r['id']: r['parts'] for r in jl(os.path.join(WL, 'legacy-restate.jsonl'))}
    rut = {r['id']: r['reason'] for r in jl(os.path.join(WL, 'legacy-rut.jsonl'))}
    for i in old:
        it, s = items[i], effective(items, fix, i)
        ids = [p['id'] for p in it.get('parts') or []] or ['']
        man = cuts.get(i, {})

        def to_ai(reason, miss=None, kind='toan-bai'):
            ai.append({'id': i, 'scope': kind, 'missing_parts': miss if miss is not None else ids, 'reason': reason})

        if i in rut:
            to_ai(rut[i])
            continue
        try:
            if i in chep:
                c = chep[i]
                row, miss = build(it, i, {k: c['parts'].get(k, []) for k in ids}, [], c['page'],
                                  c.get('note') or 'chép nguồn từ trang PDF gốc (chuỗi cũ là chữ thô / rút gọn)', restate.get(i, ()))
                how[i] = 'chep'
            elif man.get('ai'):
                to_ai(man['ai'])
                continue
            elif i not in cuts and garbled(s):
                to_ai('nguon-chu-tho-vo-cong-thuc: có lời giải ở nguồn nhưng chuỗi cũ vỡ công thức, cần chép lại từ PDF hoặc AI soạn')
                todo.append({'id': i, 'file': it['file'], 'page': page_of(it, fix, i), 'why': 'chuỗi cũ vỡ pdftotext'})
                continue
            elif i not in cuts and s.startswith('[Lời giải của nguồn, chữ') or (i not in cuts and s.startswith('[Lời giải của nguồn, chép rút gọn]')):
                raise Skip('chữ thô / rút gọn chưa chép lại')
            else:
                if 'segs' in man:
                    parts, notes, how[i] = seg_parts(s, ids, man['segs']), ['ranh giới ý đặt tay'], 'tay'
                elif 'cuts' in man:
                    parts, notes, how[i] = cut_parts(s, ids, man['cuts']), [], 'tay'
                else:
                    body = ''.join(s[x:y] for x, y in free_ranges(0, len(s), removed_spans(s))).strip()
                    body = CONCL.sub('', body).strip(' .;:\n')
                    if len(body) < 25 and not re.search(r'=|\\perp|\\parallel|⊥', body):
                        to_ai('nguon-chi-ghi-dap-an')
                        continue
                    parts, notes = auto_parts(s, ids)
                    how[i] = 'tu-dong'
                row, miss = build(it, i, parts, notes, page_of(it, fix, i), 'tách bước bằng split_legacy v1.01 từ chuỗi cũ',
                                  restate.get(i, ()))
                if row and 'segs' in man:
                    order = list(dict.fromkeys(k for k, _ in man['segs']))
                    if order != [k for k in ids if k in order]:
                        set_order(row, order + [k for k in ids if k not in order])
        except Skip as e:
            todo.append({'id': i, 'file': it['file'], 'page': page_of(it, fix, i), 'why': str(e)})
            to_ai('chua-tach-duoc: %s' % e)
            continue
        if row is None:
            to_ai('nguon-khong-co-lap-luan')
            continue
        rows[lot[i]].append(row)
        if miss:
            to_ai('nguon-giai-mot-phan', miss, 'thieu-y')
    return rows, ai, todo, how


def write(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        f.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in data)


# ---------- kiểm bất biến (độc lập với bộ cắt) ----------
def gap_ok(gap):
    for rx in list(REMOVE.values()) + list(GAP_ONLY.values()):
        gap = re.sub(rx, ' ', gap)
    return not gap.strip()


def verbatim_errors(row, s):
    pieces, err = [], []
    for t in (t for p in row['parts'] for t in p.get('chep_de', [])):     # như check_verbatim.py
        at = s.rfind(t)
        if at < 0:
            return ['chep_de không có nguyên văn: %r' % t[:60]]
        s = s[:at] + ' ' + s[at + len(t):]
    order = row.get('thu_tu_nguon')
    for p in sorted(row['parts'], key=lambda p: order.index(p['part'])) if order else row['parts']:
        r = p['result'] if p['result'].get('origin') == 'source' else {}
        if r.get('text_src') == 'cut-head':
            pieces.append(r['text'])
        pieces += [st['text'] for st in p['steps'] if st.get('origin') == 'source']
        if r.get('text_src') == 'cut-tail':
            pieces.append(r['text'])
    cur = 0
    for t in pieces:
        at = s.find(t, cur)
        if at < 0:
            return ['đoạn không có nguyên văn (hoặc sai thứ tự): %r' % t[:60]]
        if not gap_ok(s[cur:at]):
            err.append('bỏ chữ ngoài mẫu: %r' % s[cur:at][:80])
        cur = at + len(t)
    if not gap_ok(s[cur:]):
        err.append('bỏ chữ ngoài mẫu ở cuối: %r' % s[cur:][:80])
    return err


def cu_rows():
    for f in sorted(glob.glob(os.path.join(HERE, 'source', 'cu-*.jsonl'))):
        for r in jl(f):
            yield os.path.basename(f)[3:-6], r


def check():
    items, lot, fix, old = load()
    err, seen = [], set()
    chep = {r['id'] for r in jl(os.path.join(WL, 'legacy-chep.jsonl'))}
    for l, r in cu_rows():
        i = r['id']
        if i in seen or i not in old or lot.get(i) != l:
            err.append((i, 'trùng id / id đã có lời giải / sai lô'))
            continue
        seen.add(i)
        if r['origin'] != 'source' or any(st['origin'] not in ('source', 'ai') for p in r['parts'] for st in p['steps']):
            err.append((i, 'origin phải là source / ai'))
        if i not in chep:
            err += [(i, e) for e in verbatim_errors(r, effective(items, fix, i))]
    ai = jl(os.path.join(WL, 'legacy-ai.jsonl'))
    aid = [a['id'] for a in ai]
    err += [(i, 'trùng trong legacy-ai') for i, n in C.Counter(aid).items() if n > 1]
    for a in ai:
        if (a['scope'] == 'thieu-y') != (a['id'] in seen):
            err.append((a['id'], 'scope %s không khớp việc có / không có dòng cu-' % a['scope']))
    byai = {r['id'] for f in glob.glob(os.path.join(HERE, 'ai', 'cu-*.jsonl')) for r in jl(f)}
    err += [(i, 'bài cũ bị bỏ sót') for i in old if i not in seen and i not in aid and i not in byai]
    err += [(i, 'id lạ trong legacy-ai') for i in aid if i not in old]
    for i, e in err[:30]:
        print(i, e)
    print('split_legacy --check: bài cũ %d · dòng cu- %d · legacy-ai %d (toàn bài %d) · phủ %d/%d · lỗi %d'
          % (len(old), len(seen), len(ai), sum(a['scope'] == 'toan-bai' for a in ai),
             len((seen | set(aid) | byai) & set(old)), len(old), len(err)))
    return 1 if err else 0


def report():
    items, lot, fix, old = load()
    rows, ai, todo, how = split_all()
    disk = list(cu_rows())
    n = C.Counter(l for l, _ in disk)
    steps = [len(st['text']) for _, r in disk for p in r['parts'] for st in p['steps']]
    print('| Lô | dòng cu- | bước | AI toàn bài | AI thiếu ý |\n|---|---|---|---|---|')
    for l in sorted(set(lot[i] for i in old)):
        print('| %s | %d | %d | %d | %d |' % (l, n[l], sum(len(p['steps']) for x, r in disk if x == l for p in r['parts']),
              sum(lot[a['id']] == l and a['scope'] == 'toan-bai' for a in ai),
              sum(lot[a['id']] == l and a['scope'] == 'thieu-y' for a in ai)))
    h = C.Counter(how.get(r['id']) for _, r in disk)
    print('Bài cũ %d · dòng %d (tự động %d · ranh giới tay %d · chép nguồn %d) · bước %d (dài > %d: %d; ngắn < %d: %d)'
          % (len(old), len(disk), h['tu-dong'], h['tay'], h['chep'], len(steps), LONG, sum(x > LONG for x in steps),
             SHORT, sum(x < SHORT for x in steps)))
    print('Sang AI: toàn bài %d · thiếu ý %d' % (sum(a['scope'] == 'toan-bai' for a in ai), sum(a['scope'] == 'thieu-y' for a in ai)))
    for k, v in C.Counter(a['reason'].split(':')[0] for a in ai).most_common():
        print('  %s: %d' % (k, v))
    print('Cờ:', dict(C.Counter(r['flag'] for _, r in disk if r['flag'])), '· còn cần làm (legacy-todo):', len(todo))
    removed = C.Counter()
    for _, r in disk:
        s = effective(items, fix, r['id'])
        for x, y, name in removed_spans(s):
            removed[name] += 1
        removed['nhan-y'] += len(find_labels(s, [p['part'] for p in r['parts']], math_mask(s), removed_spans(s))) if r['parts'][0]['part'] else 0
        removed['ket-luan-chuyen-sang-result.text'] += sum(str(p['result'].get('text_src')).startswith('cut') for p in r['parts'])
    print('Phần bỏ khỏi bước (số lần):', dict(removed))


def selftest():
    s = 'Chọn B\n[hình vẽ trong nguồn]\nTa có $SA\\perp(ABCD)$. Suy ra $SA\\perp BD$ (1). Hình chóp S.ABCD có $x=1.5$. Vậy $d=2$.'
    p, _ = auto_parts(s, [''])
    assert p[''] == ['Chọn B', 'Ta có $SA\\perp(ABCD)$.', 'Suy ra $SA\\perp BD$ (1).', 'Hình chóp S.ABCD có $x=1.5$.', 'Vậy $d=2$.'], p
    item = {'format': 'TN', 'answer': 'B', 'file': 'f', 'stem': '', 'parts': []}
    row, miss = build(item, 'x', p, [], 1, 'n')
    assert not miss and row['parts'][0]['result']['text'] == 'Chọn B' and not verbatim_errors(row, s)
    row['parts'][0]['steps'][0]['text'] = 'Ta có $SA\\perp(ABC)$.'
    assert verbatim_errors(row, s)
    row, _ = build(item, 'x', p, [], 1, 'n')
    del row['parts'][0]['steps'][1]
    assert verbatim_errors(row, s)
    s = 'a) Vì $AB\\perp CD$ nên theo câu a) ta có $x=1$.\nb) Đúng.\nc) Ta có $y=2$ và $z=3$.'
    p, _ = auto_parts(s, ['a', 'b', 'c'])
    assert p['b'] == ['Đúng.'] and len(p['a']) == 1 and p['c'] == ['Ta có $y=2$ và $z=3$.'], p
    row, miss = build({'format': 'DS', 'answer': 'a) Đúng, b) Đúng, c) Sai', 'file': 'f', 'parts': []}, 'x', p, [], 1, 'n')
    assert miss == ['b'] and row['flag'] == 'nguon-giai-mot-phan' and row['final'] is None and not verbatim_errors(row, s)
    assert garbled('a\n' * 20) and not garbled('Ta có $x=1$.')
    assert cut_parts('Ta có x. Lại có y', [''], {'': ['Ta có', 'Lại']}) == {'': ['Ta có x.', 'Lại có y']}
    # dòng trộn: bước ai chèn giữa bước source vẫn qua kiểm; sửa bước source thì vẫn bị bắt
    s = 'Ta có $x=1$. Vậy $y=2$.'
    row, _ = build(item, 'x', auto_parts(s, [''])[0], [], 1, 'n')
    row['parts'][0]['steps'].insert(1, {'sid': 's2', 'origin': 'ai', 'text': 'Vì $y=2x$.'})
    assert not verbatim_errors(row, s) and has_ai(row)
    plain, _ = build(item, 'x', auto_parts(s, [''])[0], [], 1, 'n')
    assert not has_ai(plain) and merge([plain], [row])[0] == [row] and merge([], [row])[0] == [row]
    assert merge([plain], [plain])[0] == [plain]
    row['parts'][0]['steps'][0]['text'] = 'Ta có $x=3$.'
    assert verbatim_errors(row, s)
    s = 'a) Ta có $x=1$ nên đúng.\nb) Đúng: $AB$.'
    row, miss = build({'format': 'DS', 'answer': 'a) Đúng, b) Đúng', 'file': 'f', 'parts': []}, 'x',
                      auto_parts(s, ['a', 'b'])[0], [], 1, 'n', ['b'])
    assert miss == ['b'] and row['parts'][1]['steps'] == [] and not verbatim_errors(row, s)
    assert [st['text'] for st in glue([{'origin': 'source', 'text': t} for t in ('Đặt $x=1$;', 'Trong tam giác có', '$AB=x$ nên tính được.', 'Vậy $x=1$.')],
                                      'Đặt $x=1$; Trong tam giác có $AB=x$ nên tính được. Vậy $x=1$.')] \
        == ['Đặt $x=1$; Trong tam giác có $AB=x$ nên tính được.', 'Vậy $x=1$.']
    keep = [{'sid': 's1', 'origin': 'source', 'text': 'Ta có'}, {'sid': 's2', 'origin': 'ai', 'text': 'x'}]
    assert glue(keep, 'Ta có x') == keep
    p = {'part': '', 'steps': [{'origin': 'source', 'text': 'Suy ra $a=1$.'}, {'origin': 'source', 'text': 'Ta xét tiếp tam giác.'}],
         'result': {'origin': 'source', 'value': 'Suy ra $a=1$.', 'text': 'Suy ra $a=1$.', 'text_src': 'step'}}
    set_result(p, {'': '$a=1$'})
    assert p['result']['text'] == '$a=1$' and p['result']['text_src'] == 'answer'
    row = {'id': 'x', 'parts': [{'part': '', 'steps': [{'sid': 's1', 'origin': 'source', 'text': 'Câu 1.'}, {'sid': 's2', 'origin': 'source', 'text': 'Ta có $x=1$ nên chọn B.'}],
                                 'result': {'origin': 'source', 'value': 'B', 'text': 'b', 'text_src': 'answer'}}], 'final': 'B', 'flag': None, 'confidence': 0.9, 'note': 'n'}
    s = 'Câu 1.\nTa có $x=1$ nên chọn B.'
    for _ in range(2):
        finish(row, item, s, [{'part': '', 'texts': ['Câu 1.']}], [{'note': 'nghi', 'flag': 'nghi-dap-an-nguon-sai'}])
    assert row['parts'][0]['chep_de'] == ['Câu 1.'] and row['note'] == 'n; nghi' and row['confidence'] == 0.7 and not verbatim_errors(row, s)
    print('selftest: đạt')


def main(a):
    if a[:1] == ['--selftest']:
        return selftest()
    if a[:1] == ['--check']:
        return check()
    if a[:1] == ['--report']:
        return report()
    bad = [x for n, x in enumerate(a) if x not in ('--write', '--lot') and (n == 0 or a[n - 1] != '--lot')]
    if bad:
        print('cờ không hiểu:', ' '.join(bad))
        return 2
    lot = a[a.index('--lot') + 1] if '--lot' in a else None
    rows, ai, todo, how = split_all()
    disk = C.defaultdict(list)
    for l, r in cu_rows():
        disk[l].append(r)
    kept = []
    for l in sorted(set(rows) | set(disk)):
        out, ids = merge(rows.get(l, []), disk.get(l, []))
        kept += ids
        rows[l] = out
    finish_all(rows)
    byai = {r['id'] for f in glob.glob(os.path.join(HERE, 'ai', 'cu-*.jsonl')) for r in jl(f)}
    rowids = {r['id'] for v in rows.values() for r in v}
    ai = [x for x in ai if x['id'] in rowids or x['id'] not in byai]      # AI đã soạn toàn bài thì hết chờ
    for r in (r for v in rows.values() for r in v if r['id'] in kept):     # danh sách chờ AI theo dòng thật
        ai = [x for x in ai if x['id'] != r['id']]
        miss = [p['part'] for p in r['parts'] if not p['steps']]
        if miss:
            ai.append({'id': r['id'], 'scope': 'thieu-y', 'missing_parts': miss, 'reason': 'nguon-giai-mot-phan'})
    if '--write' in a:
        for l, v in rows.items():
            if not lot or l == lot:
                write(os.path.join(HERE, 'source', 'cu-%s.jsonl' % l), v)
        write(os.path.join(WL, 'legacy-ai.jsonl'), ai)
        write(os.path.join(WL, 'legacy-todo.jsonl'), todo)
    h = C.Counter(how.get(r['id']) for v in rows.values() for r in v)
    print('%s: dòng %d %s · legacy-ai %d · todo %d · giữ nguyên vì có phần ai: %d %s'
          % ('ĐÃ GHI' if '--write' in a else 'CHẠY THỬ, không ghi (thêm --write)', sum(map(len, rows.values())), dict(h),
             len(ai), len(todo), len(kept), ' '.join(kept)))


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
