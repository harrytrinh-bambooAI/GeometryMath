/**
 * K-GEOEX32 · chọn câu thư viện và duyệt đề (A01, A02, A03, F04) với DỮ LIỆU GIẢ theo API-M1 v1.05 mục 3f:
 * chặn mọi /api bằng page.route. Máy chủ CHƯA CÓ MÃ, ca này chỉ kiểm màn hình.
 * Cùng bộ ca chạy ở ui-chromium, ui-webkit (library.ui.spec.ts) và ui-iphone (library.iphone.spec.ts).
 */
import type { Page, Route } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';

const LONG = '$' + Array.from({ length: 30 }, (_, i) => `x_{${i}}`).join('+') + '=\\dfrac{a\\sqrt{3}}{2}$';
type Type = 'tn4' | 'dung-sai' | 'tra-loi-ngan';
const BANK: Array<{ code: string; type: Type; ai?: boolean }> = [
  { code: 'bs1-6', type: 'tn4', ai: true },
  { code: 'bs1-7', type: 'tn4' },
  { code: 'bs1-29', type: 'dung-sai', ai: true },
  { code: 'bs1-32', type: 'tra-loi-ngan' },
  { code: 'bs1-33', type: 'tra-loi-ngan' },
];
const STALE = 'Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng.';
const four = (keys: string[]) => keys.map((key) => ({ key, text: `Lựa chọn ${key}` }));
// đáp án và lời giải cố tình có trong phản hồi giả: màn chọn câu không được hiện (A01-SC5)
const item = (q: (typeof BANK)[number]) => ({
  code: q.code, type: q.type, topic: { code: 'M1', name: 'Oxyz' }, sourceLabel: 'Đề mẫu',
  stem: q.code === 'bs1-6' ? `Đề ${q.code}. ${LONG}` : `Đề ${q.code}`,
  ...(q.type === 'tn4' ? { options: four(['A', 'B', 'C', 'D']) } : q.type === 'dung-sai' ? { statements: four(['a', 'b', 'c', 'd']) } : {}),
  aiAnswer: !!q.ai, aiSolution: !!q.ai,
  answer: 'BI-MAT', solution: 'BI-MAT',
});

interface Mock {
  quiz: boolean;
  loaded: boolean;
  source: 'library' | 'bank';
  codes: string[];
  points: Partial<Record<Type, number>>;
  checked: Record<string, boolean>;
  approved: boolean;
  calls: Array<{ method: string; path: string; query: string; body: unknown }>;
  rejectSave: string[];
  /** `version` của đề nháp (PO-141). */
  version: number;
  name: string;
  /** Mã câu máy chủ báo `can_hinh` (PO-142). */
  figure: string[];
  /** Kho trả lỗi: chưa có API (404) hoặc đứt mạng. */
  libFail?: 'off' | 'network';
}

function setOf(s: Mock) {
  const cau = s.codes.map((code, i) => {
    const q = BANK.find((x) => x.code === code)!;
    return {
      so: i + 1, id_cau: code, loai_cau: q.type, diem: s.points[q.type] ?? 0, de_bai: item(q).stem, can_hinh: s.figure.includes(code),
      ...(q.type === 'tn4' ? { phuong_an: { A: 'Một', B: 'Hai', C: 'Ba', D: 'Bốn' }, dap_an: 'C' } : {}),
      ...(q.type === 'dung-sai' ? { y: ['a', 'b', 'c', 'd'].map((nhan) => ({ nhan, menh_de: `Ý ${nhan}`, dung: nhan !== 'b', ai: nhan === 'a' })) } : {}),
      ...(q.type === 'tra-loi-ngan' ? { dap_an: '1,41', lam_tron: true, so_chu_so: 2 } : {}),
      dap_an_ai: !!q.ai, loi_giai_ai: !!q.ai, ten_nguon: 'Đề mẫu',
      ...(s.checked[code] ? { da_kiem: { ten: 'GV-1', luc: '2026-12-31T05:00:00Z' } } : {}),
    };
  });
  return {
    id: 'S1', name: s.name, version: s.version, source: s.source, matrixCode: s.source === 'library' ? 'THU-VIEN' : 'TN', seed: 1,
    status: s.approved ? 'approved' : 'draft', humanLabel: s.approved ? 'Giáo viên đã duyệt' : 'Nháp', humanLabelCode: '',
    approvedAt: s.approved ? '2026-12-31T05:10:00Z' : null, createdAt: '2026-12-31T04:00:00Z',
    uncheckedAi: s.codes.filter((c) => BANK.find((x) => x.code === c)!.ai && !s.checked[c]).length,
    params: { minutes: 15, points: s.points },
    variants: [{ code: '101', difficulty: 0, cau }],
  };
}

