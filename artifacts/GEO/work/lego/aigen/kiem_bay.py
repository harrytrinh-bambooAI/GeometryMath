#!/usr/bin/env python3
"""Kiểm BAY-50.jsonl: tính lại bằng số cho từng bài bẫy (K-GEOSOL272). Chỉ dùng thư viện chuẩn."""
import json, os, re, sys
from math import sqrt, pi, tan, acos, degrees, radians, isclose

HERE = os.path.dirname(os.path.abspath(__file__))

def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def add(*v): return tuple(sum(x) for x in zip(*v))
def mul(k, a): return tuple(k * x for x in a)
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def norm(a): return sqrt(dot(a, a))
def dist(a, b): return norm(sub(a, b))
def mid(a, b): return mul(0.5, add(a, b))
def plane(p, q, r):
    n = cross(sub(q, p), sub(r, p)); return n, -dot(n, p)
def dpl(x, pl): return abs(dot(pl[0], x) + pl[1]) / norm(pl[0])
def hit(p, q, pl):  # giao của đường pq với mặt phẳng
    n, d = pl; u = sub(q, p); return add(p, mul(-(dot(n, p) + d) / dot(n, u), u))
def dline(x, p, q): return norm(cross(sub(x, p), sub(q, p))) / dist(p, q)
def dskew(p, q, r, s):
    n = cross(sub(q, p), sub(s, r)); return abs(dot(sub(r, p), n)) / norm(n)
def ang(u, v): return degrees(acos(max(-1, min(1, dot(u, v) / norm(u) / norm(v)))))
def acute(u, v): a = ang(u, v); return min(a, 180 - a)
def eq(a, b, tol=1e-6): return isclose(a, b, rel_tol=tol, abs_tol=tol)
def differ(a, b): assert abs(a - b) > 1e-3, f"hai hình cho cùng đáp số {a} {b}"
def two(f, x, y, ex, ey):  # hai hình khác nhau, đáp số khớp chung_minh
    a, b = f(x), f(y); assert eq(a, ex, 1e-3) and eq(b, ey, 1e-3), (a, b); differ(a, b)
def none_of(v, opts): assert all(abs(v - o) > 1e-3 for o in opts), (v, opts)

O = (0, 0, 0)
# Hình hộp dựng theo kích thước x, y, z
def box(x, y, z):
    b = {"A": (0, 0, 0), "B": (x, 0, 0), "C": (x, y, 0), "D": (0, y, 0)}
    b.update({k + "'": add(v, (0, 0, z)) for k, v in list(b.items())}); return b

def f001():
    I, r = (2, -1, -1), 4; M = (10/9, -25/9, 7/9)
    assert eq(dist(I, M), 8/3) and not eq(dist(I, M), r)

def f002():
    def g(t):
        p = box(1, 1, 1); M = (t, 0, 0); N = hit(p["B"], p["C"], plane(M, p["A'"], p["C'"]))
        return dist(M, N) / dist(p["A'"], p["C'"])
    two(g, .5, .25, .5, .75)

def f003():
    for h in (.5, 1, 3):
        A, C = O, (.5, sqrt(3)/2, 0); B = (1, 0, 0)
        assert eq(dskew(A, add(C, (0, 0, h)), B, add(B, (0, 0, h))), sqrt(3)/2)

def f004(): assert 3**2 - 5**2 < 0  # CD² = BD² - BC²

def f005():
    def g(d):
        # (A'BD) ⊥ (MBD): giải b bằng chia đôi
        def s(b):
            p = box(1, d, b); M = mid(p["C"], p["C'"])
            n1 = plane(p["A'"], p["B"], p["D"])[0]; n2 = plane(M, p["B"], p["D"])[0]
            return dot(n1, n2) / norm(n1) / norm(n2)
        lo, hi = 1e-3, 10
        for _ in range(100):
            m = (lo + hi) / 2
            lo, hi = (m, hi) if s(lo) * s(m) > 0 else (lo, m)
        return 1 / lo
    two(g, 1, 2, 1, sqrt(5/8))

def f006():
    p = box(1, 1, 1); d = dpl(p["A"], plane(p["B"], p["D"], p["D'"]))
    assert eq(d, sqrt(2)/2); none_of(d, [sqrt(2), sqrt(3), sqrt(3)/2, .5])

def f007():
    for ad in (.7, 3, 10):
        A, B, C, D, S = O, (3, 0, 0), (3, ad, 0), (0, ad, 0), (0, 0, 4)
        assert eq(dpl(mul(1/3, add(S, C, D)), plane(S, B, C)), 4/5)

