import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { gotoWorkspace, openNowE3, openWorkspace, signInE3Student, snap, tapPoint } from './e3.ts';

/** THU-DOT-1: đọc được lời giải trên điện thoại (L1), việc cần dùng trong tầm mắt (L7); cờ tắt thì màn như cũ. */

const shots = process.env.GEO_SHOTS;
const flagOn = (page: Page) => page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
const shot = async (page: Page, name: string) => {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png` });
};

/** Số điểm thử trong khung bảng mà thứ trên cùng không phải của bảng (bị vật khác đè). */
const covered = (page: Page) =>
  page.evaluate(() => {
    const body = document.querySelector('.e3-panel-body')!;
    const r = body.getBoundingClientRect();
    let bad = 0;
    for (let i = 1; i < 6; i += 1)
      for (let j = 1; j < 12; j += 1) {
        const hit = document.elementFromPoint(r.left + (r.width * i) / 6, r.top + (r.height * j) / 12);
        if (!hit || !body.contains(hit)) bad += 1;
      }
    return bad;
  });

for (const h of [844, 664]) {
  test(`390×${h}: Lời giải, Gợi ý, Hỏi thế chỗ thanh công cụ, không vật nào đè chữ, có nút đóng`, async ({ page, request }, testInfo) => {
    await flagOn(page);
    await page.setViewportSize({ width: 390, height: h });
    // 844: lời giải đã mở (dài, làn riêng); 664: bài còn khoá (ngắn)
    const open = h === 844;
    if (open) {
      execFileSync('bash', ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, 'data/h3d_phone.sql')], {
        cwd: path.resolve(import.meta.dirname, '../../..'),
        stdio: 'pipe',
      });
      const k = testInfo.project.name === 'ui-chromium' ? 'd' : 'e';
      const id = (n: string) => `00000000-0000-7000-8000-000000e3${n}${k}`;
      await signInE3Student(page, request, id('002'));
      await gotoWorkspace(page, id('004'));
      const workspace = page.getByTestId('e3-workspace');
      if ((await workspace.getAttribute('data-lock')) !== 'open') await openNowE3(request, id('004'));
      await expect(workspace).toHaveAttribute('data-lock', 'open', { timeout: 10_000 });
    } else await openWorkspace(page, request);
    for (const id of ['solution', 'hint', 'ask']) {
      await page.getByTestId(`e3-tab-${id}`).click();
      if (id === 'solution' && open) await expect(page.getByTestId('e4-solution-answer')).toBeAttached();
      await expect.poll(() => covered(page), { message: `${id}: bảng bị đè` }).toBe(0);
      await expect(page.getByTestId('viewer-toolbar')).toBeHidden();
      const stage = (await page.locator('.gv-stage').boundingBox())!;
      const panel = (await page.getByTestId('e3-panel').boundingBox())!;
      expect(stage.height, `${id}: khung hình`).toBeGreaterThanOrEqual(h * 0.3);
      expect(stage.y + stage.height, `${id}: hình không đè bảng`).toBeLessThanOrEqual(panel.y + 1);
      expect(panel.y + panel.height, `${id}: bảng trọn trong màn`).toBeLessThanOrEqual(h + 1);
      expect((await page.getByTestId('e3-tabpanel-' + id).boundingBox())!.height, `${id}: chỗ đọc`).toBeGreaterThanOrEqual(150);
      await shot(page, `L1-${h}-${id}`);
      await page.getByTestId('e3-panel-close').click();
      await expect(page.getByTestId('viewer-toolbar')).toBeVisible();
      await expect(page.getByTestId(`e3-tabpanel-${id}`)).toBeHidden();
    }
  });
}

/** Nút nằm trọn trong hàng công cụ đang thấy, không phải bấm ›. */
async function inSight(page: Page, id: string) {
  await expect
    .poll(async () => {
      const b = await page.getByTestId(`viewer-tool-${id}`).boundingBox();
      const row = await page.locator('.h3d-tools').boundingBox();
      return !!b && !!row && b.x >= row.x - 1 && b.x + b.width <= row.x + row.width + 1;
    }, { message: `nút ${id} trong tầm mắt` })
    .toBe(true);
}

test('390: ba điểm thì "Đo góc", hai điểm thì "Đo dài" (khoảng cách) trong tầm mắt', async ({ page, request }) => {
  await flagOn(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkspace(page, request);
  await tapPoint(page, 'A');
  await tapPoint(page, 'C');
  await inSight(page, 'length');
  await shot(page, 'L7-hai-diem');
  await page.keyboard.press('Escape');
  for (const n of ['S', 'A', 'B']) await tapPoint(page, n);
  await inSight(page, 'angle');
  await shot(page, 'L7-ba-diem');
});

test('cờ tắt: ba nút góc nhìn cũ, không vòng tím, không kéo đỉnh, mặt cong chỉ vẽ nét', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '0'));
  await openWorkspace(page, request);
  for (const k of ['front', 'top', 'free']) await expect(page.getByTestId(`viewer-view-${k}`)).toBeVisible();
  await expect(page.getByTestId('viewer-views-toggle')).toHaveCount(0);
  await expect(page.getByTestId('viewer-zoom-fit')).toHaveCount(0);
  await page.goto('/hs/hinh-mau/cone?r=3&h=4');
  await expect.poll(async () => (await snap(page).catch(() => null))?.points.some((p) => p.name === 'S') ?? false).toBe(true);
  await expect(page.locator('[data-testid^="viewer-handle-"]')).toHaveCount(0);
  await expect(page.locator('[data-testid^="viewer-surface-"]')).toHaveCount(0);
  await expect(page.locator('.gv-circle').first()).toBeAttached();
  await shot(page, 'co-tat-non');
});
