#!/usr/bin/env python3
"""Ảnh đề để đo AI nhận dạng ảnh (PLAN B11): cắt đúng một câu từ PDF gốc, làm xấu, đo số đo ảnh. Không gọi API.

Phiên bản: v1.00 · 2026-12-30 · (Dev BE) Justin
  python3 anh.py cat [--ma a,b] [--luong 4]        cắt; ảnh tu-dong vào RAW/cat-anh/ro/<mã>.png, ghi CAT-ANH.jsonl
  python3 anh.py cat-tay --ma X --trang N --hop x0,y0,x1,y1 [--trang M --hop ...]
        N = số thứ tự trang PDF (từ 1); hộp = điểm ảnh trên trang dựng 200 dpi (chính là RAW/cat-anh/trang/<mã>.png)
  python3 anh.py xau --ma a,b --kieu mo,nen --muc 1,3   (kiểu: thu-nho mo rung nghieng bong toi nen che; mức 1..3)
  python3 anh.py do [--tep a.png ...] [--ra DO-ANH.jsonl]   mặc định: mọi ảnh trong cat-anh/ro và cat-anh/xau
  python3 anh.py chuan-bi --tep anh.jpg --ra gui.jpg        như app: xoay theo EXIF, cạnh dài tối đa 2576, JPEG 0.9
  python3 anh.py selftest
Trạng thái cắt: tu-dong (đã qua mọi cổng) · can-cat-tay (nghi ngờ: xem trang/<mã>.png và nghi/<mã>.png) ·
loi (không có PDF) · cat-tay (người cắt). Chỉ thư mục ro/ được đem đo.
Lịch sử: v1.00 · 2026-12-30 · bản đầu · Justin
"""
import argparse, collections, glob, hashlib, html, json, math, os, random, re, subprocess, sys, tempfile, unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent
GEO = HERE.parents[2]  # artifacts/GEO
DPI = 200
S = DPI / 72
MAX_EDGE, MAX_TOKENS = 2576, 4784  # app: prepareImage.ts; mức ảnh của API: xem ANH.md
NGUONG_KHOP = 0.85


def raw_dir():
    """input-raw nằm ngoài git, ở repo chính (không ở worktree)."""
    if os.environ.get('GEO_RAW'):
        return Path(os.environ['GEO_RAW'])
    p = subprocess.run(['git', '-C', str(HERE), 'rev-parse', '--path-format=absolute', '--git-common-dir'],
                       capture_output=True, text=True, check=True).stdout.strip()
    return Path(p).parent / 'artifacts/GEO/materials/input-raw'


def jsonl(p):
    return [json.loads(l) for l in Path(p).read_text(encoding='utf-8').splitlines() if l.strip()] if Path(p).exists() else []


def ghi_jsonl(p, rows, khoa):
    """Gộp theo khoá (mỗi khoá một dòng), ghi nguyên tử."""
    k = lambda r: tuple(str(r.get(x)) for x in khoa)
    cu = {k(r): r for r in jsonl(p)}
    cu.update({k(r): r for r in rows})
    tmp = Path(str(p) + '.tmp')
    tmp.write_text(''.join(json.dumps(cu[x], ensure_ascii=False) + '\n' for x in sorted(cu)), encoding='utf-8')
    tmp.replace(p)


def items():
    out = {}
    for f in glob.glob(str(GEO / 'materials/input/items/*.jsonl')):
        for r in jsonl(f):
            out[r['id']] = r
    return out


# ---------- chữ trên trang ----------
def toks(s):
    return re.findall(r'[^\W\d_]+', unicodedata.normalize('NFC', s or '').lower())


def chu_de(it):
    """Chữ thường của đề (bỏ công thức và lệnh LaTeX) kèm phương án, ý."""
    phan = [it.get('stem') or ''] + [str(x) for x in (it.get('choices') or [])] + [str(x) for x in (it.get('parts') or [])]
    bo = lambda s: re.sub(r'\\[a-zA-Z]+', ' ', re.sub(r'\$[^$]*\$', ' ', re.sub(r'^\s*[A-Da-d][.)]\s', ' ', s)))
    return toks(' '.join(map(bo, phan))), toks(bo(phan[0]))


def do_khop(can, co):
    c = collections.Counter(co)
    return sum(min(n, c[w]) for w, n in collections.Counter(can).items()) / max(1, len(can))


def doc_bbox(pdf, a, b):
    """-> {trang: (rộng, cao, [(x0,y0,x1,y1,chữ)])}, đơn vị point."""
    x = subprocess.run(['pdftotext', '-f', str(a), '-l', str(b), '-bbox-layout', str(pdf), '-'],
                       capture_output=True, text=True, errors='replace').stdout
    out = {}
    for i, m in enumerate(re.finditer(r'<page width="([\d.]+)" height="([\d.]+)">(.*?)</page>', x, re.S)):
        ws = [(float(w[0]), float(w[1]), float(w[2]), float(w[3]), unicodedata.normalize('NFC', html.unescape(w[4])))
              for w in re.findall(r'<word xMin="([-\d.]+)" yMin="([-\d.]+)" xMax="([-\d.]+)" yMax="([-\d.]+)">(.*?)</word>', m[3])]
        out[a + i] = (float(m[1]), float(m[2]), ws)
    return out


def dong(words):
    """Gộp chữ thành dòng nhìn thấy: tâm chữ nằm trong dải của dòng đang mở."""
    rows = []
    for w in sorted(words, key=lambda w: ((w[1] + w[3]) / 2, w[0])):
        c = (w[1] + w[3]) / 2
        if rows and rows[-1]['lo'] <= c <= rows[-1]['hi']:
            r = rows[-1]
            r['w'].append(w)
            r['y0'], r['y1'] = min(r['y0'], w[1]), max(r['y1'], w[3])
        else:
            rows.append({'w': [w], 'y0': w[1], 'y1': w[3], 'lo': w[1], 'hi': w[3]})
    for r in rows:
        r['w'].sort()
        r['t'] = ' '.join(w[4] for w in r['w'])
    return rows


MOC = re.compile(r'^\W*(Câu|CÂU|Cau|Bài|BÀI|Ví\s?dụ|VÍ\s?DỤ|Ví\s?Dụ)\s*\d+')
DUNG = re.compile(r'(Lời\s+giải|Loi\s+giai|LỜI\s+GIẢI|Lời\s+Giải|Hướng\s+dẫn|HƯỚNG\s+DẪN|^\W*((?:Chọn|Chon)\s+[A-D]\b|Đáp\s+án|ĐÁP\s+ÁN|Đáp\s+số|Trả\s+lời|'
                  r'Giải\b|GIẢI\b|PHẦN\b|Phần\s+[I\d]|BẢNG|Bảng\s+đáp|Dạng\s+\d|DẠNG\s+\d|HẾT\b|-+\s*HẾT|II+\.\s))')
