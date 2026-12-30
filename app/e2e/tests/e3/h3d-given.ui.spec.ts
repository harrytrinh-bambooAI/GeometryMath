import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, settled, snap, tapEdge, tapPoint, waitScene } from './e3.ts';

/** H2-08: bảng "Đặt theo đề" sau cờ `geo.h3d`. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});
const shots = process.env.GEO_SHOTS;

for (const [w, h] of [[390, 844], [1024, 768], [1366, 768]] as const) {
  test(`${w}: chọn cạnh, gõ a√3, hình đổi; hoàn tác trả lại danh sách; xóa dòng`, async ({ page, request }) => {
    await page.setViewportSize({ width: w, height: h });
    await signInPage(page, request, 'F-GEO-020', '11A1');
    await page.goto('/hs/kham-pha/pyramid');
    await waitScene(page);
    if (w <= 600) await page.getByTestId('viewer-bar-params').click();
    const height = async () => (await snap(page)).points.find((p) => p.name === 'S')!.pos[2]!;
    const before = await height();
    const add = async (edge: string, value: string) => {
      await settled(page); // chạm khi khung vẽ còn đổi cỡ thì toạ độ đọc trước bị cũ
      await tapEdge(page, edge);
      await expect(page.getByTestId('viewer-given-target')).toHaveText(`${edge} =`);
      await page.getByTestId('viewer-given-value').fill(value);
      await page.getByTestId('viewer-given-add').click();
    };
    const facts = page.getByTestId('viewer-given-facts').getByRole('listitem');
    await add('AB', 'a');
    await expect(facts).toHaveCount(1);
    await expect(page.getByTestId('viewer-given-message')).toContainText('Còn thiếu');
    await add('SA', 'a√3');
    await expect(facts).toHaveCount(2);
    await expect(page.getByTestId('viewer-given-message')).toContainText('Đã đặt hình theo đề');
    await expect.poll(height).not.toBe(before);
    await page.getByTestId('viewer-given').scrollIntoViewIfNeeded();
    if (shots) await page.screenshot({ path: `${shots}/${w}-dat-theo-de.png` });
    await page.getByTestId('viewer-bar-undo').click();
    await expect(facts).toHaveCount(1);
    await page.getByTestId('viewer-bar-redo').click();
    await expect(facts).toHaveCount(2);
    await page.getByTestId('viewer-given-remove-1').click();
    await expect(facts).toHaveCount(1);
  });
}

test('Bài còn khóa: không có bảng "Đặt theo đề", kể cả trong Khám phá', async ({ page, request }) => {
  await openWorkspace(page, request);
  await page.getByTestId('viewer-bar-explore').click();
  await expect(page.getByTestId('viewer-params')).toBeVisible();
  for (const p of ['S', 'D', 'A']) await tapPoint(page, p);
  await expect(page.getByTestId('viewer-given')).toHaveCount(0);
  await expect(page.getByTestId('viewer-given-value')).toHaveCount(0);
});