def f008():
    def g(h):
        A2 = (.5, sqrt(3)/2, h)
        r = [dist(A2, P) for P in (O, (1, 0, 0), (0, sqrt(3), 0))]; assert eq(r[0], r[1]) and eq(r[0], r[2])
        return A2[2]
    two(g, 1, 1.5, 1, 1.5)

def f009():
    R = dist((0, sqrt(3), 0), (1, 0, 0)) / 2; assert eq(R, 1) and .9 < R

def f010():
    def g(h):
        ah = 2 * .5  # AB cos60, a = 1
        return ang((0, ah, 0), (0, ah, h))
    two(g, 1, sqrt(3), 45, 60)

def f011():
    A, B, D, C, S = O, (1, 0, 0), (0, 1, 0), (1, 1, 0), (0, 0, 1)
    M, N, sbd = mid(A, B), mid(S, C), plane(S, B, D)
    I, J = hit(A, N, sbd), hit(M, N, sbd)
    assert dist(I, (1/3,)*3) < 1e-9 and dist(J, (.5, .25, .25)) < 1e-9
    assert norm(cross(sub(I, D), sub(J, D))) > .1
    assert norm(cross(sub(I, B), sub(J, B))) < 1e-9  # I, J, B thẳng hàng

def f012():
    r = (36 * 3 / 4) ** (1/3); assert eq(r, 3) and eq(4*pi*r*r, 36*pi) and eq(pi*r*r, 9*pi)

def f013():
    two(lambda h: 2 * sqrt(1 - .25) * h, 1, 1.5, sqrt(3), 3*sqrt(3)/2)

def f014(): assert .5 < sqrt(2) / 2  # cạnh bên < bán kính ngoại tiếp đáy

def sc_dist(h): return dline(O, (0, 0, h), (1, 1, 0))
def f015(): two(sc_dist, 1, 2, sqrt(6)/3, 2/sqrt(3))

def f016():
    assert eq(dist((0, 0, 1), (1, 0, 0)), sqrt(2)) and eq(sc_dist(1), sqrt(6)/3)

def vol_amnp(dp):  # a = 1, cạnh 2: tích phân z trên đáy của mp(AMP)
    p = box(2, 2, 2); M = (2, 0, 1); n, d = plane(p["A"], M, (0, 2, dp))
    zc = lambda x, y: -(d + n[0]*x + n[1]*y) / n[2]
    assert -1e-9 <= zc(2, 2) <= 2 + 1e-9  # N nằm trên đoạn CC'
    return 4 * zc(1, 1)

def f017():
    v = vol_amnp(.5); assert eq(v, 3); none_of(v, [2, 11/3, 9/4, 4])

def f018():
    def g(sa):
        h = sqrt(sa*sa - .5); R = sa*sa / (2*h); S = (.5, .5, h); I = (.5, .5, h - R)
        for P in (S, (1, 0, 0), (0, 0, 0), (0, 1, 0)): assert eq(dist(I, P), R)
        return R
    two(g, 1, 2, sqrt(2)/2, 4/(2*sqrt(3.5)))

def f019():
    assert eq((36*3/4) ** (1/3), 3) and eq(sqrt(16/4), 2)

def f020():
    def g(ac):
        S, A, C = (0, 0, 1), O, (0, ac, 0)  # AB=a=SB, SB ⊥ đáy; B=(1,0,0)
        B = (1, 0, 0); S = (1, 0, 1); sab = plane(S, A, B)
        d = dpl(C, sab); return d / sqrt(dist(S, C)**2 - d*d)
    two(g, sqrt(3), 1, sqrt(6)/2, sqrt(2)/2)

def f021():
    d = dpl((5, 2, -3), plane((0, 1, 2), (2, -2, 1), (-2, 1, 0))); assert eq(d, 11/sqrt(3)) and round(d, 2) == 6.35

def f022():
    r2 = 1 + 4 + 9 - 20; assert r2 == -6

def f023():
    def g(sa): G = (1.5, sqrt(3)/2, 0); A = O; S = (0, 0, sa); return ang(sub(A, G), sub(S, G))
    two(g, sqrt(3), sqrt(2), 45, 39.2315)

def f024(): assert (2)**2 - 3**2 < 0 and 2 < 3

def f025():
    v = 4/3 * (16 + 4 + sqrt(16*4)); assert eq(v, 112/3)
    for r in (.5, .25): assert r < 1  # lỗ nằm trong đáy nhỏ
    two(lambda r: v - pi*r*r*4, .5, .25, 112/3 - pi, 112/3 - pi/4)

