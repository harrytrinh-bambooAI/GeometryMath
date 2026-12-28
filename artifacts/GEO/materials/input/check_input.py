#!/usr/bin/env python3
"""Kiểm input đề thật. Phiên bản: v1.12 · 2026-12-29
v1.12: thêm lô bosung2 (K-GEOSOL108).
v1.11: thêm lô bosung1 (bài đã gõ, trước để ngoài kho; K-GEOSOL103).
v1.10: thêm cảnh báo nghi-sai-dang (bài TL thực chất là đúng/sai) và nghi-cat-cut (thân đề / ý bị cắt); --warn-list, --items-dir, --selftest. Cảnh báo không đổi mã thoát.
Trước đó: v1.09 (thêm lô lop11d13) · trước v1.08 (thêm lô lop11d12) · trước v1.07 (thêm lô cd6) · trước v1.06 (thêm lô lop11d6) · trước v1.05 (thêm lô lop11d5, lop12d5, oxyzd5) · trước v1.04 (lô lop11d4, lop12d4) · v1.03 · 2026-12-26 (v1.03: thêm lô thithu4; v1.02: thêm lô thithu3, lop11d3, oxyzd3; v1.01: thêm đếm trùng nội dung).
exit 0: mọi dòng items/*.jsonl hợp lệ, mọi tệp gốc trong manifest tồn tại + khớp sha256.
In thống kê theo lô / topic / format / năm + số cảnh báo (cần người soát, không phải lỗi)."""
import argparse, csv, glob, hashlib, json, os, re, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.environ.get("GEO_INPUT_RAW", "/Users/harry/IdeaProjects/GeometryMathSupport/artifacts/GEO/materials/input-raw")
LOTS = {"official", "thithu", "lop11", "oxyz", "lop11c7", "thithu3", "lop11d3", "oxyzd3", "thithu4", "lop11d4", "lop12d4", "cuoikyd5", "lop11d5", "lop12d5", "oxyzd5", "lop11d6", "cd6", "lop11d7", "lop11d8", "lop11d9", "lop11d10", "lop11d11", "lop11d12", "lop11d13", "lop11d14", "bosung1", "bosung2"}
REQ = ["id", "lot", "file", "source_label", "grade", "topic", "format", "stem", "answer", "has_figure", "extract"]
TOPIC = {"hhkg", "oxyz"}
FMT = {"TN", "DS", "TLN", "TL"}
errs = []

# Cảnh báo (heuristic, không phải lỗi).
ANS_DS = re.compile(r"(?:(?:^|(?<!\w)[a-h1-8][).:])\s*(?i:đúng|sai|[ĐS])(?=\s*(?:$|[;,.]|(?<!\w)[a-h1-8][).:]))|^\s*[ĐS](?:[\s,;-]*[ĐS]){2,}\s*\.?$)")
STEM_DS = re.compile(r"đúng\s*(?:/|-|hay|hoặc)?\s*sai|(?:mệnh đề|phát biểu|khẳng định)[^.?!]{0,40}(?<!\w)(?:đúng|sai)(?!\w)", re.I)
ASK = re.compile(r"(?<!\w)(?:tính|chứng minh|tìm|viết|xác định|lập|dựng|giải|hỏi|bao nhiêu|so sánh|vẽ|cmr|chỉ ra|suy ra|biện luận|kiểm tra|xét|hãy|nêu|cho biết|nào|rút gọn|phân tích|biểu diễn|gọi tên|liệt kê)(?!\w)|\?", re.I)
CUT_NOTE = re.compile(r"bị (?:cắt|cụt)(?: ở (?:nguồn|ảnh)|\s*[,)])|xem tệp (?:nguồn|gốc)", re.I)
# "bằng"/"là" cuối thân đề là câu điền khuyết hợp lệ; chỉ tính chúng khi ở cuối một ý.
TAIL_STEM = re.compile(r"(?:,|(?<!\w)(?:và|của|với|thì|để|tại|trên|theo|từ|sao cho|hoặc))\s*$", re.I)
TAIL_PART = re.compile(r"(?:,|(?<!\w)(?:và|của|với|thì|để|tại|trên|theo|từ|sao cho|hoặc|bằng|là|đến))\s*$", re.I)
LABEL = re.compile(r"(^\s*|[.:;?!]\s+|\n\s*)[a-h1-9]\)")


def parts_of(d):
    return [p for p in d.get("parts") or [] if isinstance(p, dict)]


