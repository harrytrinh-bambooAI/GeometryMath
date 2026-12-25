#!/usr/bin/env python3
"""Đếm tín hiệu chữ (CATEGORY-TREE §12.2) trên kho thật -> trường `signals` trong taxonomy.json.
Phiên bản: v1.00 · 2026-12-25 · (BA) Kane
Chạy: python3 build_signals.py   (sau tag_input.py). Tín hiệu KHÔNG phải node.
Đếm: mỗi mục khớp mẫu tín hiệu, lấy nhãn của tầng đích; bỏ nhãn default / unsure / do tín hiệu gắn (tránh tự xác nhận).
Lịch sử: v1.00 · 2026-12-25 · bản đầu · Kane
"""
import json, re, collections
from pathlib import Path
import tag_input as T

# (id, mẫu regex trên chữ đã chuẩn hoá, tầng bị tác động)
SIGNALS = [
    ('TEN-S.ABCD', r"\bs\.abcd\b", 'H'), ('TEN-S.ABC', r"\bs\.abc\b(?!d)", 'H'),
    ('TEN-LT3', r"\babc\.a'b'c'", 'H'), ('TEN-LT4', r"\babcd\.a'b'c'd'", 'H'), ('TEN-ABCD-TUDIEN', r"tứ diện (đều )?[a-z]{4}\b", 'D'),
    ('TAM-O', r"tâm o\b|\bo là tâm|o ?= ?ac ?∩ ?bd", 'D'), ('CANH-A', r"cạnh (bằng )?a\b", 'D'), ('GOC-BAD', r"góc (bad|abc) ?= ?\d+°", 'D'),
    ('AB=BC', r"\bab ?= ?(bc|ac)\b", 'D'), ('AD=2A', r"\bad ?= ?2", 'D'),
    ('SA=SB=SC', r"sa ?= ?sb ?= ?sc", 'Q'), ('TAM-GIAC-SAB', r"tam giác sab\b", 'Q'), ('SA=', r"\bsa ?= ?\d*a", 'Q'),
    ('SO-DOAN', r"\bso ?= ?\d*a|\bso ?⊥|\bsh ?⊥", 'Q'), ('HINH-CHIEU', r"hình chiếu", 'Q'), ('GOC-KG', r"(tạo với|hợp với)[^.]{0,40}góc", 'Q'),
    ('NOI', r"\bnối\b", 'C'), ('DOAN-MN', r"đoạn (thẳng )?mn\b", 'C'), ('HAI-TRUNG-DIEM', r"lần lượt là (các )?trung điểm", 'C'),
    ('TRUNG-DIEM', r"trung điểm", 'C'), ('TRONG-TAM', r"trọng tâm", 'C'), ('KE', r"\bkẻ\b|\bdựng\b", 'C'), ('CHIEU-LEN', r"hình chiếu", 'C'),
    ('THUOC-CANH', r"(thuộc|trên) (các )?(cạnh|đoạn)", 'C'), ('MAT-PHANG-QUA', r"mặt phẳng[^.]{0,30}(đi )?qua", 'C'),
    ('GOI-GIAO', r"gọi [a-z] là giao điểm", 'C'), ('LUC-VEC', r"vectơ", 'C'),
]

def main():
    cnt = {s[0]: collections.Counter() for s in SIGNALS}
    items = {i['id']: i for _, L in T.load() for i in L}
    for f in sorted(T.TAGS.glob('*.jsonl')):
        for line in f.read_text().splitlines():
            t = json.loads(line)
            it = items.get(t['id'])
            if not it or t['M'] == 'M.OXYZ':
                continue
            text = T.norm(' '.join([it.get('stem') or ''] + [p['text'] for p in it.get('parts') or []]))
            for sid, pat, layer in SIGNALS:
                if not re.search(pat.replace('[^.]', T.DOT % ''), text):
                    continue
                if layer == 'C':
                    cnt[sid].update({p['C'] for p in t['parts'] if p['C'] and not p.get('by')})
                elif t[layer] and layer not in t['default'] and layer not in t['unsure'] and layer not in t.get('by', {}):
                    cnt[sid][t[layer]] += 1
    out = []
    for sid, pat, layer in SIGNALS:
        total = sum(cnt[sid].values())
        if total:
            out.append({'id': sid, 'pattern': pat, 'layer': layer, 'support': total,
                        'nodes': [[c, n, round(n / total, 3)] for c, n in cnt[sid].most_common(5)]})
    path = T.HERE.parent / 'taxonomy.json'
    tax = json.loads(path.read_text())
    tax['signals'] = out
    if tax['version'] != 'v1.05':
        tax['version'] = 'v1.05'
        tax['history'].append(['v1.05', '2026-12-25', 'K-GEOCAT7: thêm / sửa mẫu regex (K, C, A, O, X, E, H, Q); thêm trường signals (đếm trên kho thật); không đổi mã node', '(BA) Kane'])
    path.write_text(json.dumps(tax, ensure_ascii=False, indent=1) + '\n')
    for s in sorted(out, key=lambda s: -(s['nodes'][0][2] * (s['support'] >= 20))):
        print(f"{s['id']:18}{s['layer']:3}n={s['support']:<5}" + ' · '.join(f'{c} {n} ({r:.0%})' for c, n, r in s['nodes'][:3]))
    print(len(out), 'tín hiệu')

if __name__ == '__main__':
    main()
