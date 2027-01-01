import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { OVERLAY } from '../../demo-vi/kit-vi.ts';
import { signInPage } from '../e1/e1.ts';
import { settled, snap, tapAt, waitScene, type Snap } from './e3.ts';
import { chips } from './h3d-play.ts';

/** K-GEOEX70: ba lỗi giao diện màn Khám phá phát hiện khi quay demo 3D. */
async function explore(page: Page, request: APIRequestContext, width: number, height: number) {
  await page.setViewportSize({ width, height });
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  await settled(page);
}

for (const [width, height] of [[1440, 900], [1920, 1080], [1440, 1200]] as const) {
  test(`A: mở bảng "Hình" ở ${width}×${height} thì đáy hình và thanh công cụ thấy đủ`, async ({ page, request }) => {
    await explore(page, request, width, height);
    await expect(page.getByTestId('viewer-params')).toBeVisible();
    const bottom = (css: string) => page.locator(css).evaluate((e) => Math.round(e.getBoundingClientRect().bottom));
    await expect.poll(() => bottom('.e4-explore'), { message: 'đáy màn Khám phá (px)' }).toBeLessThanOrEqual(height);
    // dưới 1008 px, thanh điều hướng dọc tự nó cao hơn cửa sổ (mọi màn, ngoài phạm vi K-GEOEX70) nên chỉ kiểm cuộn trang khi đủ cao
    if (height >= 1080) expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight), 'trang cao hơn cửa sổ (px)').toBeLessThanOrEqual(0);
    const v = (await snap(page)).viewport;
    expect(v.top + v.height, 'đáy khung hình').toBeLessThanOrEqual(height);
    await expect(page.getByTestId('viewer-tool-angle')).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId('viewer-tool-segment')).toBeInViewport({ ratio: 1 });
    // bảng cao hơn chỗ còn lại thì cuộn trong bảng: thẻ đáy cuối cùng vẫn tới được
    const last = page.getByTestId('viewer-params').locator('button').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    await page.screenshot({ path: test.info().outputPath(`bang-hinh-${width}x${height}.png`) });
  });
}

type Pt = [number, number];
const within = (poly: number[][], [x, y]: Pt) =>
  poly.reduce((hit, a, i) => {
    const b = poly[(i + 1) % poly.length]!;
    return a[1]! > y !== b[1]! > y && x < ((b[0]! - a[0]!) * (y - a[1]!)) / (b[1]! - a[1]!) + a[0]! ? !hit : hit;
  }, false);
const clearance = (s: Snap, [x, y]: Pt) =>
  Math.min(
    ...s.points.map((p) => Math.hypot(p.screen[0]! - x, p.screen[1]! - y) - 12),
    ...s.edges.map((e) => {
      const [a, b] = e.screen as [number[], number[]];
      const [dx, dy] = [b[0]! - a[0]!, b[1]! - a[1]!];
      const t = Math.max(0, Math.min(1, ((x - a[0]!) * dx + (y - a[1]!) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(x - a[0]! - t * dx, y - a[1]! - t * dy);
    }),
  );
const faceOf = (s: Snap, names: string) => {
  const want = [...names].map((n) => s.points.find((p) => p.name === n)!.screen);
  return s.faces.find((f) => f.screen.length === want.length && want.every((w) => f.screen.some((q) => Math.hypot(q[0]! - w[0]!, q[1]! - w[1]!) < 1.5)))!;
};
/** Chỗ thoáng nhất nằm trong cả hai mặt trên màn. */
function overlap(s: Snap, one: string, two: string): Pt {
  const [a, b] = [faceOf(s, one).screen, faceOf(s, two).screen];
  const v = s.viewport;
  let best: { at: Pt; d: number } | null = null;
  for (let x = v.left; x < v.left + v.width; x += 6)
    for (let y = v.top; y < v.top + v.height; y += 6) {
      if (!within(a, [x, y]) || !within(b, [x, y])) continue;
      const d = clearance(s, [x, y]);
      if (!best || d > best.d) best = { at: [x, y], d };
    }
  expect(best && best.d > 18, `chỗ chồng của ${one} và ${two}`).toBeTruthy();
  return best!.at;
}
/** Chỗ trong mặt thứ nhất nhưng ngoài mặt thứ hai. */
function apart(s: Snap, one: string, other: string): Pt {
  const [a, b] = [faceOf(s, one).screen, faceOf(s, other).screen];
  const c: Pt = [0, 1].map((k) => a.reduce((sum, p) => sum + p[k]!, 0) / a.length) as Pt;
  const spots = [c, ...a.map((p) => [c[0] * 0.5 + p[0]! * 0.5, c[1] * 0.5 + p[1]! * 0.5] as Pt)];
  return spots.filter((p) => !within(b, p)).sort((p, q) => clearance(s, q) - clearance(s, p))[0]!;
}

test('B: đã chọn mặt (SBC), chạm mặt đáy ABCD khuất sau nó thì giữ đủ hai mặt và đo được góc', async ({ page, request }) => {
  await explore(page, request, 1440, 1200);
  await page.keyboard.press('Escape'); // đóng bảng "Hình"
  await settled(page);
  const s = await snap(page);
  const hidden = overlap(s, 'SBC', 'ABCD');
  await tapAt(page, ...apart(s, 'SBC', 'ABCD'));
  await expect(chips(page)).toHaveText([/SBC/]);
  await tapAt(page, ...hidden);
  await expect(chips(page)).toHaveText([/SBC/, /ABCD/]);
  await page.getByTestId('viewer-tool-angle').click();
  await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
});

test('B: chạm lại đúng chỗ vừa chọn mặt thì vẫn bỏ chọn', async ({ page, request }) => {
  await explore(page, request, 1440, 1200);
  await page.keyboard.press('Escape');
  await settled(page);
  const at = overlap(await snap(page), 'SBC', 'ABCD');
  await tapAt(page, ...at);
  await expect(chips(page)).toHaveText([/SBC/]);
  await page.waitForTimeout(600); // không tính là chạm đúp
  await tapAt(page, ...at);
  await expect(chips(page)).toHaveCount(0);
});

for (const [width, height] of [[1440, 1200], [1440, 900]] as const) {
  test(`C: nhãn "Bản demo" của bộ quay không đè nút Đăng xuất (${width}×${height})`, async ({ page, request }) => {
    await page.addInitScript(OVERLAY);
    await explore(page, request, width, height);
    const badge = (await page.locator('#__demo_badge').boundingBox())!;
    const out = (await page.getByRole('button', { name: 'Đăng xuất' }).boundingBox())!;
    const apartX = badge.x + badge.width <= out.x || out.x + out.width <= badge.x;
    const apartY = badge.y + badge.height <= out.y || out.y + out.height <= badge.y;
    expect(apartX || apartY, `nhãn ${JSON.stringify(badge)} đè nút ${JSON.stringify(out)}`).toBe(true);
  });
}