async function mock(page: Page, patch: Partial<Mock> = {}): Promise<Mock> {
  const s: Mock = {
    quiz: true, loaded: true, source: 'library', codes: BANK.map((q) => q.code), points: { tn4: 1, 'dung-sai': 4, 'tra-loi-ngan': 2 },
    checked: {}, approved: false, calls: [], rejectSave: [], version: 1, name: 'Đ-TV', figure: [], ...patch,
  };
  await page.addInitScript(() => sessionStorage.setItem('geo.token', 'gia'));
  await page.route('**/api/**', async (route: Route) => {
    const rq = route.request();
    const url = new URL(rq.url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    const fail = (status: number, message: string, details: Array<{ field: string; message: string }> = []) =>
      json({ code: status === 404 ? 'NOT_FOUND' : status === 409 ? 'CONFLICT' : 'VALIDATION_FAILED', message, details }, status);
    s.calls.push({ method: rq.method(), path, query: decodeURIComponent(url.search), body: rq.postData() ? rq.postDataJSON() : null });
    if (path === '/api/v1/account/me')
      return json({ id: 'u1', role: 'TEACHER', displayName: 'GV-1', email: null, loginType: 'PASSWORD', consentStatus: 'GRANTED', privacyAccepted: true });
    if (path === '/api/v1/account/features') return json({ gradingEnabled: false, aiGradingEnabled: false, quizEnabled: s.quiz });
    if (path === '/api/exam/catalog') return json({ items: [] });
    if (path === '/api/exams') return json({ items: [] });
    if (path === '/api/exam/library/questions') {
      if (s.libFail === 'off') return fail(404, 'Không tìm thấy.');
      if (s.libFail === 'network') return route.abort('failed');
      if (!s.quiz) return fail(404, 'Không tìm thấy.');
      const type = url.searchParams.get('type');
      const q = url.searchParams.get('q');
      const all = BANK.filter((x) => (!type || x.type === type) && (!q || item(x).stem.includes(q)));
      const from = url.searchParams.get('cursor') ? 3 : 0;
      return json({
        loaded: s.loaded, total: s.loaded ? all.length : 0,
        usable: { total: 2193, tn4: 1523, 'dung-sai': 320, 'tra-loi-ngan': 350 },
        rejected: { figure: 497, mismatch: 68, structure: 0, noAnswer: 0 },
        topics: [{ code: 'M1', name: 'Oxyz' }],
        items: s.loaded ? all.slice(from, from + 3).map(item) : [],
        ...(all.length > from + 3 ? { nextCursor: all[from + 2]!.code } : {}),
      });
    }
    if (path === '/api/exam/library/sets' || path === '/api/exam/library/sets/S1') {
      const body = rq.postDataJSON() as { name: string; questions: string[]; points: Mock['points']; version?: number };
      if (rq.method() === 'PUT' && body.version !== s.version)
        return fail(409, STALE, [{ field: 'version', message: 'STALE' }]);
      if (s.rejectSave.length) {
        const m = 'Câu này không còn dùng được, bỏ ra rồi chọn câu khác.';
        return fail(400, m, s.rejectSave.map((field) => ({ field, message: m })));
      }
      const order: Type[] = ['tn4', 'dung-sai', 'tra-loi-ngan'];
      s.codes = order.flatMap((t) => body.questions.filter((c) => BANK.find((x) => x.code === c)!.type === t));
      s.points = body.points;
      s.name = body.name;
      if (rq.method() === 'PUT') s.version += 1;
      return json(setOf(s), rq.method() === 'POST' ? 201 : 200);
    }
    const check = /^\/api\/exam\/library\/sets\/S1\/questions\/([\w-]+)\/check$/.exec(path);
    if (check) {
      s.checked[check[1]!] = rq.method() === 'PUT';
      return json(setOf(s));
    }
    if (path === '/api/exams/S1') return json(setOf(s));
    if (path === '/api/exams/S1/approve') {
      const set = setOf(s);
      const why = [
        ...(set.variants[0]!.cau.reduce((t, q) => t + q.diem, 0) !== 10 ? [{ field: 'total', message: 'TOTAL_NOT_10' }] : []),
        ...(set.uncheckedAi ? [{ field: 'checked', message: 'AI_UNCHECKED' }] : []),
      ];
      if (why.length) return fail(409, 'Chưa duyệt được.', why);
      s.approved = true;
      return json(setOf(s));
    }
    return fail(404, 'Không tìm thấy dữ liệu yêu cầu.');
  });
  return s;
}

const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'tràn ngang').toBeLessThanOrEqual(0);