LO = re.compile(r'(?:Chọn|Chon)\s+[A-D]\b|Loi\s+giai|Lời\s+giải|LỜI\s+GIẢI|Hướng\s+dẫn\s+giải|Đáp\s+án|Đáp\s+số|Suy\s+ra|\bTa\s+có\b|\bVậy\b|⇒')


def than_trang(trang):
    """Bỏ đầu trang, chân trang (chữ lặp ở lề giữa các trang đang đọc, hoặc chỉ là số trang)."""
    rows = {p: dong(v[2]) for p, v in trang.items()}
    khoa = lambda t: re.sub(r'\d+', '', t).strip()
    le = lambda r, h: r['y1'] < 0.1 * h or r['y0'] > 0.9 * h
    dem = collections.Counter(k for p in rows for k in {khoa(r['t']) for r in rows[p] if le(r, trang[p][1])})
    return {p: [r for r in rows[p] if not (le(r, trang[p][1]) and (dem[khoa(r['t'])] >= 2 or not khoa(r['t'])
                or r['y0'] > 0.95 * trang[p][1]))] for p in rows}


def doan(trang, rows, p, i):
    """Từ mốc câu (trang p, dòng i) tới mốc / lời giải kế. -> (các mảnh (trang, y0, y1), dòng, hết_rõ)."""
    manh, lay = [], []
    for trang_so in (p, p + 1):
        if trang_so not in rows:
            break
        h = trang[trang_so][1]
        r = rows[trang_so]
        bat = i if trang_so == p else 0
        j = next((k for k in range(bat + (trang_so == p), len(r)) if MOC.search(r[k]['t']) or DUNG.search(r[k]['t'])), None)
        than = r[bat:j]
        y0 = r[i]['y0'] - 3 if trang_so == p else min([0.07 * h] + [x['y0'] - 3 for x in r[:1]])
        if trang_so == p and i:  # không lấy chân chữ của dòng trên
            y0 = max(y0, min(r[i - 1]['y1'], r[i]['y0']))
        y1 = r[j]['y0'] - 1.5 if j is not None else max([0.91 * h] + [x['y1'] + 2 for x in than])
        truoc = [w for x in r[:bat] for w in x['w']]
        sau = [w for x in r[j:] for w in x['w']] if j is not None else []
        trong = [w for x in than for w in x['w']]
        if than or (j is not None and trang_so != p and y1 - y0 > 40):  # trang sau có thể chỉ có hình
            if y1 > y0 + 4:
                manh.append((trang_so, max(0, y0), y1, j is None, truoc, sau, trong))
                lay += than
        if j is not None:
            return manh, lay, True
    return manh, lay, False


# ---------- ảnh ----------
def dung_trang(pdf, p, tam):
    out = Path(tam) / f'{hashlib.md5(str(pdf).encode()).hexdigest()[:10]}-{p}'
    if not out.with_suffix('.png').exists():
        subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-r', str(DPI), '-png', '-singlefile', str(pdf), str(out)], check=True, capture_output=True)
    return Image.open(out.with_suffix('.png')).convert('RGB')


def ghep(manh_anh):
    w = max(a.width for a in manh_anh)
    out = Image.new('RGB', (w, sum(a.height for a in manh_anh)), 'white')
    y = 0
    for a in manh_anh:
        out.paste(a, (0, y))
        y += a.height
    return out


def cat_lề(im, le=16):
    """Cắt bỏ viền trắng (chữ chìm mờ không tính); -> (ảnh, (x0, y0) đã bỏ)."""
    g = np.asarray(im.convert('L'))
    ys, xs = np.where(g < 190)
    if not len(ys):
        return im, (0, 0)
    box = (max(0, xs.min() - le), max(0, ys.min() - le), min(im.width, xs.max() + le), min(im.height, ys.max() + le))
    return im.crop(box), (box[0], box[1])


def vua(im):
    """Cạnh dài tối đa 2576, như app làm trước khi tải lên."""
    k = min(1, MAX_EDGE / max(im.size))
    return im if k == 1 else im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


NHAN = re.compile(r'^(?:([A-D])\s?\.|([a-d])\))')


def soat_dap_an(im, hang):
    """hang: các dòng chữ đã đổi sang điểm ảnh của im [[(x0,y0,x1,y1,chữ)]]. Xoá gạch chân dưới nhãn phương án,
    báo cờ khi một phương án trông khác các phương án còn lại (màu, khoanh, đậm) hoặc có nền tô."""
    a = np.array(im)
    co = []
    r, g, b = (a[..., k].astype(int) for k in range(3))
    if ((r > 200) & (g > 190) & (b < 130)).sum() > 300:
        co.append('nen-to-vang')
    nhan = []  # (chữ nhãn, hộp nhãn, các chữ của phương án)
    for ws in hang:
        for k, w in enumerate(ws):
            m = NHAN.match(w[4])
            if not m:
                continue
            x0, y0, x1, y1 = w[:4]
            if len(w[4]) > 2:  # nhãn dính liền nội dung: chỉ lấy phần "C."
                x1 = min(x1, x0 + 0.62 * (y1 - y0))
            sau = []
            for v in ws[k + 1:]:
                if NHAN.match(v[4]):
                    break
                sau.append(v)
            nhan.append((m[1] or m[2], (int(x0), int(y0), int(x1), int(y1)), sau))
    ink = lambda box: a[max(0, box[1]):box[3], max(0, box[0]):box[2]]
    # Gạch chân: nét thấp nhất dưới nhãn A-D thấp hơn hẳn đường chân chữ của các nhãn còn lại.
    day = []  # (hộp nhãn, độ sâu mực thấp nhất tính từ y0)
    for ten, (x0, y0, x1, y1), _ in nhan:
        h = y1 - y0
        phai = x0 + max(3, int((x1 - x0) * (1 if ten.isupper() else 0.5)))  # "b)": ngoặc thòng, chỉ xét chữ
        top = max(0, y1 - int(0.5 * h))
        band = a[top:min(a.shape[0], y1 + int(0.08 * h) + 1), x0:phai].min(axis=2)
        hit = np.nonzero((band < 200).sum(axis=1) >= 2)[0]
        if len(hit):
            day.append(((x0, y0, x1, y1), int(top + hit[-1] - y0)))
    gach = []
    if len(day) >= 3:
        chan = int(np.percentile([d for _, d in day], 25))
        for (x0, y0, x1, y1), d in day:
            if d - chan >= 3:
                gach.append(x0)
                a[y0 + chan + 2:y0 + d + 3, max(0, x0 - 6):x1 + 9] = 255
    if gach:
        co.append('da-xoa-gach-chan')
    if len(nhan) >= 3:
        def mau(box):
            c = ink(box).astype(int)
            if not c.size:
                return None
            toi = c.min(axis=2) < 170
            return ((c.max(axis=2) - c.min(axis=2) > 90) & toi).sum() / max(1, toi.sum()) if toi.sum() > 5 else None

        def vong(box):  # mực quanh nhãn (khoanh tròn)
            x0, y0, x1, y1 = box
            h = y1 - y0
            ngoai = (x0 - int(.45 * h), y0 - int(.2 * h), x1 + int(.2 * h), y1 + int(.2 * h))
            return (ink(ngoai).min(axis=2) < 170).sum() - (ink(box).min(axis=2) < 170).sum()

        def lech(v, nguong):
            v = [x for x in v if x is not None]
            return len(v) >= 3 and max(v) - float(np.median(v)) > nguong

        hop = [n[1] for n in nhan]
        if lech([mau(x) for x in hop], 0.3):
            co.append('mau-nhan-lech')
        noi = [mau((min(v[0] for v in s).__int__(), min(v[1] for v in s).__int__(), max(v[2] for v in s).__int__(),
                    max(v[3] for v in s).__int__())) if s else None for _, _, s in nhan]
        if lech(noi, 0.35):
            co.append('mau-noi-dung-lech')
        h = float(np.median([x[3] - x[1] for x in hop]))
        if lech([float(vong(x)) for x in hop], 2.5 * h):
            co.append('muc-quanh-nhan-lech')
    return Image.fromarray(a), co


