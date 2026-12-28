#!/usr/bin/env python3
"""tag_grade.py v1.02 · 2026-12-29 · (BA) Celine; v1.01 (BA) Kane: vá QC M1, PO-113.2; v1.02 (BA) Kane: overrides (PO-114 mục 6)
items + nhãn final (hoặc tags) + GRADE-MAP.json → materials/input/grade/GRADE.jsonl.
Vectơ chỉ dùng để xác định điểm trong câu hỏi độ dài / diện tích / thể tích → vẫn lớp 11.
Theo PO-110: lớp của bài = hợp lớp của mọi câu hỏi (chỉ nội dung đang hỏi); gradesLegacy = chỉ có lớp 12 nhờ chương trình cũ.
Bài chưa có nhãn dạng: grades rỗng (không đoán), check_grade báo lỗi. sure=false nếu có bất kỳ luật chưa chắc nào.
v1.01: khối tròn nhận cả chữ hoa và "quả cầu"; câu không phải số đo nhưng dùng diện tích xung quanh / toàn phần của khối tròn → lớp 12;
cắt khối cầu (chỏm cầu) không mang "chương trình cũ" (PO-113.2); đề có khối tròn mà chỉ ra [11] → sure=false để đọc tay.
Mã nhãn lạ (không có trong GRADE-MAP) → dừng, exit 1.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from coverage_dang import load, BASE

MAP = json.load(open(os.path.join(HERE, '..', 'GRADE-MAP.json'), encoding='utf-8'))
TOA_DO = re.compile(r'[Oo]xyz|toạ độ|tọa độ|hệ trục|vectơ|vecto|véctơ|véc[- ]tơ|vec-tơ|\\vec|overrightarrow|phương trình|\(\s*-?[\d\\{][^()]*;[^()]*\)', re.I)
VECTO = re.compile(r'[Oo]xyz|vectơ|vecto|véctơ|véc[- ]tơ|vec-tơ|\\vec\b|\\vec\{|overrightarrow')
KHONG_GIAN = re.compile(r'không gian|Oxyz|\([^();]*;[^();]*;[^();]*\)|chóp|hình hộp|lăng trụ|lập phương|tứ diện|vuông góc với mặt phẳng|lực thứ ba vuông góc|[Bb]a (sợi|chân|lực|cạnh|dây)|đôi một|\\vec\s*\{?k\b')
HINH_KHOI = re.compile(r'chóp|hình hộp|lăng trụ|lập phương|tứ diện|phòng|bức tường|mái|hình hộp|bể')
TRON = re.compile(r'(hình|khối|mặt)\s+(nón|trụ|cầu)(?!\s+trượt)|quả\s+cầu|hình nêm', re.I)
BE_MAT = re.compile(r'diện tích (xung quanh|toàn phần)', re.I)
CHOM_CAU = re.compile(r'chỏm\s+cầu|cắt\s+(bỏ\s+)?(một\s+phần\s+)?khối\s+cầu', re.I)
NGOAI_NOI = re.compile(r'(ngoại|nội)\s+tiếp', re.I)


def text(it):
    return ' '.join([it.get('stem') or ''] + [p.get('text') or '' for p in it.get('parts') or []] + [str(c) for c in it.get('choices') or []])


def classify(it, tag):
    o = MAP.get('overrides', {}).get(it.get('id'))
    if o:  # PO chốt tay cho đúng bài này, thắng mọi luật
        return list(o['grades']), o['basis'], False, o['legacy']
    R = MAP['rules']
    s = text(it)
    grades, basis, sure, modern12 = set(), [], True, False

    def add(label, rule, legacy=False):
        nonlocal sure, modern12
        modern12 = modern12 or (12 in rule['grades'] and not legacy)
        grades.update(rule['grades'])
        sure = sure and rule['sure']
        b = f"{label}→{','.join(map(str, rule['grades']))}"
        if b not in basis:
            basis.append(b)

    if not tag:
        add('CHUA-CO-NHAN', R['CHUA-CO-NHAN'])
        return [], '; '.join(basis), False, False

    oxyz = tag.get('M') == 'M.OXYZ'
    tron = not oxyz and (tag.get('M') == 'M.TRON-XOAY' or tag.get('H') in ('H.NON', 'H.TRU', 'H.CAU'))
    stem = it.get('stem') or ''
    ytext = {p.get('id'): p.get('text') or '' for p in it.get('parts') or []}
    for p in tag['parts']:
        code = p.get('O') if oxyz else p.get('C')
        table = MAP['O' if oxyz else 'C']
        here = stem + ' ' + ytext.get(p.get('id'), '') if ytext else s
        if code is None:
            if oxyz and TOA_DO.search(s):
                add('OXYZ-Y-CHUA-NHAN', R['OXYZ-Y-CHUA-NHAN'])
                continue
            if oxyz:
                sys.exit(f"{it['id']}: câu hỏi thiếu mã O")
            if any(q.get('C') for q in tag['parts']):
                continue  # ý khác của bài đã có mã: lớp tính từ các ý đó
            if tron or TRON.search(s):
                add('TRON-XOAY(không mã)', R['TRON-XOAY'], legacy=True)
            else:
                add('KHONG-MA-CAU', R['KHONG-MA-CAU'])
            continue
        if code not in table:
            sys.exit(f"{it['id']}: mã {code} chưa có trong GRADE-MAP.json")
        measure = code.startswith(('C.TT', 'C.DT', 'C.DAI'))
        if code == 'C.DAI' and not KHONG_GIAN.search(s) and any(str(q.get('C')).endswith('VEC.LUC') for q in tag['parts']):
            continue  # độ dài phụ trong bài lực phẳng: kiến thức dùng kèm, không tính lớp
        if code.endswith('VEC.LUC') and not KHONG_GIAN.search(s):
            add('VEC-PHANG(' + code + ')', R['VEC-PHANG'])
        elif oxyz and not TOA_DO.search(s) and code.startswith('O.MC') and TRON.search(here):
            add('TRON-XOAY(' + code + ')', R['TRON-XOAY'], legacy=True)
        elif oxyz and not TOA_DO.search(s) and not code.endswith('VEC.LUC'):
            k = 'OXYZ-KHONG-TOA-DO' if HINH_KHOI.search(s) else 'OXYZ-KHONG-HINH-KHOI'
            add(k + '(' + code + ')', R[k])
        elif not oxyz and not measure and not code.startswith('C.VEC') and VECTO.search(ytext.get(p.get('id')) or (s if not ytext else '')):
            add('CO-VECTO-TOA-DO(' + code + ')', R['CO-VECTO-TOA-DO'])
        elif not oxyz and not code.startswith('C.MC') and ((measure and (tron or TRON.search(here))) or (tron and BE_MAT.search(here))):
            add('TRON-XOAY(' + code + ')', R['TRON-XOAY'], legacy=True)
        else:
            add(code, table[code], legacy=code.startswith('C.MC'))
    only12_old = sorted(grades) == [12] and not modern12
    codes = [str(p.get('C')) for p in tag['parts']]
    cat_cau = CHOM_CAU.search(s) or ('C.TT.CAT' in codes and re.search(r'(khối|mặt|quả)\s+cầu', s, re.I) and not NGOAI_NOI.search(s))
    if cat_cau and not any(c.startswith('C.MC') for c in codes):
        only12_old = False
    if sorted(grades) == [11] and TRON.search(s):
        sure = False
    return sorted(grades), '; '.join(basis), sure, only12_old


def main():
    items, tags = load()
    out = os.path.join(BASE, 'grade', 'GRADE.jsonl')
    rows = []
    for i, it in items.items():
        g, b, s, old = classify(it, tags.get(i))
        rows.append(json.dumps({'id': i, 'grades': g, 'basis': b, 'sure': s, 'gradesLegacy': old}, ensure_ascii=False))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
    print(f'ghi {len(rows)} dòng → {os.path.relpath(out)}')


if __name__ == '__main__':
    main()
