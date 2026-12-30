import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect } from '../../support/fixtures.ts';
import { API, gotoWorkspace, snap, tapAt, tapEdge, tapPoint } from './e3.ts';

/** Chạm vật và bấm phép bằng nút, dùng chung cho các ca đợt 3, 4 và ca trau chuốt. */
export const chips = (page: Page) => page.locator('.h3d-picked');
export const clear = async (page: Page) => page.keyboard.press('Escape');

/** Chạm thử nhiều chỗ tới khi khay "Đang chọn" có nhãn khớp; vật phía sau thì bấm đổi. */
async function touchArea(page: Page, spots: Array<[number, number]>, want: RegExp) {
  const had = await chips(page).count();
  const chip = chips(page).filter({ hasText: want });
  for (const [x, y] of spots) {
    await tapAt(page, x, y);
    for (let n = 0; n < 6 && !(await chip.count()) && (await page.getByTestId('viewer-tool-behind').count()); n += 1) await page.getByTestId('viewer-tool-behind').click();
    if (await chip.count()) return;
    while ((await chips(page).count()) > had) await chips(page).last().click();
  }
  throw new Error(`không chạm được ${want}`);
}
/** Các chỗ trong đa giác màn, xa mọi điểm và cạnh nhất trước. */
async function inside(page: Page, poly: number[][]): Promise<Array<[number, number]>> {
  const s = await snap(page);
  const [o, ...rest] = poly as [number[], ...number[][]];
  const spots: Array<{ at: [number, number]; d: number }> = [];
  for (let i = 0; i + 1 < rest.length; i += 1)
    for (let u = 1; u < 8; u += 1)
      for (let w = 1; u + w < 8; w += 1) {
        const at = (k: number) => o[k]! + ((rest[i]![k]! - o[k]!) * u + (rest[i + 1]![k]! - o[k]!) * w) / 8;
        const p: [number, number] = [at(0), at(1)];
        spots.push({ at: p, d: Math.min(...s.points.map((q) => Math.hypot(p[0] - q.screen[0]!, p[1] - q.screen[1]!))) });
      }
  return spots.sort((a, b) => b.d - a.d).slice(0, 8).map((x) => x.at);
}

/** "A" điểm, "SB" cạnh, "@SBC" mặt, "~" mặt cong, "*" điểm vừa dựng, "**" điểm dựng trước đó, "-" đường vừa dựng. */
async function touch(page: Page, what: string) {
  const s = await snap(page);
  if (what === '~') {
    const box = (await page.getByTestId('viewer-surface-b-s-0').boundingBox())!;
    const spots = [[0.3, 0.72], [0.68, 0.68], [0.35, 0.45], [0.6, 0.35], [0.45, 0.6]].map(([u, w]): [number, number] => [box.x + box.width * u!, box.y + box.height * w!]);
    return touchArea(page, spots, /Mặt (xung quanh|cầu)/);
  }
  if (what.startsWith('@')) {
    const names = what.slice(1);
    const want = [...names].map((n) => s.points.find((p) => p.name === n)!.screen);
    const face = s.faces.find((f) => f.screen.length === want.length && want.every((w) => f.screen.some((q) => Math.hypot(q[0]! - w[0]!, q[1]! - w[1]!) < 1.5)))!;
    return touchArea(page, await inside(page, face.screen), new RegExp([...names].map((n) => `(?=.*${n})`).join('')));
  }
  const made = s.points.filter((p) => p.user);
  if (what === '*') return tapPoint(page, made.at(-1)!.name);
  if (what === '**') return tapPoint(page, made.at(-2)!.name);
  if (what === '-') {
    const e = s.edges.filter((x) => x.id.startsWith('ln:')).at(-1)!;
    const [a, b] = e.screen as [number[], number[]];
    return touchArea(page, [0.25, 0.75, 0.35, 0.65].map((t): [number, number] => [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t]), /^(Đoạn|Đường)/);
  }
  if (/^[A-Z][′\d]*$/.test(what)) await tapPoint(page, what);
  else await tapEdge(page, what);
}

/** Esc đóng bảng "Hình" làm khung rộng ra rồi hình căn lại: đợi hình đứng yên mới lấy toạ độ để chạm. */
async function still(page: Page) {
  let last = '';
  await expect
    .poll(async () => {
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const s = await snap(page);
      const now = JSON.stringify([s.viewport, s.camera, await page.locator('.h3d-sheet').count()]);
      const same = now === last;
      last = now;
      return same;
    }, { intervals: [120] })
    .toBe(true);
}

/** Bước: vật để chạm, ">nút" hoặc ">nút:n" (chọn cách thứ n), "esc". */
export async function play(page: Page, steps: string[]) {
  for (const step of steps) {
    if (step === 'esc') {
      await clear(page);
      await still(page);
    }
    else if (step.startsWith('>')) {
      const [tool, choice] = step.slice(1).split(':');
      await page.getByTestId(`viewer-tool-${tool}`).click({ timeout: 6000 });
      if (choice !== undefined) await page.getByTestId(`viewer-tool-choice-${choice}`).click({ timeout: 6000 });
    } else await touch(page, step);
  }
}

const ORG = '00000000-0000-7000-8000-0000003';
/** Nạp bài khoá (tests/e3/data) rồi mở bằng học sinh của bộ đó. */
export async function locked(page: Page, request: APIRequestContext, sql: string, set: 'd' | 'e', n: string) {
  execFileSync(
    'bash',
    ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, 'data', sql)],
    { cwd: path.resolve(import.meta.dirname, '../../..'), stdio: 'pipe' },
  );
  const r = await request.post(`${API}/dev/token`, { data: { orgId: `${ORG}${set}0001`, userId: `${ORG}${set}0003`, role: 'STUDENT' } });
  const { token } = (await r.json()) as { token: string };
  await page.addInitScript(
    ([t, m]) => {
      sessionStorage.setItem('geo.token', t);
      sessionStorage.setItem('geo.e1.me', m);
    },
    [token, JSON.stringify({ role: 'STUDENT', userId: `${ORG}${set}0003`, displayName: 'An' })] as const,
  );
  await gotoWorkspace(page, `${ORG}${set}03${n}`);
  expect((await snap(page)).lock).toBe('locked');
}
