import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, MSG, drag, gotoWorkspace, openWorkspace, settled, snap, tapEdge, tapPoint, tid, toast, tool, waitScene, type Snap } from './e3.ts';

/**
 * H1-01 (K-GEOH3D11, TECH-HINH-3D 1.1 lỗi 1): 15 đề có đại lượng hỏi nhưng không ghi tay `hidden` từng để "Đo dài"
 * hiện đáp số khi lời giải còn khóa. Mỗi ca: học sinh mở bài khóa (dữ liệu data/h3d_lock.sql, nạp ở beforeAll), đo đúng đại lượng đề hỏi, không được
 * có số ở nhãn, trong trang hay trong `window.__geoScene`. Ca "đối chứng" đo một đại lượng khác trên cùng hình và phải
 * ra số đúng (để ca ẩn không đạt giả vì công cụ đo hỏng). Luật từ K-GEOH3D52 (TECH 5.5b v1.06): ẩn theo loại, nên đối chứng
 * là một đại lượng KHÁC loại (góc) hoặc dữ kiện ghi trên thẻ.
 *
 * Đề hỏi khoảng cách điểm–mặt phẳng CHÉO (08, 17, 23, 27, 32, 36): dựng mặt phẳng rồi đo THẲNG điểm tới mặt phẳng
 * (K-GEOH3D22; trước đây bộ chọn không chạm được mặt phẳng tự dựng nên phải đo đại lượng tương đương).
 *
 * Tự kiểm ca bắt được lỗi: `H3D_STRIP_HIDDEN=1 npx playwright test lock-asked` xóa `hiddenMeasures` khỏi phản hồi cảnh
 * ngay trong trình duyệt; khi đó cả 15 ca phải TRƯỢT.
 */

/** Câu cạnh ổ khoá khi khoá theo loại (TECH 5.5b): nói loại nào chưa đo được, loại nào vẫn đo được. */
const NO_ANGLE = 'Số đo góc đang khoá để em tự tính. Em vẫn đo được độ dài.';
const NO_LENGTH = 'Độ dài đang khoá để em tự tính. Em vẫn đo được góc.';
const P = '00000000-0000-7000-8000-0000003d';
const two = (n: number) => String(n).padStart(2, '0');
const answers = new Map(
  (
    JSON.parse(
      readFileSync(path.resolve(import.meta.dirname, '../../../server/src/main/resources/content/catalog-mvp.json'), 'utf8'),
    ) as { problems: Array<{ code: string; answer: string }> }
  ).problems.map((p) => [p.code, p.answer]),
);

type Pick = { point: string } | { line: [string, string] } | { plane: [string, string, string] } | { face: string };
interface Case {
  n: number;
  asked: [Pick, Pick];
  label: string;
  control?: { points: string[]; text: RegExp };
}

const pt = (point: string): Pick => ({ point });
const ln = (a: string, b: string): Pick => ({ line: [a, b] });
const face = (id: string): Pick => ({ face: id });
const pl = (a: string, b: string, c: string): Pick => ({ plane: [a, b, c] });

const CASES: Case[] = [
  { n: 3, asked: [pt('A'), face('SBC')], label: 'd(A, (SBC))', control: { points: ['S', 'A', 'B'], text: /= 90°$/ } },
  { n: 5, asked: [ln('A', 'B'), ln('S', 'D')], label: 'd(AB, SD)' },
  { n: 8, asked: [pt('B'), pl('S', 'A', 'C')], label: 'd(B, (SAC))' },
  { n: 9, asked: [ln('B', 'D'), ln('S', 'C')], label: 'd(BD, SC)' },
  { n: 11, asked: [pt('O'), face('SBC')], label: 'd(O, (SBC))' },
  { n: 13, asked: [ln('A', 'B'), ln('S', 'C')], label: 'd(AB, SC)' },
  { n: 16, asked: [pt('O'), face('SBC')], label: 'd(O, (SBC))', control: { points: ['A', 'B'], text: /= 6 cm$/ } },
  { n: 17, asked: [pt('A'), pl('A′', 'B', 'D')], label: 'd(A, (BDA′))', control: { points: ['A', 'B', 'C'], text: /= 90°$/ } },
  { n: 20, asked: [ln('B', 'B′'), ln('A', 'C′')], label: 'd(BB′, AC′)' },
  { n: 23, asked: [pt('A'), pl('B', 'D', 'D′')], label: 'd(A, (BDD′))' },
  { n: 27, asked: [pt('A'), pl('A′', 'B', 'D')], label: 'd(A, (BDA′))' },
  { n: 28, asked: [ln('A', 'A′'), ln('B', 'D')], label: 'd(AA′, BD)', control: { points: ['D', 'A', 'B'], text: /= 90°$/ } },
  { n: 32, asked: [pt('A'), pl('A′', 'B', 'C')], label: 'd(A, (BCA′))' },
  { n: 33, asked: [ln('A', 'A′'), ln('B', 'C')], label: 'd(AA′, BC)' },
  // đối chứng đo góc đáy trên: trên iPad (WebKit) thẻ dữ kiện ở góc trái dưới đè lên đỉnh B nên chạm B không ăn
  { n: 36, asked: [pt('A'), pl('A′', 'B', 'C')], label: 'd(A, (BCA′))', control: { points: ['A′', 'B′', 'C′'], text: /= 45°$/ } },
];

