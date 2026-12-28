import type { APIRequestContext, Page, TestInfo } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { bearer, ok, ORG_LIB, signIn, teacherLib, tokenFor } from './s2e4.ts';
import { BASE, EXAMPLE, EXAMPLE_ASK, importCatalog, openSession, say as apiSay } from './lego.ts';

/**
 * PO-110 (SOL-PROVENANCE-PO, bảng "Lọc theo lớp ở màn soạn đề"): 9 ví dụ trên máy chủ thật, AI giả lập. Không khoá số bài.
 * `GEO_LOC_SHOTS=<thư mục>`: lưu ảnh `that-loc-*.png`.
 */
test.beforeEach(async ({ request }) => {
  await importCatalog(request);
});

const EMPTY = 'mặt cầu ngoại tiếp hình chóp, khối 11';
const GRADE10 = 'Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.';

const open = async (page: Page, request: APIRequestContext, tc: number, info: TestInfo) => {
  await signIn(page, request, teacherLib(tc, info), '/gv/soan-de', ORG_LIB);
  await expect(page.getByTestId('s2e4-lego')).toBeVisible();
};

interface Answer {
  layers: Array<{ facet: string; code: string }>;
  next: { options: Array<{ name: string; items?: number }> } | null;
  suggestions: Array<{ code: string; grades?: number[] | null }>;
  saved: { docId: string } | null;
}

/** Làm một việc trên màn và trả phản hồi (200) của lệnh ghi tương ứng. */
async function answered(page: Page, urlEnd: string, action: () => Promise<void>): Promise<Answer> {
  const done = page.waitForResponse((r) => r.url().endsWith(urlEnd) && r.request().method() !== 'GET');
  await action();
  const r = await done;
  expect(r.status()).toBe(200);
  return (await r.json()) as Answer;
}

const say = (page: Page, text: string) =>
  answered(page, '/messages', async () => {
    await page.getByTestId('s2e4-lego-input').fill(text);
    await page.getByTestId('s2e4-lego-send').click();
  });

const gradeTag = (page: Page) => page.getByTestId('s2e4-lego-tag-G');
const gradeButtons = (page: Page) => page.getByTestId('s2e4-lego-grade-options').getByRole('button');
const rows = (page: Page) => page.locator('[data-testid^="s2e4-lego-item-"]');
const grades = (s: Answer) => s.suggestions.map((x) => x.grades ?? []);

async function shot(page: Page, info: TestInfo, name: string) {
  const dir = process.env.GEO_LOC_SHOTS;
  if (!dir || info.project.name !== 'ui-chromium') return;
  await page.screenshot({ path: `${dir}/that-loc-${name}.png`, animations: 'disabled', fullPage: true });
}

test('PO-110 ví dụ 1, 3, 6: gõ lớp thành thẻ lọc, gõ lớp khác thì thay, bấm thẻ để đổi hoặc bỏ', async ({ page, request }, info) => {
  await open(page, request, 34, info);
  const one = await say(page, 'lớp 11');
  await expect(gradeTag(page)).toContainText('Lớp 11');
  await expect(page.getByTestId('s2e4-lego-question')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-unknown')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-grade-options')).toHaveCount(0);
  expect(one.next!.options.length).toBeGreaterThan(0);
  for (const o of one.next!.options) expect(o.items, o.name).toBeGreaterThan(0);

  const twelve = await say(page, 'toán 12');
  await expect(gradeTag(page)).toContainText('Lớp 12');
  await expect(page.getByTestId('s2e4-lego-tag-G')).toHaveCount(1);
  expect(twelve.layers.filter((l) => l.facet === 'G').map((l) => l.code)).toEqual(['G.12']);
  expect(twelve.next!.options.map((o) => o.name).join('|')).not.toContain('Góc giữa hai mặt phẳng');
  for (const o of twelve.next!.options) expect(o.items, o.name).toBeGreaterThan(0);

  await gradeTag(page).click();
  await answered(page, '/layers', () => page.getByRole('button', { name: 'Lớp 11', exact: true }).click());
  await expect(gradeTag(page)).toContainText('Lớp 11');
  await gradeTag(page).click();
  const off = await answered(page, '/layers', () => page.getByRole('button', { name: 'Bỏ điều kiện này' }).click());
  expect(off.layers.some((l) => l.facet === 'G')).toBe(false);
  await expect(gradeTag(page)).toHaveCount(0);
});

