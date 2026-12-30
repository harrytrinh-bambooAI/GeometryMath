import { expect, test } from '../../support/fixtures.ts';
import { addMidpointSD, openWorkspace, snap, tapPoint, tool, waitScene } from './e3.ts';

/** H1-13 (HINH-3D): phần vẽ thêm còn sau khi tải lại trang; bài đang khóa thì mở lại vẫn không lộ đáp số. */
test('HKG-01: tải lại trang còn M và số đo đã niêm, kéo S đi rồi về không có "45°"', async ({ page, request }) => {
  await openWorkspace(page, request);
  expect((await snap(page)).lock).toBe('locked');
  await addMidpointSD(page);
  await tool(page, 'angle');
  for (const p of ['S', 'D', 'A']) await tapPoint(page, p); // đại lượng đề hỏi: 45°
  await expect.poll(async () => (await snap(page)).measures.map((m) => m.text)).toEqual([null]);

  await page.evaluate(() => localStorage.setItem('geo.h3d', '1'));
  await page.reload();
  await waitScene(page);
  const noAnswer = async () => {
    expect(JSON.stringify(await snap(page))).not.toContain('45°');
    expect(await page.content()).not.toContain('45°');
  };
  const restored = async () => {
    const s = await snap(page);
    expect(s.points.some((p) => p.name === 'M' && p.user)).toBe(true);
    expect(s.measures.map((m) => m.text)).toEqual([null]);
  };
  await restored();
  await noAnswer();

  await page.getByTestId('viewer-bar-explore').click();
  const grip = page.getByTestId('viewer-handle-S');
  await expect(grip).toBeVisible();
  const height = async () => (await snap(page)).points.find((p) => p.name === 'S')!.pos[2]!;
  const before = await height();
  const box = (await grip.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 60, { steps: 6 });
  await expect.poll(height).not.toBe(before);
  await noAnswer();
  await page.mouse.move(x, y, { steps: 6 });
  await page.mouse.up();
  await noAnswer();

  const stored = await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('geo.h3d.draft:')));
  expect(stored).toHaveLength(1);
  expect(stored[0]![1]).not.toMatch(/°|"text"|"value"|sealed/);
  await page.reload();
  await waitScene(page);
  await restored();
  await noAnswer();
});
