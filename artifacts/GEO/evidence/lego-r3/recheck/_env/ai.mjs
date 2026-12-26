import * as h from './lib.mjs'; import {execFileSync} from 'node:child_process';
const {run,check,note,api,gv,L,T,vis,txt,shot,mark,view}=h;
const sql=q=>execFileSync('/opt/homebrew/opt/postgresql@17/bin/psql',['-h','127.0.0.1','-p','54329','-U','geo','-d','geo_e2e','-tAc',q]).toString().trim();
const calls=()=>sql("select count(*)||'|'||coalesce(sum(tokens_in),0)||'|'||coalesce(sum(tokens_out),0)||'|'||coalesce(sum(cost_micro_usd),0)||'|'||count(*) filter (where status<>'ok') from ai_call_log where model like 'claude%'");
const guard=()=>{ if(Number(calls().split('|')[0])>=22) throw new Error('sắp chạm trần 25: '+calls()); };
const slow=async p=>{ await p.waitForTimeout(250); await p.waitForFunction(()=>!document.querySelector('[data-testid=s2e4-lego-busy]'),null,{timeout:200000}); await p.waitForTimeout(1200); };
// chữ ngoài khối công thức đã dựng, và mã TeX bên trong khối đã dựng
const scan=p=>p.evaluate(()=>{ const plain=[], tex=[]; for(const e of document.querySelectorAll('.lg-answer,.lg-sol,[data-testid=s2e4-lego-draft]')){ tex.push(...[...e.querySelectorAll('annotation')].map(a=>a.textContent)); const c=e.cloneNode(true); document.body.append(c); c.querySelectorAll('.katex').forEach(x=>x.remove()); plain.push(...c.innerText.split('\n')); c.remove(); }
  return { raw:[...new Set(plain.filter(l=>/_|\^|\$|\\[a-z]{2,}|sqrt|√|[A-Za-z0-9)] ?\/ ?[A-Za-z0-9(]|²|³| = =|\b[SV]\(?[A-Z]{3,}|[A-Za-z0-9] = [A-Za-z0-9]/.test(l)).map(l=>l.trim().slice(0,200)))],
    italicUnit:[...new Set(tex.filter(t=>/(\d|\})\s*(\\[,;: ]\s*)*(cm|dm|mm|m|lít|km)(\^|\b)(?![{}a-zA-Z])/.test(t.replace(/\\(text|mathrm|operatorname)\s*\{[^{}]*\}/g,''))))], under:[...new Set(plain.filter(l=>/_/.test(l)))], nTex:tex.length }; });
const only=process.argv.slice(2); let n=1;
const Q=['soạn giúp tôi 1 bài thực tế về cái lều hình chóp để học sinh tính thể tích','hình chóp đáy hình vuông, SA vuông góc đáy, tính thể tích và góc giữa SC với mặt đáy','lăng trụ đứng đáy tam giác vuông, tính thể tích','bể cá hình hộp chữ nhật trong thực tế, tính thể tích nước','chóp tứ giác đều, tính khoảng cách từ tâm đáy đến mặt bên'];
for(let i=1;i<=5;i++){ if(only.length&&!only.includes(String(i))) continue; await run('AI-de-'+i,async()=>{ const u=gv(i,h.ORG2); const p=await h.ui(u); guard(); await T(p,'s2e4-lego-input').fill(Q[i-1]); await T(p,'s2e4-lego-send').click(); await slow(p); note('hiểu',{q:Q[i-1],reply:(await view(u,p)).messages.at(-1)?.text,calls:calls()});
  if(!(await vis(p,'s2e4-lego-create'))){ check('có nút Tạo mới',false,(await txt(p,'s2e4-lego')).slice(0,600)); return; } guard(); await T(p,'s2e4-lego-create').click(); await slow(p); let v=await view(u,p); let d=v.draft;
  if(d&&!d.solution&&await vis(p,'s2e4-lego-solve')){ guard(); await T(p,'s2e4-lego-solve').click(); await slow(p); v=await view(u,p); d=v.draft; }
  note('đề',{stem:d?.stem,parts:d?.parts,answer:d?.answer,solution:d?.solution,machine:d?.machine,refusal:v.refusal,err:await txt(p,'s2e4-lego-error'),calls:calls()}); check('có đề + lời giải',!!d?.stem&&!!d?.solution,{err:await txt(p,'s2e4-lego-error')});
  for(const s of await p.locator('[data-testid=s2e4-lego] details summary').all()) if(await s.isVisible()) await s.click().catch(()=>{}); await p.waitForTimeout(800);
  const r=await scan(p); note('quét ký hiệu',r); check('không gạch dưới trần',!r.under.length,r.under); check('không đơn vị in nghiêng',!r.italicUnit.length,r.italicUnit); check('không công thức / phân số viết trần',!r.raw.length,r.raw); await shot(p,'ui'); }); }
await h.quit(); console.log('CALLS',calls());
