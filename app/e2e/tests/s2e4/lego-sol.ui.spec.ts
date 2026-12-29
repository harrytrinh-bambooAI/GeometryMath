import type { APIRequestContext, Locator, Page, TestInfo } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { bearer, ORG_LIB, signIn, teacherLib, tokenFor } from './s2e4.ts';
import { BASE, importCatalog } from './lego.ts';
import { draftFlags, warningLines } from '../../../web/src/features/s2e4/lego/solution.ts';

/**
 * SOL-S1 (artifacts/GEO/work/lego/SOL-STORIES.md): lời giải chia bước, icon nguồn (PO-112) ở từng bước và kết quả, trên dữ
 * liệu thật của kho. Danh sách gợi ý của phiên được thay bằng đúng bài cần xem; bài, lời giải và "Dùng bài" là máy
 * chủ thật. `GEO_SOL_SHOTS=<thư mục>`: lưu ảnh các trạng thái cho Designer / chủ sản phẩm.
 */
const D1 = 'lop11c7-ttsv-p15-vd16';
const D2 = 'thithu-2025-haugiang1-tn4';
const MIXED = 'l11d4-15';
const D3 = 'thithu-2025-ninhbinh2-tln3';
/** Ý a: kết quả có `value` và `text` cùng là "chứng minh". */
const SAME = 'cd6-kn33-22';
/** BUG-S1-05: các bài có một công thức `$…$` dài trong lời giải (dài hơn 120 ký tự). */
const LONG = [
  'cd6-tl90-79', 'ck5-w4', 'ck5-w17', 'ck5-v87', 'l11d14-30', 'oxyz-084', 'oxd5-24', 'ck5-v62b',
  't4-cd4-c14', 'ck5-o34', 'oxd3-89', 'oxyz-077', 'ck5-w39', 'oxyz-019', 'l11d12-39',
];

test.beforeEach(async ({ request }) => {
  await importCatalog(request);
});

interface Item {
  source: string;
  sourcePage: number | null;
  solutionSource: string;
  solution: string;
}

const MIXED_DRAFT = 'Có bước AI soạn — thầy cô kiểm lại cả lời giải';

/** "Dùng bài" `from` rồi "Chốt đề"; lượt chốt thứ hai cùng chữ đề trả mã `gv-…` của bản đã lưu (`duplicate.code`). */
async function ownCopy(page: Page, request: APIRequestContext, tc: number, info: TestInfo, from: string): Promise<string> {
  const finalize = async () => {
    await openItem(page, request, tc, info, [from, D2]);
    const used = page.waitForResponse((r) => r.url().endsWith('/use'));
    await page.getByTestId('s2e4-lego-use').click();
    expect((await used).status()).toBe(200);
    const saved = page.waitForResponse((r) => r.url().endsWith('/save'));
    await page.getByTestId('s2e4-lego-finalize').click();
    const session = (await (await saved).json()) as { duplicate?: { code: string } | null };
    await page.unrouteAll({ behavior: 'wait' });
    return session.duplicate?.code;
  };
  return (await finalize()) ?? (await finalize())!;
}

/** Mở màn với đúng các bài `codes` trong danh sách gợi ý (bài đầu đang được xem); trả bài máy chủ gửi về. */
async function openItem(page: Page, request: APIRequestContext, tc: number, info: TestInfo, codes: string[]): Promise<Item> {
  await signIn(page, request, teacherLib(tc, info), '/gv/soan-de', ORG_LIB);
  await page.route('**/api/v1/teacher/lego/sessions', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch();
    const suggestions = codes.map((code) => ({ code, tier: 1, stem: `Bài ${code}`, parts: [], solutionSource: null }));
    await route.fulfill({ response, json: { ...((await response.json()) as object), suggestions } });
  });
  const got = page.waitForResponse((r) => r.url().endsWith(`/lego/items/${codes[0]}`));
  await page.reload();
  const r = await got;
  expect(r.status()).toBe(200);
  const item = (await r.json()) as Item;
  await expect(page.getByTestId('s2e4-lego-solution')).toBeVisible();
  return item;
}

const steps = (page: Page) => page.getByTestId('s2e4-lego-step');
const tags = (page: Page, part = '_') => page.getByTestId(`s2e4-lego-part-${part}`).getByTestId('s2e4-lego-step-origin');
/** PO-112: icon không có chữ, đọc theo nhãn trợ năng; đủ `n` icon và tất cả mang đúng tên. */
async function expectIcons(icons: Locator, n: number, name: 'AI soạn' | 'Từ tài liệu') {
  await expect(icons).toHaveCount(n);
  await expect(icons.and(icons.page().getByRole('img', { name, exact: true }))).toHaveCount(n);
  await expect(icons.first()).toHaveAttribute('title', name);
  await expect(icons.first()).toHaveText('');
}
const legend = (page: Page) => page.getByTestId('s2e4-lego-legend');

