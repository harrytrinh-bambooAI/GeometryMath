// Chụp mọi trạng thái ở 1440 / 1024 / 390 px (headless) và tự kiểm. Chạy: node shoot.mjs
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
// Playwright có sẵn: ưu tiên app/e2e của cây này, không có thì của bản checkout chính.
const e2e = [join(here, '../../../../../../app/e2e/'), '/Users/harry/IdeaProjects/GeometryMathSupport/app/e2e/']
  .find((d) => existsSync(join(d, 'node_modules/playwright')));
const { chromium } = createRequire(join(e2e, 'package.json'))('playwright');

const STATES = ['1', '2', '3', '4', '5', '5b', '6', '7', 'p1', 'p2', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7',
  'c1', 'r1', 'r2', 'r3', 'm1', 'm2', 't1', 'd1', 'd2', 'n1'];
const SIZES = [[1440, 900], [1024, 768], [390, 844]];

rmSync(join(here, 'shots'), { recursive: true, force: true });
mkdirSync(join(here, 'shots'));
const browser = await chromium.launch({ headless: true });
const fails = [];
let passed = 0;

// chạy trong trang: các vi phạm bố cục / nút
function inspect() {
  const shown = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 0;
  const name = (e) => `${e.tagName.toLowerCase()}.${[...e.classList].join('.')} "${e.textContent.trim().slice(0, 30)}"`;
  const all = [...document.querySelectorAll('body *')].filter((e) => !e.closest('.katex') && shown(e));
  // chữ hiển thị (không gồm MathML ẩn của KaTeX) + chữ trong ô nhập
  const text = document.body.innerText + [...document.querySelectorAll('textarea, input')].map((t) => t.value + t.placeholder).join(' ');
  const primary = all.filter((e) => e.matches('.btn-primary'));
  const small = all.filter((e) => e.matches('button, a[href], summary') && e.getBoundingClientRect().height < 43.5).map(name);
  const clipped = all.filter((e) => [...e.childNodes].some((n) => (n.nodeType === 3 && n.textContent.trim()) || n.classList?.contains('katex'))
    && e.clientWidth && e.scrollWidth > e.clientWidth + 1).map(name);
  const outside = [...document.querySelectorAll('body *')].filter((e) => shown(e) && !e.closest('.katex') && !e.closest('.rail a')
    && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(name);
  // thanh điều hướng dưới ở điện thoại cuộn ngang có chủ ý (base.css của app) nên được bỏ qua ở trên
  // công thức rộng hơn khối chứa nó
  const wideMath = [...document.querySelectorAll('.katex')].filter((k) => shown(k)).filter((k) => {
    const box = k.closest('p, li, div, button, span.lg-paper');
    return k.getBoundingClientRect().right > box.getBoundingClientRect().right + 1;
  }).map((k) => k.closest('p, li, div, button').textContent.slice(0, 40));
  // icon phải có trong tập glyph đã cắt của app (tên sai sẽ hiện thành chữ cái)
  const c = document.createElement('canvas').getContext('2d');
  c.font = '500 100px "Material Symbols Rounded"';
  const badIcon = all.filter((e) => e.matches('.ms') && c.measureText(e.dataset.icon).width > 101).map((e) => e.dataset.icon);
  return {
    primary: primary.map(name), small, clipped, outside: outside.slice(0, 5), wideMath, badIcon,
    scrollX: document.documentElement.scrollWidth - innerWidth,
    raw: text.match(/\$|\\[a-zA-Z]+/g), katex: document.querySelectorAll('.katex').length, errors: document.querySelectorAll('.katex-error').length,
  };
}

for (const [w, h] of SIZES) {
  for (const s of STATES) {
    const id = `s${s}-${w}`.replace(/^s([a-z])/, '$1');
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const before = fails.length;
    const bad = (msg) => fails.push(`${id}: ${msg}`);
    page.on('console', (m) => m.type() === 'error' && bad(`console: ${m.text()}`));
    page.on('pageerror', (e) => bad(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => bad(`tải lỗi: ${r.url()}`));
    await page.goto(`${pathToFileURL(join(here, 'index.html'))}?s=${s}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

    const check = (r, when = '') => {
      if (r.primary.length !== 1) bad(`${when}có ${r.primary.length} nút chính: ${r.primary.join(' | ')}`);
      if (r.small.length) bad(`${when}vùng bấm < 44px: ${r.small.join(' | ')}`);
      if (r.clipped.length) bad(`${when}chữ bị cắt: ${r.clipped.join(' | ')}`);
      if (r.outside.length) bad(`${when}ra ngoài bề rộng: ${r.outside.join(' | ')}`);
      if (r.wideMath.length) bad(`${when}công thức tràn khối: ${r.wideMath.join(' | ')}`);
      if (r.scrollX > 0) bad(`${when}trang cuộn ngang ${r.scrollX}px`);
      if (r.raw) bad(`${when}còn LaTeX trần: ${r.raw.join(' ')}`);
      if (r.badIcon.length) bad(`${when}icon không có glyph: ${r.badIcon.join(', ')}`);
      if (r.errors) bad(`${when}${r.errors} công thức KaTeX lỗi`);
    };
    const r = await page.evaluate(inspect);
    check(r);
    if (!r.katex && !['e5', 'e6', 'e7', 'e4', 'p2'].includes(s)) bad('không có công thức .katex');

    // chụp trọn nội dung: nới chiều cao cho hết phần cuộn của cột phải
    const extra = await page.evaluate(() => Math.max(0,
      ...[...document.querySelectorAll('.lg-work, .body, .s2e4-thread')].map((e) => e.scrollHeight - e.clientHeight)));
    // điện thoại: nới khung bằng cả trang để thanh ghim nằm đúng đáy ảnh
    const tall = w > 720 ? h + extra : await page.evaluate(() => Math.max(innerHeight, document.documentElement.scrollHeight));
    if (tall > h) await page.setViewportSize({ width: w, height: tall });
    await page.screenshot({ path: join(here, 'shots', `${id}.png`) });
    if (tall > h) await page.setViewportSize({ width: w, height: h });

    // mở mọi khối thu gọn và menu thẻ, rồi kiểm lại
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    check(await page.evaluate(inspect), 'mở rộng: ');
    // đang gõ: vẫn đúng một nút chính (trạng thái đang xử lý khoá nút Gửi)
    await page.fill('#in', 'thêm ý');
    check(await page.evaluate(inspect), 'đang gõ: ');

    if (fails.length === before) passed += 1;
    await page.close();
  }
}

// hành vi: ô chưa chắc chặn "Đúng, tìm bài"; menu thẻ đóng bằng Esc; câu ví dụ không tự gửi
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const url = `${pathToFileURL(join(here, 'index.html'))}`;
const expect = (ok, msg) => ok || fails.push(`hành vi: ${msg}`);
await page.goto(`${url}?s=6`);
const find = page.getByRole('button', { name: 'Đúng, tìm bài' });
expect(await find.isDisabled(), '"Đúng, tìm bài" phải mờ khi còn ô vàng');
await page.locator('[data-ok]').click();
expect(await find.isEnabled(), 'xác nhận ô xong thì "Đúng, tìm bài" phải bật');
await page.goto(`${url}?s=2`);
const tagBtn = page.locator('.lg-tag').first();
await tagBtn.click();
expect(await tagBtn.getAttribute('aria-expanded') === 'true', 'menu thẻ không mở');
await page.keyboard.press('Escape');
expect(await tagBtn.getAttribute('aria-expanded') === 'false', 'Esc không đóng menu');
await page.goto(`${url}?s=1`);
await page.getByRole('button', { name: 'Dùng câu ví dụ' }).click();
expect(page.url().endsWith('?s=1') && (await page.inputValue('#in')).startsWith('Tạo bài'), 'câu ví dụ phải chỉ điền ô chat');
await page.goto(`${url}?s=5`);
await page.getByRole('button', { name: 'Nhận', exact: true }).click();
expect(page.url().endsWith('?s=5b'), '"Nhận" phải về s5b');
await page.close();

await browser.close();
const total = STATES.length * SIZES.length;
if (fails.length) { console.error(`LỖI (${fails.length}), ảnh đạt ${passed}/${total}:\n- ${fails.slice(0, 60).join('\n- ')}`); process.exit(1); }
console.log(`ĐẠT ${passed}/${total} ảnh, hành vi đạt`);
