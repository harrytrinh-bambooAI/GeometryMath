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
 * Đề hỏi khoảng cách điểm–mặt phẳng CHÉO (08, 17, 23, 27, 32, 36): công cụ "Đo dài" không chạm chọn được mặt phẳng tự
 * dựng (bộ chọn ưu tiên mặt của khối, mà thiết diện luôn nằm trong hình chiếu khối). Sáu ca này đo đại lượng TƯƠNG
 * ĐƯƠNG bấm được trên màn (điểm–đường hoặc đường–đường, cùng giá trị) nên kiểm luật ẩn "cùng giá trị".
 *
 * Tự kiểm ca bắt được lỗi: `H3D_STRIP_HIDDEN=1 npx playwright test lock-asked` xóa `hiddenMeasures` khỏi phản hồi cảnh
 * ngay trong trình duyệt; khi đó cả 15 ca phải TRƯỢT.
 */

const P = '00000000-0000-7000-8000-0000003d';
const two = (n: number) => String(n).padStart(2, '0');
const answers = new Map(
  (
    JSON.parse(
      readFileSync(path.resolve(import.meta.dirname, '../../../server/src/main/resources/content/catalog-mvp.json'), 'utf8'),
    ) as { problems: Array<{ code: string; answer: string }> }
  ).problems.map((p) => [p.code, p.answer]),
);

type Pick = { point: string } | { line: [string, string] } | { face: string };
interface Case {
  n: number;
  asked: [Pick, Pick];
  label: string;
  /** Cạnh cần lấy trung điểm trước (tên điểm mới: M). */
  mid?: [string, string];
  control?: { points: [string, string]; text: RegExp };
}

const pt = (point: string): Pick => ({ point });
const ln = (a: string, b: string): Pick => ({ line: [a, b] });
const face = (id: string): Pick => ({ face: id });

const CASES: Case[] = [
  { n: 3, asked: [pt('A'), face('SBC')], label: 'd(A, (SBC))', control: { points: ['S', 'B'], text: /= a√2$/ } },
  { n: 5, asked: [ln('A', 'B'), ln('S', 'D')], label: 'd(AB, SD)' },
  { n: 8, asked: [pt('B'), ln('A', 'C')], label: 'd(B, AC)' }, // = d(B, (SAC))
  { n: 9, asked: [ln('B', 'D'), ln('S', 'C')], label: 'd(BD, SC)' },
  { n: 11, asked: [pt('O'), face('SBC')], label: 'd(O, (SBC))' },
  { n: 13, asked: [ln('A', 'B'), ln('S', 'C')], label: 'd(AB, SC)' },
  { n: 16, asked: [pt('O'), face('SBC')], label: 'd(O, (SBC))', control: { points: ['A', 'B'], text: /= 6 cm$/ } },
  { n: 17, asked: [ln('A′', 'B'), ln('B′', 'C')], label: 'd(BA′, CB′)', // = d(A, (A′BD))
    control: { points: ['A', 'C'], text: /= a√2$/ } },
  { n: 20, asked: [ln('B', 'B′'), ln('A', 'C′')], label: 'd(BB′, AC′)' },
  { n: 23, asked: [pt('A'), ln('B', 'D')], label: 'd(A, BD)' }, // = d(A, (BDD′))
  { n: 27, asked: [ln('A′', 'B'), ln('B′', 'C')], label: 'd(BA′, CB′)' }, // = d(A, (A′BD))
  { n: 28, asked: [ln('A', 'A′'), ln('B', 'D')], label: 'd(AA′, BD)', control: { points: ['B', 'D'], text: /= 5 cm$/ } },
  { n: 32, mid: ['B', 'C'], asked: [pt('A'), ln('A′', 'M')], label: 'd(A, A′M)' }, // = d(A, (A′BC))
  { n: 33, asked: [ln('A', 'A′'), ln('B', 'C')], label: 'd(AA′, BC)' },
  { n: 36, mid: ['B', 'C'], asked: [pt('A'), ln('A′', 'M')], label: 'd(A, A′M)', // = d(A, (A′BC))
    control: { points: ['B', 'C'], text: /= (a√2|1,41)$/ } }, // lăng trụ đáy vuông: bộ xem hiện số thập phân, không theo a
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
    // mặt của khối: tìm một chỗ trong đa giác mà công cụ nhận đúng mặt đó; không có thì xoay hình rồi tìm lại
    for (let turn = 0; turn < 8; turn++) {
      const s = await snap(page);
      const f = s.faces.find((x) => x.kind === 'face' && [...x.id].sort().join('') === [...what.face].sort().join(''))!;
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
          if ((await snap(page)).measures.at(-1)!.label.includes(what.face)) return;
          await tool(page, 'clear'); // trúng mặt khác: xóa rồi chọn lại từ đầu
          throw new Error(`chạm trúng mặt khác ${what.face}`);
        }
      }
      await drag(page, 70, turn % 2 ? 25 : -15);
    }
  }
  await expect.poll(accepted, { message: `công cụ chưa nhận ${JSON.stringify(what)}` }).toBe(true);
}

async function signIn(page: Page, request: APIRequestContext) {
  const r = await request.post(`${API}/dev/token`, {
    data: { orgId: `${P}0001`, userId: `${P}0003`, role: 'STUDENT' },
  });
  expect(r.status()).toBe(200);
  const { token } = (await r.json()) as { token: string };
  await page.addInitScript(
    ([t, m]) => {
      sessionStorage.setItem('geo.token', t);
      sessionStorage.setItem('geo.e1.me', m);
    },
    [token, JSON.stringify({ role: 'STUDENT', userId: `${P}0003`, displayName: 'An' })] as const,
  );
}

/** Nạp 15 bài khóa vào geo_e2e của lượt này (cổng theo scripts/env.sh như make e2e); đã nạp thì tệp SQL tự bỏ qua. */
test.beforeAll(() => {
  execFileSync(
    'bash',
    ['-c', 'source scripts/env.sh && "$PGBIN/psql" -h 127.0.0.1 -p "$GEO_PG_PORT" -U geo -d geo_e2e -v ON_ERROR_STOP=1 -q -f "$1"', 'h3d', path.resolve(import.meta.dirname, 'data/h3d_lock.sql')],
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

    if (c.mid) {
      await tool(page, 'point');
      await pickOne(page, { line: c.mid }, 0, true);
      await page.getByTestId('viewer-point-mid').click();
      await expect.poll(async () => (await snap(page)).points.some((p) => p.name === 'M')).toBe(true);
    }
    // đường phụ mà phép đo cần nhưng khối chưa có
    for (const what of c.asked) {
      if ('line' in what && !edgeOf(await snap(page), what.line)) {
        await tool(page, 'line');
        for (const n of what.line) await tapPoint(page, n);
        await expect.poll(async () => Boolean(edgeOf(await snap(page), what.line))).toBe(true);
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
  await expect(toast(page)).toHaveText(MSG['24']);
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
  await expect(toast(page)).toHaveText(MSG['24']);
});
