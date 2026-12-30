import path from 'node:path';
import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';

/** K-GEOH3D39 (đợt 2b): không gian Oxyz trống sau cờ `geo.h3d`. */
const shots = process.env.GEO_SHOTS;
const id = (s: string) => `e4-oxyz-${s}`;

async function open(page: Page, flag = true) {
  await page.addInitScript((on) => (on ? localStorage.setItem('geo.h3d', '1') : localStorage.removeItem('geo.h3d')), flag);
  await page.goto('/hs/tu-hoc');
}
async function space(page: Page) {
  await open(page);
  await page.getByTestId('e2-oxyz').click();
  await expect(page.getByTestId('e4-oxyz')).toBeVisible();
}
async function type(page: Page, text: string) {
  await page.getByTestId(id('input')).fill(text);
  await page.getByTestId(id('input')).press('Enter');
}
const items = (page: Page) => page.getByTestId(id('list')).getByRole('listitem');
// dòng danh sách: loại, tên rồi toạ độ / phương trình rút gọn
const pick = (page: Page, name: string) =>
  page.getByTestId(id('list')).getByRole('button', { name: new RegExp(`^${name.replace(/[()]/g, '\\$&')}(\\s|$)`) }).click();
const info = (page: Page) => page.getByTestId(id('info'));
const shot = async (page: Page, name: string) => {
  if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) });
};

test.beforeEach(async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
});

test('cờ tắt: không có lối vào, địa chỉ oxyz không mở không gian', async ({ page }) => {
  await open(page, false);
  await expect(page.getByTestId('e2-self-study')).toBeVisible();
  await expect(page.getByTestId('e2-oxyz')).toHaveCount(0);
  await page.goto('/hs/kham-pha/oxyz');
  await expect(page.getByTestId('e4-explore')).toBeVisible();
  await expect(page.getByTestId('e4-oxyz')).toHaveCount(0);
});

test('nhập đủ năm loại, đọc phương trình, vị trí tương đối, phép toán vectơ', async ({ page }) => {
  await space(page);
  await expect(page.getByTestId(id('empty'))).toBeVisible();
  for (const line of ['A(1; 2; 3)', 'u = 2i − j + k', 'z = 0', 'd: x = 1 + 2t; y = −t; z = 3', 'mặt cầu tâm I(1; 1; 1) R = 2', 'v = (1; 0; 0)']) await type(page, line);
  await expect(items(page)).toHaveCount(7);
  await pick(page, 'Mặt phẳng (P)'); // bỏ chọn vật vừa thêm rồi chọn lại từng vật
  await pick(page, 'Vectơ v');
  await expect(info(page)).toContainText('z = 0');
  await pick(page, 'Điểm A');
  await expect(info(page)).toContainText('Điểm nằm ngoài mặt phẳng');
  await expect(info(page)).toContainText('3');
  await pick(page, 'Mặt phẳng (P)');
  await pick(page, 'Điểm A');
  await pick(page, 'Vectơ u');
  await pick(page, 'Vectơ v');
  await expect(info(page)).toContainText('[u, v]');
  await page.getByTestId(id('op-cross')).click();
  await expect(items(page)).toHaveCount(8);
  await expect(info(page)).toContainText('(0; 1; 1)');
});

test('gõ sai thì chỉ đúng chỗ sai; nút ký hiệu chèn vào ô; ví dụ điền sẵn', async ({ page }) => {
  await space(page);
  await type(page, 'A(1; 2; q)');
  await expect(page.getByTestId(id('error-mark'))).toHaveText('q');
  await expect(page.getByTestId(id('input'))).toHaveValue('A(1; 2; q)');
  await page.getByTestId(id('input')).fill('');
  await page.getByTestId(id('symbol-can')).click();
  await expect(page.getByTestId(id('input'))).toHaveValue('√');
  await page.getByTestId(id('examples')).click();
  await page.getByTestId(id('example-4')).click();
  await page.getByTestId(id('add')).click();
  await expect(items(page)).toHaveCount(2);
});

