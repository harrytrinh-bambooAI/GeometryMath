#!/usr/bin/env python3
"""check_pages.py · Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

Rà `by.page` (trang PDF bắt đầu lời giải, đếm từ 1) của source/official.jsonl và source/thithu.jsonl.
Chấm mỗi trang theo tỉ lệ "mảnh chữ thường" (cặp từ tiếng Việt, số) của lời giải xuất hiện trong lớp chữ,
mảnh hiếm trong tệp nặng hơn. Thêm phép thứ hai: cắt tài liệu theo "Câu N", tìm đoạn khớp đề (items/) và lời giải, lấy trang có "Lời giải/Chọn"
đầu tiên; khác by.page cũng là nghi (bắt ca đề cuối trang, lời giải sang trang sau).
Chỉ là bộ lọc nghi: bài nghi phải xem ảnh trang rồi mới sửa.

  python3 check_pages.py [--raw THƯ_MỤC] [--all]   # in bài nghi: id · by.page · đề xuất · điểm; luôn exit 0
  python3 check_pages.py --selftest
"""
import argparse, json, math, os, re, subprocess, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
LOW = 0.5        # điểm của by.page dưới mức này là nghi
MARGIN = 0.05    # trang khác hơn by.page quá mức này là nghi
MIN_TEXT = 40    # trang ít ký tự hơn: coi như ảnh quét


def default_raw():
    """input-raw không nằm trong git: ở worktree thì tìm ở repo chính."""
    local = os.path.join(HERE, '..', '..', 'input-raw')
    if os.path.isdir(local):
        return local
    return os.path.join(HERE.split('/.claude/worktrees/')[0], 'artifacts', 'GEO', 'materials', 'input-raw')


def words(s):
    return re.findall(r'[^\W\d_]+|\d+(?:[.,]\d+)?', unicodedata.normalize('NFC', s).lower())


def page_tokens(s):
    w = words(s)
    return set(t for t in w if t[0].isdigit()) | set(zip(w, w[1:]))


def solution_tokens(rec):
    out = set()
    for part in rec['parts']:
        for st in part['steps']:
            text = st['text']
            out |= set(t for t in words(re.sub(r'\\[a-zA-Z]+', ' ', text)) if t[0].isdigit())
            for prose in re.split(r'\$[^$]*\$', text):
                for seg in re.split(r'[.,;:()]', prose):
                    w = words(seg)
                    out |= set(p for p in zip(w, w[1:]) if not (p[0][0].isdigit() or p[1][0].isdigit()))
    return out


def score(tokens, pages):
    """pages: list set; -> list điểm 0..1 theo trang."""
    n = len(pages)
    weight = {t: math.log(1 + n / (1 + sum(t in p for p in pages))) for t in tokens}
    total = sum(weight.values()) or 1
    return [sum(v for t, v in weight.items() if t in p) / total for p in pages]


def judge(by_page, scores, scanned):
    """-> (nghi?, trang đề xuất, điểm by.page, điểm đề xuất)"""
    best = max(range(len(scores)), key=scores.__getitem__)
    mine = scores[by_page - 1] if 0 < by_page <= len(scores) else 0.0
    if 0 < by_page <= len(scores) and scanned[by_page - 1]:
        return True, best + 1, mine, scores[best]
    return mine < LOW or scores[best] - mine > MARGIN, best + 1, mine, scores[best]


QUESTION = re.compile(r'^[ \t]*(?:»[ \t]*)?Câu[ \t]*\d+', re.M)
MARKER = re.compile(r'Lời giải|Hướng dẫn giải|Chọn (?:đáp án )?[A-D]\b|Đáp án:|Đáp số|^[ \t]*[a-d]\)[ \t]*(?:Đúng|Sai)\b', re.M)


def segments(raw):
    """Cắt cả tài liệu theo "Câu N" -> [(chữ đoạn, trang đầu đoạn, trang có dấu lời giải | None)]."""
    doc = '\f'.join(raw)
    cuts = [m.start() for m in QUESTION.finditer(doc)] + [len(doc)]
    out = []
    for a, b in zip(cuts, cuts[1:]):
        m = MARKER.search(doc, a, b)
        out.append((doc[a:b], doc.count('\f', 0, a) + 1, doc.count('\f', 0, m.start()) + 1 if m else None))
    return out


