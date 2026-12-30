import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, MSG, drag, gotoWorkspace, openWorkspace, snap, tapEdge, tapPoint, tid, toast, tool, type Snap } from './e3.ts';

/**
 * H1-01 (K-GEOH3D11, TECH-HINH-3D 1.1 lỗi 1): 15 đề có đại lượng hỏi nhưng không ghi tay `hidden` từng để "Đo dài"
 * hiện đáp số khi lời giải còn khóa. Mỗi ca: học sinh mở bài khóa (dữ liệu data/h3d_lock.sql, nạp ở beforeAll), đo đúng đại lượng đề hỏi, không được
 * có số ở nhãn, trong trang hay trong `window.__geoScene`. Ca "đối chứng" đo một đại lượng khác trên cùng hình và phải
 * ra số đúng (để ca ẩn không đạt giả vì công cụ đo hỏng).
 *
 * Đề hỏi khoảng cách điểm–mặt phẳng CHÉO (08, 17, 23, 27, 32, 36): dựng mặt phẳng rồi đo THẲNG điểm tới mặt phẳng
 * (K-GEOH3D22; trước đây bộ chọn không chạm được mặt phẳng tự dựng nên phải đo đại lượng tương đương).
 *
 * Tự kiểm ca bắt được lỗi: `H3D_STRIP_HIDDEN=1 npx playwright test lock-asked` xóa `hiddenMeasures` khỏi phản hồi cảnh
 * ngay trong trình duyệt; khi đó cả 15 ca phải TRƯỢT.
 */

/** Câu báo khi khoá theo loại (điểm tự đặt, hình đã đổi; TECH 5.5b): không nói số này có phải đại lượng đề hỏi. */
const LOCKED_KIND = 'Lời giải còn khoá nên số này chưa hiện.';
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
  control?: { points: [string, string]; text: RegExp };
}

const pt = (point: string): Pick => ({ point });
const ln = (a: string, b: string): Pick => ({ line: [a, b] });
const face = (id: string): Pick => ({ face: id });
const pl = (a: string, b: string, c: string): Pick => ({ plane: [a, b, c] });

const CASES: Case[] = [
  { n: 3, asked: [pt('A'), face('SBC')], label: 'd(A, (SBC))', control: { points: ['S', 'B'], text: /= a√2$/ } },
  { n: 5, asked: [ln('A', 'B'), ln('S', 'D')], label: 'd(AB, SD)' },
  { n: 8, asked: [pt('B'), pl('S', 'A', 'C')], label: 'd(B, (SAC))' },
  { n: 9, asked: [ln('B', 'D'), ln('S', 'C')], label: 'd(BD, SC)' },
  { n: 11, asked: [pt('O'), face('SBC')], label: 'd(O, (SBC))' },
  { n: 13, asked: [ln('A', 'B'), ln('S', 'C')], label: 'd(AB, SC)' },
  { n: 16, asked: [pt('O'), face('SBC')], label: 'd(O, (SBC))', control: { points: ['A', 'B'], text: /= 6 cm$/ } },
  { n: 17, asked: [pt('A'), pl('A′', 'B', 'D')], label: 'd(A, (BDA′))', control: { points: ['A', 'C'], text: /= a√2$/ } },
  { n: 20, asked: [ln('B', 'B′'), ln('A', 'C′')], label: 'd(BB′, AC′)' },
  { n: 23, asked: [pt('A'), pl('B', 'D', 'D′')], label: 'd(A, (BDD′))' },
  { n: 27, asked: [pt('A'), pl('A′', 'B', 'D')], label: 'd(A, (BDA′))' },
  { n: 28, asked: [ln('A', 'A′'), ln('B', 'D')], label: 'd(AA′, BD)', control: { points: ['B', 'D'], text: /= 5 cm$/ } },
  { n: 32, asked: [pt('A'), pl('A′', 'B', 'C')], label: 'd(A, (BCA′))' },
  { n: 33, asked: [ln('A', 'A′'), ln('B', 'C')], label: 'd(AA′, BC)' },
  // đối chứng đo B′C′ (= BC): trên iPad (WebKit) thẻ dữ kiện ở góc trái dưới đè lên đỉnh B nên chạm B không ăn
  { n: 36, asked: [pt('A'), pl('A′', 'B', 'C')], label: 'd(A, (BCA′))', control: { points: ['B′', 'C′'], text: /= a√2$/ } },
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

/** Chọn đối tượng thứ k (0 hoặc 1) của phép đo; xong khi công cụ nhận (đang chờ 1, hoặc số đo đã thêm). */
async function pickOne(page: Page, what: Pick, k: 0 | 1, menu = false) {
  const before = (await snap(page)).measures.length;
  const accepted = async () => (k === 0 ? (await pendingCount(page)) === 1 : (await snap(page)).measures.length === before + 1);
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
  for (const sql of ['data/h3d_lock.sql', 'data/h3d_qc50.sql'])
    execFileSync(
      'bash',
      ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, sql)],
      { cwd: path.resolve(import.meta.dirname, '../../..'), stdio: 'pipe' },
    );
});