/** 'd(SD, AB)' và 'd(AB, SD)' là một đại lượng. */
const canon = (label: string) => label.slice(2, -1).split(', ').sort().join(' | ');
type XY = number[];
const segDist = (p: XY, a: XY, b: XY) => {
  const dx = b[0]! - a[0]!;
  const dy = b[1]! - a[1]!;
  const t = Math.max(0, Math.min(1, ((p[0]! - a[0]!) * dx + (p[1]! - a[1]!) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0]! - a[0]! - t * dx, p[1]! - a[1]! - t * dy);
};
const inside = (p: XY, poly: XY[]) => {
  let inP = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a[1]! > p[1]! !== b[1]! > p[1]! && p[0]! < ((b[0]! - a[0]!) * (p[1]! - a[1]!)) / (b[1]! - a[1]!) + a[0]!) inP = !inP;
  }
  return inP;
};
/** Chỗ chạm không trúng điểm (18 px) hay đường (11 px), nên bộ chọn mới xét tới mặt. */
const clear = (s: Snap, p: XY) =>
  s.points.every((q) => Math.hypot(q.screen[0]! - p[0]!, q.screen[1]! - p[1]!) > 20) &&
  s.edges.every((e) => segDist(p, e.screen[0]!, e.screen[1]!) > 13) &&
  s.traces.every((e) => segDist(p, e.screen[0]!, e.screen[1]!) > 13);

const edgeOf = (s: Snap, [a, b]: [string, string]) => s.edges.find((e) => e.ends.includes(a) && e.ends.includes(b));
const pendingCount = async (page: Page) => (await snap(page)).pending.length;

/** Màn dựng: bỏ vật đang chọn (vật vừa dựng được chọn sẵn) để bật công cụ từ đầu; màn cũ không có gì để bỏ. */
async function unpick(page: Page) {
  await page.keyboard.press('Escape');
  while (await page.getByTestId('viewer-picked-0').isVisible()) await page.getByTestId('viewer-picked-0').click();
}

/** Chọn đối tượng thứ k (0 hoặc 1) của phép đo; xong khi công cụ nhận (đang chờ 1, hoặc số đo đã thêm). */
async function pickOne(page: Page, what: Pick, k: 0 | 1, menu = false) {
  const before = (await snap(page)).measures.length;
  // màn dựng giữ vật đã chọn ở thanh công cụ, màn cũ giữ ở mô hình
  const waiting = async () => (await pendingCount(page)) === 1 || (await page.getByTestId('viewer-picked-0').isVisible());
  const accepted = async () => (k === 0 ? waiting() : (await snap(page)).measures.length === before + 1);
  if ('point' in what) await tapPoint(page, what.point);
  else if ('line' in what) {
    let spot: XY | undefined;
    for (let turn = 0; turn < 8 && !spot; turn++) {
      if (turn) await drag(page, 70, turn % 2 ? 25 : -15); // đường bị đường khác đè: xoay rồi tìm lại
      const s = await snap(page);
      const e = edgeOf(s, what.line)!;
      const [a, b] = e.screen as [XY, XY];
      spot = [0.3, 0.4, 0.6, 0.7, 0.2, 0.8, 0.45, 0.55]
        .map((t) => [a[0]! + (b[0]! - a[0]!) * t, a[1]! + (b[1]! - a[1]!) * t])
        .find(
          (q) =>
            s.edges.every((o) => o.id === e.id || segDist(q, o.screen[0]!, o.screen[1]!) > 13) &&
            s.points.every((o) => Math.hypot(o.screen[0]! - q[0]!, o.screen[1]! - q[1]!) > 20),
        );
    }
    expect(spot, `chỗ chạm riêng trên ${what.line.join('')}`).toBeTruthy();
    await page.mouse.click(spot![0]!, spot![1]!);
    if (menu) return; // công cụ "Điểm": mở bảng chọn, không có đối tượng đang chờ
  } else {
    // mặt (của khối, hoặc mặt phẳng vừa dựng): tìm một chỗ trong đa giác mà công cụ nhận đúng mặt đó; không có thì xoay hình rồi tìm lại
    for (let turn = 0; turn < 8; turn++) {
      const s = await snap(page);
      const f =
        'face' in what
          ? s.faces.find((x) => x.kind === 'face' && [...x.id].sort().join('') === [...what.face].sort().join(''))!
          : s.faces.find((x) => x.kind === 'plane')!;
      const xs = f.screen.map((q) => q[0]!);
      const ys = f.screen.map((q) => q[1]!);
      const v = s.viewport;
      const spots: XY[] = [];
      for (let y = Math.max(Math.min(...ys), v.top + 4); y < Math.min(Math.max(...ys), v.top + v.height - 4); y += 14) {
        for (let x = Math.max(Math.min(...xs), v.left + 4); x < Math.min(Math.max(...xs), v.left + v.width - 4); x += 14) {
          if (inside([x, y], f.screen) && clear(s, [x, y])) spots.push([x, y]);
        }
      }
      for (const [x, y] of spots.slice(0, 12)) {
        await page.mouse.click(x!, y!);
        if ((await snap(page)).measures.length === before + 1) {
          if (!('face' in what) || (await snap(page)).measures.at(-1)!.label.includes(what.face)) return; // nhãn đúng kiểm ở ngoài
          throw new Error(`chạm trúng mặt khác ${what.face}`);
        }
      }
      await drag(page, 70, turn % 2 ? 25 : -15);
    }
  }
  await expect.poll(accepted, { message: `công cụ chưa nhận ${JSON.stringify(what)}` }).toBe(true);
}

async function signIn(page: Page, request: APIRequestContext, p = P) {
  const r = await request.post(`${API}/dev/token`, {
    data: { orgId: `${p}0001`, userId: `${p}0003`, role: 'STUDENT' },
  });
  expect(r.status()).toBe(200);
  const { token } = (await r.json()) as { token: string };
  await page.addInitScript(
    ([t, m]) => {
      sessionStorage.setItem('geo.token', t);
      sessionStorage.setItem('geo.e1.me', m);
    },
    [token, JSON.stringify({ role: 'STUDENT', userId: `${p}0003`, displayName: 'An' })] as const,
  );
}

