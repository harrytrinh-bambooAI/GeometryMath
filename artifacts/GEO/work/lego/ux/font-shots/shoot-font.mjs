// K-GEOUX18: chụp trước / sau / mất mạng, API giả lập. Bật Vite trước: cd app/web && npx vite --port 5197 --strictPort
// node artifacts/GEO/work/lego/ux/font-shots/shoot-font.mjs <thư mục ảnh> [truoc sau matmang]
// 'truoc' ép phông cũ bằng CSS; link phông hiện không còn Bad Script nên script tự nạp thêm.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/Users/harry/IdeaProjects/GeometryMathSupport/app/e2e/package.json')('playwright');
const OUT = process.argv[2];
const MODES = process.argv.slice(3).length ? process.argv.slice(3) : ['truoc', 'sau'];
const BASE = 'http://127.0.0.1:5197';
const OLD = `:root[data-theme='c']{--font:'Bad Script','Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,cursive !important}`;
const now = '2026-12-25T08:30:00Z';
const stmts = ['Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $a$, $SA$ vuông góc với mặt phẳng đáy và $SA = a\\sqrt{2}$. Tính góc giữa $SC$ và mặt đáy.',
  'Cho hình lăng trụ đứng $ABC.A\'B\'C\'$ có đáy là tam giác đều cạnh $2a$. Chứng minh rằng $AM \\perp (BCC\'B\')$ với $M$ là trung điểm $BC$.',
  'Cho tứ diện đều $ABCD$. Gọi $O$ là trọng tâm tam giác $BCD$. Tính khoảng cách từ $A$ đến mặt phẳng $(BCD)$.'];
const catalog = { items: stmts.map((s, i) => ({ id: 'p' + i, code: 'HK-0' + (i + 1), level: 'thpt', solidKind: ['pyramid', 'prism', 'tetrahedron'][i], topic: ['Góc giữa đường và mặt', 'Quan hệ vuông góc', 'Khoảng cách'][i], topicSlug: 't', versionId: 'v' + i, statement: s, verifyStatus: i === 2 ? 'unverified' : 'verified', label: i === 2 ? 'Chưa kiểm chứng' : 'Đã kiểm chứng', aiAuthored: false, stepCount: 4 })), nextCursor: 'c', hasMore: true };
const assigned = { items: [0, 1, 2].map((i) => ({ id: 'a' + i, problemCode: 'HK-0' + (i + 1), problemTitle: ['Góc giữa SC và mặt đáy hình chóp', 'Chứng minh đường thẳng vuông góc mặt phẳng', 'Khoảng cách trong tứ diện đều'][i], classId: 'c', className: 'Lớp 11A' + (i + 1), assignedAt: now, releaseAt: null, releaseState: ['open', 'upcoming', 'unset'][i] })), nextCursor: null };
const names = ['Nguyễn Thị Ngọc Ánh', 'Trần Đặng Hữu Phước', 'Lê Quỳnh Như', 'Phạm Vũ Kiều Diễm', 'Hoàng Đỗ Bảo Ngọc'];
const monitor = { assignmentId: 'a0', problemCode: 'HK-01', problemTitle: 'Góc giữa SC và mặt đáy hình chóp', className: 'Lớp 11A1', assignedAt: now, releaseAt: null, releaseState: 'open', studentCount: 5, openedCount: 4, hintUsers: 2, questionCount: 3, figureMinutes: 27,
  students: names.map((n, i) => ({ userId: 'u' + i, displayName: n, opened: i < 4, k: i, label: ['Đang làm bước 2', 'Đã hoàn thành', 'Cần hỗ trợ', 'Đang dựng hình', 'Chưa mở'][i], hintLevel: i % 3, askCount: i, toolCount: 4 - i, activeMinutes: 12 - i, status: 'working' })),
  questionGroups: [{ question: 'Vì sao hình chiếu của SC lên đáy là AC?', names: names.slice(0, 2), count: 2, lastAskedAt: now }], askedQuestions: [{ id: 1, userId: 'u0', name: names[0], question: 'Em chưa hiểu cách kẻ đường vuông góc ạ.', askedAt: now }] };
const api = (u) => u.includes('/catalog/problems') ? catalog : u.includes('/catalog/summary') ? { total: 120, verified: 96, author: 'Thầy Đỗ Hữu Khoa', mvpMet: true, mvp: '' }
  : u.includes('/teacher/classes') ? { items: [{ id: '1', name: 'Lớp 11A1', level: 'thpt' }, { id: '2', name: 'Lớp 12 Toán', level: 'thpt' }] }
  : u.includes('/monitor') ? monitor : u.includes('/teacher/assigned') ? assigned : u.includes('/me/settings') ? { theme: 'c' } : null;
