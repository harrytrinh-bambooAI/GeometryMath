import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { AN_AI_LOCK, lane, signInPage, withLock } from '../e1/e1.ts';

/**
 * PO-156 (K-GEOEX90): thẻ số đề cho máy chủ trả (đã lọc) hiện ở cả hai khung hình của bài tự học AI mô tả: trang kết quả
 * tự học và bộ xem ở trang Làm bài. Đề mang nhãn `[thẻ PO-156: …]` để AI giả lập (mock-ai/scene.json) trả cả thẻ sai.
 */
const CASES = [
  {
    id: 'B01',
    statement:
      '[thẻ PO-156: B01] Cho hình chóp S.ABC có đáy ABC là tam giác vuông tại B, AB = 3, BC = 4, SA vuông góc với mặt phẳng (ABC), SA = 4. Tính khoảng cách từ điểm A đến mặt phẳng (SBC).',
    chips: ['AB = 3', 'SA = 4'],
    segment: ['B', 'C'],
  },
  {
    id: 'B06',
    statement:
      "[thẻ PO-156: B06] Cho hình lăng trụ đứng ABC.A'B'C' có đáy ABC là tam giác vuông tại A, AB = 5, AC = 12, BC' = 13√2. Tính thể tích khối lăng trụ.",
    chips: ['AB = 5', 'AC = 12', /13/],
    segment: ['A', 'A′'],
  },
  {
    id: 'B11',
    statement:
      '[thẻ PO-156: B11] Cho hình trụ có bán kính đáy bằng 3, thiết diện qua trục là hình chữ nhật có đường chéo bằng 10. Tính diện tích xung quanh của hình trụ.',
    chips: ['r = 3', 'đường chéo = 10'],
    segment: ['O', 'O′'],
  },
];

async function uniqueIds(items: Locator) {
  const ids = await items.evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
  expect(new Set(ids).size, ids.join(' ')).toBe(ids.length);
}

async function expectChips(page: Page, frame: 'scene' | 'viewer', chips: ReadonlyArray<string | RegExp>) {
  const items = page.locator(frame === 'scene' ? '.e2-chips > .chip' : '.gv-chips > .gv-chip:not(.gv-measure)');
  await expect(items).toHaveText([...chips]);
  await expect(items.first()).toBeVisible();
  await uniqueIds(items);
}

for (const c of CASES) {
  test(`${c.id}: thẻ số đề cho ở trang tự học và ở bộ xem, không mở khoá số đo`, async ({ page, request }, testInfo) => {
    await page.setExtraHTTPHeaders({ 'X-Geo-Test-Lane': lane(testInfo) });
    await signInPage(page, request, 'F-GEO-020', '11A1');
    await page.goto('/hs/tu-hoc'); // màn mặc định (không đặt đường tắt geo.h3d = '0')
    await page.getByTestId('e2-statement').fill(c.statement);
    await withLock(AN_AI_LOCK, async () => {
      await page.getByTestId('e2-build').click();
      await expect(page.getByTestId('e2-self-study-result')).toBeVisible();
    });
    await expectChips(page, 'scene', c.chips);
    await page.getByTestId('e2-measure-p').selectOption(c.segment[0]!);
    await page.getByTestId('e2-measure-q').selectOption(c.segment[1]!);
    await expect(page.getByTestId('e2-measure-result')).toContainText('ẩn tới khi mở lời giải');
    await page.getByTestId('e4-open-workspace').click();
    await expect(page.getByTestId('e3-workspace')).toBeVisible();
    await expectChips(page, 'viewer', c.chips);
  });
}