/** Nạp 15 bài khóa vào geo_e2e của lượt này (cổng theo scripts/env.sh như make e2e); đã nạp thì tệp SQL tự bỏ qua. */
test.beforeAll(() => {
  for (const sql of ['data/h3d_lock.sql', 'data/h3d_qc50.sql', 'data/h3d_curved.sql'])
    execFileSync(
      'bash',
      ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, sql)],
      { cwd: path.resolve(import.meta.dirname, '../../..'), stdio: 'pipe' },
    );
});

for (const [flag, screen] of [['0', 'cờ tắt'], ['1', 'màn dựng']] as const) for (const c of CASES) {
  const code = `HKN-${two(c.n)}`;
  test(`${code}: ${c.label} không hiện đáp số khi khóa (${screen})`, async ({ page, request }) => {
    await page.addInitScript((v) => localStorage.setItem('geo.h3d', v), flag);
    const on = flag === '1';
    if (process.env.H3D_STRIP_HIDDEN === '1') {
      await page.route('**/scene', async (route) => {
        const res = await route.fetch();
        const body = (await res.json()) as { hiddenMeasures: string[] };
        body.hiddenMeasures = [];
        await route.fulfill({ response: res, json: body });
      });
    }
    await signIn(page, request);
    await gotoWorkspace(page, `${P}03${two(c.n)}`);
    expect((await snap(page)).lock).toBe('locked');

    // đường, mặt phẳng phụ mà phép đo cần nhưng khối chưa có
    for (const what of c.asked) {
      if ('line' in what && !edgeOf(await snap(page), what.line)) {
        await unpick(page);
        await tool(page, on ? 'segment' : 'line');
        for (const n of what.line) await tapPoint(page, n);
        await expect.poll(async () => Boolean(edgeOf(await snap(page), what.line))).toBe(true);
      } else if ('plane' in what) {
        await unpick(page);
        await tool(page, 'plane');
        for (const n of what.plane) await tapPoint(page, n);
        await expect.poll(async () => (await snap(page)).planes.length).toBe(1);
      }
    }

    await unpick(page);
    await tool(page, 'length');
    await pickOne(page, c.asked[0], 0);
    await pickOne(page, c.asked[1], 1);
    const m = (await snap(page)).measures.at(-1)!;
    expect(canon(m.label)).toBe(canon(c.label)); // đo đúng đại lượng đề hỏi (thứ tự hai vế theo thứ tự chạm)
    const answer = answers.get(code)!;
    expect(answer).toBeTruthy();
    const chip = page.getByTestId(tid('viewer', 'measure', m.id));
    await expect(chip).toBeVisible();
    await expect(chip, 'nhãn số đo không có số').not.toContainText(/[=\d]/);
    expect(m.hidden).toBe(true);
    expect(JSON.stringify((await snap(page)).measures)).not.toContain(answer);
    expect(JSON.stringify(await snap(page)), '__geoScene không chứa đáp số').not.toContain(answer);
    expect(await page.locator('body').innerHTML(), 'trang không chứa đáp số').not.toContain(answer);
    await expect(toast(page)).toHaveText(MSG['24']);

    if (c.control) {
      const n = (await snap(page)).measures.length;
      await unpick(page);
      if (on) await tool(page, c.control.points.length === 3 ? 'angle' : 'length');
      else if (c.control.points.length === 3) await tool(page, 'angle');
      for (const p of c.control.points) await tapPoint(page, p);
      await expect.poll(async () => (await snap(page)).measures.length).toBe(n + 1);
      const k = (await snap(page)).measures.at(-1)!;
      expect(k.hidden).toBe(false);
      await expect(page.getByTestId(tid('viewer', 'measure', k.id)), 'đối chứng: đại lượng không hỏi vẫn ra số').toHaveText(c.control.text);
    }
  });
}

/** K-GEOH3D16: điểm tự do sát đỉnh B biến SMA thành SBA = SDA = 45° (đề HKG-01 hỏi góc SD với đáy). */
test('HKG-01: đặt điểm tự do sát B rồi đo góc SMA thì khóa', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '0')); // K-GEOH3D75: ca của màn cũ (đường tắt)
  await openWorkspace(page, request);
  expect((await snap(page)).lock).toBe('locked');
  await tool(page, 'point');
  await tapEdge(page, 'AB', 0.9); // AB đọc từ A; 0,9 còn cách nút B đủ xa để chạm trúng cạnh
  await page.getByTestId('viewer-point-free').click();
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);
  await tool(page, 'angle');
  for (const n of ['S', 'M', 'A']) await tapPoint(page, n);
  await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
  const m = (await snap(page)).measures[0]!;
  expect(m.label).toBe('góc SMA');
  expect(m.hidden).toBe(true);
  await expect(page.getByTestId(tid('viewer', 'measure', m.id))).not.toContainText(/\d/);
  expect(JSON.stringify((await snap(page)).measures)).not.toContain('°');
  await expect(toast(page)).toHaveText(NO_ANGLE);
});

/** K-GEOH3D19: trung điểm SB là chân đường vuông góc hạ từ A, nên kéo M tới đó thì MA = d(A, (SBC)), đáp số của HKN-03. */
test('HKN-03: điểm tự do trên SB rồi đo MA thì khóa, dù M đang ở đâu', async ({ page, request }) => {
  await signIn(page, request);
  await gotoWorkspace(page, `${P}0303`);
  expect((await snap(page)).lock).toBe('locked');
  await tool(page, 'point');
  await pickOne(page, { line: ['S', 'B'] }, 0, true);
  await page.getByTestId('viewer-point-free').click();
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);
  await tool(page, 'length');
  await tapPoint(page, 'M');
  await tapPoint(page, 'A');
  await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
  const m = (await snap(page)).measures[0]!;
  expect(m.hidden).toBe(true);
  await expect(page.getByTestId(tid('viewer', 'measure', m.id))).not.toContainText(/[=\d√]/);
  await expect(toast(page)).toHaveText(NO_LENGTH);
});