async function touchTargets(page: Page, root: string) {
  const small = await page.locator(`${root} :is(button, a.btn, summary, label.dt-check, input:not([type=checkbox]), select)`).evaluateAll((els) =>
    els
      .filter((e) => !(e.getAttribute('data-testid') ?? '').startsWith('s5e2-export')) // khung xuất tệp có sẵn, ngoài thẻ này
      .map((e) => ({ name: e.getAttribute('data-testid') ?? e.textContent, box: e.getBoundingClientRect() }))
      .filter((e) => e.box.width > 0 && (e.box.height < 43.5 || e.box.width < 43.5))
      .map((e) => `${e.name} ${Math.round(e.box.width)}x${Math.round(e.box.height)}`),
  );
  expect(small).toEqual([]);
}

/** Điện thoại: thanh của màn (chọn câu / duyệt) nằm trên thanh điều hướng, không đè lên. */
const aboveRail = async (page: Page, bar: string) => {
  if ((page.viewportSize()?.width ?? 0) > 720) return;
  await expect
    .poll(() => page.evaluate((sel) => document.querySelector(sel)!.getBoundingClientRect().bottom - document.querySelector('.shell > .rail')!.getBoundingClientRect().top, bar))
    .toBeLessThanOrEqual(0.5);
};

/** Nút phải bấm được thật: không bị thanh điều hướng dính đáy che. */
const notCovered = async (page: Page, testId: string) =>
  expect(
    await page.getByTestId(testId).evaluate((el) => {
      el.scrollIntoView({ block: 'nearest' });
      const b = el.getBoundingClientRect();
      const top = document.elementFromPoint(b.x + b.width / 2, b.y + b.height - 3);
      return !!top && (el === top || el.contains(top));
    }),
    `${testId} bị che`,
  ).toBe(true);

