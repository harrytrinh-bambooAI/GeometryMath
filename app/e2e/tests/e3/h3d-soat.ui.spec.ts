import type { Locator, Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, settled, snap, tapEdge, waitScene } from './e3.ts';
import { play } from './h3d-play.ts';

/** K-GEOH3D56: lỗi trong SOAT-UX v1.00 (mã U-xx), sau cờ `geo.h3d`. */
const shots = process.env.GEO_SHOTS;
const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${shots}/${name}.png` });
};

test.beforeEach(async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await signInPage(page, request, 'F-GEO-020', '11A1');
});

const open = async (page: Page, tpl: string, w = 390, h = 844) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/hs/kham-pha/${tpl}`);
  await waitScene(page);
};

const box = async (l: Locator) => (await l.boundingBox())!;
type Box = { x: number; y: number; width: number; height: number };
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
const toolIds = (page: Page) =>
  page.locator('.h3d-tools [data-testid^="viewer-tool-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')!.replace('viewer-tool-', '')));

const give = async (page: Page, edge: string, value: string) => {
  await tapEdge(page, edge);
  await expect(page.getByTestId('viewer-given-target')).toHaveText(`${edge} =`);
  await page.getByTestId('viewer-given-value').fill(value);
  await page.getByTestId('viewer-given-add').click();
  await page.waitForTimeout(500); // hình đổi thì khung nhìn thu lại (240 ms): đợi đứng yên mới chạm tiếp
};

test('U-01: hình mẫu đặt theo đề không có thẻ "Khác đề"; bài được giao đổi hình thì có', async ({ page, request }) => {
  await open(page, 'pyramid', 1366, 768);
  await give(page, 'AB', 'a');
  await give(page, 'SA', 'a√3');
  await expect(page.getByTestId('viewer-given-message')).toContainText('Đã đặt hình theo đề');
  await expect(page.getByTestId('viewer-differs')).toHaveCount(0);

  await openWorkspace(page, request);
  await page.getByTestId('viewer-bar-explore').click();
  await page.locator('[data-testid="viewer-params"] input[type="range"]').first().press('ArrowRight');
  await expect(page.getByTestId('viewer-differs')).toBeVisible();
});

for (const tpl of ['cone', 'cylinder', 'sphere', 'pyramid']) {
  test(`U-03: ${tpl}: thanh Vị trí bắt đầu ở 50 (mặt cong) và chạy từ 2 đến 98`, async ({ page }) => {
    await open(page, tpl, 1366, 768);
    await play(page, ['>cut']);
    const bar = page.getByTestId('viewer-cut-position');
    if (tpl !== 'pyramid') await expect(bar).toHaveValue('50');
    for (const v of ['2', '25', '75', '98', '2']) {
      await bar.fill(v);
      await expect(bar).toHaveValue(v);
    }
  });
}

/** Câu báo không giao khung hình, hàng số đo, thẻ đang chọn. */
const clearOfAll = async (page: Page) => {
  const toast = page.getByTestId('viewer-toast');
  await expect(toast).toBeVisible();
  const t = await box(toast);
  for (const sel of ['.gv-stage', '.h3d-foot .gv-chips', '.h3d-picked'])
    for (const other of await page.locator(sel).all()) if (await other.isVisible()) expect(overlap(t, await box(other)), sel).toBeLessThanOrEqual(0);
  expect(t.x).toBeGreaterThanOrEqual(0);
  expect(t.x + t.width).toBeLessThanOrEqual(390);
};

test('U-04: 390: "chéo nhau" nằm trong hàng đầu thanh công cụ, không che gì', async ({ page }) => {
  await open(page, 'pyramid');
  await play(page, ['>meet', 'AB', 'SC']);
  await expect(page.getByTestId('viewer-toast')).toContainText('chéo nhau');
  await clearOfAll(page);
  await shot(page, 'u04-cheo');
  await play(page, ['A']);
  await clearOfAll(page);
  expect((await box(page.locator('.h3d-dock-head'))).height).toBeLessThanOrEqual(62);
});

test('U-04: 390: câu "đang khóa" không che gì', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkspace(page, request);
  await play(page, ['>angle', 'S', 'D', 'A']);
  await clearOfAll(page);
  await shot(page, 'u04-khoa');
});

