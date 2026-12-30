#!/usr/bin/env python3
"""phieu_gv.py: rút 70 câu vòng 3 (B12) cho thầy cô chấm, dựng PDF và bảng Excel.
Phiên bản: v1.00 · 2026-12-30 · (Delivery Lead) Jarvis Main
Dùng: python3 phieu_gv.py <thư mục ra, NGOÀI git>
Rút: mỗi dạng 10 câu (NB-TH 3, VD 4, VDC 3), random.Random('B12-GV-20261230'); câu lấy trong 206 câu ra được, không lọc theo kết quả QC.
Phiếu không ghi dạng, mức được xin hay kết quả QC. Bảng nối mã GVnn -> TSnnn: GV-B12-KHOA.json (không gửi thầy cô)."""
import json, os, sys, random, html, subprocess, re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
A = os.path.dirname(os.path.abspath(__file__)); W = os.path.abspath(A + '/../../../../..')
R = os.path.abspath(sys.argv[1]); os.makedirs(R, exist_ok=True)
Q = [json.loads(l) for l in open(A + '/QC-V3-B12.jsonl')]
r = random.Random('B12-GV-20261230'); chon = []
for d in sorted({q['dang'] for q in Q}):
    for m, n in (('NB-TH', 3), ('VD', 4), ('VDC', 3)):
        chon += r.sample(sorted(q['ma'] for q in Q if q['dang'] == d and q['muc_xin'] == m), n)
assert len(chon) == len(set(chon)) == 70
r.shuffle(chon); khoa = {f'GV{i:02d}': m for i, m in enumerate(chon, 1)}
json.dump({'phien_ban': 'v1.00', 'hat': 'B12-GV-20261230', 'cau': khoa}, open(A + '/GV-B12-KHOA.json', 'w'), ensure_ascii=False, indent=1)
LOAI = {'TN': 'Trắc nghiệm', 'DS': 'Đúng / sai', 'TLN': 'Trả lời ngắn', 'TL': 'Tự luận'}
def t(s): return re.sub(r'\s*\n\s*', '<br>', html.escape(s.strip(), quote=False))
def cau(g, m):
    c = json.load(open(f'{A}/runs/B12-V3-soan/out/{m}.json')); L = c['loai_cau']; nhieu = len(c['y']) > 1
    de = f'<p>{t(c["de"])}</p>'
    if c['lua_chon']: de += ''.join(f'<p class="y"><b>{k}.</b> {t(v)}</p>' for k, v in zip('ABCD', c['lua_chon']))
    if nhieu: de += ''.join(f'<p class="y"><b>{y["id"]})</b> {t(y["noi_dung"])}</p>' for y in c['y'])
    elif c['y'][0]['noi_dung']: de += f'<p>{t(c["y"][0]["noi_dung"])}</p>'
    giai = ''
    for y in c['y']:
        k = y['ket_qua']; v = k['gia_tri']
        if k['kieu'] == 'dung-sai': v = {'Đ': 'Đúng', 'S': 'Sai'}[v]
        giai += (f'<p class="yy"><b>Ý {y["id"]})</b></p>' if nhieu else '') + '<ol>' + ''.join(f'<li>{t(b)}</li>' for b in y['buoc']) + '</ol>'
        giai += f'<p class="da"><b>Đáp án:</b> {t(v) if v else "(chứng minh)"} · {t(k["cau_chot"])}</p>'
    return f'<section><h2>{g} · {LOAI[L]} · Lớp {c["lop"]}</h2><div class="de">{de}</div><h3>Lời giải của AI</h3>{giai}</section>'
