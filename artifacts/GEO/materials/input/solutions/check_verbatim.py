#!/usr/bin/env python3
"""Kiểm nguyên văn ĐỘC LẬP cho solutions/source/cu-*.jsonl (K-GEOSOL61, QC Tiara).
Phiên bản: v1.00 · 2026-12-28. Không dùng mã của split_legacy.py.

Chuỗi cũ hiệu lực = items.solution, bị thay bởi solfix/*.jsonl (status "ok", tệp xếp theo tên,
dòng sau thắng) như LegoImportService; 9 bài ở worklist/legacy-chep.jsonl lấy chữ từ tệp đó.
So sánh sau khi bỏ mọi khoảng trắng. Exit 1 khi có lỗi.
  --selftest        tự kiểm
  --rev <commit>    kiểm bản cu- ở commit đó (git show)
  --dump <tệp>      ghi chi tiết lỗi và khoảng hở ra JSON
"""
import collections, json, pathlib, re, subprocess, sys, time

S = pathlib.Path(__file__).resolve().parent
I = S.parent
sq = lambda t: re.sub(r"\s+", "", t if isinstance(t, str) else "" if t is None else json.dumps(t, ensure_ascii=False))

def rows(path):
    return [json.loads(l) for l in path.read_text().split("\n") if l.strip()]

# Khoảng hở chấp nhận được (không phải chữ lập luận). Thứ tự = thứ tự bóc.
BENIGN = [
    ("tien-to-nguon", r"\[Lờigiảicủanguồn[^\]]*\]"),
    ("hinh-ve", r"\[(?:hình|Hình)[^\]]*\]"),
    ("ghi-chu-ve-hinh", r"\+?(?:Vẽhình(?:đúng(?:để(?:làm|được)+câua)?)?|Hìnhvẽ(?:\([^)]*\)|chocâua)?)[.:]?"),
    ("tieu-de-cau", r"Câu\d+[.:]"),
    ("tieu-de-loi-giai", r"(?i:lờigiải(?:chitiết)?|hướngdẫngiải|giải(?=[.:]))[.:]?"),
    ("nhan-y", r"(?:(?<![A-Za-zÀ-ỹ])|^)(?:Ý|ý|Câu|câu|Phần|phần)?[a-h][\).:]"),
]
FILLER = r"[.…·:;,\-–—□■▪●•◇◆*_|()\[\]]+"

def classify(gap, ctx):
    """gap (đã bỏ khoảng trắng) -> (Counter loại->số ký tự, phần còn lại là LỖI)."""
    got = collections.Counter()
    def cut(kind, m):
        got[kind] += len(m.group(0))
        return "\x00"
    # dòng tóm tắt đúng/sai: chỉ chấp nhận khi trùng đáp án kho (bóc TRƯỚC nhãn ý)
    def summary(m):
        said = "".join("Đ" if x.lower().startswith("đ") else "S" for x in re.findall(r"(?i)đúng|sai|(?<=[a-d]\))[đs]", m.group(0)))
        return cut("tom-tat-DS", m) if said == ctx["answer"] else m.group(0)
    gap = re.sub(r"(?i)(?:chọn)?(?:đápán)?(?:[a-d][\).:\-]?(?:đúng|sai)[.;,|]?){3,4}", summary, gap)
    gap = re.sub(r"(?i)(đúng|sai)(?=[a-h]\))", "\\1\x00", gap)
    for kind, pat in BENIGN:
        gap = re.sub(pat, lambda m: cut(kind, m), gap)
    # "Chọn C" bỏ đi: chỉ chấp nhận khi trùng kết quả đang ghi
    def chon(m):
        return cut("cau-chon-trung-ket-qua", m) if m.group(1) in ctx["values"] else m.group(0)
    gap = re.sub(r"(?:Chọnđápán|Chọnphươngán|Chọn|Đápán)[:.]?([A-D])(?![A-Za-z0-9'(])\.?", chon, gap)
    bad = []
    for chunk in gap.split("\x00"):
        if not chunk:
            continue
        # "Đúng"/"Sai" trơ (ý không lập luận): phải trùng giá trị của một ý
        m = re.fullmatch(r"(?i)[(→⇒]?(?:chọn)?(đúng|sai|đ|s)\)?[.;,]*\(?", chunk)
        if m and ("Đ" if m.group(1).lower() in ("đúng", "đ") else "S") in ctx["values"]:
            got["dung-sai-tro"] += len(chunk)
            continue
        # đánh số mục / số công thức: chỉ lành khi không bước nào dẫn lại
        m = re.fullmatch(r"\(?(\d)[).]", chunk)
        if m:
            if "(%s)" % m.group(1) in ctx["steps"]:
                bad.append(chunk)
            else:
                got["so-thu-tu-muc"] += len(chunk)
            continue
        if re.fullmatch(FILLER, chunk) or chunk in ("$", "$$", "$.", ".$"):
            got["dau-cau"] += len(chunk)
        else:
            bad.append(chunk)
    return got, bad

