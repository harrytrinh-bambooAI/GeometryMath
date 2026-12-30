import { execFileSync } from 'node:child_process';
import path from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { API, gotoWorkspace, snap, tapAt, tapEdge, tapPoint, waitScene } from './e3.ts';

/** K-GEOH3D42: nét vẽ kiểu sách giáo khoa; nút bấm mặt cắt (đợt 3) và mặt cong (đợt 4), sau cờ `geo.h3d`. */
const shots = process.env.GEO_SHOTS;
const flag = (page: Page) => page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));

const chips = (page: Page) => page.locator('.h3d-picked');
const clear = async (page: Page) => page.keyboard.press('Escape');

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

/** Bước: vật để chạm, ">nút" hoặc ">nút:n" (chọn cách thứ n), "esc". */
async function play(page: Page, steps: string[]) {
  for (const step of steps) {
    if (step === 'esc') await clear(page);
    else if (step.startsWith('>')) {
      const [tool, choice] = step.slice(1).split(':');
      await page.getByTestId(`viewer-tool-${tool}`).click({ timeout: 6000 });
      if (choice !== undefined) await page.getByTestId(`viewer-tool-choice-${choice}`).click({ timeout: 6000 });
    } else await touch(page, step);
  }
}

interface Op {
  name: string;
  tpl: string;
  steps: string[];
}
const ON = ['>on-surface'];
const AGAIN = ['esc', '~', '>on-surface'];
const OPS: Op[] = [
  { name: 'cat-khoi', tpl: 'pyramid', steps: ['>cut'] },
  { name: 'cat-ba-diem', tpl: 'pyramid', steps: ['A', 'C', 'S', '>cut-three'] },
  { name: 'cat-song-song', tpl: 'pyramid', steps: ['@SBC', '>cut-parallel'] },
  { name: 'cat-vuong-goc', tpl: 'pyramid', steps: ['SC', '>mid', 'SC', '>cut-perp'] },
  { name: 'cat-lang-tru', tpl: 'prism', steps: ['>cut'] },
  { name: 'non-cat', tpl: 'cone', steps: ['>cut'] },
  { name: 'non-diem', tpl: 'cone', steps: ON },
  { name: 'non-duong-sinh', tpl: 'cone', steps: [...ON, '>generator'] },
  { name: 'non-do-duong-sinh', tpl: 'cone', steps: [...ON, '>generator', 'esc', '-', '>generator-length'] },
  { name: 'non-tron-day', tpl: 'cone', steps: [...ON, '>parallel-circle'] },
  { name: 'non-tiep-tuyen', tpl: 'cone', steps: [...ON, '>tangent-line'] },
  { name: 'non-mat-tiep-xuc', tpl: 'cone', steps: [...ON, '>tangent-plane'] },
  { name: 'tru-cat', tpl: 'cylinder', steps: ['~', '>cut-across'] },
  { name: 'tru-duong-sinh', tpl: 'cylinder', steps: [...ON, '>generator'] },
  { name: 'tru-tron-day', tpl: 'cylinder', steps: [...ON, '>parallel-circle'] },
  { name: 'tru-mat-tiep-xuc', tpl: 'cylinder', steps: [...ON, '>tangent-plane'] },
  { name: 'cau-cat', tpl: 'sphere', steps: ['>cut'] },
  { name: 'cau-tiep-tuyen', tpl: 'sphere', steps: [...ON, '>tangent-line'] },
  { name: 'cau-mat-tiep-xuc', tpl: 'sphere', steps: [...ON, '>tangent-plane'] },
  { name: 'cau-tron-lon', tpl: 'sphere', steps: [...ON, ...AGAIN, 'esc', '**', '*', '>great-circle'] },
  { name: 'cau-do-cung', tpl: 'sphere', steps: [...ON, ...AGAIN, 'esc', '**', '*', '>great-arc'] },
  { name: 'cau-tiep-tuyen-tu-diem', tpl: 'sphere', steps: [...ON, '>outside', '~', '>touch-from'] },
  { name: 'cau-tron-tiep-diem', tpl: 'sphere', steps: [...ON, '>outside', '~', '>touch-circle'] },
  // phép đợt 2 trên khối khác hình chóp
  { name: 'chieu-song-song', tpl: 'pyramid', steps: ['A', '@SBC', 'SD', '>foot-along'] },
  { name: 'lang-tru-hinh-chieu', tpl: 'prism', steps: ['A', 'B', 'C', '>tricenter:0'] },
  { name: 'non-cau-khoi', tpl: 'cone', steps: ['S', 'O', '>bisector'] },
  { name: 'tru-trung-truc', tpl: 'cylinder', steps: ['O', 'O′', '>bisector'] },
  { name: 'cau-mat-cau', tpl: 'sphere', steps: [...ON, 'esc', 'O', '*', '>ball:0'] },
];
const PHONE = ['cat-khoi', 'cat-song-song', 'non-cat', 'non-duong-sinh', 'non-tron-day', 'tru-mat-tiep-xuc', 'cau-tiep-tuyen', 'cau-tron-lon'];

