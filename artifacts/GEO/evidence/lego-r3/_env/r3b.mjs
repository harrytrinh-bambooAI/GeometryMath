import * as h from './lib.mjs';
import fs from 'node:fs';
const {run,check,note,api,open,say,act,gv,L,T,vis,txt,send,click,shot,mark,view,items}=h;
const N=JSON.parse(fs.readFileSync('nodes.json'));
const only=process.argv.slice(2); const go=async(tc,fn)=>{ if(!only.length||only.includes(tc)) await run(tc,fn); };
const CASES=[
 ['NEW-LUC-KG','C.VEC.LUC',/lực|hợp lực/i,['Cho em bài dùng vectơ tính hợp lực của ba lực trong hình chóp','bài cân bằng lực: vật treo bằng ba dây, tính lực căng mỗi dây','soạn bài hình không gian ứng dụng vectơ tính trọng lượng vật treo trên ba sợi dây','bài tổng hợp lực bằng vectơ']],
 ['NEW-LUC-OXYZ','O.VEC.LUC',/lực|hợp lực/i,['trong không gian Oxyz, tính hợp lực của hai lực','Oxyz: tính công sinh ra của lực làm vật di chuyển từ A đến B','bài toạ độ trong không gian về lực cân bằng']],
 ['NEW-KC-SS','C.KC.DT-SS',/song song/i,['tính khoảng cách giữa hai đường thẳng song song trong hình lập phương','khoảng cách giữa hai cạnh bên song song của lăng trụ đứng','hình chóp đáy hình vuông, tính khoảng cách hai đường thẳng song song AB và CD']],
 ['NEW-THUA-NHAN','C.VT.THUA-NHAN',/thừa nhận|xác định mặt phẳng/i,['qua ba điểm không thẳng hàng xác định được bao nhiêu mặt phẳng','bài về tính chất thừa nhận và cách xác định mặt phẳng','vì sao cái kiềng ba chân đứng vững']],
 ['NEW-DINH','E.DINH-VE-THEM',/vẽ thêm/i,['bài phải dựng thêm một đỉnh mới tính được','bài cần vẽ thêm một điểm để tạo hình bình hành','hình chóp, dựng thêm điểm ngoài đáy rồi tính khoảng cách']]];
let n=1;
for(const [tc,node,re,qs] of CASES) await go(tc,async()=>{ const set=new Set(N[node]); note('bài có nút trong kho',{node,so:set.size}); let i=0; for(const q of qs){ i++; const u=gv(n++); const p=await h.ui(u); await send(p,q); const tags={}; for(const f of ['M','H','D','Q','E','C','O']){ const t=await txt(p,'s2e4-lego-tag-'+f); if(t) tags[f]=t.replace(/\s+/g,' ').trim(); }
   const sid=new URL(p.url()).searchParams.get('p'); const v=(await api(u,'GET',`${L}/sessions/${sid}`)).j; const sug=v.suggestions.map(s=>s.code); const hit=sug.filter(c=>set.has(c));
   const understood=Object.values(tags).some(t=>re.test(t)); note('câu '+i,{q,tags,sug:sug.slice(0,6),hit:hit.slice(0,6),matched:v.matched,next:v.next?.question,reply:v.messages.at(-1)?.text});
   check(`câu ${i} hiểu đúng dạng`,understood,{q,tags,reply:v.messages.at(-1)?.text}); check(`câu ${i} ra bài đúng nút trong 5 bài đầu`,sug.slice(0,5).some(c=>set.has(c)),{q,sug:sug.slice(0,5),next:v.next?.question});
   await mark(p,(await vis(p,'s2e4-lego-tag-C'))?'s2e4-lego-layers':'s2e4-lego','cau-'+i,q.slice(0,50)); await h.closeAll(); if(n>40) n=1; } });
await go('NEW-COUNT',async()=>{ const u=gv(20); const p=await h.ui(u); await send(p,'Tôi muốn tạo bài tập với hình chóp'); const sid=new URL(p.url()).searchParams.get('p'); const v=(await api(u,'GET',`${L}/sessions/${sid}`)).j; note('câu hỏi + số bài theo lựa chọn',v.next); note('matched',v.matched); note('chữ trên màn',(await txt(p,'s2e4-lego')).slice(0,900)); await shot(p,'ui-hoi');
  for(const [pre,q] of [['l11d6-','hình chóp đáy hình vuông, SA vuông góc đáy, tính góc giữa hai mặt phẳng'],['cd6-','hình chóp tam giác, tính khoảng cách từ điểm đến mặt phẳng']]){ const s=await open(u); const all=[]; for(const qq of [q,'hình lăng trụ, tính thể tích','hình lập phương, khoảng cách giữa hai đường thẳng','góc nhị diện']){ const s2=await open(u); const r=await say(u,s2.id,qq); all.push(...(r.suggestions||[]).map(x=>x.code)); } const hit=[...new Set(all.filter(c=>c.startsWith(pre)))]; check(`gợi ý có bài lô ${pre}`,hit.length>0,hit.slice(0,8)); const r=await api(u,'GET',`${L}/items/${hit[0]}`); check(`${pre} mở được ${hit[0]}`,r.s===200,r.s); }
  const p2=await h.ui(gv(21)); await send(p2,'hình chóp đáy hình vuông, SA vuông góc đáy, tính góc giữa hai mặt phẳng'); const it=await items(p2); const c=it.find(x=>x.code.startsWith('l11d6-')||x.code.startsWith('cd6-')); if(c){ await T(p2,'s2e4-lego-item-'+c.code).click(); await p2.waitForTimeout(900); await mark(p2,'s2e4-lego-detail','ui-bai-lo-moi',c.code); } note('item lô mới mở trên màn',c); });
await h.quit();