/**
 * K-GEOH3D36 L5 (đã sửa ở b5d4a231): trên hình đã đổi mọi số đo cùng loại đều khoá, nên ổ khoá không mách con số.
 * Trước khi sửa: thanh "Cạnh đáy" ở ×0,4 (HKN-16) và ×0,8 (HKN-28) làm số đo đang hiện đổi thành ổ khoá.
 */
for (const [n, at] of [[16, '0.4'], [28, '0.8']] as const) {
  test(`HKN-${n}: kéo thanh trượt, vạch trúng và vạch trật khoá như nhau`, async ({ page, request }) => {
    await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
    await signIn(page, request);
    await gotoWorkspace(page, `${P}03${n}`);
    await page.getByTestId(tid('viewer', 'bar', 'explore')).click();
    const seen: string[] = [];
    for (const ratio of [at, '1.35']) {
      const slider = page.getByTestId('viewer-param-a');
      if (!(await slider.isVisible())) await page.getByTestId(tid('viewer', 'bar', 'params')).click();
      await slider.fill(ratio);
      await page.getByTestId(tid('viewer', 'bar', 'params')).click(); // đóng bảng để chạm hình
      await expect(page.getByTestId(tid('viewer', 'given'))).toHaveCount(0);
      const before = (await snap(page)).measures.length;
      await tool(page, 'length');
      await settled(page);
      await tapPoint(page, 'A');
      await tapPoint(page, 'B');
      await expect.poll(async () => (await snap(page)).measures.length).toBeGreaterThanOrEqual(Math.max(1, before));
      const m = (await snap(page)).measures.at(-1)!;
      expect(m.hidden).toBe(true);
      seen.push((await page.getByTestId(tid('viewer', 'measure', m.id)).textContent())!);
    }
    expect(seen[0]).toBe(seen[1]);
  });
}

/** K-GEOH3D50: bấm nút dựng như học sinh. `lines`: tên đoạn chạm thêm sau các điểm; có câu hỏi phụ thì lấy lựa chọn đầu. */
async function act(page: Page, points: string[], id: string, lines: string[] = []) {
  const size = async () => {
    const s = await snap(page);
    return s.points.length + s.edges.length;
  };
  const before = await size();
  const button = page.getByTestId(`viewer-tool-${id}`);
  // chỗ chạm trên đoạn có thể trúng một điểm hoặc đường khác đè lên: thử vài chỗ, kẹt nữa thì xoay hình
  for (const [turn, at] of [0.3, 0.7, 0.15, 0.85, 0.3, 0.7].entries()) {
    if (turn === 4) await drag(page, 70, 25);
    await page.keyboard.press('Escape');
    for (const p of points) await tapPoint(page, p);
    for (const l of lines) await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes(l[0]!) && e.ends.includes(l[1]!))!.id, at);
    if (await button.isVisible()) break;
  }
  await page.getByTestId(`viewer-tool-${id}`).click({ timeout: 5_000 });
  const choice = page.getByTestId('viewer-tool-choice-0');
  if (await choice.isVisible()) await choice.click();
  await expect.poll(size, { message: `${id} ${points.join('')} ${lines.join(' ')}` }).toBeGreaterThan(before);
  return (await snap(page)).points.at(-1)!.name;
}

/** Đo trên các điểm (2: độ dài, 3: góc), trả số đo vừa thêm và chữ trên nhãn. */
async function measured(page: Page, names: string[]) {
  const before = (await snap(page)).measures.length;
  // bỏ mọi vật đang chọn (mặt cắt vừa tạo vẫn đang được chọn), bật công cụ đo rồi chạm
  await page.keyboard.press('Escape');
  while (await page.getByTestId('viewer-picked-0').isVisible()) await page.getByTestId('viewer-picked-0').click();
  await tool(page, names.length === 2 ? 'length' : 'angle');
  for (const p of names) await tapPoint(page, p);
  await expect.poll(async () => (await snap(page)).measures.length, { message: `đo ${names.join('')}` }).toBe(before + 1);
  const m = (await snap(page)).measures.at(-1)!;
  return { hidden: m.hidden, text: (await page.getByTestId(tid('viewer', 'measure', m.id)).textContent())! };
}

/** `id` bắt đầu `3f` / `3e`: bài của h3d_qc50.sql / h3d_curved.sql; còn lại là số đề HKN trong h3d_lock.sql. */
async function openLocked(page: Page, request: APIRequestContext, id: string) {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  if (id === 'bg1') {
    await openWorkspace(page, request);
    expect((await snap(page)).lock).toBe('locked');
    return;
  }
  const own = /^3[ef]/.test(id) ? `00000000-0000-7000-8000-0000${'00'}${id.slice(0, 2)}` : undefined;
  await signIn(page, request, own ?? P);
  await gotoWorkspace(page, own ? `${own}03${id.slice(2)}` : `${P}03${id}`);
  expect((await snap(page)).lock).toBe('locked');
}

/**
 * K-GEOH3D50: chuỗi trung điểm, trọng tâm, đối xứng, hình chiếu, trung điểm trên hình của đề. Số đo cùng loại đề hỏi
 * trên vật dựng cũng khoá. Một đề hỏi góc, một đề hỏi độ dài là đủ (luật không còn phụ thuộc cách dựng).
 */
