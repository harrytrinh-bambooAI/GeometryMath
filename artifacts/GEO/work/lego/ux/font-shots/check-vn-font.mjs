// K-GEOUX18: kiểm 134 chữ tiếng Việt có dấu được vẽ bằng phông chính, không rơi phông dự phòng.
// Chạy từ gốc repo: node artifacts/GEO/work/lego/ux/font-shots/check-vn-font.mjs [đường-dẫn-app/e2e]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const e2e = resolve(process.argv[2] ?? 'app/e2e', 'package.json');
const { chromium } = createRequire(e2e)('playwright');
const html = readFileSync(new URL('../../../../../../app/web/index.html', import.meta.url), 'utf8');
const link = html.match(/href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/)[1];

const bases = [...'aăâeêioôơuưy'];
const tones = ['', '\u0300', '\u0301', '\u0309', '\u0303', '\u0323'];
const lower = bases.flatMap((b) => tones.map((t) => (b + t).normalize('NFC')));
const CHARS = [...lower, ...lower.map((c) => c.toUpperCase()), 'đ', 'Đ'].filter((c) => c.charCodeAt(0) > 127);
if (CHARS.length !== 134) throw new Error('cần 134 chữ, có ' + CHARS.length);

const WEIGHTS = [400, 500, 600, 700, 800];
const SIZES = [12, 14, 15, 16, 17, 22, 26, 34];
const FAMILIES = [['Be Vietnam Pro', WEIGHTS], ['JetBrains Mono', [400, 500, 700]]];
const STACK = `'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

const browser = await chromium.launch({ headless: true });
let fail = 0;
for (const offline of [false, true]) {
  const page = await browser.newPage();
  if (offline) await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.setContent(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="${link}"><div id="box"></div>`, { waitUntil: 'load' }).catch(() => {});
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  console.log(offline ? '\n== MẤT MẠNG (chặn Google Fonts)' : '== CÓ MẠNG: ' + link.match(/family=[^&]+/g).join(' '));
  for (const [family, weights] of offline ? [['Be Vietnam Pro', WEIGHTS]] : FAMILIES) {
    const stack = family === 'Be Vietnam Pro' ? STACK : `'${family}', monospace`;
    for (const w of weights) {
      await page.evaluate(async ({ CHARS, SIZES, stack, family, w }) => {
        document.getElementById('box').innerHTML = SIZES.map((s) =>
          `<p style="font:${w} ${s}px ${stack.replaceAll('"', "'")};margin:0">` + CHARS.map((c) => `<span>${c}</span>`).join(' ') + '</p>').join('');
        await document.fonts.load(`${w} 16px '${family}'`, CHARS.join('')).catch(() => {});
        await document.fonts.ready;
      }, { CHARS, SIZES, stack, family, w });
      const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
      const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '#box span' });
      const used = new Map();
      const bad = [];
      for (let i = 0; i < nodeIds.length; i++) {
        const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: nodeIds[i] });
        for (const f of fonts) used.set(f.familyName, (used.get(f.familyName) ?? 0) + f.glyphCount);
        const ok = fonts.length && fonts.every((f) => f.isCustomFont && f.familyName.startsWith(family));
        if (!ok) bad.push(CHARS[i % 134] + '@' + SIZES[Math.floor(i / 134)]);
      }
      const n = 134 - new Set(bad.map((b) => b.split('@')[0])).size;
      if (!offline && n !== 134) fail++;
      console.log(`${family} ${w}: ${n}/134 đúng phông (cỡ ${SIZES.join(',')}) · phông dùng: ${[...used.keys()].join(', ')}${bad.length && !offline ? ' · lỗi: ' + bad.slice(0, 12).join(' ') : ''}`);
    }
  }
  // Dấu có nằm trong hộp dòng không: đỉnh/đáy nét so với hộp dòng ở line-height app dùng.
  const rows = await page.evaluate(({ CHARS, STACK, WEIGHTS }) => {
    const c = document.createElement('canvas').getContext('2d');
    return [12, 14, 16, 26].flatMap((s) => [1.15, 1.3, 1.45].map((lh) => {
      let top = Infinity, bottom = Infinity, worstT = '', worstB = '';
      for (const w of WEIGHTS) {
        c.font = `${w} ${s}px ${STACK}`;
        for (const ch of CHARS) {
          const m = c.measureText(ch);
          const half = (s * lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2;
          const t = half + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;
          const b = half + m.fontBoundingBoxDescent - m.actualBoundingBoxDescent;
          if (t < top) [top, worstT] = [t, ch];
          if (b < bottom) [bottom, worstB] = [b, ch];
        }
      }
      return `${s}px lh ${lh}: dư trên ${top.toFixed(1)} px (${worstT}), dư dưới ${bottom.toFixed(1)} px (${worstB})`;
    }));
  }, { CHARS, STACK, WEIGHTS });
  console.log('Hộp dòng (âm = nét vượt hộp dòng, chỉ bị cắt khi overflow ẩn):\n  ' + rows.join('\n  '));
  await page.close();
}
await browser.close();
console.log(fail ? `KẾT QUẢ: KHÔNG ĐẠT (${fail} phông/độ đậm thiếu chữ)` : 'KẾT QUẢ: ĐẠT 134/134 ở mọi độ đậm khi có mạng');
process.exit(fail ? 1 : 0);