test('PO-110 ví dụ 2, 7: điều kiện kèm lớp chỉ ra bài lớp đó; "lớp 10" chỉ trả lời, thẻ và danh sách giữ nguyên', async ({ page, request }, info) => {
  await open(page, request, 34, info);
  const found = await say(page, 'thể tích khối chóp lớp 11');
  await expect(gradeTag(page)).toContainText('Lớp 11');
  await expect(page.getByTestId('s2e4-lego-tag-C')).toBeVisible();
  expect(found.suggestions.length).toBeGreaterThan(1);
  for (const g of grades(found)) expect(g).toContain(11);
  await expect(rows(page).getByTestId('s2e4-lego-grade')).toHaveCount(found.suggestions.length);
  for (const chip of await rows(page).getByTestId('s2e4-lego-grade').allTextContents()) expect(chip).toContain('11');
  await shot(page, info, 'the-va-danh-sach');

  const before = await rows(page).evaluateAll((li) => li.map((e) => e.getAttribute('data-testid')));
  const after = await say(page, 'lớp 10');
  await expect(page.getByTestId('s2e4-lego-thread')).toContainText(GRADE10);
  await expect(page.getByTestId('s2e4-lego-grade-ten')).toHaveCount(0);
  await expect(gradeTag(page)).toContainText('Lớp 11');
  await expect(page.getByText('Lớp 10', { exact: true })).toHaveCount(0);
  expect(after.layers).toEqual(found.layers);
  expect(await rows(page).evaluateAll((li) => li.map((e) => e.getAttribute('data-testid')))).toEqual(before);
  await shot(page, info, 'lop-10');

  // màn hẹp: khối trao đổi gấp lại, câu trả lời vẫn thấy
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId('s2e4-lego-grade-ten')).toHaveText(GRADE10);
});

test('PO-110 ví dụ 4, 5: lọc lớp mà 0 bài giữ thẻ và đưa ba nút; "Đổi điều kiện", "Bỏ lọc lớp" làm đúng việc', async ({ page, request }, info) => {
  await open(page, request, 40, info);
  const none = await say(page, EMPTY);
  const card = page.getByTestId('s2e4-lego-grade-empty');
  await expect(card).toContainText('Chưa có bài lớp 11 khớp các điều kiện này.');
  await expect(card.getByRole('button')).toHaveText(['Bỏ lọc lớp', 'Đổi điều kiện', 'Tạo mới với AI']);
  await expect(gradeTag(page)).toContainText('Lớp 11');
  expect(none.suggestions).toEqual([]);
  await expect(page.getByTestId('s2e4-lego-detail')).toHaveCount(0);
  await shot(page, info, '0-bai');

  await page.setViewportSize({ width: 390, height: 1400 });
  await expect(card).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await shot(page, info, '390-0-bai');
  await page.setViewportSize({ width: 1280, height: 720 });

  let writes = 0;
  page.on('request', (r) => {
    if (r.url().includes('/teacher/lego/') && r.method() !== 'GET') writes++;
  });
  await card.getByRole('button', { name: 'Đổi điều kiện' }).click();
  await expect(page.getByTestId('s2e4-lego-input')).toBeFocused();
  expect(writes).toBe(0);

  // "Tạo mới với AI" gọi đúng lệnh tạo (chặn ở mạng: AI giả lập không có đề mẫu cho điều kiện này)
  await page.route('**/lego/sessions/*/create', (route) => route.abort());
  const asked = page.waitForRequest((r) => r.url().endsWith('/create') && r.method() === 'POST');
  await card.getByRole('button', { name: 'Tạo mới với AI' }).click();
  await asked;
  await expect(page.getByTestId('s2e4-lego-error')).toBeVisible();

  const all = await answered(page, '/layers', () => card.getByRole('button', { name: 'Bỏ lọc lớp' }).click());
  await expect(gradeTag(page)).toHaveCount(0);
  await expect(card).toHaveCount(0);
  // các thẻ khác giữ nguyên (danh sách `choices` của thẻ thì tính lại theo kho đã bỏ lọc)
  const codes = (a: Answer) => a.layers.map((l) => `${l.facet}=${l.code}`);
  expect(codes(all)).toEqual(codes(none).filter((c) => !c.startsWith('G=')));
  await expect(page.getByTestId('s2e4-lego-detail').getByTestId('s2e4-lego-grade')).toHaveText('Lớp 12 · chương trình cũ');
  await expect(gradeButtons(page).first()).toBeVisible();
});