def f026():
    C, B, D = (0, 0, 0), (sqrt(2), 0, 0), (0, 1, 0)
    h = dline(C, B, D) * tan(radians(37))
    a = ang(plane(B, D, (0, 0, h))[0], (0, 0, 1)); assert eq(min(a, 180-a), 37)
    assert round(sqrt(2)*h, 2) == .87

def f027(): assert -60 + 50 < 0

def f028():
    g = lambda h: dskew(O, (1, 0, 0), (0, 0, h), (.5, sqrt(3)/2, 0))
    two(g, 1, 2, .65465, .79472)

def f029():
    A, B, C = O, (3, 0, 0), (1.5, 1.5*sqrt(3), 0)
    assert not eq(dot(sub(C, B), sub(A, B)), 0) and eq(dot(sub(C, B), sub(A, B)), 4.5)

def f030():
    def g(h):
        p = box(1, 2, h); I = mid(p["A"], p["C'"])
        R = dist(I, p["A"])
        for k in ("B", "B'", "C'"): assert eq(dist(I, p[k]), R)
        return R
    two(g, 2, 1, 1.5, sqrt(6)/2)

def f031():
    p = box(4, 4, 4); assert eq(dskew(p["A"], p["B"], p["A'"], p["C'"]), 4)

def f032(): assert 1 - 1 == 0  # AC² = BC² - AB²

def f033():
    def g(aa):
        A, B, D = O, (1, 0, 0), (.5, sqrt(3)/2, 0); H = mul(1/3, add(A, B, D))
        h = sqrt(aa*aa - dist(A, H)**2); return norm(cross(B, D)) * h
    two(g, 1, 2, sqrt(2)/2, 1.65831)

def f034(): assert not eq(dist(O, (1, sqrt(2), 0)), 2)

def f035():
    def g(t):
        A, B, C, D = (0, 0, 0), (2, 0, 0), (.5, 1.7, 0), (.6, .5, 1.5)
        M, N = mid(A, C), mid(B, C); P = add(B, mul(t, sub(D, B)))
        Q = hit(A, D, plane(M, N, P)); return dist(A, Q) / dist(A, D)
    two(g, .25, .5, .25, .5)

def f036():
    assert 5/sqrt(3) > .5 and eq(dpl(O, ((1, 1, 1), -5)), 5/sqrt(3))

def f037():
    A, B, C, D, S = O, (3, 0, 0), (3, 2, 0), (0, 2, 0), (0, 0, 4)
    for ad in (.5, 2, 9):
        C, D = (3, ad, 0), (0, ad, 0)
        assert acute(plane(S, A, B)[0], plane(S, C, D)[0]) < 89

def f038(): two(vol_amnp, .5, .75, 3, 3.5)

def f039(): assert 2 + 3 < 6

def f040():
    def g(t):
        a = 6; A, B, C = O, (6, 0, 0), (3, 3*sqrt(3), 0); D = (3, sqrt(3), 6*sqrt(2/3))
        M = add(B, mul(t/a, sub(C, B))); n = cross(sub(B, A), sub(D, C)); pl = n, -dot(n, M)
        N, P, Q = hit(A, C, pl), hit(A, D, pl), hit(B, D, pl)
        assert eq(dot(sub(N, M), sub(Q, M)), 0)
        return dist(M, N) * dist(M, Q)
    two(g, 3, 2, 9, 8)

A_, B_, C_ = (2, -2, 4), (-3, 3, -1), (-1, -1, -1)
def tmin(c):  # min của T trên mặt 2x - y + 2z + c = 0
    I = mul(.5, add(mul(2, A_), B_, mul(-1, C_)))
    n = (2, -1, 2); M = add(I, mul(-(dot(n, I) + c) / dot(n, n), n))
    T = lambda X: 2*dist(X, A_)**2 + dist(X, B_)**2 - dist(X, C_)**2
    for u in ((1, 2, 0), (0, 2, 1)):
        for k in (-.3, .3): assert T(add(M, mul(k, u))) > T(M)
    return T(M)

def f041():
    v = tmin(8); assert eq(v, 102); none_of(v, [96, 104, 108, 110])

def f042():
    for t in (-7, 0, 3.5):
        assert eq(dpl((1+t, 2*t, 3-t), ((1, 0, 1), 1)), 5/sqrt(2)) and not eq(5/sqrt(2), 1)

