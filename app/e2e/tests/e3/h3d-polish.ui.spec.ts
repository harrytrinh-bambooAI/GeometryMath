import type { Page } from '@playwright/test';
import { signInPage } from '../e1/e1.ts';
import { expect, test } from '../../support/fixtures.ts';
import { snap, waitScene } from './e3.ts';
import { chips, clear, locked, play } from './h3d-play.ts';

/** K-GEOH3D51: trau chuốt màn dựng hình (khung nhìn, mặt cắt, điện thoại, ký hiệu, nhãn, đo cung), sau cờ `geo.h3d`. */
const shots = process.env.GEO_SHOTS;
const shot = async (page: Page, name: string) => {
  if (!shots) return;
  await page.waitForTimeout(350); // khung nhìn thu vừa chạy 240 ms
  await page.screenshot({ path: `${shots}/${name}.png` });
};

test.beforeEach(async ({ page, request }) => {
  await page.addInitScript(() => localStorage.setItem('geo.h3d', '1'));
  await signInPage(page, request, 'F-GEO-020', '11A1');
});

const open = async (page: Page, tpl: string, w = 1366, h = 768) => {
  await page.setViewportSize({ width: w, height: h });
  await page.goto(`/hs/kham-pha/${tpl}`);
  await waitScene(page);
};

/** Phần của hình vẽ lòi ra ngoài khung (px; ≤ 0 là trọn trong khung). */
const spill = (page: Page) =>
  page.evaluate(() => {
    const box = document.querySelector('svg.gv-canvas')!.getBoundingClientRect();
    const all = [...document.querySelectorAll('svg.gv-canvas :is(path, circle, line, text)')].filter((el) => !el.closest('defs, .gv-axis'));
    return Math.max(
      ...all.map((el) => {
        const r = el.getBoundingClientRect();
        return r.width || r.height ? Math.max(box.left - r.left, box.top - r.top, r.right - box.right, r.bottom - box.bottom) : -999;
      }),
    );
  });

/** Cặp (nhãn, điểm kéo được, kể cả chính nó) mà khung chữ lấn vào vòng tròn tím quanh điểm đó. */
const onRings = (page: Page) =>
  page.evaluate(() => {
    const rings = [...document.querySelectorAll('[data-testid^="viewer-handle-"]')].map((c) => {
      const r = c.getBoundingClientRect();
      return { name: c.getAttribute('data-testid')!.replace('viewer-handle-', ''), x: r.x + r.width / 2, y: r.y + r.height / 2, radius: 11 };
    });
    return [...document.querySelectorAll('g.gv-point text')].flatMap((t) => {
      const box = t.getBoundingClientRect();
      return rings.flatMap((p) => {
        // khung chữ của trình duyệt cao hơn nét chữ: bớt 3 px trên dưới
        const dx = Math.max(box.left - p.x, 0, p.x - box.right);
        const dy = Math.max(box.top + 3 - p.y, 0, p.y - box.bottom + 3);
        return Math.hypot(dx, dy) < p.radius ? [`${t.textContent}→${p.name}`] : [];
      });
    });
  });

/** Nút kéo mặt cắt đè lên tên điểm nào, và cạnh nhỏ nhất của nút. */
const handle = (page: Page) =>
  page.evaluate(() => {
    const h = document.querySelector('.h3d-cut-handle')!.getBoundingClientRect();
    const hit = [...document.querySelectorAll('g.gv-point text')].filter((t) => {
      const r = t.getBoundingClientRect();
      return r.left < h.right && h.left < r.right && r.top + 3 < h.bottom && h.top < r.bottom - 3;
    });
    return { covers: hit.map((t) => t.textContent), size: Math.min(h.width, h.height) };
  });

const BIG: Array<[string, string[]]> = [
  ['cau-ngoai-tiep', ['>solid-sphere:0']],
  ['cau-4-diem', ['S', 'A', 'B', 'D', '>sphere4']],
  ['cau-duong-kinh', ['O', 'A', '>ball:0']],
  ['tron-mat-ben', ['S', 'B', 'C', '>circle:0']],
  ['chieu-song-song', ['A', '@SBC', 'SD', '>foot-along']],
];
for (const [name, steps] of BIG) {
  test(`1366: ${name} nằm trọn trong khung`, async ({ page }) => {
    await open(page, 'pyramid');
    await play(page, steps);
    await expect.poll(() => spill(page), { timeout: 3000 }).toBeLessThanOrEqual(0);
  });
}

