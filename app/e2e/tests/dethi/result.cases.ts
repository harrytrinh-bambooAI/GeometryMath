/**
 * K-GEOEX21 · màn kết quả (E01, E02, D02 SC10) với DỮ LIỆU GIẢ: chặn mọi /api bằng page.route.
 * Ba đường kết quả là ĐỀ NGHỊ (F6-CAN-B11.md), máy chủ chưa có: ca này chỉ kiểm màn hình, chưa kiểm B11.
 * Cùng bộ ca chạy ở ui-chromium, ui-webkit (result.ui.spec.ts) và ui-iphone (result.iphone.spec.ts).
 */
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';

const LONG = '$' + Array.from({ length: 30 }, (_, i) => `x_{${i}}`).join('+') + '=\\dfrac{a\\sqrt{3}}{2}$';
const NAME_LONG = 'Nguyễn Trần Hoàng Bảo Ngọc Thảo Vy (HS-3)';
const hours = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();

const Q = [
  { number: 1, questionId: 'q1', type: 'tn4', points: 1, stem: `Thể tích khối chóp. Biết ${LONG}`, key: 'A', options: ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key === 'B' ? LONG : `Phương án ${key}` })) },
  { number: 2, questionId: 'q2', type: 'tn4', points: 1, stem: 'Câu hai', key: 'C', options: ['A', 'B', 'C', 'D'].map((key) => ({ key, text: key })) },
  { number: 3, questionId: 'q3', type: 'dung-sai', points: 4, stem: 'Cho hình lập phương', key: { a: true, b: false, c: true, d: true }, statements: ['a', 'b', 'c', 'd'].map((key) => ({ key, text: `Ý ${key}` })) },
  { number: 4, questionId: 'q4', type: 'tra-loi-ngan', points: 2, stem: 'Tính khoảng cách', key: '0,5' },
  { number: 5, questionId: 'q5', type: 'tra-loi-ngan', points: 2, stem: 'Làm tròn đến hai chữ số', key: '1,41' },
];
const a = (questionId: string, mark: string, earned?: number, value?: string) => ({ questionId, mark, earned, value });
const students = () => [
  // điểm thấp đứng trước điểm cao: màn không được sắp lại (E01-SC3)
  { studentId: 's5', name: 'HS-5', state: 'time_up', total: 4.5, answers: [a('q1', 'correct', 1), a('q2', 'correct', 1), a('q3', 'partial', 2.5), a('q4', 'blank', 0), a('q5', 'blank', 0)] },
  { studentId: 's1', name: 'HS-1', state: 'submitted', total: 9, answers: [a('q1', 'correct', 1), a('q2', 'wrong', 0), a('q3', 'correct', 4), a('q4', 'correct', 2, '0,5'), a('q5', 'correct', 2, '1,41')] },
  { studentId: 's2', name: 'HS-2', state: 'not_started', answers: [] },
  { studentId: 's3', name: NAME_LONG, state: 'submitted', late: true, total: 6, provisional: true, answers: [a('q1', 'correct', 1), a('q2', 'correct', 1), a('q3', 'correct', 4), a('q4', 'wrong', 0, '5'), a('q5', 'pending', undefined, '1;41')] },
  { studentId: 's4', name: 'HS-4', state: 'in_progress', answers: [] },
];

const quiz = { id: 'G1', title: 'Kiểm tra 15 phút: Khối đa diện', className: '11A-thử', classId: 'C1', examSetId: 'S1', examCode: '101', durationMinutes: 15, questionCount: 5, totalPoints: 10 };
const teacherQuiz = () => ({ ...quiz, openAt: hours(-3), dueAt: hours(-2), releaseAt: hours(-1.9) });

interface Mock {
  role: 'TEACHER' | 'STUDENT';
  students: ReturnType<typeof students>;
  /** em xem: trạng thái bài và giờ công bố (giờ so với bây giờ) */
  status: string;
  releaseIn: number;
  result: Record<string, unknown>;
  missing: boolean;
  gradeFails: boolean;
  /** máy chủ từ chối chấm (409 NOT_GRADABLE) */
  notGradable?: boolean;
  /** em đang làm bài: thông báo trả 409 QUIZ_OPEN */
  locked?: boolean;
  set?: unknown;
  calls: string[];
  grades: unknown[];
}