test('PO-110 ví dụ 8: "cạnh 12" không phải lớp; hai nút lớp ở hàng riêng, không thay câu hỏi; 390 px không tràn', async ({ page, request }, info) => {
  await open(page, request, 40, info);
  const s = await say(page, 'hình chóp đáy hình vuông cạnh 12');
  expect(s.layers.some((l) => l.facet === 'G')).toBe(false);
  await expect(gradeTag(page)).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Lọc theo lớp' }).getByRole('button')).toHaveText(['Lớp 11', 'Lớp 12']);
  await expect(page.getByTestId('s2e4-lego-question')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-options').getByRole('button').first()).toBeVisible();
  await shot(page, info, 'hai-nut-lop');

  await page.setViewportSize({ width: 390, height: 1400 }); // cao để thanh đáy không che ảnh
  await expect(gradeButtons(page)).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await shot(page, info, '390');
  const picked = await answered(page, '/layers', () => gradeButtons(page).first().click());
  expect(picked.layers.find((l) => l.facet === 'G')?.code).toBe('G.11');
  await expect(gradeTag(page)).toContainText('Lớp 11');
  await expect(page.getByTestId('s2e4-lego-grade-options')).toHaveCount(0);
  await shot(page, info, '390-the');
});

test('PO-110 ví dụ 9: "Tạo mới với AI" khi lọc lớp 11, chốt thì bài mang lớp theo nhãn của nó, lọc lớp 12 không ra', async ({ page, request }, info) => {
  const user = teacherLib(36, info);
  await open(page, request, 36, info);
  // AI giả lập chỉ dựng được đề theo ví dụ chuẩn (góc giữa hai mặt phẳng trên hình chóp: lớp 11)
  await say(page, `${EXAMPLE} Lớp 11.`);
  await say(page, EXAMPLE_ASK);
  await answered(page, '/create', () => page.getByTestId('s2e4-lego-create').first().click());
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
  await expect(gradeTag(page)).toContainText('Lớp 11');
  const { saved } = await answered(page, '/save', () => page.getByTestId('s2e4-lego-finalize').click());

  expect(saved).not.toBeNull();

  // mã `gv-…` lấy từ chính danh sách gợi ý khi tìm lại với "Lớp 11"
  const token = await tokenFor(request, user, ORG_LIB);
  const find = async (grade: number) => {
    const s = await openSession(request, token);
    await apiSay(request, token, s.id, `${EXAMPLE} Lớp ${grade}.`);
    return (await apiSay(request, token, s.id, EXAMPLE_ASK)).suggestions.map((x) => x.code);
  };
  const own = (await find(11)).find((c) => c.startsWith('gv-'));
  expect(own).toBeTruthy();
  const item = await ok<{ grades: number[] }>(await request.get(`${BASE}/items/${own}`, { headers: bearer(token) }));
  expect(item.grades).toEqual([11]);
  expect(await find(12)).not.toContain(own);
});