for (const [id, code, kind] of [
  ['bg1', 'HKG-01', 'angle'],
  ['03', 'HKN-03', 'length'],
] as const) {
  test(`${code}: chuỗi dựng nhiều bước không cho biết số đang đoán`, async ({ page, request }) => {
    test.setTimeout(90_000);
    await openLocked(page, request, id);
    const m = await act(page, ['A', 'B'], 'mid');
    await act(page, ['D', m], 'segment');
    const k = await act(page, ['C', 'D', m], 'tricenter');
    const n = await act(page, [k, m], 'mirror');
    // hình chiếu chỉ bấm được ổn định trên HKN-03 (đề khác: điểm đè lên cạnh); phép chiếu ở mức mô hình đã vét
    const h = code === 'HKN-03' ? await act(page, [n], 'foot', ['AB']) : n;
    const g = await act(page, [h, 'S'], 'mid');
    for (const names of kind === 'angle' ? [[g, 'A', 'D'], [k, 'S', 'A'], [n, 'A', 'D']] : [[g, 'A'], [n, 'C'], [g, 'S']]) {
      const got = await measured(page, names);
      expect([got.hidden, /\d/.test(got.text)], `${names.join('')} ${got.text}`).toEqual([true, false]);
    }
    expect(await page.locator('body').innerHTML(), 'trang không chứa đáp số').not.toContain(answers.get(code) ?? '45°');
  });
}

/**
 * K-GEOH3D50 L8 (đã sửa ở 9d1f0189): trước đây số đo trùng giá trị đáp số thì khoá, số khác thì hiện. Nay cả hai khoá
 * với cùng một câu "loại nào chưa đo được". HKG-01 hỏi góc SD với đáy (45°): BAC (45°) và ABC (90°). HKN-14 hỏi
 * SO = a√2/2: AO và đường chéo AC.
 */
for (const [id, code, hit, miss, text] of [
  ['bg1', 'HKG-01', ['B', 'A', 'C'], ['A', 'B', 'C'], NO_ANGLE],
  ['3f14', 'HKN-14', ['A', 'O'], ['A', 'C'], NO_LENGTH],
] as const) {
  test(`${code}: ổ khoá trên đại lượng khác không mách đáp số`, async ({ page, request }) => {
    await openLocked(page, request, id);
    for (const names of [miss, hit]) {
      const got = await measured(page, [...names]);
      expect([got.hidden, /\d/.test(got.text)], `${names.join('')} ${got.text}`).toEqual([true, false]);
      await expect(toast(page)).toHaveText(text);
    }
  });
}

/** K-GEOH3D50: mặt cắt. Dời, nghiêng, tên thiết diện, đo đỉnh thiết diện, thuộc tính `aria-*`: không chỗ nào mang đáp số. */
for (const [id, code] of [['3f14', 'HKN-14'], ['16', 'HKN-16']] as const) {
  test(`${code}: mặt cắt dời, nghiêng, đo đỉnh thiết diện không lộ đáp số`, async ({ page, request }) => {
    await openLocked(page, request, id);
    const had = (await snap(page)).points.map((p) => p.name);
    await page.keyboard.press('Escape');
    await page.getByTestId('viewer-tool-cut').click({ timeout: 8_000 });
    const bar = page.getByTestId('viewer-cut');
    await expect(bar).toBeVisible();
    for (const [at, tilt] of [['50', '0'], ['30', '15'], ['70', '-20']]) {
      await page.getByTestId('viewer-cut-position').fill(at!);
      await page.getByTestId('viewer-cut-tilt-u').fill(tilt!);
      const corners = (await snap(page)).points.map((p) => p.name).filter((x) => !had.includes(x));
      expect(corners.length, 'có đỉnh thiết diện mới').toBeGreaterThan(1);
      const attrs = await bar.evaluate((el) => [...el.querySelectorAll('*')].flatMap((x) => [...x.attributes].map((a) => a.value)).join(' '));
      expect(`${await bar.textContent()} ${attrs}`, 'thanh mặt cắt').not.toContain(answers.get(code)!);
      console.log(`${code} ${at}% ${tilt}°: ${await bar.textContent()}`);
    }
    const corners = (await snap(page)).points.map((p) => p.name).filter((x) => !had.includes(x));
    const got = await measured(page, [corners.at(-1)!, 'C']);
    expect(got.hidden, `${corners.at(-1)}C ${got.text}`).toBe(true);
    expect(await page.locator('body').innerHTML()).not.toContain(answers.get(code)!);
  });
}

/** K-GEOH3D50: mặt cong. Điểm trên mặt, đường sinh, tiếp tuyến, mặt tiếp xúc, đo góc và đường sinh trên đề nón. */
for (const [id, code] of [['3f47', 'HKN-47'], ['3f48', 'HKN-48']] as const) {
  test(`${code}: điểm trượt và phép mặt cong không cho biết số đang đoán`, async ({ page, request }) => {
    await openLocked(page, request, id);
    await page.keyboard.press('Escape');
    const size = async () => (await snap(page)).points.length;
    const n = await size();
    await tool(page, 'on-surface');
    await expect.poll(size).toBe(n + 1);
    const p = (await snap(page)).points.at(-1)!.name;
    for (const names of [['S', p, 'O'], ['O', 'S', p], [p, 'O', 'S']]) {
      const got = await measured(page, names);
      expect([got.hidden, /\d/.test(got.text)], `${names.join('')} ${got.text}`).toEqual([true, false]);
    }
    const slant = await measured(page, ['S', p]);
    expect(slant.hidden, 'độ dài không cùng loại với góc đề hỏi').toBe(false);
  });
}

