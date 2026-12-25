import * as h from './lib.mjs';
const u=h.gv(9); const t=await h.token(u);
const s=await (await fetch(h.API+h.L+'/sessions',{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'})).json();
const r=await fetch(h.API+h.L+`/sessions/${s.id}/use`,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({itemCode:'lop11-040'})});
console.log(r.status,'Retry-After=',r.headers.get('retry-after'),await r.text().then(x=>x.slice(0,200)));