const RUNS = [
  [1366, 768, OPS.slice(0, 7)], [1366, 768, OPS.slice(7, 14)], [1366, 768, OPS.slice(14, 21)], [1366, 768, OPS.slice(21)],
  [390, 844, OPS.filter((o) => PHONE.includes(o.name))],
] as const;
for (const [w, h, ops] of RUNS) {
  test(`${w}: ${ops[0]!.name} và ${ops.length - 1} phép nữa bằng nút bấm`, async ({ page, request }) => {
    test.setTimeout(240_000);
    await flag(page);
    await page.setViewportSize({ width: w, height: h });
    await signInPage(page, request, 'F-GEO-020', '11A1');
    const failed: string[] = [];
    for (const op of ops) {
      await page.goto(`/hs/kham-pha/${op.tpl}`);
      await waitScene(page);
      try {
        await play(page, op.steps.slice(0, -1));
        const before = await page.locator('svg.gv-canvas').innerHTML();
        await play(page, op.steps.slice(-1));
        // dựng được thì hình đổi; không được thì có câu lí do
        await expect
          .poll(async () => (await page.locator('svg.gv-canvas').innerHTML()) !== before || (await page.getByTestId('viewer-toast').count()) > 0, { timeout: 3000 })
          .toBe(true);
        const note = (await page.getByTestId('viewer-toast').count()) ? await page.getByTestId('viewer-toast').textContent() : '';
        if (note) console.log(`${w} ${op.name}: ${note}`);
        await page.waitForTimeout(350);
      } catch (e) {
        failed.push(`${op.name}: ${String(e).split('\n')[0]}`);
      }
      if (shots) await page.screenshot({ path: `${shots}/${w}-${op.name}.png` });
    }
    expect(failed).toEqual([]);
  });
}

test('mặt cắt: tên thiết diện, kéo dời, kéo nghiêng, kéo nút trên hình, đo đỉnh; không xoay hình', async ({ page, request }) => {
  await flag(page);
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  await play(page, ['>cut']);
  const panel = page.getByTestId('viewer-cut');
  await expect(page.getByTestId('viewer-cut-name')).toContainText(/Thiết diện [A-Z]{4}/);
  const slider = page.getByTestId('viewer-cut-position');
  await expect(slider).toHaveValue('50');
  const corners = async () => JSON.stringify((await snap(page)).planes[0]!.polygon);
  const first = await corners();
  await slider.focus();
  for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('60');
  expect(await corners()).not.toBe(first);
  const moved = await corners();
  await page.getByTestId('viewer-cut-tilt-u').focus();
  for (let i = 0; i < 8; i += 1) await page.keyboard.press('ArrowRight');
  expect(await corners()).not.toBe(moved);
  const camera = JSON.stringify((await snap(page)).camera);
  const handle = (await page.getByTestId('viewer-cut-handle').boundingBox())!;
  const value = await slider.inputValue();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2 + 40, { steps: 6 });
  await page.mouse.up();
  await expect(slider).not.toHaveValue(value);
  expect(JSON.stringify((await snap(page)).camera)).toBe(camera);
  await expect(panel).toBeVisible();
  // đỉnh thiết diện chọn và đo được
  // bỏ chọn bằng nhãn: phím Esc không ăn khi tiêu điểm còn ở thanh trượt
  await chips(page).first().click();
  await expect(chips(page)).toHaveCount(0);
  const [m, n] = (await snap(page)).points.filter((p) => p.user).map((p) => p.name);
  await play(page, [m!]);
  await expect(chips(page)).toHaveCount(1);
  await play(page, [n!]);
  await expect(chips(page)).toHaveCount(2);
  await play(page, ['>length']);
  await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
});

test('nét vẽ: góc có hai tia cùng gốc, chân đường vuông góc có ô vuông, điểm đã có được chọn và gọi tên, điểm mới nối tiếp được', async ({ page, request }) => {
  await flag(page);
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  await play(page, ['@ABCD', '@SBC', '>dihedral']);
  await expect(page.locator('.gv-ray')).toHaveCount(1);
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  await play(page, ['A', '@SBC', '>foot']);
  await expect(page.locator('.gv-right')).toHaveCount(1);
  await expect(page.getByTestId('viewer-tool-join')).toBeVisible();
  await play(page, ['>join', 'C']);
  await expect.poll(async () => (await snap(page)).edges.filter((e) => e.kind === 'segment').length).toBe(2);
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  await play(page, ['@ABCD', '>face-center']);
  await expect(page.getByTestId('viewer-toast')).toHaveText(/đó là O/);
  await expect(chips(page)).toContainText('O');
});

