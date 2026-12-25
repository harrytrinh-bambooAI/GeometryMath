// Chụp 7 trạng thái (headless) và tự kiểm. Chạy: node shoot.mjs
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
// Playwright có sẵn: ưu tiên app/e2e của cây này, không có thì của bản checkout chính.
const e2e = [join(here, '../../../../../../app/e2e/'), '/Users/harry/IdeaProjects/GeometryMathSupport/app/e2e/']
  .find((d) => existsSync(join(d, 'node_modules/playwright')));
const { chromium } = createRequire(join(e2e, 'package.json'))('playwright');

mkdirSync(join(here, 'shots'), { recursive: true });
const browser = await chromium.launch({ headless: true });
const fails = [];
const cases = [1, 2, 3, 4, 5, 6, 7].map((s) => ({ s, name: `s${s}`, w: 1440, h: 900 }));
cases.push({ s: 2, name: 's2-mobile', w: 390, h: 844 });

for (const c of cases) {
  const page = await browser.newPage({ viewport: { width: c.w, height: c.h } });
  const bad = (msg) => fails.push(`${c.name}: ${msg}`);
  page.on('console', (m) => m.type() === 'error' && bad(`console: ${m.text()}`));
  page.on('pageerror', (e) => bad(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => bad(`tải lỗi: ${r.url()}`));
  await page.goto(`${pathToFileURL(join(here, 'index.html'))}?s=${c.s}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await page.screenshot({ path: join(here, 'shots', `${c.name}.png`) });
  const r = await page.evaluate((desktop) => {
    // chữ hiển thị, bỏ phần MathML ẩn của KaTeX (chứa mã LaTeX gốc trong <annotation>)
    const text = document.body.innerText + [...document.querySelectorAll('textarea')].map((t) => t.value + t.placeholder).join(' ');
    const over = [...document.querySelectorAll('body, .body, .card, .lg-work, .s2e4-thread, .btn, .chip, .lg-tag')]
      .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1).map((e) => e.className || e.tagName);
    // 1440×900: không khối nào phải cuộn dọc mới thấy
    const hidden = desktop ? [...document.querySelectorAll('.lg-work, .s2e4-thread, .body')]
      .filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => `${e.className} +${e.scrollHeight - e.clientHeight}px`) : [];
    // tên icon phải có trong tập glyph đã cắt của app (tên sai sẽ hiện thành chữ cái)
    const badIcon = [...document.querySelectorAll('.ms')].filter((e) => e.offsetParent && e.getBoundingClientRect().width
      && (() => { const c = document.createElement('canvas').getContext('2d'); c.font = `500 100px "Material Symbols Rounded"`; return c.measureText(e.dataset.icon).width > 101; })())
      .map((e) => e.dataset.icon);
    return { badIcon, raw: text.match(/\$|\\[a-zA-Z]+/g), katex: document.querySelectorAll('.katex').length, errors: document.querySelectorAll('.katex-error').length, over, hidden };
  }, c.w > 720);
  if (r.raw) bad(`còn LaTeX trần: ${r.raw.join(' ')}`);
  if (r.badIcon.length) bad(`icon không có glyph: ${r.badIcon.join(', ')}`);
  if (!r.katex) bad('không có công thức .katex');
  if (r.errors) bad(`${r.errors} công thức KaTeX lỗi`);
  if (r.over.length) bad(`tràn ngang: ${r.over.join(', ')}`);
  if (r.hidden.length) bad(`bị che dọc: ${r.hidden.join(', ')}`);
  console.log(`${c.name}: katex=${r.katex}`);
  await page.close();
}
await browser.close();
if (fails.length) { console.error(`LỖI (${fails.length}):\n- ${fails.join('\n- ')}`); process.exit(1); }
console.log(`ĐẠT ${cases.length}/${cases.length}`);