def align(old, segs, ctx):
    """Chọn vị trí tăng dần, không chồng cho các đoạn sao cho chữ bị mất ít nhất. None nếu không xếp được."""
    occ = []
    for s in segs:
        o, i = [], old.find(s)
        while i >= 0 and len(o) < 60:
            o.append(i)
            i = old.find(s, i + 1)
        occ.append(o)
    memo = {}
    def cost(a, b):
        if (a, b) not in memo:
            memo[a, b] = sum(map(len, classify(old[a:b], ctx)[1]))
        return memo[a, b]
    prev = [(cost(0, p), p + len(segs[0]), [p]) for p in occ[0]] if segs else [(0, 0, [])]
    for k in range(1, len(segs)):
        cur = []
        for p in occ[k]:
            best = min(((c + cost(e, p), path) for c, e, path in prev if e <= p),
                       default=None, key=lambda x: x[0])
            if best:
                cur.append((best[0], p + len(segs[k]), best[1] + [p]))
        prev = cur
        if not prev:
            return None
    if not prev:
        return None
    return min(((c + cost(e, len(old)), path) for c, e, path in prev), key=lambda x: x[0])[1]

def check(row, item, old, chep=None):
    """Trả (errors[(loại, địa chỉ, chi tiết)], Counter khoảng hở)."""
    err, gaps = [], collections.Counter()
    rid = row["id"]
    parts = row["parts"]
    want = [p["id"] for p in item.get("parts") or []] or [""]
    have = [p["part"] for p in parts]
    if have != want:
        err.append(("y-khong-khop-items", rid, f"cu={have} items={want}"))
    order = parts
    if row.get("thu_tu_nguon"):
        by = {p["part"]: p for p in parts}
        order = [by[x] for x in row["thu_tu_nguon"] if x in by]
        order += [p for p in parts if p not in order]
    if chep is not None:
        flat = {k: [sq(x) for x in v] for k, v in chep.items()}
        old = "".join(x for p in order for x in flat.get(p["part"], []))
    old = sq(old)
    # chep_de (README v1.07): chữ nguồn chỉ chép lại mệnh đề, rút khỏi steps nhưng giữ trong dòng
    for p in order:
        for t in p.get("chep_de") or []:
            t = sq(t)
            if t and t in old:
                i = old.rfind(t)
                old = old[:i] + old[i + len(t):]
                gaps["chep-de-giu-rieng"] += len(t)
            else:
                err.append(("chep_de-khong-nguyen-van", f"{rid}#{p['part']}", t[:160]))
    segs, addr = [], []
    for p in order:
        a = f"{rid}#{p['part']}"
        r = p.get("result") or {}
        text, src = sq(r.get("text")), r.get("text_src")
        if src == "cut-head" and text:
            segs.append(text); addr.append(a + "/result")
        for s in p["steps"]:
            if s["origin"] == "source":
                t = sq(s["text"])
                if not t:
                    err.append(("buoc-rong", f"{a}/{s['sid']}", ""))
                    continue
                segs.append(t); addr.append(f"{a}/{s['sid']}")
        if src == "cut-tail" and text:
            segs.append(text); addr.append(a + "/result")
        if r.get("origin") == "source":
            if src == "step" and text not in [sq(s["text"]) for s in p["steps"]]:
                err.append(("result-step-khong-trung-buoc", a + "/result", r.get("text")))
            elif src is None and text and text not in old:
                err.append(("result-sinh-ra-nhan-source", a + "/result", r.get("text")))
            elif src not in (None, "step", "answer", "cut-head", "cut-tail"):
                err.append(("result-text_src-la", a + "/result", str(src)))
    keep = []
    for t, a in zip(segs, addr):
        if t in old:
            keep.append((t, a))
        else:
            err.append(("khong-nguyen-van", a, t[:160]))
    segs = [t for t, _ in keep]
    ans = sq(item.get("answer"))
    said = re.findall(r"(?i)[a-d]\)(đúng|sai)", ans)
    if len(said) >= 3:
        ans = "".join("Đ" if x.lower() == "đúng" else "S" for x in said)
    ctx = {"answer": ans,
           "values": {sq(str((p.get("result") or {}).get("value"))) for p in parts},
           "steps": "".join(segs)}
    pos = align(old, segs, ctx)
    if pos is None:
        err.append(("sai-thu-tu-hoac-chong-nhau", rid, ""))
        return err, gaps
    end = 0
    for p, t, a in list(zip(pos, segs, [a for _, a in keep])) + [(len(old), "", rid + "#cuoi")]:
        if p > end:
            got, bad = classify(old[end:p], ctx)
            gaps.update(got)
            for b in bad:
                num = re.fullmatch(r"\(?\d[).]", b)
                if num and a.endswith("/s1"):  # số mục đứng đầu một ý, không phải số công thức
                    gaps["so-thu-tu-muc"] += len(b)
                    continue
                gaps["MAT-CHU"] += len(b)
                err.append(("mat-so-cong-thuc" if num else "mat-chu-nguon", "trước " + a, b[:300]))
        end = p + len(t)
    return err, gaps

