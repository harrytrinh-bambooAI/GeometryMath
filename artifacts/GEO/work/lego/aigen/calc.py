#!/usr/bin/env python3
"""Tính lại một đại lượng hình học từ toạ độ (11 kiểu của kiem_may.hoi trong cau.v1).

Phiên bản: v1.00 · 2026-12-29 · (Dev BE) Justin
Chạy: python3 calc.py --selftest
Dùng: tinh(kieu, [(x, y, z), ...]) -> float (góc tính bằng độ). Sai số điểm hoặc suy biến: ValueError.
Lịch sử: v1.00 · 2026-12-29 · bản đầu · Justin
"""
import math, sys

EPS = 1e-9
# kiểu -> (số điểm tối thiểu, tối đa)
SO_DIEM = {'do_dai': (2, 2), 'goc_3_diem': (3, 3), 'goc_dt_dt': (4, 4), 'goc_dt_mp': (5, 5), 'goc_mp_mp': (6, 6),
           'kc_diem_dt': (3, 3), 'kc_diem_mp': (4, 4), 'kc_dt_dt': (4, 4), 'the_tich_chop': (4, 99),
           'the_tich_lang_tru': (4, 99), 'dien_tich': (3, 99)}


def _sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
def _dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def _cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def _len(a): return math.sqrt(_dot(a, a))


def _vec(p, q):
    v = _sub(q, p)
    if _len(v) < EPS:
        raise ValueError(f'hai điểm trùng nhau: {p} và {q}')
    return v


def _normal(a, b, c):
    u, v = _vec(a, b), _vec(a, c)
    n = _cross(u, v)
    if _len(n) < EPS * _len(u) * _len(v) + EPS * EPS:
        raise ValueError(f'ba điểm thẳng hàng, không lập được mặt phẳng: {a}, {b}, {c}')
    return n


def _acos(x): return math.degrees(math.acos(max(-1.0, min(1.0, x))))


def _polygon(pts):
    """-> (diện tích, pháp tuyến đơn vị) của đa giác phẳng theo thứ tự đỉnh."""
    o = pts[0]
    n = [0.0, 0.0, 0.0]
    for p, q in zip(pts[1:], pts[2:]):
        n = [x + y for x, y in zip(n, _cross(_sub(p, o), _sub(q, o)))]
    size = max(_len(_sub(p, o)) for p in pts)
    if _len(n) <= EPS * size * size + EPS * EPS:
        raise ValueError('đa giác suy biến (diện tích 0)')
    u = tuple(x / _len(n) for x in n)
    if any(abs(_dot(_sub(p, o), u)) > 0.01 * size for p in pts):  # nới vì toạ độ AI khai thường làm tròn
        raise ValueError('các đỉnh đa giác không đồng phẳng')
    return _len(n) / 2, u


def _height(p, base):
    area, u = _polygon(base)
    h = abs(_dot(_sub(p, base[0]), u))
    if h < EPS:
        raise ValueError('khối suy biến: đỉnh nằm trên mặt đáy')
    return area, h


def _point_line(p, a, b):
    d = _vec(a, b)
    return _len(_cross(_sub(p, a), d)) / _len(d)


