/**
 * K-GEOEX12, K-GEOEX16 · một vòng với máy chủ THẬT (B1, B7, B8, B9): thầy giao đề đã duyệt, em làm, tự lưu, mất mạng, nộp, hết giờ.
 * Cần máy chủ bật công tắc: `GEO_DETHI_QUIZ_ENABLED=true GEO_DT_REAL=1 make e2e ARGS="tests/dethi/real --project=ui-chromium"`.
 */
import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, devToken } from '../e1/e1.ts';
import { CLASS_11A1, createSet, importBank, lanToken, TN764 } from '../s5e2/s5e2.ts';

const STUDENT = 'F-S3-020';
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
  await student.addInitScript((t) => sessionStorage.setItem('geo.token', t), await devToken(request, STUDENT));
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
