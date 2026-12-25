#!/usr/bin/env python3
"""check_solfix.py v1.00 · 2026-12-25 · kiểm tệp solfix/fix<N>.jsonl so với solfix/batch<N>.txt.
Mỗi dòng: {"id","status":"ok"|"khong-co-trong-nguon"|"khong-doc-duoc","solution":"<LaTeX, công thức trong $...$>","note":""}
Dùng: python3 check_solfix.py 1 [2 ...]   → exit 0 nếu không lỗi."""
import json,sys,re,os
H=os.path.dirname(os.path.abspath(__file__)); err=0
for n in sys.argv[1:]:
    want=[l.split('\t')[0] for l in open(f'{H}/batch{n}.txt',encoding='utf-8') if l.strip()]
    got={}
    p=f'{H}/fix{n}.jsonl'
    if os.path.exists(p):
        for k,l in enumerate(open(p,encoding='utf-8'),1):
            if not l.strip(): continue
            try: d=json.loads(l)
            except Exception as e: print(f'fix{n}:{k} JSON hỏng'); err+=1; continue
            got[d.get('id')]=d
    st={}
    for i in want:
        d=got.get(i)
        if not d: print(f'fix{n}: thiếu {i}'); err+=1; continue
        s=d.get('status'); st[s]=st.get(s,0)+1
        if s not in('ok','khong-co-trong-nguon','khong-doc-duoc'): print(f'{i}: status lạ {s}'); err+=1
        if s=='ok':
            t=d.get('solution') or ''
            if len(t)<80: print(f'{i}: lời giải quá ngắn'); err+=1
            if t.count('$')%2: print(f'{i}: dấu $ lẻ'); err+=1
            if 'chữ thô' in t or re.search('[\ue000-\uf8ff\ufffd]',t): print(f'{i}: còn chữ thô / ký tự hỏng'); err+=1
            if '$' not in t: print(f'{i}: không có công thức $…$'); err+=1
        elif not d.get('note'): print(f'{i}: status {s} phải có note'); err+=1
    for i in got:
        if i not in want: print(f'fix{n}: id thừa {i}'); err+=1
    print(f'lô {n}: cần {len(want)} · có {len(got)} · {st} · lỗi tích luỹ {err}')
sys.exit(1 if err else 0)
