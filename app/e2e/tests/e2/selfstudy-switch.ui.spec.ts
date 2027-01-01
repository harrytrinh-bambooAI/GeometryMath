/**
 * K-GEOEX83 (PO-155): công tắc và trần lượt bài tự học do AI mô tả phía web, máy chủ GIẢ LẬP (mọi `/api/**` trả trong
 * trình duyệt). Công tắc tắt: không còn ô nhập đề, nút đọc ảnh, nút dựng; hình mẫu vẫn dùng. 403 / 429 hiện câu máy chủ.
 */
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';

const OFF = 'Dựng hình từ đề em tự nhập đang tạm tắt. Em chọn một hình mẫu hoặc làm bài được giao.';
const FULL = 'Hôm nay em đã dùng hết 20 lượt dựng hình. Lượt mới mở lúc 00:00.';
const STATEMENT = 'Cho hình lập phương cạnh a.';
type Refusal = { status: number; code: string; message: string; retryAfter?: number };

async function open(page: Page, enabled: boolean, refusal?: Refusal) {
  await page.clock.setFixedTime(new Date('2027-01-01T11:00:00Z')); // 18:00 giờ Việt Nam
  await page.addInitScript(() => sessionStorage.setItem('geo.token', 'gia'));
  await page.route((u) => u.pathname.startsWith('/api/'), async (route: Route) => {
    const p = new URL(route.request().url()).pathname;
    const json = (body: unknown, status = 200, headers?: Record<string, string>) =>
      route.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    if (p === '/api/v1/account/features')
      return json({ gradingEnabled: false, aiGradingEnabled: false, quizEnabled: false, aiMode: 'mock', selfStudyAiEnabled: enabled });
    if (refusal && p.startsWith('/api/v1/student/self-study'))
      return json({ code: refusal.code, message: refusal.message }, refusal.status,
        refusal.retryAfter ? { 'Retry-After': String(refusal.retryAfter) } : undefined);
    return json({ code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu yêu cầu.' }, 404);
  });
  await page.goto('/hs/tu-hoc');
  await expect(page.getByTestId('e2-shapes')).toBeVisible();
}

test('công tắc tắt: không có lối nhập đề, đọc ảnh, dựng hình bằng AI; hình mẫu vẫn còn', async ({ page }, info) => {
  await open(page, false);
  await expect(page.getByRole('heading', { name: 'Chọn một hình mẫu', exact: true })).toBeVisible();
  for (const id of ['e2-statement', 'e2-build', 'e4-photo', 'e4-photo-input', 'e4-level']) await expect(page.getByTestId(id)).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('tat.png') });
});

test('công tắc bật: có ô nhập đề, nút đọc ảnh, nút dựng', async ({ page }, info) => {
  await open(page, true);
  for (const id of ['e2-statement', 'e2-build', 'e4-photo']) await expect(page.getByTestId(id)).toBeVisible();
  await page.screenshot({ path: info.outputPath('bat.png') });
});

const build = async (page: Page) => {
  await page.getByTestId('e2-statement').fill(STATEMENT);
  await page.getByTestId('e2-build').click();
};
const error = (page: Page) => page.getByTestId('e2-statement-error');

test('429 hết lượt: hiện câu chờ tới 00:00, đề còn nguyên', async ({ page }, info) => {
  await open(page, true, { status: 429, code: 'RATE_LIMITED', message: FULL, retryAfter: 6 * 3600 });
  await build(page);
  await expect(error(page)).toHaveText(FULL);
  await expect(page.getByTestId('e2-statement')).toHaveValue(STATEMENT);
  await page.screenshot({ path: info.outputPath('het-luot.png') });
});

test('429 khác: câu máy chủ kèm giờ thử lại theo Retry-After', async ({ page }) => {
  await open(page, true, { status: 429, code: 'RATE_LIMITED', message: 'Bạn thao tác quá nhanh.', retryAfter: 120 });
  await build(page);
  await expect(error(page)).toHaveText('Bạn thao tác quá nhanh. Em thử lại được từ 18:02.');
});

test('403 tắt giữa chừng: dựng hình và đọc ảnh đề hiện câu máy chủ gửi', async ({ page }) => {
  await open(page, true, { status: 403, code: 'FORBIDDEN', message: OFF });
  await build(page);
  await expect(error(page)).toHaveText(OFF);
  await page.getByTestId('e2-statement').fill('');
  await page.getByTestId('e2-build').click();
  await expect(error(page)).not.toHaveText(OFF);
  await page.getByTestId('e4-photo-input').setInputFiles({ name: 'de.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await expect(error(page)).toHaveText(OFF);
});
