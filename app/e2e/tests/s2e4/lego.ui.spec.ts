import type { APIRequestContext, Page, TestInfo } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { aiScenario } from '../s2e3/s2e3.ts';
import { bearer, ORG_LIB, signIn, teacherLib, tokenFor } from './s2e4.ts';
import { act, BASE, createdDraft, EXAMPLE, EXAMPLE_ASK, SQUARE, importCatalog, openSession, photo, say as apiSay } from './lego.ts';

/** S2-E4 "Soạn đề" trên trình duyệt: 6 ca nghiệm thu TECH-LEGO-UX §4.5 (nối API thật, AI giả lập). */

test.beforeEach(async ({ request }) => {
  await importCatalog(request);
});

const open = async (page: Page, request: APIRequestContext, tc: number, info: TestInfo) => {
  await signIn(page, request, teacherLib(tc, info), '/gv/soan-de', ORG_LIB);
  await expect(page.getByTestId('s2e4-lego')).toBeVisible();
};

/** Bấm và chờ máy chủ trả lời 200. */
async function click(page: Page, testId: string, urlPart: string) {
  const done = page.waitForResponse((r) => r.url().includes(urlPart) && r.request().method() !== 'GET');
  await page.getByTestId(testId).first().click();
  expect((await done).status()).toBe(200);
}

async function say(page: Page, text: string) {
  await page.getByTestId('s2e4-lego-input').fill(text);
  await click(page, 's2e4-lego-send', '/messages');
}

async function createDraft(page: Page) {
  await say(page, EXAMPLE);
  await say(page, EXAMPLE_ASK);
  await click(page, 's2e4-lego-create', '/create');
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
}

