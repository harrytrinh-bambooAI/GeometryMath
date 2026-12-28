import type { APIRequestContext, Page, TestInfo } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { bearer, ORG_LIB, signIn, teacherLib, tokenFor } from './s2e4.ts';
import { BASE, importCatalog } from './lego.ts';

/**
 * SOL-S1 (artifacts/GEO/work/lego/SOL-STORIES.md): lời giải chia bước, thẻ nguồn ở từng bước và kết quả, trên dữ
 * liệu thật của kho. Danh sách gợi ý của phiên được thay bằng đúng bài cần xem; bài, lời giải và "Dùng bài" là máy
 * chủ thật. `GEO_SOL_SHOTS=<thư mục>`: lưu ảnh 3 trạng thái cho Designer / chủ sản phẩm.
 */
const D1 = 'lop11c7-ttsv-p15-vd16';
const D2 = 'thithu-2025-haugiang1-tn4';
const MIXED = 'l11d4-15';
const D3 = 'thithu-2025-ninhbinh2-tln3';
/** Ý a: kết quả có `value` và `text` cùng là "chứng minh". */
const SAME = 'cd6-kn33-22';

test.beforeEach(async ({ request }) => {
  await importCatalog(request);
});

interface Item {
  source: string;
  sourcePage: number | null;
  solutionSource: string;
  solution: string;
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

async function shot(page: Page, info: TestInfo, name: string) {
  const dir = process.env.GEO_SOL_SHOTS;
  if (!dir || info.project.name !== 'ui-chromium') return;
  await page.getByTestId('s2e4-lego-detail').screenshot({ path: `${dir}/${name}.png`, animations: 'disabled' });
}

test('@AC-SOL-S1-01 bài chép từ tài liệu: 9 bước và kết quả "Từ tài liệu", đầu khối không lặp trang (PO-99), câu trạng thái theo đề gốc', async ({ page, request }, info) => {
  const item = await openItem(page, request, 35, info, [D1]);
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText(`Từ tài liệu: ${item.source}`);
  expect(item.source).toMatch(/trang 15(?!\d)/);
  await expect(page.getByTestId('s2e4-lego-source')).toHaveText('Lời giải theo đề gốc');
  await expect(steps(page)).toHaveCount(9);
  expect(await steps(page).evaluateAll((li) => li.map((e) => e.getAttribute('data-sid')))).toEqual(Array.from({ length: 9 }, (_, i) => `s${i + 1}`));
  // 9 bước + 1 kết quả
  await expect(tags(page)).toHaveText(Array(10).fill('Từ tài liệu'));
  await expect(page.getByTestId('s2e4-lego-result')).toContainText('Kết quả: C');
  await expect(page.getByTestId('s2e4-lego-steps').locator('.katex').first()).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-count')).toHaveCount(0);
  await shot(page, info, 'sol-s1-toan-tai-lieu');
});

test('@AC-SOL-S1-02 bài AI soạn: mọi bước và kết quả "AI soạn", bộ đếm, không cần bấm tạo lời giải', async ({ page, request }, info) => {
  await openItem(page, request, 35, info, [D2]);
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText('AI soạn');
  await expect(page.getByTestId('s2e4-lego-source')).toContainText('Lời giải của AI — cần thầy cô kiểm lại');
  await expect(steps(page)).toHaveCount(3);
  await expect(tags(page)).toHaveText(Array(4).fill('AI soạn'));
  await expect(page.getByTestId('s2e4-lego-count')).toHaveText(/^\d\/3 thầy cô đã kiểm$/);
  await expect(page.getByTestId('s2e4-lego-solve')).toHaveCount(0);
  await shot(page, info, 'sol-s1-toan-ai');
});

test('@AC-SOL-S1-03 @AC-SOL-S1-04 bài trộn nhiều ý: ý a–c từ tài liệu, ý d AI soạn', async ({ page, request }, info) => {
  const item = await openItem(page, request, 36, info, [MIXED]);
  expect(item.solutionSource).toBe('ai');
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText(`Từ tài liệu: ${item.source} · lời giải ở trang 33 · có bước AI bổ sung`);
  // PO-100: băng của bài trộn nêu đúng ý AI; bộ đếm giữ nguyên
  await expect(page.getByTestId('s2e4-lego-source')).toHaveText('Có phần AI soạn (ý d) — thầy cô kiểm lại các bước gắn thẻ "AI soạn"');
  await expect(page.getByTestId('s2e4-lego-count')).toHaveText(/^\d\/3 thầy cô đã kiểm$/);
  // mỗi ý: số bước + 1 kết quả
  for (const [part, n] of [['a', 3], ['b', 2], ['c', 3]] as const) await expect(tags(page, part)).toHaveText(Array(n + 1).fill('Từ tài liệu'));
  await expect(tags(page, 'd')).toHaveText(Array(6).fill('AI soạn'));
  await expect(page.getByRole('heading', { name: /^Ý [a-d]$/ })).toHaveText(['Ý a', 'Ý b', 'Ý c', 'Ý d']);
  await shot(page, info, 'sol-s1-tron-nhieu-y');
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
  await expect(result.getByTestId('s2e4-lego-step-origin')).toHaveText('Từ tài liệu');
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
  // bản nháp chưa có thẻ từng bước (S5, S6) nên vẫn là câu chung của lời giải AI
  expect(await use(MIXED, [D2], /Lời giải của AI/)).toBe('ai');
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
