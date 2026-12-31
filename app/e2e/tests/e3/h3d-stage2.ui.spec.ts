import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { API, gotoWorkspace, openWorkspace, settled, snap, tapAt, tapEdge, tapPoint, waitScene, type Snap } from './e3.ts';

/** H2-10: phép dựng đợt 2 theo vật đang chọn, sau cờ `geo.h3d`. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});
const shots = process.env.GEO_SHOTS;

/** Mã mặt có đúng các đỉnh này: khớp theo vị trí đỉnh trên màn. */
function faceId(s: Snap, names: string): string {
  const want = [...names].map((n) => s.points.find((p) => p.name === n)!.screen);
  const near = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!) < 1.5;
  const f = s.faces.find((x) => x.screen.length === want.length && want.every((w) => x.screen.some((q) => near(q, w))));
  expect(f, `mặt ${names}`).toBeTruthy();
  return f!.id;
}
/** Chạm một vật: "A" điểm, "SB" cạnh, "@SBC" mặt. Mặt bị mặt khác che thì bấm "Chọn vật phía sau". */
async function touch(page: Page, what: string) {
  await settled(page); // hình còn căn lại thì toạ độ đọc ra sẽ cũ
  if (what.startsWith('@')) {
    const names = what.slice(1);
    const chips = page.locator('.h3d-picked');
    const chip = chips.filter({ hasText: new RegExp([...names].map((n) => `(?=.*${n})`).join('')) });
    const had = await chips.count();
    const snapNow = await snap(page);
    const id = faceId(snapNow, names);
    const corners = snapNow.faces.find((f) => f.id === id)!.screen;
    // chỗ chạm trong mặt, xa mọi cạnh và điểm nhất trước (cạnh khuất phía sau cũng được ưu tiên hơn mặt)
    const [o, ...rest] = corners as [number[], ...number[][]];
    const spots: Array<{ x: number; y: number; d: number }> = [];
    for (let i = 0; i + 1 < rest.length; i += 1) {
      for (let u = 1; u < 10; u += 1) {
        for (let w = 1; u + w < 10; w += 1) {
          const at = (k: number) => o[k]! + ((rest[i]![k]! - o[k]!) * u + (rest[i + 1]![k]! - o[k]!) * w) / 10;
          const [x, y] = [at(0), at(1)];
          const d = Math.min(
            ...snapNow.edges.map((e) => {
              const [a, c] = e.screen as [number[], number[]];
              const t = Math.max(0, Math.min(1, ((x - a[0]!) * (c[0]! - a[0]!) + (y - a[1]!) * (c[1]! - a[1]!)) / Math.max(1, (c[0]! - a[0]!) ** 2 + (c[1]! - a[1]!) ** 2)));
              return Math.hypot(x - a[0]! - (c[0]! - a[0]!) * t, y - a[1]! - (c[1]! - a[1]!) * t);
            }),
            ...snapNow.points.map((q) => Math.hypot(x - q.screen[0]!, y - q.screen[1]!)),
          );
          spots.push({ x, y, d });
        }
      }
    }
    for (const { x, y } of spots.sort((a, b) => b.d - a.d).slice(0, 6)) {
      await tapAt(page, x, y);
      for (let n = 0; n < 6 && !(await chip.count()) && (await page.getByTestId('viewer-tool-behind').count()); n += 1) await page.getByTestId('viewer-tool-behind').click();
      if (await chip.count()) return;
      while ((await chips.count()) > had) await chips.last().click();
    }
    console.log('chips', await chips.allTextContents(), JSON.stringify(spots[0]));
    throw new Error(`không chạm được mặt ${names}`);
  }
  if (/^[A-Z][′\d]*$/.test(what)) await tapPoint(page, what);
  else await tapEdge(page, what);
}

