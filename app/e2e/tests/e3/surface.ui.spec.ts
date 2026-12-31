import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { API, MSG, gotoWorkspace, snap, tapAt, tapPoint, toast, tool, waitScene } from './e3.ts';

/** H1-09 (HINH-3D): nón, trụ, cầu đúng khối trong bộ xem: nét khuất, chạm chọn thân, thiết diện qua trục. */

test('Nón r = 3, h = 4: SO nét đứt, chạm thân chọn mặt xung quanh, (SOM) diện tích 12', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/hinh-mau/cone?r=3&h=4');
  await expect(page.getByTestId('e3-template-figure')).toBeVisible();
  await waitScene(page);
  await expect(page.getByTestId('viewer-line-SO')).toHaveAttribute('data-style', 'dashed');
  await expect(page.getByTestId('viewer-surface-b-s-0')).toBeVisible();

  const at = (name: string, s: Awaited<ReturnType<typeof snap>>) => s.points.find((p) => p.name === name)!.screen as [number, number];
  const s = await snap(page);
  const [sx, sy] = at('S', s);
  const [, oy] = at('O', s);
  await tapAt(page, sx - 0.3 * (oy - sy), sy + 0.7 * (oy - sy));
  await expect(page.locator('.h3d-picked')).toContainText('Mặt xung quanh hình nón');
  await page.keyboard.press('Escape');

  await tool(page, 'plane');
  for (const n of ['S', 'O', 'M']) await tapPoint(page, n);
  await expect.poll(async () => (await snap(page)).faces.filter((f) => f.kind === 'plane').map((f) => Math.round(f.area * 1e6) / 1e6)).toEqual([12]);
});

/** Bài khóa HKN-08 của data/h3d_lock.sql (tệp SQL tự bỏ qua nếu đã nạp). */
const H3D = '00000000-0000-7000-8000-0000003d';

test('HKN-08 đang khóa: chạm được mặt phẳng tự dựng (SAC), d(B, (SAC)) không ra số', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '0')); // K-GEOH3D75: ca của màn cũ (đường tắt)
  execFileSync(
    'bash',
    ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, 'data/h3d_lock.sql')],
    { cwd: path.resolve(import.meta.dirname, '../../..'), stdio: 'pipe' },
  );
  const r = await request.post(`${API}/dev/token`, { data: { orgId: `${H3D}0001`, userId: `${H3D}0003`, role: 'STUDENT' } });
  const { token } = (await r.json()) as { token: string };
  await page.addInitScript(
    ([t, m]) => {
      sessionStorage.setItem('geo.token', t);
      sessionStorage.setItem('geo.e1.me', m);
    },
    [token, JSON.stringify({ role: 'STUDENT', userId: `${H3D}0003`, displayName: 'An' })] as const,
  );
  await gotoWorkspace(page, `${H3D}0308`);
  await tool(page, 'plane');
  for (const n of ['S', 'A', 'C']) await tapPoint(page, n);
  await expect.poll(async () => (await snap(page)).faces.some((f) => f.id === '(SAC)')).toBe(true);

  await tool(page, 'length');
  await tapPoint(page, 'B');
  // giữa miếng (SAC): trọng tâm ba đỉnh, xa mọi điểm và cạnh
  const pts = (await snap(page)).faces.find((f) => f.id === '(SAC)')!.screen;
  const mean = (i: number) => pts.reduce((a, p) => a + p[i]!, 0) / pts.length;
  await tapAt(page, mean(0), mean(1));
  await expect.poll(async () => (await snap(page)).measures.map((m) => [m.label, m.hidden])).toEqual([['d(B, (SAC))', true]]);
  await expect(toast(page)).toHaveText(MSG['24']);
});
