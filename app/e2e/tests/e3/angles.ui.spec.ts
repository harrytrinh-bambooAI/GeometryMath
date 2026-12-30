import type { Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { openWorkspace, snap, tapFace, tool } from './e3.ts';

/** HINH-3D H1-11 — bảng "Góc nhìn", lật úp, nhìn thẳng một mặt, dời khung, nút phóng/thu. */

const INITIAL = { yaw: 30, pitch: 20, zoom: 1, panX: 0, panY: 0 };
const open = (page: Page) => page.getByTestId('viewer-views-toggle').click();
const view = async (page: Page, k: string) => {
  await open(page);
  await page.getByTestId(`viewer-view-${k}`).click();
};
const screen = async (page: Page, n: string) => (await snap(page)).points.find((p) => p.name === n)!.screen;

// công cụ đợt 1 (cờ geo.h3d): tắt cờ thì màn như trước, không có các nút và cách kéo này
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
});

test('Sáu hướng nhìn, lật úp, góc nhìn ban đầu', async ({ page, request }) => {
  await openWorkspace(page, request);
  const want = { front: [-90, 0], back: [90, 0], left: [180, 0], right: [0, 0], top: [-90, 90], bottom: [-90, -90] } as const;
  for (const [k, [yaw, pitch]] of Object.entries(want)) {
    await view(page, k);
    const c = (await snap(page)).camera;
    expect([c.yaw, c.pitch], k).toEqual([yaw, pitch]);
    await expect(page.getByTestId('viewer-views')).toHaveCount(0); // chọn xong thì bảng đóng
  }
  await view(page, 'front');
  const s0 = await screen(page, 'S');
  const a0 = await screen(page, 'A');
  expect(s0[1]!).toBeLessThan(a0[1]!);
  await open(page);
  await page.getByTestId('viewer-view-flip').click();
  expect((await screen(page, 'S'))[1]!).toBeGreaterThan((await screen(page, 'A'))[1]!); // S xuống dưới
  await page.getByTestId('viewer-view-flip').click();
  expect(await screen(page, 'S')).toEqual(s0);
  await page.getByTestId('viewer-view-home').click();
  expect((await snap(page)).camera).toEqual(INITIAL);
});

test('Nhìn thẳng mặt đang chọn', async ({ page, request }) => {
  await openWorkspace(page, request);
  await open(page);
  await expect(page.getByTestId('viewer-view-face')).toHaveCount(0); // chưa chọn mặt
  // đáy ABCD khuất: chạm ra mặt đang thấy trước, rồi "Chọn vật phía sau"
  await tapFace(page, 'ABCD');
  const base = page.locator('.h3d-picked', { hasText: 'ABCD' });
  for (let i = 0; i < 4 && !(await base.count()); i += 1) await page.getByTestId('viewer-tool-behind').click();
  await view(page, 'face');
  const s = await snap(page);
  expect(s.camera.pitch).toBe(-90); // mặt đáy: nhìn từ phía ngoài khối
  const [a, b, c] = await Promise.all(['A', 'B', 'C'].map((n) => screen(page, n)));
  const d = (p: number[], q: number[]) => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!);
  expect(Math.abs(d(a!, b!) - d(b!, c!))).toBeLessThan(1); // hình vuông đúng hình thật
});

test('Chuột phải hoặc Shift + kéo dời khung; nút phóng to, thu nhỏ, vừa khung; không tính là thao tác', async ({ page, request }) => {
  await openWorkspace(page, request);
  // công cụ đợt 1 tự căn hình lúc mở: "Vừa khung" đưa về đúng cỡ đã căn
  await page.getByTestId('viewer-zoom-fit').click();
  const start = (await snap(page)).camera;
  const v = (await snap(page)).viewport;
  const x = v.left + v.width * 0.3;
  const y = v.top + v.height * 0.8;
  const dragBy = async (dx: number, dy: number, button: 'left' | 'right') => {
    await page.mouse.move(x, y);
    await page.mouse.down({ button });
    for (let i = 1; i <= 10; i++) await page.mouse.move(x + (dx * i) / 10, y + (dy * i) / 10);
    await page.mouse.up({ button });
  };
  const s0 = await screen(page, 'S');
  await dragBy(60, -20, 'right');
  let cam = (await snap(page)).camera;
  expect([cam.yaw, cam.pitch]).toEqual([30, 20]); // không xoay
  expect(cam.panX - start.panX).toBeGreaterThan(40);
  expect((await screen(page, 'S'))[0]! - s0[0]!).toBeCloseTo(cam.panX - start.panX, 1);
  await page.keyboard.down('Shift');
  await dragBy(-30, 0, 'left');
  await page.keyboard.up('Shift');
  expect((await snap(page)).camera.panX).toBeLessThan(cam.panX);
  await page.getByTestId('viewer-zoom-fit').click();
  expect((await snap(page)).camera).toEqual(start);
  const inBtn = page.getByTestId('viewer-zoom-in');
  const phone = !(await inBtn.isVisible());
  if (phone) await open(page);
  await page.getByTestId(phone ? 'viewer-panel-zoom-in' : 'viewer-zoom-in').click();
  cam = (await snap(page)).camera;
  expect(cam.zoom).toBeCloseTo(start.zoom * 1.25, 6);
  await page.getByTestId(phone ? 'viewer-panel-zoom-out' : 'viewer-zoom-out').click();
  expect((await snap(page)).camera.zoom).toBeCloseTo(start.zoom, 6);
  expect((await snap(page)).opCount).toBe(0);
});

test('Bàn phím: mở bảng, chọn hướng, Esc đóng và trả tiêu điểm; nút từ 44 px', async ({ page, request, browserName }) => {
  await openWorkspace(page, request);
  const toggle = page.getByRole('button', { name: 'Góc nhìn', exact: true });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  for (const b of await page.getByTestId('viewer-views').getByRole('button').all()) {
    if (!(await b.isVisible())) continue;
    const box = (await b.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  for (const name of ['Góc nhìn', 'Vừa khung']) {
    const box = (await page.getByRole('button', { name, exact: true }).boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('viewer-views')).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab'); // Safari: Tab thường bỏ qua nút
  await page.keyboard.press('Enter'); // nút đầu tiên: Trước
  expect((await snap(page)).camera.yaw).toBe(-90);
  await expect(toggle).toBeFocused();
});
