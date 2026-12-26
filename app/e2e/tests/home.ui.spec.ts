import { expect, test } from '../support/fixtures.ts';

// Test khung (@TC-KHUNG-03): mở trang chủ qua giao diện thật (bản build, proxy tới máy chủ), vào vùng Giáo viên.
test('trang chủ mở, máy chủ sẵn sàng, giờ Việt Nam, vào vùng Giáo viên @TC-KHUNG-03 @smoke', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('home-title')).toHaveText('Hình Học Không Gian Cùng AI');
  await expect(page.getByTestId('home-server-status')).toHaveAttribute('data-status', 'UP');
  await expect(page.getByTestId('home-server-status')).toHaveText('Máy chủ sẵn sàng');
  await expect(page.getByTestId('home-clock')).toHaveText(/^Giờ Việt Nam: \d{2}:\d{2} \d{2}\/\d{2}\/\d{4}$/);

  await page.getByTestId('home-role-teacher').click();
  await expect(page).toHaveURL(/\/gv$/);
  await expect(page.getByTestId('gv-title')).toHaveText('Giáo viên');
  // K-GEODEMO3: trang đầu là lối tắt bằng lời thường, không còn mã nội bộ / số màn
  await expect(page.getByTestId('gv-overview-kho-de')).toContainText('Kho đề');
  await expect(page.getByTestId('gv-overview')).not.toContainText(/\bE[1-7]\b|S\d-?E\d|\d+ màn/);
});