KD = os.path.join(W, 'app/web/node_modules/katex/dist')
dau = '''<h1>70 câu hình học do AI soạn: phiếu đọc cho thầy cô</h1>
<p>Phiên bản: v1.00 · 30/12/2026 · Mọi đề, đáp án và lời giải trong phiếu do AI soạn 100%. Có thể có câu sai.</p>
<p><b>Cách chấm mỗi câu (khoảng 5 phút), ghi vào tệp Excel kèm theo:</b></p>
<ol><li>Đọc đề, ghi <b>mức độ</b> theo ý thầy cô trước khi xem lời giải.</li><li>Xem đáp án đúng hay sai.</li><li>Đọc từng bước lời giải: có bước nào sai hoặc nhảy cóc không.</li><li>Đề có đủ dữ kiện, có đúng chương trình hiện hành không.</li><li>Kết luận: dùng ngay, sửa nhỏ, hay không dùng. Sai chỗ nào thì ghi số bước.</li></ol>
<p><b>Ba mức độ:</b> <b>Nhận biết – thông hiểu:</b> dùng ngay một định nghĩa hay công thức, 1–2 bước. <b>Vận dụng:</b> ghép 2–3 bước quen. <b>Vận dụng cao:</b> có bước học sinh phải tự nghĩ ra, ghép nhiều kiến thức hoặc phải biện luận.</p>
<p>Hai thầy cô chấm riêng, xin không trao đổi trước khi nộp bảng.</p>'''
css = '''@page{size:A4;margin:14mm}body{font:10.5pt/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#1f2328;margin:0}h1{font-size:17pt}h2{font-size:12.5pt;color:#0b57a4;border-bottom:1px solid #d0d7de;padding-bottom:3px;margin:0 0 6px;break-after:avoid}h3{font-size:10.5pt;margin:10px 0 2px;color:#57606a;break-after:avoid}section{break-inside:avoid;margin:0 0 22px}p{margin:4px 0}.y{margin-left:14px}.yy{margin-top:8px;break-after:avoid}.de{background:#f6f8fa;padding:6px 10px;border-radius:4px}ol{margin:3px 0;padding-left:22px}li{margin:2px 0;break-inside:avoid}.katex{font-size:1.05em}.dau{break-after:page}'''
h = f'''<!doctype html><html lang="vi"><meta charset="utf-8"><title>70 câu AI soạn</title><link rel="stylesheet" href="file://{KD}/katex.min.css"><style>{css}</style>
<script src="file://{KD}/katex.min.js"></script><script src="file://{KD}/contrib/auto-render.min.js"></script><body><div class="dau">{dau}</div>{"".join(cau(g, m) for g, m in khoa.items())}
<script>renderMathInElement(document.body,{{delimiters:[{{left:"$$",right:"$$",display:true}},{{left:"$",right:"$",display:false}}],throwOnError:false}});
document.fonts.ready.then(()=>{{const n=[...document.querySelectorAll("section")];const w=document.createTreeWalker(document.body,4);let d=0;while(w.nextNode())if(!w.currentNode.parentElement.closest("script,.katex")&&w.currentNode.data.includes("$"))d++;document.documentElement.dataset.kiem=JSON.stringify({{cau:n.length,loi:document.querySelectorAll(".katex-error").length,conDola:d,tran:n.filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.querySelector("h2").textContent)}})}});</script></body></html>'''
H = R + '/phieu.html'; P = R + '/70-cau-AI-soan-phieu-doc-v1.00.pdf'; open(H, 'w').write(h)
C = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--window-size=690,1000', '--virtual-time-budget=20000', '--user-data-dir=' + R + '/.chrome']
dom = subprocess.run(C + ['--dump-dom', 'file://' + H], capture_output=True, text=True).stdout
print('kiểm công thức:', html.unescape(re.search(r'data-kiem="([^"]*)"', dom).group(1)))
subprocess.run(C + ['--no-pdf-header-footer', '--print-to-pdf=' + P, 'file://' + H], capture_output=True, check=True)
subprocess.run(['rm', '-rf', R + '/.chrome']); os.remove(H)
tr = subprocess.run(['pdftotext', '-layout', P, '-'], capture_output=True, text=True).stdout.split('\f')
dau_tr = {g: [i for i, x in enumerate(tr, 1) if re.search(rf'^\s*{g} · ', x, re.M)] for g in khoa}
print('trang:', len(tr) - 1, '· mã có đúng một tiêu đề:', sum(len(v) == 1 for v in dau_tr.values()))
print('câu dài hơn một trang:', [i for i, x in enumerate(tr[1:-1], 2) if not re.search(r'^\s*GV\d\d · ', x, re.M)])
wb = Workbook(); ws = wb.active; ws.title = 'Chấm'
cot = [('Mã', 8), ('Mức độ', 24), ('Đáp án', 12), ('Lời giải từng bước', 20), ('Đề đủ dữ kiện', 15), ('Đúng chương trình', 18), ('Kết luận', 16), ('Ghi chú (sai ở bước mấy, sửa thế nào)', 60)]
ws.append(['Người chấm:', '']); ws.append([c for c, _ in cot])
for g in khoa: ws.append([g])
vien = Border(*[Side(style='thin', color='D0D7DE')] * 4)
for i, (_, w) in enumerate(cot):
    ws.column_dimensions['ABCDEFGH'[i]].width = w; c = ws.cell(2, i + 1); c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='0B57A4'); c.alignment = Alignment(wrap_text=True, vertical='center')
for row in ws.iter_rows(min_row=3, max_row=72, max_col=8):
    for c in row: c.border = vien; c.alignment = Alignment(wrap_text=True, vertical='top')
for k, v in {'B': 'Nhận biết - thông hiểu,Vận dụng,Vận dụng cao', 'C': 'Đúng,Sai', 'D': 'Đúng,Có bước sai,Nhảy bước', 'E': 'Đủ,Thiếu,Thừa,Khó hiểu', 'F': 'Đúng,Ngoài chương trình', 'G': 'Dùng ngay,Sửa nhỏ,Không dùng'}.items():
    dv = DataValidation(type='list', formula1=f'"{v}"', allow_blank=True, showErrorMessage=True); ws.add_data_validation(dv); dv.add(f'{k}3:{k}72')
ws.freeze_panes = 'B3'; wb.save(R + '/70-cau-AI-soan-bang-cham-v1.00.xlsx'); print('xong', R)