test('U-06: 390: nhập, Thêm cùng hàng; lỗi màu đỏ role=alert; dữ kiện nằm trong bảng', async ({ page }) => {
  await open(page, 'pyramid');
  await page.getByTestId('viewer-bar-params').click();
  await settled(page); // bảng vừa mở, hình còn căn lại: chạm ngay thì trượt cạnh
  await give(page, 'AB', 'a');
  await give(page, 'SA', 'a√3');
  const message = page.getByTestId('viewer-given-message');
  await expect(message).toHaveAttribute('role', 'status');
  await settled(page);
  await tapEdge(page, 'SB');
  const input = page.getByTestId('viewer-given-value');
  await input.fill('a/9');
  const add = page.getByTestId('viewer-given-add');
  expect(Math.abs((await box(add)).y - (await box(input)).y)).toBeLessThan(8);
  await add.click();
  await expect(message).toHaveAttribute('role', 'alert');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  const red = await message.evaluate((e) => getComputedStyle(e).color === getComputedStyle(Object.assign(document.body.appendChild(document.createElement('i')), { style: 'color:var(--red)' })).color);
  expect(red).toBe(true);
  await message.scrollIntoViewIfNeeded();
  const sheet = await box(page.locator('.h3d-sheet'));
  const first = await box(page.getByTestId('viewer-given-facts').getByRole('listitem').first());
  expect(first.y + first.height).toBeLessThanOrEqual(sheet.y + sheet.height);
  await shot(page, 'u06-dat-theo-de');
});

test('U-07: thứ tự công cụ khi chưa chọn gì', async ({ page }) => {
  await open(page, 'pyramid');
  expect(await toolIds(page)).toEqual(['point', 'segment', 'length', 'angle', 'cut', 'plane', 'meet', 'extend', 'solid-sphere']);
  await shot(page, 'u07-chop');
  await open(page, 'cone');
  expect((await toolIds(page)).slice(0, 7)).toEqual(['on-surface', 'cut', 'segment', 'length', 'angle', 'plane', 'point']);
  await shot(page, 'u07-non');
});

test('U-07: hai mặt: Giao tuyến đứng trước Khoảng cách; "Đo dài" đổi tên', async ({ page }) => {
  await open(page, 'pyramid', 1366, 768);
  await play(page, ['@SBC', '@SCD']);
  const names = await page.locator('.h3d-tools button').allTextContents();
  expect(names[0]).toBe('Giao tuyến');
  expect(names).not.toContain('Đo dài');
});

test('U-09, U-10: 390: cuộn rồi có nút quay lại; tên dài hai dòng, thấy trọn', async ({ page }) => {
  await open(page, 'pyramid');
  const back = page.getByRole('button', { name: 'Công cụ trước' });
  await expect(back).toHaveCount(0);
  await page.getByTestId('viewer-tool-more').click();
  await expect(back).toBeVisible();
  await expect
    .poll(async () => {
      if (await back.count()) await back.click({ timeout: 500 }).catch(() => {});
      return back.count();
    }, { intervals: [400] })
    .toBe(0);

  await open(page, 'cone');
  await play(page, ['~']);
  await expect(page.getByTestId('viewer-tool-rim-point')).toBeVisible();
  const spill = async () => {
    const rim = await box(page.getByTestId('viewer-tool-rim-point'));
    const row = await box(page.locator('.h3d-tools'));
    return rim.x + rim.width - row.x - row.width;
  };
  await expect.poll(spill, { timeout: 3000 }).toBeLessThanOrEqual(1);
  expect((await box(page.getByTestId('viewer-tool-rim-point'))).width).toBeLessThanOrEqual(108);
  await shot(page, 'u10-non');
});

const space = async (page: Page, w: number, h: number) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/hs/tu-hoc');
  await page.getByTestId('e2-oxyz').click();
  await expect(page.getByTestId('e4-oxyz')).toBeVisible();
};