test('mặt cầu vừa dựng tràn khung: khung nhìn tự thu vừa, không xoay hình', async ({ page, request }) => {
  await flag(page);
  await signInPage(page, request, 'F-GEO-020', '11A1');
  await page.goto('/hs/kham-pha/pyramid');
  await waitScene(page);
  const before = (await snap(page)).camera;
  await play(page, ['>solid-sphere:0']);
  const spill = () =>
    page.evaluate(() => {
      const box = document.querySelector('svg.gv-canvas')!.getBoundingClientRect();
      const ball = document.querySelector('[data-testid^="viewer-surface-sph"]')!.getBoundingClientRect();
      return Math.max(box.left - ball.left, box.top - ball.top, ball.right - box.right, ball.bottom - box.bottom);
    });
  await expect.poll(spill).toBeLessThanOrEqual(0);
  const after = (await snap(page)).camera;
  expect([after.yaw, after.pitch]).toEqual([before.yaw, before.pitch]);
});

const ORG = '00000000-0000-7000-8000-0000003';
/** Bài giao còn khóa của bộ đề riêng (`h3d_lock.sql`: đề chóp; `h3d_curved.sql`: đề nón, cầu). */
async function locked(page: Page, request: APIRequestContext, sql: string, set: 'd' | 'e', n: string) {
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
/** Thanh mặt cắt chỉ có phần trăm: thanh vị trí là số nguyên, không có độ dời, hai đầu thanh hay đáp số trong DOM. */
async function onlyPercent(page: Page, answers: string[]) {
  const html = await page.getByTestId('viewer-cut').innerHTML();
  expect(html).not.toMatch(/offset|range=|data-offset|data-range/);
  const slider = page.getByTestId('viewer-cut-position');
  expect(await slider.getAttribute('min')).toBe('0');
  expect(await slider.getAttribute('max')).toBe('100');
  expect(await slider.getAttribute('aria-valuetext')).toMatch(/^\d+%$/);
  const text = await page.getByTestId('e3-workspace').innerText();
  for (const a of answers) expect(text).not.toContain(a);
}

test('đề khoảng cách còn khóa (HKN-03): cắt song song mặt (SBC), thanh chỉ ghi phần trăm, đo vẫn khóa', async ({ page, request }) => {
  await flag(page);
  await locked(page, request, 'h3d_lock.sql', 'd', '03');
  await play(page, ['@SBC', '>cut-parallel']);
  await onlyPercent(page, ['a√2/2', '0,71a']);
  if (shots) await page.screenshot({ path: `${shots}/1366-khoa-thiet-dien.png` });
  await clear(page);
  const corner = (await snap(page)).points.filter((p) => p.user)[0]!.name;
  await play(page, ['A', corner, '>length']);
  const m = (await snap(page)).measures.at(-1)!;
  expect(m.hidden, m.label).toBe(true);
  expect(m.text).toBeNull();
});

test('đề nón còn khóa (HKN-61): đường sinh đo ra ổ khoá; mặt cắt không ghi độ dời', async ({ page, request }) => {
  await flag(page);
  await locked(page, request, 'h3d_curved.sql', 'e', '61');
  await play(page, ['>on-surface', '>generator', 'esc', '-', '>generator-length']);
  const m = (await snap(page)).measures.at(-1)!;
  expect(m.hidden, m.label).toBe(true);
  expect(m.text).toBeNull();
  await clear(page);
  await play(page, ['>cut']);
  await onlyPercent(page, ['15π', '5 cm']);
  if (shots) await page.screenshot({ path: `${shots}/1366-khoa-non.png` });
});

test('đề cầu còn khóa (HKN-44): cắt khối không ra thể tích', async ({ page, request }) => {
  await flag(page);
  await locked(page, request, 'h3d_curved.sql', 'e', '44');
  await play(page, ['>cut']);
  await onlyPercent(page, ['36π']);
  if (shots) await page.screenshot({ path: `${shots}/1366-khoa-cau.png` });
});

test('iPad: thẻ dữ kiện ở góc hình không chắn chạm đỉnh nằm dưới nó (HKN-36)', async ({ page, request }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await locked(page, request, 'h3d_lock.sql', 'd', '36');
  const chip = page.getByTestId('viewer-chips').locator('.gv-chip').first();
  const box = (await chip.boundingBox())!;
  // chạm đúng chỗ thẻ dữ kiện: cú chạm xuống tới hình
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest('svg.gv-canvas') !== null, [box.x + box.width / 2, box.y + box.height / 2]);
  expect(hit).toBe(true);
});