CAN_HINH = re.compile(r'hình\s*(vẽ|bên|dưới|trên|sau\b|\d)|(như|trong|xem|khảo|theo)\s+hình(?!\s+(chóp|hộp|lăng|vuông|chữ|thang|bình|thoi|nón|trụ|cầu|tròn))|hình\s+minh', re.I)


def co_hinh(im, hang):
    """Có nét vẽ ngoài chữ cao liền ≥ 90 điểm ảnh."""
    g = np.array(im.convert('L'))
    for ws in hang:
        for x0, y0, x1, y1, _ in ws:
            g[max(0, int(y0) - 3):int(y1) + 4, max(0, int(x0) - 3):int(x1) + 4] = 255
    dam = (g < 150).sum(axis=1) > 1
    dai = best = trong = 0
    for d in dam:
        if d:
            dai += 1 + trong
            trong = 0
        else:
            trong += 1
            if trong > 6:
                dai = trong = 0
        best = max(best, dai)
    return best >= 90


# ---------- cắt ----------
def che_ngoai(full, k, truoc, sau, trong):
    """Tô trắng chữ của các dòng ngoài câu (dòng trên, 'Lời giải', câu kế) lọt vào vùng cắt, rồi dán lại chữ của câu."""
    out = full.copy()
    d = ImageDraw.Draw(out)
    hop = lambda w, le: (int(w[0] * k - le), int(w[1] * k - le), int(w[2] * k + le) + 1, int(w[3] * k + le) + 1)
    for w in truoc + sau:
        d.rectangle(hop(w, 3), fill='white')
    for w in sau:  # nền tô / khung màu của "Chọn X" rộng hơn chữ: xoá điểm ảnh có màu quanh đó, giữ nét đen
        x0, y0, x1, y1 = hop(w, 14)
        box = (max(0, x0), max(0, y0), min(out.width, x1), min(out.height, y1))
        if box[2] > box[0] and box[3] > box[1]:
            a = np.array(out.crop(box))
            a[a.max(axis=2).astype(int) - a.min(axis=2) > 60] = 255
            out.paste(Image.fromarray(a), box[:2])
    for w in trong:
        out.paste(full.crop(hop(w, 0)), hop(w, 0)[:2])
    return out


def mep_duoi(full, y0, y1, het_trang, them=0, chu=None):
    """-> (đáy cắt, còn bị cắt ngang nét). Cuối trang thì nới xuống tới khoảng trắng đầu tiên, tối đa 95,5% trang."""
    g = np.asarray(full.convert('L'))
    cham = lambda y: bool((g[max(y0, y - 2):y] < 110).any())
    if not cham(y1):
        return y1, False
    if chu is not None:  # lùi lên khoảng trắng ngay dưới chữ của câu: bỏ mẩu công thức của câu kế
        for y in range(y1 - 6, max(y0, chu, y1 - 60) - 1, -1):
            if not (g[y:y + 6] < 200).any():
                return y + 3, False
    gioi = int(0.955 * full.height) if het_trang else min(full.height, y1 + them)
    if gioi > y1:
        for y in range(y1, gioi):
            if not (g[y:y + 8] < 200).any():
                return y, False
    return y1, True


def mep_tren(full, y0):
    """Đầu trang sau: hình nằm cao hơn dòng chữ đầu thì nới lên tới khoảng trắng. -> (đỉnh cắt, còn bị cắt ngang nét)."""
    g = np.asarray(full.convert('L'))
    if not (g[y0:y0 + 2] < 110).any():
        return y0, False
    for y in range(y0, int(0.03 * full.height), -1):
        if not (g[y - 6:y] < 200).any():
            return y - 3, False
    return y0, True