def warn_dang(d):
    """Lý do nghi bài TL thực chất là đúng/sai."""
    if d.get("format") != "TL":
        return []
    stem, texts = str(d.get("stem") or ""), [str(p.get("text") or "") for p in parts_of(d)]
    why = []
    if ANS_DS.search(str(d.get("answer") or "")): why.append("answer dạng đúng/sai")
    if STEM_DS.search(stem): why.append("thân đề hỏi đúng/sai")
    if len(texts) >= 2 and not ASK.search(" ".join([stem] + texts)): why.append("các ý là khẳng định, không có yêu cầu")
    return why


def warn_cut(d):
    """Lý do nghi thân đề / ý bị cắt cụt."""
    ps = parts_of(d)
    segs = [("stem", d.get("stem"))] + [(f"ý {p.get('id')}", p.get("text")) for p in ps]
    why = []
    for name, text in segs:
        t = str(text or "").strip()
        if CUT_NOTE.search(t): why.append(f"{name}: ghi chú bị cắt")
        # thân đề có ý / lựa chọn đi sau được phép dừng ở "... giữa", "... của"
        if name != "stem":
            if TAIL_PART.search(t): why.append(f"{name}: dừng giữa chừng")
        elif not (ps or d.get("choices")) and TAIL_STEM.search(t): why.append("stem: dừng giữa chừng")
        if len(re.findall(r"(?<!\\)\$", t)) % 2: why.append(f"{name}: $ chưa đóng")
        u = re.sub(r"\\left\s*\\?\{(?=.*\\right\s*\.)", "", t, flags=re.S)  # hệ phương trình \left\{ ... \right.
        u = LABEL.sub(r"\1", u)  # bỏ nhãn "a)" trước khi đếm ngoặc; đếm gộp vì có nửa khoảng [a;b)
        if sum(map(u.count, "([{")) > sum(map(u.count, ")]}")): why.append(f"{name}: ngoặc chưa đóng")
    ids = [str(p.get("id")) for p in ps]
    if ids and all(len(i) == 1 and i in "abcdefgh" for i in ids) and ids not in (list("abcdefgh"[:len(ids)]), list("abcdeghi"[:len(ids)])):
        why.append("nhãn ý không liên tục " + ",".join(ids))
    return why


WARNS = {"nghi-sai-dang": warn_dang, "nghi-cat-cut": warn_cut}


def selftest():
    def tl(stem="Cho hình chóp. Tính:", parts=(), answer=None, **kw):
        return dict(format="TL", stem=stem, parts=[{"id": i, "text": t} for i, t in parts], answer=answer, **kw)
    two = [("a", "Thể tích khối chóp."), ("b", "Khoảng cách từ $A$ đến $(P)$.")]
    claims = [("a", "$d$ đi qua $A$."), ("b", "$d$ song song $(P)$.")]
    cases = [  # (tên, hàm, bài, có cảnh báo?)
        ("answer a) Đúng b) Sai", warn_dang, tl(answer="a) Đúng b) Sai"), True),
        ("answer ĐSĐS", warn_dang, tl(answer="ĐSĐS"), True),
        ("thân đề xét đúng sai", warn_dang, tl("Xét tính đúng sai của các khẳng định."), True),
        ("các ý khẳng định", warn_dang, tl("Cho $d$ và $(P)$.", claims), True),
        ("answer $S=..$ không nhầm", warn_dang, tl(parts=two, answer="a) $S=2$; b) Sai số 0,1"), False),
        ("answer 'Không bắn trúng'", warn_dang, tl(answer="a) Không bắn trúng; b) Bắn trúng"), False),
        ("đề yêu cầu tính", warn_dang, tl(parts=two), False),
        ("DS đúng dạng", warn_dang, dict(tl("Xét đúng sai.", claims), format="DS"), False),
        ("ghi chú bị cắt", warn_cut, tl(parts=[("a", "Giá trị (bị cắt, xem tệp nguồn).")]), True),
        ("ý dừng ở 'bằng'", warn_cut, tl(parts=[("a", "Góc bằng")]), True),
        ("$ chưa đóng", warn_cut, tl("Cho $A(1;2"), True),
        ("thiếu nhãn c", warn_cut, tl(parts=[("a", "x."), ("b", "y."), ("d", "z.")]), True),
        ("điền khuyết 'bằng'", warn_cut, tl("Thể tích khối chóp bằng"), False),
        ("nửa khoảng, nhãn 1)", warn_cut, tl("1) Cho $x\\in[0;a)$. 2) Tính."), False),
        ("hệ \\left\\{..\\right.", warn_cut, tl("Cho $\\left\\{x=1\\right.$."), False),
        ("thiết diện bị cắt bởi", warn_cut, tl("Hình chóp bị cắt bởi mặt phẳng $(P)$."), False),
    ]
    bad = [name for name, f, d, want in cases if bool(f(d)) != want]
    for name in bad:
        print("SELFTEST SAI", name)
    print(f"selftest: {len(cases) - len(bad)}/{len(cases)}")
    return 1 if bad else 0


