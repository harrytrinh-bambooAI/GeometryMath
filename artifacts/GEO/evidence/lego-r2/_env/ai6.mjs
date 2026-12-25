import * as h from './lib.mjs';
const {run,note,check,gv,T,txt,shot,mark}=h;
await run('AI-6',async()=>{ const p=await h.ui(gv(6)); await T(p,'s2e4-lego-file').setInputFiles('/Users/harry/IdeaProjects/GeometryMathSupport/.claude/worktrees/geo-input-lego/artifacts/GEO/work/lego/demo/de-anh-v103.jpg'); await T(p,'s2e4-lego-ocr').waitFor({timeout:120000}); await p.waitForTimeout(1500); const t=await txt(p,'s2e4-lego-ocr'); note('chữ đọc',t); check('giữ nguyên chữ in sai "bàng" hoặc đánh dấu chỗ đã sửa',/bàng/.test(t)||/chưa chắc/.test(t),t); await mark(p,'s2e4-lego-ocr','doc','ảnh in "bàng"'); });
await h.quit();
