import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, snap, tapEdge, tapPoint, waitScene } from './e3.ts';

/** H1-12 (HINH-3D): công cụ đợt 1 sau cờ `geo.h3d`. Cờ tắt thì màn như cũ (các spec E3 khác giữ nguyên). */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});

test('Bài được giao: chọn vật trước, hoàn tác, vật đã vẽ, Khám phá và Về hình của đề', async ({ page, request }) => {
  await openWorkspace(page, request);
  const guide = page.getByTestId('viewer-guide');
  await expect(guide).toHaveText('Chạm vào vật trên hình, hoặc chọn công cụ để được chỉ từng bước.');
  await expect(page.getByTestId('viewer-tool-length')).toBeVisible();

  // chọn công cụ trước: từng bước
  await page.getByTestId('viewer-tool-segment').click();
  await expect(guide).toHaveText('Chạm điểm thứ nhất của đoạn.');
  await tapPoint(page, 'A');
  await expect(guide).toHaveText('Chạm điểm thứ hai để nối.');
  await tapPoint(page, 'C');
  await expect.poll(async () => (await snap(page)).edges.some((e) => e.id === 'seg:AC')).toBe(true);
  await page.keyboard.press('Escape');

  // chọn vật trước
  await tapEdge(page, 'SB');
  await page.getByTestId('viewer-tool-mid').click();
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);
  await page.getByTestId('viewer-bar-undo').click();
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(false);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);

  await page.getByTestId('viewer-bar-params').click();
  await expect(page.getByTestId('viewer-objects').getByRole('listitem')).toHaveCount(2);
  await page.getByTestId('viewer-objects').getByText('trung điểm SB').click();
  await expect(page.getByTestId('viewer-tool-delete')).toBeVisible();
  await page.getByTestId('viewer-bar-params').click();

  // hình của đề: đổi hình bị khoá, đỉnh không có tay nắm
  await expect(page.getByTestId('viewer-handle-S')).toHaveCount(0);
  await page.getByTestId('viewer-bar-params').click();
  await expect(page.locator('input[type=range]')).toHaveCount(0);
  // bài còn khóa: không số thể tích, diện tích nào, chỉ ổ khóa và một câu giải thích
  await expect(page.getByTestId('viewer-quantity-locked')).toBeVisible();
  await expect(page.locator('[data-testid^="viewer-quantity-"]:not([data-testid="viewer-quantity-locked"])')).toHaveCount(0);

  await page.getByTestId('viewer-bar-explore').click();
  await expect(page.getByTestId('viewer-bar-explore')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('viewer-quantity-volume')).toHaveCount(0);
  await expect(page.getByTestId('viewer-handle-S')).toBeVisible();
  const slider = page.getByTestId('viewer-param-h');
  const before = (await snap(page)).points.find((p) => p.name === 'S')!.pos[2]!;
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await snap(page)).points.find((p) => p.name === 'S')!.pos[2]!).toBeGreaterThan(before);
  await page.getByTestId('viewer-bar-given').click();
  await expect.poll(async () => (await snap(page)).points.find((p) => p.name === 'S')!.pos[2]!).toBe(before);
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M'), 'phần vẽ thêm còn nguyên').toBe(true);

  for (const id of ['undo', 'redo', 'params', 'given', 'explore']) {
    const box = (await page.getByTestId(`viewer-bar-${id}`).boundingBox())!;
    expect(Math.min(box.width, box.height), id).toBeGreaterThanOrEqual(44);
  }
});

test('Hình mẫu: đổi loại khối, kiểu đáy, thanh trượt; không có chế độ Khám phá', async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/hinh-mau/cone?r=2&h=3');
  await waitScene(page);
  await expect(page.getByTestId('viewer-bar-explore')).toHaveCount(0);
  // màn rộng: hình mẫu mở sẵn bảng
  await expect(page.getByTestId('viewer-param-r')).toBeVisible();
  await page.getByTestId('viewer-solid-pyramid').click();
  await page.getByTestId('viewer-base-rect').click();
  await expect.poll(async () => (await snap(page)).points.map((p) => p.name).sort().join('')).toBe('ABCDOS');
  await expect(page.getByTestId('viewer-param-b')).toBeVisible();
});