const LOCKED = 'Em đang làm bài kiểm tra. Nộp bài xong em hỏi tiếp được.';

const bankQ = (so: number, loai_cau: string, de_bai = `Câu ${so}`) => ({ so, phan: 'I', o: `I.${so}`, id_cau: `b${so}-${loai_cau}`, chu_de: 'c', dang_tx: 'd', muc_do: 'NB', loai_cau, diem: 1, de_bai, dap_an: 'A', nhan_may: 'da-kiem-chung' });
const bankSet = (status: string, ...variants: Array<ReturnType<typeof bankQ>[]>) => ({
  id: 'E1', name: 'Đề giữa kỳ', matrixCode: 'TN764', seed: 1, status, humanLabel: status === 'draft' ? 'Máy lắp' : 'Giáo viên đã duyệt', humanLabelCode: status,
  approvedAt: null, createdAt: hours(-1), source: 'bank', variants: variants.map((cau, i) => ({ code: String(101 + i), difficulty: 0.5, cau })),
});

const questionsFor = (patch: Array<Record<string, unknown>>) => Q.map((q, i) => ({ ...q, ...patch[i] }));
const released = () => ({
  attempted: true,
  total: 9,
  maxTotal: 10,
  questions: questionsFor([
    { chosen: 'A', mark: 'correct', earned: 1, solution: 'Áp dụng $V=\\dfrac13 Bh$.', solutionSource: 'ai' },
    { chosen: 'D', mark: 'wrong', earned: 0 },
    { chosen: { a: true, b: false, c: true, d: true }, mark: 'correct', earned: 4, solution: LONG, solutionSource: 'document' },
    { chosen: '0,5', mark: 'correct', earned: 2, solution: '   ' },
    { chosen: '1,41', mark: 'correct', earned: 2 },
  ]),
});