interface Op {
  name: string;
  pick: string[];
  tool: string;
  choice?: number;
}
const OPS: Op[] = [
  { name: 'trung-tuyen', pick: ['S', 'B', 'C'], tool: 'median', choice: 0 },
  { name: 'duong-cao', pick: ['S', 'A', 'B'], tool: 'altitude', choice: 1 },
  { name: 'phan-giac', pick: ['S', 'B', 'C'], tool: 'bisect', choice: 0 },
  { name: 'trong-tam', pick: ['S', 'B', 'C'], tool: 'tricenter', choice: 0 },
  { name: 'truc-tam', pick: ['S', 'B', 'C'], tool: 'tricenter', choice: 1 },
  { name: 'tron-ngoai-tiep', pick: ['S', 'B', 'C'], tool: 'circle', choice: 0 },
  { name: 'tron-noi-tiep', pick: ['S', 'B', 'C'], tool: 'circle', choice: 1 },
  { name: 'song-song', pick: ['B', 'SC'], tool: 'parallel' },
  { name: 'vuong-goc-duong', pick: ['B', 'SC'], tool: 'perp' },
  { name: 'mat-vuong-goc', pick: ['A', 'SC'], tool: 'perp-plane' },
  { name: 'hinh-chieu-duong', pick: ['A', 'SB'], tool: 'foot' },
  { name: 'doi-xung-duong', pick: ['A', 'SB'], tool: 'mirror' },
  { name: 'hinh-chieu-mat', pick: ['A', '@SBC'], tool: 'foot' },
  { name: 'vuong-goc-mat', pick: ['A', '@SBC'], tool: 'perp' },
  { name: 'mat-song-song', pick: ['O', '@SBC'], tool: 'parallel-plane' },
  { name: 'doi-xung-mat', pick: ['A', '@SBC'], tool: 'mirror' },
  { name: 'goc-hai-duong', pick: ['SB', 'CD'], tool: 'angle' },
  { name: 'vuong-goc-chung', pick: ['SB', 'CD'], tool: 'common' },
  { name: 'giao-duong-mat', pick: ['SC', '@ABCD'], tool: 'meet-plane' },
  { name: 'goc-voi-mat', pick: ['SC', '@ABCD'], tool: 'angle' },
  { name: 'chieu-duong-len-mat', pick: ['SB', '@ABCD'], tool: 'shadow' },
  { name: 'giao-tuyen', pick: ['@ABCD', '@SBC'], tool: 'meet-faces' },
  { name: 'goc-hai-mat', pick: ['@ABCD', '@SBC'], tool: 'angle' },
  { name: 'nhi-dien', pick: ['@ABCD', '@SBC'], tool: 'dihedral' },
  { name: 'trung-truc-doan', pick: ['SB'], tool: 'bisector' },
  { name: 'trung-truc-hai-diem', pick: ['A', 'C'], tool: 'bisector' },
  { name: 'doi-xung-diem', pick: ['A', 'O'], tool: 'mirror', choice: 0 },
  { name: 'mat-cau-hai-diem', pick: ['O', 'A'], tool: 'ball', choice: 0 },
  { name: 'mat-cau-4-diem', pick: ['S', 'A', 'B', 'D'], tool: 'sphere4' },
  { name: 'tam-mat', pick: ['@ABCD'], tool: 'face-center' },
  { name: 'tron-mat', pick: ['@ABCD'], tool: 'circle', choice: 0 },
  { name: 'cau-ngoai-tiep-khoi', pick: [], tool: 'solid-sphere', choice: 0 },
  { name: 'cau-noi-tiep-khoi', pick: [], tool: 'solid-sphere', choice: 1 },
];
const PHONE = ['duong-cao', 'trong-tam', 'tron-ngoai-tiep', 'vuong-goc-duong', 'hinh-chieu-mat', 'goc-voi-mat', 'nhi-dien', 'cau-ngoai-tiep-khoi'];

