/**
 * K-GEOEX106 · E2E đề thi bản 1: một vòng trọn vẹn từ mỗi kho (ngân hàng, thư viện), thao tác trên MÀN của thầy cô và học sinh,
 * máy chủ thật (hồ sơ dev,e2e). Cần CSDL vừa reset + đã nạp kho thư viện (`geo.lego.import`), chạy với GEO_E2E_RESET=0:
 *   GEO_DT_REAL=1 npx playwright test tests/dethi/vong --workers=1
 * GEO_DT_SHOTS = thư mục ảnh (không vào git).
 */
import type { APIRequestContext, Browser, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, devToken } from '../e1/e1.ts';
import { CLASS_11A1, importBank, lanToken, TN764 } from '../s5e2/s5e2.ts';

const SHOTS = process.env.GEO_DT_SHOTS;
const L = `${API}/api/exam/library`;
const local = (ms: number) => new Date(ms + 7 * 3_600_000).toISOString().slice(0, 16);
const SCALE = [0, 0.1, 0.25, 0.5, 1]; // BR-S2
const vnNum = (n: number) => n.toFixed(2).replace('.', ',');
const PEOPLE = { a: 'F-S3-020', b: 'F-S3-021', c: 'F-S3-022' };
const ID = '00000000-0000-0000-0000-000000000000';
/** Đường AI / lời giải / hỏi đáp của học sinh: khoá khi đang làm (API-M1 3c). */
const AI_PATHS: Array<['GET' | 'POST', string]> = [
  ['POST', '/api/v1/student/kb-qa'],
  ['GET', '/api/v1/student/qa/mine'],
  ['GET', `/api/v1/student/assignments/${ID}/solution`],
  ['POST', `/api/v1/student/assignments/${ID}/solution/open`],
  ['POST', `/api/v1/student/assignments/${ID}/hints/1`],
  ['GET', `/api/v1/student/assignment-sets/${ID}/items/1/solution`],
  ['GET', `/api/v1/student/graded-assignments/${ID}/solution`],
  ['POST', `/api/v1/student/library/${ID}/hint`],
  ['GET', `/api/v1/student/library/${ID}/solution`],
  ['GET', `/api/v1/student/class-ai/${ID}`],
];

interface Q { number: number; questionId: string; type: string; points: number; key: unknown }
interface Board {
  questions: Q[];
  students: Array<{ studentId: string; state: string; total?: number; provisional?: boolean; answers: Array<{ questionId: string; mark: string; earned?: number; value?: unknown }> }>;
}
type Source = 'ngan-hang' | 'thu-vien';

const signIn = async (page: Page, token: string) => page.addInitScript((t) => sessionStorage.setItem('geo.token', t), token);

async function lockCodes(request: APIRequestContext, token: string) {
  const out: string[] = [];
  for (const [method, path] of AI_PATHS) {
    const r = await request.fetch(`${API}${path}`, { method, headers: bearer(token), data: method === 'POST' ? {} : undefined });
    const body = (await r.json().catch(() => ({}))) as { details?: Array<{ message: string }> };
    out.push(`${r.status()}${body.details?.[0]?.message === 'QUIZ_OPEN' ? ':QUIZ_OPEN' : ''}`);
  }
  return out;
}

