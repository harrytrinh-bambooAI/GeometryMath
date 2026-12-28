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
  next: { facet: string; question: string; options: Array<{ name: string; items?: number }> } | null;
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
  for (const o of twelve.next!.options) expect(o.items, o.name).toBeGreaterThan(0);
  // CR-S4-05 (c): lựa chọn ĐẠI LƯỢNG chỉ có sau khi đã chọn hình chóp; "góc giữa hai mặt phẳng" là của lớp 11
  const quantities = await say(page, 'hình chóp đáy hình vuông');
  expect(quantities.next!.facet).toBe('C');
  expect(quantities.next!.options.length).toBeGreaterThan(0);
  expect(quantities.next!.options.map((o) => o.name).join('|')).not.toContain('Góc giữa hai mặt phẳng');
  for (const o of quantities.next!.options) expect(o.items, o.name).toBeGreaterThan(0);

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

const LESSON_11_12 = 'Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.';

test('AC-S4-18 (CR-S4-01): "hình chóp" rồi bấm nút "Lớp 11" thì câu hỏi về hình còn nguyên', async ({ page, request }, info) => {
  await open(page, request, 37, info);
  const asked = await say(page, 'hình chóp');
  expect(asked.next!.facet).toBe('H');
  const picked = await answered(page, '/layers', () => gradeButtons(page).filter({ hasText: 'Lớp 11' }).click());
  await expect(gradeTag(page)).toContainText('Lớp 11');
  expect(picked.next!.facet).toBe('H');
  expect(picked.next!.question).toBe(asked.next!.question);
  await expect(page.getByTestId('s2e4-lego-question')).toContainText(asked.next!.question);
});

for (const [first, reply, tc] of [
  ['lớp 10', GRADE10, 38],
  ['lớp 11 và 12', LESSON_11_12, 39],
] as const) {
  test(`PO-115, PO-116 (CR-S4-11): "${first}" là tin đầu tiên được trả lời đúng, không có thẻ "chưa nhận ra hình"`, async ({ page, request }, info) => {
    await open(page, request, tc, info);
    await say(page, first);
    await expect(page.getByTestId('s2e4-lego-thread')).toContainText(reply);
    await expect(page.getByTestId('s2e4-lego-unknown')).toHaveCount(0);
    await expect(gradeTag(page)).toHaveCount(0);
    await shot(page, info, first === 'lớp 10' ? 'lop-10-cau-dau' : 'hai-lop-cau-dau');

    // CR-S4-10: màn hẹp bày câu báo của lượt vừa gửi, làm việc khác thì hết
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId('s2e4-lego-grade-ten')).toHaveText(reply);
    await answered(page, '/layers', () => gradeButtons(page).filter({ hasText: 'Lớp 11' }).click());
    await expect(gradeTag(page)).toContainText('Lớp 11');
    await expect(page.getByTestId('s2e4-lego-grade-ten')).toHaveCount(0);

    const found = await say(page, 'hình chóp');
    expect(found.layers.some((l) => l.facet === 'H')).toBe(true);
    await expect(page.getByTestId('s2e4-lego-unknown')).toHaveCount(0);
  });
}

test('BUG-S4-11 (AC-S4-64): màn rộng, "lớp 11 và 12" thì câu hỏi về hình chỉ hiện một lần, trong thẻ câu hỏi', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, request, 40, info);
  const asked = await say(page, 'lớp 11 và 12');
  const question = asked.next!.question;
  await expect(page.getByTestId('s2e4-lego-question')).toContainText(question);
  await expect(page.getByTestId('s2e4-lego-thread').locator('li.assistant').last()).toHaveText(LESSON_11_12);
  await expect(page.getByText(question).filter({ visible: true })).toHaveCount(1);
});

test('PO-124 điểm 5: 390 px, mở khung trao đổi sau "lớp 11 và 12" thì câu hỏi về hình cũng chỉ hiện một lần', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, request, 31, info);
  const asked = await say(page, 'lớp 11 và 12');
  const question = asked.next!.question;
  await page.getByText('Xem trao đổi').click();
  await expect(page.getByTestId('s2e4-lego-thread').locator('li.assistant').last()).toHaveText(LESSON_11_12);
  await expect(page.getByText(question).filter({ visible: true })).toHaveCount(1);
});

test('NG-13 (PO-125 điểm 6): hai lượt "lớp 11 và 12", bong bóng lượt đầu nguyên chữ, bong bóng cuối không lặp câu hỏi', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, request, 26, info);
  const asked = await say(page, 'lớp 11 và 12');
  await say(page, 'lớp 11 và 12');
  const bubbles = page.getByTestId('s2e4-lego-thread').locator('li.assistant');
  await expect(bubbles).toHaveText([`${LESSON_11_12} ${asked.next!.question}`, LESSON_11_12]);
});

test('PO-116 điểm 1: "không lấy bài lớp 12" ra thẻ "Lớp 11"; "bỏ lọc lớp" thì thẻ lớp mất', async ({ page, request }, info) => {
  await open(page, request, 37, info);
  const only = await say(page, 'hình chóp, không lấy bài lớp 12');
  await expect(gradeTag(page)).toContainText('Lớp 11');
  for (const g of grades(only)) expect(g).toContain(11);
  const off = await say(page, 'bỏ lọc lớp');
  await expect(gradeTag(page)).toHaveCount(0);
  expect(off.layers.some((l) => l.facet === 'G')).toBe(false);
  expect(off.layers.some((l) => l.facet === 'H')).toBe(true);
});