async function mock(page: Page, patch: Partial<Mock> = {}): Promise<Mock> {
  const state: Mock = { role: 'TEACHER', students: students(), status: 'submitted', releaseIn: -1, result: released(), missing: false, gradeFails: false, calls: [], grades: [], ...patch };
  const teacher = () => ({ serverTime: hours(0), quiz: teacherQuiz(), questions: Q, students: state.students });
  const mine = () => ({ id: 'G1', title: quiz.title, className: quiz.className, status: state.status, openAt: hours(-3), dueAt: hours(-2), durationMinutes: 15, questionCount: 5, releaseAt: hours(state.releaseIn) });
  await page.addInitScript(() => sessionStorage.setItem('geo.token', 'gia'));
  await page.route('**/api/**', async (route: Route) => {
    const rq = route.request();
    const path = new URL(rq.url()).pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    const notFound = () => json({ code: 'NOT_FOUND', message: 'Không tìm thấy dữ liệu yêu cầu.' }, 404);
    state.calls.push(`${rq.method()} ${path}`);
    if (path === '/api/v1/account/me')
      return json({ id: 'u1', role: state.role, displayName: state.role === 'TEACHER' ? 'GV-1' : 'HS-1', email: null, loginType: 'PASSWORD', consentStatus: 'GRANTED', privacyAccepted: true });
    if (path === '/api/v1/account/features') return json({ gradingEnabled: false, aiGradingEnabled: false, quizEnabled: true });
    if (path === '/api/exams') return json({ items: [] });
    if (path === '/api/exams/E1' && state.set) return json(state.set);
    if (path.startsWith('/api/v1/notifications') && state.locked)
      return json({ code: 'CONFLICT', message: LOCKED, details: [{ field: 'quiz', message: 'QUIZ_OPEN' }] }, 409);
    if (path === '/api/v1/teacher/my-classes') return json({ items: [{ id: 'C1', name: '11A-thử' }] });
    if (path === '/api/v1/teacher/quizzes') return json({ items: [teacherQuiz()] });
    // sai vai: như máy chủ thật (API-M1 mục 3e, 3g)
    if (state.role === 'STUDENT' && path.startsWith('/api/v1/teacher/quizzes/G1/'))
      return json({ code: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này.' }, 403);
    if (path === '/api/v1/teacher/quizzes/G1/results') return state.missing ? notFound() : json(teacher());
    const grade = /^\/api\/v1\/teacher\/quizzes\/G1\/students\/(\w+)\/questions\/(\w+)\/grade$/.exec(path);
    if (grade && rq.method() === 'PUT') {
      const correct = (rq.postDataJSON() as { correct: boolean }).correct;
      state.grades.push({ studentId: grade[1], questionId: grade[2], correct });
      if (state.notGradable) return json({ code: 'CONFLICT', message: 'Câu này không chấm tay được.', details: [{ field: 'questionId', message: 'NOT_GRADABLE' }] }, 409);
      if (state.gradeFails) return json({ code: 'INTERNAL_ERROR', message: 'Đã có lỗi xảy ra, vui lòng thử lại.' }, 500);
      const s = state.students.find((x) => x.studentId === grade[1])!;
      const i = s.answers.findIndex((x) => x.questionId === grade[2]);
      const old = s.answers[i]!;
      const earned = correct ? 2 : 0;
      s.total = s.total! - (old.earned ?? 0) + earned;
      Object.assign(old, { mark: correct ? 'correct' : 'wrong', earned, autoMark: (old as { autoMark?: string }).autoMark ?? old.mark, graded: { by: 'GV-1', at: hours(0), correct } });
      s.provisional = s.answers.some((x) => x.mark === 'pending');
      return json(teacher());
    }
    if (path === '/api/v1/student/quizzes') return json({ serverTime: hours(0), items: [mine()] });
    if (path === '/api/v1/student/quizzes/G1') return json({ serverTime: hours(0), quiz: mine() });
    if (path === '/api/v1/student/quizzes/G1/result') return json({ serverTime: hours(0), quiz: mine(), ...state.result });
    return notFound();
  });
  return state;
}

const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'tràn ngang').toBeLessThanOrEqual(0);

async function touchTargets(page: Page, root: string) {
  const small = await page.locator(`${root} :is(button, a.btn, summary)`).evaluateAll((els) =>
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

export function resultCases() {
  test('E01-SC1, SC3 · từ danh sách đề đã giao mở kết quả: đủ lớp đúng thứ tự, chưa nộp không có điểm 0, không hạng', async ({ page }) => {
    await mock(page);
    await page.goto('/gv/bai-co-cham');
    await page.getByTestId('dt-result-G1').click();
    const board = page.getByTestId('dt-board');
    await expect(board.locator('[data-testid^="dt-row-"]')).toHaveCount(5);
    expect(await board.locator('[data-testid^="dt-row-"]').evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')))).toEqual(
      ['s5', 's1', 's2', 's3', 's4'].map((s) => `dt-row-${s}`),
    );
    await expect(page.getByTestId('dt-row-s1')).toContainText('9,00');
    await expect(page.getByTestId('dt-row-s2')).toContainText('Chưa bắt đầu');
    await expect(page.getByTestId('dt-row-s2')).toContainText('—');
    await expect(page.getByTestId('dt-row-s2')).not.toContainText('0,00');
    await expect(page.getByTestId('dt-row-s4')).toContainText('Đang làm');
    await expect(page.getByTestId('dt-row-s5')).toContainText('Đã nộp (hết giờ)');
    await expect(page.getByTestId('dt-row-s3')).toContainText('Đã nộp · nộp muộn');
    await expect(page.getByTestId('dt-counts')).toContainText('3 đã nộp');
    await expect(page.getByTestId('dt-counts')).toContainText('1 chưa bắt đầu');
    await expect(page.getByTestId('dt-tresult')).not.toContainText(/hạng|Xếp theo/i);
    await expect(page.getByRole('columnheader').getByRole('button')).toHaveCount(0);
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-tresult]');
    await shot(page, '10-thay-ket-qua');
  });

  test('D02-SC10, FC1, FC3 · thầy chốt Đúng câu chờ: tổng tính lại, hết "tạm tính", ghi ai chấm; đổi lại được', async ({ page }) => {
    const server = await mock(page);
    await page.goto('/gv/bai-co-cham/de/G1');
    await expect(page.getByTestId('dt-row-s3')).toContainText('tạm tính');
    await expect(page.getByTestId('dt-row-s1')).not.toContainText('tạm tính');
    await expect(page.getByTestId('dt-waiting')).toContainText('Chờ thầy cô (1)');
    await expect(page.getByTestId('dt-waiting')).toContainText('em gõ 1;41');
    // ô trống và câu trắc nghiệm không có nút
    await expect(page.locator('button[data-testid^="dt-cell-s5-"]')).toHaveCount(0);
    await expect(page.locator('button[data-testid="dt-cell-s1-2"]')).toHaveCount(0);
    await page.getByTestId('dt-cell-s3-5').click();
    const box = page.getByTestId('dt-grade');
    await expect(box).toContainText(`${NAME_LONG} · câu 5`);
    await expect(box).toContainText('Chờ thầy cô');
    await expect(box).toContainText('1;41');
    await expect(box).toContainText('1,41');
    await expect(page.getByTestId('dt-grade-close')).toBeFocused();
    await noSideScroll(page);
    await shot(page, '11-thay-hop-cham');
    await page.getByTestId('dt-grade-ok').click();
    await expect(box).toHaveCount(0);
    await expect(page.getByTestId('dt-graded')).toContainText(`Đã chấm Đúng câu 5 của ${NAME_LONG}. Tổng tính lại: 8,00.`);
    await expect(page.getByTestId('dt-cell-s3-5')).toBeFocused();
    await expect(page.getByTestId('dt-row-s3')).toContainText('8,00');
    await expect(page.getByTestId('dt-row-s3')).not.toContainText('tạm tính');
    await expect(page.getByTestId('dt-row-s1')).toContainText('9,00');
    await expect(page.getByTestId('dt-waiting')).toHaveCount(0);
    await page.getByTestId('dt-cell-s3-5').click();
    await expect(box).toContainText('GV-1 chấm Đúng lúc');
    await page.getByTestId('dt-grade-no').click();
    await expect(page.getByTestId('dt-row-s3')).toContainText('6,00');
    expect(server.grades).toEqual([
      { studentId: 's3', questionId: 'q5', correct: true },
      { studentId: 's3', questionId: 'q5', correct: false },
    ]);
  });

  test('D02 · lưu chấm lỗi thì giữ hộp, điểm không đổi', async ({ page }) => {
    await mock(page, { gradeFails: true });
    await page.goto('/gv/bai-co-cham/de/G1');
    await page.getByTestId('dt-cell-s3-5').click();
    await page.getByTestId('dt-grade-ok').click();
    await expect(page.getByTestId('dt-grade').getByTestId('dt-error')).toBeVisible();
    await page.getByTestId('dt-grade-close').click();
    await expect(page.getByTestId('dt-row-s3')).toContainText('6,00');
  });

  test('D02-FC3, FC4 · máy chủ không cho chấm: giữ hộp, hiện câu máy chủ, điểm không đổi', async ({ page }) => {
    await mock(page, { notGradable: true });
    await page.goto('/gv/bai-co-cham/de/G1');
    await page.getByTestId('dt-cell-s3-5').click();
    await page.getByTestId('dt-grade-ok').click();
    await expect(page.getByTestId('dt-grade').getByTestId('dt-error')).toContainText('Câu này không chấm tay được.');
    await page.getByTestId('dt-grade-close').click();
    await expect(page.getByTestId('dt-row-s3')).toContainText('6,00');
  });

  test('D02-FC4 · học sinh mở đường chấm của thầy cô: máy chủ từ chối, không có bảng, không có nút chấm', async ({ page }) => {
    const server = await mock(page, { role: 'STUDENT' });
    await page.goto('/gv/bai-co-cham/de/G1');
    await expect(page.getByTestId('dt-error')).toContainText('Bạn không có quyền');
    await expect(page.getByTestId('dt-board')).toHaveCount(0);
    await expect(page.locator('[data-testid^="dt-cell-"], [data-testid^="dt-grade"]')).toHaveCount(0);
    expect(server.grades).toEqual([]);
  });

  test('B04 · đang làm bài thì trang thông báo im: không báo lỗi đỏ, không nói "chưa có thông báo"', async ({ page }) => {
    await mock(page, { role: 'STUDENT', locked: true });
    await page.goto('/hs/thong-bao');
    const box = page.getByTestId('s3e4-locked');
    await expect(box).toContainText(LOCKED);
    await expect(box.getByRole('link', { name: 'Quay lại bài kiểm tra' })).toHaveAttribute('href', '/hs/bai-kiem-tra');
    await expect(page.locator('#root [role=alert], #root .alert')).toHaveCount(0);
    await expect(page.locator('#root')).not.toContainText(/Chưa tải được|Chưa có thông báo/);
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=s3e4-notifications]');
    await shot(page, '15-em-thong-bao-khi-lam-bai');
  });

  test('MSG-DT-23, 24 · đề có câu tự luận, câu cần hình: cảnh báo kèm số câu; không mã nào giao được thì ẩn "Giao cho lớp"', async ({ page }) => {
    const bad = [bankQ(1, 'tn4'), bankQ(2, 'tu-luan'), { ...bankQ(3, 'tn4', 'Cho hình vẽ bên.'), can_hinh: true }];
    const server = await mock(page, { set: bankSet('approved', bad) });
    await page.goto('/gv/ra-de/E1');
    const warn = page.getByTestId('dt-paper-warn');
    await expect(warn).toContainText('Đề có câu tự luận: câu 2.');
    await expect(warn).toContainText('Bản này chưa phát được hình. Đề có câu cần hình: câu 3.');
    await expect(page.getByTestId('dt-assign-link')).toHaveCount(0);
    await noSideScroll(page);
    await shot(page, '16-thay-de-khong-giao-duoc');

    // mã 102 giao được: nút còn, cảnh báo theo mã đang xem
    server.set = bankSet('approved', bad, [bankQ(1, 'tn4')]);
    await page.reload();
    await expect(warn).toBeVisible();
    await expect(page.getByTestId('dt-assign-link')).toBeVisible();
    await page.getByTestId('s5e2-ma-102').click();
    await expect(warn).toHaveCount(0);
  });

  test('E01 · chưa ai nộp vẫn đủ em; không phải lớp mình thì "Không tìm thấy bài này."', async ({ page }) => {
    const server = await mock(page, { students: students().map((s) => ({ ...s, state: 'not_started', total: undefined, provisional: false, late: false, answers: [] })) as unknown as Mock['students'] });
    await page.goto('/gv/bai-co-cham/de/G1');
    await expect(page.getByTestId('dt-tresult')).toContainText('Chưa em nào nộp bài.');
    await expect(page.getByTestId('dt-board').locator('[data-testid^="dt-row-"]')).toHaveCount(5);
    await expect(page.getByTestId('dt-board')).not.toContainText('0,00');
    server.missing = true;
    await page.getByTestId('dt-reload').click();
    await expect(page.getByTestId('dt-tresult')).toContainText('Không tìm thấy bài này.');
    await expect(page.getByTestId('dt-board')).toHaveCount(0);
  });

  test('B04-SC2, E02-FC1 · trước công bố em không thấy điểm, đáp án, và không gọi đường kết quả', async ({ page }) => {
    const server = await mock(page, { role: 'STUDENT', releaseIn: 1 });
    await page.goto('/hs/bai-kiem-tra/G1');
    await expect(page.getByTestId('dt-state')).toContainText(/Đã nộp\. Điểm hiện lúc \d\d:\d\d/);
    await expect(page.getByTestId('dt-score')).toHaveCount(0);
    await expect(page.locator('[data-testid^="dt-result-q-"]')).toHaveCount(0);
    await expect(page.locator('#root')).not.toContainText(/Đáp án|9,00|Lời giải/);
    expect(server.calls.filter((c) => c.endsWith('/result'))).toEqual([]);
  });

  test('E02-SC1, SC5 · sau công bố: điểm, "Em chọn D · Đáp án C", từng ý, lời giải có nhãn nguồn, câu không lời giải nói rõ', async ({ page }) => {
    await mock(page, { role: 'STUDENT' });
    await page.goto('/hs/bai-kiem-tra/G1');
    await expect(page.getByTestId('dt-score')).toContainText('9,00 / 10');
    await expect(page.getByTestId('dt-score')).not.toContainText('tạm tính');
    await expect(page.getByTestId('dt-result-q-2')).toContainText('Em chọn D · Đáp án C');
    await expect(page.getByTestId('dt-result-q-2')).toContainText('✗ Sai');
    await expect(page.getByTestId('dt-result-q-2')).toContainText('0,0 / 1,0 điểm');
    await expect(page.getByTestId('dt-st-3-b')).toContainText('Em chọn Sai · Đáp án Sai');
    await expect(page.getByTestId('dt-result-q-4')).toContainText('Em trả lời 0,5 · Đáp án');
    await expect(page.getByTestId('dt-result-q-1').locator('details')).toContainText('AI soạn');
    await expect(page.getByTestId('dt-result-q-3').locator('details')).not.toContainText('AI soạn');
    for (const n of [2, 4, 5]) {
      await expect(page.getByTestId(`dt-result-q-${n}`)).toContainText('Câu này chưa có lời giải. Em xem đáp án.');
      await expect(page.getByTestId(`dt-result-q-${n}`).locator('details')).toHaveCount(0);
    }
    await page.getByTestId('dt-result-q-1').locator('summary').click();
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-result-page]');
    await shot(page, '12-em-ket-qua');
    await page.getByTestId('dt-jump-5').click();
    await expect(page.locator('#dt-r5')).toBeFocused();
  });

  test('E02-SC2 · còn câu chờ: tổng "tạm tính", câu đó không ghi đúng / sai, không ghi điểm câu', async ({ page }) => {
    const result = released();
    Object.assign(result.questions[4]!, { mark: 'pending', earned: undefined, chosen: '1;41' });
    await mock(page, { role: 'STUDENT', result: { ...result, total: 7, provisional: true } });
    await page.goto('/hs/bai-kiem-tra/G1');
    await expect(page.getByTestId('dt-score')).toContainText('tạm tính');
    await expect(page.getByTestId('dt-score')).toContainText('Điểm tạm tính: còn 1 câu chờ thầy cô.');
    const q5 = page.getByTestId('dt-result-q-5');
    await expect(q5).toContainText('Câu này chờ thầy cô xem.');
    await expect(q5.locator('.chip.grn, .chip.red')).toHaveCount(0);
    await expect(q5).not.toContainText('điểm');
    await noSideScroll(page);
    await shot(page, '13-em-tam-tinh');
  });

  test('E02 · em không làm: không có điểm, vẫn thấy đề và đáp án, "Chưa làm"', async ({ page }) => {
    const result = { attempted: false, maxTotal: 10, questions: questionsFor(Q.map(() => ({ mark: 'blank' }))) };
    await mock(page, { role: 'STUDENT', status: 'missed', result });
    await page.goto('/hs/bai-kiem-tra/G1');
    await expect(page.getByTestId('dt-result-page')).toContainText('Em không làm bài này nên không có điểm.');
    await expect(page.getByTestId('dt-score')).toHaveCount(0);
    await expect(page.getByTestId('dt-result-q-2')).toContainText('Chưa làm · Đáp án C');
    await expect(page.getByTestId('dt-st-3-a')).toContainText('Chưa làm · Đáp án Đúng');
    await noSideScroll(page);
    await shot(page, '14-em-khong-lam');
  });
}