async function shot(page: Page, info: TestInfo, name: string) {
  const dir = process.env.GEO_SOL_SHOTS;
  if (!dir || info.project.name !== 'ui-chromium') return;
  await page.getByTestId('s2e4-lego-detail').screenshot({ path: `${dir}/${name}.png`, animations: 'disabled' });
}

test('@AC-SOL-S1-01 bài chép từ tài liệu: 9 bước và kết quả mang icon tài liệu, đầu khối không lặp trang (PO-99), câu trạng thái theo đề gốc', async ({ page, request }, info) => {
  const item = await openItem(page, request, 35, info, [D1]);
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText(`Từ tài liệu: ${item.source}`);
  expect(item.source).toMatch(/trang 15(?!\d)/);
  await expect(page.getByTestId('s2e4-lego-source')).toHaveText('Lời giải theo đề gốc');
  await expect(steps(page)).toHaveCount(9);
  expect(await steps(page).evaluateAll((li) => li.map((e) => e.getAttribute('data-sid')))).toEqual(Array.from({ length: 9 }, (_, i) => `s${i + 1}`));
  // 9 bước + 1 kết quả
  await expectIcons(tags(page), 10, 'Từ tài liệu');
  await expect(legend(page)).toHaveText('Từ tài liệu');
  await expect(page.getByText('AI soạn 100%')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-result')).toContainText('Kết quả: C');
  await expect(page.getByTestId('s2e4-lego-steps').locator('.katex').first()).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-count')).toHaveCount(0);
  await shot(page, info, 'that-toan-tai-lieu');
});

test('@AC-SOL-S1-02 bài toàn AI của kho: đầu khối "AI soạn" (không "100%"), mọi bước và kết quả mang icon AI, bộ đếm, không cần bấm tạo lời giải', async ({ page, request }, info) => {
  await openItem(page, request, 35, info, [D2]);
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText('AI soạn');
  await expect(page.getByText('AI soạn 100%')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-source')).toContainText('Lời giải của AI — cần thầy cô kiểm lại');
  await expect(steps(page)).toHaveCount(3);
  await expectIcons(tags(page), 4, 'AI soạn');
  await expect(legend(page)).toHaveText('AI soạn');
  await expect(page.getByTestId('s2e4-lego-count')).toHaveText(/^\d\/3 thầy cô đã kiểm$/);
  await expect(page.getByTestId('s2e4-lego-solve')).toHaveCount(0);
  await shot(page, info, 'that-toan-ai');
});

test('@AC-SOL-S1-03 @AC-SOL-S1-04 bài trộn nhiều ý: ý a–c từ tài liệu, ý d AI soạn', async ({ page, request }, info) => {
  const item = await openItem(page, request, 36, info, [MIXED]);
  expect(item.solutionSource).toBe('ai');
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText(`Từ tài liệu: ${item.source} · lời giải ở trang 33 · có bước AI bổ sung`);
  // PO-100: băng của bài trộn nêu đúng ý AI; bộ đếm giữ nguyên
  await expect(page.getByTestId('s2e4-lego-source')).toHaveText('Có phần AI soạn (ý d) — thầy cô kiểm lại các bước có biểu tượng AI');
  await expect(page.getByTestId('s2e4-lego-count')).toHaveText(/^\d\/3 thầy cô đã kiểm$/);
  // mỗi ý: số bước + 1 kết quả
  for (const [part, n] of [['a', 3], ['b', 2], ['c', 3]] as const) await expectIcons(tags(page, part), n + 1, 'Từ tài liệu');
  await expectIcons(tags(page, 'd'), 6, 'AI soạn');
  await expect(legend(page)).toHaveText('AI soạnTừ tài liệu');
  await expect(page.getByText(/AI soạn \d+%/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /^Ý [a-d]$/ })).toHaveText(['Ý a', 'Ý b', 'Ý c', 'Ý d']);
  await shot(page, info, 'that-tron');

  // điện thoại 390 px: icon cùng hàng với đầu bước, trang không tràn ngang
  await page.setViewportSize({ width: 390, height: 844 });
  // màn đổi thứ tự chat / kết quả chậm một nhịp render sau khi đổi bề rộng (DQ-LEGO-16): chờ đổi xong, rồi đo cả hai
  // hộp trong cùng một khung hình
  await expect(page.locator('.lg-cols > :first-child')).not.toHaveClass(/lg-chat/);
  const { icon, body } = await steps(page).first().evaluate((li) => ({
    icon: li.querySelector('[data-testid="s2e4-lego-step-origin"]')!.getBoundingClientRect().toJSON() as DOMRect,
    body: li.querySelector(':scope > div')!.getBoundingClientRect().toJSON() as DOMRect,
  }));
  expect(icon.x + icon.width).toBeLessThanOrEqual(body.x);
  expect(Math.abs(icon.y - body.y)).toBeLessThan(16);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await shot(page, info, 'that-390');
});

test('@AC-SOL-S1-05 kết quả theo đáp số chốt; phản hồi không có trường nội bộ', async ({ page, request }, info) => {
  const item = await openItem(page, request, 36, info, [D3]);
  await expect(page.getByTestId('s2e4-lego-result')).toContainText('Kết quả: 6');
  expect(JSON.stringify(item)).not.toMatch(/first_?final|"confidence"|"note"|"check"/i);
});

test('kết quả có value trùng text chỉ hiện một lần', async ({ page, request }, info) => {
  await openItem(page, request, 36, info, [SAME]);
  const result = page.getByTestId('s2e4-lego-part-a').getByTestId('s2e4-lego-result');
  await expect(result).toContainText('Kết quả: chứng minh');
  await expect(result).not.toContainText(/chứng minh.*chứng minh|·/);
  await expectIcons(result.getByTestId('s2e4-lego-step-origin'), 1, 'Từ tài liệu');
});

test('PO-110: thẻ lớp ở đầu khối đề và mỗi dòng gợi ý; thiếu trường thì không có thẻ', async ({ page, request }, info) => {
  // đặt sẵn `grades` lên phản hồi thật (gợi ý và bài) để ca không phụ thuộc bảng lớp của kho
  let grades: Record<string, { grades?: number[]; gradesLegacy?: boolean }> = {};
  const set = (x: object, code: string) => ({ ...x, grades: undefined, gradesLegacy: undefined, ...grades[code] });
  await openItem(page, request, 36, info, [D1, D2]);
  await page.unrouteAll({ behavior: 'wait' });
  await page.route('**/api/v1/teacher/lego/sessions', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch();
    const suggestions = [D1, D2].map((code) => set({ code, tier: 1, stem: `Bài ${code}`, parts: [], solutionSource: null }, code));
    await route.fulfill({ response, json: { ...((await response.json()) as object), suggestions } });
  });
  await page.route('**/api/v1/teacher/lego/items/*', async (route) => {
    const response = await route.fetch();
    // trang chuyển đi giữa chừng thì phản hồi bị huỷ: yêu cầu đó không còn ai chờ
    const body = (await response.json().catch(() => null)) as object | null;
    if (body) await route.fulfill({ response, json: set(body, route.request().url().split('/').at(-1)!) });
  });
  const grade = page.getByTestId('s2e4-lego-grade');
  await page.goto('/gv/soan-de');
  await expect(page.getByTestId('s2e4-lego-solution')).toBeVisible();
  await expect(grade).toHaveCount(0);

  grades = { [D1]: { grades: [12], gradesLegacy: true }, [D2]: { grades: [11, 12], gradesLegacy: false } };
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/gv/soan-de');
  await expect(page.getByTestId(`s2e4-lego-item-${D1}`).getByTestId('s2e4-lego-grade')).toHaveText('Lớp 12 · chương trình cũ');
  await expect(page.getByTestId(`s2e4-lego-item-${D2}`).getByTestId('s2e4-lego-grade')).toHaveText('Lớp 11, 12');
  await expect(page.getByTestId('s2e4-lego-detail').getByTestId('s2e4-lego-grade')).toHaveText('Lớp 12 · chương trình cũ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  // yêu cầu còn đang bay khi ca kết thúc thì bỏ qua
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});

test('BUG-S1-04: hệ phương trình có phân số, các dòng không đè nhau', async ({ page, request }, info) => {
  await openItem(page, request, 35, info, ['oxyz-027']);
  await page.evaluate(() => document.fonts.ready);
  const part = page.getByTestId('s2e4-lego-part-a');
  await expect(part.locator('.katex .mfrac').first()).toBeVisible();
  await shot(page, info, 'sol-s1-cases-phan-so');
  // khoảng hở nhỏ nhất (px) giữa hai phân số xếp trên dưới nhau (hộp dàn trang của KaTeX; chưa giãn thì ≈ 0)
  const gap = await part.evaluate((root) => {
    const boxes = [...root.querySelectorAll('.katex-html .mfrac > span > .vlist-t')].map((e) => e.getBoundingClientRect());
    const gaps = boxes.flatMap((a) => boxes.filter((b) => b.top > a.top + 4 && b.left < a.right && a.left < b.right).map((b) => b.top - a.bottom));
    return Math.min(...gaps);
  });
  expect(gap).toBeGreaterThanOrEqual(4);
});

/**
 * Công thức nào cũng đọc được: nằm trọn trong bước (kết quả, khối đề) của nó, hoặc trong vùng cuộn ngang nằm trong
 * chính khối đó. `clipped` = chỗ bị cắt; `scrolls` = số chỗ phải cuộn; `vertical` = khối bị sinh thanh cuộn dọc.
 */
const audit = (page: Page) =>
  page.getByTestId('s2e4-lego-detail').evaluate((root) => {
    const blocks = root.querySelectorAll('[data-testid="s2e4-lego-step"], [data-testid="s2e4-lego-result"], .lg-text');
    const clipped: string[] = [];
    const vertical: string[] = [];
    let scrolls = 0;
    let formulas = 0;
    for (const block of blocks) {
      const scrollers = [block, ...block.querySelectorAll('*')].filter((e) => !e.closest('.katex') && getComputedStyle(e).overflowX === 'auto');
      for (const s of scrollers) if (s.scrollHeight > s.clientHeight + 1) vertical.push(s.textContent!.slice(0, 60));
      for (const f of block.querySelectorAll('.katex-html')) {
        formulas += 1;
        const scroller = scrollers.find((s) => s.contains(f));
        const right = Math.max(...[...f.children].map((c) => c.getBoundingClientRect().right));
        if (right <= (scroller ?? block).getBoundingClientRect().right + 1) continue;
        if (scroller && scroller.scrollWidth > scroller.clientWidth) scrolls += 1;
        else clipped.push(f.textContent!.slice(0, 60));
      }
    }
    return { clipped, vertical, scrolls, formulas };
  });

test('BUG-S1-05: công thức dài không bao giờ bị cắt (cuộn ngang trong chính bước đó)', async ({ page, request }, info) => {
  test.slow();
  let code = LONG[0]!;
  await openItem(page, request, 37, info, [code]);
  await page.route('**/api/v1/teacher/lego/sessions', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch();
    const suggestions = [{ code, tier: 1, stem: `Bài ${code}`, parts: [], solutionSource: null }];
    await route.fulfill({ response, json: { ...((await response.json()) as object), suggestions } });
  });
  const bad: Record<string, unknown> = {};
  let scrolls = 0;
  for (code of LONG) {
    await page.goto('/gv/soan-de');
    await expect(page.getByTestId('s2e4-lego-steps')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const r = await audit(page);
    expect(r.formulas, code).toBeGreaterThan(0);
    scrolls += r.scrolls;
    if (r.clipped.length || r.vertical.length) bad[code] = r;
    if (code === LONG[0]) {
      await shot(page, info, 'sol-s1-cong-thuc-dai');
      // cuộn hết sang phải thì đoạn cuối "= a√2" (chỗ BUG-S1-05 bị mất) nằm trong bước
      const step = page.getByTestId('s2e4-lego-part-a').getByTestId('s2e4-lego-step').nth(4);
      const hidden = await step.evaluate((li) => {
        const box = [...li.querySelectorAll<HTMLElement>(':scope > div')].find((d) => d.scrollWidth > d.clientWidth)!;
        box.scrollLeft = box.scrollWidth;
        const end = [...box.querySelectorAll('.katex-html > *')].at(-1)!.getBoundingClientRect().right;
        return end - box.getBoundingClientRect().right;
      });
      expect(hidden).toBeLessThanOrEqual(1);
      const dir = process.env.GEO_SOL_SHOTS;
      if (dir) await step.screenshot({ path: `${dir}/cuoi-${info.project.name}.png` });
    }
  }
  expect(bad).toEqual({});
  // có công thức thật sự rộng hơn khung thì phép đo mới có nghĩa
  expect(scrolls).toBeGreaterThan(0);
  // điện thoại: bài trong BUG-S1-05 cũng không mất chữ
  await page.setViewportSize({ width: 390, height: 800 });
  code = LONG[0]!;
  await page.goto('/gv/soan-de');
  await expect(page.getByTestId('s2e4-lego-steps')).toBeVisible();
  expect(await audit(page)).toMatchObject({ clipped: [], vertical: [] });
});

test('@AC-SOL-S1-11 thẻ gợi ý không ghi nguồn; "Dùng bài": tài liệu giữ nhãn đề gốc, bài trộn thành lời giải AI', async ({ page, request }, info) => {
  const use = async (code: string, others: string[], label: RegExp) => {
    const item = await openItem(page, request, 37, info, [code, ...others]);
    for (const c of [code, ...others]) await expect(page.getByTestId(`s2e4-lego-item-${c}`)).not.toContainText(/Từ tài liệu|đề gốc/);
    const done = page.waitForResponse((r) => r.url().endsWith('/use'));
    await page.getByTestId('s2e4-lego-use').click();
    const r = await done;
    expect(r.status()).toBe(200);
    const { draft } = (await r.json()) as { draft: { solution: string; solutionSource: string } };
    expect(draft.solution).toBe(item.solution);
    await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
    await expect(page.getByTestId('s2e4-lego-source').last()).toContainText(label);
    await page.unrouteAll({ behavior: 'wait' });
    return draft.solutionSource;
  };
  expect(await use(D1, [D2], /^Lời giải theo đề gốc$/)).toBe('nguon');
  // bản nháp chưa có thẻ từng bước (S5, S6): bài trộn nói "cả lời giải" (PO-121)
  expect(await use(MIXED, [D2], new RegExp(`^${MIXED_DRAFT}$`))).toBe('ai');
});

test('@AC-SOL-S1-12 không phải giáo viên thì không đọc được lời giải', async ({ request }, info) => {
  const teacher = await tokenFor(request, teacherLib(35, info), ORG_LIB);
  expect((await request.get(`${BASE}/items/${D1}`, { headers: bearer(teacher) })).status()).toBe(200);
  const minted = await request.post(`${BASE.replace('/api/v1/teacher/lego', '')}/dev/token`, {
    data: { orgId: ORG_LIB, userId: teacherLib(35, info), role: 'STUDENT' },
  });
  expect(minted.status()).toBe(200);
  const r = await request.get(`${BASE}/items/${D1}`, { headers: bearer(((await minted.json()) as { token: string }).token) });
  expect(r.status()).toBe(403);
  expect(await r.text()).not.toMatch(/solutionParts|Từ tài liệu|sid/);
});

test('PO-118 ví dụ 11 (CR-S4-23): đầu khối bản nháp từ bài kho ghi nguồn theo bước, không tên tài liệu và trang', async ({ page, request }, info) => {
  for (const [code, origin, head, banner] of [
    ['lop11-056', 'mixed', 'Từ tài liệu · có bước AI bổ sung', MIXED_DRAFT],
    [D1, 'source', 'Từ tài liệu', 'Lời giải theo đề gốc'],
  ] as const) {
    await openItem(page, request, 37, info, [code, D2]);
    // PO-121 ví dụ 5 (đối chứng): băng của bài kho trộn giữ câu PO-100
    if (origin === 'mixed') await expect(page.getByTestId('s2e4-lego-source')).toHaveText(/^Có phần AI soạn.*thầy cô kiểm lại các bước có biểu tượng AI$/);
    const done = page.waitForResponse((r) => r.url().endsWith('/use'));
    await page.getByTestId('s2e4-lego-use').click();
    const r = await done;
    expect(r.status()).toBe(200);
    expect(((await r.json()) as { draft: { solutionOrigin: string } }).draft.solutionOrigin).toBe(origin);
    await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
    await expect(page.getByTestId('s2e4-lego-origin').last()).toHaveText(head);
    const label = page.getByTestId('s2e4-lego-source').last();
    await expect(label).toHaveText(banner);
    await page.unrouteAll({ behavior: 'wait' });
    if (origin !== 'mixed') continue;
    await expect(label).toHaveClass(/\bai\b/);
    await expect(page.getByTestId('s2e4-lego-draft')).not.toContainText('Lời giải của AI');
    await figureShot(page, info, 'that-nhap-tu-bai-tron');
    // PO-121 ví dụ 1 ở 390 px: câu băng được xuống dòng, trang không tràn ngang
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.lg-cols > :first-child')).not.toHaveClass(/lg-chat/);
    await expect(label).toBeVisible();
    await expect(label).toHaveText(banner);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await figureShot(page, info, 'that-nhap-tu-bai-tron-390');
    await page.setViewportSize({ width: 1280, height: 720 });
  }
});

/**
 * Lượt báo sai tính chung mọi trường theo chữ lời giải và còn lại đến lượt nạp seed sau: mỗi trình duyệt báo một bài trộn
 * riêng, không ca nào khác đọc băng của các bài này.
 */
const REPORTED: Record<string, string> = { 'ui-chromium': 'l11d7-62', 'ui-webkit': 'ck5-o58', 'ui-iphone': 'ck5-o61' };

test('PO-121 ví dụ 4: "Báo sai" trên bản nháp trộn thì băng báo sai thắng, đầu khối giữ nguyên', async ({ page, request }, info) => {
  await openItem(page, request, 38, info, [REPORTED[info.project.name]!, D2]);
  let response = page.waitForResponse((r) => r.url().endsWith('/use'));
  await page.getByTestId('s2e4-lego-use').click();
  expect((await response).status()).toBe(200);
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
  const source = page.getByTestId('s2e4-lego-source').last();
  const head = page.getByTestId('s2e4-lego-origin').last();
  await expect(source).toHaveText(MIXED_DRAFT);
  await expect(head).toHaveText('Từ tài liệu · có bước AI bổ sung');
  response = page.waitForResponse((r) => r.url().endsWith('/solutions/check'));
  await page.getByTestId('s2e4-lego-report').last().click();
  expect((await response).status()).toBe(200);
  await expect(source).toHaveText('Có thầy cô báo sai, cần kiểm lại');
  await expect(head).toHaveText('Từ tài liệu · có bước AI bổ sung');
});

test('CR-S4-28 (AC-S4-107, 136): bản lưu từ bài trộn ghi nguồn theo bước, không tên nguồn; "Dùng bài" trên bản lưu giữ đầu khối', async ({ page, request }, info) => {
  const HEAD = 'Từ tài liệu · có bước AI bổ sung';
  const done = (path: string) => page.waitForResponse((r) => r.url().endsWith(path));
  const code = await ownCopy(page, request, 39, info, 'lop11-056');
  expect(code).toMatch(/^gv-/);

  await openItem(page, request, 39, info, [code, D2]);
  const head = page.getByTestId('s2e4-lego-origin');
  const source = page.getByTestId('s2e4-lego-source');
  await expect(head).toHaveText(HEAD);
  // bản lưu là chữ liền, không icon từng bước: băng theo PO-121
  await expect(page.getByTestId('s2e4-lego-step-origin')).toHaveCount(0);
  await expect(source).toHaveText(MIXED_DRAFT);
  await figureShot(page, info, 'that-ban-luu-tu-bai-tron');
  const response = done('/use');
  await page.getByTestId('s2e4-lego-use').click();
  expect((await response).status()).toBe(200);
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
  await expect(head.last()).toHaveText(HEAD);
  await expect(source.last()).toHaveText(MIXED_DRAFT);
});

const NO_ANSWER = 'Bài không có đáp số chung — thầy cô xem kết quả trong lời giải.';
const MOCK_TAG = 'AI soạn (giả lập)';

test('PO-124 điểm 1 (BUG-S4-06): bài không có đáp số chung vẫn chốt được, nói ở chỗ ô đáp số; bài có đáp số thì không', async ({ page, request }, info) => {
  const use = async (code: string) => {
    await openItem(page, request, 33, info, [code, D2]);
    const used = page.waitForResponse((r) => r.url().endsWith('/use'));
    await page.getByTestId('s2e4-lego-use').click();
    expect((await used).status()).toBe(200);
    await page.unrouteAll({ behavior: 'wait' });
    const draft = page.getByTestId('s2e4-lego-draft');
    await expect(draft).toBeVisible();
    // bài lấy từ kho không mang thẻ AI giả lập (chỉ bản nháp "Tạo mới với AI")
    await expect(draft.getByText(MOCK_TAG)).toHaveCount(0);
    return draft;
  };
  const withAnswer = await use('lop11-056');
  await expect(withAnswer.getByTestId('s2e4-lego-answer')).toBeVisible();
  await expect(page.getByText(NO_ANSWER)).toHaveCount(0);

  const draft = await use('bs1-0');
  await expect(draft.getByTestId('s2e4-lego-no-answer')).toHaveText(NO_ANSWER);
  await expect(draft.getByTestId('s2e4-lego-answer')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-solve')).toHaveCount(0);
  const saved = page.waitForResponse((r) => r.url().endsWith('/save'));
  await page.getByTestId('s2e4-lego-finalize').click();
  expect((await saved).status()).toBe(200);
  await expect(page.getByTestId('s2e4-lego-saved')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-no-answer')).toHaveText(NO_ANSWER);
});

test('PO-124 điểm 2: đáp số của bản lưu nguyên văn bài tài liệu ghi "máy chưa kiểm"; bài kho giữ nguyên', async ({ page, request }, info) => {
  const code = await ownCopy(page, request, 32, info, D1);
  expect(code).toMatch(/^gv-/);
  const answer = page.getByTestId('s2e4-lego-detail').getByTestId('s2e4-lego-answer');
  await openItem(page, request, 32, info, [code, D2]);
  await expect(answer).toContainText('Đáp số (máy chưa kiểm):');
  await expect(answer).toHaveClass(/unchecked/);
  await page.unrouteAll({ behavior: 'wait' });
  await openItem(page, request, 32, info, [D1, D2]);
  await expect(answer).not.toContainText('máy chưa kiểm');
  await expect(answer).not.toHaveClass(/unchecked/);
});

/** Chữ cờ lấy từ bảng của màn (`solution.ts`). */
const flagText = (code: string) => draftFlags({ warnings: [code] }).lines[0]!;
const NOT_STORED = 'Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở "Tìm đề" vẫn giữ đáp số và lời giải cũ; dòng "Đề ghi" ở "Soát lời giải" có thể đã đổi, thầy cô kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt.';

async function useItem(page: Page, request: APIRequestContext, tc: number, info: TestInfo, code: string) {
  await openItem(page, request, tc, info, [code, D2]);
  const used = page.waitForResponse((r) => r.url().endsWith('/use'));
  await page.getByTestId('s2e4-lego-use').click();
  expect((await used).status()).toBe(200);
  await page.unrouteAll({ behavior: 'wait' });
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
}

/** Nhờ chat đổi đáp số của bản nháp rồi nhận đề xuất. */
async function changeAnswer(page: Page, value: string) {
  const done = (path: string) => page.waitForResponse((r) => r.url().endsWith(path));
  let response = done('/messages');
  await page.getByTestId('s2e4-lego-input').fill(`sửa đáp số thành ${value}`);
  await page.getByTestId('s2e4-lego-send').click();
  expect((await response).status()).toBe(200);
  response = done('/accept');
  await page.getByTestId('s2e4-accept').click();
  expect((await response).status()).toBe(200);
  await expect(page.getByTestId('s2e4-lego-draft').getByTestId('s2e4-lego-answer')).toContainText(value);
}

async function finalizeDraft(page: Page): Promise<number> {
  const saved = page.waitForResponse((r) => r.url().endsWith('/save'));
  await page.getByTestId('s2e4-lego-finalize').click();
  return (await saved).status();
}

for (const [code, flag, noAnswerLine, tc] of [
  ['oxd5-116', 'de-thieu-du-kien', false, 30],
  ['l11d4-108', 'de-mau-thuan', true, 29],
] as const) {
  test(`PO-125 điểm 1 (CR-S4-34): bản nháp ${code} và màn sau chốt mang dòng cờ "${flag}"`, async ({ page, request }, info) => {
    await useItem(page, request, tc, info, code);
    const flags = page.getByTestId('s2e4-lego-draft-flags');
    await expect(flags).toHaveText(flagText(flag));
    await expect(page.getByTestId('s2e4-lego-no-answer')).toHaveCount(noAnswerLine ? 1 : 0);
    expect(await finalizeDraft(page)).toBe(200);
    await expect(page.getByTestId('s2e4-lego-saved')).toBeVisible();
    await expect(flags).toHaveText(flagText(flag));
    await expect(page.getByTestId('s2e4-lego-no-answer')).toHaveCount(noAnswerLine ? 1 : 0);
  });
}

test('PO-125 điểm 1: bài không mang cờ thì bản nháp không có dòng cờ', async ({ page, request }, info) => {
  await useItem(page, request, 28, info, D1);
  await expect(page.getByTestId('s2e4-lego-draft-flags')).toHaveCount(0);
});

test('PO-125 điểm 1, PO-107: bản nháp lop11-056 mang dòng đáp án in, dòng này thay dòng nghi', async ({ page, request }, info) => {
  await useItem(page, request, 28, info, 'lop11-056');
  // phần chữ cố định quanh đáp án in, lấy từ `warningLines`
  const [before, after] = warningLines([], '\u0000')[0]!.split('\u0000') as [string, string];
  const flags = page.getByTestId('s2e4-lego-draft-flags');
  await expect(flags).toContainText(before.trim());
  await expect(flags).toContainText(after.replace(/^\.\s*/, ''));
  await expect(flags).not.toContainText(flagText('nghi-dap-an-nguon-sai'));
});

test('PO-125 điểm 2, 6 (BUG-S4-12, NG-14): bản lưu của mình chỉ đổi đáp số rồi chốt thì báo chưa lưu, vẫn ở bản nháp', async ({ page, request }, info) => {
  test.slow();
  // lượt đầu lưu bản có đáp số 80°; lượt hai y hệt (không gì khác bản lưu) trả mã `gv-…` (`duplicate.code`)
  const saveOwn = async () => {
    await useItem(page, request, 27, info, 'lop11-021');
    await changeAnswer(page, '80°');
    const saved = page.waitForResponse((r) => r.url().endsWith('/save'));
    await page.getByTestId('s2e4-lego-finalize').click();
    return ((await (await saved).json()) as { duplicate?: { code: string } | null }).duplicate?.code;
  };
  const code = (await saveOwn()) ?? (await saveOwn());
  expect(code).toMatch(/^gv-/);

  await useItem(page, request, 27, info, code!);
  const answer = page.getByTestId('s2e4-lego-draft').getByTestId('s2e4-lego-answer');
  await expect(answer).toContainText('Đáp số (máy chưa kiểm):');
  await changeAnswer(page, '70°');
  expect(await finalizeDraft(page)).toBe(409);
  await expect(page.getByTestId('s2e4-lego-error')).toContainText(NOT_STORED);
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
  await expect(answer).toContainText('70°');
  await expect(page.getByTestId('s2e4-lego-saved')).toHaveCount(0);
});

const FIGURE = 'Đề gốc có hình vẽ; app chưa hiện hình của tài liệu.';

/** Dòng báo đứng ngay trên chữ đề trong thẻ `card`, không có ảnh của tài liệu (AC-S4-97, 99, 102). */
async function expectFigureNotice(card: Locator) {
  const line = card.getByTestId('s2e4-lego-figure-notice');
  await expect(line).toHaveText(FIGURE);
  await expect(line).toBeVisible();
  const above = (await line.boundingBox())!;
  const statement = (await card.locator('.lg-text').first().boundingBox())!;
  expect(above.y + above.height).toBeLessThanOrEqual(statement.y);
  await expect(card.locator('img')).toHaveCount(0);
}

async function figureShot(page: Page, info: TestInfo, name: string) {
  const dir = process.env.GEO_LOC_SHOTS;
  if (dir && info.project.name === 'ui-chromium') await page.screenshot({ path: `${dir}/${name}.png`, animations: 'disabled', fullPage: true });
}

test('PO-119 điểm 1 (AC-S4-97, 99…102): bài có hình báo trên chữ đề ở bài đang mở và bản nháp; sửa đề thì mất, hoàn tác thì hiện lại', async ({ page, request }, info) => {
  await openItem(page, request, 36, info, ['bs2-63', D2]);
  const detail = page.getByTestId('s2e4-lego-detail');
  await expectFigureNotice(detail);
  await expect(page.getByTestId('s2e4-lego-item-bs2-63')).not.toContainText(FIGURE);
  await figureShot(page, info, 'that-dong-bao-hinh');
  const done = (path: string) => page.waitForResponse((r) => r.url().endsWith(path));
  let response = done('/use');
  await page.getByTestId('s2e4-lego-use').click();
  expect((await response).status()).toBe(200);
  const draft = page.getByTestId('s2e4-lego-draft');
  await expectFigureNotice(draft);

  await page.getByTestId('s2e4-lego-input').fill('thêm câu tính thể tích');
  response = done('/messages');
  await page.getByTestId('s2e4-lego-send').click();
  expect((await response).status()).toBe(200);
  response = done('/accept');
  await page.getByTestId('s2e4-accept').click();
  expect((await response).status()).toBe(200);
  await expect(draft).toContainText('Tính thể tích');
  await expect(draft.getByTestId('s2e4-lego-figure-notice')).toHaveCount(0);

  response = done('/undo');
  await page.getByTestId('s2e4-lego-undo').click();
  expect((await response).status()).toBe(200);
  await expectFigureNotice(draft);
});

test('PO-119 điểm 1 (AC-S4-98): lop11-056 không có cờ thì không có dòng báo hình', async ({ page, request }, info) => {
  await openItem(page, request, 36, info, ['lop11-056', D2]);
  await expect(page.getByTestId('s2e4-lego-figure-notice')).toHaveCount(0);
  const response = page.waitForResponse((r) => r.url().endsWith('/use'));
  await page.getByTestId('s2e4-lego-use').click();
  expect((await response).status()).toBe(200);
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-figure-notice')).toHaveCount(0);
});

test('PO-119 điểm 1 (AC-S4-103): 390 px, dòng báo hình thấy ngay, không tràn ngang', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openItem(page, request, 36, info, ['bs2-63', D2]);
  const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expectFigureNotice(page.getByTestId('s2e4-lego-detail'));
  await noOverflow();
  await figureShot(page, info, 'that-dong-bao-hinh-390');
  const response = page.waitForResponse((r) => r.url().endsWith('/use'));
  await page.getByTestId('s2e4-lego-use').click();
  expect((await response).status()).toBe(200);
  await expectFigureNotice(page.getByTestId('s2e4-lego-draft'));
  await noOverflow();
});