test('AC-S4-32 (CR-S4-04): sửa tay đề xuất rồi nhận thì đầu khối là "AI soạn", không "100%"', async ({ page, request }, info) => {
  await open(page, request, 38, info);
  await say(page, EXAMPLE);
  await say(page, EXAMPLE_ASK);
  await answered(page, '/create', () => page.getByTestId('s2e4-lego-create').first().click());
  const head = page.getByTestId('s2e4-lego-origin');
  await expect(head).toHaveText('AI soạn 100%');
  await say(page, 'thêm câu tính thể tích');
  await page.getByTestId('s2e4-edit').click();
  const input = page.getByTestId('s2e4-edit-input');
  await input.fill(`${await input.inputValue()} Làm tròn đến hàng phần mười.`);
  await answered(page, '/accept', () => page.getByTestId('s2e4-accept').click());
  await expect(head).toHaveText('AI soạn');
  const shots = process.env.GEO_LOC_SHOTS;
  if (shots && info.project.name === 'ui-chromium') await page.screenshot({ path: `${shots}/that-nhap-ai-soan.png`, animations: 'disabled', fullPage: true });
});

test('390 px: ô nhập nằm trọn phía trên thanh điều hướng, đủ cao cho hai dòng chữ gợi ý', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, request, 39, info);
  const input = (await page.getByTestId('s2e4-lego-input').boundingBox())!;
  const send = (await page.getByTestId('s2e4-lego-send').boundingBox())!;
  const rail = (await page.getByTestId('gv-rail').boundingBox())!;
  expect(input.y + input.height).toBeLessThanOrEqual(rail.y);
  expect(send.y + send.height).toBeLessThanOrEqual(rail.y);
  const lineHeight = await page.getByTestId('s2e4-lego-input').evaluate((e) => parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.2);
  expect(input.height).toBeGreaterThanOrEqual(lineHeight * 2);
  const dir = process.env.GEO_LOC_SHOTS;
  if (dir && info.project.name === 'ui-chromium') await page.screenshot({ path: `${dir}/that-loc-390-o-nhap.png`, animations: 'disabled' });
});

test('PO-118 ví dụ 12 (CR-S4-25): 390 px, phiên mới gõ "bỏ lọc lớp" thì câu hỏi về hình hiện đúng một lần', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, request, 37, info);
  const s = await say(page, 'bỏ lọc lớp');
  const question = s.next!.question;
  const card = page.getByTestId('s2e4-lego-question');
  await expect(card).toContainText(question);
  await expect(page.getByTestId('s2e4-lego-unknown')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-grade-ten')).toHaveCount(0);
  // ô trao đổi đang gấp nên câu trong đó không tính
  await expect(page.getByTestId('s2e4-lego').getByText(question).filter({ visible: true })).toHaveCount(1);
  const dir = process.env.GEO_LOC_SHOTS;
  if (dir && info.project.name === 'ui-chromium') await page.screenshot({ path: `${dir}/that-bo-loc-lop-mot-cau-hoi.png`, animations: 'disabled', fullPage: true });
});

// AI giả lập chỉ dựng được đề lớp 11 nên ví dụ 13 của PO-118 chạy đảo lớp: lọc lớp 12, đề ra lớp 11
const OFF_GRADE = 'Đề vừa tạo được xếp lớp 11, không phải lớp 12 đang lọc. Thầy cô kiểm lại trước khi dùng.';

test('PO-118 ví dụ 13: 390 px, đề AI khác lớp đang lọc thì một dòng cảnh báo ngay trên chữ đề, còn sau khi tải lại, mất khi bỏ thẻ lớp', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, request, 38, info);
  await say(page, `${EXAMPLE} Lớp 12.`);
  await say(page, EXAMPLE_ASK);
  const inEmptyCard = page.getByTestId('s2e4-lego-grade-empty').getByRole('button', { name: 'Tạo mới với AI' });
  await answered(page, '/create', () => page.getByTestId('s2e4-lego-create').or(inEmptyCard).first().click());

  const draft = page.getByTestId('s2e4-lego-draft');
  const warning = draft.getByTestId('s2e4-lego-draft-grade-warning');
  const check = async () => {
    await expect(warning).toHaveText(OFF_GRADE);
    await expect(warning).toBeVisible();
    const title = (await draft.getByRole('heading', { name: 'Bản nháp' }).boundingBox())!;
    const line = (await warning.boundingBox())!;
    const statement = (await draft.locator('.lg-text').boundingBox())!;
    expect(line.y).toBeGreaterThanOrEqual(title.y + title.height);
    expect(line.y + line.height).toBeLessThanOrEqual(statement.y);
  };
  await check();
  const dir = process.env.GEO_LOC_SHOTS;
  if (dir && info.project.name === 'ui-chromium') await page.screenshot({ path: `${dir}/that-canh-bao-lop-390.png`, animations: 'disabled', fullPage: true });
  await page.reload();
  await check();

  await gradeTag(page).click();
  await answered(page, '/layers', () => page.getByRole('button', { name: 'Bỏ điều kiện này' }).click());
  await expect(draft).toBeVisible();
  await expect(warning).toHaveCount(0);
});