const RUNS = [
  [1366, 768, OPS.slice(0, 8)], [1366, 768, OPS.slice(8, 16)], [1366, 768, OPS.slice(16, 25)], [1366, 768, OPS.slice(25)],
  [390, 844, OPS.filter((o) => PHONE.includes(o.name))],
] as const;
for (const [w, h, ops] of RUNS) {
  test(`${w}: ${ops[0]!.name} và ${ops.length - 1} phép dựng nữa, chạm vật rồi chạm phép`, async ({ page, request }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: w, height: h });
    await signInPage(page, request, 'F-GEO-020', '11A1');
    const failed: string[] = [];
    for (const op of ops) {
      await page.goto('/hs/kham-pha/pyramid');
      await waitScene(page);
      try {
        for (const p of op.pick) await touch(page, p);
        const before = await page.locator('.gv-stage svg *').count();
        await page.getByTestId(`viewer-tool-${op.tool}`).click({ timeout: 3000 });
        if (op.choice !== undefined) await page.getByTestId(`viewer-tool-choice-${op.choice}`).click({ timeout: 3000 });
        // dựng được thì hình có thêm nét; không được thì có câu lí do
        await expect
          .poll(async () => (await page.locator('.gv-stage svg *').count()) !== before || (await page.getByTestId('viewer-toast').count()) > 0, { timeout: 3000 })
          .toBe(true);
        const note = (await page.getByTestId('viewer-toast').count()) ? await page.getByTestId('viewer-toast').textContent() : '';
        if (note) console.log(`${w} ${op.name}: ${note}`);
        // khung nhìn thu vừa chạy mượt trong 240 ms
        if (shots) await page.waitForTimeout(350);
        if (shots) await page.screenshot({ path: `${shots}/${w}-${op.name}.png` });
      } catch (e) {
        failed.push(`${op.name}: ${String(e).split('\n')[0]}`);
        if (shots) await page.screenshot({ path: `${shots}/${w}-${op.name}-loi.png` });
      }
    }
    expect(failed).toEqual([]);
  });
}

test('đường tròn dựng thêm chạm chọn được, đo bán kính', async ({ page, request }) => {
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  for (const p of ['A', 'B', 'C']) await touch(page, p);
  await page.getByTestId('viewer-tool-circle').click();
  await page.getByTestId('viewer-tool-choice-0').click();
  await expect(page.locator('.h3d-picked')).toContainText('Đường tròn');
  await page.keyboard.press('Escape');
  await settled(page);
  // điểm trên đường tròn xa mọi điểm và cạnh
  const at = await page.evaluate(() => {
    const path = document.querySelector<SVGPathElement>('[data-circle^="c:"] path')!;
    const pt = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM()!);
    return [pt.x, pt.y];
  });
  await page.mouse.click(at[0]!, at[1]!);
  await expect(page.locator('.h3d-picked')).toContainText('Đường tròn');
  await page.getByTestId('viewer-tool-radius').click();
  await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
});

/** Không số đo nào ra đúng đáp số, kể cả ở móc kiểm thử. */
const noAnswer = async (page: Page, answer: string) => {
  const m = (await snap(page)).measures.at(-1)!;
  expect(m.hidden, m.label).toBe(true);
  expect(m.text ?? '').not.toContain(answer);
};

test('HKG-01 còn khóa: góc qua hình chiếu, điểm đối xứng vẫn khóa', async ({ page, request }) => {
  await openWorkspace(page, request);
  await touch(page, 'SD');
  await touch(page, '@ABCD');
  await page.getByTestId('viewer-tool-angle').click();
  await noAnswer(page, '45');
});

const P = '00000000-0000-7000-8000-0000003d';
test('đề khoảng cách còn khóa (HKN-03): hình chiếu, điểm đối xứng dựng xong đo thì khóa', async ({ page, request }) => {
  execFileSync(
    'bash',
    ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, 'data/h3d_lock.sql')],
    { cwd: path.resolve(import.meta.dirname, '../../..'), stdio: 'pipe' },
  );
  const r = await request.post(`${API}/dev/token`, { data: { orgId: `${P}0001`, userId: `${P}0003`, role: 'STUDENT' } });
  const { token } = (await r.json()) as { token: string };
  await page.addInitScript(
    ([t, m]) => {
      sessionStorage.setItem('geo.token', t);
      sessionStorage.setItem('geo.e1.me', m);
    },
    [token, JSON.stringify({ role: 'STUDENT', userId: `${P}0003`, displayName: 'An' })] as const,
  );
  await gotoWorkspace(page, `${P}0303`);
  expect((await snap(page)).lock).toBe('locked');
  for (const [tool, pair] of [['foot', 'A'], ['mirror', 'A']] as const) {
    await touch(page, pair);
    await touch(page, '@SBC');
    await page.getByTestId(`viewer-tool-${tool}`).click();
    const made = (await snap(page)).points.at(-1)!.name;
    await page.keyboard.press('Escape');
    await touch(page, 'A');
    await touch(page, made);
    await page.getByTestId('viewer-tool-length').click();
    await noAnswer(page, 'a√2');
  }
});
