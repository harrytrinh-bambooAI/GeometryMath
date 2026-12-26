// HTML -> PNG cho slide mở đầu / kết. Gọi bởi attach.py: node slides.mjs <spec.json> <thư mục ra>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(join(HERE, '../../../../app/e2e/package.json'))('@playwright/test');
const [specFile, outDir] = process.argv.slice(2);
const { width, height, brand, video, frames } = JSON.parse(readFileSync(specFile, 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = (f) => pathToFileURL(join(HERE, f)).href;
const RANGE = {
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+2190-21FF,U+2212',
  vietnamese: 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB',
};
const faces = Object.entries(RANGE).flatMap(([s, r]) => [400, 700, 800].map((w) =>
  `@font-face{font-family:BVP;font-weight:${w};src:url(${url(`fonts/bvp-${s}-${w}.woff2`)});unicode-range:${r}}`)).join('');

const css = `${faces}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1440px;height:900px;overflow:hidden;font-family:BVP,sans-serif;color:#fff;
  background:linear-gradient(100deg,#1F3D33,#274C42);position:relative}
.c{position:absolute;border-radius:50%;background:#2F5D4F}
.logo{position:absolute;left:80px;top:56px;width:210px}
.no{position:absolute;right:56px;top:60px;font-size:20px;font-weight:700;color:#CDE0D6}
main{position:absolute;left:80px;right:80px;top:140px;bottom:120px;display:flex;flex-direction:column;justify-content:center}
.eye{font-size:21px;font-weight:800;letter-spacing:6px;color:#C6D936;text-transform:uppercase;margin-bottom:14px}
h1,h2,.serif{font-family:Georgia,serif}
h1{font-size:82px;line-height:1.15;max-width:1180px}
h2{font-size:52px;line-height:1.22}
.sub{font-family:Georgia,serif;font-style:italic;font-weight:700;font-size:42px;color:#C6D936;margin-top:18px}
.lead{font-size:24px;color:#CDE0D6;margin-top:14px;line-height:1.5}
.slogan{font-family:Georgia,serif;font-style:italic;font-size:27px;color:#C6D936;margin-top:36px;padding-top:24px;border-top:2px solid #46806E;align-self:flex-start}
.web{font-size:25px;font-weight:700;margin-top:16px;align-self:flex-start;border-bottom:3px solid #C6D936}
.cards{display:flex;gap:22px;margin-top:36px}
.card{flex:1;background:#2C5649;border-radius:22px;border:3px solid transparent;padding:34px 24px 28px;min-height:200px;position:relative;overflow:hidden}
.card:before{content:'';position:absolute;left:0;right:0;top:0;height:9px;background:#C6D936}
.card.on{background:#34645A;border-color:#C6D936}
.card h3{font-size:27px;line-height:1.35}
.card p{font-size:21px;line-height:1.55;color:#CDE0D6;margin-top:14px}
.rule{margin-top:28px;border:3px solid #46806E;border-radius:18px;padding:18px 26px;font-size:25px;font-weight:700;text-align:center}
.rule.on{background:#C6D936;border-color:#C6D936;color:#1F3D33}
.row{display:flex;align-items:center;gap:28px;background:#2C5649;border-radius:20px;border:3px solid transparent;padding:26px 34px;margin-top:20px}
.row.on{border-color:#C6D936;background:#34645A}
.num{width:58px;height:58px;border-radius:50%;background:#46806E;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;flex:none}
.on .num{background:#C6D936;color:#1F3D33}
.row b{font-size:31px;display:block}.row span{font-size:21px;color:#CDE0D6}
.badge{margin-left:auto;background:#C6D936;color:#1F3D33;font-weight:800;font-size:20px;border-radius:30px;padding:8px 22px}
.two{display:flex;gap:60px;align-items:center}
.two>div:first-child{flex:1}
.sum{width:600px;background:#2C5649;border-radius:24px;padding:34px 38px}
.sum h3{color:#C6D936;font-size:24px}
.sum li{list-style:none;display:flex;gap:16px;font-size:23px;font-weight:700;margin-top:20px;line-height:1.45}
.sum li:before{content:'';width:12px;height:12px;border-radius:50%;background:#C6D936;flex:none;margin-top:11px}
.next{margin-top:22px;background:#C6D936;color:#1F3D33;border-radius:30px;padding:20px 30px;font-weight:800;font-size:22px;text-align:center}
.cap{position:absolute;left:0;right:0;bottom:0;height:96px;background:#142A23;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 60px;font-size:24px;font-weight:700;line-height:1.45}
`;

const cards = (list, hl) => `<div class="cards">${list.map((c, i) =>
  `<div class="card${hl === i ? ' on' : ''}"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join('')}</div>`;
const n = video.index;
const next = brand.series[n]; // video kế tiếp (nếu có)

const SLIDES = {
  open: () => `<div class="eye">BambooAI presents</div><h1>${esc(brand.product.name)}</h1>
    <div class="sub">${esc(video.subtitle)}</div><div class="slogan">${esc(brand.slogan)}</div><div class="web">${esc(brand.web)}</div>`,
  bamboo: (hl) => `<div class="eye">${esc(brand.company.eyebrow)}</div><h2>${esc(brand.slogan)}</h2>
    <div class="lead">${esc(brand.company.line)}</div>${cards(brand.company.cards, hl)}`,
  product: (hl) => `<div class="eye">${esc(brand.product.eyebrow)}</div><h2>${esc(brand.product.name)}</h2>
    <div class="lead">${esc(brand.product.audience)}</div>${cards(brand.product.cards, hl)}
    <div class="rule${hl === 'rule' ? ' on' : ''}">${esc(brand.product.rule)}</div>`,
  toc: () => `<div class="eye">Mục lục</div><h2>${esc(brand.series_title)}</h2>${brand.series.map((s, i) =>
    `<div class="row${i + 1 === n ? ' on' : ''}"><div class="num">${i + 1}</div><div><b>${esc(s.title)}</b><span>${esc(s.text)}</span></div>${
      i + 1 === n ? '<div class="badge">Đang xem</div>' : ''}</div>`).join('')}`,
  end: () => `<div class="two"><div><div class="eye">BambooAI</div><h1>Cảm ơn</h1><div class="sub" style="font-size:54px">Thank you</div>
    <div class="web" style="display:inline-block;margin-top:42px;font-size:30px">${esc(brand.email)}</div>
    <div style="font-size:25px;font-weight:700;margin-top:18px">${esc(brand.web)}</div>
    <div class="slogan">${esc(brand.slogan)}</div></div>
    <div><div class="sum"><h3>Trong video này</h3><ul>${video.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
    ${next ? `<div class="next">Video tiếp theo: ${esc(next.title)} →</div>` : ''}</div></div>`,
  thumb: () => `<div class="eye">BambooAI presents · Video ${n}</div><h1>${esc(brand.product.name)}</h1>
    <div class="sub" style="font-size:54px">${esc(video.subtitle)}</div><div class="web" style="margin-top:56px">${esc(brand.web)}</div>`,
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let failed = false;
for (const f of frames) {
  const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>
<body><div class="c" style="width:600px;height:600px;right:-150px;top:-290px"></div>
<div class="c" style="width:420px;height:420px;right:-130px;bottom:-230px"></div>
<div class="c" style="width:400px;height:400px;left:-230px;bottom:-230px"></div>
<img class="logo" src="${url('logo_bamboox_white.png')}">${f.slide === 'thumb' ? '' : `<div class="no">Video ${n} / ${brand.series.length}</div>`}
<main>${SLIDES[f.slide](f.hl)}</main>${f.caption ? `<div class="cap">${esc(f.caption)}</div>` : ''}</body>`;
  const tmp = join(outDir, `${f.name}.html`);
  writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  // cổng tràn chữ: nội dung không được lấn ra ngoài khung main hoặc đè dải phụ đề
  const over = await page.evaluate(() => {
    const m = document.querySelector('main').getBoundingClientRect();
    return [...document.querySelectorAll('main *')].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.bottom > m.bottom + 1 || r.top < m.top - 1 || r.right > m.right + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0;
    }).map((e) => e.tagName + '.' + e.className).slice(0, 5);
  });
  if (over.length) { console.error(`TRÀN ${f.name}: ${over.join(' ')}`); failed = true; }
  // viewport cố định 1440x900; video khác cỡ được attach.py co giãn
  await page.screenshot({ path: join(outDir, `${f.name}.png`) });
}
await browser.close();
if (failed) process.exit(1);
