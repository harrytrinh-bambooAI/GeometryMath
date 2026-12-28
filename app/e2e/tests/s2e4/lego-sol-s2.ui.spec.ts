import type { APIRequestContext, Page, TestInfo } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { ORG_LIB, signIn, teacherLib } from './s2e4.ts';
import { importCatalog } from './lego.ts';

/**
 * SOL-S2 (SOL-STORIES.md; FE-BE-CONTRACT §11): trạng thái so khớp đáp án của đề và dòng cảnh báo. Ca "@giả lập" lấy
 * bài thật của kho rồi ghi đè trường S2 đúng hình hợp đồng; ca "@dữ liệu thật" không ghi đè gì.
 * `GEO_SOL2_SHOTS=<thư mục>`: lưu ảnh từng trạng thái.
 */
const D1 = 'lop11c7-ttsv-p15-vd16';
const D2 = 'thithu-2025-haugiang1-tn4';
const DS = 'thithu-2025-haugiang1-ds2';
const D8 = 'lop11-020';

test.beforeEach(async ({ request }) => {
  await importCatalog(request);
});

interface Part {
  result: { origin: string; value: string | null; text: string } | null;
  answerMatch: string | null;
  answer: string | null;
  aiChangedAnswer: boolean;
  answerRevised: boolean;
}
interface Item {
  flag: string | null;
  warnings: string[];
  answerPrinted: string | null;
  solutionOrigin: string | null;
  solutionParts: Part[] | null;
}