test('điểm xa: khung tự vừa; thêm điểm trong khung thì khung đứng yên; hoàn tác, đổi tên, ẩn, xoá', async ({ page }) => {
  await space(page);
  const root = page.getByTestId('e4-oxyz');
  await expect(root).toHaveAttribute('data-radius', '3');
  await type(page, 'B(100000; 0; 0)');
  const far = (await root.getAttribute('data-radius'))!;
  expect(Number(far)).toBeGreaterThan(40000);
  await type(page, 'C(500; 500; 0)');
  await expect(root).toHaveAttribute('data-radius', far);
  const stage = (await page.getByTestId(id('stage')).boundingBox())!;
  for (const dot of await page.getByTestId(id('stage')).locator('[data-oid] .ox-dot').all()) {
    const b = (await dot.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(stage.x);
    expect(b.x + b.width).toBeLessThanOrEqual(stage.x + stage.width);
  }
  await shot(page, `far-${page.viewportSize()!.width}`);
  await page.getByTestId(id('unpick')).click(); // Đổi tên, Ẩn, Xoá chỉ hiện khi chọn đúng một vật
  await pick(page, 'Điểm B');
  await page.getByRole('button', { name: 'Đổi tên B' }).click();
  await page.getByTestId(id('rename-input')).fill('M');
  await page.getByTestId(id('rename-ok')).click();
  await expect(items(page).first()).toContainText('Điểm M');
  await page.getByRole('button', { name: 'Ẩn M' }).click();
  await expect(page.getByTestId(id('stage')).locator('[data-oid] .ox-dot')).toHaveCount(1);
  await page.getByRole('button', { name: 'Xoá M' }).click();
  await expect(items(page)).toHaveCount(1);
  await page.getByTestId(id('undo')).click();
  await expect(items(page)).toHaveCount(2);
  await page.getByTestId(id('redo')).click();
  await expect(items(page)).toHaveCount(1);
});

test('kéo điểm theo trục x và mặt Oxy: số đổi theo, hoàn tác được', async ({ page }) => {
  await space(page);
  await type(page, 'A(1; 1; 1)');
  const dot = page.getByTestId(id('stage')).locator('[data-oid] .ox-dot');
  const drag = async (dx: number, dy: number) => {
    const b = (await dot.boundingBox())!;
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 6 });
    await page.mouse.up();
  };
  // khung hình phủ hết ô; chạm chỗ trống bỏ chọn, chạm điểm trên hình thì chọn lại
  const [stage, svg] = [(await page.getByTestId(id('stage')).boundingBox())!, (await page.getByTestId(id('stage')).locator('svg.ox-svg').boundingBox())!];
  expect(svg.width).toBeGreaterThan(stage.width - 4);
  expect(svg.height).toBeGreaterThan(stage.height - 4);
  await page.mouse.click(stage.x + 30, stage.y + stage.height - 30);
  await expect(info(page)).toHaveCount(0);
  await dot.click({ force: true });
  await expect(info(page)).toContainText('A(1; 1; 1)');
  const coords = async () => (await info(page).locator('dd').first().textContent())!;
  await page.getByTestId(id('drag-x')).click();
  await drag(60, 30);
  await expect(info(page)).not.toContainText('A(1; 1; 1)');
  expect(await coords()).toMatch(/; 1; 1\)$/);
  await page.getByTestId(id('undo')).click();
  await expect(info(page)).toContainText('A(1; 1; 1)');
  await page.getByTestId(id('drag-xy')).click();
  await drag(50, 20);
  await expect(info(page)).not.toContainText('A(1; 1; 1)');
  expect(await coords()).toMatch(/; 1\)$/);
});

