import { createRequire } from 'node:module';
import fs from 'node:fs';
export const APP='/Users/harry/IdeaProjects/GeometryMathSupport/.claude/worktrees/geo-input-lego/app';
export const ROOT='/Users/harry/IdeaProjects/GeometryMathSupport/.claude/worktrees/geo-input-lego/artifacts/GEO/evidence/lego-r3/recheck';
export const pw=createRequire(APP+'/e2e/package.json')('playwright');
export const API='http://127.0.0.1:8080', WEB='http://127.0.0.1:5173', L='/api/v1/teacher/lego';
export const EX='Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC.', ASK='Góc giữa (AHK) và (ABC).';
const f=n=>'00000000-0000-7000-8002-'+String(n).padStart(12,'0');
export const ORG='00000000-0000-7000-8002-000000860001', ORG2='00000000-0000-7000-8002-000000860002';
export const gv=(n,org=ORG)=>({org,id:f((org===ORG?861000000:862000000)+n*100),role:'TEACHER'});
export const HS={org:ORG,id:f(860006),role:'STUDENT'};
let cur=null;
export function start(tc){ const d=`${ROOT}/${/^\d+$/.test(tc)?"TC-LEGO-"+tc:tc}`; fs.rmSync(d,{recursive:true,force:true}); fs.mkdirSync(d,{recursive:true}); cur={tc,d,checks:[],http:[],console:[]}; return cur; }
export const C=()=>cur;
export function resume(tc){ const d=`${ROOT}/${/^\d+$/.test(tc)?"TC-LEGO-"+tc:tc}`; const rd=n=>{try{return JSON.parse(fs.readFileSync(d+'/'+n))}catch{return []}}; cur={tc,d,checks:rd('checks.json'),http:rd('http.json'),console:[]}; return cur; }
export function check(name,ok,obs){ cur.checks.push({name,ok:!!ok,obs}); }
export function note(name,obs){ cur.checks.push({name,ok:null,obs}); }
export function end(){ fs.writeFileSync(cur.d+'/checks.json',JSON.stringify(cur.checks,null,1)); fs.writeFileSync(cur.d+'/http.json',JSON.stringify(cur.http,null,1)); if(cur.console.length) fs.writeFileSync(cur.d+'/console.log',cur.console.join('\n'));
  console.log(`== ${cur.tc}`); for(const c of cur.checks) console.log(`  ${c.ok===null?'note':c.ok?'ok  ':'FAIL'} ${c.name}${c.ok===true?'':' :: '+JSON.stringify(c.obs)?.slice(0,400)}`); }
