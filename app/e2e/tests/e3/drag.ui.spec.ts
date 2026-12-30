import type { Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { signInPage } from '../e1/e1.ts';
import { openWorkspace, snap, tapEdge, tool, waitScene, type Snap } from './e3.ts';

/** H1-10: kéo điểm và đỉnh bằng chuột (TECH-HINH-3D mục 3). */

const handles = async (page: Page) => ((await snap(page)) as Snap & { handles: string[] }).handles;
const point = async (page: Page, name: string) => (await snap(page)).points.find((p) => p.name === name)!;
async function dragFrom(page: Page, name: string, dx: number, dy: number) {
  const [x, y] = (await point(page, name)).screen as [number, number];
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(x + (dx * i) / 8, y + (dy * i) / 8);
  await page.mouse.up();
}
const history = async (page: Page) => ((await snap(page)) as Snap & { history: { back: number } }).history.back;

// công cụ đợt 1 (cờ geo.h3d): tắt cờ thì màn như trước, không có các nút và cách kéo này
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});

test('Hình mẫu: kéo đỉnh S của nón đổi đường cao, một lần kéo một bước', async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/hinh-mau/cone?r=3&h=4');
  await waitScene(page);
  expect(await handles(page)).toEqual(expect.arrayContaining(['S', 'M']));
  await expect(page.getByTestId('viewer-handle-S')).toBeVisible();
  const before = await snap(page);
  const s0 = await point(page, 'S');
  await dragFrom(page, 'S', 0, -40);
  const s1 = await point(page, 'S');
  expect(s1.pos[2]).toBeGreaterThan(s0.pos[2]! + 0.1);
  expect(await history(page)).toBe(1);
  expect((await snap(page)).camera.yaw, 'kéo đỉnh không xoay hình').toBe(before.camera.yaw);
});

test('Bài còn khóa: không kéo được đỉnh (kéo từ S là xoay), kéo được điểm tự đặt', async ({ page, request }) => {
  await openWorkspace(page, request);
  expect(await handles(page)).toEqual([]);
  const yaw = (await snap(page)).camera.yaw;
  await dragFrom(page, 'S', 60, 0);
  expect((await snap(page)).camera.yaw).not.toBe(yaw);

  await tool(page, 'point');
  await tapEdge(page, 'SD');
  await page.getByTestId('viewer-point-free').click();
  expect(await handles(page)).toEqual(['M']);
  const m0 = await point(page, 'M');
  const back = await history(page);
  const d = (await point(page, 'D')).screen;
  await dragFrom(page, 'M', (d[0]! - m0.screen[0]!) / 2, (d[1]! - m0.screen[1]!) / 2);
  expect((await point(page, 'M')).pos).not.toEqual(m0.pos);
  expect(await history(page)).toBe(back + 1);
});