export async function loop(source: Source, browser: Browser, request: APIRequestContext, devices: { a: object; b: object }) {
  const project = test.info().project.name;
  const log = (step: string, detail: string | number) => console.log(`BUOC|${source}|${project}|${step}|${detail}`);
  let n = 0;
  const snap = async (page: Page, name: string) => {
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/vong-${project}-${source}-${String(++n).padStart(2, '0')}-${name}.png`, fullPage: true });
  };
  const fits = async (page: Page, where: string) =>
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `tràn ngang ${where}`).toBeLessThanOrEqual(0);

  const consoleErrors: string[] = [];
  const open = async (options: object, token: string) => {
    const page = await browser.newPage(options);
    page.on('pageerror', (e) => consoleErrors.push(String(e)));
    page.on('response', (r) => {
      if (r.status() >= 500) consoleErrors.push(`${r.status()} ${r.url()}`);
    });
    await signIn(page, token);
    return page;
  };
  await importBank(request);
  const lan = await lanToken(request);
  const teacher = await open({ viewport: { width: 1280, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 }, lan);

  // ---- 1. chọn câu → duyệt
  let setId = '';
  if (source === 'ngan-hang') {
    for (let seed = 1; seed <= 25 && !setId; seed++) {
      await teacher.goto('/gv/ra-de');
      await teacher.getByTestId('s5e2-loai-de').selectOption(TN764);
      await teacher.getByTestId('s5e2-so-ma').fill('1');
      await teacher.getByTestId('s5e2-seed').fill(String(seed));
      await teacher.getByTestId('s5e2-lap-de').click();
      await expect(teacher).toHaveURL(/\/gv\/ra-de\/[0-9a-f-]{36}$/);
      await expect(teacher.getByTestId('s5e2-duyet')).toBeVisible();
      await expect(teacher.locator('[data-testid="s5e2-cau-list"] > li').first()).toBeVisible();
      if (await teacher.getByTestId('dt-paper-warn').count()) {
        log('canh-bao-de', `seed ${seed}: ${(await teacher.getByTestId('dt-paper-warn').innerText()).trim()}`);
        await snap(teacher, 'canh-bao-de');
      } else setId = teacher.url().split('/').pop()!;
    }
    expect(setId, 'không seed nào ra đề giao được').not.toBe('');
    await snap(teacher, 'duyet-de');
    await teacher.getByTestId('s5e2-duyet').click();
  } else {
    const list = async (type: string) =>
      ((await (await request.get(`${L}/questions`, { headers: bearer(lan), params: { type, limit: 20 } })).json()) as { items: Array<{ code: string; aiAnswer: boolean }> }).items;
    await teacher.goto('/gv/ra-de/thu-vien');
    for (const [type, count] of [['tn4', 2], ['dung-sai', 1], ['tra-loi-ngan', 1]] as const) {
      const items = await list(type);
      const picks = [...items].sort((x, y) => Number(y.aiAnswer) - Number(x.aiAnswer)).slice(0, count);
      await teacher.getByTestId('dt-f-type').selectOption(type);
      for (const q of picks) {
        await teacher.getByTestId(`dt-add-${q.code}`).click();
        await expect(teacher.getByTestId(`dt-add-${q.code}`)).toHaveText('Đã có trong đề');
      }
    }
    if (!(await teacher.getByTestId('dt-tray').isVisible())) await teacher.getByTestId('dt-tray-open').click();
    await teacher.getByTestId('dt-name').fill(`Vòng thư viện ${project}`);
    await teacher.getByTestId('dt-need-tn').fill('2');
    await teacher.getByTestId('dt-minutes').fill('15');
    await teacher.getByTestId('dt-pts-tn').fill('2,5');
    await teacher.getByTestId('dt-pts-ds').fill('3');
    await teacher.getByTestId('dt-pts-tln').fill('2');
    await expect(teacher.getByTestId('dt-total')).toContainText('10 / 10');
    await snap(teacher, 'gio');
    await teacher.getByTestId('dt-create').click();
    await expect(teacher).toHaveURL(/\/gv\/ra-de\/[0-9a-f-]{36}$/);
    setId = teacher.url().split('/').pop()!;
    await expect(teacher.getByTestId('dt-unchecked')).toBeVisible();
    log('canh-bao-ai', (await teacher.getByTestId('dt-unchecked').innerText()).trim());
    await snap(teacher, 'duyet-de');
    await teacher.getByTestId('s5e2-duyet').click();
    await expect(teacher.getByTestId('dt-blocked')).toContainText('chưa kiểm');
    log('duyet-khi-chua-kiem', 'bị chặn');
    await snap(teacher, 'bi-chan');
    const boxes = teacher.locator('[data-testid^="dt-checked-"][type=checkbox]');
    const count = await boxes.count();
    for (let i = 0; i < count; i++) {
      await boxes.nth(i).click();
      await expect(boxes.nth(i)).toBeChecked();
    }
    await expect(teacher.getByTestId('dt-unchecked')).toHaveCount(0);
    await teacher.getByTestId('s5e2-duyet').click();
  }
  await expect(teacher.getByTestId('dt-assign-link')).toBeVisible();
  await snap(teacher, 'da-duyet');
  log('duyet', 'đã duyệt');

  // ---- 2. giao bài
  await teacher.getByTestId('dt-assign-link').click();
  const tab = teacher.getByTestId('dt-tab-quiz');
  if (await tab.count()) await tab.click();
  await teacher.getByTestId('dt-set').selectOption(setId);
  await teacher.getByTestId('dt-class').selectOption(CLASS_11A1);
  await teacher.getByTestId('dt-open').fill(local(Date.now() - 60_000));
  await teacher.getByTestId('dt-due').fill(local(Date.now() + 3 * 3_600_000));
  await teacher.getByTestId('dt-minutes').fill('15');
  log('cong-bo-hien-tren-man', (await teacher.getByTestId('dt-release').innerText()).replace(/\s+/g, ' '));
  await snap(teacher, 'giao-bai');
  const [assigned] = await Promise.all([
    teacher.waitForResponse((r) => r.url().endsWith('/api/v1/teacher/quizzes') && r.request().method() === 'POST'),
    teacher.getByTestId('dt-assign').click(),
  ]);
  expect(assigned.status(), await assigned.text()).toBe(201);
  const quizId = ((await assigned.json()) as { id: string }).id;
  log('giao-bai', assigned.status());
  await expect(teacher.getByTestId(`dt-given-${quizId}`)).toContainText('Đang mở');

  const board = async () =>
    (await (await request.get(`${API}/api/v1/teacher/quizzes/${quizId}/results`, { headers: bearer(lan) })).json()) as Board;
  const questions = (await board()).questions;

  // ---- 3, 4. học sinh làm
  const tokens = { a: await devToken(request, PEOPLE.a), b: await devToken(request, PEOPLE.b), c: await devToken(request, PEOPLE.c) };
  const studentGet = (token: string) => request.get(`${API}/api/v1/student/quizzes/${quizId}/result`, { headers: bearer(token) });

  const take = async (page: Page, who: 'a' | 'b') => {
    const device = `${page.viewportSize()!.width}px`;
    await page.goto('/hs/bai-kiem-tra');
    await expect(page.getByTestId(`dt-item-${quizId}`)).toContainText('Chưa làm');
    await snap(page, `hs-${who}-danh-sach`);
    await page.getByTestId(`dt-open-${quizId}`).click();
    await page.getByTestId('dt-start').click();
    await expect(page.getByTestId('dt-take')).toBeVisible();
    log(`bat-dau ${device}`, 'ok');
    if (who === 'a') {
      const codes = await lockCodes(request, tokens.a);
      log('khoa-AI-khi-dang-lam', codes.join(' '));
      for (const [i, code] of codes.entries()) expect.soft(code, AI_PATHS[i]![1]).toBe('409:QUIZ_OPEN');
      const r = await studentGet(tokens.a);
      expect.soft(r.status(), 'result khi đang làm').toBe(409);
    }
    const types = new Set<string>();
    let firstShort = true;
    for (const q of questions) {
      await page.getByTestId(`dt-q-${q.number}`).click();
      await expect(page.getByTestId('dt-q-title')).toHaveText(`Câu ${q.number}`);
      await fits(page, `${device} câu ${q.number}`);
      if (q.type === 'tn4') await page.getByTestId(`dt-opt-${who === 'b' ? (q.key as string) : 'B'}`).click();
      else if (q.type === 'tra-loi-ngan') {
        const value = who === 'b' ? String(q.key) : firstShort ? '1;41' : '0,5';
        firstShort = false;
        await page.getByTestId('dt-ans').fill(value);
      } else {
        const key = q.key as Record<string, boolean>;
        // em B: đúng 3 ý, sai ý d → 0,5 điểm câu
        for (const k of ['a', 'b', 'c', 'd']) {
          const value = who === 'b' ? (k === 'd' ? !key[k] : key[k]) : true;
          await page.getByTestId(`dt-tf-${k}-${value ? 'dung' : 'sai'}`).click();
        }
      }
      if (!types.has(q.type)) await snap(page, `hs-${who}-${q.type}`);
      types.add(q.type);
    }
    expect([...types].sort()).toEqual(['dung-sai', 'tn4', 'tra-loi-ngan']);
    await expect(page.getByTestId('dt-save')).toContainText('0 câu chưa làm');
    await expect(page.getByTestId('dt-save')).toContainText('Đã lưu');
    await page.reload();
    await expect(page.getByTestId('dt-take')).toBeVisible();
    await expect(page.getByTestId('dt-save')).toContainText('0 câu chưa làm');
    const tn = questions.find((q) => q.type === 'tn4')!;
    await page.getByTestId(`dt-q-${tn.number}`).click();
    await expect(page.getByTestId(`dt-opt-${who === 'b' ? (tn.key as string) : 'B'}`).locator('input')).toBeChecked();
    log(`tu-luu-tai-lai ${device}`, `${questions.length} câu còn đủ`);
    await snap(page, `hs-${who}-sau-tai-lai`);
    await page.getByTestId('dt-submit').click();
    const [sent] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/submit')),
      page.getByTestId('dt-confirm').click(),
    ]);
    log(`nop ${device}`, sent.status());
    expect(sent.status()).toBe(200);
    await expect(page.getByTestId('dt-state')).toContainText('Đã nộp. Điểm hiện lúc');
    await snap(page, `hs-${who}-da-nop`);
    const early = await studentGet(tokens[who]);
    log(`truoc-cong-bo ${device}`, early.status());
    expect(early.status()).toBe(409);
    expect(await early.text()).toContain('NOT_RELEASED');
    await expect(page.getByTestId('dt-score')).toHaveCount(0);
  };

  const studentA = await open(devices.a, tokens.a);
  await take(studentA, 'a');
  const after = await lockCodes(request, tokens.a);
  log('mo-khoa-sau-nop', after.join(' '));
  for (const code of after) expect.soft(code).not.toBe('409:QUIZ_OPEN');
  const studentB = await open(devices.b, tokens.b);
  await take(studentB, 'b');

  // Em C: hết giờ (móc lùi giờ hồ sơ e2e).
  const studentC = await open(devices.a, tokens.c);
  await studentC.goto(`/hs/bai-kiem-tra/${quizId}`);
  await studentC.getByTestId('dt-start').click();
  const short = questions.find((q) => q.type === 'tra-loi-ngan')!;
  await studentC.getByTestId(`dt-q-${short.number}`).click();
  await Promise.all([
    studentC.waitForResponse((r) => r.url().endsWith('/answers') && r.ok()),
    studentC.getByTestId('dt-ans').fill('987654'),
  ]);
  const shift = (seconds: number) => request.post(`${API}/test-hooks/dethi/shift`, { headers: bearer(lan), data: { quizId, seconds } });
  expect((await shift(1000)).status()).toBe(200);
  await studentC.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(studentC.getByTestId('dt-state')).toContainText('Đã hết giờ. Bài đã được nộp.');
  await expect(studentC.locator('input')).toHaveCount(0);
  log('het-gio', 'tự nộp, màn khoá ô nhập');
  await snap(studentC, 'hs-c-het-gio');

  // ---- 5. máy chấm, đối chiếu tính tay; thầy chốt Đúng / Sai
  const graded = await board();
  const byId = new Map(graded.questions.map((q) => [q.questionId, q]));
  const a = graded.students.find((s) => s.answers.some((x) => x.value === '1;41'))!;
  const c = graded.students.find((s) => s.state === 'time_up')!;
  const b = graded.students.find((s) => s.state === 'submitted' && s.studentId !== a.studentId)!;
  expect(c, 'không thấy em hết giờ').toBeTruthy();
  for (const [name, s] of [['A', a], ['B', b], ['C', c]] as const) {
    let hand = 0;
    for (const x of s.answers) {
      const q = byId.get(x.questionId)!;
      if (q.type === 'tn4') hand += x.value === q.key ? q.points : 0;
      else if (q.type === 'dung-sai') {
        const key = q.key as Record<string, boolean>;
        const value = (x.value ?? {}) as Record<string, boolean>;
        hand += q.points * SCALE[['a', 'b', 'c', 'd'].filter((k) => value[k] === key[k]).length]!;
      } else hand += x.mark === 'correct' ? q.points : 0;
    }
    log(`diem-may-cham ${name}`, `máy ${s.total} · tính tay ${Math.round(hand * 100) / 100}${s.provisional ? ' · tạm tính' : ''} · ${s.answers.map((x) => `${byId.get(x.questionId)!.number}:${x.mark}`).join(' ')}`);
    expect.soft(s.total, `điểm em ${name}`).toBeCloseTo(hand, 2);
  }
  expect.soft(
    b.answers.filter((x) => byId.get(x.questionId)!.type === 'tra-loi-ngan').map((x) => x.mark),
    'gõ đúng nguyên đáp án của kho mà máy không chấm đúng',
  ).toEqual(questions.filter((q) => q.type === 'tra-loi-ngan').map(() => 'correct'));

  await teacher.goto('/gv/bai-co-cham');
  await teacher.getByTestId('dt-tab-quiz').click();
  await teacher.getByTestId(`dt-result-${quizId}`).click();
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText('tạm tính');
  await snap(teacher, 'gv-truoc-cham');
  await teacher.getByTestId(`dt-cell-${a.studentId}-${short.number}`).click();
  await expect(teacher.getByTestId('dt-grade')).toContainText('Chờ thầy cô');
  await snap(teacher, 'gv-hop-cham');
  const [ruled] = await Promise.all([
    teacher.waitForResponse((r) => r.url().endsWith('/grade')),
    teacher.getByTestId('dt-grade-ok').click(),
  ]);
  await expect(teacher.getByTestId('dt-graded')).toContainText(`Đã chấm Đúng câu ${short.number}`);
  const total = (await board()).students.find((s) => s.studentId === a.studentId)!.total!;
  log('thay-cham-Dung', `${ruled.status()} · ${a.total} → ${total}`);
  expect(total).toBeCloseTo(a.total! + short.points, 2);
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText(vnNum(total));
  await teacher.getByTestId(`dt-cell-${a.studentId}-${short.number}`).click();
  await teacher.getByTestId('dt-grade-no').click();
  await expect(teacher.getByTestId('dt-graded')).toContainText('Đã chấm Sai');
  expect((await board()).students.find((s) => s.studentId === a.studentId)!.total).toBeCloseTo(a.total!, 2);
  await teacher.getByTestId(`dt-cell-${a.studentId}-${short.number}`).click();
  await teacher.getByTestId('dt-grade-ok').click();
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText(vnNum(total));
  log('thay-doi-Sai-roi-Dung', 'tổng đổi theo');

  // ---- 6. công bố
  expect((await shift(3 * 3_600 + 600)).status()).toBe(200);
  for (const [name, page, token, expected] of [['A', studentA, tokens.a, total], ['B', studentB, tokens.b, b.total!], ['C', studentC, tokens.c, c.total!]] as const) {
    const r = await studentGet(token);
    log(`sau-cong-bo ${name} ${page.viewportSize()!.width}px`, r.status());
    expect(r.status()).toBe(200);
    await page.goto(`/hs/bai-kiem-tra/${quizId}`);
    await expect(page.getByTestId('dt-score')).toContainText(`${vnNum(expected)} / `);
    await expect(page.getByTestId(`dt-result-q-${short.number}`)).toBeVisible();
    await fits(page, `kết quả em ${name}`);
    await snap(page, `hs-${name.toLowerCase()}-ket-qua`);
  }
  await teacher.goto('/gv/bai-co-cham');
  await teacher.getByTestId('dt-tab-quiz').click();
  await teacher.getByTestId(`dt-result-${quizId}`).click();
  await expect(teacher.getByTestId(`dt-row-${a.studentId}`)).toContainText(vnNum(total));
  await fits(teacher, 'kết quả thầy');
  await snap(teacher, 'gv-ket-qua');
  log('gv-man-ket-qua', 'ok');
  expect(consoleErrors, 'lỗi trang / 5xx').toEqual([]);
}