def marker_page(rec, question, segs, seg_tokens):
    """Trang mở lời giải của đoạn "Câu N" khớp bài nhất (hoà thì lấy đoạn gần by.page); None nếu không chắc."""
    tokens = solution_tokens(rec) | page_tokens(question)
    if not segs or not tokens:
        return None
    sc = score(tokens, seg_tokens)
    top = max(sc)
    near = [i for i, v in enumerate(sc) if v >= top - 0.03 and segs[i][2]]
    if top < 0.35 or not near:
        return None
    return segs[min(near, key=lambda i: abs(segs[i][2] - rec['by']['page']))][2]


def questions(lot):
    """id -> chữ đề (stem, ý, phương án) lấy từ items/."""
    out = {}
    path = os.path.join(HERE, '..', 'items', lot + '.jsonl')
    for line in open(path, encoding='utf-8'):
        d = json.loads(line)
        text = ' '.join([d['stem']] + [p['text'] for p in d.get('parts') or []] + list(d.get('choices') or []))
        out[d['id']] = re.sub(r'\\[a-zA-Z]+', ' ', text)
    return out


def read_pdf(path):
    r = subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True, check=True)
    return r.stdout.split('\f')[:-1]


def selftest():
    rec = {'parts': [{'steps': [{'text': 'Ta có bán kính của mặt cầu là $R=\\sqrt{17}$.'}]}]}
    pages = [page_tokens(s) for s in ('Câu 1. Cho mặt cầu. Tính bán kính.', 'Lời giải. Ta có bán kính của mặt cầu là R = 17', '')]
    sc = score(solution_tokens(rec), pages)
    assert judge(2, sc, [False, False, True])[:2] == (False, 2), sc
    assert judge(1, sc, [False, False, True])[:2] == (True, 2), sc
    assert judge(3, sc, [False, False, True])[0]
    assert judge(9, sc, [False, False, True])[0]
    raw = ['Câu 1. Tính bán kính mặt cầu x = 17.\n', 'Lời giải\nTa có bán kính của mặt cầu là R = 17\nCâu 2. Khác.\n']
    segs = segments(raw)
    rec['by'] = {'page': 1}
    assert marker_page(rec, 'Tính bán kính mặt cầu', segs, [page_tokens(t) for t, _, _ in segs]) == 2, segs
    print('selftest OK')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--raw', default=default_raw())
    ap.add_argument('--all', action='store_true', help='in cả bài không nghi')
    ap.add_argument('--selftest', action='store_true')
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    cache = {}
    for lot in ('official', 'thithu'):
        total = sus = 0
        asked = questions(lot)
        for line in open(os.path.join(HERE, 'source', lot + '.jsonl'), encoding='utf-8'):
            rec = json.loads(line)
            f = rec['by']['file']
            if f not in cache:
                raw = read_pdf(os.path.join(a.raw, f))
                segs = segments(raw)
                cache[f] = ([page_tokens(s) for s in raw], [len(s.strip()) < MIN_TEXT for s in raw],
                            segs, [page_tokens(t) for t, _, _ in segs])
            pages, scanned, segs, seg_tokens = cache[f]
            start = marker_page(rec, asked.get(rec['id'], ''), segs, seg_tokens)
            bad, best, mine, top = judge(rec['by']['page'], score(solution_tokens(rec), pages), scanned)
            moved = start is not None and start != rec['by']['page']
            bad = bad or moved
            total += 1
            sus += bad
            if bad or a.all:
                print('%s · by.page %d · đề xuất %d · điểm %.2f/%.2f%s%s%s' % (
                    rec['id'], rec['by']['page'], best, mine, top,
                    ' · trang quét' if 0 < rec['by']['page'] <= len(pages) and scanned[rec['by']['page'] - 1] else '',
                    ' · dấu lời giải ở trang %d' % start if moved else '',
                    ' · NGHI' if bad else ''))
        print('# %s: %d bài, nghi %d' % (lot, total, sus))


if __name__ == '__main__':
    main()
