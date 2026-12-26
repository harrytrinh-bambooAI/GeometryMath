import * as h from './lib.mjs'; import fs from 'node:fs';
const u=h.gv(40), found=[];
for(const c of fs.readFileSync('/tmp/geo-anna-r4.u7fc7T/codes.txt','utf8').split('\n').filter(Boolean)){ const r=await h.api(u,'POST',`${h.L}/items/${c}/solve`,{}); if(r.s===200){ found.push({c,answer:r.j.answer}); if(found.length>=4) break; } if(r.s===429){ console.log('429'); break; } }
console.log(JSON.stringify(found));
