// Dữ liệu thử (chỉ CSDL geo_e2e riêng): AI giả lập không giải được bài kho, nên ghi sẵn một lời giải AI dùng chung như lệnh "Tạo lời giải với AI" sẽ ghi.
import * as h from './lib.mjs'; import crypto from 'node:crypto'; import {execFileSync} from 'node:child_process';
const u=h.gv(41);
for(const c of ['cd6-cd66-224','cd6-tl90-79','cd6-tl97-108']){ const i=(await h.api(u,'GET',`${h.L}/items/${c}`)).j; const st=[i.stem.trim(),...i.parts,...(i.choices??[])].join('\n');
  const key=crypto.createHash('sha256').update(st.trim().replace(/[ \t\n\x0B\f\r]+/g,' ')).digest('hex');
  execFileSync('/opt/homebrew/opt/postgresql@17/bin/psql',['-h','127.0.0.1','-p','54329','-U','geo','-d','geo_e2e','-qc',`INSERT INTO lego_ai_solution VALUES ('${c}','${key}','Lời giải mẫu của dữ liệu thử cho bài ${c}: bước 1, bước 2, kết luận.') ON CONFLICT DO NOTHING`]);
  const r=(await h.api(u,'GET',`${h.L}/items/${c}`)).j; console.log(c,!!r.solution,r.solutionSource,!!r.answer); }
