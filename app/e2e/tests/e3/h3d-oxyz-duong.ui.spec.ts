import path from 'node:path';
import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';

/** K-GEOH3D64: bốn đề đường thẳng tự đặt làm trọn trên màn; ở 390 và 1366 không nút nào che nút nào. */
const shots = process.env.GEO_SHOTS;
const id = (s: string) => `e4-oxyz-${s}`;

async function space(page: Page, ...lines: string[]) {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await page.goto('/hs/tu-hoc');
  await page.getByTestId('e2-oxyz').click();
  await expect(page.getByTestId('e4-oxyz')).toBeVisible();
  for (const line of lines) {
    await page.getByTestId(id('input')).fill(line);
    await page.getByTestId(id('input')).press('Enter');
    await expect(page.getByTestId(id('input'))).toHaveValue('');
  }
}
const list = (page: Page) => page.getByTestId(id('list'));
const items = (page: Page) => list(page).getByRole('listitem');
async function pick(page: Page, ...names: string[]) {
  const clear = page.getByTestId(id('unpick'));
  if (await clear.count()) await clear.click();
  for (const name of names) await list(page).getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}(\\s|$)`) }).click();
}
const act = (page: Page, key: string) => page.getByTestId(id(`do-${key}`)).click();
const has = async (page: Page, ...texts: string[]) => {
  for (const t of texts) await expect(page.getByTestId(id('info'))).toContainText(t);
};

/**
 * Cặp nút có phần NHÌN THẤY giao nhau (đã cắt theo mọi khung cuộn), và nút bị thứ khác phủ lên tâm phần nhìn thấy.
 */
const covered = (page: Page) =>
  page.evaluate(() => {
    const seen = [...document.querySelectorAll<HTMLElement>('[data-testid="e4-oxyz"] button, [data-testid="e4-oxyz"] summary, [data-testid="e4-oxyz"] input')]
      .filter((e) => e.checkVisibility({ visibilityProperty: true }))
      .flatMap((e) => {
        let { left, top, right, bottom } = e.getBoundingClientRect();
        for (let p = e.parentElement; p; p = p.parentElement) {
          const s = getComputedStyle(p);
          if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
          const r = p.getBoundingClientRect();
          [left, top, right, bottom] = [Math.max(left, r.left), Math.max(top, r.top), Math.min(right, r.right), Math.min(bottom, r.bottom)];
        }
        [right, bottom] = [Math.min(right, innerWidth), Math.min(bottom, innerHeight)];
        return right - left > 1 && bottom - top > 1 ? [{ e, left, top, right, bottom, name: e.textContent || e.getAttribute('aria-label') || e.tagName }] : [];
      });
    const bad: string[] = [];
    seen.forEach((a, i) => {
      const top = document.elementFromPoint((a.left + a.right) / 2, (a.top + a.bottom) / 2);
      if (top && !a.e.contains(top)) bad.push(`${a.name} bị phủ`);
      for (const b of seen.slice(i + 1)) {
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) bad.push(`${a.name} × ${b.name}`);
      }
    });
    return bad;
  });
/** Soát ở đầu, giữa, cuối mọi khung cuộn của cột bên; khung hình còn ít nhất 300 px. */
async function tidy(page: Page) {
  for (const at of [0, 0.5, 1]) {
    await page.getByTestId('e4-oxyz').evaluate((root, k) => root.querySelectorAll('.ox-side, .ox-body').forEach((el) => { el.scrollTop = k * (el.scrollHeight - el.clientHeight); }), at);
    expect(await covered(page), `cuộn ${at}`).toEqual([]);
  }
  await page.getByTestId('e4-oxyz').evaluate((root) => root.querySelectorAll('.ox-body').forEach((el) => { el.scrollTop = 0; }));
  expect((await page.getByTestId(id('stage')).boundingBox())!.height).toBeGreaterThanOrEqual(300);
}

test.beforeEach(async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
});

for (const [width, height] of [[390, 844], [1366, 768]] as const) {
  test.describe(`${width}`, () => {
    test.beforeEach(async ({ page }) => page.setViewportSize({ width, height }));

    test('đề đường 1: hai đường chéo nhau: khoảng cách, đường vuông góc chung, mặt chứa d song song Δ', async ({ page }) => {
      await space(page, 'x = t; y = 0; z = 0', 'x = 0; y = t; z = 2');
      await pick(page, 'Đường d', 'Đường Δ');
      await has(page, 'chéo nhau', 'Khoảng cách', '2', '90°');
      await tidy(page);
      await act(page, 'planeLL');
      await expect(page.getByTestId(id('error'))).toContainText('chéo nhau');
      await act(page, 'parA');
      await has(page, 'Phương trình', 'z = 0');
      await pick(page, 'Đường d', 'Đường Δ');
      await act(page, 'commonPerp');
      await expect(items(page)).toHaveCount(6);
      await pick(page, 'Điểm M', 'Điểm N');
      await has(page, 'Vectơ MN', '(0; 0; 2)');
      await tidy(page);
    });

    test('đề đường 2: hai đường cắt nhau: giao điểm, mặt phẳng chứa cả hai', async ({ page }) => {
      await space(page, 'x = 1 + t; y = 2 + t; z = 3', 'x = 1 + t; y = 2 − t; z = 3');
      await pick(page, 'Đường d', 'Đường Δ');
      await has(page, 'cắt nhau', 'Giao điểm', '(1; 2; 3)');
      await act(page, 'meet');
      await has(page, 'M(1; 2; 3)');
      await pick(page, 'Đường d', 'Đường Δ');
      await act(page, 'planeLL');
      await has(page, 'z − 3 = 0');
      await tidy(page);
    });

    test('đề đường 3: đường cắt mặt cầu, mặt cắt cầu theo đường tròn chọn được, hai mặt cầu', async ({ page }) => {
      await space(page, 'x = t; y = 0; z = 0', 'x² + y² + z² = 4', 'z = 1');
      await pick(page, 'Đường d', 'Mặt cầu (S)');
      await has(page, 'Giao điểm 1', '(−2; 0; 0)', 'Giao điểm 2', '(2; 0; 0)');
      await act(page, 'meet');
      await expect(items(page)).toHaveCount(7 - 1);
      await pick(page, 'Mặt phẳng (P)', 'Mặt cầu (S)');
      await act(page, 'ring');
      await has(page, 'Đường tròn (C)', 'Tâm', '(0; 0; 1)', 'Bán kính', '√3');
      await expect(page.getByTestId(id('obj-u-7'))).toHaveCount(1);
      await tidy(page);
      await page.getByTestId(id('input')).fill('x² + y² + (z − 2)² = 4');
      await page.getByTestId(id('input')).press('Enter');
      await pick(page, 'Mặt cầu (S)', 'Mặt cầu (S1)');
      await has(page, 'Tâm đường tròn', '(0; 0; 1)', '√3');
    });

    test('đề đường 4: đường qua A cắt cả hai đường; mặt qua A song song cả hai; mặt chứa A và d', async ({ page }) => {
      await space(page, 'x = t; y = 0; z = 0', 'x = 0; y = t; z = 2', 'A(1; 1; 1)');
      await pick(page, 'Điểm A', 'Đường d', 'Đường Δ');
      await tidy(page);
      await act(page, 'cross');
      await has(page, 'Vectơ chỉ phương');
      await pick(page, 'Điểm A', 'Đường d', 'Đường Δ');
      await act(page, 'parBoth');
      await has(page, 'z − 1 = 0');
      await pick(page, 'Điểm A', 'Đường d');
      await act(page, 'both');
      await has(page, 'y − z = 0');
      // một vật: hàng sửa hiện đúng một lần
      await pick(page, 'Điểm A');
      await expect(page.getByTestId('e4-oxyz').getByRole('button', { name: /^(Đổi tên|Ẩn|Xoá) A$/ })).toHaveCount(3);
      await tidy(page);
      await pick(page, 'Điểm A', 'Đường d');
      await expect(page.getByTestId('e4-oxyz').getByRole('button', { name: /^(Đổi tên \S+|Xoá [^h]\S*)$/ })).toHaveCount(0);
      if (shots) await page.screenshot({ path: path.join(shots, `duong-${width}.png`) });
    });
  });
}

test('390: ba điểm đang chọn (cảnh ảnh cũ) không che nút', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await space(page, 'A(1;0;0)', 'B(0;2;0)', 'C(0;0;3)');
  await pick(page, 'Điểm A', 'Điểm B', 'Điểm C');
  await act(page, 'plane');
  await pick(page, 'Điểm A', 'Điểm B');
  await tidy(page);
  if (shots) await page.screenshot({ path: path.join(shots, 'sau.png') });
});
