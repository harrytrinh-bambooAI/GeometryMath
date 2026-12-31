/**
 * K-GEOEX12 · đề thi bản 1 với DỮ LIỆU GIẢ đúng API-M1 v1.01 (chặn mọi /api bằng page.route, không cần máy chủ Java).
 * Phần cần lưu / nộp thật (B02 SC3, SC4, FC1) chỉ kiểm màn hình: chờ B9.
 * Cùng bộ ca chạy ở ui-chromium, ui-webkit (take.ui.spec.ts) và ui-iphone (take.iphone.spec.ts).
 */
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';

const LONG = '$' + Array.from({ length: 30 }, (_, i) => `x_{${i}}`).join('+') + '=\\dfrac{a\\sqrt{3}}{2}$';
const QUESTIONS = [
  { number: 1, questionId: 'q1', type: 'tn4', points: 1, stem: `Thể tích khối chóp. Biết ${LONG}`, options: [
    { key: 'A', text: '$a^3$' }, { key: 'B', text: LONG }, { key: 'C', text: '$\\dfrac{a^3}{3}$' }, { key: 'D', text: 'Một đáp án chữ rất dài '.repeat(6) }] },
  { number: 2, questionId: 'q2', type: 'tn4', points: 1, stem: 'Câu hai', options: ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key })) },
  { number: 3, questionId: 'q3', type: 'dung-sai', points: 4, stem: 'Cho hình lập phương', statements: [
    { key: 'a', text: LONG }, { key: 'b', text: 'Ý b' }, { key: 'c', text: 'Ý c' }, { key: 'd', text: 'Ý d' }] },
  { number: 4, questionId: 'q4', type: 'tra-loi-ngan', points: 2, stem: 'Tính khoảng cách' },
  { number: 5, questionId: 'q5', type: 'tra-loi-ngan', points: 2, stem: 'Tính góc' },
];

const hours = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();
const base = { className: '11A-thử', openAt: hours(-1), dueAt: hours(5), durationMinutes: 45, questionCount: 5, releaseAt: hours(6) };
const QUIZZES = {
  wait: { ...base, id: 'wait', title: 'Bài chưa mở', status: 'not_open', openAt: hours(1), durationMinutes: undefined, questionCount: undefined, releaseAt: undefined },
  go: { ...base, id: 'go', title: 'Kiểm tra 15 phút: Khối đa diện', status: 'open' },
  sent: { ...base, id: 'sent', title: 'Bài đã nộp', status: 'submitted', submittedAt: hours(-0.5) },
};
const doing = { ...QUIZZES.go, status: 'in_progress', startedAt: hours(0), deadlineAt: hours(0.75) };

interface Mock {
  quiz: boolean;
  grading: boolean;
  answers: Array<{ questionId: string; value: unknown }>;
  posts: Array<{ path: string; body: unknown }>;
  shared: boolean;
}

