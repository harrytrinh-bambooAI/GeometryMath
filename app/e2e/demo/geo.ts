import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { expect, RAW, test } from './kit.ts';

/**
 * K-GEODEMO7: phần dùng chung của ba video trên app thật (1440 × 900): con trỏ chuột nhìn thấy
 * được (Playwright không quay con trỏ hệ điều hành), di chuột chậm, lời đọc theo tệp narration (mỗi câu một mục; phụ đề ghép DƯỚI khung app bởi
 * tools/narrate.py, không đè lên app), dấu mốc màu tím để ghép tiếng, ảnh mỗi cảnh.
 * GEO_DEMO_FAST=1: chế độ diễn tập (không chờ tiếng, cảnh lỗi vẫn chạy tiếp để soát hết một lượt).
 */
export const SIZE = { width: 1440, height: 900 };
export const DEMO_DIR = path.resolve(import.meta.dirname, '../../../artifacts/GEO/demo');
export const LEGO_DIR = path.resolve(import.meta.dirname, '../../../artifacts/GEO/work/lego/demo');
export const FAST = process.env.GEO_DEMO_FAST === '1';

export const videoOptions = { viewport: SIZE, screen: SIZE, video: { mode: 'on' as const, size: SIZE }, launchOptions: { args: ['--window-size=1440,900'] } };

