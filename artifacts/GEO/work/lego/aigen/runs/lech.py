# lech.py <run soạn> <run chấm> <mã,mã…> → với từng mã: nhãn phiếu, nhãn người chấm, câu hỏi (đuôi đề), đáp án hai bên
# Phiên bản: v1.01 · 2026-12-29 · (Dev BE) Justin · Lịch sử: v1.01 · 2026-12-29 · phiếu theo meta.json của run soạn (bộ 100 hoặc T3) · Justin
import json, sys
A='artifacts/GEO/work/lego/aigen'
bo=json.load(open(f'{A}/runs/{sys.argv[1]}/meta.json')).get('bo')
ph={json.loads(l)['phieu']:json.loads(l) for l in open(f"{A}/PHIEU-{'T3' if bo=='t3' else '100'}.jsonl")}
for m in sys.argv[3].split(','):
    o=json.load(open(f'{A}/runs/{sys.argv[1]}/out/{m}.json')); c=json.load(open(f'{A}/runs/{sys.argv[2]}/out/{m}.json')); p=ph[m]
    cy={y['id']:y for y in c['y']}
    print(m, o['loai_cau'], '· dạng', p['dang'], '· cờ', c['co']['ma'])
    for y in p['y']:
        g=cy.get(y['id'],{}).get('nhan',{}); oy=next((z for z in o['y'] if z['id']==y['id']),{})
        print(f"   ý {y['id']}: phiếu {y['C'] or y['O']} | chấm {g.get('C') or g.get('O')} | soạn ra {oy.get('ket_qua',{}).get('gia_tri')} | chấm ra {cy.get(y['id'],{}).get('ket_qua',{}).get('gia_tri')} | {(oy.get('noi_dung') or '')[:110]}")
    print('   đề:', o['de'][-230:].replace('\n',' '))
