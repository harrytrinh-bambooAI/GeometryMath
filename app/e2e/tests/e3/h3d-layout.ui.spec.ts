import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace } from './e3.ts';

/** H1-12, UX mục 16: mở bảng "Hình" thì hình vẫn trọn trong khung ở điện thoại, iPad, máy tính. */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});

const SIZES = [[390, 844], [390, 664], [1024, 768], [1366, 768]] as const;
const SOLIDS = ['pyramid', 'tetra', 'prism', 'box', 'cone', 'cylinder', 'sphere'];
const shots = process.env.GEO_SHOTS;

/** Nhãn đỉnh có góc nào ra ngoài khung vẽ hoặc bị phần tử khác che. */
const covered = (page: Page) =>
  page.evaluate(() => {
    const stage = document.querySelector('.gv-stage')!;
    const s = stage.getBoundingClientRect();
    return [...stage.querySelectorAll('[data-testid^="viewer-label-"]')].flatMap((el) => {
      const r = el.getBoundingClientRect();
      const corners = [[r.left + 2, r.top + 3], [r.right - 2, r.top + 3], [r.left + 2, r.bottom - 3], [r.right - 2, r.bottom - 3]] as const;
      const bad = corners.flatMap(([x, y]) => {
        if (x < s.left || x > s.right || y < s.top || y > s.bottom) return ['ngoài khung'];
        const hit = document.elementFromPoint(x, y);
        return hit && hit.closest('.gv-stage') && !hit.closest('button, .gv-views') ? [] : [`che bởi ${hit?.className}`];
      });
      return bad.length ? [`${el.textContent}: ${bad[0]}`] : [];
    });
  });
const clear = (page: Page, where: string) => expect.poll(() => covered(page), { message: where, timeout: 4000 }).toEqual([]);

for (const [w, h] of SIZES) {
  test(`${w}×${h}: mở bảng, đổi 7 khối, kéo thanh về hai đầu, nhãn đỉnh luôn thấy`, async ({ page, request }) => {
    test.setTimeout(120_000);
    const phone = w <= 600;
    await page.setViewportSize({ width: w, height: h });
    await openWorkspace(page, request);
    const shot = async (name: string) => {
      if (shots) await page.screenshot({ path: `${shots}/${w}x${h}-${name}.png` });
    };
    const tab = async (id: string) => {
      if (phone) await page.getByTestId(`viewer-tab-${id}`).click();
    };
    await clear(page, 'chưa mở bảng');
    await shot('0-dau');
    await page.getByTestId('viewer-bar-explore').click();
    if (phone) await page.getByTestId('viewer-bar-params').click();
    await expect(page.getByTestId('viewer-params')).toBeVisible();
    await clear(page, 'mở bảng');
    await shot('1-bang');

    for (const code of SOLIDS) {
      await tab('solid');
      await page.getByTestId(`viewer-solid-${code}`).click();
      await clear(page, code);
      await tab('size');
      const bars = page.getByTestId('viewer-params').locator('input[type=range]');
      for (let i = 0; i < (await bars.count()); i += 1) {
        for (const key of ['Home', 'End']) {
          await bars.nth(i).focus();
          await page.keyboard.press(key);
          await clear(page, `${code} thanh ${i} ${key}`);
        }
      }
      await shot(`2-${code}`);
      // bài còn khóa: thuộc tính thanh trượt chỉ là tỉ lệ trong khoảng cố định (1 = hình đề), không phải kích thước thật
      for (let i = 0; i < (await bars.count()); i += 1) {
        expect(await bars.nth(i).getAttribute('aria-valuetext'), code).toMatch(/^×/);
        expect(await bars.nth(i).getAttribute('min'), code).toBe('0.4');
        expect(await bars.nth(i).getAttribute('max'), code).toBe('2.5');
      }
      await tab('measure');
      await expect(page.getByTestId('viewer-quantity-locked'), code).toBeVisible();
      await expect(page.locator('dl.h3d-quantities > div'), code).toHaveCount(0);
    }
    await tab('solid');
    await shot('3-doi-hinh');

    // khung, thanh trên, điều hướng, tràn ngang, cỡ nút
    const m = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      stage: document.querySelector('.gv-stage')!.getBoundingClientRect().height / innerHeight,
      rows: new Set([...document.querySelectorAll('.h3d-bar button')].map((b) => Math.round(b.getBoundingClientRect().top))).size,
      small: [...document.querySelectorAll('.gv-viewer button, .h3d-sheet button, a.h3d-back')].flatMap((b) => {
        const r = b.getBoundingClientRect();
        return r.width && (r.width < 43.5 || r.height < 43.5) ? [`${b.textContent || b.getAttribute('aria-label')} ${Math.round(r.width)}×${Math.round(r.height)}`] : [];
      }),
    }));
    expect(m.over, 'tràn ngang').toBeLessThanOrEqual(0);
    expect(m.rows, 'thanh trên một hàng').toBe(1);
    expect(m.small, 'nút dưới 44px').toEqual([]);
    if (w === 390 && h === 844) expect(m.stage).toBeGreaterThanOrEqual(0.4);
    if (phone) {
      await expect(page.locator('.shell > .rail')).toBeHidden();
      await expect(page.locator('.shell .top')).toBeHidden();
      await expect(page.getByTestId('e3-back')).toBeVisible();
    }
    await page.getByTestId('viewer-sheet-close').click();
    await clear(page, 'đóng bảng');
    await shot('4-dong-bang');
  });
}

test('390: đề nào trong kho bị cắt cũng có nút xem đủ, bảng đóng hay mở', async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkspace(page, request);
  const catalog = JSON.parse(readFileSync(new URL('../../../server/src/main/resources/content/catalog-mvp.json', import.meta.url), 'utf8')) as unknown;
  const texts: string[] = [];
  const walk = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (k === 'statement' && typeof v === 'string') texts.push(v);
      else walk(v);
    }
  };
  walk(catalog);
  expect(texts.length).toBeGreaterThan(30);
  /** Đề bị cắt mà không có nút. */
  const lost = () =>
    page.evaluate(async (all) => {
      const box = document.querySelector('.h3d-statement .e3-statement')!;
      const out: string[] = [];
      for (const t of all) {
        box.textContent = t;
        await new Promise((r) => setTimeout(r, 30));
        const more = document.querySelector('.h3d-more-text');
        if (box.scrollHeight > box.clientHeight + 2 && !more) out.push(t);
      }
      return out;
    }, texts);
  expect(await lost(), 'bảng đóng').toEqual([]);
  await page.getByTestId('viewer-bar-params').click();
  expect(await lost(), 'bảng mở').toEqual([]);
  const more = page.getByTestId('e3-statement-more');
  await more.click();
  const full = await page.locator('.h3d-statement .e3-statement').evaluate((el) => el.scrollHeight - el.clientHeight);
  expect(full, 'bấm xem đủ thì đọc được hết').toBeLessThanOrEqual(2);
});
