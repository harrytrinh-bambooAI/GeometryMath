import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { signInPage } from '../e1/e1.ts';
import { settled, snap, waitScene } from './e3.ts';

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
