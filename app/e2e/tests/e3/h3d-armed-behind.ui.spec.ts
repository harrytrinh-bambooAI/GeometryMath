import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { settled, snap, tapAt, waitScene, type Snap } from './e3.ts';
import { chips } from './h3d-play.ts';

/** K-GEOH3D83: công cụ đang chờ chọn mặt vẫn lấy được mặt bị che bằng "Chọn vật phía sau" (UX HINH-3D mục 3 luật 4). */

/** Chỗ có hai mặt chồng nhau, xa mọi đỉnh và cạnh. */
function overlap(s: Snap): [number, number] {
  const inside = (x: number, y: number, poly: number[][]) =>
    poly.reduce((odd, a, i) => {
      const b = poly[(i + 1) % poly.length]!;
      return a[1]! > y !== b[1]! > y && x < a[0]! + ((y - a[1]!) * (b[0]! - a[0]!)) / (b[1]! - a[1]!) ? !odd : odd;
    }, false);
  const clear = (x: number, y: number) =>
    Math.min(
      ...s.points.map((p) => Math.hypot(p.screen[0]! - x, p.screen[1]! - y) - 8),
      ...s.edges.map((e) => {
        const [a, b] = e.screen as [number[], number[]];
        const [dx, dy] = [b[0]! - a[0]!, b[1]! - a[1]!];
        const t = Math.max(0, Math.min(1, ((x - a[0]!) * dx + (y - a[1]!) * dy) / (dx * dx + dy * dy || 1)));
        return Math.hypot(x - a[0]! - t * dx, y - a[1]! - t * dy);
      }),
    );
  const all = s.faces.flatMap((f) => f.screen);
  const range = (k: number) => [Math.min(...all.map((p) => p[k]!)), Math.max(...all.map((p) => p[k]!))] as const;
  let best = { x: 0, y: 0, d: 0 };
  for (let x = range(0)[0]; x < range(0)[1]; x += 4)
    for (let y = range(1)[0]; y < range(1)[1]; y += 4) {
      const d = clear(x, y);
      if (d > best.d && s.faces.filter((f) => inside(x, y, f.screen as number[][])).length >= 2) best = { x, y, d };
    }
  expect(best.d, 'có chỗ hai mặt chồng nhau').toBeGreaterThan(12);
  return [best.x, best.y];
}

async function open(page: Page, request: Parameters<typeof signInPage>[1], tpl: string) {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await page.addInitScript(() => Object.keys(localStorage).filter((k) => k.startsWith('geo.h3d.draft:')).forEach((k) => localStorage.removeItem(k)));
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto(`/hs/kham-pha/${tpl}`);
  await waitScene(page);
  await settled(page);
}
const arm = async (page: Page, id: string) => {
  await page.getByTestId(`viewer-tool-${id}`).click();
  await settled(page);
};

for (const [tpl, width, height] of [['pyramid', 1366, 768], ['prism', 1366, 768], ['pyramid', 390, 844]] as const) {
  test(`${tpl} ${width}: "Mở rộng" đang chờ, đổi được sang mặt bị che; một lần hoàn tác là hết`, async ({ page, request }) => {
    await page.setViewportSize({ width, height });
    await open(page, request, tpl);
    const clean = await page.locator('svg.gv-canvas polygon').count();
    await arm(page, 'extend');
    await tapAt(page, ...overlap(await snap(page)));
    await expect(chips(page)).toHaveCount(1);
    const front = await chips(page).first().textContent();
    const behind = page.getByTestId('viewer-tool-behind');
    await expect(behind).toBeInViewport();
    await behind.click();
    await expect(chips(page)).toHaveCount(1);
    await expect(chips(page).first()).not.toHaveText(front!);
    await settled(page);
    // bản mở rộng của mặt trước đã được thay, không chồng thêm
    await page.getByTestId('viewer-bar-undo').click();
    await expect(page.locator('svg.gv-canvas polygon')).toHaveCount(clean);
  });

  test(`${tpl} ${width}: "Khoảng cách" đang chờ vật thứ hai, đổi mặt đầu sang mặt bị che`, async ({ page, request }) => {
    await page.setViewportSize({ width, height });
    await open(page, request, tpl);
    await arm(page, 'length');
    await tapAt(page, ...overlap(await snap(page)));
    await expect(chips(page)).toHaveCount(1);
    const front = await chips(page).first().textContent();
    const behind = page.getByTestId('viewer-tool-behind');
    await expect(behind).toBeInViewport();
    await behind.click();
    await expect(chips(page)).toHaveCount(1);
    await expect(chips(page).first()).not.toHaveText(front!);
    expect((await snap(page)).measures).toHaveLength(0);
  });
}
