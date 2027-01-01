/**
 * K-GEOEX12, K-GEOEX16 · một vòng với máy chủ THẬT (B1, B7, B8, B9): thầy giao đề đã duyệt, em làm, tự lưu, mất mạng, nộp, hết giờ.
 * K-GEOEX37 · kết quả (B11), chấm Đúng / Sai (B12), thông báo im khi đang làm, cảnh báo đề không giao được.
 * Cần máy chủ bật công tắc: `GEO_DETHI_QUIZ_ENABLED=true GEO_DT_REAL=1 make e2e ARGS="tests/dethi/real --project=ui-chromium"`.
 */
import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, devToken } from '../e1/e1.ts';
import { CLASS_11A1, createSet, importBank, lanToken, TN764 } from '../s5e2/s5e2.ts';

const STUDENT = 'F-S3-020';
// Mỗi ca một em riêng: em vừa làm bài hết giờ còn bị khoá thêm 120 s, ca sau dùng chung em thì đỏ (K-GEOEX107).
const ROUND_STUDENT = 'F-S3-022';
const TABLE_STUDENT = 'F-S3-023';
const local = (ms: number) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 16); // ô datetime-local, giờ Việt Nam
const vn = (ms: number) => `${local(ms)}:00+07:00`;
const SHOTS = process.env.GEO_DT_SHOTS;

test.skip(process.env.GEO_DT_REAL !== '1', 'chỉ chạy khi máy chủ bật công tắc làm đề (GEO_DT_REAL=1)');

