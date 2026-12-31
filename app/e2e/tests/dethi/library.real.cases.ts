/**
 * K-GEOEX49 · INT F1/F2 (thư viện, giỏ "Đề đang lập", duyệt đề) trên máy chủ THẬT, không giả route.
 * Máy chủ: hồ sơ dev,e2e, kho đã nạp bằng `geo.lego.import` vào đúng CSDL của máy chủ.
 * Chạy: `GEO_DT_LIB=on` (công tắc làm đề bật) rồi khởi động lại máy chủ với `--geo.dethi.quiz.enabled=false`
 * và chạy `GEO_DT_LIB=off` (F04), không reset dữ liệu giữa hai lượt (GEO_E2E_RESET=0); tên đề theo dự án + cỡ màn nên
 * mỗi lượt bật cần CSDL vừa reset + nạp kho. `GEO_DT_PG_PORT` = cổng cụm thử riêng (ca câu cần hình).
 */
import { execFileSync } from 'node:child_process';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, devToken } from '../e1/e1.ts';
import { lanToken } from '../s5e2/s5e2.ts';

const PHASE = process.env.GEO_DT_LIB;
const SHOTS = process.env.GEO_DT_SHOTS;
const L = `${API}/api/exam/library`;
const MSG = {
  noMatch: 'Không có câu nào khớp bộ lọc.',
  removeStale:
    'Đề này vừa được sửa ở nơi khác nên chưa bỏ được câu. Thầy cô xem lại đề (tải lại trang nếu chưa thấy bản mới) rồi bỏ câu nếu vẫn cần.',
  conflict: 'Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng.',
};

interface Item { code: string; type: string; aiAnswer: boolean; stem: string }
interface Lib { total: number; usable: { total: number }; rejected: Record<string, number>; items: Item[] }
interface SetDto {
  id: string;
  name: string;
  status: string;
  version: number;
  uncheckedAi: number;
  variants: Array<{ cau: Array<{ so: number; id_cau: string; loai_cau: string; can_hinh: boolean; dap_an_ai?: boolean }> }>;
}

async function listLib(request: APIRequestContext, token: string, params: Record<string, string | number>): Promise<Lib> {
  const r = await request.get(`${L}/questions`, { headers: bearer(token), params });
  expect(r.status(), await r.text()).toBe(200);
  return (await r.json()) as Lib;
}
const read = async (request: APIRequestContext, token: string, id: string) =>
  (await (await request.get(`${API}/api/exams/${id}`, { headers: bearer(token) })).json()) as SetDto;

/** Đề nháp qua API: 2 một đáp án + 1 đúng/sai + 1 trả lời ngắn, đúng/sai là câu đáp án AI. */
async function draft(request: APIRequestContext, token: string, name: string, points = { tn4: 2.5, 'dung-sai': 3, 'tra-loi-ngan': 2 }) {
  const tn = (await listLib(request, token, { type: 'tn4', limit: 3 })).items;
  const ds = (await listLib(request, token, { type: 'dung-sai', limit: 50 })).items.find((x) => x.aiAnswer)!;
  const tln = (await listLib(request, token, { type: 'tra-loi-ngan', limit: 1 })).items[0]!;
  expect(ds, 'kho không có câu đúng / sai đáp án AI').toBeTruthy();
  const body = { name, minutes: 15, points, questions: [tn[0]!.code, tn[1]!.code, ds.code, tln.code] };
  const r = await request.post(`${L}/sets`, { headers: bearer(token), data: body });
  expect(r.status(), await r.text()).toBe(201);
  return { id: ((await r.json()) as SetDto).id, body, spare: tn[2]!.code };
}
/** "Máy khác" lưu đề: đọc số hiện tại rồi T3. */
async function otherSave(request: APIRequestContext, token: string, id: string, body: Record<string, unknown>) {
  const { version } = await read(request, token, id);
  const r = await request.put(`${L}/sets/${id}`, { headers: bearer(token), data: { ...body, version } });
  expect(r.status(), await r.text()).toBe(200);
}