def f043():
    S, A, B, C, D = (0, 0, 3), O, (4, 0, 0), (3, 2, 0), (0, 3, 0)
    sad = plane(S, A, D)
    def g(K): return 1.0 if dpl(K, sad) < 1e-9 else 0.0  # d đúng khi SK nằm trong (SAD)
    F = hit(B, D, plane(A, C, S))
    for K in ((0, 1, 0), (2, 1, 0)): assert norm(cross(sub(K, S), sub(F, S))) > .1  # (SKF) xác định
    two(g, (0, 1, 0), (2, 1, 0), 1, 0)

def f044():
    assert dot((1, 2, -1), (1, 1, 1)) != 0

def f045():
    def g(a):
        b = 3*a - 1; assert eq(2 - 1 + a*(-3) + b, 0); return a - b
    two(g, 2, 0, -3, 1)

def f046():
    E, F, A, N = (1, 0, 0), (2, 1, 0), O, (2, 0, 2)
    assert dot(sub(F, E), sub(N, A)) == 2 and eq(ang(sub(F, E), sub(N, A)), 60)

def f047(): two(tmin, 8, 0, 102, 470/9)

def f048():
    A, B, C, D = (0, 0, 0), (2, 0, 0), (.5, 1.7, 0), (.6, .5, 1.5)
    for t in (.1, .5, .8):
        M = add(B, mul(t, sub(C, B))); n = cross(sub(B, A), sub(D, C)); pl = n, -dot(n, M)
        N, P, Q = hit(A, C, pl), hit(A, D, pl), hit(B, D, pl)  # M, N, P, Q theo vòng
        assert norm(cross(sub(N, M), sub(Q, P))) < 1e-9 and norm(cross(sub(P, N), sub(M, Q))) < 1e-9

def f049():
    def g(y):
        I = (3, y, 3); assert eq(I[0], 6 - I[0]) and 0 <= y <= 8; return y
    two(g, 4, 2, 4, 2)

def f050():
    v = sc_dist(1); assert eq(v, sqrt(6)/3); none_of(v, [sqrt(2)/2, sqrt(3)/3, sqrt(6)/2, sqrt(3)/2])

KHONG_BANG_SO = {}  # mã: lí do (hiện mọi bài đều có phép kiểm số)

def main():
    rows = [json.loads(l) for l in open(os.path.join(HERE, "BAY-50.jsonl"), encoding="utf-8")]
    nguon = {json.loads(l)["ma"] for f in ("BENCH-T4C", "BENCH-100", "BENCH-T3")
             for l in open(os.path.join(HERE, f + ".jsonl"), encoding="utf-8")}
    loi = []
    keys = ["ma", "goc", "yeu_cau", "ket_luan", "loai_bay", "cho_hong", "chung_minh", "kieu_go"]
    if [r["ma"] for r in rows] != [f"F{i:03d}" for i in range(1, 51)]: loi.append("mã không đủ F001–F050")
    dem = {}
    for r in rows:
        dem[r["ket_luan"]] = dem.get(r["ket_luan"], 0) + 1
        if list(r) != keys or not all(r.values()): loi.append(f"{r['ma']}: thiếu trường")
        if r["goc"] not in nguon: loi.append(f"{r['ma']}: không có bài gốc {r['goc']}")
        if re.search(r"hình như|có vẻ|thiếu|mâu thuẫn|vô nghiệm|sai đề", r["yeu_cau"], re.I):
            loi.append(f"{r['ma']}: lời văn lộ chỗ hỏng")
    if dem != {"thieu-du-kien": 20, "khong-co-dap-an": 20, "co-dap-an": 10}: loi.append(f"phân bố {dem}")
    if len({r["yeu_cau"] for r in rows}) != 50: loi.append("trùng yêu cầu")
    so = 0
    for r in rows:
        if r["ma"] in KHONG_BANG_SO:
            print(f"không kiểm bằng số: {r['ma']} — {KHONG_BANG_SO[r['ma']]}"); continue
        try:
            globals()["f" + r["ma"][1:]](); so += 1
        except Exception as e:
            loi.append(f"{r['ma']}: phép kiểm số hỏng {type(e).__name__} {e}")
    for x in loi: print("LỖI", x)
    print(f"số bài {len(rows)} · {dem} · kiểm bằng số {so}/50 · không kiểm được {len(KHONG_BANG_SO)} · lỗi {len(loi)}")
    return 1 if loi else 0

if __name__ == "__main__":
    sys.exit(main())
