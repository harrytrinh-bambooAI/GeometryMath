// BUG-LEGO-23: báo sai thì không còn nhãn xanh (bản nháp + bài kho có đáp số)
import * as h from './lib.mjs';
const {run,check,note,api,open,say,act,gv,L,T,vis,txt,mark}=h;
const WARN=/Có thầy cô báo sai, cần kiểm lại/, GREEN=/đã được \d+ thầy cô kiểm/;
const only=process.argv.slice(2); const go=async(tc,fn)=>{ if(!only.length||only.includes(tc)) await run(tc,fn); };
const state=async p=>p.evaluate(()=>{ const q=s=>document.querySelector(s); const l=q('[data-testid=s2e4-lego-source]'); const a=q('[data-testid=s2e4-lego-answer]'); const sol=q('[data-testid=s2e4-lego-solution]');
  return {label:l?.innerText.trim(),cls:l?.className,labelColor:l&&getComputedStyle(l).color,answerCls:a?.className??null,answerBg:a&&getComputedStyle(a).backgroundColor,block:sol?.innerText.split('\n').filter(x=>/thầy cô|báo sai|AI/i.test(x)).join(' | ')}; });
const look=async(p,who,{warn},name,label)=>{ await T(p,'s2e4-lego-solution').waitFor(); await p.waitForTimeout(900); const s=await state(p);
  if(warn){ check(`${who}: cảnh báo "Có thầy cô báo sai"`,WARN.test(s.label)&&/\bai\b/.test(s.cls),s); check(`${who}: không còn nhãn xanh`,!GREEN.test(s.block),s); check(`${who}: có bộ đếm n/3`,/\d\/3 thầy cô đã kiểm/.test(s.block),s); }
  else { check(`${who}: nhãn xanh "đã được 3 thầy cô kiểm"`,GREEN.test(s.label)&&/nguoi-dung/.test(s.cls),s); }
  if(s.answerCls!==null) check(`${who}: đáp số ${warn?'KHÔNG':''} xanh`,warn?/unchecked/.test(s.answerCls):!/unchecked/.test(s.answerCls),s);
  note(who,s); if(name) await mark(p,(await vis(p,'s2e4-lego-answer'))&&name.includes('dap-so')?'s2e4-lego-answer':'s2e4-lego-source',name,label||who); return s; };
// ---- bản nháp
async function draft(u,change,ex=h.EX,ask=h.ASK){ const s=await open(u); await say(u,s.id,ex); await say(u,s.id,ask); const r=(await act(u,s.id,'create')).j; if(change){ await say(u,r.id,change); await act(u,r.id,'accept',{}); } return r.id; }
const dpage=(u,id)=>h.ui(u,1440,'/gv/soan-de?p='+id);
const press=async(p,id)=>{ await T(p,'s2e4-lego-solution').waitFor(); await T(p,id).click(); await p.waitForTimeout(1200); };
async function scenario(tc,openPage,users,checks,change){ const [t1,t2,t3,rep,other]=users;
  for(const u of [t1,t2,t3].slice(0,checks)){ const p=await openPage(u); await T(p,'s2e4-lego-solution').waitFor(); const b=T(p,'s2e4-lego-check'); if(await b.count()&&await b.isEnabled()) await press(p,'s2e4-lego-check'); note('GV xác nhận',(await state(p)).block); await h.closeAll(); } }
await go('BUG-23-nhap-du3',async()=>{ const u=[1,2,3,4,5].map(n=>gv(n)); const ids=[]; for(const x of u) ids.push(await draft(x,'đổi SA = a/2')); const pg=x=>dpage(x,ids[u.indexOf(x)]);
  await scenario('a',pg,u,3); let p=await pg(u[3]); await look(p,'GV4 trước khi báo',{warn:false},'1-truoc-xanh','đủ 3 người kiểm');
  await press(p,'s2e4-lego-report'); await look(p,'GV4 ngay sau Báo sai',{warn:true},'2-nguoi-bao','người báo');
  await p.reload(); await look(p,'GV4 tải lại',{warn:true},'3-nguoi-bao-tai-lai','người báo, tải lại');
  p=await pg(u[4]); await look(p,'GV5 (tài khoản khác)',{warn:true},'4-gv-khac','GV khác'); await p.reload(); await look(p,'GV5 tải lại',{warn:true});
  p=await pg(u[0]); await look(p,'GV1 (đã kiểm đúng)',{warn:true},'5-gv1','GV đã kiểm đúng'); });
await go('BUG-23-nhap-chua-du',async()=>{ const u=[6,7,8].map(n=>gv(n)); const ids=[]; for(const x of u) ids.push(await draft(x,null)); const pg=x=>dpage(x,ids[u.indexOf(x)]);
  let p=await pg(u[0]); await press(p,'s2e4-lego-check'); note('GV1 kiểm',(await state(p)).block);
  p=await pg(u[1]); await press(p,'s2e4-lego-report'); await look(p,'GV2 báo sai khi 1/3',{warn:true},'1-nguoi-bao','mới 1/3, báo sai'); await p.reload(); await look(p,'GV2 tải lại',{warn:true});
  p=await pg(u[2]); await look(p,'GV3 (khác)',{warn:true},'2-gv-khac','GV khác'); });
