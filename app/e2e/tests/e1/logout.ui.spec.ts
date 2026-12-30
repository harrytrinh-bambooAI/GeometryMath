import { expect, test } from '../../support/fixtures.ts';
import type { APIRequestContext, Page } from '@playwright/test';
import { API, ids } from './e1.ts';

/** K-GEOH3D23: nút "Đăng xuất". Phiên đặt MỘT lần (không dùng addInitScript, để tải lại không tự đăng nhập lại). */
async function enter(page: Page, request: APIRequestContext) {
  const u = ids.users['F-GEO-020']!;
  const r = await request.post(`${API}/dev/token`, { data: { orgId: ids.orgs['F-GEO-001']!.id, userId: u.id, role: u.role } });
  const { token } = (await r.json()) as { token: string };
  await page.goto('/hs/vao-lop');
  await page.evaluate(
    ([t, m]) => {
      sessionStorage.setItem('geo.token', t!);
      sessionStorage.setItem('geo.e1.me', m!);
    },
    [token, JSON.stringify({ role: u.role, userId: u.id, displayName: u.displayName })],
  );
  await page.goto('/hs/bai-cua-em');
  await page.getByTestId('e2-nav-tu-hoc').click();
  return u;
}
const stored = (page: Page) =>
  page.evaluate(() => ({ token: sessionStorage.getItem('geo.token'), me: sessionStorage.getItem('geo.e1.me'), drafts: Object.keys(localStorage).filter((k) => k.startsWith('geo.h3d.draft:')).length }));

for (const [width, height] of [[1366, 768], [390, 844]] as const) {
  test(`đăng xuất ở ${width}: hỏi khi còn phần vẽ, xóa phiên và nháp, Quay lại không thấy dữ liệu cũ`, async ({ page, request }) => {
    await page.setViewportSize({ width, height });
    const u = await enter(page, request);
    await page.evaluate((id) => localStorage.setItem(`geo.h3d.draft:${id}:x`, '{}'), u.id);
    const out = page.getByTestId('hs-logout');
    await expect(out).toBeInViewport();
    await page.screenshot({ path: test.info().outputPath(`logout-${width}.png`) });

    let asked = 0;
    page.once('dialog', (d) => (asked++, void d.dismiss()));
    await out.click();
    await expect.poll(() => asked).toBe(1); // hộp hỏi mở sau khi đọc bài chưa nộp trên máy
    expect((await stored(page)).drafts).toBe(1);
    await expect(page).toHaveURL(/\/hs\/tu-hoc$/);

    page.once('dialog', (d) => (asked++, void d.accept()));
    await out.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/hs\/vao-lop$/);
    await expect.poll(() => asked).toBe(2);
    expect(await stored(page)).toEqual({ token: null, me: null, drafts: 0 });
    await expect(out).toHaveCount(0);

    await page.goBack();
    await expect(page).toHaveURL(/\/hs\/bai-cua-em$/);
    await expect(out).toHaveCount(0);
    await expect(page.getByTestId('e1-greeting').filter({ hasText: u.displayName })).toHaveCount(0);
    await expect(page.locator('[data-testid^="e1-my-assignments-item"], .e1-assignment')).toHaveCount(0);
  });
}
