#!/usr/bin/env python3
"""Kiểm tệp yêu cầu so với bộ bài thật. Thoát 0 khi đạt.

kiem_yeu_cau.py                                          bộ T4C (68 bài)
kiem_yeu_cau.py BENCH-T4.jsonl <tệp yêu cầu> E001 E081   một lô của bộ T4, theo khoảng mã
"""
import collections, json, pathlib, re, sys, unicodedata

D = pathlib.Path(__file__).parent
load = lambda n: [json.loads(l) for l in (D / n).read_text(encoding="utf-8").splitlines() if l.strip()]


def bo_dau(s):
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(c for c in s if not unicodedata.combining(c))


def cac_so(s):
    s = s.replace("{,}", ",")
    s = re.sub(r"\\[dt]?frac\s*(\d)\s*(\d)", r" \1 \2 ", s)
    return set(re.findall(r"\d+(?:[.,]\d+)*", unicodedata.normalize("NFKC", s)))


def cac_chu(s):
    # bỏ công thức ($...$) và ký hiệu có chữ hoa / chữ số (tên hình, số liệu)
    s = re.sub(r"\$[^$]*\$", " ", s)
    return [bo_dau(w) for w in re.findall(r"[^\W\d_]+", s) if not (len(w) > 1 and w.isupper())]


def gon(s):
    s = re.sub(r"\\[dt]?frac\{?([^{}]+?)\}?\{?([^{}]+?)\}?(?=\$|$)", r"\1/\2", s)
    return re.sub(r"[\s$\\{}]", "", bo_dau(s))


F = sys.argv[1:] or ["BENCH-T4C.jsonl", "YEU-CAU-T4C.jsonl", "D001", "D068"]
bench = [r for r in load(F[0]) if F[2] <= r["ma"] <= F[3]]
yc = load(F[1])
loi = []
if [r["ma"] for r in bench] != [r["ma"] for r in yc] or not bench:
    loi.append("không đủ mã theo đúng thứ tự")
by = {r["ma"]: r for r in bench}
dai_nhat = 0
for r in yc:
    g, t, ma = by[r["ma"]], r["yeu_cau"], r["ma"]
    if set(r) != {"ma", "yeu_cau", "giu_nguyen", "kieu_go"} or set(r["giu_nguyen"]) != {"so_lieu", "dieu_hoi", "quan_he"}:
        loi.append(f"{ma}: sai khoá")
    # mọi số trong số liệu gốc; "77" của D028, "78" của H274 là số hình vẽ, không phải dữ kiện
    thieu = set().union(*map(cac_so, g["so_lieu"] or [""])) - cac_so(t) - {"D028": {"77"}, "H274": {"78"}}.get(ma, set())
    if thieu:
        loi.append(f"{ma}: thiếu số {sorted(thieu)}")
    a, b = cac_chu(g["de"] + " " + " ".join(y.get("text", "") for y in g["y_chu"])), cac_chu(t)
    n = 0
    prev = {}
    for x in a:
        cur = {}
        for j, w in enumerate(b):
            if w == x:
                cur[j] = prev.get(j - 1, 0) + 1
                n = max(n, cur[j])
        prev = cur
    dai_nhat = max(dai_nhat, n)
    if n > 12:
        loi.append(f"{ma}: trùng {n} chữ liền với đề gốc")
    # lộ đáp án: phương án A-D, chấm Đúng/Sai theo ý, hoặc chuỗi đáp án không có trong đề
    if len(re.findall(r"(?:^|\s)[A-D]\.\s", t)) >= 2:
        loi.append(f"{ma}: liệt kê phương án")
    # chỉ câu Đ/S; câu khác có "b) dựng ..." không phải chấm
    if g["loai_cau"] == "DS" and re.search(r"\b[a-d]\)\s*(đúng|sai|dung|sai)\b", t.lower()):
        loi.append(f"{ma}: chấm đúng/sai")
    de_day_du = g["de"] + " ".join(y.get("text", "") for y in g["y_chu"])
    kqs = [x.get("ket_qua") or "" for x in g["loi_giai"]]
    # trắc nghiệm: kiểm cả giá trị của phương án đúng, không chỉ chữ A-D
    if g["loai_cau"] == "TN":
        kqs += [re.sub(r"^[A-D]\.\s*|\.$", "", o) for o in g["lua_chon"] or [] if o.startswith(g["dap_an"] + ".")]
    for kq in kqs:
        k = gon(kq)
        if len(k) >= 3 and k not in ("chungminh", "a", "b") and k in gon(t) and k not in gon(de_day_du):
            loi.append(f"{ma}: lộ kết quả {kq}")
    if g["chuong_trinh_cu"] and "chuong trinh cu" not in bo_dau(t):
        loi.append(f"{ma}: chưa nói chương trình cũ")
    lop = str(g["lop"])
    if lop not in cac_so(t):
        loi.append(f"{ma}: chưa nêu lớp")
dem = collections.Counter(r["kieu_go"] for r in yc)
print(f"số yêu cầu {len(yc)} · kiểu gõ {dict(dem)} · trùng liền dài nhất {dai_nhat} chữ · lỗi {len(loi)}")
print("\n".join(loi))
sys.exit(1 if loi else 0)
