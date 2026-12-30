#!/usr/bin/env python3
"""K-GEOSOL321: kiểm bộ yêu cầu TD/TS. Chạy: python3 kiem_loi_ts.py [td|all]. Không in lời yêu cầu TS (chỉ in mã)."""
import json,sys,re,glob,os,difflib,collections,unicodedata
A=os.path.dirname(os.path.abspath(__file__))
SGK=os.environ.get('GEO_SGK','/Users/harry/IdeaProjects/GeometryMathSupport/artifacts/GEO/materials/input-raw/sgk')
D=['C.KC.DT-SS','C.MC.NOI','C.SS.DT-DT','C.VEC.LUC','C.VT.THUA-NHAN','O.MC','O.VEC']
def norm(s):
    s=unicodedata.normalize('NFD',s.lower().replace('đ','d'))
    return ' '.join(re.findall(r'\w+',''.join(c for c in s if not unicodedata.combining(c))))
def load(p): return [json.loads(l) for l in open(p)]
loi=[]
def check(c,msg):
    if not c: loi.append(msg)
TYPE={'TN':r'\b(trac nghiem|tn|trn|trac ngiem)\b','DS':r'\b(dung sai|d s|dung/sai)\b','TLN':r'\b(tra loi ngan|tln)\b','TL':r'\b(tu luan|tl)\b'}
sets={'TD':load(A+'/YEU-CAU-TD.jsonl')}
if sys.argv[1:]!=['td']: sets['TS']=load(A+'/YEU-CAU-TS.jsonl')
for ten,rs in sets.items():
    per,pre,w=(6,'TD',2) if ten=='TD' else (30,'TS',3)
    check(len(rs)==per*7,f'{ten}: {len(rs)} dòng')
    check([r['ma'] for r in rs]==[f'{pre}{i:0{w}d}' for i in range(1,len(rs)+1)],f'{ten}: mã sai')
    for d in D:
        x=[r for r in rs if r['dang']==d]; lc=collections.Counter(r['loai_cau'] for r in x); m=collections.Counter(r['muc'] for r in x)
        check(len(x)==per,f'{ten} {d}: {len(x)}')
        check(len(lc)==4 and (ten=='TD' or min(lc.values())>=5),f'{ten} {d}: loại {dict(lc)}')
        want={'NB-TH':2,'VD':3,'VDC':1} if ten=='TD' else {'NB-TH':10,'VD':13,'VDC':7}
        check(all(abs(m[k]-v)<=(1 if ten=='TD' else 2) for k,v in want.items()),f'{ten} {d}: mức {dict(m)}')
        print(ten,d,len(x),' '.join(f'{k}={lc[k]}' for k in TYPE),' '.join(f'{k}={m[k]}' for k in want))
    cu=sum(bool(re.search(r'\b(chuong trinh cu|ct cu)\b',norm(r['loi']))) for r in rs if r['dang']=='C.MC.NOI')
    check(cu==per//2,f'{ten}: C.MC.NOI ghi chương trình cũ {cu}/{per}')
    for r in rs:
        s=norm(r['loi'])
        check(set(r)=={'ma','dang','loai_cau','muc','loi'},r['ma']+': khoá')
        hit=[k for k,p in TYPE.items() if re.search(p,s)]
        check(hit==[r['loai_cau']],f"{r['ma']}: loại trong lời {hit} ≠ {r['loai_cau']}")
        check(not re.search(r'\b[CO]\.[A-Z]{2}',r['loi']),r['ma']+': có mã dạng')
        check(not re.search(r'\d\s*(cm|dm|mm|km|kg|n\b|m\b|°|độ)|=\s*-?\d|\(\s*-?\d+\s*;',r['loi']),r['ma']+': có số đo')
allr=[r for rs in sets.values() for r in rs]; n=[norm(r['loi']) for r in allr]; top=(0,'','')
for i in range(len(n)):
    for j in range(i):
        sm=difflib.SequenceMatcher(None,n[i],n[j],autojunk=False)
        if sm.quick_ratio()>top[0]:
            v=sm.ratio()
            if v>top[0]: top=(v,allr[i]['ma'],allr[j]['ma'])
check(top[0]<=0.8,f'giống nhau quá 80 %: {top}')
print(f'giống nhau cao nhất {top[0]:.3f} ({top[1]}, {top[2]})')
def sh(s,k=8):
    t=s.split(); return {' '.join(t[i:i+k]) for i in range(len(t)-k+1)}
book=set(); nb=0
for f in glob.glob(SGK+'/BAI-*.jsonl'):
    for b in load(f):
        for c in [b.get('de') or '']+(b.get('y') or []): book|=sh(norm(c)); nb+=1
check(nb>0,'không đọc được chữ sách')
trung=[r['ma'] for r in allr if sh(norm(r['loi']))&book]
check(not trung,f'trùng 8 chữ liền với sách: {trung}')
print(f'đối chiếu {nb} đoạn sách: {len(trung)} lời trùng 8 chữ liền')
q=sum(1 for r in allr if len(r['loi'])<70 or r['loi']==unicodedata.normalize('NFD',r['loi']) or re.search(r'\b(tn|tln|tl|vd|vdc|nb|th|mp|đt|dt|kc|k/c|mc)\b',r['loi'],re.I))
print(f'viết tắt / không dấu / rất ngắn: {q}/{len(allr)}')
print('\n'.join(loi) if loi else 'ĐẠT: 0 lỗi'); sys.exit(bool(loi))
