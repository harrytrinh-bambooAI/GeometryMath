import * as h from './lib.mjs';
const {run,check,note,api,open,say,act,gv,L,T,vis,txt,mark}=h;
await run('BUG-23-GV-khac',async()=>{ const u=gv(30,h.ORG2); const s=await open(u); await say(u,s.id,h.EX); await say(u,s.id,h.ASK); const r=(await act(u,s.id,'create')).j; const x=(await act(u,r.id,'accept',{})).j; await say(u,r.id,'đổi SA = a/2'); const a=(await act(u,r.id,'accept',{})).j; note('API draft của GV thứ 5 (cùng đề, đã có 3 đúng + 1 sai)',{src:a.draft?.solutionSource,confirmed:a.draft?.confirmed,threshold:a.draft?.threshold});
 const p=await h.ui(u,1440,'/gv/soan-de?p='+r.id); await T(p,'s2e4-lego-solution').waitFor(); const t=await txt(p,'s2e4-lego-solution'); check('GV khác KHÔNG thấy "đã được 3 thầy cô kiểm" sau khi có người báo sai',!/đã được 3 thầy cô kiểm/.test(t),t.slice(0,120)); await mark(p,'s2e4-lego-source','ui-gv-khac','đã bị báo sai mà vẫn xanh "3 thầy cô kiểm"'); });
await h.quit();