for (const c of CASES) {
  const code = `HKN-${two(c.n)}`;
  test(`${code}: ${c.label} không hiện đáp số khi khóa`, async ({ page, request }) => {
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
        await tool(page, 'line');
        for (const n of what.line) await tapPoint(page, n);
        await expect.poll(async () => Boolean(edgeOf(await snap(page), what.line))).toBe(true);
      } else if ('plane' in what) {
        await tool(page, 'plane');
        for (const n of what.plane) await tapPoint(page, n);
        await expect.poll(async () => (await snap(page)).planes.length).toBe(1);
      }
    }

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
  await expect(toast(page)).toHaveText(LOCKED_KIND);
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
  await expect(toast(page)).toHaveText(LOCKED_KIND);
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

/**
 * K-GEOH3D43 L7 (đã sửa ở a8780749, luật tầng dựng): trung điểm của trung điểm (tầng ≥ 2) không so giá trị. Trước khi sửa,
 * 9 lần bấm dựng được điểm cách S đúng 2,40 cm (đáp số HKN-16) thì ổ khoá bật, đoán 2,5 (3 lần bấm) thì hiện số.
 */
test('HKN-16: chuỗi trung điểm trên SO không cho biết số em đoán có phải đáp số', async ({ page, request }) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await signIn(page, request);
  const locked: boolean[] = [];
  // bit đọc từ cuối: mỗi bước lấy trung điểm của điểm vừa dựng với S (0) hoặc O (1)
  for (const [k, n] of [[5, 3], [307, 9]] as const) {
    await gotoWorkspace(page, `${P}0316`);
    await page.evaluate(() => Object.keys(localStorage).filter((x) => x.startsWith('geo.h3d.draft:')).forEach((x) => localStorage.removeItem(x)));
    await gotoWorkspace(page, `${P}0316`);
    let last = 'O'; // k lẻ: bước đầu là trung điểm SO
    let first = 'S';
    for (let bit = 0; bit < n; bit++) {
      if (bit) first = (k >> bit) & 1 ? 'O' : 'S';
      const count = (await snap(page)).points.length;
      await page.keyboard.press('Escape');
      await tapPoint(page, first);
      await tapPoint(page, last);
      await page.getByTestId('viewer-tool-mid').click();
      await expect.poll(async () => (await snap(page)).points.length).toBe(count + 1);
      last = (await snap(page)).points.at(-1)!.name;
    }
    // điểm vừa dựng còn đang được chọn (nó có thể sát điểm khác tới 2 px nên không chạm lại): chạm thêm S rồi "Đo dài"
    await tapPoint(page, 'S');
    await page.getByTestId('viewer-tool-length').click();
    await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
    expect((await snap(page)).measures[0]!.label.split('').sort().join('')).toBe(['S', last].sort().join(''));
    locked.push((await snap(page)).measures[0]!.hidden);
  }
  expect(locked, 'đoán 2,5 và đoán 2,4 đều khoá').toEqual([true, true]);
});

/**
 * K-GEOH3D36 L6 (đã sửa ở 54208890): nháp sửa tay. Điểm khai `src: 'mid'` không được coi là điểm trượt dù `u` khác 0,5. HKN-03 hỏi
 * d(A, (SBC)) = a√2/2 = MA khi M là trung điểm SB; sửa `u` thành 0,49 rồi tải lại thì MA hiện `0,71a`. Cần công cụ nhà phát triển.
 */