test('U-13, U-14, U-15: Oxyz 390: ví dụ một hàng, câu lỗi không đẩy khung, số trục 12px', async ({ page }) => {
  await space(page, 390, 844);
  const stage = page.getByTestId('e4-oxyz-stage');
  const input = page.getByTestId('e4-oxyz-input');
  const y = (await box(stage)).y;
  await input.fill('A(1; 2');
  await input.press('Enter');
  await expect(page.getByTestId('e4-oxyz-error')).toBeVisible();
  expect((await box(stage)).y - y).toBeLessThanOrEqual(2);
  await shot(page, 'u14-loi');
  await input.fill('A(1; 2; 3)');
  await input.press('Enter');
  await expect(page.getByTestId('e4-oxyz-error')).toHaveCount(0);
  await page.getByTestId('e4-oxyz-examples').click();
  const tops = await page.locator('[data-testid^="e4-oxyz-example-"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect(new Set(tops.map(Math.round)).size).toBe(1);
  expect((await box(page.locator('.ox-input'))).height).toBeLessThanOrEqual(220);
  await shot(page, 'u13-vidu');
  await expect(page.locator('.ox-num').first()).toHaveCSS('font-size', '12px');
});

const made = async (page: Page) => (await snap(page)).points.filter((p) => p.user);

test('U-02: điểm trên đường tròn đáy kéo lên không rời đáy; U-18: không mời dựng đường tròn trùng đáy', async ({ page }) => {
  await open(page, 'cone', 1366, 768);
  await play(page, ['~', '>rim-point']);
  const [p] = await made(page);
  await play(page, ['esc']);
  await play(page, [p!.name]);
  await expect(page.getByTestId('viewer-tool-generator')).toBeVisible();
  await expect(page.getByTestId('viewer-tool-parallel-circle')).toHaveCount(0);
  await play(page, ['esc']);
  const from = (await made(page))[0]!;
  const on = from.screen as [number, number];
  await page.mouse.move(on[0], on[1]);
  await page.mouse.down();
  await page.mouse.move(on[0] + 40, on[1] - 96, { steps: 12 });
  await page.mouse.up();
  const after = (await made(page))[0]!;
  expect(Math.abs(after.pos[2]! - from.pos[2]!)).toBeLessThan(1e-9);
  expect(Math.hypot(after.pos[0]! - from.pos[0]!, after.pos[1]! - from.pos[1]!)).toBeGreaterThan(0.05);
});

test('U-05, U-19: tên thiết diện hai dòng; hình tròn luôn có π ở mọi nấc', async ({ page }) => {
  for (const tpl of ['cone', 'cylinder', 'sphere']) {
    await open(page, tpl);
    await play(page, ['>cut']);
    const lines = page.locator('.h3d-cut-name > span');
    await expect(lines).toHaveCount(2);
    for (const v of ['2', '10', '33', '50', '77', '98']) {
      await page.getByTestId('viewer-cut-position').fill(v);
      await expect(lines.first()).toHaveText(/^Hình tròn · S (≈ [\d,]+π|= \d*√?\d*π(\/\d+)?)/);
      await expect(lines.nth(1)).toHaveText(/^Trên [\d]+(,\d)?% · dưới [\d]+(,\d)?%$/);
    }
    await shot(page, `u05-${tpl}`);
  }
  await open(page, 'pyramid');
  await play(page, ['>cut']);
  await expect(page.locator('.h3d-cut-name > span').first()).toHaveText(/^Thiết diện MNPQ · S = /);
  await page.getByTestId('viewer-cut-tilt-u').fill('30');
  await expect(page.locator('.h3d-cut-name > span').first()).toHaveText(/^Thiết diện M[A-Z]+ · /);
  const chip = await box(page.locator('.h3d-picked'));
  expect((await box(page.locator('.h3d-cut-name'))).x).toBeGreaterThanOrEqual(chip.x + chip.width - 1);
  await shot(page, 'u05-chop');
});

test('U-08: chạm ổ khoá thì câu giải thích hiện lại; số mới đứng đầu; đáp số không có trong trang', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkspace(page, request);
  await play(page, ['>angle', 'S', 'D', 'A']);
  const chip = page.getByRole('button', { name: /^góc SDA, đang khoá$/ });
  await expect(chip).toBeVisible();
  expect((await box(chip)).height).toBeGreaterThanOrEqual(44);
  await expect(page.getByTestId('viewer-toast')).toHaveCount(0, { timeout: 8000 });
  await chip.click();
  await expect(page.getByTestId('viewer-toast')).toContainText('em tự tính');
  await play(page, ['>length', 'A', 'B']);
  await expect(page.getByTestId('viewer-chips').locator('> *').first()).toContainText('AB');
  await expect(chip).toHaveText('góc SDA 🔒');
  await shot(page, 'u08-khoa');
});

test('U-17: đo cung tô đúng đoạn cung trên đường tròn', async ({ page }) => {
  await open(page, 'cone', 1366, 768);
  await play(page, ['~', '>rim-point']);
  const [p] = await made(page);
  await play(page, ['esc', 'M', p!.name, '>base-arc']);
  const along = page.locator('path.gv-along');
  await expect(along).toHaveCount(1);
  expect((await along.getAttribute('d'))!.split('L').length).toBeGreaterThan(10);
  await shot(page, 'u17-cung');
});

test('U-20: bảng Số đo của bài khoá ghi "khoá", không ghi "khóa"', async ({ page, request }) => {
  await openWorkspace(page, request);
  await page.getByTestId('viewer-bar-params').click();
  const sheet = page.locator('.h3d-sheet');
  await expect(sheet).toContainText('Thể tích và diện tích của khối sẽ hiện khi lời giải mở.');
  await expect(sheet).not.toContainText('khóa');
});
