import * as h from './lib.mjs';
const u=h.gv(30);
for(const q of ['hình chóp đều tứ giác, góc giữa cạnh bên và đáy','hình chóp tứ giác đều, góc giữa cạnh bên và đáy']){ const s=await h.open(u); const r=await h.say(u,s.id,q); console.log(q,'=>',r.layers.map(l=>l.facet+':'+l.code+':'+l.by).join(' '),'|',r.suggestions.slice(0,3).map(x=>x.code+'/'+x.tier).join()); }