const SHOTS = process.env.GEO_DT_SHOTS;
const shot = async (page: Page, name: string) => {
  if (SHOTS && test.info().project.name === 'ui-iphone') await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

const wide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;
const openTray = async (page: Page) => {
  if (!wide(page) && !(await page.getByTestId('dt-tray').isVisible())) await page.getByTestId('dt-tray-open').click();
};
const closeTray = async (page: Page) => {
  if (!wide(page)) await page.getByTestId('dt-tray-close').click();
};
const add = async (page: Page, codes: string[]) => {
  for (const code of codes) {
    if (!(await page.getByTestId(`dt-add-${code}`).count())) await page.getByTestId('dt-more').click();
    await page.getByTestId(`dt-add-${code}`).click();
  }
};
const writes = (s: Mock) => s.calls.filter((c) => c.method !== 'GET');
/** Máy khác lưu đề: đổi nội dung và tăng `version`. */
const otherSaved = (s: Mock, patch: Partial<Pick<Mock, 'codes' | 'name'>>) => Object.assign(s, patch, { version: s.version + 1 });

export function libraryCases() {
  test('F04 · công tắc tắt: màn ra đề như cũ, mở thẳng màn thư viện báo chưa bật, không gọi API thư viện', async ({ page }) => {
    const s = await mock(page, { quiz: false });
    await page.goto('/gv/ra-de');
    await expect(page.getByTestId('s5e2-form')).toBeVisible();
    await expect(page.getByTestId('dt-src-lib')).toHaveCount(0);
    await expect(page.getByTestId('dt-src-bank')).toHaveCount(0);
    await page.goto('/gv/ra-de/thu-vien');
    await expect(page.getByTestId('shell-feature-off')).toContainText('Tính năng chưa bật');
    expect(s.calls.filter((c) => c.path.startsWith('/api/exam/library'))).toEqual([]);
  });

  test('F04-SC7 · công tắc tắt: đề thư viện đã kiểm vẫn đọc đáp án và duyệt được, không sửa được', async ({ page }) => {
    await mock(page, { quiz: false, checked: { 'bs1-6': true, 'bs1-29': true } });
    await page.goto('/gv/ra-de/S1');
    await expect(page.getByTestId('s5e2-cau-1')).toContainText('✓ Đáp án đúng');
    await expect(page.getByTestId('dt-edit')).toHaveCount(0);
    await expect(page.locator('[data-testid="s5e2-cau-list"] :is(input, [data-testid^="dt-remove-"])')).toHaveCount(0);
    await page.getByTestId('s5e2-duyet').click();
    await expect(page.getByTestId('s5e2-nhan-nguoi')).toHaveText('Giáo viên đã duyệt');
    await expect(page.getByTestId('dt-assign-link')).toHaveCount(0);
  });

  test('A01-SC1, SC5, SC6, FC3; A03-SC1 · danh sách: số câu bị loại, lọc, xem thêm, không hiện đáp án', async ({ page }) => {
    const s = await mock(page);
    await page.goto('/gv/ra-de');
    await page.getByTestId('dt-src-lib').click();
    await expect(page.getByTestId('dt-usable')).toContainText('2.193 câu dùng được (một đáp án 1.523, đúng / sai 320, trả lời ngắn 350)');
    await page.getByTestId('dt-excluded').locator('summary').click();
    await expect(page.getByTestId('dt-excluded')).toContainText('Cần hình: 497');
    await expect(page.getByTestId('dt-excluded')).toContainText('Đáp án lệch hoặc đề mâu thuẫn: 68');
    const card = page.getByTestId('dt-lib-bs1-6');
    await expect(card).toContainText('mức: chưa gắn');
    await expect(card).toContainText('Đề mẫu');
    await expect(card).toContainText('Đáp án AI');
    await expect(page.getByTestId('dt-found')).toHaveText('Tìm thấy 5 câu');
    await page.getByTestId('dt-more').click();
    await expect(page.locator('[data-testid^="dt-lib-"]')).toHaveCount(5);
    await expect(page.locator('body')).not.toContainText(/BI-MAT|Đáp án đúng/);
    await noSideScroll(page);
    await touchTargets(page, '.dt-library');
    if (!wide(page)) await aboveRail(page, '.dt-traybar');
    await shot(page, '1-chon-cau');
    await page.getByTestId('dt-f-type').selectOption('tra-loi-ngan');
    await page.getByTestId('dt-f-topic').selectOption('M1');
    await page.getByTestId('dt-f-q').fill('khong-co-cau-nao');
    await expect(page.locator('.empty')).toContainText('Không có câu nào khớp bộ lọc.');
    await expect(page.getByTestId('dt-f-q')).toHaveValue('khong-co-cau-nao');
    const last = s.calls.filter((c) => c.path === '/api/exam/library/questions').at(-1)!.query;
    expect(last).toContain('type=tra-loi-ngan');
    expect(last).toContain('topic=M1');
    expect(last).toContain('q=khong-co-cau-nao');
  });

  test('A01 · kho chưa nạp: nguồn Thư viện mờ, ghi "Kho chưa nạp"', async ({ page }) => {
    await mock(page, { loaded: false });
    await page.goto('/gv/ra-de');
    await expect(page.getByTestId('dt-src-lib')).toBeDisabled();
    await expect(page.locator('.dt-src')).toContainText('Kho chưa nạp');
  });

  test('A01-FC1, FC2 · thêm lại không được; đang có câu thư viện thì không đổi sang Ngân hàng', async ({ page }) => {
    await mock(page);
    await page.goto('/gv/ra-de/thu-vien');
    await add(page, ['bs1-6']);
    await expect(page.getByTestId('dt-said')).toHaveText('Đã thêm câu bs1-6. Đề có 1 câu.');
    await expect(page.getByTestId('dt-add-bs1-6')).toHaveText('Đã có trong đề');
    await expect(page.getByTestId('dt-add-bs1-6')).toHaveAttribute('aria-disabled', 'true');
    await page.getByTestId('dt-add-bs1-6').click({ force: true });
    await openTray(page);
    await expect(page.getByTestId('dt-picks').getByRole('listitem')).toHaveCount(1);
    await closeTray(page);
    await page.getByTestId('dt-src-bank').click({ force: true });
    await expect(page.getByTestId('dt-src-why')).toHaveText('Mỗi đề lấy câu từ một kho. Bỏ hết câu đang có rồi mới đổi nguồn.');
    await expect(page).toHaveURL(/thu-vien/);
  });

  test('A02-SC6, FC5, FC6 · lỗi ô và lệch số câu cần thì không gửi; đúng thì tạo nháp; tải lại còn giỏ', async ({ page }) => {
    const s = await mock(page);
    await page.goto('/gv/ra-de/thu-vien');
    await openTray(page);
    await page.getByTestId('dt-minutes').fill('1,5');
    await page.getByTestId('dt-create').click();
    await expect(page.getByTestId('dt-problems')).toContainText('Đề không có câu nào.');
    await expect(page.getByTestId('dt-name-error')).toHaveText('Nhập tên đề.');
    await expect(page.getByTestId('dt-minutes-error')).toHaveText('Nhập số phút từ 1 đến 300.');
    await closeTray(page);
    await add(page, ['bs1-32', 'bs1-33', 'bs1-29', 'bs1-6', 'bs1-7']);
    await openTray(page);
    await page.getByTestId('dt-name').fill('Đ-TV');
    await page.getByTestId('dt-minutes').fill('15');
    await page.getByTestId('dt-pts-tn').fill('1');
    await page.getByTestId('dt-pts-ds').fill('4');
    await page.getByTestId('dt-pts-tln').fill('2,000');
    await page.getByTestId('dt-need-tn').fill('3');
    await expect(page.getByTestId('dt-row-tn')).toHaveText('đã chọn 2 · Thiếu 1');
    await page.getByTestId('dt-create').click();
    await expect(page.getByTestId('dt-problems')).toContainText('Ô "Một đáp án" thiếu 1 câu.');
    expect(writes(s)).toEqual([]);
    await page.getByTestId('dt-need-tn').fill('2');
    await expect(page.getByTestId('dt-total')).toHaveText('Tổng điểm 10 / 10');
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-tray]');
    await notCovered(page, 'dt-create');
    await shot(page, '2-de-dang-lap');
    await page.reload();
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Đ-TV');
    await expect(page.getByTestId('dt-picks').getByRole('listitem')).toHaveCount(5);
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(/\/gv\/ra-de\/S1$/);
    expect(writes(s)).toEqual([
      expect.objectContaining({
        method: 'POST',
        body: { name: 'Đ-TV', minutes: 15, points: { tn4: 1, 'dung-sai': 4, 'tra-loi-ngan': 2 }, questions: ['bs1-32', 'bs1-33', 'bs1-29', 'bs1-6', 'bs1-7'] },
      }),
    ]);
  });

  test('A02-FC7 · máy chủ từ chối câu: báo đúng câu trong giỏ, giữ nguyên giỏ', async ({ page }) => {
    await mock(page, { rejectSave: ['bs1-7'] });
    await page.goto('/gv/ra-de/thu-vien');
    await add(page, ['bs1-6', 'bs1-7']);
    await openTray(page);
    await page.getByTestId('dt-name').fill('x');
    await page.getByTestId('dt-create').click();
    await expect(page.getByTestId('dt-picks').getByRole('listitem').nth(1)).toContainText('Câu này không còn dùng được');
    await expect(page.getByTestId('dt-picks').getByRole('listitem')).toHaveCount(2);
  });

  test('A02-SC3, SC4, SC5, FC1, FC2 · duyệt đề: đáp án, ô kiểm, bị chặn rồi duyệt được', async ({ page }) => {
    await mock(page, { points: { tn4: 0.75, 'dung-sai': 4, 'tra-loi-ngan': 2 } });
    await page.goto('/gv/ra-de/S1');
    await expect(page.getByTestId('s5e2-cau-1')).toContainText('✓ Đáp án đúng');
    await expect(page.getByTestId('s5e2-cau-3')).toContainText('Đáp án: Đúng (AI giải)');
    await expect(page.getByTestId('s5e2-cau-4')).toContainText('Làm tròn: Có · Số chữ số thập phân: 2');
    await expect(page.getByTestId('s5e2-cau-1')).toContainText('Đáp án này do AI giải, tài liệu gốc không ghi.');
    await expect(page.getByTestId('s5e2-cau-1')).toContainText('AI soạn');
    await expect(page.getByTestId('dt-checked-2')).toHaveCount(0);
    await expect(page.locator('[data-testid$="-thay"]')).toHaveCount(0);
    await noSideScroll(page);
    await touchTargets(page, '.dt-review');
    await notCovered(page, 's5e2-duyet');
    await aboveRail(page, '.dt-approve');
    await page.getByTestId('s5e2-duyet').click();
    await expect(page.getByTestId('dt-blocked')).toContainText('Tổng điểm phải bằng 10.');
    await expect(page.getByTestId('dt-blocked')).toContainText('Còn 2 câu đáp án do AI chưa kiểm.');
    await expect(page.getByTestId('dt-blocked')).toBeFocused();
    await shot(page, '3-duyet-bi-chan');
    await page.getByTestId('dt-next-unchecked').click();
    await expect(page.getByTestId('dt-checked-1')).toBeFocused();
    await page.getByTestId('dt-checked-1').click();
    await expect(page.getByTestId('dt-checked-by-1')).toContainText('Đã kiểm: GV-1');
    await page.getByTestId('dt-checked-1').click();
    await expect(page.getByTestId('dt-checked-by-1')).toHaveCount(0);
    await expect(page.getByTestId('dt-unchecked')).toContainText('Còn 2 câu');
  });

  test('A02-SC3 · kiểm đủ, tổng 10: duyệt xong không sửa được nữa, có "Giao cho lớp"', async ({ page }) => {
    await mock(page);
    await page.goto('/gv/ra-de/S1');
    await page.getByTestId('dt-checked-1').click();
    await expect(page.getByTestId('dt-checked-by-1')).toBeVisible();
    await page.getByTestId('dt-checked-3').click();
    await expect(page.getByTestId('dt-unchecked')).toHaveCount(0);
    await page.getByTestId('s5e2-duyet').click();
    await expect(page.getByTestId('s5e2-nhan-nguoi')).toHaveText('Giáo viên đã duyệt');
    await expect(page.getByTestId('dt-assign-link')).toBeVisible();
    await expect(page.locator('[data-testid^="dt-remove-"], [data-testid="dt-edit"], [data-testid="s5e2-cau-list"] input')).toHaveCount(0);
    await expect(page.getByTestId('dt-checked-by-1')).toContainText('Đã kiểm');
    await shot(page, '4-da-duyet');
  });

  test('A02-SC8, SC11 · sửa đề nháp: bỏ câu ở màn duyệt, thêm lại, lưu cùng mã đề, câu mới gửi cuối', async ({ page }) => {
    const s = await mock(page);
    await page.goto('/gv/ra-de/S1');
    await page.getByTestId('dt-remove-bs1-7').click();
    await expect(page.locator('[data-testid="s5e2-cau-list"] > li')).toHaveCount(4);
    await page.getByTestId('dt-edit').click();
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Đ-TV');
    await expect(page.getByTestId('dt-need-tn')).toHaveValue('1');
    await expect(page.getByTestId('dt-need-tln')).toHaveValue('2');
    await page.getByTestId('dt-need-tn').fill('2');
    await closeTray(page);
    await add(page, ['bs1-7']);
    await openTray(page);
    await page.getByTestId('dt-minutes').fill('20');
    await expect(page.getByTestId('dt-create')).toHaveText('Lưu đề nháp');
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(/\/gv\/ra-de\/S1$/);
    expect(writes(s).at(-1)).toMatchObject({ method: 'PUT', path: '/api/exam/library/sets/S1', body: { minutes: 20, questions: ['bs1-6', 'bs1-29', 'bs1-32', 'bs1-33', 'bs1-7'] } });
  });

  test('A02-SC12 · đề ngân hàng: vẫn "Thay câu", không có ô kiểm; công tắc bật thì hiện đáp án', async ({ page }) => {
    await mock(page, { source: 'bank' });
    await page.goto('/gv/ra-de/S1');
    await expect(page.getByTestId('s5e2-cau-1-thay')).toBeVisible();
    await expect(page.getByTestId('s5e2-cau-1')).toContainText('✓ Đáp án đúng');
    await expect(page.locator('[data-testid="s5e2-cau-list"] input, [data-testid="dt-edit"]')).toHaveCount(0);
  });

  // K-GEOEX39: SOAT-EX38 mục 2, 3 và chặn vai ở /gv
  test('SOAT-EX38/2 · kho chưa có API (404): nguồn Thư viện mờ kèm câu báo; mở thẳng thì có lối quay về', async ({ page }) => {
    await mock(page, { libFail: 'off' });
    await page.goto('/gv/ra-de');
    await expect(page.getByTestId('dt-src-note')).toHaveText('Tính năng chưa bật');
    await expect(page.getByTestId('dt-src-lib')).toBeDisabled();
    await noSideScroll(page);
    await page.goto('/gv/ra-de/thu-vien');
    await page.getByTestId('dt-off').getByRole('link', { name: '‹ Ra đề' }).click();
    await expect(page.getByTestId('s5e2-form')).toBeVisible();
  });

  test('SOAT-EX38/2 · đứt mạng lúc hỏi kho: nguồn Thư viện mờ, "Thử lại" được thì mở', async ({ page }) => {
    const s = await mock(page, { libFail: 'network' });
    await page.goto('/gv/ra-de');
    await expect(page.getByTestId('dt-src-note')).toContainText('Không kết nối được máy chủ');
    await expect(page.getByTestId('dt-src-lib')).toBeDisabled();
    await noSideScroll(page);
    await touchTargets(page, '.dt-src');
    s.libFail = undefined;
    await page.getByTestId('dt-src-retry').click();
    await expect(page.getByTestId('dt-src-lib')).toBeEnabled();
    await expect(page.getByTestId('dt-src-note')).toHaveCount(0);
  });

  /** Sửa giỏ của đề S1 (chưa lưu), rời màn. */
  const editThenLeave = async (page: Page) => {
    await page.goto('/gv/ra-de/thu-vien?de=S1');
    await openTray(page);
    await page.getByTestId('dt-name').fill('Sửa ở máy này');
    await closeTray(page);
    await page.goto('/gv/ra-de/S1');
  };

  test('SOAT-EX38/3 · đề đã sửa nơi khác: hỏi, chọn bản máy chủ thì bỏ giỏ cũ', async ({ page }) => {
    const s = await mock(page, { codes: ['bs1-6', 'bs1-7'] });
    await editThenLeave(page);
    otherSaved(s, { codes: ['bs1-6', 'bs1-7', 'bs1-32'] });
    await page.goto('/gv/ra-de/thu-vien?de=S1');
    await expect(page.getByTestId('dt-tray-conflict')).toContainText('Giỏ trên máy: 2 câu · Bản trên máy chủ: 3 câu');
    await noSideScroll(page);
    await touchTargets(page, '[data-testid=dt-tray-conflict]');
    await page.getByTestId('dt-tray-server').click();
    await openTray(page);
    await expect(page.getByTestId('dt-picks').getByRole('listitem')).toHaveCount(3);
    await expect(page.getByTestId('dt-name')).toHaveValue('Đ-TV');
    expect(writes(s)).toEqual([]);
    // TC-DT-265: lần lưu sau gửi số của bản vừa chọn
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(/\/gv\/ra-de\/S1$/);
    expect(writes(s).map((c) => c.body)).toEqual([expect.objectContaining({ version: 2 })]);
  });

  test('SOAT-EX38/3 · giữ giỏ trên máy là chọn có chủ ý: lưu đúng giỏ đó', async ({ page }) => {
    const s = await mock(page, { codes: ['bs1-6', 'bs1-7'] });
    await editThenLeave(page);
    otherSaved(s, { codes: ['bs1-6', 'bs1-7', 'bs1-32'] });
    await page.goto('/gv/ra-de/thu-vien?de=S1');
    await page.getByTestId('dt-tray-keep').click();
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Sửa ở máy này');
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(/\/gv\/ra-de\/S1$/);
    expect(writes(s).map((c) => c.body)).toEqual([expect.objectContaining({ name: 'Sửa ở máy này', questions: ['bs1-6', 'bs1-7'], version: 2 })]);
  });

  test('A02-SC16, SC18 · đề đổi trong lúc màn đang mở: 409 thì hỏi, không ghi đè; giữ giỏ rồi lưu; đổi tiếp thì hỏi lại', async ({ page }) => {
    const s = await mock(page, { codes: ['bs1-6', 'bs1-7'] });
    await page.goto('/gv/ra-de/thu-vien?de=S1');
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Đ-TV');
    await page.getByTestId('dt-name').fill('Sửa ở máy này');
    otherSaved(s, { codes: ['bs1-6', 'bs1-7', 'bs1-32'] });
    await page.getByTestId('dt-create').click();
    // tờ giỏ trên điện thoại đóng theo giỏ, câu hỏi hiện ngay trên màn
    const ask = page.getByTestId('dt-tray-conflict');
    await expect(ask).toContainText('Đề này đã được sửa ở nơi khác');
    await expect(ask).toContainText('Giỏ trên máy: 2 câu · Bản trên máy chủ: 3 câu');
    expect(writes(s).map((c) => c.body)).toEqual([expect.objectContaining({ version: 1 })]);
    expect(s.name).toBe('Đ-TV');
    await noSideScroll(page);
    await shot(page, '5-hoi-gio-lech');
    await page.getByTestId('dt-tray-keep').click();
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Sửa ở máy này');
    expect(writes(s)).toHaveLength(1);
    // TC-DT-267: máy khác lưu thêm một lần nữa
    otherSaved(s, { codes: ['bs1-6'] });
    await page.getByTestId('dt-create').click();
    await expect(ask).toContainText('Giỏ trên máy: 2 câu · Bản trên máy chủ: 1 câu');
    await page.getByTestId('dt-tray-keep').click();
    await openTray(page);
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(/\/gv\/ra-de\/S1$/);
    expect(writes(s).map((c) => (c.body as { version: number }).version)).toEqual([1, 2, 3]);
    expect(s.name).toBe('Sửa ở máy này');
  });

  test('A02-SC16 (PO-144) · lưu bị 409 nhưng nội dung trùng giỏ: không hỏi, không gửi lại, coi như đã lưu', async ({ page }) => {
    const s = await mock(page, { codes: ['bs1-6', 'bs1-7'] });
    await page.goto('/gv/ra-de/thu-vien?de=S1');
    await openTray(page);
    await page.getByTestId('dt-name').fill('Giống nhau');
    otherSaved(s, { name: 'Giống nhau' });
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(/\/gv\/ra-de\/S1$/);
    await expect(page.getByTestId('s5e2-nhan-nguoi')).toBeVisible();
    expect(writes(s)).toHaveLength(1);
    expect(s.version).toBe(2);
    expect(await page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith('geo.dt.tray:')))).toEqual([]);
  });

  test('PO-141, PO-148 · "Bỏ câu" ở màn duyệt gửi version; đề đã đổi nơi khác thì đọc lại, báo MSG-DT-51, không ghi đè', async ({ page }) => {
    const s = await mock(page, { codes: ['bs1-6', 'bs1-7'] });
    await page.goto('/gv/ra-de/S1');
    await expect(page.getByTestId('dt-remove-bs1-7')).toBeVisible();
    otherSaved(s, { codes: ['bs1-6', 'bs1-7', 'bs1-32'] });
    await page.getByTestId('dt-remove-bs1-7').click();
    await expect(page.locator('[data-testid="s5e2-cau-list"] > li')).toHaveCount(3);
    await expect(page.getByTestId('dt-blocked')).toHaveText(
      'Đề này vừa được sửa ở nơi khác nên chưa bỏ được câu. Thầy cô xem lại đề (tải lại trang nếu chưa thấy bản mới) rồi bỏ câu nếu vẫn cần.',
    );
    await expect(page.getByTestId('s5e2-error')).toHaveCount(0);
    expect(writes(s)).toHaveLength(1); // web không tự gửi lại
    await page.getByTestId('dt-remove-bs1-7').click();
    await expect(page.locator('[data-testid="s5e2-cau-list"] > li')).toHaveCount(2);
    expect(writes(s).map((c) => (c.body as { version: number }).version)).toEqual([1, 2]);
  });

  test('A03-SC5 (PO-142) · màn duyệt báo câu cần hình theo cờ can_hinh của máy chủ, ẩn "Giao cho lớp"', async ({ page }) => {
    await mock(page, { figure: ['bs1-7'], approved: true });
    await page.goto('/gv/ra-de/S1');
    await expect(page.getByTestId('dt-paper-warn')).toHaveText('Bản này chưa phát được hình. Đề có câu cần hình: câu 2.');
    await expect(page.getByTestId('dt-assign-link')).toHaveCount(0);
    await noSideScroll(page);
  });

  const asStudent = (page: Page) =>
    page.addInitScript(() => sessionStorage.setItem('geo.e1.me', JSON.stringify({ role: 'STUDENT', userId: 'u2', displayName: 'An' })));

  test('K-GEOEX39 · học sinh vào đường của thầy cô: về trang của em kèm câu báo, không gọi API đề', async ({ page }) => {
    const s = await mock(page);
    await asStudent(page);
    for (const path of ['/gv/ra-de/thu-vien', '/gv/bai-co-cham']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/hs\/bai-cua-em$/);
      await expect(page.getByTestId('shell-denied')).toHaveText('Bạn không có quyền thực hiện thao tác này.');
    }
    expect(s.calls.filter((c) => c.path.startsWith('/api/exam'))).toEqual([]);
    await noSideScroll(page);
  });

  test('K-GEOEX39 · máy dùng chung: còn phiên học sinh vẫn mở được màn đăng nhập của thầy cô', async ({ page }) => {
    await mock(page);
    await asStudent(page);
    await page.goto('/gv/dang-nhap');
    await expect(page.getByTestId('e1-teacher-login-code')).toBeVisible();
    await expect(page.getByTestId('shell-denied')).toHaveCount(0);
  });
}
