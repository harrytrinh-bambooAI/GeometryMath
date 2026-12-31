// K-GEOEX56: dải phụ đề 1440x112 bằng Chromium (ffmpeg máy không có libass) + dur.json. node demo-vi/v5-xoay-3d.subs.mjs <thư mục giọng>
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chromium } from '@playwright/test';
const dir = process.argv[2];
const lines = new URL('./v5-xoay-3d.lines.tsv', import.meta.url);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 112 } });
const dur = {};
for (const r of readFileSync(lines, 'utf8').split('\n').filter((s) => s && s[0] !== '#')) {
  const [code, , sub] = r.split('\t');
  await p.setContent(`<body style="margin:0;height:112px;display:flex;align-items:center;justify-content:center;background:#14241f;color:#fff;font:600 30px/1.35 system-ui;text-align:center"><div style="max-width:1340px">${sub.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div></body>`);
  await p.screenshot({ path: `${dir}/sub-${code}.png` });
  dur[code] = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${dir}/${code}.mp3`]));
}
writeFileSync(`${dir}/dur.json`, JSON.stringify(dur));
await b.close();
