import json,collections,subprocess
q="select json_build_object('code',code,'format',format,'labels',labels,'parts',parts)::text from lego_item"
o=subprocess.run(['/opt/homebrew/bin/psql','-X','-w','-h','127.0.0.1','-p','54329','-U','geo','-d','geo_dev','-qtA','-c',q],capture_output=True,text=True,timeout=40,stdin=subprocess.DEVNULL)
print(o.stderr[:300]); K=[json.loads(l) for l in o.stdout.splitlines() if l.strip()]
print(len(K)); print(json.dumps(K[0]['labels'],ensure_ascii=False)[:300]); print(json.dumps(K[0]['parts'],ensure_ascii=False)[:300])
def flat(o):
    if isinstance(o,dict):
        for v in o.values(): yield from flat(v)
    elif isinstance(o,list):
        for v in o: yield from flat(v)
    elif isinstance(o,str): yield o
B=[json.loads(l) for f in ('aigen/PHIEU-100.jsonl','aigen/PHIEU-T3.jsonl') for l in open(f)]
do=set(c for b in B for c in flat({'d':b['dang'],'y':b['y']}))
names={}
def nm(o):
    if isinstance(o,dict):
        c=o.get('code') or o.get('id'); n=o.get('name') or o.get('label') or o.get('ten')
        if isinstance(c,str) and isinstance(n,str): names[c]=n
        for v in o.values(): nm(v)
    elif isinstance(o,list):
        for v in o: nm(v)
import glob
for f in glob.glob('**/taxonomy.json',recursive=True)[:1]: nm(json.load(open(f)))
for pre in 'MHDQCO':
    c=collections.Counter()
    for k in K:
        for x in set(y for y in flat([k['labels'],k['parts']]) if y.startswith(pre+'.') and len(y)<30 and ' ' not in y): c[x]+=1
    mi=[(x,n,names.get(x)) for x,n in c.most_common() if x not in do]
    print(pre,'trong kho',len(c),'· có trong bộ đo',len(set(c)&do),'· bài chứa mã chưa đo:',sum(n for _,n,_ in mi),mi)
    if pre in 'MH': print('  ',[(x,n,names.get(x)) for x,n in c.most_common()])
print(collections.Counter(k['format'] for k in K)); print('160 phiếu',collections.Counter(b['loai_cau'] for b in B))
print('=====')
def ma(k): return set(y for y in flat([k['labels'],k['parts']]) if y[:2] in('M.','H.','D.','Q.','C.','O.') and len(y)<30 and ' ' not in y)
ok=[k for k in K if ma(k)<=do]; print('bài có MỌI mã đã đo',len(ok),len(K),round(100*len(ok)/len(K),1))
print('trong đó không phải tự luận',sum(k['format']!='TL' for k in ok))
moi=[k for k in ok if k['labels'].get('M')!='M.OXYZ' and k['format']!='TL']; print('và không Oxyz',len(moi))
T3=[json.loads(l) for l in open('aigen/PHIEU-T3.jsonl')]; print('T3 loại',collections.Counter(b['loai_cau'] for b in T3))
print('#####')
cnt=collections.Counter(c for b in B for c in set(flat({'d':b['dang'],'y':b['y']})) if c[:2] in('M.','H.','D.','Q.','C.','O.'))
kc=collections.Counter(c for k in K for c in ma(k))
print('mã kho',len(kc),'đo',sum(c in cnt for c in kc),'đo>=5',sum(cnt[c]>=5 for c in kc),'đo 1-4',sum(1<=cnt[c]<5 for c in kc))
print('chưa đo',[(c,n) for c,n in kc.most_common() if c not in cnt])
print('đo 1-4',[(c,cnt[c],kc[c]) for c in kc if 1<=cnt[c]<5])
def tup(l): return (l.get('H'),l.get('D'),l.get('Q'))
kt=collections.Counter(tup(k['labels']) for k in K); bt=set(tup(b['dang']) for b in B)
print('tổ hợp hình-đáy-quan hệ trong kho',len(kt),'đã đo',len(set(kt)&bt),'bài thuộc tổ hợp đã đo',sum(kt[t] for t in kt if t in bt), 'tổ hợp >=10 bài',sum(v>=10 for v in kt.values()),'trong đó đã đo',sum(v>=10 and t in bt for t,v in kt.items()))
def wil(k,n,z=1.96):
    p=k/n; d=1+z*z/n; c=p+z*z/2/n; h=z*(p*(1-p)/n+z*z/4/n/n)**.5; return round(100*(c-h)/d,1),round(100*(c+h)/d,1)
for n in (60,150,300,400): print(n,'93%:',wil(round(.9333*n),n),'0 sai -> cận trên',round(100-wil(n,n)[0],2))
