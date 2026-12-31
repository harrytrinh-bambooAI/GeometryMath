import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { test } from './kit-vi.ts';
import { signInPage } from '../tests/e1/e1.ts';
import { settled, snap, tapAt, tapEdge, tapPoint, waitScene } from '../tests/e3/e3.ts';

/**
 * K-GEOEX56: video "xoay hình 3D và tương tác với hình". Một clip liền; mỗi đoạn dài ít nhất bằng lời đọc.
 * Lời: v5-xoay-3d.tts.py (Google TTS) ra GEO_VOICE_DIR; ghép tiếng + phụ đề: v5-xoay-3d.mux.py (đọc mốc demo.chapter).
 */
test.use({ viewport: { width: 1440, height: 900 }, video: { mode: 'on', size: { width: 1440, height: 900 } } });

/** Con trỏ giả để người xem thấy chỗ đang kéo, đang chạm (video headless không có con trỏ). */
const CURSOR = () => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText =
      'position:fixed;left:-99px;top:0;width:22px;height:22px;margin:-11px;border-radius:50%;background:rgba(255,140,0,.55);border:2px solid #b45309;z-index:2147483647;pointer-events:none';
    document.body.appendChild(c);
    const move = (e: PointerEvent) => {
      c.style.left = `${e.clientX}px`;
      c.style.top = `${e.clientY}px`;
    };
    addEventListener('pointermove', move, true);
    addEventListener('pointerdown', (e) => { move(e); c.style.transform = 'scale(1.7)'; }, true);
    addEventListener('pointerup', () => { c.style.transform = ''; }, true);
  });
};

/** Kéo chậm từ một chỗ trống của khung hình. */
async function orbit(page: Page, dx: number, dy: number, from?: [number, number]) {
  const v = from ? null : (await snap(page)).viewport;
  const [x, y] = from ?? [v!.left + v!.width * 0.72, v!.top + v!.height * 0.76];
  await page.mouse.move(x, y, { steps: 8 });
  await page.mouse.down();
  for (let i = 1; i <= 36; i++) {
    await page.mouse.move(x + (dx * i) / 36, y + (dy * i) / 36);
    await page.waitForTimeout(40);
  }
  await page.mouse.up();
  await page.waitForTimeout(500);
}

/** Chạm trong mặt ở chỗ xa mọi cạnh và điểm; bị mặt khác che thì bấm "Chọn vật phía sau" (như h3d-stage2.ui.spec). */
async function tapFaceNamed(page: Page, names: string) {
  await settled(page);
  const s = await snap(page);
  const want = [...names].map((n) => s.points.find((p) => p.name === n)!.screen);
  const near = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) < 1.5;
  const f = s.faces.find((x) => x.screen.length === want.length && want.every((w) => x.screen.some((q) => near(q, w))))!;
  const [a, b, c] = f.screen as [number[], number[], number[]];
  const spots: Array<{ x: number; y: number; d: number }> = [];
  for (let u = 1; u < 10; u++) {
    for (let w = 1; u + w < 10; w++) {
      const x = a[0]! + ((b[0]! - a[0]!) * u + (c[0]! - a[0]!) * w) / 10;
      const y = a[1]! + ((b[1]! - a[1]!) * u + (c[1]! - a[1]!) * w) / 10;
      const d = Math.min(
        ...s.edges.map((e) => {
          const [p, q] = e.screen as [number[], number[]];
          const t = Math.max(0, Math.min(1, ((x - p[0]!) * (q[0]! - p[0]!) + (y - p[1]!) * (q[1]! - p[1]!)) / Math.max(1, (q[0]! - p[0]!) ** 2 + (q[1]! - p[1]!) ** 2)));
          return Math.hypot(x - p[0]! - (q[0]! - p[0]!) * t, y - p[1]! - (q[1]! - p[1]!) * t);
        }),
      );
      spots.push({ x, y, d });
    }
  }
  const chip = page.locator('.h3d-picked').filter({ hasText: new RegExp([...names].map((n) => `(?=.*${n})`).join('')) });
  for (const { x, y } of spots.sort((p, q) => q.d - p.d).slice(0, 4)) {
    await page.mouse.move(x, y, { steps: 12 });
    await tapAt(page, x, y);
    await page.waitForTimeout(900);
    for (let n = 0; n < 6 && !(await chip.count()) && (await page.getByTestId('viewer-tool-behind').count()); n++) {
      await page.getByTestId('viewer-tool-behind').click();
      await page.waitForTimeout(900);
    }
    if (await chip.count()) return;
  }
  throw new Error(`không chạm được mặt ${names}`);
}