def cat_mot(it, pdf, chu_trang, raw, tam, cache):
    ma = it['id']
    out = {'ma': ma, 'tep': None, 'trang_pdf': None, 'hop': None, 'trang_thai': 'loi', 'khop': 0.0, 'co': []}
    goc = raw / 'cat-anh'
    for d in ('ro', 'nghi', 'trang'):
        (goc / d / f'{ma}.png').unlink(missing_ok=True)
    if pdf.suffix.lower() != '.pdf' or not pdf.exists():
        out['co'] = ['khong-phai-pdf' if pdf.exists() else 'khong-co-tep']
        return out
    n = len(chu_trang)
    in_trang = int(it.get('page') or 1)
    can, can_stem = chu_de(it)
    tap = set(can_stem or can)
    diem = sorted(((len(tap & (chu_trang[p] | (chu_trang[p + 1] if p + 1 < n else set()))) / max(1, len(tap)), -abs(p + 1 - in_trang), p + 1)
                   for p in range(n)), reverse=True)
    ung = {p for d, _, p in diem[:8] if d >= 0.5} | ({in_trang} if in_trang <= n else set())
    tot = None
    for p in sorted(ung, key=lambda p: abs(p - in_trang)):
        khoi = (max(1, p - 1), min(n, p + 2))
        if khoi not in cache:
            tr = doc_bbox(pdf, *khoi)
            cache[khoi] = (tr, than_trang(tr))
        tr, rows = cache[khoi]
        for i, r in enumerate(rows.get(p, [])):
            if not MOC.search(r['t']):
                continue
            manh, lay, ro = doan(tr, rows, p, i)
            chu = toks(' '.join(x['t'] for x in lay))
            if not manh or not chu:
                continue
            k = do_khop(can_stem or can, chu)
            if k < 0.4:
                continue
            thua = len(chu) / max(1, len(can))
            key = (round(k, 2), round(do_khop(can, chu), 2), -abs(math.log(max(thua, .01))), -abs(p - in_trang))
            if tot is None or key > tot[0]:
                tot = (key, k, do_khop(can, chu), thua, len(chu), manh, lay, ro, tr, p)
    if tot is None:
        p = diem[0][2] if diem and diem[0][0] >= 0.6 else min(max(1, in_trang), max(1, n))
        dung_trang(pdf, p, tam).save(goc / 'trang' / f'{ma}.png')
        co = 'pdf-khong-co-lop-chu' if sum(map(len, chu_trang)) < 20 * n else 'khong-tim-thay-cau'
        return {**out, 'trang_thai': 'can-cat-tay', 'trang_pdf': p, 'co': [co]}

    _, khop, khop_pa, thua, n_chu, manh, lay, ro, tr, p = tot
    anh, hang, y_cong, hop = [], [], 0, []
    cham = False
    for so, y0, y1, het_trang, truoc, sau, trong in manh:
        goc_trang = dung_trang(pdf, so, tam)
        k = goc_trang.width / tr[so][0]
        full = che_ngoai(goc_trang, k, truoc, sau, trong)
        cu = min(full.height, int(y1 * k))
        dinh, cut_tren = int(y0 * k), False
        if anh:
            dinh, cut_tren = mep_tren(full, dinh)
            y0 = dinh / k
        cham |= cut_tren
        chu = int(max([w[3] * k for w in trong], default=cu))
        day, bi_cat = mep_duoi(full, dinh, cu, het_trang, them=60, chu=chu)
        # nới xuống mà đè lên tên điểm của hình (chữ hoa đơn) đã bị tô thì không tin được
        cham |= bi_cat or (day > cu and any(re.fullmatch(r"[A-Z]['′]?", w[4]) and cu - 40 < w[3] * k and w[1] * k < day for w in sau))
        a = full.crop((0, dinh, full.width, day))
        hop.append([so, 0, dinh, full.width, day])
        for r in lay:
            ws = [(w[0] * k, w[1] * k - dinh + y_cong, w[2] * k, w[3] * k - dinh + y_cong, w[4])
                  for w in r['w'] if y0 - 1 <= (w[1] + w[3]) / 2 <= y1 and r in _cua(tr, so, r)]
            if ws:
                hang.append(ws)
        y_cong += a.height
        anh.append(a)
    im, co = soat_dap_an(ghep(anh), hang)
    chu = ' '.join(r['t'] for r in lay)
    de = ' '.join([it.get('stem') or ''] + list(map(str, (it.get('choices') or []) + (it.get('parts') or []))))
    lo = sorted({re.sub(r'\s+', ' ', m.group()) for m in LO.finditer(chu) if m.group().split()[0].lower() not in de.lower()})
    if lo:
        co.append('nghi-loi-giai:' + ','.join(lo))
    if n_chu > 1.5 * len(can) + 18:
        co.append('du-chu')
    if not ro:
        co.append('khong-ro-diem-ket')
    if it.get('format') == 'DS' and len(set(re.findall(r'(?<![\w])([a-d])\s?\)', chu))) < 4:
        co.append('thieu-nhan-y')
    if it.get('format') == 'TN' and len(set(re.findall(r'(?<![\w(])([A-D])\s?\.', chu))) < 4:
        co.append('thieu-nhan-phuong-an')
    if khop < NGUONG_KHOP or (len(can) > len(can_stem) and khop_pa < 0.75):
        co.append('khop-chu-thap')
    if cham:
        co.append('cham-mep')  # nét vẽ hay chữ chạm đường cắt dưới: hình có thể bị cụt
    hinh = co_hinh(im, hang)
    if not hinh and CAN_HINH.search(it.get('stem') or ''):  # đề nhắc tới hình mà ảnh không có
        co.append('khong-thay-hinh')
    im, (dx, dy) = cat_lề(im)
    if im.height < 60:
        co.append('anh-qua-thap')
    xau = [c for c in co if c != 'da-xoa-gach-chan']
    tt = 'can-cat-tay' if xau else 'tu-dong'
    tep = goc / ('nghi' if xau else 'ro') / f'{ma}.png'
    vua(im).save(tep, optimize=True)
    if xau:
        dung_trang(pdf, manh[0][0], tam).save(goc / 'trang' / f'{ma}.png')
    return {'ma': ma, 'tep': str(tep.relative_to(raw)), 'trang_pdf': manh[0][0], 'trang_in': in_trang, 'hop': hop,
            'trang_thai': tt, 'khop': round(khop, 3), 'khop_ca_phuong_an': round(khop_pa, 3), 'co_hinh': hinh, 'co': co}


def _cua(tr, so, r):
    """Dòng r có thuộc trang so không (hai trang có thể trùng toạ độ y)."""
    return [r] if r['w'][0] in tr[so][2] else []


def cat_pdf(viec):
    rel, its, raw = viec
    raw = Path(raw)
    pdf = raw / rel
    chu_trang = []
    if pdf.exists() and pdf.suffix.lower() == '.pdf':
        t = subprocess.run(['pdftotext', str(pdf), '-'], capture_output=True, text=True, errors='replace').stdout
        chu_trang = [set(toks(x)) for x in t.split('\f')]
        if chu_trang and not chu_trang[-1]:
            chu_trang.pop()
    out, cache = [], {}
    with tempfile.TemporaryDirectory() as tam:
        for it in its:
            try:
                out.append(cat_mot(it, pdf, chu_trang, raw, tam, cache))
            except Exception as e:
                out.append({'ma': it['id'], 'tep': None, 'trang_pdf': None, 'hop': None, 'trang_thai': 'loi', 'khop': 0.0,
                            'co': [f'{type(e).__name__}: {e}'[:200]]})
    return out


def lenh_cat(a):
    raw, kho = raw_dir(), items()
    mas = a.ma or list(json.loads((HERE / 'HINH-489.json').read_text(encoding='utf-8')))
    for d in ('ro', 'nghi', 'trang'):
        (raw / 'cat-anh' / d).mkdir(parents=True, exist_ok=True)
    if not a.ma:  # chạy cả lô không ghi đè ảnh người đã cắt tay
        tay = {x['ma'] for x in jsonl(HERE / 'CAT-ANH.jsonl') if x['trang_thai'] == 'cat-tay'}
        mas = [m for m in mas if m not in tay]
    nhom = collections.defaultdict(list)
    for m in mas:
        nhom[kho[m]['file']].append(kho[m])
    viec = sorted(((f, v, str(raw)) for f, v in nhom.items()), key=lambda x: -len(x[1]))
    with ProcessPoolExecutor(a.luong) as pool:
        for rows in pool.map(cat_pdf, viec):
            ghi_jsonl(HERE / 'CAT-ANH.jsonl', rows, ('ma',))
    r = {x['ma']: x for x in jsonl(HERE / 'CAT-ANH.jsonl')}
    print(f'{len(mas)} mã:', dict(collections.Counter(r[m]['trang_thai'] for m in mas)))
    print('cờ:', dict(collections.Counter(c.split(':')[0] for m in mas for c in r[m]['co']).most_common()))