ap = argparse.ArgumentParser()
ap.add_argument("--items-dir", default=os.path.join(HERE, "items"), help="thư mục items khác (thử bản cũ)")
ap.add_argument("--warn-list", action="store_true", help="in id + lý do của từng cảnh báo")
ap.add_argument("--selftest", action="store_true")
args = ap.parse_args()
if args.selftest:
    sys.exit(selftest())
warns = {k: [] for k in WARNS}


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


files = set()
for m in sorted(glob.glob(os.path.join(HERE, "manifest", "*.csv"))):
    for i, r in enumerate(csv.DictReader(open(m, encoding="utf-8")), 2):
        p = os.path.join(RAW, r.get("file", ""))
        if not r.get("url"):
            errs.append(f"{os.path.basename(m)}:{i} thiếu url")
        if not os.path.isfile(p):
            errs.append(f"{os.path.basename(m)}:{i} không có tệp {r.get('file')}")
        elif sha(p) != r.get("sha256"):
            errs.append(f"{os.path.basename(m)}:{i} sha256 lệch {r.get('file')}")
        files.add(r.get("file"))

ids, st, seen = set(), Counter(), Counter()
by = {k: Counter() for k in ("lot", "topic", "format", "year", "answer")}
items = sorted(glob.glob(os.path.join(args.items_dir, "*.jsonl")))
if not items:
    errs.append(f"không có tệp items/*.jsonl trong {args.items_dir}")
for j in items:
    for i, line in enumerate(open(j, encoding="utf-8"), 1):
        if not line.strip():
            continue
        where = f"{os.path.basename(j)}:{i}"
        try:
            d = json.loads(line)
        except Exception as e:
            errs.append(f"{where} JSON lỗi {e}")
            continue
        miss = [k for k in REQ if k not in d]
        if miss:
            errs.append(f"{where} thiếu {miss}")
            continue
        if d["id"] in ids:
            errs.append(f"{where} trùng id {d['id']}")
        ids.add(d["id"])
        if d["lot"] not in LOTS: errs.append(f"{where} lot sai {d['lot']}")
        if d["topic"] not in TOPIC: errs.append(f"{where} topic sai {d['topic']}")
        if d["format"] not in FMT: errs.append(f"{where} format sai {d['format']}")
        if d["file"] not in files: errs.append(f"{where} file không có trong manifest {d['file']}")
        if not str(d["stem"]).strip(): errs.append(f"{where} stem rỗng")
        if d["format"] == "TN" and len(d.get("choices") or []) != 4: errs.append(f"{where} TN cần 4 choices")
        if d["format"] == "DS" and len(d.get("parts") or []) != 4: errs.append(f"{where} DS cần 4 parts")
        if d.get("figure_file") and not os.path.isfile(os.path.join(RAW, d["figure_file"])):
            errs.append(f"{where} không có ảnh hình {d['figure_file']}")
        for name, f in WARNS.items():
            why = f(d)
            if why:
                warns[name].append((d["id"], why))
        key = re.sub(r"[^0-9a-zà-ỹ]", "", re.sub(r"\\[a-zA-Z]+", "", str(d["stem"]).lower()))[:160]
        seen[key] += 1
        for k in ("lot", "topic", "format", "year"):
            by[k][d.get(k)] += 1
        by["answer"]["có đáp án" if d["answer"] not in (None, "") else "không đáp án"] += 1

dup = sum(n - 1 for n in seen.values() if n > 1)
print(f"tệp gốc: {len(files)} · câu/bài: {len(ids)} · trùng nội dung: {dup} · không trùng: {len(ids) - dup}")
for k, c in by.items():
    print(f"  {k}: " + ", ".join(f"{a}={b}" for a, b in sorted(c.items(), key=lambda x: str(x[0]))))
for e in errs[:50]:
    print("LỖI", e)
if args.warn_list:
    for name, found in warns.items():
        for i, why in found:
            print("CẢNH BÁO", name, i, "·", "; ".join(why))
print("cảnh báo: " + " · ".join(f"{k}={len(v)}" for k, v in warns.items()))
print(f"lỗi: {len(errs)}")
sys.exit(1 if errs else 0)