for (const [width, height] of [[390, 844], [1024, 768], [1366, 768]] as const) {
  test(`bố cục ${width}: khung không bị che, nút từ 44 px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await space(page);
    for (const line of ['A(1; 2; 3)', 'u = 2i − j + k', '2x − y + 2z − 5 = 0', 'x = 1 + 2t; y = −t; z = 2', '(x − 1)² + y² + (z + 2)² = 9']) await type(page, line);
    await pick(page, 'Mặt cầu (S)');
    await pick(page, 'Điểm A');
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.getByTestId(id('stage')).scrollIntoViewIfNeeded();
    await shot(page, `space-${width}`);
    const small = await page.getByTestId('e4-oxyz').locator('button:visible, summary:visible, input:visible').evaluateAll((els) =>
      els.map((e) => ({ t: e.textContent || e.getAttribute('aria-label'), r: e.getBoundingClientRect() })).filter((x) => x.r.width < 43.5 || x.r.height < 43.5).map((x) => `${x.t} ${x.r.width}x${x.r.height}`),
    );
    expect(small).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const stage = (await page.getByTestId(id('stage')).boundingBox())!;
    const input = (await page.getByTestId(id('input')).boundingBox())!;
    const apart = input.y + input.height <= stage.y || input.x >= stage.x + stage.width;
    expect(apart, 'ô nhập không đè khung hình').toBe(true);
    if (width < 500) {
      // bàn phím điện thoại chiếm nửa dưới: ô nhập và một phần hình vẫn thấy
      await page.setViewportSize({ width, height: 460 });
      await page.getByTestId(id('input')).focus();
      await page.getByTestId(id('input')).evaluate((e) => e.closest('.ox-input')!.scrollIntoView({ block: 'start' }));
      const s = (await page.getByTestId(id('stage')).boundingBox())!;
      await expect(page.getByTestId(id('input'))).toBeInViewport();
      expect(460 - s.y, 'phần hình còn thấy').toBeGreaterThan(120);
      await shot(page, `keyboard-${width}`);
    }
  });
}

const stageOf = (page: Page) => page.getByTestId(id('stage'));
const height = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight);
/** Chạm chỗ trống ở góc dưới trái khung: bỏ chọn. */
async function deselect(page: Page) {
  const s = (await stageOf(page).boundingBox())!;
  await page.mouse.click(s.x + 6, s.y + s.height - 6);
  await expect(info(page)).toHaveCount(0);
}

test('390: vào là thấy hình, ô nhập, nút Thêm, không phải cuộn; kéo theo một hàng; bàn phím mở vẫn thấy hình', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await space(page);
  const whole = async () => {
    for (const t of ['input', 'add', 'stage']) await expect(page.getByTestId(id(t))).toBeInViewport({ ratio: 1 });
    expect(await height(page)).toBeLessThanOrEqual(page.viewportSize()!.height);
  };
  await whole();
  await expect(page.getByTestId('hs-rail')).toBeHidden();
  await expect(page.getByTestId('e4-back')).toBeVisible();
  await type(page, 'A(1; 2; 3)');
  await whole();
  const tops = await page.getByTestId(id('drags')).getByRole('button').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops).toHaveLength(6);
  expect(new Set(tops).size).toBe(1);
  await page.setViewportSize({ width: 390, height: 460 });
  await page.getByTestId(id('input')).focus();
  await whole();
  expect((await stageOf(page).boundingBox())!.height).toBeGreaterThan(150);
});

test('danh sách: mỗi vật một dòng; Đổi tên, Ẩn, Xoá chỉ hiện khi chọn; mỗi vật một màu', async ({ page }) => {
  await space(page);
  for (const line of ['A(1; 2; 3)', 'u = 2i − j + k', '2x − y + 2z − 5 = 0', 'x = 1 + 2t; y = −t; z = 3', 'mặt cầu tâm A R = 2']) await type(page, line);
  await pick(page, 'Mặt cầu (S)');
  await expect(page.getByRole('button', { name: /^(Đổi tên|Ẩn|Xoá) (?!hết)/ })).toHaveCount(0);
  for (const li of await items(page).all()) expect((await li.boundingBox())!.height).toBeLessThanOrEqual(52);
  await expect(items(page).nth(0)).toContainText('(1; 2; 3)');
  await expect(items(page).nth(2)).toContainText('2x − y + 2z − 5 = 0');
  const colors = await items(page).locator('.ox-swatch').evaluateAll((els) => els.map((e) => getComputedStyle(e).backgroundColor));
  expect(new Set(colors).size).toBe(5);
  await pick(page, 'Điểm A');
  await expect(page.getByRole('button', { name: /^(Đổi tên|Ẩn|Xoá) A$/ })).toHaveCount(3);
});

test('chạm vật trên hình là chọn; chạm hai vật thì hiện việc làm được', async ({ page }) => {
  await space(page);
  await type(page, 'A(1; 2; 3)');
  await type(page, 'z = 0');
  await deselect(page);
  await stageOf(page).locator('[data-oid] .ox-dot').click({ force: true });
  await expect(info(page)).toContainText('A(1; 2; 3)');
  // một chỗ trong mảng mặt phẳng, gần một đỉnh
  const at = await stageOf(page).locator('polygon.ox-plane').evaluate((el) => {
    const p = el.getAttribute('points')!.trim().split(/\s+/).map((s) => s.split(',').map(Number) as [number, number]);
    const mid = [0, 1].map((i) => p.reduce((a, q) => a + q[i]!, 0) / p.length);
    const box = el.closest('svg')!.getBoundingClientRect();
    return [box.left + mid[0]! * 0.3 + p[0]![0] * 0.7, box.top + mid[1]! * 0.3 + p[0]![1] * 0.7] as const;
  });
  await page.mouse.click(at[0], at[1]);
  await expect(info(page)).toContainText('Điểm nằm ngoài mặt phẳng');
  await expect(info(page)).toContainText('Khoảng cách');
});

test('nét khuất đứt, đường tròn giao của mặt phẳng với mặt cầu', async ({ page }) => {
  await space(page);
  await type(page, '(x − 1)² + y² + (z − 1)² = 9');
  await type(page, 'x = t; y = 0; z = −1');
  await expect(page.getByTestId(id('cut'))).toHaveCount(0);
  await type(page, 'z = 2');
  await expect(page.getByTestId(id('cut'))).toHaveCount(1);
  await expect(page.getByTestId(id('cut')).locator('path.ox-hidden')).toHaveAttribute('d', /M/);
  await expect(page.getByTestId(id('cut')).locator('path.ox-seen')).toHaveAttribute('d', /M/);
  for (const kind of ['.ox-axis.ox-hidden', '.ox-stroke.ox-hidden', '.ox-ball-edge.ox-seen', '.ox-plane-edge.ox-seen']) {
    await expect.poll(() => stageOf(page).locator(`path${kind}`).evaluateAll((els) => els.some((e) => e.getAttribute('d')))).toBe(true);
  }
  expect(await stageOf(page).locator('path.ox-hidden').first().evaluate((e) => getComputedStyle(e).strokeDasharray)).not.toBe('none');
});

const SCENES: Array<[string, string[]]> = [
  ['diem-vecto', ['A(1; 2; 3)', 'B(3; −1; 1)', 'vectơ AB', 'u = 2i − j + k']],
  ['phang-duong', ['2x − y + 2z − 5 = 0', 'x = 1 + 2t; y = −t; z = 2', 'A(1; 1; 1)']],
  ['phang-cat-cau', ['(x − 1)² + y² + (z − 1)² = 9', 'z = 2', 'u = (0; 0; 3)']],
];
for (const [width, height_] of [[390, 844], [1024, 768], [1366, 768]] as const) {
  test(`nhãn ở ${width}: trong khung, không đè nhau`, async ({ page }) => {
    await page.setViewportSize({ width, height: height_ });
    await space(page);
    for (const [name, lines] of SCENES) {
      for (const line of lines) await type(page, line);
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await shot(page, `${name}-${width}`);
      const bad = await stageOf(page).evaluate((stage) => {
        const s = stage.getBoundingClientRect();
        const boxes = [...stage.querySelectorAll('text.ox-label')].map((e) => ({ t: e.textContent, r: e.getBoundingClientRect() }));
        const out = boxes.filter(({ r }) => r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 2 || r.bottom > s.bottom + 2).map((b) => `ngoài ${b.t}`);
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
          const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (w > 2 && h > 4) out.push(`đè ${a.t} ${b.t}`);
        }));
        return { out, n: boxes.length };
      });
      expect(bad.n).toBeGreaterThan(3);
      expect(bad.out).toEqual([]);
      await page.getByTestId(id('clear')).click();
    }
  });
}

test('tải lại trang còn nguyên; Xoá hết có hoàn tác; tài khoản khác không thấy', async ({ page, request }) => {
  await space(page);
  await expect(page.getByTestId(id('clear'))).toBeDisabled();
  await type(page, 'A(1; 2; 3)');
  await type(page, 'z = 1');
  await page.reload();
  await expect(items(page)).toHaveCount(2);
  await page.getByTestId(id('clear')).click();
  await expect(items(page)).toHaveCount(0);
  await page.getByTestId(id('undo')).click();
  await expect(items(page)).toHaveCount(2);
  await page.reload();
  await expect(items(page)).toHaveCount(2);
  await signInPage(page, request, 'F-GEO-021', '11A1');
  await page.reload();
  await expect(page.getByTestId(id('empty'))).toBeVisible();
});

test.describe('ngón tay', () => {
  test.use({ hasTouch: true });
  test('kéo điểm theo trục x: chỉ x đổi, số làm tròn 0,5 hoặc 0,1', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await space(page);
    await type(page, 'A(1; 1; 1)');
    await page.getByTestId(id('drag-x')).tap();
    const b = (await stageOf(page).locator('[data-oid] .ox-dot').boundingBox())!;
    const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
    const path_ = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: x - i * 12, y: y + i * 8 }));
    if (browserName === 'chromium') {
      const cdp = await page.context().newCDPSession(page);
      for (const [i, p] of path_.entries()) await cdp.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [p] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      // Playwright chỉ có chạm một cái trên WebKit: bắn sự kiện con trỏ kiểu chạm
      await page.evaluate((ps) => {
        const target = document.elementFromPoint(ps[0]!.x, ps[0]!.y)!;
        const fire = (type: string, p: { x: number; y: number }) =>
          target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: p.x, clientY: p.y }));
        fire('pointerdown', ps[0]!);
        for (const p of ps.slice(1)) fire('pointermove', p);
        fire('pointerup', ps[ps.length - 1]!);
      }, path_);
    }
    await expect(info(page)).not.toContainText('A(1; 1; 1)');
    expect(await info(page).locator('dd').first().textContent()).toMatch(/^A\(−?\d+(,\d)?; 1; 1\)$/);
  });
});