def lenh_cat_tay(a):
    if len(a.ma or []) != 1 or not a.trang or len(a.trang) != len(a.hop or []):
        sys.exit('cat-tay cần đúng một --ma, và số --trang bằng số --hop')
    raw, ma = raw_dir(), a.ma[0]
    pdf = raw / items()[ma]['file']
    with tempfile.TemporaryDirectory() as tam:
        manh, hop = [], []
        for p, h in zip(a.trang, a.hop):
            box = tuple(int(x) for x in h.split(','))
            full = dung_trang(pdf, p, tam)
            if len(box) != 4 or not (0 <= box[0] < box[2] <= full.width and 0 <= box[1] < box[3] <= full.height):
                sys.exit(f'hộp {h} không nằm trong trang {full.size}')
            manh.append(full.crop(box))
            hop.append([p, *box])
        tep = raw / 'cat-anh/ro' / f'{ma}.png'
        tep.parent.mkdir(parents=True, exist_ok=True)
        vua(ghep(manh)).save(tep, optimize=True)
    ghi_jsonl(HERE / 'CAT-ANH.jsonl', [{'ma': ma, 'tep': str(tep.relative_to(raw)), 'trang_pdf': a.trang[0], 'hop': hop,
                                       'trang_thai': 'cat-tay', 'khop': None, 'co': []}], ('ma',))
    print(tep)


# ---------- làm xấu ----------
KIEU = ('thu-nho', 'mo', 'rung', 'nghieng', 'bong', 'toi', 'nen', 'che')


def lam_xau(im, kieu, muc, hat):
    """-> (ảnh, tham số, chất lượng JPEG hoặc None). Cùng hạt giống thì ra cùng ảnh."""
    rnd = random.Random(hat)
    w, h = im.size
    i = muc - 1
    if kieu == 'thu-nho':
        k = (0.6, 0.45, 0.3)[i]
        return im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.BILINEAR), {'ti_le': k}, None
    if kieu == 'mo':
        r = (1.2, 2.2, 3.5)[i]
        return im.filter(ImageFilter.GaussianBlur(r)), {'ban_kinh': r}, None
    if kieu == 'rung':
        n = (5, 9, 15)[i]
        goc = rnd.uniform(0, 180)
        a = np.asarray(im, np.float32)
        acc = np.zeros_like(a)
        pad = n
        b = np.pad(a, ((pad, pad), (pad, pad), (0, 0)), mode='edge')
        for t in np.linspace(-(n - 1) / 2, (n - 1) / 2, n):
            dx, dy = round(t * math.cos(math.radians(goc))), round(t * math.sin(math.radians(goc)))
            acc += b[pad + dy:pad + dy + h, pad + dx:pad + dx + w]
        return Image.fromarray((acc / n).astype(np.uint8)), {'dai': n, 'huong_do': round(goc, 1)}, None
    if kieu == 'nghieng':
        do = (2, 5, 10)[i] * rnd.choice((-1, 1))
        lech = (0.015, 0.04, 0.08)[i]
        # bốn góc đích: co một cạnh trên hoặc dưới để giả máy ảnh chụp chéo
        tren = rnd.random() < 0.5
        d = lech * w
        goc4 = [(d, 0), (w - d, 0), (w, h), (0, h)] if tren else [(0, 0), (w, 0), (w - d, h), (d, h)]
        A, B = [], []
        for (X, Y), (x, y) in zip(goc4, [(0, 0), (w, 0), (w, h), (0, h)]):
            A += [[X, Y, 1, 0, 0, 0, -x * X, -x * Y], [0, 0, 0, X, Y, 1, -y * X, -y * Y]]
            B += [x, y]
        he = np.linalg.solve(np.array(A, float), np.array(B, float))
        out = im.transform((w, h), Image.PERSPECTIVE, tuple(he), Image.BICUBIC, fillcolor=(235, 235, 232))
        out = out.rotate(do, Image.BICUBIC, expand=True, fillcolor=(235, 235, 232))
        return out, {'xoay_do': do, 'co_canh': lech, 'canh': 'tren' if tren else 'duoi'}, None
    if kieu == 'bong':
        dam = (0.35, 0.55, 0.72)[i]
        goc = rnd.uniform(0, 360)
        xs, ys = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h))
        v = xs * math.cos(math.radians(goc)) + ys * math.sin(math.radians(goc))
        cat = rnd.uniform(-0.2, 0.2)
        he = 1 - dam / (1 + np.exp(-(v - cat) * 12))
        return Image.fromarray((np.asarray(im) * he[..., None]).astype(np.uint8)), {'dam': dam, 'huong_do': round(goc, 1)}, None
    if kieu == 'toi':
        k = (0.55, 0.35, 0.18)[i]
        nhieu = (3, 6, 10)[i]
        a = np.asarray(im, np.float32) * k + np.random.default_rng(hat).normal(0, nhieu, (h, w, 1))
        return Image.fromarray(a.clip(0, 255).astype(np.uint8)), {'he_so_sang': k, 'nhieu': nhieu}, None
    if kieu == 'nen':
        q = (30, 15, 7)[i]
        return im, {'chat_luong': q}, q
    if kieu == 'che':
        f = (0.06, 0.12, 0.2)[i]
        cw, ch = round(w * math.sqrt(f)), round(h * math.sqrt(f))
        # che trên vùng có mực, để mức che có nghĩa
        g = np.asarray(im.convert('L'))
        ys, xs = np.where(g < 150)
        if len(ys):
            k = rnd.randrange(len(ys))
            x0, y0 = int(xs[k]) - cw // 2, int(ys[k]) - ch // 2
        else:
            x0, y0 = rnd.randrange(max(1, w - cw)), rnd.randrange(max(1, h - ch))
        x0, y0 = max(0, min(x0, w - cw)), max(0, min(y0, h - ch))
        out = im.copy()
        ImageDraw.Draw(out).rectangle((x0, y0, x0 + cw - 1, y0 + ch - 1), fill=(128, 118, 108))
        return out, {'vung_che': [x0, y0, x0 + cw, y0 + ch], 'phan_dien_tich': f}, None
    raise ValueError(kieu)


def xau_mot(tep, ma, kieu, muc, ra_dir):
    hat = int(hashlib.sha256(f'{ma}|{kieu}|{muc}'.encode()).hexdigest()[:8], 16)
    out, ts, q = lam_xau(Image.open(tep).convert('RGB'), kieu, muc, hat)
    ra = Path(ra_dir) / f'{ma}__{kieu}{muc}.{"jpg" if q else "png"}'
    vua(out).save(ra, **({'quality': q} if q else {}))
    return {'ma': ma, 'kieu': kieu, 'muc': muc, 'tep': str(ra), 'hat': hat, 'tham_so': ts}


def lenh_xau(a):
    raw = raw_dir()
    if not a.ma or set(a.kieu) - set(KIEU) or set(map(int, a.muc)) - {1, 2, 3}:
        sys.exit(f'xau cần --ma, --kieu trong {",".join(KIEU)}, --muc 1..3')
    ra = raw / 'cat-anh/xau'
    ra.mkdir(parents=True, exist_ok=True)
    rows = []
    for ma in a.ma:
        goc = raw / 'cat-anh/ro' / f'{ma}.png'
        if not goc.exists():
            sys.exit(f'{ma}: chưa có ảnh rõ {goc}')
        for k in a.kieu:
            for m in map(int, a.muc):
                r = xau_mot(goc, ma, k, m, ra)
                rows.append({**r, 'tep': str(Path(r['tep']).relative_to(raw))})
    ghi_jsonl(HERE / 'XAU.jsonl', rows, ('ma', 'kieu', 'muc'))
    print(f'{len(rows)} ảnh xấu vào {ra}')


