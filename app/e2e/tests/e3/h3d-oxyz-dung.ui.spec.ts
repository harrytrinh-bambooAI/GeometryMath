import path from 'node:path';
import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';

/** K-GEOH3D63: phép dựng trong không gian Oxyz. Năm đề tự đặt làm trọn trên màn, trường hợp đặc biệt, khổ 390. */
const shots = process.env.GEO_SHOTS;
const id = (s: string) => `e4-oxyz-${s}`;

async function space(page: Page, ...lines: string[]) {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await page.goto('/hs/tu-hoc');
  await page.getByTestId('e2-oxyz').click();
  await expect(page.getByTestId('e4-oxyz')).toBeVisible();
  for (const line of lines) await type(page, line);
}
async function type(page: Page, text: string) {
  await page.getByTestId(id('input')).fill(text);
  await page.getByTestId(id('input')).press('Enter');
  await expect(page.getByTestId(id('input'))).toHaveValue('');
}
const list = (page: Page) => page.getByTestId(id('list'));
const items = (page: Page) => list(page).getByRole('listitem');
const info = (page: Page) => page.getByTestId(id('info'));
/** Bỏ chọn rồi chạm lần lượt các dòng ("Điểm A", "Mặt phẳng (P)"). */
async function pick(page: Page, ...names: string[]) {
  const clear = page.getByTestId(id('unpick'));
  if (await clear.count()) await clear.click();
  for (const name of names) await list(page).getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}(\\s|$)`) }).click();
}
const act = (page: Page, key: string) => page.getByTestId(id(`do-${key}`)).click();
const has = async (page: Page, ...texts: string[]) => {
  for (const t of texts) await expect(info(page)).toContainText(t);
};

test.beforeEach(async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
});

test('đề 1: tứ diện vuông: diện tích đáy, thể tích, mặt cầu ngoại tiếp', async ({ page }) => {
  await space(page, 'A(0;0;0)', 'B(2;0;0)', 'C(0;3;0)', 'D(0;0;4)');
  await pick(page, 'Điểm A', 'Điểm B', 'Điểm C');
  await has(page, 'Diện tích ABC', '3', 'Góc A', '90°', 'z = 0', 'Trọng tâm');
  await pick(page, 'Điểm A', 'Điểm B', 'Điểm C', 'Điểm D');
  await has(page, 'Thể tích ABCD', '4', 'Đồng phẳng', 'Không', '√29/2');
  await act(page, 'sphere');
  await has(page, 'Mặt cầu (S)', 'Bán kính', '√29/2', '(1; 3/2; 2)');
});

test('đề 2: (ABC), khoảng cách từ D, hình chiếu, điểm đối xứng', async ({ page }) => {
  await space(page, 'A(3;0;0)', 'B(0;3;0)', 'C(0;0;3)', 'D(0;0;0)', '(ABC)');
  await has(page, 'x + y + z − 3 = 0');
  await type(page, 'd(D, (ABC))');
  await expect(page.getByTestId(id('answer'))).toHaveText('d(D, (ABC)) = √3');
  await type(page, 'H là hình chiếu của D lên (ABC)');
  await has(page, 'H(1; 1; 1)');
  await pick(page, 'Điểm D', 'Mặt phẳng (ABC)');
  await act(page, 'mirror');
  await has(page, 'D′(2; 2; 2)');
  await pick(page, 'Điểm D', 'Điểm H');
  await act(page, 'seg');
  await has(page, 'Độ dài', '√3');
});

test('đề 3: mặt cầu đường kính AB và mặt tiếp xúc tại A', async ({ page }) => {
  await space(page, 'A(1;2;3)', 'B(3;2;1)');
  await pick(page, 'Điểm A', 'Điểm B');
  await has(page, 'Trung điểm', '(2; 2; 2)');
  await act(page, 'diameter');
  await has(page, 'I(2; 2; 2)', '√2');
  await pick(page, 'Điểm A', 'Mặt cầu (S)');
  await act(page, 'tangent');
  await has(page, 'x − z + 2 = 0');
});

test('đề 4: hai mặt cắt nhau, vẽ giao tuyến; đường cắt mặt', async ({ page }) => {
  await space(page, 'x + y + z − 3 = 0', 'z = 1', 'A(0;0;0)', 'B(1;1;1)');
  await pick(page, 'Mặt phẳng (P)', 'Mặt phẳng (Q)');
  await has(page, 'Hai mặt phẳng cắt nhau', 'Giao tuyến', 'z = 1');
  await act(page, 'meet');
  await has(page, 'Đường thẳng d', 'Vectơ chỉ phương');
  await pick(page, 'Điểm A', 'Điểm B');
  await act(page, 'line');
  await pick(page, 'Đường Δ', 'Mặt phẳng (Q)');
  await has(page, 'Giao điểm', '(1; 1; 1)');
  await act(page, 'meet');
  await expect(items(page)).toHaveCount(7);
});

test('đề 5: mặt phẳng cắt mặt cầu: đường tròn, tâm, bán kính; đường qua điểm vuông góc mặt', async ({ page }) => {
  await space(page, '(x − 1)² + y² + z² = 25', 'z = 3', 'M(4;4;9)');
  await pick(page, 'Mặt cầu (S)', 'Mặt phẳng (P)');
  await has(page, 'Tâm đường tròn', '(1; 0; 3)', 'Bán kính đường tròn', '4');
  await act(page, 'circle');
  await has(page, 'H(1; 0; 3)');
  await pick(page, 'Điểm M', 'Mặt phẳng (P)');
  await act(page, 'perp');
  await has(page, 'x = 4; y = 4');
  await pick(page, 'Điểm M', 'Mặt phẳng (P)');
  await act(page, 'parallel');
  await has(page, 'z − 9 = 0');
});

test('đặc biệt: thẳng hàng, đồng phẳng, song song, trùng, gõ sai lệnh: báo lời, màn còn nguyên', async ({ page }) => {
  await space(page, 'A(0;0;0)', 'B(1;1;1)', 'C(2;2;2)', 'z = 1', 'z = 2');
  await pick(page, 'Điểm A', 'Điểm B', 'Điểm C');
  await has(page, 'thẳng hàng');
  await act(page, 'plane');
  await expect(page.getByTestId(id('error'))).toContainText('thẳng hàng');
  await pick(page, 'Mặt phẳng (P)', 'Mặt phẳng (Q)');
  await act(page, 'meet');
  await expect(page.getByTestId(id('error'))).toContainText('song song');
  await page.getByTestId(id('input')).fill('trung điểm cạnh đó');
  await page.getByTestId(id('add')).click();
  await expect(page.getByTestId(id('error'))).toContainText('M là trung điểm AB');
  await expect(items(page)).toHaveCount(5);
  await expect(page.getByTestId(id('stage'))).toBeVisible();
});

test('390: việc hợp với vật đang chọn đứng đầu, vùng chạm từ 44 px; hoàn tác, xoá gốc, tải lại', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await space(page, 'A(1;0;0)', 'B(0;2;0)', 'C(0;0;3)');
  await pick(page, 'Điểm A', 'Điểm B', 'Điểm C');
  await expect(page.getByTestId(id('do-plane'))).toBeInViewport({ ratio: 1 });
  await act(page, 'plane');
  await expect(items(page)).toHaveCount(4);
  await pick(page, 'Điểm A', 'Điểm B');
  await expect(page.getByTestId(id('do-mid'))).toBeInViewport({ ratio: 1 });
  const small = await page.getByTestId('e4-oxyz').locator('button:visible').evaluateAll((els) =>
    els.map((e) => ({ t: e.textContent, r: e.getBoundingClientRect() })).filter((x) => x.r.width < 43.5 || x.r.height < 43.5).map((x) => `${x.t} ${x.r.width}x${x.r.height}`));
  expect(small).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  if (shots) await page.screenshot({ path: path.join(shots, 'so.png') });
  await act(page, 'mid');
  await expect(items(page)).toHaveCount(5);
  await page.reload();
  await expect(items(page)).toHaveCount(5);
  await pick(page, 'Điểm A');
  await page.getByTestId(id('delete-u-1')).click();
  await expect(items(page)).toHaveCount(2);
  await expect(page.getByRole('status').filter({ hasText: 'Đã xoá A và 2 vật dựng từ nó' })).toBeVisible();
  await page.getByTestId(id('undo')).click();
  await expect(items(page)).toHaveCount(5);
});
