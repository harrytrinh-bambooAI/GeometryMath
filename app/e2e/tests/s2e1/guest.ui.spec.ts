/**
 * K-GEOEX62 · chế độ khách (PO-153) với DỮ LIỆU GIẢ theo hợp đồng API của đặc tả K-GEOEX60: chặn mọi /api bằng
 * page.route. Ca này chỉ kiểm màn hình; hợp đồng phía máy chủ do ca của Dev BE kiểm.
 */
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';

const ID = 'guest_123456789';
const WARN = 'Không cần tên hay thông tin cá nhân. Nếu 30 ngày liền không dùng, tài khoản và dữ liệu sẽ bị xoá.';
const AFTER =
  'Mất mã người dùng thì không vào lại được; quên mật khẩu thì dùng mã khôi phục. 30 ngày liền không dùng, tài khoản sẽ bị xoá.';
const BANNER = 'Tài khoản khách · Sẽ bị xoá nếu không dùng lại trước ngày 31/01/2027.';

async function mockApi(page: Page, role: 'TEACHER' | 'STUDENT') {
  const sent: Array<{ path: string; body: Record<string, unknown> }> = [];
  const who = { token: 'gia', role, userId: 'u-khach', displayName: ID, userCode: ID };
  await page.route('**/api/**', async (route: Route) => {
    const rq = route.request();
    const path = new URL(rq.url()).pathname;
    const json = (body: unknown) => route.fulfill({ contentType: 'application/json', body: JSON.stringify(body) });
    if (rq.method() === 'POST' && rq.postData()) sent.push({ path, body: rq.postDataJSON() as Record<string, unknown> });
    if (path === '/api/v1/auth/privacy-notice') return json({ version: '1.0', title: 'Riêng tư', body: 'Nội dung' });
    if (path === '/api/v1/auth/register') return json({ ...who, guest: true, recoveryCode: 'RC-AAAA-BBBB-CCCC', inactiveDeleteDays: 30 });
    if (path === '/api/v1/auth/code-login') return json({ ...who, mustChangePassword: false });
    if (path === '/api/v1/account/me') return json({ id: 'u-khach', role, displayName: ID, guest: true, deleteAfter: '2027-01-30T18:00:00Z' });
    if (path === '/api/v1/account/privacy') return json({ required: false });
    return json({ items: [] });
  });
  return sent;
}

for (const [area, role, home] of [
  ['hs', 'STUDENT', /\/hs\/bai-cua-em$/],
  ['gv', 'TEACHER', /\/gv\/kho-de$/],
] as const) {
  test(`Khách ${area}: tạo, thấy mã và lời báo, đăng xuất, đăng nhập lại thấy dải nhắc @TC-KHUNG-62`, async ({ page }) => {
    const sent = await mockApi(page, role);
    await page.goto(`/${area}/dang-ky`);
    await page.getByTestId('s2e1-to-guest').click();
    await expect(page).toHaveURL(new RegExp(`/${area}/khach$`));
    await expect(page.getByTestId('s2e1-name')).toHaveCount(0);
    await expect(page.getByTestId('s2e1-guest-warning')).toHaveText(
      role === 'TEACHER' ? `${WARN} Các lớp thầy cô tạo cũng sẽ đóng.` : WARN,
    );
    await page.getByTestId('s2e1-password').fill('MatKhau#2026');
    await page.getByTestId('s2e1-privacy').check();
    await page.getByTestId('s2e1-register-submit').click();

    await expect(page.getByTestId('s2e1-user-code')).toHaveText(ID);
    await expect(page.getByTestId('s2e1-copy-user-code')).toHaveText('Sao chép');
    await expect(page.getByTestId('s2e1-recovery-code')).toHaveText('RC-AAAA-BBBB-CCCC');
    await expect(page.getByTestId('s2e1-warning')).toContainText('Hãy chép lại mã người dùng, mật khẩu và mã khôi phục.');
    await expect(page.getByTestId('s2e1-warning')).toContainText(AFTER);
    const reg = sent.find((s) => s.path === '/api/v1/auth/register')!.body;
    expect(reg).toMatchObject({ guest: true, role: area === 'gv' ? 'teacher' : 'student', privacyAck: true });
    expect(reg).not.toHaveProperty('displayName');

    await page.getByTestId('s2e1-saved').check();
    await page.getByTestId('s2e1-continue').click();
    await expect(page).toHaveURL(home);
    await expect(page.getByTestId('shell-guest-banner')).toHaveText(BANNER);

    await page.getByTestId(`${area}-logout`).click();
    await expect(page).toHaveURL(new RegExp(`/${area}/dang-nhap-ma`));
    await expect(page.getByTestId('shell-guest-banner')).toHaveCount(0);
    await page.getByTestId('s2e1-login-code').fill(ID);
    await page.getByTestId('s2e1-login-password').fill('MatKhau#2026');
    await page.getByTestId('s2e1-login-submit').click();
    await expect(page).toHaveURL(home);
    await expect(page.getByTestId('shell-guest-banner')).toHaveText(BANNER);
  });
}

test('Màn đăng nhập có lối vào chế độ khách @TC-KHUNG-62', async ({ page }) => {
  await mockApi(page, 'STUDENT');
  await page.goto('/hs/dang-nhap-ma');
  await page.getByTestId('s2e1-to-guest').click();
  await expect(page).toHaveURL(/\/hs\/khach$/);
  await expect(page.getByTestId('s2e1-register-submit')).toBeDisabled();
});