# ---------- số đo ----------
def co_api(w, h):
    """Cỡ ảnh model thật sự xử lý (mức độ phân giải cao): cạnh ≤ 2576 và ≤ 4784 ô 28×28. Theo tài liệu, xem ANH.md."""
    def vua_khit(w, h):
        return math.ceil(w / 28) * 28 <= MAX_EDGE and math.ceil(h / 28) * 28 <= MAX_EDGE and math.ceil(w / 28) * math.ceil(h / 28) <= MAX_TOKENS
    if vua_khit(w, h):
        return w, h
    if h > w:
        y, x = co_api(h, w)
        return x, y
    lo, hi = 1, w
    while lo + 1 < hi:
        mid = (lo + hi) // 2
        lo, hi = (mid, hi) if vua_khit(mid, max(round(mid * h / w), 1)) else (lo, mid)
    return lo, max(round(lo * h / w), 1)


def mat_na_muc(g):
    nen = np.asarray(Image.fromarray(g).filter(ImageFilter.BoxBlur(15)), np.int16)
    return g.astype(np.int16) < nen - np.maximum(8, nen * 0.12)


def cao_chu(m):
    """Chiều cao trung vị của các mảng mực liền nhau (xấp xỉ chiều cao chữ thường), tính theo đoạn ngang."""
    d = np.diff(np.pad(m.astype(np.int8), ((0, 0), (1, 1))), axis=1)
    ys, xs = np.nonzero(d == 1)
    xe = np.nonzero(d == -1)[1]
    cha = list(range(len(ys)))

    def goc(i):
        while cha[i] != i:
            cha[i] = cha[cha[i]]
            i = cha[i]
        return i
    dau = np.searchsorted(ys, np.arange(m.shape[0] + 1))
    xs_l, xe_l = xs.tolist(), xe.tolist()
    for y in range(1, m.shape[0]):
        j, jh = dau[y - 1], dau[y]
        for i in range(dau[y], dau[y + 1]):
            while j < jh and xe_l[j] < xs_l[i]:
                j += 1
            k = j
            while k < jh and xs_l[k] <= xe_l[i]:
                cha[goc(k)] = goc(i)
                k += 1
    hop = {}
    for i, y in enumerate(ys.tolist()):
        h = hop.setdefault(goc(i), [y, y, xs_l[i], xe_l[i], 0])
        h[1], h[2], h[3], h[4] = y, min(h[2], xs_l[i]), max(h[3], xe_l[i]), h[4] + xe_l[i] - xs_l[i]
    cao = [y1 - y0 + 1 for y0, y1, x0, x1, n in hop.values() if 4 <= y1 - y0 + 1 <= 120 and x1 - x0 <= 4 * (y1 - y0 + 1) and n >= 8]
    return float(np.median(cao)) if cao else None


def goc_nghieng(m):
    """Góc (độ) làm các dòng chữ tụ lại nhiều nhất trên trục y; dương = dòng chữ đi xuống về bên phải."""
    ys, xs = np.nonzero(m)
    if len(ys) < 50:
        return None
    if len(ys) > 40000:
        k = np.random.default_rng(0).choice(len(ys), 40000, replace=False)
        ys, xs = ys[k], xs[k]

    def diem(a):
        t = np.round(ys - xs * math.tan(math.radians(a))).astype(np.int64)
        c = np.bincount(t - t.min()).astype(float)
        return float((c * c).sum())
    tho = max(np.arange(-20, 20.1, 1.0), key=diem)
    return round(float(max(np.arange(tho - 1, tho + 1.01, 0.1), key=diem)), 1)


def exif_may(im):
    """Chỉ bốn thông số chụp; không đọc GPS, không đọc số máy."""
    try:
        e = im.getexif().get_ifd(0x8769)
    except Exception:
        e = {}
    so = lambda t: None if e.get(t) is None else round(float(e[t] if not isinstance(e[t], tuple) else e[t][0]), 6)
    return {'tieu_cu_mm': so(0x920A), 'tieu_cu_35mm': so(0xA405), 'iso': so(0x8827), 'toc_do_chup_s': so(0x829A)}


def do_anh(tep):
    goc = Image.open(tep)
    ex = exif_may(goc)
    im = vua(ImageOps.exif_transpose(goc).convert('RGB'))  # đúng ảnh app sẽ gửi
    g = np.asarray(im.convert('L'))
    f = g.astype(np.float32)
    lap = -4 * f[1:-1, 1:-1] + f[:-2, 1:-1] + f[2:, 1:-1] + f[1:-1, :-2] + f[1:-1, 2:]
    m = mat_na_muc(g)
    o = []
    for hang_l, hang_m in zip(np.array_split(lap, 4), np.array_split(m[1:-1, 1:-1], 4)):
        for ol, om in zip(np.array_split(hang_l, 4, axis=1), np.array_split(hang_m, 4, axis=1)):
            if om.size and om.mean() > 0.005:  # ô trắng không tính
                o.append(float(ol.var()))
    w_api, h_api = co_api(*im.size)
    cao = cao_chu(m)
    p1, p99 = np.percentile(g, (1, 99))
    return {'tep': str(tep), 'rong': goc.width, 'cao': goc.height, 'byte': Path(tep).stat().st_size,
            'rong_gui': im.width, 'cao_gui': im.height, 'rong_api': w_api, 'cao_api': h_api,
            'token_anh': math.ceil(w_api / 28) * math.ceil(h_api / 28),
            'chu_cao_px': cao, 'chu_cao_px_api': None if cao is None else round(cao * w_api / im.width, 1),
            'net_ca_anh': round(float(lap.var()), 1), 'net_o_kem_nhat': round(min(o), 1) if o else None,
            'tuong_phan': round(float(p99 - p1), 1), 'do_sang': round(float(g.mean()), 1),
            'goc_nghieng_do': goc_nghieng(m), **ex}


def lenh_do(a):
    raw = raw_dir()
    teps = [Path(t).resolve() for t in a.tep] if a.tep else sorted((raw / 'cat-anh/ro').glob('*.png')) + sorted((raw / 'cat-anh/xau').glob('*.*'))
    with ProcessPoolExecutor(a.luong) as pool:
        rows = list(pool.map(do_anh, teps, chunksize=4))
    for r in rows:
        if Path(r['tep']).is_relative_to(raw):
            r['tep'] = str(Path(r['tep']).relative_to(raw))
    ghi_jsonl(a.ra or HERE / 'DO-ANH.jsonl', rows, ('tep',))
    print(f'{len(rows)} ảnh đã đo -> {a.ra or HERE / "DO-ANH.jsonl"}')


