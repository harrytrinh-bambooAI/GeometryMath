// Dải phụ đề nằm DƯỚI khung app (không nằm trong app): HTML -> PNG 1440×112. Gọi bởi narrate.py: node caption.mjs <spec.json>
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(HERE, '../../../../../../app/e2e/package.json'))('@playwright/test');
const { badge, frames } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 112 } });
let failed = false;
for (const f of frames) {
  await page.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0;width:1440px;height:112px;background:#0f172a;color:#fff;
    font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center">
    <div id="t" style="flex:1;display:flex;align-items:center;font:600 26px/1.3 system-ui;padding:0 40px;white-space:nowrap">${esc(f.text)}</div>
    <div style="font-size:12px;color:#94a3b8;margin-bottom:5px">${esc(badge)}</div></body>`);
  if (await page.evaluate(() => document.getElementById('t').scrollWidth > 1440)) {
    console.error(`PHỤ ĐỀ QUÁ DÀI: ${f.text}`);
    failed = true;
  }
  await page.screenshot({ path: f.file });
}
await browser.close();
if (failed) process.exit(1);
