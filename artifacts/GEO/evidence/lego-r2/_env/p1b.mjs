import * as h from './lib.mjs';
const {run,check,note,api,open,say,gv,L,T,vis,txt,send,click,shot,mark,view}=h;
await run('037-gan-trung',async()=>{ const u=gv(33); const p=await h.ui(u); await h.draftUI(p); await click(p,'s2e4-lego-finalize'); await p.waitForTimeout(500);
  const count=async()=>{ const s=await open(u); await say(u,s.id,h.EX); const r=await say(u,s.id,h.ASK); return r.suggestions.filter(x=>x.code.startsWith('gv-')).map(x=>x.code); };
  const near=async()=>{ await click(p,'s2e4-lego-new'); await h.draftUI(p); await send(p,'đổi SA = a/2'); await T(p,'s2e4-edit').click(); await T(p,'s2e4-edit-input').fill('SA = a√3/2 .'); await click(p,'s2e4-accept'); let v=await view(u,p); note('đề sau sửa rất ít',v.draft.stem); if(!v.draft.solution){ await click(p,'s2e4-lego-solve'); await p.waitForTimeout(1500);} if(await T(p,'s2e4-lego-finalize').isEnabled().catch(()=>false)) await click(p,'s2e4-lego-finalize'); await p.waitForTimeout(800); return view(u,p); };
  let v=await near(); note('gần trùng', {dup:!!v.duplicate,saved:v.saved}); check('(gần y hệt) hiện thẻ so hai đề, chưa lưu',await vis(p,'s2e4-lego-duplicate')&&!v.saved); await mark(p,'s2e4-lego-duplicate','ui-gan-trung','so hai đề');
  if(await vis(p,'s2e4-lego-duplicate')){ const n0=await count(); await click(p,'s2e4-lego-save-anyway'); await p.waitForTimeout(900); v=await view(u,p); const n1=await count(); check('"Vẫn lưu bài mới" sinh đúng một bản',!!v.saved&&v.saved.added&&n1.length===n0.length+1,{n0,n1,saved:v.saved}); await mark(p,'s2e4-lego-saved','ui-van-luu','bản mới'); } });
await h.quit();
