import type { Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, settled } from './e3.ts';

/** K-GEOH3D68: màn thấp (trình duyệt còn thanh địa chỉ) vẫn thấy và chạm được ba tab mà không phải cuộn. */
const shots = process.env.GEO_SHOTS;
const TABS = ['solution', 'ask', 'hint'];

/** Hộp các phần chính của màn; thiếu phần nào thì null. */
const boxes = (page: Page) =>
  page.evaluate(() => {
    const box = (s: string) => {
      const r = document.querySelector(s)?.getBoundingClientRect();
      return r && r.height > 0 ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom) } : null;
    };
    return {
      top: box('.top'), head: box('.e3-head'), stage: box('.gv-stage'), tools: box('[data-testid="viewer-toolbar"]'),
      tabs: box('.e3-tabs'), panel: box('.e3-panel'), rail: box('.rail'), scroll: Math.round(window.scrollY),
    };
  });

/** Chạm vào giữa phần tử thì trúng chính nó (không bị vật khác đè, không nằm ngoài màn). */
const reachable = (page: Page, selector: string) =>
  page.evaluate((s) => {
    const e = document.querySelector(s);
    if (!e) return false;
    const r = e.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !!hit && e.contains(hit);
  }, selector);

for (const [w, h] of [[390, 664], [390, 600], [360, 640], [390, 844], [1366, 768]] as const) {
  for (const on of [false, true]) {
    const low = h < 700 && w < 600;
    test(`${w}×${h}, cờ ${on ? 'bật' : 'tắt'}: ba tab trong tầm mắt, hình và công cụ dùng được`, async ({ page, request }) => {
      await page.addInitScript((v) => localStorage.setItem('geo.h3d', v), on ? '1' : '0');
      await page.setViewportSize({ width: w, height: h });
      await openWorkspace(page, request);
      await settled(page);
      const name = `${w}x${h}-${on ? 'bat' : 'tat'}`;
      console.log('DO', name, JSON.stringify(await boxes(page)));
      if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
      if (!low) return;

      const b = await boxes(page);
      for (const id of TABS) expect.soft(await reachable(page, `[data-testid="e3-tab-${id}"]`), `chạm được tab ${id}`).toBe(true);
      expect.soft(b.stage!.h, 'khung hình').toBeGreaterThanOrEqual(220);
      expect.soft(b.head!.b, 'đề không bị hình che').toBeLessThanOrEqual(b.stage!.y + 1);
      expect.soft(await reachable(page, '[data-testid="viewer-toolbar"] button'), 'chạm được công cụ').toBe(true);
      expect.soft(b.tools!.b, 'công cụ trên bảng ba tab').toBeLessThanOrEqual(b.panel!.y + 1);

      for (const id of TABS) {
        await page.getByTestId(`e3-tab-${id}`).click();
        const panel = page.getByTestId(`e3-tabpanel-${id}`);
        await expect(panel).toBeVisible();
        const limit = (await boxes(page)).rail?.y ?? h;
        await expect.soft.poll(async () => {
          const r = (await panel.boundingBox())!;
          return Math.min(r.y + r.height, limit) - r.y;
        }, { message: `${id}: chỗ đọc` }).toBeGreaterThanOrEqual(100);
        const r = (await panel.boundingBox())!;
        expect.soft(r.y + r.height, `${id}: bảng không lọt dưới thanh dưới`).toBeLessThanOrEqual(limit + 1);
        if (shots && h === 664) await page.screenshot({ path: `${shots}/${name}-${id}.png` });
        if (on) await page.getByTestId('e3-panel-close').click();
      }
    });
  }
}