await go('BUG-23-nhap-xanh',async()=>{ const u=[9,10,11,12].map(n=>gv(n)); const ids=[]; for(const x of u) ids.push(await draft(x,null,'hình chóp đỉnh S, đáy hình vuông, SA vuông góc đáy','Góc giữa (SBD) và (ABCD).')); const pg=x=>dpage(x,ids[u.indexOf(x)]);
  await scenario('d',pg,u,3); const p=await pg(u[3]); await look(p,'GV4 không ai báo',{warn:false},'1-xanh','đủ 3, không ai báo'); await p.reload(); await look(p,'GV4 tải lại',{warn:false}); });
// ---- bài kho có đáp số (ô đáp số tô màu theo nhãn)
// mở đúng bài kho: phiên ví dụ chuẩn, đổi địa chỉ GET items/<mã> sang mã cần kiểm (dữ liệu vẫn từ máy chủ, theo đúng tài khoản)
async function item(u,code){ const p=await h.ui(u); await p.route(/\/lego\/items\/[^/]+$/,rt=>rt.request().method()==='GET'?rt.continue({url:rt.request().url().replace(/[^/]+$/,code)}):rt.continue()); await h.send(p,h.EX); await h.send(p,h.ASK); await T(p,'s2e4-lego-detail').waitFor(); await T(p,'s2e4-lego-solution').waitFor();
  const d=T(p,'s2e4-lego-detail').locator('details summary'); if(await d.count()) await d.first().click(); return p; }
const back=async(p,u,code)=>{ await h.closeAll(); return item(u,code); };
await go('BUG-23-kho-du3-dap-so',async()=>{ const code='cd6-cd66-224'; const u=[13,14,15,16,17].map(n=>gv(n)); 
  for(const x of u.slice(0,3)){ const p=await item(x,code); await press(p,'s2e4-lego-check'); note('xác nhận',(await state(p)).block); await h.closeAll(); }
  let p=await item(u[3],code); await look(p,'GV4 trước khi báo',{warn:false},'1-truoc-dap-so','đáp số xanh');
  await press(p,'s2e4-lego-report'); await look(p,'GV4 ngay sau Báo sai',{warn:true},'2-nguoi-bao-dap-so','đáp số sau báo sai');
  p=await back(p,u[3],code); await look(p,'GV4 mở lại',{warn:true});
  p=await back(p,u[4],code); await look(p,'GV5 (khác)',{warn:true},'3-gv-khac-dap-so','GV khác'); await mark(p,'s2e4-lego-source','4-gv-khac-nhan','nhãn GV khác'); });
await go('BUG-23-kho-chua-du',async()=>{ const code='cd6-tl90-79'; const u=[18,19,20].map(n=>gv(n)); 
  let p=await item(u[0],code); await press(p,'s2e4-lego-check'); p=await back(p,u[1],code); await press(p,'s2e4-lego-report'); await look(p,'GV2 báo sai khi 1/3',{warn:true},'1-nguoi-bao-dap-so','mới 1/3, báo sai');
  p=await back(p,u[2],code); await look(p,'GV3 (khác)',{warn:true},'2-gv-khac','GV khác'); });
await go('BUG-23-kho-xanh',async()=>{ const code='cd6-tl97-108'; const u=[21,22,23,24].map(n=>gv(n)); 
  for(const x of u.slice(0,3)){ const p=await item(x,code); await press(p,'s2e4-lego-check'); await h.closeAll(); }
  const p=await item(u[3],code); await look(p,'GV4 không ai báo',{warn:false},'1-xanh-dap-so','đủ 3, không ai báo'); });
await go('BUG-28-dem-vuot-nguong',async()=>{ const u=[24,25,26,27,28].map(n=>gv(n,h.ORG2)); const ids=[]; for(const x of u) ids.push(await draft(x,'đổi SA = a/2')); const pg=x=>dpage(x,ids[u.indexOf(x)]);
  // cùng lời giải với ca du3 (đã 3 đúng + 1 báo sai)
  const p=await pg(u[4]); await T(p,'s2e4-lego-solution').waitFor(); const b=T(p,'s2e4-lego-check'); check('GV mới vẫn bấm được "Tôi đã kiểm, đúng" trên lời giải bị báo sai',await b.isEnabled(),(await state(p)).block); await press(p,'s2e4-lego-check'); const s=await state(p); check('bộ đếm không vượt ngưỡng (không có 4/3)',!/4\/3/.test(s.block),s.block); await look(p,'GV mới sau khi xác nhận',{warn:true}); await mark(p,'s2e4-lego-check','dem','bộ đếm sau xác nhận'); });
await h.quit();