/** Mở màn với bài `code` đang được xem; `patch` = phần giả lập phản hồi của bài (bỏ trống = máy chủ thật). */
async function openItem(page: Page, request: APIRequestContext, info: TestInfo, code: string, patch?: (item: Item) => void): Promise<Item> {
  await signIn(page, request, teacherLib(38, info), '/gv/soan-de', ORG_LIB);
  await page.route('**/api/v1/teacher/lego/sessions', async (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    const response = await route.fetch();
    const suggestions = [{ code, tier: 1, stem: `Bài ${code}`, parts: [], solutionSource: null }];
    await route.fulfill({ response, json: { ...((await response.json()) as object), suggestions } });
  });
  if (patch) {
    await page.route(`**/api/v1/teacher/lego/items/${code}`, async (route) => {
      const response = await route.fetch();
      const item = (await response.json()) as Item;
      Object.assign(item, { flag: null, warnings: [], answerPrinted: null });
      item.solutionParts?.forEach((p) => Object.assign(p, { aiChangedAnswer: false, answerRevised: false }));
      patch(item);
      await route.fulfill({ response, json: item });
    });
  }
  const got = page.waitForResponse((r) => r.url().endsWith(`/lego/items/${code}`));
  await page.reload();
  const item = (await (await got).json()) as Item;
  await expect(page.getByTestId('s2e4-lego-solution')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return item;
}

/** Đặt kết quả so khớp cho từng ý, theo thứ tự. */
const judge = (item: Item, rows: Array<[match: string, value: string | null, answer: string | null, origin?: string]>) =>
  rows.forEach(([answerMatch, value, answer, origin], i) => {
    const part = item.solutionParts![i]!;
    Object.assign(part, { answerMatch, answer });
    if (value !== null) part.result = { text: '', ...part.result, value, origin: origin ?? part.result?.origin ?? 'ai' };
  });

const matches = (page: Page) => page.getByTestId('s2e4-lego-match');
const flags = (page: Page) => page.getByTestId('s2e4-lego-flag');
const pairs = (page: Page) => page.getByTestId('s2e4-lego-match-pair');
const AI_OFF = 'AI ra khác đáp án của đề — cần thầy cô xem';
const SOURCE_OFF = 'Lời giải và đáp án trong tài liệu không khớp nhau';
const PRINTED_TAIL = 'Đang dùng đáp án tính lại — thầy cô kiểm lại.';
const CHANGED = 'AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem';

/** Cảnh báo mức bài nằm ngay dưới băng tiêu đề, trước bước đầu tiên. */
const atHead = async (page: Page) => {
  const before = await page.getByTestId('s2e4-lego-solution').evaluate((root) => {
    const step = root.querySelector('[data-testid="s2e4-lego-step"]')!;
    const banner = root.querySelector('[data-testid="s2e4-lego-source"]')!;
    return [...root.querySelectorAll('[data-testid="s2e4-lego-flag"]')].map(
      (f) => !!(f.compareDocumentPosition(step) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(banner.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
  });
  expect(before.length).toBeGreaterThan(0);
  expect(before).not.toContain(false);
};

async function shot(page: Page, info: TestInfo, name: string) {
  const dir = process.env.GEO_SOL2_SHOTS;
  if (!dir || info.project.name !== 'ui-chromium') return;
  await page.getByTestId('s2e4-lego-solution').screenshot({ path: `${dir}/${name}.png`, animations: 'disabled' });
}

test('@giả lập @AC-SOL-S2-01 khớp: câu trung tính, không xanh, không "đã kiểm"; bộ đếm không đổi', async ({ page, request }, info) => {
  await openItem(page, request, info, D2, (i) => judge(i, [['khop', 'C', 'C']]));
  await expect(matches(page)).toHaveText('Khớp đáp án của đề');
  await expect(matches(page)).toHaveAttribute('data-kind', 'plain');
  // cùng màu với chữ phụ (trung tính)
  const [color, muted] = await matches(page).evaluate((e) => {
    const probe = e.appendChild(document.createElement('i'));
    probe.style.color = 'var(--muted)';
    const out = [getComputedStyle(e).color, getComputedStyle(probe).color];
    probe.remove();
    return out;
  });
  expect(color).toBe(muted);
  await expect(page.getByTestId('s2e4-lego-count')).toHaveText('0/3 thầy cô đã kiểm');
  await shot(page, info, 'khop');
});

test('@giả lập @AC-SOL-S2-02 đúng/sai lệch một ý: chỉ ý b cảnh báo kèm hai đáp án, một dòng cờ; không khoá nút', async ({ page, request }, info) => {
  await openItem(page, request, info, DS, (i) => {
    judge(i, [['khop', 'Đ', 'Đ'], ['lech', 'Đ', 'S', 'ai'], ['khop', 'S', 'S'], ['khop', 'Đ', 'Đ']]);
    Object.assign(i, { flag: 'nghi-dap-an-nguon-sai', warnings: ['nghi-dap-an-nguon-sai'] });
  });
  await expect(matches(page)).toHaveText(['Khớp đáp án của đề', `${AI_OFF}Lời giải: Đ · Đề: S`, 'Khớp đáp án của đề', 'Khớp đáp án của đề']);
  await expect(flags(page)).toHaveText(['Nghi đáp án của đề sai']);
  await atHead(page);
  await expect(page.getByTestId('s2e4-lego-use')).toBeEnabled();
  await expect(page.getByTestId('s2e4-lego-check')).toBeEnabled();
  await shot(page, info, 'ai-lech-y-b-va-co-nghi-dap-an');
});

test('@giả lập @AC-SOL-S2-03 tài liệu tự lệch: câu của tài liệu với 0,57 · 0,58', async ({ page, request }, info) => {
  await openItem(page, request, info, D1, (i) => judge(i, [['lech', '0,57', '0,58', 'source']]));
  await expect(matches(page)).toContainText(SOURCE_OFF);
  await expect(pairs(page)).toContainText(/Lời giải: .*0,57.* · Đề: .*0,58/);
  await shot(page, info, 'tai-lieu-lech');
});

test('@giả lập @AC-SOL-S2-04 đề không có đáp án; tự luận; chuỗi cũ: không chỗ nào "Khớp"', async ({ page, request }, info) => {
  await openItem(page, request, info, D2, (i) => judge(i, [['khong-co-dap-an-nguon', 'A', null]]));
  await expect(matches(page)).toHaveText('Đề không có đáp án để so');
  await shot(page, info, 'khong-co-dap-an');
  await page.unrouteAll({ behavior: 'wait' });
  await openItem(page, request, info, D8, (i) => judge(i, [['tl-khong-so-may', null, null], ['tl-khong-so-may', null, null]]));
  await expect(matches(page)).toHaveText(['Chưa so bằng máy', 'Chưa so bằng máy']);
  await shot(page, info, 'tu-luan-chua-so');
  await page.unrouteAll({ behavior: 'wait' });
  await openItem(page, request, info, D1, (i) => Object.assign(i, { solutionParts: null, solutionOrigin: null }));
  await expect(matches(page)).toHaveText('Chưa so bằng máy');
  await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText('Khớp');
  await shot(page, info, 'chuoi-cu-chua-so');
});

test('@giả lập @AC-SOL-S2-05 cờ chặn đáp số: lý do thay cho đáp số, các bước vẫn hiện', async ({ page, request }, info) => {
  await openItem(page, request, info, D2, (i) => {
    i.flag = 'can-hinh';
    Object.assign(i.solutionParts![0]!, { result: null, answerMatch: null, answer: null });
  });
  await expect(matches(page)).toHaveText('Đề cần hình vẽ, chưa ra được đáp số');
  await expect(page.getByTestId('s2e4-lego-result')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-step')).toHaveCount(3);
  await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText(/Khớp|không khớp|khác đáp án/);
  await shot(page, info, 'co-chan-can-hinh');
});

test('@giả lập PO-102: AI đổi đáp án sau khi xem đáp án của đề thì không báo "Khớp"; dòng cờ màu cảnh báo vẫn đứng kèm', async ({ page, request }, info) => {
  await openItem(page, request, info, D2, (i) => {
    judge(i, [['khop', 'C', 'C']]);
    i.solutionParts![0]!.aiChangedAnswer = true;
    i.warnings = ['de-mau-thuan'];
  });
  await expect(matches(page).first()).toHaveText(CHANGED);
  await expect(matches(page).first()).toHaveAttribute('data-kind', 'warn');
  await expect(flags(page)).toHaveText(['Đề tự mâu thuẫn']);
  await expect(flags(page)).toHaveClass(/warn/);
  await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText('Khớp');
  await shot(page, info, 'ai-doi-dap-an');
});

test('@giả lập màn hẹp 390 px: hai đáp án công thức dài đọc đủ (cuộn ngang trong khối), trang không tràn', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 800 });
  const long = '$V=\\dfrac{a^3\\sqrt{3}}{12}+\\dfrac{a^3\\sqrt{5}}{24}+\\dfrac{a^3\\sqrt{7}}{36}+\\dfrac{a^3\\sqrt{11}}{48}$';
  await openItem(page, request, info, D2, (i) => {
    judge(i, [['lech', long, long, 'ai']]);
    i.warnings = ['phu-thuoc-lam-tron', 'nhieu-dap-an'];
  });
  await expect(flags(page)).toHaveText(['Đáp án tuỳ cách làm tròn', 'Đề có thể có nhiều đáp án']);
  await atHead(page);
  const box = await matches(page).first().evaluate((e) => {
    const r = e.getBoundingClientRect();
    return { right: r.right, overflowX: getComputedStyle(e).overflowX, page: document.documentElement.scrollWidth };
  });
  expect(box.overflowX).toBe('auto');
  expect(box.right).toBeLessThanOrEqual(390);
  expect(box.page).toBeLessThanOrEqual(390);
  await shot(page, info, 'hep-390-lech-cong-thuc-dai');
});

// Dữ liệu 28/12 không còn ý nào "lech" (đáp án mẫu D4–D7 đã được sửa): ca lệch chỉ có ở phần giả lập phía trên.
test('@dữ liệu thật PO-107 đúng/sai 4 ý: chỉ ý b "Khớp đáp án tính lại", dòng đáp án in thay dòng nghi', async ({ page, request }, info) => {
  const item = await openItem(page, request, info, DS);
  expect(item.solutionParts!.map((p) => [p.answerMatch, p.answerRevised])).toEqual([['khop', false], ['khop', true], ['khop', false], ['khop', false]]);
  await expect(matches(page).filter({ hasText: 'Khớp' })).toHaveText(['Khớp đáp án của đề', 'Khớp đáp án tính lại', 'Khớp đáp án của đề', 'Khớp đáp án của đề']);
  await expect(flags(page)).toHaveText([`Đáp án in trong tài liệu: ${item.answerPrinted}. ${PRINTED_TAIL}`]);
  await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText('Nghi đáp án');
  await atHead(page);
  await shot(page, info, 'that-po107-ds-khop-tinh-lai');
});

test('@dữ liệu thật PO-107 lop11-056 (tự luận): dòng đáp án in ở đầu khối, ý b đã đổi vẫn "Chưa so bằng máy"', async ({ page, request }, info) => {
  const item = await openItem(page, request, info, 'lop11-056');
  expect(item.solutionParts!.map((p) => p.answerRevised)).toEqual([false, true]);
  expect(item.answerPrinted).toContain('8a\\sqrt2');
  await expect(flags(page)).toHaveCount(1);
  await expect(flags(page)).toContainText('Đáp án in trong tài liệu: a) chứng minh; b)');
  await expect(flags(page)).toContainText(PRINTED_TAIL);
  await expect(flags(page).locator('.katex').first()).toBeVisible();
  await expect(matches(page).filter({ hasText: 'Chưa so bằng máy' })).toHaveCount(2);
  await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText(/Khớp|Nghi đáp án/);
  await atHead(page);
  await shot(page, info, 'that-po107-lop11-056');
});

test('@dữ liệu thật PO-107 cd6-tl90-79 ở 390 px: đáp án in nhiều công thức không tràn ngang', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openItem(page, request, info, 'cd6-tl90-79');
  await expect(flags(page).filter({ hasText: 'Đáp án in trong tài liệu' })).toHaveCount(1);
  await expect(flags(page).locator('.katex')).not.toHaveCount(0);
  await atHead(page);
  const box = await flags(page).first().evaluate((e) => ({
    right: e.getBoundingClientRect().right,
    overflowX: getComputedStyle(e).overflowX,
    page: document.documentElement.scrollWidth,
  }));
  expect(box.overflowX).toBe('auto');
  expect(box.right).toBeLessThanOrEqual(390);
  expect(box.page).toBeLessThanOrEqual(390);
  await shot(page, info, 'that-po107-hep-390-cd6-tl90-79');
});

test('@dữ liệu thật oxyz-033: ba ý, một dòng cờ nghi đáp án cho cả bài, mỗi ý đúng trạng thái máy chủ trả', async ({ page, request }, info) => {
  const item = await openItem(page, request, info, 'oxyz-033');
  expect(item.flag).toBe('nghi-dap-an-nguon-sai');
  // ghi cứng (CR-S2-07 d): máy chủ trả sai trạng thái thì ca phải đỏ
  expect(item.solutionParts!.map((p) => p.answerMatch)).toEqual(['tl-khong-so-may', 'tl-khong-so-may', 'tl-khong-so-may']);
  await expect(matches(page).filter({ hasText: 'Chưa so bằng máy' })).toHaveCount(3);
  await expect(flags(page)).toHaveText(['Nghi đáp án của đề sai']);
  await atHead(page);
  await shot(page, info, 'that-oxyz-033-co-nghi-dap-an');
});

test('@dữ liệu thật @AC-SOL-S2-01 bài khớp', async ({ page, request }, info) => {
  await openItem(page, request, info, D2);
  await expect(matches(page)).toHaveText(['Khớp đáp án của đề']);
  await expect(flags(page)).toHaveCount(0);
  await shot(page, info, 'that-khop');
});

test('@giả lập PO-107: ý đã đổi "Khớp đáp án tính lại", dòng đáp án in ở đầu khối thay dòng nghi; lệch thì "Tính lại:"', async ({ page, request }, info) => {
  await openItem(page, request, info, DS, (i) => {
    judge(i, [['khop', 'Đ', 'Đ'], ['khop', 'Đ', 'Đ'], ['lech', 'Đ', 'S', 'ai'], ['tl-khong-so-may', null, null]]);
    i.solutionParts![1]!.answerRevised = true;
    i.solutionParts![2]!.answerRevised = true;
    Object.assign(i, { warnings: ['nghi-dap-an-nguon-sai'], answerPrinted: 'a) Đúng, b) Sai, c) Sai, d) Đúng' });
  });
  await expect(flags(page)).toHaveText([`Đáp án in trong tài liệu: a) Đúng, b) Sai, c) Sai, d) Đúng. ${PRINTED_TAIL}`]);
  await expect(flags(page)).toHaveClass(/warn/);
  await atHead(page);
  await expect(matches(page).filter({ hasText: /Khớp|khác|Chưa so/ })).toHaveText(['Khớp đáp án của đề', 'Khớp đáp án tính lại', `${AI_OFF}Lời giải: Đ · Tính lại: S`, 'Chưa so bằng máy']);
  await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText('Nghi đáp án');
  await shot(page, info, 'po107-dap-an-in');
});

test('@giả lập PO-107 màn hẹp 390 px: đáp án in có công thức dài dựng bằng bộ toán, không tràn trang', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openItem(page, request, info, D2, (i) => {
    judge(i, [['khop', 'C', 'C']]);
    i.solutionParts![0]!.answerRevised = true;
    i.answerPrinted = 'a) chứng minh; b) $\\dfrac{8a\\sqrt2}{33}+\\dfrac{a^3\\sqrt{3}}{12}+\\dfrac{a^3\\sqrt{5}}{24}+\\dfrac{a^3\\sqrt{7}}{36}$';
  });
  await expect(flags(page).locator('.katex').first()).toBeVisible();
  await atHead(page);
  const box = await flags(page).evaluate((e) => ({
    right: e.getBoundingClientRect().right,
    overflowX: getComputedStyle(e).overflowX,
    page: document.documentElement.scrollWidth,
  }));
  expect(box.overflowX).toBe('auto');
  expect(box.right).toBeLessThanOrEqual(390);
  expect(box.page).toBeLessThanOrEqual(390);
  await shot(page, info, 'po107-hep-390-dap-an-in');
});

test('@dữ liệu thật PO-108 oxd3-6 (thiếu dữ kiện, đề có đáp án): ô đổi nhãn, màu cảnh báo, không gọi là "Đáp số"', async ({ page, request }, info) => {
  await openItem(page, request, info, 'oxd3-6');
  const box = page.getByTestId('s2e4-lego-answer');
  await expect(box).toContainText('Đáp án in của đề (chưa có lời giải xác nhận): a) Sai');
  await expect(box).toHaveClass(/unchecked/);
  await expect(page.getByTestId('s2e4-lego-detail')).not.toContainText('Đáp số');
  await expect(matches(page).filter({ hasText: 'Đề thiếu dữ kiện, chưa ra được đáp số' })).toHaveCount(4);
  const dir = process.env.GEO_SOL2_SHOTS;
  if (dir && info.project.name === 'ui-chromium') {
    await page.getByTestId('s2e4-lego-detail').screenshot({ path: `${dir}/that-po108-oxd3-6.png`, animations: 'disabled' });
  }
});
