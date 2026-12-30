import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { snap, waitScene } from '../e3/e3.ts';

/** K-GEOH3D23 (UX HINH-3D mục 7): thẻ loại hình ở Tự học mở màn khám phá, đổi hình ngay tại đó. Sau cờ `geo.h3d`. */
for (const [width, height] of [[1366, 768], [390, 844]] as const) {
  test(`Tự học ở ${width}: thẻ loại hình mở khám phá và đổi được hình`, async ({ page, request }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
    await signInPage(page, request, 'F-GEO-020', '11A1');
    await page.goto('/hs/tu-hoc');
    const cards = page.getByTestId('e2-shapes').getByRole('link');
    await expect(cards).toHaveText(['Hình chóp', 'Tứ diện', 'Lăng trụ', 'Hình hộp', 'Hình nón', 'Hình trụ', 'Hình cầu']);
    await cards.first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath(`tu-hoc-${width}.png`) });
    await page.getByTestId('e2-shape-pyramid').click();
    await expect(page).toHaveURL(/\/hs\/kham-pha\/pyramid$/);
    await waitScene(page);
    const names = async () => (await snap(page)).points.map((p) => p.name).sort().join('');
    await expect.poll(names).toContain('S');
    // màn rộng mở sẵn bảng "Hình"; điện thoại mở bằng nút rồi sang thẻ "Đổi hình"
    if (width <= 600) {
      await page.getByTestId('viewer-bar-params').click();
      await page.getByTestId('viewer-tab-solid').click();
    }
    await page.getByTestId('viewer-solid-box').click();
    await expect.poll(async () => (await snap(page)).points.length).toBe(8);
    await page.screenshot({ path: test.info().outputPath(`kham-pha-${width}.png`) });
    await expect(page.locator('[data-testid^="e4-param-"]')).toHaveCount(0);
  });
}