const signIn = (page: Page, token: string) => page.addInitScript((t) => sessionStorage.setItem('geo.token', t), token);
const wide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;
const openTray = async (page: Page) => {
  if (!wide(page) && !(await page.getByTestId('dt-tray').isVisible())) await page.getByTestId('dt-tray-open').click();
};
const closeTray = async (page: Page) => {
  if (!wide(page)) await page.getByTestId('dt-tray-close').click();
};
const fits = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 'tràn ngang').toBeLessThanOrEqual(0);
const snap = async (page: Page, name: string) => {
  if (SHOTS && (page.viewportSize()?.width ?? 0) <= 390) await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` });
};
/** Nhiều dự án chạy chung một CSDL: tên đề không được trùng. */
const tag = (page: Page) => `${test.info().project.name}-${page.viewportSize()?.width}`;
const questions = (page: Page) => page.locator('[data-testid="s5e2-cau-list"] > li');
const cards = (page: Page) => page.locator('[data-testid^="dt-lib-"]');

export function libraryRealOn() {
  test.skip(PHASE !== 'on', 'cần máy chủ thật có kho, GEO_DT_LIB=on');

  test('A01 · liệt kê kho thật: số dùng được, câu bị loại, lọc, xem thêm, không khớp, không lộ đáp án', async ({ page, request }) => {
    const lan = await lanToken(request);
    const all = await listLib(request, lan, {});
    // Số dùng được đổi theo luật lọc câu (PO-151…): lấy từ API, chỉ giữ tổng kho; số cụ thể do LibrarySetIT chốt.
    expect(all.usable.total + Object.values(all.rejected).reduce((a, b) => a + b, 0)).toBe(2759);
    const usable = all.usable.total.toLocaleString('vi-VN');
    const raw = JSON.stringify(all.items);
    for (const key of ['"answer"', '"solution"', '"dap_an"', '"loi_giai"', '"correct"']) expect(raw).not.toContain(key);
    const student = await devToken(request, 'F-S3-020');
    expect((await request.get(`${L}/questions`, { headers: bearer(student) })).status()).toBe(403);

    await signIn(page, lan);
    await page.goto('/gv/ra-de/thu-vien');
    await expect(page.getByTestId('dt-usable')).toContainText(`${usable} câu dùng được`);
    await expect(page.getByTestId('dt-found')).toHaveText(`Tìm thấy ${usable} câu`);
    await expect(cards(page)).toHaveCount(20);
    await fits(page);
    await snap(page, '01-kho');
    await page.getByTestId('dt-excluded').locator('summary').click();
    await expect(page.getByTestId('dt-excluded')).toContainText(`Cần hình: ${all.rejected.figure}`);

    const tln = await listLib(request, lan, { type: 'tra-loi-ngan' });
    await page.getByTestId('dt-f-type').selectOption('tra-loi-ngan');
    await expect(page.getByTestId('dt-found')).toHaveText(`Tìm thấy ${tln.total} câu`);
    await expect(cards(page)).toHaveCount(20);
    await page.getByTestId('dt-more').click();
    await expect(cards(page)).toHaveCount(40);
    const codes = await cards(page).evaluateAll((els) => els.map((e) => e.getAttribute('data-testid')));
    expect(new Set(codes).size).toBe(40);

    await page.getByTestId('dt-f-q').fill('zzzqqq khong co cau nay');
    await expect(page.getByText(MSG.noMatch)).toBeVisible();
    await fits(page);
  });

  test('A02-SC6, FC5, FC6, FC7 · lập giỏ rồi tạo đề nháp trên máy chủ; tên được chuẩn hoá NFC', async ({ page, request }) => {
    const lan = await lanToken(request);
    await signIn(page, lan);
    const posts: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'POST' && r.url().endsWith('/api/exam/library/sets')) posts.push(r.url());
    });
    await page.goto('/gv/ra-de/thu-vien');
    for (const [type, n] of [['tn4', 2], ['dung-sai', 1], ['tra-loi-ngan', 1]] as const) {
      const first = (await listLib(request, lan, { type, limit: n })).items.map((x) => x.code);
      await page.getByTestId('dt-f-type').selectOption(type);
      for (const code of first) {
        await page.getByTestId(`dt-add-${code}`).click();
        await expect(page.getByTestId(`dt-add-${code}`)).toHaveText('Đã có trong đề');
      }
    }
    await openTray(page);
    await expect(page.getByTestId('dt-picks').getByRole('listitem')).toHaveCount(4);
    await page.getByTestId('dt-need-tn').fill('3');
    await page.getByTestId('dt-minutes').fill('301');
    await page.getByTestId('dt-create').click();
    await expect(page.getByTestId('dt-name-error')).toHaveText('Nhập tên đề.');
    await expect(page.getByTestId('dt-minutes-error')).toHaveText('Nhập số phút từ 1 đến 300.');
    await expect(page.getByTestId('dt-problems')).toContainText('Ô "Một đáp án" thiếu 1 câu.');
    expect(posts).toEqual([]);
    await snap(page, '02-gio-loi');

    const typed = `Đề thật ${tag(page)}`.normalize('NFD');
    await page.getByTestId('dt-name').fill(`\u00a0${typed} `);
    await page.getByTestId('dt-need-tn').fill('2');
    await page.getByTestId('dt-minutes').fill('15');
    await page.getByTestId('dt-pts-tn').fill('2,5');
    await page.getByTestId('dt-pts-ds').fill('3');
    await page.getByTestId('dt-pts-tln').fill('2');
    await expect(page.getByTestId('dt-total')).toContainText('10 / 10');
    await fits(page);
    await snap(page, '03-gio-du');
    const [created] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/api/exam/library/sets') && r.request().method() === 'POST'),
      page.getByTestId('dt-create').click(),
    ]);
    expect(created.status(), await created.text()).toBe(201);
    const id = ((await created.json()) as SetDto).id;
    await expect(page).toHaveURL(new RegExp(`/gv/ra-de/${id}$`));
    const saved = await read(request, lan, id);
    expect(saved.name).toBe(typed.normalize('NFC'));
    expect(saved.version).toBe(1);
    await expect(page.locator('h1')).toHaveText(typed.normalize('NFC'));
    await expect(questions(page)).toHaveCount(4);
    await expect(page.getByTestId('dt-summary')).toContainText('4 câu · 10 / 10 điểm');

    // giỏ có câu không còn dùng được (A02-FC7, A03-FC2): máy chủ từ chối, lỗi hiện tại đúng câu
    await page.goto('/gv/ra-de/thu-vien');
    const me = (await (await request.get(`${API}/api/v1/account/me`, { headers: bearer(lan) })).json()) as { id: string };
    await page.evaluate((key) => {
      sessionStorage.setItem(key, JSON.stringify({
        name: 'Đề có câu loại', minutes: '15', need: { tn4: '', 'dung-sai': '', 'tra-loi-ngan': '' },
        points: { tn4: '10', 'dung-sai': '1', 'tra-loi-ngan': '10' },
        picks: [{ code: 'oxd5-61', type: 'tra-loi-ngan', stem: 'Câu cần hình', aiAnswer: false }],
      }));
    }, `geo.dt.tray:${me.id}:new`);
    await page.reload();
    await openTray(page);
    await page.getByTestId('dt-create').click();
    await expect(page.getByTestId('dt-picks').getByRole('alert')).toHaveText('Câu này không còn dùng được, bỏ ra rồi chọn câu khác.');
  });

  test('A02-SC3, SC5, SC11, FC1, FC2 · duyệt: đánh dấu đã kiểm, bị chặn, sửa điểm, duyệt được', async ({ page, request }) => {
    const lan = await lanToken(request);
    const { id } = await draft(request, lan, `Đề duyệt ${tag(page)}`, { tn4: 2.5, 'dung-sai': 2.5, 'tra-loi-ngan': 2 });
    const n = (await read(request, lan, id)).uncheckedAi;
    expect(n).toBeGreaterThan(0);
    await signIn(page, lan);
    await page.goto(`/gv/ra-de/${id}`);
    await expect(questions(page)).toHaveCount(4);
    await expect(page.getByTestId('dt-paper-warn')).toHaveCount(0);
    await expect(page.getByTestId('dt-unchecked')).toHaveText(`Còn ${n} câu AI chưa kiểm`);
    await fits(page);
    await snap(page, '04-duyet');
    await page.getByTestId('s5e2-duyet').click();
    await expect(page.getByTestId('dt-blocked')).toContainText('Tổng điểm phải bằng 10.');
    await expect(page.getByTestId('dt-blocked')).toContainText(`Còn ${n} câu đáp án do AI chưa kiểm.`);
    await snap(page, '05-bi-chan');

    const boxes = page.locator('[data-testid^="dt-checked-"][type=checkbox]');
    for (let i = 0; i < n; i++) {
      await boxes.nth(i).click();
      await expect(boxes.nth(i)).toBeChecked();
    }
    await expect(page.getByTestId('dt-unchecked')).toHaveCount(0);
    await expect(page.locator('[data-testid^="dt-checked-by-"]').first()).toContainText('Đã kiểm:');
    expect((await read(request, lan, id)).version).toBe(1); // đánh dấu không đổi số (A02-SC14)

    await page.getByTestId('dt-edit').click();
    await openTray(page);
    await page.getByTestId('dt-pts-ds').fill('3');
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(new RegExp(`/gv/ra-de/${id}$`));
    await expect(page.getByTestId('dt-summary')).toContainText('10 / 10 điểm');
    await expect(page.getByTestId('dt-unchecked')).toHaveCount(0); // dấu còn sau khi lưu (A02-SC9)
    await page.getByTestId('s5e2-duyet').click();
    await expect(page.getByTestId('dt-assign-link')).toBeVisible();
    await expect(page.getByTestId('dt-edit')).toHaveCount(0);
    expect((await read(request, lan, id)).status).toBe('approved');
    await snap(page, '06-da-duyet');
  });

  test('A02-SC16, SC17, SC18, PO-144 · lưu lệch version: hỏi, không ghi đè; trùng nội dung thì không hỏi', async ({ page, request }) => {
    const lan = await lanToken(request);
    const { id, body } = await draft(request, lan, `Đề lệch ${tag(page)}`);
    await signIn(page, lan);
    const edit = async (name: string) => {
      await page.goto(`/gv/ra-de/thu-vien?de=${id}`);
      await openTray(page);
      await expect(page.getByTestId('dt-picks').getByRole('listitem')).toHaveCount(4);
      await page.getByTestId('dt-name').fill(name);
    };

    await edit('Sửa ở máy này');
    await otherSave(request, lan, id, { ...body, name: 'Sửa ở máy khác' });
    await page.getByTestId('dt-create').click();
    await expect(page.getByTestId('dt-tray-conflict')).toContainText(MSG.conflict);
    await expect(page.getByTestId('dt-tray-conflict')).toContainText('Giỏ trên máy: 4 câu · Bản trên máy chủ: 4 câu');
    expect((await read(request, lan, id)).name).toBe('Sửa ở máy khác');
    await fits(page);
    await snap(page, '07-gio-lech');
    await page.getByTestId('dt-tray-keep').click();
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Sửa ở máy này');
    expect((await read(request, lan, id)).name).toBe('Sửa ở máy khác'); // chưa tự gửi
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(new RegExp(`/gv/ra-de/${id}$`));
    expect((await read(request, lan, id)).name).toBe('Sửa ở máy này');

    await edit('Bỏ đi');
    await otherSave(request, lan, id, { ...body, name: 'Bản máy chủ' });
    await page.getByTestId('dt-create').click();
    await page.getByTestId('dt-tray-server').click();
    await openTray(page);
    await expect(page.getByTestId('dt-name')).toHaveValue('Bản máy chủ');

    await edit('Hai máy sửa giống nhau');
    await otherSave(request, lan, id, { ...body, name: 'Hai máy sửa giống nhau' });
    const { version } = await read(request, lan, id);
    await page.getByTestId('dt-create').click();
    await expect(page).toHaveURL(new RegExp(`/gv/ra-de/${id}$`));
    expect((await read(request, lan, id)).version).toBe(version);
  });

  test('A02-SC8, PO-148 · "Bỏ câu" ở màn duyệt; lệch version thì MSG-DT-51, đọc lại, không tự gửi lại', async ({ page, request }) => {
    const lan = await lanToken(request);
    const { id, body, spare } = await draft(request, lan, `Đề bỏ câu ${tag(page)}`);
    await signIn(page, lan);
    const puts: number[] = [];
    page.on('response', (r) => {
      if (r.request().method() === 'PUT' && r.url().endsWith(`/api/exam/library/sets/${id}`)) puts.push(r.status());
    });
    await page.goto(`/gv/ra-de/${id}`);
    await expect(questions(page)).toHaveCount(4);
    await otherSave(request, lan, id, { ...body, questions: [...body.questions, spare] });
    await page.getByTestId(`dt-remove-${body.questions[1]}`).click();
    await expect(page.getByTestId('dt-blocked')).toHaveText(MSG.removeStale);
    await expect(questions(page)).toHaveCount(5);
    await expect(page.getByTestId('s5e2-error')).toHaveCount(0);
    expect(puts).toEqual([409]);
    await fits(page);
    await snap(page, '08-bo-cau-lech');
    await page.getByTestId(`dt-remove-${body.questions[1]}`).click();
    await expect(questions(page)).toHaveCount(4);
    await expect(page.getByTestId('dt-blocked')).toHaveCount(0);
    expect(puts).toEqual([409, 200]);
  });

  // Kho và ngân hàng không còn cho ra câu cần hình, nên dựng ca "đề giữ câu từ trước khi đổi luật" (A03-FC5):
  // sửa chữ bản chép của đề trong CSDL thử riêng (GEO_DT_PG_PORT), cờ vẫn do máy chủ tính lúc đọc.
  test('A03-SC5, FC5 · đề giữ câu cần hình: cờ can_hinh của máy chủ, màn duyệt cảnh báo đúng câu', async ({ page, request }) => {
    const port = process.env.GEO_DT_PG_PORT;
    test.skip(!port, 'cần GEO_DT_PG_PORT của cụm thử riêng');
    const lan = await lanToken(request);
    const { id } = await draft(request, lan, `Đề hình ${tag(page)}`);
    expect((await read(request, lan, id)).variants[0]!.cau.map((q) => q.can_hinh)).toEqual([false, false, false, false]);
    execFileSync(`${process.env.PGBIN ?? '/opt/homebrew/opt/postgresql@17/bin'}/psql`, [
      '-h', '127.0.0.1', '-p', port!, '-U', 'geo', '-d', 'geo_e2e', '-v', 'ON_ERROR_STOP=1', '-qc',
      `UPDATE exam_variant SET body = jsonb_set(body, '{cau,1,de_bai}', to_jsonb((body #>> '{cau,1,de_bai}') || ' Xem hình vẽ bên.'))
       WHERE set_id = '${id}'`,
    ]);
    expect((await read(request, lan, id)).variants[0]!.cau.map((q) => q.can_hinh)).toEqual([false, true, false, false]);
    await signIn(page, lan);
    await page.goto(`/gv/ra-de/${id}`);
    await expect(page.getByTestId('dt-paper-warn')).toHaveText('Bản này chưa phát được hình. Đề có câu cần hình: câu 2.');
    await fits(page);
    await snap(page, '09-can-hinh');
  });

  test('F04-SC7 (chuẩn bị) · đề nháp đã kiểm đủ, tổng 10, để lượt công tắc tắt duyệt', async ({ page, request }) => {
    const lan = await lanToken(request);
    const { id } = await draft(request, lan, `F04 giữ lại ${tag(page)}`);
    for (const q of (await read(request, lan, id)).variants[0]!.cau.filter((x) => x.dap_an_ai)) {
      expect((await request.put(`${L}/sets/${id}/questions/${q.id_cau}/check`, { headers: bearer(lan) })).status()).toBe(200);
    }
    expect((await read(request, lan, id)).uncheckedAi).toBe(0);
  });
}

export function libraryRealOff() {
  test.skip(PHASE !== 'off', 'cần máy chủ tắt công tắc làm đề, GEO_DT_LIB=off');

  test('F04-SC1, SC7, FC1, FC3 · công tắc tắt: API mới 404, mở màn bằng tay báo chưa bật, đề cũ vẫn duyệt được', async ({ page, request }) => {
    const lan = await lanToken(request);
    const sets = (await (await request.get(`${API}/api/exams`, { headers: bearer(lan) })).json()) as { items: Array<{ id: string; name: string }> };
    const kept = sets.items.find((s) => s.name === `F04 giữ lại ${tag(page)}`);
    expect(kept, 'chưa chạy lượt GEO_DT_LIB=on').toBeTruthy();
    expect((await request.get(`${L}/questions`, { headers: bearer(lan) })).status()).toBe(404);
    expect((await request.post(`${L}/sets`, { headers: bearer(lan), data: {} })).status()).toBe(404);
    expect((await request.put(`${L}/sets/${kept!.id}`, { headers: bearer(lan), data: {} })).status()).toBe(404);

    await signIn(page, lan);
    await page.goto('/gv/ra-de');
    await expect(page.getByTestId('dt-src-lib')).toHaveCount(0);
    await page.goto('/gv/ra-de/thu-vien');
    await expect(page.getByTestId('shell-feature-off')).toContainText('Tính năng chưa bật');
    await fits(page);
    await snap(page, '10-tat-thu-vien');
    await page.goto(`/gv/ra-de/${kept!.id}`);
    await expect(questions(page)).toHaveCount(4);
    await expect(page.getByTestId('dt-edit')).toHaveCount(0);
    await expect(page.locator('[data-testid^="dt-remove-"]')).toHaveCount(0);
    await snap(page, '11-tat-duyet');
    await page.getByTestId('s5e2-duyet').click();
    await expect(page.getByTestId('s5e2-nhan-nguoi')).toHaveText('Giáo viên đã duyệt');
  });
}