/**
 * K-GEOH3D53 L9 (nhẹ, không lộ đáp số): HKN-61 hỏi Sxq, máy chủ giấu đường sinh SM. Trung điểm I của SM rồi đo SI thì
 * ra 2,5 cm, nhân đôi là đường sinh. Đóng ở K-GEOH3D55.
 */
test('HKN-61: nửa đường sinh không cho biết đường sinh đang giấu', async ({ page, request }) => {
  await openLocked(page, request, '3e61');
  expect((await measured(page, ['S', 'M'])).hidden).toBe(true);
  await page.keyboard.press('Escape');
  await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes('S') && e.ends.includes('M'))!.id, 0.4);
  const had = (await snap(page)).points.map((p) => p.name);
  await page.getByTestId('viewer-tool-mid').click();
  await expect.poll(async () => (await snap(page)).points.length).toBe(had.length + 1);
  const half = await measured(page, ['S', (await snap(page)).points.find((p) => !had.includes(p.name))!.name]);
  expect(half.hidden, half.text).toBe(true);
});

/**
 * K-GEOH3D53 L10: chạm vào góc đề HKN-50 hỏi. "Hình chiếu" của A lên SC trùng S nên màn báo "đó là S" và vẽ dấu góc vuông:
 * hai lần chạm, một nút là ra đáp số. Đóng ở K-GEOH3D55.
 */
test('HKN-50: hình chiếu A lên SC không lộ góc đề hỏi', async ({ page, request }) => {
  await openLocked(page, request, '3f50');
  await tapPoint(page, 'A');
  await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes('S') && e.ends.includes('C'))!.id, 0.4);
  await page.getByTestId('viewer-tool-foot').click();
  await expect(toast(page)).toBeVisible();
  await expect(toast(page)).not.toContainText('đó là S');
  await expect(page.locator('[data-testid^="viewer-right-"]')).toHaveCount(0);
});

/**
 * K-GEOH3D57 L11: cùng lỗ L10 đi qua mặt phẳng. A đối xứng qua B được A′; mặt (SCA′) chứa SC và vuông góc với SA.
 * "Hình chiếu" A lên mặt đó trùng S: màn báo "đó là S" và vẽ dấu vuông, tức lộ góc đề hỏi. Chân xuống MẶT PHẲNG đang để mở
 * (TECH 5.5b, ngoại lệ góc đường–mặt) nên góc đề hỏi lọt theo.
 */
test('HKN-50: hình chiếu A lên mặt phẳng chứa SC không lộ góc đề hỏi', async ({ page, request }) => {
  test.setTimeout(90_000);
  await openLocked(page, request, '3f50');
  const mirrored = await act(page, ['A', 'B'], 'mirror');
  await page.keyboard.press('Escape');
  await tool(page, 'plane');
  await settled(page);
  for (const p of ['S', 'C', mirrored]) await tapPoint(page, p);
  await expect.poll(async () => (await snap(page)).faces.filter((f) => f.kind === 'plane').length).toBe(1);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await tapPoint(page, 'A');
  const foot = page.getByTestId('viewer-tool-foot');
  const s = await snap(page);
  const f = s.faces.find((x) => x.kind === 'plane')!;
  const [xs, ys] = [f.screen.map((q) => q[0]!), f.screen.map((q) => q[1]!)];
  const spots: XY[] = [];
  for (let y = Math.min(...ys); y < Math.max(...ys); y += 14)
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 14)
      if (inside([x, y], f.screen) && clear(s, [x, y]) && x > s.viewport.left && y > s.viewport.top) spots.push([x, y]);
  for (const [x, y] of spots.filter((_, i) => i % 3 === 0)) {
    await page.mouse.click(x!, y!);
    if (await foot.isVisible()) break;
  }
  await foot.click({ timeout: 5_000 });
  await expect(toast(page)).toBeVisible();
  await expect(toast(page)).not.toContainText('đó là S');
});

/**
 * K-GEOH3D57 L12: chóp đều nên cặp đối xứng BSD cho cùng góc đề hỏi, mà luật chỉ khoá phép vuông góc trên cặp
 * SA, SC. "Hình chiếu" B lên SD trùng S: màn báo "đó là S", tức lộ góc đề hỏi.
 */
test('HKN-50: hình chiếu B lên SD (cặp đối xứng) không lộ góc đề hỏi', async ({ page, request }) => {
  await openLocked(page, request, '3f50');
  await tapPoint(page, 'B');
  await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes('S') && e.ends.includes('D'))!.id, 0.4);
  await page.getByTestId('viewer-tool-foot').click();
  await expect(toast(page)).toBeVisible();
  await expect(toast(page)).not.toContainText('đó là S');
});

/** K-GEOH3D75: cùng ca L12 ở màn mặc định (chọn vật trước rồi "Đo dài"). */
test('HKN-50: chọn B và SD rồi "Đo dài" không lộ góc đề hỏi', async ({ page, request }) => {
  await openLocked(page, request, '3f50');
  await tapPoint(page, 'B');
  await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes('S') && e.ends.includes('D'))!.id, 0.4);
  await page.getByTestId('viewer-tool-length').click();
  await expect(toast(page)).toContainText('đang khoá');
  expect((await snap(page)).measures).toHaveLength(0);
  await expect(page.locator('[data-testid^="viewer-right-"]')).toHaveCount(0);
});

/** K-GEOH3D57 L12, màn cờ TẮT (đường lui): công cụ "Đo dài" từ B xuống SD vẽ chân trùng S và ghi 6 cm = SB. */
test('HKN-50 cờ tắt: đo từ B tới SD không lộ góc đề hỏi', async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '0'));
  await signIn(page, request, '00000000-0000-7000-8000-0000003f');
  await gotoWorkspace(page, '00000000-0000-7000-8000-0000003f0350');
  await tool(page, 'length');
  await tapPoint(page, 'B');
  await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes('S') && e.ends.includes('D'))!.id, 0.4);
  // đo điểm–đường vẽ chân vuông góc: từ chối cả phép đo, không thêm số, không dấu vuông
  await expect(toast(page)).toContainText('đang khoá');
  expect((await snap(page)).measures).toHaveLength(0);
  await expect(page.locator('[data-testid^="viewer-right-"]')).toHaveCount(0);
});

