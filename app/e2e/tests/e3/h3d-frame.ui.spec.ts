import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, snap, tapAt } from './e3.ts';

/** K-GEOH3D60: câu báo dưới khung hiện / tắt làm khung thấp đi vài chục px; hình không được tự căn lại dưới ngón tay. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});

for (const [w, h] of [[390, 844], [1024, 768]] as const) {
  test(`${w}: thanh dưới cao thêm 30px: hình giữ nguyên thu phóng và độ dời, chạm chỗ cũ vẫn trúng`, async ({ page, request }) => {
    await page.setViewportSize({ width: w, height: h });
    await openWorkspace(page, request);
    // đứng yên trước đã: lần căn đầu lúc mở
    await page.waitForTimeout(500);
    const before = await snap(page);
    // mỗi nấc 6px: chắc chắn đi qua mọi mốc làm tròn cỡ khung
    for (let extra = 6; extra <= 30; extra += 6) {
      await page.locator('.h3d-foot').evaluate((el, px) => (el.style.paddingBottom = `${px}px`), extra);
      await page.waitForTimeout(100);
      expect((await snap(page)).camera, `cao thêm ${extra}px`).toEqual(before.camera);
    }
    const s = before.points.find((p) => p.name === 'S')!;
    await tapAt(page, s.screen[0]!, s.screen[1]!);
    await expect.poll(async () => (await snap(page)).selection?.label ?? '').toContain('S');
  });
}

test('xoay máy (khung đổi nhiều): hình vẫn được căn lại vào khung', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkspace(page, request);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect
    .poll(async () => {
      const s = await snap(page);
      const { left, top, width, height } = s.viewport;
      return s.points.every((p) => p.screen[0]! >= left && p.screen[0]! <= left + width && p.screen[1]! >= top && p.screen[1]! <= top + height);
    })
    .toBe(true);
});