for (const [tpl, steps, mid] of [['cone', ['>cut'], 1.5], ['cylinder', ['~', '>cut-across'], 1.25], ['sphere', ['>cut'], 0]] as const) {
  for (const [w, h] of [[1366, 768], [390, 844]] as const) {
    test(`${w}: mặt cắt mới trên ${tpl} ở giữa khối, nút kéo không che tên điểm, chạm từ 44 px`, async ({ page }) => {
      await open(page, tpl, w, h);
      await play(page, [...steps]);
      await expect(page.getByTestId('viewer-cut-handle')).toBeVisible();
      const heights = (await snap(page)).planes[0]!.polygon.map((p) => p[2]!);
      expect(heights.reduce((a, b) => a + b, 0) / heights.length).toBeCloseTo(mid, 2);
      await expect.poll(async () => (await handle(page)).covers).toEqual([]);
      expect((await handle(page)).size).toBeGreaterThanOrEqual(44);
      await shot(page, `${w}-cat-${tpl}`);
    });
  }
}

test('390: ba thanh của mặt cắt đều thấy trọn, chạm từ 44 px', async ({ page }) => {
  await open(page, 'pyramid', 390, 844);
  await play(page, ['>cut']);
  for (const key of ['position', 'tilt-u', 'tilt-v']) {
    const box = (await page.getByTestId(`viewer-cut-${key}`).boundingBox())!;
    expect(box.x, key).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, key).toBeLessThanOrEqual(390);
    expect(box.height, key).toBeGreaterThanOrEqual(44);
    expect(box.width, key).toBeGreaterThanOrEqual(90);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await shot(page, '390-thanh-cat');
});

for (const [w, h] of [[1366, 768], [390, 844]] as const) {
  test(`${w}: chân đường vuông góc trùng điểm sẵn có vẫn có ô vuông, hoàn tác thì mất`, async ({ page }) => {
    await open(page, 'pyramid', w, h);
    await play(page, ['S', '@ABCD', '>foot']);
    await expect(page.getByTestId('viewer-toast')).toContainText('đó là O');
    await expect(page.locator('.gv-right')).toHaveCount(1);
    const box = await page.locator('.gv-right').evaluate((el) => el.getBoundingClientRect().toJSON() as { width: number; height: number });
    expect(Math.max(box.width, box.height)).toBeGreaterThanOrEqual(12);
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(9);
    await shot(page, `${w}-vuong-goc-tai-O`);
    await page.getByTestId('viewer-bar-undo').click();
    await expect(page.locator('.gv-right')).toHaveCount(0);
  });
}

test('1024: bài khoá HKN-36, thẻ dữ kiện không đè lên đỉnh nào', async ({ page, request }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await locked(page, request, 'h3d_lock.sql', 'd', '36');
  await expect(page.getByTestId('viewer-chips')).toBeVisible();
  const covered = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-testid="viewer-chips"] .gv-chip')].map((c) => c.getBoundingClientRect());
    return [...document.querySelectorAll('g.gv-point circle, g.gv-point text')].filter((el) => {
      const r = el.getBoundingClientRect();
      return cards.some((c) => r.left < c.right && c.left < r.right && r.top < c.bottom && c.top < r.bottom);
    }).length;
  });
  expect(covered).toBe(0);
  await shot(page, '1024-the-du-kien');
});

for (const tpl of ['cone', 'cylinder']) {
  test(`đo cung đáy của ${tpl}: hai điểm trên đường tròn đáy rồi "Đo cung"`, async ({ page }) => {
    await open(page, tpl);
    await play(page, ['~', '>rim-point', 'esc', '~', '>rim-point', 'esc']);
    const made = (await snap(page)).points.filter((p) => p.user);
    expect(made.map((p) => p.pos[2])).toEqual([0, 0]);
    await play(page, ['**', '*', '>base-arc']);
    await expect.poll(async () => (await snap(page)).measures.map((m) => m.label)).toEqual([`cung ${made[0]!.name}${made[1]!.name}`]);
    await expect(chips(page)).not.toHaveCount(3);
    await shot(page, `1366-do-cung-${tpl}`);
  });
}

for (const [name, tpl, steps] of [
  ['trọng tâm SAB', 'pyramid', ['S', 'A', 'B', '>tricenter:0']],
  ['điểm trên mặt nón', 'cone', ['>on-surface']],
  ['mặt tiếp xúc trụ', 'cylinder', ['>on-surface', '>tangent-plane']],
] as const) {
  for (const [w, h] of [[1366, 768], [390, 844]] as const) {
    test(`${w}: ${name}, không nhãn nào đè trong vòng tròn của điểm`, async ({ page }) => {
      await open(page, tpl, w, h);
      await play(page, [...steps]);
      await clear(page);
      await expect(page.locator('[data-testid^="viewer-handle-"]').first()).toBeVisible();
      await expect.poll(() => onRings(page), { timeout: 3000 }).toEqual([]);
      await shot(page, `${w}-nhan-${tpl}`);
    });
  }
}