test('giao bài → làm → tự lưu, mở lại, mất mạng → nộp; bài thứ hai hết giờ (máy chủ thật)', async ({ browser, request }, info) => {
  test.skip(info.project.name !== 'ui-chromium', 'một vòng trên Chromium');
  test.setTimeout(240_000);
  await importBank(request);
  const lan = await lanToken(request);

  // Ngân hàng có câu cần hình: thử từng seed tới khi có đề máy chủ cho giao.
  let setId = '';
  let refused = '';
  for (let seed = 1; seed <= 25 && !setId; seed++) {
    const created = await createSet(request, lan, { matrixCode: TN764, variantCount: 1, seed, name: `Đề thật ${seed}` });
    expect(created.status(), await created.text()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    expect((await request.post(`${API}/api/exams/${id}/approve`, { headers: bearer(lan) })).status()).toBe(200);
    const probe = await request.post(`${API}/api/v1/teacher/quizzes`, {
      headers: bearer(lan),
      data: { classId: CLASS_11A1, examSetId: id, title: 'Bài dò', openAt: vn(Date.now() + 86_400_000), dueAt: vn(Date.now() + 90_000_000), durationMinutes: 15 },
    });
    if (probe.status() === 201) setId = id;
    else refused = await probe.text();
  }
  expect(setId, `không seed nào giao được: ${refused}`).not.toBe('');

  const viewport = { width: 390, height: 664 };
  const teacher = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await teacher.addInitScript((t) => sessionStorage.setItem('geo.token', t), lan);
  await teacher.goto('/gv/bai-co-cham');
  await teacher.getByTestId('dt-tab-quiz').click(); // hồ sơ dev bật cả chấm ảnh lẫn làm đề
  await teacher.getByTestId('dt-set').selectOption(setId);
  await expect(teacher.getByTestId('dt-minutes')).not.toHaveValue('');
  await teacher.getByTestId('dt-class').selectOption(CLASS_11A1);
  await teacher.getByTestId('dt-open').fill(local(Date.now() - 60_000));
  await teacher.getByTestId('dt-due').fill(local(Date.now() + 3 * 3_600_000));
  const [assigned] = await Promise.all([
    teacher.waitForResponse((r) => r.url().endsWith('/api/v1/teacher/quizzes') && r.request().method() === 'POST'),
    teacher.getByTestId('dt-assign').click(),
  ]);
  expect(assigned.status(), await assigned.text()).toBe(201);
  const quizId = ((await assigned.json()) as { id: string }).id;
  await expect(teacher.getByTestId('dt-assigned')).toBeVisible();
  await expect(teacher.getByTestId(`dt-given-${quizId}`)).toContainText('Đang mở');

  const student = await browser.newPage({ viewport });
  await student.addInitScript((t) => sessionStorage.setItem('geo.token', t), await devToken(request, ROUND_STUDENT));
  await student.goto('/hs/bai-kiem-tra');
  await expect(student.getByTestId(`dt-item-${quizId}`)).toContainText('Chưa làm');
  if (SHOTS) await student.screenshot({ path: `${SHOTS}/that-01-danh-sach.png` });
  await student.getByTestId(`dt-open-${quizId}`).click();
  await student.getByTestId('dt-start').click();
  await expect(student.getByTestId('dt-take')).toBeVisible();
  await expect(student.locator('.dt-take input:checked')).toHaveCount(0);

  const noSideScroll = async () =>
    expect(await student.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'tràn ngang').toBeLessThanOrEqual(0);
  const total = await student.locator('.dt-num').count();
  expect(total).toBeGreaterThanOrEqual(3);
  const done: Record<string, number> = {};
  for (let n = 1; n <= total; n++) {
    await student.getByTestId(`dt-q-${n}`).click();
    await expect(student.getByTestId('dt-q-title')).toHaveText(`Câu ${n}`);
    await noSideScroll();
    const type = (await student.getByTestId('dt-opt-A').count()) ? 'tn4' : (await student.getByTestId('dt-ans').count()) ? 'tln' : 'ds';
    if (type === 'tn4') await student.getByTestId('dt-opt-B').click();
    else if (type === 'tln') await student.getByTestId('dt-ans').fill('0,5');
    else for (const k of ['a', 'b', 'c', 'd']) await student.getByTestId(`dt-tf-${k}-dung`).click();
    if (!done[type] && SHOTS) await student.screenshot({ path: `${SHOTS}/that-02-${type}.png` });
    done[type] ??= n;
  }
  expect(Object.keys(done).sort()).toEqual(['ds', 'tln', 'tn4']);
  await student.getByTestId(`dt-q-${done.tn4}`).click();
  await expect(student.getByTestId('dt-opt-B').locator('input')).toBeChecked();
  await student.getByTestId(`dt-q-${done.tln}`).click();
  await expect(student.getByTestId('dt-ans')).toHaveValue('0,5');
  await student.getByTestId(`dt-q-${done.ds}`).click();
  await expect(student.getByTestId('dt-tf-a-dung').locator('input')).toBeChecked();
  await expect(student.getByTestId('dt-save')).toContainText('0 câu chưa làm');

  await expect(student.getByTestId('dt-save')).toContainText('Đã lưu');

  // Mở lại: cùng lượt, máy chủ đã giữ đủ đáp án (B03-SC1, B02-SC4).
  await student.reload();
  await expect(student.getByTestId('dt-take')).toBeVisible();
  await expect(student.getByTestId('dt-clock')).toHaveText(/Còn \d+ phút|\d\d:\d\d/);
  await expect(student.getByTestId('dt-save')).toContainText('0 câu chưa làm');
  await student.getByTestId(`dt-q-${done.tn4}`).click();
  await expect(student.getByTestId('dt-opt-B').locator('input')).toBeChecked();

  // Mất mạng rồi có lại (B03-SC3).
  await student.context().setOffline(true);
  await student.getByTestId('dt-opt-C').click();
  await expect(student.getByTestId('dt-net')).toContainText('Đang mất mạng.');
  await student.context().setOffline(false);
  await expect(student.getByTestId('dt-resent')).toHaveText('Đã có mạng. Đã gửi lại 1 câu.', { timeout: 15_000 });

  // Nộp ngay sau khi đổi (B02-SC6), mở lại không sửa được (SC3).
  await student.getByTestId('dt-opt-D').click();
  await student.getByTestId('dt-submit').click();
  await student.getByTestId('dt-confirm').dblclick();
  await expect(student.getByTestId('dt-state')).toContainText('Đã nộp. Điểm hiện lúc');
  await student.reload();
  await expect(student.getByTestId('dt-state')).toContainText('Bài đã nộp, không sửa được.');
  await expect(student.locator('input')).toHaveCount(0);
  if (SHOTS) await student.screenshot({ path: `${SHOTS}/that-03-da-nop.png` });

  // Bài thứ hai: chọn một câu rồi lùi giờ máy chủ quá hạn riêng (móc hồ sơ e2e) → tự chốt khi đọc (B03-SC4).
  const second = await request.post(`${API}/api/v1/teacher/quizzes`, {
    headers: bearer(lan),
    data: { classId: CLASS_11A1, examSetId: setId, title: 'Bài hết giờ', openAt: vn(Date.now() - 60_000), dueAt: vn(Date.now() + 3 * 3_600_000), durationMinutes: 15 },
  });
  expect(second.status(), await second.text()).toBe(201);
  const lateId = ((await second.json()) as { id: string }).id;
  await student.goto(`/hs/bai-kiem-tra/${lateId}`);
  await student.getByTestId('dt-start').click();
  await student.getByTestId(`dt-q-${done.tln}`).click();
  await Promise.all([
    student.waitForResponse((r) => r.url().endsWith('/answers') && r.ok()),
    student.getByTestId('dt-ans').fill('2'),
  ]);
  const shifted = await request.post(`${API}/test-hooks/dethi/shift`, { headers: bearer(lan), data: { quizId: lateId, seconds: 1000 } });
  expect(shifted.status(), await shifted.text()).toBe(200);
  await student.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(student.getByTestId('dt-state')).toContainText('Đã hết giờ. Bài đã được nộp.');
  await expect(student.locator('input')).toHaveCount(0);
  if (SHOTS) await student.screenshot({ path: `${SHOTS}/that-04-het-gio.png` });
});

const RESULT_WIDTHS = [390, 768, 1280];

test('K-GEOEX37 · cảnh báo đề, em làm, thầy chấm Đúng / Sai, công bố, em xem điểm (máy chủ thật)', async ({ browser, request }, info) => {
  test.skip(!['ui-chromium', 'ui-webkit'].includes(info.project.name), 'Chromium và WebKit');
  test.setTimeout(300_000);
  await importBank(request);
  const lan = await lanToken(request);
  const post = (path: string, token: string, data?: unknown) => request.post(`${API}${path}`, { headers: bearer(token), data });
  const assign = (examSetId: string, title: string) =>
    post('/api/v1/teacher/quizzes', lan, { classId: CLASS_11A1, examSetId, title, openAt: vn(Date.now() - 60_000), dueAt: vn(Date.now() + 3 * 3_600_000), durationMinutes: 15 });
  const teacher = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await teacher.addInitScript((t) => sessionStorage.setItem('geo.token', t), lan);
  const fits = async (page: typeof teacher) =>
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'tràn ngang').toBeLessThanOrEqual(0);
  const snap = async (page: typeof teacher, name: string) => {
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${info.project.name}-${name}.png`, fullPage: true });
  };

  // Đề máy chủ từ chối giao vì tự luận / hình: màn duyệt đề phải nói đúng câu máy chủ nói (MSG-DT-23, 24).
  const approved = async (matrixCode: string, seed: number) => {
    const created = await createSet(request, lan, { matrixCode, variantCount: 1, seed, name: `Đề chấm ${info.project.name} ${matrixCode} ${seed}` });
    expect(created.status(), await created.text()).toBe(201);
    const { id } = (await created.json()) as { id: string };
    expect((await post(`/api/exams/${id}/approve`, lan)).status()).toBe(200);
    return id;
  };
  let setId = '';
  let quizId = '';
  for (let seed = 1; seed <= 25 && !quizId; seed++) {
    const id = await approved(TN764, seed);
    const given = await assign(id, 'Bài chấm tay');
    if (given.status() === 201) [setId, quizId] = [id, ((await given.json()) as { id: string }).id];
  }
  // Ma trận cuối kỳ có câu tự luận: máy chủ từ chối giao.
  const refused: Array<{ id: string; message: string }> = [];
  for (let seed = 1; seed <= 3; seed++) {
    const id = await approved('CK2-L11', seed);
    const given = await assign(id, 'Bài dò');
    if (given.status() === 409) refused.push({ id, message: ((await given.json()) as { message: string }).message });
  }
  expect(quizId, 'không seed nào giao được').not.toBe('');
  expect(refused.length, 'không seed nào bị từ chối').toBeGreaterThan(0);
  for (const r of refused.slice(0, 3)) {
    await teacher.goto(`/gv/ra-de/${r.id}`);
    await expect(teacher.getByTestId('dt-paper-warn')).toContainText(r.message);
    await expect(teacher.getByTestId('dt-assign-link')).toHaveCount(0);
  }
  await snap(teacher, '21-canh-bao-de');
  await teacher.goto(`/gv/ra-de/${setId}`);
  await expect(teacher.getByTestId('dt-assign-link')).toBeVisible();
  await expect(teacher.getByTestId('dt-paper-warn')).toHaveCount(0);

  // Hai em làm: An gõ chữ máy không đọc được (chờ), Mai gõ số sai.
  const an = await devToken(request, STUDENT);
  const mai = await devToken(request, 'F-S3-021');
  const start = async (token: string) => {
    const r = await post(`/api/v1/student/quizzes/${quizId}/start`, token);
    expect(r.status(), await r.text()).toBe(200);
    return ((await r.json()) as { questions: Array<{ number: number; questionId: string; type: string }> }).questions;
  };
  const short = (await start(an)).find((q) => q.type === 'tra-loi-ngan')!;
  await start(mai);

  const phone = { width: 390, height: 844 };
  const student = await browser.newPage({ viewport: phone });
  await student.addInitScript((t) => sessionStorage.setItem('geo.token', t), an);
  await student.goto('/hs/thong-bao'); // đang làm: máy chủ trả 409 QUIZ_OPEN, màn im (mục 3c)
  await expect(student.getByTestId('s3e4-locked')).toContainText('Em đang làm bài kiểm tra.');
  await expect(student.locator('#root [role=alert], #root .alert')).toHaveCount(0);
  await snap(student, '22-thong-bao-khi-lam-bai');

  for (const [token, value] of [[an, '1;41'], [mai, '987654']] as const) {
    const sent = await post(`/api/v1/student/quizzes/${quizId}/submit`, token, { seq: 1, answers: [{ questionId: short.questionId, value }] });
    expect(sent.status(), await sent.text()).toBe(200);
  }
  await student.goto('/hs/thong-bao');
  await expect(student.getByTestId('s3e4-notifications')).toBeVisible();
  await expect(student.getByTestId('s3e4-locked')).toHaveCount(0);

  // Trước công bố: em không thấy điểm.
  await student.goto(`/hs/bai-kiem-tra/${quizId}`);
  await expect(student.getByTestId('dt-state')).toContainText('Đã nộp. Điểm hiện lúc');
  await expect(student.getByTestId('dt-score')).toHaveCount(0);

  type Board = { students: Array<{ studentId: string; name: string; total?: number; answers: Array<{ questionId: string; mark: string }> }> };
  const results = `/api/v1/teacher/quizzes/${quizId}/results`;
  const board = async () => (await (await request.get(`${API}${results}`, { headers: bearer(lan) })).json()) as Board;
  const before = await board();
  const rowOf = (mark: string) => before.students.find((s) => s.answers.some((a) => a.questionId === short.questionId && a.mark === mark))!;
  const a = rowOf('pending');
  const b = rowOf('wrong');

  // D02-FC4: học sinh gọi đường của thầy cô bị từ chối, điểm không đổi.
  expect((await request.get(`${API}${results}`, { headers: bearer(an) })).status()).toBe(403);
  const hack = await request.put(`${API}/api/v1/teacher/quizzes/${quizId}/students/${a.studentId}/questions/${short.questionId}/grade`, { headers: bearer(an), data: { correct: true } });
  expect(hack.status()).toBe(403);
  expect((await board()).students.find((s) => s.studentId === a.studentId)!.total).toBe(a.total);

  // Thầy chấm trên màn.
  await teacher.goto('/gv/bai-co-cham');
  await teacher.getByTestId('dt-tab-quiz').click();
  await teacher.getByTestId(`dt-result-${quizId}`).click();
  await expect(teacher.getByTestId('dt-waiting')).toContainText('em gõ 1;41');
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText('tạm tính');
  const cell = (id: string) => teacher.getByTestId(`dt-cell-${id}-${short.number}`);
  const points = async (id: string) => (await board()).students.find((s) => s.studentId === id)!.total!;
  const shown = (n: number) => n.toFixed(2).replace('.', ',');

  await cell(a.studentId).click();
  await expect(teacher.getByTestId('dt-grade')).toContainText('Chờ thầy cô');
  await snap(teacher, '23-hop-cham');
  await teacher.getByTestId('dt-grade-ok').click();
  await expect(teacher.getByTestId('dt-graded')).toContainText(`Đã chấm Đúng câu ${short.number}`);
  const aTotal = await points(a.studentId);
  expect(aTotal).toBeGreaterThan(a.total!);
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText(shown(aTotal));
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).not.toContainText('tạm tính');
  await expect(teacher.getByTestId('dt-waiting')).toHaveCount(0);
  expect(await points(b.studentId)).toBe(b.total); // câu của em kia không đổi theo

  await cell(b.studentId).click();
  await teacher.getByTestId('dt-grade-ok').click();
  await expect(teacher.getByTestId('dt-graded')).toContainText('Đã chấm Đúng');
  expect(await points(b.studentId)).toBeGreaterThan(b.total!);
  await cell(b.studentId).click(); // đổi lại được, và thấy ai đã chấm
  await expect(teacher.getByTestId('dt-grade')).toContainText(/chấm Đúng lúc \d\d:\d\d/);
  await expect(teacher.getByTestId('dt-grade')).toContainText('Sai'); // máy kết luận
  await teacher.getByTestId('dt-grade-no').click();
  await expect(teacher.getByTestId('dt-graded')).toContainText('Đã chấm Sai');
  expect(await points(b.studentId)).toBe(b.total);
  await expect(teacher.getByTestId(`dt-row-${b.studentId}`)).toContainText(shown(b.total!));
  expect(await points(a.studentId)).toBe(aTotal);
  for (const width of RESULT_WIDTHS) {
    await teacher.setViewportSize({ width, height: 900 });
    await teacher.reload();
    await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText(shown(aTotal));
    await fits(teacher);
    await snap(teacher, `24-thay-ket-qua-${width}`);
  }

  // Công bố (lùi giờ máy chủ quá hạn nộp + 120 giây) rồi em xem.
  const shifted = await post('/test-hooks/dethi/shift', lan, { quizId, seconds: 3 * 3_600 + 600 });
  expect(shifted.status(), await shifted.text()).toBe(200);
  for (const width of RESULT_WIDTHS) {
    await student.setViewportSize({ width, height: 844 });
    await student.goto(`/hs/bai-kiem-tra/${quizId}`);
    await expect(student.getByTestId('dt-score')).toContainText(`${shown(aTotal)} / `);
    await expect(student.getByTestId('dt-score')).not.toContainText('tạm tính');
    const q = student.getByTestId(`dt-result-q-${short.number}`);
    await expect(q).toContainText('Em trả lời 1;41 · Đáp án');
    await expect(q).toContainText('✓ Đúng');
    await expect(q).toContainText('Câu này chưa có lời giải. Em xem đáp án.');
    await fits(student);
    await snap(student, `25-em-ket-qua-${width}`);
  }
});

test('K-GEOEX107 · L-01: bảng số liệu TN-764 seed 1 câu 4 hiện thành bảng ở màn duyệt, làm bài, kết quả (390 + 1280)', async ({ browser, request }, info) => {
  test.skip(!['ui-chromium', 'ui-webkit'].includes(info.project.name), 'Chromium và WebKit');
  test.setTimeout(240_000);
  await importBank(request);
  const lan = await lanToken(request);
  const post = (path: string, token: string, data?: unknown) => request.post(`${API}${path}`, { headers: bearer(token), data });
  const created = await createSet(request, lan, { matrixCode: TN764, variantCount: 1, seed: 1, name: `Đề bảng ${info.project.name}` });
  expect(created.status(), await created.text()).toBe(201);
  const { id: setId } = (await created.json()) as { id: string };
  expect((await post(`/api/exams/${setId}/approve`, lan)).status()).toBe(200);
  const given = await post('/api/v1/teacher/quizzes', lan, { classId: CLASS_11A1, examSetId: setId, title: 'Bài có bảng', openAt: vn(Date.now() - 60_000), dueAt: vn(Date.now() + 3 * 3_600_000), durationMinutes: 15 });
  expect(given.status(), await given.text()).toBe(201);
  const quizId = ((await given.json()) as { id: string }).id;

  /** Ở mỗi bề rộng: đúng một bảng, không còn chữ thô `|---|`, trang không tràn ngang (bảng tự cuộn). */
  const tableShown = async (page: Page, box: Locator, name: string) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await expect(box.locator('table')).toHaveCount(1);
      await expect(box.locator('table')).toBeVisible();
      await expect(box.locator('tbody tr')).not.toHaveCount(0);
      await expect(box).not.toContainText('|---');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `tràn ngang ${width}`).toBeLessThanOrEqual(0);
      if (SHOTS) {
        await box.scrollIntoViewIfNeeded();
        await box.screenshot({ path: `${SHOTS}/${info.project.name}-bang-${name}-${width}.png` });
      }
    }
  };

  const teacher = await browser.newPage();
  await teacher.addInitScript((t) => sessionStorage.setItem('geo.token', t), lan);
  await teacher.goto(`/gv/ra-de/${setId}`);
  await tableShown(teacher, teacher.getByTestId('s5e2-cau-4'), 'duyet');

  const student = await browser.newPage();
  await student.addInitScript((t) => sessionStorage.setItem('geo.token', t), await devToken(request, TABLE_STUDENT));
  await student.goto(`/hs/bai-kiem-tra/${quizId}`);
  await student.getByTestId('dt-start').click();
  await student.getByTestId('dt-q-4').click();
  await expect(student.getByTestId('dt-q-title')).toHaveText('Câu 4');
  await tableShown(student, student.getByTestId('dt-take'), 'lam-bai');
  await student.getByTestId('dt-submit').click();
  await student.getByTestId('dt-confirm').click();
  await expect(student.getByTestId('dt-state')).toContainText('Đã nộp. Điểm hiện lúc');

  const shifted = await post('/test-hooks/dethi/shift', lan, { quizId, seconds: 3 * 3_600 + 600 });
  expect(shifted.status(), await shifted.text()).toBe(200);
  await student.goto(`/hs/bai-kiem-tra/${quizId}`);
  await tableShown(student, student.getByTestId('dt-result-q-4'), 'ket-qua');
});
