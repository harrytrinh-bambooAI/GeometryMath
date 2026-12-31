import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, settled, snap, tapAt, type Snap } from './e3.ts';

/** K-GEOH3D66: hai chỗ bố cục 390 và câu báo Oxyz đọc trọn (THU-DOT-1 N3, mục 5). */
const shots = process.env.GEO_SHOTS;
const flagOn = (page: Page) => page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
const shot = async (page: Page, name: string) => {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
};
test.use({ viewport: { width: 390, height: 664 } });

test('390 Oxyz: câu gõ sai đọc trọn, không cắt dòng', async ({ page, request }) => {
  await flagOn(page);
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/tu-hoc');
  await page.getByTestId('e2-oxyz').click();
  await page.getByTestId('e4-oxyz-input').fill('đối xứng gì đó');
  await page.getByTestId('e4-oxyz-input').press('Enter');
  const error = page.getByTestId('e4-oxyz-error');
  await expect(error).toContainText('V(ABCD)');
  await shot(page, 'N3-cau-bao');
  expect(await error.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
});

/** Một chỗ trong mặt khối mà không sát đỉnh nào. */
const middle = (s: Snap): [number, number] => {
  const f = s.faces[0]!.screen;
  return [f.reduce((a, p) => a + p[0]!, 0) / f.length, f.reduce((a, p) => a + p[1]!, 0) / f.length];
};

test('390: đang chọn một mặt có vật phía sau thì "Chọn vật phía sau" trong tầm mắt', async ({ page, request }) => {
  await flagOn(page);
  await openWorkspace(page, request);
  await settled(page);
  await tapAt(page, ...middle(await snap(page)));
  expect((await snap(page)).selection?.kind).toBe('face');
  const b = (await page.getByTestId('viewer-tool-behind').boundingBox())!;
  const row = (await page.locator('.h3d-tools').boundingBox())!;
  await shot(page, 'd-phia-sau');
  expect(b.x + b.width).toBeLessThanOrEqual(row.x + row.width + 1);
});

for (const on of [false, true]) {
  test(`390, cờ ${on ? 'bật' : 'tắt'}: nút "Đăng xuất" không đẩy khung tụt che ba tab`, async ({ page, request }) => {
    await (on ? flagOn(page) : page.addInitScript(() => localStorage.setItem('geo.h3d', '0')));
    await page.setViewportSize({ width: 390, height: 844 });
    await openWorkspace(page, request);
    const top = page.locator('.top');
    if (await top.isVisible()) expect((await top.boundingBox())!.height).toBeLessThanOrEqual(55);
    await shot(page, `d-dang-xuat-${on ? 'bat' : 'tat'}`);
    const rail = (await page.locator('.rail').isVisible()) ? (await page.locator('.rail').boundingBox())!.y : 844;
    for (const id of ['hint', 'solution', 'ask']) {
      const tab = (await page.getByTestId(`e3-tab-${id}`).boundingBox())!;
      expect(tab.y + tab.height, id).toBeLessThanOrEqual(rail + 1);
    }
  });
}