test('HKN-03: nháp sửa tay (trung điểm đặt lệch 0,49) không làm hiện đáp số gần đúng', async ({ page, request }) => {
  await signIn(page, request);
  await gotoWorkspace(page, `${P}0303`);
  await tool(page, 'point');
  await pickOne(page, { line: ['S', 'B'] }, 0, true);
  await page.getByTestId('viewer-point-mid').click();
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);
  const edit = () =>
    page.evaluate(() => {
      const k = Object.keys(localStorage).find((x) => x.startsWith('geo.h3d.draft:'))!;
      const d = JSON.parse(localStorage.getItem(k)!);
      d.steps[0].def.u = 0.49;
      localStorage.setItem(k, JSON.stringify(d));
    });
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some((x) => x.startsWith('geo.h3d.draft:')))).toBe(true);
  await edit();
  await gotoWorkspace(page, `${P}0303`);
  await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);
  await tool(page, 'length');
  await tapPoint(page, 'M');
  await tapPoint(page, 'A');
  await expect.poll(async () => (await snap(page)).measures.length).toBe(1);
  const m = (await snap(page)).measures[0]!;
  expect(m.hidden, `MA = ${await page.getByTestId(tid('viewer', 'measure', m.id)).textContent()}`).toBe(true);
});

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

/** `id` bắt đầu `3f`: bài của h3d_qc50.sql; còn lại là số đề HKN trong h3d_lock.sql. */
async function openLocked(page: Page, request: APIRequestContext, id: string) {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  if (id === 'bg1') {
    await openWorkspace(page, request);
    expect((await snap(page)).lock).toBe('locked');
    return;
  }
  await signIn(page, request, id.startsWith('3f') ? '00000000-0000-7000-8000-0000003f' : P);
  await gotoWorkspace(page, id.startsWith('3f') ? `00000000-0000-7000-8000-0000003f03${id.slice(2)}` : `${P}03${id}`);
  expect((await snap(page)).lock).toBe('locked');
}

/**
 * K-GEOH3D50: chuỗi trung điểm, trọng tâm, đối xứng, hình chiếu, trung điểm trên hình của đề. Vật cuối ở tầng ≥ 2 nên
 * số đo cùng loại đề hỏi khoá hết (trúng hay trật như nhau).
 */
for (const [id, code, kind] of [
  ['bg1', 'HKG-01', 'angle'],
  ['3f01', 'HKN-01', 'angle'],
  ['03', 'HKN-03', 'length'],
  ['05', 'HKN-05', 'length'],
  ['09', 'HKN-09', 'length'],
  ['08', 'HKN-08', 'length'],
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
 * K-GEOH3D50 L8: đại lượng KHÁC trên hình có giá trị đúng bằng đáp số thì bị khoá kèm câu "Đây là đại lượng đề hỏi".
 * HKG-01 hỏi góc SD với đáy (45°): đo góc BAC của đáy vuông là thấy khoá, góc ABC thì hiện. HKN-14 hỏi SO = a√2/2:
 * đo AO trên đáy thì khoá, đường chéo AC thì hiện. Đang lộ: `test.fail`.
 */
for (const [id, code, hit, miss] of [
  ['bg1', 'HKG-01', ['B', 'A', 'C'], ['A', 'B', 'C']],
  ['3f14', 'HKN-14', ['A', 'O'], ['A', 'C']],
] as const) {
  test(`${code}: ổ khoá trên đại lượng khác không mách đáp số`, async ({ page, request }) => {
    test.fail(true, 'K-GEOH3D50 L8: số đo tầng 0, 1 trùng giá trị đáp số bị khoá, số khác thì hiện');
    await openLocked(page, request, id);
    const other = await measured(page, [...miss]);
    expect(other.hidden).toBe(false);
    const same = await measured(page, [...hit]);
    expect(same.hidden, `${hit.join('')} ${same.text}, ${miss.join('')} ${other.text}`).toBe(other.hidden);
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
