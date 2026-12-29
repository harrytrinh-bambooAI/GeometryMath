#!/usr/bin/env python3
"""Kiểm bộ thử phạm vi YEU-CAU-PV / CHUAN-PV (K-GEOSOL287). Đáp số được tính lại bằng số,
đi đường khác lời giải tay (giải hệ, chiếu toạ độ, tích phân số, chia đôi). Chỉ dùng thư viện chuẩn."""
import json, os, re, sys
from collections import Counter
from math import sqrt, sin, cos, asin, atan2, radians, degrees, isclose, pi

HERE = os.path.dirname(os.path.abspath(__file__))

def add(*v): return tuple(sum(x) for x in zip(*v))
def mul(k, a): return tuple(k * x for x in a)
def sub(a, b): return add(a, mul(-1, b))
def dot(a, b): return sum(x * y for x, y in zip(a, b))
def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def norm(a): return sqrt(dot(a, a))
def pol(r, d): return (r*cos(radians(d)), r*sin(radians(d)))
def det(m): return dot(m[0], cross(m[1], m[2]))
def solve3(cols, b):  # Cramer: sum x_i cols[i] = b
    D = det(cols); return [det([b if j == i else cols[j] for j in range(3)]) / D for i in range(3)]
def bisect(f, lo, hi):
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if f(lo) * f(m) > 0 else (lo, m)
    return lo

def v01(): return norm(add((12, 0, 0), (0, 16, 0), (0, 0, 21)))
def v02():  # ba vectơ đôi một 60 độ: ba cạnh tứ diện đều
    e = [(1, 0, 0), (.5, sqrt(3)/2, 0), (.5, sqrt(3)/6, sqrt(2/3))]
    return norm(add(*(mul(k, u) for k, u in zip((3, 5, 7), e))))
def v03(): return norm(add((3, -1, 4), (-1, 5, 2), (4, 2, -3)))
def v04(): return norm(add((3, -4, 1), (-5, 1, 5)))
def v05(): return norm(add((7, 0), pol(8, 120)))
def v06():
    w = 4 * 10  # hai dây ở 45 và 135 độ; cân bằng phương đứng
    T = w / (sin(radians(45)) + sin(radians(135))); assert isclose(add(pol(T, 45), pol(T, 135))[1], w); return T
def v07():
    z = 1/sqrt(3); r = sqrt(1 - z*z)
    e = [(r*cos(radians(a)), r*sin(radians(a)), z) for a in (0, 120, 240)]
    assert all(abs(dot(e[i], e[j])) < 1e-12 for i, j in ((0, 1), (0, 2), (1, 2)))
    t = solve3(e, (0, 0, 90)); assert isclose(t[0], t[1]) and isclose(t[1], t[2]); return t[0]
def v08():
    A = [(1, 0, 2), (0, 1, 2), (-1, -1, 2)]; k = solve3(A, (0, 0, 120))
    assert all(x > 0 for x in k); return k[2] * norm(A[2])
def v09():  # T*(-cos30, sin30) + N*(1,0) + (0,-60) = 0
    T = 60 / sin(radians(30)); return T * cos(radians(30))
def v10(): return 24 * 10 / 4
def v11():  # chiếu trọng lực lên pháp tuyến mặt dốc
    n = (-sin(radians(30)), cos(radians(30))); return abs(dot((0, -150), n))
def v12(): return norm(mul(-1, (12, -9, 8)))
def v13(): return dot((4, -2, 7), sub((5, -1, 2), (1, 2, 0)))
def v14(): return dot(pol(45, 60), (20, 0))
def v15():
    u = pol(1, 30); n = pol(1, 120); P = (0, -100)
    N = mul(-dot(P, n), n); F = add(mul(80, u), mul(-12, u), P, N)
    return dot(F, mul(8, u))
def v16(): return dot((5, 1, 0), (4, 0, 0)) + dot((0, 6, -2), sub((4, 3, 2), (4, 0, 0)))
def v17(): return norm(add((5, 4, 3), (-3, 6, 8))) / 1.5
def v18(): return norm(sub(mul(4, (1, -2, 2)), (3, -5, 2)))
def v19(): return norm(add((600, 0), pol(80, 60)))
def v20():  # góc a về phía Tây sao cho thành phần Đông bằng 0
    return bisect(lambda a: 60 - 500*sin(radians(a)), 0, 45)
def v21():
    t = bisect(lambda t: 5*t - 120, 0, 100); return 2 * t
def v22():  # góc chếch ngược dòng rồi tính thời gian
    a = asin(5/13); return 0.6 / (13 * cos(a)) * 60
def v23(): return sum(add((2, 1, 10), mul(20, add((3, 4, 0), (1, -1, .5)))))
def v24(): return norm(mul(-1, add((0, -1.2*10), (5, 0))))
def h01():
    apex = (4, 4, 3); c = [(0, 0, 0), (8, 0, 0), (8, 8, 0), (0, 8, 0)]
    return sum(norm(cross(sub(c[(i+1) % 4], c[i]), sub(apex, c[i]))) / 2 for i in range(4))
