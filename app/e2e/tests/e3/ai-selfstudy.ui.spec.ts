/**
 * K-GEOH3D78 (PO-89): bài tự học do AI mô tả, máy chủ GIẢ LẬP (mọi `/api/**` trả trong trình duyệt), cảnh là phản hồi
 * thật của lượt thử K-GEOH3D76 đã thêm `ask:unknown` như máy chủ sau khi sửa. Không cần máy chủ Java, không đụng CSDL.
 *  - X1: góc hai mặt, góc SMO không đọc được khi lời giải khoá.
 *  - K-GEOH3D80 (PO-91): AI khai sai loại, B06 nửa cạnh AA′, trang kết quả tự học; mở lời giải thì số hiện.
 *  - B09: chia tỉ lệ trúng I không báo "đó là I".
 *  - K-GEOEX76: B07, T1 "Cắt theo mặt này" dùng lại điểm có sẵn, không chồng điểm mới.
 *  - Băng "Hình này do AI dựng…" không đè khung hình ở 390 / 768 / 1280.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { gotoWorkspace, settled, snap, tapEdge, tapPoint, toast } from './e3.ts';

const SCENES = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, '../../../web/src/shared/viewer/fixtures/ai-selfstudy.json'), 'utf8'),
) as Record<string, { verification: Record<string, unknown> }>;
const WARNING = { code: 'MSG-GEO-16', text: 'Hình này do AI dựng và chưa qua kiểm tra bằng tính toán. Em hãy đối chiếu với đề.', dismissible: false };

async function open(page: Page, name: string, { asked, locked = true, chips }: { asked?: string[]; locked?: boolean; chips?: Array<{ text: string; points: string[] }> } = {}) {
  const scene = { ...SCENES[name]!, ...(asked ? { hiddenMeasures: asked } : {}), ...(chips ? { chips } : {}), verification: { ...SCENES[name]!.verification, warning: WARNING } };
  await page.addInitScript(() => sessionStorage.setItem('geo.token', 'gia'));
  await page.route((u) => u.pathname.startsWith('/api/'), async (route: Route) => {
    const p = new URL(route.request().url()).pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (p === `/api/v1/student/self-study/${name}`) return json({ assignmentId: name, problemVersionId: name, statement: 'Đề thử tự đặt.', scene });
    if (p === `/api/v1/student/assignments/${name}/lock`) return json({ locked, kind: 'self' });
    return json({ code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu yêu cầu.' }, 404);
  });
  await gotoWorkspace(page, name);
}

// PO-91: danh sách ẩn như máy chủ gửi khi AI khai cạnh bên (không kèm ask:unknown)
const B06_ASKED = ['len:A-A′', 'len:B-B′', 'len:C-C′', 'vol:x'];

// PO-97: đúng nguyên văn câu PO chốt
const KEPT = 'Số đo của bài này được giữ kín đến khi lời giải mở. Số đề cho em đọc ở đề bài.';

const screenOf = (page: Page) => page.getByTestId('e3-workspace');

test('X1: trung điểm M của BC rồi đo góc SMO không ra 59°', async ({ page }) => {
  await open(page, 'X1');
  await tapEdge(page, 'BC');
  await page.getByTestId('viewer-tool-mid').click();
  await settled(page);
  const m = (await snap(page)).points.find((p) => p.user)!.name;
  await page.getByTestId('viewer-picked-0').click(); // M vừa dựng đang được chọn: bỏ để chọn đúng thứ tự S, M, O
  for (const n of ['S', m, 'O']) await tapPoint(page, n);
  await page.getByTestId('viewer-tool-angle').click();
  await expect(toast(page)).toContainText(KEPT);
  await expect(screenOf(page)).not.toContainText('59°');
});

test('B09: chia AG theo 3 : 1 trúng I mà không báo tên điểm', async ({ page }) => {
  await open(page, 'B09');
  await tapEdge(page, 'AG', 0.9);
  await expect(page.getByTestId('viewer-picked-0')).toContainText('AG');
  await page.getByTestId('viewer-tool-ratio').click();
  await page.getByTestId('viewer-ratio-from').selectOption('A');
  await page.getByTestId('viewer-ratio-m').fill('3');
  await page.getByTestId('viewer-ratio-n').fill('1');
  await page.getByTestId('viewer-ratio-ok').click();
  await settled(page);
  const s = await snap(page);
  const made = s.points.filter((p) => p.user);
  expect(made, 'điểm mới, không hút vào I').toHaveLength(1);
  expect(made[0]!.pos).toEqual(s.points.find((p) => p.name === 'I')!.pos);
  await expect(screenOf(page)).not.toContainText('đó là');
});

for (const [name, three, on] of [['B07', ['M', 'N', 'B′'], 'MNB′D′'], ['T1', ['A', 'M', 'N'], 'AMNP']] as const) {
  test(`${name}: "Cắt theo mặt này" qua ${three.join('')} không sinh điểm chồng lên điểm đã có`, async ({ page }, info) => {
    await open(page, name);
    const before = (await snap(page)).points.length;
    await page.getByTestId('viewer-tool-plane').click();
    for (const n of three) await tapPoint(page, n);
    await page.getByTestId('viewer-tool-cut-this').click();
    await settled(page);
    const s = await snap(page);
    const at = s.points.map((p) => p.pos.map((v) => v.toFixed(5)).join());
    expect(s.points.filter((_, i) => at.indexOf(at[i]!) !== i).map((p) => p.name), 'điểm chồng').toEqual([]);
    expect(s.points).toHaveLength(before);
    const title = (await screenOf(page).getByText(/^Thiết diện /).first().innerText()).replace('Thiết diện ', '').trim();
    expect(title.match(/\p{Lu}′?/gu)!.sort(), title).toEqual(on.match(/\p{Lu}′?/gu)!.sort());
    if (process.env.GEO_H78_SHOTS) await page.screenshot({ path: `${process.env.GEO_H78_SHOTS}/${info.project.name}-cat-${name}.png` });
  });
}

async function halfAA(page: Page) {
  await tapEdge(page, 'AA′');
  await page.getByTestId('viewer-tool-mid').click();
  await settled(page);
  const m = (await snap(page)).points.find((p) => p.user)!.name;
  await page.getByTestId('viewer-picked-0').click();
  for (const n of ['A', m]) await tapPoint(page, n);
  await page.getByTestId('viewer-tool-length').click();
}

test('B06: trung điểm AA′ rồi đo nửa cạnh không ra 6,5', async ({ page }) => {
  await open(page, 'B06', { asked: B06_ASKED });
  await halfAA(page);
  await expect(toast(page)).toContainText(KEPT);
  await expect(screenOf(page)).not.toContainText('6,5');
});

test('B06 đã mở lời giải: nửa cạnh AA′ hiện 6,5', async ({ page }) => {
  await open(page, 'B06', { asked: B06_ASKED, locked: false });
  await halfAA(page);
  await expect(screenOf(page)).toContainText('6,5');
});

test('X1, AI khai sai loại đại lượng hỏi: góc SAO vẫn giữ kín', async ({ page }) => {
  await open(page, 'X1', { asked: ['dpp:O|S-B-C'] });
  for (const n of ['S', 'A', 'O']) await tapPoint(page, n);
  await page.getByTestId('viewer-tool-angle').click();
  await expect(toast(page)).toContainText(KEPT);
  await expect(screenOf(page)).not.toContainText('49,7°');
});

for (const locked of [true, false]) {
  test(`trang kết quả tự học, ${locked ? 'còn khoá: Đo dài không ra số, thẻ dữ kiện vẫn ghi' : 'đã mở: Đo dài ra số'}`, async ({ page }, info) => {
    await open(page, 'B06', { asked: B06_ASKED, locked });
    await page.goto('/hs/tu-hoc/B06');
    await page.getByTestId('e2-measure-p').selectOption('B');
    await page.getByTestId('e2-measure-q').selectOption('C');
    const out = page.getByTestId('e2-measure-result');
    await expect(out).toHaveText(locked ? 'BC: ẩn tới khi mở lời giải' : 'BC = 13');
    await expect(page.getByTestId('e2-scene-chips')).toContainText('5');
    if (process.env.GEO_H78_SHOTS) await page.screenshot({ path: `${process.env.GEO_H78_SHOTS}/${info.project.name}-ketqua-${locked ? 'khoa' : 'mo'}.png`, fullPage: true });
  });
}

// K-GEOEX90: hai thẻ không gắn điểm, và BC / BC′ (bỏ dấu ′ thì trùng mã) vẫn mỗi thẻ một data-testid
test('thẻ số đề cho: data-testid không trùng ở trang tự học và bộ xem', async ({ page }) => {
  const texts = ['BC = 13', 'BC′ = 13', 'đường chéo = 10', 'chu vi = 30'];
  const points = [['B', 'C'], ['B', 'C′'], [], []];
  await open(page, 'B06', { asked: B06_ASKED, chips: texts.map((text, i) => ({ text, points: points[i]! })) });
  for (const [url, css] of [['/hs/lam-bai/B06', '.gv-chips > .gv-chip:not(.gv-measure)'], ['/hs/tu-hoc/B06', '.e2-chips > .chip']] as const) {
    await page.goto(url);
    await expect(page.locator(css)).toHaveCount(4);
    const ids = await page.locator(css).evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
    expect(new Set(ids).size, ids.join(' ')).toBe(4);
  }
});

for (const [width, height] of [[390, 844], [768, 1024], [1280, 850]] as const) {
  test(`băng cảnh báo AI không đè khung hình ở ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await open(page, 'B09');
    const banner = page.getByTestId('viewer-banner');
    await expect(banner).toBeVisible();
    const b = (await banner.boundingBox())!;
    const c = (await page.getByTestId('viewer-canvas').boundingBox())!;
    expect(b.y + b.height, 'băng nằm trên khung').toBeLessThanOrEqual(c.y + 0.5);
    expect(c.height, 'khung còn đủ cao').toBeGreaterThan(200);
    if (process.env.GEO_H78_SHOTS) await page.screenshot({ path: `${process.env.GEO_H78_SHOTS}/${info.project.name}-${width}.png` });
  });
}