export async function run(tc,fn){ start(tc); try{ await fn(); }catch(e){ check('SCRIPT-ERROR',false,String(e.message||e).slice(0,600)); } end(); await closeAll(); }
const toks=new Map();
export async function token(u){ if(!toks.has(u.id)){ const r=await fetch(API+'/dev/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orgId:u.org,userId:u.id,role:u.role})}); if(r.status!==200) throw new Error('token '+r.status); toks.set(u.id,(await r.json()).token);} return toks.get(u.id); }
const short=s=>s.length>2500?s.slice(0,2500)+'…':s;
export async function api(u,method,path,body,raw){ const h={}; if(u) h.Authorization='Bearer '+await token(u);
  let b; if(raw){h['Content-Type']='application/octet-stream'; b=raw;} else if(body!==undefined){h['Content-Type']='application/json'; b=JSON.stringify(body);}
  const r=await fetch(API+path,{method,headers:h,body:b}); const t=await r.text(); let j=null; try{j=JSON.parse(t)}catch{}
  cur?.http.push({via:'api',who:u?`${u.role}:${u.id.slice(-9)}`:'-',method,path,req:raw?`<${raw.length} bytes>`:body===undefined?undefined:short(JSON.stringify(body)),status:r.status,res:short(t)});
  return {s:r.status,j,t}; }
export const open=async u=>(await api(u,'POST',L+'/sessions',{})).j;
export const say=async(u,id,text)=>(await api(u,'POST',`${L}/sessions/${id}/messages`,{text})).j;
export const act=(u,id,v,d={})=>api(u,'POST',`${L}/sessions/${id}/${v}`,d);
export const hook=(u,o)=>api(null,'POST','/test-hooks/ai',{userId:u.id,...o});
export const hookReset=()=>api(null,'POST','/test-hooks/ai/reset',{});
// ---- UI
let browser=null; const ctxs=[];
export async function closeAll(){ for(const c of ctxs.splice(0)) await c.close().catch(()=>{}); }
export async function quit(){ await closeAll(); await browser?.close(); }
export async function ui(u,width=1440,path='/gv/soan-de'){ browser??=await pw.chromium.launch({headless:true});
  const ctx=await browser.newContext({viewport:{width,height:width<700?780:900},locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh'}); ctxs.push(ctx);
  const t=await token(u); await ctx.addInitScript(([t,m])=>{ if(!sessionStorage.getItem('geo.token')){sessionStorage.setItem('geo.token',t); sessionStorage.setItem('geo.e1.me',m);} },[t,JSON.stringify({role:u.role,userId:u.id,displayName:'Cô Trang'})]);
  const p=await ctx.newPage(); p.setDefaultTimeout(8000); const rec=cur;
  p.on('console',m=>m.type()==='error'&&rec.console.push(`${width} ${m.text()}`)); p.on('pageerror',e=>rec.console.push(`${width} pageerror ${e.message}`));
  p.on('response',async r=>{ if(!r.url().includes('/api/v1/')) return; let res=''; try{res=short(await r.text())}catch{} const q=r.request(); let req; try{req=q.url().includes('/image')?'<image>':q.postData()??undefined}catch{}
    rec.http.push({via:'ui'+width,method:q.method(),path:r.url().replace(/^https?:\/\/[^/]+/,''),req:req&&short(req),status:r.status(),res}); });
  await p.goto(WEB+path); if(path==='/gv/soan-de') await p.getByTestId('s2e4-lego').waitFor(); return p; }
export const T=(p,id)=>p.getByTestId(id);
export const vis=async(p,id)=>(await p.getByTestId(id).count())>0 && await p.getByTestId(id).first().isVisible();
export const txt=async(p,id)=>(await vis(p,id))?(await p.getByTestId(id).first().innerText()):null;
export async function idle(p){ await p.waitForTimeout(150); await p.waitForFunction(()=>!document.querySelector('[data-testid=s2e4-lego-busy]'),null,{timeout:30000}); await p.waitForTimeout(350); }
export async function send(p,text){ await T(p,'s2e4-lego-input').fill(text); await T(p,'s2e4-lego-send').click(); await idle(p); }
export async function click(p,id){ await T(p,id).first().click(); await idle(p); }
export async function shot(p,name){ await p.screenshot({path:`${cur.d}/${name}.png`,fullPage:true}); fs.writeFileSync(`${cur.d}/${name}.txt`,await p.locator('main, body').first().innerText()); }
export const primaries=p=>p.evaluate(()=>[...document.querySelectorAll('[data-testid=s2e4-lego] .btn:not(.ghost)')].filter(e=>e.offsetParent).map(e=>e.innerText.trim()));
export const items=p=>p.evaluate(()=>[...document.querySelectorAll('[data-testid^="s2e4-lego-item-"]')].filter(e=>e.dataset.testid!=='s2e4-lego-item-error').map(e=>({code:e.dataset.testid.slice(15),tier:e.querySelector('[data-testid=s2e4-lego-tier]')?.innerText.trim()})));
export const answer=p=>p.evaluate(()=>{const e=document.querySelector('[data-testid=s2e4-lego-answer]')||document.querySelector('.lg-answer'); if(!e) return null; const s=getComputedStyle(e); return {cls:e.className,text:e.innerText,bg:s.backgroundColor,border:s.borderColor,color:s.color};});
export async function draftUI(p){ await send(p,EX); await send(p,ASK); await click(p,'s2e4-lego-create'); await T(p,'s2e4-lego-draft').waitFor(); }
// khung đỏ + mũi tên quanh vùng checkpoint rồi chụp
export async function mark(p,sel,name,label=''){ const loc=typeof sel==='string'?(sel.startsWith('.')||sel.startsWith('[')?p.locator(sel):p.getByTestId(sel)):sel;
  try{ await loc.first().scrollIntoViewIfNeeded({timeout:3000}); await loc.first().evaluate((e,label)=>{ const r=e.getBoundingClientRect(), x=r.x+scrollX, y=r.y+scrollY; const d=document.createElement('div'); d.className='qa-mark'; d.style.cssText=`position:absolute;left:${x-4}px;top:${y-4}px;width:${r.width+8}px;height:${r.height+8}px;border:3px solid #e00;z-index:99999;pointer-events:none;box-sizing:border-box`; const a=document.createElement('div'); a.className='qa-mark'; a.textContent='➘ '+label; a.style.cssText=`position:absolute;left:${x}px;top:${Math.max(0,y-28)}px;color:#e00;font:bold 16px sans-serif;background:#fff;z-index:99999;pointer-events:none;padding:0 4px`; document.body.append(d,a); },label); }catch(e){ note('không khoanh được '+name,String(e.message).slice(0,150)); }
  await p.screenshot({path:`${cur.d}/${name}.png`,fullPage:true}); fs.writeFileSync(`${cur.d}/${name}.txt`,await p.locator('main, body').first().innerText()); await p.evaluate(()=>document.querySelectorAll('.qa-mark').forEach(e=>e.remove())); }
export const view=async(u,p)=>(await api(u,'GET',`${L}/sessions/${new URL(p.url()).searchParams.get('p')}`)).j;