def tinh(kieu, diem):
    if kieu not in SO_DIEM:
        raise ValueError(f'kiểu lạ: {kieu}')
    lo, hi = SO_DIEM[kieu]
    if not lo <= len(diem) <= hi:
        raise ValueError(f'{kieu} cần {lo if lo == hi else f"ít nhất {lo}"} điểm, nhận {len(diem)}')
    if any(len(p) != 3 or not all(math.isfinite(x) for x in p) for p in diem):
        raise ValueError('mỗi điểm cần đúng 3 toạ độ hữu hạn')
    P = [tuple(float(x) for x in p) for p in diem]
    if kieu == 'do_dai':
        _vec(*P)
        return _len(_sub(P[1], P[0]))
    if kieu == 'goc_3_diem':
        u, v = _vec(P[1], P[0]), _vec(P[1], P[2])
        return _acos(_dot(u, v) / (_len(u) * _len(v)))
    if kieu == 'goc_dt_dt':
        u, v = _vec(P[0], P[1]), _vec(P[2], P[3])
        return _acos(abs(_dot(u, v)) / (_len(u) * _len(v)))
    if kieu == 'goc_dt_mp':
        u, n = _vec(P[0], P[1]), _normal(*P[2:])
        return 90 - _acos(abs(_dot(u, n)) / (_len(u) * _len(n)))
    if kieu == 'goc_mp_mp':
        m, n = _normal(*P[:3]), _normal(*P[3:])
        return _acos(abs(_dot(m, n)) / (_len(m) * _len(n)))
    if kieu == 'kc_diem_dt':
        return _point_line(*P)
    if kieu == 'kc_diem_mp':
        n = _normal(*P[1:])
        return abs(_dot(_sub(P[0], P[1]), n)) / _len(n)
    if kieu == 'kc_dt_dt':
        u, v = _vec(P[0], P[1]), _vec(P[2], P[3])
        n = _cross(u, v)
        if _len(n) <= 1e-6 * _len(u) * _len(v):
            return _point_line(P[2], P[0], P[1])
        return abs(_dot(_sub(P[2], P[0]), n)) / _len(n)
    if kieu == 'dien_tich':
        return _polygon(P)[0]
    if kieu == 'the_tich_chop':
        area, h = _height(P[0], P[1:])
        return area * h / 3
    area, h = _height(P[-1], P[:-1])
    return area * h


def selftest():
    A, B, C, D = (0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)
    A1, B1, C1, D1 = (0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)
    r2, r3 = math.sqrt(2), math.sqrt(3)
    cases = [
        ('do_dai', [A, C1], r3), ('do_dai', [(0, 0, 0), (3, 4, 0)], 5),
        ('goc_3_diem', [B, A, D], 90), ('goc_3_diem', [B, A, (-1, 1, 0)], 135),
        ('goc_dt_dt', [A, C, B, D], 90), ('goc_dt_dt', [A, B1, B, C1], 60),
        ('goc_dt_mp', [A, C1, A, B, C], math.degrees(math.atan(1 / r2))), ('goc_dt_mp', [A, A1, A, B, C], 90),
        ('goc_mp_mp', [A, B, C, A, B, C1], 45), ('goc_mp_mp', [A, B, C, A1, B1, C1], 0),
        ('kc_diem_dt', [A, B, D], r2 / 2), ('kc_diem_dt', [C1, A, B], r2),
        ('kc_diem_mp', [A, A1, B, D], 1 / r3), ('kc_diem_mp', [A1, A, B, C], 1),
        ('kc_dt_dt', [A, B, D1, C1], r2), ('kc_dt_dt', [A, A1, B, D], r2 / 2),
        ('the_tich_chop', [A1, A, B, C, D], 1 / 3), ('the_tich_chop', [A1, A, B, D], 1 / 6),
        ('the_tich_lang_tru', [A, B, C, D, C1], 1), ('the_tich_lang_tru', [A, B, D, A1], 0.5),
        ('dien_tich', [A, B, C, D], 1), ('dien_tich', [B, D, A1], r3 / 2),
    ]
    for k, p, want in cases:
        got = tinh(k, p)
        assert abs(got - want) < 1e-9, (k, p, got, want)
    assert {k for k, _, _ in cases} == set(SO_DIEM)
    bad = [('do_dai', [A]), ('do_dai', [A, A]), ('goc_mp_mp', [A, B, (2, 0, 0), A, B, C]), ('kc_diem_mp', [C, A, B, (2, 0, 0)]),
           ('the_tich_chop', [C, A, B, D]), ('dien_tich', [A, B, C, D1]), ('la', [A, B]), ('dien_tich', [A, B, (2, 0, 0)])]
    for k, p in bad:
        try:
            tinh(k, p)
        except ValueError:
            continue
        raise AssertionError(('phải báo lỗi', k, p))
    print(f'calc selftest: {len(cases)} ca số ({len(SO_DIEM)} kiểu) + {len(bad)} ca lỗi đạt')


if __name__ == '__main__':
    if sys.argv[1:] != ['--selftest']:
        sys.exit(__doc__)
    selftest()
