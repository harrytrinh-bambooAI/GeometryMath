import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { signInPage } from '../e1/e1.ts';
import { settled, snap, waitScene } from './e3.ts';

/**
 * H1-10: kéo đỉnh bằng một ngón ở bề ngang 390. Playwright không có cử chỉ kéo cảm ứng nên phát sự kiện con trỏ.
 * Kéo đỉnh nằm sau cờ geo.h3d (d469432f): đặt cờ '0' thì một ngón chỉ xoay, hình không đổi.
 */
async function openCone(page: Page, request: APIRequestContext) {
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/hinh-mau/cone?r=3&h=4');
  await waitScene(page);
  await settled(page);
}
const apex = async (page: Page) => (await snap(page)).points.find((p) => p.name === 'S')!;
const touch = (page: Page, events: Array<[string, number, number, number]>) =>
  page.getByTestId('viewer-canvas').evaluate((el, list) => {
    for (const [type, id, x, y] of list)
      el.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: id === 1 }));
  }, events);

test('iPhone: kéo S bằng ngón tay đổi đường cao; ngón thứ hai thì trả về chỗ cũ', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await openCone(page, request);

  const before = await apex(page);
  const [x, y] = before.screen as [number, number];
  await touch(page, [['pointerdown', 1, x, y + 6], ['pointermove', 1, x, y - 14], ['pointermove', 1, x, y - 30]]);
  await expect.poll(async () => (await apex(page)).pos[2]!).toBeGreaterThan(before.pos[2]! + 0.1);
  await touch(page, [['pointerup', 1, x, y - 30]]);
  const after = await apex(page);
  expect(after.pos[2]!).toBeGreaterThan(before.pos[2]! + 0.1);

  const [ax, ay] = after.screen as [number, number];
  await touch(page, [['pointerdown', 1, ax, ay], ['pointermove', 1, ax, ay + 40], ['pointerdown', 2, ax + 90, ay + 90], ['pointerup', 2, ax + 90, ay + 90], ['pointerup', 1, ax, ay + 40]]);
  expect((await apex(page)).pos).toEqual(after.pos);
});

test('iPhone, cờ geo.h3d tắt: kéo một ngón từ S chỉ xoay hình, đường cao giữ nguyên', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '0'));
  await openCone(page, request);

  const before = await apex(page);
  const yaw = (await snap(page)).camera.yaw;
  const [x, y] = before.screen as [number, number];
  await touch(page, [['pointerdown', 1, x, y + 6], ['pointermove', 1, x + 40, y - 14], ['pointermove', 1, x + 80, y - 30], ['pointerup', 1, x + 80, y - 30]]);
  await expect.poll(async () => (await snap(page)).camera.yaw).not.toBe(yaw);
  expect((await apex(page)).pos).toEqual(before.pos);
});
