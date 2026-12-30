import { expect, test } from '../../support/fixtures.ts';
import { signInPage } from '../e1/e1.ts';
import { settled, snap, tapEdge, waitScene } from './e3.ts';

/** K-GEOH3D62 (THU-DOT-1 L4, L8, L9): Khám phá giữ hình đang dựng; Chia tỉ lệ ra ngay ô tỉ số; điểm chạy có thanh Vị trí. */
test('Khám phá: ô tỉ số trong thanh công cụ, thanh Vị trí, tải lại còn nguyên, Làm lại từ đầu', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  const mine = async () => (await snap(page)).points.filter((p) => p.user);

  await settled(page);
  await tapEdge(page, 'SB');
  await page.getByTestId('viewer-tool-ratio').click();
  await expect(page.getByTestId('viewer-point-menu')).toHaveCount(0);
  await page.getByTestId('viewer-ratio-n').fill('2');
  await page.getByTestId('viewer-ratio-ok').click();
  await expect.poll(async () => (await mine()).length).toBe(1);

  await page.keyboard.press('Escape');
  await settled(page);
  await tapEdge(page, 'SC');
  await page.getByTestId('viewer-tool-free').click();
  const slider = page.getByTestId('viewer-position');
  await expect(slider).toBeVisible();
  const before = (await mine()).at(-1)!.pos;
  await slider.focus();
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await mine()).at(-1)!.pos).not.toEqual(before);
  const drawn = (await mine()).map((p) => [p.name, p.pos]);

  await page.reload();
  await waitScene(page);
  await expect.poll(async () => (await mine()).map((p) => [p.name, p.pos])).toEqual(drawn);

  await page.getByTestId('e4-explore-restart').click();
  await page.getByTestId('e4-explore-restart').click();
  await waitScene(page);
  await expect.poll(async () => (await mine()).length).toBe(0);
  await page.reload();
  await waitScene(page);
  expect(await mine()).toHaveLength(0);
});