/**
 * K-GEOH3D67 L13 (đóng ở K-GEOH3D69): tiếp diện cũng là phép vuông góc, đề góc đường–đường phải khoá.
 * Mặt cầu tâm A qua S, "Mặt tiếp xúc" tại S, rồi "Giao điểm" của AC với mặt đó: màn báo "đó là C", tức lộ góc đề hỏi.
 */
test('HKN-50: tiếp diện tại S không lộ góc đề hỏi', async ({ page, request }) => {
  await openLocked(page, request, '3f50');
  const clear = async () => {
    await page.keyboard.press('Escape');
    while (await page.getByTestId('viewer-picked-0').isVisible()) await page.getByTestId('viewer-picked-0').click();
    await settled(page);
  };
  /** Chọn vật trong bảng "Hình" (mục cuối khớp chữ), rồi đóng bảng. */
  const pickObject = async (re: RegExp) => {
    await clear();
    await page.getByTestId('viewer-bar-params').click();
    const tab = page.getByTestId('viewer-tab-objects');
    if (await tab.isVisible()) await tab.click();
    await page.getByTestId('viewer-objects').locator('li').filter({ hasText: re }).last().locator('button.h3d-object').click();
    const close = page.getByTestId('viewer-sheet-close');
    if (await close.isVisible()) await close.click();
    await settled(page);
  };
  await clear();
  await tapPoint(page, 'A');
  await tapPoint(page, 'S');
  await page.getByTestId('viewer-tool-ball').click();
  await page.getByTestId('viewer-tool-choice-0').click(); // tâm A, qua S
  await pickObject(/mặt cầu tâm A/);
  await tapPoint(page, 'S');
  await page.getByTestId('viewer-tool-tangent-plane').click();
  // từ chối ngay: không có mặt nào để giao với AC, nên không còn câu "đó là C"
  await expect(toast(page)).toContainText('đang khoá');
  expect((await snap(page)).planes).toHaveLength(0);
});

/**
 * K-GEOH3D70 L14: nút "Hình chiếu lên mặt" hạ hai chân (bị khoá) rồi vẫn tự tính chân và nối hai điểm sẵn có, không báo gì.
 * Năm thao tác (trung điểm AD, đối xứng B, mặt SAB′, đoạn CB′, bấm nút): màn vẽ đoạn SB′, lộ góc đề hỏi. Đóng ở K-GEOH3D72.
 */
test('HKN-50: hình chiếu đoạn lên mặt không vẽ gì khi phép vuông góc đang khoá', async ({ page, request }) => {
  await openLocked(page, request, '3f50');
  const clear = async () => {
    await page.keyboard.press('Escape');
    while (await page.getByTestId('viewer-picked-0').isVisible()) await page.getByTestId('viewer-picked-0').click();
    await settled(page);
  };
  const names = async () => (await snap(page)).points.map((p) => p.name);
  const joined = async (a: string, b: string) => (await snap(page)).edges.some((e) => e.ends.includes(a) && e.ends.includes(b));

  await clear();
  const snapshot = (await snap(page)).points;
  await act(page, ['A', 'D'], 'mid'); // trung điểm AD
  const mid = (await snap(page)).points.find((p) => p.name === 'M')!;
  const [a, d] = ['A', 'D'].map((n) => snapshot.find((p) => p.name === n)!.pos);
  expect(mid.pos, 'M là trung điểm AD').toEqual(a!.map((v, i) => (v + d![i]!) / 2));
  await clear();
  await act(page, ['B', 'M'], 'mirror'); // B qua M
  const x = (await names()).at(-1)!;
  await clear();
  await tool(page, 'plane');
  for (const p of ['S', 'A', x]) await tapPoint(page, p);
  await expect.poll(async () => (await snap(page)).planes.length).toBe(1);
  await clear();
  await tool(page, 'segment');
  for (const p of ['C', x]) await tapPoint(page, p);
  await expect.poll(() => joined('C', x)).toBe(true);
  expect(await joined('S', x), 'trước khi bấm chưa có đoạn S' + x).toBe(false);
  await clear();
  await page.getByTestId('viewer-bar-params').click();
  const tab = page.getByTestId('viewer-tab-objects');
  if (await tab.isVisible()) await tab.click();
  await page.getByTestId('viewer-objects').locator('li').filter({ hasText: /mặt/i }).last().locator('button.h3d-object').click();
  const close = page.getByTestId('viewer-sheet-close');
  if (await close.isVisible()) await close.click();
  await settled(page);
  // đoạn CB′ bị cạnh khác đè một phần: chạm đúng chỗ chỉ có nó
  const s = await snap(page);
  const cx = s.edges.find((e) => e.ends.includes('C') && e.ends.includes(x))!;
  const [from, to] = cx.screen as [XY, XY];
  const spot = [0.5, 0.6, 0.7, 0.8, 0.3, 0.2, 0.4]
    .map((t) => [from[0]! + (to[0]! - from[0]!) * t, from[1]! + (to[1]! - from[1]!) * t])
    .find((q) => s.edges.every((o) => o.id === cx.id || segDist(q, o.screen[0]!, o.screen[1]!) > 13) && s.points.every((o) => Math.hypot(o.screen[0]! - q[0]!, o.screen[1]! - q[1]!) > 20));
  expect(spot, 'chỗ chạm riêng trên đoạn').toBeTruthy();
  await page.mouse.click(spot![0]!, spot![1]!);
  await expect(page.locator('[data-testid^="viewer-picked-"]').filter({ hasText: x }), 'đang chọn mặt (SAB′) và đoạn CB′').toHaveCount(2);
  await page.getByTestId('viewer-tool-shadow').click({ timeout: 5_000 });
  await settled(page);
  await page.screenshot({ path: test.info().outputPath('l14-sau-khi-bam.png') });
  expect(await joined('S', x), 'đoạn hình chiếu S' + x + ' không được vẽ').toBe(false);
  await expect(toast(page)).toContainText('đang khoá');
});

