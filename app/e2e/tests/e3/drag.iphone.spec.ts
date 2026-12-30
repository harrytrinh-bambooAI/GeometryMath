import { expect, test } from '../../support/fixtures.ts';
import { signInPage } from '../e1/e1.ts';
import { snap, waitScene } from './e3.ts';

/** H1-10: kéo đỉnh bằng một ngón ở bề ngang 390. Playwright không có cử chỉ kéo cảm ứng nên phát sự kiện con trỏ. */
test('iPhone: kéo S bằng ngón tay đổi đường cao; ngón thứ hai thì trả về chỗ cũ', async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/hinh-mau/cone?r=3&h=4');
  await waitScene(page);
  const top = async () => (await snap(page)).points.find((p) => p.name === 'S')!;
  const touch = async (events: Array<[string, number, number, number]>) =>
    page.getByTestId('viewer-canvas').evaluate((el, list) => {
      for (const [type, id, x, y] of list)
        el.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: id === 1 }));
    }, events);

  const before = await top();
  const [x, y] = before.screen as [number, number];
  await touch([['pointerdown', 1, x, y + 6], ['pointermove', 1, x, y - 14], ['pointermove', 1, x, y - 30]]);
  await expect.poll(async () => (await top()).pos[2]!).toBeGreaterThan(before.pos[2]! + 0.1);
  await touch([['pointerup', 1, x, y - 30]]);
  const after = await top();
  expect(after.pos[2]!).toBeGreaterThan(before.pos[2]! + 0.1);

  const [ax, ay] = after.screen as [number, number];
  await touch([['pointerdown', 1, ax, ay], ['pointermove', 1, ax, ay + 40], ['pointerdown', 2, ax + 90, ay + 90], ['pointerup', 2, ax + 90, ay + 90], ['pointerup', 1, ax, ay + 40]]);
  expect((await top()).pos).toEqual(after.pos);
});
