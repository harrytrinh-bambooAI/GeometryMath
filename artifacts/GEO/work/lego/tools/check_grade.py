#!/usr/bin/env python3
"""check_grade.py v1.01 · 2026-12-29 · (BA) Celine; v1.01 (BA) Kane: thêm ca QC M1, PO-113.2
Thoát 0 khi: mọi id trong items có đúng một dòng GRADE, không id thừa, grades khác rỗng và ⊂ {10,11,12}.
--selftest: tự kiểm bộ kiểm và vài ca phân lớp.
"""
import collections, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from coverage_dang import load, BASE


def check(ids, rows):
    err = []
    n = collections.Counter(r.get('id') for r in rows)
    err += [f'thiếu {i}' for i in sorted(set(ids) - set(n))]
    err += [f'thừa {i}' for i in sorted(set(n) - set(ids), key=str)]
    err += [f'trùng {i} × {c}' for i, c in n.items() if c > 1]
    for r in rows:
        g = r.get('grades')
        if not isinstance(g, list) or not g or not set(g) <= {10, 11, 12} or g != sorted(set(g)):
            err.append(f"grades sai {r.get('id')}: {g}")
        if not isinstance(r.get('sure'), bool) or not isinstance(r.get('gradesLegacy'), bool) or not r.get('basis'):
            err.append(f"thiếu basis/sure/gradesLegacy {r.get('id')}")
    return err


def selftest():
    from tag_grade import classify
    ok = {'id': 'a', 'grades': [11], 'basis': 'x', 'sure': True, 'gradesLegacy': False}
    assert check(['a'], [ok]) == []
    assert check(['a', 'b'], [ok])                      # thiếu
    assert check([], [ok])                              # thừa
    assert check(['a'], [ok, ok])                       # trùng
    assert check(['a'], [dict(ok, grades=[])])
    assert check(['a'], [dict(ok, grades=[9])])

    def g(stem, M, H, code):
        key = 'O' if M == 'M.OXYZ' else 'C'
        r = classify({'id': 't', 'stem': stem}, {'M': M, 'H': H, 'parts': [{key: code}]})
        return r[0], r[2], r[3]
    assert g('Cho hình chóp S.ABC. Tính thể tích.', 'M.KHOI', 'H.CHOP.TG', 'C.TT.KHOI') == ([11], True, False)
    assert g('Trong không gian Oxyz, mặt cầu (S)', 'M.OXYZ', None, 'O.MC.PT') == ([12], True, False)
    assert g('Cho hình nón. Tính thể tích khối nón.', 'M.TRON-XOAY', 'H.NON', 'C.TT.KHOI') == ([12], False, True)
    assert g('Cho hình chóp. Tính bán kính mặt cầu ngoại tiếp.', 'M.KHOI', 'H.CHOP.TG', 'C.MC.NGOAI') == ([12], False, True)
    assert g('Cho hình trụ. Tính góc giữa AB và đáy.', 'M.TRON-XOAY', 'H.TRU', 'C.GOC.DT-MP') == ([11], False, False)
    assert g('Hình nón ngoại tiếp tứ diện đều, có diện tích xung quanh là', 'M.KHOI', 'H.TUDIEN', 'C.DT.XQ-TP') == ([12], False, True)
    assert g('Cho hình nón. Tỉ số diện tích xung quanh và đáy là 2. Góc SAO?', 'M.TRON-XOAY', 'H.NON', 'C.GOC.DT-DT') == ([12], False, True)
    assert g('Hộp lập phương chứa các quả cầu. Thể tích keo?', 'M.KHOI', 'H.HOP.LP', 'C.TT.KHOI') == ([12], False, True)
    assert g('Khoét bỏ vật thể nhận được bằng cách cắt khối cầu. Thể tích?', 'M.KHOI', 'H.GHEP', 'C.TT.KHOI') == ([12], False, False)
    assert g('Khối cầu bị cắt bởi mặt phẳng. Thể tích phần còn lại?', 'M.TRON-XOAY', 'H.CAU', 'C.TT.CAT') == ([12], False, False)
    assert g('Cho hình lăng trụ. Tính chiều cao.', 'M.KHOI', 'H.LT.TG', 'C.DAI') == ([11], True, False)
    assert g('Cho hình lập phương. Khoảng cách giữa hai đường.', 'M.OXYZ', None, 'O.KC') == ([11], False, False)
    assert g(r'Công của lực $\vec F$ khi em nhỏ trượt trên cầu trượt', 'M.OXYZ', None, 'O.VEC.LUC') == ([12], False, False)
    assert g(r'Cho tứ diện ABCD, $\overrightarrow{AM}=2\overrightarrow{AB}$. Tính thể tích.', 'M.KHOI', 'H.TUDIEN', 'C.TT.KHOI') == ([11], True, False)
    assert g('Một hình chóp có đáy ngũ giác có số mặt là', 'M.LY-THUYET', None, None) == ([11], False, False)
    assert g('Thùng sơn hình trụ, số thùng tối đa?', 'M.TRON-XOAY', 'H.TRU', None) == ([12], False, True)
    assert g('Khẳng định nào đúng?', 'M.LY-THUYET', None, 'C.VG') == ([11], True, False)
    assert classify({'id': 't', 'stem': 'x'}, None)[0] == []
    assert classify({'id': 'l11d14-40', 'stem': 'x'}, None)[0::3] == ([12], True)
    print('selftest ĐẠT')


def main():
    if '--selftest' in sys.argv:
        return selftest()
    items, _ = load()
    path = os.path.join(BASE, 'grade', 'GRADE.jsonl')
    rows = [json.loads(l) for l in open(path, encoding='utf-8') if l.strip()]
    err = check(items, rows)
    for e in err[:30]:
        print(e)
    by = collections.Counter(g for r in rows for g in r.get('grades') or [])
    two = sum(len(r.get('grades') or []) > 1 for r in rows)
    print(f"{'LỖI ' + str(len(err)) if err else 'ĐẠT'} · bài {len(rows)}/{len(items)} · lớp 10: {by[10]} · lớp 11: {by[11]} · lớp 12: {by[12]} · hai lớp: {two} · sure=false: {sum(r.get('sure') is False for r in rows)}")
    sys.exit(1 if err else 0)


if __name__ == '__main__':
    main()