/** K-GEOH3D69: kéo đỉnh S lên cao, thả tay: mọi đỉnh còn trong khung (trước đây C ra ngoài, chạm không được). */
test('HKN-50 1280×720: Khám phá kéo đỉnh S lên, thả tay thì hình vẫn trọn trong khung', async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openLocked(page, request, '3f50');
  await page.getByTestId('viewer-bar-explore').click();
  await settled(page);
  // chọn A, S như lúc thử: thanh công cụ cao lên, khung thấp đi
  await tapPoint(page, 'A');
  await tapPoint(page, 'S');
  await settled(page);
  const before = await snap(page);
  const at = (v: typeof before, name: string) => v.points.find((p) => p.name === name)!.screen as [number, number];
  const [sx, sy] = at(before, 'S');
  const { left, top, width, height } = before.viewport;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  // kéo quá mép trên khung, như tay học sinh quẹt lên
  for (let i = 1; i <= 10; i++) await page.mouse.move(sx, sy + ((8 - sy) * i) / 10);
  await page.mouse.up();
  await settled(page);
  const after = await snap(page);
  // hình thật sự đã bị kéo: đường cao đổi so với đáy
  const height3 = (v: typeof before) => v.points.find((p) => p.name === 'S')!.pos[2]!;
  expect(height3(after)).toBeGreaterThan(height3(before));
  for (const p of after.points) {
    const [x, y] = p.screen as [number, number];
    expect(x, p.name).toBeGreaterThanOrEqual(left);
    expect(x, p.name).toBeLessThanOrEqual(left + width);
    expect(y, p.name).toBeGreaterThanOrEqual(top);
    expect(y, p.name).toBeLessThanOrEqual(top + height);
  }
});

/** K-GEOH3D72 N6, N7: khổ thấp còn thanh địa chỉ. Câu báo dài đọc trọn; thẻ số đo không đè đỉnh khi mở lời giải. */
for (const [w, h] of [[390, 664], [360, 640]] as const) {
  test(`N6 ${w}×${h}: câu báo khoá và câu báo dài đọc trọn`, async ({ page, request }) => {
    await page.setViewportSize({ width: w, height: h });
    await openLocked(page, request, '3f50');
    await tapPoint(page, 'A');
    await tapEdge(page, (await snap(page)).edges.find((e) => e.ends.includes('S') && e.ends.includes('C'))!.id, 0.4);
    await page.getByTestId('viewer-tool-foot').click();
    await expect(toast(page)).toContainText('đang khoá');
    const whole = () => toast(page).evaluate((e) => {
      const r = e.getBoundingClientRect();
      return { cut: e.scrollHeight - e.clientHeight, top: r.top >= 0, bottom: r.bottom <= window.innerHeight };
    });
    await page.screenshot({ path: test.info().outputPath('n6.png') });
    expect(await whole()).toMatchObject({ cut: expect.any(Number), top: true, bottom: true });
    expect((await whole()).cut, 'chữ bị cắt').toBeLessThanOrEqual(1);
    // câu dài gấp rưỡi câu khoá
    await toast(page).evaluate((e) => (e.lastChild!.textContent = `${e.textContent} Em thử chọn hai điểm khác rồi đo lại độ dài giữa chúng nhé.`));
    expect((await whole()).cut, 'câu dài bị cắt').toBeLessThanOrEqual(1);
    expect((await whole()).bottom, 'câu dài lọt khỏi màn').toBe(true);
  });

  test(`N7 ${w}×${h}, cờ tắt: mở lời giải, thẻ số đo không đè đỉnh`, async ({ page, request }) => {
    await page.setViewportSize({ width: w, height: h });
    await openLocked(page, request, '3f50');
    await page.evaluate(() => localStorage.setItem('geo.h3d', '0'));
    await page.addInitScript(() => localStorage.setItem('geo.h3d', '0'));
    await page.reload();
    await waitScene(page);
    await settled(page);
    await page.getByTestId('e3-tab-solution').click();
    await expect(page.getByTestId('e3-tabpanel-solution')).toBeVisible();
    await settled(page);
    await page.screenshot({ path: test.info().outputPath('n7.png') });
    const chips = await page.locator('.gv-chips .gv-chip').evaluateAll((list) => list.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    expect(chips.length, 'có thẻ số đo').toBeGreaterThan(0);
    const stage = (await page.locator('.gv-stage').boundingBox())!;
    const panel = (await page.locator('.e3-panel').boundingBox())!;
    for (const p of (await snap(page)).points) {
      const [x, y] = p.screen;
      expect(y, `đỉnh ${p.name} trong khung`).toBeLessThanOrEqual(stage.y + stage.height);
      for (const c of chips) expect(x > c.x - 8 && x < c.x + c.width + 8 && y > c.y - 8 && y < c.y + c.height + 8, `thẻ đè đỉnh ${p.name}`).toBe(false);
    }
    for (const c of chips) expect(c.y + c.height, 'thẻ không lọt dưới bảng').toBeLessThanOrEqual(panel.y + 1);
  });
}