async function mock(page: Page, patch: Partial<Mock> = {}): Promise<Mock> {
  const state: Mock = { quiz: true, grading: false, answers: [], posts: [], shared: false, ...patch };
  let started = state.answers.length > 0;
  const given: unknown[] = [];
  await page.addInitScript(() => sessionStorage.setItem('geo.token', 'gia'));
  await page.route('**/api/**', async (route: Route) => {
    const rq = route.request();
    const path = new URL(rq.url()).pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (rq.method() !== 'GET') state.posts.push({ path, body: rq.postData() ? rq.postDataJSON() : null });
    if (path === '/api/v1/account/features') return json({ gradingEnabled: state.grading, aiGradingEnabled: false, quizEnabled: state.quiz, aiMode: 'mock' });
    if (path === '/api/v1/student/quizzes') return json({ serverTime: hours(0), items: Object.values(QUIZZES) });
    const m = /^\/api\/v1\/student\/quizzes\/(\w+)(\/start)?$/.exec(path);
    if (m) {
      if (m[2]) started = true;
      const quiz = started && m[1] === 'go' ? doing : QUIZZES[m[1] as keyof typeof QUIZZES];
      return json({ serverTime: hours(0), quiz, ...(quiz.status === 'in_progress' ? { questions: QUESTIONS, answers: state.answers } : {}) });
    }
    if (path === '/api/exams') return json({ items: [{ id: 'S1', name: 'Đề Đ-1 '.repeat(8), status: 'approved' }, { id: 'S2', name: 'Đề nháp', status: 'draft' }] });
    if (path === '/api/exams/S1') return json({ id: 'S1', variants: [{ code: '101', thoi_gian_phut: 15, cau: QUESTIONS }] });
    if (path === '/api/v1/teacher/my-classes') return json({ items: [{ id: 'C1', name: '11A-thử' }] });
    if (path === '/api/v1/teacher/quizzes') {
      if (rq.method() === 'GET') return json({ items: given });
      const body = rq.postDataJSON() as Record<string, unknown>;
      if (state.shared && !body.confirmSharedPaper)
        return json({ code: 'CONFLICT', message: 'Đề này đang giao cho lớp 11B-thử.', details: [{ field: 'confirmSharedPaper', message: 'SHARED_PAPER' }] }, 409);
      const quiz = { ...body, id: 'G1', title: 'Đề Đ-1', className: '11A-thử', examCode: '101', releaseAt: hours(9), questionCount: 5, totalPoints: 10 };
      given.push(quiz);
      return json(quiz, 201);
    }
    return json({ code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu yêu cầu.' }, 404);
  });
  return state;
}

const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'tràn ngang').toBeLessThanOrEqual(0);

/** Nút, đường dẫn, dòng phương án đang thấy đều ≥ 44 × 44. */
async function touchTargets(page: Page, root: string) {
  const small = await page.locator(`${root} :is(button, a.btn, a.dt-exit, label.dt-option, select, input:not([type=radio]))`).evaluateAll((els) =>
    els
      .map((e) => ({ name: e.getAttribute('data-testid') ?? e.textContent, box: e.getBoundingClientRect() }))
      .filter((e) => e.box.width > 0 && (e.box.height < 43.5 || e.box.width < 43.5))
      .map((e) => `${e.name} ${Math.round(e.box.width)}x${Math.round(e.box.height)}`),
  );
  expect(small).toEqual([]);
}

const SHOTS = process.env.GEO_DT_SHOTS;
const shot = async (page: Page, name: string) => {
  if (SHOTS && test.info().project.name === 'ui-iphone') await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
};

export function cases() {
  test('B02-SC5 · B01-SC1 danh sách đủ ba trạng thái; bài chưa mở chỉ có tên, lớp, giờ mở, hạn', async ({ page }) => {
    await mock(page);
    await page.goto('/hs/bai-kiem-tra');
    await expect(page.getByTestId('dt-item-go')).toContainText('Chưa làm');
    await expect(page.getByTestId('dt-item-wait')).toContainText('Chưa mở');
    await expect(page.getByTestId('dt-item-sent')).toContainText('Đã nộp');
    await expect(page.getByTestId('dt-nav')).toBeVisible();
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-list-page]');
    await shot(page, '01-danh-sach');
    await page.getByRole('link', { name: 'Xem: Bài chưa mở' }).click();
    await expect(page.getByTestId('dt-state')).toContainText(/Bài mở lúc \d\d:\d\d, \d\d\/\d\d\/\d{4}\./);
    await expect(page.getByTestId('dt-state')).not.toContainText('phút ·');
    await expect(page.getByTestId('dt-start')).toHaveCount(0);
    await shot(page, '02-chua-mo');
  });

  test('B02-SC1, SC2 · giao rồi em bắt đầu, chọn cả ba loại câu, đổi câu vẫn còn, hỏi trước khi nộp', async ({ page }) => {
    const server = await mock(page);
    await page.goto('/hs/bai-kiem-tra/go');
    await shot(page, '03-truoc-khi-lam');
    await page.getByTestId('dt-start').click();
    await expect(page.getByTestId('dt-take')).toBeVisible();
    await expect(page.locator('[data-testid^="dt-q-"][data-mark]')).toHaveCount(5);
    await expect(page.locator('.dt-take input:checked')).toHaveCount(0);
    await expect(page.getByTestId('dt-clock')).toHaveText(/Còn 4\d phút/);
    await expect(page.locator('.rail')).toBeHidden();
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-take]');
    await shot(page, '04-lam-tn');

    await page.getByTestId('dt-opt-B').click();
    await page.getByTestId('dt-q-3').click();
    await page.getByTestId('dt-tf-a-dung').click();
    await page.getByTestId('dt-tf-b-sai').click();
    await expect(page.getByTestId('dt-q-3')).toHaveAttribute('aria-label', 'Câu 3, chưa đủ ý');
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-take]');
    await shot(page, '05-lam-dung-sai');
    await page.getByTestId('dt-q-4').click();
    await page.getByTestId('dt-ans').fill('12');
    await page.getByTestId('dt-ans').press('ArrowLeft');
    await page.getByTestId('dt-key-comma').click();
    await expect(page.getByTestId('dt-ans')).toHaveValue('1,2');
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-take]');
    await shot(page, '06-lam-tra-loi-ngan');

    await page.getByTestId('dt-q-1').click();
    await expect(page.getByRole('radio', { name: /^B\./ })).toBeChecked();
    await page.getByTestId('dt-q-3').click();
    await expect(page.getByTestId('dt-tf-a-dung').locator('input')).toBeChecked();
    await expect(page.getByTestId('dt-tf-b-sai').locator('input')).toBeChecked();
    await page.getByTestId('dt-prev').click();
    await page.getByTestId('dt-next').click();
    await page.getByTestId('dt-next').click();
    await expect(page.getByTestId('dt-ans')).toHaveValue('1,2');

    // câu 3 thiếu ý, câu 2 và 5 trống: còn 3; đủ n = 2 thì làm thêm câu 2
    await page.getByTestId('dt-q-2').click();
    await page.getByTestId('dt-opt-A').click();
    await page.getByTestId('dt-submit').click();
    await expect(page.getByTestId('dt-dialog')).toContainText('Em còn 2 câu chưa làm. Nộp bài?');
    await expect(page.getByTestId('dt-cancel')).toBeFocused();
    await shot(page, '07-hoi-nop');
    await page.getByTestId('dt-cancel').click();
    await expect(page.getByTestId('dt-dialog')).toHaveCount(0);
    await page.getByTestId('dt-submit').click();
    await page.getByTestId('dt-confirm').click();
    await expect(page.getByTestId('dt-not-sent')).toContainText('Bài chưa nộp.'); // chờ B9
    expect(server.posts.map((p) => p.path)).toEqual(['/api/v1/student/quizzes/go/start']);
  });

  test('B02-SC4 (chờ B9, dữ liệu giả) đáp án máy chủ trả được điền lại, không bấm Bắt đầu lần hai', async ({ page }) => {
    await mock(page, { answers: [{ questionId: 'q1', value: 'C' }, { questionId: 'q4', value: '0,5' }] });
    await page.goto('/hs/bai-kiem-tra/go');
    await page.getByTestId('dt-start').or(page.getByTestId('dt-take')).first().waitFor();
    if (await page.getByTestId('dt-start').count()) await page.getByTestId('dt-start').click();
    await expect(page.getByTestId('dt-opt-C').locator('input')).toBeChecked();
    await page.getByTestId('dt-q-4').click();
    await expect(page.getByTestId('dt-ans')).toHaveValue('0,5');
  });

  test('B02-SC3, FC1 (chờ B9, dữ liệu giả) bài đã nộp: báo giờ công bố, không còn ô sửa', async ({ page }) => {
    await mock(page);
    await page.goto('/hs/bai-kiem-tra/sent');
    await expect(page.getByTestId('dt-state')).toContainText(/Đã nộp\. Điểm hiện lúc \d\d:\d\d/);
    await expect(page.getByTestId('dt-state')).toContainText('Bài đã nộp, không sửa được.');
    await expect(page.locator('[data-testid=dt-quiz-page] :is(input, [data-testid=dt-start])')).toHaveCount(0);
    await shot(page, '08-da-nop');
  });

  test('B01-SC4, SC5 · giao bài: công bố = hạn + 2 phút, đề đang giao lớp khác phải bấm "Vẫn giao"', async ({ page }) => {
    const server = await mock(page, { shared: true });
    await page.goto('/gv/bai-co-cham');
    await expect(page.getByTestId('dt-assign')).toBeDisabled();
    await expect(page.getByTestId('dt-set').locator('option')).toHaveCount(2); // đề nháp không có trong danh sách
    await page.getByTestId('dt-set').selectOption('S1');
    await expect(page.getByTestId('dt-minutes')).toHaveValue('15');
    await page.getByTestId('dt-class').selectOption('C1');
    await page.getByTestId('dt-open').fill('2027-01-05T08:00');
    await page.getByTestId('dt-due').fill('2027-01-05T07:00');
    await expect(page.getByTestId('dt-err-open')).toHaveText('Giờ mở phải trước hạn nộp.');
    await page.getByTestId('dt-due').fill('2027-01-05T09:00');
    await expect(page.getByTestId('dt-release')).toContainText('09:02, 05/01/2027');
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-assign-page]');
    await shot(page, '09-giao-bai');
    await page.getByTestId('dt-assign').click();
    await expect(page.getByTestId('dt-shared-dialog')).toContainText('11B-thử');
    await shot(page, '10-de-dang-giao-lop-khac');
    await page.getByTestId('dt-assign-anyway').click();
    await expect(page.getByTestId('dt-assigned')).toHaveText('Đã giao cho lớp 11A-thử.');
    await expect(page.getByTestId('dt-given-G1')).toBeVisible();
    expect(server.posts.at(-1)?.body).toEqual({
      classId: 'C1', examSetId: 'S1', examCode: '101', openAt: '2027-01-05T08:00:00+07:00', dueAt: '2027-01-05T09:00:00+07:00',
      durationMinutes: 15, confirmSharedPaper: true,
    });
  });

  test('F04-SC2 · bật làm đề, tắt chấm ảnh: có menu làm đề, không có Nộp bài viết tay, giao bài không có tab', async ({ page }) => {
    await mock(page);
    await page.goto('/hs/bai-kiem-tra');
    await expect(page.getByTestId('dt-nav')).toBeVisible();
    await expect(page.getByTestId('s5e4-nav-nop-bai')).toHaveCount(0);
    await page.goto('/gv/bai-co-cham');
    await expect(page.getByTestId('dt-assign-page')).toBeVisible();
    await expect(page.getByRole('tablist')).toHaveCount(0);
  });

  test('F04-SC2 · bật cả hai: có tab, mở sẵn "Bài viết tay" như trước, bấm sang "Trắc nghiệm"', async ({ page }) => {
    await mock(page, { grading: true });
    await page.goto('/gv/bai-co-cham');
    await expect(page.getByTestId('s5e4-graded-page')).toBeVisible();
    await page.getByRole('tab', { name: 'Trắc nghiệm' }).click();
    await expect(page.getByTestId('dt-assign-page')).toBeVisible();
    await touchTargets(page, '[role=tablist]');
  });

  test('F04-FC1 · tắt công tắc: không menu, mở thẳng thì "Tính năng chưa bật"', async ({ page }) => {
    const server = await mock(page, { quiz: false });
    for (const path of ['/hs/bai-kiem-tra', '/hs/bai-kiem-tra/go', '/gv/bai-co-cham']) {
      await page.goto(path);
      await expect(page.getByTestId('shell-feature-off')).toContainText('Tính năng chưa bật');
      await expect(page.getByTestId('dt-nav')).toHaveCount(0);
      await expect(page.getByTestId('s5e4-nav-bai-co-cham')).toHaveCount(0);
    }
    expect(server.posts).toEqual([]);
  });
}

export { mock, noSideScroll, touchTargets };