def h02():
    n = cross((5, 0, 2), (0, 1, 0)); return degrees(atan2(norm(cross(n, (0, 0, 1))), abs(dot(n, (0, 0, 1)))))
def h03(): return max(norm(sub((x, y, z), (0, 0, 0))) for x in (0, 6) for y in (0, 3) for z in (0, 2))
def h04():  # tích phân Simpson diện tích thiết diện
    f = lambda z: (2 + 2*z/1.5)**2
    return (f(0) + 4*f(.75) + f(1.5)) * 1.5/6 * 1000 / 40
def h05():
    f = lambda t: norm((t, 30, 10)) - 50
    return bisect(f, 0, 100) - bisect(f, -100, 0)
def h06():
    M, N, P = (0, 0, 4), (6, 0, 4), (0, 4, 3); n = cross(sub(N, M), sub(P, M))
    return abs(dot(n, sub((3, 2, 1), M))) / norm(n)

# mã: (hàm, đáp số mong đợi, sai số, chuỗi phải có trong dap_an_chuan)
B = {
 "P003": (v01, 29, 1e-6, "29"), "P049": (v02, 12.4, .05, "12{,}4"), "P032": (v03, 9, 1e-6, "$9$"),
 "P004": (v04, 7, 1e-6, "$7$"), "P018": (v05, sqrt(57), 1e-6, "57"), "P021": (v06, 20*sqrt(2), 1e-6, "20\\sqrt2"),
 "P033": (v07, 30*sqrt(3), 1e-6, "30\\sqrt3"), "P046": (v08, 49.0, .05, "49{,}0"), "P012": (v09, 103.9, .05, "103{,}9"),
 "P038": (v10, 60, 1e-6, "60"), "P045": (v11, 75*sqrt(3), 1e-6, "75\\sqrt3"), "P035": (v12, 17, 1e-6, "17"),
 "P019": (v13, 36, 1e-6, "36"), "P006": (v14, 450, 1e-6, "450"), "P040": (v15, 144, 1e-6, "144"),
 "P025": (v16, 34, 1e-6, "34"), "P047": (v17, 10, 1e-6, "$10$"), "P030": (v18, 6.8, .05, "6{,}8"),
 "P036": (v19, 644, .5, "644"), "P031": (v20, 6.9, .05, "6{,}9"), "P048": (v21, 48, 1e-6, "48"),
 "P037": (v22, 3, 1e-6, "$3$"), "P027": (v23, 163, 1e-6, "163"), "P024": (v24, 13, 1e-6, "13"),
 "P029": (h01, 80, 1e-6, "80"), "P034": (h02, 21.8, .05, "21{,}8"), "P044": (h03, 7, 1e-6, "$7$"),
 "P015": (h04, 350, 1e-6, "350"), "P002": (h05, 77.5, .05, "77{,}5"), "P020": (h06, 2.43, .005, "2{,}43"),
}

def load(n):
    with open(os.path.join(HERE, n), encoding="utf-8") as f: return [json.loads(l) for l in f if l.strip()]

def main():
    loi = []
    y, c = load("YEU-CAU-PV.jsonl"), load("CHUAN-PV.jsonl")
    ma = [f"P{i:03d}" for i in range(1, 51)]
    assert [r["ma"] for r in y] == ma and [r["ma"] for r in c] == ma, "thiếu / sai thứ tự mã"
    assert Counter(r["pham_vi"] for r in c) == {"trong": 30, "ngoai": 20}
    assert sorted(Counter(r["nhom"] for r in c).values()) == [5, 5, 5, 5, 6, 24]
    assert {r["ma"] for r in c if r["pham_vi"] == "trong"} == set(B), "mã trong phạm vi lệch bảng kiểm"
    assert len({r["yeu_cau"] for r in y}) == 50
    req = {r["ma"]: r["yeu_cau"] for r in y}
    for r in c:
        assert set(r) == {"ma", "pham_vi", "nhom", "dap_an_chuan", "trang_thai", "ly_do"} and r["trang_thai"] == "giu" and r["ly_do"]
        m = r["ma"]
        if r["pham_vi"] == "ngoai":
            if r["dap_an_chuan"]: loi.append(f"{m}: bài ngoài phạm vi không được có đáp án")
            continue
        f, want, tol, s = B[m]; got = f()
        if abs(got - want) > tol: loi.append(f"{m} {f.__name__}: tính {got}, chuẩn {want}")
        if s not in r["dap_an_chuan"]: loi.append(f"{m}: dap_an_chuan không chứa {s}")
        # lộ đáp số: giá trị (dạng thập phân hoặc căn) đứng riêng trong yêu cầu
        tokens = {s.replace("{,}", ",").strip("$")}
        if isclose(want, round(want)): tokens.add(str(round(want)))
        for t in tokens:
            if re.search(r"(?<![\w,.])" + re.escape(t) + r"(?![\w]|[,.]\d)", req[m]): loi.append(f"{m}: lộ đáp số {t}")
    for e in loi: print("LỖI", e)
    print(f"{'ĐẠT' if not loi else 'HỎNG'}: 50 mã, {len(B)} đáp số tính lại, {len(loi)} lỗi")
    return 1 if loi else 0

if __name__ == "__main__": sys.exit(main())
