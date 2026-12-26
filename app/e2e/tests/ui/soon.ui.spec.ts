import { expect, test } from '../../support/fixtures.ts';
import { signIn } from '../s3e1/s3e1.ts';
import { s5e4World } from '../s5e4/s5e4.ts';

/** K-GEODEMO3: trang đầu mỗi vùng là lối tắt chạy được; màn đăng nhập dẫn tới đăng nhập bằng mã người dùng. */
for (const area of ['gv', 'hs'] as const) {
  test(`lối tắt /${area} không dẫn tới trang không tồn tại`, async ({ page }) => {
    await page.goto(`/${area}`);
    const overview = page.getByTestId(`${area}-overview`);
    await expect(overview).not.toContainText(/\bE[1-7]\b|S\d-?E\d|\d+ màn/);
    const hrefs = await overview.getByRole('link').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
    expect(hrefs.length).toBeGreaterThanOrEqual(4);
    for (const href of hrefs) {
      await page.goto(href);
      await expect(page.locator('#root')).not.toBeEmpty();
      await expect(page.getByTestId('shell-not-found')).toHaveCount(0);
      await expect(page.getByTestId('shell-route-error')).toHaveCount(0);
    }
  });
}

for (const [from, to, testId] of [
  ['/gv/dang-nhap', /\/gv\/dang-nhap-ma$/, 'e1-teacher-login-code-link'],
  ['/hs/vao-lop', /\/hs\/dang-nhap-ma$/, 'e1-join-code-link'],
] as const) {
  test(`${from} có liên kết "Đăng nhập bằng mã người dùng"`, async ({ page }) => {
    await page.goto(from);
    await expect(page.getByTestId(testId)).toHaveText('Đăng nhập bằng mã người dùng');
    await page.getByTestId(testId).click();
    await expect(page).toHaveURL(to);
    await expect(page.getByTestId('s2e1-login')).toBeVisible();
    await expect(page.getByTestId('s2e1-to-register')).toBeVisible();
  });
}

test('mục chấm bài trên thanh bên mang nhãn "Thử nghiệm", mỗi mục vẫn một icon', async ({ page, request }) => {
  const w = await s5e4World(request); // hồ sơ dev của e2e bật cả hai cờ chấm
  await signIn(page, w.people['Cô Lan']!);
  await page.goto('/gv/kho-de');
  for (const id of ['s5e4-nav-rubric', 's5e4-nav-bai-co-cham', 's5e4-nav-hang-cho']) {
    await expect(page.getByTestId(id)).toContainText('Thử nghiệm');
    await expect(page.getByTestId(id).locator('.ms')).toHaveCount(1);
  }
});

// Cờ tắt / AI thật: máy chủ e2e luôn bật cờ và dùng AI giả lập nên thay trả lời của /account/features.
test('cờ chấm tắt: ẩn mục, mở thẳng đường dẫn hiện "Tính năng chưa bật", không gọi API chấm', async ({ page, request }) => {
  const w = await s5e4World(request);
  await signIn(page, w.people['Cô Lan']!);
  await page.route('**/api/v1/account/features', (r) =>
    r.fulfill({ json: { gradingEnabled: false, aiGradingEnabled: true, aiMode: 'real' } }));
  const calls: string[] = [];
  page.on('request', (r) => {
    if (/\/api\/.*(rubric|grading|graded-assignments)/.test(r.url())) calls.push(r.url());
  });
  for (const path of ['/gv/rubric', '/gv/bai-co-cham', '/gv/hang-cho', '/gv/cham-ai/1']) {
    await page.goto(path);
    await expect(page.getByTestId('shell-feature-off')).toContainText('Tính năng chưa bật');
  }
  await expect(page.getByTestId('s5e4-nav-rubric')).toHaveCount(0);
  await expect(page.getByTestId('gv-mock-ai')).toHaveCount(0);
  expect(calls).toEqual([]);
});

test('AI giả lập: màn dùng AI có dòng "Đang dùng câu trả lời mẫu", màn không dùng AI thì không', async ({ page, request }) => {
  const w = await s5e4World(request);
  await signIn(page, w.people['Cô Lan']!);
  await page.goto('/gv/them-de');
  await expect(page.getByTestId('gv-mock-ai')).toHaveText('Đang dùng câu trả lời mẫu');
  await page.goto('/gv/lop-hoc');
  await expect(page.getByTestId('s5e4-nav-rubric')).toBeVisible();
  await expect(page.getByTestId('gv-mock-ai')).toHaveCount(0);
});
