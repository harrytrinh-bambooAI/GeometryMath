/**
 * K-GEOH3D78 (PO-89): bài tự học do AI mô tả, máy chủ GIẢ LẬP (mọi `/api/**` trả trong trình duyệt), cảnh là phản hồi
 * thật của lượt thử K-GEOH3D76 đã thêm `ask:unknown` như máy chủ sau khi sửa. Không cần máy chủ Java, không đụng CSDL.
 *  - X1: góc hai mặt, góc SMO không đọc được khi lời giải khoá.
 *  - B09: chia tỉ lệ trúng I không báo "đó là I".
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

async function open(page: Page, name: string) {
  const scene = { ...SCENES[name]!, verification: { ...SCENES[name]!.verification, warning: WARNING } };
  await page.addInitScript(() => sessionStorage.setItem('geo.token', 'gia'));
  await page.route((u) => u.pathname.startsWith('/api/'), async (route: Route) => {
    const p = new URL(route.request().url()).pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (p === `/api/v1/student/self-study/${name}`) return json({ assignmentId: name, problemVersionId: name, statement: 'Đề thử tự đặt.', scene });
    if (p === `/api/v1/student/assignments/${name}/lock`) return json({ locked: true });
    return json({ code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu yêu cầu.' }, 404);
  });
  await gotoWorkspace(page, name);
}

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
  await expect(toast(page)).toContainText('giữ kín');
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
