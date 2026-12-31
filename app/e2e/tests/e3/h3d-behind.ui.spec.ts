import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, settled, snap, tapAt, type Snap } from './e3.ts';

/** Một chỗ trong mặt khối mà không sát đỉnh hay cạnh nào (chạm ở đó thì trúng mặt, không trúng điểm, đường). */
function clearSpot(s: Snap): [number, number] {
  const gap = (x: number, y: number, [a, b]: number[][]) => {
    const [dx, dy] = [b![0]! - a![0]!, b![1]! - a![1]!];
    const t = Math.max(0, Math.min(1, ((x - a![0]!) * dx + (y - a![1]!) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - a![0]! - t * dx, y - a![1]! - t * dy);
  };
  for (const f of s.faces) {
    const n = f.screen.length;
    const c = [0, 1].map((k) => f.screen.reduce((sum, p) => sum + p[k]!, 0) / n);
    for (const v of [c, ...f.screen.map((p) => [0, 1].map((k) => c[k]! * 0.6 + p[k]! * 0.4))]) {
      const [x, y] = [v[0]!, v[1]!];
      if (s.points.every((p) => Math.hypot(p.screen[0]! - x, p.screen[1]! - y) > 24) && s.edges.every((e) => gap(x, y, e.screen as number[][]) > 16)) return [x, y];
    }
  }
  throw new Error('không có chỗ trống trong mặt nào');
}

/** K-GEOH3D23 (UX HINH-3D mục 3 luật 4): nhiều vật chồng nhau thì đổi lần lượt sang vật khuất. */
for (const [width, height] of [[1366, 768], [390, 844]] as const) {
  test(`Bài đang khóa ở ${width}: "Chọn vật phía sau" đổi sang mặt khuất, đi hết vòng thì về mặt đầu`, async ({ page, request }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
    await openWorkspace(page, request);
    await settled(page);
    await tapAt(page, ...clearSpot(await snap(page)));
    const selected = async () => (await snap(page)).selection?.id;
    await expect.poll(selected).toBeTruthy();
    const first = (await selected())!;
    expect((await snap(page)).selection?.kind).toBe('face');
    const behind = page.getByTestId('viewer-tool-behind');
    await behind.click();
    await expect.poll(selected).not.toBe(first);
    await page.screenshot({ path: test.info().outputPath(`phia-sau-${width}.png`) });
    await expect(page.getByTestId('viewer-picked-0')).toHaveCount(1);
    await expect(page.getByTestId('viewer-picked-1')).toHaveCount(0);
    for (let i = 0; i < 8 && (await selected()) !== first; i++) await behind.click();
    await expect.poll(selected).toBe(first);
    expect((await snap(page)).measures).toHaveLength(0);
  });
}
