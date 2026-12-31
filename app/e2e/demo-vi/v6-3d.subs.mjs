// K-GEOEX57: PNG phụ đề (cột 480x1080) và PNG chú thích (nền trong, đúng cỡ cảnh) bằng Chromium (ffmpeg máy không có libass).
// node demo-vi/v6-3d.subs.mjs <thư mục giọng> <thư mục shots>
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
const [voice, shots] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 480, height: 1080 } });
for (const [code, text] of Object.entries(JSON.parse(readFileSync(`${voice}/sub.json`, 'utf8')))) {
  await p.setContent(`<body style="margin:0;height:1080px;display:flex;align-items:center;justify-content:center;background:#14241f;color:#fff;font:600 36px/1.5 system-ui;text-align:center"><div style="max-width:432px">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</div></body>`);
  await p.screenshot({ path: `${voice}/sub-${code}.png` });
}
mkdirSync(`${shots}/notes`, { recursive: true });
for (const [scene, info] of Object.entries(JSON.parse(readFileSync(`${shots}/log.json`, 'utf8')))) {
  const [width, height] = info.size ?? [1440, 1080];
  await p.setViewportSize({ width, height });
  for (const [i, cue] of info.cues.entries()) {
    for (const [k, note] of (cue.notes ?? []).entries()) {
      await p.setContent(`<body style="margin:0">${note.svg}</body>`);
      await p.screenshot({ path: `${shots}/notes/${scene}-${i}-${k}.png`, omitBackground: true });
    }
  }
}
await b.close();