const clearPick = async (page: Page) => {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
};

test('v5-xoay-3d | Xoay hình 3D và tương tác với hình', async ({ page, request, demo }) => {
  test.setTimeout(600_000);
  const dur = JSON.parse(readFileSync(path.join(process.env.GEO_VOICE_DIR!, 'dur.json'), 'utf8')) as Record<string, number>;
  await page.addInitScript(CURSOR);
  const seg = async (code: string, fn: () => Promise<unknown>) => {
    await demo.chapter(code);
    const start = Date.now();
    await demo.step(code, fn);
    await page.waitForTimeout(Math.max(700, (dur[code]! + 1) * 1000 - (Date.now() - start)));
  };
  const click = async (testId: string) => {
    const b = page.getByTestId(testId);
    await b.hover();
    await page.waitForTimeout(350);
    await b.click();
    await page.waitForTimeout(700);
  };

  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  await page.getByRole('button', { name: /^Đóng/ }).first().click({ timeout: 5000 }).catch(() => {});
  await settled(page);

  await seg('01', async () => {});
  await seg('02', async () => {
    await orbit(page, 260, 0);
    await orbit(page, -420, 40);
    await orbit(page, 80, -90);
  });
  await seg('03', async () => {
    for (let i = 0; i < 2; i++) await click('viewer-zoom-in');
    for (let i = 0; i < 3; i++) await click('viewer-zoom-out');
    await click('viewer-zoom-fit');
  });
  await seg('04', async () => {
    await tapPoint(page, 'S');
    await page.waitForTimeout(1300);
    await clearPick(page);
    await tapEdge(page, 'SB');
    await page.waitForTimeout(1300);
    await clearPick(page);
  });
  await seg('05', async () => {
    await tapFaceNamed(page, 'SAD'); // mặt sau: chạm trúng mặt trước rồi bấm "Chọn vật phía sau"
    await page.waitForTimeout(1500);
    await clearPick(page);
  });
  await seg('06', async () => {
    await tapPoint(page, 'A');
    await tapFaceNamed(page, 'SBC');
    await click('viewer-tool-foot');
    await page.waitForTimeout(600);
    await clearPick(page);
  });
  await seg('07', async () => {
    await tapPoint(page, 'B');
    await tapPoint(page, 'D');
    await click('viewer-tool-segment');
    await clearPick(page);
  });
  await seg('08', async () => {
    await orbit(page, -250, 20);
    await orbit(page, 380, -20);
  });
  await seg('09', async () => {
    for (const v of ['top', 'front']) {
      await click('viewer-views-toggle');
      await click(`viewer-view-${v}`);
      await page.waitForTimeout(600);
    }
    await click('viewer-views-toggle');
    await click('viewer-view-home');
  });
  await page.goto('/hs/kham-pha/oxyz');
  await page.waitForTimeout(1500);
  await seg('10', async () => {
    for (const i of [0, 1]) {
      await click('e4-oxyz-examples');
      await click(`e4-oxyz-example-${i}`);
      await click('e4-oxyz-add');
    }
    await orbit(page, 260, 30, [700, 760]);
    await orbit(page, -200, -60, [700, 760]);
    await page.getByRole('button', { name: 'Phóng to' }).first().click();
    await page.waitForTimeout(1500);
  });
});