const can = 'Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy.';
const say = (t) => async (p) => { await p.getByTestId('s2e4-lego-input').fill(t); await p.getByTestId('s2e4-lego-send').click(); await p.getByTestId('s2e4-lego-busy').waitFor({ state: 'detached', timeout: 20000 }); };
const SCREENS = [
  ['dang-nhap', '/gv/dang-nhap', false], ['soan-de-trong', '/gv/soan-de'], ['soan-de-nhan', '/gv/soan-de', true, say(can)],
  ['soan-de-menu', '/gv/soan-de', true, async (p) => { await say(can)(p); await p.getByTestId('s2e4-lego-tag-D').click(); }],
  ['cai-dat', '/gv/cai-dat'], ['kho-de', '/gv/kho-de'], ['theo-doi', '/gv/theo-doi'], ['theo-doi-lop', '/gv/theo-doi/a0'],
];
const browser = await chromium.launch({ headless: true });
for (const mode of MODES) {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    for (const [name, path, auth = true, act] of SCREENS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const p = await ctx.newPage();
      const errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      if (mode === 'matmang') await p.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
      await p.route((u) => u.host === '127.0.0.1:5197' && /^\/(api|dev|health)\//.test(u.pathname), (r) => { const j = api(r.request().url()); return j ? r.fulfill({ json: j }) : r.abort(); });
      if (auth) await p.addInitScript(() => { sessionStorage.setItem('geo.token', 'x'); sessionStorage.setItem('geo.e1.me', JSON.stringify({ role: 'TEACHER', userId: 'u', displayName: 'Thầy Đỗ Hữu Khoa' })); });
      try {
        await p.goto(BASE + path, { waitUntil: 'networkidle' });
        if (mode === 'truoc') { await p.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Bad+Script&display=swap' }); await p.addStyleTag({ content: OLD }); }
        if (act) await act(p);
        await p.waitForTimeout(400);
        await p.evaluate(() => document.fonts.ready);
        const r = await p.evaluate(() => {
          const shown = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 1;
          const nm = (e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}"${e.textContent.trim().slice(0, 24)}"`;
          const lines = (e) => { const rg = document.createRange(); let tops = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { if (!tw.currentNode.textContent.trim()) continue; rg.selectNodeContents(tw.currentNode); for (const c of rg.getClientRects()) if (!tops.some((t) => Math.abs(t - c.top) < c.height * 0.6)) tops.push(c.top); } return tops.length; };
          const all = [...document.querySelectorAll('body *')].filter((e) => shown(e) && !e.closest('.katex, svg'));
          const text = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
          return {
            rail: [...document.querySelectorAll('.rail a')].filter(shown).filter((a) => a.scrollWidth > a.clientWidth + 1 || lines(a) > 1).map((a) => `${a.textContent.trim()}:${lines(a)} dòng`),
            wrapBtn: all.filter((e) => e.matches('button, .btn, .chip') && lines(e) > 1).map(nm).slice(0, 5),
            clip: text.filter((e) => getComputedStyle(e).overflow !== 'visible' && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2)).map(nm).slice(0, 5),
            tight: text.filter((e) => { const s = getComputedStyle(e); return s.overflow !== 'visible' && parseFloat(s.paddingTop) < 2; }).map(nm).slice(0, 5),
            scrollX: document.documentElement.scrollWidth - innerWidth,
            small: text.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12).map(nm).slice(0, 4),
            fams: [...new Set(text.concat(all.filter((e) => e.matches('input,textarea,select'))).map((e) => getComputedStyle(e).fontFamily.split(',')[0].replaceAll('"', '')))],
            heads: [...document.querySelectorAll('h1,h2,h3')].filter(shown).slice(0, 5).map((e) => { const s = getComputedStyle(e); return `${e.tagName} ${s.fontSize}/${s.fontWeight}`; }),
          };
        });
        await p.screenshot({ path: `${OUT}/${name}-${mode}-${w}.png`, fullPage: w !== 390 });
        console.log(mode, name, w, JSON.stringify(Object.fromEntries(Object.entries({ ...r, errs: errs.slice(0, 2) }).filter(([, v]) => (Array.isArray(v) ? v.length : v > 0)))));
      } catch (e) { console.log(mode, name, w, 'LỖI', e.message.split('\n')[0], errs.slice(0, 2)); }
      await ctx.close();
    }
  }
}
await browser.close();