def effective():
    fix = {}
    for f in sorted((I / "solfix").glob("*.jsonl")):
        for line in f.read_text().split("\n"):
            try:
                n = json.loads(line)
            except ValueError:
                continue
            if isinstance(n, dict) and n.get("status") == "ok" and n.get("solution") is not None:
                fix[n["id"]] = n["solution"]
    return fix

def load(rev=None):
    for f in sorted((S / "source").glob("cu-*.jsonl")):
        if rev:
            top = subprocess.check_output(["git", "-C", str(S), "rev-parse", "--show-toplevel"], text=True).strip()
            p = subprocess.run(["git", "-C", top, "show", f"{rev}:{f.relative_to(top)}"], capture_output=True, text=True)
            text = p.stdout
        else:
            text = f.read_text()
        for l in text.split("\n"):
            if l.strip():
                yield f.name, json.loads(l)

def selftest():
    item = {"parts": [{"id": "a"}, {"id": "b"}], "answer": "ĐS"}
    def row(a, b, ra=None, **kw):
        res = lambda v, t: {"origin": "source", "value": v, "text": t, "text_src": "answer"}
        return {"id": "x", "parts": [
            {"part": "a", "steps": [{"sid": "s1", "origin": "source", "text": a}], "result": ra or res("Đ", "Đúng")},
            {"part": "b", "steps": [{"sid": "s1", "origin": "source", "text": b}], "result": res("S", "Sai")}], **kw}
    old = "Lời giải. a) Ta có AB=1. b) Vì AB<2 nên sai."
    kinds = lambda r, o=old: {e[0] for e in check(r, item, o)[0]}
    assert kinds(row("Ta có $AB=1$.".replace("$", ""), "Vì AB<2 nên sai.")) == set()
    assert kinds(row("Ta có AB=2.", "Vì AB<2 nên sai.")) >= {"khong-nguyen-van"}
    assert "mat-chu-nguon" in kinds(row("Ta có AB=1.", "nên sai."))
    assert "sai-thu-tu-hoac-chong-nhau" in kinds(row("Vì AB<2 nên sai.", "Ta có AB=1."))
    assert "sai-thu-tu-hoac-chong-nhau" not in kinds(row("Vì AB<2 nên sai.", "Ta có AB=1.", thu_tu_nguon=["b", "a"]))
    gen = {"origin": "source", "value": "Đ", "text": "chữ tự viết"}
    assert "result-sinh-ra-nhan-source" in kinds(row("Ta có AB=1.", "Vì AB<2 nên sai.", ra=gen))
    r = row("Ta có AB=1.", "Vì AB<2 nên sai."); r["parts"].pop()
    assert "y-khong-khop-items" in kinds(r)
    r = row("Ta có AB=1.", "Vì AB<2 nên sai."); r["parts"][0]["chep_de"] = ["Đúng: AB=1."]
    assert kinds(r, old + " Đúng: AB=1.") == set()
    r["parts"][0]["chep_de"] = ["chữ lạ"]
    assert "chep_de-khong-nguyen-van" in kinds(r)
    print("selftest: 9/9 đạt")

def main():
    if "--selftest" in sys.argv:
        return selftest()
    arg = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    rev = arg("--rev")
    items = {d["id"]: d for f in (I / "items").glob("*.jsonl") for d in rows(f)}
    chep = {d["id"]: d["parts"] for d in rows(S / "worklist" / "legacy-chep.jsonl")}
    fix = effective()
    n = ok = nsteps = 0
    kinds, ids, gaps, detail, seen = collections.Counter(), collections.defaultdict(set), collections.Counter(), [], set()
    for lot, row in load(rev):
        n += 1
        rid = row["id"]
        nsteps += sum(len(p["steps"]) for p in row["parts"])
        it = items.get(rid)
        if it is None or rid in seen:
            err, g = [("id-la-hoac-trung", rid, lot)], {}
        else:
            err, g = check(row, it, fix.get(rid, it.get("solution")), chep.get(rid))
        seen.add(rid)
        gaps.update(g)
        ok += not err
        for k, a, d in err:
            kinds[k] += 1
            ids[k].add(rid)
            detail.append({"id": rid, "lot": lot, "kind": k, "at": a, "detail": d})
    print(f"check_verbatim v1.00 · {time.strftime('%F %T')} · bản {rev or 'trên đĩa'} · {n} dòng cu- · {nsteps} bước")
    print(f"bài đạt: {ok}/{n} · bài có lỗi: {n - ok} · nguồn chép PDF: {len(set(chep) & seen)}")
    print("| loại lỗi | số chỗ | số bài |")
    for k, v in kinds.most_common():
        print(f"| {k} | {v} | {len(ids[k])} |")
    print("| loại khoảng hở | số ký tự |")
    for k, v in gaps.most_common():
        print(f"| {k} | {v} |")
    if arg("--dump"):
        pathlib.Path(arg("--dump")).write_text(json.dumps(detail, ensure_ascii=False, indent=1))
    return 1 if detail else 0

if __name__ == "__main__":
    sys.exit(main())
