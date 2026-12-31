import { expect, test } from '../../support/fixtures.ts';
import { signInPage } from '../e1/e1.ts';
import { openWorkspace } from './e3.ts';

/** K-GEOH3D75 (PO duyệt 31/12): máy chưa đặt gì thì thấy màn dựng hình; `geo.h3d = '0'` trở về màn cũ. */
test('chưa đặt cờ: màn dựng hình; đặt "0": màn cũ', async ({ page, request }) => {
  await openWorkspace(page, request);
  expect(await page.evaluate(() => localStorage.getItem('geo.h3d'))).toBeNull();
  await expect(page.getByTestId('viewer-bar')).toBeVisible();
  await expect(page.getByTestId('viewer-views-toggle')).toBeVisible();
  await page.evaluate(() => localStorage.setItem('geo.h3d', '0'));
  await page.reload();
  await expect(page.getByTestId('viewer-view-front')).toBeVisible();
  await expect(page.getByTestId('viewer-bar')).toHaveCount(0);
});

test('chưa đặt cờ: Tự học có lối vào Oxyz', async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/tu-hoc');
  await expect(page.getByTestId('e2-oxyz')).toBeVisible();
});

test('trình duyệt chặn localStorage của cờ: vẫn là màn dựng hình', async ({ page, request }) => {
  await page.addInitScript(() => {
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k: string) {
      if (k === 'geo.h3d') throw new Error('SecurityError');
      return get.call(this, k);
    };
  });
  await openWorkspace(page, request);
  await expect(page.getByTestId('viewer-bar')).toBeVisible();
});
