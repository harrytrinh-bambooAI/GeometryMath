import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';

/** K-GEOH3D25: mục "Hoặc chọn một hình mẫu" không được để trống lặng lẽ khi đang tải hoặc tải hỏng. */
for (const [width, height] of [[1366, 768], [390, 844]] as const) {
  test(`hình mẫu ở ${width}: đang tải có câu báo, lỗi mạng có nút thử lại; đầu trang một dòng`, async ({ page, request }) => {
    await page.setViewportSize({ width, height });
    // K-GEOH3D75: nửa đầu là màn cũ (đường tắt), nửa sau đổi sang '1'
    await page.addInitScript(() => localStorage.getItem('geo.h3d') ?? localStorage.setItem('geo.h3d', '0'));
    await signInPage(page, request, 'F-GEO-020', '11A1');
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    let fail = true;
    await page.route('**/api/v1/geometry/templates', async (route) => {
      if (!fail) return route.continue();
      await held;
      await route.abort();
    });
    await page.goto('/hs/tu-hoc');
    await expect(page.getByTestId('e2-templates-loading')).toBeVisible();
    release();
    await expect(page.getByTestId('e2-templates-error')).toBeVisible();
    await expect(page.getByTestId('e2-templates-loading')).toHaveCount(0);
    fail = false;
    await page.getByTestId('e2-templates-error-retry').click();
    await expect(page.getByTestId('e2-templates').getByRole('button')).toHaveCount(6);
    await expect(page.getByTestId('e2-templates-error')).toHaveCount(0);
    await page.getByTestId('e2-templates').scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath(`co-tat-${width}.png`) });

    // "Đăng xuất" và tên vùng mỗi thứ một dòng, nút vẫn đủ chạm
    const box = (await page.getByTestId('hs-logout').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeLessThan(60);
    expect((await page.getByTestId('hs-title').boundingBox())!.height).toBeLessThan(30);

    await page.evaluate(() => localStorage.setItem('geo.h3d', '1'));
    await page.reload();
    await expect(page.getByTestId('e2-shapes').getByRole('link')).toHaveCount(7);
    await page.getByTestId('e2-shapes').scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath(`co-bat-${width}.png`) });
  });
}