const INIT = () => {
  const install = () => {
    if (!document.body || document.getElementById('__geo_style')) return;
    const st = document.createElement('style');
    st.id = '__geo_style';
    // Không đổi bố cục app: phụ đề và nhãn "Bản demo" được ghép ở dải riêng DƯỚI khung app sau khi quay (narrate.py mux).
    st.textContent = `#__demo_cap,#__demo_badge{display:none!important}
      #__geo_cursor{position:fixed;left:0;top:0;width:26px;height:26px;z-index:2147483647;pointer-events:none}
      .__geo_ripple{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:4px solid #f59e0b;z-index:2147483647;pointer-events:none;animation:__geo_r .6s ease-out forwards}
      @keyframes __geo_r{from{transform:scale(.25);opacity:1}to{transform:scale(1.15);opacity:0}}`;
    document.head.appendChild(st);
    const cur = document.createElement('div');
    cur.id = '__geo_cursor';
    cur.innerHTML = '<svg viewBox="0 0 26 26" width="26" height="26"><path d="M4 2l17 11-8 1.4 4.4 8-3.6 2-4.4-8L4 22z" fill="#fff" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/></svg>';
    const move = (x: number, y: number) => (cur.style.transform = `translate(${x - 4}px,${y - 2}px)`);
    const [x0, y0] = (sessionStorage.getItem('__geo_xy') ?? '720,450').split(',').map(Number);
    move(x0!, y0!);
    document.body.appendChild(cur);
    addEventListener('pointermove', (e) => {
      move(e.clientX, e.clientY);
      sessionStorage.setItem('__geo_xy', `${e.clientX},${e.clientY}`);
    }, true);
    addEventListener('pointerdown', (e) => {
      const r = document.createElement('div');
      r.className = '__geo_ripple';
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 700);
    }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
};

export interface Narration {
  voice: string;
  raw: string;
  cues: string;
  shots: string;
  segments: Array<{ id: string; group: string; text: string }>;
}

/** Bộ điều khiển một video. `spec` = tệp narration (đường dẫn tuyệt đối). */
export async function director(page: Page, demo: { step(label: string, fn: () => Promise<unknown>): Promise<boolean>; failures: string[] }, spec: string) {
  const N = JSON.parse(readFileSync(spec, 'utf8')) as Narration;
  const shots = path.resolve(path.dirname(spec), N.shots);
  mkdirSync(shots, { recursive: true });
  const log: { card: number; cues: Array<{ id: string; t: number }> } = { card: 0, cues: [] };
  await page.addInitScript(INIT);

  const audio = FAST
    ? {}
    : (JSON.parse(readFileSync(path.join(LEGO_DIR, 'tts_cache', `${path.basename(spec, '.json')}.audio.json`), 'utf8')) as Record<string, { seconds: number }>);
  const wait = (ms: number) => page.waitForTimeout(FAST ? Math.min(ms, 250) : ms);
  /** Phụ đề ghép sau khi quay; ở đây chỉ giữ tên hàm cho các kịch bản gọi xoá chữ. */
  const caption = async (_text: string) => {};

  /** Đọc lần lượt các câu của một nhóm (ghi mốc từng câu), làm `action` trong lúc đọc, rồi chờ cho xong cả hai. */
  const say = async (group: string, action?: () => Promise<unknown>) => {
    const lines = N.segments.filter((s) => s.group === group);
    if (!lines.length) throw new Error(`${path.basename(spec)} thiếu nhóm câu '${group}'`);
    const running = action?.().then(() => null, (e: unknown) => ({ e }));
    for (const s of lines) {
      const seconds = FAST ? 0 : audio[s.id]!.seconds;
      log.cues.push({ id: s.id, t: Date.now() });
      writeFileSync(path.join(RAW, N.cues), JSON.stringify(log, null, 1));
      await wait(Math.max(300, seconds * 1000 + 450));
    }
    const failed = await running;
    if (failed) throw failed.e;
  };

  /** Màn tím trơn 0,8 giây: mốc chung giữa video và nhật ký phụ đề (narrate.py cắt bỏ đoạn này). */
  const marker = async () => {
    await page.goto('about:blank');
    await page.setContent('<body style="margin:0;height:100vh;background:#ff00ff"></body>');
    await page.waitForTimeout(100);
    log.card = Date.now();
    await page.waitForTimeout(800);
  };

  let at = { x: 720, y: 450 };
  /** Di con trỏ chậm (có tăng, giảm tốc) để người xem theo kịp. */
  const glide = async (x: number, y: number, ms = 600) => {
    const from = at;
    const n = FAST ? 3 : Math.max(2, Math.round(ms / 25));
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
      if (!FAST) await page.waitForTimeout(16);
    }
    at = { x, y };
  };
  /** Cuộn mượt cho phần tử vào giữa màn. */
  const look = async (loc: Locator, block: 'start' | 'center' | 'nearest' = 'center') => {
    await loc.first().waitFor({ timeout: 60_000 });
    const box = await loc.first().boundingBox();
    // đang thấy trọn thì không cuộn (cuộn thừa đẩy nội dung ra khỏi màn vì thanh bên dài hơn trang)
    if (box && box.y >= 0 && box.y + box.height <= SIZE.height) return wait(300);
    await loc.first().evaluate((e, b) => e.scrollIntoView({ behavior: 'smooth', block: b }), block);
    await wait(700);
  };
  const moveTo = async (loc: Locator, ms = 600) => {
    await loc.first().waitFor({ timeout: 60_000 });
    let box = await loc.first().boundingBox();
    if (!box || box.y < 0 || box.y + box.height > SIZE.height) {
      await look(loc);
      box = await loc.first().boundingBox();
    }
    expect(box, 'phần tử không có khung').toBeTruthy();
    await glide(box!.x + box!.width / 2, box!.y + box!.height / 2, ms);
  };
  const click = async (loc: Locator, pause = 350) => {
    await moveTo(loc);
    await wait(pause);
    await loc.first().click();
    await wait(300);
  };
  const clickAt = async (x: number, y: number, pause = 350) => {
    await glide(x, y);
    await wait(pause);
    await page.mouse.click(x, y);
    await wait(400);
  };
  const type = async (loc: Locator, text: string, delay = 60) => {
    await click(loc, 200);
    await loc.first().press('ControlOrMeta+a');
    await loc.first().pressSequentially(text, { delay: FAST ? 0 : delay });
    await wait(400);
  };
  const drag = async (x0: number, y0: number, dx: number, dy: number, ms = 1600) => {
    await glide(x0, y0, 500);
    await page.mouse.down();
    await glide(x0 + dx, y0 + dy, ms);
    await page.mouse.up();
    await wait(300);
  };

  /** Sau khi đổi màn trong app (không tải lại trang) phải về đầu trang, nếu không màn mới hiện ra trống. */
  const top = async () => {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await wait(500);
  };

  let index = 0;
  /** Một cảnh: chạy, chụp ảnh cuối cảnh. Lúc quay thật lỗi là dừng ngay; lúc diễn tập thì ghi lại và đi tiếp. */
  const scene = async (name: string, fn: () => Promise<void>) => {
    const no = String(++index).padStart(2, '0');
    const ok = await demo.step(`${no} ${name}`, () =>
      fn().catch((e: unknown) => {
        console.log(String(e).replace(/\u001b\[[0-9;]*m/g, '').slice(0, 700));
        throw e;
      }),
    );
    await page.screenshot({ path: path.join(shots, `${ok ? '' : 'LOI-'}${no}-${name}.png`) });
    if (!ok) console.log('CẢNH LỖI:', demo.failures.at(-1));
    if (!FAST) expect(ok, demo.failures.join('\n')).toBe(true);
  };
  const shot = (name: string) => page.screenshot({ path: path.join(shots, `${String(index).padStart(2, '0')}-${name}.png`) });

  return { say, caption, marker, glide, look, moveTo, click, clickAt, type, drag, wait, scene, shot, top };
}
export type Director = Awaited<ReturnType<typeof director>>;
export { expect, test };