test('@TC-LEGO-001 @TC-LEGO-002 gõ điều kiện: thấy nhãn, câu hỏi kế, chọn thì ra bài', async ({ page, request }, info) => {
  await open(page, request, 28, info);
  await say(page, SQUARE);
  await expect(page.getByTestId('s2e4-lego-layers')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-tag-D')).toContainText('Hình vuông');
  await expect(page.getByTestId('s2e4-lego-question')).toBeVisible();
  const done = page.waitForResponse((r) => r.url().includes('/layers') && r.request().method() === 'PUT');
  await page.getByTestId('s2e4-lego-options').getByRole('button').first().click();
  expect((await done).status()).toBe(200);
  await expect(page.getByTestId('s2e4-lego-detail')).toBeVisible();
  await expect(page.getByText('Dữ liệu tạm')).toHaveCount(0);
});

test('@TC-LEGO-015 ví dụ chuẩn: nói rõ chưa có bài khớp đủ, hiện bài khác đáy', async ({ page, request }, info) => {
  await open(page, request, 29, info);
  await say(page, EXAMPLE);
  await say(page, EXAMPLE_ASK);
  await expect(page.getByTestId('s2e4-lego-miss')).toContainText('Chưa có bài khớp đủ');
  await expect(page.getByTestId('s2e4-lego-tier').first()).toHaveText('Khác đáy');
  await expect(page.getByTestId('s2e4-lego-detail')).toBeVisible();
});

test('@TC-LEGO-019 tạo mới với AI: đề mới, nhãn lời giải AI, không nói máy đã khớp', async ({ page, request }, info) => {
  await open(page, request, 30, info);
  await createDraft(page);
  await expect(page.getByTestId('s2e4-lego-source')).toContainText('Lời giải của AI');
  // PO-111: đề, đáp số, lời giải đều của AI (`aiComposed`) thì một dấu ở đầu khối lời giải
  await expect(page.getByTestId('s2e4-lego-origin')).toHaveText('AI soạn 100%');
  const shots = process.env.GEO_SOL_SHOTS;
  if (shots && info.project.name === 'ui-chromium') {
    await page.getByTestId('s2e4-lego-solution').screenshot({ path: `${shots}/that-tao-moi-100.png`, animations: 'disabled' });
  }
  await expect(page.getByTestId('s2e4-lego-machine')).toHaveText('Cần xem lại');
  await expect(page.getByTestId('s2e4-lego-machine-note')).toContainText('AI tự đặt toạ độ');
  await expect(page.getByTestId('s2e4-lego-answer')).toHaveClass(/unchecked/);
  await expect(page.getByTestId('s2e4-lego-ai-mock')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-draft').getByText('AI soạn (giả lập)')).toBeVisible();
  await expect(page.getByTestId('gv-mock-ai')).toHaveText('Đang dùng câu trả lời mẫu');
  await expect(page.getByTestId('s2e4-lego-edit-solution')).toBeDisabled();
  await expect(page.getByTestId('s2e4-lego-edit-solution')).toContainText('Sắp có');
});

test('@TC-LEGO-041 tải ảnh mẫu: sửa ô vàng rồi ra nhãn và bài tương tự', async ({ page, request }, info) => {
  await open(page, request, 31, info);
  await page.getByTestId('s2e4-lego-file').setInputFiles({ name: 'de-chop.jpg', mimeType: 'image/jpeg', buffer: photo('LEGO-CHOP') });
  await expect(page.getByTestId('s2e4-lego-ocr')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-confirm-image')).toBeDisabled();
  await page.getByTestId('s2e3-cell-input-1').fill('$SA\\perp(ABC)$, SA = a√3/2.');
  const saved = page.waitForResponse((r) => r.url().includes('/problem-drafts/') && r.request().method() === 'PUT');
  await page.getByTestId('s2e3-cell-ok-1').click();
  await saved;
  await click(page, 's2e4-lego-confirm-image', '/lego/sessions');
  await expect(page.getByTestId('s2e4-lego-tag-D')).toContainText('cân');
  await expect(page.getByTestId('s2e4-lego-draft')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-detail')).toBeVisible();
});

test('@TC-LEGO-027 "thêm câu tính thể tích": Nhận thì có ý mới, Hoàn tác thì mất', async ({ page, request }, info) => {
  await open(page, request, 32, info);
  await createDraft(page);
  const draft = page.getByTestId('s2e4-lego-draft');
  await say(page, 'thêm câu tính thể tích');
  await expect(page.getByTestId('s2e4-proposal')).toHaveAttribute('data-target', 'append');
  await expect(page.getByText('Máy đã tính lại: khớp')).toHaveCount(0);
  // BUG-LEGO-19: thêm ý thì ô TRƯỚC không để trống
  await expect(page.getByTestId('s2e4-proposal-before')).toHaveText('(thêm mới)');
  await click(page, 's2e4-accept', '/accept');
  await expect(draft).toContainText('Tính thể tích');
  await click(page, 's2e4-lego-undo', '/undo');
  await expect(draft).not.toContainText('Tính thể tích');
});

test('@TC-LEGO-033 @TC-LEGO-034 lưu vào dạng chưa có: chờ soát, tìm lại thấy bài', async ({ page, request }, info) => {
  await open(page, request, 33, info);
  await createDraft(page);
  await click(page, 's2e4-lego-finalize', '/save');
  await expect(page.getByTestId('s2e4-lego-saved')).toContainText('chờ soát');
  await expect(page.getByTestId('s2e4-lego-form')).toBeVisible();
  // K-GEODEMO3: hai việc chưa có thì nhãn "Sắp có" và không bấm được
  for (const id of ['s2e4-lego-assign', 's2e4-lego-share']) {
    await expect(page.getByTestId(id)).toBeDisabled();
    await expect(page.getByTestId(id)).toContainText('Sắp có');
    await expect(page.getByTestId(id)).toHaveAttribute('title', /^Sắp có/);
  }
  await page.getByTestId('s2e4-lego-new').first().click();
  await expect(page.getByTestId('s2e4-lego-start')).toBeVisible();
  await say(page, EXAMPLE);
  await say(page, EXAMPLE_ASK);
  await expect(page.getByTestId('s2e4-lego-tier').first()).toHaveText('Khớp đủ');
  await expect(page.getByTestId('s2e4-lego-miss')).toHaveCount(0);
});

test('Màn Soạn đề ghi tổng số bài của kho theo máy chủ', async ({ page, request }, info) => {
  await open(page, request, 33, info);
  await expect(page.getByTestId('s2e4-lego-catalog')).toHaveText(/^Kho hiện có [\d.]+ bài$/);
});

test('@TC-LEGO-051 báo sai lời giải AI: nhãn vẫn AI, bộ đếm theo máy chủ, không bấm lặp, đổi sang đúng được (BUG-LEGO-29)', async ({ page, request }, info) => {
  await open(page, request, 34, info);
  await createDraft(page);
  // đổi đề để lượt báo sai (tính chung cả trường) không lây sang bản nháp mẫu của ca khác (TC-LEGO-019)
  await say(page, 'thêm câu tính thể tích');
  await click(page, 's2e4-accept', '/accept');
  const solution = page.getByTestId('s2e4-lego-solution');
  // lượt kiểm tính chung cả trường (các dự án trình duyệt chạy chung dữ liệu) nên so với số máy chủ trả
  const vote = async (testId: string, verdict: 'dung' | 'sai') => {
    const done = page.waitForResponse((r) => r.url().includes('/solutions/check') && r.request().method() === 'POST');
    await page.getByTestId(testId).click();
    const r = await done;
    expect(r.status()).toBe(200);
    expect(r.request().postDataJSON().verdict).toBe(verdict);
    const body = (await r.json()) as { source: string; confirmed: number; threshold: number };
    expect(body.source).toBe('ai');
    await expect(page.getByTestId('s2e4-lego-count')).toHaveText(`${body.confirmed}/${body.threshold} thầy cô đã kiểm`);
  };
  await vote('s2e4-lego-check', 'dung');
  await vote('s2e4-lego-report', 'sai');
  await expect(page.getByTestId('s2e4-lego-reported')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-report')).toBeDisabled();
  await expect(page.getByTestId('s2e4-lego-source')).toContainText('Có thầy cô báo sai, cần kiểm lại');
  // contract §7: người báo sai đổi sang "đúng" trên màn được; một mình chưa gỡ cảnh báo; rồi lại báo sai được
  await expect(page.getByTestId('s2e4-lego-check')).toBeEnabled();
  await vote('s2e4-lego-check', 'dung');
  await expect(page.getByTestId('s2e4-lego-confirmed')).toHaveText('Thầy cô đã kiểm, đúng.');
  await expect(page.getByTestId('s2e4-lego-reported')).toHaveCount(0);
  await expect(page.getByTestId('s2e4-lego-check')).toBeDisabled();
  await expect(page.getByTestId('s2e4-lego-report')).toBeEnabled();
  await expect(page.getByTestId('s2e4-lego-source')).toContainText('Có thầy cô báo sai, cần kiểm lại');
});

test('BUG-LEGO-13 "Kho của tôi": tiêu đề bài vừa chốt dựng công thức, không hiện LaTeX thô', async ({ page, request }, info) => {
  await open(page, request, 35, info);
  await createDraft(page);
  await click(page, 's2e4-lego-finalize', '/save');
  await expect(page.getByTestId('s2e4-lego-saved')).toBeVisible();
  await page.goto('/gv/kho-de-cua-toi');
  const title = page.getByTestId('s2e6-card-title').first();
  await expect(title.locator('.katex').first()).toBeVisible();
  // innerText: bỏ chú giải TeX ẩn trong MathML của KaTeX
  await expect(title).not.toContainText(/\$|\\/, { useInnerText: true });
});

test('BUG-LEGO-20 đáp số, lời giải chữ trần của AI thật được dựng công thức', async ({ page, request }, info) => {
  await open(page, request, 36, info);
  // AI giả lập trả LaTeX; thay bằng đúng chuỗi AI thật đã trả (RUN-LEGO-R2 AI-2)
  await page.route('**/api/v1/teacher/lego/sessions/*/create', async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    body.draft.answer = 'a) AM = a / 2, SM = a√37 / 2; d) a³√3 / 4';
    body.draft.solution = 'SM = √((3a)² + (a / 2)²) = a√37 / 2.';
    await route.fulfill({ response: res, json: body });
  });
  await createDraft(page);
  for (const testId of ['s2e4-lego-answer', 's2e4-lego-solution']) {
    const box = page.getByTestId(testId);
    await expect(box.locator('.katex').first()).toBeVisible();
    await expect(box).not.toContainText(/ \/ |√\(|a√/, { useInnerText: true });
  }
});

test('BUG-LEGO-12 điện thoại, không có bài nào gần: nói rõ ngay trên thẻ kết quả', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, request, 37, info);
  await say(page, 'hình trụ, khoảng cách giữa hai đường thẳng chéo nhau');
  await expect(page.getByTestId('s2e4-lego-miss')).toContainText('Chưa có bài nào gần điều kiện này.');
});

/** Mở lại phiên đã chuẩn bị bằng API (địa chỉ `?p=`, như khi tải lại trang). */
const resume = (page: Page, request: APIRequestContext, tc: number, info: TestInfo, sessionId: string) =>
  signIn(page, request, teacherLib(tc, info), `/gv/soan-de?p=${sessionId}`, ORG_LIB);

test('BUG-LEGO-14 soạn lại lời giải hỏng: hiện lời giải cũ có nhãn, có nút tạo lại, chưa chốt được', async ({ page, request }, info) => {
  const t = await tokenFor(request, teacherLib(38, info), ORG_LIB);
  const s = await openSession(request, t);
  await apiSay(request, t, s.id, EXAMPLE);
  const found = await apiSay(request, t, s.id, EXAMPLE_ASK);
  // bài kho có lời giải theo đề gốc; thêm ý thì AI giả lập không soạn lại được
  const item = found.suggestions.find((x) => x.solutionSource === 'nguon');
  expect(item, JSON.stringify(found.suggestions.map((x) => x.solutionSource))).toBeTruthy();
  const used = await act(request, t, s.id, 'use', { itemCode: item!.code });
  await apiSay(request, t, s.id, 'thêm câu tính thể tích');
  await resume(page, request, 38, info, s.id);
  await click(page, 's2e4-accept', '/accept');
  const stale = page.getByTestId('s2e4-lego-stale');
  await expect(stale).toContainText('Lời giải cũ, chưa cập nhật theo đề mới');
  await expect(page.getByTestId('s2e4-lego-stale-solution')).toBeVisible();
  expect(used.draft!.solution).toBeTruthy();
  await expect(stale.getByTestId('s2e4-lego-solve')).toHaveText('Tạo lời giải với AI');
  // BUG-LEGO-26: dải cảnh báo gọi đúng tên nút đang có trên màn
  await expect(page.getByTestId('s2e4-lego-refusal')).toContainText('"Tạo lời giải với AI"');
  await expect(page.getByTestId('s2e4-lego-solve')).toHaveCount(1);
  await expect(page.getByTestId('s2e4-lego-finalize')).toBeDisabled();
  await expect(page.getByTestId('s2e4-lego-refusal')).toContainText('chưa soạn lại được lời giải');
  await page.reload();
  await expect(page.getByTestId('s2e4-lego-stale-solution')).toBeVisible();
  await page.screenshot({ path: info.outputPath('stale.png'), fullPage: true });
});

test('BUG-LEGO-15 đủ số giáo viên kiểm vẫn "Báo sai" được, tải lại vẫn nhớ lượt của mình', async ({ page, request }, info) => {
  let mine = '';
  // lời giải riêng (đề đã thêm ý) để không đụng bộ đếm của ca TC-LEGO-051
  // 4 người kiểm (đếm dừng ở 3/3, BUG-LEGO-28), rồi người thứ tư (38) đổi ý thành "sai"
  for (const tc of [39, 40, 37, 38]) {
    const t = await tokenFor(request, teacherLib(tc, info), ORG_LIB);
    const s = await createdDraft(request, t);
    await apiSay(request, t, s.id, 'thêm câu tính thể tích');
    const done = await act(request, t, s.id, 'accept');
    const r = await request.post(`${BASE}/solutions/check`, { headers: bearer(t), data: { docId: done.draft!.id, verdict: 'dung' } });
    expect(r.status(), await r.text()).toBe(200);
    mine = s.id;
  }
  await resume(page, request, 38, info, mine);
  await expect(page.getByTestId('s2e4-lego-source')).toContainText('thầy cô kiểm');
  await expect(page.getByTestId('s2e4-lego-check')).toHaveCount(0);
  await click(page, 's2e4-lego-report', '/solutions/check');
  await expect(page.getByTestId('s2e4-lego-reported')).toBeVisible();
  // BUG-LEGO-23: nhãn thành cảnh báo (không xanh); K-GEODEMO6: bộ đếm đếm lại từ sau lượt báo sai
  const expectReported = async () => {
    const label = page.getByTestId('s2e4-lego-source');
    await expect(label).toContainText('Có thầy cô báo sai, cần kiểm lại');
    await expect(label).toHaveClass(/\bai\b/);
    await expect(page.getByTestId('s2e4-lego-solution')).not.toContainText('đã được');
    await expect(page.getByTestId('s2e4-lego-count')).toHaveText('0/3 thầy cô đã kiểm');
  };
  await expectReported();
  await page.reload();
  await expect(page.getByTestId('s2e4-lego-reported')).toBeVisible();
  await expect(page.getByTestId('s2e4-lego-report')).toHaveText('Thầy cô đã báo sai');
  await expect(page.getByTestId('s2e4-lego-report')).toBeDisabled();
  await expectReported();
});

test('BUG-LEGO-23 người KHÁC báo sai, chưa đủ ngưỡng: vẫn cảnh báo, không xanh', async ({ page, request }, info) => {
  // đề riêng: hai người cùng thêm một ý, người đầu báo sai, người sau chỉ mở ra xem
  const make = async (tc: number) => {
    const t = await tokenFor(request, teacherLib(tc, info), ORG_LIB);
    const s = await createdDraft(request, t);
    await apiSay(request, t, s.id, 'thêm câu tính khoảng cách từ A đến (SBC)');
    return { t, id: s.id, done: await act(request, t, s.id, 'accept') };
  };
  const first = await make(36);
  const r = await request.post(`${BASE}/solutions/check`, { headers: bearer(first.t), data: { docId: first.done.draft!.id, verdict: 'sai' } });
  expect(r.status(), await r.text()).toBe(200);
  const other = await make(35);
  await resume(page, request, 35, info, other.id);
  const label = page.getByTestId('s2e4-lego-source');
  await expect(label).toContainText('Có thầy cô báo sai, cần kiểm lại');
  await expect(label).toHaveClass(/\bai\b/);
  await expect(page.getByTestId('s2e4-lego-count')).toHaveText(/^\d\/3 thầy cô đã kiểm$/);
  await expect(page.getByTestId('s2e4-lego-reported')).toHaveCount(0);
});

test('BUG-LEGO-18 đọc ảnh: chỗ nghi đề in lỗi có nhãn chữ và chú giải, chữ giữ nguyên', async ({ page, request }, info) => {
  await aiScenario(request, teacherLib(39, info), 's2e3:ocr-typo');
  await open(page, request, 39, info);
  await page.getByTestId('s2e4-lego-file').setInputFiles({ name: 'de.jpg', mimeType: 'image/jpeg', buffer: photo('LEGO-CHOP') });
  const cell = page.getByTestId('s2e3-cell-0');
  await expect(cell).toContainText('Nghi in lỗi 1');
  // cả câu đọc được ngay trên màn; mã nguồn chỉ mở khi bấm "Sửa chữ ô này"
  await expect(cell).toContainText('đáy bàng tam giác đều');
  await cell.getByText('Sửa chữ ô này').click();
  await expect(cell.getByRole('textbox')).toHaveValue(/đáy bàng tam giác/);
  await expect(page.getByTestId('s2e3-suspects')).toContainText('có thể là: bằng');
  await page.screenshot({ path: info.outputPath('suspect.png'), fullPage: true });
  await aiScenario(request, teacherLib(39, info), '');
});

test('BUG-LEGO-11 trùng y hệt bài đã lưu: không đưa nút "Vẫn lưu bài mới"', async ({ page, request }, info) => {
  await open(page, request, 40, info);
  await createDraft(page);
  // máy chủ đã có ca tích hợp cho cờ `exact`; ở đây chỉ kiểm giao diện đọc cờ đó
  await page.route('**/api/v1/teacher/lego/sessions/*/save', async (route) => {
    const r = await route.fetch({ url: route.request().url().replace(/\/save$/, ''), method: 'GET', postData: undefined });
    const s = (await r.json()) as { draft: { stem: string; parts: string[] } };
    await route.fulfill({ json: { ...s, saved: null, duplicate: { code: 'gv-x', stem: s.draft.stem, parts: s.draft.parts, exact: true } } });
  });
  await click(page, 's2e4-lego-finalize', '/save');
  await expect(page.getByTestId('s2e4-lego-duplicate')).toContainText('đã lưu rồi');
  await expect(page.getByTestId('s2e4-lego-save-anyway')).toHaveCount(0);
});

test('AC-S4-33, AC-S4-47: nhận nguyên văn đề xuất chỉnh đề thì "AI soạn 100%" còn, hoàn tác vẫn còn', async ({ page, request }, info) => {
  await open(page, request, 38, info);
  await createDraft(page);
  const head = page.getByTestId('s2e4-lego-origin');
  await expect(head).toHaveText('AI soạn 100%');
  const draft = page.getByTestId('s2e4-lego-draft');
  await say(page, 'thêm câu tính thể tích');
  await click(page, 's2e4-accept', '/accept');
  await expect(draft).toContainText('Tính thể tích');
  await expect(head).toHaveText('AI soạn 100%');
  await click(page, 's2e4-lego-undo', '/undo');
  await expect(draft).not.toContainText('Tính thể tích');
  await expect(head).toHaveText('AI soạn 100%');
});

test('AC-S4-49: sửa chữ đề xuất rồi nhận thì "AI soạn", hoàn tác về đề AI sinh thì "AI soạn 100%" hiện lại', async ({ page, request }, info) => {
  await open(page, request, 39, info);
  await createDraft(page);
  const head = page.getByTestId('s2e4-lego-origin');
  await say(page, 'thêm câu tính thể tích');
  await page.getByTestId('s2e4-edit').click();
  const input = page.getByTestId('s2e4-edit-input');
  await input.fill(`${await input.inputValue()} Làm tròn đến hàng phần mười.`);
  await click(page, 's2e4-accept', '/accept');
  await expect(head).toHaveText('AI soạn');
  await click(page, 's2e4-lego-undo', '/undo');
  await expect(page.getByTestId('s2e4-lego-draft')).not.toContainText('Làm tròn đến hàng phần mười');
  await expect(head).toHaveText('AI soạn 100%');
});