def chuan_bi(tep, ra):
    im = ImageOps.exif_transpose(Image.open(tep)).convert('RGB')
    vua(im).save(ra, **({'quality': 90} if str(ra).lower().endswith(('.jpg', '.jpeg')) else {}))


# ---------- tự thử ----------
def pdf_thu(path, trang):
    """PDF tối thiểu: trang = [[(x, y_từ_trên, chữ)], ...], khổ 595×842, Helvetica, chỉ ASCII."""
    objs = ['<< /Type /Catalog /Pages 2 0 R >>', None, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    kids = []
    for ds in trang:
        s = ''.join(f'BT /F1 12 Tf {x} {842 - y} Td ({t.replace("(", chr(92) + "(").replace(")", chr(92) + ")")}) Tj ET\n' for x, y, t in ds)
        objs.append(f'<< /Length {len(s)} >>\nstream\n{s}endstream')
        objs.append(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents {len(objs)} 0 R >>')
        kids.append(f'{len(objs)} 0 R')
    objs[1] = f'<< /Type /Pages /Kids [{" ".join(kids)}] /Count {len(kids)} >>'
    out, vi_tri = '%PDF-1.4\n', []
    for i, o in enumerate(objs, 1):
        vi_tri.append(len(out))
        out += f'{i} 0 obj\n{o}\nendobj\n'
    x = len(out)
    out += f'xref\n0 {len(objs) + 1}\n0000000000 65535 f \n' + ''.join(f'{v:010d} 00000 n \n' for v in vi_tri)
    out += f'trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{x}\n%%EOF\n'
    Path(path).write_text(out, encoding='latin-1')


def selftest():
    n = 0
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        raw = t / 'raw'
        for d in ('ro', 'nghi', 'trang'):
            (raw / 'cat-anh' / d).mkdir(parents=True)
        cau = lambda y, so, a: [(50, y, f'Cau {so}. Cho hinh chop {a} co day la hinh vuong canh bang hai.'),
                                (50, y + 22, 'Tinh the tich cua khoi chop da cho.'),
                                (50, y + 44, 'A. mot.'), (180, y + 44, 'B. hai.'), (310, y + 44, 'C. ba.'), (440, y + 44, 'D. bon.')]
        loigiai = [(250, 190, 'Loi giai'), (50, 212, 'Chon C. Vi the tich bang ba.')]
        pdf_thu(raw / 'd.pdf', [cau(100, 1, 'alpha') + [(50, 190, 'Cau 2. Cau khac hoan toan ve mat cau.')],
                                [(50, 750, 'Cau 3. Cho lang tru tam giac deu co canh day bang mot.')],
                                [(50, 80, 'Tinh khoang cach giua hai duong thang cheo nhau.')] + [(50, 140, 'Cau 4. Het.')]])
        de = lambda ma, stem, **k: {'id': ma, 'stem': stem, 'page': 9, 'format': 'TLN', 'has_figure': False, 'choices': [], 'parts': [], **k}
        its = [de('a', 'Cho hinh chop alpha co day la hinh vuong canh bang hai. Tinh the tich cua khoi chop da cho.', page=1,
                  format='TN', choices=['A. mot.', 'B. hai.', 'C. ba.', 'D. bon.']),
               de('b', 'Cho lang tru tam giac deu co canh day bang mot. Tinh khoang cach giua hai duong thang cheo nhau.', page=2),
               de('c', 'Mot de hoan toan khong co trong tai lieu nay, noi ve xac suat rut bi.'),
               de('h', 'Cho hinh chop alpha co day la hinh vuong canh bang hai. Tinh the tich cua khoi chop da cho.', has_figure=True)]
        r = {x['ma']: x for x in cat_pdf(('d.pdf', its, str(raw)))}
        assert r['a']['trang_thai'] == 'tu-dong' and r['a']['trang_pdf'] == 1 and r['a']['khop'] == 1.0, r['a']
        assert r['a']['hop'][0][4] < 190 * S, 'ảnh chạm sang câu kế'
        assert r['b']['trang_thai'] == 'tu-dong' and [h[0] for h in r['b']['hop']] == [2, 3], r['b']
        assert r['c']['trang_thai'] == 'can-cat-tay' and (raw / 'cat-anh/trang/c.png').exists() and not (raw / 'cat-anh/ro/c.png').exists()
        assert r['h']['trang_thai'] == 'tu-dong' and r['h']['co_hinh'] is False, r['h']
        r2 = cat_pdf(('d.pdf', [{**its[3], 'stem': its[3]['stem'] + ' (xem hinh ve).'.replace('hinh ve', 'hình vẽ')}], str(raw)))[0]
        assert 'khong-thay-hinh' in r2['co'], r2
        assert cat_pdf(('x.html', [de('d', 'x')], str(raw)))[0]['trang_thai'] == 'loi'
        n += 5
        # lời giải không lọt; đáp án gạch chân thì gạch bị xoá
        pdf_thu(raw / 'e.pdf', [cau(100, 1, 'beta') + loigiai])
        it = de('e', its[0]['stem'].replace('alpha', 'beta'), page=1, format='TN', choices=its[0]['choices'])
        r = cat_pdf(('e.pdf', [it], str(raw)))[0]
        assert r['trang_thai'] == 'tu-dong' and r['hop'][0][4] <= 190 * S, r
        n += 1
        pdf_thu(raw / 'g.pdf', [[(50, 760, 'Cau 5. Cho hinh chop gamma co day la hinh vuong canh bang hai.'), (50, 790, 'Tinh the tich cua khoi chop.')],
                                [(50, 40, 'Biet rang chieu cao bang ba lan canh day da cho.'), (50, 120, 'Cau 6. Het.')]])
        it = de('g', 'Cho hinh chop gamma co day la hinh vuong canh bang hai. Tinh the tich cua khoi chop. Biet rang chieu cao bang ba lan canh day da cho.', page=1)
        r = cat_pdf(('g.pdf', [it], str(raw)))[0]
        assert r['trang_thai'] == 'tu-dong' and r['hop'][0][4] > 790 * S and r['hop'][1][2] < 40 * S, r
        n += 1
        trang = Image.new('L', (100, 1000), 255)
        ImageDraw.Draw(trang).line((50, 800, 50, 930), fill=0, width=3)
        assert mep_duoi(trang, 700, 900, True) == (931, False) and mep_duoi(trang, 700, 900, False) == (900, True)
        assert mep_duoi(trang, 700, 960, False) == (960, False) and mep_duoi(trang, 700, 900, False, them=60) == (931, False)
        t2 = Image.new('L', (100, 1000), 255)
        ImageDraw.Draw(t2).rectangle((10, 880, 30, 899), fill=0)  # mẩu công thức của câu kế
        day, cut = mep_duoi(t2, 600, 890, False, them=60, chu=860)
        assert not cut and 866 <= day <= 880, day
        assert mep_duoi(trang, 600, 900, False, chu=690) == (900, True)  # nét liền: không có chỗ lùi
        che = che_ngoai(trang.convert('RGB'), 1, [(0, 790, 100, 840, 'x')], [(0, 900, 100, 990, 'y')], [(0, 830, 100, 840, 'z')]).convert('L')
        assert che.getpixel((50, 835)) == 0
        nen = Image.new('RGB', (100, 100), 'white')
        ImageDraw.Draw(nen).rectangle((10, 40, 60, 46), fill=(40, 220, 40))  # mép khung tô trên chữ của dòng sau
        assert che_ngoai(nen, 1, [], [(10, 55, 60, 70, 'Chon')], []).getpixel((30, 43)) == (255, 255, 255)
        assert che.getpixel((50, 800)) == 255 and che.getpixel((50, 870)) == 0 and che.getpixel((50, 920)) == 255
        t3 = Image.new('L', (100, 1000), 255)
        ImageDraw.Draw(t3).line((50, 60, 50, 200), fill=0, width=3)
        assert mep_tren(t3, 100)[1] is False and mep_tren(t3, 100)[0] < 60 and mep_tren(t3, 300) == (300, False)
        n += 1
        im = Image.new('RGB', (900, 120), 'white')
        d = ImageDraw.Draw(im)
        hang = [[]]
        for i, c in enumerate('ABCD'):
            x = 40 + i * 200
            d.text((x, 40), c + '.', fill='black', font_size=36)
            hang[0].append((x, 40, x + 34, 82, c + '.'))
        d.line((440, 80, 460, 80), fill='black', width=3)
        sach, co = soat_dap_an(im, hang)
        assert co == ['da-xoa-gach-chan'] and np.asarray(sach)[78:83, 440:475].min() == 255, co
        d.line((440, 80, 474, 80), fill='white', width=3)
        d.ellipse((425, 30, 495, 100), outline='red', width=4)
        assert 'muc-quanh-nhan-lech' in soat_dap_an(im, hang)[1]
        im = Image.new('RGB', (200, 260), 'white')
        d = ImageDraw.Draw(im)
        hang = []
        for i, c in enumerate('ABCD'):
            d.text((40, 20 + i * 52), c + '.', fill='black', font_size=36)
            hang.append([(40, 20 + i * 52, 74, 62 + i * 52, c + '.')])
        goc_d = np.asarray(im)[180:].copy()
        d.line((40, 112, 64, 112), fill='black', width=3)
        sach, co = soat_dap_an(im, hang)
        assert co == ['da-xoa-gach-chan'] and np.asarray(sach)[111:115, 40:66].min() == 255, co
        assert (np.asarray(sach)[180:] == goc_d).all()
        n += 3
        # làm xấu: cố định hạt giống, đúng loại tệp, che ghi toạ độ
        goc = raw / 'cat-anh/ro/a.png'
        for k in KIEU:
            x, y = xau_mot(goc, 'a', k, 2, t), Path(t) / 'lan2'
            y.mkdir(exist_ok=True)
            y = xau_mot(goc, 'a', k, 2, y)
            assert Path(x['tep']).read_bytes() == Path(y['tep']).read_bytes(), k
            n += 1
        ro = do_anh(goc)
        x0, y0, x1, y1 = xau_mot(goc, 'a', 'che', 3, t)['tham_so']['vung_che']
        assert 0 <= x0 < x1 and 0 <= y0 < y1
        mo = do_anh(xau_mot(goc, 'a', 'mo', 3, t)['tep'])
        assert mo['net_ca_anh'] < ro['net_ca_anh'] / 3 and do_anh(xau_mot(goc, 'a', 'toi', 3, t)['tep'])['do_sang'] < 70
        nho = do_anh(xau_mot(goc, 'a', 'thu-nho', 2, t)['tep'])
        assert 0.3 < nho['chu_cao_px'] / ro['chu_cao_px'] < 0.65, (ro['chu_cao_px'], nho['chu_cao_px'])
        xoay = t / 'xoay.png'
        Image.open(goc).rotate(-4, Image.BICUBIC, expand=True, fillcolor='white').save(xoay)
        assert abs(do_anh(xoay)['goc_nghieng_do'] - 4) <= 0.5, do_anh(xoay)['goc_nghieng_do']
        assert co_api(1075, 1520) == (1075, 1520) and co_api(3840, 2160) == (2576, 1449) and co_api(100, 100) == (100, 100)
        n += 5
        ex = Image.Exif()
        ex[0x0112] = 6
        ex[0x8769] = {0x920A: 4.2, 0x8827: 320}
        ex[0x8825] = {1: 'N'}
        Image.new('RGB', (3000, 1000), 'white').save(t / 'e.jpg', exif=ex.tobytes())
        e = do_anh(t / 'e.jpg')
        assert e['iso'] == 320 and abs(e['tieu_cu_mm'] - 4.2) < 1e-3 and e['toc_do_chup_s'] is None
        assert (e['rong_gui'], e['cao_gui']) == (859, 2576) and not any('gps' in k.lower() for k in e)
        chuan_bi(t / 'e.jpg', t / 'g.jpg')
        assert Image.open(t / 'g.jpg').size == (859, 2576) and not Image.open(t / 'g.jpg').getexif()
        n += 2
        ghi_jsonl(t / 'j', [{'ma': 'a', 'v': 1}], ('ma',))
        ghi_jsonl(t / 'j', [{'ma': 'a', 'v': 2}, {'ma': 'b', 'v': 3}], ('ma',))
        assert [x['v'] for x in jsonl(t / 'j')] == [2, 3]
        n += 1
    print(f'anh selftest: {n} ca đạt (cắt, không lẫn lời giải, ghép trang, gạch chân, khoanh, làm xấu cố định, số đo, EXIF)')


def main(argv=None):
    ds = lambda s: [x.strip() for x in s.split(',') if x.strip()]
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter, allow_abbrev=False)
    ap.add_argument('lenh', choices=['cat', 'cat-tay', 'xau', 'do', 'chuan-bi', 'selftest'])
    ap.add_argument('--ma', type=ds)
    ap.add_argument('--luong', type=int, default=4)
    ap.add_argument('--trang', type=int, action='append')
    ap.add_argument('--hop', action='append')
    ap.add_argument('--kieu', type=ds, default=list(KIEU))
    ap.add_argument('--muc', type=ds, default=['2'])
    ap.add_argument('--tep', nargs='+')
    ap.add_argument('--ra', type=Path)
    a = ap.parse_args(argv)
    if a.lenh == 'chuan-bi':
        if not a.tep or len(a.tep) != 1 or not a.ra:
            ap.error('chuan-bi cần --tep <một tệp> và --ra')
        return chuan_bi(a.tep[0], a.ra)
    {'cat': lenh_cat, 'cat-tay': lenh_cat_tay, 'xau': lenh_xau, 'do': lenh_do, 'selftest': lambda _: selftest()}[a.lenh](a)


if __name__ == '__main__':
    main()
